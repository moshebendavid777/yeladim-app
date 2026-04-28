import React from 'react';
import {Pressable, StyleSheet, View} from 'react-native';
import {MaterialCommunityIcons as Icon} from '@expo/vector-icons';
import AppText from './AppText';
import {colors, radius, shadows, spacing} from '../theme';

const QuickActionButton = ({label, icon, color, active, onPress}) => {
  return (
    <Pressable
      onPress={onPress}
      style={({pressed}) => [
        styles.card,
        shadows.card,
        {backgroundColor: active ? '#8C5CF6' : colors.surface},
        pressed && styles.pressed,
      ]}>
      <View style={[styles.iconWrap, {backgroundColor: active ? colors.surface : color}]}>
        <Icon name={icon} size={26} color={colors.textPrimary} />
      </View>
      <AppText style={[styles.label, active && styles.labelActive]} weight="700">
        {label}
      </AppText>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minHeight: 132,
    borderRadius: radius.lg,
    padding: spacing.md,
    justifyContent: 'space-between',
  },
  iconWrap: {
    width: 52,
    height: 52,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 16,
  },
  labelActive: {
    color: colors.surface,
  },
  pressed: {
    transform: [{scale: 0.98}],
  },
});

export default QuickActionButton;
