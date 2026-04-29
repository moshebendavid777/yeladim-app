import React, {useState} from 'react';
import {Alert, StyleSheet, View} from 'react-native';
import Screen from '../components/Screen';
import SectionHeader from '../components/SectionHeader';
import AppInput from '../components/AppInput';
import AppButton from '../components/AppButton';
import {useAuth} from '../context/AuthContext';
import {colors, radius, shadows, spacing} from '../theme';

const SignupWithCodeScreen = () => {
  const {signupWithCode} = useAuth();
  const [form, setForm] = useState({
    invite_code: '',
    full_name: '',
    email: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!form.invite_code || !form.full_name || !form.email || !form.password) {
      Alert.alert('Missing details', 'Please complete all fields.');
      return;
    }

    setLoading(true);
    try {
      await signupWithCode(form);
    } catch (error) {
      Alert.alert('Sign up failed', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen scroll keyboard contentStyle={styles.content}>
      <View style={[styles.card, shadows.card]}>
        <SectionHeader
          title="Set up your parent account"
          subtitle="Use the invite code from your school to securely connect to your child’s classroom."
        />
        <AppInput
          label="Invite Code"
          value={form.invite_code}
          onChangeText={invite_code =>
            setForm(current => ({...current, invite_code}))
          }
          autoCapitalize="characters"
          placeholder="DAYCARE-1234"
          style={styles.field}
        />
        <AppInput
          label="Full Name"
          value={form.full_name}
          onChangeText={full_name =>
            setForm(current => ({...current, full_name}))
          }
          autoCapitalize="words"
          placeholder="Your full name"
          style={styles.field}
        />
        <AppInput
          label="Email"
          value={form.email}
          onChangeText={email => setForm(current => ({...current, email}))}
          keyboardType="email-address"
          autoCapitalize="none"
          placeholder="parent@example.com"
          style={styles.field}
        />
        <AppInput
          label="Password"
          value={form.password}
          onChangeText={password => setForm(current => ({...current, password}))}
          secureTextEntry
          placeholder="Choose a secure password"
          style={styles.field}
        />
        <AppButton label="Create Account" onPress={submit} loading={loading} />
      </View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  content: {
    paddingTop: spacing.lg,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  field: {
    marginBottom: spacing.md,
  },
});

export default SignupWithCodeScreen;
