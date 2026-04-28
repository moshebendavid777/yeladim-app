import React from 'react';
import {Image, Pressable, ScrollView, StyleSheet, View} from 'react-native';
import {MaterialCommunityIcons as Icon} from '@expo/vector-icons';
import Screen from '../components/Screen';
import AppText from '../components/AppText';
import {useAuth} from '../context/AuthContext';
import {shadows, spacing} from '../theme';

const roleCards = {
  parent: {
    title: 'Parent',
    subtitle: 'Family updates, messages, and moments',
    image: require('../../assets/images/parent_app.png'),
  },
  teacher: {
    title: 'Teacher',
    subtitle: 'Classroom kids, activities, and room profile',
    image: require('../../assets/images/teacher_app.png'),
  },
  admin: {
    title: 'Admin',
    subtitle: 'Parents, kids, rooms, teachers, and settings',
    image: require('../../assets/images/admin_app.png'),
  },
};

const RoleSelectionScreen = () => {
  const {availableRoles, selectRole, logout} = useAuth();

  return (
    <Screen contentStyle={styles.content}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <AppText style={styles.eyebrow} weight="800">Yeladim</AppText>
          <AppText style={styles.title} weight="800">
            What area do you want to access?
          </AppText>
        </View>

        {availableRoles.map(role => {
          const card = roleCards[role];
          if (!card) {
            return null;
          }

          return (
            <Pressable
              key={role}
              onPress={() => selectRole(role)}
              style={({pressed}) => [
                styles.roleCard,
                shadows.card,
                pressed && styles.pressed,
              ]}>
              <Image source={card.image} style={styles.roleImage} />
              <View style={styles.roleCopy}>
                <AppText style={styles.roleTitle} weight="800">{card.title}</AppText>
                <AppText style={styles.roleSubtitle}>{card.subtitle}</AppText>
              </View>
              <Icon name="chevron-right" size={28} color="#8C5CF6" />
            </Pressable>
          );
        })}

        <Pressable onPress={() => logout()} style={styles.logoutButton}>
          <AppText style={styles.logoutText} weight="800">Log out</AppText>
        </Pressable>
      </ScrollView>
    </Screen>
  );
};

const styles = StyleSheet.create({
  content: {
    paddingBottom: 24,
  },
  scrollContent: {
    paddingBottom: 48,
  },
  header: {
    paddingTop: 26,
    marginBottom: spacing.lg,
  },
  eyebrow: {
    color: '#8C5CF6',
    fontSize: 13,
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  title: {
    fontSize: 34,
    lineHeight: 40,
    color: '#17184C',
  },
  roleCard: {
    minHeight: 138,
    borderRadius: 26,
    backgroundColor: '#FFFFFF',
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  pressed: {
    transform: [{scale: 0.99}],
  },
  roleImage: {
    width: 94,
    height: 94,
    borderRadius: 28,
    marginRight: spacing.md,
  },
  roleCopy: {
    flex: 1,
  },
  roleTitle: {
    fontSize: 22,
    color: '#17184C',
    marginBottom: 6,
  },
  roleSubtitle: {
    fontSize: 15,
    lineHeight: 21,
    color: '#6E6E96',
  },
  logoutButton: {
    minHeight: 54,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.sm,
  },
  logoutText: {
    color: '#8C5CF6',
    fontSize: 16,
  },
});

export default RoleSelectionScreen;
