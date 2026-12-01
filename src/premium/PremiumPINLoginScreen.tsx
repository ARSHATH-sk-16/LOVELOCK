
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import {
    ActivityIndicator,
    Image,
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
import AppIcon from '../components/AppIcon';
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
        colors={['#03030A', '#100824', '#071629', '#08080D']}
        locations={[0, 0.4, 0.75, 1]}
        style={StyleSheet.absoluteFill}
      />

      {/* Ambient neon glow */}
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
          {/* Back button */}
          <Pressable
            onPress={onBack}
            hitSlop={20}
            style={styles.backButton}
          >
            <LinearGradient
              colors={['#241331', '#11101F']}
              style={styles.backButtonGradient}
            >
              <AppIcon
                name="back"
                size={22}
                color={Colors.softRose}
              />
            </LinearGradient>
          </Pressable>

          {/* Hero section */}
          <View style={styles.hero}>
            <Text style={styles.logo}>LOVELOCK</Text>

            <Text style={styles.logoSubtitle}>
              A LITTLE WORLD FOR TWO
            </Text>

            {/* Glowing heart centerpiece */}
            <View style={styles.heartOuter}>
                <Image
                    source={require('../../assets/images/pin-login-couple-circle.png')}
                    style={styles.coupleImage}
                    resizeMode="cover"
                />
            </View>

            <Text style={styles.welcomeText}>
              Welcome back,
            </Text>

            <Text style={styles.title}>
              Your story <Text style={styles.titleHighlight}>awaits.</Text>
            </Text>

            <Text style={styles.subtitle}>
              Enter your secret PIN to unlock your
              {'\n'}little world of love.
            </Text>

            <View style={styles.phoneBadge}>
              <AppIcon
                name="connection"
                size={16}
                color="#00E5FF"
              />
              <Text style={styles.phoneText}>{phone}</Text>
            </View>
          </View>

          {/* PIN card */}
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
                  <View>
                    <Text style={styles.cardTitle}>
                      Your LOVELOCK PIN
                    </Text>
                    <Text style={styles.cardDescription}>
                      Your private key to your love story.
                    </Text>
                  </View>

                  <View style={styles.secureIcon}>
                    <AppIcon
                      name="privacy"
                      size={21}
                      color="#00E5FF"
                    />
                  </View>
                </View>

                <Text style={styles.inputLabel}>
                  ENTER 4-DIGIT PIN
                </Text>

                {/* PIN input */}
                <View style={styles.pinInputWrapper}>
                  <TextInput
                    style={styles.pinInput}
                    value={pin}
                    onChangeText={(value) =>
                      setPin(value.replace(/\D/g, '').slice(0, 4))
                    }
                    keyboardType="number-pad"
                    maxLength={4}
                    secureTextEntry
                    placeholder="••••"
                    placeholderTextColor="#625477"
                    textAlign="center"
                    autoFocus
                    editable={!loading}
                    onSubmitEditing={handleLogin}
                    returnKeyType="done"
                  />
                </View>

                {/* PIN progress indicators */}
                <View style={styles.pinIndicators}>
                  {[0, 1, 2, 3].map((index) => (
                    <View
                      key={index}
                      style={[
                        styles.pinIndicator,
                        pin.length > index && styles.pinIndicatorActive,
                      ]}
                    />
                  ))}
                </View>

                {/* Unlock button */}
                <Pressable
                  onPress={handleLogin}
                  disabled={loading}
                  style={({ pressed }) => [
                    styles.button,
                    pressed && !loading && styles.buttonPressed,
                  ]}
                >
                  <LinearGradient
                    colors={['#F078AC', '#FFB2C9', '#F078AC']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.buttonGradient}
                  >
                    {loading ? (
                      <ActivityIndicator color="#08080D" />
                    ) : (
                      <>
                        <AppIcon
                          name="privacy"
                          size={19}
                          color="#08080D"
                        />
                        <Text style={styles.buttonText}>
                          UNLOCK LOVELOCK
                        </Text>
                        <AppIcon
                          name="chevronRight"
                          size={21}
                          color="#08080D"
                        />
                      </>
                    )}
                  </LinearGradient>
                </Pressable>

                {/* Forgot PIN */}
                <Pressable
                  onPress={onForgotPIN}
                  style={styles.forgotButton}
                  disabled={loading}
                >
                  <Text style={styles.forgotText}>
                    FORGOT YOUR PIN?
                  </Text>
                </Pressable>

                <View style={styles.cardDivider} />

                <View style={styles.securityNote}>
                  <AppIcon
                    name="privacy"
                    size={15}
                    color="#00E5FF"
                  />
                  <Text style={styles.securityText}>
                    Your privacy is always protected.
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
    paddingBottom: 25,
  },

  // Ambient glow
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
    top: 350,
    right: -125,
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: 'rgba(0,229,255,0.07)',
  },
  purpleGlow: {
    position: 'absolute',
    bottom: 30,
    left: 40,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(182,107,175,0.07)',
  },

  // Back button
  backButton: {
    alignSelf: 'flex-start',
    marginBottom: 12,
    borderRadius: 15,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(240,120,172,0.25)',
  },
  backButtonGradient: {
    width: 45,
    height: 45,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Hero
  hero: {
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 28,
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
  width: 118,
  height: 118,
  borderRadius: 59,
  borderWidth: 1.5,
  borderColor: Colors.lovePink,
  overflow: 'hidden',
  alignItems: 'center',
  justifyContent: 'center',
  marginTop: 27,
  marginBottom: 22,
  backgroundColor: '#080711',
  shadowColor: '#F078AC',
  shadowOpacity: 0.45,
  shadowRadius: 20,
  shadowOffset: { width: 0, height: 0 },
  elevation: 10,
},

coupleImage: {
  width: '100%',
  height: '100%',
},
  welcomeText: {
    color: '#B9A8CB',
    fontSize: 16,
    fontWeight: '500',
    letterSpacing: 1,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 30,
    fontWeight: '900',
    textAlign: 'center',
    marginTop: 5,
  },
  titleHighlight: {
    color: Colors.lovePink,
  },
  subtitle: {
    color: '#A99AB9',
    fontSize: 13,
    lineHeight: 21,
    textAlign: 'center',
    marginTop: 12,
  },
  phoneBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    paddingHorizontal: 17,
    paddingVertical: 10,
    borderRadius: 30,
    backgroundColor: 'rgba(0,229,255,0.07)',
    borderWidth: 1,
    borderColor: 'rgba(0,229,255,0.22)',
    marginTop: 17,
  },
  phoneText: {
    color: Colors.softRose,
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0.5,
  },

  // Card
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
    marginBottom: 27,
  },
  cardTitle: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: '900',
  },
  cardDescription: {
    color: '#A99AB9',
    fontSize: 11,
    marginTop: 7,
  },
  secureIcon: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: 'rgba(0,229,255,0.09)',
    borderWidth: 1,
    borderColor: 'rgba(0,229,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  inputLabel: {
    color: '#B8A2CC',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 2,
    marginBottom: 12,
  },
  pinInputWrapper: {
    height: 68,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(240,120,172,0.55)',
    backgroundColor: '#080711',
    justifyContent: 'center',
    shadowColor: '#F078AC',
    shadowOpacity: 0.10,
    shadowRadius: 12,
    elevation: 3,
  },
  pinInput: {
    height: 65,
    color: Colors.softRose,
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: 14,
    paddingLeft: 14,
  },
  pinIndicators: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 9,
    marginTop: 16,
    marginBottom: 5,
  },
  pinIndicator: {
    width: 27,
    height: 3,
    borderRadius: 5,
    backgroundColor: '#383047',
  },
  pinIndicatorActive: {
    backgroundColor: Colors.lovePink,
    shadowColor: '#F078AC',
    shadowOpacity: 0.8,
    shadowRadius: 7,
    elevation: 4,
  },

  // Button
  button: {
    marginTop: 25,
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  buttonText: {
    color: '#08080D',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 1.2,
  },
  forgotButton: {
    marginTop: 23,
    paddingVertical: 5,
  },
  forgotText: {
    color: Colors.lovePink,
    textAlign: 'center',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1.6,
  },
  cardDivider: {
    height: 1,
    backgroundColor: 'rgba(182,107,175,0.18)',
    marginTop: 22,
    marginBottom: 16,
  },
  securityNote: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  securityText: {
    color: '#8E819F',
    fontSize: 10,
    letterSpacing: 0.3,
  },

  // Footer
  footer: {
    alignItems: 'center',
    marginTop: 28,
    marginBottom: 8,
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

});
