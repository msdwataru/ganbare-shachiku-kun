export const GAME = {
  TICK_MS: 16,
  WORLD_WIDTH: 360,
  WORLD_HEIGHT: 640,
  PLAYER_RADIUS: 18,
  PLAYER_SPEED: 420,
  BULLET_SPEED: 360,
  BULLET_RADIUS: 4,
  ENEMY_MIN_SPEED: 60,
  ENEMY_MAX_SPEED: 120,
  ENEMY_RADIUS: 16,
  ITEM_RADIUS: 14,
  AUTOFIRE_MS: 300,
  ENEMY_SPAWN_EASING_MS: 120000,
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
  angryBoss: null as any,
  complaint: null as any,
  niceBoss: null as any,
};

export type EnemyKind = 'work' | 'angryBoss' | 'complaint';
export type ItemKind = 'vacation' | 'niceBoss' | 'payday' | 'bigProject';

export const ENEMY_DAMAGE: Record<EnemyKind, number> = {
  work: 1,
  angryBoss: 3,
  complaint: 3,
};

export const ITEM_HEAL: Record<Extract<ItemKind, 'vacation' | 'niceBoss' | 'payday'>, number> = {
  vacation: 1,
  niceBoss: 3,
  payday: 1,
};

export const BIG_PROJECT = {
  surgeSeconds: 8,
  buff: {
    bulletSpeedUp: 180,
    spread: true,
  },
};
