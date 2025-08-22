import React from 'react';
import { Text, View } from 'react-native';
import { COLORS, HP } from '../constants';

export default function HUD({ hp, time, lowHpHint }: { hp: number; time: number; lowHpHint: boolean }) {
  const pct = Math.max(0, Math.min(1, hp / HP.MAX));
  return (
    <View style={{ position: 'absolute', top: 12, left: 12, right: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Text style={{ color: COLORS.text, fontSize: 16, fontWeight: '600' }}>HP</Text>
        <View style={{ flex: 1, height: 10, backgroundColor: COLORS.barBg, borderRadius: 6, overflow: 'hidden' }}>
          <View style={{ width: `${pct * 100}%`, height: '100%', backgroundColor: pct < 0.5 ? COLORS.warn : COLORS.bar }} />
        </View>
        <Text style={{ color: COLORS.text, width: 36, textAlign: 'right' }}>{hp}/{HP.MAX}</Text>
      </View>
      {lowHpHint && (
        <Text style={{ color: COLORS.warn, marginTop: 8 }}>体力が50％以下です。有休を取ろう。</Text>
      )}
      <Text style={{ color: COLORS.sub, marginTop: 4, fontSize: 12 }}>Time {time.toFixed(1)}s</Text>
    </View>
  );
}
