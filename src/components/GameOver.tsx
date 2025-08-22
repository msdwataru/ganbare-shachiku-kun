import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { COLORS, PHRASES } from '../constants';
import { choice } from '../utils/random';

export default function GameOver({ onRestart }: { onRestart: () => void }) {
  const lines = [
    choice(PHRASES.gentle),
    choice(PHRASES.cheering),
    choice(PHRASES.optimize),
    choice(PHRASES.harsh),
  ];
  return (
    <View style={{ position: 'absolute', inset: 0, backgroundColor: 'white', justifyContent: 'center', alignItems: 'center', padding: 24 }}>
      <Text style={{ color: '#111', fontSize: 22, fontWeight: '700', marginBottom: 12 }}>おつかれさま。</Text>
      {lines.map((t, i) => (
        <Text key={i} style={{ color: '#333', fontSize: 16, marginBottom: 6, textAlign: 'center' }}>{t}</Text>
      ))}
      <Pressable onPress={onRestart} style={{ marginTop: 24, backgroundColor: COLORS.bg, paddingHorizontal: 20, paddingVertical: 12, borderRadius: 12 }}>
        <Text style={{ color: 'white', fontWeight: '700' }}>もう一度がんばる</Text>
      </Pressable>
    </View>
  );
}
