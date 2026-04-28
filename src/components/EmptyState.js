import React from 'react';
import {StyleSheet, View} from 'react-native';
import {MaterialCommunityIcons as Icon} from '@expo/vector-icons';
import AppText from './AppText';
import {colors, radius, shadows, spacing} from '../theme';

const EmptyState = ({icon = 'weather-sunny', title, subtitle}) => {
  return (
    <View style={[styles.card, shadows.card]}>
      <View style={styles.iconWrap}>
        <Icon name={icon} size={28} color={colors.textPrimary} />
      </View>
      <AppText style={styles.title} weight="800">
        {title}
      </AppText>
      <AppText muted style={styles.subtitle}>
        {subtitle}
      </AppText>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.xl,
    alignItems: 'center',
    marginTop: spacing.lg,
  },
  iconWrap: {
    height: 56,
    width: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.mint,
    marginBottom: spacing.md,
  },
  title: {
    fontSize: 18,
    marginBottom: 6,
  },
  subtitle: {
    textAlign: 'center',
    lineHeight: 22,
  },
});

export default EmptyState;
