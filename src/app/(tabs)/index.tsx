import { Link, router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { formatMoney, getOutstandingAmount, getShareAmount, usePlanData } from '../../context/PlanDataContext';

const ink = '#F5F5F3';
const muted = '#9A9AA2';
const accent = '#D5F56B';
const page = '#0B0B0D';

export default function OverviewScreen() {
  const { plans } = usePlanData();
  const totalMonthly = plans.reduce((total, plan) => total + plan.monthlyCost, 0);
  const outstanding = getOutstandingAmount(plans);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.topBar}>
          <View>
            <Text style={styles.eyebrow}>SHARED COSTS, SIMPLIFIED</Text>
            <Text style={styles.wordmark}>planmate<Text style={styles.wordmarkDot}>.</Text></Text>
          </View>
          <View style={styles.avatar}><Text style={styles.avatarText}>Y</Text></View>
        </View>

        <Text style={styles.headline}>Your plans,{'\n'}all in order.</Text>
        <Text style={styles.subhead}>Keep track of shared monthly costs with your circle.</Text>

        <View style={styles.summaryCard}>
          <View style={styles.summaryHeading}>
            <View>
              <Text style={styles.summaryLabel}>SHARED PLAN BILLS</Text>
              <Text style={styles.total}>{formatMoney(totalMonthly)}<Text style={styles.perMonth}> / month</Text></Text>
            </View>
            <View style={styles.summaryIcon}><Text style={styles.summaryIconText}>↗</Text></View>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.outstandingRow}>
            <View>
              <Text style={styles.outstandingLabel}>Still to collect</Text>
              <Text style={styles.outstanding}>{formatMoney(outstanding)}</Text>
            </View>
            <Text style={styles.planCount}>{plans.length} {plans.length === 1 ? 'plan' : 'plans'}</Text>
          </View>
        </View>

        <View style={styles.sectionHeading}>
          <Text style={styles.sectionTitle}>Your plans</Text>
          <Link href="/plan" asChild>
            <Pressable accessibilityRole="button"><Text style={styles.linkText}>See all ↗</Text></Pressable>
          </Link>
        </View>

        {plans.map((plan, index) => {
          const shareAmount = getShareAmount(plan);
          const dueCount = plan.members.filter((member) => member.status === 'due').length;
          const friendCount = plan.members.length - 1;
          return (
            <View key={plan.id} style={styles.planCard}>
              <View style={styles.planCardTop}>
                <View style={[styles.planIcon, index % 2 === 0 ? styles.musicIcon : styles.videoIcon]}>
                  <Text style={styles.planIconText}>{index % 2 === 0 ? '♫' : '▶'}</Text>
                </View>
                <View style={styles.planSummary}>
                  <Text style={styles.planName}>{plan.name}</Text>
                  <Text style={styles.planSubline}>{friendCount} {friendCount === 1 ? 'friend' : 'friends'} · {formatMoney(plan.monthlyCost)}/mo total</Text>
                </View>
                <Text style={styles.planArrow}>›</Text>
              </View>
              <View style={styles.planCardBottom}>
                <Text style={styles.shareLabel}>{formatMoney(shareAmount)}<Text style={styles.shareCaption}> per person</Text></Text>
                <View style={[styles.statusPill, dueCount > 0 ? styles.duePill : styles.paidPill]}>
                  <Text style={[styles.statusText, dueCount > 0 ? styles.dueText : styles.paidText]}>
                    {dueCount > 0 ? `${dueCount} payment${dueCount === 1 ? '' : 's'} due` : 'All received'}
                  </Text>
                </View>
              </View>
            </View>
          );
        })}

        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/plan')}
          style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}
        >
          <Text style={styles.primaryButtonText}>Review contributions</Text>
          <Text style={styles.primaryButtonText}>↗</Text>
        </Pressable>

        <View style={styles.notice}>
          <Text style={styles.noticeMark}>i</Text>
          <Text style={styles.noticeText}>
            Sample amounts only. Invite only people permitted by each service's current plan terms.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: page },
  content: { paddingHorizontal: 22, paddingBottom: 28 },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 9 },
  eyebrow: { color: muted, fontSize: 9, fontWeight: '700', letterSpacing: 1.8 },
  wordmark: { color: ink, fontSize: 29, fontWeight: '800', letterSpacing: -1.5, marginTop: 2 },
  wordmarkDot: { color: accent },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#29292E', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#414148' },
  avatarText: { color: ink, fontWeight: '700', fontSize: 14 },
  headline: { color: ink, fontSize: 38, fontWeight: '700', lineHeight: 41, letterSpacing: -1.6, marginTop: 30 },
  subhead: { color: muted, fontSize: 12, lineHeight: 18, marginTop: 9, marginBottom: 21, maxWidth: 290 },
  summaryCard: { padding: 18, borderRadius: 21, backgroundColor: '#191A16', borderWidth: 1, borderColor: '#30332A' },
  summaryHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  summaryLabel: { color: accent, fontSize: 9, fontWeight: '800', letterSpacing: 1.1 },
  total: { color: ink, fontSize: 30, fontWeight: '700', letterSpacing: -0.8, marginTop: 7 },
  perMonth: { color: muted, fontSize: 11, fontWeight: '500', letterSpacing: 0 },
  summaryIcon: { width: 39, height: 39, borderRadius: 13, backgroundColor: accent, justifyContent: 'center', alignItems: 'center' },
  summaryIconText: { color: '#171A10', fontWeight: '800', fontSize: 17 },
  summaryDivider: { height: 1, backgroundColor: '#30332A', marginVertical: 16 },
  outstandingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  outstandingLabel: { color: '#B9BAAF', fontSize: 10 },
  outstanding: { color: ink, fontSize: 19, fontWeight: '700', marginTop: 3 },
  planCount: { color: muted, fontSize: 10 },
  sectionHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 29, marginBottom: 12 },
  sectionTitle: { color: ink, fontSize: 18, fontWeight: '700', letterSpacing: -0.3 },
  linkText: { color: accent, fontSize: 10, fontWeight: '700' },
  planCard: { backgroundColor: '#17171B', borderRadius: 17, padding: 15, marginBottom: 11, borderWidth: 1, borderColor: '#27272C' },
  planCardTop: { flexDirection: 'row', alignItems: 'center' },
  planIcon: { width: 40, height: 40, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  musicIcon: { backgroundColor: '#3B2737' },
  videoIcon: { backgroundColor: '#263842' },
  planIconText: { color: '#F6E8D0', fontSize: 18, fontWeight: '700' },
  planSummary: { flex: 1, marginLeft: 12 },
  planName: { color: ink, fontSize: 12, fontWeight: '700' },
  planSubline: { color: muted, fontSize: 9, marginTop: 4 },
  planArrow: { color: '#77777F', fontSize: 21, marginLeft: 8 },
  planCardBottom: { marginTop: 13, paddingTop: 12, borderTopColor: '#2C2C31', borderTopWidth: 1, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  shareLabel: { color: ink, fontSize: 12, fontWeight: '700' },
  shareCaption: { color: muted, fontSize: 9, fontWeight: '400' },
  statusPill: { paddingHorizontal: 8, paddingVertical: 5, borderRadius: 7 },
  duePill: { backgroundColor: '#35291E' },
  paidPill: { backgroundColor: '#242D1D' },
  statusText: { fontSize: 8, fontWeight: '700' },
  dueText: { color: '#F1BF7B' },
  paidText: { color: accent },
  primaryButton: { backgroundColor: accent, borderRadius: 12, paddingVertical: 14, paddingHorizontal: 15, marginTop: 10, flexDirection: 'row', justifyContent: 'space-between' },
  primaryButtonText: { color: '#171A10', fontWeight: '700', fontSize: 11 },
  notice: { flexDirection: 'row', alignItems: 'flex-start', marginTop: 17, paddingHorizontal: 3 },
  noticeMark: { color: accent, fontSize: 11, fontWeight: '800', marginRight: 8 },
  noticeText: { color: '#77777F', fontSize: 9, lineHeight: 14, flex: 1 },
  pressed: { opacity: 0.75 },
});
