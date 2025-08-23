import React from 'react';
import { Text, View } from 'react-native';
import { COLORS, DIFFICULTY_SETTINGS, DifficultyMode } from '../constants';

interface HUDProps {
  hp: number;
  maxHp: number;
  time: number;
  shachikudo: number;
  difficulty: DifficultyMode;
  timeMultipliers: {
    spawnMultiplier: number;
    speedMultiplier: number;
  };
}

export default function HUD({ hp, maxHp, time, shachikudo, difficulty, timeMultipliers }: HUDProps) {
  const pct = Math.max(0, Math.min(1, hp / maxHp));
  const elapsedMinutes = time / 60;
  const difficultySettings = DIFFICULTY_SETTINGS[difficulty];
  
  return (
    <View style={{ position: 'absolute', top: 12, left: 12, right: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Text style={{ color: COLORS.text, fontSize: 16, fontWeight: '600' }}>HP</Text>
        <View style={{ flex: 1, height: 10, backgroundColor: COLORS.barBg, borderRadius: 6, overflow: 'hidden' }}>
          <View style={{ width: `${pct * 100}%`, height: '100%', backgroundColor: pct < 0.5 ? COLORS.warn : COLORS.bar }} />
        </View>
        <Text style={{ color: COLORS.text, width: 36, textAlign: 'right' }}>{hp}/{maxHp}</Text>
      </View>
      
      {pct < 0.5 && (
        <Text style={{ color: COLORS.warn, marginTop: 8 }}>体力が50％以下です。有休を取ろう。</Text>
      )}
      
      <Text style={{ color: COLORS.sub, marginTop: 4, fontSize: 12 }}>Time {time.toFixed(1)}s</Text>
      <Text style={{ color: COLORS.text, marginTop: 4, fontSize: 14, fontWeight: '600' }}>社畜度: {shachikudo}点</Text>
      
      {/* 難易度と時間経過による増加率を表示 */}
      <View style={{ marginTop: 8, padding: 8, backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: 6 }}>
        <Text style={{ color: COLORS.text, fontSize: 12, fontWeight: '600' }}>
          難易度: {difficultySettings.name}
        </Text>
        <Text style={{ color: COLORS.sub, fontSize: 10, marginTop: 2 }}>
          出現頻度: {timeMultipliers.spawnMultiplier.toFixed(2)}x
          {' '}(1秒ごとに{((difficultySettings.spawnIncreasePerMinute / 60) * 100).toFixed(1)}%増加)
        </Text>
        <Text style={{ color: COLORS.sub, fontSize: 10 }}>
          移動速度: {timeMultipliers.speedMultiplier.toFixed(2)}x
          {' '}(1秒ごとに{((difficultySettings.speedIncreasePerMinute / 60) * 100).toFixed(1)}%増加)
        </Text>
        {elapsedMinutes > 0 && (
          <Text style={{ color: COLORS.warn, fontSize: 10, marginTop: 2 }}>
            経過時間: {elapsedMinutes.toFixed(1)}分
          </Text>
        )}
      </View>
    </View>
  );
}
