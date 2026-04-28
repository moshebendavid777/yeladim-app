import React, {useEffect, useState} from 'react';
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

const AdminSettingsScreen = () => {
  const {
    user,
    logout,
    updateParentProfile,
    availableRoles,
    clearSelectedRole,
    activeCenter,
    saveCenterProfile,
  } = useAuth();
  const [name, setName] = useState(user?.name || user?.display_name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [title, setTitle] = useState(user?.title || 'Administrator');
  const [photoUrl, setPhotoUrl] = useState(user?.photo_url || user?.avatar_url || '');
  const [centerName, setCenterName] = useState(activeCenter?.name || '');
  const [centerEmail, setCenterEmail] = useState(activeCenter?.billing_email || '');
  const [centerPhone, setCenterPhone] = useState(activeCenter?.phone || '');
  const [centerAddress, setCenterAddress] = useState(activeCenter?.address || '');
  const [membershipLevel, setMembershipLevel] = useState(
    activeCenter?.membership_level || 'starter',
  );

  useEffect(() => {
    setCenterName(activeCenter?.name || '');
    setCenterEmail(activeCenter?.billing_email || '');
    setCenterPhone(activeCenter?.phone || '');
    setCenterAddress(activeCenter?.address || '');
    setMembershipLevel(activeCenter?.membership_level || 'starter');
  }, [activeCenter]);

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
      title,
      photo_url: photoUrl,
    });
    Alert.alert('Profile saved', 'Your admin profile was updated on this device.');
  };

  const saveCenter = async () => {
    const savedCenter = await saveCenterProfile({
      name: centerName,
      billing_email: centerEmail,
      phone: centerPhone,
      address: centerAddress,
      membership_level: membershipLevel,
    });
    Alert.alert('Center saved', `${savedCenter.name} is ready for rooms, teachers, parents, and children.`);
  };

  return (
    <Screen contentStyle={styles.content}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.hero}>
          <View style={styles.heroText}>
            <AppText style={styles.eyebrow} weight="800">Admin</AppText>
            <AppText style={styles.title} weight="800">Settings</AppText>
            <AppText style={styles.subtitle}>
              Edit your profile and account details.
            </AppText>
          </View>
          <Pressable onPress={choosePhoto} style={styles.avatarWrap}>
            {photoUrl ? (
              <Image source={{uri: photoUrl}} style={styles.avatar} />
            ) : (
              <AppText style={styles.avatarLetter} weight="800">
                {(name || 'A').slice(0, 1).toUpperCase()}
              </AppText>
            )}
            <View style={styles.cameraBadge}>
              <Icon name="camera" size={18} color="#FFFFFF" />
            </View>
          </Pressable>
        </View>

        <View style={[styles.card, shadows.card]}>
          <View style={styles.cardHeader}>
            <View style={styles.cardIcon}>
              <Icon name="office-building-marker-outline" size={22} color="#8C5CF6" />
            </View>
            <View style={styles.cardHeaderCopy}>
              <AppText style={styles.cardTitle} weight="800">Center Profile</AppText>
              <AppText style={styles.cardSubtitle}>
                {activeCenter?.public_id || 'A secure center ID will be generated'}
              </AppText>
            </View>
          </View>
          <View style={styles.fieldGroup}>
            <AppText style={styles.fieldLabel} weight="700">Center name</AppText>
            <TextInput
              value={centerName}
              onChangeText={setCenterName}
              placeholder="Yeladim Learning Center"
              placeholderTextColor="#8A89A6"
              style={styles.input}
            />
          </View>
          <View style={styles.fieldGroup}>
            <AppText style={styles.fieldLabel} weight="700">Billing email</AppText>
            <TextInput
              value={centerEmail}
              onChangeText={setCenterEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              placeholder="billing@center.com"
              placeholderTextColor="#8A89A6"
              style={styles.input}
            />
          </View>
          <View style={styles.fieldGroup}>
            <AppText style={styles.fieldLabel} weight="700">Center phone</AppText>
            <TextInput
              value={centerPhone}
              onChangeText={setCenterPhone}
              keyboardType="phone-pad"
              style={styles.input}
            />
          </View>
          <View style={styles.fieldGroup}>
            <AppText style={styles.fieldLabel} weight="700">Address</AppText>
            <TextInput
              value={centerAddress}
              onChangeText={setCenterAddress}
              multiline
              style={[styles.input, styles.addressInput]}
            />
          </View>
          <View style={styles.planRow}>
            {['starter', 'growth', 'premium'].map(level => (
              <Pressable
                key={level}
                onPress={() => setMembershipLevel(level)}
                style={[
                  styles.planChip,
                  membershipLevel === level && styles.planChipActive,
                ]}>
                <AppText
                  style={[
                    styles.planChipText,
                    membershipLevel === level && styles.planChipTextActive,
                  ]}
                  weight="800">
                  {level}
                </AppText>
              </Pressable>
            ))}
          </View>
          <AppButton label={activeCenter?.id ? 'Save Center' : 'Create Center'} onPress={saveCenter} />
        </View>

        <View style={[styles.card, shadows.card]}>
          <View style={styles.cardHeader}>
            <View style={styles.cardIcon}>
              <Icon name="shield-account-outline" size={22} color="#8C5CF6" />
            </View>
            <View style={styles.cardHeaderCopy}>
              <AppText style={styles.cardTitle} weight="800">Admin Profile</AppText>
              <AppText style={styles.cardSubtitle}>Your app operator account</AppText>
            </View>
          </View>
          <View style={styles.fieldGroup}>
            <AppText style={styles.fieldLabel} weight="700">Name</AppText>
            <TextInput value={name} onChangeText={setName} style={styles.input} />
          </View>
          <View style={styles.fieldGroup}>
            <AppText style={styles.fieldLabel} weight="700">Title</AppText>
            <TextInput value={title} onChangeText={setTitle} style={styles.input} />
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
    marginBottom: spacing.md,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  cardIcon: {
    width: 46,
    height: 46,
    borderRadius: 16,
    backgroundColor: '#F2EDFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  cardHeaderCopy: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 19,
    color: '#17184C',
  },
  cardSubtitle: {
    color: '#6E6E96',
    marginTop: 2,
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
  addressInput: {
    minHeight: 86,
    paddingTop: spacing.md,
    textAlignVertical: 'top',
  },
  planRow: {
    flexDirection: 'row',
    marginBottom: spacing.md,
  },
  planChip: {
    minHeight: 40,
    borderRadius: 14,
    backgroundColor: '#F2EDFF',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    marginRight: spacing.sm,
  },
  planChipActive: {
    backgroundColor: '#8C5CF6',
  },
  planChipText: {
    color: '#6E6E96',
    textTransform: 'capitalize',
  },
  planChipTextActive: {
    color: '#FFFFFF',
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

export default AdminSettingsScreen;
