import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { BackHandler , Platform } from 'react-native';
import { io, type Socket } from 'socket.io-client';
import PremiumBreakupManagementScreen from './src/premium/PremiumBreakupManagementScreen';
import PremiumChatScreen from './src/premium/PremiumChatScreen';
import PremiumConnectedCoupleScreen from './src/premium/PremiumConnectedCoupleScreen';
import PremiumEmailVerificationScreen from './src/premium/PremiumEmailVerificationScreen';
import PremiumForgotPINScreen from './src/premium/PremiumForgotPINScreen';
import PremiumHomeScreen from './src/premium/PremiumHomeScreen';
import PremiumOTPVerficationScreen from './src/premium/PremiumOTPVerificationScreen';
import PremiumPartnerConnectionScreen from './src/premium/PremiumPartnerConnectionScreen';
import PremiumPINLoginScreen from './src/premium/PremiumPINLoginScreen';
import PremiumPrivacySettingsScreen from './src/premium/PremiumPrivacySettingsScreen';
import PremiumProfileScreen from './src/premium/PremiumProfileScreen';
import PremiumProfileSetupScreen from './src/premium/PremiumProfileSetupScreen';
import PremiumWelcomeScreen from './src/premium/PremiumWelcomeScreen';

import ConnectedCoupleScreen from './src/screens/ConnectedCoupleScreen';
import ChatScreen from './src/screens/ChatScreen';
import BreakupManagementScreen from './src/screens/BreakupManagementScreen';



const API_URL = 'https://lovelock-btyg.onrender.com';

type Screen =
  | 'welcome'
  | 'otp'
  | 'profileSetup'
  | 'pinLogin'
  | 'forgotPIN'
  | 'emailVerification'
  | 'complete'
  | 'partner'
  | 'chat'
  | 'breakup'
  | 'profile'
  | 'privacy';

type AuthMode = 'signin' | 'signup';

type PremiumAccessType = 'trial' | 'paid' | 'expired';

type PremiumStatus = {
  accessType: PremiumAccessType;
  isPremiumActive: boolean;
  accessExpiresAt: string | null;
};


export default function App() {
  const [screen, setScreen] = useState<Screen>('welcome');
  const [isRestoringSession, setIsRestoringSession] = useState(true);
  const [authMode, setAuthMode] = useState<AuthMode>('signin');
  const [phone, setPhone] = useState('');
  const [verificationToken, setVerificationToken] = useState('');
  const [userName, setUserName] = useState('');
  const [partnerName, setPartnerName] = useState('');
  const [userId, setUserId] = useState('');
  const [authToken, setAuthToken] = useState('');
  const [premiumStatus, setPremiumStatus] = useState<PremiumStatus | null>(null);
  const [appSocket, setAppSocket] = useState<Socket | null>(null);
  const [relationshipId, setRelationshipId] = useState('');
  const [isPartnerOnline, setIsPartnerOnline] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  const [emailVerifying, setEmailVerifying] = useState(false);
  const [emailResending, setEmailResending] = useState(false);

  const [relationshipStartDate, setRelationshipStartDate] =
    useState<Date | null>(null);

    
    const saveSession = async (session: {
      phone: string;
      userId: string;
      userName: string;
      partnerName: string;
      relationshipId: string;
      relationshipStartDate: Date | null;
      token: string;
    }) => {
      try {
        await AsyncStorage.setItem(
          'lovelock_session',
          JSON.stringify(session)
        );
      } catch (error) {
        console.error('Session saving error:', error);
      }
    };

    
      const fetchPremiumStatus = async (token: string) => {
        try {
          const response = await fetch(`${API_URL}/api/premium/status`, {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });

          const result = await response.json();

          if (!response.ok) {
            console.error('Premium status error:', result.message);
            return;
          }

          // Backend sends Premium details inside result.premium.
          const premium = result.premium ?? result;

          const accessType: PremiumAccessType =
            premium.accessType === 'paid' || premium.accessType === 'trial'
              ? premium.accessType
              : 'expired';

          setPremiumStatus({
            accessType,
            isPremiumActive: Boolean(
              premium.isActive ??
              premium.is_premium_active ??
              premium.isPremiumActive
            ),
            accessExpiresAt: premium.accessExpiresAt ?? null,
          });

          console.log('LOVELOCK Premium access:', accessType);
        } catch (error) {
          console.error('Premium status loading error:', error);
        }
      };


    useEffect(() => {
      const restoreSession = async () => {
        try {
          const savedSession = await AsyncStorage.getItem('lovelock_session');

          if (savedSession) {
            const session = JSON.parse(savedSession);

            setPhone(session.phone || '');
            setUserId(session.userId || '');
            setAuthToken(session.token || '');

            if (session.token) {
              await fetchPremiumStatus(session.token);
            }

            setUserName(session.userName || '');
            setPartnerName(session.partnerName || '');
            setRelationshipId(session.relationshipId || '');

            setRelationshipStartDate(
              session.relationshipStartDate
                ? new Date(session.relationshipStartDate)
                : null
            );

            setScreen('complete');
          }
        } catch (error) {
          console.error('Session restoration error:', error);
        } finally {
          setIsRestoringSession(false);
        }
      };

      restoreSession();
    }, []);

      // Keep LOVELOCK online while the app is open.
      useEffect(() => {
        if (!authToken || !userId) {
          setAppSocket(null);
          return;
        }

        const socket = io(API_URL, {
          auth: {
            token: authToken,
          },
        });

        socket.on(
          'partner_status',
          (data: { userId: string; status: 'online' | 'offline' }) => {
            if (data.userId !== userId) {
              console.log('LOVELOCK partner status received:', data.status);
              setIsPartnerOnline(data.status === 'online');
            }
          }
        );

        socket.on('partner_deleted', async () => {
          console.log('LOVELOCK partner account deleted.');

          setPartnerName('');
          setRelationshipId('');
          setRelationshipStartDate(null);
          setIsPartnerOnline(false);

          try {
            const savedSession = await AsyncStorage.getItem('lovelock_session');

            if (savedSession) {
              const session = JSON.parse(savedSession);

              await saveSession({
                ...session,
                partnerName: '',
                relationshipId: '',
                relationshipStartDate: null,
              });
            }
          } catch (error) {
            console.error('Partner deletion session update error:', error);
          }

          setScreen('complete');
        });

        setAppSocket(socket);

        socket.on('connect', () => {
          console.log('LOVELOCK app presence connected:', socket.id);

          if (relationshipId) {
            socket.emit(
              'join_relationship',
              { relationshipId },
              (response: { status: string; message: string }) => {
                if (response.status === 'success') {
                  console.log('LOVELOCK relationship room joined ❤️');
                } else {
                  console.log('Unable to join relationship:', response.message);
                }
              }
            );
          }
        });

        socket.on('connect_error', (error) => {
          console.error('LOVELOCK app presence error:', error.message);
        });

        return () => {
          socket.disconnect();
          setAppSocket(null);
        };
      }, [authToken, userId, relationshipId]);

      // handles back on physical device
      useEffect(() => {
        const backHandler = BackHandler.addEventListener(
          'hardwareBackPress',
          () => {
            switch (screen) {
              case 'chat':
              case 'breakup':
              case 'profile':
                setScreen('complete');
                return true;

              case 'privacy':
                setScreen('profile');
                return true;

              case 'partner':
                setScreen('complete');
                return true;

              case 'pinLogin':
              case 'otp':
                setScreen('welcome');
                return true;

              case 'forgotPIN':
                setScreen('pinLogin');
                return true;

              default:
                return false;
            }
          }
        );

        return () => backHandler.remove();
      }, [screen]);

    if (isRestoringSession) {
      return null;
    }
  // WELCOME SCREEN

  if (screen === 'welcome') {
    return (
      <PremiumWelcomeScreen
        onSignIn={(number) => {
          setPhone(number);
          setScreen('pinLogin');
        }}
        onSignUp={(number) => {
          setPhone(number);
          setAuthMode('signup');
          setScreen('otp');
        }}
      />
    );
  }


    // PIN LOGIN

    if (screen === 'pinLogin') {
      return (
        <PremiumPINLoginScreen
          phone={phone}
          onBack={() => setScreen('welcome')}
          onForgotPIN={() => setScreen('forgotPIN')}
          onLogin={async (pin) => {
            try {
              const response = await fetch(
                `${API_URL}/api/auth/login`,
                {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                  },
                  body: JSON.stringify({
                    phone_number: phone,
                    pin,
                  }),
                }
              );

              
              const result = await response.json();

              if (!response.ok) {
                if (
                  result.code === 'EMAIL_NOT_VERIFIED' &&
                  result.user
                ) {
                  const unverifiedUser = result.user;

                  setUserId(unverifiedUser.id);
                  setUserName(unverifiedUser.full_name || '');
                  setUserEmail(unverifiedUser.email || '');
                  setPartnerName('');
                  setRelationshipId('');
                  setRelationshipStartDate(null);

                  setScreen('emailVerification');

                  try {
                    const emailResponse = await fetch(
                      `${API_URL}/api/auth/send-email-verification`,
                      {
                        method: 'POST',
                        headers: {
                          'Content-Type': 'application/json',
                        },
                        body: JSON.stringify({
                          user_id: unverifiedUser.id,
                        }),
                      }
                    );

                    const emailResult = await emailResponse.json();

                    if (!emailResponse.ok) {
                      alert(
                        emailResult.message ||
                        'Unable to send verification code. Please use Resend Code.'
                      );
                    }
                  } catch (emailError) {
                    console.error('Verification email error:', emailError);
                    alert('Unable to send email. Please use Resend Code.');
                  }

                  return;
                }

                alert(result.message || 'Invalid mobile number or PIN.');
                return;
              }


              const loggedInUser = result.user;
              setAuthToken(result.token);
              await fetchPremiumStatus(result.token);

              setUserId(loggedInUser.id);
              setUserName(loggedInUser.full_name || '');
              setPartnerName('');
              setRelationshipId('');
              setRelationshipStartDate(null);

              const relationshipResponse = await fetch(
                `${API_URL}/api/partners/relationship/${loggedInUser.id}`,
                {
                  method: 'GET',
                  headers: {
                    Authorization: `Bearer ${result.token}`,
                  },
                }
              );

              const relationshipResult =
                await relationshipResponse.json();
 
                console.log('LOVELOCK relationship lookup:', {
                  status: relationshipResponse.status,
                  result: relationshipResult,
                });

              let restoredPartnerName = '';
              let restoredRelationshipId = '';
              let restoredStartDate: Date | null = null;

              if (
                relationshipResponse.ok &&
                relationshipResult.relationship
              ) {
                const relationship = relationshipResult.relationship;

                restoredPartnerName = relationship.partner_name;
                restoredRelationshipId = relationship.relationship_id;
                restoredStartDate = new Date(
                  relationship.relationship_start_date
                );

                setPartnerName(restoredPartnerName);
                setRelationshipId(restoredRelationshipId);
                setRelationshipStartDate(restoredStartDate);
              }
              
              await saveSession({
                phone,
                userId: loggedInUser.id,
                userName: loggedInUser.full_name || '',
                partnerName: restoredPartnerName,
                relationshipId: restoredRelationshipId,
                relationshipStartDate: restoredStartDate,
                token: result.token,
              });

              setScreen('complete');

            } catch (error) {
              console.error('PIN login error:', error);
              alert('Unable to connect to LOVELOCK server.');
            }
          }}
        />
      );
    }

    // FORGOT PIN

    if (screen === 'forgotPIN') {
      return (
        <PremiumForgotPINScreen
          phoneNumber={phone}
          onBack={() => setScreen('pinLogin')}
          onResetSuccess={() => setScreen('pinLogin')}
        />
      );
    }

  // OTP VERIFICATION

  if (screen === 'otp') {
    return (
      <PremiumOTPVerficationScreen
        phone={phone}
        onBack={() => setScreen('welcome')}
        onVerify={async (token) => {
          setVerificationToken(token);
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

              const restoredPartnerName =
                relationshipResponse.ok && relationshipResult.relationship
                  ? relationshipResult.relationship.partner_name
                  : '';

              const restoredRelationshipId =
                relationshipResponse.ok && relationshipResult.relationship
                  ? relationshipResult.relationship.relationship_id
                  : '';

              const restoredStartDate =
                relationshipResponse.ok && relationshipResult.relationship
                  ? new Date(relationshipResult.relationship.relationship_start_date)
                  : null;

              if (result.token) {
                await fetchPremiumStatus(result.token);
              }
              
              await saveSession({
                phone,
                userId: result.user.id,
                userName: result.user.full_name || '',
                partnerName: restoredPartnerName,
                relationshipId: restoredRelationshipId,
                relationshipStartDate: restoredStartDate,
                token: result.token,
              });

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
      <PremiumProfileSetupScreen
        onComplete={async (name, email, pin) => {
          try {
            const response = await fetch(`${API_URL}/api/users/register`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                phone_number: phone,
                full_name: name,
                email: email,
                pin: pin,
                verification_token: verificationToken,
              }),
            });

            const result = await response.json();

            if (!response.ok) {
              alert(result.message || 'Unable to create your account.');
              return;
            }

                setUserId(result.user.id);
                setUserName(result.user.full_name);
                setUserEmail(email);
                setPartnerName('');
                setRelationshipId('');
                setRelationshipStartDate(null);

                // Show verification screen before entering the app.
                setScreen('emailVerification');

                // Send the first verification email.
                try {
                  const emailResponse = await fetch(
                    `${API_URL}/api/auth/send-email-verification`,
                    {
                      method: 'POST',
                      headers: {
                        'Content-Type': 'application/json',
                      },
                      body: JSON.stringify({
                        user_id: result.user.id,
                      }),
                    }
                  );

                  const emailResult = await emailResponse.json();

                  if (!emailResponse.ok) {
                    alert(
                      emailResult.message ||
                      'Account created, but email could not be sent. Please use Resend Code.'
                    );
                  }
                } catch (emailError) {
                  console.error('Initial verification email error:', emailError);
                  alert('Account created. Please use Resend Code to receive your verification email.');
                }


          } catch (error) {
            console.error('Profile registration error:', error);
            alert('Unable to connect to LOVELOCK server. Please try again.');
          }
        }}

      />
    );
  }


        // EMAIL VERIFICATION

        if (screen === 'emailVerification') {
          return (
            <PremiumEmailVerificationScreen
              email={userEmail}
              loading={emailVerifying}
              resending={emailResending}
              onVerify={async (code) => {
                try {
                  setEmailVerifying(true);

                  const response = await fetch(
                    `${API_URL}/api/auth/verify-email`,
                    {
                      method: 'POST',
                      headers: {
                        'Content-Type': 'application/json',
                      },
                      body: JSON.stringify({
                        user_id: userId,
                        code,
                      }),
                    }
                  );

                  const result = await response.json();

                  if (!response.ok) {
                    alert(result.message || 'Email verification failed.');
                    return;
                  }

                  if (result.token) {
                    setAuthToken(result.token);
                    await fetchPremiumStatus(result.token);
                  }

                  await saveSession({
                    phone,
                    userId,
                    userName,
                    partnerName: '',
                    relationshipId: '',
                    relationshipStartDate: null,
                    token: result.token,
                  });

                  setScreen('complete');
                  alert('Your email has been verified successfully! ❤️');

                } catch (error) {
                  console.error('Email verification error:', error);
                  alert('Unable to connect to LOVELOCK server.');
                } finally {
                  setEmailVerifying(false);
                }
              }}
              onResend={async () => {
                try {
                  setEmailResending(true);

                  const response = await fetch(
                    `${API_URL}/api/auth/send-email-verification`,
                    {
                      method: 'POST',
                      headers: {
                        'Content-Type': 'application/json',
                      },
                      body: JSON.stringify({
                        user_id: userId,
                      }),
                    }
                  );

                  const result = await response.json();

                  if (!response.ok) {
                    alert(result.message || 'Unable to resend verification code.');
                    return;
                  }

                  alert('A new verification code has been sent to your email. ❤️');

                } catch (error) {
                  console.error('Email resend error:', error);
                  alert('Unable to connect to LOVELOCK server.');
                } finally {
                  setEmailResending(false);
                }
              }}
            />
          );
        }

  // PARTNER CONNECTION

  if (screen === 'partner') {
    return (
      <PremiumPartnerConnectionScreen
        userName={userName}
        userId={userId}
        token={authToken}
        onBack={() => setScreen('complete')}
        onConnected={async (name, newRelationshipId) => {
          const startDate = new Date();

          setPartnerName(name);
          setRelationshipId(newRelationshipId);
          setRelationshipStartDate(startDate);

          await saveSession({
            phone,
            userId,
            userName,
            partnerName: name,
            relationshipId: newRelationshipId,
            relationshipStartDate: startDate,
            token: authToken,
          });

          setScreen('complete');
        }}
      />
    );
  }

  // PRIVATE CHAT

  if (screen === 'chat') {
    const ChatComponent =
    premiumStatus?.accessType === 'expired'
      ? ChatScreen
      : PremiumChatScreen;
    return (
      <ChatComponent
        userName={userName}
        partnerName={partnerName}
        userId={userId}
        token={authToken}
        relationshipId={relationshipId}
        socket={appSocket}
        isPartnerOnline={isPartnerOnline}
        onBack={() => setScreen('complete')}
      />
    );
  }

  // BREAKUP MANAGEMENT

  if (screen === 'breakup') {
    const BreakupManagementComponent =
    premiumStatus?.accessType === 'expired'
      ? BreakupManagementScreen
      : PremiumBreakupManagementScreen;
    return (
      <BreakupManagementComponent
        userName={userName}
        partnerName={partnerName}
        userId={userId}
        relationshipId={relationshipId}
        token={authToken}
        onBack={() => setScreen('complete')}
      />
    );
  }

  // PROFILE AND SETTINGS

  if (screen === 'profile') {
    return (
      <PremiumProfileScreen
        userName={userName}
        phoneNumber={phone}
        onBack={() => setScreen('complete')}
        onLogout={async () => {
          try {
            await AsyncStorage.removeItem('lovelock_session');

            setPhone('');
            setUserName('');
            setPartnerName('');
            setUserId('');
            setAuthToken('');
            setPremiumStatus(null);
            setRelationshipId('');
            setRelationshipStartDate(null);

            setScreen('welcome');
          } catch (error) {
            console.error('Logout error:', error);
            alert('Unable to log out. Please try again.');
          }
        }}

        onDeleteAccount={async () => {
          try {
            const response = await fetch(`${API_URL}/api/users/account`, {
              method: 'DELETE',
              headers: {
                Authorization: `Bearer ${authToken}`,
              },
            });

            const result = await response.json();

            if (!response.ok) {
              alert(result.message || 'Unable to delete your account.');
              return;
            }

            alert('Your LOVELOCK account has been permanently deleted. ❤️');

            // Reuse the existing logout and session cleanup.
            await AsyncStorage.removeItem('lovelock_session');

            setPhone('');
            setUserName('');
            setPartnerName('');
            setUserId('');
            setAuthToken('');
            setPremiumStatus(null);
            setRelationshipId('');
            setRelationshipStartDate(null);
            setScreen('welcome');

          } catch (error) {
            console.error('Account deletion error:', error);
            alert('Unable to connect to LOVELOCK server. Please try again.');
          }
        }}

        onOpenPrivacy={() => setScreen('privacy')}
      />
    );
  }

  // PRIVACY SETTINGS

  if (screen === 'privacy') {
    return (
      <PremiumPrivacySettingsScreen
        onBack={() => setScreen('profile')}
      />
    );
  }

  // CONNECTED COUPLE DASHBOARD

  if (partnerName && relationshipStartDate) {
    const ConnectedCoupleComponent =
  premiumStatus?.accessType === 'expired'
    ? ConnectedCoupleScreen
    : PremiumConnectedCoupleScreen;
    return (
      <ConnectedCoupleComponent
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
    <PremiumHomeScreen
      userName={userName}
      isConnected={false}
      onConnectPartner={() => setScreen('partner')}
      onOpenChat={() => setScreen('chat')}
      onOpenProfile={() => setScreen('profile')}
    />
  );
}
