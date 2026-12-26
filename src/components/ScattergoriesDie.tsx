import React, { useEffect, useState } from 'react';
import {
  SCATTERGORIES_FULL_LETTERS,
  SCATTERGORIES_STANDARD_LETTERS,
} from '../data/scattergoriesCategories';
import type { ScattergoriesLetterPool } from '../types';

interface ScattergoriesDieProps {
  letter: string | null;
  rolling: boolean;
  rollNonce: number;
  letterPool: ScattergoriesLetterPool;
  size?: 'md' | 'lg' | 'xl';
}

export const ScattergoriesDie: React.FC<ScattergoriesDieProps> = ({
  letter,
  rolling,
  rollNonce,
  letterPool,
  size = 'lg',
}) => {
  const pool =
    letterPool === 'full_26'
      ? SCATTERGORIES_FULL_LETTERS
      : SCATTERGORIES_STANDARD_LETTERS;

  const [displayLetter, setDisplayLetter] = useState<string>(letter || '?');
  const [settled, setSettled] = useState(!rolling);

  useEffect(() => {
    if (!rolling) {
      setDisplayLetter(letter || '?');
      setSettled(true);
      return;
    }

    setSettled(false);
    let idx = 0;
    const interval = window.setInterval(() => {
      idx += 1;
      const randomLetter = pool[Math.floor(Math.random() * pool.length)];
      setDisplayLetter(randomLetter);
      if (idx > 26) {
        window.clearInterval(interval);
        setDisplayLetter(letter || '?');
        setSettled(true);
      }
    }, 75);

    const stopTimer = window.setTimeout(() => {
      window.clearInterval(interval);
      setDisplayLetter(letter || '?');
      setSettled(true);
    }, 2050);

    return () => {
      window.clearInterval(interval);
      window.clearTimeout(stopTimer);
    };
  }, [rolling, rollNonce, letter, pool]);

  const dimClass =
    size === 'xl'
      ? 'h-64 w-64 sm:h-80 sm:w-80'
      : size === 'md'
        ? 'h-32 w-32 sm:h-40 sm:w-40'
        : 'h-48 w-48 sm:h-60 sm:w-60';

  const fontSizeClass =
    size === 'xl'
      ? 'text-7xl sm:text-8xl'
      : size === 'md'
        ? 'text-4xl sm:text-5xl'
        : 'text-6xl sm:text-7xl';

  return (
    <div className={`relative mx-auto flex items-center justify-center ${dimClass}`}>
      {/* Tabletop drop shadow */}
      <div
        className={`absolute -bottom-3 h-7 w-4/5 rounded-full bg-black/55 blur-md transition-transform duration-300 ${
          rolling && !settled ? 'scale-75 opacity-60' : 'scale-100 opacity-90'
        }`}
        aria-hidden="true"
      />

      {/* Giant 20-Sided Icosahedral Die */}
      <div
        key={rollNonce}
        className={`relative h-full w-full transition-transform duration-500 ease-out will-change-transform ${
          rolling && !settled ? 'animate-spin' : 'scale-100'
        }`}
        style={{
          animationDuration: rolling && !settled ? '0.68s' : undefined,
        }}
      >
        <svg
          viewBox="0 0 200 200"
          className="h-full w-full drop-shadow-[0_18px_32px_rgba(0,0,0,0.65)]"
          role="img"
          aria-label={`Scattergories letter die showing ${displayLetter}`}
        >
          <defs>
            <linearGradient id="d20Body" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#263147" />
              <stop offset="45%" stopColor="#141B2D" />
              <stop offset="100%" stopColor="#090D18" />
            </linearGradient>
            <linearGradient id="d20TopFacet" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#3B4966" />
              <stop offset="100%" stopColor="#1C253A" />
            </linearGradient>
            <linearGradient id="d20CenterFace" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FBBF24" />
              <stop offset="55%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#D97706" />
            </linearGradient>
          </defs>

          {/* Outer decagonal silhouette of a 20-sided die */}
          <polygon
            points="100,8 176,46 184,132 100,192 16,132 24,46"
            fill="url(#d20Body)"
            stroke="#F59E0B"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />

          {/* Side / corner facets for unmistakable D20 tabletop geometry */}
          <polygon
            points="100,8 176,46 140,68 100,32"
            fill="url(#d20TopFacet)"
            stroke="#475569"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <polygon
            points="100,8 24,46 60,68 100,32"
            fill="#2E3A54"
            stroke="#475569"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <polygon
            points="24,46 16,132 52,126 60,68"
            fill="#1D263B"
            stroke="#334155"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <polygon
            points="176,46 184,132 148,126 140,68"
            fill="#111726"
            stroke="#334155"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <polygon
            points="16,132 100,192 52,126"
            fill="#0F1524"
            stroke="#334155"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <polygon
            points="184,132 100,192 148,126"
            fill="#0A0F1B"
            stroke="#334155"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <polygon
            points="100,192 52,126 148,126"
            fill="#182033"
            stroke="#475569"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />

          {/* Highlighted Center Triangular Reading Face */}
          <polygon
            points="100,32 148,126 52,126"
            fill="url(#d20CenterFace)"
            stroke="#FEF3C7"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        </svg>

        {/* Crisp Letter Overlay pinned to the front face center */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center pt-[4%]">
          <span
            className={`font-display font-black tracking-tight text-slate-950 select-none ${fontSizeClass}`}
          >
            {displayLetter}
          </span>
        </div>
      </div>
    </div>
  );
};
