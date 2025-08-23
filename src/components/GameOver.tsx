import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useState } from 'react';
import { Animated, Modal, Pressable, Text, View } from 'react-native';
import { COLORS, PHRASES } from '../constants';
import { choice } from '../utils/random';

const STORAGE_KEY = 'gameover_encouragement_category';

export default function GameOver({ onRestart, onBackToHome, time, shachikudo, onGameOver }: { 
  onRestart: () => void; 
  onBackToHome: () => void; 
  time: number;
  shachikudo: number;
  onGameOver: (shachikudo: number) => void;
}) {
  const [message, setMessage] = useState<string>('');
  const [showSettings, setShowSettings] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('gentle');

  // 段階的なアニメーション用の値
  const [titleOpacity] = useState(new Animated.Value(0));
  const [titleScale] = useState(new Animated.Value(0.8));
  const [messageOpacity] = useState(new Animated.Value(0));
  const [messageSlide] = useState(new Animated.Value(30));
  const [contentOpacity] = useState(new Animated.Value(0));
  const [contentSlide] = useState(new Animated.Value(50));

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
    // メッセージはこの時点では更新しない
  };

  const generateMessage = () => {
    const selectedCat = phraseCategories.find(cat => cat.key === selectedCategory);
    if (selectedCat) {
      setMessage(choice(selectedCat.phrases));
    }
  };

  useEffect(() => {
    // 保存されたカテゴリを読み込む
    loadSavedCategory();
  }, []);

  useEffect(() => {
    // カテゴリが設定された後にメッセージを生成
    if (selectedCategory) {
      generateMessage();
      
      // 段階的なアニメーション
      const animationSequence = async () => {
        await new Promise<void>((resolve) => {
          Animated.parallel([
            Animated.timing(titleOpacity, {
              toValue: 1,
              duration: 600,
              useNativeDriver: true,
            }),
            Animated.spring(titleScale, {
              toValue: 1,
              tension: 100,
              friction: 8,
              useNativeDriver: true,
            }),
          ]).start(() => resolve());
        });

        await new Promise(resolve => setTimeout(resolve, 1000));

        await new Promise<void>((resolve) => {
          Animated.parallel([
            Animated.timing(messageOpacity, {
              toValue: 1,
              duration: 800,
              useNativeDriver: true,
            }),
            Animated.timing(messageSlide, {
              toValue: 0,
              duration: 800,
              useNativeDriver: true,
            }),
          ]).start(() => resolve());
        });

        await new Promise(resolve => setTimeout(resolve, 1000));

        Animated.parallel([
          Animated.timing(contentOpacity, {
            toValue: 1,
            duration: 600,
            useNativeDriver: true,
          }),
          Animated.timing(contentSlide, {
            toValue: 0,
            duration: 600,
            useNativeDriver: true,
          }),
        ]).start();
      };

      animationSequence();
    }
  }, [selectedCategory]); // ← カテゴリが設定された後に実行

  const handleRestart = () => {
    setShowSettings(false);
    generateMessage(); // リスタート時に最新カテゴリからメッセージ生成
    onRestart();
  };

  const handleBackToHome = () => {
    setShowSettings(false);
    onGameOver(shachikudo); // 社畜度を記録
    onBackToHome();
    // ホーム戻り後、新しいプレイ開始時に useEffect が走って最新カテゴリが反映される
  };

  const handleApplySettings = () => {
    saveCategory(selectedCategory);
    setShowSettings(false);
    // 適用しても今表示中のメッセージは変えない
  };

  return (
    <View style={{ 
      position: 'absolute', 
      inset: 0, 
      backgroundColor: 'white', 
      justifyContent: 'center', 
      alignItems: 'center', 
      padding: 24,
      zIndex: 9999,
      elevation: 9999,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 1,
      shadowRadius: 0,
    }}>
      {/* 1. タイトル */}
      <Animated.View
        style={{
          opacity: titleOpacity,
          transform: [{ scale: titleScale }],
          alignItems: 'center',
          marginBottom: 20,
        }}
      >
        <Text style={{ color: '#111', fontSize: 28, fontWeight: '700' }}>おつかれさま。</Text>
      </Animated.View>

      {/* 2. メッセージ */}
      <Animated.View
        style={{
          opacity: messageOpacity,
          transform: [{ translateY: messageSlide }],
          alignItems: 'center',
          marginBottom: 30,
        }}
      >
        <Text style={{ color: '#333', fontSize: 18, textAlign: 'center', lineHeight: 26 }}>{message}</Text>
      </Animated.View>

      {/* 3. スコアとボタン */}
      <Animated.View
        style={{
          opacity: contentOpacity,
          transform: [{ translateY: contentSlide }],
          alignItems: 'center',
        }}
      >
        <Text style={{ color: '#666', fontSize: 16, marginBottom: 32, textAlign: 'center' }}>
          社畜度: {shachikudo}点
        </Text>

        <Pressable onPress={handleRestart} style={{ marginBottom: 16, backgroundColor: COLORS.bg, paddingHorizontal: 24, paddingVertical: 14, borderRadius: 12 }}>
          <Text style={{ color: 'white', fontWeight: '700', fontSize: 16 }}>もう一度がんばる</Text>
        </Pressable>

        <Pressable 
          onPress={handleBackToHome}
          style={{ 
            backgroundColor: '#6b7280', 
            paddingHorizontal: 24, 
            paddingVertical: 14, 
            borderRadius: 12,
            marginBottom: 16
          }}
        >
          <Text style={{ color: 'white', fontWeight: '700', fontSize: 16 }}>ホームに戻る</Text>
        </Pressable>

        <Pressable 
          onPress={() => setShowSettings(true)}
          style={{ 
            backgroundColor: '#f3f4f6', 
            paddingHorizontal: 20, 
            paddingVertical: 12, 
            borderRadius: 8,
            borderWidth: 1,
            borderColor: '#d1d5db',
          }}
        >
          <Text style={{ color: '#374151', fontWeight: '600', fontSize: 14 }}>かける言葉を変えてもらう</Text>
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
