import AppIcon from '../components/AppIcon';
import React, { useEffect, useRef, useState } from 'react';

import {
  Animated,
  Image,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

type Props = {
  userName: string;
  partnerName: string;
  relationshipStartDate: Date;
  onOpenChat: () => void;
  onOpenBreakup: () => void;
  onOpenSettings: () => void;
  onOpenProfile: () => void;
};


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
              toValue: 0.85,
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
        zIndex: 10,
      }}
    >
      <AppIcon name="heart" size={size} color={color} />
    </Animated.View>
  );
}


function TwinkleStar({
  color,
  delay,
  left,
  top,
  size,
}: {
  color: string;
  delay: number;
  left: number;
  top: number;
  size: number;
}) {
  const opacity = useRef(new Animated.Value(0.2)).current;
  const scale = useRef(new Animated.Value(0.6)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.parallel([
          Animated.sequence([
            Animated.timing(opacity, {
              toValue: 1,
              duration: 700,
              useNativeDriver: true,
            }),
            Animated.timing(opacity, {
              toValue: 0.2,
              duration: 1000,
              useNativeDriver: true,
            }),
          ]),
          Animated.sequence([
            Animated.timing(scale, {
              toValue: 1.4,
              duration: 700,
              useNativeDriver: true,
            }),
            Animated.timing(scale, {
              toValue: 0.6,
              duration: 1000,
              useNativeDriver: true,
            }),
          ]),
        ]),
      ]),
    );

    animation.start();
    return () => animation.stop();
  }, [delay, opacity, scale]);

  return (
    <Animated.Text
      pointerEvents="none"
      style={{
        position: 'absolute',
        left,
        top,
        fontSize: size,
        color,
        opacity,
        textShadowColor: color,
        textShadowRadius: size > 15 ? 18 : 9,
        transform: [{ scale }],
      }}
    >
      ✦
    </Animated.Text>
  );
}

function FireworkBurst({
  color,
  delay,
}: {
  color: string;
  delay: number;
}) {
    const galaxyColors = [
    '#FF78C8',
    '#42DFFF',
    '#B98AFF',
    '#FFD76A',
    '#FFFFFF',
    '#6FA8FF',
    '#FF9D5C',
    '#D9B8FF',
    ];
  const stars = [
    { left: 10, top: 15, size: 8 },
    { left: 45, top: 35, size: 13 },
    { left: 85, top: 10, size: 7 },
    { left: 115, top: 45, size: 10 },
    { left: 25, top: 85, size: 15 },
    { left: 70, top: 75, size: 8 },
    { left: 105, top: 105, size: 13 },
    { left: 5, top: 125, size: 7 },
    { left: 55, top: 145, size: 10 },
    { left: 135, top: 145, size: 8 },
    { left: 145, top: 75, size: 15 },
    { left: 90, top: 125, size: 6 },
  ];

  return (
    <View
      pointerEvents="none"
      style={{
        position: 'absolute',
        width: 170,
        height: 170,
      }}
    >
      {stars.map((star, index) => (
        <TwinkleStar
          key={index}
          color={galaxyColors[index % galaxyColors.length]}
          delay={delay + index * 180}
          left={star.left}
          top={star.top}
          size={star.size}
        />
      ))}
    </View>
  );
}


function CupidAnimation() {
  const arrowX = useRef(new Animated.Value(-65)).current;
  const arrowOpacity = useRef(new Animated.Value(0)).current;
  const heartScale = useRef(new Animated.Value(1)).current;
  const [shooting, setShooting] = React.useState(false);

  useEffect(() => {
    let mounted = true;

    const shoot = () => {
      if (!mounted) return;

      arrowX.setValue(0);
      arrowOpacity.setValue(1);
      heartScale.setValue(1);
      setShooting(true);

      Animated.sequence([
        Animated.delay(1000),
        Animated.timing(arrowX, {
          toValue: 35,
          duration: 900,
          useNativeDriver: true,
        }),
        Animated.sequence([
          Animated.timing(heartScale, {
            toValue: 1.45,
            duration: 180,
            useNativeDriver: true,
          }),
          Animated.timing(heartScale, {
            toValue: 1,
            duration: 350,
            useNativeDriver: true,
          }),
        ]),
        Animated.timing(arrowOpacity, {
          toValue: 0,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start(() => {
        if (mounted) setShooting(false);
      });
    };

    shoot();
    const interval = setInterval(shoot, 15000);

    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, [arrowOpacity, arrowX, heartScale]);

  return (
    <View
      style={{
        width: 56,
        height: 56,
        backgroundColor: 'transparent',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'visible',
        
      }}
    >
      <Animated.View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          transform: [{ scale: heartScale }],
        }}
      >
        <Image
          source={require('../../assets/cupid.png')}
          style={{
            width: 38,
            height: 42,
            resizeMode: 'contain',
          }}
        />

        <AppIcon
          name="heart"
          size={27}
          color="#D58BFF"
        />
      </Animated.View>

      <Animated.Text
        style={{
          position: 'absolute',
          left: 3,
          top: 17,
          fontSize: 20,
          color: '#e0d2ef',
          opacity: arrowOpacity,
          textShadowColor: '#70b9ca',
          textShadowRadius: 10,
          transform: [{ translateX: arrowX }],
        }}
      >
        ➶
      </Animated.Text>
    </View>
  );

}

export default function PremiumConnectedCoupleScreen({
  userName,
  partnerName,
  relationshipStartDate,
  onOpenChat,
  onOpenBreakup,
  onOpenSettings,
  onOpenProfile,
}: Props) {
  const heartScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(heartScale, {
          toValue: 1.13,
          duration: 900,
          useNativeDriver: true,
        }),
        Animated.timing(heartScale, {
          toValue: 1,
          duration: 900,
          useNativeDriver: true,
        }),
      ]),
    );
    animation.start();
    return () => animation.stop();
  }, [heartScale]);

  const calculateDays = () => {
    const start = new Date(relationshipStartDate);
    const now = new Date();
    start.setHours(0, 0, 0, 0);
    now.setHours(0, 0, 0, 0);
    return Math.max(1, Math.floor((now.getTime() - start.getTime()) / 86400000) + 1);
  };

  const daysTogether = calculateDays();
  const getInitial = (name: string) => name.trim().charAt(0).toUpperCase() || '?';

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      {/* Falling neon hearts */}
        <FloatingHeart left={5} delay={0} duration={18000} size={19} color="#ddff78" />
        <FloatingHeart left={18} delay={2500} duration={20000} size={15} color="#42DFFF" />
        <FloatingHeart left={32} delay={5000} duration={17000} size={22} color="#B98AFF" />
        <FloatingHeart left={48} delay={1500} duration={19000} size={17} color="#bc294e" />
        <FloatingHeart left={63} delay={4000} duration={20000} size={20} color="#52ff94" />
        <FloatingHeart left={78} delay={6500} duration={18000} size={16} color="#dcced6" />
        <FloatingHeart left={92} delay={3000} duration={19000} size={21} color="#563e7a" />

      <LinearGradient
        colors={['#05030D', '#100824', '#071629', '#090516', '#03030A']}
        locations={[0, 0.28, 0.58, 0.82, 1]}
        style={StyleSheet.absoluteFill}
      />

      {/* Ambient neon heart decorations */}
      <View pointerEvents="none" style={styles.glowPink}>
        <AppIcon name="heart" size={190} color="rgba(255, 91, 190, 0.12)" />
      </View>
      <View pointerEvents="none" style={styles.glowCyan}>
        <AppIcon name="heart" size={145} color="rgba(58, 215, 255, 0.10)" />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.logo}>LOVELOCK</Text>
            <Text style={styles.tagline}>YOUR WORLD FOR TWO</Text>
          </View>

          <View style={styles.headerActions}>
            <Pressable style={styles.headerButton} onPress={onOpenProfile}>
              <AppIcon name="profile" size={20} color="#FF8FD5" />
            </Pressable>
            <Pressable style={styles.headerButton} onPress={onOpenSettings}>
              <AppIcon name="settings" size={20} color="#52DFFF" />
            </Pressable>
          </View>
        </View>

        <View style={styles.greeting}>
          <Text style={styles.eyebrow}>YOUR STORY, YOUR SPACE</Text>
          <Text style={styles.greetingTitle}>Your love story,</Text>
          <View style={styles.greetingLine}>
            <Text style={styles.greetingHighlight}>together.</Text>
            <AppIcon name="heart" size={25} color="#FF78C8" />
          </View>
          <Text style={styles.subtitle}>
            A special place that belongs to both of you.
          </Text>
        </View>

        <LinearGradient
          colors={['#251044', '#17102F', '#0C2038']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.coupleCardOuter}
        >
          <View style={styles.coupleCard}>
            <View style={styles.cardTopRow}>
              <Text style={styles.cardLabel}>YOUR LOVE STORY</Text>
              <View style={styles.livePill}>
                <View style={styles.liveDot} />
                <Text style={styles.liveText}>CONNECTED</Text>
              </View>
            </View>

            <View style={styles.coupleRow}>
              <View style={styles.person}>
                <LinearGradient
                  colors={['#FF78C8', '#A855F7', '#42DFFF']}
                  style={styles.avatarRing}
                >
                  <View style={styles.avatarInner}>
                    <Text style={styles.avatarText}>{getInitial(userName)}</Text>
                  </View>
                </LinearGradient>
                <Text style={styles.personName}>{userName}</Text>
                <Text style={styles.personLabel}>YOU</Text>
              </View>

              <CupidAnimation />

              <View style={styles.person}>
                <LinearGradient
                  colors={['#42DFFF', '#8B5CF6', '#FF78C8']}
                  style={styles.avatarRing}
                >
                  <View style={styles.avatarInner}>
                    <Text style={styles.avatarText}>{getInitial(partnerName)}</Text>
                  </View>
                </LinearGradient>
                <Text style={styles.personName}>{partnerName}</Text>
                <Text style={styles.personLabel}>YOUR PERSON</Text>
              </View>
            </View>

            <View style={styles.connectionBadge}>
              <AppIcon name="heart" size={13} color="#FF8FD5" />
              <Text style={styles.connectionText}>TWO HEARTS · ONE WORLD</Text>
            </View>
          </View>
        </LinearGradient>

        <View style={styles.durationCard}>
          <View style={styles.durationIcon}>
            <AppIcon name="heart" size={19} color="#FF8FD5" />
          </View>
          <Text style={styles.sectionLabel}>EVERY DAY IS A MEMORY</Text>
          <View pointerEvents="none" style={styles.fireworkLeft}>
            <FireworkBurst color="#FF78C8" delay={0} />
            </View>

            <View pointerEvents="none" style={styles.fireworkRight}>
            <FireworkBurst color="#42DFFF" delay={700} />
            </View>

            <View pointerEvents="none" style={styles.fireworkTop}>
            <FireworkBurst color="#B98AFF" delay={1400} />
            </View>
          <Text
            style={[
                styles.durationNumber,
                {
                color: [
                    '#FF78C8', // Neon pink
                    '#42DFFF', // Cyan
                    '#B98AFF', // Purple
                    '#FFD76A', // Gold
                    '#6FA8FF', // Blue
                    '#72F5C2', // Mint
                    '#FFFFFF', // White
                ][(daysTogether - 1) % 7],
                },
            ]}
            >
            {daysTogether}
            </Text>
          <Text style={styles.durationTitle}>
            {daysTogether === 1 ? 'DAY TOGETHER' : 'DAYS TOGETHER'}
          </Text>
          <Text style={styles.durationSubtitle}>
            And many more beautiful moments to come.
          </Text>
          <View style={styles.durationAccent} />
        </View>

        <Pressable onPress={onOpenChat} style={styles.chatPressable}>
          <LinearGradient
            colors={['#FF8FD5', '#C77DFF', '#55DFFF']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.chatButton}
          >
            <View style={styles.chatIconShell}>
              <AppIcon name="chat" size={24} color="#FFFFFF" />
            </View>
            <View style={styles.chatTextContainer}>
              <Text style={styles.chatTitle}>YOUR PRIVATE CHAT</Text>
              <Text style={styles.chatSubtitle}>Talk, share and stay close.</Text>
            </View>
            <AppIcon name="chevronRight" size={22} color="#FFFFFF" />
          </LinearGradient>
        </Pressable>

        <View style={styles.sectionHeading}>
          <View>
            <Text style={styles.eyebrow}>MADE FOR BOTH OF YOU</Text>
            <Text style={styles.sectionTitle}>Your shared space</Text>
          </View>
          <View style={styles.headingAccent} />
        </View>

        <View style={styles.optionsGrid}>
          <Pressable style={styles.optionCard} onPress={onOpenSettings}>
            <View style={styles.optionIconPink}>
              <AppIcon name="connection" size={23} color="#FF8FD5" />
            </View>
            <Text style={styles.optionTitle}>Relationship</Text>
            <Text style={styles.optionDescription}>Your connection details</Text>
          </Pressable>

          <Pressable
            style={styles.optionCard}
            onPress={() => alert('Memories vault is planned for Version 2.')}
          >
            <View style={styles.optionIconCyan}>
              <AppIcon name="heart" size={23} color="#52DFFF" />
            </View>
            <Text style={styles.optionTitle}>Memories</Text>
            <Text style={styles.optionDescription}>Coming in Version 2</Text>
          </Pressable>
        </View>

        <Pressable style={styles.breakupButton} onPress={onOpenBreakup}>
          <View style={styles.breakupIcon}>
            <AppIcon name="connection" size={20} color="#FF8FD5" />
          </View>
          <View style={styles.breakupTextWrap}>
            <Text style={styles.breakupTitle}>RELATIONSHIP MANAGEMENT</Text>
            <Text style={styles.breakupDescription}>
              View relationship and breakup options
            </Text>
          </View>
          <AppIcon name="chevronRight" size={22} color="#52DFFF" />
        </Pressable>

        <Text style={styles.footer}>TWO HEARTS · ONE PRIVATE WORLD</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#03030A',
  },
  scroll: {
    paddingHorizontal: 21,
    paddingTop: 48,
    paddingBottom: 35,
  },
  glowPink: {
    position: 'absolute',
    top: 155,
    right: -35,
    width: 220,
    height: 220,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glowCyan: {
    position: 'absolute',
    top: 505,
    left: -48,
    width: 190,
    height: 190,
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logo: {
    color: '#FFF1FC',
    fontSize: 21,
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
  headerActions: {
    flexDirection: 'row',
    gap: 9,
  },
  headerButton: {
    width: 43,
    height: 43,
    borderRadius: 22,
    backgroundColor: 'rgba(24, 18, 48, 0.92)',
    borderWidth: 1,
    borderColor: 'rgba(190, 130, 255, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  greeting: {
    marginTop: 31,
    marginBottom: 23,
  },
  eyebrow: {
    color: '#52DFFF',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 2,
    marginBottom: 8,
  },
  greetingTitle: {
    color: '#FFF1FC',
    fontSize: 25,
    fontWeight: '800',
  },
  greetingLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  greetingHighlight: {
    color: '#FF8FD5',
    fontSize: 30,
    fontWeight: '900',
    textShadowColor: 'rgba(255, 79, 203, 0.75)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 15,
  },
  subtitle: {
    color: '#B9B2E8',
    fontSize: 12,
    marginTop: 9,
  },
  coupleCardOuter: {
    borderRadius: 27,
    padding: 1.3,
    shadowColor: '#A855F7',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.22,
    shadowRadius: 18,
    elevation: 8,
  },
  coupleCard: {
    borderRadius: 26,
    padding: 19,
    backgroundColor: 'rgba(10, 8, 27, 0.82)',
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardLabel: {
    color: '#E6B8FF',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 2,
  },
  livePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(66, 223, 255, 0.10)',
    borderWidth: 1,
    borderColor: 'rgba(66, 223, 255, 0.30)',
    borderRadius: 20,
    paddingHorizontal: 9,
    paddingVertical: 6,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#42DFFF',
  },
  liveText: {
    color: '#8DEBFF',
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  coupleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 31,
    marginBottom: 25,
  },
  person: {
    flex: 1,
    alignItems: 'center',
  },
  avatarRing: {
    width: 78,
    height: 78,
    borderRadius: 40,
    padding: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInner: {
    width: '100%',
    height: '100%',
    borderRadius: 38,
    backgroundColor: '#17132D',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  avatarText: {
    color: '#FFF1FC',
    fontSize: 29,
    fontWeight: '900',
  },
  personName: {
    color: '#FFF1FC',
    fontSize: 13,
    fontWeight: '900',
    textAlign: 'center',
    marginTop: 12,
  },
  personLabel: {
    color: '#FF8FD5',
    fontSize: 8,
    letterSpacing: 1,
    fontWeight: '900',
    marginTop: 5,
  },
  heartWrapper: {
    width: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heartHalo: {
    width: 49,
    height: 49,
    borderRadius: 25,
    backgroundColor: 'rgba(255, 120, 200, 0.10)',
    borderWidth: 1,
    borderColor: 'rgba(255, 120, 200, 0.24)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  connectionBadge: {
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(255, 120, 200, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 120, 200, 0.22)',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 9,
  },
  connectionText: {
    color: '#F5C7EA',
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1,
  },

fireworkLeft: {
  position: 'absolute',
  left: 15,
  top: 75,
},
fireworkRight: {
  position: 'absolute',
  right: 15,
  top: 75,
},
fireworkTop: {
  position: 'absolute',
  alignSelf: 'center',
  top: 35,
},

  durationCard: {
    position: 'relative',
    overflow: 'hidden',
    backgroundColor: 'rgba(0, 0, 0, 0.92)',
    borderRadius: 23,
    padding: 21,
    marginTop: 19,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(115, 103, 205, 0.55)',
  },
  durationIcon: {
    width: 39,
    height: 39,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 120, 200, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  sectionLabel: {
    color: '#B9B2E8',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 2,
  },
  durationNumber: {
    color: '#FF8FD5',
    fontSize: 62,
    fontWeight: '900',
    marginTop: 4,
    textShadowColor: 'rgba(255, 79, 203, 0.55)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 15,
  },
  durationTitle: {
    color: '#FFF1FC',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 2,
  },
  durationSubtitle: {
    color: '#B9B2E8',
    fontSize: 10,
    marginTop: 10,
    textAlign: 'center',
  },
  durationAccent: {
    position: 'absolute',
    top: 0,
    right: 25,
    width: 48,
    height: 3,
    borderRadius: 2,
    backgroundColor: '#42DFFF',
  },
  chatPressable: {
    marginTop: 19,
    borderRadius: 18,
    shadowColor: '#FF78C8',
    shadowOffset: { width: 0, height: 7 },
    shadowOpacity: 0.24,
    shadowRadius: 14,
    elevation: 7,
  },
  chatButton: {
    borderRadius: 18,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  chatIconShell: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chatTextContainer: {
    flex: 1,
  },
  chatTitle: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1,
  },
  chatSubtitle: {
    color: '#FFFFFF',
    opacity: 0.88,
    fontSize: 10,
    marginTop: 5,
  },
  sectionHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 29,
    marginBottom: 14,
  },
  sectionTitle: {
    color: '#FFF1FC',
    fontSize: 17,
    fontWeight: '900',
  },
  headingAccent: {
    width: 38,
    height: 3,
    borderRadius: 2,
    backgroundColor: '#FF78C8',
    shadowColor: '#FF78C8',
    shadowRadius: 8,
    shadowOpacity: 0.8,
  },
  optionsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  optionCard: {
    flex: 1,
    minHeight: 137,
    backgroundColor: 'rgba(20, 16, 43, 0.92)',
    borderRadius: 19,
    padding: 15,
    borderWidth: 1,
    borderColor: 'rgba(115, 103, 205, 0.48)',
    justifyContent: 'center',
  },
  optionIconPink: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 120, 200, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  optionIconCyan: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: 'rgba(66, 223, 255, 0.10)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  optionTitle: {
    color: '#FFF1FC',
    fontSize: 12,
    fontWeight: '900',
  },
  optionDescription: {
    color: '#B9B2E8',
    fontSize: 9,
    marginTop: 6,
  },
  breakupButton: {
    marginTop: 19,
    backgroundColor: 'rgba(20, 16, 43, 0.94)',
    borderWidth: 1,
    borderColor: 'rgba(115, 103, 205, 0.50)',
    borderRadius: 17,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  breakupIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: 'rgba(255, 120, 200, 0.11)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  breakupTextWrap: {
    flex: 1,
  },
  breakupTitle: {
    color: '#F5C7EA',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  breakupDescription: {
    color: '#B9B2E8',
    fontSize: 10,
    marginTop: 6,
    paddingRight: 8,
  },
  footer: {
    color: '#8E88B5',
    fontSize: 8,
    textAlign: 'center',
    letterSpacing: 2,
    marginTop: 27,
  },
});
