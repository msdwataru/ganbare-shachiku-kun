export const GAME = {
  TICK_MS: 16,
  WORLD_WIDTH: 360,
  WORLD_HEIGHT: 640,
  PLAYER_RADIUS: 40, // 20から26に拡大
  PLAYER_SPEED: 420, // 420に微調整
  BULLET_SPEED: 280, // 360から280に減少（弾速を下げる）
  BULLET_RADIUS: 6, // 4から6に拡大
  ENEMY_MIN_SPEED: 160, // 60から80に増加
  ENEMY_MAX_SPEED: 300, // 120から140に増加
  ENEMY_RADIUS: 40, // 18から22に拡大
  ITEM_RADIUS: 30, // 16から20に拡大
  AUTOFIRE_MS: 1800, // 300から200に短縮（弾の発射間隔を短く）
  ENEMY_SPAWN_EASING_MS: 120000,
  // 社畜君の初期位置（画面中央）
  PLAYER_INITIAL_X: 180, // WORLD_WIDTH / 2
  PLAYER_INITIAL_Y: 320, // WORLD_HEIGHT / 2
};

export const DIFFICULTY_MODES = {
  WHITE_COMPANY: 'whiteCompany', // ホワイト企業モード（イージー）
  BLACK_COMPANY: 'blackCompany', // ブラック企業モード（ハード）
} as const;

export type DifficultyMode = typeof DIFFICULTY_MODES[keyof typeof DIFFICULTY_MODES];

export const DIFFICULTY_SETTINGS = {
  [DIFFICULTY_MODES.WHITE_COMPANY]: {
    name: 'ホワイト企業モード',
    description: '初心者向け・リラックスプレイ',
    enemySpawnMultiplier: 0.9, // 0.7から0.9に増加（出現頻度90%）
    enemySpeedMultiplier: 0.9, // 0.8から0.9に増加（移動速度90%）
    enemyAngleRange: 20, // 20から25に増加（角度範囲±25度）
    itemSpawnMultiplier: 1.2, // 1.5から1.2に減少（アイテム出現確率1.2倍）
    itemHealMultiplier: 1.0, // 1.2から1.0に減少（回復量1.0倍）
    playerHp: 10, // 12から10に減少（HP最大10）
    autofireMultiplier: 1.0, // 0.9から1.0に増加（弾発射間隔100%）
    bigProjectSurgeSeconds: 5, // 6から5に減少（サージ時間5秒）
    bulletBuffMultiplier: 1.0, // 1.2から1.0に減少（弾強化効果1.0倍）
    // 時間経過による増加設定（秒単位）
    spawnIncreasePerMinute: 0.8, // 1分ごとに出現頻度48%増加（1秒ごとに0.8%増加）
    speedIncreasePerMinute: 0.36, // 1分ごとに移動速度18%増加（1秒ごとに0.3%増加）
    maxSpawnMultiplier: 5, // 最大出現頻度3倍
    maxSpeedMultiplier: 4, // 最大移動速度2倍
  },
  [DIFFICULTY_MODES.BLACK_COMPANY]: {
    name: 'ブラック企業モード',
    description: '上級者向け・挑戦的',
    enemySpawnMultiplier: 2.5, // 2.0から2.5に増加（出現頻度2.5倍）
    enemySpeedMultiplier: 1.5, // 1.3から1.5に増加（移動速度1.5倍）
    enemyAngleRange: 20, // 45から50に増加（角度範囲±50度）
    itemSpawnMultiplier: 0.5, // 0.6から0.5に減少（アイテム出現確率50%）
    itemHealMultiplier: 0.7, // 0.8から0.7に減少（回復量70%）
    playerHp: 8, // 10から8に減少（HP最大8）
    autofireMultiplier: 1.3, // 1.2から1.3に増加（弾発射間隔130%）
    bigProjectSurgeSeconds: 15, // 12から15に増加（サージ時間15秒）
    bulletBuffMultiplier: 0.7, // 0.8から0.7に減少（弾強化効果70%）
    // 時間経過による増加設定（秒単位、ブラック企業はより激しく増加）
    spawnIncreasePerMinute: 1.8, // 1分ごとに出現頻度150%増加（1秒ごとに2.5%増加）
    speedIncreasePerMinute: 0.72, // 1分ごとに移動速度72%増加（1秒ごとに1.2%増加）
    maxSpawnMultiplier: 10, // 最大出現頻度3.5倍
    maxSpeedMultiplier: 4, // 最大移動速度2.2倍
  },
};

export const HP = {
  MAX: 10,
};

export const COLORS = {
  bg: '#0b1020',
  player: '#68d391',
  bullet: '#cbd5e0',
  enemy: '#f56565',
  item: '#63b3ed',
  text: '#e2e8f0',
  sub: '#a0aec0',
  barBg: '#1f2937',
  bar: '#34d399',
  warn: '#fbbf24',
  // 新しい色を追加
  work: '#FFFFFF',
  bigProject: '#dc2626', // 赤っぽい色
};

export const PHRASES = {
  gentle: [
    '今日はよく頑張ったね。ゆっくり休もう。',
    '深呼吸しよう。ここまで来た自分を褒めてあげて。',
    '無理しないで。君は十分やれてるよ。',
  ],
  cheering: [
    '次はもっとやれる。君ならできる！',
    'まだここから。小さく一歩、前へ。',
    'リスタートは強さだ。さあ行こう！',
  ],
  optimize: [
    'TODOを3つに絞ってみよう。',
    '15分だけ集中→5分休憩、試してみる？',
    '明日の自分に任せるタスクを1つ決めよう。',
  ],
  harsh: [
    '限界は超えるためにある。さあ立ち上がれ。',
    '泣いても締切は待ってくれない。やるしかない。',
    '逃げたくなった？ ならまず一歩だけ動こう。',
  ],
};

export const ASSETS = {
  angryBoss: require('../assets/images/shikaru_man.png'),
  complaint: require('../assets/images/claimer.png'),
  niceBoss: null as any,
  // 社畜君の画像パスを追加
  shachikyukun1: require('../assets/images/shachikyukun.png'),
  shachikyukun2: require('../assets/images/shachikyukun2.png'),
  shachikyukun3: require('../assets/images/shachikyukun3.png'),
  workaholic: require('../assets/images/workaholic.png'),
  // 敵の画像パスを追加
  shikaru_man: require('../assets/images/shikaru_man.png'),
  claimer: require('../assets/images/claimer.png'),
  shimekiri: require('../assets/images/shimekiri.png'),
};

// 社畜君の画像切り替え条件を定義
export const SHACHIKYUKUN_IMAGES = {
  NORMAL: 'shachikyukun1',    // HP > 50%
  DAMAGED: 'shachikyukun2',   // HP <= 50%
  CRITICAL: 'shachikyukun3',  // HP <= 2
} as const;

export type EnemyKind = 'work' | 'angryBoss' | 'complaint' | 'shimekiri';
export type ItemKind = 'vacation' | 'niceBoss' | 'payday' | 'bigProject';

export const ENEMY_DAMAGE: Record<EnemyKind, number> = {
  work: 1,
  angryBoss: 2,
  complaint: 2,
  shimekiri: 2,
};

export const ITEM_HEAL: Record<Extract<ItemKind, 'vacation' | 'niceBoss' | 'payday'>, number> = {
  vacation: 1,
  niceBoss: 3,
  payday: 1,
};

export const BIG_PROJECT = {
  spawnInterval: 15000, // 15秒ごとに出現
  surgeSeconds: 5, // 5秒間敵出現頻度2倍（効果時間）
  displayDuration: 8, // 8秒間画面に表示（表示時間を延長）
  buff: {
    // 段階的強化の設定（バランス調整済み）
    stages: [
      { fireRateMultiplier: 1.3, description: '弾の出現頻度1.3倍' },
      { fireRateMultiplier: 1.8, description: '弾の出現頻度1.8倍' },
      { fireRateMultiplier: 1.3, diagonal: true, description: '斜め四方向追加' },
      { fireRateMultiplier: 1.8, diagonal: true, description: '斜め四方向追加' },
    ],
  },
};
