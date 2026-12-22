import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { usePlanData } from '../context/PlanDataContext';

const background = '#0B0B0D';
const ink = '#F5F5F3';
const muted = '#9A9AA2';
const lime = '#D5F56B';

export default function AuthScreen() {
  const { signIn, signUp } = usePlanData();
  const [isCreatingAccount, setIsCreatingAccount] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submit = async () => {
    setError('');
    setMessage('');
    if (!email.trim() || !password) {
      setError('Enter your email and password.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (isCreatingAccount) {
        const signedIn = await signUp(email, password);
        setMessage(
          signedIn
            ? 'Account created. Your plans will sync to this account.'
            : 'Account created. Check your email to confirm it, then sign in.',
        );
        if (!signedIn) setIsCreatingAccount(false);
      } else {
        await signIn(email, password);
      }
    } catch (submitError) {
      setError(
        submitError instanceof Error ? submitError.message : 'Could not authenticate. Try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const changeMode = () => {
    setIsCreatingAccount((current) => !current);
    setError('');
    setMessage('');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.content}>
          <Text style={styles.kicker}>SHARED COSTS, SIMPLIFIED</Text>
          <Text style={styles.wordmark}>planmate<Text style={styles.dot}>.</Text></Text>
          <Text style={styles.title}>
            {isCreatingAccount ? 'Create your account.' : 'Welcome back.'}
          </Text>
          <Text style={styles.subtitle}>
            {isCreatingAccount
              ? 'Sign up to keep your plans safely synced across devices.'
              : 'Sign in to see your shared plans and contribution records.'}
          </Text>

          <Text style={styles.label}>EMAIL</Text>
          <TextInput
            accessibilityLabel="Email"
            autoCapitalize="none"
            autoComplete="email"
            autoCorrect={false}
            keyboardType="email-address"
            onChangeText={setEmail}
            placeholder="you@example.com"
            placeholderTextColor="#686870"
            style={styles.input}
            value={email}
          />

          <Text style={styles.passwordLabel}>PASSWORD</Text>
          <TextInput
            accessibilityLabel="Password"
            autoCapitalize="none"
            autoComplete={isCreatingAccount ? 'new-password' : 'current-password'}
            onChangeText={setPassword}
            onSubmitEditing={() => void submit()}
            placeholder="At least 6 characters"
            placeholderTextColor="#686870"
            secureTextEntry
            style={styles.input}
            value={password}
          />

          {!!error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
          {!!message && <Text style={styles.message}>{message}</Text>}

          <Pressable
            accessibilityRole="button"
            disabled={isSubmitting}
            onPress={() => void submit()}
            style={({ pressed }) => [styles.submitButton, pressed && styles.pressed, isSubmitting && styles.disabled]}
          >
            <Text style={styles.submitButtonText}>
              {isSubmitting ? 'Please wait…' : isCreatingAccount ? 'Create account' : 'Sign in'}
            </Text>
          </Pressable>

          <Pressable accessibilityRole="button" onPress={changeMode} style={styles.modeButton}>
            <Text style={styles.modeText}>
              {isCreatingAccount ? 'Already have an account? Sign in' : 'New to Planmate? Create account'}
            </Text>
          </Pressable>

          <Text style={styles.privacyNote}>
            Your account syncs plan names, participant names, costs, and manually recorded payment status. Never store service passwords here.
          </Text>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, justifyContent: 'center' },
  safeArea: { flex: 1, backgroundColor: background },
  content: { paddingHorizontal: 24, paddingVertical: 28 },
  kicker: { color: lime, fontSize: 9, fontWeight: '800', letterSpacing: 1.7 },
  wordmark: { color: ink, fontSize: 31, fontWeight: '800', letterSpacing: -1.6, marginTop: 4 },
  dot: { color: lime },
  title: { color: ink, fontSize: 29, fontWeight: '700', letterSpacing: -0.8, marginTop: 32 },
  subtitle: { color: muted, fontSize: 12, lineHeight: 18, marginTop: 8, marginBottom: 26 },
  label: { color: '#B5B5BC', fontSize: 9, fontWeight: '800', letterSpacing: 1.1, marginBottom: 8 },
  passwordLabel: { color: '#B5B5BC', fontSize: 9, fontWeight: '800', letterSpacing: 1.1, marginTop: 18, marginBottom: 8 },
  input: { color: ink, fontSize: 12, backgroundColor: '#17171B', borderColor: '#303036', borderWidth: 1, borderRadius: 11, paddingHorizontal: 13, paddingVertical: 13 },
  error: { color: '#FF9C8E', fontSize: 10, lineHeight: 15, marginTop: 12 },
  message: { color: lime, fontSize: 10, lineHeight: 15, marginTop: 12 },
  submitButton: { backgroundColor: lime, borderRadius: 12, paddingVertical: 14, alignItems: 'center', marginTop: 22 },
  submitButtonText: { color: '#171A10', fontWeight: '700', fontSize: 11 },
  modeButton: { alignItems: 'center', paddingVertical: 14 },
  modeText: { color: ink, fontSize: 10, fontWeight: '600' },
  privacyNote: { color: muted, fontSize: 9, lineHeight: 14, marginTop: 18, textAlign: 'center' },
  pressed: { opacity: 0.75 },
  disabled: { opacity: 0.6 },
});
