export type MathMode = 'addition' | 'subtraction';

export type ScreenState = 'menu' | 'levels' | 'playing' | 'levelComplete' | 'gameOver';

export interface MathQuestion {
  id: number;
  a: number;
  b: number;
  operator: '+' | '-';
  answer: number;
  options: number[]; // Strictly 3 options
}

export interface LevelInfo {
  level: number;
  title: string;
  gradeLabel: string;
  description: string;
  snakeCount: number;
  snakeSpeed: number;
}

export interface LevelProgress {
  unlocked: boolean;
  stars: number; // 0 - 3
  bestScore: number;
  bestCorrect: number;
}

export type ProgressMap = Record<MathMode, Record<number, LevelProgress>>;

export interface Platform {
  x: number;
  y: number;
  w: number;
  h: number;
  kind: 'ground' | 'floating' | 'pillar' | 'step';
}

export interface QuestionBlock {
  index: number; // 0..9 (10 soal per level)
  x: number;
  y: number;
  w: number;
  h: number;
  answered: boolean;
  wasCorrect?: boolean;
  bumpOffset: number;
}

export interface SnakeEnemy {
  id: number;
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  minX: number;
  maxX: number;
  facing: 1 | -1;
  alive: boolean;
  defeatType?: 'stomp' | 'peck';
  defeatTimer: number;
  variant: 'emerald' | 'crimson';
  slitherPhase: number;
}

export interface PeacockCoin {
  id: number;
  x: number;
  y: number;
  collected: boolean;
  bobOffset: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

export interface FloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
}

export interface PlayerState {
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  onGround: boolean;
  isRunning: boolean;
  peckTimer: number; // > 0 while pecking
  peckCooldown: number;
  invincibleTimer: number;
  coyoteTimer: number;
  jumpBufferTimer: number;
  animTime: number;
  tailFlare: number; // 0..1
}

export interface LevelStats {
  correctCount: number;
  totalQuestions: number;
  snakesDefeated: number;
  coinsCollected: number;
  score: number;
  heartsRemaining: number;
  answersLog: {
    question: MathQuestion;
    chosen: number;
    isCorrect: boolean;
  }[];
}
