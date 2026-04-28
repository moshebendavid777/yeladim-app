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

const demoTeachers = [
  {id: 'teacher-1', name: 'Demo Teacher', room: 'Blue Room', title: 'Lead Teacher'},
  {id: 'teacher-2', name: 'Lead Teacher', room: 'Sun Room', title: 'Assistant Teacher'},
];

const emptyTeacher = () => ({
  id: `teacher-${Date.now()}`,
  name: '',
  title: 'Teacher',
  email: '',
  phone: '',
  room: '',
  bio: '',
  photo_url: '',
});

const AdminTeachersScreen = () => {
  const {kids, user, updateParentProfile} = useAuth();
  const [teacherEditorOpen, setTeacherEditorOpen] = useState(false);
  const [teacherDraft, setTeacherDraft] = useState(emptyTeacher());

  const rooms = useMemo(() => getAdminRoomsFromKids(kids), [kids]);
  const teachers = useMemo(() => {
    const savedTeachers = user?.admin_teachers || [];
    return savedTeachers.length ? savedTeachers : demoTeachers;
  }, [user?.admin_teachers]);

  const openCreateTeacher = () => {
    setTeacherDraft({
      ...emptyTeacher(),
      room: rooms[0]?.name || '',
    });
    setTeacherEditorOpen(true);
  };

  const openEditTeacher = teacher => {
    setTeacherDraft({
      ...emptyTeacher(),
      ...teacher,
      id: teacher.id || teacher.email || teacher.name,
    });
    setTeacherEditorOpen(true);
  };

  const chooseTeacherPhoto = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission required', 'Photo library access is needed to update the teacher photo.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.9,
    });

    if (!result.canceled && result.assets?.[0]?.uri) {
      setTeacherDraft(current => ({...current, photo_url: result.assets[0].uri}));
    }
  };

  const saveTeacher = async () => {
    const teacherName = teacherDraft.name.trim();
    if (!teacherName) {
      Alert.alert('Teacher name required', 'Add a teacher name before saving.');
      return;
    }

    const savedTeachers = user?.admin_teachers || [];
    const nextTeacher = {
      ...teacherDraft,
      id: teacherDraft.id || teacherDraft.email || teacherName,
      name: teacherName,
    };
    const nextTeachers = [
      ...savedTeachers.filter(
        teacher =>
          teacher.id !== nextTeacher.id &&
          teacher.email !== nextTeacher.email &&
          teacher.name !== nextTeacher.name,
      ),
      nextTeacher,
    ];
    await updateParentProfile({admin_teachers: nextTeachers});
    setTeacherEditorOpen(false);
    Alert.alert('Teacher saved', `${teacherName}'s profile is ready in the admin teacher list.`);
  };

  return (
    <Screen contentStyle={styles.content}>
      <View style={styles.header}>
        <View>
          <AppText style={styles.title} weight="800">Teachers</AppText>
          <AppText style={styles.subtitle}>Create teachers and edit their profiles.</AppText>
        </View>
        <Pressable onPress={openCreateTeacher} style={styles.iconButton}>
          <Icon name="plus" size={26} color="#8C5CF6" />
        </Pressable>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.listContent}>
        {teachers.map(teacher => (
          <Pressable
            key={teacher.id || teacher.email || teacher.name}
            onPress={() => openEditTeacher(teacher)}
            style={({pressed}) => [
              styles.card,
              shadows.card,
              pressed && styles.pressed,
            ]}>
            <View style={styles.avatar}>
              {teacher.photo_url ? (
                <Image source={{uri: teacher.photo_url}} style={styles.avatarImage} />
              ) : (
                <Icon name="account-heart-outline" size={28} color="#8C5CF6" />
              )}
            </View>
            <View style={styles.cardBody}>
              <AppText style={styles.cardTitle} weight="800">{teacher.name}</AppText>
              <AppText style={styles.cardSubtitle}>
                {teacher.title || 'Teacher'}
                {teacher.room ? ` · ${teacher.room}` : ''}
              </AppText>
            </View>
            <Icon name="pencil-outline" size={22} color="#8A89A6" />
          </Pressable>
        ))}
      </ScrollView>

      <Modal visible={teacherEditorOpen} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <AppText style={styles.modalTitle} weight="800">
                {teacherDraft.id?.startsWith('teacher-') ? 'Add Teacher' : 'Edit Teacher'}
              </AppText>
              <Pressable onPress={() => setTeacherEditorOpen(false)} style={styles.closeButton}>
                <Icon name="close" size={24} color="#091044" />
              </Pressable>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Pressable onPress={chooseTeacherPhoto} style={styles.photoPicker}>
                {teacherDraft.photo_url ? (
                  <Image source={{uri: teacherDraft.photo_url}} style={styles.photoPickerImage} />
                ) : (
                  <AppText style={styles.photoInitial} weight="800">
                    {(teacherDraft.name || 'T').slice(0, 1).toUpperCase()}
                  </AppText>
                )}
                <View style={styles.cameraBadge}>
                  <Icon name="camera" size={18} color="#FFFFFF" />
                </View>
              </Pressable>

              <View style={styles.fieldGroup}>
                <AppText style={styles.fieldLabel} weight="700">Name</AppText>
                <TextInput
                  value={teacherDraft.name}
                  onChangeText={name => setTeacherDraft(current => ({...current, name}))}
                  placeholder="Teacher full name"
                  placeholderTextColor="#8A89A6"
                  style={styles.input}
                />
              </View>
              <View style={styles.fieldGroup}>
                <AppText style={styles.fieldLabel} weight="700">Title</AppText>
                <TextInput
                  value={teacherDraft.title}
                  onChangeText={title => setTeacherDraft(current => ({...current, title}))}
                  placeholder="Lead Teacher"
                  placeholderTextColor="#8A89A6"
                  style={styles.input}
                />
              </View>
              <View style={styles.fieldGroup}>
                <AppText style={styles.fieldLabel} weight="700">Room</AppText>
                <TextInput
                  value={teacherDraft.room}
                  onChangeText={room => setTeacherDraft(current => ({...current, room}))}
                  placeholder="Blue Room"
                  placeholderTextColor="#8A89A6"
                  style={styles.input}
                />
              </View>
              <View style={styles.fieldGroup}>
                <AppText style={styles.fieldLabel} weight="700">Email</AppText>
                <TextInput
                  value={teacherDraft.email}
                  onChangeText={email => setTeacherDraft(current => ({...current, email}))}
                  placeholder="teacher@email.com"
                  placeholderTextColor="#8A89A6"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  style={styles.input}
                />
              </View>
              <View style={styles.fieldGroup}>
                <AppText style={styles.fieldLabel} weight="700">Phone</AppText>
                <TextInput
                  value={teacherDraft.phone}
                  onChangeText={phone => setTeacherDraft(current => ({...current, phone}))}
                  keyboardType="phone-pad"
                  style={styles.input}
                />
              </View>
              <View style={styles.fieldGroup}>
                <AppText style={styles.fieldLabel} weight="700">Bio</AppText>
                <TextInput
                  value={teacherDraft.bio}
                  onChangeText={bio => setTeacherDraft(current => ({...current, bio}))}
                  placeholder="A short profile families can see"
                  placeholderTextColor="#8A89A6"
                  multiline
                  style={[styles.input, styles.bioInput]}
                />
              </View>
              <AppButton label="Save Teacher" onPress={saveTeacher} />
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
  avatar: {
    width: 58,
    height: 58,
    borderRadius: 20,
    backgroundColor: '#F2EDFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
    overflow: 'hidden',
  },
  avatarImage: {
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
    borderRadius: 56,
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
    borderRadius: 52,
  },
  photoInitial: {
    fontSize: 34,
    color: '#17184C',
  },
  cameraBadge: {
    position: 'absolute',
    right: -2,
    bottom: 4,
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

export default AdminTeachersScreen;
