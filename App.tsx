import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useState } from 'react';
import { SafeAreaView, StatusBar } from 'react-native';
import Game from './src/components/Game';
import HomeScreen from './src/components/HomeScreen';
import { DifficultyMode } from './src/constants';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<'home' | 'game'>('home');
  const [selectedDifficulty, setSelectedDifficulty] = useState<DifficultyMode | null>(null);

  const handleStartGame = (difficulty: DifficultyMode) => {
    setSelectedDifficulty(difficulty);
    setCurrentScreen('game');
  };

  const handleGameOver = async (survivalTime: number) => {
    if (selectedDifficulty) {
      try {
        const key = `highscore_${selectedDifficulty === 'whiteCompany' ? 'white' : 'black'}`;
        const currentHigh = await AsyncStorage.getItem(key);
        const currentHighScore = currentHigh ? parseFloat(currentHigh) : 0;
        
        if (survivalTime > currentHighScore) {
          await AsyncStorage.setItem(key, survivalTime.toString());
        }
      } catch (error) {
        console.log('ハイスコアの保存に失敗しました:', error);
      }
    }
    
    setCurrentScreen('home');
  };

  const handleBackToHome = () => {
    setCurrentScreen('home');
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#0b1020' }}>
      <StatusBar barStyle="light-content" />
      
      {currentScreen === 'home' ? (
        <HomeScreen onStartGame={handleStartGame} />
      ) : (
        <Game 
          initialDifficulty={selectedDifficulty!}
          onGameOver={handleGameOver}
          onBackToHome={handleBackToHome}
        />
      )}
    </SafeAreaView>
  );
}
