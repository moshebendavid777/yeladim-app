import React from 'react';
import {Pressable, StyleSheet, View} from 'react-native';
import {MaterialCommunityIcons as Icon} from '@expo/vector-icons';
import AppText from './AppText';
import {colors, radius, shadows, spacing} from '../theme';

const KidCard = ({kid, onPress}) => {
  return (
    <Pressable onPress={onPress} style={({pressed}) => [pressed && styles.pressed]}>
      <View style={[styles.card, shadows.card]}>
        <View style={styles.avatar}>
          <AppText style={styles.avatarText} weight="800">
            {(kid?.name || '?').slice(0, 1).toUpperCase()}
          </AppText>
        </View>
        <View style={styles.info}>
          <AppText style={styles.name} weight="800">
            {kid?.name}
          </AppText>
          <AppText muted>
            {kid?.classroom || 'Your child’s updates and messages are ready'}
          </AppText>
        </View>
        <Icon name="chevron-right" size={26} color={colors.textSecondary} />
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  avatar: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: colors.lavender,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  avatarText: {
    fontSize: 22,
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 18,
    marginBottom: 4,
  },
  pressed: {
    transform: [{scale: 0.99}],
  },
});

export default KidCard;
