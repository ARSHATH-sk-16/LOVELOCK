
import React, { useState } from 'react';
import AppIcon from '../components/AppIcon';
import {
  View,
  Text,
  Pressable,
  ScrollView,
  StyleSheet,
  StatusBar,
  Switch,
} from 'react-native';

import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../theme/colors';

type Props = {
  onBack: () => void;
};

export default function PrivacySettingsScreen({ onBack }: Props) {
  const [onlineStatus, setOnlineStatus] = useState(true);
  const [lastSeen, setLastSeen] = useState(true);
  const [readReceipts, setReadReceipts] = useState(true);
  const [profileVisibility, setProfileVisibility] = useState(true);
  const [phonePrivacy, setPhonePrivacy] = useState(true);
  const [connectionRequests, setConnectionRequests] = useState(true);

  const PrivacyRow = ({
    title,
    description,
    value,
    onChange,
  }: {
    title: string;
    description: string;
    value: boolean;
    onChange: (value: boolean) => void;
  }) => (
    <View style={styles.row}>
      <View style={styles.rowText}>
        <Text style={styles.rowTitle}>{title}</Text>
        <Text style={styles.rowDescription}>{description}</Text>
      </View>

      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{
          false: Colors.rockstarBlue,
          true: Colors.dreamPurple,
        }}
        thumbColor={
          value ? Colors.softRose : Colors.midnightBlack
        }
      />
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <LinearGradient
        colors={[
          Colors.midnightBlack,
          Colors.deepPurple,
          Colors.rockstarBlue,
        ]}
        locations={[0, 0.65, 1]}
        style={StyleSheet.absoluteFill}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >

        {/* HEADER */}

        <View style={styles.header}>
          <Pressable onPress={onBack}>
            <AppIcon name="back" size={25} color={Colors.softRose} />
          </Pressable>

          <View style={styles.headerCenter}>
            <Text style={styles.logo}>LOVELOCK</Text>
            <Text style={styles.tagline}>YOUR PRIVATE WORLD</Text>
          </View>

          <AppIcon name="heart" size={27} color={Colors.lovePink} />
        </View>

        {/* INTRO */}

        <View style={styles.intro}>
          <AppIcon name="privacy" size={46} color={Colors.lovePink} />

          <Text style={styles.heading}>
            Your privacy matters.
          </Text>

          <Text style={styles.subtitle}>
            You deserve control over your personal information
            and your private world.
          </Text>
        </View>

        {/* VISIBILITY */}

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            ACTIVITY & VISIBILITY
          </Text>

          <PrivacyRow
            title="Online status"
            description="Control whether others can see when you are online."
            value={onlineStatus}
            onChange={setOnlineStatus}
          />

          <View style={styles.divider} />

          <PrivacyRow
            title="Last seen"
            description="Control visibility of your last active time."
            value={lastSeen}
            onChange={setLastSeen}
          />

          <View style={styles.divider} />

          <PrivacyRow
            title="Read receipts"
            description="Control message read indicators."
            value={readReceipts}
            onChange={setReadReceipts}
          />

          <View style={styles.divider} />

          <PrivacyRow
            title="Profile visibility"
            description="Allow your basic profile to be visible to other users."
            value={profileVisibility}
            onChange={setProfileVisibility}
          />
        </View>

        {/* ACCOUNT PRIVACY */}

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            ACCOUNT PRIVACY
          </Text>

          <PrivacyRow
            title="Phone number privacy"
            description="Keep your registered mobile number hidden from other users."
            value={phonePrivacy}
            onChange={setPhonePrivacy}
          />

          <View style={styles.divider} />

          <PrivacyRow
            title="Connection requests"
            description="Allow eligible users to send relationship requests."
            value={connectionRequests}
            onChange={setConnectionRequests}
          />
        </View>

        {/* SECURITY NOTE */}

        <View style={styles.noteCard}>
          <AppIcon name="heart" size={32} color={Colors.lovePink} />

          <Text style={styles.noteTitle}>
            Your world. Your control.
          </Text>

          <Text style={styles.noteText}>
            LOVELOCK is designed around mutual consent.
            A relationship can only be created when both
            people accept the connection.
          </Text>
        </View>

        {/* FOOTER */}

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            TWO HEARTS · ONE PRIVATE WORLD
          </Text>
        </View>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.midnightBlack,
  },

  content: {
    paddingHorizontal: 19,
    paddingTop: 45,
    paddingBottom: 40,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  noteTitle: {
  color: Colors.softRose,
  fontSize: 14,
  fontWeight: '800',
  marginBottom: 6,
},
  

  headerCenter: {
    alignItems: 'center',
  },

  logo: {
    color: Colors.softRose,
    fontSize: 21,
    fontWeight: '900',
    letterSpacing: 3,
  },

  tagline: {
    color: Colors.dreamPurple,
    fontSize: 8,
    letterSpacing: 2,
    marginTop: 5,
  },

  intro: {
    alignItems: 'center',
    marginTop: 35,
    marginBottom: 28,
  },

  heading: {
    color: Colors.softRose,
    fontSize: 23,
    fontWeight: '900',
    marginTop: 12,
  },

  subtitle: {
    color: Colors.dreamPurple,
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 21,
    marginTop: 10,
    paddingHorizontal: 10,
  },

  card: {
    backgroundColor: Colors.deepPurple,
    borderWidth: 1,
    borderColor: Colors.rockstarBlue,
    borderRadius: 19,
    padding: 18,
    marginBottom: 18,
  },

  sectionTitle: {
    color: Colors.softRose,
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1,
    marginBottom: 12,
  },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 15,
  },

  rowText: {
    flex: 1,
    paddingRight: 10,
  },

  rowTitle: {
    color: Colors.softRose,
    fontSize: 12,
    fontWeight: '800',
  },

  rowDescription: {
    color: Colors.dreamPurple,
    fontSize: 10,
    lineHeight: 16,
    marginTop: 5,
  },

  divider: {
    height: 1,
    backgroundColor: Colors.rockstarBlue,
    opacity: 0.7,
  },

  noteCard: {
    backgroundColor: Colors.deepPurple,
    borderWidth: 1,
    borderColor: Colors.dreamPurple,
    borderRadius: 19,
    padding: 22,
    alignItems: 'center',
    marginTop: 3,
  },

  noteText: {
    color: Colors.dreamPurple,
    fontSize: 11,
    textAlign: 'center',
    lineHeight: 19,
    marginTop: 10,
  },

  footer: {
    alignItems: 'center',
    marginTop: 28,
  },

  footerText: {
    color: Colors.dreamPurple,
    fontSize: 9,
    letterSpacing: 2,
  },
});
