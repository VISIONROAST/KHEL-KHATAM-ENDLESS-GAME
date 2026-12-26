import React from 'react';
import { Play, RotateCcw, Home, Trophy } from 'lucide-react';
import { soundManager } from '../audio/soundManager';

interface PauseModalProps {
  onResume: () => void;
  onRestart: () => void;
  onMainMenu: () => void;
  onViewLeaderboard: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  onResume,
  onRestart,
  onMainMenu,
  onViewLeaderboard,
}) => {
  const handleResume = () => {
    soundManager.unlockAudio();
    onResume();
  };

  const handleRestart = () => {
    soundManager.unlockAudio();
    onRestart();
  };

  return (
    <div
      id="pause-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-150"
    >
      <div
        id="pause-modal-card"
        className="w-full max-w-sm bg-white border border-slate-200 rounded-2xl shadow-2xl p-5 sm:p-6 text-center text-slate-800 space-y-4 max-h-[92vh] overflow-y-auto my-auto"
      >
        <div>
          <h3 className="text-2xl font-black uppercase text-slate-900 tracking-wide font-['Plus_Jakarta_Sans',sans-serif]">
            Game Paused
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">Take a breath, then jump right back in!</p>
        </div>

        <div className="space-y-2.5">
          <button
            id="resume-btn"
            type="button"
            onClick={handleResume}
            className="w-full py-3.5 px-4 bg-emerald-600 hover:bg-emerald-500 active:scale-[0.98] text-white font-extrabold text-base rounded-xl shadow-md shadow-emerald-700/25 flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <Play className="w-5 h-5 fill-current" />
            <span>RESUME</span>
          </button>

          <button
            id="pause-leaderboard-btn"
            type="button"
            onClick={onViewLeaderboard}
            className="w-full py-2.5 px-4 bg-amber-500 hover:bg-amber-600 active:scale-[0.98] text-white font-bold text-sm rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Trophy className="w-4 h-4 text-yellow-200" />
            <span>View Leaderboard</span>
          </button>

          <button
            id="pause-restart-btn"
            type="button"
            onClick={handleRestart}
            className="w-full py-2.5 px-4 bg-slate-100 hover:bg-slate-200 active:scale-[0.98] text-slate-700 font-bold text-sm rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Restart Run</span>
          </button>

          <button
            id="pause-main-menu-btn"
            type="button"
            onClick={onMainMenu}
            className="w-full py-2.5 px-4 text-slate-500 hover:text-slate-700 hover:bg-slate-50 font-semibold text-sm rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>Quit to Menu</span>
          </button>
        </div>
      </div>
    </div>
  );
};
