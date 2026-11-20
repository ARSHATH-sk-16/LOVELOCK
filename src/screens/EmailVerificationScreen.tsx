
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import AppIcon from '../components/AppIcon';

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
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.content}>
          <View style={styles.iconCircle}>
            <AppIcon name="privacy" size={42} color="#FFB2C9" />
          </View>

          <Text style={styles.brand}>LOVELOCK</Text>

          <Text style={styles.title}>Verify your email</Text>

          <Text style={styles.description}>
            We've sent a 6-digit verification code to
          </Text>

          <Text style={styles.email}>{email}</Text>

          <Text style={styles.inputLabel}>VERIFICATION CODE</Text>

          <TextInput
            style={styles.codeInput}
            value={code}
            onChangeText={(value) =>
              setCode(value.replace(/[^0-9]/g, '').slice(0, 6))
            }
            placeholder="000000"
            placeholderTextColor="#484478"
            keyboardType="number-pad"
            maxLength={6}
            textAlign="center"
            editable={!loading}
            autoComplete="one-time-code"
          />

          <Text style={styles.expiry}>
            Your code expires in 10 minutes.
          </Text>

          <TouchableOpacity
            style={[
              styles.verifyButton,
              (code.length !== 6 || loading) && styles.disabledButton,
            ]}
            onPress={handleVerify}
            disabled={code.length !== 6 || loading}
          >
            {loading ? (
              <ActivityIndicator color="#08080D" />
            ) : (
              <Text style={styles.verifyButtonText}>
                VERIFY EMAIL
              </Text>
            )}
          </TouchableOpacity>

          <View style={styles.resendContainer}>
            <Text style={styles.resendText}>
              Didn't receive the code?
            </Text>

            <TouchableOpacity
              onPress={onResend}
              disabled={resending || loading}
            >
              {resending ? (
                <ActivityIndicator color="#F078AC" />
              ) : (
                <Text style={styles.resendButton}>
                  Resend Code
                </Text>
              )}
            </TouchableOpacity>
          </View>

          <Text style={styles.footer}>
            Your love deserves a safe place. ❤️
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#08080D',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
  },
  content: {
    alignItems: 'center',
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
  },
  iconCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#17152B',
    borderWidth: 1,
    borderColor: '#484478',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 28,
  },
  brand: {
    color: '#F078AC',
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 5,
    marginBottom: 18,
  },
  title: {
    color: '#FFB2C9',
    fontSize: 29,
    fontWeight: '800',
    marginBottom: 14,
  },
  description: {
    color: '#B66BAF',
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 23,
  },
  email: {
    color: '#FFB2C9',
    fontSize: 15,
    fontWeight: '700',
    marginTop: 6,
    marginBottom: 38,
    textAlign: 'center',
  },
  inputLabel: {
    color: '#B66BAF',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 2,
    alignSelf: 'flex-start',
    marginBottom: 12,
  },
  codeInput: {
    width: '100%',
    height: 68,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#484478',
    backgroundColor: '#17152B',
    color: '#FFB2C9',
    fontSize: 27,
    fontWeight: '800',
    letterSpacing: 12,
  },
  expiry: {
    color: '#B66BAF',
    fontSize: 12,
    marginTop: 12,
    alignSelf: 'flex-start',
  },
  verifyButton: {
    width: '100%',
    height: 58,
    borderRadius: 16,
    backgroundColor: '#F078AC',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 30,
  },
  disabledButton: {
    opacity: 0.45,
  },
  verifyButtonText: {
    color: '#08080D',
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: 2,
  },
  resendContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    marginTop: 28,
    gap: 6,
  },
  resendText: {
    color: '#B66BAF',
    fontSize: 13,
  },
  resendButton: {
    color: '#FFB2C9',
    fontSize: 13,
    fontWeight: '800',
  },
  footer: {
    color: '#484478',
    fontSize: 12,
    marginTop: 55,
    textAlign: 'center',
  },
});
