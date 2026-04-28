import React, {useEffect, useRef} from 'react';
import {Animated, StyleSheet} from 'react-native';
import {colors, radius} from '../theme';

const SkeletonBlock = ({style}) => {
  const opacity = useRef(new Animated.Value(0.45)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.9,
          duration: 900,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.45,
          duration: 900,
          useNativeDriver: true,
        }),
      ]),
    ).start();
  }, [opacity]);

  return <Animated.View style={[styles.block, style, {opacity}]} />;
};

const styles = StyleSheet.create({
  block: {
    backgroundColor: colors.border,
    borderRadius: radius.md,
  },
});

export default SkeletonBlock;
