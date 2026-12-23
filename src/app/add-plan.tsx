import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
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

export default function AddPlanScreen() {
  const { plans, addPlan, updatePlan } = usePlanData();
  const params = useLocalSearchParams<{ planId?: string }>();
  const planId = typeof params.planId === 'string' ? params.planId : undefined;
  const editingPlan = planId ? plans.find((plan) => plan.id === planId) : undefined;
  const [name, setName] = useState('');
  const [monthlyCost, setMonthlyCost] = useState('');
  const [participants, setParticipants] = useState('');
  const [whatsappNumbers, setWhatsappNumbers] = useState('');
  const [dueDay, setDueDay] = useState('5');
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!planId) {
      setName('');
      setMonthlyCost('');
      setParticipants('');
      setWhatsappNumbers('');
      setDueDay('5');
      setError('');
      return;
    }
    if (editingPlan) {
      setName(editingPlan.name);
      setMonthlyCost(editingPlan.monthlyCost.toFixed(2));
      setParticipants(
        editingPlan.members
          .filter((member) => member.status !== 'host')
          .map((member) => member.name)
          .join(', '),
      );
      setWhatsappNumbers(
        editingPlan.members
          .filter((member) => member.status !== 'host' && member.whatsappNumber)
          .map((member) => `${member.name}: ${member.whatsappNumber}`)
          .join('\n'),
      );
      setDueDay(String(editingPlan.dueDay));
      setError('');
    }
  }, [planId, editingPlan?.id]);

  const savePlan = async () => {
    const amount = Number(monthlyCost.replace(',', '.'));
    const names = participants.split(',').map((participant) => participant.trim()).filter(Boolean);
    const paymentDueDay = Number(dueDay);
    const contacts: Record<string, string> = {};

    if (planId && !editingPlan) {
      setError('This plan could not be found.');
      return;
    }
    if (!name.trim()) {
      setError('Enter a name for this plan.');
      return;
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      setError('Enter a valid monthly bill greater than zero.');
      return;
    }
    if (names.length === 0) {
      setError('Add at least one eligible participant besides you.');
      return;
    }
    if (!Number.isInteger(paymentDueDay) || paymentDueDay < 1 || paymentDueDay > 28) {
      setError('Choose a due day between 1 and 28 so it occurs every month.');
      return;
    }
    for (const contactLine of whatsappNumbers.split('\n').map((line) => line.trim()).filter(Boolean)) {
      const separator = contactLine.indexOf(':');
      if (separator < 1) {
        setError('Enter WhatsApp numbers as “Name: +265…” on separate lines.');
        return;
      }
      const contactName = contactLine.slice(0, separator).trim().toLowerCase();
      const phoneNumber = contactLine.slice(separator + 1).trim().replace(/[\s()-]/g, '');
      if (!names.some((participantName) => participantName.toLowerCase() === contactName)) {
        setError(`“${contactLine.slice(0, separator).trim()}” is not in the participant list.`);
        return;
      }
      if (!/^\+?[1-9]\d{7,14}$/.test(phoneNumber)) {
        setError(`Enter ${contactLine.slice(0, separator).trim()}'s number with country code, such as +265…`);
        return;
      }
      contacts[contactName] = phoneNumber;
    }

    setIsSaving(true);
    try {
      if (editingPlan) {
        await updatePlan(editingPlan.id, name, amount, names, contacts, paymentDueDay);
      } else {
        await addPlan(name, amount, names, contacts, paymentDueDay);
      }
      router.back();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Could not save this plan.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={() => router.back()} style={styles.closeButton}>
              <Text style={styles.closeText}>×</Text>
            </Pressable>
            <Text style={styles.kicker}>{editingPlan ? 'EDIT SHARED PLAN' : 'NEW SHARED PLAN'}</Text>
          </View>

          <Text style={styles.title}>{editingPlan ? 'Edit this plan.' : 'Add a plan.'}</Text>
          <Text style={styles.subtitle}>
            {editingPlan
              ? 'Update the bill or participant list. You stay included automatically.'
              : 'Enter the bill and who is eligible to share it. You’re included automatically.'}
          </Text>

          <Text style={styles.label}>PLAN NAME</Text>
          <TextInput
            accessibilityLabel="Plan name"
            autoCapitalize="words"
            onChangeText={setName}
            placeholder="e.g. Music family plan"
            placeholderTextColor="#686870"
            style={styles.input}
            value={name}
          />

          <Text style={[styles.label, styles.inputLabel]}>MONTHLY BILL</Text>
          <View style={styles.amountInput}>
            <Text style={styles.currency}>$</Text>
            <TextInput
              accessibilityLabel="Monthly bill amount"
              keyboardType="decimal-pad"
              onChangeText={setMonthlyCost}
              placeholder="19.99"
              placeholderTextColor="#686870"
              style={styles.amountField}
              value={monthlyCost}
            />
            <Text style={styles.monthSuffix}>/ month</Text>
          </View>

          <Text style={[styles.label, styles.inputLabel]}>ELIGIBLE PARTICIPANTS</Text>
          <TextInput
            accessibilityLabel="Participant names"
            autoCapitalize="words"
            onChangeText={setParticipants}
            placeholder="Alex, Sam, Jamie"
            placeholderTextColor="#686870"
            style={[styles.input, styles.peopleInput]}
            value={participants}
          />
          <Text style={styles.helper}>
            Separate names with commas. Remove a name to remove that person. Only include people permitted by the service’s current plan terms.
          </Text>

          <Text style={[styles.label, styles.inputLabel]}>WHATSAPP NUMBERS (OPTIONAL)</Text>
          <TextInput
            accessibilityLabel="Participant WhatsApp numbers"
            autoCapitalize="none"
            autoCorrect={false}
            multiline
            onChangeText={setWhatsappNumbers}
            placeholder={'Alex: +265991234567\nSam: +265881234567'}
            placeholderTextColor="#686870"
            style={[styles.input, styles.contactInput]}
            value={whatsappNumbers}
          />
          <Text style={styles.helper}>One participant per line, with the full country code. Numbers sync privately with this plan and are only used to open WhatsApp drafts.</Text>

          <Text style={[styles.label, styles.inputLabel]}>MONTHLY PAYMENT DUE DAY</Text>
          <View style={styles.amountInput}>
            <TextInput
              accessibilityLabel="Monthly payment due day"
              keyboardType="number-pad"
              maxLength={2}
              onChangeText={setDueDay}
              placeholder="5"
              placeholderTextColor="#686870"
              style={styles.amountField}
              value={dueDay}
            />
            <Text style={styles.monthSuffix}>of each month · 9:00 am reminder</Text>
          </View>

          {!!error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}

          <View style={styles.notice}>
            <Text style={styles.noticeText}>
              Each person’s share is estimated evenly across you and the participants. Planmate schedules a 9:00 am monthly due-day notification. WhatsApp opens message drafts for you to send; the app does not send them automatically.
            </Text>
          </View>

          <Pressable
            accessibilityRole="button"
            disabled={isSaving}
            onPress={() => void savePlan()}
            style={({ pressed }) => [styles.saveButton, pressed && styles.pressed, isSaving && styles.disabled]}
          >
            <Text style={styles.saveButtonText}>
              {isSaving ? 'Saving…' : editingPlan ? 'Save changes' : 'Save plan'}
            </Text>
            <Text style={styles.saveButtonText}>↗</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  safeArea: { flex: 1, backgroundColor: background },
  content: { paddingHorizontal: 22, paddingBottom: 28 },
  header: { flexDirection: 'row', alignItems: 'center', marginTop: 8, marginBottom: 22 },
  closeButton: { width: 33, height: 33, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: '#1C1C20', marginRight: 11 },
  closeText: { color: ink, fontSize: 21, lineHeight: 23 },
  kicker: { color: lime, fontSize: 9, fontWeight: '800', letterSpacing: 1.5 },
  title: { color: ink, fontSize: 34, fontWeight: '700', letterSpacing: -1.1 },
  subtitle: { color: muted, fontSize: 12, lineHeight: 18, marginTop: 8, marginBottom: 26 },
  label: { color: '#B5B5BC', fontSize: 9, fontWeight: '800', letterSpacing: 1.1, marginBottom: 8 },
  inputLabel: { marginTop: 20 },
  input: { color: ink, fontSize: 12, backgroundColor: '#17171B', borderColor: '#303036', borderWidth: 1, borderRadius: 11, paddingHorizontal: 13, paddingVertical: 13 },
  amountInput: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#17171B', borderColor: '#303036', borderWidth: 1, borderRadius: 11, paddingHorizontal: 13 },
  currency: { color: muted, fontSize: 15, marginRight: 8 },
  amountField: { color: ink, fontSize: 13, paddingVertical: 13, flex: 1 },
  monthSuffix: { color: muted, fontSize: 10 },
  peopleInput: { minHeight: 48 },
  contactInput: { minHeight: 74, textAlignVertical: 'top' },
  helper: { color: muted, fontSize: 9, lineHeight: 14, marginTop: 7 },
  error: { color: '#FF9C8E', fontSize: 10, marginTop: 12 },
  notice: { backgroundColor: '#191A16', borderColor: '#30332A', borderWidth: 1, borderRadius: 13, padding: 13, marginTop: 22 },
  noticeText: { color: '#A8A9A1', fontSize: 9, lineHeight: 14 },
  saveButton: { backgroundColor: lime, borderRadius: 12, paddingHorizontal: 15, paddingVertical: 14, marginTop: 19, flexDirection: 'row', justifyContent: 'space-between' },
  saveButtonText: { color: '#171A10', fontWeight: '700', fontSize: 11 },
  pressed: { opacity: 0.75 },
  disabled: { opacity: 0.6 },
});
