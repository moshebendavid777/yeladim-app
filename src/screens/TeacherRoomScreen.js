import React, {useState} from 'react';
import {
  Alert,
  Image,
  Linking,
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
import {colors, radius, shadows, spacing} from '../theme';

const TeacherRoomScreen = () => {
  const {user, activeStaffRoom, updateParentProfile} = useAuth();
  const [displayName, setDisplayName] = useState(user?.teacher_name || user?.name || '');
  const [bio, setBio] = useState(user?.teacher_bio || '');
  const [photoUrl, setPhotoUrl] = useState(user?.teacher_photo_url || user?.photo_url || '');
  const [wishlistUrl, setWishlistUrl] = useState(user?.amazon_wishlist_url || '');

  const choosePhoto = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission required', 'Photo library access is needed to update your room profile photo.');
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

  const saveRoomProfile = async () => {
    await updateParentProfile({
      teacher_name: displayName,
      teacher_bio: bio,
      teacher_photo_url: photoUrl,
      amazon_wishlist_url: wishlistUrl,
    });
    Alert.alert('Room profile saved', 'Families will see your updated profile details.');
  };

  const openWishlist = async () => {
    if (!wishlistUrl) {
      return;
    }

    try {
      await Linking.openURL(wishlistUrl);
    } catch (error) {
      Alert.alert('Could not open Amazon wishlist', error.message);
    }
  };

  return (
    <Screen contentStyle={styles.content}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.hero}>
          <View style={styles.heroText}>
            <AppText style={styles.eyebrow} weight="800">
              {activeStaffRoom || 'Room'}
            </AppText>
            <AppText style={styles.title} weight="800">
              Room Profile
            </AppText>
            <AppText style={styles.subtitle}>
              Edit the teacher bio, photo, and Amazon wishlist families see.
            </AppText>
          </View>
          <Pressable onPress={choosePhoto} style={styles.photoWrap}>
            {photoUrl ? (
              <Image source={{uri: photoUrl}} style={styles.photo} />
            ) : (
              <Icon name="account-heart-outline" size={42} color="#8C5CF6" />
            )}
            <View style={styles.cameraBadge}>
              <Icon name="camera" size={18} color="#FFFFFF" />
            </View>
          </Pressable>
        </View>

        <View style={[styles.card, shadows.card]}>
          <View style={styles.fieldGroup}>
            <AppText style={styles.fieldLabel} weight="700">Teacher name</AppText>
            <TextInput
              value={displayName}
              onChangeText={setDisplayName}
              style={styles.input}
              placeholder="Name families will see"
              placeholderTextColor="#8A89A6"
            />
          </View>
          <View style={styles.fieldGroup}>
            <AppText style={styles.fieldLabel} weight="700">Bio</AppText>
            <TextInput
              value={bio}
              onChangeText={setBio}
              style={[styles.input, styles.bioInput]}
              placeholder="A warm short intro for families"
              placeholderTextColor="#8A89A6"
              multiline
            />
          </View>
          <View style={styles.fieldGroup}>
            <AppText style={styles.fieldLabel} weight="700">Amazon wishlist URL</AppText>
            <TextInput
              value={wishlistUrl}
              onChangeText={setWishlistUrl}
              style={styles.input}
              placeholder="https://www.amazon.com/hz/wishlist/..."
              placeholderTextColor="#8A89A6"
              autoCapitalize="none"
              keyboardType="url"
            />
          </View>

          {wishlistUrl ? (
            <Pressable onPress={openWishlist} style={styles.wishlistPreview}>
              <View style={styles.wishlistIcon}>
                <Icon name="gift-outline" size={24} color="#8C5CF6" />
              </View>
              <View style={styles.wishlistCopy}>
                <AppText style={styles.wishlistTitle} weight="800">
                  Amazon wishlist connected
                </AppText>
                <AppText style={styles.wishlistText}>
                  Products can load from this list on the family-facing profile.
                </AppText>
              </View>
              <Icon name="open-in-new" size={22} color="#8A89A6" />
            </Pressable>
          ) : null}

          <AppButton label="Save Room Profile" onPress={saveRoomProfile} />
        </View>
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
    minHeight: 188,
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
  photoWrap: {
    width: 112,
    height: 112,
    borderRadius: 32,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: '#FFFFFF',
  },
  photo: {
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
  bioInput: {
    minHeight: 118,
    paddingTop: spacing.md,
    textAlignVertical: 'top',
  },
  wishlistPreview: {
    minHeight: 86,
    borderRadius: radius.lg,
    backgroundColor: '#FAF8FF',
    borderWidth: 1,
    borderColor: '#E7E3F7',
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  wishlistIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: '#F0EAFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  wishlistCopy: {
    flex: 1,
  },
  wishlistTitle: {
    color: '#17184C',
    marginBottom: 4,
  },
  wishlistText: {
    color: '#6E6E96',
    lineHeight: 20,
  },
});

export default TeacherRoomScreen;
