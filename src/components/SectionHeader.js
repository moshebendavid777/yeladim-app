import React from 'react';
import {StyleSheet, View} from 'react-native';
import AppText from './AppText';
import {spacing} from '../theme';

const SectionHeader = ({title, subtitle, right}) => {
  return (
    <View style={styles.row}>
      <View style={styles.texts}>
        <AppText style={styles.title} weight="800">
          {title}
        </AppText>
        {subtitle ? (
          <AppText style={styles.subtitle} muted>
            {subtitle}
          </AppText>
        ) : null}
      </View>
      {right}
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
    gap: spacing.md,
  },
  texts: {flex: 1},
  title: {
    fontSize: 24,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
  },
});

export default SectionHeader;
