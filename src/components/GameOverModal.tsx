import React from 'react';
import { RotateCcw, Home, Trophy, Award, Sparkles, Medal } from 'lucide-react';
import { GameStats } from '../types/game';
import { soundManager } from '../audio/soundManager';

interface GameOverModalProps {
  stats: GameStats;
  playerName: string;
  leaderboardRank: number;
  isNewHighScore: boolean;
  onPlayAgain: () => void;
  onMainMenu: () => void;
  onViewLeaderboard: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  stats,
  playerName,
  leaderboardRank,
  isNewHighScore,
  onPlayAgain,
  onMainMenu,
  onViewLeaderboard,
}) => {
  const handlePlayAgain = () => {
    soundManager.unlockAudio();
    onPlayAgain();
  };

  const getRankMessage = () => {
    if (leaderboardRank === 1) {
      return {
        badge: '🥇 #1 ALL-TIME CHAMPION!',
        color: 'bg-amber-400 text-amber-950 border-amber-300',
        sub: 'You took the top spot on the Leaderboard!',
      };
    }
    if (leaderboardRank <= 3) {
      return {
        badge: `🏆 PODIUM FINISH - RANK #${leaderboardRank}!`,
        color: 'bg-amber-100 text-amber-900 border-amber-300',
        sub: 'Outstanding run! You are in the Top 3!',
      };
    }
    if (leaderboardRank <= 10) {
      return {
        badge: `⭐ TOP 10 - RANK #${leaderboardRank}!`,
        color: 'bg-blue-100 text-blue-900 border-blue-300',
        sub: 'Great performance on the Leaderboard!',
      };
    }
    return {
      badge: `🏃 LEADERBOARD RANK #${leaderboardRank}`,
      color: 'bg-slate-100 text-slate-800 border-slate-300',
      sub: 'Keep practicing to climb the ranks!',
    };
  };

  const rankInfo = getRankMessage();

  return (
    <div
      id="game-over-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-200"
    >
      <div
        id="game-over-card"
        className="w-full max-w-md bg-white border-2 border-red-300 rounded-2xl shadow-2xl overflow-hidden text-slate-800 text-center max-h-[94vh] flex flex-col my-auto"
      >
        {/* Banner */}
        <div className="bg-gradient-to-r from-red-600 via-rose-600 to-red-700 px-5 py-4 sm:py-5 text-white shrink-0">
          <h2
            id="game-over-title"
            className="text-3xl sm:text-4xl font-black tracking-tight uppercase drop-shadow-sm font-['Plus_Jakarta_Sans',sans-serif]"
          >
            KHEL KHATAM!
          </h2>
          <p className="text-xs sm:text-sm font-semibold text-red-100 mt-0.5">
            Runner: <span className="underline font-bold">{playerName || 'Runner'}</span>
          </p>
        </div>

        {/* Score Breakdown */}
        <div className="p-4 sm:p-6 space-y-4 overflow-y-auto flex-1">
          {/* Leaderboard Rank Banner */}
          <div
            id="leaderboard-rank-banner"
            className={`py-2 px-3 border rounded-xl font-black text-xs sm:text-sm flex flex-col items-center justify-center gap-0.5 ${rankInfo.color}`}
          >
            <span>{rankInfo.badge}</span>
            <span className="text-[11px] font-medium opacity-90">{rankInfo.sub}</span>
          </div>

          {isNewHighScore && leaderboardRank !== 1 && (
            <div
              id="new-high-score-banner"
              className="flex items-center justify-center gap-2 py-1.5 px-3 bg-amber-50 text-amber-900 border border-amber-300 rounded-xl font-bold text-xs"
            >
              <Sparkles className="w-4 h-4 text-amber-600 animate-bounce" />
              <span>PERSONAL BEST SCORE!</span>
            </div>
          )}

          {/* Scores Grid */}
          <div className="grid grid-cols-2 gap-2 sm:gap-3">
            {/* Final Score */}
            <div className="p-3 sm:p-4 bg-slate-50 border border-slate-200 rounded-xl text-center">
              <span className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider block">
                Final Score
              </span>
              <span
                id="final-score"
                className="text-2xl sm:text-4xl font-black text-slate-900 block mt-0.5 font-mono"
              >
                {stats.score.toLocaleString()}
              </span>
            </div>

            {/* High Score */}
            <div className="p-3 sm:p-4 bg-amber-50/70 border border-amber-200 rounded-xl text-center">
              <div className="flex items-center justify-center gap-1 text-[10px] sm:text-xs font-bold text-amber-800 uppercase tracking-wider">
                <Trophy className="w-3.5 h-3.5 text-amber-600" />
                <span>Best Run</span>
              </div>
              <span
                id="modal-high-score"
                className="text-2xl sm:text-4xl font-black text-amber-950 block mt-0.5 font-mono"
              >
                {stats.highScore.toLocaleString()}
              </span>
            </div>
          </div>

          {/* Detailed Run Stats */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 grid grid-cols-3 gap-2 text-center text-xs">
            <div>
              <span className="text-[10px] text-slate-500 font-semibold block uppercase">Distance</span>
              <span className="font-extrabold text-slate-800 text-sm mt-0.5 block">{stats.distance}m</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 font-semibold block uppercase">Hurdles</span>
              <span className="font-extrabold text-emerald-600 text-sm mt-0.5 block">{stats.obstaclesCleared}</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 font-semibold block uppercase">Max Speed</span>
              <span className="font-extrabold text-blue-600 text-sm mt-0.5 block">{stats.speedTier}</span>
            </div>
          </div>

          {/* View Leaderboard Button */}
          <button
            type="button"
            onClick={onViewLeaderboard}
            className="w-full py-2.5 px-4 bg-amber-500 hover:bg-amber-600 active:scale-[0.98] text-white font-bold text-sm rounded-xl shadow-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <Trophy className="w-4 h-4 text-yellow-200" />
            <span>VIEW LEADERBOARD RANKINGS</span>
          </button>

          {/* Action Buttons */}
          <div className="space-y-2 pt-1">
            <button
              id="play-again-btn"
              type="button"
              onClick={handlePlayAgain}
              className="w-full py-3.5 px-5 bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-500 hover:to-green-500 active:scale-[0.98] text-white font-black text-lg rounded-xl shadow-lg shadow-emerald-700/25 flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <RotateCcw className="w-5 h-5 stroke-[2.5]" />
              <span>RUN AGAIN</span>
            </button>

            <button
              id="game-over-home-btn"
              type="button"
              onClick={onMainMenu}
              className="w-full py-2.5 px-4 bg-slate-100 hover:bg-slate-200 active:scale-[0.98] text-slate-700 font-bold text-sm rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Home className="w-4 h-4" />
              <span>Main Menu</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
