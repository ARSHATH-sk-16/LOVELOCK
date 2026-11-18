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
  onSignIn: (phone: string) => void;
  onSignUp: (phone: string) => void;
};

export default function WelcomeScreen({ onSignIn, onSignUp  }: Props) {
  const [phone, setPhone] = useState('');

  const validatePhone = () => {
    if (phone.length !== 10) {
      alert('Please enter a valid 10-digit mobile number.');
      return false;
    }

    return true;
  };

  const handleSignIn = () => {
    if (!validatePhone()) return;
    onSignIn('+91' + phone);
  };

  const handleSignUp = () => {
    if (!validatePhone()) return;
    onSignUp('+91' + phone);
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
        locations={[0, 0.6, 1]}
        style={StyleSheet.absoluteFill}
      />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.header}>
            <Text style={styles.logo}>LOVELOCK</Text>
            <AppIcon
              name="heart"
              size={23}
              color={Colors.lovePink}
            />
          </View>

          <View style={styles.hero}>
            <LinearGradient
              colors={[
                Colors.rockstarBlue,
                Colors.dreamPurple,
                Colors.lovePink,
              ]}
              start={{ x: 0, y: 1 }}
              end={{ x: 1, y: 0 }}
              style={styles.heartCircle}
            >
              <AppIcon
                name="heart"
                size={62}
                color={Colors.midnightBlack}
              />
            </LinearGradient>

            <Text style={styles.title}>
              Your person.{'\n'}
              <Text style={styles.titleHighlight}>
                Your private world.
              </Text>
            </Text>

            <Text style={styles.subtitle}>
              Two hearts, one special connection.
              {'\n'}Welcome to LOVELOCK.
            </Text>
          </View>

          <View style={styles.form}>
            <Text style={styles.formTitle}>
              Let's get started
            </Text>

            <Text style={styles.description}>
              Enter your mobile number to create
              your private LOVELOCK account.
            </Text>

            <Text style={styles.label}>
              MOBILE NUMBER
            </Text>

            <View style={styles.phoneBox}>
              <Text style={styles.countryCode}>+91</Text>

              <View style={styles.separator} />

              <TextInput
                style={styles.input}
                placeholder="Enter mobile number"
                placeholderTextColor={Colors.dreamPurple}
                keyboardType="phone-pad"
                maxLength={10}
                value={phone}
                onChangeText={(value) =>
                  setPhone(value.replace(/\D/g, ''))
                }
              />
            </View>

            <Pressable
              onPress={handleSignIn}
              style={({ pressed }) => [
                styles.button,
                pressed && styles.buttonPressed,
              ]}
            >
              <LinearGradient
                colors={[Colors.lovePink, Colors.softRose]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.buttonGradient}
              >
                <Text style={styles.buttonText}>SIGN IN</Text>
                <AppIcon
                  name="chevronRight"
                  size={23}
                  color={Colors.midnightBlack}
                />
              </LinearGradient>
            </Pressable>

            <Pressable
              onPress={handleSignUp}
              style={styles.signUpButton}
            >
              <Text style={styles.signUpButtonText}>
                CREATE NEW ACCOUNT
              </Text>
            </Pressable>

            <Text style={styles.terms}>
              By continuing, you agree to our
              {'\n'}Terms of Service and Privacy Policy.
            </Text>
          </View>

          <Text style={styles.footer}>
            MADE WITH LOVE · LOVELOCK
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.midnightBlack,
  },

  scroll: {
    flexGrow: 1,
    paddingHorizontal: 25,
    paddingTop: 35,
    paddingBottom: 25,
  },

    signUpButton: {
    height: 54,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.lovePink,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 13,
  },

  signUpButtonText: {
    color: Colors.softRose,
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 1.5,
  },

  header: {
    alignItems: 'center',
    marginBottom: 35,
  },

  logo: {
    fontSize: 28,
    fontWeight: '900',
    color: Colors.softRose,
    letterSpacing: 4,
  },


  hero: {
    alignItems: 'center',
    marginBottom: 38,
  },

  heartCircle: {
    width: 105,
    height: 105,
    borderRadius: 55,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 25,
  },


  title: {
    color: Colors.softRose,
    fontSize: 31,
    fontWeight: '800',
    textAlign: 'center',
    lineHeight: 40,
  },

  titleHighlight: {
    color: Colors.lovePink,
  },

  subtitle: {
    color: Colors.softRose,
    opacity: 0.85,
    textAlign: 'center',
    fontSize: 14,
    lineHeight: 23,
    marginTop: 12,
  },

  form: {
    backgroundColor: Colors.deepPurple,
    borderRadius: 25,
    padding: 22,
    borderWidth: 1,
    borderColor: Colors.rockstarBlue,
  },

  formTitle: {
    fontSize: 23,
    fontWeight: '800',
    color: Colors.softRose,
    marginBottom: 8,
  },

  description: {
    fontSize: 13,
    color: Colors.dreamPurple,
    lineHeight: 21,
    marginBottom: 25,
  },

  label: {
    fontSize: 11,
    fontWeight: '800',
    color: Colors.lovePink,
    letterSpacing: 2,
    marginBottom: 10,
  },

  phoneBox: {
    height: 57,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: Colors.rockstarBlue,
    backgroundColor: Colors.midnightBlack,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
  },

  countryCode: {
    color: Colors.softRose,
    fontSize: 16,
    fontWeight: '700',
  },

  separator: {
    width: 1,
    height: 25,
    backgroundColor: Colors.rockstarBlue,
    marginHorizontal: 13,
  },

  input: {
    flex: 1,
    color: Colors.softRose,
    fontSize: 15,
  },

  button: {
    marginTop: 22,
    borderRadius: 14,
    overflow: 'hidden',
  },

  buttonPressed: {
    opacity: 0.8,
  },

  buttonGradient: {
    height: 56,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },

  buttonText: {
    color: Colors.midnightBlack,
    fontWeight: '900',
    letterSpacing: 2,
    fontSize: 14,
  },

  terms: {
    color: Colors.dreamPurple,
    textAlign: 'center',
    fontSize: 11,
    lineHeight: 19,
    marginTop: 20,
  },

  footer: {
    color: Colors.dreamPurple,
    fontSize: 10,
    letterSpacing: 2,
    textAlign: 'center',
    marginTop: 35,
  },
});
