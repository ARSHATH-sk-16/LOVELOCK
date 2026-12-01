
import React, { useState } from 'react';
import {
  View,
  Image,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';

import AppIcon from '../components/AppIcon';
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

      {/* Galaxy background */}
      <LinearGradient
        colors={[
          '#03030A',
          '#100824',
          '#071629',
          '#08080D',
        ]}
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

            {/* Glowing heart centerpiece */}
            <View style={styles.heartOuter}>
              <View style={styles.heartInner}>
                <Image
                source={require('../../assets/images/neon-ring-promise.png')}
                style={styles.ringPromiseImage}
                resizeMode="contain"
                />
              </View>
            </View>

            <Text style={styles.welcomeText}>
              Your journey begins here
            </Text>

            <Text style={styles.title}>
              Let's make it{' '}
              <Text style={styles.highlight}>personal.</Text>
            </Text>

            <Text style={styles.subtitle}>
              A few little details to create
              {'\n'}your own private world of love.
            </Text>
          </View>

          {/* Profile form */}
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
                      Create your profile
                    </Text>
                    <Text style={styles.description}>
                      Tell us a little about yourself.
                    </Text>
                  </View>

                  <View style={styles.profileIcon}>
                    <AppIcon
                      name="profile"
                      size={23}
                      color="#00E5FF"
                    />
                  </View>
                </View>

                {/* Full name */}
                <Text style={styles.label}>
                  YOUR FULL NAME
                </Text>

                <TextInput
                  style={styles.input}
                  value={name}
                  onChangeText={setName}
                  placeholder="Enter your name"
                  placeholderTextColor="#78698D"
                  maxLength={100}
                  autoCapitalize="words"
                  autoCorrect={false}
                  returnKeyType="next"
                />

                {/* Email */}
                <Text style={styles.label}>
                  YOUR GMAIL ADDRESS
                </Text>

                <TextInput
                  style={styles.input}
                  value={email}
                  onChangeText={setEmail}
                  placeholder="Enter your Gmail address"
                  placeholderTextColor="#78698D"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  maxLength={255}
                  returnKeyType="next"
                />

                {/* Create PIN */}
                <Text style={styles.label}>
                  CREATE YOUR 4-DIGIT PIN
                </Text>

                <TextInput
                  style={styles.input}
                  value={pin}
                  onChangeText={(value) =>
                    setPin(value.replace(/\D/g, '').slice(0, 4))
                  }
                  placeholder="Enter 4-digit PIN"
                  placeholderTextColor="#78698D"
                  keyboardType="number-pad"
                  secureTextEntry
                  maxLength={4}
                  returnKeyType="next"
                />

                {/* Confirm PIN */}
                <Text style={styles.label}>
                  CONFIRM YOUR PIN
                </Text>

                <TextInput
                  style={styles.input}
                  value={confirmPin}
                  onChangeText={(value) =>
                    setConfirmPin(
                      value.replace(/\D/g, '').slice(0, 4)
                    )
                  }
                  placeholder="Re-enter your PIN"
                  placeholderTextColor="#78698D"
                  keyboardType="number-pad"
                  secureTextEntry
                  maxLength={4}
                  returnKeyType="done"
                  onSubmitEditing={handleContinue}
                />

                {/* Security note */}
                <View style={styles.securityNote}>
                  <AppIcon
                    name="privacy"
                    size={16}
                    color="#00E5FF"
                  />
                  <Text style={styles.hint}>
                    Your PIN is your private key to LOVELOCK.
                  </Text>
                </View>

                {/* Create account button */}
                <Pressable
                  onPress={handleContinue}
                  style={({ pressed }) => [
                    styles.button,
                    pressed && styles.buttonPressed,
                  ]}
                >
                  <LinearGradient
                    colors={[
                      '#F078AC',
                      '#FFB2C9',
                      '#F078AC',
                    ]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.buttonGradient}
                  >
                    <Text style={styles.buttonText}>
                      CREATE MY ACCOUNT
                    </Text>

                    <AppIcon
                      name="chevronRight"
                      size={22}
                      color="#08080D"
                    />
                  </LinearGradient>
                </Pressable>

                <View style={styles.cardDivider} />

                <View style={styles.bottomNote}>
                  <AppIcon
                    name="heart"
                    size={14}
                    color={Colors.lovePink}
                  />
                  <Text style={styles.bottomNoteText}>
                    Your story. Your space. Your LOVELOCK.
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
    top: 145,
    left: -110,
    width: 230,
    height: 230,
    borderRadius: 115,
    backgroundColor: 'rgba(240,120,172,0.10)',
  },
  cyanGlow: {
    position: 'absolute',
    top: 420,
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
    marginBottom: 25,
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
  heartOuter: {
    width: 112,
    height: 112,
    borderRadius: 56,
    borderWidth: 1.5,
    borderColor: Colors.lovePink,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 25,
    marginBottom: 20,
    backgroundColor: 'rgba(240,120,172,0.06)',
    shadowColor: '#F078AC',
    shadowOpacity: 0.4,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 0 },
    elevation: 10,
  },
  heartInner: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(23,21,43,0.85)',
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
  highlight: {
    color: Colors.lovePink,
  },
  subtitle: {
    color: '#A99AB9',
    fontSize: 12,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 11,
  },

  // Form card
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
    marginBottom: 10,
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
  description: {
    color: '#A99AB9',
    fontSize: 12,
    marginTop: 7,
  },
  profileIcon: {
    width: 45,
    height: 45,
    borderRadius: 14,
    backgroundColor: 'rgba(0,229,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(0,229,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Inputs
  label: {
    color: Colors.lovePink,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.6,
    marginTop: 19,
    marginBottom: 9,
  },
  input: {
    height: 54,
    borderWidth: 1,
    borderColor: 'rgba(120,100,155,0.55)',
    borderRadius: 13,
    backgroundColor: '#080711',
    color: '#FFFFFF',
    paddingHorizontal: 15,
    fontSize: 14,
  },

  // Security note
  securityNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    marginTop: 19,
  },
  hint: {
    color: '#A99AB9',
    fontSize: 10,
    lineHeight: 16,
    flex: 1,
  },

  // Button
  button: {
    marginTop: 24,
    borderRadius: 15,
    overflow: 'hidden',
    shadowColor: '#F078AC',
    shadowOpacity: 0.25,
    shadowRadius: 13,
    shadowOffset: { width: 0, height: 5 },
    elevation: 6,
  },
  buttonPressed: {
    opacity: 0.85,
  },
  buttonGradient: {
    height: 57,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
  },
  buttonText: {
    color: '#08080D',
    fontWeight: '900',
    letterSpacing: 1.1,
    fontSize: 12,
  },
  cardDivider: {
    height: 1,
    backgroundColor: 'rgba(182,107,175,0.18)',
    marginTop: 22,
    marginBottom: 16,
  },
  bottomNote: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  bottomNoteText: {
    color: '#92839F',
    fontSize: 10,
  },

  // Footer
  footer: {
    alignItems: 'center',
    marginTop: 25,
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
  ringPromiseImage: {
  width: 100,
  height: 100,
},
});
