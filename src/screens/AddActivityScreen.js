import React, {useEffect, useMemo, useState} from 'react';
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import {MaterialCommunityIcons as Icon} from '@expo/vector-icons';
import Screen from '../components/Screen';
import SectionHeader from '../components/SectionHeader';
import QuickActionButton from '../components/QuickActionButton';
import AppInput from '../components/AppInput';
import AppButton from '../components/AppButton';
import AppText from '../components/AppText';
import EmptyState from '../components/EmptyState';
import {useAuth} from '../context/AuthContext';
import {
  createActivity,
  getUploadUrl,
  uploadToSignedUrl,
} from '../services/api';
import {activityMeta, colors, radius, shadows, spacing} from '../theme';

const actions = [
  {key: 'lunch'},
  {key: 'snack'},
  {key: 'playground'},
  {key: 'painting'},
  {key: 'reading'},
  {key: 'walk'},
  {key: 'nap_start'},
  {key: 'nap_end'},
  {key: 'diaper'},
  {key: 'potty'},
  {key: 'other'},
];

const mealAmounts = ['none', 'some', 'most', 'all'];

const getCurrentTimeInput = () => {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(
    now.getMinutes(),
  ).padStart(2, '0')}`;
};

const formatTimeInput = value => {
  const digits = String(value || '').replace(/\D/g, '').slice(-4);
  const padded = digits.padStart(4, '0');

  return `${padded.slice(0, 2)}:${padded.slice(2)}`;
};

const normalizeTimeInput = value => {
  const digits = String(value || '').replace(/\D/g, '').slice(-4);

  if (!digits) {
    return getCurrentTimeInput();
  }

  if (digits.length <= 2) {
    const hours = Math.min(Number(digits), 23);
    return `${String(hours).padStart(2, '0')}:00`;
  }

  const padded = digits.padStart(4, '0');
  const hours = Math.min(Number(padded.slice(0, 2)), 23);
  const minutes = Math.min(Number(padded.slice(2, 4)), 59);

  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
};

const shiftTimeInput = (value, minutesToAdd) => {
  const normalized = normalizeTimeInput(value);
  const [hours, minutes] = normalized.split(':').map(Number);
  const date = new Date();
  date.setHours(hours, minutes + minutesToAdd, 0, 0);

  return `${String(date.getHours()).padStart(2, '0')}:${String(
    date.getMinutes(),
  ).padStart(2, '0')}`;
};

const getTodayActivityTimestamp = timeValue => {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(
    normalizeTimeInput(timeValue),
  );
  if (!match) {
    return null;
  }

  const timestamp = new Date();
  timestamp.setHours(Number(match[1]), Number(match[2]), 0, 0);
  return timestamp.toISOString();
};

const normalizeAsset = async (asset, index = 0) => {
  if (!asset) {
    return null;
  }

  const assetType = asset.type || (asset.mimeType?.startsWith('video/') ? 'video' : 'image');
  const originalName = asset.fileName || `upload-${Date.now()}-${index + 1}`;

  if (assetType === 'image') {
    const converted = await ImageManipulator.manipulateAsync(asset.uri, [], {
      compress: 0.9,
      format: ImageManipulator.SaveFormat.JPEG,
    });
    const baseName = originalName.replace(/\.[^.]+$/, '') || `upload-${Date.now()}-${index + 1}`;

    return {
      uri: converted.uri,
      type: 'image/jpeg',
      assetType,
      fileName: `${baseName}.jpg`,
      fileSize: converted.size || asset.fileSize,
    };
  }

  return {
    uri: asset.uri,
    type:
      asset.mimeType ||
      (assetType === 'video' ? 'video/mp4' : 'image/jpeg'),
    assetType,
    fileName:
      asset.fileName ||
      `upload-${Date.now()}-${index + 1}.${
        asset.fileName?.split('.').pop() ||
        (assetType === 'video' ? 'mp4' : 'jpg')
      }`,
    fileSize: asset.fileSize,
  };
};

const AddActivityScreen = ({route}) => {
  const {kids, role, activeStaffRoom} = useAuth();
  const [selectedKidId, setSelectedKidId] = useState(kids[0]?.id || null);
  const [targetMode, setTargetMode] = useState('single');
  const [selectedType, setSelectedType] = useState('lunch');
  const [activityTime, setActivityTime] = useState(getCurrentTimeInput);
  const [mealAmount, setMealAmount] = useState('all');
  const [description, setDescription] = useState('');
  const [assets, setAssets] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadedFileUrls, setUploadedFileUrls] = useState([]);
  const [lastUploadAssets, setLastUploadAssets] = useState([]);
  const [uploadFailed, setUploadFailed] = useState(false);
  const [saving, setSaving] = useState(false);

  const updateActivityTime = value => {
    setActivityTime(formatTimeInput(value));
  };

  const selectedKid = useMemo(
    () => kids.find(item => item.id === selectedKidId) || kids[0],
    [kids, selectedKidId],
  );
  const currentRoom = activeStaffRoom || selectedKid?.classroom || 'Unassigned';
  const roomKids = useMemo(
    () => kids.filter(kid => (kid?.classroom || 'Unassigned') === currentRoom),
    [currentRoom, kids],
  );
  const targetKids = targetMode === 'all' ? roomKids : [selectedKid].filter(Boolean);
  const isMeal = selectedType === 'lunch' || selectedType === 'snack';

  useEffect(() => {
    if (!selectedKidId && kids[0]?.id) {
      setSelectedKidId(kids[0].id);
    }
  }, [kids, selectedKidId]);

  useEffect(() => {
    if (route?.params?.kidId) {
      setSelectedKidId(route.params.kidId);
      setTargetMode(route.params.targetMode || 'single');
    }
  }, [route?.params?.kidId, route?.params?.targetMode]);

  const getActivityDescription = kid => {
    const trimmed = description.trim();
    if (!isMeal) {
      return trimmed;
    }

    const mealName = selectedType === 'lunch' ? 'lunch' : 'snack';
    const servedText = trimmed ? ` ${trimmed}` : '';

    if (mealAmount === 'none') {
      return `${kid.name} did not eat any of the ${mealName}${servedText}.`;
    }

    return `${kid.name} ate ${mealAmount} of the ${mealName}${servedText}.`;
  };

  const chooseMedia = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        'Permission required',
        'Photo library access is needed to attach activity media.',
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      selectionLimit: 10,
      quality: 1,
    });

    if (result.canceled) {
      return;
    }

    const normalizedAssets = await Promise.all(
      (result.assets || []).map((item, index) => normalizeAsset(item, index)),
    );
    const nextAssets = normalizedAssets.filter(Boolean);
    setAssets(nextAssets);
    setUploadedFileUrls([]);
    setLastUploadAssets(nextAssets);
    setUploadFailed(false);
  };

  const uploadAssets = async sourceAssets => {
    const files = sourceAssets?.length ? sourceAssets : assets;
    if (!files.length) {
      Alert.alert('No media selected', 'Please choose at least one image first.');
      return;
    }

    setUploading(true);
    setUploadProgress(0);
    setUploadFailed(false);
    try {
      const uploadedUrls = [];

      for (let index = 0; index < files.length; index += 1) {
        const file = files[index];
        const signed = await getUploadUrl({
          kid_id: targetKids[0]?.id || selectedKid.id,
          type: 'image',
          file_name: file.fileName,
          mime_type: file.type,
          content_type: file.type,
        });

        await uploadToSignedUrl({
          uploadUrl: signed.upload_url,
          headers: signed.headers,
          file: {
            uri: file.uri,
            type: file.type,
            name: file.fileName,
          },
          onUploadProgress: progressEvent => {
            const filePercent = progressEvent.total
              ? progressEvent.loaded / progressEvent.total
              : 0;
            const totalPercent = Math.round(
              ((index + filePercent) / files.length) * 100,
            );
            setUploadProgress(totalPercent);
          },
        });

        uploadedUrls.push(signed.file_url);
      }

      setUploadedFileUrls(uploadedUrls);
      setLastUploadAssets(files);
      setUploadProgress(100);
    } catch (error) {
      setUploadFailed(true);
      Alert.alert('Upload failed', error.message);
    } finally {
      setUploading(false);
    }
  };

  const submit = async () => {
    if (!targetKids.length) {
      Alert.alert('Choose children', 'Select a child or a room before posting an activity.');
      return;
    }

    if (assets.length && uploadedFileUrls.length !== assets.length) {
      Alert.alert(
        'Upload media first',
        'Please finish uploading your photos before saving the activity.',
      );
      return;
    }

    const activityTimestamp = getTodayActivityTimestamp(activityTime);
    if (!activityTimestamp) {
      Alert.alert('Check the time', 'Enter the activity time as HH:MM, for example 09:30.');
      return;
    }

    setSaving(true);
    try {
      await Promise.all(
        targetKids.map(kid =>
          createActivity({
            kid_id: kid.id,
            type: selectedType,
            description: getActivityDescription(kid),
            timestamp: activityTimestamp,
            occurred_at: activityTimestamp,
            file_url: uploadedFileUrls[0] || undefined,
            file_urls: uploadedFileUrls.length ? uploadedFileUrls : undefined,
            global: targetMode === 'all',
          }),
        ),
      );
      setDescription('');
      setActivityTime(getCurrentTimeInput());
      setAssets([]);
      setUploadedFileUrls([]);
      setUploadProgress(0);
      setUploadFailed(false);
      Alert.alert(
        'Saved',
        targetMode === 'all'
          ? `${activityMeta[selectedType].label} was added for ${targetKids.length} children.`
          : `${activityMeta[selectedType].label} was added for ${selectedKid.name}.`,
      );
    } catch (error) {
      Alert.alert('Could not save activity', error.message);
    } finally {
      setSaving(false);
    }
  };

  if (role !== 'teacher' && role !== 'admin') {
    return (
      <Screen>
        <SectionHeader
          title="Teacher tools only"
          subtitle="This screen is reserved for classroom staff."
        />
      </Screen>
    );
  }

  if (!kids.length) {
    return (
      <Screen>
        <SectionHeader
          title="Quick classroom update"
          subtitle="Large tap targets and minimal typing so teachers can log moments fast."
        />
        <EmptyState
          icon="account-group-outline"
          title="No kids assigned yet"
          subtitle="Once your classroom roster is connected, you’ll be able to log meals, naps, diaper changes, and notes here."
        />
      </Screen>
    );
  }

  return (
    <Screen>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        <SectionHeader
          title="Quick classroom update"
          subtitle={`Post to one child or everyone in ${currentRoom}.`}
        />

        <View style={[styles.targetCard, shadows.card]}>
          <AppText style={styles.label} weight="700">
            Activity target
          </AppText>
          <View style={styles.roomContextRow}>
            <Icon name="door-open" size={20} color="#8C5CF6" />
            <AppText style={styles.roomContextText} weight="800">
              {currentRoom}
            </AppText>
          </View>
          <View style={styles.segmentedControl}>
            <AppButton
              label="One child"
              onPress={() => setTargetMode('single')}
              variant={targetMode === 'single' ? 'primary' : 'secondary'}
              style={styles.segmentButton}
            />
            <AppButton
              label="All in room"
              onPress={() => setTargetMode('all')}
              variant={targetMode === 'all' ? 'primary' : 'secondary'}
              style={styles.segmentButton}
            />
          </View>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.kidRow}>
          {roomKids.map(kid => (
            <AppButton
              key={kid.id}
              label={kid.name}
              onPress={() => setSelectedKidId(kid.id)}
              variant={
                targetMode === 'all' || selectedKidId === kid.id
                  ? 'primary'
                  : 'secondary'
              }
              disabled={targetMode === 'all'}
              style={styles.kidButton}
            />
          ))}
        </ScrollView>

        <View style={styles.grid}>
          {actions.map(action => {
            const meta = activityMeta[action.key];
            return (
              <View key={action.key} style={styles.gridCell}>
                <QuickActionButton
                  label={meta.label}
                  icon={meta.icon}
                  color={meta.color}
                  active={selectedType === action.key}
                  onPress={() => setSelectedType(action.key)}
                />
              </View>
            );
          })}
        </View>

        <View style={[styles.card, shadows.card]}>
          <View style={styles.timeHeader}>
            <View style={styles.timeCopy}>
              <AppText style={styles.label} weight="700">
                Activity time
              </AppText>
              <AppText style={styles.timeHint}>
                Date stays today. Update the time if this happened earlier.
              </AppText>
            </View>
            <AppInput
              value={activityTime}
              onChangeText={updateActivityTime}
              onBlur={() =>
                setActivityTime(current => normalizeTimeInput(current))
              }
              placeholder="09:30"
              keyboardType="number-pad"
              inputMode="numeric"
              maxLength={5}
              autoCapitalize="none"
              inputStyle={styles.timeInput}
              style={styles.timeInputWrap}
            />
          </View>
          <View style={styles.timeQuickRow}>
            <Pressable
              onPress={() =>
                setActivityTime(current => shiftTimeInput(current, -5))
              }
              style={styles.timeQuickButton}>
              <Icon name="minus" size={18} color="#8C5CF6" />
              <AppText style={styles.timeQuickText} weight="800">
                5 min
              </AppText>
            </Pressable>
            <Pressable
              onPress={() => setActivityTime(getCurrentTimeInput())}
              style={[styles.timeQuickButton, styles.timeQuickButtonPrimary]}>
              <Icon name="clock-outline" size={18} color={colors.surface} />
              <AppText style={styles.timeQuickTextPrimary} weight="800">
                Now
              </AppText>
            </Pressable>
            <Pressable
              onPress={() =>
                setActivityTime(current => shiftTimeInput(current, 5))
              }
              style={styles.timeQuickButton}>
              <Icon name="plus" size={18} color="#8C5CF6" />
              <AppText style={styles.timeQuickText} weight="800">
                5 min
              </AppText>
            </Pressable>
          </View>

          {isMeal ? (
            <View style={styles.mealOptions}>
              <AppText style={styles.label} weight="700">
                How much was eaten?
              </AppText>
              <View style={styles.mealOptionRow}>
                {mealAmounts.map(amount => (
                  <Pressable
                    key={amount}
                    onPress={() => setMealAmount(amount)}
                    style={[
                      styles.mealOption,
                      mealAmount === amount && styles.mealOptionActive,
                    ]}>
                    <AppText
                      style={[
                        styles.mealOptionText,
                        mealAmount === amount && styles.mealOptionTextActive,
                      ]}
                      weight="800">
                      {amount.charAt(0).toUpperCase() + amount.slice(1)}
                    </AppText>
                  </Pressable>
                ))}
              </View>
            </View>
          ) : null}

          <AppText style={styles.label} weight="700">
            {isMeal
              ? `What was the ${selectedType}?`
              : selectedType === 'other'
                ? 'Custom activity'
                : 'Optional note'}
          </AppText>
          <AppInput
            value={description}
            onChangeText={setDescription}
            placeholder={
              isMeal
                ? 'Example: pasta, apples, and yogurt'
                : selectedType === 'other'
                  ? 'Write the activity name and details'
                  : `Add a friendly note about ${selectedKid?.name || 'the child'}...`
            }
            inputStyle={styles.multilineInput}
            multiline
          />

          <Pressable onPress={chooseMedia} style={styles.photoDropZone}>
            <View style={styles.photoDropIcon}>
              <Icon name="camera-plus-outline" size={28} color="#8C5CF6" />
            </View>
            <View style={styles.photoDropCopy}>
              <AppText style={styles.photoDropTitle} weight="800">
                {assets.length ? 'Update classroom photos' : 'Add classroom photos'}
              </AppText>
              <AppText style={styles.photoDropSubtitle}>
                {assets.length
                  ? `${assets.length} selected. Tap to replace the selection.`
                  : 'Choose up to 10 photos, then upload before saving.'}
              </AppText>
            </View>
          </Pressable>

          {assets.length ? (
            <View style={styles.selectedPhotosWrap}>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.thumbnailRow}>
                {assets.map((item, index) => (
                  <Image
                    key={`${item.uri}-${index}`}
                    source={{uri: item.uri}}
                    style={styles.thumbnail}
                  />
                ))}
              </ScrollView>
              {uploading ? (
                <AppText muted style={styles.uploadStatus}>
                  Uploading... {uploadProgress}%
                </AppText>
              ) : uploadedFileUrls.length === assets.length ? (
                <AppText style={styles.successText} weight="700">
                  {assets.length === 1 ? 'Upload complete' : 'Photos uploaded'}
                </AppText>
              ) : (
                <AppText muted style={styles.uploadStatus}>
                  {assets.length === 1
                    ? 'Ready to upload'
                    : `${assets.length} photos ready to upload`}
                </AppText>
              )}
            </View>
          ) : null}

          <View style={styles.mediaActions}>
            <AppButton
              label={uploadedFileUrls.length ? 'Re-upload' : 'Upload'}
              variant="peach"
              onPress={() => uploadAssets(assets)}
              disabled={!assets.length}
              loading={uploading}
              style={styles.mediaButton}
            />
          </View>

          {uploadFailed && !uploadedFileUrls.length && lastUploadAssets.length && !uploading ? (
            <AppButton
              label="Retry Upload"
              variant="secondary"
              onPress={() => uploadAssets(lastUploadAssets)}
            />
          ) : null}
        </View>

        <AppButton
          label={`Save ${activityMeta[selectedType].label}`}
          onPress={submit}
          loading={saving}
          style={styles.submitButton}
        />
      </ScrollView>
    </Screen>
  );
};

const styles = StyleSheet.create({
  kidRow: {
    paddingBottom: spacing.md,
    gap: spacing.sm,
  },
  targetCard: {
    backgroundColor: colors.surface,
    borderRadius: 22,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  segmentedControl: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  roomContextRow: {
    minHeight: 46,
    borderRadius: radius.md,
    backgroundColor: '#F7F4FF',
    borderWidth: 1,
    borderColor: '#E5DDFE',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.md,
  },
  roomContextText: {
    color: '#17184C',
    fontSize: 15,
  },
  segmentButton: {
    flex: 1,
    minHeight: 46,
    paddingHorizontal: spacing.sm,
  },
  scrollContent: {
    paddingBottom: 126,
  },
  kidButton: {
    minHeight: 46,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -6,
    marginBottom: spacing.md,
  },
  gridCell: {
    width: '33.333%',
    padding: 6,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  label: {
    marginBottom: spacing.sm,
    fontSize: 16,
  },
  timeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  timeCopy: {
    flex: 1,
  },
  timeHint: {
    fontSize: 13,
    lineHeight: 19,
    color: colors.textSecondary,
  },
  timeInputWrap: {
    width: 96,
  },
  timeInput: {
    textAlign: 'center',
    fontSize: 18,
    fontWeight: '800',
    color: '#091044',
  },
  timeQuickRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  timeQuickButton: {
    minHeight: 44,
    flex: 1,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: '#E1D8FF',
    backgroundColor: '#F7F4FF',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 6,
  },
  timeQuickButtonPrimary: {
    borderColor: '#8C5CF6',
    backgroundColor: '#8C5CF6',
  },
  timeQuickText: {
    fontSize: 13,
    color: '#8C5CF6',
  },
  timeQuickTextPrimary: {
    fontSize: 13,
    color: colors.surface,
  },
  mealOptions: {
    marginBottom: spacing.md,
  },
  mealOptionRow: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  mealOption: {
    minHeight: 42,
    flex: 1,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: '#E1D8FF',
    backgroundColor: '#F7F4FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mealOptionActive: {
    borderColor: '#8C5CF6',
    backgroundColor: '#8C5CF6',
  },
  mealOptionText: {
    fontSize: 13,
    color: '#8C5CF6',
  },
  mealOptionTextActive: {
    color: colors.surface,
  },
  multilineInput: {
    minHeight: 96,
    textAlignVertical: 'top',
    paddingTop: spacing.md,
    marginBottom: spacing.md,
  },
  photoDropZone: {
    minHeight: 128,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#D8CDFC',
    backgroundColor: '#FAF8FF',
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  photoDropIcon: {
    width: 58,
    height: 58,
    borderRadius: 20,
    backgroundColor: '#F0EAFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  photoDropCopy: {
    flex: 1,
  },
  photoDropTitle: {
    fontSize: 17,
    color: '#17184C',
    marginBottom: 4,
  },
  photoDropSubtitle: {
    fontSize: 14,
    lineHeight: 20,
    color: '#6E6E96',
  },
  selectedPhotosWrap: {
    marginBottom: spacing.md,
  },
  thumbnailRow: {
    gap: spacing.sm,
    paddingBottom: spacing.sm,
  },
  thumbnail: {
    width: 72,
    height: 72,
    borderRadius: radius.sm,
    backgroundColor: colors.sky,
  },
  uploadStatus: {
    fontSize: 13,
  },
  successText: {
    color: colors.success,
  },
  mediaActions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  mediaButton: {
    flex: 1,
  },
  submitButton: {
    marginTop: spacing.lg,
    marginBottom: spacing.xl,
  },
});

export default AddActivityScreen;
