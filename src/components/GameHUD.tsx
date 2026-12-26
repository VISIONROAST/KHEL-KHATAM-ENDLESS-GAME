import React from 'react';
import { Trophy, Volume2, VolumeX, Pause, Zap, User } from 'lucide-react';
import { GameStats } from '../types/game';

interface GameHUDProps {
  stats: GameStats;
  playerName: string;
  isMuted: boolean;
  onToggleMute: () => void;
  onPause: () => void;
}

export const GameHUD: React.FC<GameHUDProps> = ({
  stats,
  playerName,
  isMuted,
  onToggleMute,
  onPause,
}) => {
  const getSpeedTierBadge = () => {
    switch (stats.speedTier) {
      case 'Easy':
        return 'bg-emerald-100 text-emerald-800 border-emerald-300';
      case 'Medium':
        return 'bg-amber-100 text-amber-800 border-amber-300';
      case 'Fast':
        return 'bg-orange-100 text-orange-800 border-orange-300';
      case 'Very Fast':
        return 'bg-red-100 text-red-800 border-red-300 animate-pulse';
      default:
        return 'bg-slate-100 text-slate-800 border-slate-300';
    }
  };

  return (
    <div
      id="game-hud"
      className="absolute top-0 left-0 right-0 p-2 sm:p-4 flex items-center justify-between pointer-events-none z-20 select-none"
    >
      {/* Left: Score & Runner Name & High Score */}
      <div className="flex flex-col gap-1 pointer-events-auto">
        <div
          id="hud-score-card"
          className="flex items-baseline gap-2 px-3 sm:px-4 py-1 sm:py-1.5 bg-white/95 border border-slate-200/90 rounded-xl shadow-md text-slate-900"
        >
          <span className="text-[11px] sm:text-xs font-black text-slate-500 tracking-wider uppercase">
            Score
          </span>
          <span
            id="hud-score-value"
            className="text-lg sm:text-2xl font-black text-slate-950 font-mono"
          >
            {stats.score.toLocaleString()}
          </span>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <div
            id="hud-runner-badge"
            className="flex items-center gap-1 px-2.5 py-0.5 bg-slate-900/80 backdrop-blur-xs text-white rounded-lg text-[10px] sm:text-xs font-bold"
          >
            <User className="w-3 h-3 text-amber-400 shrink-0" />
            <span className="truncate max-w-[90px] sm:max-w-[140px]">{playerName || 'Runner'}</span>
          </div>

          <div
            id="hud-highscore-card"
            className="flex items-center gap-1 px-2 py-0.5 bg-amber-50/90 border border-amber-200/80 rounded-lg text-amber-900 text-[10px] sm:text-xs font-bold shadow-xs"
          >
            <Trophy className="w-3 h-3 text-amber-600 shrink-0" />
            <span>BEST: {stats.highScore.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* Center: Speed Tier Badge */}
      <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-black uppercase tracking-wider bg-white/90 shadow-xs pointer-events-auto">
        <Zap className="w-3.5 h-3.5 text-orange-500" />
        <span className={getSpeedTierBadge() + ' px-2 py-0.5 rounded-full border'}>
          {stats.speedTier}
        </span>
      </div>

      {/* Right: Audio and Pause controls */}
      <div className="flex items-center gap-1.5 sm:gap-2 pointer-events-auto">
        <button
          id="hud-mute-btn"
          type="button"
          onClick={onToggleMute}
          className="p-1.5 sm:p-2 bg-white/90 hover:bg-white active:scale-95 border border-slate-200 text-slate-700 rounded-xl shadow-md transition-all cursor-pointer"
          title={isMuted ? 'Unmute' : 'Mute'}
          aria-label={isMuted ? 'Unmute' : 'Mute'}
        >
          {isMuted ? <VolumeX className="w-4 h-4 text-red-500" /> : <Volume2 className="w-4 h-4" />}
        </button>

        <button
          id="hud-pause-btn"
          type="button"
          onClick={onPause}
          className="p-1.5 sm:p-2 bg-white/90 hover:bg-white active:scale-95 border border-slate-200 text-slate-700 rounded-xl shadow-md transition-all cursor-pointer"
          title="Pause Game"
          aria-label="Pause Game"
        >
          <Pause className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
