import { 
  CANVAS_WIDTH, 
  CANVAS_HEIGHT, 
  GROUND_Y, 
  ROAD_HEIGHT, 
  COLORS, 
  PLAYER_CONFIG 
} from './constants';
import { Player, Obstacle, Particle, FloatingText } from '../types/game';

interface ParallaxState {
  cloudsOffset: number;
  mountainsOffset: number;
  hillsOffset: number;
  treesOffset: number;
  roadOffset: number;
}

export class GameRenderer {
  private ctx: CanvasRenderingContext2D;
  private parallax: ParallaxState = {
    cloudsOffset: 0,
    mountainsOffset: 0,
    hillsOffset: 0,
    treesOffset: 0,
    roadOffset: 0,
  };

  constructor(ctx: CanvasRenderingContext2D) {
    this.ctx = ctx;
  }

  public updateParallax(speed: number) {
    this.parallax.cloudsOffset = (this.parallax.cloudsOffset + speed * 0.1) % CANVAS_WIDTH;
    this.parallax.mountainsOffset = (this.parallax.mountainsOffset + speed * 0.22) % CANVAS_WIDTH;
    this.parallax.hillsOffset = (this.parallax.hillsOffset + speed * 0.45) % CANVAS_WIDTH;
    this.parallax.treesOffset = (this.parallax.treesOffset + speed * 0.75) % CANVAS_WIDTH;
    this.parallax.roadOffset = (this.parallax.roadOffset + speed) % 80;
  }

  public clear() {
    this.ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  }

  // 1. Natural Sky & Environment Background
  public drawBackground() {
    const ctx = this.ctx;

    // Pleasant Sky Gradient
    const skyGrad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    skyGrad.addColorStop(0, COLORS.skyTop);
    skyGrad.addColorStop(0.75, COLORS.skyBottom);
    skyGrad.addColorStop(1, '#e3f3ff');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, CANVAS_WIDTH, GROUND_Y);

    // Warm Sunny Glow in top right
    const sunGrad = ctx.createRadialGradient(820, 90, 15, 820, 90, 90);
    sunGrad.addColorStop(0, 'rgba(255, 251, 219, 0.95)');
    sunGrad.addColorStop(0.4, 'rgba(254, 240, 138, 0.4)');
    sunGrad.addColorStop(1, 'rgba(254, 240, 138, 0)');
    ctx.fillStyle = sunGrad;
    ctx.fillRect(700, 0, 240, 200);

    // Sun core
    ctx.beginPath();
    ctx.arc(820, 90, 22, 0, Math.PI * 2);
    ctx.fillStyle = '#fffdf0';
    ctx.fill();

    // Layer 1: Parallax Clouds
    this.drawClouds();

    // Layer 2: Distant Mountains
    this.drawMountains();

    // Layer 3: Distant Rolling Hills & Village elements
    this.drawHills();

    // Layer 4: Midground Trees & roadside scenery
    this.drawMidgroundTrees();

    // Layer 5: Road & Grass Borders
    this.drawRoad();
  }

  private drawClouds() {
    const ctx = this.ctx;
    const offset = this.parallax.cloudsOffset;
    
    // Predetermined cloud positions
    const clouds = [
      { x: 100, y: 55, scale: 1.0 },
      { x: 420, y: 80, scale: 0.8 },
      { x: 760, y: 45, scale: 1.15 },
      { x: 1100, y: 65, scale: 0.9 },
      { x: 1450, y: 75, scale: 1.05 },
    ];

    ctx.save();
    clouds.forEach(c => {
      const drawX = ((c.x - offset) % (CANVAS_WIDTH + 300)) - 150;
      this.drawPuffyCloud(drawX, c.y, c.scale);
    });
    ctx.restore();
  }

  private drawPuffyCloud(x: number, y: number, scale: number) {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // Soft cloud shadow
    ctx.fillStyle = COLORS.cloudShadow;
    ctx.beginPath();
    ctx.arc(0, 4, 22, 0, Math.PI * 2);
    ctx.arc(24, 6, 17, 0, Math.PI * 2);
    ctx.arc(-22, 6, 16, 0, Math.PI * 2);
    ctx.fill();

    // Cloud Body
    ctx.fillStyle = COLORS.cloud;
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.arc(22, 2, 17, 0, Math.PI * 2);
    ctx.arc(-20, 2, 16, 0, Math.PI * 2);
    ctx.arc(10, -10, 15, 0, Math.PI * 2);
    ctx.arc(-10, -8, 14, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  private drawMountains() {
    const ctx = this.ctx;
    const offset = this.parallax.mountainsOffset;
    ctx.save();

    // Distant soft blue mountain silhouettes
    ctx.fillStyle = COLORS.mountainFar;
    ctx.beginPath();
    ctx.moveTo(-100, GROUND_Y - 50);

    const mountainStep = 240;
    for (let x = -mountainStep; x <= CANVAS_WIDTH + mountainStep * 2; x += mountainStep) {
      const peakX = x - offset;
      const peakY = GROUND_Y - 140 - Math.sin(x * 0.005) * 35;
      ctx.lineTo(peakX, peakY);
      ctx.lineTo(peakX + mountainStep * 0.5, GROUND_Y - 60);
    }
    ctx.lineTo(CANVAS_WIDTH + 200, GROUND_Y - 50);
    ctx.lineTo(-100, GROUND_Y - 50);
    ctx.fill();

    // Closer mountain layer with soft ridge highlights
    ctx.fillStyle = COLORS.mountainNear;
    ctx.beginPath();
    ctx.moveTo(-100, GROUND_Y - 50);

    const m2Step = 180;
    for (let x = -m2Step; x <= CANVAS_WIDTH + m2Step * 2; x += m2Step) {
      const peakX = x - (offset * 1.3) % (m2Step * 6);
      const peakY = GROUND_Y - 105 - Math.cos(x * 0.01) * 25;
      ctx.lineTo(peakX, peakY);
      ctx.lineTo(peakX + m2Step * 0.5, GROUND_Y - 45);
    }
    ctx.lineTo(CANVAS_WIDTH + 200, GROUND_Y - 50);
    ctx.lineTo(-100, GROUND_Y - 50);
    ctx.fill();

    ctx.restore();
  }

  private drawHills() {
    const ctx = this.ctx;
    const offset = this.parallax.hillsOffset;
    ctx.save();

    // Rolling green hills
    ctx.fillStyle = COLORS.hills;
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y - 20);

    for (let x = 0; x <= CANVAS_WIDTH; x += 30) {
      const worldX = x + offset;
      const y = GROUND_Y - 55 + Math.sin(worldX * 0.008) * 16 + Math.cos(worldX * 0.02) * 8;
      ctx.lineTo(x, y);
    }

    ctx.lineTo(CANVAS_WIDTH, GROUND_Y);
    ctx.lineTo(0, GROUND_Y);
    ctx.fill();

    // Draw occasional distant little houses / temple spire silhouettes
    const landmarkInterval = 650;
    for (let i = -1; i <= 3; i++) {
      const lx = ((i * landmarkInterval - offset * 0.9) % (landmarkInterval * 3)) + 100;
      if (lx > -80 && lx < CANVAS_WIDTH + 80) {
        // Small countryside house
        ctx.fillStyle = '#e2d3be';
        ctx.fillRect(lx, GROUND_Y - 62, 28, 18);
        // Terracotta roof
        ctx.fillStyle = '#b85435';
        ctx.beginPath();
        ctx.moveTo(lx - 4, GROUND_Y - 62);
        ctx.lineTo(lx + 14, GROUND_Y - 74);
        ctx.lineTo(lx + 32, GROUND_Y - 62);
        ctx.fill();
      }
    }

    ctx.restore();
  }

  private drawMidgroundTrees() {
    const ctx = this.ctx;
    const offset = this.parallax.treesOffset;
    ctx.save();

    // Tree cluster loop
    const treeSpacing = 160;
    for (let i = -2; i <= Math.ceil(CANVAS_WIDTH / treeSpacing) + 2; i++) {
      const baseX = ((i * treeSpacing - offset) % (CANVAS_WIDTH + 320)) - 100;
      const treeType = Math.abs(i) % 3;
      
      if (treeType === 0) {
        // Classic round canopy tree
        // Trunk
        ctx.fillStyle = '#7a5130';
        ctx.fillRect(baseX + 18, GROUND_Y - 52, 10, 32);
        // Canopy with depth
        ctx.fillStyle = '#3f7c2b';
        ctx.beginPath();
        ctx.arc(baseX + 23, GROUND_Y - 60, 24, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#559c3c';
        ctx.beginPath();
        ctx.arc(baseX + 20, GROUND_Y - 66, 18, 0, Math.PI * 2);
        ctx.fill();
      } else if (treeType === 1) {
        // Bush / shrub
        ctx.fillStyle = '#488c30';
        ctx.beginPath();
        ctx.arc(baseX + 12, GROUND_Y - 26, 15, 0, Math.PI * 2);
        ctx.arc(baseX + 26, GROUND_Y - 28, 17, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Roadside Milestone stone (authentic Indian highway marker: "KM 42")
        ctx.fillStyle = '#e5e7eb';
        // Base
        ctx.beginPath();
        ctx.roundRect(baseX + 10, GROUND_Y - 34, 16, 24, [8, 8, 2, 2]);
        ctx.fill();
        // Yellow top
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath();
        ctx.roundRect(baseX + 10, GROUND_Y - 34, 16, 10, [8, 8, 0, 0]);
        ctx.fill();
        // Marking
        ctx.fillStyle = '#374151';
        ctx.fillRect(baseX + 14, GROUND_Y - 18, 8, 2);
      }
    }

    ctx.restore();
  }

  private drawRoad() {
    const ctx = this.ctx;
    ctx.save();

    // Road upper grass verge
    ctx.fillStyle = COLORS.grassVerge;
    ctx.fillRect(0, GROUND_Y - 16, CANVAS_WIDTH, 16);

    // Textured grass blades along the border
    ctx.fillStyle = COLORS.grassEdge;
    ctx.beginPath();
    for (let x = 0; x < CANVAS_WIDTH; x += 14) {
      ctx.moveTo(x, GROUND_Y - 16);
      ctx.lineTo(x + 5, GROUND_Y - 23);
      ctx.lineTo(x + 10, GROUND_Y - 16);
    }
    ctx.fill();

    // Road Curb Stone edge
    ctx.fillStyle = COLORS.roadBorder;
    ctx.fillRect(0, GROUND_Y - 4, CANVAS_WIDTH, 4);

    // Main Asphalt Road surface
    ctx.fillStyle = COLORS.roadSurface;
    ctx.fillRect(0, GROUND_Y, CANVAS_WIDTH, ROAD_HEIGHT);

    // Dashed center road markings (Yellow/White)
    ctx.fillStyle = COLORS.roadMarking;
    const dashLength = 48;
    const dashGap = 32;
    const totalPeriod = dashLength + dashGap;
    const startX = -((this.parallax.roadOffset) % totalPeriod);

    for (let x = startX - totalPeriod; x < CANVAS_WIDTH + totalPeriod; x += totalPeriod) {
      ctx.fillRect(x, GROUND_Y + 38, dashLength, 7);
    }

    // Road bottom curb & dirt edge
    ctx.fillStyle = COLORS.dirt;
    ctx.fillRect(0, GROUND_Y + ROAD_HEIGHT - 8, CANVAS_WIDTH, 8);

    ctx.restore();
  }

  // 2. Player Character Animation (Clean 2D Human Runner)
  public drawPlayer(player: Player) {
    const ctx = this.ctx;
    ctx.save();

    const isGrounded = player.isGrounded;
    const isCrouching = player.isCrouching;
    const isFalling = player.action === 'FALLING';
    const isJumping = player.action === 'JUMPING';

    const footY = player.y + player.height;
    const groundDistance = GROUND_Y - footY;

    // A. Dynamic Ground Shadow
    ctx.save();
    const shadowAlpha = Math.max(0.15, 0.45 - (groundDistance / 180));
    const shadowScale = Math.max(0.4, 1.0 - (groundDistance / 240));
    ctx.fillStyle = `rgba(30, 41, 59, ${shadowAlpha})`;
    ctx.beginPath();
    const shadowW = (isCrouching ? 68 : 46) * shadowScale;
    ctx.ellipse(player.x + player.width * 0.5, GROUND_Y - 2, shadowW * 0.5, 7 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.translate(player.x, player.y);

    // B. Handle Death / Falling Animation
    if (isFalling) {
      this.drawFallingPlayer(player);
      ctx.restore();
      return;
    }

    // C. Handle Crouching / Ducking Animation
    if (isCrouching && isGrounded) {
      this.drawCrouchingPlayer(player);
      ctx.restore();
      return;
    }

    // D. Handle Jumping Animation
    if (isJumping || !isGrounded) {
      this.drawJumpingPlayer(player);
      ctx.restore();
      return;
    }

    // E. Handle Standard Running Animation
    this.drawRunningPlayer(player);

    ctx.restore();
  }

  // Running Pose: Athletic stride, swinging arms, head bob
  private drawRunningPlayer(player: Player) {
    const ctx = this.ctx;
    const cycle = player.runCycle; // 0 to 2*PI
    const bob = Math.sin(cycle * 2) * 3; // 2 bobs per full stride

    // Torso lean forward ~8 degrees
    ctx.save();
    ctx.translate(player.width * 0.5, player.height * 0.5 + bob);
    ctx.rotate(0.12); // subtle athletic forward lean

    // Back Arm (Swing in opposition to back leg)
    const armSwing = Math.sin(cycle) * 0.8;
    this.drawArm(ctx, -14, -12, -armSwing, false);

    // Back Leg
    const legSwing = Math.sin(cycle) * 0.75;
    this.drawLeg(ctx, -4, 10, -legSwing, false);

    // Torso & T-Shirt (Sporty orange t-shirt)
    ctx.fillStyle = COLORS.shirt;
    ctx.beginPath();
    ctx.roundRect(-14, -18, 28, 30, [7, 7, 3, 3]);
    ctx.fill();

    // Shirt collar accent
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, -17, 5, 0, Math.PI);
    ctx.fill();

    // Blue shorts
    ctx.fillStyle = COLORS.shorts;
    ctx.beginPath();
    ctx.roundRect(-13, 10, 26, 15, [2, 2, 4, 4]);
    ctx.fill();

    // Front Leg
    this.drawLeg(ctx, 4, 10, legSwing, true);

    // Front Arm
    this.drawArm(ctx, 12, -12, armSwing, true);

    // Neck & Head
    ctx.fillStyle = COLORS.skin;
    ctx.fillRect(-4, -24, 8, 8);

    // Head
    ctx.beginPath();
    ctx.arc(0, -32, 13, 0, Math.PI * 2);
    ctx.fill();

    // Hair
    ctx.fillStyle = COLORS.hair;
    ctx.beginPath();
    ctx.arc(0, -35, 13.5, Math.PI * 0.85, Math.PI * 2.15);
    ctx.fill();
    // Ponytail / dynamic hair tuft behind
    ctx.beginPath();
    ctx.arc(-11, -33, 5, 0, Math.PI * 2);
    ctx.fill();

    // Headband (Bright yellow)
    ctx.fillStyle = COLORS.headband;
    ctx.fillRect(-12, -35, 24, 4);

    // Cheerful Eye & Smile
    ctx.fillStyle = '#1c1917';
    ctx.beginPath();
    ctx.arc(5, -32, 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#9a3412';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(3, -27, 4, 0.2, Math.PI * 0.8);
    ctx.stroke();

    ctx.restore();
  }

  // Jumping Pose: Stretched torso, tucked knees, arms raised
  private drawJumpingPlayer(player: Player) {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(player.width * 0.5, player.height * 0.5);

    const isRising = player.velocityY < 0;

    // Slight backward tilt on jump up, forward tuck on falling
    ctx.rotate(isRising ? -0.08 : 0.1);

    // Back Arm raised high
    this.drawArm(ctx, -14, -14, -1.2, false);

    // Back Leg tucked bent
    this.drawLegBent(ctx, -6, 8, -0.6);

    // Torso
    ctx.fillStyle = COLORS.shirt;
    ctx.beginPath();
    ctx.roundRect(-14, -18, 28, 30, [7, 7, 3, 3]);
    ctx.fill();

    // Shorts
    ctx.fillStyle = COLORS.shorts;
    ctx.beginPath();
    ctx.roundRect(-13, 10, 26, 14, [2, 2, 4, 4]);
    ctx.fill();

    // Front Leg tucked forward
    this.drawLegBent(ctx, 4, 8, 0.7);

    // Front Arm reaching forward/up
    this.drawArm(ctx, 12, -14, 1.4, true);

    // Head
    ctx.fillStyle = COLORS.skin;
    ctx.beginPath();
    ctx.arc(0, -32, 13, 0, Math.PI * 2);
    ctx.fill();

    // Hair & Headband
    ctx.fillStyle = COLORS.hair;
    ctx.beginPath();
    ctx.arc(0, -35, 13.5, Math.PI * 0.85, Math.PI * 2.15);
    ctx.fill();
    ctx.fillStyle = COLORS.headband;
    ctx.fillRect(-12, -35, 24, 4);

    // Focused Expression
    ctx.fillStyle = '#1c1917';
    ctx.beginPath();
    ctx.arc(6, -32, 2.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  // Crouching / Ducking Pose: Low profile, bent forward, low head
  private drawCrouchingPlayer(player: Player) {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(player.width * 0.5, player.height * 0.5);

    // Heavy forward tilt & compressed height
    ctx.rotate(0.35);

    // Slide dust line
    ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.fillRect(-35, 14, 40, 3);

    // Back Arm trailing back
    ctx.fillStyle = COLORS.skin;
    ctx.beginPath();
    ctx.roundRect(-22, -6, 18, 7, 4);
    ctx.fill();

    // Legs crouched horizontally
    ctx.fillStyle = COLORS.shorts;
    ctx.beginPath();
    ctx.roundRect(-20, 2, 32, 14, 5);
    ctx.fill();

    // Sneaker kicking forward
    ctx.fillStyle = COLORS.shoes;
    ctx.beginPath();
    ctx.roundRect(8, 7, 18, 9, 3);
    ctx.fill();

    // Torso bent low
    ctx.fillStyle = COLORS.shirt;
    ctx.beginPath();
    ctx.roundRect(-16, -14, 30, 20, 6);
    ctx.fill();

    // Front Arm braced forward
    ctx.fillStyle = COLORS.skin;
    ctx.beginPath();
    ctx.roundRect(4, -8, 20, 7, 4);
    ctx.fill();

    // Head ducked low
    ctx.fillStyle = COLORS.skin;
    ctx.beginPath();
    ctx.arc(18, -14, 11, 0, Math.PI * 2);
    ctx.fill();

    // Hair & Headband
    ctx.fillStyle = COLORS.hair;
    ctx.beginPath();
    ctx.arc(18, -17, 11.5, Math.PI * 0.8, Math.PI * 2.2);
    ctx.fill();
    ctx.fillStyle = COLORS.headband;
    ctx.fillRect(8, -17, 20, 3.5);

    // Determined eye
    ctx.fillStyle = '#1c1917';
    ctx.beginPath();
    ctx.arc(22, -14, 1.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  // Falling / Death Animation: Comedic tumble backwards
  private drawFallingPlayer(player: Player) {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(player.width * 0.5, player.height * 0.5);

    // Spin backwards based on death timer
    const rot = -player.deathTimer * 0.08;
    ctx.rotate(rot);

    // Torso
    ctx.fillStyle = COLORS.shirt;
    ctx.beginPath();
    ctx.roundRect(-14, -18, 28, 30, 6);
    ctx.fill();

    // Flailing arms
    ctx.fillStyle = COLORS.skin;
    ctx.fillRect(-22, -22, 9, 20);
    ctx.fillRect(14, -24, 9, 20);

    // Shorts
    ctx.fillStyle = COLORS.shorts;
    ctx.fillRect(-12, 10, 24, 14);

    // Flailing legs
    ctx.fillStyle = COLORS.skin;
    ctx.fillRect(-16, 22, 9, 18);
    ctx.fillRect(7, 20, 9, 18);
    // Shoes
    ctx.fillStyle = COLORS.shoes;
    ctx.fillRect(-18, 38, 14, 8);
    ctx.fillRect(5, 36, 14, 8);

    // Head
    ctx.fillStyle = COLORS.skin;
    ctx.beginPath();
    ctx.arc(0, -32, 13, 0, Math.PI * 2);
    ctx.fill();

    // Hair
    ctx.fillStyle = COLORS.hair;
    ctx.beginPath();
    ctx.arc(0, -35, 13, Math.PI * 0.8, Math.PI * 2.2);
    ctx.fill();

    // Dizzy X-eyes
    ctx.strokeStyle = '#1c1917';
    ctx.lineWidth = 2;
    // Eye 1
    ctx.beginPath();
    ctx.moveTo(2, -35); ctx.lineTo(6, -31);
    ctx.moveTo(6, -35); ctx.lineTo(2, -31);
    ctx.stroke();
    // Eye 2
    ctx.beginPath();
    ctx.moveTo(9, -35); ctx.lineTo(13, -31);
    ctx.moveTo(13, -35); ctx.lineTo(9, -31);
    ctx.stroke();

    // Open mouth "O"
    ctx.fillStyle = '#7f1d1d';
    ctx.beginPath();
    ctx.arc(6, -26, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  // Limb Helpers
  private drawArm(ctx: CanvasRenderingContext2D, pivotX: number, pivotY: number, angle: number, isFront: boolean) {
    ctx.save();
    ctx.translate(pivotX, pivotY);
    ctx.rotate(angle);

    // Sleeve
    ctx.fillStyle = isFront ? COLORS.shirt : COLORS.shirtShadow;
    ctx.beginPath();
    ctx.roundRect(-4, 0, 8, 11, 3);
    ctx.fill();

    // Arm Skin
    ctx.fillStyle = isFront ? COLORS.skin : COLORS.skinShadow;
    ctx.beginPath();
    ctx.roundRect(-3, 9, 6, 14, 3);
    ctx.fill();

    // Hand / Fist
    ctx.beginPath();
    ctx.arc(0, 24, 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  private drawLeg(ctx: CanvasRenderingContext2D, pivotX: number, pivotY: number, angle: number, isFront: boolean) {
    ctx.save();
    ctx.translate(pivotX, pivotY);
    ctx.rotate(angle);

    // Thigh
    ctx.fillStyle = isFront ? COLORS.skin : COLORS.skinShadow;
    ctx.beginPath();
    ctx.roundRect(-4, 0, 8, 15, 3);
    ctx.fill();

    // Lower Leg (Shin)
    const kneeBend = Math.max(0, -angle * 0.6);
    ctx.translate(0, 14);
    ctx.rotate(kneeBend);
    ctx.beginPath();
    ctx.roundRect(-3.5, 0, 7, 14, 3);
    ctx.fill();

    // Sneaker
    ctx.fillStyle = COLORS.shoes;
    ctx.beginPath();
    ctx.roundRect(-4, 12, 16, 9, [3, 5, 2, 2]);
    ctx.fill();
    // Sneaker red trim
    ctx.fillStyle = COLORS.shoesTrim;
    ctx.fillRect(0, 16, 8, 2);

    ctx.restore();
  }

  private drawLegBent(ctx: CanvasRenderingContext2D, pivotX: number, pivotY: number, angle: number) {
    ctx.save();
    ctx.translate(pivotX, pivotY);
    ctx.rotate(angle);

    ctx.fillStyle = COLORS.skin;
    ctx.beginPath();
    ctx.roundRect(-4, 0, 8, 14, 3);
    ctx.fill();

    // Bent knee
    ctx.translate(0, 12);
    ctx.rotate(-0.8);
    ctx.beginPath();
    ctx.roundRect(-3.5, 0, 7, 13, 3);
    ctx.fill();

    // Shoe
    ctx.fillStyle = COLORS.shoes;
    ctx.beginPath();
    ctx.roundRect(-4, 10, 15, 9, 3);
    ctx.fill();

    ctx.restore();
  }

  // 3. Obstacle Rendering (Clear, colorful, high-contrast, non-neon)
  public drawObstacles(obstacles: Obstacle[]) {
    obstacles.forEach(obs => {
      switch (obs.type) {
        case 'ROCK':
          this.drawRock(obs);
          break;
        case 'WOODEN_BOX':
          this.drawWoodenBox(obs);
          break;
        case 'ROAD_BARRIER':
          this.drawRoadBarrier(obs);
          break;
        case 'LOG':
          this.drawLog(obs);
          break;
        case 'DOUBLE_CRATE':
          this.drawDoubleCrate(obs);
          break;
        case 'HANGING_SIGN':
          this.drawHangingSign(obs);
          break;
        case 'LOW_BARRIER':
          this.drawLowBarrier(obs);
          break;
        case 'LOW_BRANCH':
          this.drawLowBranch(obs);
          break;
      }
    });
  }

  // Ground 1: Rock (High-contrast granite stone with sunny highlights and bold outline)
  private drawRock(obs: Obstacle) {
    const ctx = this.ctx;
    ctx.save();

    // Ground shadow
    ctx.fillStyle = 'rgba(15, 23, 42, 0.45)';
    ctx.beginPath();
    ctx.ellipse(obs.x + obs.width * 0.5, GROUND_Y - 1, obs.width * 0.54, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Dark solid outline backing
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.moveTo(obs.x + 4, GROUND_Y - 2);
    ctx.lineTo(obs.x + 1, GROUND_Y - obs.height * 0.6);
    ctx.lineTo(obs.x + obs.width * 0.35, GROUND_Y - obs.height - 1);
    ctx.lineTo(obs.x + obs.width * 0.75, GROUND_Y - obs.height * 0.85);
    ctx.lineTo(obs.x + obs.width + 1, GROUND_Y - obs.height * 0.4);
    ctx.lineTo(obs.x + obs.width - 3, GROUND_Y - 2);
    ctx.closePath();
    ctx.fill();

    // Rock base shape (Bright slate/granite)
    ctx.fillStyle = COLORS.stonePrimary;
    ctx.beginPath();
    ctx.moveTo(obs.x + 6, GROUND_Y - 3);
    ctx.lineTo(obs.x + 3, GROUND_Y - obs.height * 0.58);
    ctx.lineTo(obs.x + obs.width * 0.35, GROUND_Y - obs.height + 1);
    ctx.lineTo(obs.x + obs.width * 0.75, GROUND_Y - obs.height * 0.83);
    ctx.lineTo(obs.x + obs.width - 1, GROUND_Y - obs.height * 0.38);
    ctx.lineTo(obs.x + obs.width - 5, GROUND_Y - 3);
    ctx.closePath();
    ctx.fill();

    // Sunlit bright facet
    ctx.fillStyle = COLORS.stoneHighlight;
    ctx.beginPath();
    ctx.moveTo(obs.x + obs.width * 0.35, GROUND_Y - obs.height + 1);
    ctx.lineTo(obs.x + obs.width * 0.68, GROUND_Y - obs.height * 0.62);
    ctx.lineTo(obs.x + obs.width * 0.42, GROUND_Y - obs.height * 0.28);
    ctx.lineTo(obs.x + 7, GROUND_Y - obs.height * 0.5);
    ctx.closePath();
    ctx.fill();

    // Shadow facet
    ctx.fillStyle = COLORS.stoneSecondary;
    ctx.beginPath();
    ctx.moveTo(obs.x + obs.width * 0.68, GROUND_Y - obs.height * 0.62);
    ctx.lineTo(obs.x + obs.width * 0.75, GROUND_Y - obs.height * 0.83);
    ctx.lineTo(obs.x + obs.width - 1, GROUND_Y - obs.height * 0.38);
    ctx.lineTo(obs.x + obs.width - 5, GROUND_Y - 3);
    ctx.lineTo(obs.x + obs.width * 0.42, GROUND_Y - obs.height * 0.28);
    ctx.closePath();
    ctx.fill();

    // Small reflective warning stripe on side
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(obs.x + obs.width * 0.3, GROUND_Y - obs.height * 0.45, 8, 4);

    ctx.restore();
  }

  // Ground 2: Wooden Box / Crate (Vibrant golden amber with hazard diagonal tape)
  private drawWoodenBox(obs: Obstacle) {
    const ctx = this.ctx;
    ctx.save();

    // Shadow
    ctx.fillStyle = 'rgba(15, 23, 42, 0.45)';
    ctx.fillRect(obs.x - 2, GROUND_Y - 2, obs.width + 6, 6);

    // Dark outer border
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(obs.x - 1, obs.y - 1, obs.width + 2, obs.height + 2);

    // Box Body (Warm Golden Wood)
    ctx.fillStyle = COLORS.woodPrimary;
    ctx.fillRect(obs.x, obs.y, obs.width, obs.height);

    // Inner rim
    ctx.fillStyle = COLORS.woodSecondary;
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = COLORS.woodDark;
    ctx.strokeRect(obs.x + 3, obs.y + 3, obs.width - 6, obs.height - 6);

    // Diagonal Hazard Tape across the box
    ctx.save();
    ctx.beginPath();
    ctx.rect(obs.x + 4, obs.y + 4, obs.width - 8, obs.height - 8);
    ctx.clip();

    ctx.fillStyle = '#facc15'; // Bright caution yellow
    ctx.fillRect(obs.x, obs.y + obs.height * 0.35, obs.width, 14);

    // Black hazard stripes
    ctx.fillStyle = '#1e293b';
    for (let x = obs.x - 10; x < obs.x + obs.width + 10; x += 14) {
      ctx.beginPath();
      ctx.moveTo(x, obs.y + obs.height * 0.35);
      ctx.lineTo(x + 7, obs.y + obs.height * 0.35);
      ctx.lineTo(x + 1, obs.y + obs.height * 0.35 + 14);
      ctx.lineTo(x - 6, obs.y + obs.height * 0.35 + 14);
      ctx.fill();
    }
    ctx.restore();

    // Steel Corner Rivets
    ctx.fillStyle = '#f1f5f9';
    [
      [obs.x + 5, obs.y + 5],
      [obs.x + obs.width - 5, obs.y + 5],
      [obs.x + 5, obs.y + obs.height - 5],
      [obs.x + obs.width - 5, obs.y + obs.height - 5],
    ].forEach(([rx, ry]) => {
      ctx.beginPath();
      ctx.arc(rx, ry, 2.5, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.restore();
  }

  // Ground 3: Road Barrier (Red & White Highway Hurdle with amber caution beacon)
  private drawRoadBarrier(obs: Obstacle) {
    const ctx = this.ctx;
    ctx.save();

    // Ground Shadow
    ctx.fillStyle = 'rgba(15, 23, 42, 0.45)';
    ctx.fillRect(obs.x - 2, GROUND_Y - 2, obs.width + 6, 6);

    // Heavy Metal Legs
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(obs.x + 6, obs.y + 14, 6, obs.height - 14);
    ctx.fillRect(obs.x + obs.width - 12, obs.y + 14, 6, obs.height - 14);
    // Feet
    ctx.fillRect(obs.x + 1, GROUND_Y - 4, 16, 5);
    ctx.fillRect(obs.x + obs.width - 17, GROUND_Y - 4, 16, 5);

    // Upper warning board with bold red & white diagonal stripes
    const boardH = 26;

    // Dark outline
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(obs.x - 1, obs.y - 1, obs.width + 2, boardH + 2);

    // White base
    ctx.fillStyle = COLORS.barrierWhite;
    ctx.fillRect(obs.x, obs.y, obs.width, boardH);

    // Red stripes
    ctx.save();
    ctx.beginPath();
    ctx.rect(obs.x, obs.y, obs.width, boardH);
    ctx.clip();

    ctx.fillStyle = COLORS.barrierRed;
    for (let bx = obs.x - 24; bx < obs.x + obs.width + 24; bx += 20) {
      ctx.beginPath();
      ctx.moveTo(bx, obs.y);
      ctx.lineTo(bx + 12, obs.y);
      ctx.lineTo(bx + 4, obs.y + boardH);
      ctx.lineTo(bx - 8, obs.y + boardH);
      ctx.fill();
    }
    ctx.restore();

    // Amber Caution Beacon Lamp on top
    const beaconX = obs.x + obs.width * 0.5;
    const beaconY = obs.y - 6;

    // Lamp base
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(beaconX - 5, beaconY + 3, 10, 4);

    // Lamp glowing halo
    ctx.fillStyle = 'rgba(245, 158, 11, 0.35)';
    ctx.beginPath();
    ctx.arc(beaconX, beaconY, 11, 0, Math.PI * 2);
    ctx.fill();

    // Lamp core
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(beaconX, beaconY, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(beaconX - 1.5, beaconY - 1.5, 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  // Ground 4: Fallen Tree Log (Crisp wood bark, end grain, moss)
  private drawLog(obs: Obstacle) {
    const ctx = this.ctx;
    ctx.save();

    // Shadow
    ctx.fillStyle = 'rgba(15, 23, 42, 0.45)';
    ctx.beginPath();
    ctx.ellipse(obs.x + obs.width * 0.5, GROUND_Y - 1, obs.width * 0.52, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Dark outline
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.roundRect(obs.x - 1, obs.y - 1, obs.width + 2, obs.height + 2, [7, 14, 5, 5]);
    ctx.fill();

    // Bark cylinder (Deep rich timber)
    ctx.fillStyle = '#78350f';
    ctx.beginPath();
    ctx.roundRect(obs.x, obs.y, obs.width, obs.height, [6, 12, 4, 4]);
    ctx.fill();

    // End cut ring with concentric growth circles
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.ellipse(obs.x + 9, obs.y + obs.height * 0.5, 7, obs.height * 0.44, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(obs.x + 9, obs.y + obs.height * 0.5, 3.5, obs.height * 0.25, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Bright green leaves/moss on top for instant visual recognition
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.ellipse(obs.x + obs.width * 0.65, obs.y - 3, 5, 8, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4ade80';
    ctx.beginPath();
    ctx.ellipse(obs.x + obs.width * 0.63, obs.y - 4, 3, 5, 0.35, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  // Large Obstacle: Double Crate
  private drawDoubleCrate(obs: Obstacle) {
    const halfW = obs.width * 0.5;
    this.drawWoodenBox({ ...obs, width: halfW });
    this.drawWoodenBox({ ...obs, x: obs.x + halfW, width: halfW });
  }

  // Overhead 1: Hanging Signboard (High-contrast, clearly indicates DUCK ⬇)
  private drawHangingSign(obs: Obstacle) {
    const ctx = this.ctx;
    ctx.save();

    // Overhead wooden gantry structure
    ctx.fillStyle = '#451a03';
    // Top beam extending from above the canvas
    ctx.fillRect(obs.x - 14, 0, obs.width + 28, 22);
    // Vertical roadside pole
    ctx.fillRect(obs.x + obs.width + 10, 0, 16, GROUND_Y);

    // Heavy Metal Hanging Chains
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(obs.x + 16, 22);
    ctx.lineTo(obs.x + 16, obs.y);
    ctx.moveTo(obs.x + obs.width - 16, 22);
    ctx.lineTo(obs.x + obs.width - 16, obs.y);
    ctx.stroke();

    // Dark backing
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.roundRect(obs.x - 1, obs.y - 1, obs.width + 2, obs.height + 2, 8);
    ctx.fill();

    // The Signboard Body (Golden Yellow Warning Sign)
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.roundRect(obs.x, obs.y, obs.width, obs.height, 7);
    ctx.fill();

    // Hazard Border
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(obs.x + 3, obs.y + 3, obs.width - 6, obs.height - 6);

    // Text on sign: ⚠️ DUCK! ⬇
    ctx.fillStyle = '#0f172a';
    ctx.font = '900 15px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('⚠️ DUCK! ⬇', obs.x + obs.width * 0.5, obs.y + obs.height * 0.5);

    // Hanging downward caution markers
    ctx.fillStyle = '#dc2626';
    for (let cx = obs.x + 20; cx <= obs.x + obs.width - 20; cx += 24) {
      ctx.beginPath();
      ctx.moveTo(cx - 5, obs.y + obs.height);
      ctx.lineTo(cx + 5, obs.y + obs.height);
      ctx.lineTo(cx, obs.y + obs.height + 8);
      ctx.closePath();
      ctx.fill();
    }

    ctx.restore();
  }

  // Overhead 2: Low Horizontal Barrier / Boom Bar (Clearly indicates DUCK ⬇)
  private drawLowBarrier(obs: Obstacle) {
    const ctx = this.ctx;
    ctx.save();

    // Vertical base pole on right
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(obs.x + obs.width - 8, obs.y - 40, 12, GROUND_Y - (obs.y - 40));

    // Dark outline
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(obs.x - 1, obs.y - 1, obs.width + 2, obs.height + 2);

    // Horizontal warning boom bar
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(obs.x, obs.y, obs.width, obs.height);

    // Diagonal Red warning stripes
    ctx.save();
    ctx.beginPath();
    ctx.rect(obs.x, obs.y, obs.width, obs.height);
    ctx.clip();

    ctx.fillStyle = '#dc2626';
    for (let x = obs.x - 24; x < obs.x + obs.width + 24; x += 22) {
      ctx.beginPath();
      ctx.moveTo(x, obs.y);
      ctx.lineTo(x + 12, obs.y);
      ctx.lineTo(x + 4, obs.y + obs.height);
      ctx.lineTo(x - 8, obs.y + obs.height);
      ctx.fill();
    }
    ctx.restore();

    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.strokeRect(obs.x, obs.y, obs.width, obs.height);

    // Prominent Warning Tag: "DUCK ⬇"
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.roundRect(obs.x + obs.width * 0.5 - 32, obs.y - 18, 64, 16, 4);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 11px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('DUCK ⬇', obs.x + obs.width * 0.5, obs.y - 10);

    ctx.restore();
  }

  // Overhead 3: Low Tree Branch extending over road
  private drawLowBranch(obs: Obstacle) {
    const ctx = this.ctx;
    ctx.save();

    // Tree Trunk on right
    ctx.fillStyle = '#451a03';
    ctx.fillRect(obs.x + obs.width - 14, 0, 28, GROUND_Y);

    // Heavy Horizontal Branch with dark outline
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.moveTo(obs.x + obs.width, obs.y - 14);
    ctx.quadraticCurveTo(obs.x + obs.width * 0.4, obs.y + 2, obs.x - 2, obs.y + obs.height * 0.5);
    ctx.quadraticCurveTo(obs.x + obs.width * 0.4, obs.y + obs.height + 8, obs.x + obs.width, obs.y + obs.height + 14);
    ctx.fill();

    ctx.fillStyle = '#78350f';
    ctx.beginPath();
    ctx.moveTo(obs.x + obs.width, obs.y - 12);
    ctx.quadraticCurveTo(obs.x + obs.width * 0.4, obs.y + 4, obs.x, obs.y + obs.height * 0.5);
    ctx.quadraticCurveTo(obs.x + obs.width * 0.4, obs.y + obs.height + 6, obs.x + obs.width, obs.y + obs.height + 12);
    ctx.fill();

    // Hanging clusters of vibrant green leaves
    ctx.fillStyle = '#15803d';
    const leafClusters = [
      { x: obs.x + 10, y: obs.y + obs.height - 2, r: 14 },
      { x: obs.x + 32, y: obs.y + obs.height + 5, r: 16 },
      { x: obs.x + 56, y: obs.y + obs.height - 3, r: 17 },
      { x: obs.x + 82, y: obs.y + obs.height + 3, r: 15 },
    ];
    leafClusters.forEach(lc => {
      ctx.beginPath();
      ctx.arc(lc.x, lc.y, lc.r, 0, Math.PI * 2);
      ctx.fill();
    });

    // Lighter highlight leaves
    ctx.fillStyle = '#4ade80';
    leafClusters.forEach(lc => {
      ctx.beginPath();
      ctx.arc(lc.x - 3, lc.y - 3, lc.r * 0.65, 0, Math.PI * 2);
      ctx.fill();
    });

    // Hanging Caution Tag from branch
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.roundRect(obs.x + 22, obs.y - 16, 56, 14, 3);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.font = '900 10px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('DUCK ⬇', obs.x + 50, obs.y - 9);

    ctx.restore();
  }

  // 4. Particles & Floating Text Animations
  public drawParticles(particles: Particle[]) {
    const ctx = this.ctx;
    particles.forEach(p => {
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;

      if (p.type === 'DUST') {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.type === 'STAR') {
        // 4-point comic star
        ctx.translate(p.x, p.y);
        ctx.beginPath();
        for (let i = 0; i < 4; i++) {
          ctx.rotate(Math.PI / 2);
          ctx.lineTo(p.size, 0);
          ctx.lineTo(p.size * 0.3, p.size * 0.3);
        }
        ctx.fill();
      } else {
        ctx.fillRect(p.x, p.y, p.size, p.size);
      }
      ctx.restore();
    });
  }

  public drawFloatingTexts(texts: FloatingText[]) {
    const ctx = this.ctx;
    texts.forEach(ft => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, ft.alpha);
      ctx.translate(ft.x, ft.y);
      ctx.scale(ft.scale, ft.scale);

      ctx.font = '900 22px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      // Clean dark stroke for high contrast readability
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 4;
      ctx.strokeText(ft.text, 0, 0);

      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, 0, 0);

      if (ft.subtext) {
        ctx.font = '800 13px "Plus Jakarta Sans", sans-serif';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 3;
        ctx.strokeText(ft.subtext, 0, 20);

        ctx.fillStyle = '#ffffff';
        ctx.fillText(ft.subtext, 0, 20);
      }

      ctx.restore();
    });
  }
}
