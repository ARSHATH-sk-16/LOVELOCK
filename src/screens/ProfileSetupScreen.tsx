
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
  ScrollView,
} from 'react-native';

import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../theme/colors';

type Props = {
  onComplete: (
    name: string,
    email: string,
    pin: string
  ) => void;
};

export default function ProfileSetupScreen({
  onComplete,
}: Props) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');

  const handleContinue = () => {
    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (cleanName.length < 2) {
      alert('Please enter a name with at least 2 characters.');
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(cleanEmail)) {
      alert('Please enter a valid Gmail address.');
      return;
    }

    if (!/^\d{4}$/.test(pin)) {
      alert('Your PIN must contain exactly 4 digits.');
      return;
    }

    if (pin !== confirmPin) {
      alert('Your PINs do not match.');
      return;
    }

    onComplete(cleanName, cleanEmail, pin);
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
          onPress={() => {}}
          style={styles.hero}
        >
          <Text style={styles.logo}>LOVELOCK</Text>

          <AppIcon
            name="heart"
            size={48}
            color={Colors.lovePink}
          />

          <Text style={styles.title}>
            Let's make it{' \n'}
            <Text style={styles.highlight}>personal.</Text>
          </Text>

          <Text style={styles.subtitle}>
            Your story starts with a few little details.
          </Text>
        </Pressable>

        <ScrollView
          style={styles.formScroll}
          contentContainerStyle={styles.formContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.card}>
            <Text style={styles.cardTitle}>
              Create your profile
            </Text>

            <Text style={styles.description}>
              Tell us a little about yourself.
            </Text>

            <Text style={styles.label}>YOUR FULL NAME</Text>

            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="Enter your name"
              placeholderTextColor={Colors.dreamPurple}
              maxLength={100}
              autoCapitalize="words"
            />

            <Text style={styles.label}>YOUR GMAIL ADDRESS</Text>

            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              placeholder="Enter your Gmail address"
              placeholderTextColor={Colors.dreamPurple}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              maxLength={255}
            />

            <Text style={styles.label}>CREATE YOUR 4-DIGIT PIN</Text>

            <TextInput
              style={styles.input}
              value={pin}
              onChangeText={(value) =>
                setPin(value.replace(/\D/g, '').slice(0, 4))
              }
              placeholder="Enter 4-digit PIN"
              placeholderTextColor={Colors.dreamPurple}
              keyboardType="number-pad"
              secureTextEntry
              maxLength={4}
            />

            <Text style={styles.label}>CONFIRM YOUR PIN</Text>

            <TextInput
              style={styles.input}
              value={confirmPin}
              onChangeText={(value) =>
                setConfirmPin(value.replace(/\D/g, '').slice(0, 4))
              }
              placeholder="Re-enter your PIN"
              placeholderTextColor={Colors.dreamPurple}
              keyboardType="number-pad"
              secureTextEntry
              maxLength={4}
            />

            <Text style={styles.hint}>
              Your PIN will be securely protected and used
              whenever you log in.
            </Text>

            <Pressable
              onPress={handleContinue}
              style={styles.button}
            >
              <LinearGradient
                colors={[Colors.lovePink, Colors.softRose]}
                style={styles.buttonGradient}
              >
                <Text style={styles.buttonText}>
                  CREATE MY ACCOUNT
                </Text>

                <AppIcon
                  name="chevronRight"
                  size={23}
                  color={Colors.midnightBlack}
                />
              </LinearGradient>
            </Pressable>
          </View>
        </ScrollView>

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
    paddingHorizontal: 25,
    paddingTop: 15,
  },
  hero: {
    alignItems: 'center',
    marginTop: 15,
    marginBottom: 12,
  },
  logo: {
    color: Colors.softRose,
    fontSize: 25,
    fontWeight: '900',
    letterSpacing: 4,
  },
  title: {
    color: Colors.softRose,
    fontSize: 30,
    fontWeight: '900',
    textAlign: 'center',
    lineHeight: 38,
  },
  highlight: {
    color: Colors.lovePink,
  },
  subtitle: {
    color: Colors.dreamPurple,
    textAlign: 'center',
    fontSize: 13,
    marginTop: 10,
  },
  formScroll: {
    flex: 1,
  },
  formContent: {
    flexGrow: 1,
    paddingBottom: 15,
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
    fontSize: 23,
    fontWeight: '800',
  },
  description: {
    color: Colors.dreamPurple,
    fontSize: 13,
    marginTop: 10,
    marginBottom: 20,
  },
  label: {
    color: Colors.lovePink,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.5,
    marginTop: 17,
    marginBottom: 9,
  },
  input: {
    height: 54,
    borderWidth: 1,
    borderColor: Colors.rockstarBlue,
    borderRadius: 13,
    backgroundColor: Colors.midnightBlack,
    color: Colors.softRose,
    paddingHorizontal: 15,
    fontSize: 15,
  },
  hint: {
    color: Colors.dreamPurple,
    fontSize: 11,
    lineHeight: 17,
    marginTop: 15,
  },
  button: {
    marginTop: 24,
    borderRadius: 14,
    overflow: 'hidden',
  },
  buttonGradient: {
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
  },
  buttonText: {
    color: Colors.midnightBlack,
    fontWeight: '900',
    letterSpacing: 1,
    fontSize: 12,
  },
  footer: {
    color: Colors.dreamPurple,
    textAlign: 'center',
    fontSize: 10,
    letterSpacing: 2,
    marginVertical: 12,
  },
});
