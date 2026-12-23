import { Linking, Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

import type { SharedPlan } from '../context/PlanDataContext';

const reminderChannelId = 'payment-reminders';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export async function syncPaymentReminders(plans: SharedPlan[], enabled: boolean) {
  if (Platform.OS === 'web') return null;

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(reminderChannelId, {
      name: 'Payment reminders',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }

  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  const planReminderRequests = scheduled.filter(
    (request) => request.content.data?.planmateReminder === true,
  );
  await Promise.all(
    planReminderRequests.map((request) =>
      Notifications.cancelScheduledNotificationAsync(request.identifier),
    ),
  );

  if (!enabled || plans.length === 0) return true;

  let permission = await Notifications.getPermissionsAsync();
  if (!permission.granted) {
    permission = await Notifications.requestPermissionsAsync();
  }
  if (!permission.granted) return false;

  await Promise.all(
    plans.map((plan) =>
      Notifications.scheduleNotificationAsync({
        content: {
          title: `${plan.name} payment day`,
          body: `Today is the monthly due day. Open Planmate to draft WhatsApp reminders.`,
          data: { planmateReminder: true, planId: plan.id },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.MONTHLY,
          day: plan.dueDay,
          hour: 9,
          minute: 0,
          ...(Platform.OS === 'android' ? { channelId: reminderChannelId } : {}),
        },
      }),
    ),
  );
  return true;
}

export async function openWhatsAppDraft(phoneNumber: string | undefined, message: string) {
  const digits = phoneNumber?.replace(/\D/g, '');
  const recipient = digits ? `/${digits}` : '/';
  const url = `https://wa.me${recipient}?text=${encodeURIComponent(message)}`;
  await Linking.openURL(url);
}

export function createPaymentMessage(
  kind: 'reminder' | 'thanks',
  memberName: string,
  planName: string,
  shareAmount: string,
  dueDay: number,
) {
  if (kind === 'thanks') {
    return `Hi ${memberName}, thanks! I’ve received your share for ${planName} this month (${shareAmount}). I appreciate it!`;
  }
  const remainder = dueDay % 100;
  const suffix =
    remainder >= 11 && remainder <= 13
      ? 'th'
      : dueDay % 10 === 1
        ? 'st'
        : dueDay % 10 === 2
          ? 'nd'
          : dueDay % 10 === 3
            ? 'rd'
            : 'th';
  return `Hi ${memberName}, just a friendly reminder that your share for ${planName} is due on the ${dueDay}${suffix} of each month (${shareAmount}). Please let me know when you’ve sent it. Thanks!`;
}
