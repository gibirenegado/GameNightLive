import React, { useEffect, useRef, useState } from 'react';
import { Clock } from 'lucide-react';
import { soundEngine } from '../utils/sound';

interface CountdownBadgeProps {
  timerEndsAt: number | null;
  playTicks?: boolean;
  label?: string;
}

export const CountdownBadge: React.FC<CountdownBadgeProps> = ({
  timerEndsAt,
  playTicks = false,
  label,
}) => {
  const [secondsLeft, setSecondsLeft] = useState<number>(0);
  const lastTickSecRef = useRef<number | null>(null);

  useEffect(() => {
    if (!timerEndsAt) {
      setSecondsLeft(0);
      lastTickSecRef.current = null;
      return;
    }

    const update = () => {
      const rem = Math.max(0, Math.ceil((timerEndsAt - Date.now()) / 1000));
      setSecondsLeft(rem);
      if (playTicks && rem > 0 && rem <= 5 && lastTickSecRef.current !== rem) {
        lastTickSecRef.current = rem;
        soundEngine.play('tick');
      }
    };

    update();
    const id = window.setInterval(update, 120);
    return () => window.clearInterval(id);
  }, [timerEndsAt, playTicks]);

  if (!timerEndsAt || secondsLeft <= 0) return null;

  const urgent = secondsLeft <= 5;

  return (
    <div
      className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 font-mono-num text-base font-bold transition-colors ${
        urgent
          ? 'border-rose-500 bg-rose-500/20 text-rose-300'
          : 'border-amber-400/50 bg-amber-400/15 text-amber-300'
      }`}
    >
      <Clock className="h-4 w-4" />
      {label && <span className="font-sans text-xs font-medium opacity-80">{label}</span>}
      <span>{secondsLeft}s</span>
    </div>
  );
};
