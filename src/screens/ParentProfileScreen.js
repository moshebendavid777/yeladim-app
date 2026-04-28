import React, {useMemo, useState} from 'react';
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
import {colors, radius, shadows, spacing} from '../theme';

const ParentProfileScreen = () => {
  const {
    user,
    logout,
    kids,
    updateParentProfile,
    availableRoles,
    clearSelectedRole,
  } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [photoUrl, setPhotoUrl] = useState(user?.photo_url || user?.avatar_url || '');

  const emergencyContact = user?.emergency_contact || {
    name: 'Not listed',
    phone: 'Ask the office to add one',
  };
  const authorizedPickups = useMemo(
    () =>
      user?.authorized_pickups ||
      kids.flatMap(kid => kid?.authorized_pickups || []).filter(Boolean),
    [kids, user?.authorized_pickups],
  );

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
    Alert.alert('Profile updated', 'Your contact details were saved on this device.');
  };

  return (
    <Screen contentStyle={styles.content}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.hero}>
          <View style={styles.heroCopy}>
            <AppText style={styles.eyebrow} weight="800">
              Account
            </AppText>
            <AppText style={styles.title} weight="800">
              Parent Profile
            </AppText>
            <AppText style={styles.subtitle}>
              Keep your contact details ready for classroom messages.
            </AppText>
          </View>
          <Pressable onPress={choosePhoto} style={({pressed}) => [
            styles.avatarWrap,
            pressed && styles.avatarPressed,
          ]}>
            <View style={styles.avatarRing}>
              {photoUrl ? (
                <Image source={{uri: photoUrl}} style={styles.avatar} />
              ) : (
                <AppText style={styles.avatarLetter} weight="800">
                  {(name || 'P').slice(0, 1).toUpperCase()}
                </AppText>
              )}
              <View style={styles.cameraBadge}>
                <Icon name="camera" size={18} color="#FFFFFF" />
              </View>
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

          <AppButton label="Save Profile" onPress={saveProfile} style={styles.saveButton} />
        </View>

        <View style={[styles.infoCard, shadows.card]}>
          <View style={styles.infoHeader}>
            <View style={styles.infoIcon}>
              <Icon name="phone-alert-outline" size={22} color="#8C5CF6" />
            </View>
            <AppText style={styles.sectionTitle} weight="800">Emergency Contact</AppText>
          </View>
          <View style={styles.contactPanel}>
            <AppText style={styles.contactName} weight="700">{emergencyContact.name}</AppText>
            <AppText style={styles.contactText}>{emergencyContact.phone}</AppText>
          </View>
        </View>

        <View style={[styles.infoCard, shadows.card]}>
          <View style={styles.infoHeader}>
            <View style={styles.infoIcon}>
              <Icon name="account-check-outline" size={22} color="#8C5CF6" />
            </View>
            <AppText style={styles.sectionTitle} weight="800">Authorized Pickup</AppText>
          </View>
          <AppText style={styles.readOnlyNote}>
            Only the school admin can update this list.
          </AppText>
          {authorizedPickups.length ? (
            authorizedPickups.map(person => (
              <View key={`${person.name}-${person.phone}`} style={styles.pickupRow}>
                <AppText style={styles.contactName} weight="700">{person.name}</AppText>
                <AppText style={styles.contactText}>{person.phone}</AppText>
              </View>
            ))
          ) : (
            <AppText style={styles.contactText}>No authorized pickup people listed yet.</AppText>
          )}
        </View>

        {availableRoles.length > 1 ? (
          <AppButton
            label="Switch Role"
            variant="secondary"
            onPress={clearSelectedRole}
            style={styles.switchRoleButton}
          />
        ) : null}

        <AppButton label="Log Out" onPress={() => logout()} style={styles.logoutButton} />
      </ScrollView>
    </Screen>
  );
};

const styles = StyleSheet.create({
  content: {
    paddingBottom: 140,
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
    overflow: 'hidden',
    marginTop: spacing.sm,
  },
  heroCopy: {
    flex: 1,
    paddingRight: spacing.md,
  },
  eyebrow: {
    color: '#8C5CF6',
    fontSize: 13,
    textTransform: 'uppercase',
    letterSpacing: 0,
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
  card: {
    backgroundColor: colors.surface,
    borderRadius: 24,
    padding: spacing.lg,
    marginTop: spacing.md,
  },
  avatarWrap: {
    width: 116,
    height: 116,
    borderRadius: 58,
    backgroundColor: colors.lavender,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarPressed: {
    transform: [{scale: 0.98}],
  },
  avatarRing: {
    width: 108,
    height: 108,
    borderRadius: 54,
    borderWidth: 4,
    borderColor: '#FFFFFF',
    backgroundColor: '#F4EFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: {
    width: '100%',
    height: '100%',
    borderRadius: 54,
  },
  cameraBadge: {
    position: 'absolute',
    right: 0,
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
  avatarLetter: {
    fontSize: 34,
    color: '#17184C',
  },
  fieldGroup: {
    width: '100%',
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
  saveButton: {
    width: '100%',
    marginTop: spacing.sm,
  },
  infoCard: {
    backgroundColor: colors.surface,
    borderRadius: 24,
    padding: spacing.lg,
    marginTop: spacing.md,
  },
  infoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  infoIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#F2EDFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  sectionTitle: {
    fontSize: 20,
    color: '#17184C',
  },
  contactPanel: {
    borderRadius: 18,
    backgroundColor: '#FAF9FF',
    borderWidth: 1,
    borderColor: '#EFEAFB',
    padding: spacing.md,
  },
  contactName: {
    fontSize: 16,
    color: '#17184C',
  },
  contactText: {
    fontSize: 15,
    color: '#6E6E96',
    marginTop: 4,
  },
  readOnlyNote: {
    fontSize: 13,
    color: '#8A89A6',
    marginBottom: spacing.sm,
  },
  pickupRow: {
    paddingVertical: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: '#F0EEF8',
  },
  logoutButton: {
    marginTop: spacing.sm,
  },
  switchRoleButton: {
    marginTop: spacing.lg,
  },
});

export default ParentProfileScreen;
