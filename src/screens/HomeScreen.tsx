import AppIcon from '../components/AppIcon';
import React from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  StatusBar,
} from 'react-native';

import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../theme/colors';

type Props = {
  userName: string;
  isConnected?: boolean;
  partnerName?: string;
  onConnectPartner: () => void;
  onOpenChat: () => void;
  onOpenProfile: () => void;
};

export default function HomeScreen({
  userName,
  isConnected = false,
  partnerName = '',
  onConnectPartner,
  onOpenChat,
  onOpenProfile,
}: Props) {
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <LinearGradient
        colors={[
          Colors.midnightBlack,
          Colors.deepPurple,
          Colors.midnightBlack,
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
              YOUR PRIVATE WORLD
            </Text>
          </View>

          <View style={styles.headerActions}>
            <Pressable
              style={styles.iconButton}
              onPress={() => alert('Notifications coming soon!')}
            >
              <AppIcon name="notifications" size={21} color={Colors.softRose} />
            </Pressable>

            <Pressable
              style={styles.iconButton}
              onPress={onOpenProfile}
            >
              <AppIcon name="settings" size={21} color={Colors.softRose} />
            </Pressable>
          </View>
        </View>

        {/* GREETING */}

        <View style={styles.greeting}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Text style={styles.hello}>
              Hello, {userName}
            </Text>
            <AppIcon
              name="heart"
              size={23}
              color={Colors.lovePink}
            />
          </View>

          <Text style={styles.greetingSubtitle}>
            Every love story deserves a beautiful space.
          </Text>
        </View>

        {/* MAIN RELATIONSHIP CARD */}

        <LinearGradient
          colors={[
            Colors.rockstarBlue,
            Colors.deepPurple,
            Colors.dreamPurple,
          ]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroCard}
        >
          <View style={styles.cardTop}>
            <Text style={styles.cardLabel}>
              {isConnected
                ? 'YOUR LOVE STORY'
                : 'A WORLD FOR TWO'}
            </Text>

            <AppIcon
              name="heart"
              size={25}
              color={Colors.softRose}
            />
          </View>

          <View style={styles.heartContainer}>
            <AppIcon
              name="heart"
              size={82}
              color={Colors.softRose}
            />
          </View>

          {isConnected ? (
            <>
              <Text style={styles.cardTitle}>
                Together with
              </Text>

              <Text style={styles.partnerName}>
                {partnerName}
              </Text>

              <Text style={styles.cardDescription}>
                Your special journey continues here.
              </Text>
            </>
          ) : (
            <>
              <Text style={styles.cardTitle}>
                Your story starts
              </Text>

              <Text style={styles.partnerName}>
                with someone special.
              </Text>

              <Text style={styles.cardDescription}>
                Invite your person and create your
                own private world together.
              </Text>
            </>
          )}

          <View style={styles.cardDivider} />

          {isConnected ? (
            <Pressable
              style={styles.primaryButton}
              onPress={onOpenChat}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text style={styles.primaryButtonText}>
                  OPEN YOUR CHAT
                </Text>
                <AppIcon
                  name="chevronRight"
                  size={18}
                  color={Colors.midnightBlack}
                />
              </View>
            </Pressable>
          ) : (
            <Pressable
              style={styles.primaryButton}
              onPress={onConnectPartner}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text style={styles.primaryButtonText}>
                  CONNECT YOUR PARTNER
                </Text>
                <AppIcon
                  name="chevronRight"
                  size={18}
                  color={Colors.midnightBlack}
                />
              </View>
            </Pressable>
          )}
        </LinearGradient>

        {/* QUICK FEATURES */}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            YOUR LOVE SPACE
          </Text>

          <Text style={styles.sectionSubtitle}>
            Everything special, in one place.
          </Text>
        </View>

        <View style={styles.featureGrid}>
          <Pressable
            style={styles.featureCard}
            onPress={onConnectPartner}
          >
            <AppIcon name="connection" size={28} color={Colors.lovePink} />
            <Text style={styles.featureTitle}>
              Partner
            </Text>
            <Text style={styles.featureDescription}>
              {isConnected ? 'Your connection' : 'Find your person'}
            </Text>
          </Pressable>

          <Pressable
            style={styles.featureCard}
            onPress={onOpenChat}
          >
            <AppIcon name="chat" size={28} color={Colors.lovePink} />
            <Text style={styles.featureTitle}>
              Messages
            </Text>
            <Text style={styles.featureDescription}>
              Private conversations
            </Text>
          </Pressable>

          <Pressable
            style={styles.featureCard}
            onPress={() => alert('Memories vault coming in Version 2!')}
          >
            <AppIcon name="heart" size={28} color={Colors.lovePink} />
            <Text style={styles.featureTitle}>
              Memories
            </Text>
            <Text style={styles.featureDescription}>
              Coming in Version 2
            </Text>
          </Pressable>

          <Pressable
            style={styles.featureCard}
            onPress={onOpenProfile}
          >
            <AppIcon name="profile" size={28} color={Colors.lovePink} />
            <Text style={styles.featureTitle}>
              My Profile
            </Text>
            <Text style={styles.featureDescription}>
              Your account
            </Text>
          </Pressable>
        </View>

        {/* FOOTER */}

        <Text style={styles.footer}>
          MADE WITH LOVE · LOVELOCK
        </Text>
      </ScrollView>

      {/* BOTTOM NAVIGATION */}

      <View style={styles.bottomNav}>
        <Pressable style={styles.navItem}>
          <AppIcon name="home" size={23} color={Colors.lovePink} />
        </Pressable>

        <Pressable style={styles.navItem} onPress={onOpenChat}>
          <AppIcon name="chat" size={23} color={Colors.dreamPurple} />
        </Pressable>

        <Pressable
          style={styles.navItem}
          onPress={() => alert('Memories coming in Version 2!')}
        >
          <AppIcon name="heart" size={23} color={Colors.dreamPurple} />
        </Pressable>

        <Pressable style={styles.navItem} onPress={onOpenProfile}>
          <AppIcon name="profile" size={23} color={Colors.dreamPurple} />
        </Pressable>
      </View>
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
    paddingBottom: 25,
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

  headerActions: {
    flexDirection: 'row',
    gap: 10,
  },

  iconButton: {
    width: 43,
    height: 43,
    borderRadius: 22,
    backgroundColor: Colors.deepPurple,
    borderWidth: 1,
    borderColor: Colors.rockstarBlue,
    justifyContent: 'center',
    alignItems: 'center',
  },

  icon: {
    color: Colors.softRose,
    fontSize: 22,
  },

  greeting: {
    marginTop: 35,
    marginBottom: 24,
  },

  hello: {
    color: Colors.softRose,
    fontSize: 25,
    fontWeight: '800',
  },

  greetingSubtitle: {
    color: Colors.dreamPurple,
    fontSize: 12,
    marginTop: 8,
  },

  heroCard: {
    borderRadius: 28,
    padding: 23,
    borderWidth: 1,
    borderColor: Colors.dreamPurple,
  },

  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  cardLabel: {
    color: Colors.softRose,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 2,
  },

  cardSymbol: {
    color: Colors.softRose,
    fontSize: 28,
  },

  heartContainer: {
    alignItems: 'center',
    marginVertical: 25,
  },

  bigHeart: {
    color: Colors.softRose,
    fontSize: 92,
    lineHeight: 105,
  },

  cardTitle: {
    color: Colors.softRose,
    fontSize: 21,
    fontWeight: '700',
    textAlign: 'center',
  },

  partnerName: {
    color: Colors.lovePink,
    fontSize: 27,
    fontWeight: '900',
    textAlign: 'center',
    marginTop: 5,
  },

  cardDescription: {
    color: Colors.softRose,
    fontSize: 12,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 12,
  },

  cardDivider: {
    height: 1,
    backgroundColor: Colors.dreamPurple,
    marginVertical: 23,
  },

  primaryButton: {
    minHeight: 53,
    backgroundColor: Colors.lovePink,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 10,
  },

  primaryButtonText: {
    color: Colors.midnightBlack,
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 1,
    textAlign: 'center',
  },

  sectionHeader: {
    marginTop: 32,
    marginBottom: 17,
  },

  sectionTitle: {
    color: Colors.softRose,
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: 2,
  },

  sectionSubtitle: {
    color: Colors.dreamPurple,
    fontSize: 12,
    marginTop: 6,
  },

  featureGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },

  featureCard: {
    width: '48%',
    minHeight: 132,
    backgroundColor: Colors.deepPurple,
    borderRadius: 19,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.rockstarBlue,
    justifyContent: 'center',
  },

  featureIcon: {
    color: Colors.lovePink,
    fontSize: 27,
    marginBottom: 8,
  },

  featureTitle: {
    color: Colors.softRose,
    fontSize: 14,
    fontWeight: '800',
  },

  featureDescription: {
    color: Colors.dreamPurple,
    fontSize: 10,
    marginTop: 6,
  },

  footer: {
    color: Colors.dreamPurple,
    fontSize: 9,
    textAlign: 'center',
    letterSpacing: 2,
    marginTop: 30,
    marginBottom: 10,
  },

  bottomNav: {
    height: 75,
    backgroundColor: Colors.deepPurple,
    borderTopWidth: 1,
    borderTopColor: Colors.rockstarBlue,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingBottom: 5,
  },

  navItem: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    gap: 3,
  },

  navIcon: {
    color: Colors.dreamPurple,
    fontSize: 23,
  },

  activeNavIcon: {
    color: Colors.lovePink,
    fontSize: 25,
  },

  navText: {
    color: Colors.dreamPurple,
    fontSize: 9,
    fontWeight: '700',
  },

  activeNavText: {
    color: Colors.lovePink,
    fontSize: 9,
    fontWeight: '900',
  },
});
