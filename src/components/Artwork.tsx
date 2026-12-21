import { StyleSheet, Text, View } from 'react-native';

type ArtworkKind = 'feature' | 'film' | 'audio' | 'series';

type ArtworkProps = {
  kind: ArtworkKind;
  backgroundColor?: string;
};

export default function Artwork({ kind, backgroundColor = '#1E3542' }: ArtworkProps) {
  if (kind === 'feature' || kind === 'film') {
    return (
      <View style={[styles.canvas, { backgroundColor }]}>
        <View style={styles.moon} />
        <View style={styles.starOne}><Text style={styles.star}>✦</Text></View>
        <View style={styles.starTwo}><Text style={styles.star}>✧</Text></View>
        <View style={styles.hillBack} />
        <View style={styles.hillFront} />
      </View>
    );
  }

  if (kind === 'audio') {
    return (
      <View style={[styles.canvas, { backgroundColor }]}>
        <View style={styles.recordOuter}>
          <View style={styles.recordMiddle}>
            <View style={styles.recordInner}>
              <View style={styles.recordLabel} />
            </View>
          </View>
        </View>
        <View style={styles.audioCaption}><Text style={styles.audioCaptionText}>SIDE A · 042</Text></View>
      </View>
    );
  }

  return (
    <View style={[styles.canvas, { backgroundColor }]}>
      <View style={styles.leafOne} />
      <View style={styles.leafTwo} />
      <View style={styles.leafThree} />
      <View style={styles.seriesLine} />
    </View>
  );
}

const styles = StyleSheet.create({
  canvas: { ...StyleSheet.absoluteFill, overflow: 'hidden' },
  moon: {
    position: 'absolute',
    width: 112,
    height: 112,
    borderRadius: 56,
    top: '12%',
    right: '16%',
    backgroundColor: '#E8D8B7',
    opacity: 0.9,
  },
  starOne: { position: 'absolute', top: '15%', left: '18%' },
  starTwo: { position: 'absolute', top: '35%', right: '13%' },
  star: { color: '#FBF4DF', fontSize: 17 },
  hillBack: {
    position: 'absolute',
    width: '150%',
    height: '53%',
    left: '-30%',
    bottom: '-20%',
    borderRadius: 180,
    backgroundColor: '#355C60',
    transform: [{ rotate: '-13deg' }],
  },
  hillFront: {
    position: 'absolute',
    width: '155%',
    height: '42%',
    left: '-15%',
    bottom: '-26%',
    borderRadius: 180,
    backgroundColor: '#172D38',
    transform: [{ rotate: '11deg' }],
  },
  recordOuter: {
    position: 'absolute',
    width: 158,
    height: 158,
    borderRadius: 79,
    top: '12%',
    left: '16%',
    backgroundColor: '#E8AAB0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  recordMiddle: {
    width: 118,
    height: 118,
    borderRadius: 59,
    borderWidth: 1,
    borderColor: 'rgba(63, 31, 51, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  recordInner: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 1,
    borderColor: 'rgba(63, 31, 51, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  recordLabel: { width: 28, height: 28, borderRadius: 14, backgroundColor: '#523B58' },
  audioCaption: { position: 'absolute', left: 13, bottom: 12, padding: 6, backgroundColor: 'rgba(25,18,31,0.65)', borderRadius: 4 },
  audioCaptionText: { color: '#FFF0E8', fontSize: 7, fontWeight: '700', letterSpacing: 1.2 },
  leafOne: { position: 'absolute', width: 128, height: 185, borderRadius: 70, backgroundColor: '#76906B', top: '-10%', left: '18%', transform: [{ rotate: '28deg' }] },
  leafTwo: { position: 'absolute', width: 112, height: 176, borderRadius: 70, backgroundColor: '#496A55', top: '28%', left: '51%', transform: [{ rotate: '-29deg' }] },
  leafThree: { position: 'absolute', width: 86, height: 145, borderRadius: 60, backgroundColor: '#9BA36B', top: '48%', left: '12%', transform: [{ rotate: '-32deg' }] },
  seriesLine: { position: 'absolute', width: 1, height: '100%', left: '49%', top: 0, backgroundColor: 'rgba(230,235,200,0.45)', transform: [{ rotate: '18deg' }] },
});
