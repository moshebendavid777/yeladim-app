import React, {useEffect, useMemo, useRef, useState} from 'react';
import {
  Alert,
  FlatList,
  Image,
  Keyboard,
  Linking,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import {MaterialCommunityIcons as Icon} from '@expo/vector-icons';
import Screen from '../components/Screen';
import MessageBubble from '../components/MessageBubble';
import EmptyState from '../components/EmptyState';
import SkeletonBlock from '../components/SkeletonBlock';
import AppText from '../components/AppText';
import {useAuth} from '../context/AuthContext';
import {getMessages, sendMessage} from '../services/api';
import {colors, radius, shadows, spacing} from '../theme';

const MessagesSkeleton = () => (
  <View>
    {[0, 1, 2].map(item => (
      <View key={item} style={styles.skeletonCard}>
        <SkeletonBlock style={styles.skeletonLineLg} />
        <SkeletonBlock style={styles.skeletonLineSm} />
      </View>
    ))}
  </View>
);

const getKidPhoto = kid => kid?.photo_url || kid?.avatar_url || kid?.photo;

const getKidRoomName = kid => kid?.classroom || kid?.room_name || 'Unassigned';

const getMessageBody = message =>
  message?.body || message?.message || 'No messages yet.';

const formatConversationDate = value => {
  if (!value) {
    return '';
  }

  const date = new Date(value);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  if (date.toDateString() === today.toDateString()) {
    return new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    }).format(date);
  }

  if (date.toDateString() === yesterday.toDateString()) {
    return 'Yesterday';
  }

  return new Intl.DateTimeFormat('en-US', {weekday: 'short'}).format(date);
};

const getTeacherProfile = kid => ({
  name: kid?.teacher_name || kid?.teacher?.name || 'Ms. Sarah',
  title: kid?.teacher_title || kid?.teacher?.title || 'Lead Teacher',
  room: kid?.classroom || kid?.teacher?.room || 'Sunshine Class',
  bio:
    kid?.teacher_bio ||
    kid?.teacher?.bio ||
    'Warm, patient, and playful classroom lead focused on helping every child feel known, safe, and excited to learn.',
  photo_url:
    kid?.teacher_photo_url ||
    kid?.teacher?.photo_url ||
    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=600&q=80',
  wishlist: kid?.wishlist || kid?.teacher?.wishlist || [
    {
      id: 'markers',
      title: 'Washable classroom markers',
      price: '$12.99',
      url: 'https://www.amazon.com/',
      status: 'available',
    },
    {
      id: 'books',
      title: 'Picture book bundle',
      price: '$24.50',
      url: 'https://www.amazon.com/',
      status: 'available',
    },
    {
      id: 'sensory',
      title: 'Sensory table supplies',
      price: '$18.25',
      url: 'https://www.amazon.com/',
      status: 'bought',
    },
  ],
});

const getParentProfile = kid => ({
  name:
    kid?.parent_name ||
    kid?.parent?.name ||
    'Demo Parent',
  relation: kid?.parent_relation || kid?.parent?.relation || 'Parent',
  phone: kid?.parent_phone || kid?.parent?.phone || '(555) 342-1188',
  email:
    kid?.parent_email ||
    kid?.parent?.email ||
    'parent@example.com',
  photo_url:
    kid?.parent_photo_url ||
    kid?.parent?.photo_url ||
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=80',
  emergency_contact: kid?.emergency_contact ||
    kid?.parent?.emergency_contact || {
      name: 'Rachel Cohen',
      phone: '(555) 205-9441',
    },
  authorized_pickups: kid?.authorized_pickups ||
    kid?.parent?.authorized_pickups || [
      {name: 'Rachel Cohen', phone: '(555) 205-9441'},
      {name: 'Miriam Levi', phone: '(555) 781-3206'},
    ],
});

const getParentProfiles = kid => {
  const guardians = kid?.guardians || kid?.parents || kid?.parent?.guardians;
  if (Array.isArray(guardians) && guardians.length) {
    return guardians.map((guardian, index) => ({
      ...getParentProfile(kid),
      ...guardian,
      id: guardian.id || `${kid?.id || 'kid'}-guardian-${index}`,
      relation: guardian.relation || guardian.relationship || 'Parent',
      photo_url:
        guardian.photo_url ||
        guardian.avatar_url ||
        guardian.photo ||
        getParentProfile(kid).photo_url,
      emergency_contact:
        guardian.emergency_contact || kid?.emergency_contact || getParentProfile(kid).emergency_contact,
      authorized_pickups:
        guardian.authorized_pickups ||
        kid?.authorized_pickups ||
        getParentProfile(kid).authorized_pickups,
    }));
  }

  return [getParentProfile(kid)];
};

const GuardianAvatarStack = ({guardians}) => (
  <View style={styles.guardianStack}>
    {guardians.slice(0, 3).map((guardian, index) => (
      <Image
        key={guardian.id || `${guardian.name}-${index}`}
        source={{uri: guardian.photo_url}}
        style={[
          styles.chatTeacherPhoto,
          styles.guardianStackPhoto,
          {left: index * 22, zIndex: guardians.length - index},
        ]}
      />
    ))}
    {guardians.length > 3 ? (
      <View style={[styles.guardianOverflow, {left: 66}]}>
        <AppText style={styles.guardianOverflowText} weight="800">
          +{guardians.length - 3}
        </AppText>
      </View>
    ) : null}
  </View>
);

const TeacherProfileModal = ({visible, teacher, onClose}) => {
  const openWishlistItem = async item => {
    if (!item?.url || item.status === 'bought' || item.purchased) {
      return;
    }

    try {
      await Linking.openURL(item.url);
    } catch (error) {
      Alert.alert('Could not open wishlist item', error.message);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.profileOverlay}>
        <View style={styles.profileSheet}>
          <Pressable onPress={onClose} style={styles.profileCloseButton}>
            <Icon name="close" size={24} color="#091044" />
          </Pressable>

          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={styles.teacherHero}>
              <Image source={{uri: teacher.photo_url}} style={styles.teacherPhoto} />
              <AppText style={styles.teacherName} weight="800">
                {teacher.name}
              </AppText>
              <AppText style={styles.teacherBio}>{teacher.bio}</AppText>
            </View>

            <View style={styles.teacherInfoGrid}>
              <View style={styles.teacherInfoPill}>
                <Icon name="door-open" size={20} color="#8C5CF6" />
                <View>
                  <AppText style={styles.teacherInfoLabel}>Room</AppText>
                  <AppText style={styles.teacherInfoValue} weight="800">
                    {teacher.room}
                  </AppText>
                </View>
              </View>
              <View style={styles.teacherInfoPill}>
                <Icon name="school-outline" size={20} color="#8C5CF6" />
                <View>
                  <AppText style={styles.teacherInfoLabel}>Title</AppText>
                  <AppText style={styles.teacherInfoValue} weight="800">
                    {teacher.title}
                  </AppText>
                </View>
              </View>
            </View>

            <View style={styles.wishlistHeader}>
              <AppText style={styles.wishlistTitle} weight="800">
                Room’s Wishlist
              </AppText>
              <AppText style={styles.wishlistSubtitle}>
                Items update as the connected wishlist marks them bought.
              </AppText>
            </View>

            {teacher.wishlist.map(item => {
              const bought = item.status === 'bought' || item.purchased;
              return (
                <Pressable
                  key={item.id || item.title}
                  onPress={() => openWishlistItem(item)}
                  style={[
                    styles.wishlistItem,
                    bought && styles.wishlistItemBought,
                  ]}>
                  <View style={styles.wishlistIcon}>
                    <Icon
                      name={bought ? 'check-circle' : 'gift-outline'}
                      size={24}
                      color={bought ? '#32A86B' : '#8C5CF6'}
                    />
                  </View>
                  <View style={styles.wishlistBody}>
                    <AppText
                      style={[
                        styles.wishlistItemTitle,
                        bought && styles.wishlistBoughtText,
                      ]}
                      weight="800">
                      {item.title}
                    </AppText>
                    <AppText style={styles.wishlistPrice}>{item.price}</AppText>
                  </View>
                  <View style={styles.wishlistAction}>
                    <AppText
                      style={[
                        styles.wishlistActionText,
                        bought && styles.wishlistBoughtText,
                      ]}
                      weight="800">
                      {bought ? 'Bought' : 'Buy'}
                    </AppText>
                  </View>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const ParentContactProfileModal = ({
  visible,
  guardians,
  selectedIndex,
  onSelect,
  kid,
  onClose,
}) => {
  const parent = guardians[selectedIndex] || guardians[0] || {};
  const openContactLink = async (url, fallback) => {
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
        return;
      }
      Alert.alert('Contact detail', fallback);
    } catch (error) {
      Alert.alert('Contact detail', fallback || error.message);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.profileOverlay}>
        <View style={styles.profileSheet}>
          <Pressable onPress={onClose} style={styles.profileCloseButton}>
            <Icon name="close" size={24} color="#091044" />
          </Pressable>

          <ScrollView showsVerticalScrollIndicator={false}>
            {guardians.length > 1 ? (
              <View style={styles.guardianPicker}>
                {guardians.map((guardian, index) => (
                  <Pressable
                    key={guardian.id || `${guardian.name}-${index}`}
                    onPress={() => onSelect(index)}
                    style={[
                      styles.guardianPickerItem,
                      index === selectedIndex && styles.guardianPickerItemActive,
                    ]}>
                    <Image
                      source={{uri: guardian.photo_url}}
                      style={styles.guardianPickerPhoto}
                    />
                    <AppText
                      style={styles.guardianPickerName}
                      weight="800"
                      numberOfLines={1}>
                      {guardian.name}
                    </AppText>
                  </Pressable>
                ))}
              </View>
            ) : null}

            <View style={styles.teacherHero}>
              <Image source={{uri: parent.photo_url}} style={styles.teacherPhoto} />
              <AppText style={styles.teacherName} weight="800">
                {parent.name}
              </AppText>
              <AppText style={styles.teacherBio}>
                Parent for {kid?.name || 'this child'}
              </AppText>
            </View>

            <View style={styles.contactActionRow}>
              <Pressable
                onPress={() => openContactLink(`tel:${parent.phone}`, parent.phone)}
                style={styles.contactAction}>
                <Icon name="phone-outline" size={24} color="#8C5CF6" />
                <AppText style={styles.contactActionText} weight="800">
                  Call
                </AppText>
              </Pressable>
              <Pressable
                onPress={() => openContactLink(`sms:${parent.phone}`, parent.phone)}
                style={styles.contactAction}>
                <Icon name="message-text-outline" size={24} color="#8C5CF6" />
                <AppText style={styles.contactActionText} weight="800">
                  SMS
                </AppText>
              </Pressable>
              <Pressable
                onPress={() => openContactLink(`mailto:${parent.email}`, parent.email)}
                style={styles.contactAction}>
                <Icon name="email-outline" size={24} color="#8C5CF6" />
                <AppText style={styles.contactActionText} weight="800">
                  Email
                </AppText>
              </Pressable>
            </View>

            <View style={styles.teacherInfoGrid}>
              <View style={styles.teacherInfoPill}>
                <Icon name="phone-outline" size={20} color="#8C5CF6" />
                <View>
                  <AppText style={styles.teacherInfoLabel}>Phone</AppText>
                  <AppText style={styles.teacherInfoValue} weight="800">
                    {parent.phone}
                  </AppText>
                </View>
              </View>
              <View style={styles.teacherInfoPill}>
                <Icon name="email-outline" size={20} color="#8C5CF6" />
                <View>
                  <AppText style={styles.teacherInfoLabel}>Email</AppText>
                  <AppText style={styles.teacherInfoValue} weight="800">
                    {parent.email}
                  </AppText>
                </View>
              </View>
            </View>

            <View style={styles.wishlistHeader}>
              <AppText style={styles.wishlistTitle} weight="800">
                Emergency Contact
              </AppText>
            </View>
            <View style={styles.contactInfoCard}>
              <Icon name="shield-account-outline" size={26} color="#8C5CF6" />
              <View style={styles.wishlistBody}>
                <AppText style={styles.wishlistItemTitle} weight="800">
                  {parent.emergency_contact?.name || 'Not listed'}
                </AppText>
                <AppText style={styles.wishlistPrice}>
                  {parent.emergency_contact?.phone || 'No phone number'}
                </AppText>
              </View>
            </View>

            <View style={styles.wishlistHeader}>
              <AppText style={styles.wishlistTitle} weight="800">
                Authorized Pickups
              </AppText>
            </View>
            {parent.authorized_pickups.map(person => (
              <View key={`${person.name}-${person.phone}`} style={styles.contactInfoCard}>
                <Icon name="account-check-outline" size={26} color="#32A86B" />
                <View style={styles.wishlistBody}>
                  <AppText style={styles.wishlistItemTitle} weight="800">
                    {person.name}
                  </AppText>
                  <AppText style={styles.wishlistPrice}>{person.phone}</AppText>
                </View>
              </View>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const ParentConversationCard = ({kid, summary, onPress}) => {
  const photoUri = getKidPhoto(kid);
  const lastMessage = summary?.lastMessage;
  const unreadCount = summary?.unreadCount || 0;

  return (
    <Pressable
      onPress={onPress}
      style={({pressed}) => [
        styles.conversationCard,
        shadows.card,
        pressed && styles.conversationCardPressed,
      ]}>
      <View style={styles.conversationAvatarWrap}>
        <View style={styles.conversationAvatar}>
          {photoUri ? (
            <Image source={{uri: photoUri}} style={styles.conversationAvatarImage} />
          ) : (
            <AppText style={styles.conversationAvatarLetter} weight="800">
              {(kid?.name || '?').slice(0, 1).toUpperCase()}
            </AppText>
          )}
        </View>
        <View style={styles.onlineDot} />
      </View>

      <View style={styles.conversationBody}>
        <AppText style={styles.conversationName} weight="800" numberOfLines={1}>
          {kid.name}
        </AppText>
        <AppText style={styles.conversationClass} numberOfLines={1}>
          {kid?.classroom || 'Classroom'}
        </AppText>
        <AppText style={styles.conversationPreview} numberOfLines={1}>
          {lastMessage
            ? `${lastMessage?.sender_name || lastMessage?.teacher_name || 'Teacher'}: ${getMessageBody(lastMessage)}`
            : 'Start a conversation with the classroom.'}
        </AppText>
      </View>

      <View style={styles.conversationMeta}>
        <AppText style={styles.conversationTime} numberOfLines={1}>
          {formatConversationDate(lastMessage?.created_at || lastMessage?.timestamp)}
        </AppText>
        {unreadCount ? (
          <View style={styles.unreadBadge}>
            <AppText style={styles.unreadBadgeText} weight="800">
              {unreadCount}
            </AppText>
          </View>
        ) : null}
        <Icon name="chevron-right" size={30} color="#8A89A6" />
      </View>
    </Pressable>
  );
};

const InboxScreen = ({navigation, route}) => {
  const {
    appSettings,
    kids,
    role,
    user,
    activeStaffRoom,
    markMessagesSeen,
    refreshInboxStatus,
  } = useAuth();
  const isParent = role === 'parent';
  const messageKids = useMemo(
    () =>
      role === 'teacher' && activeStaffRoom
        ? kids.filter(kid => getKidRoomName(kid) === activeStaffRoom)
        : kids,
    [activeStaffRoom, kids, role],
  );
  const [selectedKidId, setSelectedKidId] = useState(
    route?.params?.kidId || null,
  );
  const [conversationSummaries, setConversationSummaries] = useState({});
  const [summariesLoading, setSummariesLoading] = useState(true);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [messageBody, setMessageBody] = useState('');
  const [replyMessage, setReplyMessage] = useState(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [selectedGuardianIndex, setSelectedGuardianIndex] = useState(0);
  const [threadSearchOpen, setThreadSearchOpen] = useState(false);
  const [threadSearchQuery, setThreadSearchQuery] = useState('');
  const [threadSearchResultIndex, setThreadSearchResultIndex] = useState(0);
  const listRef = useRef(null);
  const composerRef = useRef(null);

  const selectedKid = useMemo(() => {
    if (!selectedKidId) {
      return null;
    }
    return messageKids.find(kid => kid.id === selectedKidId) || null;
  }, [messageKids, selectedKidId]);

  const teacherProfile = useMemo(
    () => getTeacherProfile(selectedKid),
    [selectedKid],
  );
  const parentProfiles = useMemo(
    () => getParentProfiles(selectedKid),
    [selectedKid],
  );
  const parentProfile = parentProfiles[selectedGuardianIndex] || parentProfiles[0];
  const chatProfile = isParent ? teacherProfile : parentProfile;

  const threadSearchResults = useMemo(() => {
    const query = threadSearchQuery.trim().toLowerCase();
    if (!query) {
      return [];
    }

    return messages.reduce((matches, message, index) => {
      if (getMessageBody(message).toLowerCase().includes(query)) {
        matches.push(index);
      }
      return matches;
    }, []);
  }, [messages, threadSearchQuery]);

  const activeThreadSearchMessageIndex =
    threadSearchResults[threadSearchResultIndex] ?? null;

  useEffect(() => {
    if (!navigation?.setOptions) {
      return undefined;
    }

    navigation.setOptions({
      tabBarStyle: selectedKidId ? {display: 'none'} : undefined,
    });

    return () => {
      navigation.setOptions({tabBarStyle: undefined});
    };
  }, [navigation, selectedKidId]);

  useEffect(() => {
    const loadConversationSummaries = async () => {
      if (!messageKids.length) {
        setSummariesLoading(false);
        return;
      }

      setSummariesLoading(true);
      try {
        const entries = await Promise.all(
          messageKids.map(async kid => {
            const response = await getMessages(kid.id);
            const nextMessages = response?.messages || response || [];
            const sorted = [...nextMessages].sort(
              (a, b) =>
                new Date(a.created_at || a.timestamp || 0) -
                new Date(b.created_at || b.timestamp || 0),
            );
            const unreadCount = sorted.filter(
              message => !message?.is_mine && message?.sender_id !== user?.id,
            ).length;
            return [
              kid.id,
              {
                messages: sorted,
                lastMessage: sorted[sorted.length - 1],
                unreadCount,
              },
            ];
          }),
        );
        setConversationSummaries(Object.fromEntries(entries));
      } catch (error) {
        Alert.alert('Could not load messages', error.message);
      } finally {
        setSummariesLoading(false);
      }
    };

    loadConversationSummaries();
  }, [messageKids, user?.id]);

  useEffect(() => {
    if (
      role === 'teacher' &&
      selectedKidId &&
      !messageKids.some(kid => kid.id === selectedKidId)
    ) {
      Keyboard.dismiss();
      setSelectedKidId(null);
      setMessages([]);
      setMessageBody('');
      setReplyMessage(null);
      setSelectedGuardianIndex(0);
      setThreadSearchOpen(false);
      setThreadSearchQuery('');
      setThreadSearchResultIndex(0);
    }
  }, [messageKids, role, selectedKidId]);

  useEffect(() => {
    const loadMessages = async () => {
      if (!selectedKid?.id) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const response = await getMessages(selectedKid.id);
        const nextMessages = response?.messages || response || [];
        setMessages(nextMessages);
        await markMessagesSeen(nextMessages);
        setConversationSummaries(current => {
          const previous = current[selectedKid.id] || {};
          return {
            ...current,
            [selectedKid.id]: {
              ...previous,
              messages: nextMessages,
              lastMessage: nextMessages[nextMessages.length - 1],
              unreadCount: 0,
            },
          };
        });
        await refreshInboxStatus();
      } catch (error) {
        Alert.alert('Could not load messages', error.message);
      } finally {
        setLoading(false);
      }
    };

    loadMessages();
  }, [selectedKid?.id, markMessagesSeen, refreshInboxStatus]);

  const onSend = async () => {
    const trimmed = messageBody.trim();
    if (!trimmed || !selectedKid?.id) {
      return;
    }

    setSending(true);
    const tempId = `local-${Date.now()}`;
    const optimisticMessage = {
      id: tempId,
      kid_id: selectedKid.id,
      sender_id: user?.id,
      body: trimmed,
      created_at: new Date().toISOString(),
      is_mine: true,
      delivery_status: 'sent',
      reply_to: replyMessage
        ? {
            id: replyMessage.id,
            sender_name: replyMessage.sender_name || replyMessage.teacher_name || 'Parent',
            body: getMessageBody(replyMessage),
          }
        : undefined,
    };
    setMessages(current => [...current, optimisticMessage]);
    try {
      const created = await sendMessage({
        kid_id: selectedKid.id,
        body: trimmed,
        message: trimmed,
        reply_to_id: replyMessage?.id,
        reply_to: optimisticMessage.reply_to,
      });
      const nextMessage = created?.message || created;
      setMessages(current =>
        current.map(item =>
          item.id === tempId
            ? {
                ...optimisticMessage,
                ...nextMessage,
                reply_to: nextMessage.reply_to || optimisticMessage.reply_to,
                delivery_status: nextMessage.delivery_status || 'delivered',
              }
            : item,
        ),
      );
      setConversationSummaries(current => {
        const previous = current[selectedKid.id] || {};
        return {
          ...current,
          [selectedKid.id]: {
            ...previous,
            messages: [...(previous.messages || []), nextMessage],
            lastMessage: nextMessage,
          },
        };
      });
      setMessageBody('');
      setReplyMessage(null);
      Keyboard.dismiss();
      requestAnimationFrame(() => listRef.current?.scrollToEnd({animated: true}));
    } catch (error) {
      setMessages(current => current.filter(item => item.id !== tempId));
      Alert.alert('Message not sent', error.message);
    } finally {
      setSending(false);
    }
  };

  const onReply = message => {
    setReplyMessage(message);
    requestAnimationFrame(() => composerRef.current?.focus());
  };

  const openConversation = kidId => {
    setSelectedGuardianIndex(0);
    setSelectedKidId(kidId);
  };

  const closeConversation = () => {
    Keyboard.dismiss();
    setSelectedKidId(null);
    setMessages([]);
    setMessageBody('');
    setReplyMessage(null);
    setSelectedGuardianIndex(0);
    setThreadSearchOpen(false);
    setThreadSearchQuery('');
    setThreadSearchResultIndex(0);
  };

  const toggleThreadSearch = () => {
    Keyboard.dismiss();
    setThreadSearchOpen(current => {
      const next = !current;
      if (!next) {
        setThreadSearchQuery('');
        setThreadSearchResultIndex(0);
      }
      return next;
    });
  };

  const jumpThreadSearch = direction => {
    if (!threadSearchResults.length) {
      return;
    }

    setThreadSearchResultIndex(current => {
      if (direction === 'next') {
        return (current + 1) % threadSearchResults.length;
      }
      return (current - 1 + threadSearchResults.length) % threadSearchResults.length;
    });
  };

  useEffect(() => {
    setThreadSearchResultIndex(0);
  }, [threadSearchQuery]);

  useEffect(() => {
    if (
      !threadSearchOpen ||
      activeThreadSearchMessageIndex === null ||
      !listRef.current
    ) {
      return;
    }

    requestAnimationFrame(() => {
      listRef.current?.scrollToIndex({
        index: activeThreadSearchMessageIndex,
        animated: true,
        viewPosition: 0.5,
      });
    });
  }, [activeThreadSearchMessageIndex, threadSearchOpen]);

  if (!selectedKidId) {
    return (
      <Screen contentStyle={styles.parentContent}>
        <FlatList
          data={messageKids}
          keyExtractor={item => String(item.id)}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.conversationList}
          ListHeaderComponent={
            <View style={styles.messagesHeader}>
              <View style={styles.messagesTitleRow}>
                <View>
                  <AppText style={styles.messagesTitle} weight="800">
                    Messages
                  </AppText>
                  <AppText style={styles.messagesSubtitle}>
                    {isParent
                      ? 'Chat with your children’s teachers'
                      : 'Chat with families from your classroom'}
                  </AppText>
                </View>
              </View>

            </View>
          }
          renderItem={({item}) => (
            <ParentConversationCard
              kid={item}
              summary={conversationSummaries[item.id]}
              onPress={() => openConversation(item.id)}
            />
          )}
          ListEmptyComponent={
            summariesLoading ? (
              <MessagesSkeleton />
            ) : (
              <EmptyState
                icon="chat-processing-outline"
                title="No messages found"
                subtitle="Try another search or check back after the classroom sends an update."
              />
            )
          }
        />
      </Screen>
    );
  }

  return (
    <Screen contentStyle={styles.content} keyboard>
      <View style={styles.chatHeader}>
        <Pressable onPress={closeConversation} style={styles.backButton}>
          <Icon name="chevron-left" size={30} color="#17184C" />
        </Pressable>
        <Pressable
          onPress={() => setProfileOpen(true)}
          style={styles.teacherHeaderButton}>
          {isParent ? (
            <Image source={{uri: chatProfile.photo_url}} style={styles.chatTeacherPhoto} />
          ) : (
            <GuardianAvatarStack guardians={parentProfiles} />
          )}
          <View style={styles.chatHeaderText}>
            <AppText style={styles.chatTitle} weight="800" numberOfLines={1}>
              {isParent
                ? chatProfile.name
                : parentProfiles.length > 1
                  ? `${parentProfiles.length} Parents`
                  : chatProfile.name}
            </AppText>
            <AppText style={styles.chatSubtitle} numberOfLines={1}>
              {isParent
                ? `${teacherProfile.room} · ${selectedKid?.name}`
                : `Parent · ${selectedKid?.name}`}
            </AppText>
          </View>
        </Pressable>
        <Pressable
          onPress={() => setProfileOpen(true)}
          style={styles.headerIconButton}>
          <Icon name="information-outline" size={24} color="#8C5CF6" />
        </Pressable>
        <Pressable onPress={toggleThreadSearch} style={styles.headerIconButton}>
          <Icon
            name={threadSearchOpen ? 'magnify-close' : 'magnify'}
            size={24}
            color="#8C5CF6"
          />
        </Pressable>
      </View>

      {threadSearchOpen ? (
        <View style={styles.threadSearchBar}>
          <Icon name="magnify" size={22} color="#091044" />
          <TextInput
            value={threadSearchQuery}
            onChangeText={setThreadSearchQuery}
            placeholder="Search chat"
            placeholderTextColor="#AAA8C4"
            style={styles.threadSearchInput}
            autoFocus
          />
          <AppText style={styles.threadSearchCount} weight="700">
            {threadSearchQuery.trim()
              ? `${threadSearchResults.length ? threadSearchResultIndex + 1 : 0}/${threadSearchResults.length}`
              : '0/0'}
          </AppText>
          <Pressable
            onPress={() => jumpThreadSearch('previous')}
            disabled={!threadSearchResults.length}
            style={styles.threadSearchButton}>
            <Icon
              name="chevron-up"
              size={24}
              color={threadSearchResults.length ? '#091044' : '#BBB8CC'}
            />
          </Pressable>
          <Pressable
            onPress={() => jumpThreadSearch('next')}
            disabled={!threadSearchResults.length}
            style={styles.threadSearchButton}>
            <Icon
              name="chevron-down"
              size={24}
              color={threadSearchResults.length ? '#091044' : '#BBB8CC'}
            />
          </Pressable>
        </View>
      ) : null}

      {!selectedKid ? (
        <EmptyState
          icon="inbox-outline"
          title="No conversations yet"
          subtitle="Once a child is linked, messages will appear here."
        />
      ) : loading ? (
        <MessagesSkeleton />
      ) : (
        <View style={styles.chatWrap}>
          {messages.length ? (
            <FlatList
              ref={listRef}
              data={messages}
              keyExtractor={item => String(item.id)}
              keyboardDismissMode="on-drag"
              keyboardShouldPersistTaps="handled"
              onScrollToIndexFailed={info => {
                setTimeout(() => {
                  listRef.current?.scrollToIndex({
                    index: info.index,
                    animated: true,
                    viewPosition: 0.5,
                  });
                }, 250);
              }}
              renderItem={({item, index}) => (
                <MessageBubble
                  message={item}
                  isMine={item?.sender_id === user?.id || item?.is_mine}
                  showReadReceipts={appSettings.show_read_receipts}
                  highlighted={index === activeThreadSearchMessageIndex}
                  onReply={onReply}
                />
              )}
              contentContainerStyle={styles.messageList}
              showsVerticalScrollIndicator={false}
            />
          ) : (
            <Pressable onPress={Keyboard.dismiss} style={styles.emptyThread}>
              <EmptyState
                icon="chat-processing-outline"
                title="No messages yet"
                subtitle={`Start the conversation for ${selectedKid.name} when you're ready.`}
              />
            </Pressable>
          )}

          {replyMessage ? (
            <View style={[styles.replyPreview, shadows.card]}>
              <View style={styles.replyPreviewBar} />
              <View style={styles.replyPreviewBody}>
                <AppText style={styles.replyPreviewLabel} weight="800">
                  Replying to message
                </AppText>
                <AppText style={styles.replyPreviewText} numberOfLines={2}>
                  {getMessageBody(replyMessage)}
                </AppText>
              </View>
              <Pressable
                onPress={() => setReplyMessage(null)}
                style={styles.replyPreviewClose}>
                <Icon name="close" size={20} color="#77769A" />
              </Pressable>
            </View>
          ) : null}

          <View style={[styles.composer, shadows.card]}>
            <TextInput
              ref={composerRef}
              value={messageBody}
              onChangeText={setMessageBody}
              placeholder={`Message about ${selectedKid.name}...`}
              placeholderTextColor={colors.textSecondary}
              style={styles.composerInput}
              multiline
              blurOnSubmit={false}
              returnKeyType="default"
              textAlignVertical="center"
            />
            <Pressable
              onPress={onSend}
              disabled={sending || !messageBody.trim()}
              style={({pressed}) => [
                styles.sendButton,
                (!messageBody.trim() || sending) && styles.sendButtonDisabled,
                pressed && styles.sendButtonPressed,
              ]}>
              <Icon name="send" size={22} color="#FFFFFF" />
            </Pressable>
          </View>
        </View>
      )}

      <TeacherProfileModal
        visible={isParent && profileOpen}
        teacher={teacherProfile}
        onClose={() => setProfileOpen(false)}
      />
      <ParentContactProfileModal
        visible={!isParent && profileOpen}
        guardians={parentProfiles}
        selectedIndex={selectedGuardianIndex}
        onSelect={setSelectedGuardianIndex}
        kid={selectedKid}
        onClose={() => setProfileOpen(false)}
      />
    </Screen>
  );
};

const styles = StyleSheet.create({
  parentContent: {
    flex: 1,
    paddingHorizontal: 18,
    paddingBottom: 124,
  },
  conversationList: {
    paddingBottom: 126,
  },
  messagesHeader: {
    paddingTop: 18,
    paddingBottom: 18,
  },
  messagesTitleRow: {
    minHeight: 92,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  messagesTitle: {
    fontSize: 34,
    lineHeight: 40,
    color: '#091044',
    marginBottom: 8,
  },
  messagesSubtitle: {
    fontSize: 17,
    lineHeight: 24,
    color: '#77769A',
  },
  searchBox: {
    minHeight: 72,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#E6E4F2',
    backgroundColor: 'rgba(255, 255, 255, 0.72)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 22,
    marginTop: 4,
  },
  searchInput: {
    flex: 1,
    minHeight: 56,
    marginLeft: 14,
    color: '#091044',
    fontSize: 18,
    fontWeight: '600',
  },
  conversationCard: {
    minHeight: 132,
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    marginBottom: 16,
    paddingHorizontal: 18,
    paddingVertical: 18,
    flexDirection: 'row',
    alignItems: 'center',
  },
  conversationCardPressed: {
    transform: [{scale: 0.99}],
  },
  conversationAvatarWrap: {
    position: 'relative',
    width: 82,
    height: 82,
    marginRight: 18,
  },
  conversationAvatar: {
    width: 78,
    height: 78,
    borderRadius: 39,
    backgroundColor: colors.lavender,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  conversationAvatarImage: {
    width: '100%',
    height: '100%',
  },
  conversationAvatarLetter: {
    fontSize: 28,
    color: '#091044',
  },
  onlineDot: {
    position: 'absolute',
    right: 0,
    bottom: 4,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#43C96E',
    borderWidth: 4,
    borderColor: '#FFFFFF',
  },
  conversationBody: {
    flex: 1,
    minWidth: 0,
  },
  conversationName: {
    fontSize: 20,
    lineHeight: 26,
    color: '#091044',
    marginBottom: 8,
  },
  conversationClass: {
    fontSize: 16,
    lineHeight: 22,
    color: '#77769A',
    marginBottom: 8,
  },
  conversationPreview: {
    fontSize: 15,
    lineHeight: 21,
    color: '#77769A',
  },
  conversationMeta: {
    width: 76,
    minHeight: 88,
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginLeft: 10,
  },
  conversationTime: {
    fontSize: 14,
    color: '#77769A',
    marginTop: 4,
  },
  unreadBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#8C5CF6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  unreadBadgeText: {
    color: '#FFFFFF',
    fontSize: 16,
  },
  chatHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 12,
    paddingBottom: spacing.md,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  teacherHeaderButton: {
    flex: 1,
    minHeight: 64,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
  },
  chatTeacherPhoto: {
    width: 46,
    height: 46,
    borderRadius: 23,
    marginRight: spacing.sm,
    backgroundColor: colors.lavender,
  },
  guardianStack: {
    width: 92,
    height: 48,
    marginRight: spacing.sm,
    position: 'relative',
  },
  guardianStackPhoto: {
    position: 'absolute',
    top: 1,
    marginRight: 0,
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  guardianOverflow: {
    position: 'absolute',
    top: 6,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#8C5CF6',
    borderWidth: 3,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  guardianOverflowText: {
    color: '#FFFFFF',
    fontSize: 12,
  },
  headerIconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: spacing.xs,
  },
  chatHeaderText: {
    flex: 1,
  },
  chatTitle: {
    fontSize: 25,
    color: '#091044',
  },
  chatSubtitle: {
    fontSize: 15,
    color: '#77769A',
    marginTop: 2,
  },
  threadSearchBar: {
    minHeight: 52,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    marginBottom: spacing.sm,
    gap: 8,
  },
  threadSearchInput: {
    flex: 1,
    minHeight: 44,
    color: '#091044',
    fontSize: 16,
    fontWeight: '600',
  },
  threadSearchCount: {
    minWidth: 44,
    textAlign: 'right',
    fontSize: 13,
    color: '#77769A',
  },
  threadSearchButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F4F2FB',
  },
  profileOverlay: {
    flex: 1,
    backgroundColor: 'rgba(9, 16, 68, 0.28)',
    justifyContent: 'flex-end',
  },
  profileSheet: {
    maxHeight: '88%',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xl,
  },
  profileCloseButton: {
    position: 'absolute',
    top: 18,
    right: 18,
    zIndex: 2,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F4F2FB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  teacherHero: {
    alignItems: 'center',
    paddingTop: spacing.md,
    paddingHorizontal: spacing.md,
  },
  teacherPhoto: {
    width: 112,
    height: 112,
    borderRadius: 56,
    backgroundColor: colors.lavender,
    marginBottom: spacing.md,
  },
  teacherName: {
    fontSize: 28,
    color: '#091044',
    marginBottom: spacing.sm,
  },
  teacherBio: {
    fontSize: 16,
    lineHeight: 24,
    textAlign: 'center',
    color: '#77769A',
  },
  teacherInfoGrid: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
  teacherInfoPill: {
    flex: 1,
    minHeight: 78,
    borderRadius: 18,
    backgroundColor: '#F7F3FF',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  teacherInfoLabel: {
    fontSize: 12,
    color: '#77769A',
    marginBottom: 3,
  },
  teacherInfoValue: {
    fontSize: 14,
    color: '#091044',
  },
  guardianPicker: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingRight: 46,
    paddingBottom: spacing.md,
  },
  guardianPickerItem: {
    width: 86,
    alignItems: 'center',
    borderRadius: 18,
    paddingVertical: spacing.xs,
    backgroundColor: '#FAFAFF',
    borderWidth: 1,
    borderColor: '#EEEAF8',
  },
  guardianPickerItemActive: {
    backgroundColor: '#F2EDFF',
    borderColor: '#8C5CF6',
  },
  guardianPickerPhoto: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.lavender,
    marginBottom: 6,
  },
  guardianPickerName: {
    maxWidth: 70,
    fontSize: 12,
    color: '#091044',
  },
  contactActionRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
  contactAction: {
    flex: 1,
    minHeight: 72,
    borderRadius: 18,
    backgroundColor: '#F7F3FF',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  contactActionText: {
    fontSize: 13,
    color: '#8C5CF6',
  },
  contactInfoCard: {
    minHeight: 76,
    borderRadius: 18,
    backgroundColor: '#FAFAFF',
    borderWidth: 1,
    borderColor: '#EEEAF8',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.sm,
  },
  wishlistHeader: {
    marginTop: spacing.xl,
    marginBottom: spacing.md,
  },
  wishlistTitle: {
    fontSize: 22,
    color: '#091044',
    marginBottom: 4,
  },
  wishlistSubtitle: {
    fontSize: 14,
    lineHeight: 21,
    color: '#77769A',
  },
  wishlistItem: {
    minHeight: 82,
    borderRadius: 18,
    backgroundColor: '#FAFAFF',
    borderWidth: 1,
    borderColor: '#EEEAF8',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    marginBottom: spacing.sm,
  },
  wishlistItemBought: {
    backgroundColor: '#EFFBF4',
    borderColor: '#BDEBCF',
  },
  wishlistIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  wishlistBody: {
    flex: 1,
    minWidth: 0,
  },
  wishlistItemTitle: {
    fontSize: 16,
    lineHeight: 22,
    color: '#091044',
  },
  wishlistPrice: {
    fontSize: 14,
    color: '#77769A',
    marginTop: 3,
  },
  wishlistAction: {
    minWidth: 66,
    minHeight: 38,
    borderRadius: 19,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
    marginLeft: spacing.sm,
  },
  wishlistActionText: {
    fontSize: 14,
    color: '#8C5CF6',
  },
  wishlistBoughtText: {
    color: '#208653',
  },
  content: {
    flex: 1,
  },
  kidSelector: {
    paddingBottom: spacing.md,
    gap: spacing.sm,
  },
  avatarRow: {
    paddingTop: spacing.xs,
    paddingBottom: spacing.md,
  },
  avatarItem: {
    width: 84,
    alignItems: 'center',
    marginRight: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.lg,
  },
  avatarItemActive: {
    backgroundColor: colors.mint,
  },
  avatarPressed: {
    transform: [{scale: 0.98}],
  },
  avatarCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.lavender,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    overflow: 'hidden',
  },
  avatarCircleActive: {
    borderWidth: 3,
    borderColor: colors.primary,
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  avatarLetter: {
    fontSize: 24,
    color: colors.textPrimary,
  },
  avatarName: {
    fontSize: 13,
    textAlign: 'center',
    maxWidth: 76,
  },
  kidChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    marginRight: spacing.sm,
  },
  kidChipActive: {
    backgroundColor: colors.primary,
  },
  chatWrap: {
    flex: 1,
  },
  messageList: {
    paddingBottom: spacing.md,
    flexGrow: 1,
  },
  emptyThread: {
    flex: 1,
    justifyContent: 'center',
  },
  replyPreview: {
    minHeight: 68,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginTop: spacing.sm,
  },
  replyPreviewBar: {
    width: 4,
    alignSelf: 'stretch',
    borderRadius: 99,
    backgroundColor: '#8C5CF6',
    marginRight: spacing.sm,
  },
  replyPreviewBody: {
    flex: 1,
    minWidth: 0,
  },
  replyPreviewLabel: {
    fontSize: 13,
    color: '#8C5CF6',
    marginBottom: 3,
  },
  replyPreviewText: {
    fontSize: 14,
    lineHeight: 20,
    color: '#6E6E96',
  },
  replyPreviewClose: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#F4F2FB',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: spacing.sm,
  },
  composer: {
    backgroundColor: colors.surface,
    borderRadius: 28,
    paddingHorizontal: 8,
    paddingVertical: 7,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    marginTop: spacing.sm,
  },
  composerInput: {
    flex: 1,
    minHeight: 44,
    maxHeight: 118,
    paddingHorizontal: spacing.md,
    paddingTop: 11,
    paddingBottom: 10,
    color: colors.textPrimary,
    fontSize: 16,
    lineHeight: 22,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#8C5CF6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: '#C9C2E8',
  },
  sendButtonPressed: {
    transform: [{scale: 0.96}],
  },
  skeletonCard: {
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: radius.lg,
    marginBottom: spacing.md,
  },
  skeletonLineLg: {
    width: '60%',
    height: 15,
    marginBottom: spacing.sm,
  },
  skeletonLineSm: {
    width: '85%',
    height: 12,
  },
});

export default InboxScreen;
