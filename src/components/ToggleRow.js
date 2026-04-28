import React from 'react';
import {StyleSheet, Switch, View} from 'react-native';
import AppText from './AppText';
import {colors, radius, shadows, spacing} from '../theme';

const ToggleRow = ({title, subtitle, value, onValueChange, disabled = false}) => {
  return (
    <View style={[styles.row, shadows.card, disabled && styles.disabled]}>
      <View style={styles.textWrap}>
        <AppText style={styles.title} weight="700">
          {title}
        </AppText>
        {subtitle ? (
          <AppText muted style={styles.subtitle}>
            {subtitle}
          </AppText>
        ) : null}
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        disabled={disabled}
        trackColor={{false: colors.border, true: colors.primary}}
        thumbColor={colors.surface}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  textWrap: {
    flex: 1,
    paddingRight: spacing.md,
  },
  title: {
    fontSize: 16,
    marginBottom: 4,
  },
  subtitle: {
    lineHeight: 20,
  },
  disabled: {
    opacity: 0.6,
  },
});

export default ToggleRow;
