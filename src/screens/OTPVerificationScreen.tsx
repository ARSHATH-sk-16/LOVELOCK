import AppIcon from '../components/AppIcon';
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';

import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../theme/colors';

type Props = {
  phone: string;
  onVerify: () => void;
  onBack: () => void;
};

export default function OTPVerificationScreen({
  phone,
  onVerify,
  onBack,
}: Props) {
  const [otp, setOtp] = useState('');

  const handleVerify = () => {
    if (otp.length !== 6) {
      alert('Please enter all 6 digits.');
      return;
    }

    // Frontend demonstration only.
    // Real OTP verification will be connected to NestJS later.
    onVerify();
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
            We've sent a verification code to
          </Text>

          <Text style={styles.phone}>{phone}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>
            Enter verification code
          </Text>

          <Text style={styles.description}>
            Enter the 6-digit code to continue
            creating your LOVELOCK account.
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
          />

          <Text style={styles.hint}>
            FRONTEND DEMO — SMS verification is not connected yet.
          </Text>

          <Pressable
            onPress={handleVerify}
            style={styles.button}
          >
            <LinearGradient
              colors={[Colors.lovePink, Colors.softRose]}
              style={styles.buttonGradient}
            >
              <Text style={styles.buttonText}>
                VERIFY & CONTINUE
              </Text>
              <AppIcon
                name="chevronRight"
                size={23}
                color={Colors.midnightBlack}
              />
            </LinearGradient>
          </Pressable>

          <Pressable
            onPress={() => alert('SMS integration will be added later.')}
          >
            <Text style={styles.resend}>
              Didn't receive the code? RESEND
            </Text>
          </Pressable>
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
  backText: {
    color: Colors.softRose,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 2,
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
  buttonGradient: {
    height: 55,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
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
    fontSize: 12,
    fontWeight: '800',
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
