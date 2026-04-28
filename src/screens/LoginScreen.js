import React, {useEffect, useRef, useState} from 'react';
import {
  Alert,
  Animated,
  Easing,
  Image,
  Keyboard,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import {LinearGradient} from 'expo-linear-gradient';
import {MaterialCommunityIcons as Icon} from '@expo/vector-icons';
import Screen from '../components/Screen';
import AppText from '../components/AppText';
import {useAuth} from '../context/AuthContext';
import {shadows} from '../theme';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const LoginField = ({
  icon,
  placeholder,
  value,
  onChangeText,
  secureTextEntry,
  right,
  autoCapitalize,
  keyboardType,
  onFocus,
  onBlur,
}) => (
  <View style={[styles.fieldCard, shadows.card]}>
    <Icon name={icon} size={28} color="#8B5CF6" style={styles.fieldIcon} />
    <TextInput
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor="#7C7CA5"
      secureTextEntry={secureTextEntry}
      autoCapitalize={autoCapitalize}
      keyboardType={keyboardType}
      onFocus={onFocus}
      onBlur={onBlur}
      style={styles.fieldInput}
    />
    {right}
  </View>
);

const DecorativeDot = ({style, size, color, animatedValue}) => (
  <Animated.View
    style={[
      {
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: color,
      },
      style,
      {transform: [{translateY: animatedValue}]},
    ]}
  />
);

const LoginScreen = ({navigation}) => {
  const {login} = useAuth();
  const [form, setForm] = useState({email: '', password: ''});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const [inputFocused, setInputFocused] = useState(false);

  const heroOpacity = useRef(new Animated.Value(0)).current;
  const heroTranslate = useRef(new Animated.Value(18)).current;
  const formOpacity = useRef(new Animated.Value(0)).current;
  const formTranslate = useRef(new Animated.Value(24)).current;
  const floatSun = useRef(new Animated.Value(0)).current;
  const floatCloud = useRef(new Animated.Value(0)).current;
  const buttonScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(heroOpacity, {
        toValue: 1,
        duration: 650,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(heroTranslate, {
        toValue: 0,
        duration: 650,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(formOpacity, {
        toValue: 1,
        delay: 130,
        duration: 650,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(formTranslate, {
        toValue: 0,
        delay: 130,
        duration: 650,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();

    const createFloatLoop = animatedValue =>
      Animated.loop(
        Animated.sequence([
          Animated.timing(animatedValue, {
            toValue: -8,
            duration: 2200,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
          Animated.timing(animatedValue, {
            toValue: 0,
            duration: 2200,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
        ]),
      );

    const sunLoop = createFloatLoop(floatSun);
    const cloudLoop = createFloatLoop(floatCloud);
    sunLoop.start();
    cloudLoop.start();

    return () => {
      sunLoop.stop();
      cloudLoop.stop();
    };
  }, [
    floatCloud,
    floatSun,
    formOpacity,
    formTranslate,
    heroOpacity,
    heroTranslate,
  ]);

  useEffect(() => {
    const showKeyboard = () => setKeyboardVisible(true);
    const hideKeyboard = () => setKeyboardVisible(false);
    const subscriptions = [
      Keyboard.addListener('keyboardWillShow', showKeyboard),
      Keyboard.addListener('keyboardDidShow', showKeyboard),
      Keyboard.addListener('keyboardWillHide', hideKeyboard),
      Keyboard.addListener('keyboardDidHide', hideKeyboard),
    ];

    return () => {
      subscriptions.forEach(subscription => subscription.remove());
    };
  }, []);

  const submit = async () => {
    if (!form.email || !form.password) {
      Alert.alert('Missing details', 'Please enter your email and password.');
      return;
    }

    setLoading(true);
    try {
      await login(form);
    } catch (error) {
      Alert.alert('Unable to sign in', error.message);
    } finally {
      setLoading(false);
    }
  };

  const onButtonPressIn = () => {
    Animated.spring(buttonScale, {
      toValue: 0.98,
      useNativeDriver: true,
      speed: 20,
      bounciness: 6,
    }).start();
  };

  const onButtonPressOut = () => {
    Animated.spring(buttonScale, {
      toValue: 1,
      useNativeDriver: true,
      speed: 20,
      bounciness: 6,
    }).start();
  };

  const hideGroundScene = keyboardVisible || inputFocused;

  return (
    <Screen keyboard plain contentStyle={styles.content}>
      <View style={styles.scene}>
        <Animated.View style={[styles.sunWrap, {transform: [{translateY: floatSun}]}]}>
          <Image
            source={require('../../assets/images/sun_app.png')}
            style={styles.sunImage}
            resizeMode="contain"
          />
        </Animated.View>

        <DecorativeDot
          size={14}
          color="#A5D8FF"
          style={styles.blueDot}
          animatedValue={floatCloud}
        />
        <DecorativeDot
          size={16}
          color="#C4B5FD"
          style={styles.purpleDot}
          animatedValue={floatCloud}
        />

        <View
          style={[
            styles.centerBlock,
            hideGroundScene && styles.centerBlockKeyboard,
          ]}>
          <Animated.View
            style={[
              styles.hero,
              {
                opacity: heroOpacity,
                transform: [{translateY: heroTranslate}],
              },
            ]}>
            <Image
              source={require('../../assets/images/logo_app.png')}
              style={styles.logoImage}
              resizeMode="contain"
            />

            <AppText style={styles.brandTitle} weight="800">
              Yeladim
            </AppText>
            <AppText style={styles.brandSubtitle}>Daycare Companion</AppText>

          </Animated.View>

          <Animated.View
            style={[
              styles.formWrap,
              {
                opacity: formOpacity,
                transform: [{translateY: formTranslate}],
              },
            ]}>
            <LoginField
              icon="email-outline"
              placeholder="Email address"
              value={form.email}
              onChangeText={email => setForm(current => ({...current, email}))}
              autoCapitalize="none"
              keyboardType="email-address"
              onFocus={() => setInputFocused(true)}
              onBlur={() => setInputFocused(false)}
            />

            <LoginField
              icon="lock-outline"
              placeholder="Password"
              value={form.password}
              onChangeText={password =>
                setForm(current => ({...current, password}))
              }
              secureTextEntry={!showPassword}
              onFocus={() => setInputFocused(true)}
              onBlur={() => setInputFocused(false)}
              right={
                <Pressable onPress={() => setShowPassword(current => !current)}>
                  <Icon
                    name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                    size={28}
                    color="#7C7CA5"
                  />
                </Pressable>
              }
            />

            <Pressable style={styles.forgotWrap}>
              <AppText style={styles.forgotText} weight="700">
                Forgot password?
              </AppText>
            </Pressable>

            <AnimatedPressable
              onPress={submit}
              onPressIn={onButtonPressIn}
              onPressOut={onButtonPressOut}
              disabled={loading}
              style={[styles.loginButtonWrap, {transform: [{scale: buttonScale}]}]}>
              <LinearGradient
                colors={['#7C4DFF', '#9659FF']}
                start={{x: 0, y: 0}}
                end={{x: 1, y: 0}}
                style={styles.loginButton}>
                <AppText style={styles.loginButtonText} weight="800">
                  {loading ? 'Logging In...' : 'Log In'}
                </AppText>
              </LinearGradient>
            </AnimatedPressable>

            <View style={styles.signupRow}>
              <AppText style={styles.signupCopy}>New to Yeladim? </AppText>
              <Pressable onPress={() => navigation.navigate('SignupWithCode')}>
                <AppText style={styles.signupLink} weight="800">
                  Sign up
                </AppText>
              </Pressable>
            </View>

            <AppText style={styles.demoHint} muted>
              Demo logins: `parent` / `demo`, `teacher` / `demo`, `admin` / `demo`
            </AppText>
          </Animated.View>
        </View>

        {!hideGroundScene && (
          <View pointerEvents="none" style={styles.groundScene}>
            <Image
              source={require('../../assets/images/bottom_playground.png')}
              style={styles.groundImage}
              resizeMode="contain"
            />
          </View>
        )}
      </View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  content: {
    flex: 1,
    paddingHorizontal: 0,
    paddingBottom: 0,
  },
  scene: {
    flex: 1,
    backgroundColor: '#FFFDFB',
    overflow: 'hidden',
    paddingHorizontal: 24,
    paddingTop: 18,
  },
  topBlobLeft: {
    position: 'absolute',
    top: -70,
    left: -90,
    width: 260,
    height: 260,
    borderRadius: 140,
    backgroundColor: '#E9E7FF',
  },
  topBlobRight: {
    position: 'absolute',
    top: 330,
    right: -120,
    width: 270,
    height: 350,
    borderRadius: 150,
    backgroundColor: '#FFF3D9',
    opacity: 0.55,
  },
  sunWrap: {
    position: 'absolute',
    top: 52,
    right: 40,
    width: 90,
    height: 90,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sunImage: {
    width: 90,
    height: 90,
  },
  sun: {
    width: 78,
    height: 78,
    borderRadius: 39,
    backgroundColor: '#FFCA4B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sunFaceRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 6,
    marginBottom: 2,
  },
  sunEye: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#3C2F2F',
  },
  sunSmile: {
    fontSize: 20,
    color: '#3C2F2F',
    lineHeight: 20,
  },
  sunRayTop: {
    position: 'absolute',
    top: 0,
    width: 5,
    height: 18,
    borderRadius: 4,
    backgroundColor: '#FFC229',
  },
  sunRayRight: {
    position: 'absolute',
    right: 2,
    width: 18,
    height: 5,
    borderRadius: 4,
    backgroundColor: '#FFC229',
  },
  sunRayBottom: {
    position: 'absolute',
    bottom: 0,
    width: 5,
    height: 18,
    borderRadius: 4,
    backgroundColor: '#FFC229',
  },
  sunRayLeft: {
    position: 'absolute',
    left: 2,
    width: 18,
    height: 5,
    borderRadius: 4,
    backgroundColor: '#FFC229',
  },
  blueDot: {
    position: 'absolute',
    top: 336,
    left: 58,
  },
  purpleDot: {
    position: 'absolute',
    bottom: 128,
    left: 26,
  },
  floatingHeart: {
    position: 'absolute',
    top: 302,
    right: 86,
  },
  centerBlock: {
    flex: 1,
    justifyContent: 'center',
    paddingBottom: 150,
  },
  centerBlockKeyboard: {
    paddingBottom: 0,
  },
  hero: {
    alignItems: 'center',
  },
  logoImage: {
    width: 96,
    height: 96,
    marginBottom: 2,
  },
  roof: {
    position: 'absolute',
    top: 6,
    width: 146,
    height: 14,
    borderRadius: 10,
    backgroundColor: '#8B5CF6',
    transform: [{rotate: '-39deg'}],
  },
  roofHeart: {
    position: 'absolute',
    top: 32,
  },
  kidLeft: {
    position: 'absolute',
    left: 34,
    bottom: 8,
  },
  kidRight: {
    position: 'absolute',
    right: 34,
    bottom: 8,
  },
  brandTitle: {
    fontSize: 34,
    color: '#16174B',
  },
  brandSubtitle: {
    fontSize: 14,
    color: '#79759A',
    marginTop: 0,
  },
  formWrap: {
    marginTop: 20,
  },
  fieldCard: {
    minHeight: 58,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  fieldIcon: {
    marginRight: 12,
  },
  fieldInput: {
    flex: 1,
    fontSize: 16,
    color: '#16174B',
    paddingVertical: 12,
  },
  forgotWrap: {
    alignSelf: 'flex-end',
    marginTop: 0,
    marginBottom: 12,
  },
  forgotText: {
    color: '#8D6BFF',
    fontSize: 14,
  },
  loginButtonWrap: {
    marginBottom: 14,
  },
  loginButton: {
    minHeight: 58,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#7C4DFF',
    shadowOpacity: 0.26,
    shadowRadius: 22,
    shadowOffset: {width: 0, height: 8},
  },
  loginButtonText: {
    color: '#FFFFFF',
    fontSize: 19,
  },
  signupRow: {
    marginTop: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  signupCopy: {
    fontSize: 14,
    color: '#77769A',
  },
  signupLink: {
    fontSize: 14,
    color: '#8A63FF',
  },
  demoHint: {
    marginTop: 8,
    fontSize: 11,
    lineHeight: 15,
    textAlign: 'center',
    color: '#8A88A8',
  },
  groundScene: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 152,
    justifyContent: 'flex-end',
    zIndex: 1,
  },
  groundImage: {
    width: '100%',
    height: 152,
  },
  hill: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 118,
    borderTopLeftRadius: 80,
    borderTopRightRadius: 80,
  },
  playSet: {
    position: 'absolute',
    left: 28,
    bottom: 34,
    width: 116,
    height: 120,
  },
  playRoof: {
    width: 84,
    height: 18,
    borderRadius: 12,
    backgroundColor: '#8B63F6',
    marginLeft: 6,
  },
  playLegRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginTop: 8,
  },
  playLeg: {
    width: 8,
    height: 76,
    borderRadius: 6,
    backgroundColor: '#8B63F6',
    marginRight: 20,
  },
  slide: {
    width: 56,
    height: 58,
    borderTopLeftRadius: 28,
    borderBottomLeftRadius: 18,
    borderBottomRightRadius: 12,
    backgroundColor: '#8B63F6',
    transform: [{skewX: '-25deg'}],
  },
  house: {
    position: 'absolute',
    left: '50%',
    bottom: 30,
    width: 156,
    marginLeft: -78,
    alignItems: 'center',
  },
  houseRoof: {
    width: 160,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#8B63F6',
  },
  houseBody: {
    width: 138,
    height: 94,
    borderRadius: 20,
    backgroundColor: '#FFEAB8',
    marginTop: -4,
    alignItems: 'center',
    justifyContent: 'flex-end',
    flexDirection: 'row',
    paddingBottom: 12,
  },
  windowLeft: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 3,
    borderColor: '#9C8BFF',
    marginRight: 22,
    marginBottom: 24,
  },
  windowRight: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 3,
    borderColor: '#9C8BFF',
    marginLeft: 22,
    marginBottom: 24,
  },
  door: {
    width: 34,
    height: 50,
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    backgroundColor: '#FFC94A',
  },
  tree: {
    position: 'absolute',
    right: 26,
    bottom: 30,
    alignItems: 'center',
  },
  treeTop: {
    width: 74,
    height: 98,
    borderRadius: 38,
    backgroundColor: '#8ED081',
  },
  treeTrunk: {
    width: 10,
    height: 64,
    backgroundColor: '#B96B46',
    marginTop: -8,
    borderRadius: 6,
  },
});

export default LoginScreen;
