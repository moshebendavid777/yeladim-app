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
import {MaterialCommunityIcons as Icon} from '@expo/vector-icons';
import Screen from '../components/Screen';
import AppButton from '../components/AppButton';
import AppText from '../components/AppText';
import {useAuth} from '../context/AuthContext';
import {
  getAdminParentsFromKids,
  getAdminRoomsFromKids,
  getParentPhoto,
} from '../utils/adminData';
import {colors, shadows, spacing} from '../theme';

const ParentAvatar = ({parent}) => {
  const photo = getParentPhoto(parent);

  return (
    <View style={styles.avatar}>
      {photo ? (
        <Image source={{uri: photo}} style={styles.avatarImage} />
      ) : (
        <AppText style={styles.avatarLetter} weight="800">
          {(parent?.name || 'P').slice(0, 1).toUpperCase()}
        </AppText>
      )}
    </View>
  );
};

const RoleCheckbox = ({label, selected, onPress}) => (
  <Pressable onPress={onPress} style={[styles.roleCheckbox, selected && styles.roleCheckboxActive]}>
    <Icon
      name={selected ? 'checkbox-marked-circle' : 'checkbox-blank-circle-outline'}
      size={24}
      color={selected ? '#8C5CF6' : '#8A89A6'}
    />
    <AppText style={styles.roleCheckboxText} weight="800">{label}</AppText>
  </Pressable>
);

const AdminParentsScreen = () => {
  const {kids, user, updateParentProfile} = useAuth();
  const [search, setSearch] = useState('');
  const [selectedParent, setSelectedParent] = useState(null);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [emergencyContact, setEmergencyContact] = useState({name: '', phone: ''});
  const [authorizedPickups, setAuthorizedPickups] = useState([]);
  const [assignedRoles, setAssignedRoles] = useState(['parent']);
  const [assignedRoom, setAssignedRoom] = useState('');
  const [linkedKidIds, setLinkedKidIds] = useState([]);

  const rooms = useMemo(() => getAdminRoomsFromKids(kids), [kids]);
  const parentProfileOverrides = user?.admin_parent_profiles || {};
  const parents = useMemo(
    () =>
      getAdminParentsFromKids(kids).map(parent => ({
        ...parent,
        ...(parentProfileOverrides[parent.id] || {}),
      })),
    [kids, parentProfileOverrides],
  );
  const filteredParents = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) {
      return parents;
    }

    return parents.filter(parent =>
      [parent.name, parent.email]
        .filter(Boolean)
        .some(value => value.toLowerCase().includes(query)),
    );
  }, [parents, search]);

  const openParent = parent => {
    setSelectedParent(parent);
    setEmergencyContact(parent.emergency_contact || {name: '', phone: ''});
    setAuthorizedPickups(parent.authorized_pickups?.length
      ? parent.authorized_pickups
      : [{name: '', phone: ''}],
    );
    setAssignedRoles(parent.roles?.length ? parent.roles : ['parent']);
    setAssignedRoom(parent.assigned_room || rooms[0]?.name || '');
    setLinkedKidIds(
      parent.linked_kid_ids?.length
        ? parent.linked_kid_ids
        : parent.kids.map(kid => kid.id),
    );
  };

  const toggleRole = nextRole => {
    setAssignedRoles(current => {
      const exists = current.includes(nextRole);
      const nextRoles = exists
        ? current.filter(role => role !== nextRole)
        : [...current, nextRole];
      return nextRoles.length ? nextRoles : ['parent'];
    });
  };

  const toggleLinkedKid = kidId => {
    setLinkedKidIds(current =>
      current.includes(kidId)
        ? current.filter(id => id !== kidId)
        : [...current, kidId],
    );
  };

  const sendInvite = () => {
    if (!inviteEmail.trim()) {
      Alert.alert('Email required', 'Enter the parent email for the invitation.');
      return;
    }

    Alert.alert(
      'Invitation ready',
      `A branded Yeladim invite email will be sent to ${inviteEmail.trim()} when backend email delivery is connected.`,
    );
    setInviteEmail('');
    setInviteOpen(false);
  };

  const saveParent = async () => {
    if (assignedRoles.includes('teacher') && !assignedRoom.trim()) {
      Alert.alert('Room required', 'Choose a room when the teacher role is selected.');
      return;
    }

    if (assignedRoles.includes('parent') && !linkedKidIds.length) {
      Alert.alert('Children required', 'Choose at least one child when the parent role is selected.');
      return;
    }

    const parentId = selectedParent?.id;
    const nextProfiles = {
      ...(user?.admin_parent_profiles || {}),
      [parentId]: {
        ...selectedParent,
        roles: assignedRoles,
        assigned_room: assignedRoles.includes('teacher') ? assignedRoom : '',
        linked_kid_ids: assignedRoles.includes('parent') ? linkedKidIds : [],
        emergency_contact: emergencyContact,
        authorized_pickups: authorizedPickups,
      },
    };
    await updateParentProfile({admin_parent_profiles: nextProfiles});
    Alert.alert(
      'User profile saved',
      `${selectedParent?.name || 'This user'} can now access ${assignedRoles.join(', ')} area${assignedRoles.length > 1 ? 's' : ''}.`,
    );
    setSelectedParent(null);
  };

  return (
    <Screen contentStyle={styles.content}>
      <View style={styles.header}>
        <View>
          <AppText style={styles.title} weight="800">Parents</AppText>
          <AppText style={styles.subtitle}>Search families, edit contacts, and send app invitations.</AppText>
        </View>
        <Pressable onPress={() => setInviteOpen(true)} style={styles.iconButton}>
          <Icon name="email-plus-outline" size={24} color="#8C5CF6" />
        </Pressable>
      </View>

      <View style={styles.searchBox}>
        <Icon name="magnify" size={22} color="#77769A" />
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search parents"
          placeholderTextColor="#8A89A6"
          style={styles.searchInput}
        />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.listContent}>
        {filteredParents.map(parent => (
          <Pressable
            key={parent.id}
            onPress={() => openParent(parent)}
            style={({pressed}) => [
              styles.parentRow,
              shadows.card,
              pressed && styles.pressed,
            ]}>
            <ParentAvatar parent={parent} />
            <View style={styles.rowBody}>
              <AppText style={styles.rowTitle} weight="800">{parent.name}</AppText>
              <AppText style={styles.rowSubtitle}>
                {parent.kids.map(kid => kid.name).join(', ') || parent.email}
              </AppText>
            </View>
            <Icon name="chevron-right" size={26} color="#8A89A6" />
          </Pressable>
        ))}
      </ScrollView>

      <Modal visible={Boolean(selectedParent)} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <AppText style={styles.modalTitle} weight="800">
                {selectedParent?.name}
              </AppText>
              <Pressable onPress={() => setSelectedParent(null)} style={styles.closeButton}>
                <Icon name="close" size={24} color="#091044" />
              </Pressable>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.sectionBlock}>
                <AppText style={styles.sectionTitle} weight="800">App roles</AppText>
                <View style={styles.roleGrid}>
                  <RoleCheckbox
                    label="Parent"
                    selected={assignedRoles.includes('parent')}
                    onPress={() => toggleRole('parent')}
                  />
                  <RoleCheckbox
                    label="Teacher"
                    selected={assignedRoles.includes('teacher')}
                    onPress={() => toggleRole('teacher')}
                  />
                  <RoleCheckbox
                    label="Admin"
                    selected={assignedRoles.includes('admin')}
                    onPress={() => toggleRole('admin')}
                  />
                </View>
              </View>

              {assignedRoles.includes('teacher') ? (
                <View style={styles.sectionBlock}>
                  <AppText style={styles.sectionTitle} weight="800">Teacher room</AppText>
                  <View style={styles.roomChipGrid}>
                    {rooms.map(room => (
                      <Pressable
                        key={room.id}
                        onPress={() => setAssignedRoom(room.name)}
                        style={[
                          styles.choiceChip,
                          assignedRoom === room.name && styles.choiceChipActive,
                        ]}>
                        <AppText
                          style={[
                            styles.choiceChipText,
                            assignedRoom === room.name && styles.choiceChipTextActive,
                          ]}
                          weight="800">
                          {room.name}
                        </AppText>
                      </Pressable>
                    ))}
                  </View>
                </View>
              ) : null}

              {assignedRoles.includes('parent') ? (
                <View style={styles.sectionBlock}>
                  <AppText style={styles.sectionTitle} weight="800">Associated children</AppText>
                  <View style={styles.kidChipGrid}>
                    {kids.map(kid => {
                      const active = linkedKidIds.includes(kid.id);
                      return (
                        <Pressable
                          key={kid.id}
                          onPress={() => toggleLinkedKid(kid.id)}
                          style={[
                            styles.choiceChip,
                            active && styles.choiceChipActive,
                          ]}>
                          <AppText
                            style={[
                              styles.choiceChipText,
                              active && styles.choiceChipTextActive,
                            ]}
                            weight="800">
                            {kid.name}
                          </AppText>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              ) : null}

              <View style={styles.fieldGroup}>
                <AppText style={styles.fieldLabel} weight="700">Emergency contact name</AppText>
                <TextInput
                  value={emergencyContact.name}
                  onChangeText={name => setEmergencyContact(current => ({...current, name}))}
                  style={styles.input}
                />
              </View>
              <View style={styles.fieldGroup}>
                <AppText style={styles.fieldLabel} weight="700">Emergency contact phone</AppText>
                <TextInput
                  value={emergencyContact.phone}
                  onChangeText={phone => setEmergencyContact(current => ({...current, phone}))}
                  keyboardType="phone-pad"
                  style={styles.input}
                />
              </View>
              <AppText style={styles.fieldLabel} weight="700">Authorized pickup people</AppText>
              {authorizedPickups.map((person, index) => (
                <View key={`pickup-${index}`} style={styles.pickupCard}>
                  <TextInput
                    value={person.name}
                    onChangeText={name =>
                      setAuthorizedPickups(current =>
                        current.map((item, itemIndex) =>
                          itemIndex === index ? {...item, name} : item,
                        ),
                      )
                    }
                    placeholder="Full name"
                    placeholderTextColor="#8A89A6"
                    style={styles.input}
                  />
                  <TextInput
                    value={person.phone}
                    onChangeText={phone =>
                      setAuthorizedPickups(current =>
                        current.map((item, itemIndex) =>
                          itemIndex === index ? {...item, phone} : item,
                        ),
                      )
                    }
                    placeholder="Phone"
                    placeholderTextColor="#8A89A6"
                    keyboardType="phone-pad"
                    style={styles.input}
                  />
                </View>
              ))}
              <AppButton
                label="Add Authorized Person"
                variant="secondary"
                onPress={() =>
                  setAuthorizedPickups(current => [...current, {name: '', phone: ''}])
                }
                style={styles.inlineButton}
              />
              <AppButton label="Save Parent" onPress={saveParent} />
            </ScrollView>
          </View>
        </View>
      </Modal>

      <Modal visible={inviteOpen} animationType="fade" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.inviteCard}>
            <View style={styles.modalHeader}>
              <AppText style={styles.modalTitle} weight="800">Send Invitation</AppText>
              <Pressable onPress={() => setInviteOpen(false)} style={styles.closeButton}>
                <Icon name="close" size={24} color="#091044" />
              </Pressable>
            </View>
            <TextInput
              value={inviteEmail}
              onChangeText={setInviteEmail}
              placeholder="parent@email.com"
              placeholderTextColor="#8A89A6"
              keyboardType="email-address"
              autoCapitalize="none"
              style={styles.input}
            />
            <AppText style={styles.inviteNote}>
              Email will use the app logo and invite parents to download Yeladim and create their account.
            </AppText>
            <AppButton label="Send Invite" onPress={sendInvite} />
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
  parentRow: {
    minHeight: 92,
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
    maxHeight: '88%',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    backgroundColor: '#FFFDFB',
    padding: spacing.lg,
  },
  inviteCard: {
    margin: spacing.lg,
    borderRadius: 28,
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
  sectionBlock: {
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: 17,
    color: '#17184C',
    marginBottom: spacing.sm,
  },
  roleGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -4,
  },
  roleCheckbox: {
    minHeight: 48,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E7E3F7',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    margin: 4,
  },
  roleCheckboxActive: {
    backgroundColor: '#F2EDFF',
    borderColor: '#CDBDFF',
  },
  roleCheckboxText: {
    color: '#17184C',
    marginLeft: 7,
  },
  roomChipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -4,
  },
  kidChipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -4,
  },
  choiceChip: {
    minHeight: 42,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E7E3F7',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    margin: 4,
  },
  choiceChipActive: {
    backgroundColor: '#8C5CF6',
    borderColor: '#8C5CF6',
  },
  choiceChipText: {
    color: '#6E6E96',
  },
  choiceChipTextActive: {
    color: '#FFFFFF',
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
    marginBottom: spacing.sm,
  },
  pickupCard: {
    borderRadius: 18,
    backgroundColor: '#F9F8FF',
    padding: spacing.sm,
    marginBottom: spacing.sm,
  },
  inlineButton: {
    marginBottom: spacing.md,
  },
  inviteNote: {
    color: '#6E6E96',
    lineHeight: 22,
    marginBottom: spacing.md,
  },
});

export default AdminParentsScreen;
