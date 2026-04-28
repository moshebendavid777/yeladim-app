import React, {useEffect, useMemo, useRef, useState} from 'react';
import {
  Alert,
  SectionList,
  RefreshControl,
  StyleSheet,
  View,
} from 'react-native';
import Screen from '../components/Screen';
import SectionHeader from '../components/SectionHeader';
import ActivityCard from '../components/ActivityCard';
import EmptyState from '../components/EmptyState';
import SkeletonBlock from '../components/SkeletonBlock';
import AppText from '../components/AppText';
import AppButton from '../components/AppButton';
import {usePaginatedActivities} from '../hooks/usePaginatedActivities';
import {useAuth} from '../context/AuthContext';
import {colors, radius, spacing} from '../theme';
import {formatDateDivider} from '../utils/format';

const ActivitiesSkeleton = () => (
  <View>
    {[0, 1, 2].map(item => (
      <View key={item} style={styles.skeletonCard}>
        <View style={styles.skeletonRow}>
          <SkeletonBlock style={styles.skeletonIcon} />
          <View style={styles.skeletonContent}>
            <SkeletonBlock style={styles.skeletonTitle} />
            <SkeletonBlock style={styles.skeletonBody} />
            <SkeletonBlock style={styles.skeletonTime} />
          </View>
        </View>
      </View>
    ))}
  </View>
);

const KidDetailScreen = ({route, navigation}) => {
  const {kid} = route.params;
  const {moments, role, toggleMoment} = useAuth();
  const {
    activities,
    loading,
    refreshing,
    loadingMore,
    refresh,
    loadMore,
  } = usePaginatedActivities(kid.id);

  const subtitle = useMemo(
    () =>
      role === 'teacher'
        ? 'A clear activity timeline for the classroom day.'
        : 'Reassuring updates, meals, naps, and notes in one calm place.',
    [role],
  );

  const sections = useMemo(() => {
    const grouped = activities.reduce((accumulator, activity) => {
      const label = formatDateDivider(activity?.timestamp || activity?.created_at);
      if (!accumulator[label]) {
        accumulator[label] = [];
      }
      accumulator[label].push(activity);
      return accumulator;
    }, {});

    return Object.keys(grouped).map(title => ({
      title,
      data: grouped[title],
    }));
  }, [activities]);

  useEffect(() => {
    navigation.setOptions({title: kid.name});
  }, [kid.name, navigation]);

  return (
    <Screen contentStyle={styles.content} keyboard>
      <SectionHeader title={kid.name} subtitle={subtitle} />
      {role === 'teacher' || role === 'admin' ? (
        <AppButton
          label={`Add activity for ${kid.name}`}
          onPress={() =>
            navigation.navigate('AddActivity', {
              kidId: kid.id,
              targetMode: 'single',
            })
          }
          style={styles.addActivityButton}
        />
      ) : null}
      <SectionList
        sections={sections}
        keyExtractor={item => String(item.id)}
        contentContainerStyle={styles.listContent}
        renderItem={({item}) => (
          <ActivityCard
            activity={item}
            favorited={moments.some(moment => String(moment.id) === String(item.id))}
            onToggleFavorite={toggleMoment}
          />
        )}
        renderSectionHeader={({section}) => (
          <View style={styles.sectionHeader}>
            <View style={styles.divider} />
            <AppText style={styles.sectionTitle} weight="700">
              {section.title}
            </AppText>
            <View style={styles.divider} />
          </View>
        )}
        onEndReachedThreshold={0.45}
        onEndReached={loadMore}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refresh}
            tintColor={colors.textPrimary}
          />
        }
        ListEmptyComponent={
          loading ? (
            <ActivitiesSkeleton />
          ) : (
            <EmptyState
              icon="clipboard-text-clock-outline"
              title="No activities yet today 😊"
              subtitle="Your child’s day will appear here as soon as the classroom shares an update."
            />
          )
        }
        ListFooterComponent={
          loadingMore ? <SkeletonBlock style={styles.loadMoreBlock} /> : null
        }
        showsVerticalScrollIndicator={false}
        stickySectionHeadersEnabled={false}
      />
    </Screen>
  );
};

const styles = StyleSheet.create({
  content: {
    flex: 1,
  },
  listContent: {
    paddingBottom: spacing.xxl,
  },
  addActivityButton: {
    marginBottom: spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
    marginTop: spacing.xs,
  },
  divider: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
  },
  sectionTitle: {
    fontSize: 13,
    color: colors.textSecondary,
    marginHorizontal: spacing.sm,
  },
  skeletonCard: {
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: radius.lg,
    marginBottom: spacing.md,
  },
  skeletonRow: {
    flexDirection: 'row',
  },
  skeletonIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    marginRight: spacing.md,
  },
  skeletonContent: {
    flex: 1,
  },
  skeletonTitle: {
    width: '55%',
    height: 16,
    marginBottom: spacing.sm,
  },
  skeletonBody: {
    width: '92%',
    height: 12,
    marginBottom: spacing.sm,
  },
  skeletonTime: {
    width: '35%',
    height: 10,
  },
  loadMoreBlock: {
    height: 44,
    marginBottom: spacing.md,
  },
});

export default KidDetailScreen;
