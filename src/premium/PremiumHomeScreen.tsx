import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Image,
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  StatusBar,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import AppIcon from '../components/AppIcon';

type Props = {
  userName: string;
  isConnected?: boolean;
  partnerName?: string;
  onConnectPartner: () => void;
  onOpenChat: () => void;
  onOpenProfile: () => void;
};

const { width } = Dimensions.get('window');

export default function PremiumHomeScreen({
  userName,
  isConnected = false,
  partnerName = '',
  onConnectPartner,
  onOpenChat,
  onOpenProfile,
}: Props) {
  const firstName = userName?.trim().split(/\s+/)[0] || 'there';

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="light-content" />
      <LinearGradient
        colors={['#000000', '#050008', '#00030A', '#000000']}
        locations={[0, 0.38, 0.72, 1]}
        style={StyleSheet.absoluteFill}
      />

      {/* Ambient light behind the glass surfaces */}
      <View pointerEvents="none" style={styles.ambientTop}>
        <LinearGradient
          colors={['rgba(255, 55, 190, 0.34)', 'rgba(126, 70, 255, 0.22)', 'rgba(42, 210, 255, 0.08)', 'transparent']}
          style={styles.ambientGradient}
        />
      </View>
      <View pointerEvents="none" style={styles.ambientSide}>
        <LinearGradient
          colors={['rgba(36, 220, 255, 0.20)', 'rgba(65, 112, 255, 0.10)', 'rgba(43, 205, 255, 0.02)', 'transparent']}
          style={styles.ambientGradient}
        />
      </View>
      {/* Tiny romantic hearts in the background */}
        {/* Colourful floating romantic hearts */}
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <FloatingHeart left="3%"color="#FF65D8"size={15}opacity={0.85}duration={8500}/>
        <FloatingHeart right="3%"color="#42E8FF"size={13}opacity={0.8}duration={9000}/>
        <FloatingHeart left="8%" color="#FF65D8" size={13} opacity={0.8} duration={8500} />
        <FloatingHeart left="21%" color="#A879FF" size={10} opacity={0.8} duration={11000} />
        <FloatingHeart left="35%" color="#42E8FF" size={9} opacity={0.7} duration={9500} />
        <FloatingHeart left="49%" color="#FFD166" size={14} opacity={0.75} duration={12500} />
        <FloatingHeart left="63%" color="#72F5C5" size={11} opacity={0.8} duration={10000} />
        <FloatingHeart left="76%" color="#7C9CFF" size={10} opacity={0.7} duration={11500} />
        <FloatingHeart left="88%" color="#FF9BCE" size={12} opacity={0.75} duration={9000} />
        <FloatingHeart left="94%" color="#C6A0FF" size={9} opacity={0.8} duration={13000} />
        </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.brand}>LOVELOCK</Text>
            <Text style={styles.brandCaption}>A LITTLE WORLD, JUST FOR TWO</Text>
          </View>
          <View style={styles.headerActions}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Notifications"
              style={styles.roundAction}
              onPress={() => alert('Notifications coming soon!')}
            >
              <AppIcon name="notifications" size={19} color="#FFD7F4" />
              <View style={styles.notificationDot} />
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Settings"
              style={styles.roundAction}
              onPress={onOpenProfile}
            >
              <AppIcon name="settings" size={19} color="#D8D1FF" />
            </Pressable>
          </View>
        </View>

        <View style={styles.welcomeBlock}>
          <Text style={styles.eyebrow}>YOUR PRIVATE UNIVERSE</Text>
          <Text style={styles.greeting}>
            Hello, {firstName}
            <Text style={styles.greetingHeart}> ♥︎</Text>
          </Text>
          <Text style={styles.subtitle}>
            Every love story deserves a world of its own.
          </Text>
        </View>

        {/* Main glass feature card */}
        <View style={styles.heroOuter}>
          <LinearGradient
            colors={['rgba(255,255,255,0.23)', 'rgba(255, 95, 207, 0.10)', 'rgba(75, 205, 255, 0.10)', 'rgba(255,255,255,0.09)']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.heroGlassBorder}
          >
            <LinearGradient
              colors={['rgba(57, 22, 77, 0.98)', 'rgba(28, 24, 76, 0.97)', 'rgba(10, 39, 65, 0.98)', 'rgba(39, 16, 57, 0.98)']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.heroCard}
            >
              
              <View style={styles.heroTopLine}>
                <View style={styles.liveLabel}>
                  <View style={styles.liveDot} />
                  <Text style={styles.liveText}>{isConnected ? 'YOUR LOVE STORY' : 'A WORLD FOR TWO'}</Text>
                </View>
                <AppIcon name="heart" size={20} color="#FF8BD8" />
              </View>

              <View style={styles.heartStage}>
                <View style={styles.heartHaloOuter} />
                <View style={styles.heartHaloInner} />
                <LinearGradient
                  colors={['#FFF6D9', '#FF77D2', '#B35CFF', '#55DFFF']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.heartIconShell}
                >
                  <AppIcon name="heart" size={58} color="#FFFFFF" />
                </LinearGradient>
                <View style={styles.heartSparkOne} />
                <View style={styles.heartSparkTwo} />
              </View>

              {isConnected ? (
                <>
                  <Text style={styles.heroKicker}>BETTER, TOGETHER</Text>
                  <Text style={styles.heroTitle}>Your story continues</Text>
                  <Text style={styles.heroPartner}>{partnerName}</Text>
                  <Text style={styles.heroDescription}>
                    Your little universe is waiting for you both.
                  </Text>
                </>
              ) : (
                <>
                  <Text style={styles.heroKicker}>SOMEWHERE BETWEEN</Text>
                  <Text style={styles.heroTitle}>Two hearts. One world.</Text>
                  <Text style={styles.heroPartner}>Your story starts here.</Text>
                  <Text style={styles.heroDescription}>
                    Invite your person and make this space yours.
                  </Text>
                </>
              )}

              <View style={styles.heroDivider}>
                <View style={styles.dividerLine} />
                <View style={styles.dividerGem}>
                  <AppIcon name="heart" size={10} color="#FFC4ED" />
                </View>
                <View style={styles.dividerLine} />
              </View>

              <Pressable
                accessibilityRole="button"
                onPress={isConnected ? onOpenChat : onConnectPartner}
                style={({ pressed }) => [styles.ctaPressable, pressed && styles.pressed]}
              >
                <LinearGradient
                  colors={['#FF5EAA', '#D94DFF', '#6E78FF', '#35CFFF']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.cta}
                >
                  <Text style={styles.ctaText}>
                    {isConnected ? 'OPEN YOUR PRIVATE CHAT' : 'CONNECT YOUR PARTNER'}
                  </Text>
                  <View style={styles.ctaArrow}>
                    <AppIcon name="chevronRight" size={17} color="#FFFFFF" />
                  </View>
                </LinearGradient>
              </Pressable>
              <Text style={styles.secureCaption}>PRIVATE BY DESIGN  ·  MADE WITH LOVE</Text>
            </LinearGradient>
          </LinearGradient>
        </View>

        <View style={styles.sectionHeading}>
          <View>
            <Text style={styles.sectionEyebrow}>EXPLORE YOUR SPACE</Text>
            <Text style={styles.sectionTitle}>Your love space</Text>
          </View>
          <View style={styles.sectionAccent} />
        </View>
        <Text style={styles.sectionDescription}>
          Little moments, meaningful connections.
        </Text>

        <View style={styles.featureGrid}>
          <FeatureCard
            title="Partner"
            description={isConnected ? 'Your connection' : 'Find your person'}
            icon="connection"
            accent="#FF78C8"
            onPress={onConnectPartner}
          />
          <FeatureCard
            title="Messages"
            description="Private conversations"
            icon="chat"
            accent="#45DFFF"
            onPress={onOpenChat}
          />
          <FeatureCard
            title="Memories"
            description="A place for your moments"
            icon="heart"
            accent="#B58AFF"
            onPress={() => alert('Memories vault coming in Version 2!')}
          />
          <FeatureCard
            title="My profile"
            description="Your account and settings"
            icon="profile"
            accent="#FFC46B"
            onPress={onOpenProfile}
          />
        </View>

        <View style={styles.footer}>
          <View style={styles.footerLine} />
          <Text style={styles.footerText}>LOVELOCK</Text>
          <Text style={styles.footerSubtext}>YOUR PRIVATE WORLD</Text>
        </View>
      </ScrollView>

      <View style={styles.bottomBarWrap}>
        <View style={styles.bottomBarGlow} />
        <View style={styles.bottomBar}>
          <View style={styles.navActive}>
            <AppIcon name="home" size={21} color="#FF8BD8" />
            <Text style={styles.navActiveText}>HOME</Text>
          </View>
          <Pressable style={styles.navItem} onPress={onOpenChat}>
            <AppIcon name="chat" size={21} color="#A8A8C9" />
          </Pressable>
          <Pressable
            style={styles.navItem}
            onPress={() => alert('Memories coming in Version 2!')}
          >
            <AppIcon name="heart" size={21} color="#A8A8C9" />
          </Pressable>
          <Pressable style={styles.navItem} onPress={onOpenProfile}>
            <AppIcon name="profile" size={21} color="#A8A8C9" />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

type FloatingHeartProps = {
  left?: `${number}%`;
  right?: `${number}%`;
  color: string;
  size: number;
  opacity: number;
  duration: number;
};

function FloatingHeart({
  left,
  right,
  color,
  size,
  opacity,
  duration,
 }: FloatingHeartProps) {
  const progress = useRef(new Animated.Value(0)).current;
  const screenHeight = Dimensions.get('window').height;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.timing(progress, {
        toValue: 1,
        duration,
        useNativeDriver: true,
      }),
    );

    animation.start();

    return () => animation.stop();
  }, [duration, progress]);

  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        top: 0,
        left,
        right,
        opacity: progress.interpolate({
          inputRange: [0, 0.08, 0.85, 1],
          outputRange: [0, opacity, opacity, 0],
        }),
        transform: [
          {
            translateY: progress.interpolate({
              inputRange: [0, 1],
              outputRange: [-30, screenHeight + 30],
            }),
          },
        ],
      }}
    >
      <Text style={{ color, fontSize: size }}>♥︎</Text>
    </Animated.View>
  );
}

type FeatureIconName = 'connection' | 'chat' | 'heart' | 'profile';

type FeatureCardProps = {
  title: string;
  description: string;
  icon: FeatureIconName;
  accent: string;
  onPress: () => void;
};

function FeatureCard({
  title,
  description,
  icon,
  accent,
  onPress,
}: FeatureCardProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.featurePressable, pressed && styles.pressed]}
    >
      <LinearGradient
        colors={['rgba(255,255,255,0.18)', 'rgba(255, 104, 210, 0.07)', 'rgba(66, 206, 255, 0.07)', 'rgba(255,255,255,0.07)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.featureBorder}
      >
        <LinearGradient
          colors={['rgba(42, 29, 78, 0.97)', 'rgba(16, 37, 69, 0.98)', 'rgba(35, 20, 59, 0.98)']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.featureCard}
        >
          <View style={[styles.featureIconHalo, { borderColor: `${accent}75` }]}>
            <View style={[styles.featureIconCore, { backgroundColor: `${accent}20` }]}>
              <AppIcon name={icon} size={23} color={accent} />
            </View>
          </View>
          <View style={styles.featureTextBlock}>
            <Text style={styles.featureTitle}>{title}</Text>
            <Text style={styles.featureDescription}>{description}</Text>
          </View>
          <View style={[styles.featureArrow, { borderColor: `${accent}55` }]}>
            <AppIcon name="chevronRight" size={13} color={accent} />
          </View>
        </LinearGradient>
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#000000',
  },
  ambientTop: {
    position: 'absolute',
    top: -80,
    left: width * 0.08,
    width: width * 0.9,
    height: 330,
    borderRadius: 180,
    overflow: 'hidden',
  },
  ambientSide: {
    position: 'absolute',
    top: 360,
    left: -150,
    width: 280,
    height: 400,
    borderRadius: 150,
    overflow: 'hidden',
  },
  ambientGradient: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 21,
    paddingTop: 54,
    paddingBottom: 125,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  brand: {
    color: '#FFF1FC',
    fontSize: 21,
    fontWeight: '900',
    letterSpacing: 3.2,
    textShadowColor: 'rgba(255, 93, 208, 0.8)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 14,
  },
  brandCaption: {
    color: '#B9B2E8',
    fontSize: 8,
    letterSpacing: 2.1,
    marginTop: 5,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 10,
  },
  roundAction: {
    width: 43,
    height: 43,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(35, 29, 75, 0.88)',
    borderWidth: 1,
    borderColor: 'rgba(126, 218, 255, 0.55)',
    shadowColor: '#6D74FF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.38,
    shadowRadius: 12,
    elevation: 7,
  },
  notificationDot: {
    position: 'absolute',
    top: 9,
    right: 10,
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#FF82D4',
  },
  welcomeBlock: {
    marginTop: 42,
    marginBottom: 25,
  },
  eyebrow: {
    color: '#B9B2E8',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 2.5,
    marginBottom: 9,
  },
  greeting: {
    color: '#FFF5FF',
    fontSize: 29,
    fontWeight: '800',
    letterSpacing: 0.1,
    textShadowColor: 'rgba(233, 99, 212, 0.42)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 12,
  },
  greetingHeart: {
    color: '#FF83D2',
  },
  subtitle: {
    color: '#C2C9E8',
    fontSize: 12,
    marginTop: 8,
    letterSpacing: 0.15,
  },
  heroOuter: {
    borderRadius: 31,
    shadowColor: '#D94FCB',
    shadowOffset: { width: 0, height: 9 },
    shadowOpacity: 0.3,
    shadowRadius: 22,
    elevation: 13,
  },
  heroGlassBorder: {
    borderRadius: 31,
    padding: 1.2,
  },
  heroCard: {
    borderRadius: 30,
    paddingHorizontal: 21,
    paddingTop: 20,
    paddingBottom: 17,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(103, 218, 255, 0.34)',
  },
  
  heroTopLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  liveLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#FF86D6',
    shadowColor: '#FF86D6',
    shadowOpacity: 0.9,
    shadowRadius: 7,
    elevation: 4,
  },
  liveText: {
    color: '#F4C9ED',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 2,
  },
  heartStage: {
    height: 142,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 7,
    marginBottom: 3,
  },
  heartHaloOuter: {
    position: 'absolute',
    width: 128,
    height: 128,
    borderRadius: 64,
    borderWidth: 1,
    borderColor: 'rgba(82, 221, 255, 0.24)',
    backgroundColor: 'rgba(77, 187, 255, 0.07)',
  },
  heartHaloInner: {
    position: 'absolute',
    width: 98,
    height: 98,
    borderRadius: 49,
    borderWidth: 1,
    borderColor: 'rgba(197, 157, 255, 0.36)',
    backgroundColor: 'rgba(155, 112, 255, 0.10)',
  },
  heartIconShell: {
    width: 78,
    height: 78,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#FF65C9',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.72,
    shadowRadius: 22,
    elevation: 12,
  },
  heartSparkOne: {
    position: 'absolute',
    top: 27,
    right: '27%',
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#B7F0FF',
    shadowColor: '#7DEBFF',
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 4,
  },
  heartSparkTwo: {
    position: 'absolute',
    bottom: 26,
    left: '27%',
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#FFB7E8',
  },
  heroKicker: {
    color: '#A9D9FF',
    fontSize: 9,
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: 2.4,
    marginTop: 2,
  },
  heroTitle: {
    color: '#FFF1FC',
    fontSize: 23,
    fontWeight: '800',
    textAlign: 'center',
    marginTop: 7,
    letterSpacing: 0.1,
  },
  heroPartner: {
    color: '#FF8BD8',
    fontSize: 18,
    fontWeight: '800',
    textAlign: 'center',
    marginTop: 5,
    textShadowColor: 'rgba(255, 93, 208, 0.55)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 11,
  },
  heroDescription: {
    color: '#B9CBE8',
    fontSize: 11,
    lineHeight: 18,
    textAlign: 'center',
    marginTop: 10,
  },
  heroDivider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 21,
    marginBottom: 17,
    gap: 10,
  },
  dividerLine: {
    height: 1,
    flex: 1,
    backgroundColor: 'rgba(222, 151, 255, 0.28)',
  },
  dividerGem: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(70, 205, 255, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(94, 220, 255, 0.48)',
  },
  ctaPressable: {
    borderRadius: 16,
    shadowColor: '#E45BCB',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.42,
    shadowRadius: 13,
    elevation: 8,
  },
  cta: {
    minHeight: 54,
    borderRadius: 16,
    paddingHorizontal: 17,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.45)',
  },
  ctaText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.25,
  },
  ctaArrow: {
    marginLeft: 9,
  },
  pressed: {
    opacity: 0.82,
    transform: [{ scale: 0.985 }],
  },
  secureCaption: {
    color: '#9188B2',
    fontSize: 8,
    textAlign: 'center',
    letterSpacing: 1.7,
    marginTop: 14,
  },
  sectionHeading: {
    marginTop: 34,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionEyebrow: {
    color: '#A79ACB',
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 2.2,
    marginBottom: 6,
  },
  sectionTitle: {
    color: '#FFF5FF',
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  sectionAccent: {
    width: 38,
    height: 3,
    borderRadius: 2,
    backgroundColor: '#D96BE7',
    shadowColor: '#D96BE7',
    shadowOpacity: 0.9,
    shadowRadius: 8,
    elevation: 4,
  },
  sectionDescription: {
    color: '#AFAAC8',
    fontSize: 11,
    marginTop: 6,
    marginBottom: 16,
  },
  featureGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 12,
  },
  featurePressable: {
    width: '48.2%',
    borderRadius: 20,
  },
  featureBorder: {
    borderRadius: 20,
    padding: 1,
  },
  featureCard: {
    minHeight: 145,
    borderRadius: 19,
    padding: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(213, 198, 255, 0.13)',
  },
  featureIconHalo: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 15,
    backgroundColor: 'rgba(255,255,255,0.055)',
  },
  featureIconCore: {
    width: 37,
    height: 37,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureTextBlock: {
    flex: 1,
  },
  featureTitle: {
    color: '#F8F2FF',
    fontSize: 14,
    fontWeight: '800',
  },
  featureDescription: {
    color: '#AFAAC8',
    fontSize: 10,
    lineHeight: 15,
    marginTop: 5,
  },
  featureArrow: {
    position: 'absolute',
    right: 12,
    top: 14,
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    alignItems: 'center',
    marginTop: 32,
    marginBottom: 8,
  },
  footerLine: {
    width: 55,
    height: 1,
    backgroundColor: 'rgba(218, 133, 231, 0.5)',
    marginBottom: 13,
  },
  footerText: {
    color: '#D9C6EA',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 3,
  },
  footerSubtext: {
    color: '#777293',
    fontSize: 7,
    letterSpacing: 2,
    marginTop: 5,
  },
  bottomBarWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
  },
  bottomBarGlow: {
    height: 1,
    backgroundColor: 'rgba(223, 105, 226, 0.6)',
    shadowColor: '#6D74FF',
    shadowOpacity: 0.8,
    shadowRadius: 8,
  },
  bottomBar: {
    height: 76,
    paddingBottom: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.98)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(100, 206, 255, 0.26)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  navItem: {
    flex: 1,
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navActive: {
    flex: 1,
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  navActiveText: {
    color: '#76E5FF',
    fontSize: 7,
    fontWeight: '900',
    letterSpacing: 1.2,
  },
});
