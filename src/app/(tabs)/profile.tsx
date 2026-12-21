import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const background = '#0B0B0D';
const card = '#17171B';
const ink = '#F5F5F3';
const muted = '#9A9AA2';
const lime = '#D5F56B';

const settings = [
  ['Personal details', 'Manage your profile'],
  ['Notifications', 'Choose what you hear about'],
  ['Help & support', 'We’re here if you need us'],
  ['Privacy & terms', 'How your information is used'],
];

export default function ProfileScreen() {
  const showPreview = () =>
    Alert.alert('Profile preview', 'Account settings will be available when sign-in is implemented.');

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.kicker}>YOUR SPACE</Text>
        <Text style={styles.title}>Profile</Text>

        <View style={styles.identityCard}>
          <View style={styles.avatar}><Text style={styles.avatarText}>J</Text></View>
          <View style={styles.identity}>
            <Text style={styles.name}>Jordan</Text>
            <Text style={styles.email}>Preview account</Text>
          </View>
          <Text style={styles.edit}>EDIT</Text>
        </View>

        <View style={styles.memberCard}>
          <View style={styles.memberHead}>
            <Text style={styles.memberTitle}>Vela Plus</Text>
            <View style={styles.previewTag}><Text style={styles.previewText}>NOT ACTIVE</Text></View>
          </View>
          <Text style={styles.memberCaption}>Membership status</Text>
          <Pressable onPress={showPreview} accessibilityRole="button" style={styles.memberLink}>
            <Text style={styles.memberLinkText}>View membership</Text>
            <Text style={styles.memberLinkText}>↗</Text>
          </Pressable>
        </View>

        <Text style={styles.sectionTitle}>Settings</Text>
        <View style={styles.settingsCard}>
          {settings.map(([title, subtitle], index) => (
            <Pressable
              key={title}
              accessibilityRole="button"
              onPress={showPreview}
              style={[styles.settingRow, index !== settings.length - 1 && styles.settingBorder]}
            >
              <View>
                <Text style={styles.settingTitle}>{title}</Text>
                <Text style={styles.settingSubtitle}>{subtitle}</Text>
              </View>
              <Text style={styles.chevron}>›</Text>
            </Pressable>
          ))}
        </View>

        <Pressable accessibilityRole="button" onPress={showPreview} style={styles.signInButton}>
          <Text style={styles.signInText}>Sign in to an existing account</Text>
          <Text style={styles.signInArrow}>↗</Text>
        </Pressable>
        <Text style={styles.version}>VELA PREVIEW · 0.1.0</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: background },
  content: { paddingHorizontal: 22, paddingTop: 30, paddingBottom: 30 },
  kicker: { color: lime, fontSize: 10, fontWeight: '800', letterSpacing: 1.8 },
  title: { color: ink, fontSize: 36, fontWeight: '700', letterSpacing: -1.1, marginTop: 12, marginBottom: 22 },
  identityCard: { backgroundColor: card, borderRadius: 18, padding: 16, flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#2A2A30', borderColor: '#45454C', borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: ink, fontSize: 17, fontWeight: '700' },
  identity: { flex: 1, marginLeft: 13 },
  name: { color: ink, fontSize: 14, fontWeight: '700' },
  email: { color: muted, fontSize: 10, marginTop: 4 },
  edit: { color: lime, fontSize: 9, fontWeight: '800', letterSpacing: 1 },
  memberCard: { marginTop: 14, backgroundColor: '#191A16', borderColor: '#30332A', borderWidth: 1, borderRadius: 18, padding: 17 },
  memberHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  memberTitle: { color: ink, fontSize: 14, fontWeight: '700' },
  previewTag: { backgroundColor: '#2A2D23', paddingHorizontal: 8, paddingVertical: 5, borderRadius: 5 },
  previewText: { color: lime, fontSize: 8, fontWeight: '800', letterSpacing: 0.6 },
  memberCaption: { color: muted, fontSize: 10, marginTop: 5 },
  memberLink: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 15, paddingTop: 13, borderTopWidth: 1, borderTopColor: '#30332A' },
  memberLinkText: { color: lime, fontSize: 11, fontWeight: '700' },
  sectionTitle: { color: ink, fontSize: 16, fontWeight: '700', marginTop: 28, marginBottom: 12 },
  settingsCard: { backgroundColor: card, borderRadius: 18, paddingHorizontal: 15 },
  settingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 62 },
  settingBorder: { borderBottomColor: '#2C2C31', borderBottomWidth: 1 },
  settingTitle: { color: '#E8E8E9', fontSize: 11, fontWeight: '600' },
  settingSubtitle: { color: muted, fontSize: 9, marginTop: 4 },
  chevron: { color: '#74747C', fontSize: 21, marginLeft: 10 },
  signInButton: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 16, marginTop: 12 },
  signInText: { color: lime, fontSize: 11, fontWeight: '700' },
  signInArrow: { color: lime, fontSize: 13 },
  version: { textAlign: 'center', color: '#5E5E65', letterSpacing: 1, fontSize: 8, marginTop: 18 },
});
