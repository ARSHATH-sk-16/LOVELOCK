import AppIcon from '../components/AppIcon';
import { useEffect,useState } from 'react';
import { Alert, Platform } from 'react-native';
import {
    KeyboardAvoidingView,
    Pressable,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';

import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../theme/colors';

const API_URL =
  Platform.OS === 'android'
    ? 'http://10.0.2.2:5000'
    : 'http://localhost:5000';

type Props = {
  userName: string;
  userId: string;
  token: string;
  onBack: () => void;
  onConnected: (
    partnerName: string,
    relationshipId: string
  ) => void;
};

type ConnectionState =
  | 'enter'
  | 'confirm'
  | 'pending'
  | 'incoming'
  | 'connected'
  | 'unavailable'
  | 'rejected';

export default function PartnerConnectionScreen({
  userName,
  userId,
  token,
  onBack,
  onConnected,
}: Props) {
  const [phone, setPhone] = useState('');
  const [connectionState, setConnectionState] =
    useState<ConnectionState>('enter');

  const [partnerName, setPartnerName] = useState('Your Partner');
  const [incomingRequestId, setIncomingRequestId] = useState('');
  const [incomingSenderId, setIncomingSenderId] = useState('');
  const [loadingRequest, setLoadingRequest] = useState(false);
  const [incomingSenderName, setIncomingSenderName] = useState('');
  const [incomingSenderPhone, setIncomingSenderPhone] = useState('');

  useEffect(() => {
    const fetchIncomingRequest = async () => {
      setLoadingRequest(true);

      try {
        const response = await fetch(
          `${API_URL}/api/partners/requests/${userId}`,
          {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.message || 'Unable to retrieve incoming requests.'
          );
        }

        if (result.requests && result.requests.length > 0) {
          const request = result.requests[0];

          setIncomingRequestId(request.request_id);
          setIncomingSenderId(request.sender_id);
          setIncomingSenderName(request.sender_name);
          setIncomingSenderPhone(request.sender_phone);

          setPartnerName(request.sender_name);
          setPhone(request.sender_phone.replace('+91', ''));
          setConnectionState('incoming');
        }
      } catch (error) {
        console.error('Incoming request error:', error);
      } finally {
        setLoadingRequest(false);
      }
    };

    fetchIncomingRequest();
  }, [userId,token]);

  
  const handleContinue = async () => {
    if (phone.length !== 10) {
      Alert.alert('LOVELOCK', 'Please enter a valid 10-digit mobile number.');
      return;
    }

    try {
      const phoneNumber = `+91${phone}`;

      const response = await fetch(
        `${API_URL}/api/users/phone/${encodeURIComponent(phoneNumber)}`,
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
          'LOVELOCK',
          result.message || 'No LOVELOCK account found with this number.'
        );
        return;
      }

      if (result.user.id === userId) {
        Alert.alert('LOVELOCK', 'You cannot send a request to yourself.');
        return;
      }

      // Save the recipient's registered details
      setPartnerName(result.user.full_name || 'LOVELOCK User');
      setIncomingSenderPhone(phoneNumber);

      // Display the confirmation screen
      setConnectionState('confirm');

    } catch (error) {
      console.error('Partner lookup error:', error);

      Alert.alert(
        'LOVELOCK',
        'Unable to connect to the server. Please try again.'
      );
    }
  };

  const sendRequest = async () => {
    try {
      const phoneNumber = `+91${phone}`;

      // Find the partner using their registered mobile number
      const lookupResponse = await fetch(
        `${API_URL}/api/users/phone/${encodeURIComponent(phoneNumber)}`,
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const lookupResult = await lookupResponse.json();

      if (!lookupResponse.ok) {
        Alert.alert(
          'LOVELOCK',
          lookupResult.message || 'Partner account not found.'
        );
        return;
      }

      const receiverId = lookupResult.user.id;

      // Send the actual partner request
      const requestResponse = await fetch(`${API_URL}/api/partners/send`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          receiver_id: receiverId,
        }),
      });

      const requestResult = await requestResponse.json();

      if (!requestResponse.ok) {
        Alert.alert(
          'LOVELOCK',
          requestResult.message || 'Unable to send partner request.'
        );
        return;
      }

      setPartnerName(lookupResult.user.full_name);
      setConnectionState('pending');

      Alert.alert(
        'LOVELOCK',
        'Your partner request has been sent successfully! ❤️'
      );

    } catch (error) {
      console.error('Partner request error:', error);

      Alert.alert(
        'LOVELOCK',
        'Unable to connect to the LOVELOCK server.'
      );
    }
  };

  const handleAccept = async () => {
    if (!incomingRequestId) {
      Alert.alert('LOVELOCK', 'No valid incoming request found.');
      return;
    }

    try {
      const response = await fetch(`${API_URL}/api/partners/accept`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          request_id: incomingRequestId,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        Alert.alert(
          'LOVELOCK',
          result.message || 'Unable to accept request.'
        );
        return;
      }

      const newRelationshipId = result.relationship.id;

      setConnectionState('connected');

      onConnected(partnerName, newRelationshipId);

      Alert.alert(
        'LOVELOCK',
        'You are now connected! ❤️'
      );

    } catch (error) {
      console.error('Accept request error:', error);

      Alert.alert(
        'LOVELOCK',
        'Unable to connect to the server.'
      );
    }
  };

  const handleReject = async () => {
    if (!incomingRequestId) {
      Alert.alert('LOVELOCK', 'No incoming request found.');
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/api/partners/reject`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            request_id: incomingRequestId,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        Alert.alert(
          'LOVELOCK',
          result.message || 'Unable to reject request.'
        );
        return;
      }

      setIncomingRequestId('');
      setIncomingSenderId('');
      setIncomingSenderName('');
      setIncomingSenderPhone('');
      setConnectionState('enter');

      Alert.alert(
        'LOVELOCK',
        'Partner request rejected.'
      );

    } catch (error) {
      console.error('Reject request error:', error);

      Alert.alert(
        'LOVELOCK',
        'Unable to connect to the server.'
      );
    }
  };

  const resetConnection = () => {
    setPhone('');
    setConnectionState('enter');
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <Pressable onPress={onBack} style={styles.backButton}>
          <AppIcon name="back" size={19} color={Colors.softRose} />
         <Text style={styles.backText}>BACK</Text>
      </Pressable>

      <Text style={styles.logo}>LOVELOCK</Text>

      <View style={{ width: 55 }} />
    </View>
  );

  const renderEnter = () => (
    <>
      <View style={styles.hero}>
        <Text style={styles.subtitle}>
            Hi {userName}, find your special person
            {'\n'}and create your private world together.
        </Text>

        <Text style={styles.title}>
          Find your
          {'\n'}
          <Text style={styles.highlight}>special person.</Text>
        </Text>

        <Text style={styles.subtitle}>
          Bring two hearts together and create
          {'\n'}your own private world.
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>
          Connect with your partner
        </Text>

        <Text style={styles.description}>
          Enter the mobile number registered
          with your partner's LOVELOCK account.
        </Text>

        <Text style={styles.label}>PARTNER MOBILE NUMBER</Text>

        <View style={styles.phoneBox}>
          <Text style={styles.countryCode}>+91</Text>

          <View style={styles.separator} />

          <TextInput
            style={styles.input}
            placeholder="Enter mobile number"
            placeholderTextColor={Colors.dreamPurple}
            keyboardType="phone-pad"
            maxLength={10}
            value={phone}
            onChangeText={(value) =>
              setPhone(value.replace(/\D/g, ''))
            }
          />
        </View>

        <Pressable
          onPress={handleContinue}
          style={styles.button}
        >
          <LinearGradient
            colors={[Colors.lovePink, Colors.softRose]}
            style={styles.buttonGradient}
          >
            <Text style={styles.buttonText}>
              CONTINUE
            </Text>
            <AppIcon
              name="chevronRight"
              size={23}
              color={Colors.midnightBlack}
            />
          </LinearGradient>
        </Pressable>

        <View style={styles.infoBox}>
          <AppIcon
            name="heart"
            size={23}
            color={Colors.lovePink}
          />
          <Text style={styles.infoText}>
            Your partner must accept your request.
            Nothing happens without mutual consent.
          </Text>
        </View>
      </View>
    </>
  );

  const renderConfirm = () => (
    <View style={styles.card}>
      <AppIcon
        name="heart"
        size={65}
        color={Colors.lovePink}
      />

      <Text style={styles.cardTitle}>
        One step closer
      </Text>

      <Text style={styles.description}>
        You're about to send a relationship
        request to this person.
      </Text>

      <View style={styles.numberCard}>
        <Text style={styles.label}>REQUEST TO</Text>

        <Text style={styles.partnerName}>
          {partnerName}
        </Text>

        <Text style={styles.description}>
          {incomingSenderPhone}
        </Text>
      </View>

      <Text style={styles.infoText}>
        The relationship will only become active
        after both people accept.
      </Text>

      <Pressable onPress={sendRequest} style={styles.button}>
        <LinearGradient
          colors={[Colors.lovePink, Colors.softRose]}
          style={styles.buttonGradient}
        >
          <Text style={styles.buttonText}>
            SEND REQUEST
          </Text>
          <AppIcon
            name="chevronRight"
            size={23}
            color={Colors.midnightBlack}
          />
        </LinearGradient>
      </Pressable>

      <Pressable
        onPress={() => setConnectionState('enter')}
        style={styles.secondaryButton}
      >
        <Text style={styles.secondaryButtonText}>
          CHANGE NUMBER
        </Text>
      </Pressable>
    </View>
  );

  const renderPending = () => (
    <View style={styles.card}>
      <Text style={styles.statusLabel}>REQUEST STATUS</Text>

      <AppIcon
        name="heart"
        size={65}
        color={Colors.lovePink}
      />

      <Text style={styles.cardTitle}>
        Request sent!
      </Text>

      <Text style={styles.description}>
        Your request has been sent to:
      </Text>

      <Text style={styles.number}>
        +91 {phone}
      </Text>

      <View style={styles.statusBox}>
        <View style={styles.statusDot} />
        <Text style={styles.statusText}>
          WAITING FOR ACCEPTANCE
        </Text>
      </View>

      <Text style={styles.infoText}>
        Your relationship will become active
        only when your partner accepts.
      </Text>

      <Pressable
        onPress={onBack}
        style={styles.secondaryButton}
      >
        <Text style={styles.secondaryButtonText}>
          BACK TO HOME
        </Text>
      </Pressable>

      <Text style={styles.demoLabel}>
        FRONTEND PREVIEW CONTROLS
      </Text>

      <Pressable
        onPress={() => setConnectionState('incoming')}
        style={styles.demoButton}
      >
        <Text style={styles.demoButtonText}>
          Preview recipient's request screen
        </Text>
      </Pressable>
    </View>
  );

  const renderIncoming = () => (
    <View style={styles.card}>
      <Text style={styles.statusLabel}>NEW REQUEST</Text>

      <AppIcon
        name="heart"
        size={65}
        color={Colors.lovePink}
      />

      <Text style={styles.cardTitle}>
        Someone wants to connect!
      </Text>

      <Text style={styles.description}>
        A person has sent you a relationship request.
      </Text>

      <View style={styles.numberCard}>
        <Text style={styles.label}>REQUEST FROM</Text>

        <Text style={styles.partnerName}>
          {incomingSenderName || 'LOVELOCK User'}
        </Text>

        <Text style={styles.description}>
          {incomingSenderPhone}
        </Text>
      </View>

      <Text style={styles.infoText}>
        Accept only if you genuinely want
        to create this relationship.
      </Text>

      <Pressable onPress={handleAccept} style={styles.button}>
        <LinearGradient
          colors={[Colors.lovePink, Colors.softRose]}
          style={styles.buttonGradient}
        >
          <Text style={styles.buttonText}>
            ACCEPT REQUEST
          </Text>
        </LinearGradient>
      </Pressable>

      <Pressable
        onPress={handleReject}
        style={styles.secondaryButton}
      >
        <Text style={styles.secondaryButtonText}>
          REJECT REQUEST
        </Text>
      </Pressable>
    </View>
  );

  const renderConnected = () => (
    <View style={styles.card}>
      <AppIcon
        name="heart"
        size={65}
        color={Colors.lovePink}
      />

      <Text style={styles.cardTitle}>
        You're connected!
      </Text>

      <Text style={styles.partnerName}>
        {partnerName}
      </Text>

      <Text style={styles.description}>
        Two hearts, one special connection.
        Your LOVELOCK journey begins together.
      </Text>

      <Pressable
        onPress={onBack}
        style={styles.button}
      >
        <LinearGradient
          colors={[Colors.lovePink, Colors.softRose]}
          style={styles.buttonGradient}
        >
          <Text style={styles.buttonText}>
            CONTINUE TO HOME
          </Text>
        </LinearGradient>
      </Pressable>
    </View>
  );

  const renderUnavailable = () => (
    <View style={styles.card}>
      <AppIcon
        name="heart"
        size={65}
        color={Colors.lovePink}
      />

      <Text style={styles.cardTitle}>
        Already in a relationship
      </Text>

      <Text style={styles.description}>
        This person is currently connected
        with someone on LOVELOCK.
      </Text>

      <Text style={styles.infoText}>
        New relationship requests cannot
        be sent to someone who is already
        in an active relationship.
      </Text>

      <Pressable
        onPress={resetConnection}
        style={styles.button}
      >
        <LinearGradient
          colors={[Colors.lovePink, Colors.softRose]}
          style={styles.buttonGradient}
        >
          <Text style={styles.buttonText}>
            GO BACK
          </Text>
        </LinearGradient>
      </Pressable>
    </View>
  );

  const renderRejected = () => (
    <View style={styles.card}>
      <AppIcon
        name="heart"
        size={65}
        color={Colors.lovePink}
      />

      <Text style={styles.cardTitle}>
        Request declined
      </Text>

      <Text style={styles.description}>
        The relationship request was rejected.
        No relationship has been created.
      </Text>

      <Text style={styles.infoText}>
        You may send another request later.
      </Text>

      <Pressable
        onPress={resetConnection}
        style={styles.button}
      >
        <LinearGradient
          colors={[Colors.lovePink, Colors.softRose]}
          style={styles.buttonGradient}
        >
          <Text style={styles.buttonText}>
            TRY AGAIN
          </Text>
        </LinearGradient>
      </Pressable>
    </View>
  );

  const renderCurrentState = () => {
    switch (connectionState) {
      case 'enter':
        return renderEnter();
      case 'confirm':
        return renderConfirm();
      case 'pending':
        return renderPending();
      case 'incoming':
        return renderIncoming();
      case 'connected':
        return renderConnected();
      case 'unavailable':
        return renderUnavailable();
      case 'rejected':
        return renderRejected();
      default:
        return renderEnter();
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <LinearGradient
        colors={[
          Colors.midnightBlack,
          Colors.deepPurple,
          Colors.rockstarBlue,
        ]}
        style={StyleSheet.absoluteFill}
      />

      <KeyboardAvoidingView
        style={{
          flex: 1,
          paddingTop:
            Platform.OS === 'android'
              ? StatusBar.currentHeight ?? 0
              : 0,
        }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {renderHeader()}

        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {renderCurrentState()}

          <Text style={styles.footer}>
            MADE WITH LOVE · LOVELOCK
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.midnightBlack,
  },

  header: {
    height: 65,
    paddingHorizontal: 22,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: Colors.rockstarBlue,
  },

  backButton: {
  width: 75,
  flexDirection: 'row',
  alignItems: 'center',
  gap: 6,
},

  backText: {
    color: Colors.softRose,
    fontSize: 11,
    fontWeight: '800',
  },

  logo: {
    color: Colors.softRose,
    fontSize: 19,
    fontWeight: '900',
    letterSpacing: 3,
  },

  scroll: {
    flexGrow: 1,
    paddingHorizontal: 23,
    paddingTop: 25,
    paddingBottom: 25,
    justifyContent: 'center',
  },

  hero: {
    alignItems: 'center',
    marginBottom: 28,
  },

  title: {
    color: Colors.softRose,
    fontSize: 32,
    fontWeight: '900',
    textAlign: 'center',
    lineHeight: 41,
  },

  highlight: {
    color: Colors.lovePink,
  },

  subtitle: {
    color: Colors.dreamPurple,
    textAlign: 'center',
    fontSize: 13,
    lineHeight: 22,
    marginTop: 13,
  },

  card: {
    backgroundColor: Colors.deepPurple,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: Colors.rockstarBlue,
    padding: 22,
  },

  cardTitle: {
    color: Colors.softRose,
    fontSize: 22,
    fontWeight: '900',
    textAlign: 'center',
    marginBottom: 10,
  },

  description: {
    color: Colors.dreamPurple,
    fontSize: 13,
    lineHeight: 21,
    textAlign: 'center',
    marginBottom: 23,
  },

  label: {
    color: Colors.lovePink,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 2,
    marginBottom: 10,
  },

  phoneBox: {
    height: 58,
    borderWidth: 1,
    borderColor: Colors.rockstarBlue,
    borderRadius: 13,
    backgroundColor: Colors.midnightBlack,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
  },

  countryCode: {
    color: Colors.softRose,
    fontWeight: '800',
    fontSize: 15,
  },

  separator: {
    width: 1,
    height: 25,
    backgroundColor: Colors.rockstarBlue,
    marginHorizontal: 13,
  },

  input: {
    flex: 1,
    color: Colors.softRose,
    fontSize: 15,
  },

  button: {
    marginTop: 23,
    borderRadius: 13,
    overflow: 'hidden',
  },

  buttonGradient: {
    height: 55,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
  },

  buttonText: {
    color: Colors.midnightBlack,
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 1,
  },

  infoBox: {
    marginTop: 22,
    alignItems: 'center',
    gap: 5,
  },

  infoText: {
    color: Colors.dreamPurple,
    fontSize: 12,
    lineHeight: 20,
    textAlign: 'center',
    marginVertical: 15,
  },

  numberCard: {
    backgroundColor: Colors.midnightBlack,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.rockstarBlue,
    padding: 17,
    alignItems: 'center',
    marginBottom: 15,
  },

  number: {
    color: Colors.softRose,
    fontSize: 21,
    fontWeight: '900',
    textAlign: 'center',
    marginTop: 7,
  },

  secondaryButton: {
    height: 49,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: Colors.dreamPurple,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 13,
  },

  secondaryButtonText: {
    color: Colors.softRose,
    fontWeight: '800',
    fontSize: 12,
    letterSpacing: 1,
  },

  statusLabel: {
    color: Colors.lovePink,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 2,
    textAlign: 'center',
    marginBottom: 20,
  },

  statusBox: {
    backgroundColor: Colors.midnightBlack,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.rockstarBlue,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 14,
    gap: 10,
    marginTop: 10,
  },

  statusDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: Colors.lovePink,
  },

  statusText: {
    color: Colors.softRose,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1,
  },

  partnerName: {
    color: Colors.lovePink,
    fontSize: 26,
    fontWeight: '900',
    textAlign: 'center',
  },

  demoLabel: {
    color: Colors.dreamPurple,
    fontSize: 9,
    textAlign: 'center',
    marginTop: 25,
    letterSpacing: 1,
  },

  demoButton: {
    borderWidth: 1,
    borderColor: Colors.rockstarBlue,
    borderRadius: 12,
    padding: 13,
    marginTop: 10,
  },

  demoButtonText: {
    color: Colors.softRose,
    fontSize: 11,
    textAlign: 'center',
  },

  footer: {
    color: Colors.dreamPurple,
    fontSize: 9,
    textAlign: 'center',
    letterSpacing: 2,
    marginTop: 30,
  },
});
