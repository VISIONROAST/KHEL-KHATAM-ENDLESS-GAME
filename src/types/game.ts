export type GameState = 'MENU' | 'COUNTDOWN' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';

export type PlayerAction = 'RUNNING' | 'JUMPING' | 'CROUCHING' | 'FALLING';

export type ObstacleType = 
  | 'ROCK'
  | 'WOODEN_BOX'
  | 'ROAD_BARRIER'
  | 'LOG'
  | 'HANGING_SIGN'
  | 'LOW_BARRIER'
  | 'LOW_BRANCH'
  | 'DOUBLE_CRATE';

export type ObstacleCategory = 'GROUND' | 'OVERHEAD' | 'LARGE';

export interface HitBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Player {
  x: number;
  y: number;
  width: number;
  height: number;
  velocityY: number;
  isGrounded: boolean;
  isCrouching: boolean;
  action: PlayerAction;
  animFrame: number;
  deathTimer: number;
  runCycle: number;
}

export interface Obstacle {
  id: string;
  type: ObstacleType;
  category: ObstacleCategory;
  x: number;
  y: number;
  width: number;
  height: number;
  hitBox: HitBox;
  passed: boolean;
  colorTheme?: string;
  label?: string;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  maxLife: number;
  life: number;
  type: 'DUST' | 'STAR' | 'SPARK';
}

export interface FloatingText {
  id: string;
  text: string;
  subtext?: string;
  x: number;
  y: number;
  alpha: number;
  scale: number;
  life: number;
  maxLife: number;
  color: string;
}

export interface GameStats {
  score: number;
  highScore: number;
  distance: number;
  obstaclesCleared: number;
  speed: number;
  speedTier: 'Easy' | 'Medium' | 'Fast' | 'Very Fast';
  startTime: number;
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  score: number;
  distance: number;
  obstaclesCleared: number;
  speedTier: 'Easy' | 'Medium' | 'Fast' | 'Very Fast';
  date: string;
  isCurrent?: boolean;
}
