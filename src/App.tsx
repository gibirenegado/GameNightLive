import React, { useCallback, useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { Check, Copy, HelpCircle, Menu, Radio, Tv, X } from 'lucide-react';
import type {
  GameMode,
  GameTemplate,
  LiveSessionState,
  MatchHistoryRecord,
  SoundEffectName,
} from './types';
import { apiFetch, getWebSocketUrl } from './utils/api';
import { soundEngine } from './utils/sound';
import { HomeView } from './components/HomeView';
import { LibraryView } from './components/LibraryView';
import { HistoryView } from './components/HistoryView';
import { HelpCenterView } from './components/HelpCenterView';
import { GameEditorModal } from './components/GameEditorModal';
import { AiGeneratorModal, type AiGenStatus } from './components/AiGeneratorModal';
import { PinPromptModal } from './components/PinPromptModal';
import { HowToPlayModal } from './components/HowToPlayModal';
import { AudioControlBar } from './components/AudioControlBar';
import { LobbyPanel } from './components/LobbyPanel';
import { JeopardyArena } from './components/JeopardyArena';
import { FamilyFeudArena } from './components/FamilyFeudArena';
import { MillionaireArena } from './components/MillionaireArena';
import { TheFloorArena } from './components/TheFloorArena';
import { BingoArena } from './components/BingoArena';
import { DealOrNoDealArena } from './components/DealOrNoDealArena';
import { Smarter5thArena } from './components/Smarter5thArena';
import { MafiaWerewolfArena } from './components/MafiaWerewolfArena';
import { ScattergoriesArena } from './components/ScattergoriesArena';
import { WinnersPodium } from './components/WinnersPodium';
import { PlayerBuzzerView } from './components/PlayerBuzzerView';
import type { BingoPlayerNotice } from './components/PlayerBingoView';
import { ProjectorView } from './components/ProjectorView';

type NavTab = 'home' | 'library' | 'session' | 'history' | 'help';
const PLAYER_SESSION_STORAGE_KEY = 'stagepulse_player_session';

export default function App() {
  const urlParams = new URLSearchParams(window.location.search);
  const initialModeParam = urlParams.get('mode');
  const initialPinParam = (urlParams.get('pin') || '').replace(/\D/g, '').slice(0, 6);

  const [projectorMode, setProjectorMode] = useState(initialModeParam === 'projector');
  const [projectorInitialPin, setProjectorInitialPin] = useState(initialPinParam);
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [libraryModeTab, setLibraryModeTab] = useState<GameMode>('jeopardy');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Library & History State
  const [games, setGames] = useState<GameTemplate[]>([]);
  const [gamesLoading, setGamesLoading] = useState(true);
  const [gamesError, setGamesError] = useState<string | null>(null);
  const [history, setHistory] = useState<MatchHistoryRecord[]>([]);
  const [historyLoading, setHistoryLoading] = useState(true);

  // Modals State
  const [editorState, setEditorState] = useState<{
    open: boolean;
    game: Partial<GameTemplate> | null;
    authPin?: string;
  }>({ open: false, game: null });

  const [aiStatus, setAiStatus] = useState<AiGenStatus>({
    open: false,
    minimized: false,
    running: false,
    error: null,
    topic: '',
    mode: 'jeopardy',
    generatedDraft: null,
  });

  const [pinModal, setPinModal] = useState<{
    open: boolean;
    title: string;
    description: string;
    error: string | null;
    busy: boolean;
    onVerify: (pin: string) => Promise<void>;
  }>({
    open: false,
    title: '',
    description: '',
    error: null,
    busy: false,
    onVerify: async () => {},
  });

  const [howToPlay, setHowToPlay] = useState<{
    open: boolean;
    mode: GameMode;
  }>({ open: false, mode: 'jeopardy' });

  // Live Multiplayer Session State (Host OR Player)
  const [liveSession, setLiveSession] = useState<LiveSessionState | null>(null);
  const [sessionRole, setSessionRole] = useState<'host' | 'player' | null>(null);
  const [hostToken, setHostToken] = useState<string | null>(null);
  const [playerId, setPlayerId] = useState<string | null>(null);
  const [joiningSession, setJoiningSession] = useState(false);
  const [joinError, setJoinError] = useState<string | null>(null);
  const [sessionBannerError, setSessionBannerError] = useState<string | null>(null);
  const [copiedProjectorLink, setCopiedProjectorLink] = useState(false);
  const [bingoNotice, setBingoNotice] = useState<BingoPlayerNotice | null>(null);
  const [dondNotice, setDondNotice] = useState<string | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
  const lastSoundNonce = useRef<number>(0);
  const lastConfettiNonce = useRef<number>(0);
  const bingoNoticeNonce = useRef<number>(0);

  const fetchGames = useCallback(async () => {
    setGamesLoading(true);
    setGamesError(null);
    try {
      const data = await apiFetch<{ games: GameTemplate[] }>('/api/games');
      setGames(data.games);
    } catch (err) {
      setGamesError(
        err instanceof Error ? err.message : 'Unable to load saved games from the backend.'
      );
    } finally {
      setGamesLoading(false);
    }
  }, []);

  const fetchHistory = useCallback(async () => {
    setHistoryLoading(true);
    try {
      const data = await apiFetch<{ history: MatchHistoryRecord[] }>('/api/history');
      setHistory(data.history);
    } catch {
      // keep existing
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!projectorMode) {
      void fetchGames();
      void fetchHistory();
    }
  }, [projectorMode, fetchGames, fetchHistory]);

  const disconnectSocket = useCallback(() => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      disconnectSocket();
      soundEngine.stopMusic();
      soundEngine.stopSpeech();
    };
  }, [disconnectSocket]);

  useEffect(() => {
    if (!liveSession || liveSession.phase === 'game_over') {
      const keepMafiaVictorySpeech =
        Boolean(liveSession && liveSession.mode === 'mafia_werewolf' && liveSession.phase === 'game_over');
      soundEngine.stopMusic(keepMafiaVictorySpeech);
      if (!keepMafiaVictorySpeech) {
        soundEngine.stopSpeech();
      }
    }
    if (liveSession?.phase === 'lobby' && liveSession.mode === 'mafia_werewolf') {
      soundEngine.resetMafiaNarrationHistory();
    }
  }, [liveSession?.phase, liveSession]);

  const sendWs = useCallback((payload: Record<string, unknown>) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(payload));
    }
  }, []);

  const connectToSession = useCallback(
    (opts: {
      pin: string;
      role: 'host' | 'player';
      hostToken?: string;
      playerName?: string;
      existingPlayerId?: string;
    }) => {
      disconnectSocket();
      setJoinError(null);
      setSessionBannerError(null);

      const ws = new WebSocket(getWebSocketUrl());
      wsRef.current = ws;

      ws.onopen = () => {
        ws.send(
          JSON.stringify({
            type: 'join_session',
            pin: opts.pin,
            role: opts.role,
            hostToken: opts.hostToken,
            playerName: opts.playerName,
            playerId: opts.existingPlayerId,
          })
        );
      };

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data as string) as {
            type: string;
            role?: 'host' | 'player';
            playerId?: string;
            state?: LiveSessionState;
            error?: string;
            message?: string;
            severity?: 'info' | 'warn' | 'penalty';
            penaltyCellIndex?: number | null;
            lostNumber?: number | null;
            replacedWithNumber?: number | null;
          };

          if (msg.type === 'error') {
            setJoinError(msg.error || 'Connection error');
            setSessionBannerError(msg.error || 'Connection error');
            setJoiningSession(false);
            return;
          }

          if (msg.type === 'bingo_notice' && msg.message) {
            bingoNoticeNonce.current += 1;
            setBingoNotice({
              nonce: bingoNoticeNonce.current,
              severity: msg.severity || 'info',
              message: msg.message,
              penaltyCellIndex: msg.penaltyCellIndex ?? null,
              lostNumber: msg.lostNumber ?? null,
              replacedWithNumber: msg.replacedWithNumber ?? null,
            });
            return;
          }

          if (msg.type === 'dond_notice' && msg.message) {
            setDondNotice(msg.message);
            window.setTimeout(() => setDondNotice(null), 4000);
            return;
          }

          if (msg.type === 'kicked' || msg.type === 'session_closed') {
            try {
              localStorage.removeItem(PLAYER_SESSION_STORAGE_KEY);
            } catch {
              // ignore storage restrictions
            }
            setSessionBannerError(msg.error || msg.message || 'Session ended.');
            setLiveSession(null);
            setSessionRole(null);
            setHostToken(null);
            setPlayerId(null);
            setBingoNotice(null);
            setDondNotice(null);
            setActiveTab('home');
            disconnectSocket();
            void fetchHistory();
            return;
          }

          if (msg.type === 'joined') {
            setJoiningSession(false);
            setSessionRole(opts.role);
            setBingoNotice(null);
            if (msg.playerId) setPlayerId(msg.playerId);
            if (msg.state) setLiveSession(msg.state);
            if (opts.role === 'player' && msg.playerId && opts.playerName) {
              try {
                localStorage.setItem(
                  PLAYER_SESSION_STORAGE_KEY,
                  JSON.stringify({
                    pin: opts.pin,
                    playerId: msg.playerId,
                    playerName: opts.playerName,
                  })
                );
              } catch {
                // ignore storage restrictions
              }
            }
            setActiveTab('session');
            return;
          }

          if (msg.type === 'session_state' && msg.state) {
            setLiveSession(msg.state);
            if (msg.state.phase === 'game_over') {
              void fetchHistory();
            }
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
          // ignore malformed messages
        }
      };

      ws.onerror = () => {
        setJoiningSession(false);
        setJoinError('Unable to reach live game server.');
      };
    },
    [disconnectSocket, fetchHistory]
  );

  // Host a game from Library
  const handleHostGame = async (game: GameTemplate) => {
    try {
      const res = await apiFetch<{
        pin: string;
        hostToken: string;
        state: LiveSessionState;
      }>('/api/sessions', {
        method: 'POST',
        body: JSON.stringify({ gameId: game.id }),
      });
      setHostToken(res.hostToken);
      setLiveSession(res.state);
      setSessionRole('host');
      connectToSession({
        pin: res.pin,
        role: 'host',
        hostToken: res.hostToken,
      });
      setActiveTab('session');
    } catch (err) {
      setSessionBannerError(err instanceof Error ? err.message : 'Failed to start session');
    }
  };

  // Auto-rejoin saved player session on mobile screen lock / page refresh
  const attemptedAutoRejoinRef = useRef(false);
  useEffect(() => {
    if (attemptedAutoRejoinRef.current || projectorMode || initialModeParam === 'projector') return;
    attemptedAutoRejoinRef.current = true;
    try {
      const raw = localStorage.getItem(PLAYER_SESSION_STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw) as {
        pin?: string;
        playerId?: string;
        playerName?: string;
      };
      if (!saved.pin || !saved.playerId || !saved.playerName) return;
      if (initialPinParam && initialPinParam !== saved.pin) return;
      void apiFetch(`/api/sessions/${saved.pin}`)
        .then(() => {
          connectToSession({
            pin: saved.pin!,
            role: 'player',
            playerName: saved.playerName!,
            existingPlayerId: saved.playerId!,
          });
        })
        .catch(() => {
          try {
            localStorage.removeItem(PLAYER_SESSION_STORAGE_KEY);
          } catch {
            // ignore
          }
        });
    } catch {
      // ignore invalid saved session
    }
  }, [projectorMode, initialModeParam, initialPinParam, connectToSession]);

  // Player joins via PIN
  const handleJoinWithPin = async (pin: string, name: string) => {
    setJoiningSession(true);
    setJoinError(null);
    try {
      await apiFetch(`/api/sessions/${pin}`);
      let existingPlayerId: string | undefined;
      try {
        const raw = localStorage.getItem(PLAYER_SESSION_STORAGE_KEY);
        if (raw) {
          const saved = JSON.parse(raw) as { pin?: string; playerId?: string };
          if (saved.pin === pin && saved.playerId) {
            existingPlayerId = saved.playerId;
          }
        }
      } catch {
        // ignore
      }
      connectToSession({ pin, role: 'player', playerName: name, existingPlayerId });
    } catch (err) {
      setJoiningSession(false);
      setJoinError(err instanceof Error ? err.message : 'Game session not found.');
    }
  };

  // Game Library CRUD
  const handleSaveGame = async (
    payload: Omit<GameTemplate, 'id' | 'createdAt' | 'updatedAt'> & {
      lockPin?: string;
      removeLockPin?: boolean;
      authPin?: string;
    },
    existingId?: string
  ) => {
    if (existingId) {
      await apiFetch(`/api/games/${existingId}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
    } else {
      await apiFetch('/api/games', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    }
    await fetchGames();
    setLibraryModeTab(payload.mode);
  };

  const handleRequestEdit = (game: GameTemplate) => {
    if (!game.hasLockPin) {
      setEditorState({ open: true, game });
      return;
    }
    setPinModal({
      open: true,
      title: `Unlock "${game.title}"`,
      description: 'Enter the 4-digit game PIN (or admin override PIN) to edit.',
      error: null,
      busy: false,
      onVerify: async (pin) => {
        setPinModal((p) => ({ ...p, busy: true, error: null }));
        try {
          await apiFetch(`/api/games/${game.id}/verify-pin`, {
            method: 'POST',
            body: JSON.stringify({ pin }),
          });
          setPinModal((p) => ({ ...p, open: false, busy: false }));
          setEditorState({ open: true, game, authPin: pin });
        } catch (err) {
          setPinModal((p) => ({
            ...p,
            busy: false,
            error: err instanceof Error ? err.message : 'Incorrect PIN',
          }));
        }
      },
    });
  };

  const handleRequestDelete = (game: GameTemplate) => {
    if (!game.hasLockPin) {
      void apiFetch(`/api/games/${game.id}`, { method: 'DELETE' }).then(fetchGames);
      return;
    }
    setPinModal({
      open: true,
      title: `Delete "${game.title}"`,
      description: 'Enter the 4-digit game PIN (or admin override PIN) to confirm deletion.',
      error: null,
      busy: false,
      onVerify: async (pin) => {
        setPinModal((p) => ({ ...p, busy: true, error: null }));
        try {
          await apiFetch(`/api/games/${game.id}`, {
            method: 'DELETE',
            body: JSON.stringify({ authPin: pin }),
          });
          setPinModal((p) => ({ ...p, open: false, busy: false }));
          await fetchGames();
        } catch (err) {
          setPinModal((p) => ({
            ...p,
            busy: false,
            error: err instanceof Error ? err.message : 'Incorrect PIN',
          }));
        }
      },
    });
  };

  const handleDuplicateGame = async (game: GameTemplate) => {
    await apiFetch(`/api/games/${game.id}/duplicate`, { method: 'POST' });
    await fetchGames();
  };

  const handleRequestResetHistory = () => {
    setPinModal({
      open: true,
      title: 'Reset Match History',
      description: 'Enter the admin pincode to permanently clear all recorded match history.',
      error: null,
      busy: false,
      onVerify: async (pin) => {
        setPinModal((p) => ({ ...p, busy: true, error: null }));
        try {
          await apiFetch('/api/history/reset', {
            method: 'POST',
            body: JSON.stringify({ pincode: pin }),
          });
          setPinModal((p) => ({ ...p, open: false, busy: false }));
          await fetchHistory();
        } catch (err) {
          setPinModal((p) => ({
            ...p,
            busy: false,
            error: err instanceof Error ? err.message : 'Invalid admin pincode',
          }));
        }
      },
    });
  };

  const openProjectorWindow = (pin?: string) => {
    const targetPin = pin || liveSession?.pin || '';
    const nextUrl = targetPin
      ? `${window.location.pathname}?mode=projector&pin=${targetPin}`
      : `${window.location.pathname}?mode=projector`;
    window.history.pushState({}, '', nextUrl);
    setProjectorInitialPin(targetPin);
    setProjectorMode(true);
  };

  // Dedicated Fullscreen Projector Mode
  if (projectorMode) {
    return (
      <ProjectorView
        initialPin={projectorInitialPin}
        onExitProjector={() => {
          window.history.pushState({}, '', window.location.pathname);
          setProjectorMode(false);
        }}
      />
    );
  }

  const navItems: { id: NavTab; label: string; visible: boolean }[] = [
    { id: 'home', label: 'Home', visible: true },
    { id: 'library', label: 'Dashboard & Library', visible: true },
    { id: 'session', label: 'Active Session', visible: Boolean(liveSession) },
    { id: 'history', label: 'History', visible: true },
    { id: 'help', label: 'Help Center', visible: true },
  ];

  const handleNavClick = (tab: NavTab) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  const activeStageMode = activeTab === 'session' ? liveSession?.mode : undefined;
  const isLightBingoStage =
    activeTab === 'session' &&
    liveSession?.mode === 'bingo' &&
    liveSession.phase !== 'game_over';

  const appBgClass = isLightBingoStage
    ? 'bg-sky-50 text-slate-900'
    : activeStageMode === 'jeopardy'
      ? 'bg-[#02082E] text-slate-100'
      : activeStageMode === 'family_feud'
        ? 'bg-[#050B20] text-slate-100'
        : activeStageMode === 'millionaire'
          ? 'bg-[#03051A] text-slate-100'
          : activeStageMode === 'the_floor'
            ? 'bg-[#040B14] text-slate-100'
            : activeStageMode === 'deal_or_no_deal'
              ? 'bg-[#120408] text-slate-100'
              : activeStageMode === 'smarter_5th_grader'
                ? 'bg-[#072118] text-slate-100'
                : activeStageMode === 'mafia_werewolf'
                  ? 'bg-[#060813] text-slate-100'
                  : activeStageMode === 'scattergories'
                    ? 'bg-[#0E1525] text-slate-100'
                    : 'bg-slate-950 text-slate-100';

  return (
    <div className={`min-h-screen flex flex-col transition-colors duration-300 ${appBgClass}`}>
      {/* Top 3-Zone Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-800/90 bg-slate-950/95 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Title */}
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className="font-display text-xl font-black tracking-tight text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            Game Night <span className="text-amber-400">Live</span>
          </button>

          {/* Zone 2: Desktop Navigation Tabs */}
          <nav className="hidden md:flex items-center gap-6">
            {navItems
              .filter((item) => item.visible)
              .map((item) => {
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active ? 'text-amber-300' : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {item.id === 'session' && liveSession ? (
                      <span className="inline-flex items-center gap-1.5">
                        <Radio className="h-3.5 w-3.5 text-emerald-400" />
                        Active Session ({liveSession.pin})
                      </span>
                    ) : (
                      item.label
                    )}
                    {active && (
                      <span className="absolute inset-x-0 -bottom-[19px] h-0.5 bg-amber-400" />
                    )}
                  </button>
                );
              })}
          </nav>

          {/* Zone 3: Primary Action + Mobile Hamburger */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => openProjectorWindow()}
              className="hidden sm:inline-flex items-center gap-2 rounded-lg bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Tv className="h-4 w-4" />
              Projector Mode
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden rounded-lg border border-slate-800 p-2.5 text-slate-200 hover:bg-slate-900"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Hamburger Menu Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative ml-auto flex w-72 max-w-[85vw] flex-col border-l border-slate-800 bg-slate-900 p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <span className="font-display text-lg font-bold text-white">Navigation</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                aria-label="Close navigation menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 flex flex-col gap-1.5">
              {navItems
                .filter((item) => item.visible)
                .map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    className={`rounded-lg px-3.5 py-3 text-left text-sm font-semibold transition-colors ${
                      activeTab === item.id
                        ? 'bg-amber-400/15 text-amber-300'
                        : 'text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    {item.id === 'session' && liveSession
                      ? `Active Session (${liveSession.pin})`
                      : item.label}
                  </button>
                ))}
            </div>

            <div className="mt-auto pt-6 border-t border-slate-800 space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  openProjectorWindow();
                }}
                className="w-full flex items-center justify-center gap-2 rounded-lg bg-amber-400 px-4 py-3 text-sm font-bold text-slate-950"
              >
                <Tv className="h-4 w-4" />
                Projector Mode
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  const targetMode = liveSession?.mode || 'jeopardy';
                  setHowToPlay({ open: true, mode: targetMode });
                  if (sessionRole === 'host' && liveSession) {
                    sendWs({
                      type: 'host:sync_how_to_play',
                      open: true,
                      playing: true,
                      slideIndex: 0,
                    });
                  }
                }}
                className="w-full flex items-center justify-center gap-2 rounded-lg border border-slate-700 px-4 py-2.5 text-xs font-semibold text-slate-200"
              >
                <HelpCircle className="h-4 w-4 text-amber-400" />
                How to Play Video
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Session Alerts */}
      {sessionBannerError && (
        <div className="bg-rose-950/70 border-b border-rose-500/40 px-4 py-2.5 text-center text-xs font-medium text-rose-200">
          {sessionBannerError}
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1">
        {activeTab === 'home' && (
          <HomeView
            initialPin={initialPinParam}
            joining={joiningSession}
            joinError={joinError}
            games={games}
            onJoinWithPin={handleJoinWithPin}
            onSelectGameDashboard={(mode) => {
              setLibraryModeTab(mode);
              setActiveTab('library');
            }}
            onOpenHowToPlay={(mode) => setHowToPlay({ open: true, mode })}
          />
        )}

        {activeTab === 'library' && (
          <LibraryView
            mode={libraryModeTab}
            games={games}
            history={history}
            loading={gamesLoading}
            error={gamesError}
            onRetry={() => void fetchGames()}
            onChooseAnotherGame={() => setActiveTab('home')}
            onHostGame={handleHostGame}
            onCreateNew={(mode) =>
              setEditorState({ open: true, game: { mode, title: '', description: '' } })
            }
            onOpenAiGenerator={(mode) =>
              setAiStatus((prev) => ({
                ...prev,
                open: true,
                minimized: false,
                mode,
                error: null,
              }))
            }
            onOpenHowToPlay={(mode) => setHowToPlay({ open: true, mode })}
            onRequestEdit={handleRequestEdit}
            onDuplicate={handleDuplicateGame}
            onRequestDelete={handleRequestDelete}
          />
        )}

        {activeTab === 'session' && liveSession && (
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 space-y-6">
            {sessionRole === 'player' && playerId ? (
              <PlayerBuzzerView
                session={liveSession}
                playerId={playerId}
                onBuzz={() => sendWs({ type: 'player:buzz' })}
                onFeudVolunteer={() => sendWs({ type: 'player:feud_volunteer' })}
                onFeudDecision={(decision) =>
                  sendWs({ type: 'player:feud_decision', decision })
                }
                onFeudFmVote={(candidateId) =>
                  sendWs({ type: 'player:feud_fm_vote', candidateId })
                }
                onFeudFmStartTimer={() => sendWs({ type: 'player:feud_fm_start_timer' })}
                onFeudFmSubmit={(answer, pass) =>
                  sendWs({ type: 'player:feud_fm_submit', answer, pass })
                }
                onMillionaireLockAnswer={(optionIndex) =>
                  sendWs({ type: 'player:millionaire_lock_answer', optionIndex })
                }
                onMillionaireUseLifeline={(lifeline) =>
                  sendWs({ type: 'player:millionaire_use_lifeline', lifeline })
                }
                onMillionaireWalkAway={() => sendWs({ type: 'player:millionaire_walk_away' })}
                onMillionaireAudienceVote={(optionIndex) =>
                  sendWs({ type: 'player:millionaire_audience_vote', optionIndex })
                }
                onFloorPass={() => sendWs({ type: 'player:floor_pass' })}
                bingoNotice={bingoNotice}
                onBingoNewCard={() => {
                  setBingoNotice(null);
                  sendWs({ type: 'player:bingo_new_card' });
                }}
                onBingoLoadCode={(code) => {
                  setBingoNotice(null);
                  sendWs({ type: 'player:bingo_load_code', code });
                }}
                onBingoToggleCell={(cellIndex) =>
                  sendWs({ type: 'player:bingo_toggle_cell', cellIndex })
                }
                onBingoClaim={() => sendWs({ type: 'player:bingo_claim' })}
                dondNotice={dondNotice}
                onDondPickPersonalCase={(caseNumber) =>
                  sendWs({ type: 'player:dond_pick_personal_case', caseNumber })
                }
                onDondVoteLuckyCase={(caseNumber) =>
                  sendWs({ type: 'player:dond_vote_lucky_case', caseNumber })
                }
                onDondPlaceSideBet={(caseNumber) =>
                  sendWs({ type: 'player:dond_place_side_bet', caseNumber })
                }
                onDondClaimBattleCase={(caseNumber) => {
                  setDondNotice(null);
                  sendWs({ type: 'player:dond_claim_battle_case', caseNumber });
                }}
                onDondOpenCase={(caseNumber) =>
                  sendWs({ type: 'player:dond_open_case', caseNumber })
                }
                onDondRespondOffer={(choice) =>
                  sendWs({ type: 'player:dond_respond_offer', choice })
                }
                onDondCastVote={(vote) =>
                  sendWs({ type: 'player:dond_cast_vote', vote })
                }
                onDondCaptainTieBreak={(choice) =>
                  sendWs({ type: 'player:dond_captain_tiebreak', choice })
                }
                onDondBattleDecision={(choice) =>
                  sendWs({ type: 'player:dond_battle_decision', choice })
                }
                onSmarterVoteCategory={(tileId) =>
                  sendWs({ type: 'player:smarter_vote_category', tileId })
                }
                onSmarterUseCheat={() =>
                  sendWs({ type: 'player:smarter_use_cheat' })
                }
                onSmarterSubmitAnswer={(optionIndex) =>
                  sendWs({ type: 'player:smarter_submit_answer', optionIndex })
                }
                onMafiaReady={() => sendWs({ type: 'player:mafia_ready' })}
                onMafiaNightAction={(payload) =>
                  sendWs({ type: 'player:mafia_night_action', ...payload })
                }
                onMafiaSkipToVote={() => sendWs({ type: 'player:mafia_skip_to_vote' })}
                onMafiaCastVote={(targetPlayerId) =>
                  sendWs({ type: 'player:mafia_cast_vote', targetPlayerId })
                }
                onScatterUpdateAnswers={(index, value) =>
                  sendWs({ type: 'player:scatter_update_answers', index, value })
                }
                onScatterLockIn={(index, value, unlock) =>
                  sendWs({ type: 'player:scatter_lock_in', index, value, unlock })
                }
                onScatterChallenge={(categoryIndex, targetPlayerId) =>
                  sendWs({ type: 'player:scatter_challenge', categoryIndex, targetPlayerId })
                }
                onScatterVoteChallenge={(vote) =>
                  sendWs({ type: 'player:scatter_vote_challenge', vote })
                }
                onLeaveSession={() => {
                  try {
                    localStorage.removeItem(PLAYER_SESSION_STORAGE_KEY);
                  } catch {
                    // ignore
                  }
                  disconnectSocket();
                  setLiveSession(null);
                  setSessionRole(null);
                  setPlayerId(null);
                  setBingoNotice(null);
                  setDondNotice(null);
                  setActiveTab('home');
                }}
              />
            ) : (
              <>
                {/* Host Toolbar */}
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span
                      className={`rounded-lg border px-3 py-1.5 font-mono-num text-sm font-bold ${
                        isLightBingoStage
                          ? 'border-sky-300 bg-white text-sky-900 shadow-sm'
                          : 'border-amber-400/40 bg-amber-400/15 text-amber-300'
                      }`}
                    >
                      PIN {liveSession.pin}
                    </span>
                    <button
                      type="button"
                      onClick={async () => {
                        const url = `${window.location.origin}/?mode=projector&pin=${liveSession.pin}`;
                        try {
                          await navigator.clipboard.writeText(url);
                          setCopiedProjectorLink(true);
                          window.setTimeout(() => setCopiedProjectorLink(false), 1800);
                        } catch {
                          // ignore clipboard restrictions
                        }
                      }}
                      className="flex items-center gap-1.5 rounded-lg border border-amber-400/40 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-amber-300 hover:bg-slate-800"
                      title="Copy Projector Mode URL to paste in another browser tab"
                    >
                      {copiedProjectorLink ? (
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      {copiedProjectorLink ? 'Projector Link Copied' : 'Copy Projector Link'}
                    </button>
                    <button
                      type="button"
                      onClick={() => openProjectorWindow(liveSession.pin)}
                      className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-amber-300 hover:bg-slate-800"
                    >
                      <Tv className="h-3.5 w-3.5" />
                      Open Projector
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setHowToPlay({ open: true, mode: liveSession.mode });
                        sendWs({
                          type: 'host:sync_how_to_play',
                          open: true,
                          playing: true,
                          slideIndex: 0,
                        });
                      }}
                      className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800"
                    >
                      <HelpCircle className="h-3.5 w-3.5 text-amber-400" />
                      How to Play
                    </button>
                  </div>

                  <AudioControlBar
                    mode={liveSession.mode}
                    onTriggerSfx={(effect: SoundEffectName, withConfetti?: boolean) =>
                      sendWs({ type: 'host:trigger_sfx', effect, confetti: withConfetti })
                    }
                  />
                </div>

                {/* Live Host Arena */}
                {liveSession.phase === 'lobby' && (
                  <LobbyPanel
                    session={liveSession}
                    isHost
                    onStartGame={() => sendWs({ type: 'host:start_game' })}
                    onAddPlayer={(name) => sendWs({ type: 'host:add_player', name })}
                    onRenamePlayer={(pid, name) =>
                      sendWs({ type: 'host:rename_player', playerId: pid, name })
                    }
                    onKickPlayer={(pid) =>
                      sendWs({ type: 'host:kick_player', playerId: pid })
                    }
                    onAssignTeam={(pid, team) =>
                      sendWs({ type: 'host:assign_player_team', playerId: pid, team })
                    }
                    onUpdateTeamNames={(A, B) =>
                      sendWs({ type: 'host:update_team_names', A, B })
                    }
                    onUpdateBingoConfig={(rounds, autoDrawSec) =>
                      sendWs({
                        type: 'host:bingo_update_config',
                        rounds,
                        autoDrawSec,
                      })
                    }
                    onUpdateMafiaSettings={(settings) =>
                      sendWs({
                        type: 'host:mafia_update_settings',
                        settings,
                      })
                    }
                    onUpdateScatterSettings={(settings) =>
                      sendWs({
                        type: 'host:scatter_update_settings',
                        settings,
                      })
                    }
                    onOpenProjector={() => openProjectorWindow(liveSession.pin)}
                    onOpenHowToPlay={() => {
                      setHowToPlay({ open: true, mode: liveSession.mode });
                      sendWs({
                        type: 'host:sync_how_to_play',
                        open: true,
                        playing: true,
                        slideIndex: 0,
                      });
                    }}
                    onCloseSession={() => {
                      sendWs({ type: 'host:close_session' });
                      disconnectSocket();
                      setLiveSession(null);
                      setSessionRole(null);
                      setHostToken(null);
                      setActiveTab('library');
                      void fetchHistory();
                    }}
                  />
                )}

                {liveSession.mode === 'jeopardy' &&
                  (liveSession.phase === 'jeopardy_board' ||
                    liveSession.phase === 'jeopardy_clue' ||
                    liveSession.phase === 'jeopardy_daily_double') && (
                    <JeopardyArena
                      session={liveSession}
                      isHost
                      onSelectClue={(clueId) =>
                        sendWs({ type: 'host:select_clue', clueId })
                      }
                      onSetDailyDoubleWager={(pid, wager) =>
                        sendWs({
                          type: 'host:set_daily_double_wager',
                          playerId: pid,
                          wager,
                        })
                      }
                      onOpenBuzzer={() => sendWs({ type: 'host:open_buzzer' })}
                      onJudge={(pid, correct) =>
                        sendWs({ type: 'host:judge_jeopardy', playerId: pid, correct })
                      }
                      onRevealAnswer={() => sendWs({ type: 'host:reveal_jeopardy_answer' })}
                      onReturnToBoard={() => sendWs({ type: 'host:return_to_board' })}
                      onAdjustScore={(pid, delta) =>
                        sendWs({ type: 'host:adjust_player_score', playerId: pid, delta })
                      }
                      onEndGame={() => sendWs({ type: 'host:end_game' })}
                    />
                  )}

                {liveSession.mode === 'family_feud' &&
                  liveSession.phase !== 'lobby' &&
                  liveSession.phase !== 'game_over' && (
                    <FamilyFeudArena
                      session={liveSession}
                      isHost
                      onSetFaceOffParticipant={(team, pid) =>
                        sendWs({ type: 'host:feud_set_participant', team, playerId: pid })
                      }
                      onResetFaceOffBuzzer={() =>
                        sendWs({ type: 'host:reset_faceoff_buzzer' })
                      }
                      onReadyPlayOrPass={() =>
                        sendWs({ type: 'host:feud_faceoff_ready_decision' })
                      }
                      onSetDecision={(team, decision) =>
                        sendWs({ type: 'host:set_feud_decision', team, decision })
                      }
                      onRevealTile={(tileId) =>
                        sendWs({ type: 'host:reveal_feud_tile', tileId })
                      }
                      onAddStrike={() => sendWs({ type: 'host:add_feud_strike' })}
                      onResolveSteal={(success) =>
                        sendWs({ type: 'host:resolve_feud_steal', success })
                      }
                      onAwardPot={(team) =>
                        sendWs({ type: 'host:award_feud_pot', team })
                      }
                      onNextRound={() => sendWs({ type: 'host:next_feud_round' })}
                      onEndRound={() => sendWs({ type: 'host:feud_end_round' })}
                      onAdjustTeamScore={(team, delta) =>
                        sendWs({ type: 'host:adjust_team_score', team, delta })
                      }
                      onFastMoneyLockFinalists={(payload) =>
                        sendWs({ type: 'host:feud_fm_lock_finalists', ...payload })
                      }
                      onFastMoneyRevealNext={() =>
                        sendWs({ type: 'host:feud_fm_reveal_next' })
                      }
                      onFastMoneySetup={(patch) =>
                        sendWs({ type: 'host:fast_money_setup', ...patch })
                      }
                      onFastMoneyTimer={(action) =>
                        sendWs({ type: 'host:fast_money_timer', action })
                      }
                      onFastMoneyEntry={(patch) =>
                        sendWs({ type: 'host:fast_money_entry', ...patch })
                      }
                      onFastMoneyFinish={() => sendWs({ type: 'host:fast_money_finish' })}
                      onEndGame={() => sendWs({ type: 'host:end_game' })}
                    />
                  )}

                {liveSession.mode === 'millionaire' &&
                  liveSession.phase === 'millionaire_hot_seat' && (
                    <MillionaireArena
                      session={liveSession}
                      isHost
                      onSelectHotSeat={(pid) =>
                        sendWs({ type: 'host:millionaire_select_hot_seat', playerId: pid })
                      }
                      onOpenFastestFinger={() =>
                        sendWs({ type: 'host:millionaire_open_fastest_finger' })
                      }
                      onLockAnswer={(optionIndex) =>
                        sendWs({ type: 'host:millionaire_lock_answer', optionIndex })
                      }
                      onRevealResult={() =>
                        sendWs({ type: 'host:millionaire_reveal_result' })
                      }
                      onNextQuestion={() =>
                        sendWs({ type: 'host:millionaire_next_question' })
                      }
                      onWalkAway={() => sendWs({ type: 'host:millionaire_walk_away' })}
                      onEndRound={() => sendWs({ type: 'host:millionaire_end_round' })}
                      onUseLifeline={(lifeline) =>
                        sendWs({ type: 'host:millionaire_use_lifeline', lifeline })
                      }
                      onCloseAudiencePoll={() =>
                        sendWs({ type: 'host:millionaire_close_audience_poll' })
                      }
                      onNewContestant={(pid) =>
                        sendWs({ type: 'host:millionaire_new_contestant', playerId: pid })
                      }
                      onEndGame={() => sendWs({ type: 'host:end_game' })}
                    />
                  )}

                {liveSession.mode === 'the_floor' &&
                  (liveSession.phase === 'floor_grid' || liveSession.phase === 'floor_duel') && (
                    <TheFloorArena
                      session={liveSession}
                      isHost
                      onStartDuel={(payload) =>
                        sendWs({ type: 'host:floor_start_duel', ...payload })
                      }
                      onAddPlayer={(name) => sendWs({ type: 'host:add_player', name })}
                      onUpdateSettings={(payload) =>
                        sendWs({ type: 'host:floor_update_settings', ...payload })
                      }
                      onAddCategory={(payload) =>
                        sendWs({ type: 'host:floor_add_category', ...payload })
                      }
                      onCorrect={() => sendWs({ type: 'host:floor_correct' })}
                      onPass={() => sendWs({ type: 'host:floor_pass' })}
                      onTogglePause={() => sendWs({ type: 'host:floor_toggle_pause' })}
                      onReturnToGrid={() => sendWs({ type: 'host:floor_return_to_grid' })}
                      onEndGame={() => sendWs({ type: 'host:end_game' })}
                    />
                  )}

                {liveSession.mode === 'bingo' &&
                  (liveSession.phase === 'bingo_playing' ||
                    liveSession.phase === 'bingo_round_end') && (
                    <BingoArena
                      session={liveSession}
                      isHost
                      onSpinBall={() => sendWs({ type: 'host:bingo_spin_ball' })}
                      onToggleAutoDraw={(active, sec) =>
                        sendWs({
                          type: 'host:bingo_set_autodraw',
                          active,
                          autoDrawSec: sec,
                        })
                      }
                      onNextRound={() => sendWs({ type: 'host:bingo_next_round' })}
                      onEndRound={() => sendWs({ type: 'host:bingo_end_round' })}
                      onUpdateRoundConfig={(rounds, autoDrawSec) =>
                        sendWs({
                          type: 'host:bingo_update_config',
                          rounds,
                          autoDrawSec,
                        })
                      }
                      onEndMatch={() => sendWs({ type: 'host:end_game' })}
                    />
                  )}

                {liveSession.mode === 'deal_or_no_deal' &&
                  liveSession.phase.startsWith('dond_') && (
                    <DealOrNoDealArena
                      session={liveSession}
                      isHost
                      onSelectActivePlayer={(pid) =>
                        sendWs({ type: 'host:dond_select_active_player', playerId: pid })
                      }
                      onPickPersonalCase={(caseNumber) =>
                        sendWs({ type: 'host:dond_pick_personal_case', caseNumber })
                      }
                      onLockSetup={(caseNumber) =>
                        sendWs({ type: 'host:dond_lock_setup', caseNumber })
                      }
                      onOpenCase={(caseNumber) =>
                        sendWs({ type: 'host:dond_open_case', caseNumber })
                      }
                      onRespondOffer={(choice) =>
                        sendWs({ type: 'host:dond_respond_offer', choice })
                      }
                      onResolveVotes={() => sendWs({ type: 'host:dond_resolve_votes' })}
                      onEndRound={() => sendWs({ type: 'host:dond_end_round' })}
                      onEndGame={() => sendWs({ type: 'host:end_game' })}
                    />
                  )}

                {liveSession.mode === 'smarter_5th_grader' &&
                  liveSession.phase.startsWith('smarter_') && (
                    <Smarter5thArena
                      session={liveSession}
                      isHost
                      onPresentCategories={() =>
                        sendWs({ type: 'host:smarter_present_categories' })
                      }
                      onPresentQuestion={(tileId) =>
                        sendWs({ type: 'host:smarter_present_question', tileId })
                      }
                      onForceReveal={() =>
                        sendWs({ type: 'host:smarter_force_reveal' })
                      }
                      onNextStep={() =>
                        sendWs({ type: 'host:smarter_next_step' })
                      }
                      onUpdateSettings={(answerTimerSec, finalTimerSec) =>
                        sendWs({
                          type: 'host:smarter_update_settings',
                          answerTimerSec,
                          finalTimerSec,
                        })
                      }
                      onEndGame={() => sendWs({ type: 'host:end_game' })}
                    />
                  )}

                {liveSession.mode === 'mafia_werewolf' &&
                  liveSession.phase.startsWith('mafia_') && (
                    <MafiaWerewolfArena
                      session={liveSession}
                      isHost
                      onStartNight={() => sendWs({ type: 'host:mafia_start_night' })}
                      onAdvanceNightStage={() =>
                        sendWs({ type: 'host:mafia_advance_night_stage' })
                      }
                      onStartDiscussion={() => sendWs({ type: 'host:mafia_start_discussion' })}
                      onStartVoting={() => sendWs({ type: 'host:mafia_start_voting' })}
                      onCloseVoting={() => sendWs({ type: 'host:mafia_close_voting' })}
                      onUpdateSettings={(settings) =>
                        sendWs({ type: 'host:mafia_update_settings', settings })
                      }
                      onAdjustTimer={(action, deltaSec) =>
                        sendWs({ type: 'host:mafia_adjust_timer', action, deltaSec })
                      }
                      onPlayAgain={() => sendWs({ type: 'host:mafia_play_again' })}
                      onEndGame={() => sendWs({ type: 'host:end_game' })}
                    />
                  )}

                {liveSession.mode === 'scattergories' &&
                  liveSession.phase.startsWith('scatter_') && (
                    <ScattergoriesArena
                      session={liveSession}
                      isHost
                      onRerollLetter={() => sendWs({ type: 'host:scatter_reroll_letter' })}
                      onAdjustTimer={(action, deltaSec, seconds) =>
                        sendWs({ type: 'host:scatter_adjust_timer', action, deltaSec, seconds })
                      }
                      onNextQuestion={() => sendWs({ type: 'host:scatter_next_question' })}
                      onEndAnswering={() => sendWs({ type: 'host:scatter_end_answering' })}
                      onReviewNav={(direction, index) =>
                        sendWs({ type: 'host:scatter_review_nav', direction, index })
                      }
                      onChallenge={(categoryIndex, targetPlayerId) =>
                        sendWs({ type: 'host:scatter_challenge', categoryIndex, targetPlayerId })
                      }
                      onResolveChallenge={() =>
                        sendWs({ type: 'host:scatter_resolve_challenge' })
                      }
                      onOverrideAnswer={(categoryIndex, targetPlayerId, override) =>
                        sendWs({
                          type: 'host:scatter_override_answer',
                          categoryIndex,
                          targetPlayerId,
                          override,
                        })
                      }
                      onLinkDuplicates={(categoryIndex, playerIds) =>
                        sendWs({ type: 'host:scatter_link_duplicates', categoryIndex, playerIds })
                      }
                      onUnlinkDuplicate={(categoryIndex, targetPlayerId) =>
                        sendWs({
                          type: 'host:scatter_unlink_duplicate',
                          categoryIndex,
                          targetPlayerId,
                        })
                      }
                      onFinishRound={() => sendWs({ type: 'host:scatter_finish_round' })}
                      onNextRound={() => sendWs({ type: 'host:scatter_next_round' })}
                      onEndGame={() => sendWs({ type: 'host:end_game' })}
                    />
                  )}

                {liveSession.phase === 'game_over' && (
                  <WinnersPodium
                    session={liveSession}
                    isHost
                    onMafiaPlayAgain={() => sendWs({ type: 'host:mafia_play_again' })}
                    onScatterPlayAgain={() => sendWs({ type: 'host:scatter_play_again' })}
                    onBackToLibrary={() => setActiveTab('library')}
                    onCloseSession={() => {
                      sendWs({ type: 'host:close_session' });
                      disconnectSocket();
                      setLiveSession(null);
                      setSessionRole(null);
                      setHostToken(null);
                      setActiveTab('library');
                      void fetchHistory();
                    }}
                  />
                )}
              </>
            )}
          </div>
        )}

        {activeTab === 'history' && (
          <HistoryView
            history={history}
            loading={historyLoading}
            onRequestResetHistory={handleRequestResetHistory}
          />
        )}

        {activeTab === 'help' && (
          <HelpCenterView
            onOpenHowToPlay={(mode) => setHowToPlay({ open: true, mode })}
          />
        )}
      </main>

      {/* Modals & Minimized AI Generator Pill */}
      {editorState.open && (
        <GameEditorModal
          open={editorState.open}
          initialGame={editorState.game}
          authPin={editorState.authPin}
          onClose={() => setEditorState({ open: false, game: null })}
          onSave={handleSaveGame}
        />
      )}

      <AiGeneratorModal
        status={aiStatus}
        setStatus={setAiStatus}
        onSaveDraftToLibrary={async (draft) => {
          await handleSaveGame(draft);
        }}
        onOpenDraftInEditor={(draft) =>
          setEditorState({ open: true, game: draft })
        }
      />

      <PinPromptModal
        open={pinModal.open}
        title={pinModal.title}
        description={pinModal.description}
        error={pinModal.error}
        busy={pinModal.busy}
        onCancel={() => setPinModal((p) => ({ ...p, open: false, error: null }))}
        onSubmit={(pin) => void pinModal.onVerify(pin)}
      />

      <HowToPlayModal
        open={howToPlay.open}
        mode={howToPlay.mode}
        syncedState={
          sessionRole === 'host' && liveSession ? liveSession.howToPlaySync : undefined
        }
        onSyncChange={
          sessionRole === 'host' && liveSession
            ? (next) => sendWs({ type: 'host:sync_how_to_play', ...next })
            : undefined
        }
        onClose={() => {
          setHowToPlay((p) => ({ ...p, open: false }));
          if (sessionRole === 'host' && liveSession) {
            sendWs({
              type: 'host:sync_how_to_play',
              open: false,
              playing: false,
              slideIndex: 0,
            });
          }
        }}
      />
    </div>
  );
}
