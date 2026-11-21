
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
      Alert.alert('Connection error', 'Could not connect to LOVELOCK server.');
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

      onResetSuccess();
        Alert.alert(
        'PIN updated successfully ❤️',
        'Your new PIN has been saved. Please log in using your new PIN.'
        );
        
    } catch (error) {
      Alert.alert('Connection error', 'Could not connect to LOVELOCK server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient
      colors={['#08080D', '#17152B', '#484478']}
      style={styles.container}
    >
      <KeyboardAvoidingView
        style={styles.keyboard}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.content}>
          <Pressable style={styles.backButton} onPress={onBack}>
            <AppIcon name="back" size={24} color="#FFB2C9" />
          </Pressable>

          <View style={styles.header}>
            <AppIcon name="heart" size={48} color="#F078AC" />
            <Text style={styles.title}>Forgot PIN?</Text>
            <Text style={styles.subtitle}>
                We'll send a 6-digit recovery code to your registered Gmail address.
                Use that code to create a new PIN.
            </Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.label}>Registered mobile number</Text>
            <Text style={styles.phone}>{phoneNumber}</Text>

            {!codeSent ? (
              <Pressable
                style={styles.button}
                onPress={requestCode}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#08080D" />
                ) : (
                  <Text style={styles.buttonText}>Send recovery code</Text>
                )}
              </Pressable>
            ) : (
              <>
                <Text style={styles.label}>6-digit email recovery code sent to your Gmail</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter recovery code"
                  placeholderTextColor="#B66BAF"
                  keyboardType="number-pad"
                  maxLength={6}
                  value={code}
                  onChangeText={setCode}
                />

                <Text style={styles.label}>New 4-digit PIN</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter new PIN"
                  placeholderTextColor="#B66BAF"
                  keyboardType="number-pad"
                  secureTextEntry
                  maxLength={4}
                  value={newPIN}
                  onChangeText={setNewPIN}
                />

                <Text style={styles.label}>Confirm new PIN</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Confirm new PIN"
                  placeholderTextColor="#B66BAF"
                  keyboardType="number-pad"
                  secureTextEntry
                  maxLength={4}
                  value={confirmPIN}
                  onChangeText={setConfirmPIN}
                />

                <Pressable
                  style={styles.button}
                  onPress={resetPIN}
                  disabled={loading}
                >
                  {loading ? (
                    <ActivityIndicator color="#08080D" />
                  ) : (
                    <Text style={styles.buttonText}>Reset my PIN</Text>
                  )}
                </Pressable>

                <Pressable
                  style={styles.resendButton}
                  onPress={requestCode}
                  disabled={loading}
                >
                  <Text style={styles.resendText}>Resend recovery code</Text>
                </Pressable>
              </>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  keyboard: { flex: 1 },
  content: {
    flexGrow: 1,
    padding: 24,
    justifyContent: 'center',
  },
  backButton: {
    position: 'absolute',
    top: 55,
    left: 24,
    zIndex: 10,
    padding: 12,
  },
  header: {
    alignItems: 'center',
    marginTop: 70,
    marginBottom: 32,
  },
  title: {
    color: '#FFB2C9',
    fontSize: 30,
    fontWeight: 'bold',
    marginTop: 16,
  },
  subtitle: {
    color: '#B66BAF',
    fontSize: 15,
    textAlign: 'center',
    marginTop: 10,
    lineHeight: 22,
  },
  card: {
    backgroundColor: '#17152B',
    borderRadius: 22,
    padding: 24,
  },
  label: {
    color: '#FFB2C9',
    fontSize: 14,
    marginBottom: 9,
    marginTop: 14,
  },
  phone: {
    color: '#F078AC',
    fontSize: 17,
    fontWeight: 'bold',
    marginBottom: 14,
  },
  input: {
    backgroundColor: '#08080D',
    borderWidth: 1,
    borderColor: '#484478',
    borderRadius: 12,
    padding: 15,
    color: '#FFB2C9',
    fontSize: 17,
    letterSpacing: 3,
    marginBottom: 12,
  },
  button: {
    backgroundColor: '#F078AC',
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    marginTop: 22,
  },
  buttonText: {
    color: '#08080D',
    fontSize: 16,
    fontWeight: 'bold',
  },
  resendButton: {
    alignItems: 'center',
    padding: 14,
    marginTop: 8,
  },
  resendText: {
    color: '#FFB2C9',
    fontSize: 14,
    fontWeight: '600',
  },
});
