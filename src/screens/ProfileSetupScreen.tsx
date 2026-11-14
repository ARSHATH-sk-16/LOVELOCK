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
  onComplete: (name: string) => void;
};

export default function ProfileSetupScreen({
  onComplete,
}: Props) {
  const [name, setName] = useState('');

  const handleContinue = () => {
    const cleanName = name.trim();

    if (cleanName.length < 2) {
      alert('Please enter a name with at least 2 characters.');
      return;
    }

    onComplete(cleanName);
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
        <View style={styles.hero}>
          <Text style={styles.logo}>LOVELOCK</Text>

          <AppIcon
            name="heart"
            size={55}
            color={Colors.lovePink}
          />

          <Text style={styles.title}>
            Let's make it{'\n'}
            <Text style={styles.highlight}>personal.</Text>
          </Text>

          <Text style={styles.subtitle}>
            Every beautiful connection starts
            {'\n'}with knowing each other.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>
            Create your profile
          </Text>

          <Text style={styles.description}>
            What should we call you?
          </Text>

          <Text style={styles.label}>
            YOUR DISPLAY NAME
          </Text>

          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="Enter your name"
            placeholderTextColor={Colors.dreamPurple}
            maxLength={30}
            autoCapitalize="words"
          />

          <Text style={styles.hint}>
            You can change your display name later.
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
                CREATE MY PROFILE
              </Text>
              <AppIcon
                name="chevronRight"
                size={23}
                color={Colors.midnightBlack}
              />
            </LinearGradient>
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
    justifyContent: 'space-between',
    padding: 25,
  },
  hero: {
    alignItems: 'center',
    marginTop: 35,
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
    textAlign: 'center',
    fontSize: 14,
    lineHeight: 23,
    marginTop: 15,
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
    fontSize: 14,
    marginTop: 12,
    marginBottom: 25,
  },
  label: {
    color: Colors.lovePink,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 2,
    marginBottom: 10,
  },
  input: {
    height: 57,
    borderWidth: 1,
    borderColor: Colors.rockstarBlue,
    borderRadius: 13,
    backgroundColor: Colors.midnightBlack,
    color: Colors.softRose,
    paddingHorizontal: 15,
    fontSize: 16,
  },
  hint: {
    color: Colors.dreamPurple,
    fontSize: 11,
    marginTop: 12,
  },
  button: {
    marginTop: 25,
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
    fontSize: 13,
  },

  footer: {
    color: Colors.dreamPurple,
    textAlign: 'center',
    fontSize: 10,
    letterSpacing: 2,
    marginVertical: 20,
  },
});
