
import React, { useState, useRef } from 'react';
import AppIcon from '../components/AppIcon';
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  StyleSheet,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Image,
} from 'react-native';

import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../theme/colors';

type MediaItem = {
  uri: string;
  type: 'image' | 'video';
  fileName?: string | null;
  duration?: number | null;
};

type Message = {
  id: number;
  text: string;
  time: string;
  sent: boolean;
  media?: MediaItem;
};

type Props = {
  userName: string;
  partnerName: string;
  onBack: () => void;
};

export default function ChatScreen({
  userName,
  partnerName,
  onBack,
}: Props) {
  const [message, setMessage] = useState('');
  const [selectedMedia, setSelectedMedia] =
    useState<MediaItem | null>(null);

  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      text: `Hey ${userName} ❤️`,
      time: '09:30 AM',
      sent: false,
    },
    {
      id: 2,
      text: 'Hey! How are you? ❤️',
      time: '09:31 AM',
      sent: true,
    },
    {
      id: 3,
      text: 'I was thinking about you.',
      time: '09:32 AM',
      sent: false,
    },
    {
      id: 4,
      text: 'You are always in my thoughts. ♡',
      time: '09:33 AM',
      sent: true,
    },
  ]);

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

    const newMessage: Message = {
      id: Date.now(),
      text: trimmedMessage,
      time: getCurrentTime(),
      sent: true,
      media: selectedMedia || undefined,
    };

    setMessages(previous => [...previous, newMessage]);

    setMessage('');
    setSelectedMedia(null);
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
        colors={[
          Colors.midnightBlack,
          Colors.deepPurple,
          Colors.rockstarBlue,
        ]}
        locations={[0, 0.6, 1]}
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
              <View style={styles.statusDot} />
              <Text style={styles.statusText}>
                YOUR PRIVATE SPACE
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
            <Text style={styles.welcomeHeart}>♡</Text>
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
                    <Text style={styles.messageTick}>
                      ✓✓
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
          <View style={styles.inputContainer}>
            <Pressable
              style={styles.attachmentButton}
              onPress={handleAttachment}
            >
              <AppIcon name="attachment" size={23} color={Colors.lovePink} />
            </Pressable>

            <TextInput
              style={styles.messageInput}
              placeholder="Write something lovely..."
              placeholderTextColor={Colors.dreamPurple}
              value={message}
              onChangeText={setMessage}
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
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.midnightBlack,
  },

  keyboardContainer: {
    flex: 1,
  },

  header: {
    height: 82,
    paddingHorizontal: 15,
    paddingTop: 15,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: Colors.rockstarBlue,
    backgroundColor: Colors.deepPurple,
  },

  backButton: {
    width: 34,
    justifyContent: 'center',
    alignItems: 'center',
  },


  avatar: {
    width: 43,
    height: 43,
    borderRadius: 23,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 10,
  },

  avatarText: {
    color: Colors.midnightBlack,
    fontSize: 19,
    fontWeight: '900',
  },

  headerDetails: {
    flex: 1,
  },

  partnerName: {
    color: Colors.softRose,
    fontSize: 16,
    fontWeight: '900',
  },

  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 5,
  },

  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 5,
    backgroundColor: Colors.lovePink,
  },

  statusText: {
    color: Colors.dreamPurple,
    fontSize: 8,
    letterSpacing: 1,
    fontWeight: '800',
  },

  headerAction: {
    width: 35,
    alignItems: 'center',
  },


  messageList: {
    flex: 1,
  },

  messageContent: {
    paddingHorizontal: 17,
    paddingTop: 20,
    paddingBottom: 25,
  },

  dateDivider: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    marginVertical: 10,
  },

  dateLine: {
    height: 1,
    flex: 1,
    backgroundColor: Colors.rockstarBlue,
  },

  dateText: {
    color: Colors.dreamPurple,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 2,
  },

  welcomeMessage: {
    alignItems: 'center',
    marginVertical: 22,
  },

  welcomeHeart: {
    color: Colors.lovePink,
    fontSize: 35,
  },

  welcomeTitle: {
    color: Colors.softRose,
    fontSize: 14,
    fontWeight: '900',
    marginTop: 5,
  },

  welcomeSubtitle: {
    color: Colors.dreamPurple,
    fontSize: 10,
    marginTop: 5,
    textAlign: 'center',
  },

  messageRow: {
    flexDirection: 'row',
    marginVertical: 6,
  },

  sentRow: {
    justifyContent: 'flex-end',
  },

  receivedRow: {
    justifyContent: 'flex-start',
  },

  messageBubble: {
    maxWidth: '82%',
    minWidth: 90,
    borderRadius: 18,
    paddingHorizontal: 12,
    paddingTop: 12,
    paddingBottom: 8,
  },

  sentBubble: {
    backgroundColor: Colors.lovePink,
    borderBottomRightRadius: 4,
  },

  receivedBubble: {
    backgroundColor: Colors.deepPurple,
    borderWidth: 1,
    borderColor: Colors.rockstarBlue,
    borderBottomLeftRadius: 4,
  },

  messageText: {
    fontSize: 14,
    lineHeight: 21,
  },

  sentText: {
    color: Colors.midnightBlack,
  },

  receivedText: {
    color: Colors.softRose,
  },

  messageFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: 5,
    marginTop: 6,
  },

  messageTime: {
    fontSize: 9,
  },

  sentTime: {
    color: Colors.deepPurple,
  },

  receivedTime: {
    color: Colors.dreamPurple,
  },

  messageTick: {
    color: Colors.deepPurple,
    fontSize: 10,
    fontWeight: '900',
  },

  sharedImage: {
    width: 205,
    height: 190,
    borderRadius: 12,
    marginBottom: 5,
  },

  videoCard: {
    width: 205,
    height: 145,
    borderRadius: 12,
    backgroundColor: Colors.rockstarBlue,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 5,
  },

  videoPlay: {
    color: Colors.softRose,
    fontSize: 35,
  },

  videoTitle: {
    color: Colors.softRose,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 2,
    marginTop: 7,
  },

  videoDuration: {
    color: Colors.dreamPurple,
    fontSize: 11,
    marginTop: 5,
  },

  previewContainer: {
    padding: 12,
    backgroundColor: Colors.deepPurple,
    borderTopWidth: 1,
    borderColor: Colors.rockstarBlue,
  },

  previewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },

  previewTitle: {
    color: Colors.softRose,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1,
  },

  removeButton: {
    width: 28,
    height: 28,
    borderRadius: 15,
    backgroundColor: Colors.rockstarBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },

  removeText: {
    color: Colors.softRose,
    fontSize: 14,
  },

  previewImage: {
    width: 100,
    height: 100,
    borderRadius: 12,
  },

  previewVideo: {
    width: 130,
    height: 90,
    backgroundColor: Colors.rockstarBlue,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },

  inputArea: {
    paddingHorizontal: 12,
    paddingTop: 12,
    paddingBottom: Platform.OS === 'android' ? 12 : 20,
    backgroundColor: Colors.deepPurple,
    borderTopWidth: 1,
    borderTopColor: Colors.rockstarBlue,
  },

  inputContainer: {
    minHeight: 54,
    maxHeight: 120,
    borderRadius: 17,
    backgroundColor: Colors.midnightBlack,
    borderWidth: 1,
    borderColor: Colors.rockstarBlue,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
  },

  attachmentButton: {
    width: 38,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },


  messageInput: {
    flex: 1,
    color: Colors.softRose,
    fontSize: 14,
    maxHeight: 95,
    paddingVertical: 10,
    paddingHorizontal: 5,
  },

  sendButton: {
    marginLeft: 5,
  },

  sendGradient: {
    width: 42,
    height: 42,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },

  sendDisabled: {
    opacity: 0.45,
  },



  inputFooter: {
    color: Colors.dreamPurple,
    fontSize: 8,
    letterSpacing: 2,
    textAlign: 'center',
    marginTop: 10,
  },
});
