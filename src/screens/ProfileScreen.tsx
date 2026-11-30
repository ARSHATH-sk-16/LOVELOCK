
import { useState } from 'react';
import AppIcon from '../components/AppIcon';
import {
    Alert,
    Platform,
    Pressable,
    ScrollView,
    StatusBar,
    StyleSheet,
    Switch,
    Text,
    TextInput,
    View,
} from 'react-native';

import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../theme/colors';

type Props = {
  userName: string;
  phoneNumber: string;
  onBack: () => void;
  onLogout: () => void;
  onOpenPrivacy: () => void;
};

export default function ProfileScreen({
  userName,
  phoneNumber,
  onBack,
  onLogout,
  onOpenPrivacy,
}: Props) {
  const [name, setName] = useState(userName);
  const [bio, setBio] = useState('Two hearts. One private world.');
  const [editing, setEditing] = useState(false);

  const [notifications, setNotifications] = useState(true);
  const [messageNotifications, setMessageNotifications] = useState(true);
  const [relationshipNotifications, setRelationshipNotifications] =
    useState(true);

  const [showPhone, setShowPhone] = useState(false);

  const saveProfile = () => {
    if (!name.trim()) {
      Alert.alert('Name required', 'Please enter your name.');
      return;
    }

    setEditing(false);
    Alert.alert('Profile updated', 'Your changes are saved in this preview.');
  };

  const confirmLogout = () => {
    if (Platform.OS === 'web') {
      const confirmed = window.confirm(
        'Are you sure you want to log out of LOVELOCK?'
      );

      if (confirmed) {
        onLogout();
      }

      return;
    }

    Alert.alert(
      'Logout',
      'Are you sure you want to log out of LOVELOCK?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: onLogout,
        },
      ]
    );
  };

  const confirmDelete = () => {
    const message =
      'Account deletion will permanently remove your account and associated data once connected to the backend. This frontend preview does not delete anything.';

    if (Platform.OS === 'web') {
      const confirmed = window.confirm(
        `Delete account?\n\n${message}`
      );

      if (confirmed) {
        window.alert(
          'Backend required\n\nAccount deletion will be implemented with secure server-side confirmation.'
        );
      }

      return;
    }

    Alert.alert(
      'Delete account?',
      message,
      [
        { text: 'Keep account', style: 'cancel' },
        {
          text: 'Continue',
          style: 'destructive',
          onPress: () =>
            Alert.alert(
              'Backend required',
              'Account deletion will be implemented with secure server-side confirmation.'
            ),
        },
      ]
    );
  };

  const initials = name
    .trim()
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0]?.toUpperCase())
    .join('');

  const SettingRow = ({
    title,
    subtitle,
    value,
    onValueChange,
  }: {
    title: string;
    subtitle: string;
    value: boolean;
    onValueChange: (value: boolean) => void;
  }) => (
    <View style={styles.settingRow}>
      <View style={styles.settingText}>
        <Text style={styles.settingTitle}>{title}</Text>
        <Text style={styles.settingSubtitle}>{subtitle}</Text>
      </View>

      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{
          false: Colors.rockstarBlue,
          true: Colors.dreamPurple,
        }}
        thumbColor={value ? Colors.softRose : Colors.midnightBlack}
      />
    </View>
  );

  const ActionRow = ({
    icon,
    title,
    subtitle,
    onPress,
    danger = false,
  }: {
    icon: string;
    title: string;
    subtitle: string;
    onPress: () => void;
    danger?: boolean;
  }) => (
    <Pressable
      style={styles.actionRow}
      onPress={onPress}
    >
      <View
        style={[
          styles.actionIconBox,
          danger && styles.dangerIconBox,
        ]}
      >
        <AppIcon
            name={icon as 'privacy' | 'logout' | 'delete'}
            size={20}
            color={danger ? Colors.lovePink : Colors.lovePink}
        />
      </View>

      <View style={styles.actionText}>
        <Text
          style={[
            styles.actionTitle,
            danger && styles.dangerText,
          ]}
        >
          {title}
        </Text>

        <Text style={styles.actionSubtitle}>{subtitle}</Text>
      </View>

      <AppIcon
        name="chevronRight"
        size={19}
        color={Colors.lovePink}
      />
    </Pressable>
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
        contentContainerStyle={styles.scroll}
      >

        {/* HEADER */}

        <View style={styles.header}>
          <Pressable onPress={onBack}>
            <AppIcon name="back" size={25} color={Colors.softRose} />
          </Pressable>

          <View style={styles.headerCenter}>
            <Text style={styles.logo}>LOVELOCK</Text>
            <Text style={styles.tagline}>
              YOUR PRIVATE WORLD
            </Text>
          </View>

          <AppIcon name="heart" size={27} color={Colors.lovePink} />
        </View>

        {/* PROFILE HERO */}

        <View style={styles.hero}>
          <LinearGradient
            colors={[Colors.dreamPurple, Colors.lovePink]}
            style={styles.avatar}
          >
            <Text style={styles.avatarText}>
              {initials || 'L'}
            </Text>
          </LinearGradient>

          <Text style={styles.profileName}>{name}</Text>

          <Text style={styles.profilePhone}>
            {phoneNumber || 'Mobile number not available'}
          </Text>
            <View style={styles.memberBadge}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <AppIcon name="heart" size={13} color={Colors.lovePink} />
                    <Text style={styles.memberBadgeText}>
                    LOVELOCK MEMBER
                    </Text>
                </View>
            </View>
        </View>

        {/* PERSONAL INFORMATION */}

        <View style={styles.card}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              PERSONAL INFORMATION
            </Text>

            <Pressable
              onPress={() => {
                if (editing) {
                  saveProfile();
                } else {
                  setEditing(true);
                }
              }}
            >
              <Text style={styles.editButton}>
                {editing ? 'SAVE' : 'EDIT'}
              </Text>
            </Pressable>
          </View>

          <Text style={styles.inputLabel}>YOUR NAME</Text>

          <TextInput
            value={name}
            onChangeText={setName}
            editable={editing}
            placeholder="Enter your name"
            placeholderTextColor={Colors.dreamPurple}
            style={styles.input}
          />

          <Text style={styles.inputLabel}>ABOUT YOU</Text>

          <TextInput
            value={bio}
            onChangeText={setBio}
            editable={editing}
            placeholder="Write something about yourself"
            placeholderTextColor={Colors.dreamPurple}
            multiline
            style={[styles.input, styles.bioInput]}
          />

          <Text style={styles.inputLabel}>MOBILE NUMBER</Text>

          <View style={styles.phoneRow}>
            <Text style={styles.phoneValue}>
              {showPhone
                ? phoneNumber
                : phoneNumber
                ? '••••••••' + phoneNumber.slice(-4)
                : 'Not available'}
            </Text>

            <Pressable onPress={() => setShowPhone(!showPhone)}>
              <Text style={styles.viewButton}>
                {showPhone ? 'HIDE' : 'VIEW'}
              </Text>
            </Pressable>
          </View>
        </View>

        {/* NOTIFICATIONS */}

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            NOTIFICATION PREFERENCES
          </Text>

          <SettingRow
            title="All notifications"
            subtitle="Enable or disable app notifications"
            value={notifications}
            onValueChange={value => {
              setNotifications(value);
              if (!value) {
                setMessageNotifications(false);
                setRelationshipNotifications(false);
              }
            }}
          />

          <View style={styles.rowDivider} />

          <SettingRow
            title="Chat notifications"
            subtitle="Receive new message alerts"
            value={notifications && messageNotifications}
            onValueChange={setMessageNotifications}
          />

          <View style={styles.rowDivider} />

          <SettingRow
            title="Relationship updates"
            subtitle="Connection and relationship alerts"
            value={notifications && relationshipNotifications}
            onValueChange={setRelationshipNotifications}
          />
        </View>

        {/* PRIVACY */}

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            PRIVACY & SECURITY
          </Text>

          <ActionRow
            icon="privacy"
            title="Privacy settings"
            subtitle="Manage your personal information"
            onPress={onOpenPrivacy}
          />

          <View style={styles.rowDivider} />


          <View style={styles.rowDivider} />

          <ActionRow
            icon="privacy"
            title="Security"
            subtitle="Account and login security"
            onPress={() => {
              if (Platform.OS === 'web') {
                window.alert(
                  'Mobile OTP and active-session management will be connected later.'
                );
              } else {
                Alert.alert(
                  'Account security',
                  'Mobile OTP and active-session management will be connected later.'
                );
              }
            }}
          />
        </View>

        {/* ACCOUNT */}

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            ACCOUNT MANAGEMENT
          </Text>

          <ActionRow
            icon="logout"
            title="Logout"
            subtitle="Sign out from your LOVELOCK account"
            onPress={confirmLogout}
          />

          <View style={styles.rowDivider} />

          <ActionRow
            icon="delete"
            title="Delete account"
            subtitle="Permanently request account deletion"
            onPress={confirmDelete}
            danger
          />
        </View>

        {/* FOOTER */}

        <View style={styles.footer}>
          <AppIcon name="heart" size={32} color={Colors.lovePink} />

          <Text style={styles.footerTitle}>
            YOUR LOVE. YOUR WORLD.
          </Text>

          <Text style={styles.footerSubtitle}>
            Made with love · LOVELOCK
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

  scroll: {
    paddingHorizontal: 19,
    paddingTop: 45,
    paddingBottom: 40,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  

  headerCenter: {
    alignItems: 'center',
  },

  logo: {
    fontSize: 21,
    color: Colors.softRose,
    fontWeight: '900',
    letterSpacing: 3,
  },

  tagline: {
    fontSize: 8,
    color: Colors.dreamPurple,
    letterSpacing: 2,
    marginTop: 5,
  },

  hero: {
    alignItems: 'center',
    marginTop: 35,
    marginBottom: 28,
  },

  avatar: {
    width: 105,
    height: 105,
    borderRadius: 55,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: Colors.softRose,
  },

  avatarText: {
    fontSize: 38,
    fontWeight: '900',
    color: Colors.midnightBlack,
  },

  profileName: {
    color: Colors.softRose,
    fontSize: 24,
    fontWeight: '900',
    marginTop: 16,
  },

  profilePhone: {
    color: Colors.dreamPurple,
    fontSize: 12,
    marginTop: 7,
  },

  memberBadge: {
    backgroundColor: Colors.deepPurple,
    borderWidth: 1,
    borderColor: Colors.rockstarBlue,
    borderRadius: 20,
    paddingHorizontal: 17,
    paddingVertical: 9,
    marginTop: 15,
  },

  memberBadgeText: {
    color: Colors.lovePink,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1,
  },

  card: {
    backgroundColor: Colors.deepPurple,
    borderWidth: 1,
    borderColor: Colors.rockstarBlue,
    borderRadius: 19,
    padding: 18,
    marginBottom: 17,
  },

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 22,
  },

  sectionTitle: {
    color: Colors.softRose,
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1,
    marginBottom: 19,
  },

  editButton: {
    color: Colors.lovePink,
    fontSize: 10,
    fontWeight: '900',
  },

  inputLabel: {
    color: Colors.dreamPurple,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1,
    marginBottom: 9,
    marginTop: 8,
  },

  input: {
    backgroundColor: Colors.midnightBlack,
    borderWidth: 1,
    borderColor: Colors.rockstarBlue,
    borderRadius: 11,
    color: Colors.softRose,
    paddingHorizontal: 13,
    paddingVertical: 13,
    fontSize: 12,
  },

  bioInput: {
    minHeight: 75,
    textAlignVertical: 'top',
  },

  phoneRow: {
    backgroundColor: Colors.midnightBlack,
    borderWidth: 1,
    borderColor: Colors.rockstarBlue,
    borderRadius: 11,
    padding: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  phoneValue: {
    color: Colors.softRose,
    fontSize: 12,
  },

  viewButton: {
    color: Colors.lovePink,
    fontSize: 9,
    fontWeight: '900',
  },

  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },

  settingText: {
    flex: 1,
    paddingRight: 10,
  },

  settingTitle: {
    color: Colors.softRose,
    fontSize: 12,
    fontWeight: '800',
  },

  settingSubtitle: {
    color: Colors.dreamPurple,
    fontSize: 10,
    marginTop: 5,
  },

  rowDivider: {
    height: 1,
    backgroundColor: Colors.rockstarBlue,
    opacity: 0.7,
  },


  actionIconBox: {
    width: 39,
    height: 39,
    borderRadius: 12,
    backgroundColor: Colors.midnightBlack,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.rockstarBlue,
  },

  dangerIconBox: {
    borderColor: Colors.lovePink,
  },

  actionText: {
    flex: 1,
    marginLeft: 12,
  },

  actionTitle: {
    color: Colors.softRose,
    fontSize: 12,
    fontWeight: '800',
  },

  actionSubtitle: {
    color: Colors.dreamPurple,
    fontSize: 9,
    marginTop: 5,
  },

  dangerText: {
    color: Colors.lovePink,
  },

  actionArrow: {
    color: Colors.lovePink,
    fontSize: 25,
  },
  
  actionRow: {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
  paddingVertical: 12,
},

  footer: {
    alignItems: 'center',
    paddingVertical: 20,
  },


  footerTitle: {
    color: Colors.softRose,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 2,
    marginTop: 8,
  },

  footerSubtitle: {
    color: Colors.dreamPurple,
    fontSize: 9,
    marginTop: 8,
  },
});
