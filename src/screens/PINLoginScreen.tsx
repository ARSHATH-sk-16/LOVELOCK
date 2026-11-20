
import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import AppIcon from '../components/AppIcon';

import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../theme/colors';

type Props = {
  phone: string;
  onLogin: (pin: string) => void;
  onBack: () => void;
  onForgotPIN: () => void;
};

export default function PINLoginScreen({
  phone,
  onLogin,
  onBack,
  onForgotPIN,
}: Props) {
  const [pin, setPin] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!/^\d{4}$/.test(pin)) {
      alert('Please enter your 4-digit PIN.');
      return;
    }

    setLoading(true);

    try {
      await onLogin(pin);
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
        <Pressable
          onPress={() => {
            console.log('PIN Login: Back button pressed');
            onBack();
          }}
          hitSlop={20}
          style={styles.backButton}
        >
          <AppIcon
            name="back"
            size={24}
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
            Welcome{'\n'}
            <Text style={styles.highlight}>back.</Text>
          </Text>

          <Text style={styles.subtitle}>
            Enter your PIN to continue your story.
          </Text>

          <Text style={styles.phone}>{phone}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>
            Your LOVELOCK PIN
          </Text>

          <Text style={styles.description}>
            Enter your 4-digit security PIN.
          </Text>

          <TextInput
            style={styles.pinInput}
            value={pin}
            onChangeText={(value) =>
              setPin(value.replace(/\D/g, '').slice(0, 4))
            }
            keyboardType="number-pad"
            maxLength={4}
            secureTextEntry
            placeholder="• • • •"
            placeholderTextColor={Colors.dreamPurple}
            textAlign="center"
            autoFocus
            editable={!loading}
          />

          <Pressable
            onPress={handleLogin}
            style={styles.button}
            disabled={loading}
          >
            <LinearGradient
              colors={[Colors.lovePink, Colors.softRose]}
              style={styles.buttonGradient}
            >
              {loading ? (
                <ActivityIndicator color={Colors.midnightBlack} />
              ) : (
                <>
                  <Text style={styles.buttonText}>
                    UNLOCK LOVELOCK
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

          <Pressable
            onPress={onForgotPIN}
            style={styles.forgotButton}
          >
            <Text style={styles.forgotText}>
              FORGOT YOUR PIN?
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
    paddingVertical: 20,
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
    marginTop: 10,
    marginBottom: 22,
  },
  pinInput: {
    height: 65,
    borderWidth: 1,
    borderColor: Colors.lovePink,
    borderRadius: 14,
    backgroundColor: Colors.midnightBlack,
    color: Colors.softRose,
    fontSize: 25,
    fontWeight: '800',
    letterSpacing: 12,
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
    gap: 8,
  },
  buttonText: {
    color: Colors.midnightBlack,
    fontWeight: '900',
    fontSize: 13,
    letterSpacing: 1,
  },
  forgotButton: {
    marginTop: 22,
  },
  forgotText: {
    color: Colors.lovePink,
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1,
  },
  footer: {
    color: Colors.dreamPurple,
    textAlign: 'center',
    fontSize: 10,
    letterSpacing: 2,
    marginVertical: 20,
  },
});
