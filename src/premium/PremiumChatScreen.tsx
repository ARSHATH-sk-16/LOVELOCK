
import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Dimensions,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import AppIcon from '../components/AppIcon';

import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import type { Socket } from 'socket.io-client';
import { Colors } from '../theme/colors';

const API_URL =
  Platform.OS === 'android'
    ? 'http://10.0.2.2:5000'
    : 'http://localhost:5000';

type MediaItem = {
  uri: string;
  type: 'image' | 'video';
  fileName?: string | null;
  duration?: number | null;
};

type Message = {
  id: string;
  text: string;
  time: string;
  sent: boolean;
  isRead: boolean;
  media?: MediaItem;
};

type Props = {
  userName: string;
  partnerName: string;
  userId: string;
  token: string;
  relationshipId: string;
  socket: Socket | null;
  isPartnerOnline: boolean;
  onBack: () => void;
};

function FlyingButterfly({
  color1,
  color2,
  size = 1,
}: {
  color1: string;
  color2: string;
  size?: number;
}) {
  const flap = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(flap, {
          toValue: 1,
          duration: 180,
          useNativeDriver: true,
        }),
        Animated.timing(flap, {
          toValue: 0,
          duration: 180,
          useNativeDriver: true,
        }),
      ]),
    );

    animation.start();
    return () => animation.stop();
  }, [flap]);

  const rotateLeft = flap.interpolate({
    inputRange: [0, 1],
    outputRange: ['-12deg', '-65deg'],
  });

  const rotateRight = flap.interpolate({
    inputRange: [0, 1],
    outputRange: ['12deg', '65deg'],
  });

  return (
    <View
      style={{
        width: 34 * size,
        height: 30 * size,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Animated.View
        style={{
          position: 'absolute',
          left: 2 * size,
          transform: [
            { rotate: '-25deg' },
            { rotateY: rotateLeft },
          ],
        }}
      >
        <LinearGradient
          colors={[color1, color2]}
          style={{
            width: 14 * size,
            height: 19 * size,
            borderRadius: 12 * size,
            borderWidth: 1,
            borderColor: '#FFFFFF',
            shadowColor: color1,
            shadowOpacity: 0.9,
            shadowRadius: 12,
            shadowOffset: { width: 0, height: 0 },
            elevation: 8,
            
          }}
        />
      </Animated.View>

      <Animated.View
        style={{
          position: 'absolute',
          right: 2 * size,
          transform: [
            { rotate: '25deg' },
            { rotateY: rotateRight },
          ],
        }}
      >
        <LinearGradient
          colors={[color2, color1]}
          style={{
            width: 14 * size,
            height: 19 * size,
            borderRadius: 12 * size,
            borderWidth: 1,
            borderColor: '#FFFFFF',
            shadowColor: color2,
            shadowOpacity: 0.9,
            shadowRadius: 12,
            shadowOffset: { width: 0, height: 0 },
            elevation: 8,
            
          }}
          
        />
      </Animated.View>

      <View
        style={{
          width: 3 * size,
          height: 22 * size,
          borderRadius: 4,
          backgroundColor: '#FFF4FF',
          zIndex: 2,
        }}
      />

      <View
        style={{
          position: 'absolute',
          top: 0,
          width: 9 * size,
          height: 7 * size,
          borderTopWidth: 1,
          borderColor: '#FFFFFF',
          borderRadius: 10,
        }}
      />
    </View>
  );
}


function ButterflySwarm() {
  const { width, height } = Dimensions.get('window');

  const progress = useRef(new Animated.Value(0)).current;
  const rainProgress = useRef(new Animated.Value(0)).current;
  const shootingProgress = useRef(new Animated.Value(0)).current;

  // 120 INDEPENDENT RAIN ANIMATIONS
  const rainParticles = useRef(
    Array.from({ length: 120 }, () => new Animated.Value(0)),
  ).current;

  // BUTTERFLY FLIGHT ANIMATION
  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.delay(15000),

        Animated.timing(progress, {
          toValue: 1,
          duration: 10000,
          useNativeDriver: true,
        }),

        Animated.timing(progress, {
          toValue: 0,
          duration: 0,
          useNativeDriver: true,
        }),

        Animated.delay(15000),
      ]),
    );

    animation.start();
    return () => animation.stop();
  }, [progress]);

  // SHOOTING STAR ANIMATION
  useEffect(() => {
    const shootingAnimation = Animated.loop(
      Animated.sequence([
        Animated.delay(25000),

        Animated.timing(shootingProgress, {
          toValue: 1,
          duration: 2200,
          useNativeDriver: true,
        }),

        Animated.timing(shootingProgress, {
          toValue: 0,
          duration: 0,
          useNativeDriver: true,
        }),

        Animated.delay(12800),
      ]),
    );

    shootingAnimation.start();
    return () => shootingAnimation.stop();
  }, [shootingProgress]);

  // MAGICAL RAIN VISIBILITY — 27.2s TO 40s
  useEffect(() => {
    const rainAnimation = Animated.loop(
      Animated.sequence([
        Animated.delay(27200),

        Animated.timing(rainProgress, {
          toValue: 1,
          duration: 12800,
          useNativeDriver: true,
        }),

        Animated.timing(rainProgress, {
          toValue: 0,
          duration: 0,
          useNativeDriver: true,
        }),
      ]),
    );

    rainAnimation.start();
    return () => rainAnimation.stop();
  }, [rainProgress]);

  // INDEPENDENT PARTICLE FALLING ANIMATIONS
  useEffect(() => {
    const animations = rainParticles.map((particle, index) => {
      const duration = 1800 + ((index * 137) % 2600);
      const delay = (index * 83) % 1800;

      return Animated.loop(
        Animated.sequence([
          Animated.delay(delay),

          Animated.timing(particle, {
            toValue: 1,
            duration,
            useNativeDriver: true,
          }),

          Animated.timing(particle, {
            toValue: 0,
            duration: 0,
            useNativeDriver: true,
          }),
        ]),
      );
    });

    animations.forEach(animation => animation.start());

    return () => {
      animations.forEach(animation => animation.stop());
    };
  }, [rainParticles]);

  // BUTTERFLY MOVEMENT
  const flightX = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [width + 100, -150],
  });

  const flightY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [height + 100, -150],
  });

  // SHOOTING STAR MOVEMENT
  const shootingX = shootingProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [-150, width + 150],
  });

  const shootingY = shootingProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [height + 100, -100],
  });

  // BUTTERFLY FADE
  const fade = progress.interpolate({
    inputRange: [0, 0.12, 0.82, 1],
    outputRange: [0, 1, 1, 0],
  });

  // BUTTERFLY FORMATION
  const butterflies = [
    { x: 0, y: 0, c1: '#FF62C8', c2: '#B98AFF', size: 0.9 },
    { x: -65, y: -35, c1: '#42DFFF', c2: '#6F8CFF', size: 0.7 },
    { x: -25, y: -100, c1: '#FFD76A', c2: '#FF78C8', size: 0.65 },
    { x: -115, y: -85, c1: '#72F5C2', c2: '#42DFFF', size: 0.8 },
    { x: -145, y: -145, c1: '#D9B8FF', c2: '#FF78C8', size: 0.65 },
  ];

  // BUTTERFLY SPARKLES
  const sparkles = [
    { x: -35, y: -55, color: '#FFD700' },
    { x: -95, y: -15, color: '#42DFFF' },
    { x: -55, y: -135, color: '#FF45C8' },
    { x: -165, y: -65, color: '#B98AFF' },
    { x: -125, y: -175, color: '#FFFFFF' },
    { x: 15, y: -100, color: '#72F5C2' },
    { x: -75, y: -80, color: '#FF7043' },
    { x: -145, y: -35, color: '#7B61FF' },
    { x: -25, y: -165, color: '#FFEA70' },
    { x: -185, y: -125, color: '#00E5FF' },
    { x: -105, y: -115, color: '#FF69B4' },
    { x: -55, y: -195, color: '#A8FF60' },
  ];

  // COLOURFUL MAGICAL PARTICLES
  const rainColors = [
    '#FF62C8',
    '#B98AFF',
    '#42DFFF',
    '#FFD76A',
    '#72F5C2',
    '#FFFFFF',
    '#FF45C8',
    '#7B61FF',
    '#00E5FF',
    '#FF9BCE',
  ];

  const rainDrops = Array.from({ length: 120 }, (_, i) => {
    const isStreak = i < 35;

    return {
      x: (i * 97 + (i % 11) * 31) % width,
      offset: (i * 137 + (i % 9) * 47) % height,

      size: isStreak
        ? 1 + (i % 2) * 0.5
        : 2 + (i % 3),

      length: isStreak
        ? 8 + (i % 4) * 4
        : 2 + (i % 2),

      color: rainColors[i % rainColors.length],

      opacity: 0.45 + (i % 5) * 0.1,

      isStreak,

      drift: ((i % 7) - 3) * 7,
    };
  });

  // RAIN APPEARANCE FADE
  const rainVisibility = rainProgress.interpolate({
    inputRange: [0, 0.08, 0.92, 1],
    outputRange: [0, 1, 1, 0],
  });

  return (
    <View
      pointerEvents="none"
      style={StyleSheet.absoluteFill}
    >

      {/* BUTTERFLIES */}
      {butterflies.map((item, index) => (
        <Animated.View
          key={`butterfly-${index}`}
          style={{
            position: 'absolute',
            opacity: fade,
            transform: [
              { translateX: Animated.add(flightX, item.x) },
              { translateY: Animated.add(flightY, item.y) },
              { rotate: '-20deg' },
            ],
          }}
        >
          <FlyingButterfly
            color1={item.c1}
            color2={item.c2}
            size={item.size}
          />
        </Animated.View>
      ))}

      {/* BUTTERFLY COLOURFUL SPARKLES */}
      {sparkles.map((item, index) => {
        const pulseValues = [0.2, 1.2, 0.3, 0.9, 0.2];

        const shiftedPulse = pulseValues.map(
          (_, step) => pulseValues[(step + index) % 5],
        );

        const sparkleScale = progress.interpolate({
          inputRange: [0, 0.25, 0.5, 0.75, 1],
          outputRange: shiftedPulse,
        });

        const sparkleOpacity = progress.interpolate({
          inputRange: [0, 0.5, 1],
          outputRange: [0.3, 1, 0.2],
        });

        return (
          <Animated.Text
            key={`sparkle-${index}`}
            style={{
              position: 'absolute',
              color: item.color,
              fontSize: 5 + (index % 3),

              opacity: Animated.multiply(fade, sparkleOpacity),

              textShadowColor: item.color,
              textShadowRadius: 6,
              textShadowOffset: { width: 0, height: 0 },

              transform: [
                { translateX: Animated.add(flightX, item.x) },
                { translateY: Animated.add(flightY, item.y) },
                { scale: sparkleScale },
              ],
            }}
          >
            ✦
          </Animated.Text>
        );
      })}

      {/* SHOOTING STAR — NO BURST */}
      <Animated.View
        style={{
          position: 'absolute',

          opacity: shootingProgress.interpolate({
            inputRange: [0, 0.05, 0.9, 1],
            outputRange: [0, 1, 1, 0],
          }),

          transform: [
            { translateX: shootingX },
            { translateY: shootingY },
            { rotate: '-45deg' },
          ],
        }}
      >
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
          }}
        >
          <LinearGradient
            colors={[
              'transparent',
              '#B98AFF',
              '#42DFFF',
              '#FFFFFF',
            ]}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={{
              width: 95,
              height: 3,
              borderRadius: 5,
            }}
          />

          <Text
            style={{
              fontSize: 24,
              color: '#FFFFFF',
              textShadowColor: '#FFFFFF',
              textShadowRadius: 18,
              textShadowOffset: { width: 0, height: 0 },
            }}
          >
            ✦
          </Text>
        </View>
      </Animated.View>

      {/* MAGICAL COLOURFUL FALLING GLITTER */}
      {rainDrops.map((drop, index) => {
        const particle = rainParticles[index];

        // Each particle has its own falling position
        const fallY = particle.interpolate({
          inputRange: [0, 1],
          outputRange: [
            -height - drop.offset,
            height + 60,
          ],
        });

        // Independent horizontal drifting
        const driftX = particle.interpolate({
          inputRange: [0, 0.5, 1],
          outputRange: [
            -drop.drift,
            drop.drift,
            -drop.drift,
          ],
        });

        // Individual twinkling
        const twinkle = particle.interpolate({
          inputRange: [0, 0.25, 0.5, 0.75, 1],
          outputRange: [0.4, 1, 0.5, 1, 0.4],
        });

        const particleOpacity = Animated.multiply(
          rainVisibility,
          twinkle,
        );

        const particleScale = particle.interpolate({
          inputRange: [0, 0.5, 1],
          outputRange: [0.65, 1.35, 0.65],
        });

        return (
          <Animated.View
            key={`magical-particle-${index}`}
            style={{
              position: 'absolute',
              left: drop.x,
              top: 0,

              width: drop.size,
              height: drop.length,

              borderRadius: 10,
              backgroundColor: drop.color,

              opacity: particleOpacity,

              shadowColor: drop.color,
              shadowOpacity: 1,
              shadowRadius: drop.isStreak ? 7 : 10,
              shadowOffset: { width: 0, height: 0 },

              elevation: 6,

              transform: [
                { translateX: driftX },
                { translateY: fallY },
                { scale: particleScale },
                {
                  rotate: drop.isStreak ? '12deg' : '0deg',
                },
              ],
            }}
          />
        );
      })}

    </View>
  );
}



export default function PremiumChatScreen({
  userName,
  partnerName,
  userId,
  token,
  relationshipId,
  socket,
  isPartnerOnline,
  onBack,
}: Props) {
  const socketRef = useRef<Socket | null>(socket);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    socketRef.current = socket;

    if (!socket || !relationshipId) {
      return;
    }

    const handlePartnerStatus = (data: {
      userId: string;
      status: 'online' | 'offline';
      }) => {
      if (data.userId !== userId) {
        // setIsPartnerOnline(data.status === 'online');
      }
    };

    const handleReceiveMessage = (item: any) => {
      const incomingMessage: Message = {
        id: item.id,
        text: item.message_text || '',
        time: new Date(item.sent_at).toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        }),
        sent: item.sender_id === userId,
        isRead: item.is_read,
        media: item.media_url
          ? {
              uri: item.media_url,
              type: item.message_type,
            }
          : undefined,
      };

      setMessages(previous => {
        if (previous.some(message => message.id === incomingMessage.id)) {
          return previous;
        }

        return [...previous, incomingMessage];
      });

      // Automatically mark newly received messages as read.
      if (item.sender_id !== userId) {
        socket.emit(
          'messages_read',
          { relationship_id: relationshipId },
          (response: { status: string; message: string }) => {
            if (response.status !== 'success') {
              console.log('Unable to mark message as read:', response.message);
            }
          }
        );
      }

    };

    
    socket.on('receive_message', handleReceiveMessage);
    const handleMessagesRead = (data: {
      reader_id: string;
      messages: { id: string; is_read: boolean }[];
    }) => {
      if (data.reader_id === userId) {
        return;
      }

      const readMessageIds = new Set(
        data.messages.map(item => item.id)
      );

      setMessages(previousMessages =>
        previousMessages.map(item =>
          readMessageIds.has(item.id)
            ? { ...item, isRead: true }
            : item
        )
      );
    };

    socket.on('messages_read', handleMessagesRead);

    // Listen when the partner starts typing.
    const handlePartnerTyping = (data: { userId: string }) => {
    if (data.userId !== userId) {
      setIsPartnerTyping(true);

      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }

      typingTimeoutRef.current = setTimeout(() => {
        setIsPartnerTyping(false);
      }, 1500);
    }
  };

    socket.on('partner_typing', handlePartnerTyping);

    if (socket.connected) {
      socket.emit(
        'join_relationship',
        { relationshipId },
        (response: { status: string; message: string }) => {
          if (response.status === 'success') {
            console.log('LOVELOCK private chat joined successfully ❤️');
          } else {
            console.log('Unable to join chat:', response.message);
          }
        }
      );
    }

    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = null;
      }

      socket.off('receive_message', handleReceiveMessage);
      socket.off('messages_read', handleMessagesRead);
      socket.off('partner_typing', handlePartnerTyping);
    };
  }, [socket, relationshipId, userId]);

  const [message, setMessage] = useState('');
  const [isPartnerTyping, setIsPartnerTyping] = useState(false);
  const [selectedMedia, setSelectedMedia] =
    useState<MediaItem | null>(null);

  const [messages, setMessages] = useState<Message[]>([]);
  // const [isPartnerOnline, setIsPartnerOnline] = useState(false);

  
    // Load saved messages whenever the chat opens.
    useEffect(() => {
      if (!token || !relationshipId) {
        return;
      }

      const loadMessages = async () => {
        try {
          // Mark received messages as read and notify the sender.
          if (socket) {
            await new Promise<void>((resolve, reject) => {
              socket.emit(
                'messages_read',
                { relationship_id: relationshipId },
                (response: { status: string; message: string }) => {
                  if (response.status === 'success') {
                    resolve();
                  } else {
                    reject(new Error(response.message));
                  }
                }
              );
            });
          }

          // Fetch saved messages.
          const response = await fetch(
            `${API_URL}/api/messages/${relationshipId}?limit=20`,
            {
              method: 'GET',
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }
          );

          const result = await response.json();

          if (!response.ok) {
            throw new Error(result.message || 'Unable to load messages');
          }

          const loadedMessages: Message[] = result.messages.map((item: any) => ({
            id: item.id,
            text: item.message_text || '',
            time: new Date(item.sent_at).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            }),
            sent: item.sender_id === userId,
            isRead: item.is_read,
            media: item.media_url
              ? {
                  uri: item.media_url,
                  type: item.message_type,
                }
              : undefined,
          }));

          setMessages(loadedMessages);
        } catch (error) {
          console.error('LOVELOCK message loading error:', error);
          Alert.alert('LOVELOCK', 'Unable to load your conversation.');
        }
      };

      loadMessages();
    }, [token, relationshipId, userId]);


  const scrollViewRef = useRef<React.ElementRef<typeof ScrollView>>(null);

  const getInitial = (name: string) =>
    name.trim().charAt(0).toUpperCase() || '?';

  const getCurrentTime = () =>
    new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });

  const formatDuration = (milliseconds?: number | null) => {
    if (!milliseconds) return 'VIDEO';

    const totalSeconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;

    return `${minutes}:${String(seconds).padStart(2, '0')}`;
  };

  // PICK PHOTO OR VIDEO

  const pickMedia = async (type: 'image' | 'video') => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes:
          type === 'image' ? ['images'] : ['videos'],
        allowsEditing: false,
        allowsMultipleSelection: false,
        quality: 0.8,
        videoMaxDuration: 60,
      });

      if (result.canceled || !result.assets?.length) {
        return;
      }

      const asset = result.assets[0];

      setSelectedMedia({
        uri: asset.uri,
        type,
        fileName: asset.fileName,
        duration: asset.duration,
      });
    } catch (error) {
      Alert.alert(
        'LOVELOCK',
        'Unable to open your gallery. Please try again.'
      );
    }
  };

  // ATTACHMENT MENU

  const handleAttachment = () => {
    Alert.alert(
      'Share a memory ❤️',
      'Choose what you want to share.',
      [
        {
          text: 'Photo',
          onPress: () => pickMedia('image'),
        },
        {
          text: 'Video',
          onPress: () => pickMedia('video'),
        },
        {
          text: 'Cancel',
          style: 'cancel',
        },
      ]
    );
  };

  // SEND MESSAGE OR MEDIA

  const sendMessage = () => {
    const trimmedMessage = message.trim();

    if (!trimmedMessage && !selectedMedia) {
      return;
    }

    // Media uploads are not connected yet
    if (selectedMedia) {
      Alert.alert(
        'LOVELOCK',
        'Photo and video sharing will be available after media storage is connected.'
      );
      return;
    }

    const socket = socketRef.current;

    if (!socket || !socket.connected) {
      Alert.alert(
        'LOVELOCK',
        'Chat connection is unavailable. Please try again.'
      );
      return;
    }

    socket.emit(
      'send_message',
      {
        relationship_id: relationshipId,
        message_type: 'text',
        message_text: trimmedMessage,
      },
      (response: { status: string; message: string }) => {
        if (response.status === 'success') {
          setMessage('');
        } else {
          Alert.alert('LOVELOCK', response.message);
        }
      }
    );
  };

  // MESSAGE MEDIA DISPLAY

  const renderMedia = (media: MediaItem) => {
    if (media.type === 'image') {
      return (
        <Image
          source={{ uri: media.uri }}
          style={styles.sharedImage}
          resizeMode="cover"
        />
      );
    }

    return (
      <View style={styles.videoCard}>
        <Text style={styles.videoPlay}>▶</Text>

        <Text style={styles.videoTitle}>
          VIDEO MEMORY
        </Text>

        <Text style={styles.videoDuration}>
          {formatDuration(media.duration)}
        </Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <LinearGradient
        colors={['#020208', '#05040B', '#03030A', '#020208']}
        locations={[0, 0.38, 0.72, 1]}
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
      >

        {/* CHAT HEADER */}

        <View style={styles.header}>
          <Pressable
            onPress={onBack}
            style={styles.backButton}
          >
            <AppIcon name="back" size={25} color={Colors.softRose} />
          </Pressable>

          <LinearGradient
            colors={[Colors.lovePink, Colors.dreamPurple]}
            style={styles.avatar}
          >
            <Text style={styles.avatarText}>
              {getInitial(partnerName)}
            </Text>
          </LinearGradient>

          <View style={styles.headerDetails}>
            <Text style={styles.partnerName}>
              {partnerName}
            </Text>

            <View style={styles.statusRow}>
              <View
                style={[
                  styles.statusDot,
                  {
                    backgroundColor: isPartnerOnline
                      ? '#72F5C2'
                      : '#655D83',
                  },
                ]}
              />
              <Text style={styles.statusText}>
                {isPartnerOnline ? 'PARTNER ONLINE' : 'PARTNER OFFLINE'}
              </Text>
            </View>
          </View>

          <Pressable
            style={styles.headerAction}
            onPress={() =>
              Alert.alert(
                'LOVELOCK',
                'Conversation settings coming soon.'
              )
            }
          >
            <AppIcon name="more" size={23} color={Colors.softRose} />
          </Pressable>
        </View>

        {/* MESSAGES */}

        <ScrollView
          ref={scrollViewRef}
          style={styles.messageList}
          contentContainerStyle={styles.messageContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          onContentSizeChange={() =>
            scrollViewRef.current?.scrollToEnd({
              animated: true,
            })
          }
        >
          <View style={styles.dateDivider}>
            <View style={styles.dateLine} />
            <Text style={styles.dateText}>TODAY</Text>
            <View style={styles.dateLine} />
          </View>

          <View style={styles.welcomeMessage}>
            <AppIcon
              name="heart"
              size={32}
              color={Colors.softRose}
            />
            <Text style={styles.welcomeTitle}>
              Your private world
            </Text>
            <Text style={styles.welcomeSubtitle}>
              Every conversation becomes a memory.
            </Text>
          </View>

          {messages.map(item => (
            <View
              key={item.id}
              style={[
                styles.messageRow,
                item.sent
                  ? styles.sentRow
                  : styles.receivedRow,
              ]}
            >
              <View
                style={[
                  styles.messageBubble,
                  item.sent
                    ? styles.sentBubble
                    : styles.receivedBubble,
                ]}
              >
                {item.media &&
                  renderMedia(item.media)}

                {!!item.text && (
                  <Text
                    style={[
                      styles.messageText,
                      item.sent
                        ? styles.sentText
                        : styles.receivedText,
                    ]}
                  >
                    {item.text}
                  </Text>
                )}

                <View style={styles.messageFooter}>
                  <Text
                    style={[
                      styles.messageTime,
                      item.sent
                        ? styles.sentTime
                        : styles.receivedTime,
                    ]}
                  >
                    {item.time}
                  </Text>

                  {item.sent && (
                    <Text
                      style={[
                        styles.messageTick,
                        item.isRead && styles.messageReadTick,
                      ]}
                    >
                      {item.isRead ? '✓✓' : '✓'}
                    </Text>
                  )}
                </View>
              </View>
            </View>
          ))}
        </ScrollView>

        {/* SELECTED MEDIA PREVIEW */}

        {selectedMedia && (
          <View style={styles.previewContainer}>
            <View style={styles.previewHeader}>
              <Text style={styles.previewTitle}>
                READY TO SHARE ❤️
              </Text>

              <Pressable
                onPress={() => setSelectedMedia(null)}
                style={styles.removeButton}
              >
                <Text style={styles.removeText}>✕</Text>
              </Pressable>
            </View>

            {selectedMedia.type === 'image' ? (
              <Image
                source={{ uri: selectedMedia.uri }}
                style={styles.previewImage}
                resizeMode="cover"
              />
            ) : (
              <View style={styles.previewVideo}>
                <Text style={styles.videoPlay}>▶</Text>
                <Text style={styles.videoTitle}>
                  VIDEO SELECTED
                </Text>
                <Text style={styles.videoDuration}>
                  {formatDuration(selectedMedia.duration)}
                </Text>
              </View>
            )}
          </View>
        )}

        {/* MESSAGE INPUT */}

        <View style={styles.inputArea}>
          {isPartnerTyping && (
            <Text
              style={{
                color: Colors.lovePink,
                fontSize: 12,
                marginBottom: 6,
                marginLeft: 12,
              }}
            >
              Partner is typing...
            </Text>
          )}
          <View style={styles.inputContainer}>
            <Pressable
              style={styles.attachmentButton}
              onPress={handleAttachment}
            >
              <AppIcon name="attachment" size={23} color={Colors.lovePink} />
            </Pressable>

            <TextInput
              style={styles.messageInput}
              placeholder="Send a little love..."
              placeholderTextColor={Colors.dreamPurple}
              value={message}
              onChangeText={text => {
                setMessage(text);
                if (socket && relationshipId) {
                  socket.emit('typing', {
                    relationship_id: relationshipId,
                  });
                }
              }}
              multiline
              maxLength={2000}
            />

            <Pressable
              style={styles.sendButton}
              onPress={sendMessage}
              disabled={!message.trim() && !selectedMedia}
            >
              <LinearGradient
                colors={[
                  Colors.lovePink,
                  Colors.softRose,
                ]}
                style={[
                  styles.sendGradient,
                  !message.trim() && !selectedMedia
                    ? styles.sendDisabled
                    : null,
                ]}
              >
                <AppIcon name="send" size={20} color={Colors.midnightBlack} />
              </LinearGradient>
            </Pressable>
          </View>

          <Text style={styles.inputFooter}>
            MADE WITH LOVE · LOVELOCK
          </Text>
        </View>

      </KeyboardAvoidingView>
      <ButterflySwarm />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#03030A' },
  header: {
    minHeight: 88, paddingHorizontal: 15, paddingTop: 12,
    flexDirection: 'row', alignItems: 'center',
    borderBottomWidth: 1, borderBottomColor: 'rgba(180,120,255,0.22)',
    backgroundColor: 'rgba(10,7,25,0.96)',
  },
  backButton: {
    width: 38, height: 38, borderRadius: 14,
    justifyContent: 'center', alignItems: 'center',
    backgroundColor: 'rgba(255,120,200,0.10)',
    borderWidth: 1, borderColor: 'rgba(255,120,200,0.32)',
  },
  avatar: {
    width: 48, height: 48, borderRadius: 24,
    justifyContent: 'center', alignItems: 'center',
    marginHorizontal: 11, borderWidth: 2, borderColor: '#FF9DE2',
    shadowColor: '#FF4FCB', shadowOpacity: 0.75, shadowRadius: 12, elevation: 7,
  },
  avatarText: { color: '#160B25', fontSize: 19, fontWeight: '900' },
  headerDetails: { flex: 1 },
  partnerName: {
    color: '#FFF1FC', fontSize: 17, fontWeight: '900',
    textShadowColor: 'rgba(255,120,200,0.55)', textShadowRadius: 10,
  },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 7, marginTop: 5 },
  statusDot: { width: 7, height: 7, borderRadius: 5 },
  statusText: { color: '#B9B2E8', fontSize: 8, letterSpacing: 1.1, fontWeight: '900' },
  headerAction: {
    width: 38, height: 38, borderRadius: 14, alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(66,223,255,0.08)', borderWidth: 1, borderColor: 'rgba(66,223,255,0.28)',
  },
  messageList: { flex: 1 },
  messageContent: { paddingHorizontal: 16, paddingTop: 17, paddingBottom: 25 },
  dateDivider: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, marginVertical: 12 },
  dateLine: { height: 1, flex: 1, backgroundColor: 'rgba(150,125,220,0.25)' },
  dateText: { color: '#B9B2E8', fontSize: 9, fontWeight: '900', letterSpacing: 2 },
  welcomeMessage: {
    alignItems: 'center', marginTop: 12, marginBottom: 25, paddingVertical: 17,
    paddingHorizontal: 20, borderRadius: 22, alignSelf: 'center',
    backgroundColor: 'rgba(24,13,45,0.62)', borderWidth: 1,
    borderColor: 'rgba(190,130,255,0.24)',
  },
  welcomeHeart: { color: '#FF8FD5', fontSize: 35 },
  welcomeTitle: {
    color: '#FFF1FC', fontSize: 15, fontWeight: '900', marginTop: 7,
    textShadowColor: 'rgba(255,79,203,0.5)', textShadowRadius: 10,
  },
  welcomeSubtitle: { color: '#B9B2E8', fontSize: 10, marginTop: 6, textAlign: 'center' },
  messageRow: { flexDirection: 'row', marginVertical: 7 },
  sentRow: { justifyContent: 'flex-end' },
  receivedRow: { justifyContent: 'flex-start' },
  messageBubble: {
    maxWidth: '84%', minWidth: 90, borderRadius: 21,
    paddingHorizontal: 14, paddingTop: 12, paddingBottom: 9,
  },
  sentBubble: {
    backgroundColor: 'rgba(92,28,94,0.94)', borderWidth: 1.4,
    borderColor: '#FF68C7', borderBottomRightRadius: 5,
    shadowColor: '#FF4FCB', shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.30, shadowRadius: 12, elevation: 5,
  },
  receivedBubble: {
    backgroundColor: 'rgba(10,29,48,0.96)', borderWidth: 1.4,
    borderColor: '#35DDF5', borderBottomLeftRadius: 5,
    shadowColor: '#35DDF5', shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.22, shadowRadius: 11, elevation: 4,
  },
  messageText: { fontSize: 14, lineHeight: 21 },
  sentText: { color: '#FFF4FC' },
  receivedText: { color: '#E7F8FF' },
  messageFooter: { flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: 5, marginTop: 7 },
  messageTime: { fontSize: 9 },
  sentTime: { color: '#E7B8DF' },
  receivedTime: { color: '#8CCDDC' },
  messageTick: { color: '#F5C7EA', fontSize: 10, fontWeight: '900' },
  messageReadTick: { color: '#42DFFF' },
  sharedImage: { width: 220, height: 190, borderRadius: 14, marginBottom: 6 },
  videoCard: {
    width: 220, height: 145, borderRadius: 14, backgroundColor: '#101C38',
    justifyContent: 'center', alignItems: 'center', marginBottom: 6,
    borderWidth: 1, borderColor: '#42DFFF',
  },
  videoPlay: { color: '#FF9DE2', fontSize: 35 },
  videoTitle: { color: '#FFF1FC', fontSize: 10, fontWeight: '900', letterSpacing: 2, marginTop: 7 },
  videoDuration: { color: '#B9B2E8', fontSize: 11, marginTop: 5 },
  previewContainer: {
    padding: 13, backgroundColor: 'rgba(13,8,29,0.98)',
    borderTopWidth: 1, borderColor: 'rgba(66,223,255,0.35)',
  },
  previewHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  previewTitle: { color: '#FF9DE2', fontSize: 10, fontWeight: '900', letterSpacing: 1.2 },
  removeButton: {
    width: 29, height: 29, borderRadius: 15, backgroundColor: 'rgba(255,120,200,0.15)',
    borderWidth: 1, borderColor: 'rgba(255,120,200,0.35)', alignItems: 'center', justifyContent: 'center',
  },
  removeText: { color: '#FFF1FC', fontSize: 14 },
  previewImage: { width: 105, height: 105, borderRadius: 13, borderWidth: 1, borderColor: '#FF78C8' },
  previewVideo: {
    width: 140, height: 95, backgroundColor: '#101C38', borderRadius: 13,
    borderWidth: 1, borderColor: '#42DFFF', alignItems: 'center', justifyContent: 'center',
  },
  inputArea: {
    paddingHorizontal: 13, paddingTop: 12,
    paddingBottom: Platform.OS === 'android' ? 12 : 20,
    backgroundColor: 'rgba(8,6,20,0.98)',
    borderTopWidth: 1, borderTopColor: 'rgba(180,120,255,0.28)',
  },
  inputContainer: {
    minHeight: 58, maxHeight: 125, borderRadius: 21,
    backgroundColor: 'rgba(17, 17, 32, 0.98)', borderWidth: 1.2,
    borderColor: 'rgba(157, 23, 228, 0.62)',
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 9,
    shadowColor: '#c79ebb', shadowOpacity: 0.18, shadowRadius: 12, elevation: 4,
  },
  attachmentButton: {
    width: 40, height: 42, justifyContent: 'center', alignItems: 'center',
    borderRadius: 14, backgroundColor: 'rgba(255,120,200,0.10)',
  },
  messageInput: { flex: 1, color: '#FFF1FC', fontSize: 14, maxHeight: 95, paddingVertical: 10, paddingHorizontal: 7 },
  sendButton: { marginLeft: 5 },
  sendGradient: {
    width: 44, height: 44, borderRadius: 15,
    justifyContent: 'center', alignItems: 'center',
    shadowColor: '#42DFFF', shadowOpacity: 0.35, shadowRadius: 9, elevation: 5,
  },
  sendDisabled: { opacity: 0.42 },
  inputFooter: { color: '#8F88B5', fontSize: 8, letterSpacing: 2, textAlign: 'center', marginTop: 9 },
});
