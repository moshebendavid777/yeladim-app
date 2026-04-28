import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import AppText from './AppText';
import {colors, radius, shadows, spacing} from '../theme';

const AppButton = ({
  label,
  onPress,
  loading = false,
  disabled = false,
  variant = 'primary',
  style,
}) => {
  const variants = {
    primary: {backgroundColor: '#8C5CF6', textColor: colors.surface},
    secondary: {backgroundColor: colors.surface, textColor: colors.textPrimary},
    peach: {backgroundColor: colors.peach, textColor: colors.textPrimary},
  };

  const activeVariant = variants[variant] || variants.primary;

  return (
    <Pressable
      disabled={disabled || loading}
      onPress={onPress}
      style={({pressed}) => [
        styles.button,
        shadows.card,
        {backgroundColor: activeVariant.backgroundColor},
        pressed && !disabled && !loading && styles.pressed,
        (disabled || loading) && styles.disabled,
        style,
      ]}>
      <View style={styles.content}>
        {loading ? (
          <ActivityIndicator color={activeVariant.textColor} />
        ) : (
          <AppText style={[styles.label, {color: activeVariant.textColor}]} weight="700">
            {label}
          </AppText>
        )}
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    minHeight: 56,
    borderRadius: radius.pill,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  content: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 16,
  },
  pressed: {
    transform: [{scale: 0.98}],
  },
  disabled: {
    opacity: 0.65,
  },
});

export default AppButton;
