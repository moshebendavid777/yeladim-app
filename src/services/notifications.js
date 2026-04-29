import {Platform} from 'react-native';
import Constants from 'expo-constants';
import * as Notifications from 'expo-notifications';
import {registerPushToken} from './api';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export const registerForPushNotifications = async ({
  user,
  role,
  activeCenter,
  preferences,
}) => {
  if (!preferences?.pushEnabled || Platform.OS === 'web') {
    return null;
  }

  const permission = await Notifications.getPermissionsAsync();
  const finalPermission = permission.granted
    ? permission
    : await Notifications.requestPermissionsAsync();

  if (!finalPermission.granted) {
    return null;
  }

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'Yeladim updates',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#8C5CF6',
    });
  }

  const projectId =
    Constants.expoConfig?.extra?.eas?.projectId ||
    Constants.easConfig?.projectId;
  const tokenResponse = await Notifications.getExpoPushTokenAsync(
    projectId ? {projectId} : undefined,
  );

  await registerPushToken({
    token: tokenResponse.data,
    platform: Platform.OS,
    role,
    user_id: user?.id,
    center_id: activeCenter?.id,
  });

  return tokenResponse.data;
};
