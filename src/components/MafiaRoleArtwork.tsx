import React from 'react';
import type { MafiaRoleId, MafiaTheme } from '../types';

interface MafiaRoleArtworkProps {
  role: MafiaRoleId;
  theme: MafiaTheme;
  className?: string;
}

export const MafiaRoleArtwork: React.FC<MafiaRoleArtworkProps> = ({
  role,
  theme,
  className = 'h-20 w-20',
}) => {
  if (role === 'mafia') {
    return theme === 'werewolf' ? (
      <svg viewBox="0 0 96 96" className={className} aria-hidden="true">
        <defs>
          <radialGradient id="wolfMoon" cx="50%" cy="35%" r="60%">
            <stop offset="0%" stopColor="#FEE2E2" />
            <stop offset="55%" stopColor="#DC2626" />
            <stop offset="100%" stopColor="#450A0A" />
          </radialGradient>
        </defs>
        <circle cx="48" cy="48" r="44" fill="url(#wolfMoon)" stroke="#F87171" strokeWidth="2.5" />
        <path
          d="M28 70 L32 42 L26 24 L40 35 L48 31 L56 35 L70 24 L64 42 L68 70 L56 62 L48 74 L40 62 Z"
          fill="#0F172A"
          stroke="#FCA5A5"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <polygon points="38,47 44,49 40,53" fill="#EF4444" />
        <polygon points="58,47 52,49 56,53" fill="#EF4444" />
        <path d="M44 62 L46 67 L48 63 L50 67 L52 62" fill="#FFFFFF" />
      </svg>
    ) : (
      <svg viewBox="0 0 96 96" className={className} aria-hidden="true">
        <defs>
          <linearGradient id="mafiaBg" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#450A0A" />
            <stop offset="100%" stopColor="#09090B" />
          </linearGradient>
        </defs>
        <circle cx="48" cy="48" r="44" fill="url(#mafiaBg)" stroke="#EF4444" strokeWidth="2.5" />
        {/* Noir Fedora */}
        <path
          d="M31 44 L37 25 Q48 29 59 25 L65 44 Z"
          fill="#1E293B"
          stroke="#F87171"
          strokeWidth="2"
        />
        <rect x="33" y="39" width="30" height="5" rx="1" fill="#DC2626" />
        <ellipse cx="48" cy="45" rx="30" ry="6.5" fill="#0F172A" stroke="#F87171" strokeWidth="2" />
        {/* Lapel & Crimson Tie */}
        <path d="M29 74 L39 54 L48 64 L57 54 L67 74 Z" fill="#18181B" stroke="#475569" strokeWidth="1.5" />
        <polygon points="48,54 52,61 48,73 44,61" fill="#DC2626" />
      </svg>
    );
  }

  if (role === 'doctor') {
    return theme === 'werewolf' ? (
      <svg viewBox="0 0 96 96" className={className} aria-hidden="true">
        <circle cx="48" cy="48" r="44" fill="#064E3B" stroke="#34D399" strokeWidth="2.5" />
        <path
          d="M48 18 L72 28 V48 C72 64 59 74 48 79 C37 74 24 64 24 48 V28 Z"
          fill="#0F172A"
          stroke="#6EE7B7"
          strokeWidth="2.5"
        />
        <rect x="44" y="34" width="8" height="26" rx="2" fill="#10B981" />
        <rect x="35" y="43" width="26" height="8" rx="2" fill="#10B981" />
      </svg>
    ) : (
      <svg viewBox="0 0 96 96" className={className} aria-hidden="true">
        <circle cx="48" cy="48" r="44" fill="#064E3B" stroke="#34D399" strokeWidth="2.5" />
        <rect x="23" y="31" width="50" height="39" rx="8" fill="#0F172A" stroke="#6EE7B7" strokeWidth="2.5" />
        <path d="M38 31 V24 C38 21 58 21 58 24 V31" fill="none" stroke="#6EE7B7" strokeWidth="3" />
        <rect x="44" y="39" width="8" height="23" rx="2" fill="#10B981" />
        <rect x="36.5" y="46.5" width="23" height="8" rx="2" fill="#10B981" />
      </svg>
    );
  }

  if (role === 'detective') {
    return theme === 'werewolf' ? (
      <svg viewBox="0 0 96 96" className={className} aria-hidden="true">
        <circle cx="48" cy="48" r="44" fill="#0C4A6E" stroke="#38BDF8" strokeWidth="2.5" />
        <path
          d="M18 48 Q48 22 78 48 Q48 74 18 48 Z"
          fill="#0F172A"
          stroke="#7DD3FC"
          strokeWidth="2.5"
        />
        <circle cx="48" cy="48" r="13" fill="#0284C7" stroke="#BAE6FD" strokeWidth="2" />
        <circle cx="48" cy="48" r="6" fill="#0F172A" />
        <circle cx="52" cy="44" r="2.5" fill="#FFFFFF" />
      </svg>
    ) : (
      <svg viewBox="0 0 96 96" className={className} aria-hidden="true">
        <circle cx="48" cy="48" r="44" fill="#0C4A6E" stroke="#38BDF8" strokeWidth="2.5" />
        <circle cx="43" cy="42" r="18" fill="#0F172A" stroke="#7DD3FC" strokeWidth="3.5" />
        <circle cx="43" cy="42" r="11" fill="#0369A1" opacity="0.6" />
        <path d="M37 36 A8 8 0 0 1 48 35" fill="none" stroke="#BAE6FD" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="56" y1="55" x2="72" y2="71" stroke="#38BDF8" strokeWidth="6" strokeLinecap="round" />
      </svg>
    );
  }

  if (role === 'vigilante') {
    return (
      <svg viewBox="0 0 96 96" className={className} aria-hidden="true">
        <circle cx="48" cy="48" r="44" fill="#451A03" stroke="#FBBF24" strokeWidth="2.5" />
        <circle cx="48" cy="48" r="24" fill="none" stroke="#F59E0B" strokeWidth="2.5" />
        <circle cx="48" cy="48" r="12" fill="none" stroke="#FCD34D" strokeWidth="2" />
        <line x1="48" y1="16" x2="48" y2="34" stroke="#FBBF24" strokeWidth="3" strokeLinecap="round" />
        <line x1="48" y1="62" x2="48" y2="80" stroke="#FBBF24" strokeWidth="3" strokeLinecap="round" />
        <line x1="16" y1="48" x2="34" y2="48" stroke="#FBBF24" strokeWidth="3" strokeLinecap="round" />
        <line x1="62" y1="48" x2="80" y2="48" stroke="#FBBF24" strokeWidth="3" strokeLinecap="round" />
        <circle cx="48" cy="48" r="4" fill="#F59E0B" />
      </svg>
    );
  }

  if (role === 'jester') {
    return (
      <svg viewBox="0 0 96 96" className={className} aria-hidden="true">
        <circle cx="48" cy="48" r="44" fill="#3B0764" stroke="#C084FC" strokeWidth="2.5" />
        <path
          d="M24 38 C24 22 40 24 48 36 C56 24 72 22 72 38 L66 64 C60 74 36 74 30 64 Z"
          fill="#0F172A"
          stroke="#E9D5FF"
          strokeWidth="2.5"
        />
        <circle cx="24" cy="34" r="4.5" fill="#F472B6" />
        <circle cx="72" cy="34" r="4.5" fill="#C084FC" />
        <circle cx="38" cy="47" r="4" fill="#E9D5FF" />
        <circle cx="58" cy="47" r="4" fill="#E9D5FF" />
        <path d="M37 58 Q48 68 59 58" fill="none" stroke="#F472B6" strokeWidth="3" strokeLinecap="round" />
      </svg>
    );
  }

  // Townsperson / Villager
  return (
    <svg viewBox="0 0 96 96" className={className} aria-hidden="true">
      <circle cx="48" cy="48" r="44" fill="#1E293B" stroke="#94A3B8" strokeWidth="2.5" />
      <polygon points="48,22 23,44 73,44" fill="#B45309" stroke="#FDE68A" strokeWidth="2" />
      <rect x="29" y="44" width="38" height="28" rx="2" fill="#0F172A" stroke="#CBD5E1" strokeWidth="2" />
      <rect x="43" y="54" width="10" height="18" rx="1" fill="#F59E0B" />
      <rect x="33" y="49" width="7" height="7" rx="1" fill="#FDE68A" />
      <rect x="56" y="49" width="7" height="7" rx="1" fill="#FDE68A" />
    </svg>
  );
};

export const MafiaNightSleepGraphic: React.FC<{ theme: MafiaTheme; className?: string }> = ({
  theme,
  className = 'h-24 w-24',
}) => (
  <svg viewBox="0 0 96 96" className={className} aria-hidden="true">
    <circle
      cx="48"
      cy="48"
      r="42"
      fill="#090D1F"
      stroke={theme === 'werewolf' ? '#60A5FA' : '#94A3B8'}
      strokeWidth="2"
    />
    <path
      d="M55 24 A22 22 0 1 0 74 58 A18 18 0 1 1 55 24 Z"
      fill={theme === 'werewolf' ? '#BFDBFE' : '#FDE68A'}
    />
    <circle cx="63" cy="30" r="2" fill="#F8FAFC" />
    <circle cx="71" cy="41" r="1.5" fill="#F8FAFC" />
    <circle cx="32" cy="33" r="1.5" fill="#F8FAFC" />
  </svg>
);
