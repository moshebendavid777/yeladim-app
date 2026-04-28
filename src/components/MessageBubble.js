import React, {useRef} from 'react';
import {Animated, PanResponder, StyleSheet, View} from 'react-native';
import {MaterialCommunityIcons as Icon} from '@expo/vector-icons';
import AppText from './AppText';
import {colors, radius, spacing} from '../theme';
import {formatTime} from '../utils/format';

const getDeliveryState = message => {
  if (message?.delivery_status) {
    return message.delivery_status;
  }
  if (message?.read_at || message?.read_by_recipient_at) {
    return 'read';
  }
  if (message?.delivered_at || message?.id) {
    return 'delivered';
  }
  return 'sent';
};

const MessageStatusTicks = ({message, showReadReceipts}) => {
  const state = getDeliveryState(message);
  const isRead = state === 'read';
  const icon = state === 'sent' ? 'check' : 'check-all';
  const color = isRead && showReadReceipts ? '#2B8CFF' : colors.textSecondary;

  return <Icon name={icon} size={16} color={color} style={styles.statusIcon} />;
};

const getReplyAuthor = reply => reply?.sender_name || reply?.author || 'Message';
const getReplyBody = reply => reply?.body || reply?.message || '';

const ReplySnippet = ({reply}) => {
  if (!reply) {
    return null;
  }

  return (
    <View style={styles.replySnippet}>
      <AppText style={styles.replyAuthor} weight="800" numberOfLines={1}>
        {getReplyAuthor(reply)}
      </AppText>
      <AppText style={styles.replyBody} numberOfLines={2}>
        {getReplyBody(reply)}
      </AppText>
    </View>
  );
};

const MessageBubble = ({
  message,
  isMine,
  showReadReceipts = true,
  highlighted = false,
  onReply,
}) => {
  const dragX = useRef(new Animated.Value(0)).current;
  const canReply = Boolean(onReply) && !isMine;
  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gesture) =>
        canReply &&
        gesture.dx > 10 &&
        Math.abs(gesture.dy) < 18 &&
        gesture.dx > Math.abs(gesture.dy) * 1.6,
      onPanResponderTerminationRequest: () => false,
      onPanResponderMove: (_, gesture) => {
        if (Math.abs(gesture.dy) > 24 && Math.abs(gesture.dy) > gesture.dx) {
          dragX.setValue(0);
          return;
        }
        dragX.setValue(Math.min(Math.max(gesture.dx, 0), 58));
      },
      onPanResponderRelease: (_, gesture) => {
        if (gesture.dx > 26 && Math.abs(gesture.dy) < 28) {
          onReply?.(message);
        }
        Animated.spring(dragX, {
          toValue: 0,
          useNativeDriver: true,
          speed: 28,
          bounciness: 4,
        }).start();
      },
      onPanResponderTerminate: () => {
        Animated.spring(dragX, {
          toValue: 0,
          useNativeDriver: true,
          speed: 28,
          bounciness: 4,
        }).start();
      },
    }),
  ).current;
  const bubbleTranslateX = dragX.interpolate({
    inputRange: [0, 58],
    outputRange: [0, 36],
    extrapolate: 'clamp',
  });
  const replyIconOpacity = dragX.interpolate({
    inputRange: [6, 26],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });
  const replyIconScale = dragX.interpolate({
    inputRange: [6, 26],
    outputRange: [0.9, 1],
    extrapolate: 'clamp',
  });

  return (
    <View style={[styles.row, isMine ? styles.rowMine : styles.rowOther]}>
      {canReply ? (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.replyDragIcon,
            {
              opacity: replyIconOpacity,
              transform: [{scale: replyIconScale}],
            },
          ]}>
          <Icon name="reply" size={22} color="#8C5CF6" />
        </Animated.View>
      ) : null}
      <Animated.View
        {...(canReply ? panResponder.panHandlers : {})}
        style={[
          styles.bubble,
          isMine ? styles.mine : styles.other,
          highlighted && styles.highlighted,
          {transform: [{translateX: bubbleTranslateX}]},
        ]}>
        <ReplySnippet reply={message?.reply_to || message?.replyTo} />
        <AppText style={styles.messageText}>{message?.body || message?.message}</AppText>
        <View style={styles.metaRow}>
          <AppText muted style={styles.time}>
            {formatTime(message?.created_at || message?.timestamp)}
          </AppText>
          {isMine ? (
            <MessageStatusTicks
              message={message}
              showReadReceipts={showReadReceipts}
            />
          ) : null}
        </View>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    marginBottom: spacing.sm,
    flexDirection: 'row',
    position: 'relative',
  },
  rowMine: {
    justifyContent: 'flex-end',
  },
  rowOther: {
    justifyContent: 'flex-start',
  },
  replyDragIcon: {
    position: 'absolute',
    left: 8,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F2EDFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
    alignSelf: 'center',
  },
  bubble: {
    maxWidth: '82%',
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  mine: {
    backgroundColor: colors.primary,
    borderBottomRightRadius: 8,
  },
  other: {
    backgroundColor: colors.sky,
    borderBottomLeftRadius: 8,
  },
  highlighted: {
    borderWidth: 2,
    borderColor: '#8C5CF6',
  },
  replySnippet: {
    borderLeftWidth: 3,
    borderLeftColor: '#8C5CF6',
    backgroundColor: 'rgba(255,255,255,0.52)',
    borderRadius: 12,
    paddingHorizontal: spacing.sm,
    paddingVertical: 7,
    marginBottom: spacing.xs,
  },
  replyAuthor: {
    fontSize: 12,
    color: '#8C5CF6',
    marginBottom: 2,
  },
  replyBody: {
    fontSize: 12,
    lineHeight: 17,
    color: '#6E6E96',
  },
  messageText: {
    lineHeight: 21,
  },
  time: {
    fontSize: 11,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-end',
    marginTop: 6,
  },
  statusIcon: {
    marginLeft: 4,
  },
});

export default MessageBubble;
