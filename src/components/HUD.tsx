import React from 'react';
import { Pressable, Text, View } from 'react-native';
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
  onBackToHome: () => void;
}

export default function HUD({ hp, maxHp, time, shachikudo, difficulty, timeMultipliers, onBackToHome }: HUDProps) {
  const pct = Math.max(0, Math.min(1, hp / maxHp));
  const elapsedMinutes = time / 60;
  const difficultySettings = DIFFICULTY_SETTINGS[difficulty];
  
  return (
    <View style={{ 
      position: 'absolute', 
      top: 15, 
      left: 24, 
      right: 24,
      zIndex: 1000,
    }}>
      {/* 上部中央: HPバーと現在HP/最大HP */}
      <View style={{ alignItems: 'center', marginBottom: 8 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 }}>
          <Text style={{ color: COLORS.text, fontSize: 16, fontWeight: '600' }}>HP</Text>
          <View style={{ width: 200, height: 12, backgroundColor: COLORS.barBg, borderRadius: 6, overflow: 'hidden' }}>
            <View style={{ width: `${pct * 100}%`, height: '100%', backgroundColor: pct < 0.5 ? COLORS.warn : COLORS.bar }} />
          </View>
          <Text style={{ color: COLORS.text, width: 50, textAlign: 'right', fontSize: 14, fontWeight: '600' }}>
            {hp}/{maxHp}
          </Text>
        </View>
        
        {/* HP50%以下の警告メッセージ */}
        {pct < 0.5 && (
          <Text style={{ color: COLORS.warn, fontSize: 12, textAlign: 'center' }}>
            体力が50％以下です。有休を取ろう。
          </Text>
        )}
      </View>

      {/* 下部: 左右に分けて情報を配置 */}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        {/* 左側: 社畜度スコアとホームに戻るボタン */}
        <View style={{ flex: 1, alignItems: 'flex-start', marginRight: 8, marginLeft: 4 }}>
          <Text style={{ color: COLORS.text, fontSize: 16, fontWeight: '600', marginBottom: 8 }}>
            社畜度: {shachikudo}点
          </Text>
          
          <Pressable 
            onPress={onBackToHome}
            style={{
              backgroundColor: 'rgba(0,0,0,0.7)',
              paddingHorizontal: 12,
              paddingVertical: 8,
              borderRadius: 8,
            }}
          >
            <Text style={{ color: 'white', fontSize: 12, fontWeight: '600' }}>ホームに戻る</Text>
          </Pressable>
        </View>

        {/* 右側: ゲーム難易度（簡略化） */}
        <View style={{ flex: 1, alignItems: 'flex-end', marginLeft: 8 }}>
          <View style={{ 
            padding: 8, 
            backgroundColor: 'rgba(0,0,0,0.3)', 
            borderRadius: 6,
            alignItems: 'flex-end',
            minWidth: 100,
          }}>
            <Text style={{ color: COLORS.text, fontSize: 12, fontWeight: '600', marginBottom: 4 }}>
              難易度: {difficultySettings.name}
            </Text>
            <Text style={{ color: COLORS.sub, fontSize: 10, marginBottom: 2 }}>
              出現頻度: {timeMultipliers.spawnMultiplier.toFixed(2)}x
            </Text>
            <Text style={{ color: COLORS.sub, fontSize: 10, marginBottom: 2 }}>
              移動速度: {timeMultipliers.speedMultiplier.toFixed(2)}x
            </Text>
            {elapsedMinutes > 0 && (
              <Text style={{ color: COLORS.warn, fontSize: 10 }}>
                経過時間: {elapsedMinutes.toFixed(1)}分
              </Text>
            )}
          </View>
        </View>
      </View>
    </View>
  );
}
