import React from 'react';
import {KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View} from 'react-native';
import {LinearGradient} from 'expo-linear-gradient';
import {SafeAreaView} from 'react-native-safe-area-context';

const Screen = ({
  children,
  scroll = false,
  contentStyle,
  keyboard = false,
  plain = false,
}) => {
  const Container = scroll ? ScrollView : View;
  const containerProps = scroll
    ? {
        contentContainerStyle: [styles.scrollContent, contentStyle],
        keyboardShouldPersistTaps: 'handled',
        showsVerticalScrollIndicator: false,
      }
    : {style: [styles.content, contentStyle]};

  const content = (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <Container {...containerProps}>{children}</Container>
    </SafeAreaView>
  );

  const body = plain ? (
    <View style={styles.plain}>{content}</View>
  ) : (
    <LinearGradient
      colors={['#FFFDFB', '#FFFDFB', '#FFFDFB']}
      locations={[0, 0.18, 1]}
      style={styles.gradient}>
      {content}
    </LinearGradient>
  );

  if (!keyboard) {
    return body;
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {body}
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  flex: {flex: 1},
  gradient: {flex: 1},
  plain: {flex: 1, backgroundColor: '#FFFDFB'},
  safeArea: {flex: 1},
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 32,
  },
});

export default Screen;
