export interface KeyBindings {
  moveLeft: string; // Default: 'ArrowLeft' or 'a'
  moveRight: string; // Default: 'ArrowRight' or 'd'
  jump: string; // Default: ' ' (Space) or 'w'
  attack: string; // Default: 'f' or 'Enter'
  dash: string; // Default: 'Shift'
}

export type GameState = 'MENU' | 'OPTIONS' | 'LORE' | 'PLAYING' | 'GAMEOVER' | 'VICTORY';

export interface ScoreEntry {
  score: number;
  time: string;
  date: string;
}

export interface Particle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
}

export interface GameObstacle {
  id: number;
  x: number;
  y: number;
  width: number;
  height: number;
  type: 'spirit' | 'thorn' | 'boulder' | 'floating_spirit';
  speedX: number;
  frame: number;
  health: number;
}

export interface GameItem {
  id: number;
  x: number;
  y: number;
  width: number;
  height: number;
  type: 'bell' | 'rice' | 'heart' | 'star';
  collected: boolean;
  pulseOffset: number;
}

export interface Projectile {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  angle: number;
  type: 'mask' | 'rice_basket';
}
