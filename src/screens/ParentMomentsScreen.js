import React from 'react';
import {FlatList, StyleSheet, View} from 'react-native';
import {MaterialCommunityIcons as Icon} from '@expo/vector-icons';
import Screen from '../components/Screen';
import AppText from '../components/AppText';
import ActivityCard from '../components/ActivityCard';
import EmptyState from '../components/EmptyState';
import {useAuth} from '../context/AuthContext';
import {colors, radius, shadows, spacing} from '../theme';

const ParentMomentsScreen = () => {
  const {moments, toggleMoment} = useAuth();

  return (
    <Screen contentStyle={styles.content}>
      <FlatList
        data={moments}
        keyExtractor={item => String(item.id)}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View style={[styles.headerCard, shadows.card]}>
            <View style={styles.iconWrap}>
              <Icon name="heart" size={30} color="#F97393" />
            </View>
            <View style={styles.headerText}>
              <AppText style={styles.title} weight="800">
                Moments
              </AppText>
              <AppText style={styles.copy}>
                Favorite classroom updates you saved from the activity feed.
              </AppText>
            </View>
          </View>
        }
        renderItem={({item}) => (
          <ActivityCard
            activity={item}
            favorited
            onToggleFavorite={toggleMoment}
          />
        )}
        ListEmptyComponent={
          <EmptyState
            icon="heart-outline"
            title="No moments saved yet"
            subtitle="Tap the heart on an activity card to keep it here."
          />
        }
      />
    </Screen>
  );
};

const styles = StyleSheet.create({
  content: {
    paddingBottom: 140,
  },
  listContent: {
    paddingBottom: 150,
  },
  headerCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.md,
    marginBottom: spacing.md,
  },
  iconWrap: {
    width: 58,
    height: 58,
    borderRadius: 20,
    backgroundColor: '#FFE3EC',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: 26,
    marginBottom: 4,
    color: '#17184C',
  },
  copy: {
    lineHeight: 22,
    color: '#6E6E96',
    fontSize: 15,
  },
});

export default ParentMomentsScreen;
