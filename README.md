# Planmate — shared plan cost tracker

A mobile-first Expo prototype for adding and editing shared plans, managing eligible participants, and manually recording contributions toward monthly bills. Sample plans and amounts are in-memory demo data; the app does not collect money, provide subscription access, or store provider credentials.

## Run locally

```sh
npm install
npm run start
```

Press `i` or `a` in the Expo terminal to open an iOS or Android simulator, or use Expo Go to scan the QR code.

## Build an Android test APK

The GitHub Actions workflow named **Android preview APK** builds a standalone installable APK. Run it from the repository's **Actions** tab, then download the `planmate-android-preview` artifact and extract it on your Android phone. Android may ask you to allow installs from the browser or file manager. This is a private test build, not a Play Store release.

## Sharing responsibly

Check each provider's current terms before inviting participants or collecting contributions; family plans may restrict who is eligible. Planmate is a cost tracker only and does not change those terms or grant access.

## Sync across devices

Planmate uses Supabase email sign-in and a private `shared_plans` table. To enable sync:

1. Create a Supabase project and run `supabase/migrations/20261221150000_shared_plans.sql` in its SQL Editor.
2. Copy the project's URL and publishable/anon key into a local `.env` file using `.env.example` as a template. Never use or share a `service_role` key in the app.
3. Restart Expo. For Android builds, add `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` as GitHub Actions repository variables before running the **Android preview APK** workflow.

The database policy limits each signed-in account to its own plans. Without Supabase configuration, the app stays in demo mode and its sample data resets on reload.

## Monthly reminders and payment history

Run `supabase/migrations/20261223000000_monthly_payment_reminders.sql` in the Supabase SQL Editor after the original migration. Plans can then store a monthly due day (1–28), optional participant WhatsApp numbers, and a per-month payment history. Android schedules a local notification for 9:00 am on each plan's due day. WhatsApp reminders and thank-you notes open as drafts for the host to review and send; the app does not send them automatically. Participants marked received become due again in the next month while prior payment records remain available in the plan data.
