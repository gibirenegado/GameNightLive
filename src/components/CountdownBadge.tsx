import React, { useEffect, useRef, useState } from 'react';
import { Clock } from 'lucide-react';
import { soundEngine } from '../utils/sound';

interface CountdownBadgeProps {
  timerEndsAt: number | null;
  pausedSecondsLeft?: number | null;
  playTicks?: boolean;
  urgentThresholdSec?: number;
  label?: string;
}

function formatCountdown(sec: number): string {
  if (sec >= 60) {
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    return `${mins}:${String(rem).padStart(2, '0')}`;
  }
  return `${sec}s`;
}

export const CountdownBadge: React.FC<CountdownBadgeProps> = ({
  timerEndsAt,
  pausedSecondsLeft = null,
  playTicks = false,
  urgentThresholdSec = 5,
  label,
}) => {
  const [secondsLeft, setSecondsLeft] = useState<number>(0);
  const lastTickSecRef = useRef<number | null>(null);
  const isPaused = typeof pausedSecondsLeft === 'number' && pausedSecondsLeft > 0;

  useEffect(() => {
    if (isPaused) {
      setSecondsLeft(pausedSecondsLeft!);
      lastTickSecRef.current = null;
      return;
    }
    if (!timerEndsAt) {
      setSecondsLeft(0);
      lastTickSecRef.current = null;
      return;
    }

    const update = () => {
      const rem = Math.max(0, Math.ceil((timerEndsAt - Date.now()) / 1000));
      setSecondsLeft(rem);
      if (playTicks && rem > 0 && rem <= urgentThresholdSec && lastTickSecRef.current !== rem) {
        lastTickSecRef.current = rem;
        soundEngine.play('tick');
      }
    };

    update();
    const id = window.setInterval(update, 120);
    return () => window.clearInterval(id);
  }, [timerEndsAt, isPaused, pausedSecondsLeft, playTicks, urgentThresholdSec]);

  if ((!timerEndsAt && !isPaused) || secondsLeft <= 0) return null;

  const urgent = !isPaused && secondsLeft <= urgentThresholdSec;

  return (
    <div
      className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 font-mono-num text-base font-bold transition-colors ${
        isPaused
          ? 'border-sky-400/50 bg-sky-500/15 text-sky-200'
          : urgent
            ? 'border-rose-500 bg-rose-500/20 text-rose-300'
            : 'border-amber-400/50 bg-amber-400/15 text-amber-300'
      }`}
    >
      <Clock className="h-4 w-4" />
      {label && <span className="font-sans text-xs font-medium opacity-80">{label}</span>}
      <span>{isPaused ? `Paused ${formatCountdown(secondsLeft)}` : formatCountdown(secondsLeft)}</span>
    </div>
  );
};
