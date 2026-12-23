import { router } from 'expo-router';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  formatMoney,
  getPreviousPaymentPeriods,
  getShareAmount,
  usePlanData,
} from '../../context/PlanDataContext';
import { createPaymentMessage, openWhatsAppDraft } from '../../lib/payment-reminders';

const background = '#0B0B0D';
const ink = '#F5F5F3';
const muted = '#9A9AA2';
const lime = '#D5F56B';

export default function PlansScreen() {
  const { plans, toggleContribution } = usePlanData();

  const sendWhatsAppDraft = async (
    kind: 'reminder' | 'thanks',
    memberName: string,
    phoneNumber: string | undefined,
    planName: string,
    amount: string,
    dueDay: number,
  ) => {
    try {
      await openWhatsAppDraft(
        phoneNumber,
        createPaymentMessage(kind, memberName, planName, amount, dueDay),
      );
    } catch (error: unknown) {
      Alert.alert(
        'Could not open WhatsApp',
        error instanceof Error ? error.message : 'Check that WhatsApp is installed and try again.',
      );
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.kicker}>YOUR SHARED PLANS</Text>
        <Text style={styles.title}>Plans & people</Text>
        <Text style={styles.subtitle}>Track each person's share. Payments are marked manually.</Text>

        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/add-plan')}
          style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}
        >
          <Text style={styles.addButtonText}>+ Add a plan</Text>
        </Pressable>

        {!plans.length && (
          <Text style={styles.emptyState}>No plans yet. Add a plan to start tracking shared costs.</Text>
        )}

        {plans.map((plan) => {
          const share = getShareAmount(plan);
          const receivedCount = plan.members.filter((member) => member.status === 'received').length;
          const payerCount = plan.members.length - 1;
          const previousPeriods = getPreviousPaymentPeriods(plan);
          return (
            <View key={plan.id} style={styles.planCard}>
              <View style={styles.planHeader}>
                <View style={styles.planIcon}><Text style={styles.planIconText}>{plan.name.toLowerCase().includes('music') ? '♫' : '▶'}</Text></View>
                <View style={styles.planTitleGroup}>
                  <Text style={styles.planName}>{plan.name}</Text>
                  <Text style={styles.planMeta}>
                    {formatMoney(plan.monthlyCost)} monthly bill · {payerCount + 1} eligible · due day {plan.dueDay}
                  </Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Edit ${plan.name}`}
                  onPress={() => router.push({ pathname: '/add-plan', params: { planId: plan.id } })}
                  style={styles.editButton}
                >
                  <Text style={styles.editButtonText}>Edit</Text>
                </Pressable>
              </View>

              <View style={styles.shareInfo}>
                <Text style={styles.shareLabel}>Equal share</Text>
                <Text style={styles.shareAmount}>{formatMoney(share)}<Text style={styles.shareSuffix}> / person</Text></Text>
              </View>

              <View style={styles.progressRow}>
                <Text style={styles.progressLabel}>Friends who've paid</Text>
                <Text style={styles.progressCount}>{receivedCount} of {payerCount}</Text>
              </View>
              <View style={styles.progressTrack}>
                <View
                  style={[
                    styles.progressFill,
                    { width: `${payerCount > 0 ? (receivedCount / payerCount) * 100 : 0}%` },
                  ]}
                />
              </View>

              <View style={styles.memberList}>
                {plan.members.map((member, index) => (
                  <View
                    key={member.id}
                    style={[styles.memberRow, index !== plan.members.length - 1 && styles.memberBorder]}
                  >
                    <View style={styles.memberIdentity}>
                      <View style={[styles.memberAvatar, member.status === 'host' && styles.hostAvatar]}>
                        <Text style={styles.memberInitial}>{member.name.slice(0, 1).toUpperCase()}</Text>
                      </View>
                      <View>
                        <Text style={styles.memberName}>{member.name}</Text>
                        {member.status !== 'host' && (
                          <Text style={styles.memberAmount}>{formatMoney(share)} share</Text>
                        )}
                      </View>
                    </View>
                    {member.status === 'host' ? (
                      <Text style={styles.hostLabel}>HOST</Text>
                    ) : (
                      <View style={styles.memberActions}>
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={`${member.status === 'due' ? 'Mark' : 'Undo'} ${member.name}'s ${formatMoney(share)} payment`}
                          onPress={() => {
                            void toggleContribution(plan.id, member.id).then(() => {
                              if (member.status === 'due') {
                                Alert.alert(
                                  'Payment marked received',
                                  `Would you like to draft a thank-you message for ${member.name}?`,
                                  [
                                    { text: 'Later', style: 'cancel' },
                                    {
                                      text: 'Open WhatsApp',
                                      onPress: () => {
                                        void sendWhatsAppDraft(
                                          'thanks',
                                          member.name,
                                          member.whatsappNumber,
                                          plan.name,
                                          formatMoney(share),
                                          plan.dueDay,
                                        );
                                      },
                                    },
                                  ],
                                );
                              }
                            }).catch((error: unknown) =>
                              Alert.alert(
                                'Could not sync payment status',
                                error instanceof Error ? error.message : 'Please try again.',
                              ),
                            );
                          }}
                          style={[
                            styles.paymentButton,
                            member.status === 'received' ? styles.receivedButton : styles.dueButton,
                          ]}
                        >
                          <Text
                            style={[
                              styles.paymentButtonText,
                              member.status === 'received' ? styles.receivedText : styles.dueText,
                            ]}
                          >
                            {member.status === 'received' ? 'Received' : 'Mark paid'}
                          </Text>
                        </Pressable>
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={`Draft WhatsApp ${member.status === 'due' ? 'reminder' : 'thank you'} for ${member.name}`}
                          onPress={() => {
                            void sendWhatsAppDraft(
                              member.status === 'due' ? 'reminder' : 'thanks',
                              member.name,
                              member.whatsappNumber,
                              plan.name,
                              formatMoney(share),
                              plan.dueDay,
                            );
                          }}
                          style={styles.messageButton}
                        >
                          <Text style={styles.messageButtonText}>
                            {member.status === 'due' ? 'Remind' : 'Thank'}
                          </Text>
                        </Pressable>
                      </View>
                    )}
                  </View>
                ))}
              </View>
              <Text style={styles.manualNote}>
                Due-day notifications repeat monthly at 9:00 am. WhatsApp opens a draft for you to review and send.
              </Text>
              {!!previousPeriods.length && (
                <View style={styles.history}>
                  <Text style={styles.historyTitle}>Recent payment history</Text>
                  {previousPeriods.map(({ period, members }) => (
                    <Text key={period} style={styles.historyPeriod}>
                      {new Date(`${period}-01T00:00:00`).toLocaleDateString(undefined, {
                        month: 'long',
                        year: 'numeric',
                      })}: {members.join(', ')}
                    </Text>
                  ))}
                </View>
              )}
            </View>
          );
        })}

        <View style={styles.termsNote}>
          <Text style={styles.termsTitle}>Share responsibly</Text>
          <Text style={styles.termsCopy}>
            Only include people allowed by the service's current plan terms. Planmate doesn't grant access, store passwords, or collect money.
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
  title: { color: ink, fontSize: 34, fontWeight: '700', letterSpacing: -1.1, marginTop: 13 },
  subtitle: { color: muted, fontSize: 12, lineHeight: 18, marginTop: 8, marginBottom: 20 },
  addButton: { alignSelf: 'flex-start', paddingHorizontal: 13, paddingVertical: 10, borderRadius: 10, backgroundColor: lime, marginBottom: 15 },
  addButtonText: { color: '#171A10', fontSize: 10, fontWeight: '800' },
  planCard: { backgroundColor: '#17171B', borderColor: '#2C2C31', borderWidth: 1, borderRadius: 19, padding: 16, marginBottom: 14 },
  planHeader: { flexDirection: 'row', alignItems: 'center' },
  planIcon: { width: 39, height: 39, borderRadius: 13, backgroundColor: '#292923', alignItems: 'center', justifyContent: 'center' },
  planIconText: { color: lime, fontSize: 17, fontWeight: '700' },
  planTitleGroup: { flex: 1, marginLeft: 11 },
  editButton: { backgroundColor: '#292D20', borderRadius: 7, paddingHorizontal: 9, paddingVertical: 6, marginLeft: 7 },
  editButtonText: { color: lime, fontSize: 8, fontWeight: '700' },
  planName: { color: ink, fontSize: 13, fontWeight: '700' },
  planMeta: { color: muted, fontSize: 9, marginTop: 4 },
  shareInfo: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 17 },
  shareLabel: { color: muted, fontSize: 10 },
  shareAmount: { color: ink, fontSize: 16, fontWeight: '700' },
  shareSuffix: { color: muted, fontSize: 9, fontWeight: '400' },
  progressRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 15, marginBottom: 7 },
  progressLabel: { color: '#B4B4BB', fontSize: 9 },
  progressCount: { color: lime, fontSize: 9, fontWeight: '700' },
  progressTrack: { height: 4, borderRadius: 2, backgroundColor: '#303036', overflow: 'hidden' },
  progressFill: { height: 4, backgroundColor: lime, borderRadius: 2 },
  memberList: { marginTop: 8 },
  memberRow: { minHeight: 57, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  memberBorder: { borderBottomColor: '#2C2C31', borderBottomWidth: 1 },
  memberIdentity: { flexDirection: 'row', alignItems: 'center' },
  memberAvatar: { width: 31, height: 31, borderRadius: 16, backgroundColor: '#303038', alignItems: 'center', justifyContent: 'center', marginRight: 9 },
  hostAvatar: { backgroundColor: '#394026' },
  memberInitial: { color: ink, fontSize: 10, fontWeight: '700' },
  memberName: { color: '#E8E8E9', fontSize: 10, fontWeight: '600' },
  memberAmount: { color: muted, fontSize: 8, marginTop: 3 },
  hostLabel: { color: muted, fontSize: 8, fontWeight: '800', letterSpacing: 0.7 },
  paymentButton: { paddingHorizontal: 9, paddingVertical: 7, borderRadius: 7, minWidth: 73, alignItems: 'center' },
  memberActions: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  messageButton: { paddingHorizontal: 9, paddingVertical: 7, borderRadius: 7, backgroundColor: '#282B35', minWidth: 54, alignItems: 'center' },
  messageButtonText: { color: '#D4D4DA', fontSize: 8, fontWeight: '700' },
  dueButton: { backgroundColor: '#35291E' },
  receivedButton: { backgroundColor: '#242D1D' },
  paymentButtonText: { fontSize: 8, fontWeight: '700' },
  dueText: { color: '#F1BF7B' },
  receivedText: { color: lime },
  manualNote: { color: '#707078', fontSize: 8, lineHeight: 12, marginTop: 9 },
  history: { marginTop: 11, paddingTop: 10, borderTopWidth: 1, borderTopColor: '#2C2C31' },
  historyTitle: { color: '#B4B4BB', fontSize: 9, fontWeight: '700', marginBottom: 5 },
  historyPeriod: { color: muted, fontSize: 8, lineHeight: 13, marginTop: 2 },
  termsNote: { marginTop: 3, borderRadius: 15, padding: 15, backgroundColor: '#191A16', borderWidth: 1, borderColor: '#30332A' },
  termsTitle: { color: lime, fontSize: 10, fontWeight: '800' },
  termsCopy: { color: muted, fontSize: 9, lineHeight: 14, marginTop: 6 },
  emptyState: { color: muted, fontSize: 11, lineHeight: 17, backgroundColor: '#17171B', borderRadius: 13, padding: 15, marginBottom: 14 },
  pressed: { opacity: 0.75 },
});
