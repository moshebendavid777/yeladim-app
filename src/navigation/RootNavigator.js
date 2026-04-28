import React from 'react';
import {ActivityIndicator, StyleSheet, View} from 'react-native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {MaterialCommunityIcons as Icon} from '@expo/vector-icons';
import Screen from '../components/Screen';
import LoginScreen from '../screens/LoginScreen';
import SignupWithCodeScreen from '../screens/SignupWithCodeScreen';
import KidsScreen from '../screens/KidsScreen';
import KidDetailScreen from '../screens/KidDetailScreen';
import AddActivityScreen from '../screens/AddActivityScreen';
import InboxScreen from '../screens/InboxScreen';
import NotificationSettingsScreen from '../screens/NotificationSettingsScreen';
import ParentMomentsScreen from '../screens/ParentMomentsScreen';
import ParentProfileScreen from '../screens/ParentProfileScreen';
import TeacherProfileScreen from '../screens/TeacherProfileScreen';
import TeacherRoomScreen from '../screens/TeacherRoomScreen';
import AdminParentsScreen from '../screens/AdminParentsScreen';
import AdminKidsScreen from '../screens/AdminKidsScreen';
import AdminRoomsScreen from '../screens/AdminRoomsScreen';
import AdminTeachersScreen from '../screens/AdminTeachersScreen';
import AdminSettingsScreen from '../screens/AdminSettingsScreen';
import RoleSelectionScreen from '../screens/RoleSelectionScreen';
import AppText from '../components/AppText';
import {useAuth} from '../context/AuthContext';
import {colors} from '../theme';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const screenOptions = {
  headerShadowVisible: false,
  headerStyle: {backgroundColor: '#FFFDFB'},
  headerTintColor: '#091044',
  headerBackTitle: '',
  headerBackTitleVisible: false,
  headerTitleStyle: {color: '#091044', fontWeight: '800'},
};

const AuthStack = () => (
  <Stack.Navigator screenOptions={screenOptions}>
    <Stack.Screen
      name="Login"
      component={LoginScreen}
      options={{headerShown: false}}
    />
    <Stack.Screen
      name="SignupWithCode"
      component={SignupWithCodeScreen}
      options={{title: 'Parent Sign Up'}}
    />
  </Stack.Navigator>
);

const appTabScreenOptions = ({route}) => {
  const iconMap = {
    KidsTab: 'account-group-outline',
    StaffMessagesTab: 'message-outline',
    AddActivityTab: 'plus-circle-outline',
    StaffRoomTab: 'door-open',
    StaffProfileTab: 'account-outline',
    ParentHomeTab: 'home-variant',
    ParentMessagesTab: 'message-outline',
    ParentMomentsTab: 'heart-outline',
    ParentProfileTab: 'account-outline',
    ParentNotificationsTab: 'cog-outline',
    AdminParentsTab: 'account-multiple-outline',
    AdminKidsTab: 'human-male-child',
    AdminRoomsTab: 'door-open',
    AdminTeachersTab: 'account-tie-outline',
    AdminMessagesTab: 'message-outline',
    AdminSettingsTab: 'cog-outline',
  };

  return {
    headerShown: false,
    tabBarStyle: styles.parentTabBar,
    tabBarActiveTintColor: '#8C5CF6',
    tabBarInactiveTintColor: '#6D6D94',
    tabBarLabelStyle: styles.parentTabLabel,
    tabBarIconStyle: styles.parentTabIcon,
    tabBarItemStyle: styles.parentTabItem,
    tabBarIcon: ({color}) => (
      <View style={styles.parentTabIconWrap}>
        <Icon name={iconMap[route.name]} size={26} color={color} />
      </View>
    ),
  };
};

const ParentTabs = () => (
  <Tab.Navigator screenOptions={appTabScreenOptions}>
    <Tab.Screen
      name="ParentHomeTab"
      component={KidsScreen}
      options={{title: 'Home', tabBarLabel: 'Home'}}
    />
    <Tab.Screen
      name="ParentMessagesTab"
      component={InboxScreen}
      options={{title: 'Messages', tabBarLabel: 'Messages'}}
    />
    <Tab.Screen
      name="ParentMomentsTab"
      component={ParentMomentsScreen}
      options={{title: 'Moments', tabBarLabel: 'Moments'}}
    />
    <Tab.Screen
      name="ParentProfileTab"
      component={ParentProfileScreen}
      options={{title: 'Profile', tabBarLabel: 'Profile'}}
    />
    <Tab.Screen
      name="ParentNotificationsTab"
      component={NotificationSettingsScreen}
      options={{title: 'Settings', tabBarLabel: 'Settings'}}
    />
  </Tab.Navigator>
);

const StaffTabs = () => {
  const {role, unreadInboxCount} = useAuth();
  return (
    <Tab.Navigator screenOptions={appTabScreenOptions}>
      <Tab.Screen
        name="KidsTab"
        component={KidsScreen}
        options={{title: 'Kids', tabBarLabel: 'Kids'}}
      />
      <Tab.Screen
        name="StaffMessagesTab"
        component={InboxScreen}
        options={{
          title: 'Messages',
          tabBarLabel: 'Messages',
          tabBarBadge: unreadInboxCount > 0 ? unreadInboxCount : undefined,
          tabBarBadgeStyle: styles.parentTabBadge,
        }}
      />
      {role === 'teacher' || role === 'admin' ? (
        <Tab.Screen
          name="AddActivityTab"
          component={AddActivityScreen}
          options={{title: 'Add Activity', tabBarLabel: 'Add Activity'}}
        />
      ) : null}
      <Tab.Screen
        name="StaffRoomTab"
        component={TeacherRoomScreen}
        options={{title: 'Room', tabBarLabel: 'Room'}}
      />
      <Tab.Screen
        name="StaffProfileTab"
        component={TeacherProfileScreen}
        options={{title: 'Profile', tabBarLabel: 'Profile'}}
      />
    </Tab.Navigator>
  );
};

const AdminTabs = () => (
  <Tab.Navigator screenOptions={appTabScreenOptions}>
    <Tab.Screen
      name="AdminParentsTab"
      component={AdminParentsScreen}
      options={{title: 'Parents', tabBarLabel: 'Parents'}}
    />
    <Tab.Screen
      name="AdminKidsTab"
      component={AdminKidsScreen}
      options={{title: 'Kids', tabBarLabel: 'Kids'}}
    />
    <Tab.Screen
      name="AdminRoomsTab"
      component={AdminRoomsScreen}
      options={{title: 'Rooms', tabBarLabel: 'Rooms'}}
    />
    <Tab.Screen
      name="AdminTeachersTab"
      component={AdminTeachersScreen}
      options={{title: 'Teachers', tabBarLabel: 'Teachers'}}
    />
    <Tab.Screen
      name="AdminMessagesTab"
      component={InboxScreen}
      options={{title: 'Messages', tabBarLabel: 'Messages'}}
    />
    <Tab.Screen
      name="AdminSettingsTab"
      component={AdminSettingsScreen}
      options={{title: 'Settings', tabBarLabel: 'Settings'}}
    />
  </Tab.Navigator>
);

const ParentStack = () => (
  <Stack.Navigator screenOptions={screenOptions}>
    <Stack.Screen
      name="ParentTabs"
      component={ParentTabs}
      options={{headerShown: false}}
    />
  </Stack.Navigator>
);

const StaffStack = () => (
  <Stack.Navigator screenOptions={screenOptions}>
    <Stack.Screen
      name="MainTabs"
      component={StaffTabs}
      options={{headerShown: false}}
    />
    <Stack.Screen
      name="KidDetail"
      component={KidDetailScreen}
      options={({route}) => ({title: route.params?.kid?.name || 'Child'})}
    />
    <Stack.Screen
      name="Inbox"
      component={InboxScreen}
      options={{title: 'Inbox'}}
    />
    <Stack.Screen
      name="NotificationSettings"
      component={NotificationSettingsScreen}
      options={{title: 'Notifications'}}
    />
    <Stack.Screen
      name="AddActivity"
      component={AddActivityScreen}
      options={{title: 'Add Activity'}}
    />
  </Stack.Navigator>
);

const AdminStack = () => (
  <Stack.Navigator screenOptions={screenOptions}>
    <Stack.Screen
      name="AdminTabs"
      component={AdminTabs}
      options={{headerShown: false}}
    />
  </Stack.Navigator>
);

const BootSplash = () => (
  <Screen>
    <View style={styles.bootWrap}>
      <ActivityIndicator color={colors.textPrimary} size="large" />
      <AppText style={styles.bootText} weight="700">
        Loading your daycare day...
      </AppText>
    </View>
  </Screen>
);

const RootNavigator = () => {
  const {isAuthenticated, isBootstrapping, role} = useAuth();

  if (isBootstrapping) {
    return <BootSplash />;
  }

  if (!isAuthenticated) {
    return <AuthStack />;
  }

  if (!role) {
    return <RoleSelectionScreen />;
  }

  if (role === 'parent') {
    return <ParentStack />;
  }

  if (role === 'admin') {
    return <AdminStack />;
  }

  return <StaffStack />;
};

const styles = StyleSheet.create({
  parentTabBar: {
    position: 'absolute',
    left: 18,
    right: 18,
    bottom: 22,
    height: 92,
    borderTopWidth: 0,
    borderRadius: 30,
    backgroundColor: 'rgba(255,255,255,0.98)',
    paddingTop: 10,
    paddingBottom: 10,
    shadowColor: '#C5C8DB',
    shadowOpacity: 0.28,
    shadowRadius: 30,
    shadowOffset: {width: 0, height: 14},
    elevation: 14,
  },
  parentTabLabel: {
    fontSize: 11,
    fontWeight: '700',
    paddingBottom: 3,
  },
  parentTabIcon: {
    marginTop: 2,
  },
  parentTabItem: {
    paddingVertical: 2,
  },
  parentTabIconWrap: {
    width: 54,
    height: 54,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  parentTabBadge: {
    backgroundColor: '#FF5A8A',
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  bootWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bootText: {
    marginTop: 16,
    fontSize: 16,
  },
});

export default RootNavigator;
