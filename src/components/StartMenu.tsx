import React, { useState } from 'react';
import { Play, Volume2, VolumeX, Trophy, User, Smartphone, Keyboard, ShieldAlert } from 'lucide-react';
import { soundManager } from '../audio/soundManager';
import { savePlayerName } from '../game/leaderboard';

interface StartMenuProps {
  highScore: number;
  playerName: string;
  isMuted: boolean;
  onPlayerNameChange: (name: string) => void;
  onToggleMute: () => void;
  onStart: () => void;
  onOpenLeaderboard: () => void;
}

export const StartMenu: React.FC<StartMenuProps> = ({
  highScore,
  playerName,
  isMuted,
  onPlayerNameChange,
  onToggleMute,
  onStart,
  onOpenLeaderboard,
}) => {
  const [nameInput, setNameInput] = useState<string>(playerName);
  const [errorMsg, setErrorMsg] = useState<string>('');

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setNameInput(val);
    if (val.trim()) {
      setErrorMsg('');
      onPlayerNameChange(val.trim());
      savePlayerName(val.trim());
    }
  };

  const handleStart = (e?: React.SyntheticEvent) => {
    if (e) {
      e.preventDefault();
    }
    soundManager.unlockAudio();

    const clean = nameInput.trim();
    if (!clean) {
      setErrorMsg('Please enter your name to start running!');
      return;
    }

    onPlayerNameChange(clean);
    savePlayerName(clean);
    onStart();
  };

  return (
    <div
      id="start-menu-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-150"
    >
      <div
        id="start-menu-card"
        className="w-full max-w-md bg-white border-2 border-amber-300/80 rounded-2xl shadow-2xl overflow-hidden text-slate-800 text-center max-h-[94vh] flex flex-col my-auto"
      >
        {/* Top Header Banner */}
        <div className="bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 px-5 py-4 sm:py-5 text-white relative shrink-0">
          <button
            id="start-menu-mute-btn"
            type="button"
            onClick={onToggleMute}
            className="absolute top-3 right-3 sm:top-4 sm:right-4 p-2 rounded-full bg-white/20 hover:bg-white/30 text-white transition-colors cursor-pointer"
            title={isMuted ? 'Unmute Audio' : 'Mute Audio'}
            aria-label={isMuted ? 'Unmute Audio' : 'Mute Audio'}
          >
            {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
          </button>

          <h1
            id="game-title"
            className="text-3xl sm:text-4xl font-black tracking-tight drop-shadow-sm uppercase font-['Plus_Jakarta_Sans',sans-serif]"
          >
            Khel Khatam
          </h1>
          <p
            id="game-subtitle"
            className="mt-0.5 text-xs sm:text-sm font-semibold text-amber-100 tracking-wide"
          >
            Endless 2D Runner • Jump & Duck!
          </p>
        </div>

        {/* Content Body */}
        <form onSubmit={handleStart} className="p-4 sm:p-6 space-y-4 overflow-y-auto flex-1 text-left">
          {/* High Score & Leaderboard Link */}
          <div className="flex items-center justify-between gap-2">
            <div
              id="start-high-score"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 border border-amber-200 rounded-full text-amber-900 font-bold text-xs sm:text-sm"
            >
              <Trophy className="w-4 h-4 text-amber-600 shrink-0" />
              <span>BEST: {highScore.toLocaleString()}</span>
            </div>

            <button
              id="start-leaderboard-btn"
              type="button"
              onClick={onOpenLeaderboard}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-white rounded-full font-bold text-xs sm:text-sm shadow-xs transition-colors cursor-pointer"
            >
              <Trophy className="w-3.5 h-3.5 text-yellow-200" />
              <span>LEADERBOARD</span>
            </button>
          </div>

          {/* Player Name Input Field - Essential Requirement */}
          <div className="bg-amber-50/70 border-2 border-amber-200 rounded-xl p-3.5 sm:p-4 space-y-2">
            <label
              htmlFor="player-name-input"
              className="block text-xs sm:text-sm font-black text-amber-950 uppercase tracking-wide flex items-center gap-1.5"
            >
              <User className="w-4 h-4 text-amber-700" />
              <span>Enter Your Name to Run</span>
            </label>

            <div className="relative">
              <input
                id="player-name-input"
                type="text"
                maxLength={20}
                value={nameInput}
                onChange={handleNameChange}
                placeholder="e.g. Rahul, Alex, Simran..."
                className={`w-full px-3.5 py-2.5 sm:py-3 bg-white border-2 ${
                  errorMsg ? 'border-red-500 ring-2 ring-red-200' : 'border-amber-300 focus:border-orange-500'
                } rounded-xl font-bold text-slate-800 text-base sm:text-lg outline-none transition-all placeholder:text-slate-400 placeholder:font-normal`}
                autoFocus
              />
            </div>

            {errorMsg ? (
              <p className="text-xs font-bold text-red-600 flex items-center gap-1">
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>{errorMsg}</span>
              </p>
            ) : (
              <p className="text-[11px] text-amber-800/80 font-medium">
                Your score will be posted to the Leaderboard under this name!
              </p>
            )}
          </div>

          {/* Clean Controls Guide */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 sm:p-3.5 text-xs sm:text-sm space-y-2">
            <div className="flex items-start gap-2.5">
              <div className="p-1.5 bg-white border border-slate-200 rounded-lg shrink-0 text-slate-700">
                <Smartphone className="w-4 h-4 text-orange-600" />
              </div>
              <div className="text-xs">
                <p className="font-bold text-slate-800">Phone Touch Controls</p>
                <p className="text-slate-600 mt-0.5">
                  <span className="font-bold text-orange-600">TAP RIGHT / SWIPE UP</span> = JUMP
                </p>
                <p className="text-slate-600">
                  <span className="font-bold text-blue-600">TAP LEFT / SWIPE DOWN</span> = DUCK
                </p>
                <p className="text-slate-500 text-[11px] mt-0.5">
                  Plus on-screen JUMP & DUCK pads at bottom!
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5 pt-2 border-t border-slate-200">
              <div className="p-1.5 bg-white border border-slate-200 rounded-lg shrink-0 text-slate-700">
                <Keyboard className="w-4 h-4 text-slate-700" />
              </div>
              <div className="text-xs">
                <p className="font-bold text-slate-800">Desktop Keys</p>
                <p className="text-slate-600 mt-0.5">
                  <span className="font-bold text-orange-600">SPACE</span> or <span className="font-bold text-orange-600">↑</span> = Jump • <span className="font-bold text-blue-600">↓</span> = Duck
                </p>
              </div>
            </div>
          </div>

          {/* Big PLAY Button */}
          <button
            id="play-button"
            type="submit"
            className="w-full py-3.5 sm:py-4 px-6 bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-500 hover:to-green-500 active:scale-[0.98] text-white font-black text-xl rounded-xl shadow-lg shadow-emerald-700/30 flex items-center justify-center gap-3 transition-all cursor-pointer"
          >
            <Play className="w-6 h-6 fill-current" />
            <span>START GAME</span>
          </button>

          <p className="text-[11px] sm:text-xs text-slate-500 text-center">
            Jump rocks & hurdles • Duck under hanging signs • Hear <span className="font-bold text-amber-700">"Yeahhhh!"</span>
          </p>
        </form>
      </div>
    </div>
  );
};
