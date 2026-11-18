import { useState } from 'react';
import { Platform } from 'react-native';

import ChatScreen from './src/screens/ChatScreen';
import ConnectedCoupleScreen from './src/screens/ConnectedCoupleScreen';
import HomeScreen from './src/screens/HomeScreen';
import OTPVerificationScreen from './src/screens/OTPVerificationScreen';
import PartnerConnectionScreen from './src/screens/PartnerConnectionScreen';
import ProfileSetupScreen from './src/screens/ProfileSetupScreen';
import WelcomeScreen from './src/screens/WelcomeScreen';
import BreakupManagementScreen from './src/screens/BreakupManagementScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import PrivacySettingsScreen from './src/screens/PrivacySettingsScreen';

const API_URL =
  Platform.OS === 'android'
    ? 'http://10.0.2.2:5000'
    : 'http://localhost:5000';

type Screen =
  | 'welcome'
  | 'otp'
  | 'profileSetup'
  | 'complete'
  | 'partner'
  | 'chat'
  | 'breakup'
  | 'profile'
  | 'privacy';

type AuthMode = 'signin' | 'signup';

export default function App() {
  const [screen, setScreen] = useState<Screen>('welcome');
  const [authMode, setAuthMode] = useState<AuthMode>('signin');
  const [phone, setPhone] = useState('');
  const [userName, setUserName] = useState('');
  const [partnerName, setPartnerName] = useState('');
  const [userId, setUserId] = useState('');
  const [relationshipId, setRelationshipId] = useState('');

  const [relationshipStartDate, setRelationshipStartDate] =
    useState<Date | null>(null);

  // WELCOME SCREEN

  if (screen === 'welcome') {
    return (
      <WelcomeScreen
        onSignIn={(number) => {
          setPhone(number);
          setAuthMode('signin');
          setScreen('otp');
        }}
        onSignUp={(number) => {
          setPhone(number);
          setAuthMode('signup');
          setScreen('otp');
        }}
      />
    );
  }
  // OTP VERIFICATION

  if (screen === 'otp') {
    return (
      <OTPVerificationScreen
        phone={phone}
        onBack={() => setScreen('welcome')}
        onVerify={async () => {
          try {
            const response = await fetch(
              `${API_URL}/api/users/phone/${encodeURIComponent(phone)}`
            );

            const result = await response.json();

            // SIGN IN: account must already exist
            if (authMode === 'signin') {
              if (!response.ok) {
                alert('No account found. Please sign up first.');
                setScreen('welcome');
                return;
              }

              setUserId(result.user.id);
              setUserName(result.user.full_name || '');
              setPartnerName('');
              setRelationshipId('');
              setRelationshipStartDate(null);

              // Check whether this user already has a partner
              const relationshipResponse = await fetch(
                `${API_URL}/api/partners/relationship/${result.user.id}`
              );

              const relationshipResult =
                await relationshipResponse.json();

              if (relationshipResponse.ok && relationshipResult.relationship) {
                const relationship = relationshipResult.relationship;

                setRelationshipId(relationship.relationship_id);
                setPartnerName(relationship.partner_name);
                setRelationshipStartDate(
                  new Date(relationship.relationship_start_date)
                );
              }

              setScreen('complete');
              return;
            }

            // SIGN UP: account must not already exist
            if (response.ok) {
              alert('This account already exists. Please sign in.');
              setScreen('welcome');
              return;
            }

            if (response.status === 404) {
              setScreen('profileSetup');
              return;
            }

            alert('Unable to verify your account. Please try again.');
          } catch (error) {
            console.error('Authentication error:', error);
            alert('Unable to connect to LOVELOCK server. Please try again.');
          }
        }}
      />
    );
  }
  // PROFILE SETUP AFTER REGISTRATION

  if (screen === 'profileSetup') {
    return (
      <ProfileSetupScreen
        onComplete={async (name) => {
          try {
            const response = await fetch(`${API_URL}/api/users/register`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                phone_number: phone,
                full_name: name,
              }),
            });

            const result = await response.json();

            if (!response.ok) {
              alert(result.message || 'Unable to create your profile.');
              return;
            }

            setUserId(result.user.id);
            setUserName(result.user.full_name);
            setScreen('complete');
          } catch (error) {
            console.error('Profile registration error:', error);
            alert('Unable to connect to LOVELOCK server. Please try again.');
          }
        }}
      />
    );
  }

  // PARTNER CONNECTION

  if (screen === 'partner') {
    return (
      <PartnerConnectionScreen
        userName={userName}
        userId={userId}
        onBack={() => setScreen('complete')}
        onConnected={(name, newRelationshipId) => {
          setPartnerName(name);
          setRelationshipId(newRelationshipId);
          setRelationshipStartDate(new Date());
          setScreen('complete');
        }}
      />
    );
  }

  // PRIVATE CHAT

  if (screen === 'chat') {
    return (
      <ChatScreen
        userName={userName}
        partnerName={partnerName}
        userId={userId}
        relationshipId={relationshipId}
        onBack={() => setScreen('complete')}
      />
    );
  }

  // BREAKUP MANAGEMENT

  if (screen === 'breakup') {
    return (
      <BreakupManagementScreen
        userName={userName}
        partnerName={partnerName}
        onBack={() => setScreen('complete')}
      />
    );
  }

  // PROFILE AND SETTINGS

  if (screen === 'profile') {
    return (
      <ProfileScreen
        userName={userName}
        phoneNumber={phone}
        onBack={() => setScreen('complete')}
        onLogout={() => {
          setPhone('');
          setUserName('');
          setPartnerName('');
          setUserId('');
          setRelationshipId('');
          setRelationshipStartDate(null);
          setScreen('welcome');
        }}
        onOpenPrivacy={() => setScreen('privacy')}
      />
    );
  }

  // PRIVACY SETTINGS

  if (screen === 'privacy') {
    return (
      <PrivacySettingsScreen
        onBack={() => setScreen('profile')}
      />
    );
  }

  // CONNECTED COUPLE DASHBOARD

  if (partnerName && relationshipStartDate) {
    return (
      <ConnectedCoupleScreen
        userName={userName}
        partnerName={partnerName}
        relationshipStartDate={relationshipStartDate}
        onOpenChat={() => setScreen('chat')}
        onOpenBreakup={() => setScreen('breakup')}
        onOpenSettings={() => {
          alert('Relationship settings are coming soon!');
        }}
        onOpenProfile={() => setScreen('profile')}
      />
    );
  }

  // HOME SCREEN

  return (
    <HomeScreen
      userName={userName}
      isConnected={false}
      onConnectPartner={() => setScreen('partner')}
      onOpenChat={() => setScreen('chat')}
      onOpenProfile={() => setScreen('profile')}
    />
  );
}
