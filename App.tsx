
import { useState } from 'react';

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

export default function App() {
  const [screen, setScreen] = useState<Screen>('welcome');

  const [phone, setPhone] = useState('');
  const [userName, setUserName] = useState('');
  const [partnerName, setPartnerName] = useState('');

  const [relationshipStartDate, setRelationshipStartDate] =
    useState<Date | null>(null);

  // WELCOME SCREEN

  if (screen === 'welcome') {
    return (
      <WelcomeScreen
        onContinue={(number) => {
          setPhone(number);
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
        onVerify={() => setScreen('profileSetup')}
      />
    );
  }

  // PROFILE SETUP AFTER REGISTRATION

  if (screen === 'profileSetup') {
    return (
      <ProfileSetupScreen
        onComplete={(name) => {
          setUserName(name);
          setScreen('complete');
        }}
      />
    );
  }

  // PARTNER CONNECTION

  if (screen === 'partner') {
    return (
      <PartnerConnectionScreen
        userName={userName}
        onBack={() => setScreen('complete')}
        onConnected={(name) => {
          setPartnerName(name);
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
