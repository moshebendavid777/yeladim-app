import React from 'react';
import {StyleSheet, TextInput, View} from 'react-native';
import AppText from './AppText';
import {colors, radius, spacing} from '../theme';

const AppInput = ({label, style, inputStyle, ...props}) => {
  return (
    <View style={style}>
      {label ? (
        <AppText style={styles.label} weight="600">
          {label}
        </AppText>
      ) : null}
      <TextInput
        placeholderTextColor={colors.textSecondary}
        {...props}
        style={[styles.input, inputStyle]}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  label: {
    marginBottom: spacing.xs,
  },
  input: {
    minHeight: 54,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    fontSize: 15,
    color: colors.textPrimary,
  },
});

export default AppInput;
