
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  StatusBar,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';

import AppIcon from '../components/AppIcon';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../theme/colors';

type Props = {
  email: string;
  onVerify: (code: string) => void;
  onResend: () => void;
  loading?: boolean;
  resending?: boolean;
};

export default function EmailVerificationScreen({
  email,
  onVerify,
  onResend,
  loading = false,
  resending = false,
}: Props) {
  const [code, setCode] = useState('');

  const handleVerify = () => {
    if (code.length === 6 && !loading) {
      onVerify(code);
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

      {/* Ambient neon glows */}
      <View style={styles.pinkGlow} />
      <View style={styles.cyanGlow} />
      <View style={styles.purpleGlow} />

      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Hero section */}
          <View style={styles.hero}>
            <Text style={styles.logo}>LOVELOCK</Text>

            <Text style={styles.logoSubtitle}>
              A LITTLE WORLD FOR TWO
            </Text>

            {/* Single glowing circle */}
            <View style={styles.heroCircle}>
              <AppIcon
                name="privacy"
                size={46}
                color={Colors.lovePink}
              />
            </View>

            <Text style={styles.welcomeText}>
              One little step closer
            </Text>

            <Text style={styles.title}>
              Verify your <Text style={styles.titleHighlight}>email.</Text>
            </Text>

            <Text style={styles.subtitle}>
              We've sent a special 6-digit code
              {'\n'}to confirm it's really you.
            </Text>
          </View>

          {/* Verification card */}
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
                {/* Card header */}
                <View style={styles.cardHeader}>
                  <View style={styles.cardHeaderText}>
                    <Text style={styles.cardTitle}>
                      Email verification
                    </Text>

                    <Text style={styles.cardDescription}>
                      Enter the code we sent you.
                    </Text>
                  </View>

                  <View style={styles.secureIcon}>
                    <AppIcon
                      name="privacy"
                      size={21}
                      color="#00E5FF"
                    />
                  </View>
                </View>

                {/* Email address */}
                <Text style={styles.inputLabel}>
                  VERIFICATION SENT TO
                </Text>

                <View style={styles.emailBadge}>
                  <AppIcon
                    name="notifications"
                    size={17}
                    color="#00E5FF"
                  />
                  <Text style={styles.emailText}>
                    {email}
                  </Text>
                </View>

                {/* OTP input */}
                <Text style={styles.inputLabel}>
                  ENTER YOUR 6-DIGIT CODE
                </Text>

                <View style={styles.codeInputWrapper}>
                  <TextInput
                    style={styles.codeInput}
                    value={code}
                    onChangeText={(value) =>
                      setCode(
                        value.replace(/[^0-9]/g, '').slice(0, 6)
                      )
                    }
                    placeholder="000000"
                    placeholderTextColor="#625477"
                    keyboardType="number-pad"
                    maxLength={6}
                    textAlign="center"
                    editable={!loading}
                    autoComplete="one-time-code"
                    returnKeyType="done"
                    onSubmitEditing={handleVerify}
                  />
                </View>

                {/* Six progress indicators */}
                <View style={styles.codeIndicators}>
                  {[0, 1, 2, 3, 4, 5].map((index) => (
                    <View
                      key={index}
                      style={[
                        styles.codeIndicator,
                        code.length > index &&
                          styles.codeIndicatorActive,
                      ]}
                    />
                  ))}
                </View>

                <View style={styles.expiryNote}>
                  <AppIcon
                    name="privacy"
                    size={14}
                    color="#00E5FF"
                  />
                  <Text style={styles.expiryText}>
                    Your code expires in 10 minutes.
                  </Text>
                </View>

                {/* Verify button */}
                <Pressable
                  onPress={handleVerify}
                  disabled={code.length !== 6 || loading}
                  style={({ pressed }) => [
                    styles.verifyButton,
                    (code.length !== 6 || loading) &&
                      styles.disabledButton,
                    pressed && code.length === 6 && !loading &&
                      styles.buttonPressed,
                  ]}
                >
                  <LinearGradient
                    colors={['#F078AC', '#FFB2C9', '#F078AC']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.verifyGradient}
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
                        <Text style={styles.verifyButtonText}>
                          VERIFY EMAIL
                        </Text>
                        <AppIcon
                          name="chevronRight"
                          size={21}
                          color="#08080D"
                        />
                      </>
                    )}
                  </LinearGradient>
                </Pressable>

                {/* Resend section */}
                <View style={styles.resendDivider} />

                <View style={styles.resendContainer}>
                  <Text style={styles.resendText}>
                    Didn't receive the code?
                  </Text>

                  <Pressable
                    onPress={onResend}
                    disabled={resending || loading}
                    style={styles.resendButton}
                  >
                    {resending ? (
                      <ActivityIndicator color={Colors.lovePink} />
                    ) : (
                      <Text style={styles.resendButtonText}>
                        RESEND CODE
                      </Text>
                    )}
                  </Pressable>
                </View>

                {/* Security footer */}
                <View style={styles.securityNote}>
                  <AppIcon
                    name="heart"
                    size={14}
                    color={Colors.lovePink}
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
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 25,
    paddingTop: Platform.OS === 'ios' ? 48 : 28,
    paddingBottom: 24,
  },

  // Ambient background
  pinkGlow: {
    position: 'absolute',
    top: 140,
    left: -110,
    width: 230,
    height: 230,
    borderRadius: 115,
    backgroundColor: 'rgba(240,120,172,0.10)',
  },
  cyanGlow: {
    position: 'absolute',
    top: 390,
    right: -125,
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: 'rgba(0,229,255,0.07)',
  },
  purpleGlow: {
    position: 'absolute',
    bottom: 20,
    left: 30,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(182,107,175,0.07)',
  },

  // Hero
  hero: {
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 27,
  },
  logo: {
    color: Colors.softRose,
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
    width: 112,
    height: 112,
    borderRadius: 56,
    borderWidth: 1.5,
    borderColor: Colors.lovePink,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 26,
    marginBottom: 21,
    backgroundColor: 'rgba(240,120,172,0.06)',
    shadowColor: '#F078AC',
    shadowOpacity: 0.4,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 0 },
    elevation: 10,
  },
  welcomeText: {
    color: '#B9A8CB',
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 1,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 29,
    fontWeight: '900',
    textAlign: 'center',
    marginTop: 7,
  },
  titleHighlight: {
    color: Colors.lovePink,
  },
  subtitle: {
    color: '#A99AB9',
    fontSize: 12,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 11,
  },

  // Verification card
  cardWrapper: {
    borderRadius: 25,
    overflow: 'hidden',
    shadowColor: '#F078AC',
    shadowOpacity: 0.17,
    shadowRadius: 24,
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
    padding: 22,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 25,
  },
  cardHeaderText: {
    flex: 1,
    paddingRight: 10,
  },
  cardTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '900',
  },
  cardDescription: {
    color: '#A99AB9',
    fontSize: 11,
    marginTop: 7,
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

  // Email
  inputLabel: {
    color: Colors.lovePink,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.6,
    marginBottom: 11,
  },
  emailBadge: {
    minHeight: 49,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 13,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(0,229,255,0.22)',
    backgroundColor: 'rgba(0,229,255,0.055)',
    marginBottom: 24,
  },
  emailText: {
    color: Colors.softRose,
    fontSize: 12,
    fontWeight: '700',
    flex: 1,
  },

  // OTP input
  codeInputWrapper: {
    height: 67,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: 'rgba(240,120,172,0.55)',
    backgroundColor: '#080711',
    justifyContent: 'center',
    shadowColor: '#F078AC',
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 3,
  },
  codeInput: {
    height: 65,
    color: Colors.softRose,
    fontSize: 27,
    fontWeight: '900',
    letterSpacing: 12,
  },
  codeIndicators: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 9,
    marginTop: 15,
    marginBottom: 5,
  },
  codeIndicator: {
    width: 25,
    height: 3,
    borderRadius: 5,
    backgroundColor: '#383047',
  },
  codeIndicatorActive: {
    backgroundColor: Colors.lovePink,
    shadowColor: '#F078AC',
    shadowOpacity: 0.8,
    shadowRadius: 7,
    elevation: 4,
  },
  expiryNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 17,
  },
  expiryText: {
    color: '#A99AB9',
    fontSize: 10,
  },

  // Verify button
  verifyButton: {
    marginTop: 24,
    borderRadius: 15,
    overflow: 'hidden',
    shadowColor: '#F078AC',
    shadowOpacity: 0.25,
    shadowRadius: 13,
    shadowOffset: { width: 0, height: 5 },
    elevation: 6,
  },
  verifyGradient: {
    height: 57,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  verifyButtonText: {
    color: '#08080D',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 1.2,
  },
  disabledButton: {
    opacity: 0.4,
  },
  buttonPressed: {
    opacity: 0.85,
  },

  // Resend
  resendDivider: {
    height: 1,
    backgroundColor: 'rgba(182,107,175,0.18)',
    marginTop: 23,
    marginBottom: 19,
  },
  resendContainer: {
    alignItems: 'center',
    gap: 11,
  },
  resendText: {
    color: '#A99AB9',
    fontSize: 12,
  },
  resendButton: {
    paddingVertical: 5,
  },
  resendButtonText: {
    color: Colors.lovePink,
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1.5,
  },
  securityNote: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 21,
  },
  securityText: {
    color: '#92839F',
    fontSize: 10,
  },

  // Footer
  footer: {
    alignItems: 'center',
    marginTop: 26,
    marginBottom: 5,
  },
  footerHeart: {
    color: Colors.lovePink,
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
