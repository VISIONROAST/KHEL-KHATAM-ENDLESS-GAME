import { 
  CANVAS_WIDTH, 
  GROUND_Y, 
  PLAYER_CONFIG, 
  SPEED_CONFIG, 
  OBSTACLE_SPAWN_CONFIG 
} from './constants';
import { 
  GameState, 
  Player, 
  Obstacle, 
  ObstacleType, 
  ObstacleCategory, 
  Particle, 
  FloatingText, 
  GameStats, 
  HitBox 
} from '../types/game';
import { soundManager } from '../audio/soundManager';

export class GameEngine {
  public state: GameState = 'MENU';
  public player: Player;
  public obstacles: Obstacle[] = [];
  public particles: Particle[] = [];
  public floatingTexts: FloatingText[] = [];
  public stats: GameStats;

  // Internal counters
  private scoreAccumulator: number = 0;
  private nextSpawnDistance: number = 0;
  private lastObstacleType: ObstacleType | null = null;
  private shakeFrames: number = 0;
  private isJumpRequested: boolean = false;
  private isCrouchHeld: boolean = false;
  private obstacleIdCounter: number = 0;

  // Callbacks
  private onGameOverCallback?: (finalStats: GameStats) => void;
  private onStatsUpdateCallback?: (stats: GameStats) => void;

  constructor() {
    this.stats = {
      score: 0,
      highScore: this.loadHighScore(),
      distance: 0,
      obstaclesCleared: 0,
      speed: SPEED_CONFIG.BASE_SPEED,
      speedTier: 'Easy',
      startTime: 0,
    };

    this.player = this.createInitialPlayer();
  }

  private loadHighScore(): number {
    try {
      const saved = localStorage.getItem('khel_khatam_high_score');
      return saved ? parseInt(saved, 10) || 0 : 0;
    } catch {
      return 0;
    }
  }

  private saveHighScore(score: number) {
    try {
      localStorage.setItem('khel_khatam_high_score', String(score));
    } catch {
      // ignore
    }
  }

  private createInitialPlayer(): Player {
    return {
      x: PLAYER_CONFIG.START_X,
      y: GROUND_Y - PLAYER_CONFIG.STAND_HEIGHT,
      width: PLAYER_CONFIG.STAND_WIDTH,
      height: PLAYER_CONFIG.STAND_HEIGHT,
      velocityY: 0,
      isGrounded: true,
      isCrouching: false,
      action: 'RUNNING',
      animFrame: 0,
      deathTimer: 0,
      runCycle: 0,
    };
  }

  public setCallbacks(
    onGameOver: (finalStats: GameStats) => void,
    onStatsUpdate: (stats: GameStats) => void
  ) {
    this.onGameOverCallback = onGameOver;
    this.onStatsUpdateCallback = onStatsUpdate;
  }

  // --- Start / Restart Game ---
  public startGame() {
    this.state = 'PLAYING';
    this.player = this.createInitialPlayer();
    this.obstacles = [];
    this.particles = [];
    this.floatingTexts = [];
    this.shakeFrames = 0;
    this.scoreAccumulator = 0;
    this.nextSpawnDistance = 300; // Comfortable starting runway
    this.lastObstacleType = null;

    this.stats.score = 0;
    this.stats.distance = 0;
    this.stats.obstaclesCleared = 0;
    this.stats.speed = SPEED_CONFIG.BASE_SPEED;
    this.stats.speedTier = 'Easy';
    this.stats.startTime = Date.now();

    soundManager.startMusic();
    if (this.onStatsUpdateCallback) {
      this.onStatsUpdateCallback(this.stats);
    }
  }

  public pauseGame() {
    if (this.state === 'PLAYING') {
      this.state = 'PAUSED';
      soundManager.stopMusic();
    }
  }

  public resumeGame() {
    if (this.state === 'PAUSED') {
      this.state = 'PLAYING';
      soundManager.startMusic();
    }
  }

  // --- Input Handlers ---
  public handleJumpPress() {
    if (this.state !== 'PLAYING') return;

    if (this.player.isGrounded && this.player.action !== 'FALLING') {
      this.player.velocityY = PLAYER_CONFIG.JUMP_FORCE;
      this.player.isGrounded = false;
      this.player.action = 'JUMPING';
      soundManager.playJump();

      // Spawn takeoff dust
      this.createDust(this.player.x + 10, GROUND_Y - 4, 6);
    } else {
      this.isJumpRequested = true;
    }
  }

  public handleCrouchPress() {
    if (this.state !== 'PLAYING') return;
    this.isCrouchHeld = true;

    if (this.player.action !== 'FALLING') {
      this.player.isCrouching = true;
      if (this.player.isGrounded) {
        this.player.action = 'CROUCHING';
        this.player.height = PLAYER_CONFIG.CROUCH_HEIGHT;
        this.player.width = PLAYER_CONFIG.CROUCH_WIDTH;
        this.player.y = GROUND_Y - PLAYER_CONFIG.CROUCH_HEIGHT;
        soundManager.playCrouch();

        // Slide dust
        this.createDust(this.player.x - 5, GROUND_Y - 4, 4);
      } else {
        // Fast drop while in air
        this.player.velocityY = Math.max(this.player.velocityY, 10);
      }
    }
  }

  public handleCrouchRelease() {
    this.isCrouchHeld = false;
    if (this.player.action !== 'FALLING') {
      this.player.isCrouching = false;
      if (this.player.isGrounded) {
        this.player.action = 'RUNNING';
        this.player.height = PLAYER_CONFIG.STAND_HEIGHT;
        this.player.width = PLAYER_CONFIG.STAND_WIDTH;
        this.player.y = GROUND_Y - PLAYER_CONFIG.STAND_HEIGHT;
      }
    }
  }

  // --- Main Tick Update ---
  public update(): { shakeX: number; shakeY: number } {
    let shakeX = 0;
    let shakeY = 0;

    if (this.shakeFrames > 0) {
      shakeX = (Math.random() - 0.5) * 8;
      shakeY = (Math.random() - 0.5) * 8;
      this.shakeFrames--;
    }

    if (this.state === 'PLAYING') {
      this.updatePhysics();
      this.updateDifficulty();
      this.updateObstacles();
      this.updateParticles();
      this.updateFloatingTexts();

      // Continuous survival score
      this.scoreAccumulator += 0.25;
      if (this.scoreAccumulator >= 1) {
        const added = Math.floor(this.scoreAccumulator);
        this.stats.score += added;
        this.stats.distance += added * 2;
        this.scoreAccumulator -= added;

        if (this.stats.score > this.stats.highScore) {
          this.stats.highScore = this.stats.score;
          this.saveHighScore(this.stats.highScore);
        }

        if (this.onStatsUpdateCallback) {
          this.onStatsUpdateCallback(this.stats);
        }
      }
    } else if (this.state === 'GAME_OVER') {
      // Advance death timer and particles
      if (this.player.deathTimer < 60) {
        this.player.deathTimer++;
      }
      this.updateParticles();
      this.updateFloatingTexts();
    }

    return { shakeX, shakeY };
  }

  // Physics & Player State
  private updatePhysics() {
    const p = this.player;

    // Running animation cycle (Scales dynamically with sprint speed for smooth stride)
    p.runCycle = (p.runCycle + Math.max(0.18, this.stats.speed * 0.032)) % (Math.PI * 2);

    // Apply Gravity if in air
    if (!p.isGrounded) {
      p.velocityY += PLAYER_CONFIG.GRAVITY;
      if (p.velocityY > PLAYER_CONFIG.TERMINAL_VELOCITY) {
        p.velocityY = PLAYER_CONFIG.TERMINAL_VELOCITY;
      }
      p.y += p.velocityY;

      // Maintain crouch dimensions if crouching in air
      const currentH = p.isCrouching ? PLAYER_CONFIG.CROUCH_HEIGHT : PLAYER_CONFIG.STAND_HEIGHT;
      const currentW = p.isCrouching ? PLAYER_CONFIG.CROUCH_WIDTH : PLAYER_CONFIG.STAND_WIDTH;

      // Landing detection
      if (p.y >= GROUND_Y - currentH) {
        p.y = GROUND_Y - currentH;
        p.velocityY = 0;
        p.isGrounded = true;
        p.height = currentH;
        p.width = currentW;

        if (this.isCrouchHeld) {
          p.isCrouching = true;
          p.action = 'CROUCHING';
        } else {
          p.isCrouching = false;
          p.action = 'RUNNING';
        }

        // Landing dust puff
        this.createDust(p.x + 10, GROUND_Y - 4, 5);

        // Process buffered jump
        if (this.isJumpRequested) {
          this.isJumpRequested = false;
          this.handleJumpPress();
        }
      }
    } else {
      // Grounded state
      if (this.isCrouchHeld) {
        p.isCrouching = true;
        p.action = 'CROUCHING';
        p.height = PLAYER_CONFIG.CROUCH_HEIGHT;
        p.width = PLAYER_CONFIG.CROUCH_WIDTH;
        p.y = GROUND_Y - PLAYER_CONFIG.CROUCH_HEIGHT;

        // Continuous light slide dust
        if (Math.random() < 0.25) {
          this.createDust(p.x - 2, GROUND_Y - 4, 1);
        }
      } else {
        p.isCrouching = false;
        p.action = 'RUNNING';
        p.height = PLAYER_CONFIG.STAND_HEIGHT;
        p.width = PLAYER_CONFIG.STAND_WIDTH;
        p.y = GROUND_Y - PLAYER_CONFIG.STAND_HEIGHT;

        // Occasional running footstep dust
        if (Math.sin(p.runCycle) > 0.85 && Math.random() < 0.4) {
          this.createDust(p.x + 5, GROUND_Y - 4, 1);
        }
      }
    }
  }

  // Difficulty scaling matching exact specs:
  // 0-500 score -> Easy
  // 500-1500 -> Medium
  // 1500-3000 -> Fast
  // 3000+ -> Very Fast
  private updateDifficulty() {
    const score = this.stats.score;

    if (score < SPEED_CONFIG.TIER_EASY_MAX) {
      this.stats.speedTier = 'Easy';
      const progress = score / SPEED_CONFIG.TIER_EASY_MAX;
      this.stats.speed = SPEED_CONFIG.BASE_SPEED + progress * (SPEED_CONFIG.MEDIUM_SPEED - SPEED_CONFIG.BASE_SPEED);
    } else if (score < SPEED_CONFIG.TIER_MEDIUM_MAX) {
      this.stats.speedTier = 'Medium';
      const progress = (score - SPEED_CONFIG.TIER_EASY_MAX) / (SPEED_CONFIG.TIER_MEDIUM_MAX - SPEED_CONFIG.TIER_EASY_MAX);
      this.stats.speed = SPEED_CONFIG.MEDIUM_SPEED + progress * (SPEED_CONFIG.FAST_SPEED - SPEED_CONFIG.MEDIUM_SPEED);
    } else if (score < SPEED_CONFIG.TIER_FAST_MAX) {
      this.stats.speedTier = 'Fast';
      const progress = (score - SPEED_CONFIG.TIER_MEDIUM_MAX) / (SPEED_CONFIG.TIER_FAST_MAX - SPEED_CONFIG.TIER_MEDIUM_MAX);
      this.stats.speed = SPEED_CONFIG.FAST_SPEED + progress * (SPEED_CONFIG.VERY_FAST_SPEED - SPEED_CONFIG.FAST_SPEED);
    } else {
      this.stats.speedTier = 'Very Fast';
      const progress = Math.min(1, (score - SPEED_CONFIG.TIER_FAST_MAX) / 3000);
      this.stats.speed = SPEED_CONFIG.VERY_FAST_SPEED + progress * (SPEED_CONFIG.MAX_SPEED - SPEED_CONFIG.VERY_FAST_SPEED);
    }
  }

  // Obstacle Spawner & Collision Detection
  private updateObstacles() {
    const speed = this.stats.speed;

    // Move existing obstacles
    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const obs = this.obstacles[i];
      obs.x -= speed;
      obs.hitBox.x -= speed;

      // Check Collision with Player
      if (this.checkCollision(this.player, obs)) {
        this.triggerGameOver();
        return;
      }

      // Check if Player successfully passed obstacle (triggers as soon as hurdle is cleared)
      if (!obs.passed && (obs.x + obs.width <= this.player.x + this.player.width * 0.45)) {
        obs.passed = true;
        this.stats.obstaclesCleared++;
        this.stats.score += 10; // +10 bonus per crossed obstacle!
        if (this.stats.score > this.stats.highScore) {
          this.stats.highScore = this.stats.score;
          this.saveHighScore(this.stats.highScore);
        }

        // Play energetic "Yeahhhh!" voice clip (pace scales with speed!)
        soundManager.playSuccessVoice(this.stats.speed);

        // Show floating celebration text: prominent "YEAHHHH!"
        this.floatingTexts.push({
          id: `ft_${Date.now()}_${Math.random()}`,
          text: 'YEAHHHH!',
          subtext: '+10',
          x: this.player.x + 30,
          y: this.player.y - 22,
          alpha: 1.0,
          scale: 1.25,
          life: 0,
          maxLife: 45,
          color: '#fbbf24',
        });

        // Small celebration spark particles
        for (let s = 0; s < 4; s++) {
          this.particles.push({
            x: this.player.x + 35,
            y: this.player.y - 10,
            vx: (Math.random() - 0.5) * 4,
            vy: -Math.random() * 3 - 1,
            size: Math.random() * 3 + 2,
            color: '#fde047',
            alpha: 1,
            life: 0,
            maxLife: 24,
            type: 'STAR',
          });
        }
      }

      // Remove off-screen obstacles
      if (obs.x + obs.width < -120) {
        this.obstacles.splice(i, 1);
      }
    }

    // Distance tracking for next spawn
    this.nextSpawnDistance -= speed;
    if (this.nextSpawnDistance <= 0) {
      this.spawnNextObstacle();
    }
  }

  // Fair, randomized obstacle generation
  private spawnNextObstacle() {
    const score = this.stats.score;
    let allowedTypes: ObstacleType[] = ['ROCK', 'WOODEN_BOX', 'ROAD_BARRIER', 'LOG'];

    // Introduce Overhead obstacles (requiring duck) after initial clearance
    if (score >= 180) {
      allowedTypes.push('HANGING_SIGN', 'LOW_BARRIER', 'LOW_BRANCH');
    }

    // In Medium and higher tiers, introduce larger double crate hurdles
    if (score >= 600) {
      allowedTypes.push('DOUBLE_CRATE');
    }

    // Avoid immediate repeats of overhead obstacles to maintain fair rhythm
    let candidateType: ObstacleType;
    let attempts = 0;
    do {
      candidateType = allowedTypes[Math.floor(Math.random() * allowedTypes.length)];
      attempts++;
    } while (
      attempts < 6 && 
      this.lastObstacleType === candidateType && 
      (candidateType === 'HANGING_SIGN' || candidateType === 'LOW_BARRIER')
    );

    this.lastObstacleType = candidateType;
    const newObstacle = this.createObstacle(candidateType);
    this.obstacles.push(newObstacle);

    // Calculate next spawn gap based on speed tier for fair reaction time
    let minGap = OBSTACLE_SPAWN_CONFIG.MIN_GAP_EASY;
    let maxGap = OBSTACLE_SPAWN_CONFIG.MAX_GAP_EASY;

    if (this.stats.speedTier === 'Medium') {
      minGap = OBSTACLE_SPAWN_CONFIG.MIN_GAP_MEDIUM;
      maxGap = OBSTACLE_SPAWN_CONFIG.MAX_GAP_MEDIUM;
    } else if (this.stats.speedTier === 'Fast') {
      minGap = OBSTACLE_SPAWN_CONFIG.MIN_GAP_FAST;
      maxGap = OBSTACLE_SPAWN_CONFIG.MAX_GAP_FAST;
    } else if (this.stats.speedTier === 'Very Fast') {
      minGap = OBSTACLE_SPAWN_CONFIG.MIN_GAP_VERY_FAST;
      maxGap = OBSTACLE_SPAWN_CONFIG.MAX_GAP_VERY_FAST;
    }

    // If candidate was a double crate, ensure generous landing distance after
    if (candidateType === 'DOUBLE_CRATE') {
      minGap += 120;
      maxGap += 140;
    }

    this.nextSpawnDistance = minGap + Math.random() * (maxGap - minGap);
  }

  // Factory for each obstacle type with exact dimensions & hitboxes
  private createObstacle(type: ObstacleType): Obstacle {
    this.obstacleIdCounter++;
    const id = `obs_${this.obstacleIdCounter}`;
    const startX = CANVAS_WIDTH + 40;

    switch (type) {
      case 'ROCK': {
        const width = 50;
        const height = 40;
        const y = GROUND_Y - height;
        return {
          id,
          type,
          category: 'GROUND',
          x: startX,
          y,
          width,
          height,
          hitBox: { x: startX + 5, y: y + 5, width: width - 10, height: height - 5 },
          passed: false,
        };
      }
      case 'WOODEN_BOX': {
        const width = 50;
        const height = 50;
        const y = GROUND_Y - height;
        return {
          id,
          type,
          category: 'GROUND',
          x: startX,
          y,
          width,
          height,
          hitBox: { x: startX + 4, y: y + 4, width: width - 8, height: height - 4 },
          passed: false,
        };
      }
      case 'ROAD_BARRIER': {
        const width = 64;
        const height = 50;
        const y = GROUND_Y - height;
        return {
          id,
          type,
          category: 'GROUND',
          x: startX,
          y,
          width,
          height,
          hitBox: { x: startX + 4, y: y + 4, width: width - 8, height: height - 4 },
          passed: false,
        };
      }
      case 'LOG': {
        const width = 66;
        const height = 36;
        const y = GROUND_Y - height;
        return {
          id,
          type,
          category: 'GROUND',
          x: startX,
          y,
          width,
          height,
          hitBox: { x: startX + 5, y: y + 5, width: width - 10, height: height - 5 },
          passed: false,
        };
      }
      case 'DOUBLE_CRATE': {
        const width = 96;
        const height = 50;
        const y = GROUND_Y - height;
        return {
          id,
          type,
          category: 'LARGE',
          x: startX,
          y,
          width,
          height,
          hitBox: { x: startX + 5, y: y + 4, width: width - 10, height: height - 4 },
          passed: false,
        };
      }
      case 'HANGING_SIGN': {
        // Overhead obstacle: clearance underneath is 52px (GROUND_Y 410 - 358)
        // Crouched player height is 38px, safely clears underneath!
        const width = 110;
        const height = 52;
        const y = GROUND_Y - OBSTACLE_SPAWN_CONFIG.OVERHEAD_CLEARANCE - height;
        return {
          id,
          type,
          category: 'OVERHEAD',
          x: startX,
          y,
          width,
          height,
          hitBox: { x: startX + 6, y: y + 4, width: width - 12, height: height - 4 },
          passed: false,
        };
      }
      case 'LOW_BARRIER': {
        // Overhead barrier: clearance underneath is 52px
        const width = 110;
        const height = 34;
        const y = GROUND_Y - OBSTACLE_SPAWN_CONFIG.OVERHEAD_CLEARANCE - height;
        return {
          id,
          type,
          category: 'OVERHEAD',
          x: startX,
          y,
          width,
          height,
          hitBox: { x: startX + 6, y: y + 2, width: width - 12, height: height - 2 },
          passed: false,
        };
      }
      case 'LOW_BRANCH': {
        // Low tree branch with leaves
        const width = 110;
        const height = 46;
        const y = GROUND_Y - OBSTACLE_SPAWN_CONFIG.OVERHEAD_CLEARANCE - height;
        return {
          id,
          type,
          category: 'OVERHEAD',
          x: startX,
          y,
          width,
          height,
          hitBox: { x: startX + 8, y: y + 4, width: width - 16, height: height - 2 },
          passed: false,
        };
      }
    }
  }

  // Reliable, fair AABB Collision Check
  private checkCollision(player: Player, obstacle: Obstacle): boolean {
    if (player.action === 'FALLING') return false;

    // Get current player hitbox
    const pHitBox: HitBox = {
      x: player.x + PLAYER_CONFIG.HITBOX_INSET_X,
      y: player.y + PLAYER_CONFIG.HITBOX_INSET_Y,
      width: player.width - PLAYER_CONFIG.HITBOX_INSET_X * 2,
      height: player.height - PLAYER_CONFIG.HITBOX_INSET_Y * 2,
    };

    const oHitBox = obstacle.hitBox;

    const overlapsX = pHitBox.x < oHitBox.x + oHitBox.width && pHitBox.x + pHitBox.width > oHitBox.x;
    const overlapsY = pHitBox.y < oHitBox.y + oHitBox.height && pHitBox.y + pHitBox.height > oHitBox.y;

    return overlapsX && overlapsY;
  }

  // Trigger Game Over
  private triggerGameOver() {
    this.state = 'GAME_OVER';
    this.player.action = 'FALLING';
    this.player.deathTimer = 0;
    this.shakeFrames = 18;

    soundManager.stopMusic();
    soundManager.playGameOverVoice();

    // Spawn comic hit stars
    for (let i = 0; i < 12; i++) {
      this.particles.push({
        x: this.player.x + this.player.width * 0.5,
        y: this.player.y + this.player.height * 0.5,
        vx: (Math.random() - 0.5) * 8,
        vy: -Math.random() * 6 - 2,
        size: Math.random() * 5 + 3,
        color: ['#ef4444', '#f59e0b', '#fbbf24', '#ffffff'][Math.floor(Math.random() * 4)],
        alpha: 1,
        life: 0,
        maxLife: 35,
        type: 'STAR',
      });
    }

    if (this.onGameOverCallback) {
      // Delay modal display slightly so user sees the comic fall
      setTimeout(() => {
        this.onGameOverCallback?.(this.stats);
      }, 750);
    }
  }

  // Particle System
  private createDust(x: number, y: number, count: number) {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 8,
        y: y + (Math.random() - 0.5) * 4,
        vx: -this.stats.speed * 0.4 + (Math.random() - 0.5) * 1.5,
        vy: -Math.random() * 1.5,
        size: Math.random() * 3 + 2,
        color: '#cbd5e1',
        alpha: 0.6,
        life: 0,
        maxLife: 20,
        type: 'DUST',
      });
    }
  }

  private updateParticles() {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life++;
      p.x += p.vx;
      p.y += p.vy;
      p.alpha = 1 - p.life / p.maxLife;

      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
      }
    }
  }

  private updateFloatingTexts() {
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.life++;
      ft.y -= 1.2; // float upwards
      ft.alpha = 1 - ft.life / ft.maxLife;

      if (ft.life < 8) {
        ft.scale += 0.03;
      } else {
        ft.scale = Math.max(0.9, ft.scale - 0.01);
      }

      if (ft.life >= ft.maxLife) {
        this.floatingTexts.splice(i, 1);
      }
    }
  }
}
