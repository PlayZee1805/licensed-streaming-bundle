import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const background = '#0B0B0D';
const card = '#17171B';
const ink = '#F5F5F3';
const muted = '#9A9AA2';
const lime = '#D5F56B';

export default function PlanScreen() {
  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.kicker}>YOUR MEMBERSHIP</Text>
        <Text style={styles.title}>All the good{'\n'}stuff, together.</Text>
        <Text style={styles.subtitle}>One simple plan for a curated world of entertainment.</Text>

        <View style={styles.planCard}>
          <View style={styles.planHead}>
            <View>
              <Text style={styles.planName}>Vela Plus</Text>
              <Text style={styles.planCaption}>THE ALL-IN-ONE MEMBERSHIP</Text>
            </View>
            <View style={styles.badge}><Text style={styles.badgeText}>PREVIEW</Text></View>
          </View>
          <View style={styles.divider} />
          <View style={styles.priceLine}>
            <Text style={styles.price}>$9.99</Text>
            <Text style={styles.perMonth}> / month</Text>
          </View>
          <Text style={styles.finePrint}>Sample price only. No charges are made in this prototype.</Text>
          <View style={styles.benefit}><Text style={styles.check}>✓</Text><Text style={styles.benefitText}>A rotating library of films and series</Text></View>
          <View style={styles.benefit}><Text style={styles.check}>✓</Text><Text style={styles.benefitText}>Original audio and curated playlists</Text></View>
          <View style={styles.benefit}><Text style={styles.check}>✓</Text><Text style={styles.benefitText}>One membership, easy to manage</Text></View>
          <Pressable
            accessibilityRole="button"
            style={({ pressed }) => [styles.cta, pressed && styles.pressed]}
            onPress={() =>
              Alert.alert(
                'Not available yet',
                'This is a non-billing prototype. A live subscription requires licensed content and a secure payment provider.',
              )
            }
          >
            <Text style={styles.ctaText}>Join the preview</Text>
            <Text style={styles.ctaText}>↗</Text>
          </Pressable>
          <Text style={styles.cancelNote}>No payment details needed for this preview.</Text>
        </View>

        <View style={styles.noteCard}>
          <Text style={styles.noteTitle}>Built around good stories.</Text>
          <Text style={styles.noteBody}>
            Vela is a concept for a licensed bundle. Availability, catalog, and final pricing will depend on provider agreements.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: background },
  content: { paddingHorizontal: 22, paddingTop: 30, paddingBottom: 30 },
  kicker: { color: lime, fontSize: 10, fontWeight: '800', letterSpacing: 1.8 },
  title: { color: ink, fontSize: 37, fontWeight: '700', lineHeight: 40, letterSpacing: -1.4, marginTop: 14 },
  subtitle: { color: muted, fontSize: 13, lineHeight: 19, marginTop: 10, marginBottom: 25, maxWidth: 295 },
  planCard: { backgroundColor: card, borderColor: '#303036', borderWidth: 1, borderRadius: 22, padding: 20 },
  planHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  planName: { color: ink, fontSize: 20, fontWeight: '700' },
  planCaption: { color: muted, fontSize: 8, fontWeight: '700', letterSpacing: 1.1, marginTop: 5 },
  badge: { backgroundColor: '#292D20', paddingHorizontal: 8, paddingVertical: 6, borderRadius: 6 },
  badgeText: { color: lime, fontSize: 8, fontWeight: '800', letterSpacing: 0.8 },
  divider: { height: 1, backgroundColor: '#303036', marginVertical: 19 },
  priceLine: { flexDirection: 'row', alignItems: 'baseline' },
  price: { color: ink, fontSize: 36, fontWeight: '700', letterSpacing: -1.3 },
  perMonth: { color: muted, fontSize: 13 },
  finePrint: { color: '#73737C', fontSize: 10, marginTop: 4, marginBottom: 18 },
  benefit: { flexDirection: 'row', alignItems: 'center', marginTop: 12 },
  check: { color: lime, fontSize: 14, fontWeight: '800', marginRight: 11 },
  benefitText: { color: '#D4D4D6', fontSize: 12 },
  cta: { backgroundColor: lime, borderRadius: 12, paddingHorizontal: 15, paddingVertical: 14, marginTop: 23, flexDirection: 'row', justifyContent: 'space-between' },
  ctaText: { color: '#171A10', fontSize: 12, fontWeight: '700' },
  cancelNote: { color: '#73737C', fontSize: 9, textAlign: 'center', marginTop: 12 },
  noteCard: { marginTop: 16, padding: 18, backgroundColor: '#151518', borderRadius: 18 },
  noteTitle: { color: ink, fontSize: 13, fontWeight: '700' },
  noteBody: { color: muted, fontSize: 11, lineHeight: 17, marginTop: 7 },
  pressed: { opacity: 0.78 },
});
