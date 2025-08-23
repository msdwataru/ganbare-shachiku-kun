import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Image, Modal, PanResponder, Pressable, Text, useWindowDimensions, View } from 'react-native';
import {
  ASSETS,
  BIG_PROJECT,
  COLORS,
  DIFFICULTY_MODES,
  DIFFICULTY_SETTINGS,
  DifficultyMode,
  ENEMY_DAMAGE,
  EnemyKind,
  GAME,
  ITEM_HEAL,
  ItemKind
} from '../constants';
import { circleHit } from '../utils/collisions';
import { choice, rand } from '../utils/random';
import GameOver from './GameOver';
import HUD from './HUD';

interface EntityBase { id: number; x: number; y: number; vx: number; vy: number; r: number; }
interface Enemy extends EntityBase { kind: EnemyKind; dmg: number; }
interface Bullet extends EntityBase { power: number; }
interface Item extends EntityBase { kind: ItemKind; ttl?: number }

interface GameProps {
  initialDifficulty: DifficultyMode;
  onGameOver: (survivalTime: number) => void;
  onBackToHome: () => void;
}

let NEXT_ID = 1;
const newId = () => NEXT_ID++;

const STORAGE_KEY_DIFFICULTY = 'game_difficulty_mode';

export default function Game({ initialDifficulty, onGameOver, onBackToHome }: GameProps) {
  const { width, height } = useWindowDimensions();
  const scale = Math.min(width / GAME.WORLD_WIDTH, height / GAME.WORLD_HEIGHT);
  const worldW = GAME.WORLD_WIDTH;
  const worldH = GAME.WORLD_HEIGHT;

  const [difficultyMode, setDifficultyMode] = useState<DifficultyMode>(initialDifficulty);
  const [showDifficultySelect, setShowDifficultySelect] = useState(false);
  const [hp, setHp] = useState(0); // 初期化時に設定
  const [time, setTime] = useState(0);
  const [shachikudo, setShachikudo] = useState(0); // 社畜度スコア
  const [gameOver, setGameOver] = useState(false);
  const [powerUp, setPowerUp] = useState(false);
  const [surgeUntil, setSurgeUntil] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [bigProjectStage, setBigProjectStage] = useState(0); // 大規模プロジェクトの強化ステージ
  const [lastBigProjectSpawn, setLastBigProjectSpawn] = useState(Date.now()); // 最後の大規模プロジェクト出現時刻
  const [bigProjectCount, setBigProjectCount] = useState(0); // 大規模プロジェクト取得回数（現在時刻で初期化）

  const player = useRef({ x: GAME.PLAYER_INITIAL_X, y: GAME.PLAYER_INITIAL_Y, r: GAME.PLAYER_RADIUS });
  const enemies = useRef<Enemy[]>([]);
  const bullets = useRef<Bullet[]>([]);
  const items = useRef<Item[]>([]);
  const lastFire = useRef(0);
  const lastSpawn = useRef(0);

  // 現在の難易度設定を取得
  const currentSettings = useMemo(() => {
    return DIFFICULTY_SETTINGS[difficultyMode];
  }, [difficultyMode]);

  // 時間経過による増加率を計算
  const getTimeBasedMultipliers = () => {
    if (!startAtRef.current) return { spawnMultiplier: 1, speedMultiplier: 1 };
    
    const elapsedSeconds = (Date.now() - startAtRef.current) / 1000;
    const currentSettings = DIFFICULTY_SETTINGS[difficultyMode];
    
    // 秒単位で増加率を計算（より細かく制御）
    const spawnIncreasePerSecond = currentSettings.spawnIncreasePerMinute / 60; // 分→秒に変換
    const speedIncreasePerSecond = currentSettings.speedIncreasePerMinute / 60; // 分→秒に変換
    
    // 経過秒数に基づいて増加率を計算
    const spawnMultiplier = Math.min(
      1 + (elapsedSeconds * spawnIncreasePerSecond),
      currentSettings.maxSpawnMultiplier
    );
    
    const speedMultiplier = Math.min(
      1 + (elapsedSeconds * speedIncreasePerSecond),
      currentSettings.maxSpeedMultiplier
    );
    
    return { spawnMultiplier, speedMultiplier };
  };

  // 初期化時にHPを設定
  useEffect(() => {
    setHp(currentSettings.playerHp);
  }, [currentSettings.playerHp]);

  // 難易度設定を読み込み
  useEffect(() => {
    loadDifficultyMode();
  }, []); // マウント時のみ実行

  // initialDifficultyが変更された時の処理
  useEffect(() => {
    if (initialDifficulty !== difficultyMode) {
      setDifficultyMode(initialDifficulty);
    }
  }, [initialDifficulty, difficultyMode]);

  const loadDifficultyMode = async () => {
    try {
      const saved = await AsyncStorage.getItem(STORAGE_KEY_DIFFICULTY);
      if (saved && Object.values(DIFFICULTY_MODES).includes(saved as DifficultyMode)) {
        const savedMode = saved as DifficultyMode;
        // 保存された難易度を優先して設定
        setDifficultyMode(savedMode);
      }
    } catch (error) {
      console.log('難易度設定の読み込みに失敗しました:', error);
    }
  };

  // 難易度設定を保存
  const saveDifficultyMode = async (mode: DifficultyMode) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY_DIFFICULTY, mode);
    } catch (error) {
      console.log('難易度設定の保存に失敗しました:', error);
    }
  };

  // 難易度変更時の処理
  const changeDifficulty = (mode: DifficultyMode) => {
    setDifficultyMode(mode);
    saveDifficultyMode(mode);
    setShowDifficultySelect(false);
    setIsPaused(false);
    // 少し遅延させてからリスタートを実行（state更新を確実にするため）
    setTimeout(() => {
      restart();
    }, 100);
  };

  const pan = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: () => true,
      onPanResponderMove: (_, g) => {
        if (isPaused) return;
        player.current.x = Math.max(0 + player.current.r, Math.min(worldW - player.current.r, g.moveX / scale));
        player.current.y = Math.max(0 + player.current.r, Math.min(worldH - player.current.r, g.moveY / scale));
      },
    })
  ).current;

  const restart = useCallback(() => {
    const currentSettings = DIFFICULTY_SETTINGS[difficultyMode]; // 現在の難易度設定を取得
    setHp(currentSettings.playerHp);
    setTime(0);
    setGameOver(false);
    setPowerUp(false);
    setSurgeUntil(0);
    setIsPaused(false);
    setShachikudo(0);
    setBigProjectStage(0);
    setLastBigProjectSpawn(Date.now()); // 現在時刻で初期化
    setBigProjectCount(0);
    enemies.current = [];
    bullets.current = [];
    items.current = [];
    player.current = { x: GAME.PLAYER_INITIAL_X, y: GAME.PLAYER_INITIAL_Y, r: GAME.PLAYER_RADIUS };
    lastFire.current = 0;
    lastSpawn.current = 0;
    startAtRef.current = Date.now(); // 開始時間もリセット
  }, [difficultyMode, worldW, worldH]); // currentSettings.playerHpの代わりにdifficultyModeを使用

  const startAtRef = useRef<number | null>(Date.now());

  useEffect(() => {
    let mounted = true;
    let prev = Date.now();
    let lastFrameTime = 0;
          const targetFrameRate = 80; // 目標フレームレート
    const frameInterval = 1000 / targetFrameRate; // フレーム間隔（ms）

    const loop = () => {
      if (!mounted || isPaused) return;
      
      const now = Date.now();
      
              // フレームレート制御
        if (now - lastFrameTime < frameInterval) {
          requestAnimationFrame(loop);
          return; // フレームをスキップ
        }
        
                lastFrameTime = now;
      const dt = (now - prev) / 1000;
      prev = now;

      if (!gameOver) {
        setTime((t) => t + dt);

        // 大規模プロジェクトの強化ステージに基づいて弾の発射間隔を調整
        const fireRateMultiplier = (powerUp && bigProjectStage > 0)
          ? BIG_PROJECT.buff.stages[bigProjectStage - 1].fireRateMultiplier 
          : 1;
        
        // 弾の発射（フレームレートに依存しない）
        if (now - lastFire.current >= (GAME.AUTOFIRE_MS * currentSettings.autofireMultiplier) / fireRateMultiplier) {
          lastFire.current = now;
          
          // 基本4方向に弾を発射
          const directions = [
            { vx: 0, vy: -GAME.BULLET_SPEED }, // 上
            { vx: 0, vy: GAME.BULLET_SPEED },  // 下
            { vx: -GAME.BULLET_SPEED, vy: 0 }, // 左
            { vx: GAME.BULLET_SPEED, vy: 0 },  // 右
          ];
          
          directions.forEach((dir) => {
            const bullet: Bullet = {
              id: newId(),
              x: player.current.x,
              y: player.current.y,
              vx: dir.vx,
              vy: dir.vy,
              r: GAME.BULLET_RADIUS,
              power: (powerUp && bigProjectStage >= 4) ? 2 : 1, // ステージ4で貫通弾
            };
            bullets.current.push(bullet);
          });
          
          // ステージ3以降で斜め四方向の弾を追加
          if (powerUp && bigProjectStage >= 3) {
            const diagonalDirections = [
              { vx: -GAME.BULLET_SPEED, vy: -GAME.BULLET_SPEED }, // 左上
              { vx: GAME.BULLET_SPEED, vy: -GAME.BULLET_SPEED },  // 右上
              { vx: -GAME.BULLET_SPEED, vy: GAME.BULLET_SPEED },  // 左下
              { vx: GAME.BULLET_SPEED, vy: GAME.BULLET_SPEED },   // 右下
            ];
            
            diagonalDirections.forEach((dir) => {
              bullets.current.push({
                id: newId(),
                x: player.current.x,
                y: player.current.y,
                vx: dir.vx,
                vy: dir.vy,
                r: GAME.BULLET_RADIUS,
                power: (powerUp && bigProjectStage >= 4) ? 2 : 1,
              });
            });
          }
        }

        const elapsedMinutes = startAtRef.current ? (Date.now() - startAtRef.current) / (1000 * 60) : 0;
        const ease = Math.min(1, (now - (startAtRef.current || now)) / GAME.ENEMY_SPAWN_EASING_MS);
        const baseSpawnMs = 1500 / currentSettings.enemySpawnMultiplier;
        const minSpawnMs = 400 / currentSettings.enemySpawnMultiplier;
        const surge = now < surgeUntil ? 0.6 : 1;
        
        // 大規模プロジェクトの強化に応じて敵の出現頻度を調整
        const powerUpMultiplier = powerUp && bigProjectStage > 0 ? 1.3 : 1; // 強化時は敵出現頻度を1.3倍に
        
        const spawnMs = (baseSpawnMs - (baseSpawnMs - minSpawnMs) * ease) * surge * powerUpMultiplier;
        
        // 敵の出現（フレームレートに依存しない）
        if (now - lastSpawn.current >= spawnMs) {
          lastSpawn.current = now;
          const { spawnMultiplier } = getTimeBasedMultipliers();
          
          // 時間経過による出現頻度の増加を適用（出現間隔を短縮）
          const timeBasedSpawnMs = Math.max(spawnMs / spawnMultiplier, 10); // 最小100ms
          
          // 次の出現間隔を短縮
          lastSpawn.current = now + timeBasedSpawnMs - spawnMs;
          
          // 出現確率を時間経過で調整（時間が経つほど確実に出現）
          const baseSpawnChance = 0.7;
          const timeBonus = Math.min(elapsedMinutes * 0.1, 0.3); // 最大30%のボーナス
          const finalSpawnChance = Math.min(baseSpawnChance + timeBonus, 0.95);
          
          if (Math.random() < finalSpawnChance) {
            spawnEnemy();
          }
          
          // アイテムの出現
          maybeSpawnItem();
        }

        stepEntities(dt);
        handleCollisions();
        cleanup();

        if (hp <= 0) {
          setGameOver(true);
          // onGameOverは即座に呼ばず、GameOverコンポーネントでユーザーのアクション後に呼ぶ
        }
        
        // 大規模プロジェクトの強化は取得回数ベースで管理（時間経過による自動進行はなし）
      }

      requestAnimationFrame(loop);
    };

    requestAnimationFrame(loop);
    return () => { mounted = false; };
  }, [gameOver, hp, powerUp, surgeUntil, isPaused, currentSettings, onGameOver]);

  const stepEntities = (dt: number) => {
    // 80fpsに適した移動速度を保証
    const normalizedDt = Math.min(dt, 1/80); // 80fps相当の速度に調整
    
    bullets.current.forEach((b) => { b.x += b.vx * normalizedDt; b.y += b.vy * normalizedDt; });
    enemies.current.forEach((e) => { e.x += e.vx * normalizedDt; e.y += e.vy * normalizedDt; });
    items.current.forEach((it) => { it.x += it.vx * normalizedDt; it.y += it.vy * normalizedDt; if (it.ttl != null) it.ttl -= dt; });
  };

  const spawnEnemy = () => {
    // 敵の種類を選択（締め切りは低確率で出現）
    let kind: EnemyKind;
    const randomValue = Math.random();
    
    if (randomValue < 0.6) {
      kind = 'work'; // 60%の確率で仕事
    } else if (randomValue < 0.85) {
      kind = 'angryBoss'; // 25%の確率で怒った上司
    } else if (randomValue < 0.95) {
      kind = 'complaint'; // 10%の確率でクレーム
    } else {
      kind = 'shimekiri'; // 5%の確率で締め切り
    }
    
    // 画面の四方八方から出現
    const spawnSide = choice(['top', 'bottom', 'left', 'right']);
    let x = 0, y = 0, vx = 0, vy = 0;
    
    const { speedMultiplier } = getTimeBasedMultipliers();
    const speed = rand(GAME.ENEMY_MIN_SPEED, GAME.ENEMY_MAX_SPEED) * speedMultiplier;
    const angle = (rand(-currentSettings.enemyAngleRange, currentSettings.enemyAngleRange) * Math.PI) / 180;
    
    switch (spawnSide) {
      case 'top': // 上から
        x = rand(20, worldW - 20);
        y = -GAME.ENEMY_RADIUS;
        vx = Math.sin(angle) * speed;
        vy = Math.cos(angle) * speed;
        break;
      case 'bottom': // 下から
        x = rand(20, worldW - 20);
        y = worldH + GAME.ENEMY_RADIUS;
        vx = Math.sin(angle) * speed;
        vy = -Math.cos(angle) * speed;
        break;
      case 'left': // 左から
        x = -GAME.ENEMY_RADIUS;
        y = rand(20, worldH - 20);
        vx = Math.cos(angle) * speed;
        vy = Math.sin(angle) * speed;
        break;
      case 'right': // 右から
        x = worldW + GAME.ENEMY_RADIUS;
        y = rand(20, worldH - 20);
        vx = -Math.cos(angle) * speed;
        vy = Math.sin(angle) * speed;
        break;
    }
    
    enemies.current.push({
      id: newId(),
      x,
      y,
      vx,
      vy,
      r: GAME.ENEMY_RADIUS,
      kind,
      dmg: ENEMY_DAMAGE[kind],
    });
  };

  const maybeSpawnItem = () => {
    const now = Date.now();
    
    // 大規模プロジェクトは15秒ごとに固定で出現（フレームレートに依存しない）
    if (now - lastBigProjectSpawn >= BIG_PROJECT.spawnInterval) {
      // 既存の大規模プロジェクトが存在するかチェック
      const existingBigProject = items.current.find(item => item.kind === 'bigProject');
      if (existingBigProject) {
        return; // 既に存在する場合は新しく出現させない
      }
      
      // 画面の四方八方から出現（他のアイテムと同じ動き）
      const spawnSide = choice(['top', 'bottom', 'left', 'right']);
      let x = 0, y = 0, vx = 0, vy = 0;
      
      const speed = rand(40, 70);
      const angle = (rand(-currentSettings.enemyAngleRange, currentSettings.enemyAngleRange) * Math.PI) / 180;
      
      switch (spawnSide) {
        case 'top': // 上から
          x = rand(20, worldW - 20);
          y = -GAME.ITEM_RADIUS;
          vx = Math.sin(angle) * speed;
          vy = Math.cos(angle) * speed;
          break;
        case 'bottom': // 下から
          x = rand(20, worldW - 20);
          y = worldH + GAME.ITEM_RADIUS;
          vx = Math.sin(angle) * speed;
          vy = -Math.cos(angle) * speed;
          break;
        case 'left': // 左から
          x = -GAME.ITEM_RADIUS;
          y = rand(20, worldH - 20);
          vx = Math.cos(angle) * speed;
          vy = Math.sin(angle) * speed;
          break;
        case 'right': // 右から
          x = worldW + GAME.ITEM_RADIUS;
          y = rand(20, worldH - 20);
          vx = -Math.cos(angle) * speed;
          vy = Math.sin(angle) * speed;
          break;
      }
      
      const bigProjectItem: Item = { 
        id: newId(), 
        x, 
        y, 
        vx, 
        vy, 
        r: GAME.ITEM_RADIUS, 
        kind: 'bigProject' 
      };
      bigProjectItem.ttl = BIG_PROJECT.surgeSeconds;
      items.current.push(bigProjectItem);
      setLastBigProjectSpawn(now);
      
      // 次の出現タイマーを確実に設定
      setTimeout(() => {
        if (items.current.length > 0) {
          // アイテムが存在する場合は、次の出現タイマーをリセット
          setLastBigProjectSpawn(Date.now());
        }
      }, BIG_PROJECT.spawnInterval);
      
      return;
    }
    
    // その他のアイテムは通常の確率で出現
    const baseProb = (Date.now() < surgeUntil ? 0.12 : 0.08);
    const p = baseProb * currentSettings.itemSpawnMultiplier;
    if (Math.random() > p) return;
    
    const kindPool: ItemKind[] = ['vacation', 'niceBoss', 'payday'];
    const kind = choice(kindPool);
    
    // 画面の四方八方から出現
    const spawnSide = choice(['top', 'bottom', 'left', 'right']);
    let x = 0, y = 0, vx = 0, vy = 0;
    
    const speed = rand(40, 70);
    const angle = (rand(-currentSettings.enemyAngleRange, currentSettings.enemyAngleRange) * Math.PI) / 180;
    
    switch (spawnSide) {
      case 'top': // 上から
        x = rand(20, worldW - 20);
        y = -GAME.ITEM_RADIUS;
        vx = Math.sin(angle) * speed;
        vy = Math.cos(angle) * speed;
        break;
      case 'bottom': // 下から
        x = rand(20, worldW - 20);
        y = worldH + GAME.ITEM_RADIUS;
        vx = Math.sin(angle) * speed;
        vy = -Math.cos(angle) * speed;
        break;
      case 'left': // 左から
        x = -GAME.ITEM_RADIUS;
        y = rand(20, worldH - 20);
        vx = Math.cos(angle) * speed;
        vy = Math.sin(angle) * speed;
        break;
      case 'right': // 右から
        x = worldW + GAME.ITEM_RADIUS;
        y = rand(20, worldH - 20);
        vx = -Math.cos(angle) * speed;
        vy = Math.sin(angle) * speed;
        break;
    }
    
    const item: Item = { id: newId(), x, y, vx, vy, r: GAME.ITEM_RADIUS, kind };
    if (kind === 'bigProject') item.ttl = currentSettings.bigProjectSurgeSeconds;
    items.current.push(item);
  };

  const handleCollisions = () => {
    for (const e of enemies.current) {
      if (circleHit(player.current.x, player.current.y, player.current.r, e.x, e.y, e.r)) {
        setHp((h) => Math.max(0, h - e.dmg));
        e.x = -9999;
      }
    }

    for (const it of items.current) {
      if (circleHit(player.current.x, player.current.y, player.current.r, it.x, it.y, it.r)) {
        if (it.kind === 'bigProject') {
          const now = Date.now();
          const surgeSeconds = BIG_PROJECT.surgeSeconds;
          setSurgeUntil(now + surgeSeconds * 1000);
          
          // 5秒後にパワーアップ開始
          setTimeout(() => {
            setPowerUp(true);
            setBigProjectCount(prev => {
              const newCount = prev + 1;
              setBigProjectStage(Math.min(newCount, 4));
              return newCount;
            });
          }, surgeSeconds * 1000);
          
          // 大規模プロジェクト取得時はライフを減らさない（デバフ効果を削除）
        } else {
          const baseHeal = ITEM_HEAL[it.kind as 'vacation' | 'niceBoss' | 'payday'] || 0;
          const heal = Math.round(baseHeal * currentSettings.itemHealMultiplier);
          setHp((h) => Math.min(currentSettings.playerHp, h + heal));
        }
        it.x = -9999;
      }
    }

    for (const b of bullets.current) {
      let hitCount = 0; // 貫通弾のヒット数をカウント
      
      for (const e of enemies.current) {
        if (circleHit(b.x, b.y, b.r, e.x, e.y, e.r)) {
          // 敵を倒した時に社畜度を加算（敵の攻撃力分）
          setShachikudo((s) => s + e.dmg);
          e.x = -9999;
          hitCount++;
          
          // 貫通弾でない場合、または貫通弾で1回ヒットした場合は弾を消す
          if (b.power <= 1 || hitCount >= 1) {
            b.x = worldW + 999;
            break;
          }
        }
      }
    }
  };

  const cleanup = () => {
    enemies.current = enemies.current.filter((e) => e.x > -40 && e.x < worldW + 40 && e.y > -40 && e.y < worldH + 40);
    bullets.current = bullets.current.filter((b) => b.x > -40 && b.x < worldW + 40 && b.y > -40);
    items.current = items.current.filter((it) => (it.ttl == null || it.ttl > 0) && it.x > -40 && it.x < worldW + 40 && it.y < worldH + 40);
  };

  // フレームレート制御はメインループ内で実装済み

  const worldStyle = useMemo(
    () => ({
      width: worldW * scale,
      height: worldH * scale,
      transform: [{ scale }],
      backgroundColor: COLORS.bg,
      borderColor: '#1f2a44',
      borderWidth: 1,
      borderRadius: 16,
      overflow: 'hidden',
      alignSelf: 'center',
      marginVertical: 8,
    }) as const,
    [scale, worldW, worldH]
  );

  const renderEnemy = (e: Enemy) => {
    // 敵の種類に応じて画像を選択
    let enemyImage;
    let backgroundColor;
    
    switch (e.kind) {
      case 'work':
        // 仕事は背景色なしの青文字の大きめの文字だけ
        return (
          <View key={e.id} style={{ 
            position: 'absolute', 
            left: e.x - e.r, 
            top: e.y - e.r, 
            width: e.r * 2, 
            height: e.r * 2, 
            justifyContent: 'center', 
            alignItems: 'center',
          }}>
            <Text style={{ fontSize: 20, fontWeight: 'bold', color: COLORS.work }}>仕事</Text>
          </View>
        );
      case 'angryBoss':
        enemyImage = ASSETS.shikaru_man;
        backgroundColor = '#fecaca';
        break;
      case 'complaint':
        enemyImage = ASSETS.claimer;
        backgroundColor = '#fecaca';
        break;
      case 'shimekiri':
        enemyImage = ASSETS.shimekiri;
        backgroundColor = '#fecaca';
        break;
      default:
        enemyImage = ASSETS.shikaru_man;
        backgroundColor = '#fecaca';
    }
    
    return (
      <Image 
        key={e.id}
        source={enemyImage}
        style={{ 
          position: 'absolute', 
          left: e.x - e.r, 
          top: e.y - e.r, 
          width: e.r * 2, 
          height: e.r * 2,
          borderRadius: e.r,
        }}
        resizeMode="cover"
      />
    );
  };

  const renderBullet = (b: Bullet) => (
    <View key={b.id} style={{ position: 'absolute', left: b.x - b.r, top: b.y - b.r, width: b.r * 2, height: b.r * 2, borderRadius: b.r, backgroundColor: COLORS.bullet }} />
  );

  const renderItem = (it: Item) => {
    let label: string = '';
    let itemStyle = {};
    
    switch (it.kind) {
      case 'vacation': 
        label = '有休'; 
        break;
      case 'payday': 
        label = '給料日'; 
        break;
      case 'niceBoss': 
        label = '🧑‍💼✨'; 
        break;
      case 'bigProject': 
        label = '大規模prj'; 
        itemStyle = { backgroundColor: COLORS.bigProject, borderWidth: 2, borderColor: '#991b1b' };
        break;
    }
    
    const defaultStyle = { 
      position: 'absolute', 
      left: it.x - it.r, 
      top: it.y - it.r, 
      paddingHorizontal: 6, 
      paddingVertical: 4, 
      borderRadius: 12, 
      backgroundColor: '#1f2937' 
    };
    
    return (
      <View key={it.id} style={[defaultStyle, itemStyle]}>
        <Text style={{ 
          color: it.kind === 'bigProject' ? 'white' : COLORS.item, 
          fontSize: 16,
          fontWeight: it.kind === 'bigProject' ? 'bold' : 'normal'
        }}>
          {label}
        </Text>
      </View>
    );
  };

  // 社畜君の画像を選択する関数
  const getShachikyukunImage = () => {
    // 大規模プロジェクト中はworkaholicアイコン
    if (Date.now() < surgeUntil) {
      return ASSETS.workaholic;
    }
    
    const maxHp = currentSettings.playerHp;
    const hpPercentage = (hp / maxHp) * 100;
    
    if (hp <= 2) {
      return ASSETS.shachikyukun3;
    } else if (hpPercentage <= 50) {
      return ASSETS.shachikyukun2;
    } else {
      return ASSETS.shachikyukun1;
    }
  };

  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <View style={worldStyle} {...pan.panHandlers}>
        <Image 
          source={getShachikyukunImage()}
          style={{ 
            position: 'absolute', 
            left: player.current.x - player.current.r, 
            top: player.current.y - player.current.r, 
            width: player.current.r * 2, 
            height: player.current.r * 2,
            borderRadius: player.current.r,
          }}
          resizeMode="cover"
        />

        {bullets.current.map(renderBullet)}
        {enemies.current.map(renderEnemy)}
        {items.current.map(renderItem)}
        <HUD 
          hp={hp} 
          maxHp={currentSettings.playerHp} 
          time={time} 
          shachikudo={shachikudo}
          difficulty={difficultyMode}
          timeMultipliers={getTimeBasedMultipliers()}
        />

        {Date.now() < surgeUntil && (
          <View style={{ position: 'absolute', bottom: 10, left: 0, right: 0, alignItems: 'center' }}>
            <Text style={{ color: COLORS.bigProject, fontWeight: '700', fontSize: 16 }}>大規模prj進行中：敵が増えています！</Text>
          </View>
        )}
        {powerUp && bigProjectStage > 0 && (
          <View style={{ position: 'absolute', bottom: 10, left: 0, right: 0, alignItems: 'center' }}>
            <Text style={{ color: '#60a5fa', fontWeight: '700', fontSize: 16 }}>
              プロジェクト完了：{BIG_PROJECT.buff.stages[bigProjectStage - 1].description}
            </Text>
          </View>
        )}

        {/* 難易度表示 */}
        <View style={{ position: 'absolute', top: 10, right: 10, backgroundColor: 'rgba(0,0,0,0.7)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 }}>
          <Text style={{ color: 'white', fontSize: 12, fontWeight: '600' }}>{currentSettings.name}</Text>
        </View>

        {/* 一時停止ボタン */}
        <Pressable
          onPress={() => setIsPaused(!isPaused)}
          style={{
            position: 'absolute',
            top: 10,
            left: 10,
            backgroundColor: 'rgba(0,0,0,0.7)',
            paddingHorizontal: 8,
            paddingVertical: 4,
            borderRadius: 8,
          }}
        >
          <Text style={{ color: 'white', fontSize: 12, fontWeight: '600' }}>
            {isPaused ? '再開' : '一時停止'}
          </Text>
        </Pressable>

        {/* 難易度変更ボタン */}
        <Pressable
          onPress={() => setShowDifficultySelect(true)}
          style={{
            position: 'absolute',
            top: 40,
            left: 10,
            backgroundColor: 'rgba(0,0,0,0.7)',
            paddingHorizontal: 8,
            paddingVertical: 4,
            borderRadius: 8,
          }}
        >
          <Text style={{ color: 'white', fontSize: 12, fontWeight: '600' }}>難易度変更</Text>
        </Pressable>

        {/* ホームに戻るボタン */}
        <Pressable
          onPress={onBackToHome}
          style={{
            position: 'absolute',
            top: 70,
            left: 10,
            backgroundColor: 'rgba(0,0,0,0.7)',
            paddingHorizontal: 8,
            paddingVertical: 4,
            borderRadius: 8,
          }}
        >
          <Text style={{ color: 'white', fontSize: 12, fontWeight: '600' }}>ホームに戻る</Text>
        </Pressable>
      </View>

      {gameOver && <GameOver onRestart={restart} onBackToHome={onBackToHome} time={time} shachikudo={shachikudo} onGameOver={onGameOver} />}
      <Text style={{ color: '#94a3b8', marginTop: 6, fontSize: 12 }}>ドラッグで社畜くんを移動。弾は自動発射。</Text>

      {/* 難易度選択モーダル */}
      <Modal
        visible={showDifficultySelect}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowDifficultySelect(false)}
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
              難易度を選択してください
            </Text>
            
            {Object.entries(DIFFICULTY_SETTINGS).map(([key, settings]) => (
              <Pressable
                key={key}
                onPress={() => changeDifficulty(key as DifficultyMode)}
                style={{
                  paddingVertical: 16,
                  paddingHorizontal: 20,
                  marginVertical: 8,
                  borderRadius: 12,
                  backgroundColor: difficultyMode === key ? '#dbeafe' : '#f9fafb',
                  borderWidth: 2,
                  borderColor: difficultyMode === key ? '#3b82f6' : '#e5e7eb',
                }}
              >
                <Text style={{ 
                  fontSize: 16, 
                  fontWeight: '700', 
                  color: difficultyMode === key ? '#1e40af' : '#374151',
                  marginBottom: 4
                }}>
                  {settings.name}
                </Text>
                <Text style={{ 
                  fontSize: 14, 
                  color: difficultyMode === key ? '#1e40af' : '#6b7280'
                }}>
                  {settings.description}
                </Text>
              </Pressable>
            ))}
            
            <Pressable
              onPress={() => setShowDifficultySelect(false)}
              style={{
                backgroundColor: '#6b7280',
                paddingVertical: 12,
                borderRadius: 8,
                marginTop: 20,
              }}
            >
              <Text style={{ color: 'white', textAlign: 'center', fontWeight: '600' }}>キャンセル</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}
