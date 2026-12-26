import React, { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { Monitor, Tv } from 'lucide-react';
import type { LiveSessionState } from '../types';
import { getWebSocketUrl } from '../utils/api';
import { soundEngine } from '../utils/sound';
import { AudioControlBar } from './AudioControlBar';
import { LobbyPanel } from './LobbyPanel';
import { JeopardyArena } from './JeopardyArena';
import { FamilyFeudArena } from './FamilyFeudArena';
import { MillionaireArena } from './MillionaireArena';
import { TheFloorArena } from './TheFloorArena';
import { BingoArena } from './BingoArena';
import { DealOrNoDealArena } from './DealOrNoDealArena';
import { Smarter5thArena } from './Smarter5thArena';
import { MafiaWerewolfArena } from './MafiaWerewolfArena';
import { ScattergoriesArena } from './ScattergoriesArena';
import { WinnersPodium } from './WinnersPodium';
import { HowToPlayModal } from './HowToPlayModal';

interface ProjectorViewProps {
  initialPin: string;
  onExitProjector: () => void;
}

export const ProjectorView: React.FC<ProjectorViewProps> = ({
  initialPin,
  onExitProjector,
}) => {
  const [pinInput, setPinInput] = useState(initialPin);
  const [connectedPin, setConnectedPin] = useState(initialPin);
  const [session, setSession] = useState<LiveSessionState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const lastSoundNonce = useRef<number>(0);
  const lastConfettiNonce = useRef<number>(0);

  useEffect(() => {
    if (!connectedPin || connectedPin.length !== 6) return;
    setError(null);

    const ws = new WebSocket(getWebSocketUrl());
    ws.onopen = () => {
      ws.send(
        JSON.stringify({
          type: 'join_session',
          pin: connectedPin,
          role: 'projector',
        })
      );
    };

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data as string) as {
          type: string;
          state?: LiveSessionState;
          error?: string;
          message?: string;
        };
        if (msg.type === 'error') {
          setError(msg.error || 'Could not connect projector to session.');
        } else if (msg.type === 'session_closed') {
          setError(msg.message || 'Host closed this session.');
          setSession(null);
        } else if (msg.state) {
          setSession(msg.state);
          if (
            msg.state.soundCue &&
            msg.state.soundCue.nonce > lastSoundNonce.current
          ) {
            lastSoundNonce.current = msg.state.soundCue.nonce;
            soundEngine.play(msg.state.soundCue.effect);
          }
          if (msg.state.confettiNonce > lastConfettiNonce.current) {
            lastConfettiNonce.current = msg.state.confettiNonce;
            confetti({ particleCount: 90, spread: 75, origin: { y: 0.6 } });
          }
        }
      } catch {
        // ignore parse errors
      }
    };

    ws.onerror = () => {
      setError('WebSocket connection failed. Retrying...');
    };

    return () => {
      ws.close();
      soundEngine.stopMusic();
      soundEngine.stopSpeech();
    };
  }, [connectedPin]);

  useEffect(() => {
    if (!session || session.phase === 'game_over') {
      const keepMafiaSpeech =
        Boolean(session && session.mode === 'mafia_werewolf' && session.phase === 'game_over');
      soundEngine.stopMusic(keepMafiaSpeech);
      if (!keepMafiaSpeech) {
        soundEngine.stopSpeech();
      }
    }
    if (session?.phase === 'lobby' && session.mode === 'mafia_werewolf') {
      soundEngine.resetMafiaNarrationHistory();
    }
  }, [session?.phase, session]);

  if (!connectedPin || !session) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6">
        <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-8 space-y-6 text-center shadow-2xl">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-amber-400/15 text-amber-400">
            <Tv className="h-7 w-7" />
          </div>
          <div className="space-y-1">
            <h1 className="font-display text-2xl font-bold text-white">Projector Mode</h1>
            <p className="text-sm text-slate-400">
              Audience-safe fullscreen display. Answer keys remain hidden until revealed.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (pinInput.trim().length === 6) {
                setConnectedPin(pinInput.trim());
              }
            }}
            className="space-y-4"
          >
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="Enter 6-digit PIN"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-center font-mono-num text-2xl font-bold tracking-[0.25em] text-amber-300"
            />
            {error && (
              <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={pinInput.length !== 6}
              className="w-full rounded-lg bg-amber-400 px-5 py-3 text-sm font-bold text-slate-950 hover:bg-amber-300 disabled:opacity-50"
            >
              Connect Projector Display
            </button>
          </form>

          <button
            type="button"
            onClick={onExitProjector}
            className="text-xs font-medium text-slate-400 hover:text-white"
          >
            Return to Standard View
          </button>
        </div>
      </div>
    );
  }

  const isLightBingo = session.mode === 'bingo' && session.phase !== 'game_over';
  const projectorBgClass = isLightBingo
    ? 'bg-sky-50 text-slate-900'
    : session.mode === 'jeopardy'
      ? 'bg-[#02082E] text-slate-100'
      : session.mode === 'family_feud'
        ? 'bg-[#050B20] text-slate-100'
        : session.mode === 'millionaire'
          ? 'bg-[#03051A] text-slate-100'
          : session.mode === 'the_floor'
            ? 'bg-[#040B14] text-slate-100'
            : session.mode === 'deal_or_no_deal'
              ? 'bg-[#120408] text-slate-100'
              : session.mode === 'smarter_5th_grader'
                ? 'bg-[#072118] text-slate-100'
                : session.mode === 'mafia_werewolf'
                  ? 'bg-[#060813] text-slate-100'
                  : session.mode === 'scattergories'
                    ? 'bg-[#0E1525] text-slate-100'
                    : 'bg-slate-950 text-slate-100';

  return (
    <div className={`h-screen w-screen overflow-hidden flex flex-col transition-colors duration-300 ${projectorBgClass}`}>
      {/* Minimal Broadcast Header */}
      <header
        className={`shrink-0 border-b px-5 py-2 flex flex-wrap items-center justify-between gap-4 ${
          isLightBingo
            ? 'border-sky-200 bg-white/95 text-slate-900'
            : 'border-slate-800/80 bg-slate-950/95 text-slate-100'
        }`}
      >
        <div className="flex items-center gap-3">
          <Monitor className={`h-5 w-5 ${isLightBingo ? 'text-sky-600' : 'text-amber-400'}`} />
          <span className={`font-display text-base sm:text-lg font-bold ${isLightBingo ? 'text-slate-900' : 'text-white'}`}>
            Game Night Live
          </span>
          <span
            className={`text-xs font-mono-num font-bold ${
              isLightBingo ? 'text-sky-700' : 'text-amber-300'
            }`}
          >
            PIN {session.pin}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <AudioControlBar mode={session.mode} compact />
          <button
            type="button"
            onClick={onExitProjector}
            className={`rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
              isLightBingo
                ? 'border-sky-300 text-slate-700 hover:bg-sky-100'
                : 'border-slate-700 text-slate-300 hover:bg-slate-800'
            }`}
          >
            Exit Projector
          </button>
        </div>
      </header>

      <main className="flex-1 min-h-0 overflow-hidden p-3 sm:p-4 flex flex-col">
        {session.phase === 'lobby' && (
          <LobbyPanel session={session} isHost={false} isProjector />
        )}
        {session.mode === 'jeopardy' &&
          (session.phase === 'jeopardy_board' ||
            session.phase === 'jeopardy_clue' ||
            session.phase === 'jeopardy_daily_double') && (
            <JeopardyArena session={session} isHost={false} isProjector />
          )}
        {session.mode === 'family_feud' &&
          session.phase !== 'lobby' &&
          session.phase !== 'game_over' && (
            <FamilyFeudArena session={session} isHost={false} isProjector />
          )}
        {session.mode === 'millionaire' && session.phase === 'millionaire_hot_seat' && (
          <MillionaireArena session={session} isHost={false} isProjector />
        )}
        {session.mode === 'the_floor' &&
          (session.phase === 'floor_grid' || session.phase === 'floor_duel') && (
            <TheFloorArena session={session} isHost={false} isProjector />
          )}
        {session.mode === 'bingo' &&
          (session.phase === 'bingo_playing' || session.phase === 'bingo_round_end') && (
            <BingoArena session={session} isHost={false} isProjector />
          )}
        {session.mode === 'deal_or_no_deal' &&
          session.phase.startsWith('dond_') && (
            <DealOrNoDealArena session={session} isHost={false} isProjector />
          )}
        {session.mode === 'smarter_5th_grader' &&
          session.phase.startsWith('smarter_') && (
            <Smarter5thArena session={session} isHost={false} isProjector />
          )}
        {session.mode === 'mafia_werewolf' &&
          session.phase.startsWith('mafia_') && (
            <MafiaWerewolfArena session={session} isHost={false} isProjector />
          )}
        {session.mode === 'scattergories' &&
          session.phase.startsWith('scatter_') && (
            <ScattergoriesArena session={session} isHost={false} isProjector />
          )}
        {session.phase === 'game_over' && (
          <WinnersPodium session={session} isHost={false} isProjector />
        )}
      </main>

      {/* Host-synced How to Play Video Modal */}
      <HowToPlayModal
        open={session.howToPlaySync.open}
        mode={session.mode}
        syncedState={session.howToPlaySync}
        onClose={() => {}}
      />
    </div>
  );
};
