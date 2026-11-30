
import { useEffect, useState } from 'react';
import {
  Alert, Platform, Pressable,
  ScrollView, StatusBar, StyleSheet, Text, View
} from 'react-native';
import AppIcon from '../components/AppIcon';

const API_URL =
  Platform.OS === 'android'
    ? 'http://10.0.2.2:5000'
    : 'http://localhost:5000';

import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../theme/colors';

type Props = {
  userName: string;
  partnerName: string;
  userId: string;
  relationshipId: string;
  token: string;
  onBack: () => void;
};

const FOURTEEN_DAYS = 14 * 24 * 60 * 60 * 1000;

export default function PremiumBreakupManagementScreen({
  userName,
  partnerName,
  userId,
  relationshipId,
  token,
  onBack,
}: Props) {
  const [now, setNow] = useState(Date.now());

  const [deadline, setDeadline] = useState<number | null>(null);

  const [initiatedBy, setInitiatedBy] = useState<
    'you' | 'partner' | null
  >(null);

  const [youConfirmed, setYouConfirmed] = useState(false);
  const [partnerConfirmed, setPartnerConfirmed] = useState(false);

  const [youReconcile, setYouReconcile] = useState(false);
  const [partnerReconcile, setPartnerReconcile] = useState(false);

  const [youCancel, setYouCancel] = useState(false);
  const [partnerCancel, setPartnerCancel] = useState(false);

  const [relationshipRestored, setRelationshipRestored] =
    useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const loadBreakupStatus = async () => {
      if (!relationshipId || !token) return;

      try {
        const response = await fetch(
          `${API_URL}/api/breakups/${relationshipId}`,
          {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const result = await response.json();

        if (!response.ok) {
          Alert.alert(
            'Unable to load breakup status',
            result.message || 'Please try again.'
          );
          return;
        }

        console.log('LOVELOCK breakup status:', result);

        const breakup = result.breakup;

        if (!breakup || breakup.status !== 'pending') {
          setDeadline(null);
          setInitiatedBy(null);
          setYouConfirmed(false);
          setPartnerConfirmed(false);
          setYouReconcile(false);
          setPartnerReconcile(false);
          setYouCancel(false);
          setPartnerCancel(false);
          return;
        }

        const isPartnerOne = result.current_user_is_partner_one;

        setDeadline(
          new Date(breakup.scheduled_end_at).getTime()
        );

        setInitiatedBy(
          breakup.initiated_by === userId ? 'you' : 'partner'
        );

        setYouConfirmed(
          isPartnerOne
            ? breakup.partner_one_confirmed
            : breakup.partner_two_confirmed
        );

        setPartnerConfirmed(
          isPartnerOne
            ? breakup.partner_two_confirmed
            : breakup.partner_one_confirmed
        );

        setYouReconcile(
          isPartnerOne
            ? breakup.partner_one_reconcile
            : breakup.partner_two_reconcile
        );

        setPartnerReconcile(
          isPartnerOne
            ? breakup.partner_two_reconcile
            : breakup.partner_one_reconcile
        );

        setYouCancel(
          isPartnerOne
            ? breakup.partner_one_cancel
            : breakup.partner_two_cancel
        );

        setPartnerCancel(
          isPartnerOne
            ? breakup.partner_two_cancel
            : breakup.partner_one_cancel
        );

      } catch (error) {
        console.error('Breakup status loading error:', error);
        Alert.alert(
          'Connection error',
          'Unable to connect to the LOVELOCK server.'
        );
      }
    };

    loadBreakupStatus();
  }, [relationshipId, token,userId]);

  const breakupActive = deadline !== null;
  const remaining = deadline
    ? Math.max(0, deadline - now)
    : FOURTEEN_DAYS;

  const days = Math.floor(remaining / 86400000);
  const hours = Math.floor((remaining % 86400000) / 3600000);
  const minutes = Math.floor((remaining % 3600000) / 60000);
  const seconds = Math.floor((remaining % 60000) / 1000);

  const format = (value: number) =>
    String(value).padStart(2, '0');

  const resetBreakup = () => {
    setDeadline(null);
    setInitiatedBy(null);
    setYouConfirmed(false);
    setPartnerConfirmed(false);
    setYouReconcile(false);
    setPartnerReconcile(false);
    setYouCancel(false);
    setPartnerCancel(false);
    setRelationshipRestored(true);
  };

  // PARTNER A STARTS BREAKUP

  const initiateBreakup = () => {
    if (breakupActive) return;

    Alert.alert(
      'Start breakup countdown?',
      'Your relationship will enter a 14-day reconsideration period. You can both still reconcile before the deadline.',
      [
        {
          text: 'Go back',
          style: 'cancel',
        },
        {
          text: 'Start countdown',
          onPress: async () => {
            try {
              const response = await fetch(
                `${API_URL}/api/breakups/initiate`,
                {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                  },
                  body: JSON.stringify({
                    relationship_id: relationshipId,
                  }),
                }
              );

              const result = await response.json();

              if (!response.ok) {
                Alert.alert(
                  'Unable to start breakup',
                  result.message || 'Please try again.'
                );
                return;
              }

              const scheduledEnd = new Date(
                result.breakup.scheduled_end_at
              ).getTime();

              setDeadline(scheduledEnd);
              setInitiatedBy('you');
              setYouConfirmed(true);
              setPartnerConfirmed(false);
              setRelationshipRestored(false);

              Alert.alert(
                'Countdown started',
                'Your 14-day reconsideration period has started.'
              );
            } catch (error) {
              console.error('Initiate breakup error:', error);
              Alert.alert(
                'Connection error',
                'Unable to connect to the LOVELOCK server.'
              );
            }
          },
        },
      ]
    );
  };

  // SECOND PARTNER CONFIRMS BREAKUP
  const confirmBreakup = async () => {
    if (!deadline || youConfirmed) return;

    if (!relationshipId || !token) {
      Alert.alert('Error', 'Relationship or login information is missing.');
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/api/breakups/confirm`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            relationship_id: relationshipId,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        Alert.alert(
          'Unable to confirm breakup',
          result.message || 'Please try again.'
        );
        return;
      }

      const newDeadline = new Date(
        result.breakup.scheduled_end_at
      ).getTime();

      setDeadline(newDeadline);
      setYouConfirmed(true);

      Alert.alert(
        'Confirmation recorded',
        'Your breakup confirmation has been recorded.'
      );
    } catch (error) {
      console.error('Confirm breakup error:', error);

      Alert.alert(
        'Connection error',
        'Unable to connect to the LOVELOCK server.'
      );
    }
  };

  // RECONCILIATION

  const reconcile = async () => {
    if (youReconcile || !breakupActive) return;

    if (!relationshipId || !token) {
      Alert.alert(
        'Error',
        'Relationship or login information is missing.'
      );
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/api/breakups/reconcile`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            relationship_id: relationshipId,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        Alert.alert(
          'Unable to reconcile',
          result.message || 'Please try again.'
        );
        return;
      }

      if (result.breakup?.status === 'reconciled') {
        resetBreakup();

        Alert.alert(
          'Relationship restored',
          'Both partners agreed to reconcile. Your relationship continues!'
        );
        return;
      }

      setYouReconcile(true);

      Alert.alert(
        'Decision recorded',
        'Your reconciliation decision has been saved. Waiting for your partner.'
      );
    } catch (error) {
      console.error('Reconciliation error:', error);

      Alert.alert(
        'Connection error',
        'Unable to connect to the LOVELOCK server.'
      );
    }
  };

  // MUTUAL CANCELLATION

  const agreeToCancel = async () => {
    if (youCancel || !breakupActive) return;

    if (!relationshipId || !token) {
      Alert.alert(
        'Error',
        'Relationship or login information is missing.'
      );
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/api/breakups/cancel`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            relationship_id: relationshipId,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        Alert.alert(
          'Unable to cancel breakup',
          result.message || 'Please try again.'
        );
        return;
      }

      if (result.breakup?.status === 'cancelled') {
        resetBreakup();

        Alert.alert(
          'Breakup cancelled',
          'Both partners agreed to cancel the breakup process. Your relationship continues!'
        );
        return;
      }

      setYouCancel(true);

      Alert.alert(
        'Agreement recorded',
        'Your cancellation decision has been saved. Waiting for your partner.'
      );
    } catch (error) {
      console.error('Mutual cancellation error:', error);

      Alert.alert(
        'Connection error',
        'Unable to connect to the LOVELOCK server.'
      );
    }
  };

  const breakupCompleted = breakupActive && remaining === 0;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <LinearGradient
        colors={[
          Colors.midnightBlack,
          Colors.deepPurple,
          Colors.rockstarBlue,
        ]}
        locations={[0, 0.6, 1]}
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
              RELATIONSHIP MANAGEMENT
            </Text>
          </View>

          <AppIcon name="heart" size={27} color={Colors.lovePink} />
        </View>

        {/* TITLE */}

        <View style={styles.intro}>
          <Text style={styles.heading}>
            Every story deserves care.
          </Text>

          <Text style={styles.description}>
            Take a moment. Think carefully.
            Your decisions matter to both hearts.
          </Text>
        </View>

        {/* RELATIONSHIP STATUS */}

        <View style={styles.statusCard}>
          <Text style={styles.sectionLabel}>
            YOUR RELATIONSHIP
          </Text>

          <View style={styles.namesRow}>
            <Text style={styles.name}>{userName}</Text>
            <AppIcon name="heart" size={25} color={Colors.lovePink} />
            <Text style={styles.name}>{partnerName}</Text>
          </View>

          <View style={styles.statusBadge}>
            <View
              style={[
                styles.statusDot,
                breakupActive && styles.warningDot,
              ]}
            />

            <Text style={styles.statusText}>
              {breakupCompleted
                ? 'BREAKUP PERIOD COMPLETED'
                : breakupActive
                ? 'BREAKUP IN PROGRESS'
                : 'RELATIONSHIP ACTIVE'}
            </Text>
          </View>
        </View>

        {/* RESTORED STATUS */}

        {relationshipRestored && (
          <View style={styles.successCard}>
            <AppIcon name="heart" size={40} color={Colors.lovePink} />
            <Text style={styles.successTitle}>
              Your relationship continues!
            </Text>
            <Text style={styles.successDescription}>
              Both partners agreed to reconcile.
              Your relationship has been restored.
            </Text>
          </View>
        )}

        {/* ACTIVE RELATIONSHIP */}

        {!breakupActive && (
          <View style={styles.actionCard}>
            <Text style={styles.cardTitle}>
              RELATIONSHIP DECISIONS
            </Text>

            <Text style={styles.cardDescription}>
              If either partner chooses to initiate a breakup,
              a 14-day reconsideration period begins.
            </Text>

            <View style={styles.ruleBox}>
              <Text style={styles.ruleNumber}>14 DAYS</Text>
              <Text style={styles.ruleDescription}>
                Initial reconsideration period
              </Text>
            </View>

            <Pressable
              style={styles.breakupButton}
              onPress={initiateBreakup}
            >
              <Text style={styles.breakupButtonText}>
                START BREAKUP PROCESS
              </Text>
            </Pressable>
          </View>
        )}

        {/* COUNTDOWN */}

        {breakupActive && (
          <View style={styles.countdownCard}>
            <Text style={styles.sectionLabel}>
              {breakupCompleted
                ? 'BREAKUP PERIOD COMPLETED'
                : 'BREAKUP IN PROGRESS'}
            </Text>

            <AppIcon name="heart-crack" size={43} color={Colors.lovePink} />

            {breakupCompleted ? (
              <>
                <Text style={styles.completedTitle}>
                  Reconsideration period ended
                </Text>

                <Text style={styles.countdownDescription}>
                  The countdown has reached zero.
                  Final relationship status must be confirmed
                  by the server.
                </Text>
              </>
            ) : (
              <>
                <View style={styles.timerRow}>
                  {[
                    { value: days, label: 'DAYS' },
                    { value: hours, label: 'HOURS' },
                    { value: minutes, label: 'MINUTES' },
                    { value: seconds, label: 'SECONDS' },
                  ].map(item => (
                    <View
                      key={item.label}
                      style={styles.timerBox}
                    >
                      <Text style={styles.timerNumber}>
                        {format(item.value)}
                      </Text>

                      <Text style={styles.timerLabel}>
                        {item.label}
                      </Text>
                    </View>
                  ))}
                </View>

                <Text style={styles.countdownDescription}>
                  Take this time to think about your relationship.
                </Text>
              </>
            )}

            <View style={styles.initiatorBox}>
              <Text style={styles.initiatorText}>
                Initiated by: {
                  initiatedBy === 'you' ? userName : partnerName
                }
              </Text>

              <Text style={styles.initiatorText}>
                {youConfirmed && partnerConfirmed
                  ? 'Both partners initiated breakup'
                  : 'Waiting for second partner'}
              </Text>
            </View>

            {!breakupCompleted &&
              !(youConfirmed && partnerConfirmed) && (
                <Pressable
                  style={styles.confirmButton}
                  onPress={confirmBreakup}
                >
                  <Text style={styles.confirmButtonText}>
                    CONFIRM BREAKUP
                  </Text>
                </Pressable>
              )}
          </View>
        )}

        {/* RECONCILIATION */}

        {breakupActive && !breakupCompleted && (
          <View style={styles.reconcileCard}>
            <AppIcon name="heart-handshake" size={38} color={Colors.lovePink} />

            <Text style={styles.cardTitle}>
              GIVE YOUR LOVE ANOTHER CHANCE
            </Text>

            <Text style={styles.cardDescription}>
              If either partner wants to reconcile,
              both must confirm. Otherwise,
              the breakup countdown continues.
            </Text>

            <View style={styles.confirmationRow}>
              <Text style={styles.confirmationText}>
                Your confirmation
              </Text>

              <Text style={styles.confirmationStatus}>
                {youReconcile ? 'CONFIRMED' : 'PENDING'}
              </Text>
            </View>

            <View style={styles.confirmationRow}>
              <Text style={styles.confirmationText}>
                Partner confirmation
              </Text>

              <Text style={styles.confirmationStatus}>
                {partnerReconcile ? 'CONFIRMED' : 'PENDING'}
              </Text>
            </View>

            <Pressable
              style={styles.reconcileButton}
              onPress={reconcile}
              disabled={youReconcile}
            >
              <Text style={styles.reconcileButtonText}>
                {youReconcile
                  ? 'YOU CONFIRMED RECONCILIATION'
                  : 'I WANT TO RECONCILE'}
              </Text>
            </Pressable>
          </View>
        )}
      
      {/* This  will be use in version 2 */}

        {/* MUTUAL CANCELLATION */}
{/*
        {breakupActive && !breakupCompleted && (
          <View style={styles.cancelCard}>
            <Text style={styles.cardTitle}>
              MUTUAL CANCELLATION
            </Text>

            <Text style={styles.cardDescription}>
              Both partners must agree to cancel
              the breakup process.
            </Text>

            <View style={styles.confirmationRow}>
              <Text style={styles.confirmationText}>
                Your agreement
              </Text>
              <Text style={styles.confirmationStatus}>
                {youCancel ? 'AGREED' : 'PENDING'}
              </Text>
            </View>

            <View style={styles.confirmationRow}>
              <Text style={styles.confirmationText}>
                Partner agreement
              </Text>
              <Text style={styles.confirmationStatus}>
                {partnerCancel ? 'AGREED' : 'PENDING'}
              </Text>
            </View>

            <Pressable
              style={styles.cancelButton}
              onPress={agreeToCancel}
              disabled={youCancel}
            >
              <Text style={styles.cancelButtonText}>
                {youCancel
                  ? 'WAITING FOR PARTNER'
                  : 'AGREE TO CANCEL'}
              </Text>
            </Pressable>
          </View>
        )}
        */}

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
    backgroundColor: '#05030B',
  },
  scroll: {
    paddingHorizontal: 20,
    paddingTop: 48,
    paddingBottom: 42,
  },
  header: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerCenter: {
    alignItems: 'center',
  },
  logo: {
    color: '#FF9AD8',
    fontSize: 21,
    fontWeight: '900',
    letterSpacing: 3,
    textShadowColor: '#FF4FCB',
    textShadowRadius: 15,
  },
  tagline: {
    color: '#AFA1D7',
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 2,
    marginTop: 5,
  },
  intro: {
    marginTop: 34,
    marginBottom: 24,
    alignItems: 'center',
  },
  heading: {
    color: '#FFE8F7',
    fontSize: 25,
    lineHeight: 32,
    fontWeight: '900',
    textAlign: 'center',
    textShadowColor: 'rgba(255, 79, 203, 0.55)',
    textShadowRadius: 18,
  },
  description: {
    color: '#B9B2D0',
    fontSize: 12,
    lineHeight: 21,
    marginTop: 11,
    textAlign: 'center',
    maxWidth: 300,
  },
  statusCard: {
    backgroundColor: 'rgba(19, 13, 35, 0.94)',
    borderRadius: 25,
    padding: 22,
    borderWidth: 1,
    borderColor: 'rgba(185, 138, 255, 0.55)',
    alignItems: 'center',
    shadowColor: '#8D4DFF',
    shadowOpacity: 0.22,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  sectionLabel: {
    color: '#B9A5F5',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 2.2,
    textAlign: 'center',
  },
  namesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 13,
    marginTop: 22,
    flexWrap: 'wrap',
  },
  name: {
    color: '#FFE7F6',
    fontSize: 14,
    fontWeight: '900',
    maxWidth: '42%',
    textAlign: 'center',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    backgroundColor: 'rgba(5, 3, 14, 0.95)',
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 22,
    marginTop: 22,
    borderWidth: 1,
    borderColor: 'rgba(66, 223, 255, 0.32)',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 5,
    backgroundColor: '#72F5C2',
  },
  warningDot: {
    backgroundColor: '#FF78C8',
  },
  statusText: {
    color: '#E7DFFF',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1,
    textAlign: 'center',
  },
  actionCard: {
    backgroundColor: 'rgba(17, 12, 31, 0.96)',
    borderRadius: 24,
    padding: 21,
    marginTop: 20,
    borderWidth: 1,
    borderColor: 'rgba(66, 223, 255, 0.36)',
    shadowColor: '#42DFFF',
    shadowOpacity: 0.12,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 7 },
    elevation: 5,
  },
  cardTitle: {
    color: '#FF9AD8',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 1.3,
    textAlign: 'center',
  },
  cardDescription: {
    color: '#C2BBD8',
    fontSize: 11,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 13,
  },
  ruleBox: {
    backgroundColor: 'rgba(5, 4, 14, 0.96)',
    borderRadius: 18,
    alignItems: 'center',
    padding: 18,
    marginTop: 21,
    borderWidth: 1,
    borderColor: 'rgba(185, 138, 255, 0.3)',
  },
  ruleNumber: {
    color: '#FF8FD5',
    fontSize: 34,
    fontWeight: '900',
    textShadowColor: '#FF4FCB',
    textShadowRadius: 14,
  },
  ruleDescription: {
    color: '#B9B2D0',
    fontSize: 10,
    marginTop: 7,
  },
  breakupButton: {
    backgroundColor: '#24143C',
    padding: 17,
    borderRadius: 15,
    marginTop: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FF78C8',
    shadowColor: '#FF4FCB',
    shadowOpacity: 0.25,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
  },
  breakupButtonText: {
    color: '#FFDDF2',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1.1,
  },
  countdownCard: {
    backgroundColor: 'rgba(15, 10, 29, 0.97)',
    borderRadius: 25,
    padding: 21,
    marginTop: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 120, 200, 0.5)',
    alignItems: 'center',
    shadowColor: '#FF4FCB',
    shadowOpacity: 0.16,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 7,
  },
  timerRow: {
    flexDirection: 'row',
    gap: 7,
    marginTop: 20,
    width: '100%',
  },
  timerBox: {
    flex: 1,
    backgroundColor: 'rgba(4, 4, 13, 0.98)',
    borderRadius: 14,
    paddingVertical: 15,
    paddingHorizontal: 3,
    alignItems: 'center',
    minWidth: 0,
    borderWidth: 1,
    borderColor: 'rgba(66, 223, 255, 0.25)',
  },
  timerNumber: {
    color: '#FF9AD8',
    fontSize: 23,
    fontWeight: '900',
    fontVariant: ['tabular-nums'],
    textShadowColor: 'rgba(255, 79, 203, 0.5)',
    textShadowRadius: 10,
  },
  timerLabel: {
    color: '#AFA5C9',
    fontSize: 7,
    fontWeight: '900',
    letterSpacing: 0.7,
    marginTop: 7,
  },
  countdownDescription: {
    color: '#C2BBD8',
    fontSize: 11,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 18,
  },
  completedTitle: {
    color: '#FFE7F6',
    fontSize: 17,
    fontWeight: '900',
    textAlign: 'center',
    marginTop: 10,
  },
  initiatorBox: {
    width: '100%',
    padding: 14,
    backgroundColor: 'rgba(4, 4, 13, 0.96)',
    borderRadius: 15,
    marginTop: 19,
    borderWidth: 1,
    borderColor: 'rgba(185, 138, 255, 0.28)',
  },
  initiatorText: {
    color: '#D9D0EC',
    fontSize: 10,
    textAlign: 'center',
    marginVertical: 4,
  },
  confirmButton: {
    width: '100%',
    padding: 16,
    borderRadius: 14,
    backgroundColor: '#28163F',
    borderWidth: 1,
    borderColor: '#42DFFF',
    marginTop: 17,
    alignItems: 'center',
  },
  confirmButtonText: {
    color: '#DDFBFF',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1,
  },
  reconcileCard: {
    backgroundColor: 'rgba(16, 12, 31, 0.97)',
    borderRadius: 24,
    padding: 21,
    marginTop: 20,
    borderWidth: 1,
    borderColor: 'rgba(114, 245, 194, 0.45)',
    shadowColor: '#72F5C2',
    shadowOpacity: 0.12,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 7 },
    elevation: 5,
  },
  confirmationRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(185, 138, 255, 0.2)',
    marginTop: 7,
    gap: 12,
  },
  confirmationText: {
    color: '#E2D9F0',
    fontSize: 11,
    flexShrink: 1,
  },
  confirmationStatus: {
    color: '#72F5C2',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.7,
  },
  reconcileButton: {
    backgroundColor: '#183C3B',
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    marginTop: 19,
    borderWidth: 1,
    borderColor: '#72F5C2',
  },
  reconcileButtonText: {
    color: '#D9FFF0',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.6,
    textAlign: 'center',
  },
  cancelCard: {
    backgroundColor: 'rgba(17, 12, 31, 0.96)',
    borderRadius: 23,
    padding: 20,
    marginTop: 20,
    borderWidth: 1,
    borderColor: 'rgba(66, 223, 255, 0.35)',
  },
  cancelButton: {
    backgroundColor: '#24143C',
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    marginTop: 18,
    borderWidth: 1,
    borderColor: '#B98AFF',
  },
  cancelButtonText: {
    color: '#F0E7FF',
    fontSize: 10,
    fontWeight: '900',
  },
  successCard: {
    backgroundColor: 'rgba(18, 14, 34, 0.97)',
    borderWidth: 1,
    borderColor: '#72F5C2',
    borderRadius: 22,
    padding: 22,
    marginTop: 20,
    alignItems: 'center',
    shadowColor: '#72F5C2',
    shadowOpacity: 0.16,
    shadowRadius: 17,
    shadowOffset: { width: 0, height: 7 },
    elevation: 6,
  },
  successTitle: {
    color: '#BFFFE6',
    fontSize: 16,
    fontWeight: '900',
    textAlign: 'center',
    marginTop: 12,
  },
  successDescription: {
    color: '#C2BBD8',
    fontSize: 11,
    lineHeight: 19,
    textAlign: 'center',
    marginTop: 10,
  },
  demoCard: {
    backgroundColor: 'rgba(5, 4, 14, 0.96)',
    borderWidth: 1,
    borderColor: 'rgba(66, 223, 255, 0.35)',
    borderRadius: 19,
    padding: 18,
    marginTop: 23,
  },
  demoTitle: {
    color: '#FF9AD8',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.2,
    textAlign: 'center',
  },
  demoDescription: {
    color: '#B9B2D0',
    fontSize: 10,
    lineHeight: 18,
    textAlign: 'center',
    marginTop: 9,
    marginBottom: 12,
  },
  demoButton: {
    backgroundColor: '#171027',
    borderWidth: 1,
    borderColor: 'rgba(185, 138, 255, 0.5)',
    borderRadius: 13,
    padding: 14,
    alignItems: 'center',
    marginTop: 9,
  },
  demoButtonText: {
    color: '#EADFFF',
    fontSize: 10,
    fontWeight: '800',
    textAlign: 'center',
  },
  footer: {
    color: '#8F83B0',
    fontSize: 9,
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: 2,
    marginTop: 30,
  },
});
