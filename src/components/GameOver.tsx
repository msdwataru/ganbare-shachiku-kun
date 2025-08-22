import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useState } from 'react';
import { Animated, Modal, Pressable, Text, View } from 'react-native';
import { COLORS, PHRASES } from '../constants';
import { choice } from '../utils/random';

const STORAGE_KEY = 'gameover_encouragement_category';

export default function GameOver({ onRestart, onBackToHome, time, onGameOver }: { 
  onRestart: () => void; 
  onBackToHome: () => void; 
  time: number;
  onGameOver: (survivalTime: number) => void;
}) {
  const [message, setMessage] = useState<string>('');
  const [fadeAnim] = useState(new Animated.Value(0));
  const [slideAnim] = useState(new Animated.Value(50));
  const [showSettings, setShowSettings] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('gentle');

  const phraseCategories = [
    { key: 'gentle', label: '優しい', phrases: PHRASES.gentle },
    { key: 'cheering', label: '励まし', phrases: PHRASES.cheering },
    { key: 'optimize', label: '効率化', phrases: PHRASES.optimize },
    { key: 'harsh', label: '厳しい', phrases: PHRASES.harsh },
  ];

  const loadSavedCategory = async () => {
    try {
      const saved = await AsyncStorage.getItem(STORAGE_KEY);
      if (saved) {
        setSelectedCategory(saved);
      }
    } catch (error) {
      console.log('設定の読み込みに失敗しました:', error);
    }
  };

  const saveCategory = async (category: string) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, category);
    } catch (error) {
      console.log('設定の保存に失敗しました:', error);
    }
  };

  const selectCategory = (categoryKey: string) => {
    setSelectedCategory(categoryKey);
  };

  const generateMessage = () => {
    const selectedCat = phraseCategories.find(cat => cat.key === selectedCategory);
    if (selectedCat) {
      const selectedMessage = choice(selectedCat.phrases);
      setMessage(selectedMessage);
    }
  };

  useEffect(() => {
    // 保存されたカテゴリを読み込み
    loadSavedCategory();
  }, []);

  useEffect(() => {
    // カテゴリが変更されたらメッセージを生成
    if (selectedCategory) {
      generateMessage();
    }
  }, [selectedCategory]);

  useEffect(() => {
    // 一度だけメッセージを選択
    generateMessage();

    // ふわっと優しく表示するアニメーション
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const handleRestart = () => {
    setShowSettings(false);
    // リスタート時はonGameOverを呼ばずに、直接ゲームをリスタート
    onRestart();
  };

  const handleBackToHome = () => {
    setShowSettings(false);
    onGameOver(time); // 生存時間を記録
    onBackToHome();
  };

  const handleApplySettings = () => {
    saveCategory(selectedCategory);
    generateMessage();
    setShowSettings(false);
  };

  return (
    <View style={{ position: 'absolute', inset: 0, backgroundColor: 'white', justifyContent: 'center', alignItems: 'center', padding: 24 }}>
      <Animated.View
        style={{
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
          alignItems: 'center',
        }}
      >
        <Text style={{ color: '#111', fontSize: 22, fontWeight: '700', marginBottom: 12 }}>おつかれさま。</Text>
        <Text style={{ color: '#333', fontSize: 16, marginBottom: 6, textAlign: 'center' }}>{message}</Text>
        <Text style={{ color: '#666', fontSize: 14, marginBottom: 24, textAlign: 'center' }}>生存時間: {time.toFixed(1)}秒</Text>

        <Pressable onPress={handleRestart} style={{ marginTop: 24, backgroundColor: COLORS.bg, paddingHorizontal: 20, paddingVertical: 12, borderRadius: 12 }}>
          <Text style={{ color: 'white', fontWeight: '700' }}>もう一度がんばる</Text>
        </Pressable>

        <Pressable 
          onPress={handleBackToHome}
          style={{ 
            backgroundColor: '#6b7280', 
            paddingHorizontal: 20, 
            paddingVertical: 12, 
            borderRadius: 12,
            marginTop: 16
          }}
        >
          <Text style={{ color: 'white', fontWeight: '700' }}>ホームに戻る</Text>
        </Pressable>

        <Pressable 
          onPress={() => setShowSettings(true)}
          style={{ 
            backgroundColor: '#f3f4f6', 
            paddingHorizontal: 16, 
            paddingVertical: 10, 
            borderRadius: 8,
            borderWidth: 1,
            borderColor: '#d1d5db',
            marginTop: 16
          }}
        >
          <Text style={{ color: '#374151', fontWeight: '600' }}>かける言葉を変えてもらう</Text>
        </Pressable>
      </Animated.View>

      <Modal
        visible={showSettings}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowSettings(false)}
      >
        <View style={{ 
          flex: 1, 
          backgroundColor: 'rgba(0,0,0,0.5)', 
          justifyContent: 'center', 
          alignItems: 'center',
          padding: 20
        }}>
          <View style={{ 
            backgroundColor: 'white', 
            borderRadius: 16, 
            padding: 24, 
            width: '100%', 
            maxWidth: 320 
          }}>
            <Text style={{ fontSize: 18, fontWeight: '700', marginBottom: 20, textAlign: 'center' }}>
              励まし方を選択してください
            </Text>
            
            {phraseCategories.map((category) => (
              <Pressable
                key={category.key}
                onPress={() => selectCategory(category.key)}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  paddingVertical: 12,
                  paddingHorizontal: 16,
                  marginVertical: 4,
                  borderRadius: 8,
                  backgroundColor: selectedCategory === category.key ? '#dbeafe' : '#f9fafb',
                  borderWidth: 1,
                  borderColor: selectedCategory === category.key ? '#3b82f6' : '#e5e7eb',
                }}
              >
                <View style={{
                  width: 20,
                  height: 20,
                  borderRadius: 10,
                  borderWidth: 2,
                  borderColor: selectedCategory === category.key ? '#3b82f6' : '#9ca3af',
                  backgroundColor: selectedCategory === category.key ? '#3b82f6' : 'transparent',
                  marginRight: 12,
                  justifyContent: 'center',
                  alignItems: 'center',
                }}>
                  {selectedCategory === category.key && (
                    <Text style={{ color: 'white', fontSize: 12, fontWeight: 'bold' }}>✓</Text>
                  )}
                </View>
                <Text style={{ 
                  color: selectedCategory === category.key ? '#1e40af' : '#374151',
                  fontWeight: selectedCategory === category.key ? '600' : '400'
                }}>
                  {category.label}
                </Text>
              </Pressable>
            ))}
            
            <View style={{ flexDirection: 'row', marginTop: 24, gap: 12 }}>
              <Pressable
                onPress={() => setShowSettings(false)}
                style={{
                  flex: 1,
                  backgroundColor: '#6b7280',
                  paddingVertical: 12,
                  borderRadius: 8,
                }}
              >
                <Text style={{ color: 'white', textAlign: 'center', fontWeight: '600' }}>閉じる</Text>
              </Pressable>
              
              <Pressable
                onPress={handleApplySettings}
                style={{
                  flex: 1,
                  backgroundColor: COLORS.bg,
                  paddingVertical: 12,
                  borderRadius: 8,
                }}
              >
                <Text style={{ color: 'white', textAlign: 'center', fontWeight: '600' }}>適用</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
