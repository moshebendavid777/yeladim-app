import React from 'react';
import {Alert} from 'react-native';
import Screen from '../components/Screen';
import SectionHeader from '../components/SectionHeader';
import ToggleRow from '../components/ToggleRow';
import EmptyState from '../components/EmptyState';
import {useAuth} from '../context/AuthContext';

const NotificationSettingsScreen = () => {
  const {role, notificationPreferences, updateNotificationPreferences} = useAuth();

  if (role !== 'parent') {
    return (
      <Screen>
        <SectionHeader
          title="Notifications"
          subtitle="Parents can control which classroom updates become push notifications."
        />
        <EmptyState
          icon="bell-outline"
          title="Parent controls only"
          subtitle="These notification preferences are intended for family accounts."
        />
      </Screen>
    );
  }

  const togglePushEnabled = async value => {
    await updateNotificationPreferences({pushEnabled: value});
    if (!value) {
      Alert.alert(
        'Push notifications paused',
        'You can still open the app anytime to see activities and messages.',
      );
    }
  };

  return (
    <Screen scroll contentStyle={{paddingBottom: 32}}>
      <SectionHeader
        title="Push notifications"
        subtitle="Choose exactly which updates should reach you. Parents can turn off all pushes or keep only the categories they care about."
      />

      <ToggleRow
        title="Enable push notifications"
        subtitle="Receive real-time alerts when the classroom shares new updates."
        value={notificationPreferences.pushEnabled}
        onValueChange={togglePushEnabled}
      />

      <ToggleRow
        title="Messages"
        subtitle="Notify me when a teacher sends a new message."
        value={notificationPreferences.messages}
        disabled={!notificationPreferences.pushEnabled}
        onValueChange={value => updateNotificationPreferences({messages: value})}
      />

      <ToggleRow
        title="Meals and snacks"
        subtitle="Lunch, snack, and other food updates."
        value={notificationPreferences.meals}
        disabled={!notificationPreferences.pushEnabled}
        onValueChange={value => updateNotificationPreferences({meals: value})}
      />

      <ToggleRow
        title="Nap updates"
        subtitle="Nap start and nap end notifications."
        value={notificationPreferences.naps}
        disabled={!notificationPreferences.pushEnabled}
        onValueChange={value => updateNotificationPreferences({naps: value})}
      />

      <ToggleRow
        title="Bathroom updates"
        subtitle="Diaper changes and potty updates."
        value={notificationPreferences.bathroom}
        disabled={!notificationPreferences.pushEnabled}
        onValueChange={value =>
          updateNotificationPreferences({bathroom: value})
        }
      />

      <ToggleRow
        title="General activity updates"
        subtitle="Other classroom moments and timeline updates."
        value={notificationPreferences.generalActivities}
        disabled={!notificationPreferences.pushEnabled}
        onValueChange={value =>
          updateNotificationPreferences({generalActivities: value})
        }
      />
    </Screen>
  );
};

export default NotificationSettingsScreen;
