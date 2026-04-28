import React, {useState} from 'react';
import {
  Alert,
  Image,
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
import {colors, shadows, spacing} from '../theme';

const TeacherProfileScreen = () => {
  const {
    user,
    logout,
    updateParentProfile,
    availableRoles,
    clearSelectedRole,
  } = useAuth();
  const [name, setName] = useState(user?.name || user?.display_name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [photoUrl, setPhotoUrl] = useState(user?.photo_url || user?.avatar_url || '');

  const choosePhoto = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission required', 'Photo library access is needed to update your profile photo.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.9,
    });

    if (!result.canceled && result.assets?.[0]?.uri) {
      setPhotoUrl(result.assets[0].uri);
    }
  };

  const saveProfile = async () => {
    await updateParentProfile({
      name,
      email,
      phone,
      photo_url: photoUrl,
    });
    Alert.alert('Profile saved', 'Your teacher profile was updated on this device.');
  };

  return (
    <Screen contentStyle={styles.content}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.hero}>
          <View style={styles.heroText}>
            <AppText style={styles.eyebrow} weight="800">
              Teacher
            </AppText>
            <AppText style={styles.title} weight="800">
              Profile
            </AppText>
            <AppText style={styles.subtitle}>
              Keep your contact details and profile photo current.
            </AppText>
          </View>
          <Pressable onPress={choosePhoto} style={styles.avatarWrap}>
            {photoUrl ? (
              <Image source={{uri: photoUrl}} style={styles.avatar} />
            ) : (
              <AppText style={styles.avatarLetter} weight="800">
                {(name || 'T').slice(0, 1).toUpperCase()}
              </AppText>
            )}
            <View style={styles.cameraBadge}>
              <Icon name="camera" size={18} color="#FFFFFF" />
            </View>
          </Pressable>
        </View>

        <View style={[styles.card, shadows.card]}>
          <View style={styles.fieldGroup}>
            <AppText style={styles.fieldLabel} weight="700">Name</AppText>
            <TextInput value={name} onChangeText={setName} style={styles.input} />
          </View>
          <View style={styles.fieldGroup}>
            <AppText style={styles.fieldLabel} weight="700">Email</AppText>
            <TextInput
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              style={styles.input}
            />
          </View>
          <View style={styles.fieldGroup}>
            <AppText style={styles.fieldLabel} weight="700">Phone</AppText>
            <TextInput
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              style={styles.input}
            />
          </View>
          <AppButton label="Save Profile" onPress={saveProfile} />
        </View>

        <AppButton
          label="Switch Role"
          variant="secondary"
          onPress={clearSelectedRole}
          style={availableRoles.length > 1 ? styles.switchRoleButton : styles.hidden}
        />

        <AppButton
          label="Log Out"
          variant="secondary"
          onPress={() => logout()}
          style={styles.logoutButton}
        />
      </ScrollView>
    </Screen>
  );
};

const styles = StyleSheet.create({
  content: {
    paddingBottom: 130,
  },
  scrollContent: {
    paddingBottom: 150,
  },
  hero: {
    minHeight: 178,
    borderRadius: 30,
    backgroundColor: '#F7F4FF',
    padding: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  heroText: {
    flex: 1,
    paddingRight: spacing.md,
  },
  eyebrow: {
    color: '#8C5CF6',
    fontSize: 13,
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  title: {
    fontSize: 34,
    lineHeight: 40,
    color: '#17184C',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 23,
    color: '#6E6E96',
  },
  avatarWrap: {
    width: 112,
    height: 112,
    borderRadius: 56,
    backgroundColor: colors.lavender,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: '#FFFFFF',
  },
  avatar: {
    width: '100%',
    height: '100%',
    borderRadius: 52,
  },
  avatarLetter: {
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
  card: {
    backgroundColor: colors.surface,
    borderRadius: 24,
    padding: spacing.lg,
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
    backgroundColor: '#F9F8FF',
    paddingHorizontal: spacing.md,
    color: '#17184C',
    fontSize: 16,
  },
  logoutButton: {
    marginTop: spacing.sm,
  },
  switchRoleButton: {
    marginTop: spacing.lg,
  },
  hidden: {
    display: 'none',
  },
});

export default TeacherProfileScreen;
