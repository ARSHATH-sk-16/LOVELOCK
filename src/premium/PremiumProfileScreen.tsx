import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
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
import AppIcon from '../components/AppIcon';

type Props = {
  userName: string;
  phoneNumber: string;
  onBack: () => void;
  onLogout: () => void;
  onDeleteAccount: () => Promise<void>;
  onOpenPrivacy: () => void;
};

const C = {
  black: '#000000',
  deep: '#050008',
  navy: '#101326',
  navy2: '#15172F',
  pink: '#FF78C8',
  pinkSoft: '#FFF1FC',
  purple: '#B9B2E8',
  cyan: '#42DFFF',
  blue: '#A9D9FF',
  muted: '#AFAAC8',
  line: 'rgba(185,178,232,0.20)',
};

export default function PremiumProfileScreen({
  userName,
  phoneNumber,
  onBack,
  onLogout,
  onDeleteAccount,
  onOpenPrivacy,
}: Props) {
  const [name, setName] = useState(userName);
  const [bio, setBio] = useState('Two hearts. One private world.');
  const [editing, setEditing] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const [messageNotifications, setMessageNotifications] = useState(true);
  const [relationshipNotifications, setRelationshipNotifications] = useState(true);
  const [showPhone, setShowPhone] = useState(false);

  const initials = name.trim().split(/\s+/).filter(Boolean).slice(0, 2)
    .map(part => part[0]?.toUpperCase()).join('') || 'L';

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
      if (window.confirm('Are you sure you want to log out of LOVELOCK?')) onLogout();
      return;
    }
    Alert.alert('Logout', 'Are you sure you want to log out of LOVELOCK?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: onLogout },
    ]);
  };

  const confirmDelete = () => {
    const message =
      'Permanently delete your LOVELOCK account?\n\n' +
      'Your account and personal data will be deleted. ' +
      'If you are connected to a partner, your relationship will end ' +
      'and the entire shared chat history will be deleted for both of you.\n\n' +
      'This action cannot be undone.';

    if (Platform.OS === 'web') {
      if (window.confirm(message)) {
        void onDeleteAccount();
      }
      return;
    }

    Alert.alert('Delete LOVELOCK account?', message, [
      { text: 'Keep account', style: 'cancel' },
      {
        text: 'Permanently Delete',
        style: 'destructive',
        onPress: () => {
          void onDeleteAccount();
        },
      },
    ]);
  };

  const SettingRow = ({
    title, subtitle, value, onValueChange, accent = C.pink,
  }: {
    title: string;
    subtitle: string;
    value: boolean;
    onValueChange: (value: boolean) => void;
    accent?: string;
  }) => (
    <View style={styles.settingRow}>
      <View style={styles.rowText}>
        <Text style={styles.rowTitle}>{title}</Text>
        <Text style={styles.rowSubtitle}>{subtitle}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: '#34364A', true: accent }}
        thumbColor={value ? '#FFFFFF' : '#A1A1AA'}
      />
    </View>
  );

  const Card = ({ children }: { children: React.ReactNode }) => (
    <View style={styles.cardShell}>
      <LinearGradient
        colors={['rgba(255,120,200,0.52)', 'rgba(126,105,255,0.38)', 'rgba(66,223,255,0.30)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.cardBorder}
      >
        <View style={styles.card}>{children}</View>
      </LinearGradient>
    </View>
  );

  const SectionHeading = ({ label, title, accent = C.pink }: {
    label: string; title: string; accent?: string;
  }) => (
    <View style={styles.sectionHeading}>
      <View>
        <Text style={styles.eyebrow}>{label}</Text>
        <Text style={styles.sectionTitle}>{title}</Text>
      </View>
      <View style={[styles.headingAccent, { backgroundColor: accent, shadowColor: accent }]} />
    </View>
  );

  const ActionRow = ({
    icon, title, subtitle, onPress, danger = false,
  }: {
    icon: string; title: string; subtitle: string; onPress: () => void; danger?: boolean;
  }) => (
    <Pressable onPress={onPress} style={styles.actionRow}>
      <View style={[styles.actionIcon, danger && styles.dangerIcon]}>
        <AppIcon
          name={icon as 'privacy' | 'logout' | 'delete'}
          size={19}
          color={danger ? '#FF8C9E' : C.cyan}
        />
      </View>
      <View style={styles.rowText}>
        <Text style={[styles.rowTitle, danger && styles.dangerText]}>{title}</Text>
        <Text style={styles.rowSubtitle}>{subtitle}</Text>
      </View>
      <AppIcon name="chevronRight" size={18} color={danger ? '#FF8C9E' : C.purple} />
    </Pressable>
  );

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="light-content" />
      <LinearGradient
        colors={['#010101', '#070505', '#040709', '#060408', '#060608']}
        locations={[0, 0.28, 0.56, 0.82, 1]}
        style={StyleSheet.absoluteFill}
      />
<View pointerEvents="none" style={styles.glowPink}>
  <AppIcon name="heart" size={190} color="rgba(255,78,190,0.20)" />
</View>

<View pointerEvents="none" style={styles.glowCyan}>
  <AppIcon name="heart" size={155} color="rgba(48,190,255,0.18)" />
</View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        <View style={styles.header}>
          <Pressable onPress={onBack} style={styles.headerButton}>
            <AppIcon name="back" size={21} color={C.pink} />
          </Pressable>
          <View style={styles.brandBlock}>
            <Text style={styles.logo}>LOVELOCK</Text>
            <Text style={styles.tagline}>YOUR PRIVATE WORLD</Text>
          </View>
          <View style={[styles.headerButton, styles.heartButton]}>
            <AppIcon name="heart" size={20} color={C.pink} />
          </View>
        </View>

        <View style={styles.hero}>
          <View style={styles.avatarGlow}>
            <LinearGradient
              colors={[C.cyan, '#7D73FF', C.pink, '#FFC46B']}
              style={styles.avatarRing}
            >
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{initials}</Text>
              </View>
            </LinearGradient>
          </View>
          <Text style={styles.profileName}>{name || 'Your name'}</Text>
          <Text style={styles.profilePhone}>{phoneNumber || 'Mobile number not available'}</Text>
          <View style={styles.memberBadge}>
            <AppIcon name="heart" size={12} color={C.pink} />
            <Text style={styles.memberText}>LOVELOCK MEMBER</Text>
          </View>
        </View>

        <SectionHeading label="YOUR DETAILS" title="Personal information" />
        <Card>
          <View style={styles.cardHeading}>
            <Text style={styles.cardTitle}>PROFILE DETAILS</Text>
            <Pressable
              onPress={() => (editing ? saveProfile() : setEditing(true))}
              style={styles.editButton}
            >
              <Text style={styles.editText}>{editing ? 'SAVE' : 'EDIT'}</Text>
            </Pressable>
          </View>

          <Text style={styles.inputLabel}>YOUR NAME</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            editable={editing}
            placeholder="Enter your name"
            placeholderTextColor="#77758F"
            style={styles.input}
          />

          <Text style={[styles.inputLabel, { color: '#6aecfd' }]}>
            ABOUT YOU
            </Text>
          <TextInput
            value={bio}
            onChangeText={setBio}
            editable={editing}
            placeholder="Write something about yourself"
            placeholderTextColor="#77758F"
            multiline
            style={[styles.input, styles.bioInput]}
          />

          <Text style={[styles.inputLabel, { color: '#a742ff' }]}>
            MOBILE NUMBER
            </Text>
          <View style={styles.phoneRow}>
            <Text style={styles.phoneValue}>
              {showPhone ? phoneNumber : phoneNumber ? `••••••••${phoneNumber.slice(-4)}` : 'Not available'}
            </Text>
            <Pressable onPress={() => setShowPhone(!showPhone)}>
              <Text style={styles.viewText}>{showPhone ? 'HIDE' : 'VIEW'}</Text>
            </Pressable>
          </View>
        
          </Card>

          {/* PREMIUM MEMBERSHIP */}
          <SectionHeading
            label="EXCLUSIVE ACCESS"
            title="Premium membership"
            accent={C.pink}
          />

          <Card>
            <View style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 14,
            }}>
              <View>
                <Text style={{
                  color: C.pink,
                  fontSize: 9,
                  fontWeight: '900',
                  letterSpacing: 1.5,
                }}>
                  LOVELOCK PREMIUM
                </Text>
                <Text style={{
                  color: C.pinkSoft,
                  fontSize: 20,
                  fontWeight: '900',
                  marginTop: 6,
                }}>
                  Keep your love connected.
                </Text>
              </View>
              <AppIcon name="heart" size={32} color={C.pink} />
            </View>

            <Text style={{
              color: C.muted,
              fontSize: 11,
              lineHeight: 19,
              marginBottom: 16,
            }}>
              Continue enjoying the complete Premium experience
              even after your 7-day free trial ends.
            </Text>

            <View style={{ gap: 12, marginBottom: 19 }}>
              {[
                'Premium Connected Couple experience',
                'Premium private Chat experience',
                'Premium Breakup Management experience',
                'One year of Premium access',
              ].map((item, index) => (
                <View
                  key={index}
                  style={{ flexDirection: 'row', alignItems: 'center' }}
                >
                  <AppIcon name="heart" size={14} color={C.cyan} />
                  <Text style={{
                    color: C.pinkSoft,
                    fontSize: 11,
                    marginLeft: 10,
                    flex: 1,
                  }}>
                    {item}
                  </Text>
                </View>
              ))}
            </View>

            <View style={{
              height: 1,
              backgroundColor: C.line,
              marginBottom: 16,
            }} />

            <View style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 17,
            }}>
              <View>
                <Text style={{
                  color: C.muted,
                  fontSize: 9,
                  fontWeight: '800',
                  letterSpacing: 1,
                }}>
                  ONE YEAR MEMBERSHIP
                </Text>
                <Text style={{
                  color: C.pinkSoft,
                  fontSize: 29,
                  fontWeight: '900',
                  marginTop: 4,
                }}>
                  ₹10
                </Text>
              </View>

              <View style={{
                backgroundColor: 'rgba(66,223,255,0.10)',
                borderColor: 'rgba(66,223,255,0.35)',
                borderWidth: 1,
                borderRadius: 12,
                paddingHorizontal: 12,
                paddingVertical: 9,
              }}>
                <Text style={{
                  color: C.cyan,
                  fontSize: 9,
                  fontWeight: '900',
                }}>
                  365 DAYS
                </Text>
              </View>
            </View>

            <Pressable
              onPress={() => Alert.alert(
                'Coming soon ❤️',
                'LOVELOCK Premium payments will be available once Google Play Billing is connected.'
              )}
              style={{
                borderRadius: 13,
                paddingVertical: 15,
                alignItems: 'center',
                backgroundColor: 'rgba(255,120,200,0.16)',
                borderWidth: 1,
                borderColor: 'rgba(255,120,200,0.55)',
              }}
            >
              <Text style={{
                color: C.pinkSoft,
                fontSize: 11,
                fontWeight: '900',
                letterSpacing: 1.2,
              }}>
                UNLOCK PREMIUM
              </Text>
            </Pressable>

            <Text style={{
              color: C.muted,
              fontSize: 9,
              textAlign: 'center',
              marginTop: 11,
            }}>
              One payment · One full year · All Premium experiences
            </Text>
          </Card>

          <SectionHeading label="STAY IN THE LOOP" title="Notifications" accent={C.cyan} />


        <Card>
          <Text style={styles.cardTitle}>NOTIFICATION PREFERENCES</Text>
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
            accent={C.pink}
          />
          <View style={styles.divider} />
          <SettingRow
            title="Chat notifications"
            subtitle="Receive new message alerts"
            value={notifications && messageNotifications}
            onValueChange={setMessageNotifications}
            accent={C.cyan}
          />
          <View style={styles.divider} />
          <SettingRow
            title="Relationship updates"
            subtitle="Connection and relationship alerts"
            value={notifications && relationshipNotifications}
            onValueChange={setRelationshipNotifications}
            accent="#B9A2FF"
          />
        </Card>

        <SectionHeading label="KEEP IT SAFE" title="Privacy & security" accent={C.cyan} />
        <Card>
          <ActionRow
            icon="privacy"
            title="Privacy settings"
            subtitle="Manage your personal information"
            onPress={onOpenPrivacy}
          />
          <View style={styles.divider} />
          <ActionRow
            icon="privacy"
            title="Security"
            subtitle="Account and login security"
            onPress={() => {
              const message = 'Mobile OTP and active-session management will be connected later.';
              if (Platform.OS === 'web') window.alert(message);
              else Alert.alert('Account security', message);
            }}
          />
        </Card>

        <SectionHeading label="ACCOUNT" title="Account management" accent="#FFC46B" />
        <Card>
          <ActionRow
            icon="logout"
            title="Logout"
            subtitle="Sign out from your LOVELOCK account"
            onPress={confirmLogout}
          />
          <View style={styles.divider} />
          <ActionRow
            icon="delete"
            title="Delete account"
            subtitle="Permanently request account deletion"
            onPress={confirmDelete}
            danger
          />
        </Card>

        <View style={styles.footer}>
          <AppIcon name="heart" size={27} color={C.pink} />
          <Text style={styles.footerTitle}>YOUR LOVE. YOUR WORLD.</Text>
          <Text style={styles.footerSubtitle}>Made with love · LOVELOCK</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.black },
  scroll: { paddingHorizontal: 19, paddingTop: 45, paddingBottom: 38 },
  glowPink: {
    position: 'absolute',
    top: 105,
    right: -20,
    width: 220,
    height: 220,
    alignItems: 'center',
    justifyContent: 'center',
    },

    glowCyan: {
    position: 'absolute',
    top: 485,
    left: -25,
    width: 190,
    height: 190,
    alignItems: 'center',
    justifyContent: 'center',
    },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  headerButton: {
    width: 42, height: 42, borderRadius: 22, alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(26,25,54,0.88)', borderWidth: 1,
    borderColor: 'rgba(126,218,255,0.48)',
    shadowColor: '#6D74FF', shadowOpacity: 0.32, shadowRadius: 11, elevation: 6,
  },
  heartButton: { borderColor: 'rgba(255,120,200,0.48)' },
  brandBlock: { alignItems: 'center' },
  logo: {
    color: C.pinkSoft, fontSize: 21, fontWeight: '900', letterSpacing: 3.2,
    textShadowColor: 'rgba(255,93,208,0.72)', textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 13,
  },
  tagline: { color: C.purple, fontSize: 8, letterSpacing: 2, marginTop: 5 },
  hero: { alignItems: 'center', marginTop: 31, marginBottom: 30 },
  avatarGlow: {
    shadowColor: C.pink, shadowOpacity: 0.42, shadowRadius: 20,
    shadowOffset: { width: 0, height: 0 }, elevation: 10,
  },
  avatarRing: {
    width: 112, height: 112, borderRadius: 60, padding: 3,
    alignItems: 'center', justifyContent: 'center',
  },
  avatar: {
    flex: 1, width: '100%', borderRadius: 56, backgroundColor: '#111329',
    borderWidth: 2, borderColor: '#090A16', alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { color: C.pinkSoft, fontSize: 37, fontWeight: '900' },
  profileName: { color: C.pinkSoft, fontSize: 24, fontWeight: '900', marginTop: 14 },
  profilePhone: { color: C.purple, fontSize: 12, marginTop: 7 },
  memberBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 7, marginTop: 14,
    borderRadius: 20, paddingHorizontal: 16, paddingVertical: 8,
    backgroundColor: 'rgba(255,120,200,0.10)',
    borderWidth: 1, borderColor: 'rgba(255,120,200,0.34)',
  },
  memberText: {
    color: '#d5aaf8',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1,
    },
  sectionHeading: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginTop: 5, marginBottom: 13,
  },
  eyebrow: { color: C.purple, fontSize: 8, fontWeight: '900', letterSpacing: 2, marginBottom: 5 },
  sectionTitle: { color: C.pinkSoft, fontSize: 19, fontWeight: '800' },
  headingAccent: {
    width: 36, height: 3, borderRadius: 2,
    shadowOpacity: 0.85, shadowRadius: 8, elevation: 4,
  },
  cardShell: {
    borderRadius: 20, marginBottom: 23, padding: 1,
    shadowColor: '#7B69FF', shadowOpacity: 0.16, shadowRadius: 13,
    shadowOffset: { width: 0, height: 4 }, elevation: 4,
  },
  cardBorder: { borderRadius: 20, padding: 1 },
  card: { backgroundColor: 'rgba(16,19,38,0.97)', borderRadius: 19, padding: 17 },
  cardHeading: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginBottom: 8,
  },
  cardTitle: {
    color: '#B9B2E8',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.15,
    marginBottom: 12,
    },
  editButton: {
    borderRadius: 10, paddingHorizontal: 13, paddingVertical: 7,
    backgroundColor: 'rgba(168,137,255,0.12)',
    borderWidth: 1, borderColor: 'rgba(185,178,232,0.38)',
  },
  editText: { color: C.blue, fontSize: 9, fontWeight: '900', letterSpacing: 1 },
  inputLabel: {
    color: '#FF78C8',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1,
    marginTop: 9,
    marginBottom: 8,
    },
  input: {
    backgroundColor: '#05060D', borderWidth: 1, borderColor: 'rgba(126,145,210,0.32)',
    borderRadius: 11, color: C.pinkSoft, paddingHorizontal: 13,
    paddingVertical: 12, fontSize: 12,
  },
  bioInput: { minHeight: 74, textAlignVertical: 'top' },
  phoneRow: {
    backgroundColor: '#05060D', borderWidth: 1, borderColor: 'rgba(126,145,210,0.32)',
    borderRadius: 11, padding: 13, flexDirection: 'row',
    justifyContent: 'space-between', alignItems: 'center',
  },
  phoneValue: { color: C.pinkSoft, fontSize: 12 },
  viewText: { color: C.cyan, fontSize: 9, fontWeight: '900', letterSpacing: 1 },
  settingRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
  rowText: { flex: 1, paddingRight: 10 },
  rowTitle: { color: C.pinkSoft, fontSize: 12, fontWeight: '800' },
  rowSubtitle: { color: C.muted, fontSize: 10, marginTop: 5, lineHeight: 15 },
  divider: { height: 1, backgroundColor: C.line },
  actionRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
  actionIcon: {
    width: 41, height: 41, borderRadius: 13, alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(66,223,255,0.08)', borderWidth: 1,
    borderColor: 'rgba(66,223,255,0.30)', marginRight: 12,
  },
  dangerIcon: {
    backgroundColor: 'rgba(255,120,150,0.08)', borderColor: 'rgba(255,120,150,0.34)',
  },
  dangerText: { color: '#FF9EAD' },
  footer: { alignItems: 'center', paddingVertical: 17 },
  footerTitle: { color: C.pinkSoft, fontSize: 10, fontWeight: '900', letterSpacing: 2, marginTop: 9 },
  footerSubtitle: { color: C.purple, fontSize: 9, marginTop: 7 },
});
