import React, { useEffect, useState } from 'react';
import { Music, Volume2, VolumeX } from 'lucide-react';
import { soundEngine } from '../utils/sound';
import type { GameMode, SoundEffectName } from '../types';

interface AudioControlBarProps {
  mode?: GameMode | null;
  onTriggerSfx?: (effect: SoundEffectName, confetti?: boolean) => void;
  compact?: boolean;
}

const MODE_THEME_NAMES: Record<GameMode, string> = {
  jeopardy: 'Quiz Think',
  family_feud: 'Studio Funk',
  millionaire: 'Hot Seat Pulse',
  the_floor: 'Duel Synth',
  bingo: 'Hall Swing',
  deal_or_no_deal: 'Banker Tension',
  smarter_5th_grader: 'School March',
  mafia_werewolf: 'Midnight Noir',
  scattergories: 'Tabletop Groove',
};

export const AudioControlBar: React.FC<AudioControlBarProps> = ({
  mode,
  onTriggerSfx,
  compact = false,
}) => {
  const [volume, setVolume] = useState(soundEngine.getMasterVolume());
  const [muted, setMuted] = useState(soundEngine.isMuted());
  const [musicOn, setMusicOn] = useState(soundEngine.isMusicPlaying());

  useEffect(() => {
    if (mode !== undefined) {
      soundEngine.setGameMode(mode);
    }
  }, [mode]);

  useEffect(() => {
    return soundEngine.subscribe(() => {
      setVolume(soundEngine.getMasterVolume());
      setMuted(soundEngine.isMuted());
      setMusicOn(soundEngine.isMusicPlaying());
    });
  }, []);

  const themeLabel = mode ? MODE_THEME_NAMES[mode] : 'Studio Theme';

  return (
    <div className="flex flex-wrap items-center gap-2.5 rounded-xl border border-slate-800 bg-slate-900/90 px-3.5 py-2">
      <button
        type="button"
        onClick={() => soundEngine.setMuted(!muted)}
        className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800 transition-colors whitespace-nowrap"
        title={muted ? 'Unmute Audio' : 'Mute Audio'}
      >
        {muted ? <VolumeX className="h-4 w-4 text-rose-400" /> : <Volume2 className="h-4 w-4 text-amber-400" />}
        {muted ? 'Muted' : 'Audio'}
      </button>

      <input
        type="range"
        min={0}
        max={1}
        step={0.05}
        value={volume}
        onChange={(e) => soundEngine.setMasterVolume(Number(e.target.value))}
        aria-label="Master Volume"
        className="w-16 sm:w-20 accent-amber-400 cursor-pointer"
      />

      <button
        type="button"
        onClick={() => soundEngine.toggleMusic()}
        className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
          musicOn
            ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
            : 'border-slate-700 bg-slate-950 text-slate-300 hover:bg-slate-800'
        }`}
        title={`Background Music (${themeLabel})`}
      >
        <Music className="h-3.5 w-3.5" />
        {musicOn ? `${themeLabel}: On` : `${themeLabel}: Off`}
      </button>

      {!compact && onTriggerSfx && (
        <div className="flex flex-wrap items-center gap-1.5 border-l border-slate-800 pl-2.5">
          <button
            type="button"
            onClick={() => onTriggerSfx('applause', true)}
            className="rounded-md border border-slate-700 bg-slate-950 px-2 py-1 text-xs font-medium text-emerald-300 hover:bg-slate-800 whitespace-nowrap"
          >
            Applause
          </button>
          <button
            type="button"
            onClick={() => onTriggerSfx('drumroll', false)}
            className="rounded-md border border-slate-700 bg-slate-950 px-2 py-1 text-xs font-medium text-cyan-300 hover:bg-slate-800 whitespace-nowrap"
          >
            Drumroll
          </button>
          <button
            type="button"
            onClick={() => onTriggerSfx('school_bell', false)}
            className="rounded-md border border-slate-700 bg-slate-950 px-2 py-1 text-xs font-medium text-lime-300 hover:bg-slate-800 whitespace-nowrap"
          >
            School Bell
          </button>
          <button
            type="button"
            onClick={() => onTriggerSfx('cash_register', false)}
            className="rounded-md border border-slate-700 bg-slate-950 px-2 py-1 text-xs font-medium text-amber-300 hover:bg-slate-800 whitespace-nowrap"
          >
            Cha-Ching
          </button>
          <button
            type="button"
            onClick={() => onTriggerSfx('chime_think', false)}
            className="rounded-md border border-slate-700 bg-slate-950 px-2 py-1 text-xs font-medium text-sky-300 hover:bg-slate-800 whitespace-nowrap"
          >
            Think Chime
          </button>
          <button
            type="button"
            onClick={() => onTriggerSfx('crowd_gasp', false)}
            className="rounded-md border border-slate-700 bg-slate-950 px-2 py-1 text-xs font-medium text-purple-300 hover:bg-slate-800 whitespace-nowrap"
          >
            Gasp
          </button>
          <button
            type="button"
            onClick={() => onTriggerSfx('sad_trombone', false)}
            className="rounded-md border border-slate-700 bg-slate-950 px-2 py-1 text-xs font-medium text-orange-300 hover:bg-slate-800 whitespace-nowrap"
          >
            Sad Trombone
          </button>
          <button
            type="button"
            onClick={() => onTriggerSfx('strike', false)}
            className="rounded-md border border-slate-700 bg-slate-950 px-2 py-1 text-xs font-medium text-rose-300 hover:bg-slate-800 whitespace-nowrap"
          >
            Buzz X
          </button>
          <button
            type="button"
            onClick={() => onTriggerSfx('victory', true)}
            className="rounded-md border border-slate-700 bg-slate-950 px-2 py-1 text-xs font-medium text-amber-300 hover:bg-slate-800 whitespace-nowrap"
          >
            Fanfare
          </button>
        </div>
      )}
    </div>
  );
};
