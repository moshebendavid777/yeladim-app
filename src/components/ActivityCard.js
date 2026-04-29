import React from 'react';
import {Pressable, StyleSheet, View} from 'react-native';
import {MaterialCommunityIcons as Icon} from '@expo/vector-icons';
import AppText from './AppText';
import MediaPreview from './MediaPreview';
import {activityMeta, colors, radius, shadows, spacing} from '../theme';
import {formatDayTime, getMediaType} from '../utils/format';
import {getActivityImageUrls} from '../utils/media';

const ActivityCard = ({activity, favorited = false, onToggleFavorite}) => {
  const lastTapRef = React.useRef(0);
  const meta = activityMeta[activity?.type] || {
    label: activity?.title || 'Update',
    icon: 'star-four-points-outline',
    color: colors.mint,
  };
  const mediaUrl = activity?.file_url || activity?.media_url;
  const mediaType = activity?.media_type || getMediaType(mediaUrl);
  const imageUrls = getActivityImageUrls(activity);

  const handleCardPress = () => {
    if (!onToggleFavorite) {
      return;
    }
    const now = Date.now();
    if (now - lastTapRef.current < 320) {
      onToggleFavorite(activity);
      lastTapRef.current = 0;
      return;
    }
    lastTapRef.current = now;
  };

  return (
    <Pressable onPress={handleCardPress} style={[styles.card, shadows.card]}>
      <View style={styles.row}>
        <View style={[styles.iconWrap, {backgroundColor: meta.color}]}>
          <Icon name={meta.icon} size={24} color={colors.textPrimary} />
        </View>
        <View style={styles.body}>
          <AppText
            style={styles.title}
            weight="800"
            numberOfLines={2}
            adjustsFontSizeToFit
            minimumFontScale={0.86}>
            {activity?.title || meta.label}
          </AppText>
          <AppText muted style={styles.time}>
            {formatDayTime(activity?.timestamp || activity?.created_at)}
          </AppText>
        </View>
        {onToggleFavorite ? (
          <Pressable onPress={() => onToggleFavorite(activity)} style={styles.heartButton}>
            <Icon
              name={favorited ? 'heart' : 'heart-outline'}
              size={24}
              color={favorited ? '#F97393' : colors.textSecondary}
            />
          </Pressable>
        ) : null}
      </View>
      {activity?.description ? (
        <AppText muted style={styles.description}>
          {activity.description}
        </AppText>
      ) : null}
      <MediaPreview
        uri={mediaUrl}
        mediaType={mediaType}
        thumbnailUrl={activity?.thumbnail_url}
        imageUrls={imageUrls}
      />
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  iconWrap: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  body: {
    flex: 1,
    minWidth: 0,
  },
  heartButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF5F8',
    marginLeft: spacing.sm,
  },
  title: {
    fontSize: 17,
    flexShrink: 1,
    lineHeight: 21,
    marginBottom: 4,
  },
  description: {
    lineHeight: 21,
    marginTop: spacing.sm,
  },
  time: {
    marginTop: spacing.xs,
    fontSize: 12,
  },
});

export default ActivityCard;
