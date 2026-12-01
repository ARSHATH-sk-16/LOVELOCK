
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  StatusBar,
} from 'react-native';

import AppIcon from '../components/AppIcon';

type Props = {
  phoneNumber: string;
  onBack: () => void;
  onResetSuccess: () => void;
};

const API_URL = Platform.OS === 'android'
  ? 'http://10.0.2.2:5000'
  : 'http://localhost:5000';

export default function ForgotPINScreen({
  phoneNumber,
  onBack,
  onResetSuccess,
}: Props) {
  const [code, setCode] = useState('');
  const [newPIN, setNewPIN] = useState('');
  const [confirmPIN, setConfirmPIN] = useState('');
  const [codeSent, setCodeSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const requestCode = async () => {
    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/api/auth/forgot-pin`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone_number: phoneNumber }),
      });

      const result = await response.json();

      if (!response.ok) {
        Alert.alert('Unable to send code', result.message);
        return;
      }

      setCodeSent(true);
      Alert.alert(
        'Recovery code sent ❤️',
        'Check your registered Gmail inbox for the 6-digit code.'
      );
    } catch (error) {
      Alert.alert(
        'Connection error',
        'Could not connect to LOVELOCK server.'
      );
    } finally {
      setLoading(false);
    }
  };

  const resetPIN = async () => {
    if (!/^\d{6}$/.test(code)) {
      Alert.alert('Invalid code', 'Enter the 6-digit recovery code.');
      return;
    }

    if (!/^\d{4}$/.test(newPIN)) {
      Alert.alert('Invalid PIN', 'Your new PIN must contain 4 digits.');
      return;
    }

    if (newPIN !== confirmPIN) {
      Alert.alert('PIN mismatch', 'Both PIN entries must match.');
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/api/auth/reset-pin`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone_number: phoneNumber,
          code,
          new_pin: newPIN,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        Alert.alert('PIN reset failed', result.message);
        return;
      }

      Alert.alert(
        'PIN updated successfully ❤️',
        'Your new PIN has been saved. Please log in using your new PIN.'
      );
      onResetSuccess();
    } catch (error) {
      Alert.alert(
        'Connection error',
        'Could not connect to LOVELOCK server.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Galaxy background */}
      <LinearGradient
        colors={['#03030A', '#100824', '#071629', '#08080D']}
        locations={[0, 0.4, 0.75, 1]}
        style={StyleSheet.absoluteFill}
      />

      {/* Ambient glows */}
      <View style={styles.pinkGlow} />
      <View style={styles.cyanGlow} />
      <View style={styles.purpleGlow} />

      <KeyboardAvoidingView
        style={styles.keyboard}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Back button */}
          <Pressable
            style={styles.backButton}
            onPress={onBack}
            hitSlop={12}
          >
            <AppIcon
              name="back"
              size={23}
              color="#FFB2C9"
            />
          </Pressable>

          {/* Hero */}
          <View style={styles.header}>
            <Text style={styles.logo}>LOVELOCK</Text>

            <Text style={styles.logoSubtitle}>
              A LITTLE WORLD FOR TWO
            </Text>

            {/* Single outer circle */}
            <View style={styles.heroCircle}>
              <AppIcon
                name="privacy"
                size={45}
                color="#F078AC"
              />
            </View>

            <Text style={styles.welcomeText}>
              A little help for your love story
            </Text>

            <Text style={styles.title}>
              Forgot your{' '}
              <Text style={styles.titleHighlight}>PIN?</Text>
            </Text>

            <Text style={styles.subtitle}>
              Don't worry. We'll help you get back
              {'\n'}to your little world together.
            </Text>
          </View>

          {/* Recovery card */}
          <View style={styles.cardWrapper}>
            <LinearGradient
              colors={[
                'rgba(240,120,172,0.65)',
                'rgba(72,68,120,0.45)',
                'rgba(0,229,255,0.35)',
              ]}
              style={styles.cardBorder}
            >
              <View style={styles.card}>
                <View style={styles.cardHeader}>
                  <View style={styles.cardHeaderText}>
                    <Text style={styles.cardTitle}>
                      PIN Recovery
                    </Text>

                    <Text style={styles.cardDescription}>
                      {codeSent
                        ? 'Create a new secure PIN for your account.'
                        : 'Verify your identity to reset your PIN.'}
                    </Text>
                  </View>

                  <View style={styles.secureIcon}>
                    <AppIcon
                      name="privacy"
                      size={22}
                      color="#00E5FF"
                    />
                  </View>
                </View>

                {/* Registered number */}
                <Text style={styles.label}>
                  REGISTERED MOBILE NUMBER
                </Text>

                <View style={styles.phoneBadge}>
                  <AppIcon
                    name="connection"
                    size={18}
                    color="#00E5FF"
                  />
                  <Text style={styles.phone}>
                    {phoneNumber}
                  </Text>
                </View>

                {!codeSent ? (
                  <>
                    <View style={styles.infoBox}>
                      <AppIcon
                        name="notifications"
                        size={19}
                        color="#F078AC"
                      />
                      <Text style={styles.infoText}>
                        We'll send a 6-digit recovery code
                        to your registered Gmail inbox.
                      </Text>
                    </View>

                    <Pressable
                      onPress={requestCode}
                      disabled={loading}
                      style={({ pressed }) => [
                        styles.button,
                        pressed && styles.buttonPressed,
                      ]}
                    >
                      <LinearGradient
                        colors={['#F078AC', '#FFB2C9']}
                        style={styles.buttonGradient}
                      >
                        {loading ? (
                          <ActivityIndicator color="#08080D" />
                        ) : (
                          <>
                            <AppIcon
                              name="notifications"
                              size={19}
                              color="#08080D"
                            />
                            <Text style={styles.buttonText}>
                              SEND RECOVERY CODE
                            </Text>
                            <Text style={styles.arrow}>›</Text>
                          </>
                        )}
                      </LinearGradient>
                    </Pressable>
                  </>
                ) : (
                  <>
                    <Text style={styles.label}>
                      6-DIGIT EMAIL RECOVERY CODE
                    </Text>

                    <TextInput
                      style={styles.input}
                      placeholder="000000"
                      placeholderTextColor="#625477"
                      keyboardType="number-pad"
                      maxLength={6}
                      value={code}
                      onChangeText={(value) =>
                        setCode(value.replace(/\D/g, '').slice(0, 6))
                      }
                      editable={!loading}
                      textAlign="center"
                    />

                    <Text style={styles.label}>
                      CREATE YOUR NEW 4-DIGIT PIN
                    </Text>

                    <TextInput
                      style={styles.input}
                      placeholder="Enter new PIN"
                      placeholderTextColor="#625477"
                      keyboardType="number-pad"
                      secureTextEntry
                      maxLength={4}
                      value={newPIN}
                      onChangeText={(value) =>
                        setNewPIN(value.replace(/\D/g, '').slice(0, 4))
                      }
                      editable={!loading}
                    />

                    <Text style={styles.label}>
                      CONFIRM YOUR NEW PIN
                    </Text>

                    <TextInput
                      style={styles.input}
                      placeholder="Re-enter new PIN"
                      placeholderTextColor="#625477"
                      keyboardType="number-pad"
                      secureTextEntry
                      maxLength={4}
                      value={confirmPIN}
                      onChangeText={(value) =>
                        setConfirmPIN(value.replace(/\D/g, '').slice(0, 4))
                      }
                      editable={!loading}
                    />

                    <View style={styles.infoBox}>
                      <AppIcon
                        name="privacy"
                        size={18}
                        color="#00E5FF"
                      />
                      <Text style={styles.infoText}>
                        Your new PIN will protect your private LOVELOCK world.
                      </Text>
                    </View>

                    <Pressable
                      onPress={resetPIN}
                      disabled={loading}
                      style={({ pressed }) => [
                        styles.button,
                        pressed && styles.buttonPressed,
                      ]}
                    >
                      <LinearGradient
                        colors={['#F078AC', '#FFB2C9']}
                        style={styles.buttonGradient}
                      >
                        {loading ? (
                          <ActivityIndicator color="#08080D" />
                        ) : (
                          <>
                            <AppIcon
                              name="privacy"
                              size={19}
                              color="#08080D"
                            />
                            <Text style={styles.buttonText}>
                              RESET MY PIN
                            </Text>
                            <Text style={styles.arrow}>›</Text>
                          </>
                        )}
                      </LinearGradient>
                    </Pressable>

                    <Pressable
                      style={styles.resendButton}
                      onPress={requestCode}
                      disabled={loading}
                    >
                      {loading ? (
                        <ActivityIndicator color="#F078AC" />
                      ) : (
                        <Text style={styles.resendText}>
                          RESEND RECOVERY CODE
                        </Text>
                      )}
                    </Pressable>
                  </>
                )}

                <View style={styles.divider} />

                <View style={styles.securityNote}>
                  <AppIcon
                    name="heart"
                    size={15}
                    color="#F078AC"
                  />
                  <Text style={styles.securityText}>
                    Your love deserves a safe place.
                  </Text>
                </View>
              </View>
            </LinearGradient>
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.footerHeart}>♥</Text>
            <Text style={styles.footerText}>
              MADE WITH LOVE · LOVELOCK
            </Text>
            <Text style={styles.footerCaption}>
              TWO HEARTS. ONE PRIVATE WORLD.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#03030A',
  },
  keyboard: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 25,
    paddingTop: Platform.OS === 'ios' ? 48 : 28,
    paddingBottom: 24,
  },

  // Ambient glows
  pinkGlow: {
    position: 'absolute',
    top: 150,
    left: -115,
    width: 230,
    height: 230,
    borderRadius: 115,
    backgroundColor: 'rgba(240,120,172,0.10)',
  },
  cyanGlow: {
    position: 'absolute',
    top: 430,
    right: -125,
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: 'rgba(0,229,255,0.07)',
  },
  purpleGlow: {
    position: 'absolute',
    bottom: 10,
    left: 20,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(182,107,175,0.07)',
  },

  // Back
  backButton: {
    alignSelf: 'flex-start',
    padding: 10,
    marginLeft: -10,
    marginBottom: 4,
  },

  // Hero
  header: {
    alignItems: 'center',
    marginTop: 4,
    marginBottom: 26,
  },
  logo: {
    color: '#FFB2C9',
    fontSize: 25,
    fontWeight: '900',
    letterSpacing: 5,
  },
  logoSubtitle: {
    color: '#89759F',
    fontSize: 8,
    letterSpacing: 3,
    marginTop: 7,
    fontWeight: '700',
  },
  heroCircle: {
    width: 108,
    height: 108,
    borderRadius: 54,
    borderWidth: 1.5,
    borderColor: '#F078AC',
    backgroundColor: 'rgba(240,120,172,0.06)',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 25,
    marginBottom: 19,
    shadowColor: '#F078AC',
    shadowOpacity: 0.4,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 0 },
    elevation: 10,
  },
  welcomeText: {
    color: '#B9A8CB',
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.8,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 30,
    fontWeight: '900',
    marginTop: 8,
  },
  titleHighlight: {
    color: '#F078AC',
  },
  subtitle: {
    color: '#A99AB9',
    fontSize: 12,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 10,
  },

  // Card
  cardWrapper: {
    borderRadius: 25,
    overflow: 'hidden',
    shadowColor: '#F078AC',
    shadowOpacity: 0.18,
    shadowRadius: 23,
    shadowOffset: { width: 0, height: 8 },
    elevation: 10,
  },
  cardBorder: {
    padding: 1,
    borderRadius: 25,
  },
  card: {
    backgroundColor: '#100D20',
    borderRadius: 24,
    padding: 21,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 23,
  },
  cardHeaderText: {
    flex: 1,
    paddingRight: 10,
  },
  cardTitle: {
    color: '#FFFFFF',
    fontSize: 21,
    fontWeight: '900',
  },
  cardDescription: {
    color: '#A99AB9',
    fontSize: 11,
    marginTop: 7,
    lineHeight: 17,
  },
  secureIcon: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: 'rgba(0,229,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(0,229,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Phone
  label: {
    color: '#F078AC',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.4,
    marginBottom: 10,
    marginTop: 17,
  },
  phoneBadge: {
    minHeight: 49,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(0,229,255,0.22)',
    backgroundColor: 'rgba(0,229,255,0.055)',
    marginBottom: 8,
  },
  phone: {
    color: '#FFB2C9',
    fontSize: 14,
    fontWeight: '800',
  },

  // Inputs
  input: {
    height: 57,
    borderWidth: 1,
    borderColor: 'rgba(240,120,172,0.42)',
    borderRadius: 13,
    backgroundColor: '#080711',
    paddingHorizontal: 15,
    color: '#FFB2C9',
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: 3,
  },

  // Info
  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    backgroundColor: 'rgba(0,229,255,0.045)',
    borderWidth: 1,
    borderColor: 'rgba(0,229,255,0.14)',
    borderRadius: 12,
    padding: 13,
    marginTop: 21,
  },
  infoText: {
    color: '#A99AB9',
    fontSize: 11,
    lineHeight: 17,
    flex: 1,
  },

  // Buttons
  button: {
    marginTop: 23,
    borderRadius: 14,
    overflow: 'hidden',
    shadowColor: '#F078AC',
    shadowOpacity: 0.25,
    shadowRadius: 13,
    shadowOffset: { width: 0, height: 5 },
    elevation: 6,
  },
  buttonGradient: {
    height: 57,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  buttonText: {
    color: '#08080D',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 1.1,
  },
  arrow: {
    color: '#08080D',
    fontSize: 25,
    fontWeight: '700',
    marginLeft: 2,
    marginTop: -3,
  },
  buttonPressed: {
    opacity: 0.85,
  },
  resendButton: {
    alignItems: 'center',
    paddingVertical: 15,
  },
  resendText: {
    color: '#FFB2C9',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.4,
  },

  // Footer inside card
  divider: {
    height: 1,
    backgroundColor: 'rgba(182,107,175,0.18)',
    marginTop: 15,
    marginBottom: 18,
  },
  securityNote: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  securityText: {
    color: '#92839F',
    fontSize: 10,
  },

  // Page footer
  footer: {
    alignItems: 'center',
    marginTop: 27,
  },
  footerHeart: {
    color: '#F078AC',
    fontSize: 15,
    marginBottom: 7,
  },
  footerText: {
    color: '#A18DAF',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 2,
  },
  footerCaption: {
    color: '#655875',
    fontSize: 8,
    letterSpacing: 1.8,
    marginTop: 7,
  },
});
