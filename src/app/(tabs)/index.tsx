import { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import Artwork from '../../components/Artwork';

const ink = '#F5F5F3';
const muted = '#9A9AA2';
const accent = '#D5F56B';
const page = '#0B0B0D';

const picks = [
  {
    title: 'Blue Hour',
    kind: 'FILM · 1H 48M',
    category: 'Films',
    color: '#183543',
  },
  {
    title: 'Soft Signal',
    kind: 'AUDIO · 42 MIN',
    category: 'Audio',
    color: '#4C293F',
  },
  {
    title: 'Wild Assembly',
    kind: 'SERIES · 6 EPISODES',
    category: 'Series',
    color: '#27443A',
  },
];

const categories = ['For you', 'Films', 'Series', 'Audio'];

export default function DiscoverScreen() {
  const [selectedCategory, setSelectedCategory] = useState('For you');
  const visiblePicks =
    selectedCategory === 'For you'
      ? picks
      : picks.filter((pick) => pick.category === selectedCategory);

  const showDemoNotice = () => {
    Alert.alert(
      'Preview only',
      'Playback and subscriptions are not connected yet. This sample app uses placeholder content.',
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.topBar}>
          <View>
            <Text style={styles.eyebrow}>A LITTLE OF EVERYTHING</Text>
            <Text style={styles.wordmark}>vela<Text style={styles.wordmarkDot}>.</Text></Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open profile"
            style={styles.avatar}
            onPress={showDemoNotice}
          >
            <Text style={styles.avatarText}>J</Text>
          </Pressable>
        </View>

        <Text style={styles.headline}>Find your{'\n'}next thing.</Text>
        <Text style={styles.subhead}>Good stories, sounds, and new perspectives.</Text>

        <View style={styles.hero}>
          <Artwork kind="feature" backgroundColor="#253746" />
          <View style={styles.heroShade} />
          <View style={styles.heroContent}>
            <View style={styles.tag}>
              <Text style={styles.tagText}>THIS WEEK'S FEATURE</Text>
            </View>
            <Text style={styles.heroTitle}>Somewhere{'\n'}between stars.</Text>
            <Text style={styles.heroDescription}>A quiet, curious story about finding your way home.</Text>
            <Pressable
              accessibilityRole="button"
              onPress={showDemoNotice}
              style={({ pressed }) => [styles.playButton, pressed && styles.pressed]}
            >
              <Text style={styles.playButtonText}>Explore the story <Text style={styles.arrow}>↗</Text></Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.sectionHeading}>
          <Text style={styles.sectionTitle}>Made for your mood</Text>
          <Text style={styles.sectionNote}>A hand-picked mix</Text>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryRow}>
          {categories.map((category) => {
            const active = selectedCategory === category;
            return (
              <Pressable
                key={category}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                onPress={() => setSelectedCategory(category)}
                style={[styles.categoryChip, active && styles.categoryChipActive]}
              >
                <Text style={[styles.categoryText, active && styles.categoryTextActive]}>{category}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.cardRow}>
          {visiblePicks.map((pick) => (
            <Pressable
              key={pick.title}
              accessibilityRole="button"
              accessibilityLabel={`Preview ${pick.title}, ${pick.kind.toLowerCase()}`}
              onPress={showDemoNotice}
              style={({ pressed }) => [styles.pickCard, pressed && styles.pressed]}
            >
              <View style={[styles.pickArtwork, { backgroundColor: pick.color }]}>
                <Artwork
                  kind={pick.category === 'Films' ? 'film' : pick.category === 'Audio' ? 'audio' : 'series'}
                  backgroundColor={pick.color}
                />
                <View style={styles.pickBadge}>
                  <Text style={styles.pickBadgeText}>{pick.kind.split(' · ')[0]}</Text>
                </View>
                <View style={styles.pickArtworkShade} />
              </View>
              <Text style={styles.pickTitle}>{pick.title}</Text>
              <Text style={styles.pickKind}>{pick.kind}</Text>
            </Pressable>
          ))}
        </ScrollView>

        <View style={styles.membershipCard}>
          <View style={styles.membershipTop}>
            <View>
              <Text style={styles.membershipEyebrow}>ONE PLAN. MORE TO LOVE.</Text>
              <Text style={styles.membershipTitle}>Make room for{'\n'}something new.</Text>
            </View>
            <View style={styles.membershipMark}>
              <Text style={styles.membershipMarkText}>v.</Text>
            </View>
          </View>
          <Text style={styles.membershipCopy}>
            A single monthly membership for a growing library of licensed entertainment.
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() =>
              Alert.alert(
                'Membership preview',
                'Demo only — no payment will be taken. Billing will be added after content and distribution agreements are in place.',
              )
            }
            style={({ pressed }) => [styles.membershipButton, pressed && styles.pressed]}
          >
            <Text style={styles.membershipButtonText}>See the membership</Text>
            <Text style={styles.membershipButtonText}>↗</Text>
          </Pressable>
        </View>

        <Text style={styles.footnote}>Sample titles and imagery are for prototype use only.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: page },
  content: { paddingHorizontal: 22, paddingBottom: 28 },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 9 },
  eyebrow: { color: muted, fontSize: 9, fontWeight: '700', letterSpacing: 2 },
  wordmark: { color: ink, fontSize: 31, fontWeight: '800', letterSpacing: -1.7, marginTop: 1 },
  wordmarkDot: { color: accent },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#29292E',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#414148',
  },
  avatarText: { color: ink, fontWeight: '700', fontSize: 15 },
  headline: { color: ink, fontSize: 39, fontWeight: '700', lineHeight: 42, letterSpacing: -1.8, marginTop: 30 },
  subhead: { color: muted, fontSize: 13, marginTop: 9, marginBottom: 21 },
  hero: { height: 390, justifyContent: 'flex-end', overflow: 'hidden', borderRadius: 24, backgroundColor: '#26303B' },
  heroShade: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(5, 6, 12, 0.32)' },
  heroContent: { paddingHorizontal: 21, paddingBottom: 21 },
  tag: {
    alignSelf: 'flex-start',
    backgroundColor: accent,
    borderRadius: 5,
    paddingHorizontal: 9,
    paddingVertical: 6,
    marginBottom: 13,
  },
  tagText: { color: '#1C2410', fontSize: 9, fontWeight: '800', letterSpacing: 1 },
  heroTitle: { color: '#FFFFFF', fontSize: 34, lineHeight: 36, fontWeight: '700', letterSpacing: -1.2 },
  heroDescription: { color: '#E4E4E5', fontSize: 12, lineHeight: 18, maxWidth: 255, marginTop: 8 },
  playButton: {
    marginTop: 17,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: 13,
    alignSelf: 'flex-start',
    flexDirection: 'row',
  },
  playButtonText: { color: '#141417', fontSize: 12, fontWeight: '700' },
  arrow: { fontSize: 14 },
  sectionHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 30, marginBottom: 13 },
  sectionTitle: { color: ink, fontSize: 18, fontWeight: '700', letterSpacing: -0.3 },
  sectionNote: { color: muted, fontSize: 10 },
  categoryRow: { paddingBottom: 15 },
  categoryChip: {
    borderWidth: 1,
    borderColor: '#303036',
    paddingVertical: 9,
    paddingHorizontal: 15,
    borderRadius: 20,
    marginRight: 8,
  },
  categoryChipActive: { backgroundColor: accent, borderColor: accent },
  categoryText: { color: '#B9B9C0', fontSize: 11, fontWeight: '600' },
  categoryTextActive: { color: '#171A10' },
  cardRow: { paddingBottom: 5 },
  pickCard: { width: 160, marginRight: 13 },
  pickArtwork: { height: 190, borderRadius: 16, overflow: 'hidden', justifyContent: 'flex-start' },
  pickBadge: { zIndex: 1, margin: 10, paddingHorizontal: 8, paddingVertical: 5, borderRadius: 5, alignSelf: 'flex-start', backgroundColor: 'rgba(11,11,13,0.68)' },
  pickBadgeText: { color: '#FFFFFF', fontSize: 8, fontWeight: '800', letterSpacing: 1 },
  pickArtworkShade: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(8,9,13,0.12)' },
  pickTitle: { color: ink, fontSize: 13, fontWeight: '700', marginTop: 10 },
  pickKind: { color: muted, fontSize: 9, letterSpacing: 0.7, marginTop: 4 },
  membershipCard: { marginTop: 30, padding: 20, borderRadius: 22, backgroundColor: '#191A16', borderWidth: 1, borderColor: '#30332A' },
  membershipTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  membershipEyebrow: { color: accent, fontSize: 9, fontWeight: '800', letterSpacing: 1.2, marginBottom: 10 },
  membershipTitle: { color: ink, fontSize: 24, lineHeight: 27, fontWeight: '700', letterSpacing: -0.8 },
  membershipMark: { width: 43, height: 43, borderRadius: 14, backgroundColor: accent, alignItems: 'center', justifyContent: 'center' },
  membershipMarkText: { color: '#16190D', fontSize: 21, fontWeight: '900' },
  membershipCopy: { color: '#A8A9A1', fontSize: 11, lineHeight: 17, marginTop: 13, maxWidth: 260 },
  membershipButton: { backgroundColor: accent, borderRadius: 12, paddingVertical: 14, paddingHorizontal: 15, marginTop: 18, flexDirection: 'row', justifyContent: 'space-between' },
  membershipButtonText: { color: '#171A10', fontWeight: '700', fontSize: 12 },
  footnote: { color: '#686870', textAlign: 'center', fontSize: 9, marginTop: 20, marginBottom: 2 },
  pressed: { opacity: 0.75 },
});
