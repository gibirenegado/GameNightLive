import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Crown,
  Flame,
  Image as ImageIcon,
  Layers,
  Pause,
  Play,
  Plus,
  RotateCcw,
  SkipForward,
  Sparkles,
  Swords,
  Trash2,
  Trophy,
  Upload,
  Users,
  X,
} from 'lucide-react';
import type { FloorCategoryType, FloorItem, FloorPromptType, LiveSessionState } from '../types';
import { FLOOR_CATEGORY_TYPES, FLOOR_PRESET_CATEGORIES } from '../data/floorPresets';
import { FLOOR_FLAG_CATALOG, FLOOR_PICTURE_CATALOG } from './floorPictures';
import { formatPeso } from '../utils/format';
import { apiFetch, resolveAssetOrApiUrl } from '../utils/api';
import { readAndResizeFloorImageFile } from '../utils/imageUpload';
import { FloorVisualPrompt } from './FloorVisualPrompt';

interface TheFloorArenaProps {
  session: LiveSessionState;
  isHost: boolean;
  isProjector?: boolean;
  onStartDuel?: (payload: {
    categoryId: string;
    playerAId: string;
    playerAName: string;
    playerBId: string;
    playerBName: string;
    startingClockSec?: number;
  }) => void;
  onAddPlayer?: (name: string) => void;
  onUpdateSettings?: (payload: {
    startingClockSec: number;
    passPenaltySec: number;
    duelWinPrize: number;
  }) => void;
  onAddCategory?: (payload: {
    title: string;
    categoryType: FloorCategoryType;
    items: FloorItem[];
  }) => void;
  onCorrect?: () => void;
  onPass?: () => void;
  onTogglePause?: () => void;
  onReturnToGrid?: () => void;
  onEndGame?: () => void;
}

function getCategoryLabel(categoryType: FloorCategoryType): string {
  return FLOOR_CATEGORY_TYPES.find((t) => t.type === categoryType)?.label || 'Custom';
}

export const TheFloorArena: React.FC<TheFloorArenaProps> = ({
  session,
  isHost,
  isProjector = false,
  onStartDuel,
  onAddPlayer,
  onUpdateSettings,
  onAddCategory,
  onCorrect,
  onPass,
  onTogglePause,
  onReturnToGrid,
  onEndGame,
}) => {
  const fl = session.theFloor;
  if (!fl) return null;

  const [selectedCategoryId, setSelectedCategoryId] = useState<string>(
    fl.categories[0]?.id || ''
  );
  const [playerASelection, setPlayerASelection] = useState<string>(
    session.players[0]?.id || 'custom'
  );
  const [playerACustomName, setPlayerACustomName] = useState<string>('Challenger');
  const [playerBSelection, setPlayerBSelection] = useState<string>(
    session.players[1]?.id || session.players[0]?.id || 'custom'
  );
  const [playerBCustomName, setPlayerBCustomName] = useState<string>('Defender');
  const [quickPlayerName, setQuickPlayerName] = useState('');

  // Changeable duel clock & penalty controls
  const [clockSecInput, setClockSecInput] = useState<number>(fl.settings.startingClockSec || 45);
  const [penaltySecInput, setPenaltySecInput] = useState<number>(fl.settings.passPenaltySec || 3);

  // Add Category Modal inside live Floor Grid
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [addTab, setAddTab] = useState<'preset' | 'ai' | 'custom'>('preset');
  const [aiCatTopic, setAiCatTopic] = useState('');
  const [aiCatType, setAiCatType] = useState<FloorCategoryType>('custom');
  const [aiCatLoading, setAiCatLoading] = useState(false);
  const [aiCatError, setAiCatError] = useState<string | null>(null);

  const [customTitle, setCustomTitle] = useState('');
  const [customType, setCustomType] = useState<FloorCategoryType>('custom');
  const [customItems, setCustomItems] = useState<FloorItem[]>([
    { id: 'c_1', promptType: 'image', imageUrl: '', prompt: 'Picture prompt', hint: '', answer: '' },
    { id: 'c_2', promptType: 'image', imageUrl: '', prompt: 'Picture prompt', hint: '', answer: '' },
    { id: 'c_3', promptType: 'image', imageUrl: '', prompt: 'Picture prompt', hint: '', answer: '' },
  ]);
  const [customUploadError, setCustomUploadError] = useState<string | null>(null);

  // Keep clock inputs synced when server updates settings
  useEffect(() => {
    setClockSecInput(fl.settings.startingClockSec || 45);
    setPenaltySecInput(fl.settings.passPenaltySec || 3);
  }, [fl.settings.startingClockSec, fl.settings.passPenaltySec]);

  // Keep selected category valid if categories change
  useEffect(() => {
    if (!fl.categories.some((c) => c.id === selectedCategoryId) && fl.categories.length > 0) {
      setSelectedCategoryId(fl.categories[0].id);
    }
  }, [fl.categories, selectedCategoryId]);

  // Auto-select host-entered roster players on first availability without overriding deliberate custom selection
  const autoPickedRef = useRef<{ a: boolean; b: boolean }>({
    a: Boolean(session.players[0]),
    b: Boolean(session.players[1]),
  });

  useEffect(() => {
    if (!autoPickedRef.current.a && session.players.length > 0) {
      setPlayerASelection(session.players[0].id);
      autoPickedRef.current.a = true;
    }
    if (!autoPickedRef.current.b && session.players.length > 1) {
      setPlayerBSelection(session.players[1].id);
      autoPickedRef.current.b = true;
    } else if (!autoPickedRef.current.b && session.players.length === 1 && playerBSelection === 'custom') {
      setPlayerBSelection(session.players[0].id);
    }
  }, [session.players, playerBSelection]);

  // Smooth client clock interpolation during active duel
  const syncRef = useRef<{
    clockAMs: number;
    clockBMs: number;
    activeTurn: 'A' | 'B';
    paused: boolean;
    winnerSide: 'A' | 'B' | null;
    receivedAt: number;
  }>({
    clockAMs: 45000,
    clockBMs: 45000,
    activeTurn: 'A',
    paused: true,
    winnerSide: null,
    receivedAt: Date.now(),
  });

  const [displayClocks, setDisplayClocks] = useState<{ aMs: number; bMs: number }>({
    aMs: (fl.settings.startingClockSec || 45) * 1000,
    bMs: (fl.settings.startingClockSec || 45) * 1000,
  });

  useEffect(() => {
    const duel = fl.activeDuel;
    if (!duel) return;
    syncRef.current = {
      clockAMs: duel.clockAMs,
      clockBMs: duel.clockBMs,
      activeTurn: duel.activeTurn,
      paused: duel.paused,
      winnerSide: duel.winnerSide,
      receivedAt: Date.now(),
    };
    setDisplayClocks({ aMs: duel.clockAMs, bMs: duel.clockBMs });
  }, [
    fl.activeDuel?.clockAMs,
    fl.activeDuel?.clockBMs,
    fl.activeDuel?.activeTurn,
    fl.activeDuel?.paused,
    fl.activeDuel?.winnerSide,
    fl.activeDuel?.lastPenaltyNonce,
    fl.activeDuel?.solvedA,
    fl.activeDuel?.solvedB,
  ]);

  useEffect(() => {
    if (session.phase !== 'floor_duel' || !fl.activeDuel) return;
    const interval = setInterval(() => {
      const snap = syncRef.current;
      if (snap.paused || snap.winnerSide) {
        setDisplayClocks({ aMs: snap.clockAMs, bMs: snap.clockBMs });
        return;
      }
      const elapsed = Date.now() - snap.receivedAt;
      if (snap.activeTurn === 'A') {
        setDisplayClocks({
          aMs: Math.max(0, snap.clockAMs - elapsed),
          bMs: snap.clockBMs,
        });
      } else {
        setDisplayClocks({
          aMs: snap.clockAMs,
          bMs: Math.max(0, snap.clockBMs - elapsed),
        });
      }
    }, 50);
    return () => clearInterval(interval);
  }, [session.phase, Boolean(fl.activeDuel)]);

  // Penalty flash badge animation
  const [penaltyFlash, setPenaltyFlash] = useState<'A' | 'B' | null>(null);
  useEffect(() => {
    if (!fl.activeDuel || fl.activeDuel.lastPenaltyNonce === 0) return;
    setPenaltyFlash(fl.activeDuel.lastPenaltyTurn);
    const t = setTimeout(() => setPenaltyFlash(null), 950);
    return () => clearTimeout(t);
  }, [fl.activeDuel?.lastPenaltyNonce]);

  // Host keyboard shortcuts during active duel: Space/Right = Correct, P = Pass
  useEffect(() => {
    if (!isHost || session.phase !== 'floor_duel' || !fl.activeDuel || fl.activeDuel.winnerSide) {
      return;
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.code === 'Space' || e.code === 'ArrowRight') {
        e.preventDefault();
        onCorrect?.();
      } else if (e.key === 'p' || e.key === 'P') {
        e.preventDefault();
        onPass?.();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isHost, session.phase, fl.activeDuel?.winnerSide, onCorrect, onPass]);

  const resolvedPlayerA = useMemo(() => {
    if (playerASelection !== 'custom') {
      const p = session.players.find((pl) => pl.id === playerASelection);
      if (p) return { id: p.id, name: p.name };
    }
    return { id: 'custom_a', name: playerACustomName.trim() || 'Challenger' };
  }, [playerASelection, playerACustomName, session.players]);

  const resolvedPlayerB = useMemo(() => {
    if (playerBSelection !== 'custom') {
      const p = session.players.find((pl) => pl.id === playerBSelection);
      if (p) return { id: p.id, name: p.name };
    }
    return { id: 'custom_b', name: playerBCustomName.trim() || 'Defender' };
  }, [playerBSelection, playerBCustomName, session.players]);

  const handleApplyClockSettings = (nextClock: number, nextPenalty: number) => {
    const cleanClock = Math.max(10, Math.min(180, Math.round(nextClock || 45)));
    const cleanPenalty = Math.max(1, Math.min(15, Math.round(nextPenalty || 3)));
    setClockSecInput(cleanClock);
    setPenaltySecInput(cleanPenalty);
    onUpdateSettings?.({
      startingClockSec: cleanClock,
      passPenaltySec: cleanPenalty,
      duelWinPrize: fl.settings.duelWinPrize,
    });
  };

  const handleGenerateAiCategory = async () => {
    if (!aiCatTopic.trim()) return;
    setAiCatLoading(true);
    setAiCatError(null);
    try {
      const data = await apiFetch<{
        category?: { title: string; categoryType: FloorCategoryType; items: FloorItem[] };
      }>('/api/ai/floor-category', {
        method: 'POST',
        body: JSON.stringify({
          topic: aiCatTopic.trim(),
          categoryType: aiCatType,
          itemCount: 14,
        }),
      });
      if (!data.category) {
        throw new Error('Failed to generate category');
      }
      onAddCategory?.({
        title: data.category.title,
        categoryType: data.category.categoryType,
        items: data.category.items,
      });
      setAiCatTopic('');
      setShowAddCategory(false);
    } catch (err) {
      setAiCatError(err instanceof Error ? err.message : 'Generation failed');
    } finally {
      setAiCatLoading(false);
    }
  };

  const handleSaveCustomCategory = () => {
    const cleanTitle = customTitle.trim();
    const validItems = customItems.filter(
      (it) =>
        Boolean(it.answer.trim()) &&
        Boolean(it.imageUrl?.trim() || it.visualCode?.trim() || it.prompt.trim())
    );
    if (!cleanTitle || validItems.length === 0) return;
    onAddCategory?.({
      title: cleanTitle,
      categoryType: customType,
      items: validItems.map((it, idx) => ({
        ...it,
        id: `custom_item_${Date.now()}_${idx}`,
        prompt: it.prompt.trim() || 'Picture prompt',
        answer: it.answer.trim(),
        hint: it.hint?.trim() || '',
      })),
    });
    setCustomTitle('');
    setCustomUploadError(null);
    setCustomItems([
      { id: 'c_1', promptType: 'image', imageUrl: '', prompt: 'Picture prompt', hint: '', answer: '' },
      { id: 'c_2', promptType: 'image', imageUrl: '', prompt: 'Picture prompt', hint: '', answer: '' },
      { id: 'c_3', promptType: 'image', imageUrl: '', prompt: 'Picture prompt', hint: '', answer: '' },
    ]);
    setShowAddCategory(false);
  };

  // --- DUEL VIEW ---
  if (session.phase === 'floor_duel' && fl.activeDuel) {
    const duel = fl.activeDuel;
    const isATurn = duel.activeTurn === 'A' && !duel.winnerSide;
    const isBTurn = duel.activeTurn === 'B' && !duel.winnerSide;
    const aSec = (displayClocks.aMs / 1000).toFixed(1);
    const bSec = (displayClocks.bMs / 1000).toFixed(1);
    const aPct = Math.max(0, Math.min(100, (displayClocks.aMs / (duel.startingClockSec * 1000)) * 100));
    const bPct = Math.max(0, Math.min(100, (displayClocks.bMs / (duel.startingClockSec * 1000)) * 100));

    return (
      <div
        className={
          isProjector ? 'w-full h-full flex flex-col gap-3 min-h-0' : 'space-y-4'
        }
      >
        {/* Top Duel Matchup Banner */}
        <div
          className={`flex flex-wrap items-center justify-between gap-3 bg-[#07101C] border border-cyan-500/40 rounded-2xl px-4 ${
            isProjector ? 'py-2.5 shrink-0' : 'py-3'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-cyan-300 bg-cyan-500/15 border border-cyan-400/30 rounded-md px-2.5 py-1">
              <Swords className="w-3.5 h-3.5" />
              {getCategoryLabel(duel.categoryType)}
            </span>
            <h2 className="font-display font-extrabold text-lg sm:text-xl text-white">
              {duel.categoryTitle}
            </h2>
          </div>
          <div className="flex items-center gap-3 text-xs text-slate-300 font-semibold">
            <span className="font-mono tabular-nums text-amber-300">
              Clock: {duel.startingClockSec}s
            </span>
            <span className="text-slate-600">|</span>
            <span className="font-mono tabular-nums text-rose-300">
              Pass Penalty: -{fl.settings.passPenaltySec}s
            </span>
            <span className="text-slate-600">|</span>
            <span className="font-mono tabular-nums text-emerald-400">
              Prize: {formatPeso(fl.settings.duelWinPrize)}
            </span>
          </div>
        </div>

        {/* Dual Clocks + Central Visual Prompt */}
        <div
          className={`grid grid-cols-1 lg:grid-cols-12 items-stretch ${
            isProjector ? 'flex-1 min-h-0 gap-3' : 'gap-4'
          }`}
        >
          {/* Player A Clock */}
          <div
            className={`lg:col-span-3 rounded-2xl border-2 p-5 flex flex-col justify-between transition-all relative overflow-hidden ${
              duel.winnerSide === 'A'
                ? 'bg-emerald-950/50 border-emerald-400 shadow-lg shadow-emerald-500/20'
                : duel.winnerSide === 'B'
                  ? 'bg-rose-950/40 border-rose-500/70 opacity-75'
                  : isATurn
                    ? 'bg-cyan-950/40 border-cyan-400 shadow-xl shadow-cyan-500/20'
                    : 'bg-slate-900/80 border-slate-800'
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-xs font-bold uppercase tracking-widest text-cyan-300">
                  Challenger
                </span>
                {isATurn && !duel.paused && (
                  <span className="text-[11px] font-bold uppercase tracking-wider bg-cyan-500 text-slate-950 px-2 py-0.5 rounded">
                    Active Turn
                  </span>
                )}
                {duel.winnerSide === 'A' && (
                  <span className="text-[11px] font-bold uppercase tracking-wider bg-emerald-400 text-slate-950 px-2 py-0.5 rounded">
                    Winner
                  </span>
                )}
              </div>
              <p className="font-display font-extrabold text-xl sm:text-2xl text-white truncate">
                {duel.playerAName}
              </p>
            </div>

            <div className="my-5 text-center relative">
              <div
                className={`font-mono font-black tabular-nums tracking-tight text-5xl sm:text-6xl ${
                  displayClocks.aMs <= 5000
                    ? 'text-rose-400'
                    : isATurn
                      ? 'text-cyan-300'
                      : 'text-slate-200'
                }`}
              >
                {aSec}s
              </div>
              {penaltyFlash === 'A' && (
                <div className="mt-2 inline-flex items-center gap-1 bg-rose-600 text-white text-xs font-black px-2.5 py-1 rounded-md animate-bounce">
                  -{fl.settings.passPenaltySec}s PENALTY
                </div>
              )}
            </div>

            <div className="space-y-2">
              <div className="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className={`h-full transition-all duration-75 ${
                    displayClocks.aMs <= 5000 ? 'bg-rose-500' : 'bg-cyan-400'
                  }`}
                  style={{ width: `${aPct}%` }}
                />
              </div>
              <div className="flex justify-between text-xs text-slate-400 font-mono tabular-nums">
                <span>Solved: {duel.solvedA}</span>
                <span>Passes: {duel.passesA}</span>
              </div>
            </div>
          </div>

          {/* Center Arena Prompt or Winner Card */}
          <div className="lg:col-span-6 flex flex-col justify-between gap-4 min-h-0">
            {duel.winnerSide ? (
              <div className="flex-1 rounded-2xl border-2 border-amber-400/70 bg-gradient-to-b from-slate-900 to-slate-950 p-6 sm:p-8 flex flex-col items-center justify-center text-center shadow-2xl">
                <div className="w-16 h-16 rounded-2xl bg-amber-400/20 border border-amber-400/50 flex items-center justify-center mb-4">
                  <Trophy className="w-9 h-9 text-amber-400" />
                </div>
                <p className="text-xs font-bold uppercase tracking-widest text-rose-400 mb-1">
                  {duel.loserName}&apos;s Clock Hit 0.0s — Eliminated
                </p>
                <h3 className="font-display font-black text-3xl sm:text-4xl text-white mb-2">
                  {duel.winnerName} Wins the Floor!
                </h3>
                <p className="text-sm text-slate-300 mb-5">
                  Conquered <span className="font-semibold text-cyan-300">{duel.categoryTitle}</span> and
                  earned{' '}
                  <span className="font-mono font-bold text-emerald-400">
                    {formatPeso(fl.settings.duelWinPrize)}
                  </span>
                </p>
                {isHost && (onReturnToGrid || onEndGame) && (
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    {onReturnToGrid && (
                      <button
                        type="button"
                        onClick={onReturnToGrid}
                        className="inline-flex items-center gap-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold px-6 py-3 text-sm transition cursor-pointer"
                      >
                        <Layers className="w-4 h-4" />
                        Return to Floor Grid
                      </button>
                    )}
                    {onEndGame && (
                      <button
                        type="button"
                        onClick={onEndGame}
                        className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-200 font-semibold px-5 py-3 text-sm transition cursor-pointer"
                      >
                        <Trophy className="w-4 h-4 text-amber-400" />
                        End Game
                      </button>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <>
                <div className="relative flex-1 min-h-0 flex flex-col justify-center bg-slate-900/90 border border-slate-800 rounded-2xl p-4 sm:p-6 overflow-hidden">
                  {duel.paused && (
                    <div className="mb-3 rounded-lg bg-amber-500/20 border border-amber-400/40 px-3 py-1.5 text-center text-xs font-bold uppercase tracking-widest text-amber-300">
                      Clock Paused by Host
                    </div>
                  )}

                  {duel.currentItem ? (
                    <FloorVisualPrompt
                      categoryType={duel.categoryType}
                      promptType={duel.currentItem.promptType}
                      visualCode={duel.currentItem.visualCode}
                      imageUrl={duel.currentItem.imageUrl}
                      prompt={duel.currentItem.prompt}
                      hint={duel.currentItem.hint}
                    />
                  ) : (
                    <div className="py-16 text-center text-slate-400">Loading next prompt...</div>
                  )}

                  {duel.lastResolved && (
                    <div
                      className={`mt-4 rounded-xl px-4 py-2 text-center text-xs font-bold border ${
                        duel.lastResolved.action === 'correct'
                          ? 'bg-emerald-500/15 border-emerald-400/30 text-emerald-300'
                          : 'bg-rose-500/15 border-rose-400/30 text-rose-300'
                      }`}
                    >
                      Previous: {duel.lastResolved.text}
                    </div>
                  )}
                </div>

                {/* Host Controls Bar */}
                {isHost && (
                  <div className="rounded-2xl bg-slate-900 border border-slate-700 p-4 space-y-3">
                    {duel.currentItem?.answer && (
                      <div className="rounded-xl bg-slate-950 border border-amber-400/40 px-4 py-2.5 flex items-center justify-between gap-3">
                        <span className="text-[11px] font-bold uppercase tracking-widest text-amber-400">
                          Host Answer Key
                        </span>
                        <span className="font-display font-extrabold text-lg sm:text-xl text-white">
                          {duel.currentItem.answer}
                        </span>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={onCorrect}
                        className="rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black py-3.5 px-4 flex items-center justify-center gap-2 text-base shadow-lg shadow-emerald-500/20 transition cursor-pointer"
                      >
                        <CheckCircle2 className="w-5 h-5" />
                        Correct (Switch Turn)
                        <span className="text-[11px] font-mono bg-slate-950/20 px-1.5 py-0.5 rounded ml-1">
                          Space
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={onPass}
                        className="rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-black py-3.5 px-4 flex items-center justify-center gap-2 text-base shadow-lg shadow-rose-600/20 transition cursor-pointer"
                      >
                        <SkipForward className="w-5 h-5" />
                        Pass (-{fl.settings.passPenaltySec}s Penalty)
                        <span className="text-[11px] font-mono bg-black/25 px-1.5 py-0.5 rounded ml-1">
                          P
                        </span>
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <button
                        type="button"
                        onClick={onTogglePause}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-1.5 text-xs font-semibold cursor-pointer"
                      >
                        {duel.paused ? (
                          <>
                            <Play className="w-3.5 h-3.5 text-emerald-400" />
                            Resume Clock
                          </>
                        ) : (
                          <>
                            <Pause className="w-3.5 h-3.5 text-amber-400" />
                            Pause Clock
                          </>
                        )}
                      </button>

                      <div className="flex flex-wrap items-center gap-2">
                        {onReturnToGrid && (
                          <button
                            type="button"
                            onClick={onReturnToGrid}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/50 bg-amber-400/10 hover:bg-amber-400/20 text-amber-300 px-3 py-1.5 text-xs font-bold cursor-pointer"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            End Round (Grid)
                          </button>
                        )}
                        {onEndGame && (
                          <button
                            type="button"
                            onClick={onEndGame}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 px-3 py-1.5 text-xs font-semibold cursor-pointer"
                          >
                            <Trophy className="w-3.5 h-3.5 text-amber-400" />
                            End Game
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Player B Clock */}
          <div
            className={`lg:col-span-3 rounded-2xl border-2 p-5 flex flex-col justify-between transition-all relative overflow-hidden ${
              duel.winnerSide === 'B'
                ? 'bg-emerald-950/50 border-emerald-400 shadow-lg shadow-emerald-500/20'
                : duel.winnerSide === 'A'
                  ? 'bg-rose-950/40 border-rose-500/70 opacity-75'
                  : isBTurn
                    ? 'bg-amber-950/40 border-amber-400 shadow-xl shadow-amber-500/20'
                    : 'bg-slate-900/80 border-slate-800'
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-xs font-bold uppercase tracking-widest text-amber-300">
                  Defender
                </span>
                {isBTurn && !duel.paused && (
                  <span className="text-[11px] font-bold uppercase tracking-wider bg-amber-400 text-slate-950 px-2 py-0.5 rounded">
                    Active Turn
                  </span>
                )}
                {duel.winnerSide === 'B' && (
                  <span className="text-[11px] font-bold uppercase tracking-wider bg-emerald-400 text-slate-950 px-2 py-0.5 rounded">
                    Winner
                  </span>
                )}
              </div>
              <p className="font-display font-extrabold text-xl sm:text-2xl text-white truncate">
                {duel.playerBName}
              </p>
            </div>

            <div className="my-5 text-center relative">
              <div
                className={`font-mono font-black tabular-nums tracking-tight text-5xl sm:text-6xl ${
                  displayClocks.bMs <= 5000
                    ? 'text-rose-400'
                    : isBTurn
                      ? 'text-amber-300'
                      : 'text-slate-200'
                }`}
              >
                {bSec}s
              </div>
              {penaltyFlash === 'B' && (
                <div className="mt-2 inline-flex items-center gap-1 bg-rose-600 text-white text-xs font-black px-2.5 py-1 rounded-md animate-bounce">
                  -{fl.settings.passPenaltySec}s PENALTY
                </div>
              )}
            </div>

            <div className="space-y-2">
              <div className="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className={`h-full transition-all duration-75 ${
                    displayClocks.bMs <= 5000 ? 'bg-rose-500' : 'bg-amber-400'
                  }`}
                  style={{ width: `${bPct}%` }}
                />
              </div>
              <div className="flex justify-between text-xs text-slate-400 font-mono tabular-nums">
                <span>Solved: {duel.solvedB}</span>
                <span>Passes: {duel.passesB}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- FLOOR GRID VIEW ---
  const selectedCategory =
    fl.categories.find((c) => c.id === selectedCategoryId) || fl.categories[0];

  return (
    <div
      className={isProjector ? 'w-full h-full flex flex-col gap-3 min-h-0' : 'space-y-5'}
    >
      {/* Header Stats Strip */}
      <div
        className={`flex flex-wrap items-center justify-between gap-3 bg-[#07101C] border border-cyan-500/40 rounded-2xl px-4 ${
          isProjector ? 'py-2.5 shrink-0' : 'py-3.5'
        }`}
      >
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-cyan-400">
            The Floor Territory Arena
          </p>
          <h2 className="font-display font-extrabold text-xl text-white">
            Select a Category Square to Duel
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold">
          <div className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 font-mono tabular-nums text-cyan-300">
            Duel Clock: {fl.settings.startingClockSec}s
          </div>
          <div className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 font-mono tabular-nums text-rose-300">
            Pass: -{fl.settings.passPenaltySec}s
          </div>
          <div className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 font-mono tabular-nums text-emerald-400">
            Win Prize: {formatPeso(fl.settings.duelWinPrize)}
          </div>
          {isHost && (
            <button
              type="button"
              onClick={() => setShowAddCategory(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold px-3 py-1.5 transition cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Category
            </button>
          )}
        </div>
      </div>

      {/* Territory Grid */}
      <div
        className={`grid grid-cols-2 sm:grid-cols-3 ${
          fl.categories.length > 12 ? 'lg:grid-cols-6' : 'lg:grid-cols-4'
        } ${
          isProjector ? 'flex-1 min-h-0 gap-2 auto-rows-fr overflow-hidden' : 'gap-3'
        }`}
      >
        {fl.categories.map((cat) => {
          const isSelected = selectedCategory?.id === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              disabled={!isHost}
              onClick={() => isHost && setSelectedCategoryId(cat.id)}
              className={`text-left rounded-2xl border-2 transition-all flex flex-col justify-between ${
                isProjector ? 'p-2.5 min-h-0 overflow-hidden' : 'p-4 min-h-[124px]'
              } ${
                isSelected && isHost
                  ? 'bg-cyan-950/50 border-cyan-400 shadow-lg shadow-cyan-500/20'
                  : cat.conquered
                    ? 'bg-emerald-950/35 border-emerald-500/50 hover:border-emerald-400'
                    : 'bg-slate-900/90 border-slate-800 hover:border-slate-600'
              } ${isHost ? 'cursor-pointer' : 'cursor-default'}`}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {getCategoryLabel(cat.categoryType)}
                </span>
                <span className="font-mono text-[11px] text-slate-400 tabular-nums shrink-0">
                  {cat.itemCount} items
                </span>
              </div>

              <p
                className={`font-display font-extrabold text-white leading-tight ${
                  isProjector ? 'text-xs sm:text-sm my-0.5 line-clamp-2' : 'text-base sm:text-lg my-2'
                }`}
              >
                {cat.title}
              </p>

              <div className="pt-1 border-t border-slate-800/80 flex items-center justify-between text-xs">
                {cat.conquered && cat.ownerName ? (
                  <span className="inline-flex items-center gap-1 text-emerald-300 font-semibold truncate">
                    <Crown className="w-3.5 h-3.5 shrink-0" />
                    {cat.ownerName}
                  </span>
                ) : (
                  <span className="text-slate-400 font-medium">Open Territory</span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Contestants Scoreboard Strip */}
      {session.players.length > 0 && (
        <div
          className={`rounded-2xl bg-slate-900/80 border border-slate-800 ${
            isProjector ? 'px-4 py-2 shrink-0' : 'px-4 py-3'
          }`}
        >
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
            <Users className="w-3.5 h-3.5 text-cyan-400" />
            Floor Contestants ({session.players.length})
          </div>
          <div className="flex flex-wrap gap-2">
            {session.players.slice(0, isProjector ? 8 : undefined).map((p) => {
              const owned = fl.categories.filter((c) => c.ownerPlayerId === p.id).length;
              return (
                <div
                  key={p.id}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-950 px-3 py-1 text-xs"
                >
                  <span className="font-semibold text-white">{p.name}</span>
                  {owned > 0 && (
                    <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-emerald-300">
                      <Crown className="w-3 h-3" />
                      {owned}
                    </span>
                  )}
                  <span className="font-mono tabular-nums font-bold text-amber-300">
                    {formatPeso(p.score)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Host Duel Staging Panel */}
      {isHost && selectedCategory && (
        <div className="rounded-2xl bg-slate-900 border border-slate-800 p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
                Duel Staging Deck
              </span>
              <h3 className="font-display font-bold text-lg text-white">
                Category: <span className="text-cyan-300">{selectedCategory.title}</span> (
                {selectedCategory.itemCount} prompts)
              </h3>
            </div>

            {onAddPlayer && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const val = quickPlayerName.trim();
                  if (!val) return;
                  onAddPlayer(val);
                  setQuickPlayerName('');
                }}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  value={quickPlayerName}
                  onChange={(e) => setQuickPlayerName(e.target.value)}
                  placeholder="Add player name..."
                  className="w-40 sm:w-48 rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!quickPlayerName.trim()}
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-45 text-cyan-300 border border-slate-700 px-3 py-1.5 text-xs font-bold cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Player
                </button>
              </form>
            )}
          </div>

          {/* Contestants + Configurable Clock */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Player A */}
            <div className="rounded-xl bg-slate-950/70 border border-cyan-500/30 p-3.5 space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-cyan-300">
                Player A (Challenger — Goes First)
              </label>
              <select
                value={playerASelection}
                onChange={(e) => setPlayerASelection(e.target.value)}
                className="w-full rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-sm text-white"
              >
                <option value="custom">Custom / Stage Player Name</option>
                {session.players.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({formatPeso(p.score)})
                  </option>
                ))}
              </select>
              {playerASelection === 'custom' && (
                <input
                  type="text"
                  value={playerACustomName}
                  onChange={(e) => setPlayerACustomName(e.target.value)}
                  placeholder="Challenger name"
                  className="w-full rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-sm text-white"
                />
              )}
            </div>

            {/* Player B */}
            <div className="rounded-xl bg-slate-950/70 border border-amber-500/30 p-3.5 space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-amber-300">
                Player B (Defender)
              </label>
              <select
                value={playerBSelection}
                onChange={(e) => setPlayerBSelection(e.target.value)}
                className="w-full rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-sm text-white"
              >
                <option value="custom">Custom / Stage Player Name</option>
                {session.players.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({formatPeso(p.score)})
                  </option>
                ))}
              </select>
              {playerBSelection === 'custom' && (
                <input
                  type="text"
                  value={playerBCustomName}
                  onChange={(e) => setPlayerBCustomName(e.target.value)}
                  placeholder="Defender name"
                  className="w-full rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-sm text-white"
                />
              )}
            </div>

            {/* Changeable Starting Clock + Pass Penalty */}
            <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-3.5 space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-cyan-400" />
                  Duel Clock (Seconds)
                </label>
                <span className="font-mono text-xs font-bold text-cyan-300">{clockSecInput}s</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[30, 45, 60, 90].map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => handleApplyClockSettings(sec, penaltySecInput)}
                    className={`px-2.5 py-1 rounded-md text-xs font-mono font-bold cursor-pointer ${
                      clockSecInput === sec
                        ? 'bg-cyan-500 text-slate-950'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {sec}s
                  </button>
                ))}
                <input
                  type="number"
                  min={10}
                  max={180}
                  value={clockSecInput}
                  onChange={(e) => handleApplyClockSettings(Number(e.target.value), penaltySecInput)}
                  className="w-16 rounded-md bg-slate-900 border border-slate-700 px-2 py-1 text-xs font-mono text-white text-center"
                />
              </div>
              <div className="flex items-center justify-between text-xs pt-1">
                <span className="text-slate-400 font-semibold">Pass Penalty:</span>
                <div className="flex items-center gap-1.5">
                  {[2, 3, 5].map((pSec) => (
                    <button
                      key={pSec}
                      type="button"
                      onClick={() => handleApplyClockSettings(clockSecInput, pSec)}
                      className={`px-2 py-0.5 rounded text-xs font-mono font-bold cursor-pointer ${
                        penaltySecInput === pSec
                          ? 'bg-rose-500 text-white'
                          : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      -{pSec}s
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Start Duel & End Game Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() =>
                onStartDuel?.({
                  categoryId: selectedCategory.id,
                  playerAId: resolvedPlayerA.id,
                  playerAName: resolvedPlayerA.name,
                  playerBId: resolvedPlayerB.id,
                  playerBName: resolvedPlayerB.name,
                  startingClockSec: clockSecInput,
                })
              }
              className="inline-flex items-center gap-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black px-6 py-3.5 text-sm sm:text-base shadow-lg shadow-emerald-500/20 transition cursor-pointer"
            >
              <Flame className="w-5 h-5" />
              Launch Duel: {selectedCategory.title} ({clockSecInput}s Clocks)
            </button>

            {onEndGame && (
              <button
                type="button"
                onClick={onEndGame}
                className="inline-flex items-center gap-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-semibold px-4 py-3 text-xs sm:text-sm cursor-pointer"
              >
                <Trophy className="w-4 h-4 text-amber-400" />
                End Game
              </button>
            )}
          </div>
        </div>
      )}

      {/* Completed Duels Log */}
      {fl.completedDuels.length > 0 && !isProjector && (
        <div className="rounded-2xl bg-slate-900/70 border border-slate-800 p-4">
          <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-3">
            Completed Floor Duels
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {fl.completedDuels.map((d, idx) => (
              <div
                key={idx}
                className="rounded-xl bg-slate-950/80 border border-slate-800 px-3.5 py-2.5 text-xs flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="font-bold text-white truncate">{d.categoryTitle}</p>
                  <p className="text-slate-400 truncate">
                    <span className="text-emerald-400 font-semibold">{d.winnerName}</span> def.{' '}
                    {d.loserName} ({d.timeRemainingSec}s left)
                  </p>
                </div>
                <span className="font-mono font-bold text-amber-400 shrink-0">
                  +{formatPeso(d.prize)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Live + Add Category Modal */}
      {showAddCategory && isHost && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
              <div>
                <h3 className="font-display font-extrabold text-lg text-white">
                  Add Category to The Floor
                </h3>
                <p className="text-xs text-slate-400">
                  Import a ready-made visual pack, generate one with Gemini AI, or write your own.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddCategory(false)}
                className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex gap-2 px-5 pt-4 border-b border-slate-800 pb-3">
              {[
                { id: 'preset', label: `Preset Packs (${FLOOR_PRESET_CATEGORIES.length} Types)` },
                { id: 'ai', label: 'AI Generate Category' },
                { id: 'custom', label: 'Build Custom Category' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setAddTab(tab.id as 'preset' | 'ai' | 'custom')}
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold transition cursor-pointer whitespace-nowrap ${
                    addTab === tab.id
                      ? 'bg-cyan-500 text-slate-950'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="p-5 overflow-y-auto space-y-4">
              {addTab === 'preset' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {FLOOR_PRESET_CATEGORIES.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        onAddCategory?.({
                          title: preset.title,
                          categoryType: preset.categoryType,
                          items: preset.items,
                        });
                        setShowAddCategory(false);
                      }}
                      className="text-left rounded-xl bg-slate-950 border border-slate-800 hover:border-cyan-400 p-3.5 transition cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-bold text-white text-sm">{preset.title}</span>
                        <span className="text-[11px] font-mono text-cyan-300">
                          {preset.items.length} items
                        </span>
                      </div>
                      <p className="text-xs text-slate-400">
                        {FLOOR_CATEGORY_TYPES.find((t) => t.type === preset.categoryType)?.description}
                      </p>
                    </button>
                  ))}
                </div>
              )}

              {addTab === 'ai' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                      Category Topic
                    </label>
                    <input
                      type="text"
                      value={aiCatTopic}
                      onChange={(e) => setAiCatTopic(e.target.value)}
                      placeholder="e.g., 90s Cartoons, World Capitals, Coffee Drinks, Periodic Elements..."
                      className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                      Visual Style / Category Type
                    </label>
                    <select
                      value={aiCatType}
                      onChange={(e) => setAiCatType(e.target.value as FloorCategoryType)}
                      className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm text-white"
                    >
                      {FLOOR_CATEGORY_TYPES.map((t) => (
                        <option key={t.type} value={t.type}>
                          {t.label} — {t.description}
                        </option>
                      ))}
                    </select>
                  </div>
                  {aiCatError && (
                    <div className="rounded-lg bg-rose-500/15 border border-rose-500/40 px-3 py-2 text-xs text-rose-300">
                      {aiCatError}
                    </div>
                  )}
                    <button
                      type="button"
                      disabled={aiCatLoading || !aiCatTopic.trim()}
                      onClick={handleGenerateAiCategory}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-slate-950 font-black py-3 text-sm cursor-pointer"
                    >
                      <Sparkles className="w-4 h-4" />
                      {aiCatLoading ? 'Generating 14 Picture Prompts...' : 'Generate & Add to Floor'}
                    </button>
                  </div>
                )}

              {addTab === 'custom' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-300 mb-1">
                        Category Title
                      </label>
                      <input
                        type="text"
                        value={customTitle}
                        onChange={(e) => setCustomTitle(e.target.value)}
                        placeholder="e.g., Team Photos or Favorite Foods"
                        className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-300 mb-1">
                        Category Type
                      </label>
                      <select
                        value={customType}
                        onChange={(e) => setCustomType(e.target.value as FloorCategoryType)}
                        className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white"
                      >
                        {FLOOR_CATEGORY_TYPES.map((t) => (
                          <option key={t.type} value={t.type}>
                            {t.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {customUploadError && (
                    <div className="rounded-lg bg-rose-500/15 border border-rose-500/40 px-3 py-2 text-xs text-rose-300">
                      {customUploadError}
                    </div>
                  )}

                  <div className="space-y-2.5">
                    {customItems.map((it, idx) => {
                      const effectiveType: FloorPromptType =
                        it.promptType === 'flag'
                          ? 'flag'
                          : it.promptType === 'visual_card' && !it.imageUrl
                            ? 'visual_card'
                            : 'image';
                      return (
                        <div
                          key={it.id}
                          className="rounded-xl bg-slate-950 border border-slate-800 p-3 grid grid-cols-1 sm:grid-cols-12 gap-2 items-center"
                        >
                          <select
                            value={effectiveType}
                            onChange={(e) => {
                              const nextType = e.target.value as FloorPromptType;
                              const next = [...customItems];
                              next[idx] = {
                                ...it,
                                promptType: nextType,
                                visualCode:
                                  nextType === 'flag'
                                    ? it.visualCode?.length === 2
                                      ? it.visualCode
                                      : 'PH'
                                    : nextType === 'visual_card'
                                      ? it.visualCode || FLOOR_PICTURE_CATALOG[0].code
                                      : it.visualCode,
                              };
                              setCustomItems(next);
                            }}
                            className="sm:col-span-3 rounded-lg bg-slate-900 border border-slate-700 px-2 py-1.5 text-xs text-white"
                          >
                            <option value="image">Upload / URL Picture</option>
                            <option value="visual_card">Built-In Picture</option>
                            <option value="flag">Country Flag</option>
                          </select>

                          {effectiveType === 'flag' ? (
                            <select
                              value={(it.visualCode || 'PH').toUpperCase()}
                              onChange={(e) => {
                                const next = [...customItems];
                                const chosen = FLOOR_FLAG_CATALOG.find(
                                  (f) => f.code === e.target.value
                                );
                                next[idx] = {
                                  ...it,
                                  promptType: 'flag',
                                  visualCode: e.target.value,
                                  prompt: 'Country flag picture',
                                  answer: it.answer.trim() ? it.answer : chosen?.label || '',
                                };
                                setCustomItems(next);
                              }}
                              className="sm:col-span-5 rounded-lg bg-slate-900 border border-slate-700 px-2.5 py-1.5 text-xs text-sky-300"
                            >
                              {FLOOR_FLAG_CATALOG.map((f) => (
                                <option key={f.code} value={f.code}>
                                  {f.code} — {f.label}
                                </option>
                              ))}
                            </select>
                          ) : effectiveType === 'visual_card' ? (
                            <select
                              value={it.visualCode || FLOOR_PICTURE_CATALOG[0].code}
                              onChange={(e) => {
                                const next = [...customItems];
                                const chosen = FLOOR_PICTURE_CATALOG.find(
                                  (p) => p.code === e.target.value
                                );
                                next[idx] = {
                                  ...it,
                                  promptType: 'visual_card',
                                  visualCode: e.target.value,
                                  prompt: 'Picture prompt',
                                  answer: it.answer.trim() ? it.answer : chosen?.label || '',
                                };
                                setCustomItems(next);
                              }}
                              className="sm:col-span-5 rounded-lg bg-slate-900 border border-slate-700 px-2.5 py-1.5 text-xs text-cyan-300"
                            >
                              {FLOOR_PICTURE_CATALOG.map((pic) => (
                                <option key={pic.code} value={pic.code}>
                                  {pic.label} ({pic.categoryType})
                                </option>
                              ))}
                            </select>
                          ) : (
                            <div className="sm:col-span-5 flex items-center gap-2">
                              <div className="w-10 h-7 rounded border border-slate-700 bg-slate-900 overflow-hidden shrink-0 flex items-center justify-center">
                                {it.imageUrl ? (
                                  <img
                                    src={resolveAssetOrApiUrl(it.imageUrl)}
                                    alt="Preview"
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <ImageIcon className="w-3.5 h-3.5 text-slate-500" />
                                )}
                              </div>
                              <label className="inline-flex items-center gap-1 rounded border border-cyan-500/50 bg-cyan-500/10 hover:bg-cyan-500/20 px-2 py-1 text-[11px] font-bold text-cyan-300 cursor-pointer shrink-0">
                                <Upload className="w-3 h-3" />
                                Upload
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  onChange={async (e) => {
                                    const file = e.target.files?.[0];
                                    e.target.value = '';
                                    if (!file) return;
                                    try {
                                      setCustomUploadError(null);
                                      const dataUrl = await readAndResizeFloorImageFile(file);
                                      const next = [...customItems];
                                      next[idx] = {
                                        ...it,
                                        promptType: 'image',
                                        imageUrl: dataUrl,
                                        prompt: 'Picture prompt',
                                      };
                                      setCustomItems(next);
                                    } catch (err) {
                                      setCustomUploadError(
                                        err instanceof Error ? err.message : 'Upload failed'
                                      );
                                    }
                                  }}
                                />
                              </label>
                              <input
                                type="text"
                                value={
                                  it.imageUrl?.startsWith('data:')
                                    ? '[Uploaded Picture]'
                                    : it.imageUrl || ''
                                }
                                onChange={(e) => {
                                  const next = [...customItems];
                                  next[idx] = {
                                    ...it,
                                    promptType: 'image',
                                    imageUrl: e.target.value,
                                    prompt: 'Picture prompt',
                                  };
                                  setCustomItems(next);
                                }}
                                placeholder="or image URL..."
                                className="flex-1 min-w-0 rounded-lg bg-slate-900 border border-slate-700 px-2 py-1.5 text-xs text-sky-300"
                              />
                            </div>
                          )}

                          <input
                            type="text"
                            value={it.answer}
                            onChange={(e) => {
                              const next = [...customItems];
                              next[idx] = { ...it, answer: e.target.value };
                              setCustomItems(next);
                            }}
                            placeholder="Answer (Host key)..."
                            className="sm:col-span-3 rounded-lg bg-slate-900 border border-slate-700 px-2.5 py-1.5 text-xs text-emerald-300"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setCustomItems(customItems.filter((_, i) => i !== idx))
                            }
                            className="sm:col-span-1 text-slate-500 hover:text-rose-400 p-1 flex justify-center cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      );
                    })}
                    <button
                      type="button"
                      onClick={() =>
                        setCustomItems([
                          ...customItems,
                          {
                            id: `c_${Date.now()}`,
                            promptType: 'image',
                            imageUrl: '',
                            prompt: 'Picture prompt',
                            hint: '',
                            answer: '',
                          },
                        ])
                      }
                      className="text-xs font-bold text-cyan-300 hover:text-cyan-200 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Picture Row
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={
                      !customTitle.trim() ||
                      customItems.every(
                        (i) =>
                          !i.answer.trim() ||
                          !(i.imageUrl?.trim() || i.visualCode?.trim() || i.prompt.trim())
                      )
                    }
                    onClick={handleSaveCustomCategory}
                    className="w-full rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-black py-3 text-sm cursor-pointer"
                  >
                    Add Custom Picture Category to Live Floor
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
