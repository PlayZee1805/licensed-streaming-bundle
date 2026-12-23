import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { usePlanData } from '../../context/PlanDataContext';

const background = '#0B0B0D';
const ink = '#F5F5F3';
const muted = '#9A9AA2';
const lime = '#D5F56B';

const reminders = [
  ['Check each service’s rules', 'Family and household plans can limit who is eligible to join. Confirm the current terms before inviting anyone.'],
  ['Keep account access private', 'Never enter or share service passwords here. Planmate only tracks names, costs, and manually recorded contributions.'],
  ['Payments happen elsewhere', 'Planmate does not move money or verify transfers. Mark a contribution received only after you confirm it.'],
];

export default function InfoScreen() {
  const { cloudConfigured, session, isSyncing, syncError, reminderError, signOut } = usePlanData();
  const [accountError, setAccountError] = useState('');
  const syncLabel = !cloudConfigured
    ? 'Demo mode'
    : isSyncing
      ? 'Syncing…'
      : syncError
        ? 'Sync needs attention'
        : 'Cloud sync on';

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.kicker}>A FEW IMPORTANT NOTES</Text>
        <Text style={styles.title}>Share fairly.</Text>
        <Text style={styles.subtitle}>Planmate helps you keep track; it doesn't provide or sell subscriptions.</Text>

        <View style={styles.previewCard}>
          <View style={styles.previewIcon}><Text style={styles.previewIconText}>✓</Text></View>
          <View style={styles.previewInfo}>
            <Text style={styles.previewTitle}>{syncLabel}</Text>
            <Text style={styles.previewCopy}>
              {cloudConfigured
                ? `Signed in as ${session?.user.email ?? 'your account'}. Your plans and payment status sync across devices.`
                : 'Example plans reset when you close the app. Add Supabase settings to enable account sign-in and cloud sync.'}
            </Text>
          </View>
        </View>

        {cloudConfigured && (
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              setAccountError('');
              void signOut().catch((error: unknown) =>
                setAccountError(error instanceof Error ? error.message : 'Could not sign out.'),
              );
            }}
            style={styles.signOutButton}
          >
            <Text style={styles.signOutText}>Sign out</Text>
          </Pressable>
        )}
        {!!(syncError || accountError || reminderError) && (
          <Text accessibilityRole="alert" style={styles.error}>
            {accountError || syncError || reminderError}
          </Text>
        )}

        <Text style={styles.sectionTitle}>Good to know</Text>
        {reminders.map(([title, body], index) => (
          <View key={title} style={styles.reminderCard}>
            <Text style={styles.number}>{String(index + 1).padStart(2, '0')}</Text>
            <View style={styles.reminderContent}>
              <Text style={styles.reminderTitle}>{title}</Text>
              <Text style={styles.reminderBody}>{body}</Text>
            </View>
          </View>
        ))}

        <Text style={styles.footer}>PLANMATE · SHARED COST TRACKER</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: background },
  content: { paddingHorizontal: 22, paddingTop: 30, paddingBottom: 30 },
  kicker: { color: lime, fontSize: 10, fontWeight: '800', letterSpacing: 1.7 },
  title: { color: ink, fontSize: 36, fontWeight: '700', letterSpacing: -1.2, marginTop: 13 },
  subtitle: { color: muted, fontSize: 12, lineHeight: 18, marginTop: 8, marginBottom: 21 },
  previewCard: { flexDirection: 'row', alignItems: 'center', padding: 15, borderRadius: 16, backgroundColor: '#17171B', borderWidth: 1, borderColor: '#2C2C31' },
  previewIcon: { width: 34, height: 34, borderRadius: 11, backgroundColor: '#293021', alignItems: 'center', justifyContent: 'center' },
  previewIconText: { color: lime, fontSize: 14, fontWeight: '800' },
  previewInfo: { flex: 1, marginLeft: 11 },
  previewTitle: { color: ink, fontSize: 11, fontWeight: '700' },
  previewCopy: { color: muted, fontSize: 9, lineHeight: 13, marginTop: 4 },
  signOutButton: { alignSelf: 'flex-start', backgroundColor: '#24242A', borderRadius: 9, paddingHorizontal: 12, paddingVertical: 9, marginTop: 11 },
  signOutText: { color: ink, fontSize: 9, fontWeight: '700' },
  error: { color: '#FF9C8E', fontSize: 9, lineHeight: 14, marginTop: 9 },
  sectionTitle: { color: ink, fontSize: 16, fontWeight: '700', marginTop: 28, marginBottom: 12 },
  reminderCard: { flexDirection: 'row', padding: 15, marginBottom: 9, borderRadius: 15, backgroundColor: '#17171B' },
  number: { color: lime, fontSize: 9, fontWeight: '800', marginRight: 12, marginTop: 1 },
  reminderContent: { flex: 1 },
  reminderTitle: { color: ink, fontSize: 11, fontWeight: '700' },
  reminderBody: { color: muted, fontSize: 9, lineHeight: 14, marginTop: 5 },
  footer: { color: '#5E5E65', letterSpacing: 1, fontSize: 8, textAlign: 'center', marginTop: 26 },
});
