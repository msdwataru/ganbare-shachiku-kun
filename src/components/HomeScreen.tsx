import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useState } from 'react';
import { Dimensions, Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS, DIFFICULTY_MODES, DifficultyMode } from '../constants';

const { width, height } = Dimensions.get('window');

interface HomeScreenProps {
  onStartGame: (difficulty: DifficultyMode) => void;
}

export default function HomeScreen({ onStartGame }: HomeScreenProps) {
  const [selectedDifficulty, setSelectedDifficulty] = useState<DifficultyMode>(DIFFICULTY_MODES.WHITE_COMPANY);
  const [highScores, setHighScores] = useState<Record<DifficultyMode, number>>({
    [DIFFICULTY_MODES.WHITE_COMPANY]: 0,
    [DIFFICULTY_MODES.BLACK_COMPANY]: 0,
  });

  useEffect(() => {
    loadHighScores();
    loadLastDifficulty();
  }, []);

  // 画面がフォーカスされた時にハイスコアを再読み込み
  useEffect(() => {
    const interval = setInterval(() => {
      loadHighScores();
    }, 1000); // 1秒ごとにチェック

    return () => clearInterval(interval);
  }, []);

  const loadHighScores = async () => {
    try {
      const whiteScore = await AsyncStorage.getItem('highscore_white');
      const blackScore = await AsyncStorage.getItem('highscore_black');
      
      console.log(`ハイスコア読み込み: white=${whiteScore}, black=${blackScore}`);
      
      setHighScores({
        [DIFFICULTY_MODES.WHITE_COMPANY]: whiteScore ? parseInt(whiteScore) : 0,
        [DIFFICULTY_MODES.BLACK_COMPANY]: blackScore ? parseInt(blackScore) : 0,
      });
      
      console.log(`設定されたハイスコア:`, {
        [DIFFICULTY_MODES.WHITE_COMPANY]: whiteScore ? parseInt(whiteScore) : 0,
        [DIFFICULTY_MODES.BLACK_COMPANY]: blackScore ? parseInt(blackScore) : 0,
      });
    } catch (error) {
      console.log('ハイスコアの読み込みに失敗しました:', error);
    }
  };

  const loadLastDifficulty = async () => {
    try {
      const saved = await AsyncStorage.getItem('game_difficulty_mode');
      if (saved && Object.values(DIFFICULTY_MODES).includes(saved as DifficultyMode)) {
        setSelectedDifficulty(saved as DifficultyMode);
      }
    } catch (error) {
      console.log('難易度設定の読み込みに失敗しました:', error);
    }
  };

  const handleStartGame = () => {
    onStartGame(selectedDifficulty);
  };

  const getDifficultyColor = (mode: DifficultyMode) => {
    switch (mode) {
      case DIFFICULTY_MODES.WHITE_COMPANY:
        return '#4ECDC4'; // ミントグリーン
      case DIFFICULTY_MODES.BLACK_COMPANY:
        return '#FF6B6B'; // コーラルピンク
      default:
        return COLORS.text;
    }
  };

  const getDifficultyGradient = (mode: DifficultyMode) => {
    switch (mode) {
      case DIFFICULTY_MODES.WHITE_COMPANY:
        return ['#4ECDC4', '#44A08D'];
      case DIFFICULTY_MODES.BLACK_COMPANY:
        return ['#FF6B6B', '#FF8E53'];
      default:
        return ['#333', '#666'];
    }
  };

  return (
    <View style={styles.container}>
      {/* 背景装飾 */}
      <View style={styles.backgroundDecoration}>
        <View style={[styles.circle, styles.circle1]} />
        <View style={[styles.circle, styles.circle2]} />
        <View style={[styles.circle, styles.circle3]} />
      </View>

      {/* タイトル */}
      <View style={styles.titleContainer}>
        <Text style={styles.title}>🏃‍♂️ がんばれ社畜くん！！</Text>
        <Text style={styles.subtitle}>〜 仕事をこなして成長しよう！！ 💪</Text>
      </View>

      {/* 難易度選択 */}
      <View style={styles.difficultyContainer}>
        <Text style={styles.sectionTitle}>✨ モードを選んでね ✨</Text>
        
        <View style={styles.difficultyRow}>
          {Object.values(DIFFICULTY_MODES).map((mode) => (
            <Pressable
              key={mode}
              onPress={() => setSelectedDifficulty(mode)}
              style={[
                styles.difficultyButton,
                selectedDifficulty === mode && styles.selectedDifficulty,
              ]}
            >
              <View style={[
                styles.difficultyCard,
                { 
                  backgroundColor: getDifficultyColor(mode),
                  transform: selectedDifficulty === mode ? [{ scale: 1.02 }] : [{ scale: 1 }]
                }
              ]}>
                <View style={styles.difficultyHeader}>
                  <Text style={styles.difficultyIcon}>
                    {mode === DIFFICULTY_MODES.WHITE_COMPANY ? '🌸' : '⚡'}
                  </Text>
                  <Text style={styles.difficultyName}>
                    {mode === DIFFICULTY_MODES.WHITE_COMPANY ? 'ホワイト企業' : 'ブラック企業'}
                  </Text>
                </View>
                <View style={styles.scoreContainer}>
                  <Text style={styles.highScore}>
                    🏆 最高記録: {highScores[mode]}点
                  </Text>
                </View>
              </View>
              {selectedDifficulty === mode && (
                <View style={styles.selectedBadge}>
                  <Text style={styles.selectedText}>選択中 ✓</Text>
                </View>
              )}
            </Pressable>
          ))}
        </View>
      </View>

      {/* ゲーム開始ボタン */}
      <View style={styles.startButtonContainer}>
          <Pressable
            onPress={handleStartGame}
            style={[
              styles.startButton,
              { 
                backgroundColor: getDifficultyColor(selectedDifficulty),
                shadowColor: getDifficultyColor(selectedDifficulty),
              }
            ]}
          >
            <Text style={styles.startButtonText}>🚀 ゲーム開始！</Text>
          </Pressable>
      </View>

      {/* ゲーム説明 */}
      <View style={styles.instructionsContainer}>
        <Text style={styles.instructionsTitle}>🎮 遊び方</Text>
        <View style={styles.instructionsList}>
          <Text style={styles.instructionText}>📱 ドラッグで社畜くんを移動</Text>
          <Text style={styles.instructionText}>💥 弾は自動で発射されるよ</Text>
          <Text style={styles.instructionText}>🎁 アイテムをゲットしよう</Text>
          <Text style={styles.instructionText}>⏰ できるだけ長く生き残れ！</Text>
        </View>
      </View>

      {/* フッター */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>💪 社畜くん、ファイト〜！ 💪</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1A1A2E', // ダークパープル
    padding: 20,
  },
  backgroundDecoration: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  circle: {
    position: 'absolute',
    borderRadius: 999,
    opacity: 0.1,
  },
  circle1: {
    width: 200,
    height: 200,
    backgroundColor: '#4ECDC4',
    top: -50,
    right: -50,
  },
  circle2: {
    width: 150,
    height: 150,
    backgroundColor: '#FF6B6B',
    bottom: 100,
    left: -30,
  },
  circle3: {
    width: 100,
    height: 100,
    backgroundColor: '#FFD93D',
    top: '40%',
    right: 20,
  },
  titleContainer: {
    alignItems: 'center',
    marginTop: 60,
    marginBottom: 30,
  },
  title: {
    fontSize: 32,
    fontWeight: '900',
    color: '#FFFFFF',
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 6,
    lineHeight: 38,
  },
  subtitle: {
    fontSize: 18,
    color: '#FFD93D',
    fontWeight: '600',
    marginTop: 8,
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  difficultyContainer: {
    flex: 1,
    justifyContent: 'center',
    marginVertical: 10,
    maxHeight: 300,
  },
  difficultyRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    gap: 10,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 24,
  },
  difficultyButton: {
    flex: 1,
    marginHorizontal: 5,
    position: 'relative',
  },
  difficultyCard: {
    borderRadius: 20,
    padding: 16,
    minHeight: 80,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  selectedDifficulty: {
    // 選択状態のスタイルはtransformで表現
  },
  difficultyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  difficultyIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  difficultyName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
    flex: 1,
  },
  difficultyDescription: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
    marginBottom: 12,
    fontWeight: '500',
  },
  scoreContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 12,
    padding: 8,
  },
  highScore: {
    fontSize: 12,
    color: 'white',
    fontWeight: '600',
    textAlign: 'center',
  },
  selectedBadge: {
    position: 'absolute',
    top: -8,
    right: 8,
    backgroundColor: '#FFD93D',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  selectedText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#1A1A2E',
  },
  startButtonContainer: {
    marginVertical: 20,
    alignItems: 'center',
  },
  startButton: {
    paddingVertical: 18,
    paddingHorizontal: 40,
    borderRadius: 25,
    alignItems: 'center',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 10,
    minWidth: 200,
  },
  startButtonText: {
    color: 'white',
    fontSize: 20,
    fontWeight: '800',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  instructionsContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 20,
    padding: 16,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  instructionsTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 12,
    textAlign: 'center',
  },
  instructionsList: {
    gap: 6,
  },
  instructionText: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: '500',
    lineHeight: 18,
  },
  footer: {
    alignItems: 'center',
    marginBottom: 10,
  },
  footerText: {
    fontSize: 16,
    color: '#FFD93D',
    fontWeight: '600',
    textAlign: 'center',
  },
});