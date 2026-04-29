import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  Alert,
  Animated,
  Easing,
  FlatList,
  Image,
  Platform,
  Pressable,
  RefreshControl,
  StyleSheet,
  View,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import {LinearGradient} from 'expo-linear-gradient';
import {MaterialCommunityIcons as Icon} from '@expo/vector-icons';
import Screen from '../components/Screen';
import EmptyState from '../components/EmptyState';
import SkeletonBlock from '../components/SkeletonBlock';
import AppButton from '../components/AppButton';
import AppText from '../components/AppText';
import MediaPreview from '../components/MediaPreview';
import {useAuth} from '../context/AuthContext';
import {usePaginatedActivities} from '../hooks/usePaginatedActivities';
import {formatCalendarDate, formatTime, getMediaType} from '../utils/format';
import {getActivityImageUrls} from '../utils/media';
import {activityMeta, colors, radius, shadows, spacing} from '../theme';

const ADMIN_TIMEZONE = 'America/New_York';

const getRoomName = kid => kid?.classroom || kid?.room || 'Unassigned';

const getDayGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 5) {
    return 'Good night';
  }
  if (hour < 12) {
    return 'Good Morning';
  }
  if (hour < 18) {
    return 'Good Afternoon';
  }
  if (hour < 21) {
    return 'Good Evening';
  }
  return 'Good night';
};

const isNightTime = () => {
  const hour = new Date().getHours();
  return hour >= 18 || hour < 5;
};

const getNextFiveAm = daysToAdd => {
  const date = new Date();
  date.setDate(date.getDate() + daysToAdd);
  date.setHours(5, 0, 0, 0);
  if (date <= new Date()) {
    date.setDate(date.getDate() + 1);
  }
  return date;
};

const getNextMondayFiveAm = () => {
  const date = new Date();
  const day = date.getDay();
  const daysUntilMonday = ((8 - day) % 7) || 7;
  date.setDate(date.getDate() + daysUntilMonday);
  date.setHours(5, 0, 0, 0);
  return date;
};

const KidsSkeleton = () => (
  <View>
    {[0, 1, 2].map(item => (
      <View key={item} style={styles.skeletonRow}>
        <SkeletonBlock style={styles.skeletonAvatar} />
        <View style={styles.skeletonTextWrap}>
          <SkeletonBlock style={styles.skeletonLineLg} />
          <SkeletonBlock style={styles.skeletonLineSm} />
        </View>
      </View>
    ))}
  </View>
);

const ParentAvatarSelector = ({kids, selectedKidId, onSelect}) => (
  <FlatList
    horizontal
    data={kids}
    keyExtractor={item => String(item.id)}
    showsHorizontalScrollIndicator={false}
    contentContainerStyle={styles.avatarRow}
    renderItem={({item}) => {
      const photoUri = item?.photo_url || item?.avatar_url || item?.photo;
      const active = item.id === selectedKidId;

      return (
        <Pressable
          onPress={() => onSelect(item.id)}
          style={({pressed}) => [
            styles.avatarItem,
            pressed && styles.avatarPressed,
          ]}>
          <View style={[styles.avatarCircle, active && styles.avatarCircleActive]}>
            {photoUri ? (
              <Image source={{uri: photoUri}} style={styles.avatarImage} />
            ) : (
              <AppText style={styles.avatarLetter} weight="800">
                {(item?.name || '?').slice(0, 1).toUpperCase()}
              </AppText>
            )}
            {active ? <View style={styles.avatarAccentDot} /> : null}
          </View>
          <AppText
            style={styles.avatarName}
            muted={!active}
            numberOfLines={1}
            weight={active ? '800' : '600'}>
            {item.name}
          </AppText>
        </Pressable>
      );
    }}
  />
);

const ParentTimelineCard = ({
  activity,
  kid,
  isLast,
  favorited,
  onToggleFavorite,
}) => {
  const lastTapRef = useRef(0);
  const meta = activityMeta[activity?.type] || {
    label: activity?.title || 'Update',
    icon: 'star-four-points-outline',
    color: colors.mint,
  };

  const previewUri =
    activity?.thumbnail_url || activity?.file_url || activity?.media_url || null;
  const mediaType = getMediaType(previewUri);
  const hasMedia = Boolean(previewUri);
  const imageUrls = getActivityImageUrls(activity);

  const handleCardPress = () => {
    const now = Date.now();
    if (now - lastTapRef.current < 320) {
      onToggleFavorite(activity);
      lastTapRef.current = 0;
      return;
    }
    lastTapRef.current = now;
  };

  return (
    <View style={styles.timelineRow}>
      <View style={styles.timelineRail}>
        <View style={[styles.timelineDot, {backgroundColor: meta.color}]} />
        {!isLast ? <View style={styles.timelineLine} /> : null}
      </View>

      <Pressable onPress={handleCardPress} style={[styles.timelineCard, shadows.card]}>
        <View style={styles.timelineCardThread}>
          <View
            style={[
              styles.timelineCardThreadLine,
              {backgroundColor: `${meta.color}66`},
            ]}
          />
        </View>
        <View style={styles.timelineCardInner}>
          <View style={styles.timelineTopRow}>
            <View
              style={[
                styles.timelineIconBox,
                {backgroundColor: `${meta.color}66`},
              ]}>
              <Icon name={meta.icon} size={28} color={colors.textPrimary} />
            </View>

            <View style={styles.timelineBody}>
              <AppText
                style={styles.timelineTitle}
                weight="800"
                numberOfLines={2}
                adjustsFontSizeToFit
                minimumFontScale={0.84}>
                {activity?.title || meta.label}
              </AppText>
              <AppText style={styles.timelineTime}>
                {formatTime(activity?.timestamp || activity?.created_at)}
              </AppText>
            </View>
            <Pressable
              onPress={() => onToggleFavorite(activity)}
              style={styles.timelineHeartButton}>
              <Icon
                name={favorited ? 'heart' : 'heart-outline'}
                size={24}
                color={favorited ? '#F97393' : '#8A89A6'}
              />
            </Pressable>
          </View>
          <AppText style={styles.timelineDescription}>
            {activity?.description || 'A new classroom moment was shared today.'}
          </AppText>

          {hasMedia || imageUrls.length ? (
            imageUrls.length || mediaType === 'image' ? (
              <MediaPreview
                uri={previewUri}
                mediaType="image"
                imageUrls={imageUrls.length ? imageUrls : [previewUri]}
                imageStyle={styles.timelineMediaImage}
                containerStyle={styles.timelineMediaWrap}
              />
            ) : (
              <View style={styles.timelineVideoCard}>
                <LinearGradient
                  colors={['#F6F3FF', '#EEF6FF']}
                  start={{x: 0, y: 0}}
                  end={{x: 1, y: 1}}
                  style={styles.timelineVideoGradient}>
                  <View style={styles.timelineVideoPlay}>
                    <Icon name="play" size={24} color="#FFFFFF" />
                  </View>
                  <View style={styles.timelineVideoTextWrap}>
                    <AppText style={styles.timelineVideoTitle} weight="800">
                      Video attached
                    </AppText>
                    <AppText style={styles.timelineVideoSubtitle}>
                      Open this classroom moment to watch the clip.
                    </AppText>
                  </View>
                </LinearGradient>
              </View>
            )
          ) : null}
        </View>
      </Pressable>
    </View>
  );
};

const StaffKidTile = ({kid, onPress}) => {
  const photoUri = kid?.photo_url || kid?.avatar_url || kid?.photo;

  return (
    <Pressable
      onPress={onPress}
      style={({pressed}) => [
        styles.staffKidTile,
        shadows.card,
        pressed && styles.avatarPressed,
      ]}>
      <View style={[styles.staffKidPhotoWrap, shadows.card]}>
        {photoUri ? (
          <Image source={{uri: photoUri}} style={styles.staffKidPhoto} />
        ) : (
          <AppText style={styles.staffKidInitial} weight="800">
            {(kid?.name || '?').slice(0, 1).toUpperCase()}
          </AppText>
        )}
      </View>
      <AppText style={styles.staffKidName} weight="800" numberOfLines={1}>
        {kid?.name}
      </AppText>
      <AppText style={styles.staffKidRoom} numberOfLines={1}>
        {getRoomName(kid)}
      </AppText>
    </Pressable>
  );
};

const AnimatedHeroDecor = ({night}) => {
  const floatMain = React.useRef(new Animated.Value(0)).current;
  const floatHeart = React.useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const floatLoop = animatedValue =>
      Animated.loop(
        Animated.sequence([
          Animated.timing(animatedValue, {
            toValue: -8,
            duration: 2200,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
          Animated.timing(animatedValue, {
            toValue: 0,
            duration: 2200,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
        ]),
      );
    const mainLoop = floatLoop(floatMain);
    const heartLoop = floatLoop(floatHeart);
    mainLoop.start();
    heartLoop.start();

    return () => {
      mainLoop.stop();
      heartLoop.stop();
    };
  }, [floatHeart, floatMain]);

  return (
    <>
      <Animated.View
        style={[
          styles.parentDecorSun,
          {transform: [{translateY: floatMain}]},
        ]}>
        {night ? (
          <Image
            source={require('../../assets/images/moon_app.png')}
            style={styles.parentSunImage}
            resizeMode="contain"
          />
        ) : (
          <Image
            source={require('../../assets/images/sun_app.png')}
            style={styles.parentSunImage}
            resizeMode="contain"
          />
        )}
      </Animated.View>
      <Animated.View
        style={[
          styles.heroHeartOne,
          {transform: [{translateY: floatHeart}]},
        ]}>
        <Icon name="heart" size={24} color="#FDA4AF" />
      </Animated.View>
      <Animated.View
        style={[
          styles.heroHeartTwo,
          {transform: [{translateY: floatMain}]},
        ]}>
        <Icon name="heart" size={18} color="#C4B5FD" />
      </Animated.View>
    </>
  );
};

const KidsScreen = ({navigation}) => {
  const {
    kids,
    moments,
    toggleMoment,
    refreshKids,
    role,
    user,
    refreshInboxStatus,
    activeStaffRoom,
    setActiveStaffRoom,
  } = useAuth();
  const greeting = useMemo(() => getDayGreeting(), []);
  const night = useMemo(() => isNightTime(), []);
  const [selectedKidId, setSelectedKidId] = useState(null);
  const [selectedDateOverride, setSelectedDateOverride] = useState(null);
  const [dateEditorOpen, setDateEditorOpen] = useState(false);
  const [dateDraft, setDateDraft] = useState(new Date());
  const [loading, setLoading] = useState(!kids?.length);
  const [refreshing, setRefreshing] = useState(false);
  const rooms = useMemo(
    () => Array.from(new Set(kids.map(getRoomName))).filter(Boolean).sort(),
    [kids],
  );
  const assignedRoom =
    activeStaffRoom || user?.assigned_room || rooms[0] || 'Blue Room';
  const [defaultRoom, setDefaultRoom] = useState(assignedRoom);
  const [selectedRoom, setSelectedRoom] = useState(assignedRoom);
  const [roomMenuOpen, setRoomMenuOpen] = useState(false);
  const [roomOverride, setRoomOverride] = useState(null);
  const {
    activities,
    loading: activitiesLoading,
    refreshing: activitiesRefreshing,
    loadingMore,
    refresh: refreshActivities,
    loadMore,
  } = usePaginatedActivities(selectedKidId);

  const loadKids = useCallback(
    async silent => {
      silent ? setRefreshing(true) : setLoading(true);
      try {
        await refreshKids();
      } catch (error) {
        Alert.alert('Could not load kids', error.message);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [refreshKids],
  );

  useEffect(() => {
    if (!kids.length) {
      loadKids(false);
    }
  }, [kids.length, loadKids]);

  useEffect(() => {
    if (!selectedKidId && kids[0]?.id) {
      setSelectedKidId(kids[0].id);
    }
  }, [kids, selectedKidId]);

  useEffect(() => {
    if (kids.length) {
      refreshInboxStatus(kids);
    }
  }, [kids, refreshInboxStatus]);

  useEffect(() => {
    if (!selectedRoom && rooms[0]) {
      setSelectedRoom(rooms[0]);
    }
  }, [rooms, selectedRoom]);

  useEffect(() => {
    if (role === 'teacher' && selectedRoom && activeStaffRoom !== selectedRoom) {
      setActiveStaffRoom(selectedRoom);
    }
  }, [activeStaffRoom, role, selectedRoom, setActiveStaffRoom]);

  useEffect(() => {
    if (!roomOverride?.expiresAt) {
      return;
    }

    const timeoutMs = new Date(roomOverride.expiresAt).getTime() - Date.now();
    if (timeoutMs > 0) {
      return;
    }

    setSelectedRoom(defaultRoom);
    setRoomOverride(null);
  }, [defaultRoom, roomOverride]);

  if (role === 'parent') {
    const selectedKid = kids.find(kid => kid.id === selectedKidId) || kids[0];
    const fallbackDate = activities[0]?.timestamp || activities[0]?.created_at;
    const selectedDate = selectedDateOverride || fallbackDate || new Date();
    const selectedDateKey = selectedDate
      ? new Date(selectedDate).toDateString()
      : null;
    const selectedDateIsToday =
      selectedDateKey === new Date().toDateString();
    const emptyActivitiesTitle = selectedDateIsToday
      ? 'No activities yet today'
      : `No activities on ${formatCalendarDate(selectedDate)}`;
    const dayActivities = selectedDateKey
      ? activities
          .filter(activity => {
            const activityDate = activity?.timestamp || activity?.created_at;
            return (
              activityDate &&
              new Date(activityDate).toDateString() === selectedDateKey
            );
          })
          .slice()
          .sort(
            (a, b) =>
              new Date(b.timestamp || b.created_at) -
              new Date(a.timestamp || a.created_at),
          )
      : activities;
    const openDateEditor = () => {
      setDateDraft(selectedDate ? new Date(selectedDate) : new Date());
      setDateEditorOpen(current => !current);
    };
    const applyDateDraft = () => {
      setSelectedDateOverride(dateDraft);
      setDateEditorOpen(false);
    };
    const onNativeDateChange = (event, nextDate) => {
      if (event?.type === 'dismissed') {
        setDateEditorOpen(false);
        return;
      }

      if (nextDate) {
        setDateDraft(nextDate);
        if (Platform.OS === 'android') {
          setSelectedDateOverride(nextDate);
          setDateEditorOpen(false);
        }
      }
    };

    return (
      <Screen contentStyle={styles.content}>
        <FlatList
          data={dayActivities}
          keyExtractor={item => String(item.id)}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.parentFeedContent}
          renderItem={({item, index}) => (
            <ParentTimelineCard
              activity={item}
              kid={selectedKid}
              isLast={index === dayActivities.length - 1}
              favorited={moments.some(
                moment => String(moment.id) === String(item.id),
              )}
              onToggleFavorite={toggleMoment}
            />
          )}
          onEndReachedThreshold={0.45}
          onEndReached={loadMore}
          refreshControl={
            <RefreshControl
              refreshing={activitiesRefreshing || refreshing}
              onRefresh={() => {
                loadKids(true);
                refreshActivities();
              }}
              tintColor={colors.textPrimary}
            />
          }
          ListHeaderComponent={
            <View style={styles.header}>
              <View style={styles.parentHero}>
                <View style={styles.parentHeaderTop}>
                  <View style={styles.parentHeaderText}>
                    <AppText style={styles.parentGreeting} weight="700">
                      {greeting},
                    </AppText>
                    <View style={styles.parentNameRow}>
                      <AppText style={styles.parentName} weight="800">
                        Parent
                      </AppText>
                      <Icon name="heart" size={26} color="#F6C445" />
                    </View>
                    <AppText style={styles.parentSubtitle}>
                      {selectedKid
                        ? `Here’s ${selectedKid.name}'s day so far`
                        : 'Here’s your child’s day so far'}
                    </AppText>
                  </View>
                </View>

                <AnimatedHeroDecor night={night} />
                <View style={styles.parentHeroBlob} />
              </View>

              <ParentAvatarSelector
                kids={kids}
                selectedKidId={selectedKid?.id}
                onSelect={setSelectedKidId}
              />

              <View style={styles.parentDateRow}>
                <AppText style={styles.todayTitle} weight="800">
                  {selectedDateIsToday ? 'Today' : 'Day'}
                </AppText>
                <Pressable onPress={openDateEditor} style={styles.datePill}>
                  <Icon name="calendar-month-outline" size={20} color="#4F4F7C" />
                  <AppText style={styles.datePillText} weight="700">
                    {selectedDate ? formatCalendarDate(selectedDate) : 'Select date'}
                  </AppText>
                  <Icon
                    name={dateEditorOpen ? 'chevron-up' : 'chevron-down'}
                    size={20}
                    color="#4F4F7C"
                  />
                </Pressable>
              </View>
              {dateEditorOpen ? (
                <View style={styles.dateEditor}>
                  <DateTimePicker
                    value={dateDraft}
                    mode="date"
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    onChange={onNativeDateChange}
                    maximumDate={new Date()}
                    style={styles.nativeDatePicker}
                  />
                  {Platform.OS === 'ios' ? (
                    <Pressable
                      onPress={applyDateDraft}
                      style={styles.dateApplyButton}>
                      <Icon name="check" size={20} color="#FFFFFF" />
                    </Pressable>
                  ) : null}
                </View>
              ) : null}
            </View>
          }
          ListEmptyComponent={
            activitiesLoading ? (
              <KidsSkeleton />
            ) : (
              <EmptyState
                icon="clipboard-text-clock-outline"
                title={emptyActivitiesTitle}
                subtitle={
                  selectedKid
                    ? `${selectedKid.name}'s day will appear here as soon as the classroom shares an update.`
                    : 'Your child’s day will appear here as soon as the classroom shares an update.'
                }
              />
            )
          }
          ListFooterComponent={
            loadingMore ? <SkeletonBlock style={styles.loadMoreBlock} /> : null
          }
        />
      </Screen>
    );
  }

  const isTeacher = role === 'teacher';
  const visibleStaffKids = isTeacher
    ? kids.filter(kid => getRoomName(kid) === selectedRoom)
    : selectedRoom
      ? kids.filter(kid => getRoomName(kid) === selectedRoom)
      : kids;
  const isDefaultRoom = selectedRoom === defaultRoom;
  const assignRoom = mode => {
    if (mode === 'permanent') {
      setDefaultRoom(selectedRoom);
      setRoomOverride(null);
      return;
    }

    setRoomOverride({
      mode,
      previousRoom: defaultRoom,
      expiresAt:
        mode === 'today'
          ? getNextFiveAm(1).toISOString()
          : getNextMondayFiveAm().toISOString(),
    });
  };
  const rollbackRoom = () => {
    setSelectedRoom(roomOverride?.previousRoom || defaultRoom);
    setRoomOverride(null);
  };

  return (
    <Screen contentStyle={styles.content}>
      <FlatList
        data={visibleStaffKids}
        numColumns={3}
        keyExtractor={item => String(item.id)}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.staffListContent}
        columnWrapperStyle={styles.staffKidRow}
        ListHeaderComponent={
          <View style={styles.header}>
            <View style={styles.staffHero}>
              <View style={styles.parentHeaderTop}>
                <View style={styles.staffHeaderText}>
                  <AppText style={styles.parentGreeting} weight="700">
                    {greeting}
                  </AppText>
                  <AppText style={styles.staffTitle} weight="800">
                    {user?.name || user?.display_name || 'Teacher'}
                  </AppText>
                  <AppText style={styles.parentSubtitle}>
                    {selectedRoom} · {visibleStaffKids.length} children
                  </AppText>
                </View>
              </View>

              <AnimatedHeroDecor night={night} />
              <View style={styles.parentHeroBlob} />
            </View>

            <View style={styles.staffActionRow}>
              <View style={styles.roomPickerWrap}>
                <Pressable
                  onPress={() => setRoomMenuOpen(current => !current)}
                  style={styles.roomPickerButton}>
                  <Icon name="door-open" size={20} color="#8C5CF6" />
                  <AppText style={styles.roomPickerText} weight="800">
                    {selectedRoom}
                  </AppText>
                  <Icon
                    name={roomMenuOpen ? 'chevron-up' : 'chevron-down'}
                    size={20}
                    color="#8C5CF6"
                  />
                </Pressable>
                {roomMenuOpen ? (
                  <View style={styles.roomMenu}>
                    {rooms.map(room => (
                      <Pressable
                        key={room}
                        onPress={() => {
                          setSelectedRoom(room);
                          if (isTeacher) {
                            setActiveStaffRoom(room);
                          }
                          setRoomMenuOpen(false);
                        }}
                        style={[
                          styles.roomMenuItem,
                          room === selectedRoom && styles.roomMenuItemActive,
                        ]}>
                        <AppText
                          style={styles.roomMenuText}
                          weight={room === selectedRoom ? '800' : '700'}>
                          {room}
                        </AppText>
                      </Pressable>
                    ))}
                  </View>
                ) : null}
              </View>
            </View>

            {isTeacher && !isDefaultRoom ? (
              <View style={[styles.assignmentCard, shadows.card]}>
                <View style={styles.assignmentHeader}>
                  <View>
                    <AppText style={styles.assignmentTitle} weight="800">
                      Working in {selectedRoom}?
                    </AppText>
                    <AppText style={styles.assignmentSubtitle}>
                      Admin timezone: {ADMIN_TIMEZONE}. Temporary rooms reset at 5:00 AM.
                    </AppText>
                  </View>
                  {roomOverride ? (
                    <Pressable onPress={rollbackRoom} style={styles.rollbackButton}>
                      <Icon name="backup-restore" size={20} color="#8C5CF6" />
                    </Pressable>
                  ) : null}
                </View>
                <View style={styles.assignmentActions}>
                  <Pressable onPress={() => assignRoom('today')} style={styles.assignmentPill}>
                    <AppText style={styles.assignmentPillText} weight="800">
                      Today
                    </AppText>
                  </Pressable>
                  <Pressable onPress={() => assignRoom('week')} style={styles.assignmentPill}>
                    <AppText style={styles.assignmentPillText} weight="800">
                      This week
                    </AppText>
                  </Pressable>
                  <Pressable onPress={() => assignRoom('permanent')} style={styles.assignmentPill}>
                    <AppText style={styles.assignmentPillText} weight="800">
                      Permanently
                    </AppText>
                  </Pressable>
                </View>
              </View>
            ) : null}

            {isTeacher && roomOverride ? (
              <Pressable onPress={rollbackRoom} style={styles.rollbackNotice}>
                <Icon name="backup-restore" size={20} color="#8C5CF6" />
                <AppText style={styles.rollbackNoticeText} weight="800">
                  Roll Back to your previous room
                </AppText>
              </Pressable>
            ) : null}

          </View>
        }
        renderItem={({item}) => (
          <StaffKidTile
            kid={item}
            onPress={() => navigation.navigate('KidDetail', {kid: item})}
          />
        )}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadKids(true)}
            tintColor={colors.textPrimary}
          />
        }
        ListEmptyComponent={
          loading ? (
            <KidsSkeleton />
          ) : (
            <EmptyState
              icon="account-heart-outline"
              title="No kids linked yet"
              subtitle="Once the school connects your family or classroom, the children will appear here."
            />
          )
        }
      />
    </Screen>
  );
};

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 0,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: spacing.sm,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  parentFeedContent: {
    paddingBottom: 148,
    paddingTop: 6,
  },
  staffListContent: {
    paddingBottom: 126,
    paddingHorizontal: 18,
  },
  staffHero: {
    position: 'relative',
    minHeight: 188,
    paddingTop: 10,
    paddingBottom: 18,
    overflow: 'hidden',
    marginBottom: spacing.md,
  },
  parentHero: {
    position: 'relative',
    minHeight: 188,
    paddingTop: 10,
    paddingBottom: 18,
    overflow: 'hidden',
  },
  parentHeaderTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  parentHeaderText: {
    flex: 1,
    maxWidth: '72%',
  },
  staffHeaderText: {
    flex: 1,
    maxWidth: '70%',
  },
  parentGreeting: {
    fontSize: 24,
    color: '#17184C',
    marginBottom: 4,
  },
  parentNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 8,
  },
  parentName: {
    fontSize: 38,
    color: '#17184C',
    letterSpacing: -0.8,
  },
  staffTitle: {
    fontSize: 34,
    lineHeight: 40,
    color: '#17184C',
    marginBottom: 8,
  },
  parentSubtitle: {
    fontSize: 18,
    lineHeight: 25,
    color: '#6E6E96',
  },
  parentDecorSun: {
    position: 'absolute',
    top: 26,
    right: -4,
    width: 130,
    height: 130,
    alignItems: 'center',
    justifyContent: 'center',
  },
  parentSunImage: {
    width: 130,
    height: 130,
  },
  parentSunCore: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#FFD054',
    alignItems: 'center',
    justifyContent: 'center',
  },
  parentSunEyes: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 2,
  },
  parentSunEye: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#3C2F2F',
  },
  parentSunSmile: {
    fontSize: 18,
    color: '#3C2F2F',
    lineHeight: 18,
  },
  parentHeroBlob: {
    position: 'absolute',
    top: -10,
    right: -54,
    width: 214,
    height: 214,
    borderRadius: 120,
    backgroundColor: '#F7FAFF',
    zIndex: -1,
  },
  avatarRow: {
    paddingTop: 0,
    paddingBottom: 12,
  },
  avatarItem: {
    width: 110,
    alignItems: 'center',
    marginRight: 18,
    paddingVertical: 4,
    borderRadius: radius.lg,
  },
  avatarPressed: {
    transform: [{scale: 0.98}],
  },
  avatarCircle: {
    width: 98,
    height: 98,
    borderRadius: 49,
    backgroundColor: colors.lavender,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  avatarCircleActive: {
    borderWidth: 4,
    borderColor: '#F6C445',
  },
  avatarAccentDot: {
    position: 'absolute',
    right: -5,
    bottom: 8,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#FDBA1B',
    borderWidth: 4,
    borderColor: '#FFFFFF',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    borderRadius: 49,
  },
  avatarLetter: {
    fontSize: 32,
    color: colors.textPrimary,
  },
  avatarName: {
    fontSize: 15,
    textAlign: 'center',
    maxWidth: 98,
    color: '#6E6E96',
  },
  parentDateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
    marginTop: 4,
  },
  todayTitle: {
    fontSize: 24,
    color: '#17184C',
  },
  datePill: {
    minHeight: 54,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: '#E9E7F5',
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 18,
  },
  datePillText: {
    fontSize: 16,
    color: '#4F4F7C',
  },
  dateEditor: {
    minHeight: Platform.OS === 'ios' ? 236 : 0,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#ECEAF6',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    padding: 12,
    marginBottom: 16,
  },
  nativeDatePicker: {
    flex: 1,
    minHeight: Platform.OS === 'ios' ? 210 : 0,
  },
  dateApplyButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#8C5CF6',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-end',
  },
  staffActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: spacing.sm,
    marginBottom: spacing.sm,
    zIndex: 5,
  },
  roomPickerWrap: {
    flex: 1,
    position: 'relative',
    zIndex: 10,
  },
  roomPickerButton: {
    minHeight: 52,
    borderRadius: radius.pill,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EEEAF8',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
  },
  roomPickerText: {
    flex: 1,
    color: '#091044',
    fontSize: 15,
  },
  roomMenu: {
    position: 'absolute',
    top: 60,
    left: 0,
    right: 0,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EEEAF8',
    padding: 6,
    shadowColor: '#C5C8DB',
    shadowOpacity: 0.24,
    shadowRadius: 20,
    shadowOffset: {width: 0, height: 10},
    elevation: 10,
  },
  roomMenuItem: {
    minHeight: 42,
    borderRadius: 14,
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  roomMenuItemActive: {
    backgroundColor: '#F2EDFF',
  },
  roomMenuText: {
    color: '#091044',
  },
  assignmentCard: {
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  assignmentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  assignmentTitle: {
    fontSize: 18,
    color: '#091044',
    marginBottom: 4,
  },
  assignmentSubtitle: {
    fontSize: 13,
    lineHeight: 19,
    color: '#77769A',
  },
  assignmentActions: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  assignmentPill: {
    flex: 1,
    minHeight: 42,
    borderRadius: radius.pill,
    backgroundColor: '#F2EDFF',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  assignmentPillText: {
    fontSize: 12,
    color: '#8C5CF6',
  },
  rollbackButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F2EDFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rollbackNotice: {
    minHeight: 48,
    borderRadius: radius.pill,
    backgroundColor: '#F2EDFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: spacing.md,
  },
  rollbackNoticeText: {
    color: '#8C5CF6',
    fontSize: 14,
  },
  staffKidRow: {
    justifyContent: 'space-between',
  },
  staffKidTile: {
    flex: 1,
    maxWidth: '31.5%',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 14,
    marginHorizontal: 3,
    marginBottom: 10,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
  },
  staffKidPhotoWrap: {
    width: 82,
    height: 82,
    borderRadius: 41,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    marginBottom: 10,
  },
  staffKidPhoto: {
    width: '100%',
    height: '100%',
  },
  staffKidInitial: {
    fontSize: 28,
    color: '#091044',
  },
  staffKidName: {
    maxWidth: 96,
    fontSize: 15,
    color: '#091044',
    textAlign: 'center',
    marginBottom: 2,
  },
  staffKidRoom: {
    maxWidth: 96,
    fontSize: 12,
    color: '#77769A',
    textAlign: 'center',
  },
  timelineRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    marginBottom: 20,
  },
  timelineRail: {
    width: 28,
    alignItems: 'center',
    paddingTop: 18,
  },
  timelineDot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 4,
    borderColor: '#FFFFFF',
    zIndex: 1,
  },
  timelineLine: {
    width: 3,
    flex: 1,
    backgroundColor: '#DFE4F0',
    marginTop: 0,
    borderRadius: 99,
  },
  timelineCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 26,
    paddingTop: 18,
    paddingBottom: 18,
    paddingLeft: 18,
    paddingRight: 18,
    position: 'relative',
    overflow: 'hidden',
  },
  timelineCardThread: {
    position: 'absolute',
    top: 18,
    right: 14,
    bottom: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  timelineCardThreadLine: {
    width: 4,
    height: '100%',
    borderRadius: 999,
  },
  timelineCardInner: {
    paddingRight: 18,
  },
  timelineTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  timelineIconBox: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 18,
  },
  timelineBody: {
    flex: 1,
    minWidth: 0,
    paddingRight: 0,
    justifyContent: 'center',
  },
  timelineHeartButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#FFF5F8',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: spacing.sm,
  },
  timelineTitle: {
    fontSize: 21,
    lineHeight: 25,
    flexShrink: 1,
    color: '#17184C',
    marginBottom: 4,
  },
  timelineTime: {
    fontSize: 15,
    color: '#77769A',
  },
  timelineDescription: {
    fontSize: 16,
    lineHeight: 28,
    color: '#37375E',
    marginTop: 14,
  },
  timelineMediaWrap: {
    marginTop: 18,
  },
  timelineMediaImage: {
    width: '100%',
    height: 200,
    borderRadius: 22,
    marginTop: 0,
    backgroundColor: '#F6F7FB',
  },
  timelineVideoCard: {
    marginTop: 18,
  },
  timelineVideoGradient: {
    minHeight: 128,
    borderRadius: 22,
    paddingHorizontal: 18,
    paddingVertical: 18,
    flexDirection: 'row',
    alignItems: 'center',
  },
  timelineVideoPlay: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: '#8C6FF7',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  timelineVideoTextWrap: {
    flex: 1,
  },
  timelineVideoTitle: {
    fontSize: 18,
    color: '#17184C',
    marginBottom: 4,
  },
  timelineVideoSubtitle: {
    fontSize: 15,
    lineHeight: 22,
    color: '#6E6E96',
  },
  skeletonRow: {
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
  },
  skeletonAvatar: {
    width: 58,
    height: 58,
    borderRadius: 29,
  },
  skeletonTextWrap: {
    flex: 1,
    marginLeft: spacing.md,
  },
  skeletonLineLg: {
    width: '65%',
    height: 16,
    marginBottom: spacing.sm,
  },
  skeletonLineSm: {
    width: '45%',
    height: 12,
  },
  loadMoreBlock: {
    height: 44,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
});

export default KidsScreen;
