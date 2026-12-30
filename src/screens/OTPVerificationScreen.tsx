
import AppIcon from '../components/AppIcon';
import React, { useEffect, useState } from 'react';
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
        `${API_URL}/api/auth/dev/verify-otp`,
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

      <LinearGradient
        colors={[
          Colors.midnightBlack,
          Colors.deepPurple,
          Colors.rockstarBlue,
        ]}
        style={StyleSheet.absoluteFill}
      />

      <KeyboardAvoidingView
        style={styles.content}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Pressable onPress={onBack} style={styles.backButton}>
          <AppIcon
            name="back"
            size={20}
            color={Colors.softRose}
          />
        </Pressable>

        <View style={styles.hero}>
          <Text style={styles.logo}>LOVELOCK</Text>

          <AppIcon
            name="heart"
            size={55}
            color={Colors.lovePink}
          />

          <Text style={styles.title}>
            Verify your{'\n'}
            <Text style={styles.highlight}>number.</Text>
          </Text>

          <Text style={styles.subtitle}>
            Enter the development verification code for
          </Text>

          <Text style={styles.phone}>{phone}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>
            Enter verification code
          </Text>

          <Text style={styles.description}>
            Enter the 6-digit code to continue creating
            your LOVELOCK account.
          </Text>

          <TextInput
            style={styles.otpInput}
            value={otp}
            onChangeText={(value) =>
              setOtp(value.replace(/\D/g, '').slice(0, 6))
            }
            keyboardType="number-pad"
            maxLength={6}
            placeholder="• • • • • •"
            placeholderTextColor={Colors.dreamPurple}
            textAlign="center"
            autoFocus
            editable={!loading}
          />

          <Text style={styles.hint}>
            DEVELOPMENT MODE — TEST OTP: 123456
          </Text>

          <Pressable
            onPress={handleVerify}
            style={[
              styles.button,
              loading && styles.disabledButton,
            ]}
            disabled={loading}
          >
            <LinearGradient
              colors={[Colors.lovePink, Colors.softRose]}
              style={styles.buttonGradient}
            >
              {loading ? (
                <ActivityIndicator
                  color={Colors.midnightBlack}
                />
              ) : (
                <>
                  <Text style={styles.buttonText}>
                    VERIFY & CONTINUE
                  </Text>

                  <AppIcon
                    name="chevronRight"
                    size={23}
                    color={Colors.midnightBlack}
                  />
                </>
              )}
            </LinearGradient>
          </Pressable>

          <Text style={styles.resend}>
            WhatsApp verification will be connected later.
          </Text>
        </View>

        <Text style={styles.footer}>
          MADE WITH LOVE · LOVELOCK
        </Text>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.midnightBlack,
  },
  content: {
    flex: 1,
    padding: 25,
    justifyContent: 'space-between',
  },
  backButton: {
    paddingVertical: 15,
    alignSelf: 'flex-start',
  },
  hero: {
    alignItems: 'center',
    marginVertical: 20,
  },
  logo: {
    color: Colors.softRose,
    fontSize: 25,
    fontWeight: '900',
    letterSpacing: 4,
  },
  title: {
    color: Colors.softRose,
    fontSize: 34,
    fontWeight: '900',
    textAlign: 'center',
    lineHeight: 43,
  },
  highlight: {
    color: Colors.lovePink,
  },
  subtitle: {
    color: Colors.dreamPurple,
    fontSize: 14,
    marginTop: 18,
    textAlign: 'center',
  },
  phone: {
    color: Colors.softRose,
    fontSize: 17,
    fontWeight: '800',
    marginTop: 8,
  },
  card: {
    backgroundColor: Colors.deepPurple,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: Colors.rockstarBlue,
    padding: 22,
  },
  cardTitle: {
    color: Colors.softRose,
    fontSize: 22,
    fontWeight: '800',
  },
  description: {
    color: Colors.dreamPurple,
    fontSize: 13,
    lineHeight: 21,
    marginTop: 10,
    marginBottom: 22,
  },
  otpInput: {
    height: 65,
    borderWidth: 1,
    borderColor: Colors.lovePink,
    borderRadius: 14,
    backgroundColor: Colors.midnightBlack,
    color: Colors.softRose,
    fontSize: 25,
    fontWeight: '800',
    letterSpacing: 9,
  },
  hint: {
    color: Colors.dreamPurple,
    fontSize: 10,
    textAlign: 'center',
    marginTop: 12,
    lineHeight: 16,
  },
  button: {
    marginTop: 22,
    borderRadius: 14,
    overflow: 'hidden',
  },
  disabledButton: {
    opacity: 0.6,
  },
  buttonGradient: {
    height: 55,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  buttonText: {
    color: Colors.midnightBlack,
    fontWeight: '900',
    fontSize: 13,
    letterSpacing: 1,
  },
  resend: {
    color: Colors.lovePink,
    textAlign: 'center',
    fontSize: 11,
    marginTop: 22,
  },
  footer: {
    color: Colors.dreamPurple,
    textAlign: 'center',
    fontSize: 10,
    letterSpacing: 2,
    marginVertical: 20,
  },
});
