import React, {useRef, useState} from 'react';
import {
  Animated,
  Dimensions,
  FlatList,
  Image,
  Modal,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import {PinchGestureHandler, State} from 'react-native-gesture-handler';
import {MaterialCommunityIcons as Icon} from '@expo/vector-icons';
import {colors, radius, spacing} from '../theme';
import AppText from './AppText';

const screenWidth = Dimensions.get('window').width;

const ZoomableImage = ({uri}) => {
  const scale = useRef(new Animated.Value(1)).current;
  const baseScale = useRef(1);

  const onGestureEvent = Animated.event(
    [{nativeEvent: {scale}}],
    {useNativeDriver: true},
  );

  const onHandlerStateChange = event => {
    if (event.nativeEvent.oldState !== State.ACTIVE) {
      return;
    }
    const nextScale = Math.max(1, Math.min(baseScale.current * event.nativeEvent.scale, 4));
    baseScale.current = nextScale;
    scale.setValue(nextScale);
  };

  const resetZoom = () => {
    baseScale.current = 1;
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

  return (
    <PinchGestureHandler
      onGestureEvent={onGestureEvent}
      onHandlerStateChange={onHandlerStateChange}>
      <Animated.View style={styles.zoomWrap}>
        <Pressable onPress={resetZoom} delayLongPress={220}>
          <Animated.Image
            source={{uri}}
            style={[styles.galleryImage, {transform: [{scale}]}]}
            resizeMode="contain"
          />
        </Pressable>
      </Animated.View>
    </PinchGestureHandler>
  );
};

const MediaPreview = ({
  uri,
  mediaType,
  thumbnailUrl,
  imageUrls,
  imageStyle,
  containerStyle,
}) => {
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const images = imageUrls?.length ? imageUrls : uri && mediaType === 'image' ? [uri] : [];
  const primaryImage = images[0];
  const extraImageCount = Math.max(images.length - 1, 0);

  if (!primaryImage && !uri && !thumbnailUrl) {
    return null;
  }

  if (primaryImage) {
    return (
      <>
        <Pressable
          onPress={() => setGalleryOpen(true)}
          style={[styles.imagePressable, containerStyle]}>
          {extraImageCount ? (
            <>
              <View style={[styles.stackCard, styles.stackCardBack]} />
              <View style={[styles.stackCard, styles.stackCardMiddle]} />
            </>
          ) : null}
          <Image
            source={{uri: primaryImage}}
            style={[styles.image, imageStyle]}
            resizeMode="cover"
          />
          {extraImageCount ? (
            <View style={styles.countBadge}>
              <Icon name="image-multiple-outline" size={16} color={colors.surface} />
              <AppText style={styles.countBadgeText} weight="800">
                +{extraImageCount}
              </AppText>
            </View>
          ) : null}
        </Pressable>

        <Modal visible={galleryOpen} animationType="fade" transparent>
          <View style={styles.gallery}>
            <Pressable
              style={styles.closeButton}
              onPress={() => setGalleryOpen(false)}>
              <Icon name="close" size={26} color={colors.surface} />
            </Pressable>
            <View style={styles.galleryCounter}>
              <AppText style={styles.galleryCounterText} weight="800">
                {activeIndex + 1}/{images.length}
              </AppText>
            </View>
            <FlatList
              data={images}
              keyExtractor={(item, index) => `${item}-${index}`}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              onMomentumScrollEnd={event => {
                const nextIndex = Math.round(
                  event.nativeEvent.contentOffset.x / screenWidth,
                );
                setActiveIndex(nextIndex);
              }}
              renderItem={({item}) => (
                <View style={styles.gallerySlide}>
                  <ZoomableImage uri={item} />
                </View>
              )}
            />
          </View>
        </Modal>
      </>
    );
  }

  return (
    <View style={styles.videoCard}>
      {thumbnailUrl ? (
        <Image source={{uri: thumbnailUrl}} style={styles.image} resizeMode="cover" />
      ) : (
        <View style={styles.videoPlaceholder}>
          <Icon name="video-outline" size={34} color={colors.textPrimary} />
        </View>
      )}
      <View style={styles.playOverlay}>
        <Icon name="play" size={28} color={colors.surface} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  imagePressable: {
    marginTop: spacing.md,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: 200,
    borderRadius: radius.md,
    backgroundColor: colors.sky,
  },
  stackCard: {
    position: 'absolute',
    left: 10,
    right: 10,
    height: 200,
    borderRadius: radius.md,
    backgroundColor: colors.lavender,
  },
  stackCardBack: {
    top: 14,
    opacity: 0.45,
    transform: [{rotate: '2deg'}],
  },
  stackCardMiddle: {
    top: 7,
    opacity: 0.75,
    transform: [{rotate: '-1deg'}],
  },
  countBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    minWidth: 58,
    height: 34,
    borderRadius: 17,
    paddingHorizontal: 10,
    backgroundColor: 'rgba(23, 24, 76, 0.78)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  countBadgeText: {
    color: colors.surface,
    fontSize: 14,
  },
  videoCard: {
    marginTop: spacing.md,
    position: 'relative',
  },
  videoPlaceholder: {
    height: 200,
    borderRadius: radius.md,
    backgroundColor: colors.sky,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playOverlay: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    width: 56,
    height: 56,
    borderRadius: 28,
    marginTop: -28,
    marginLeft: -28,
    backgroundColor: 'rgba(46, 46, 46, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  gallery: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.94)',
    justifyContent: 'center',
  },
  gallerySlide: {
    width: screenWidth,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
  },
  zoomWrap: {
    width: '100%',
    height: '82%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  galleryImage: {
    width: '100%',
    height: '100%',
  },
  closeButton: {
    position: 'absolute',
    top: 54,
    right: 20,
    zIndex: 2,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  galleryCounter: {
    position: 'absolute',
    top: 58,
    alignSelf: 'center',
    zIndex: 2,
    minWidth: 60,
    height: 36,
    borderRadius: 18,
    paddingHorizontal: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  galleryCounterText: {
    color: colors.surface,
    fontSize: 14,
  },
});

export default MediaPreview;
