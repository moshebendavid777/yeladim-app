import React, {useMemo, useState} from 'react';
import {
  Alert,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import {MaterialCommunityIcons as Icon} from '@expo/vector-icons';
import Screen from '../components/Screen';
import AppButton from '../components/AppButton';
import AppText from '../components/AppText';
import {useAuth} from '../context/AuthContext';
import {getAdminRoomsFromKids} from '../utils/adminData';
import {colors, shadows, spacing} from '../theme';

const emptyRoom = () => ({
  id: `room-${Date.now()}`,
  name: '',
  bio: '',
  teacher_name: '',
  photo_url: '',
  amazon_wishlist_url: '',
  kids: [],
});

const AdminRoomsScreen = () => {
  const {kids, user, updateParentProfile} = useAuth();
  const [roomEditorOpen, setRoomEditorOpen] = useState(false);
  const [roomDraft, setRoomDraft] = useState(emptyRoom());

  const rooms = useMemo(() => {
    const roomMap = new Map();
    getAdminRoomsFromKids(kids).forEach(room => roomMap.set(room.name, room));
    (user?.admin_rooms || []).forEach(room => {
      const existing = roomMap.get(room.name);
      roomMap.set(room.name, {
        ...existing,
        ...room,
        kids: existing?.kids || room.kids || [],
      });
    });
    return Array.from(roomMap.values()).sort((a, b) =>
      a.name.localeCompare(b.name),
    );
  }, [kids, user?.admin_rooms]);

  const openCreateRoom = () => {
    setRoomDraft(emptyRoom());
    setRoomEditorOpen(true);
  };

  const openEditRoom = room => {
    setRoomDraft({
      ...emptyRoom(),
      ...room,
      id: room.id || room.name,
    });
    setRoomEditorOpen(true);
  };

  const chooseRoomPhoto = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission required', 'Photo library access is needed to update the room photo.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.9,
    });

    if (!result.canceled && result.assets?.[0]?.uri) {
      setRoomDraft(current => ({...current, photo_url: result.assets[0].uri}));
    }
  };

  const saveRoom = async () => {
    const roomName = roomDraft.name.trim();
    if (!roomName) {
      Alert.alert('Room name required', 'Add a room name before saving.');
      return;
    }

    const savedRooms = user?.admin_rooms || [];
    const nextRoom = {
      ...roomDraft,
      id: roomDraft.id || roomName,
      name: roomName,
    };
    const nextRooms = [
      ...savedRooms.filter(room => room.id !== nextRoom.id && room.name !== nextRoom.name),
      nextRoom,
    ];
    await updateParentProfile({admin_rooms: nextRooms});
    setRoomEditorOpen(false);
    Alert.alert('Room saved', `${roomName} is ready in the admin room list.`);
  };

  return (
    <Screen contentStyle={styles.content}>
      <View style={styles.header}>
        <View>
          <AppText style={styles.title} weight="800">Rooms</AppText>
          <AppText style={styles.subtitle}>Create rooms and edit their family-facing profiles.</AppText>
        </View>
        <Pressable onPress={openCreateRoom} style={styles.iconButton}>
          <Icon name="plus" size={26} color="#8C5CF6" />
        </Pressable>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.listContent}>
        {rooms.map(room => (
          <Pressable
            key={room.id || room.name}
            onPress={() => openEditRoom(room)}
            style={({pressed}) => [
              styles.card,
              shadows.card,
              pressed && styles.pressed,
            ]}>
            <View style={styles.iconBox}>
              {room.photo_url ? (
                <Image source={{uri: room.photo_url}} style={styles.roomPhoto} />
              ) : (
                <Icon name="door-open" size={24} color="#8C5CF6" />
              )}
            </View>
            <View style={styles.cardBody}>
              <AppText style={styles.cardTitle} weight="800">{room.name}</AppText>
              <AppText style={styles.cardSubtitle}>
                {room.kids?.length || 0} children
                {room.teacher_name ? ` · ${room.teacher_name}` : ''}
              </AppText>
            </View>
            <Icon name="pencil-outline" size={22} color="#8A89A6" />
          </Pressable>
        ))}
      </ScrollView>

      <Modal visible={roomEditorOpen} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <AppText style={styles.modalTitle} weight="800">
                {roomDraft.id?.startsWith('room-') ? 'Add Room' : 'Edit Room'}
              </AppText>
              <Pressable onPress={() => setRoomEditorOpen(false)} style={styles.closeButton}>
                <Icon name="close" size={24} color="#091044" />
              </Pressable>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Pressable onPress={chooseRoomPhoto} style={styles.photoPicker}>
                {roomDraft.photo_url ? (
                  <Image source={{uri: roomDraft.photo_url}} style={styles.photoPickerImage} />
                ) : (
                  <Icon name="camera-plus-outline" size={28} color="#8C5CF6" />
                )}
                <View style={styles.cameraBadge}>
                  <Icon name="camera" size={18} color="#FFFFFF" />
                </View>
              </Pressable>

              <View style={styles.fieldGroup}>
                <AppText style={styles.fieldLabel} weight="700">Room name</AppText>
                <TextInput
                  value={roomDraft.name}
                  onChangeText={name => setRoomDraft(current => ({...current, name}))}
                  placeholder="Blue Room"
                  placeholderTextColor="#8A89A6"
                  style={styles.input}
                />
              </View>
              <View style={styles.fieldGroup}>
                <AppText style={styles.fieldLabel} weight="700">Teacher name</AppText>
                <TextInput
                  value={roomDraft.teacher_name}
                  onChangeText={teacher_name =>
                    setRoomDraft(current => ({...current, teacher_name}))
                  }
                  placeholder="Teacher families will see"
                  placeholderTextColor="#8A89A6"
                  style={styles.input}
                />
              </View>
              <View style={styles.fieldGroup}>
                <AppText style={styles.fieldLabel} weight="700">Bio</AppText>
                <TextInput
                  value={roomDraft.bio}
                  onChangeText={bio => setRoomDraft(current => ({...current, bio}))}
                  placeholder="A short room intro"
                  placeholderTextColor="#8A89A6"
                  multiline
                  style={[styles.input, styles.bioInput]}
                />
              </View>
              <View style={styles.fieldGroup}>
                <AppText style={styles.fieldLabel} weight="700">Amazon wishlist URL</AppText>
                <TextInput
                  value={roomDraft.amazon_wishlist_url}
                  onChangeText={amazon_wishlist_url =>
                    setRoomDraft(current => ({...current, amazon_wishlist_url}))
                  }
                  placeholder="https://www.amazon.com/hz/wishlist/..."
                  placeholderTextColor="#8A89A6"
                  autoCapitalize="none"
                  keyboardType="url"
                  style={styles.input}
                />
              </View>
              <AppButton label="Save Room" onPress={saveRoom} />
            </ScrollView>
          </View>
        </View>
      </Modal>
    </Screen>
  );
};

const styles = StyleSheet.create({
  content: {
    paddingBottom: 130,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  title: {
    fontSize: 34,
    color: '#17184C',
  },
  subtitle: {
    maxWidth: 270,
    fontSize: 15,
    lineHeight: 22,
    color: '#6E6E96',
  },
  iconButton: {
    width: 52,
    height: 52,
    borderRadius: 18,
    backgroundColor: '#F2EDFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  listContent: {
    paddingBottom: 150,
  },
  card: {
    minHeight: 88,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  pressed: {
    transform: [{scale: 0.99}],
  },
  iconBox: {
    width: 58,
    height: 58,
    borderRadius: 20,
    backgroundColor: '#F2EDFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
    overflow: 'hidden',
  },
  roomPhoto: {
    width: '100%',
    height: '100%',
  },
  cardBody: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 18,
    color: '#17184C',
    marginBottom: 4,
  },
  cardSubtitle: {
    color: '#6E6E96',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(23, 24, 76, 0.28)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    maxHeight: '90%',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    backgroundColor: '#FFFDFB',
    padding: spacing.lg,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  modalTitle: {
    fontSize: 24,
    color: '#17184C',
  },
  closeButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: '#F2EDFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoPicker: {
    width: 112,
    height: 112,
    borderRadius: 32,
    backgroundColor: colors.lavender,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: spacing.lg,
    borderWidth: 4,
    borderColor: '#FFFFFF',
  },
  photoPickerImage: {
    width: '100%',
    height: '100%',
    borderRadius: 28,
  },
  cameraBadge: {
    position: 'absolute',
    right: -4,
    bottom: -4,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#8C5CF6',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  fieldGroup: {
    marginBottom: spacing.md,
  },
  fieldLabel: {
    fontSize: 14,
    color: '#17184C',
    marginBottom: 6,
  },
  input: {
    minHeight: 54,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E7E3F7',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: spacing.md,
    color: '#17184C',
    fontSize: 16,
  },
  bioInput: {
    minHeight: 106,
    paddingTop: spacing.md,
    textAlignVertical: 'top',
  },
});

export default AdminRoomsScreen;
