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
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

type Props = {
  onBack: () => void;
};

const { width } = Dimensions.get('window');

export default function PremiumPrivacySettingsScreen({ onBack }: Props) {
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
    accent,
  }: {
    title: string;
    description: string;
    value: boolean;
    onChange: (value: boolean) => void;
    accent: string;
  }) => (
    <View style={styles.settingRow}>
      <View style={styles.rowText}>
        <Text style={styles.rowTitle}>{title}</Text>
        <Text style={styles.rowDescription}>{description}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ false: '#343044', true: `${accent}88` }}
        thumbColor={value ? accent : '#B9B2C9'}
        ios_backgroundColor="#343044"
      />
    </View>
  );

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="light-content" />
      <LinearGradient
        colors={['#000000', '#050008', '#00030A', '#000000']}
        locations={[0, 0.38, 0.72, 1]}
        style={StyleSheet.absoluteFill}
      />

      {/* Ambient colour only: this screen intentionally has no falling hearts. */}
      <View pointerEvents="none" style={styles.ambientTop}>
        <LinearGradient
          colors={['rgba(255, 55, 190, 0.30)', 'rgba(126, 70, 255, 0.20)', 'rgba(42, 210, 255, 0.07)', 'transparent']}
          style={styles.ambientGradient}
        />
      </View>
      <View pointerEvents="none" style={styles.ambientSide}>
        <LinearGradient
          colors={['rgba(36, 220, 255, 0.17)', 'rgba(65, 112, 255, 0.09)', 'transparent']}
          style={styles.ambientGradient}
        />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Pressable accessibilityRole="button" accessibilityLabel="Go back" onPress={onBack} style={styles.backButton}>
            <AppIcon name="back" size={21} color="#FFD7F4" />
          </Pressable>
          <View style={styles.headerCenter}>
            <Text style={styles.brand}>LOVELOCK</Text>
            <Text style={styles.brandCaption}>YOUR PRIVATE WORLD</Text>
          </View>
          <View style={styles.headerHeart}>
            <AppIcon name="heart" size={20} color="#FF8BD8" />
          </View>
        </View>

        <View style={styles.intro}>
          <LinearGradient colors={['#FF73C9', '#B35CFF', '#55DFFF']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.introIconShell}>
            <AppIcon name="privacy" size={36} color="#FFFFFF" />
          </LinearGradient>
          <Text style={styles.eyebrow}>YOUR SPACE. YOUR CHOICE.</Text>
          <Text style={styles.heading}>Your privacy matters.</Text>
          <Text style={styles.subtitle}>You deserve control over your personal information and your private world.</Text>
        </View>

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionEyebrow}>PERSONAL CONTROLS</Text>
            <Text style={styles.sectionTitle}>Activity &amp; visibility</Text>
          </View>
          <View style={styles.sectionAccent} />
        </View>
        <View style={styles.cardOuter}>
          <LinearGradient colors={['rgba(255,255,255,0.18)', 'rgba(255,104,210,0.09)', 'rgba(66,206,255,0.08)', 'rgba(255,255,255,0.06)']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.cardBorder}>
            <View style={styles.card}>
              <PrivacyRow title="Online status" description="Control whether others can see when you are online." value={onlineStatus} onChange={setOnlineStatus} accent="#FF78C8" />
              <View style={styles.divider} />
              <PrivacyRow title="Last seen" description="Control visibility of your last active time." value={lastSeen} onChange={setLastSeen} accent="#A879FF" />
              <View style={styles.divider} />
              <PrivacyRow title="Read receipts" description="Control message read indicators." value={readReceipts} onChange={setReadReceipts} accent="#42DFFF" />
              <View style={styles.divider} />
              <PrivacyRow title="Profile visibility" description="Allow your basic profile to be visible to other users." value={profileVisibility} onChange={setProfileVisibility} accent="#FFC46B" />
            </View>
          </LinearGradient>
        </View>

        <View style={[styles.sectionHeader, styles.accountSectionHeader]}>
          <View>
            <Text style={styles.sectionEyebrow}>ACCOUNT PROTECTION</Text>
            <Text style={styles.sectionTitle}>Account privacy</Text>
          </View>
          <View style={[styles.sectionAccent, styles.blueAccent]} />
        </View>
        <View style={styles.cardOuter}>
          <LinearGradient colors={['rgba(255,255,255,0.18)', 'rgba(66,206,255,0.10)', 'rgba(126,70,255,0.09)', 'rgba(255,255,255,0.06)']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.cardBorder}>
            <View style={styles.card}>
              <PrivacyRow title="Phone number privacy" description="Keep your registered mobile number hidden from other users." value={phonePrivacy} onChange={setPhonePrivacy} accent="#42DFFF" />
              <View style={styles.divider} />
              <PrivacyRow title="Connection requests" description="Allow eligible users to send relationship requests." value={connectionRequests} onChange={setConnectionRequests} accent="#B58AFF" />
            </View>
          </LinearGradient>
        </View>

        <View style={styles.noteOuter}>
          <LinearGradient colors={['rgba(255,255,255,0.17)', 'rgba(255,104,210,0.10)', 'rgba(66,206,255,0.08)']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.noteBorder}>
            <LinearGradient colors={['rgba(42,25,69,0.98)', 'rgba(13,31,55,0.98)', 'rgba(35,18,55,0.98)']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.noteCard}>
              <View style={styles.noteIconHalo}>
                <AppIcon name="heart" size={25} color="#FF8BD8" />
              </View>
              <Text style={styles.noteTitle}>Your world. Your control.</Text>
              <Text style={styles.noteText}>LOVELOCK is designed around mutual consent. A relationship can only be created when both people accept the connection.</Text>
            </LinearGradient>
          </LinearGradient>
        </View>

        <View style={styles.footer}>
          <View style={styles.footerLine} />
          <Text style={styles.footerText}>LOVELOCK</Text>
          <Text style={styles.footerSubtext}>TWO HEARTS · ONE PRIVATE WORLD</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#000000' },
  ambientTop: { position: 'absolute', top: -90, left: width * 0.08, width: width * 0.9, height: 330, borderRadius: 180, overflow: 'hidden' },
  ambientSide: { position: 'absolute', top: 390, left: -155, width: 285, height: 410, borderRadius: 150, overflow: 'hidden' },
  ambientGradient: { flex: 1 },
  scrollContent: { paddingHorizontal: 21, paddingTop: 54, paddingBottom: 48 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  backButton: { width: 43, height: 43, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(35,29,75,0.88)', borderWidth: 1, borderColor: 'rgba(255,120,200,0.48)', shadowColor: '#D94FCB', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.38, shadowRadius: 12, elevation: 7 },
  headerCenter: { alignItems: 'center' },
  brand: { color: '#FFF1FC', fontSize: 21, fontWeight: '900', letterSpacing: 3.2, textShadowColor: 'rgba(255,93,208,0.8)', textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 14 },
  brandCaption: { color: '#B9B2E8', fontSize: 8, letterSpacing: 2.1, marginTop: 5 },
  headerHeart: { width: 43, height: 43, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(35,29,75,0.88)', borderWidth: 1, borderColor: 'rgba(126,218,255,0.45)' },
  intro: { alignItems: 'center', marginTop: 34, marginBottom: 30 },
  introIconShell: { width: 76, height: 76, borderRadius: 25, alignItems: 'center', justifyContent: 'center', shadowColor: '#FF65C9', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.7, shadowRadius: 22, elevation: 12, marginBottom: 19 },
  eyebrow: { color: '#A9D9FF', fontSize: 9, fontWeight: '900', letterSpacing: 2.4, marginBottom: 8 },
  heading: { color: '#FFF1FC', fontSize: 25, fontWeight: '900', textAlign: 'center', textShadowColor: 'rgba(233,99,212,0.42)', textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 12 },
  subtitle: { color: '#C2C9E8', fontSize: 12, textAlign: 'center', lineHeight: 21, marginTop: 10, paddingHorizontal: 10 },
  sectionHeader: { marginTop: 3, marginBottom: 15, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  accountSectionHeader: { marginTop: 28 },
  sectionEyebrow: { color: '#A79ACB', fontSize: 8, fontWeight: '900', letterSpacing: 2.2, marginBottom: 6 },
  sectionTitle: { color: '#FFF5FF', fontSize: 19, fontWeight: '800', letterSpacing: 0.2 },
  sectionAccent: { width: 38, height: 3, borderRadius: 2, backgroundColor: '#D96BE7', shadowColor: '#D96BE7', shadowOpacity: 0.9, shadowRadius: 8, elevation: 4 },
  blueAccent: { backgroundColor: '#45DFFF', shadowColor: '#45DFFF' },
  cardOuter: { borderRadius: 23, shadowColor: '#8D55D9', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.22, shadowRadius: 18, elevation: 9 },
  cardBorder: { borderRadius: 23, padding: 1.2 },
  card: { borderRadius: 22, paddingHorizontal: 17, paddingVertical: 4, backgroundColor: 'rgba(18,20,43,0.97)', borderWidth: 1, borderColor: 'rgba(103,218,255,0.20)' },
  settingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 16 },
  rowText: { flex: 1, paddingRight: 12 },
  rowTitle: { color: '#F8F2FF', fontSize: 13, fontWeight: '800' },
  rowDescription: { color: '#AFAAC8', fontSize: 10, lineHeight: 16, marginTop: 5 },
  divider: { height: 1, backgroundColor: 'rgba(137,127,190,0.27)' },
  noteOuter: { marginTop: 27, borderRadius: 24, shadowColor: '#D94FCB', shadowOffset: { width: 0, height: 7 }, shadowOpacity: 0.22, shadowRadius: 17, elevation: 8 },
  noteBorder: { borderRadius: 24, padding: 1.2 },
  noteCard: { borderRadius: 23, paddingHorizontal: 22, paddingVertical: 24, alignItems: 'center', overflow: 'hidden' },
  noteIconHalo: { width: 58, height: 58, borderRadius: 29, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,120,200,0.12)', borderWidth: 1, borderColor: 'rgba(255,120,200,0.45)', marginBottom: 13 },
  noteTitle: { color: '#FFF1FC', fontSize: 15, fontWeight: '900', marginBottom: 7, textShadowColor: 'rgba(255,93,208,0.4)', textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 9 },
  noteText: { color: '#B9CBE8', fontSize: 11, textAlign: 'center', lineHeight: 19, marginTop: 3 },
  footer: { alignItems: 'center', marginTop: 32, marginBottom: 8 },
  footerLine: { width: 55, height: 1, backgroundColor: 'rgba(218,133,231,0.5)', marginBottom: 13 },
  footerText: { color: '#D9C6EA', fontSize: 9, fontWeight: '900', letterSpacing: 3 },
  footerSubtext: { color: '#777293', fontSize: 7, letterSpacing: 2, marginTop: 5 },
});
