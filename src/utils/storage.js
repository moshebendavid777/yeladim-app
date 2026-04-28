import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  auth: '@yeladim/auth',
  kids: '@yeladim/kids',
  notificationPrefs: '@yeladim/notification-prefs',
  seenMessages: '@yeladim/seen-messages',
  moments: '@yeladim/moments',
};

export const saveAuthSession = session =>
  AsyncStorage.setItem(KEYS.auth, JSON.stringify(session));

export const loadAuthSession = async () => {
  const raw = await AsyncStorage.getItem(KEYS.auth);
  return raw ? JSON.parse(raw) : null;
};

export const clearAuthSession = () => AsyncStorage.removeItem(KEYS.auth);

export const saveKidsCache = kids =>
  AsyncStorage.setItem(KEYS.kids, JSON.stringify(kids || []));

export const loadKidsCache = async () => {
  const raw = await AsyncStorage.getItem(KEYS.kids);
  return raw ? JSON.parse(raw) : [];
};

export const saveNotificationPreferences = preferences =>
  AsyncStorage.setItem(
    KEYS.notificationPrefs,
    JSON.stringify(preferences || {}),
  );

export const loadNotificationPreferences = async () => {
  const raw = await AsyncStorage.getItem(KEYS.notificationPrefs);
  return raw ? JSON.parse(raw) : null;
};

export const saveSeenMessages = ids =>
  AsyncStorage.setItem(KEYS.seenMessages, JSON.stringify(ids || []));

export const loadSeenMessages = async () => {
  const raw = await AsyncStorage.getItem(KEYS.seenMessages);
  return raw ? JSON.parse(raw) : [];
};

export const saveMoments = moments =>
  AsyncStorage.setItem(KEYS.moments, JSON.stringify(moments || []));

export const loadMoments = async () => {
  const raw = await AsyncStorage.getItem(KEYS.moments);
  return raw ? JSON.parse(raw) : [];
};
