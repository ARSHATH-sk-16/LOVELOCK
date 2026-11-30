import AppIcon from '../components/AppIcon';
import { useEffect, useRef } from 'react';
import {
    Animated,
    Pressable,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../theme/colors';

type Props = {
  userName: string;
  partnerName: string;
  relationshipStartDate: Date;
  onOpenChat: () => void;
  onOpenBreakup: () => void;
  onOpenSettings: () => void;
  onOpenProfile: () => void;
};

export default function ConnectedCoupleScreen({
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
          toValue: 1.12,
          duration: 850,
          useNativeDriver: true,
        }),
        Animated.timing(heartScale, {
          toValue: 1,
          duration: 850,
          useNativeDriver: true,
        }),
      ])
    );

    animation.start();

    return () => animation.stop();
  }, [heartScale]);

  const calculateDays = () => {
    const start = new Date(relationshipStartDate);
    const now = new Date();

    start.setHours(0, 0, 0, 0);
    now.setHours(0, 0, 0, 0);

    return Math.max(
      1,
      Math.floor(
        (now.getTime() - start.getTime()) / 86400000
      ) + 1
    );
  };

  const daysTogether = calculateDays();

  const getInitial = (name: string) =>
    name.trim().charAt(0).toUpperCase() || '?';

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <LinearGradient
        colors={[
          Colors.midnightBlack,
          Colors.deepPurple,
          Colors.rockstarBlue,
        ]}
        locations={[0, 0.55, 1]}
        style={StyleSheet.absoluteFill}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        {/* HEADER */}

        <View style={styles.header}>
          <View>
            <Text style={styles.logo}>LOVELOCK</Text>
            <Text style={styles.tagline}>
              YOUR WORLD FOR TWO
            </Text>
          </View>

          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Pressable
              style={styles.settingsButton}
              onPress={onOpenProfile}
            >
              <AppIcon name="profile" size={21} color={Colors.softRose} />
            </Pressable>

            <Pressable
              style={styles.settingsButton}
              onPress={onOpenSettings}
            >
              <AppIcon name="settings" size={21} color={Colors.softRose} />
            </Pressable>
          </View>

        </View>

        {/* GREETING */}

        <View style={styles.greeting}>
          <Text style={styles.greetingTitle}>
            Your love story,
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Text style={styles.greetingHighlight}>
              together.
            </Text>
            <AppIcon
              name="heart"
              size={25}
              color={Colors.lovePink}
            />
          </View>
          <Text style={styles.subtitle}>
            A special place that belongs to both of you.
          </Text>
        </View>

        {/* COUPLE CARD */}

        <LinearGradient
          colors={[
            Colors.rockstarBlue,
            Colors.deepPurple,
            Colors.dreamPurple,
          ]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.coupleCard}
        >
          <Text style={styles.cardLabel}>
            YOUR LOVE STORY
          </Text>

          <View style={styles.coupleRow}>
            <View style={styles.person}>
              <LinearGradient
                colors={[Colors.lovePink, Colors.softRose]}
                style={styles.avatar}
              >
                <Text style={styles.avatarText}>
                  {getInitial(userName)}
                </Text>
              </LinearGradient>

              <Text style={styles.personName}>
                {userName}
              </Text>
              <Text style={styles.personLabel}>
                YOU
              </Text>
            </View>

            <Animated.View
              style={[
                styles.heartWrapper,
                { transform: [{ scale: heartScale }] },
              ]}
            >
              <AppIcon name="heart" size={42} color={Colors.softRose} />
            </Animated.View>

            <View style={styles.person}>
              <LinearGradient
                colors={[Colors.dreamPurple, Colors.lovePink]}
                style={styles.avatar}
              >
                <Text style={styles.avatarText}>
                  {getInitial(partnerName)}
                </Text>
              </LinearGradient>

              <Text style={styles.personName}>
                {partnerName}
              </Text>
              <Text style={styles.personLabel}>
                YOUR PERSON
              </Text>
            </View>
          </View>

          <View style={styles.connectionBadge}>
            <View style={styles.connectionDot} />
            <Text style={styles.connectionText}>
              CONNECTED TOGETHER
            </Text>
          </View>
        </LinearGradient>

        {/* RELATIONSHIP DURATION */}

        <View style={styles.durationCard}>
          <Text style={styles.sectionLabel}>
            EVERY DAY IS A MEMORY
          </Text>

          <Text style={styles.durationNumber}>
            {daysTogether}
          </Text>

          <Text style={styles.durationTitle}>
            {daysTogether === 1
              ? 'DAY TOGETHER'
              : 'DAYS TOGETHER'}
          </Text>

          <Text style={styles.durationSubtitle}>
            And many more beautiful moments to come.
          </Text>
        </View>

        {/* CHAT ACTION */}

        <Pressable onPress={onOpenChat}>
          <LinearGradient
            colors={[Colors.lovePink, Colors.softRose]}
            style={styles.chatButton}
          >
            <AppIcon name="chat" size={28} color={Colors.midnightBlack} />
            <View style={styles.chatTextContainer}>
              <Text style={styles.chatTitle}>
                YOUR PRIVATE CHAT
              </Text>
              <Text style={styles.chatSubtitle}>
                Talk, share and stay close.
              </Text>
            </View>
            <AppIcon name="chevronRight" size={23} color={Colors.midnightBlack} />
          </LinearGradient>
        </Pressable>

        {/* RELATIONSHIP OPTIONS */}

        <Text style={styles.sectionTitle}>
          YOUR SHARED SPACE
        </Text>

        <View style={styles.optionsGrid}>
          <Pressable
            style={styles.optionCard}
            onPress={onOpenSettings}
          >
            <AppIcon name="connection" size={27} color={Colors.lovePink} />
            <Text style={styles.optionTitle}>
              Relationship
            </Text>
            <Text style={styles.optionDescription}>
              Your connection details
            </Text>
          </Pressable>

          <Pressable
            style={styles.optionCard}
            onPress={() => {
              // Future private vault
              alert('Memories vault is planned for Version 2.');
            }}
          >
            <AppIcon name="heart" size={27} color={Colors.lovePink} />
            <Text style={styles.optionTitle}>
              Memories
            </Text>
            <Text style={styles.optionDescription}>
              Coming in Version 2
            </Text>
          </Pressable>
        </View>

        {/* BREAKUP MANAGEMENT */}

        <Pressable
          style={styles.breakupButton}
          onPress={onOpenBreakup}
        >
          <View style={{ flex: 1 }}>
            <Text style={styles.breakupTitle}>
              RELATIONSHIP MANAGEMENT
            </Text>

            <Text style={styles.breakupDescription}>
              View relationship and breakup options
            </Text>
          </View>

          <AppIcon
            name="chevronRight"
            size={23}
            color={Colors.lovePink}
          />
        </Pressable>

        <Text style={styles.footer}>
          TWO HEARTS · ONE PRIVATE WORLD
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.midnightBlack,
  },

  scroll: {
    paddingHorizontal: 22,
    paddingTop: 48,
    paddingBottom: 35,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  logo: {
    color: Colors.softRose,
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: 3,
  },

  tagline: {
    color: Colors.dreamPurple,
    fontSize: 9,
    letterSpacing: 2,
    marginTop: 5,
  },

  settingsButton: {
    width: 45,
    height: 45,
    borderRadius: 23,
    backgroundColor: Colors.deepPurple,
    borderWidth: 1,
    borderColor: Colors.rockstarBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },

  greeting: {
    marginTop: 30,
    marginBottom: 24,
  },

  greetingTitle: {
    color: Colors.softRose,
    fontSize: 25,
    fontWeight: '800',
  },

  greetingHighlight: {
    color: Colors.lovePink,
    fontSize: 29,
    fontWeight: '900',
    marginTop: 3,
  },

  subtitle: {
    color: Colors.dreamPurple,
    fontSize: 12,
    marginTop: 9,
  },

  coupleCard: {
    borderRadius: 27,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.dreamPurple,
  },

  cardLabel: {
    color: Colors.softRose,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 2,
    textAlign: 'center',
  },

  coupleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 35,
    marginBottom: 28,
  },

  person: {
    flex: 1,
    alignItems: 'center',
  },

  avatar: {
    width: 76,
    height: 76,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: Colors.softRose,
  },

  avatarText: {
    color: Colors.midnightBlack,
    fontSize: 29,
    fontWeight: '900',
  },

  personName: {
    color: Colors.softRose,
    fontSize: 13,
    fontWeight: '900',
    textAlign: 'center',
    marginTop: 12,
  },

  personLabel: {
    color: Colors.lovePink,
    fontSize: 8,
    letterSpacing: 1,
    fontWeight: '800',
    marginTop: 5,
  },

  heartWrapper: {
    width: 55,
    alignItems: 'center',
    justifyContent: 'center',
  },

  connectionBadge: {
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.midnightBlack,
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 10,
  },

  connectionDot: {
    width: 8,
    height: 8,
    borderRadius: 5,
    backgroundColor: Colors.lovePink,
  },

  connectionText: {
    color: Colors.softRose,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1,
  },

  durationCard: {
    backgroundColor: Colors.deepPurple,
    borderRadius: 23,
    padding: 22,
    marginTop: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.rockstarBlue,
  },

  sectionLabel: {
    color: Colors.dreamPurple,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 2,
  },

  durationNumber: {
    color: Colors.lovePink,
    fontSize: 62,
    fontWeight: '900',
    marginTop: 8,
  },

  durationTitle: {
    color: Colors.softRose,
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 2,
  },

  durationSubtitle: {
    color: Colors.dreamPurple,
    fontSize: 11,
    marginTop: 12,
    textAlign: 'center',
  },

  chatButton: {
    borderRadius: 18,
    marginTop: 20,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },

  chatTextContainer: {
    flex: 1,
  },

  chatTitle: {
    color: Colors.midnightBlack,
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 1,
  },

  chatSubtitle: {
    color: Colors.deepPurple,
    fontSize: 10,
    marginTop: 5,
  },

  sectionTitle: {
    color: Colors.softRose,
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 2,
    marginTop: 30,
    marginBottom: 15,
  },

  optionsGrid: {
    flexDirection: 'row',
    gap: 12,
  },

  optionCard: {
    flex: 1,
    minHeight: 125,
    backgroundColor: Colors.deepPurple,
    borderRadius: 18,
    padding: 15,
    borderWidth: 1,
    borderColor: Colors.rockstarBlue,
    justifyContent: 'center',
  },

  optionTitle: {
    color: Colors.softRose,
    fontSize: 13,
    fontWeight: '900',
  },

  optionDescription: {
    color: Colors.dreamPurple,
    fontSize: 10,
    marginTop: 6,
  },

  breakupButton: {
    marginTop: 22,
    backgroundColor: Colors.deepPurple,
    borderWidth: 1,
    borderColor: Colors.rockstarBlue,
    borderRadius: 16,
    padding: 17,
    flexDirection: 'row',
    alignItems: 'center',
  },

  breakupTitle: {
    color: Colors.softRose,
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1,
  },

  breakupDescription: {
    color: Colors.dreamPurple,
    fontSize: 11,
    marginTop: 7,
    paddingRight: 25,
  },

  footer: {
    color: Colors.dreamPurple,
    fontSize: 9,
    textAlign: 'center',
    letterSpacing: 2,
    marginTop: 30,
  },

});
