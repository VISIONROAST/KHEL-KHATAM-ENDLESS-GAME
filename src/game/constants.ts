// Virtual Canvas Coordinate Space
export const CANVAS_WIDTH = 1000;
export const CANVAS_HEIGHT = 500;

// Ground coordinates
export const GROUND_Y = 410;
export const ROAD_HEIGHT = 90;

// Player Physics and Dimensions (Smooth, comfortable athletic movement)
export const PLAYER_CONFIG = {
  START_X: 160,
  STAND_WIDTH: 46,
  STAND_HEIGHT: 78,
  CROUCH_WIDTH: 58,
  CROUCH_HEIGHT: 38,
  GRAVITY: 0.70,
  JUMP_FORCE: -13.8,
  TERMINAL_VELOCITY: 15,
  HITBOX_INSET_X: 5,
  HITBOX_INSET_Y: 3,
};

// Speeds and Difficulty Progression (Comfortable, accessible & fun pace)
export const SPEED_CONFIG = {
  TIER_EASY_MAX: 500,
  TIER_MEDIUM_MAX: 1500,
  TIER_FAST_MAX: 3000,
  
  BASE_SPEED: 6.2,
  MEDIUM_SPEED: 7.8,
  FAST_SPEED: 9.6,
  VERY_FAST_SPEED: 11.6,
  MAX_SPEED: 13.0,
};

// Natural and Pleasant Color Palette (Strictly non-neon, high-contrast)
export const COLORS = {
  skyTop: '#60a5fa',
  skyBottom: '#bfdbfe',
  cloud: '#ffffff',
  cloudShadow: '#dbeafe',
  mountainFar: '#93c5fd',
  mountainNear: '#60a5fa',
  hills: '#4ade80',
  hillsShadow: '#22c55e',
  grassVerge: '#16a34a',
  grassEdge: '#15803d',
  roadSurface: '#334155', // High-contrast clean dark slate road
  roadMarking: '#facc15', // Vibrant amber/yellow road dashes
  roadBorder: '#1e293b',  // Crisp dark curb
  dirt: '#78350f',
  
  // Character colors (Indian casual sporty attire)
  skin: '#d49b6a',
  skinShadow: '#b87c4a',
  shirt: '#ea580c', // Bright vibrant orange
  shirtShadow: '#c2410c',
  shorts: '#1e40af', // Rich denim blue
  shoes: '#ffffff', // White sneakers with red trim
  shoesTrim: '#dc2626',
  hair: '#1c1917',
  headband: '#facc15',
  
  // Obstacles (High-contrast, vividly distinct from road)
  woodPrimary: '#d97706',   // Bright warm amber wood
  woodSecondary: '#b45309', // Rich cedar
  woodDark: '#451a03',      // Deep outline
  stonePrimary: '#cbd5e1',  // Bright light granite (pops against dark road)
  stoneSecondary: '#64748b', // Contrast shading
  stoneHighlight: '#f1f5f9', // Crisp sunny edge highlight
  barrierRed: '#dc2626',
  barrierWhite: '#ffffff',
  branchWood: '#78350f',
  branchGreen: '#15803d',
  leafHighlight: '#4ade80',
  hazardYellow: '#f59e0b',
  
  // UI & Effects
  scoreGold: '#eab308',
  successGreen: '#16a34a',
  dangerRed: '#dc2626',
  textDark: '#0f172a',
  textLight: '#f8fafc',
};

// Spacing & Obstacle fairness (Balanced, clear reaction time)
export const OBSTACLE_SPAWN_CONFIG = {
  MIN_GAP_EASY: 460,
  MAX_GAP_EASY: 650,
  MIN_GAP_MEDIUM: 380,
  MAX_GAP_MEDIUM: 540,
  MIN_GAP_FAST: 330,
  MAX_GAP_FAST: 460,
  MIN_GAP_VERY_FAST: 280,
  MAX_GAP_VERY_FAST: 390,
  
  OVERHEAD_CLEARANCE: 52, // Gap above road for crouching (crouch height is 38)
};
