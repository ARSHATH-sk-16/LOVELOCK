import { Image } from 'react-native';
import { useEffect, useRef, useState } from 'react';
import AppIcon from '../components/AppIcon';

import {
    Animated,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';

import { LinearGradient } from 'expo-linear-gradient';

type Props = {
  onSignIn: (phone: string) => void;
  onSignUp: (phone: string) => void;
};

// Floating neon hearts matching Connected Couple Screen
function FloatingHeart({
  left,
  delay,
  duration,
  size,
  color,
}: {
  left: number;
  delay: number;
  duration: number;
  size: number;
  color: string;
}) {
  const translateY = useRef(new Animated.Value(-60)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.parallel([
          Animated.timing(translateY, {
            toValue: 950,
            duration,
            useNativeDriver: true,
          }),
          Animated.sequence([
            Animated.timing(opacity, {
              toValue: 0.7,
              duration: 1800,
              useNativeDriver: true,
            }),
            Animated.delay(Math.max(0, duration - 3600)),
            Animated.timing(opacity, {
              toValue: 0,
              duration: 1800,
              useNativeDriver: true,
            }),
          ]),
        ]),
        Animated.parallel([
          Animated.timing(translateY, {
            toValue: -60,
            duration: 0,
            useNativeDriver: true,
          }),
          Animated.timing(opacity, {
            toValue: 0,
            duration: 0,
            useNativeDriver: true,
          }),
        ]),
        Animated.delay(300),
      ]),
    );

    animation.start();
    return () => animation.stop();
  }, [delay, duration, opacity, translateY]);

  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: `${left}%`,
        top: 0,
        opacity,
        transform: [{ translateY }],
        zIndex: 5,
      }}
    >
      <AppIcon name="heart" size={size} color={color} />
    </Animated.View>
  );
}

export default function WelcomeScreen({
  onSignIn,
  onSignUp,
}: Props) {
  const [phone, setPhone] = useState('');

  const heartScale = useRef(new Animated.Value(1)).current;
  const heartGlow = useRef(new Animated.Value(0.5)).current;

  // Main heart breathing animation
  useEffect(() => {
    const animation = Animated.loop(
      Animated.parallel([
        Animated.sequence([
          Animated.timing(heartScale, {
            toValue: 1.12,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(heartScale, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ]),
        Animated.sequence([
          Animated.timing(heartGlow, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(heartGlow, {
            toValue: 0.5,
            duration: 1000,
            useNativeDriver: true,
          }),
        ]),
      ]),
    );

    animation.start();
    return () => animation.stop();
  }, [heartScale, heartGlow]);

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

      {/* Galaxy Background */}
      <LinearGradient
        colors={[
          '#03030A',
          '#100824',
          '#071629',
          '#090516',
          '#03030A',
        ]}
        locations={[0, 0.28, 0.58, 0.82, 1]}
        style={StyleSheet.absoluteFill}
      />

      {/* Ambient Neon Glows */}
      <View pointerEvents="none" style={styles.glowPink}>
        <AppIcon
          name="heart"
          size={190}
          color="rgba(255, 91, 190, 0.12)"
        />
      </View>

      <View pointerEvents="none" style={styles.glowCyan}>
        <AppIcon
          name="heart"
          size={150}
          color="rgba(58, 215, 255, 0.10)"
        />
      </View>

      {/* Floating Hearts */}
      <FloatingHeart
        left={5}
        delay={0}
        duration={18000}
        size={19}
        color="#FF78C8"
      />
      <FloatingHeart
        left={19}
        delay={2500}
        duration={20000}
        size={15}
        color="#42DFFF"
      />
      <FloatingHeart
        left={35}
        delay={5000}
        duration={17000}
        size={22}
        color="#B98AFF"
      />
      <FloatingHeart
        left={55}
        delay={1500}
        duration={19000}
        size={17}
        color="#FF78C8"
      />
      <FloatingHeart
        left={73}
        delay={4000}
        duration={20000}
        size={20}
        color="#72F5C2"
      />
      <FloatingHeart
        left={91}
        delay={6500}
        duration={18000}
        size={16}
        color="#42DFFF"
      />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.scroll}
        >
          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.logo}>LOVELOCK</Text>
              <Text style={styles.tagline}>
                YOUR WORLD FOR TWO
              </Text>
            </View>

            <View style={styles.headerHeart}>
              <AppIcon
                name="heart"
                size={20}
                color="#FF8FD5"
              />
            </View>
          </View>

          {/* Hero Section */}
          <View style={styles.hero}>
            <View style={styles.heroHeartWrapper}>
              <Animated.View
                style={[
                  styles.heartGlow,
                  {
                    opacity: heartGlow,
                    transform: [{ scale: heartScale }],
                  },
                ]}
              />

              <LinearGradient
                colors={['#FF78C8', '#A855F7', '#42DFFF']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.heartCircle}
              >
                <View style={styles.heartInner}>
                  <Image
                    source={require('../../assets/images/neon-love-hands-circle.png')}
                    style={styles.centerLoveImage}
                    resizeMode="contain"
                  />
                </View>
              </LinearGradient>
            </View>

            <Text style={styles.eyebrow}>
              YOUR STORY STARTS HERE
            </Text>

            <Text style={styles.title}>
              Your person.
            </Text>

            <View style={styles.titleLine}>
              <Text style={styles.titleHighlight}>
                Your private world.
              </Text>
              <AppIcon
                name="heart"
                size={21}
                color="#FF78C8"
              />
            </View>

            <Text style={styles.subtitle}>
              Two hearts, one special connection.
              {'\n'}
              A little world that belongs only to you two.
            </Text>

            <View style={styles.heroBadge}>
              <View style={styles.badgeDot} />
              <Text style={styles.heroBadgeText}>
                MADE FOR TWO HEARTS
              </Text>
            </View>
          </View>

          {/* Login Card */}
          <LinearGradient
            colors={['#3A1B5D', '#19102F', '#101C35']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.formOuter}
          >
            <View style={styles.form}>
              <View style={styles.formTopRow}>
                <View>
                  <Text style={styles.formEyebrow}>
                    WELCOME TO LOVELOCK
                  </Text>
                  <Text style={styles.formTitle}>
                    Let's get started
                  </Text>
                </View>

                <View style={styles.formIcon}>
                  <AppIcon
                    name="heart"
                    size={21}
                    color="#FF8FD5"
                  />
                </View>
              </View>

              <Text style={styles.description}>
                Enter your mobile number to create
                your private LOVELOCK account.
              </Text>

              <Text style={styles.label}>
                MOBILE NUMBER
              </Text>

              {/* Phone Input */}
              <View style={styles.phoneBox}>
                <View style={styles.countryCodeWrap}>
                  <Text style={styles.countryCode}>+91</Text>
                </View>

                <View style={styles.separator} />

                <TextInput
                  style={styles.input}
                  placeholder="Enter mobile number"
                  placeholderTextColor="#8175A8"
                  keyboardType="number-pad"
                  maxLength={10}
                  value={phone}
                  onChangeText={(value) =>
                    setPhone(value.replace(/\D/g, ''))
                  }
                  selectionColor="#FF78C8"
                />
              </View>

              <Text style={styles.inputHint}>
                We'll use this number to secure your account.
              </Text>

              {/* Sign In Button */}
              <Pressable
                onPress={handleSignIn}
                style={({ pressed }) => [
                  styles.button,
                  pressed && styles.buttonPressed,
                ]}
              >
                <LinearGradient
                  colors={['#FF8FD5', '#D77DFF', '#FF78C8']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.buttonGradient}
                >
                  <Text style={styles.buttonText}>
                    SIGN IN
                  </Text>

                  <AppIcon
                    name="chevronRight"
                    size={23}
                    color="#16091F"
                  />
                </LinearGradient>
              </Pressable>

              {/* Divider */}
              <View style={styles.dividerRow}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>
                  OR
                </Text>
                <View style={styles.dividerLine} />
              </View>

              {/* Sign Up Button */}
              <Pressable
                onPress={handleSignUp}
                style={({ pressed }) => [
                  styles.signUpButton,
                  pressed && styles.signUpPressed,
                ]}
              >
                <AppIcon
                  name="heart"
                  size={17}
                  color="#FF8FD5"
                />

                <Text style={styles.signUpButtonText}>
                  CREATE NEW ACCOUNT
                </Text>
              </Pressable>

              {/* Terms */}
              <Text style={styles.terms}>
                By continuing, you agree to our
                {'\n'}
                <Text style={styles.termsHighlight}>
                  Terms of Service
                </Text>
                {' and '}
                <Text style={styles.termsHighlight}>
                  Privacy Policy
                </Text>
                .
              </Text>
            </View>
          </LinearGradient>

          {/* Footer */}
          <View style={styles.footer}>
            <AppIcon
              name="heart"
              size={12}
              color="#FF78C8"
            />
            <Text style={styles.footerText}>
              TWO HEARTS · ONE PRIVATE WORLD
            </Text>
            <AppIcon
              name="heart"
              size={12}
              color="#42DFFF"
            />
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

  scroll: {
    flexGrow: 1,
    paddingHorizontal: 21,
    paddingTop: 48,
    paddingBottom: 30,
  },

  // Background Glows
  glowPink: {
    position: 'absolute',
    top: 145,
    right: -45,
    width: 220,
    height: 220,
    alignItems: 'center',
    justifyContent: 'center',
  },

  glowCyan: {
    position: 'absolute',
    top: 510,
    left: -55,
    width: 190,
    height: 190,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 30,
  },

  logo: {
    color: '#FFF1FC',
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: 3,
    textShadowColor: 'rgba(255, 120, 200, 0.55)',
    textShadowRadius: 12,
  },

  tagline: {
    color: '#B9B2E8',
    fontSize: 8,
    letterSpacing: 2,
    marginTop: 5,
  },

  headerHeart: {
    width: 43,
    height: 43,
    borderRadius: 22,
    backgroundColor: 'rgba(24, 18, 48, 0.92)',
    borderWidth: 1,
    borderColor: 'rgba(190, 130, 255, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Hero
  hero: {
    alignItems: 'center',
    marginBottom: 30,
  },

  heroHeartWrapper: {
    width: 132,
    height: 132,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },

  heartGlow: {
    position: 'absolute',
    width: 122,
    height: 122,
    borderRadius: 65,
    backgroundColor: 'rgba(255, 91, 190, 0.20)',
    shadowColor: '#FF78C8',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 30,
    elevation: 15,
  },

  heartCircle: {
    width: 104,
    height: 104,
    borderRadius: 55,
    padding: 3,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#FF78C8',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.45,
    shadowRadius: 20,
    elevation: 12,
  },

  heartInner: {
    width: '100%',
    height: '100%',
    borderRadius: 52,
    backgroundColor: '#160D2B',
    alignItems: 'center',
    justifyContent: 'center',
  },

  eyebrow: {
    color: '#52DFFF',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 2,
    marginBottom: 9,
  },

  title: {
    color: '#FFF1FC',
    fontSize: 31,
    fontWeight: '900',
    textAlign: 'center',
  },

  titleLine: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 2,
  },

  titleHighlight: {
    color: '#FF8FD5',
    fontSize: 29,
    fontWeight: '900',
    textShadowColor: 'rgba(255, 79, 203, 0.65)',
    textShadowRadius: 15,
  },

  subtitle: {
    color: '#B9B2E8',
    textAlign: 'center',
    fontSize: 12,
    lineHeight: 21,
    marginTop: 13,
  },

  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(66, 223, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(66, 223, 255, 0.25)',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginTop: 18,
  },

  badgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#42DFFF',
  },

  heroBadgeText: {
    color: '#8DEBFF',
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1.2,
  },

  // Form Card
  formOuter: {
    borderRadius: 25,
    padding: 1.3,
    shadowColor: '#A855F7',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 18,
    elevation: 8,
  },

  form: {
    backgroundColor: 'rgba(8, 7, 24, 0.94)',
    borderRadius: 24,
    padding: 21,
    borderWidth: 1,
    borderColor: 'rgba(190, 130, 255, 0.12)',
  },

  formTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  formEyebrow: {
    color: '#52DFFF',
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1.7,
    marginBottom: 7,
  },

  formTitle: {
    fontSize: 23,
    fontWeight: '900',
    color: '#FFF1FC',
  },

  formIcon: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 120, 200, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255, 120, 200, 0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  description: {
    fontSize: 12,
    color: '#B9B2E8',
    lineHeight: 20,
    marginTop: 10,
    marginBottom: 24,
  },

  label: {
    fontSize: 9,
    fontWeight: '900',
    color: '#FF8FD5',
    letterSpacing: 2,
    marginBottom: 10,
  },

  // Phone Input
  phoneBox: {
    height: 57,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(82, 223, 255, 0.35)',
    backgroundColor: 'rgba(3, 3, 10, 0.95)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
  },

  countryCodeWrap: {
    paddingRight: 2,
  },

  countryCode: {
    color: '#FFF1FC',
    fontSize: 15,
    fontWeight: '900',
  },

  separator: {
    width: 1,
    height: 25,
    backgroundColor: 'rgba(82, 223, 255, 0.35)',
    marginHorizontal: 13,
  },

  input: {
    flex: 1,
    color: '#FFF1FC',
    fontSize: 15,
    fontWeight: '600',
    paddingVertical: 0,
  },

  inputHint: {
    color: '#8175A8',
    fontSize: 9,
    marginTop: 9,
  },

  // Sign In
  button: {
    marginTop: 21,
    borderRadius: 14,
    overflow: 'hidden',
    shadowColor: '#FF78C8',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 6,
  },

  buttonPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },

  buttonGradient: {
    height: 55,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },

  buttonText: {
    color: '#16091F',
    fontWeight: '900',
    letterSpacing: 2,
    fontSize: 13,
  },

  // Divider
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
    marginTop: 19,
    marginBottom: 17,
  },

  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(185, 178, 232, 0.18)',
  },

  dividerText: {
    color: '#8175A8',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 2,
  },

  // Sign Up
  signUpButton: {
    height: 53,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 120, 200, 0.65)',
    backgroundColor: 'rgba(255, 120, 200, 0.06)',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },

  signUpPressed: {
    backgroundColor: 'rgba(255, 120, 200, 0.16)',
    transform: [{ scale: 0.98 }],
  },

  signUpButtonText: {
    color: '#FFB5E2',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1.4,
  },

  // Terms
  terms: {
    color: '#8175A8',
    textAlign: 'center',
    fontSize: 10,
    lineHeight: 19,
    marginTop: 19,
  },

  termsHighlight: {
    color: '#D9B8FF',
    fontWeight: '800',
  },

  // Footer
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 9,
    marginTop: 27,
  },

  footerText: {
    color: '#8E88B5',
    fontSize: 8,
    letterSpacing: 1.6,
    fontWeight: '800',
  },
  centerLoveImage: {
  width: 94,
  height: 66,
},
});
