import React, { useEffect, useRef, useState, useCallback } from 'react';
import { GameEngine } from './game/engine';
import { GameRenderer } from './game/renderer';
import { CANVAS_WIDTH, CANVAS_HEIGHT, SPEED_CONFIG } from './game/constants';
import { GameState, GameStats } from './types/game';
import { soundManager } from './audio/soundManager';
import { StartMenu } from './components/StartMenu';
import { GameHUD } from './components/GameHUD';
import { GameOverModal } from './components/GameOverModal';
import { PauseModal } from './components/PauseModal';
import { LeaderboardModal } from './components/LeaderboardModal';
import { TouchControls } from './components/TouchControls';
import { getSavedPlayerName, addLeaderboardScore, savePlayerName } from './game/leaderboard';
import { ArrowUp, ArrowDown } from 'lucide-react';

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const rendererRef = useRef<GameRenderer | null>(null);

  const [gameState, setGameState] = useState<GameState>('MENU');
  const [playerName, setPlayerName] = useState<string>(() => getSavedPlayerName());
  const playerNameRef = useRef<string>(playerName);
  playerNameRef.current = playerName;

  const [isLeaderboardOpen, setIsLeaderboardOpen] = useState<boolean>(false);
  const [currentEntryId, setCurrentEntryId] = useState<string | null>(null);
  const [leaderboardRank, setLeaderboardRank] = useState<number>(0);

  const [stats, setStats] = useState<GameStats>({
    score: 0,
    highScore: 0,
    distance: 0,
    obstaclesCleared: 0,
    speed: SPEED_CONFIG.BASE_SPEED,
    speedTier: 'Easy',
    startTime: 0,
  });
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isNewHighScore, setIsNewHighScore] = useState<boolean>(false);
  const [prevHighScore, setPrevHighScore] = useState<number>(0);

  // Swipe & Tap tracking
  const pointerStartRef = useRef<{ x: number; y: number; time: number } | null>(null);
  const isCrouchingRef = useRef<boolean>(false);

  // Initialize Game Engine once
  useEffect(() => {
    const engine = new GameEngine();
    engineRef.current = engine;
    setIsMuted(soundManager.getMuted());
    setPrevHighScore(engine.stats.highScore);
    setStats({ ...engine.stats });

    engine.setCallbacks(
      (finalStats) => {
        // Record score to leaderboard
        const currentRunner = playerNameRef.current.trim() || 'Runner';
        const result = addLeaderboardScore(currentRunner, finalStats);
        setLeaderboardRank(result.rank);
        setCurrentEntryId(result.entry.id);

        setGameState('GAME_OVER');
        setStats({ ...finalStats });
        setIsNewHighScore(result.isHighScore || (finalStats.score > prevHighScore && finalStats.score > 0));
        setPrevHighScore(Math.max(prevHighScore, finalStats.score));
      },
      (updatedStats) => {
        setStats({ ...updatedStats });
      }
    );
  }, []);

  // Handle Canvas Setup & 60 FPS Render Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const renderer = new GameRenderer(ctx);
    rendererRef.current = renderer;

    let animId: number;

    const renderLoop = () => {
      const engine = engineRef.current;
      if (engine && renderer) {
        // Update physics & game logic
        const { shakeX, shakeY } = engine.update();

        // Parallax updates
        if (engine.state === 'PLAYING') {
          renderer.updateParallax(engine.stats.speed);
        } else if (engine.state === 'MENU') {
          renderer.updateParallax(1.5);
        }

        // Render Canvas
        renderer.clear();
        ctx.save();

        if (shakeX !== 0 || shakeY !== 0) {
          ctx.translate(shakeX, shakeY);
        }

        renderer.drawBackground();
        renderer.drawObstacles(engine.obstacles);
        renderer.drawPlayer(engine.player);
        renderer.drawParticles(engine.particles);
        renderer.drawFloatingTexts(engine.floatingTexts);

        ctx.restore();
      }

      animId = requestAnimationFrame(renderLoop);
    };

    animId = requestAnimationFrame(renderLoop);

    return () => {
      cancelAnimationFrame(animId);
    };
  }, []);

  // Desktop Keyboard Event Handlers
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't intercept when user is typing in name input
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') {
        return;
      }

      if (['Space', 'ArrowUp', 'ArrowDown', 'KeyW', 'KeyS'].includes(e.code)) {
        e.preventDefault();
      }

      const engine = engineRef.current;
      if (!engine) return;

      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        if (engine.state === 'MENU') {
          handleStartGame();
        } else if (engine.state === 'PLAYING') {
          engine.handleJumpPress();
        }
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        if (engine.state === 'PLAYING') {
          engine.handleCrouchPress();
        }
      } else if (e.code === 'KeyP' || e.code === 'Escape') {
        if (engine.state === 'PLAYING') {
          handlePauseGame();
        } else if (engine.state === 'PAUSED') {
          handleResumeGame();
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') {
        return;
      }

      const engine = engineRef.current;
      if (!engine) return;

      if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        engine.handleCrouchRelease();
      }
    };

    window.addEventListener('keydown', handleKeyDown, { passive: false });
    window.addEventListener('keyup', handleKeyUp, { passive: false });

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [gameState]);

  // Full-Screen Mobile Touch & Gesture Handlers
  const handlePointerDown = (e: React.PointerEvent) => {
    soundManager.unlockAudio();
    // Do not intercept touches on UI overlay buttons, inputs, modals
    const target = e.target as HTMLElement;
    if (
      target.closest('button') ||
      target.closest('input') ||
      target.closest('#touch-controls-layer') ||
      target.closest('#mobile-gamepad') ||
      target.closest('#leaderboard-modal-overlay') ||
      target.closest('#start-menu-overlay') ||
      target.closest('#game-over-overlay') ||
      target.closest('#pause-modal-overlay')
    ) {
      return;
    }

    pointerStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      time: Date.now(),
    };
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    const engine = engineRef.current;
    if (!pointerStartRef.current || !engine || engine.state !== 'PLAYING') {
      pointerStartRef.current = null;
      return;
    }

    const deltaX = e.clientX - pointerStartRef.current.x;
    const deltaY = e.clientY - pointerStartRef.current.y;
    const duration = Date.now() - pointerStartRef.current.time;
    pointerStartRef.current = null;

    // 1. Vertical Swipe gestures (Swipe Up = Jump, Swipe Down = Duck)
    if (Math.abs(deltaY) > 28 && Math.abs(deltaY) > Math.abs(deltaX)) {
      if (deltaY < 0) {
        // Swipe Up -> Jump
        engine.handleJumpPress();
      } else {
        // Swipe Down -> Crouch
        engine.handleCrouchPress();
        setTimeout(() => {
          engineRef.current?.handleCrouchRelease();
        }, 380);
      }
      return;
    }

    // 2. Direct Tap gesture (Tap Right Half = Jump, Tap Left Half = Duck)
    if (Math.abs(deltaX) < 30 && Math.abs(deltaY) < 30 && duration < 400) {
      const screenWidth = window.innerWidth;
      if (e.clientX > screenWidth * 0.45) {
        // Tap right side of screen -> JUMP
        engine.handleJumpPress();
      } else {
        // Tap left side of screen -> DUCK
        engine.handleCrouchPress();
        setTimeout(() => {
          engineRef.current?.handleCrouchRelease();
        }, 360);
      }
    }
  };

  // Actions
  const handleStartGame = useCallback(() => {
    soundManager.unlockAudio();
    if (!engineRef.current) return;
    setPrevHighScore(engineRef.current.stats.highScore);
    setIsNewHighScore(false);
    setIsLeaderboardOpen(false);
    engineRef.current.startGame();
    setGameState('PLAYING');
  }, []);

  const handlePauseGame = useCallback(() => {
    if (!engineRef.current) return;
    engineRef.current.pauseGame();
    setGameState('PAUSED');
  }, []);

  const handleResumeGame = useCallback(() => {
    soundManager.unlockAudio();
    if (!engineRef.current) return;
    engineRef.current.resumeGame();
    setGameState('PLAYING');
  }, []);

  const handleToggleMute = useCallback(() => {
    const muted = soundManager.toggleMute();
    setIsMuted(muted);
  }, []);

  const handleMainMenu = useCallback(() => {
    if (!engineRef.current) return;
    engineRef.current.state = 'MENU';
    soundManager.stopMusic();
    setGameState('MENU');
    setStats({ ...engineRef.current.stats });
  }, []);

  // Bottom Mobile Gamepad Action Handlers
  const handlePadJump = (e?: React.SyntheticEvent) => {
    if (e) e.preventDefault();
    soundManager.unlockAudio();
    engineRef.current?.handleJumpPress();
  };

  const handlePadDuckStart = (e?: React.SyntheticEvent) => {
    if (e) e.preventDefault();
    soundManager.unlockAudio();
    isCrouchingRef.current = true;
    engineRef.current?.handleCrouchPress();
  };

  const handlePadDuckEnd = (e?: React.SyntheticEvent) => {
    if (e) e.preventDefault();
    isCrouchingRef.current = false;
    engineRef.current?.handleCrouchRelease();
  };

  return (
    <main
      id="game-app-container"
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      className="relative w-full min-h-[100dvh] h-[100dvh] bg-slate-950 flex flex-col items-center justify-between sm:justify-center overflow-hidden select-none touch-none"
    >
      {/* Top Banner on Mobile */}
      <div className="w-full py-1.5 px-3 bg-slate-900/90 border-b border-slate-800 text-center text-xs text-slate-300 font-bold flex items-center justify-between sm:hidden shrink-0">
        <span className="text-amber-400 font-extrabold tracking-wide uppercase">Khel Khatam 2D</span>
        <button
          type="button"
          onClick={() => setIsLeaderboardOpen(true)}
          className="text-xs text-yellow-300 underline font-semibold cursor-pointer"
        >
          Leaderboard
        </button>
      </div>

      {/* 2:1 Game Stage Container */}
      <div
        ref={containerRef}
        id="game-stage"
        className="relative w-full max-w-[1100px] aspect-[2/1] bg-sky-300 shadow-2xl overflow-hidden sm:rounded-2xl border-0 sm:border-4 border-amber-900/20 shrink-0 my-auto"
      >
        {/* The 2D Canvas */}
        <canvas
          ref={canvasRef}
          id="runner-canvas"
          width={CANVAS_WIDTH}
          height={CANVAS_HEIGHT}
          className="w-full h-full block object-contain select-none touch-none"
        />

        {/* In-Game HUD (During active play or pause) */}
        {(gameState === 'PLAYING' || gameState === 'PAUSED') && (
          <GameHUD
            stats={stats}
            playerName={playerName}
            isMuted={isMuted}
            onToggleMute={handleToggleMute}
            onPause={handlePauseGame}
          />
        )}

        {/* On-screen floating touch controls (visible in landscape / full canvas) */}
        {gameState === 'PLAYING' && (
          <div className="hidden landscape:block sm:block">
            <TouchControls
              onJump={() => engineRef.current?.handleJumpPress()}
              onCrouchStart={() => engineRef.current?.handleCrouchPress()}
              onCrouchEnd={() => engineRef.current?.handleCrouchRelease()}
            />
          </div>
        )}
      </div>

      {/* Dedicated Mobile Controller Deck (Prominently displayed in portrait mode on phones) */}
      {gameState === 'PLAYING' && (
        <nav
          id="mobile-gamepad"
          aria-label="Mobile Game Controls"
          className="w-full max-w-md px-4 py-2.5 sm:hidden landscape:hidden shrink-0 flex flex-col gap-2 bg-slate-900 border-t border-slate-800 z-30"
        >
          {/* Quick Helper Tips */}
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 px-1">
            <span>Runner: <strong className="text-amber-400">{playerName || 'Runner'}</strong></span>
            <span>Tap Right: <strong className="text-orange-400">JUMP</strong></span>
          </div>

          <div className="flex items-center justify-between gap-3 w-full">
            {/* DUCK Touchpad */}
            <button
              id="mobile-pad-duck"
              type="button"
              onPointerDown={handlePadDuckStart}
              onPointerUp={handlePadDuckEnd}
              onPointerCancel={handlePadDuckEnd}
              onPointerLeave={handlePadDuckEnd}
              onTouchStart={handlePadDuckStart}
              onTouchEnd={handlePadDuckEnd}
              className="flex-1 py-4 bg-blue-600 active:bg-blue-700 text-white rounded-2xl flex flex-col items-center justify-center gap-1 shadow-lg shadow-blue-950/50 active:scale-95 border-2 border-blue-400 touch-none select-none"
              aria-label="Duck / Crouch"
            >
              <ArrowDown className="w-8 h-8 stroke-[3.5] pointer-events-none" />
              <span className="text-sm font-black tracking-wider uppercase pointer-events-none">
                DUCK (HOLD)
              </span>
              <span className="text-[10px] text-blue-200 font-semibold pointer-events-none">
                Slide under barriers
              </span>
            </button>

            {/* JUMP Touchpad */}
            <button
              id="mobile-pad-jump"
              type="button"
              onPointerDown={handlePadJump}
              onTouchStart={handlePadJump}
              className="flex-1 py-4 bg-gradient-to-b from-amber-500 to-orange-500 active:from-amber-600 active:to-orange-600 text-white rounded-2xl flex flex-col items-center justify-center gap-1 shadow-lg shadow-orange-950/50 active:scale-95 border-2 border-amber-300 touch-none select-none"
              aria-label="Jump"
            >
              <ArrowUp className="w-8 h-8 stroke-[3.5] pointer-events-none" />
              <span className="text-sm font-black tracking-wider uppercase pointer-events-none">
                JUMP (TAP)
              </span>
              <span className="text-[10px] text-amber-100 font-semibold pointer-events-none">
                Leap over obstacles
              </span>
            </button>
          </div>
        </nav>
      )}

      {/* Full-Screen Overlays (Rendered at Root level so never clipped by 195px mobile stage!) */}
      {/* 1. Start Menu Overlay */}
      {gameState === 'MENU' && (
        <StartMenu
          highScore={stats.highScore}
          playerName={playerName}
          isMuted={isMuted}
          onPlayerNameChange={(name) => {
            setPlayerName(name);
            savePlayerName(name);
          }}
          onToggleMute={handleToggleMute}
          onStart={handleStartGame}
          onOpenLeaderboard={() => setIsLeaderboardOpen(true)}
        />
      )}

      {/* 2. Pause Modal */}
      {gameState === 'PAUSED' && (
        <PauseModal
          onResume={handleResumeGame}
          onRestart={handleStartGame}
          onMainMenu={handleMainMenu}
          onViewLeaderboard={() => setIsLeaderboardOpen(true)}
        />
      )}

      {/* 3. Game Over Modal */}
      {gameState === 'GAME_OVER' && (
        <GameOverModal
          stats={stats}
          playerName={playerName}
          leaderboardRank={leaderboardRank}
          isNewHighScore={isNewHighScore}
          onPlayAgain={handleStartGame}
          onMainMenu={handleMainMenu}
          onViewLeaderboard={() => setIsLeaderboardOpen(true)}
        />
      )}

      {/* 4. Full Leaderboard Modal */}
      {isLeaderboardOpen && (
        <LeaderboardModal
          onClose={() => setIsLeaderboardOpen(false)}
          onStartGame={gameState === 'MENU' || gameState === 'GAME_OVER' ? handleStartGame : undefined}
          currentEntryId={currentEntryId}
        />
      )}
    </main>
  );
}
