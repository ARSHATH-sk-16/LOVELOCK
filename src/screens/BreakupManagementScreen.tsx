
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

export default function BreakupManagementScreen({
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

  const agreeToCancel = async () => {24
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
    backgroundColor: Colors.midnightBlack,
  },

  scroll: {
    paddingHorizontal: 20,
    paddingTop: 45,
    paddingBottom: 35,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
    marginTop: 32,
    marginBottom: 23,
  },

  heading: {
    color: Colors.softRose,
    fontSize: 24,
    fontWeight: '900',
  },

  description: {
    color: Colors.dreamPurple,
    fontSize: 12,
    lineHeight: 20,
    marginTop: 10,
  },

  statusCard: {
    backgroundColor: Colors.deepPurple,
    borderRadius: 22,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.rockstarBlue,
    alignItems: 'center',
  },

  sectionLabel: {
    color: Colors.dreamPurple,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 2,
    textAlign: 'center',
  },

  namesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 18,
    marginTop: 22,
  },

  name: {
    color: Colors.softRose,
    fontSize: 14,
    fontWeight: '900',
  },

  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.midnightBlack,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    marginTop: 22,
  },

  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 5,
    backgroundColor: Colors.lovePink,
  },

  warningDot: {
    backgroundColor: Colors.softRose,
  },

  statusText: {
    color: Colors.softRose,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1,
  },

  actionCard: {
    backgroundColor: Colors.deepPurple,
    borderRadius: 22,
    padding: 20,
    marginTop: 20,
    borderWidth: 1,
    borderColor: Colors.rockstarBlue,
  },

  cardTitle: {
    color: Colors.softRose,
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 1,
    textAlign: 'center',
  },

  cardDescription: {
    color: Colors.dreamPurple,
    fontSize: 11,
    lineHeight: 19,
    textAlign: 'center',
    marginTop: 12,
  },

  ruleBox: {
    backgroundColor: Colors.midnightBlack,
    borderRadius: 16,
    alignItems: 'center',
    padding: 17,
    marginTop: 20,
  },

  ruleNumber: {
    color: Colors.lovePink,
    fontSize: 32,
    fontWeight: '900',
  },

  ruleDescription: {
    color: Colors.dreamPurple,
    fontSize: 10,
    marginTop: 6,
  },

  breakupButton: {
    backgroundColor: Colors.rockstarBlue,
    padding: 17,
    borderRadius: 14,
    marginTop: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.lovePink,
  },

  breakupButtonText: {
    color: Colors.softRose,
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1,
  },

  countdownCard: {
    backgroundColor: Colors.deepPurple,
    borderRadius: 23,
    padding: 20,
    marginTop: 20,
    borderWidth: 1,
    borderColor: Colors.rockstarBlue,
    alignItems: 'center',
  },

  timerRow: {
    flexDirection: 'row',
    gap: 7,
    marginTop: 18,
  },

  timerBox: {
    flex: 1,
    backgroundColor: Colors.midnightBlack,
    borderRadius: 13,
    paddingVertical: 15,
    alignItems: 'center',
    minWidth: 0,
  },

  timerNumber: {
    color: Colors.lovePink,
    fontSize: 23,
    fontWeight: '900',
  },

  timerLabel: {
    color: Colors.dreamPurple,
    fontSize: 7,
    fontWeight: '900',
    marginTop: 7,
  },

  countdownDescription: {
    color: Colors.dreamPurple,
    fontSize: 11,
    lineHeight: 19,
    textAlign: 'center',
    marginTop: 18,
  },

  completedTitle: {
    color: Colors.softRose,
    fontSize: 17,
    fontWeight: '900',
    textAlign: 'center',
    marginTop: 8,
  },

  initiatorBox: {
    width: '100%',
    padding: 13,
    backgroundColor: Colors.midnightBlack,
    borderRadius: 13,
    marginTop: 18,
  },

  initiatorText: {
    color: Colors.softRose,
    fontSize: 10,
    textAlign: 'center',
    marginVertical: 4,
  },

  confirmButton: {
    width: '100%',
    padding: 15,
    borderRadius: 13,
    backgroundColor: Colors.rockstarBlue,
    marginTop: 16,
    alignItems: 'center',
  },

  confirmButtonText: {
    color: Colors.softRose,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1,
  },

  reconcileCard: {
    backgroundColor: Colors.deepPurple,
    borderRadius: 22,
    padding: 20,
    marginTop: 20,
    borderWidth: 1,
    borderColor: Colors.dreamPurple,
  },

  confirmationRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.rockstarBlue,
    marginTop: 7,
  },

  confirmationText: {
    color: Colors.softRose,
    fontSize: 11,
  },

  confirmationStatus: {
    color: Colors.lovePink,
    fontSize: 9,
    fontWeight: '900',
  },

  reconcileButton: {
    backgroundColor: Colors.lovePink,
    borderRadius: 13,
    padding: 16,
    alignItems: 'center',
    marginTop: 18,
  },

  reconcileButtonText: {
    color: Colors.midnightBlack,
    fontSize: 10,
    fontWeight: '900',
  },

  cancelCard: {
    backgroundColor: Colors.deepPurple,
    borderRadius: 22,
    padding: 20,
    marginTop: 20,
    borderWidth: 1,
    borderColor: Colors.rockstarBlue,
  },

  cancelButton: {
    backgroundColor: Colors.rockstarBlue,
    borderRadius: 13,
    padding: 16,
    alignItems: 'center',
    marginTop: 18,
    borderWidth: 1,
    borderColor: Colors.dreamPurple,
  },

  cancelButtonText: {
    color: Colors.softRose,
    fontSize: 10,
    fontWeight: '900',
  },

  successCard: {
    backgroundColor: Colors.deepPurple,
    borderWidth: 1,
    borderColor: Colors.lovePink,
    borderRadius: 20,
    padding: 20,
    marginTop: 20,
    alignItems: 'center',
  },

  successTitle: {
    color: Colors.softRose,
    fontSize: 16,
    fontWeight: '900',
    textAlign: 'center',
    marginTop: 10,
  },

  successDescription: {
    color: Colors.dreamPurple,
    fontSize: 11,
    lineHeight: 18,
    textAlign: 'center',
    marginTop: 10,
  },

  demoCard: {
    backgroundColor: Colors.midnightBlack,
    borderWidth: 1,
    borderColor: Colors.rockstarBlue,
    borderRadius: 18,
    padding: 17,
    marginTop: 23,
  },

  demoTitle: {
    color: Colors.lovePink,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1,
    textAlign: 'center',
  },

  demoDescription: {
    color: Colors.dreamPurple,
    fontSize: 10,
    lineHeight: 17,
    textAlign: 'center',
    marginTop: 9,
    marginBottom: 12,
  },

  demoButton: {
    backgroundColor: Colors.deepPurple,
    borderWidth: 1,
    borderColor: Colors.rockstarBlue,
    borderRadius: 12,
    padding: 13,
    alignItems: 'center',
    marginTop: 9,
  },

  demoButtonText: {
    color: Colors.softRose,
    fontSize: 10,
    fontWeight: '800',
    textAlign: 'center',
  },

  footer: {
    color: Colors.dreamPurple,
    fontSize: 9,
    textAlign: 'center',
    letterSpacing: 2,
    marginTop: 28,
  },
});
