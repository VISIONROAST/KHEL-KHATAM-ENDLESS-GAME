import React from 'react';
import { Trophy, Medal, X, Play, RotateCcw, Flame } from 'lucide-react';
import { LeaderboardEntry } from '../types/game';
import { getLeaderboard, resetLeaderboardToDefaults } from '../game/leaderboard';

interface LeaderboardModalProps {
  onClose: () => void;
  onStartGame?: () => void;
  currentEntryId?: string | null;
}

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({
  onClose,
  onStartGame,
  currentEntryId,
}) => {
  const [entries, setEntries] = React.useState<LeaderboardEntry[]>(() => getLeaderboard());

  const handleReset = () => {
    if (window.confirm('Reset leaderboard to default champions?')) {
      const resetEntries = resetLeaderboardToDefaults();
      setEntries([...resetEntries]);
    }
  };

  const getRankBadge = (rank: number) => {
    if (rank === 1) {
      return (
        <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-amber-400 text-amber-950 font-black text-sm shadow-xs border border-amber-300">
          🥇
        </span>
      );
    }
    if (rank === 2) {
      return (
        <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-slate-300 text-slate-800 font-black text-sm shadow-xs border border-slate-200">
          🥈
        </span>
      );
    }
    if (rank === 3) {
      return (
        <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-amber-700 text-amber-100 font-black text-sm shadow-xs border border-amber-600">
          🥉
        </span>
      );
    }
    return (
      <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-slate-100 text-slate-600 font-bold text-xs">
        #{rank}
      </span>
    );
  };

  return (
    <div
      id="leaderboard-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-150"
    >
      <div
        id="leaderboard-modal-card"
        className="w-full max-w-lg bg-white border-2 border-amber-300/80 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] text-slate-800"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 px-5 py-4 text-white relative shrink-0 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/20 rounded-xl backdrop-blur-xs">
              <Trophy className="w-6 h-6 text-yellow-200" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight font-['Plus_Jakarta_Sans',sans-serif]">
                Leaderboard
              </h2>
              <p className="text-xs text-amber-100 font-semibold">
                Top Runners & Highest Scores
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full bg-white/20 hover:bg-white/30 text-white transition-colors cursor-pointer"
            aria-label="Close leaderboard"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Leaderboard Table */}
        <div className="p-3 sm:p-5 overflow-y-auto flex-1 space-y-2">
          {entries.length === 0 ? (
            <div className="py-12 text-center text-slate-500 text-sm">
              No runs recorded yet. Be the first champion!
            </div>
          ) : (
            <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden bg-slate-50/50">
              {entries.map((entry, idx) => {
                const rank = idx + 1;
                const isSelected = entry.id === currentEntryId || entry.isCurrent;

                return (
                  <div
                    key={entry.id || idx}
                    className={`flex items-center justify-between p-2.5 sm:p-3 transition-colors ${
                      isSelected
                        ? 'bg-amber-100/90 border-l-4 border-l-amber-500 font-bold'
                        : rank <= 3
                        ? 'bg-amber-50/40 hover:bg-amber-50'
                        : 'bg-white hover:bg-slate-50'
                    }`}
                  >
                    {/* Rank & Name */}
                    <div className="flex items-center gap-2.5 min-w-0">
                      {getRankBadge(rank)}
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-extrabold text-sm sm:text-base text-slate-900 truncate">
                            {entry.name}
                          </span>
                          {isSelected && (
                            <span className="px-1.5 py-0.5 text-[10px] font-black uppercase tracking-wider bg-orange-600 text-white rounded-sm shrink-0">
                              YOU
                            </span>
                          )}
                          {rank === 1 && (
                            <Flame className="w-4 h-4 text-orange-500 shrink-0 fill-orange-500" />
                          )}
                        </div>
                        <div className="text-[11px] text-slate-500 flex items-center gap-2">
                          <span>{entry.obstaclesCleared} hurdles</span>
                          <span>•</span>
                          <span>{entry.distance}m</span>
                          <span>•</span>
                          <span className="text-slate-400">{entry.date}</span>
                        </div>
                      </div>
                    </div>

                    {/* Score */}
                    <div className="text-right shrink-0 pl-2">
                      <span className="font-mono text-base sm:text-xl font-black text-slate-950 block">
                        {entry.score.toLocaleString()}
                      </span>
                      <span className="text-[10px] font-bold text-amber-700 uppercase">
                        PTS
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Quick Stats Helper */}
          <div className="pt-2 flex items-center justify-between text-xs text-slate-500 px-1">
            <span>Score increases by survival time + 10 pts per cleared hurdle</span>
            <button
              type="button"
              onClick={handleReset}
              className="text-slate-400 hover:text-slate-600 underline text-[11px] cursor-pointer"
            >
              Reset scores
            </button>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-3 sm:p-4 bg-slate-50 border-t border-slate-200 shrink-0 flex items-center gap-2.5">
          {onStartGame && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onStartGame();
              }}
              className="flex-1 py-3 px-4 bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-500 hover:to-green-500 active:scale-[0.98] text-white font-black text-base rounded-xl shadow-md shadow-emerald-700/25 flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>START RUN</span>
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            className={`py-3 px-5 bg-slate-200 hover:bg-slate-300 active:scale-[0.98] text-slate-800 font-bold text-base rounded-xl transition-all cursor-pointer ${
              !onStartGame ? 'w-full' : ''
            }`}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
