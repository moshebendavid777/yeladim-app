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
import {getKidPhoto, getKidRoomName} from '../utils/adminData';
import {colors, shadows, spacing} from '../theme';

const emptyKid = () => ({
  id: `new-${Date.now()}-${Math.random()}`,
  name: '',
  photo_url: '',
});

const AdminKidsScreen = () => {
  const {kids} = useAuth();
  const [search, setSearch] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [newKids, setNewKids] = useState([emptyKid()]);
  const [parentEmails, setParentEmails] = useState(['']);

  const filteredKids = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) {
      return kids;
    }

    return kids.filter(kid =>
      [kid.name, getKidRoomName(kid)]
        .filter(Boolean)
        .some(value => value.toLowerCase().includes(query)),
    );
  }, [kids, search]);

  const chooseKidPhoto = async index => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission required', 'Photo library access is needed to add a kid photo.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.9,
    });

    if (!result.canceled && result.assets?.[0]?.uri) {
      setNewKids(current =>
        current.map((kid, kidIndex) =>
          kidIndex === index ? {...kid, photo_url: result.assets[0].uri} : kid,
        ),
      );
    }
  };

  const createKids = () => {
    const kidNames = newKids.map(kid => kid.name.trim()).filter(Boolean);
    const emails = parentEmails.map(email => email.trim()).filter(Boolean);

    if (!kidNames.length) {
      Alert.alert('Add a kid', 'Enter at least one child name.');
      return;
    }

    if (!emails.length) {
      Alert.alert('Parent email required', 'Add at least one parent email.');
      return;
    }

    Alert.alert(
      'Kids ready to create',
      `${kidNames.join(', ')} will be created and invite emails will be sent to ${emails.join(', ')} when backend admin endpoints are connected.`,
    );
    setCreateOpen(false);
    setNewKids([emptyKid()]);
    setParentEmails(['']);
  };

  return (
    <Screen contentStyle={styles.content}>
      <View style={styles.header}>
        <View>
          <AppText style={styles.title} weight="800">Kids</AppText>
          <AppText style={styles.subtitle}>Manage child profiles and household onboarding.</AppText>
        </View>
        <Pressable onPress={() => setCreateOpen(true)} style={styles.iconButton}>
          <Icon name="account-plus-outline" size={24} color="#8C5CF6" />
        </Pressable>
      </View>

      <View style={styles.searchBox}>
        <Icon name="magnify" size={22} color="#77769A" />
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search kids"
          placeholderTextColor="#8A89A6"
          style={styles.searchInput}
        />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.listContent}>
        {filteredKids.map(kid => {
          const photo = getKidPhoto(kid);
          return (
            <View key={kid.id} style={[styles.kidRow, shadows.card]}>
              <View style={styles.avatar}>
                {photo ? (
                  <Image source={{uri: photo}} style={styles.avatarImage} />
                ) : (
                  <AppText style={styles.avatarLetter} weight="800">
                    {(kid.name || '?').slice(0, 1).toUpperCase()}
                  </AppText>
                )}
              </View>
              <View style={styles.rowBody}>
                <AppText style={styles.rowTitle} weight="800">{kid.name}</AppText>
                <AppText style={styles.rowSubtitle}>{getKidRoomName(kid)}</AppText>
              </View>
            </View>
          );
        })}
      </ScrollView>

      <Modal visible={createOpen} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <AppText style={styles.modalTitle} weight="800">Add Household Kids</AppText>
              <Pressable onPress={() => setCreateOpen(false)} style={styles.closeButton}>
                <Icon name="close" size={24} color="#091044" />
              </Pressable>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              {newKids.map((kid, index) => (
                <View key={kid.id} style={styles.newKidCard}>
                  <Pressable onPress={() => chooseKidPhoto(index)} style={styles.photoBox}>
                    {kid.photo_url ? (
                      <Image source={{uri: kid.photo_url}} style={styles.photoBoxImage} />
                    ) : (
                      <Icon name="camera-plus-outline" size={26} color="#8C5CF6" />
                    )}
                  </Pressable>
                  <View style={styles.newKidFields}>
                    <AppText style={styles.fieldLabel} weight="700">
                      Full name
                    </AppText>
                    <TextInput
                      value={kid.name}
                      onChangeText={name =>
                        setNewKids(current =>
                          current.map((item, itemIndex) =>
                            itemIndex === index ? {...item, name} : item,
                          ),
                        )
                      }
                      placeholder="Child full name"
                      placeholderTextColor="#8A89A6"
                      style={styles.input}
                    />
                  </View>
                </View>
              ))}

              <AppButton
                label="Add Another Kid"
                variant="secondary"
                onPress={() => setNewKids(current => [...current, emptyKid()])}
                style={styles.inlineButton}
              />

              <AppText style={styles.sectionLabel} weight="800">
                Send account creation to parents
              </AppText>
              {parentEmails.map((email, index) => (
                <TextInput
                  key={`email-${index}`}
                  value={email}
                  onChangeText={nextEmail =>
                    setParentEmails(current =>
                      current.map((item, itemIndex) =>
                        itemIndex === index ? nextEmail : item,
                      ),
                    )
                  }
                  placeholder="parent@email.com"
                  placeholderTextColor="#8A89A6"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  style={styles.input}
                />
              ))}
              <AppButton
                label="Add Parent Email"
                variant="secondary"
                onPress={() => setParentEmails(current => [...current, ''])}
                style={styles.inlineButton}
              />
              <AppButton label="Create Kids" onPress={createKids} />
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
    maxWidth: 260,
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
  searchBox: {
    minHeight: 54,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E7E3F7',
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    marginBottom: spacing.md,
  },
  searchInput: {
    flex: 1,
    marginLeft: spacing.sm,
    fontSize: 16,
    color: '#091044',
  },
  listContent: {
    paddingBottom: 150,
  },
  kidRow: {
    minHeight: 92,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  avatar: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: colors.lavender,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    marginRight: spacing.md,
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  avatarLetter: {
    fontSize: 24,
    color: '#17184C',
  },
  rowBody: {
    flex: 1,
  },
  rowTitle: {
    fontSize: 17,
    color: '#17184C',
    marginBottom: 4,
  },
  rowSubtitle: {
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
  newKidCard: {
    borderRadius: 20,
    backgroundColor: '#F9F8FF',
    padding: spacing.md,
    flexDirection: 'row',
    marginBottom: spacing.md,
  },
  photoBox: {
    width: 82,
    height: 82,
    borderRadius: 24,
    backgroundColor: '#F2EDFF',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    marginRight: spacing.md,
  },
  photoBoxImage: {
    width: '100%',
    height: '100%',
  },
  newKidFields: {
    flex: 1,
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
    marginBottom: spacing.sm,
  },
  inlineButton: {
    marginBottom: spacing.md,
  },
  sectionLabel: {
    fontSize: 17,
    color: '#17184C',
    marginBottom: spacing.sm,
  },
});

export default AdminKidsScreen;
