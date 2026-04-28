import React from 'react';
import {Pressable, StyleSheet, View} from 'react-native';
import {MaterialCommunityIcons as Icon} from '@expo/vector-icons';
import {colors, radius, shadows} from '../theme';

const IconActionButton = ({icon, onPress, showDot = false, color = colors.textPrimary}) => {
  return (
    <Pressable onPress={onPress} style={({pressed}) => [styles.wrap, pressed && styles.pressed]}>
      <View style={[styles.button, shadows.card]}>
        <Icon name={icon} size={22} color={color} />
        {showDot ? <View style={styles.dot} /> : null}
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  wrap: {
    marginLeft: 10,
  },
  button: {
    width: 44,
    height: 44,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#F97316',
    borderWidth: 2,
    borderColor: colors.surface,
  },
  pressed: {
    transform: [{scale: 0.97}],
  },
});

export default IconActionButton;
