import { Image } from 'react-native';
import AppIcon from '../components/AppIcon';
import React, { useState,useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  ScrollView,
} from 'react-native';

import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../theme/colors';

const API_URL =
  Platform.OS === 'android'
    ? 'http://10.0.2.2:5000'
    : 'http://localhost:5000';

type Props = {
  phone: string;
  onVerify: (verificationToken: string) => void;
  onBack: () => void;
};

export default function OTPVerificationScreen({
  phone,
  onVerify,
  onBack,
}: Props) {
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    const sendOTP = async () => {
      try {
        setLoading(true);

        const response = await fetch(
          `${API_URL}/api/auth/send-whatsapp-otp`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              phone_number: phone,
            }),
          }
        );

        const result = await response.json();

        if (!response.ok) {
          alert(result.message || 'Unable to send WhatsApp OTP.');
        } else {
          alert('LOVELOCK verification code sent to your WhatsApp! ❤️');
        }
      } catch (error) {
        console.error('WhatsApp OTP sending error:', error);
        alert('Unable to connect to LOVELOCK server.');
      } finally {
        setLoading(false);
      }
    };

    sendOTP();
  }, [phone]);

  const handleVerify = async () => {
    if (otp.length !== 6) {
      alert('Please enter all 6 digits.');
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        `${API_URL}/api/auth/verify-whatsapp-otp`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            phone_number: phone,
            otp: otp,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.verified) {
        alert(result.message || 'Invalid verification code.');
        return;
      }

      alert('Mobile number verified successfully! ❤️');

      onVerify(result.verification_token);
    } catch (error) {
      console.error('OTP verification error:', error);
      alert('Unable to connect to LOVELOCK server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Midnight galaxy background */}
      <LinearGradient
        colors={[
          '#03030A',
          '#100824',
          '#071629',
          '#03030A',
        ]}
        locations={[0, 0.38, 0.72, 1]}
        style={StyleSheet.absoluteFill}
      />

      {/* Ambient background glow */}
      <View style={styles.pinkGlow} />
      <View style={styles.cyanGlow} />

      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <Pressable
              onPress={onBack}
              style={styles.backButton}
              hitSlop={10}
            >
              <AppIcon
                name="back"
                size={21}
                color={Colors.softRose}
              />
            </Pressable>

            <View style={styles.headerBrand}>
              <Text style={styles.logo}>LOVELOCK</Text>
              <Text style={styles.logoSubtitle}>
                YOUR WORLD FOR TWO
              </Text>
            </View>

            <View style={styles.headerSpacer} />
          </View>

          {/* Hero */}
          <View style={styles.hero}>
            <View style={styles.heroCircleOuter}>
              <LinearGradient
                colors={[
                  'rgba(255, 65, 180, 0.28)',
                  'rgba(100, 65, 255, 0.16)',
                  'rgba(0, 220, 255, 0.20)',
                ]}
                style={styles.heroCircleGradient}
              >
                <View style={styles.heroCircleInner}>
                  <Image
                    source={require('../../assets/images/neon-cupid-circle.png')}
                    style={styles.cupidImage}
                    resizeMode="contain"
                 />
                </View>
              </LinearGradient>
            </View>

            <Text style={styles.eyebrow}>
              ONE STEP CLOSER
            </Text>

            <Text style={styles.title}>
              Verify your
            </Text>

            <Text style={styles.highlightTitle}>
              number.
            </Text>

            <Text style={styles.subtitle}>
              A little verification to keep your
              {'\n'}private world safe.
            </Text>

            <View style={styles.phoneBadge}>
              <AppIcon
                name="connection"
                size={15}
                color="#00E5FF"
              />
              <Text style={styles.phoneText}>
                {phone}
              </Text>
            </View>
          </View>

          {/* OTP Card */}
          <View style={styles.cardWrapper}>
            <LinearGradient
              colors={[
                'rgba(255, 65, 180, 0.65)',
                'rgba(111, 67, 255, 0.48)',
                'rgba(0, 220, 255, 0.40)',
              ]}
              style={styles.cardBorder}
            >
              <View style={styles.card}>
                <View style={styles.cardTopRow}>
                  <View style={styles.cardIcon}>
                    <AppIcon
                      name="privacy"
                      size={21}
                      color={Colors.lovePink}
                    />
                  </View>

                  <View style={styles.secureBadge}>
                    <View style={styles.secureDot} />
                    <Text style={styles.secureText}>
                      SECURE VERIFICATION
                    </Text>
                  </View>
                </View>

                <Text style={styles.cardTitle}>
                  Enter your code
                </Text>

                <Text style={styles.description}>
                  Enter the 6-digit verification code
                  to continue creating your LOVELOCK
                  account.
                </Text>

                {/* OTP Input */}
                <Text style={styles.inputLabel}>
                  VERIFICATION CODE
                </Text>

                <View style={styles.otpContainer}>
                  <TextInput
                    style={styles.otpInput}
                    value={otp}
                    onChangeText={(value) =>
                      setOtp(
                        value.replace(/\D/g, '').slice(0, 6)
                      )
                    }
                    keyboardType="number-pad"
                    maxLength={6}
                    placeholder="• • • • • •"
                    placeholderTextColor="#71658E"
                    textAlign="center"
                    autoFocus
                    editable={!loading}
                    selectionColor={Colors.lovePink}
                  />
                </View>

                <View style={styles.otpProgress}>
                  {Array.from({ length: 6 }).map((_, index) => (
                    <View
                      key={index}
                      style={[
                        styles.progressSegment,
                        index < otp.length &&
                          styles.progressSegmentActive,
                      ]}
                    />
                  ))}
                </View>

                <Text style={styles.hint}>
                   CHECK YOUR WHATSAPP FOR YOUR 6-DIGIT CODE
                </Text>

                {/* Verify Button */}
                <Pressable
                  onPress={handleVerify}
                  style={({ pressed }) => [
                    styles.button,
                    pressed && !loading && styles.buttonPressed,
                    loading && styles.disabledButton,
                  ]}
                  disabled={loading}
                >
                  <LinearGradient
                    colors={[
                      '#FF65C5',
                      '#F28BD8',
                      '#FFB1DC',
                    ]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.buttonGradient}
                  >
                    {loading ? (
                      <ActivityIndicator
                        color="#080414"
                      />
                    ) : (
                      <>
                        <Text style={styles.buttonText}>
                          VERIFY & CONTINUE
                        </Text>

                        <AppIcon
                          name="chevronRight"
                          size={22}
                          color="#080414"
                        />
                      </>
                    )}
                  </LinearGradient>
                </Pressable>

                {/* Verification note */}
                <View style={styles.noteContainer}>
                  <AppIcon
                    name="privacy"
                    size={15}
                    color="#00E5FF"
                  />

                  <Text style={styles.noteText}>
                    Your verification code was sent securely through WhatsApp.
                  </Text>
                </View>
              </View>
            </LinearGradient>
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <View style={styles.footerLine} />

            <Text style={styles.footerText}>
              TWO HEARTS · ONE PRIVATE WORLD
            </Text>

            <View style={styles.footerLine} />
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

  keyboardContainer: {
    flex: 1,
  },

  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 23,
    paddingTop: Platform.OS === 'android' ? 16 : 10,
    paddingBottom: 20,
  },

  pinkGlow: {
    position: 'absolute',
    top: 130,
    left: -100,
    width: 230,
    height: 230,
    borderRadius: 115,
    backgroundColor: 'rgba(255, 0, 170, 0.09)',
  },

  cyanGlow: {
    position: 'absolute',
    top: 270,
    right: -110,
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: 'rgba(0, 220, 255, 0.08)',
  },

  /* Header */

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 58,
  },

  backButton: {
    width: 43,
    height: 43,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.055)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.10)',
  },

  headerBrand: {
    flex: 1,
    alignItems: 'center',
  },

  logo: {
    color: '#FFF1FA',
    fontSize: 21,
    fontWeight: '900',
    letterSpacing: 3.5,
  },

  logoSubtitle: {
    color: '#9B8EB9',
    fontSize: 8,
    fontWeight: '700',
    letterSpacing: 2.5,
    marginTop: 4,
  },

  headerSpacer: {
    width: 43,
  },

  /* Hero */

  hero: {
    alignItems: 'center',
    paddingTop: 28,
    paddingBottom: 27,
  },

  heroCircleOuter: {
    width: 116,
    height: 116,
    borderRadius: 58,
    padding: 2,
    marginBottom: 21,
    shadowColor: '#FF38BC',
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowOpacity: 0.65,
    shadowRadius: 22,
    elevation: 12,
  },

  heroCircleGradient: {
    flex: 1,
    borderRadius: 56,
    padding: 2,
  },

  heroCircleInner: {
    flex: 1,
    borderRadius: 54,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0B0719',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },

  eyebrow: {
    color: '#50E9F5',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 3,
    marginBottom: 12,
  },

  title: {
    color: '#FFF1FA',
    fontSize: 32,
    fontWeight: '900',
    textAlign: 'center',
    letterSpacing: -0.8,
  },

  highlightTitle: {
    color: '#FF70C8',
    fontSize: 35,
    fontWeight: '900',
    textAlign: 'center',
    marginTop: -1,
    textShadowColor: 'rgba(255, 50, 180, 0.38)',
    textShadowOffset: {
      width: 0,
      height: 0,
    },
    textShadowRadius: 15,
  },

  subtitle: {
    color: '#B5A9CF',
    fontSize: 13,
    lineHeight: 21,
    textAlign: 'center',
    marginTop: 12,
  },

  phoneBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 17,
    paddingVertical: 10,
    marginTop: 17,
    borderRadius: 30,
    backgroundColor: 'rgba(0, 220, 255, 0.07)',
    borderWidth: 1,
    borderColor: 'rgba(0, 220, 255, 0.23)',
    gap: 9,
  },

  phoneText: {
    color: '#F4EDFF',
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0.5,
  },

  /* Card */

  cardWrapper: {
    width: '100%',
    borderRadius: 26,
    shadowColor: '#A62AFF',
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.20,
    shadowRadius: 22,
    elevation: 9,
  },

  cardBorder: {
    borderRadius: 26,
    padding: 1.2,
  },

  card: {
    borderRadius: 25,
    backgroundColor: 'rgba(9, 5, 27, 0.97)',
    padding: 21,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.035)',
  },

  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 21,
  },

  cardIcon: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 65, 180, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255, 65, 180, 0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  secureBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 220, 255, 0.07)',
    borderWidth: 1,
    borderColor: 'rgba(0, 220, 255, 0.18)',
  },

  secureDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#42E9DC',
  },

  secureText: {
    color: '#69E9F1',
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1,
  },

  cardTitle: {
    color: '#FFF1FA',
    fontSize: 23,
    fontWeight: '900',
    letterSpacing: -0.4,
  },

  description: {
    color: '#A99CBD',
    fontSize: 12,
    lineHeight: 20,
    marginTop: 9,
    marginBottom: 23,
  },

  inputLabel: {
    color: '#FF8BD4',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 2,
    marginBottom: 11,
  },

  otpContainer: {
    borderRadius: 15,
    borderWidth: 1,
    borderColor: 'rgba(255, 75, 190, 0.55)',
    backgroundColor: '#03030D',
    shadowColor: '#FF38BC',
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 3,
  },

  otpInput: {
    height: 66,
    color: '#FFF1FA',
    fontSize: 25,
    fontWeight: '900',
    letterSpacing: 10,
    paddingHorizontal: 12,
  },

  otpProgress: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 7,
    marginTop: 13,
  },

  progressSegment: {
    height: 3,
    width: 27,
    borderRadius: 5,
    backgroundColor: '#29203D',
  },

  progressSegmentActive: {
    backgroundColor: '#FF62C5',
    shadowColor: '#FF38BC',
    shadowOpacity: 0.7,
    shadowRadius: 5,
    elevation: 3,
  },

  hint: {
    color: '#8E81AA',
    fontSize: 9,
    textAlign: 'center',
    marginTop: 14,
    letterSpacing: 1,
    fontWeight: '700',
  },

  /* Button */

  button: {
    marginTop: 23,
    borderRadius: 15,
    overflow: 'hidden',
    shadowColor: '#FF48BC',
    shadowOffset: {
      width: 0,
      height: 5,
    },
    shadowOpacity: 0.30,
    shadowRadius: 12,
    elevation: 7,
  },

  buttonPressed: {
    opacity: 0.86,
    transform: [{ scale: 0.985 }],
  },

  disabledButton: {
    opacity: 0.6,
  },

  buttonGradient: {
    height: 57,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
  },

  buttonText: {
    color: '#10051D',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 1.3,
  },

  /* Note */

  noteContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 21,
  },

  noteText: {
    color: '#9D91B6',
    fontSize: 10,
    flexShrink: 1,
  },

  /* Footer */

  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    marginTop: 29,
    marginBottom: 8,
  },

  footerLine: {
    height: 1,
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.10)',
  },

  footerText: {
    color: '#8D80A9',
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 1.6,
  },

  cupidImage: {
  width: 96,
  height: 96,
  alignSelf: 'center',
},
});
