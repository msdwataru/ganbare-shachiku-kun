import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PanResponder, Text, useWindowDimensions, View } from 'react-native';
import {
  BIG_PROJECT,
  COLORS,
  ENEMY_DAMAGE,
  EnemyKind,
  GAME,
  HP,
  ITEM_HEAL,
  ItemKind,
} from '../constants';
import { circleHit } from '../utils/collisions';
import { choice, rand } from '../utils/random';
import GameOver from './GameOver';
import HUD from './HUD';

interface EntityBase { id: number; x: number; y: number; vx: number; vy: number; r: number; }
interface Enemy extends EntityBase { kind: EnemyKind; dmg: number; }
interface Bullet extends EntityBase { power: number; }
interface Item extends EntityBase { kind: ItemKind; ttl?: number }

let NEXT_ID = 1;
const newId = () => NEXT_ID++;

export default function Game() {
  const { width, height } = useWindowDimensions();
  const scale = Math.min(width / GAME.WORLD_WIDTH, height / GAME.WORLD_HEIGHT);
  const worldW = GAME.WORLD_WIDTH;
  const worldH = GAME.WORLD_HEIGHT;

  const [hp, setHp] = useState(HP.MAX);
  const [time, setTime] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [powerUp, setPowerUp] = useState(false);
  const [surgeUntil, setSurgeUntil] = useState(0);

  const player = useRef({ x: 60, y: worldH / 2, r: GAME.PLAYER_RADIUS });
  const enemies = useRef<Enemy[]>([]);
  const bullets = useRef<Bullet[]>([]);
  const items = useRef<Item[]>([]);
  const lastFire = useRef(0);
  const lastSpawn = useRef(0);

  const pan = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: () => true,
      onPanResponderMove: (_, g) => {
        player.current.x = Math.max(0 + player.current.r, Math.min(worldW - player.current.r, g.moveX / scale));
        player.current.y = Math.max(0 + player.current.r, Math.min(worldH - player.current.r, g.moveY / scale));
      },
    })
  ).current;

  const restart = useCallback(() => {
    setHp(HP.MAX);
    setTime(0);
    setGameOver(false);
    setPowerUp(false);
    setSurgeUntil(0);
    enemies.current = [];
    bullets.current = [];
    items.current = [];
    player.current = { x: 60, y: worldH / 2, r: GAME.PLAYER_RADIUS };
    lastFire.current = 0;
    lastSpawn.current = 0;
  }, [worldH]);

  const startAtRef = useRef<number | null>(Date.now());

  useEffect(() => {
    let mounted = true;
    let prev = Date.now();

    const loop = () => {
      if (!mounted) return;
      const now = Date.now();
      const dt = (now - prev) / 1000;
      prev = now;

      if (!gameOver) {
        setTime((t) => t + dt);

        if (now - lastFire.current >= GAME.AUTOFIRE_MS) {
          lastFire.current = now;
          const base: Bullet = {
            id: newId(),
            x: player.current.x + player.current.r + 2,
            y: player.current.y,
            vx: (GAME.BULLET_SPEED + (powerUp ? BIG_PROJECT.buff.bulletSpeedUp : 0)),
            vy: 0,
            r: GAME.BULLET_RADIUS,
            power: powerUp ? 2 : 1,
          };
          bullets.current.push(base);
          if (powerUp && BIG_PROJECT.buff.spread) {
            bullets.current.push({ ...base, id: newId(), vy: -120 });
            bullets.current.push({ ...base, id: newId(), vy: 120 });
          }
        }

        const ease = Math.min(1, (now - (startAtRef.current || now)) / GAME.ENEMY_SPAWN_EASING_MS);
        const baseSpawnMs = 900;
        const minSpawnMs = 220;
        const surge = now < surgeUntil ? 0.4 : 1;
        const spawnMs = (baseSpawnMs - (baseSpawnMs - minSpawnMs) * ease) * surge;
        if (now - lastSpawn.current >= spawnMs) {
          lastSpawn.current = now;
          spawnEnemy();
          maybeSpawnItem();
        }

        stepEntities(dt);
        handleCollisions();
        cleanup();

        if (hp <= 0) {
          setGameOver(true);
        }
      }

      requestAnimationFrame(loop);
    };

    requestAnimationFrame(loop);
    return () => { mounted = false; };
  }, [gameOver, hp, powerUp, surgeUntil]);

  const stepEntities = (dt: number) => {
    bullets.current.forEach((b) => { b.x += b.vx * dt; b.y += b.vy * dt; });
    enemies.current.forEach((e) => { e.x += e.vx * dt; e.y += e.vy * dt; });
    items.current.forEach((it) => { it.x += it.vx * dt; it.y += it.vy * dt; if (it.ttl != null) it.ttl -= dt; });
  };

  const spawnEnemy = () => {
    const kind: EnemyKind = choice(['work', 'angryBoss', 'complaint']);
    const y = rand(20, worldH - 20);
    const speed = -rand(GAME.ENEMY_MIN_SPEED, GAME.ENEMY_MAX_SPEED);
    enemies.current.push({
      id: newId(),
      x: worldW + 24,
      y,
      vx: speed,
      vy: 0,
      r: GAME.ENEMY_RADIUS,
      kind,
      dmg: ENEMY_DAMAGE[kind],
    });
  };

  const maybeSpawnItem = () => {
    const p = (Date.now() < surgeUntil ? 0.18 : 0.12);
    if (Math.random() > p) return;
    const kindPool: ItemKind[] = ['vacation', 'niceBoss', 'payday', 'bigProject'];
    const kind = choice(kindPool);
    const y = rand(40, worldH - 40);
    const vx = -rand(40, 70);
    const item: Item = { id: newId(), x: worldW + 20, y, vx, vy: 0, r: GAME.ITEM_RADIUS, kind };
    if (kind === 'bigProject') item.ttl = 7;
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
          setSurgeUntil(now + BIG_PROJECT.surgeSeconds * 1000);
          setTimeout(() => setPowerUp(true), BIG_PROJECT.surgeSeconds * 1000);
        } else {
          const heal = ITEM_HEAL[it.kind as 'vacation' | 'niceBoss' | 'payday'] || 0;
          setHp((h) => Math.min(HP.MAX, h + heal));
        }
        it.x = -9999;
      }
    }

    for (const b of bullets.current) {
      for (const e of enemies.current) {
        if (circleHit(b.x, b.y, b.r, e.x, e.y, e.r)) {
          e.x = -9999;
          if (b.power <= 1) b.x = worldW + 999;
        }
      }
    }
  };

  const cleanup = () => {
    enemies.current = enemies.current.filter((e) => e.x > -40 && e.y > -40 && e.y < worldH + 40);
    bullets.current = bullets.current.filter((b) => b.x < worldW + 40 && b.y > -40 && b.y < worldH + 40);
    items.current = items.current.filter((it) => (it.ttl == null || it.ttl > 0) && it.x > -40);
  };

  const [, force] = useState(0);
  useEffect(() => {
    const id = setInterval(() => force((n) => n + 1), 1000 / 30);
    return () => clearInterval(id);
  }, []);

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
    const label = e.kind === 'work' ? '仕事' : e.kind === 'angryBoss' ? '😡' : '💢';
    return (
      <View key={e.id} style={{ position: 'absolute', left: e.x - e.r, top: e.y - e.r, width: e.r * 2, height: e.r * 2, borderRadius: e.r, backgroundColor: e.kind === 'work' ? '#fca5a5' : '#fecaca', justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ fontSize: e.kind === 'work' ? 12 : 16 }}>{label}</Text>
      </View>
    );
  };

  const renderBullet = (b: Bullet) => (
    <View key={b.id} style={{ position: 'absolute', left: b.x - b.r, top: b.y - b.r, width: b.r * 2, height: b.r * 2, borderRadius: b.r, backgroundColor: COLORS.bullet }} />
  );

  const renderItem = (it: Item) => {
    let label: string = '';
    switch (it.kind) {
      case 'vacation': label = '有休'; break;
      case 'payday': label = '給料日'; break;
      case 'niceBoss': label = '🧑‍💼✨'; break;
      case 'bigProject': label = '大規模prj'; break;
    }
    return (
      <View key={it.id} style={{ position: 'absolute', left: it.x - it.r, top: it.y - it.r, paddingHorizontal: 6, paddingVertical: 4, borderRadius: 12, backgroundColor: '#1f2937' }}>
        <Text style={{ color: COLORS.item, fontSize: 12 }}>{label}</Text>
      </View>
    );
  };

  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <View style={worldStyle} {...pan.panHandlers}>
        <View style={{ position: 'absolute', left: player.current.x - player.current.r, top: player.current.y - player.current.r, width: player.current.r * 2, height: player.current.r * 2, borderRadius: player.current.r, backgroundColor: COLORS.player, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: '#0b1020', fontWeight: '700', fontSize: 12 }}>社</Text>
        </View>

        {bullets.current.map(renderBullet)}
        {enemies.current.map(renderEnemy)}
        {items.current.map(renderItem)}
        <HUD hp={hp} time={time} lowHpHint={hp / HP.MAX <= 0.5} />

        {Date.now() < surgeUntil && (
          <View style={{ position: 'absolute', bottom: 10, left: 0, right: 0, alignItems: 'center' }}>
            <Text style={{ color: COLORS.warn, fontWeight: '700' }}>大規模prj進行中：敵が増えています！</Text>
          </View>
        )}
        {powerUp && Date.now() >= surgeUntil && (
          <View style={{ position: 'absolute', bottom: 10, left: 0, right: 0, alignItems: 'center' }}>
            <Text style={{ color: '#60a5fa', fontWeight: '700' }}>プロジェクト完了：弾が強化されました！</Text>
          </View>
        )}
      </View>

      {gameOver && <GameOver onRestart={restart} />}
      <Text style={{ color: '#94a3b8', marginTop: 6, fontSize: 12 }}>ドラッグで社畜くんを移動。弾は自動発射。</Text>
    </View>
  );
}
