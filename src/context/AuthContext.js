import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {Alert} from 'react-native';
import {
  bindApiSession,
  createCenter as createCenterRequest,
  getCenters,
  getAppSettings,
  getKids,
  getMessages,
  login as loginRequest,
  signupWithCode as signupRequest,
  updateCenter as updateCenterRequest,
} from '../services/api';
import {registerForPushNotifications} from '../services/notifications';
import {
  clearAuthSession,
  loadAuthSession,
  loadKidsCache,
  loadMoments,
  loadNotificationPreferences,
  loadSeenMessages,
  saveAuthSession,
  saveKidsCache,
  saveMoments,
  saveNotificationPreferences,
  saveSeenMessages,
} from '../utils/storage';

const AuthContext = createContext(null);

const defaultNotificationPreferences = {
  pushEnabled: true,
  messages: true,
  meals: true,
  naps: true,
  bathroom: true,
  generalActivities: true,
};

const defaultAppSettings = {
  show_read_receipts: true,
};

const getKidRoomName = kid => kid?.classroom || kid?.room_name || 'Unassigned';
const roleOrder = ['parent', 'teacher', 'admin'];
const roleAliases = {
  center_admin: 'admin',
  owner: 'admin',
};

const normalizeRoles = session => {
  const rawRoles =
    session?.roles ||
    session?.user?.roles ||
    session?.user?.role ||
    session?.role ||
    [];
  const roles = (Array.isArray(rawRoles) ? rawRoles : [rawRoles])
    .map(role => roleAliases[String(role || '').toLowerCase()] || String(role || '').toLowerCase())
    .filter(role => roleOrder.includes(role));

  return roleOrder.filter(role => roles.includes(role));
};

export const AuthProvider = ({children}) => {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  const [availableRoles, setAvailableRoles] = useState([]);
  const [centers, setCenters] = useState([]);
  const [activeCenter, setActiveCenter] = useState(null);
  const [kids, setKids] = useState([]);
  const [notificationPreferences, setNotificationPreferences] = useState(
    defaultNotificationPreferences,
  );
  const [seenMessageIds, setSeenMessageIds] = useState([]);
  const [unreadInboxCount, setUnreadInboxCount] = useState(0);
  const [activeStaffRoom, setActiveStaffRoom] = useState(null);
  const [appSettings, setAppSettings] = useState(defaultAppSettings);
  const [moments, setMoments] = useState([]);
  const [isBootstrapping, setIsBootstrapping] = useState(true);

  const logout = useCallback(
    async ({showMessage = false} = {}) => {
      bindApiSession({
        getToken: () => null,
        getCenterId: () => null,
        onUnauthorized: () => {},
      });
      setToken(null);
      setUser(null);
      setRole(null);
      setAvailableRoles([]);
      setCenters([]);
      setActiveCenter(null);
      setKids([]);
      setSeenMessageIds([]);
      setUnreadInboxCount(0);
      setActiveStaffRoom(null);
      setAppSettings(defaultAppSettings);
      setMoments([]);
      await Promise.all([clearAuthSession(), saveKidsCache([])]);
      if (showMessage) {
        Alert.alert('Session expired', 'Please sign in again.');
      }
    },
    [],
  );

  useEffect(() => {
    bindApiSession({
      getToken: () => token,
      getCenterId: () => activeCenter?.id,
      onUnauthorized: () => logout({showMessage: true}),
    });
  }, [activeCenter?.id, logout, token]);

  useEffect(() => {
    if (!token || !user?.id || !role || !notificationPreferences.pushEnabled) {
      return;
    }

    registerForPushNotifications({
      user,
      role,
      activeCenter,
      preferences: notificationPreferences,
    }).catch(error => {
      console.warn('Could not register push notifications', error);
    });
  }, [activeCenter, notificationPreferences, role, token, user]);

  useEffect(() => {
    const bootstrap = async () => {
      const [session, cachedKids] = await Promise.all([
        loadAuthSession(),
        loadKidsCache(),
      ]);
      const [storedPreferences, storedSeenMessages] = await Promise.all([
        loadNotificationPreferences(),
        loadSeenMessages(),
      ]);
      const storedMoments = await loadMoments();

      setNotificationPreferences(
        storedPreferences || defaultNotificationPreferences,
      );
      setSeenMessageIds(storedSeenMessages || []);
      setMoments(storedMoments || []);

      if (session?.token) {
        setToken(session.token);
        setUser(session.user || null);
        setAvailableRoles(session.availableRoles || normalizeRoles(session));
        setRole(session.role || session.selectedRole || session.user?.role || null);
        setCenters(session.centers || []);
        setActiveCenter(session.activeCenter || session.centers?.[0] || null);
        setKids(session.kids || cachedKids || []);
      }

      setIsBootstrapping(false);
    };

    bootstrap();
  }, []);

  const refreshInboxStatus = useCallback(
    async kidListOverride => {
      const activeKids = (kidListOverride || kids).filter(kid => {
        if (role !== 'teacher' || !activeStaffRoom) {
          return true;
        }

        return getKidRoomName(kid) === activeStaffRoom;
      });
      if (!token || !activeKids.length || !user?.id) {
        setUnreadInboxCount(0);
        return 0;
      }

      try {
        const responses = await Promise.all(
          activeKids.map(kid =>
            getMessages(kid.id).catch(() => ({messages: []})),
          ),
        );

        const unread = responses.reduce((count, response) => {
          const messages = response?.messages || response || [];
          const unreadForKid = messages.filter(message => {
            const isFromOtherUser =
              !message?.is_mine && message?.sender_id !== user.id;
            return isFromOtherUser && !seenMessageIds.includes(message.id);
          }).length;
          return count + unreadForKid;
        }, 0);

        setUnreadInboxCount(unread);
        return unread;
      } catch (error) {
        setUnreadInboxCount(0);
        return 0;
      }
    },
    [activeStaffRoom, kids, role, seenMessageIds, token, user?.id],
  );

  const markMessagesSeen = useCallback(
    async messages => {
      const unseenIds = (messages || [])
        .filter(message => !message?.is_mine && message?.sender_id !== user?.id)
        .map(message => message.id)
        .filter(Boolean);

      if (!unseenIds.length) {
        return;
      }

      const nextIds = unseenIds.filter(id => !seenMessageIds.includes(id));
      if (!nextIds.length) {
        return;
      }

      const mergedIds = [...seenMessageIds, ...nextIds];
      setSeenMessageIds(mergedIds);
      await saveSeenMessages(mergedIds);
    },
    [seenMessageIds, user?.id],
  );

  const updateNotificationPreferences = useCallback(async patch => {
    const nextPreferences =
      typeof patch === 'function'
        ? patch(notificationPreferences)
        : {...notificationPreferences, ...patch};
    setNotificationPreferences(nextPreferences);
    await saveNotificationPreferences(nextPreferences);
  }, [notificationPreferences]);

  const toggleMoment = useCallback(async activity => {
    if (!activity?.id) {
      return;
    }

    const exists = moments.some(item => String(item.id) === String(activity.id));
    const nextMoments = exists
      ? moments.filter(item => String(item.id) !== String(activity.id))
      : [{...activity, saved_at: new Date().toISOString()}, ...moments];
    setMoments(nextMoments);
    await saveMoments(nextMoments);
  }, [moments]);

  const updateParentProfile = useCallback(async patch => {
    const nextUser = {...(user || {}), ...patch};
    setUser(nextUser);
    await saveAuthSession({
      token,
      user: nextUser,
      role,
      availableRoles,
      centers,
      activeCenter,
      kids,
    });
  }, [activeCenter, availableRoles, centers, kids, role, token, user]);

  const persistSession = useCallback(async nextSession => {
    const normalizedKids = nextSession.kids || [];
    const normalizedCenters = nextSession.centers || [];
    const normalizedActiveCenter = nextSession.active_center || normalizedCenters[0] || null;
    const normalizedRoles = normalizeRoles(nextSession);
    const normalizedRole =
      normalizedRoles.length === 1
        ? normalizedRoles[0]
        : nextSession.selectedRole || null;
    const normalizedUser =
      nextSession.user ||
      (nextSession.user_id
        ? {
            id: nextSession.user_id,
            email: nextSession.user_email,
            role: normalizedRoles.length ? normalizedRoles : normalizedRole,
          }
        : null);
    bindApiSession({
      getToken: () => nextSession.token,
      getCenterId: () => normalizedActiveCenter?.id,
      onUnauthorized: () => logout({showMessage: true}),
    });
    setToken(nextSession.token);
    setUser(
      normalizedUser
        ? {...normalizedUser, roles: normalizedRoles, role: normalizedRole || normalizedUser.role}
        : null,
    );
    setRole(normalizedRole);
    setAvailableRoles(normalizedRoles);
    setCenters(normalizedCenters);
    setActiveCenter(normalizedActiveCenter);
    setKids(normalizedKids);
    if (normalizedRole === 'teacher') {
      setActiveStaffRoom(
        normalizedUser?.assigned_room || normalizedKids[0]?.classroom || null,
      );
    } else {
      setActiveStaffRoom(null);
    }
    await Promise.all([
      saveAuthSession({
        token: nextSession.token,
        user: normalizedUser
          ? {...normalizedUser, roles: normalizedRoles, role: normalizedRole || normalizedUser.role}
          : null,
        role: normalizedRole,
        availableRoles: normalizedRoles,
        centers: normalizedCenters,
        activeCenter: normalizedActiveCenter,
        kids: normalizedKids,
      }),
      saveKidsCache(normalizedKids),
    ]);
  }, [logout]);

  const selectRole = useCallback(async nextRole => {
    if (!availableRoles.includes(nextRole)) {
      return;
    }

    setRole(nextRole);
    if (nextRole === 'teacher') {
      setActiveStaffRoom(user?.assigned_room || kids[0]?.classroom || null);
    } else {
      setActiveStaffRoom(null);
    }
    await saveAuthSession({
      token,
      user: user ? {...user, role: nextRole, roles: availableRoles} : null,
      role: nextRole,
      availableRoles,
      centers,
      activeCenter,
      kids,
    });
  }, [activeCenter, availableRoles, centers, kids, token, user]);

  const clearSelectedRole = useCallback(async () => {
    if (availableRoles.length <= 1) {
      return;
    }

    setRole(null);
    setActiveStaffRoom(null);
    await saveAuthSession({
      token,
      user: user ? {...user, role: null, roles: availableRoles} : null,
      role: null,
      availableRoles,
      centers,
      activeCenter,
      kids,
    });
  }, [activeCenter, availableRoles, centers, kids, token, user]);

  const refreshCenters = useCallback(async () => {
    if (!token) {
      return [];
    }

    const result = await getCenters();
    const nextCenters = result?.centers || result || [];
    const nextActiveCenter =
      nextCenters.find(center => center.id === activeCenter?.id) ||
      result?.active_center ||
      nextCenters[0] ||
      null;
    setCenters(nextCenters);
    setActiveCenter(nextActiveCenter);
    await saveAuthSession({
      token,
      user,
      role,
      availableRoles,
      centers: nextCenters,
      activeCenter: nextActiveCenter,
      kids,
    });
    return nextCenters;
  }, [activeCenter?.id, availableRoles, kids, role, token, user]);

  const selectCenter = useCallback(async nextCenter => {
    setActiveCenter(nextCenter);
    await saveAuthSession({
      token,
      user,
      role,
      availableRoles,
      centers,
      activeCenter: nextCenter,
      kids,
    });
  }, [availableRoles, centers, kids, role, token, user]);

  const saveCenterProfile = useCallback(async centerPatch => {
    const response = activeCenter?.id
      ? await updateCenterRequest(activeCenter.id, {...activeCenter, ...centerPatch})
      : await createCenterRequest(centerPatch);
    const savedCenter = response?.center || response;
    const nextCenters = [
      ...centers.filter(center => center.id !== savedCenter.id),
      savedCenter,
    ].sort((a, b) => a.name.localeCompare(b.name));
    setCenters(nextCenters);
    setActiveCenter(savedCenter);
    await saveAuthSession({
      token,
      user,
      role,
      availableRoles,
      centers: nextCenters,
      activeCenter: savedCenter,
      kids,
    });
    return savedCenter;
  }, [activeCenter, availableRoles, centers, kids, role, token, user]);

  const refreshKids = useCallback(async sessionOverride => {
    const result = await getKids();
    const nextKids = result?.kids || result || [];
    const nextToken = sessionOverride?.token ?? token;
    const nextUser = sessionOverride?.user ?? user;
    const nextRole = sessionOverride?.role ?? role;
    setKids(nextKids);
    if ((nextRole || nextUser?.role) === 'teacher') {
      setActiveStaffRoom(current =>
        current || nextUser?.assigned_room || nextKids[0]?.classroom || null,
      );
    }
    await saveAuthSession({
      token: nextToken,
      user: nextUser,
      role: nextRole,
      availableRoles,
      centers,
      activeCenter,
      kids: nextKids,
    });
    await saveKidsCache(nextKids);
    return nextKids;
  }, [activeCenter, availableRoles, centers, role, token, user]);

  const refreshAppSettings = useCallback(async tokenOverride => {
    if (!tokenOverride && !token) {
      setAppSettings(defaultAppSettings);
      return defaultAppSettings;
    }

    try {
      const nextSettings = await getAppSettings();
      const normalized = {
        ...defaultAppSettings,
        ...(nextSettings?.settings || nextSettings || {}),
      };
      setAppSettings(normalized);
      return normalized;
    } catch (error) {
      setAppSettings(defaultAppSettings);
      return defaultAppSettings;
    }
  }, [token]);

  const login = useCallback(
    async payload => {
      const response = await loginRequest(payload);
      await persistSession(response);
      if (!response?.centers?.length) {
        await refreshCenters();
      }
      if (!response?.kids?.length) {
        const responseRoles = normalizeRoles(response);
        await refreshKids({
          token: response.token,
          user: response.user,
          role:
            responseRoles.length === 1
              ? responseRoles[0]
              : response.selectedRole || null,
        });
      }
      await refreshAppSettings(response.token);
    },
    [persistSession, refreshAppSettings, refreshCenters, refreshKids],
  );

  const signupWithCode = useCallback(
    async payload => {
      const response = await signupRequest(payload);
      await persistSession(response);
      await refreshCenters();
      await refreshAppSettings(response.token);
    },
    [persistSession, refreshAppSettings, refreshCenters],
  );

  useEffect(() => {
    refreshInboxStatus();
  }, [refreshInboxStatus]);

  useEffect(() => {
    if (role !== 'teacher' || activeStaffRoom || !kids.length) {
      return;
    }

    setActiveStaffRoom(user?.assigned_room || kids[0]?.classroom || null);
  }, [activeStaffRoom, kids, role, user?.assigned_room]);

  useEffect(() => {
    refreshAppSettings();
  }, [refreshAppSettings]);

  const value = useMemo(
    () => ({
      token,
      user,
      role,
      availableRoles,
      centers,
      activeCenter,
      kids,
      unreadInboxCount,
      activeStaffRoom,
      notificationPreferences,
      appSettings,
      moments,
      isAuthenticated: Boolean(token),
      isBootstrapping,
      login,
      signupWithCode,
      refreshKids,
      refreshCenters,
      selectCenter,
      saveCenterProfile,
      refreshInboxStatus,
      markMessagesSeen,
      updateNotificationPreferences,
      refreshAppSettings,
      toggleMoment,
      updateParentProfile,
      selectRole,
      clearSelectedRole,
      setActiveStaffRoom,
      setKids,
      logout,
    }),
    [
      isBootstrapping,
      kids,
      login,
      logout,
      markMessagesSeen,
      notificationPreferences,
      appSettings,
      activeStaffRoom,
      availableRoles,
      centers,
      activeCenter,
      moments,
      refreshKids,
      refreshCenters,
      selectCenter,
      saveCenterProfile,
      refreshInboxStatus,
      role,
      selectRole,
      clearSelectedRole,
      signupWithCode,
      token,
      unreadInboxCount,
      updateNotificationPreferences,
      refreshAppSettings,
      toggleMoment,
      updateParentProfile,
      user,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return context;
};
