import React, { useState } from 'react';
import { ArrowUp, ArrowDown } from 'lucide-react';
import { soundManager } from '../audio/soundManager';

interface TouchControlsProps {
  onJump: () => void;
  onCrouchStart: () => void;
  onCrouchEnd: () => void;
}

export const TouchControls: React.FC<TouchControlsProps> = ({
  onJump,
  onCrouchStart,
  onCrouchEnd,
}) => {
  const [isDucking, setIsDucking] = useState(false);
  const [isJumping, setIsJumping] = useState(false);

  const handleDuckStart = (e: React.PointerEvent) => {
    // Release pointer capture or handle directly without passive event interference
    soundManager.unlockAudio();
    setIsDucking(true);
    onCrouchStart();
  };

  const handleDuckEnd = (e: React.PointerEvent) => {
    setIsDucking(false);
    onCrouchEnd();
  };

  const handleJumpPress = (e: React.PointerEvent) => {
    soundManager.unlockAudio();
    setIsJumping(true);
    onJump();
    setTimeout(() => setIsJumping(false), 200);
  };

  return (
    <div 
      id="touch-controls-layer"
      className="absolute bottom-3 left-0 right-0 px-4 sm:px-8 flex items-center justify-between pointer-events-none z-30 select-none"
    >
      {/* Left: DUCK Button (Hold or tap to slide under hurdles) */}
      <div className="pointer-events-auto">
        <button
          id="touch-duck-button"
          type="button"
          onPointerDown={handleDuckStart}
          onPointerUp={handleDuckEnd}
          onPointerCancel={handleDuckEnd}
          onPointerLeave={handleDuckEnd}
          className={`w-20 h-20 sm:w-24 sm:h-24 rounded-2xl flex flex-col items-center justify-center shadow-2xl transition-all duration-75 cursor-pointer touch-none select-none border-3 ${
            isDucking 
              ? 'bg-blue-700 border-blue-200 scale-90 shadow-inner' 
              : 'bg-blue-600/95 active:bg-blue-700 border-blue-300 active:scale-95 shadow-blue-950/40'
          } text-white`}
          aria-label="Duck / Crouch"
        >
          <ArrowDown className="w-8 h-8 sm:w-10 sm:h-10 stroke-[3.5] drop-shadow-sm pointer-events-none" />
          <span className="text-xs sm:text-sm font-black tracking-wider uppercase mt-1 drop-shadow pointer-events-none">
            DUCK
          </span>
          <span className="text-[9px] font-bold text-blue-200 uppercase tracking-tighter opacity-80 pointer-events-none">
            {isDucking ? 'HOLDING' : 'HOLD'}
          </span>
        </button>
      </div>

      {/* Right: JUMP Button */}
      <div className="pointer-events-auto">
        <button
          id="touch-jump-button"
          type="button"
          onPointerDown={handleJumpPress}
          className={`w-20 h-20 sm:w-24 sm:h-24 rounded-2xl flex flex-col items-center justify-center shadow-2xl transition-all duration-75 cursor-pointer touch-none select-none border-3 ${
            isJumping 
              ? 'bg-amber-600 border-amber-200 scale-90 shadow-inner' 
              : 'bg-gradient-to-b from-amber-500 to-orange-500 active:from-amber-600 active:to-orange-600 border-amber-200 active:scale-95 shadow-orange-950/40'
          } text-white`}
          aria-label="Jump"
        >
          <ArrowUp className="w-8 h-8 sm:w-10 sm:h-10 stroke-[3.5] drop-shadow-sm pointer-events-none" />
          <span className="text-xs sm:text-sm font-black tracking-wider uppercase mt-1 drop-shadow pointer-events-none">
            JUMP
          </span>
          <span className="text-[9px] font-bold text-amber-100 uppercase tracking-tighter opacity-80 pointer-events-none">
            TAP / SWIPE
          </span>
        </button>
      </div>
    </div>
  );
};
