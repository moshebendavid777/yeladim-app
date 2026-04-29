import React from 'react';
import {Platform, StyleSheet, Text} from 'react-native';
import {colors} from '../theme';

const AppText = ({children, style, muted = false, weight = '400', ...props}) => {
  return (
    <Text
      maxFontSizeMultiplier={1.18}
      textBreakStrategy={Platform.OS === 'android' ? 'simple' : undefined}
      {...props}
      style={[
        styles.base,
        muted && styles.muted,
        {fontWeight: weight},
        style,
      ]}>
      {children}
    </Text>
  );
};

const styles = StyleSheet.create({
  base: {
    color: colors.textPrimary,
    fontSize: 15,
  },
  muted: {
    color: colors.textSecondary,
  },
});

export default AppText;
