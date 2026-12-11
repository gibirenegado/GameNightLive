import React, { useEffect, useState } from 'react';
import { Music, Volume2, VolumeX } from 'lucide-react';
import { soundEngine } from '../utils/sound';
import type { SoundEffectName } from '../types';

interface AudioControlBarProps {
  onTriggerSfx?: (effect: SoundEffectName, confetti?: boolean) => void;
  compact?: boolean;
}

export const AudioControlBar: React.FC<AudioControlBarProps> = ({
  onTriggerSfx,
  compact = false,
}) => {
  const [volume, setVolume] = useState(soundEngine.getMasterVolume());
  const [muted, setMuted] = useState(soundEngine.isMuted());
  const [musicOn, setMusicOn] = useState(soundEngine.isMusicPlaying());

  useEffect(() => {
    return soundEngine.subscribe(() => {
      setVolume(soundEngine.getMasterVolume());
      setMuted(soundEngine.isMuted());
      setMusicOn(soundEngine.isMusicPlaying());
    });
  }, []);

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/90 px-4 py-2.5">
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
        className="w-20 sm:w-24 accent-amber-400 cursor-pointer"
      />

      <button
        type="button"
        onClick={() => soundEngine.toggleMusic()}
        className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
          musicOn
            ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
            : 'border-slate-700 bg-slate-950 text-slate-300 hover:bg-slate-800'
        }`}
      >
        <Music className="h-3.5 w-3.5" />
        {musicOn ? 'Music On' : 'Music Off'}
      </button>

      {!compact && onTriggerSfx && (
        <div className="flex flex-wrap items-center gap-1.5 border-l border-slate-800 pl-3">
          <button
            type="button"
            onClick={() => onTriggerSfx('applause', true)}
            className="rounded-md border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs font-medium text-emerald-300 hover:bg-slate-800 whitespace-nowrap"
          >
            Applause
          </button>
          <button
            type="button"
            onClick={() => onTriggerSfx('sad_trombone', false)}
            className="rounded-md border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs font-medium text-amber-300 hover:bg-slate-800 whitespace-nowrap"
          >
            Sad Trombone
          </button>
          <button
            type="button"
            onClick={() => onTriggerSfx('strike', false)}
            className="rounded-md border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs font-medium text-rose-300 hover:bg-slate-800 whitespace-nowrap"
          >
            Buzz X
          </button>
          <button
            type="button"
            onClick={() => onTriggerSfx('victory', true)}
            className="rounded-md border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs font-medium text-amber-300 hover:bg-slate-800 whitespace-nowrap"
          >
            Fanfare
          </button>
        </div>
      )}
    </div>
  );
};
