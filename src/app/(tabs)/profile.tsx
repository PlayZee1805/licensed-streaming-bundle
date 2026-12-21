import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const background = '#0B0B0D';
const ink = '#F5F5F3';
const muted = '#9A9AA2';
const lime = '#D5F56B';

const reminders = [
  ['Check each service’s rules', 'Family and household plans can limit who is eligible to join. Confirm the current terms before inviting anyone.'],
  ['Keep account access private', 'Never enter or share service passwords here. Planmate only tracks names, costs, and manually recorded contributions.'],
  ['Payments happen elsewhere', 'This preview does not move money or verify transfers. Mark a contribution received only after you confirm it.'],
];

export default function InfoScreen() {
  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.kicker}>A FEW IMPORTANT NOTES</Text>
        <Text style={styles.title}>Share fairly.</Text>
        <Text style={styles.subtitle}>Planmate helps you keep track; it doesn't provide or sell subscriptions.</Text>

        <View style={styles.previewCard}>
          <View style={styles.previewIcon}><Text style={styles.previewIconText}>✓</Text></View>
          <View style={styles.previewInfo}>
            <Text style={styles.previewTitle}>Local preview</Text>
            <Text style={styles.previewCopy}>Example plans and payment status reset when you close the app.</Text>
          </View>
        </View>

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
  sectionTitle: { color: ink, fontSize: 16, fontWeight: '700', marginTop: 28, marginBottom: 12 },
  reminderCard: { flexDirection: 'row', padding: 15, marginBottom: 9, borderRadius: 15, backgroundColor: '#17171B' },
  number: { color: lime, fontSize: 9, fontWeight: '800', marginRight: 12, marginTop: 1 },
  reminderContent: { flex: 1 },
  reminderTitle: { color: ink, fontSize: 11, fontWeight: '700' },
  reminderBody: { color: muted, fontSize: 9, lineHeight: 14, marginTop: 5 },
  footer: { color: '#5E5E65', letterSpacing: 1, fontSize: 8, textAlign: 'center', marginTop: 26 },
});
