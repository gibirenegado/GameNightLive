import React, { useState } from 'react';
import { ChevronDown, ChevronRight, Image as ImageIcon, Lock, Plus, Trash2, Upload, X } from 'lucide-react';
import type {
  BingoPattern,
  BingoVariant,
  DealOrNoDealSettings,
  DealOrNoDealVariant,
  FamilyFeudRound,
  FastMoneyPrompt,
  FloorCategory,
  FloorCategoryType,
  FloorPromptType,
  GameTemplate,
  JeopardyCategory,
  JeopardyQuestionType,
  MafiaSettings,
  MafiaTheme,
  MillionaireQuestion,
  ScattergoriesCategoryPack,
  ScattergoriesSettings,
  Smarter5thCustomQuestion,
  Smarter5thPack,
} from '../types';
import { DEFAULT_MAFIA_SETTINGS, getMafiaFactionNames } from '../utils/mafia';
import {
  DEFAULT_SCATTERGORIES_SETTINGS,
  SCATTERGORIES_CATEGORY_BANKS,
  SCATTERGORIES_PACK_META,
  parseCustomCategoriesText,
} from '../data/scattergoriesCategories';
import { FLOOR_CATEGORY_TYPES, FLOOR_PRESET_CATEGORIES } from '../data/floorPresets';
import { FLOOR_FLAG_CATALOG, FLOOR_PICTURE_CATALOG } from './floorPictures';
import {
  getSubCategoryMapForPack,
  SMARTER_5TH_PACK_META,
} from '../data/smarterThan5thGraderQuestions';
import { BINGO_PATTERNS, BINGO_VARIANTS } from '../utils/bingo';
import {
  DOND_VARIANTS,
  DEFAULT_DOND_ROUND_QUOTAS,
  STANDARD_DOND_CASE_VALUES,
  createDefaultDondSettings,
} from '../utils/dond';
import { BingoPatternDiagram } from './BingoArena';
import { createId, formatPeso } from '../utils/format';
import { resolveAssetOrApiUrl } from '../utils/api';
import { readAndResizeFloorImageFile } from '../utils/imageUpload';

interface GameEditorModalProps {
  open: boolean;
  initialGame: Partial<GameTemplate> | null;
  authPin?: string;
  onClose: () => void;
  onSave: (
    payload: Omit<GameTemplate, 'id' | 'createdAt' | 'updatedAt'> & {
      lockPin?: string;
      removeLockPin?: boolean;
      authPin?: string;
    },
    existingId?: string
  ) => Promise<void>;
}

function defaultJeopardyDraft(): NonNullable<GameTemplate['jeopardy']> {
  return {
    settings: {
      buzzerTimerSec: 12,
      answerTimerSec: 15,
      stealTimerSec: 8,
      maxStealsPerQuestion: 2,
      answersInQuestionFormat: true,
    },
    categories: [1, 2, 3].map((idx) => ({
      id: createId('cat'),
      title: `Category ${idx}`,
      clues: [200, 400, 600, 800, 1000].map((val) => ({
        id: createId('clue'),
        value: val,
        questionType: 'identification',
        clue: `Clue for ₱${val} in Category ${idx}`,
        answer: 'What is the answer?',
      })),
    })),
  };
}

function defaultFamilyFeudDraft(): NonNullable<GameTemplate['familyFeud']> {
  return {
    settings: {
      faceOffTimerSec: 10,
      turnAnswerTimerSec: 20,
      stealTimerSec: 15,
      fastMoneyEnabled: true,
      fastMoneyTimer1Sec: 20,
      fastMoneyTimer2Sec: 25,
      fastMoneyTargetScore: 200,
      fastMoneyBonusAmount: 10000,
      defaultTeamAName: 'Team Agila',
      defaultTeamBName: 'Team Bayani',
    },
    rounds: [
      {
        id: createId('ffr'),
        prompt: 'Name something people always check before leaving the house.',
        multiplier: 1,
        answers: [
          { id: createId('ffa'), text: 'Phone', points: 38 },
          { id: createId('ffa'), text: 'Wallet / Money', points: 27 },
          { id: createId('ffa'), text: 'Keys', points: 21 },
          { id: createId('ffa'), text: 'Mirror / Hair', points: 14 },
        ],
      },
    ],
    fastMoneyPrompts: [1, 2, 3, 4, 5].map((n) => ({
      id: createId('fm'),
      prompt: `Fast Money Prompt #${n}`,
      topAnswers: [
        { text: 'Top Answer 1', points: 40 },
        { text: 'Top Answer 2', points: 25 },
        { text: 'Top Answer 3', points: 15 },
      ],
    })),
  };
}

const DEFAULT_MILLIONAIRE_LADDER = [
  1000, 2000, 3000, 5000, 10000,
  20000, 35000, 50000, 75000, 150000,
  250000, 400000, 550000, 750000, 1000000,
];

function defaultMillionaireDraft(): NonNullable<GameTemplate['millionaire']> {
  return {
    settings: {
      ladder: [...DEFAULT_MILLIONAIRE_LADDER],
      safeHavenIndices: [4, 9],
      questionTimerSec: 0,
      phoneFriendTimerSec: 30,
      audiencePollTimerSec: 20,
    },
    questions: DEFAULT_MILLIONAIRE_LADDER.map((amt, idx) => ({
      id: createId('mq'),
      question: `Question ${idx + 1} for ₱${amt.toLocaleString('en-PH')}`,
      options: ['Option A', 'Option B', 'Option C', 'Option D'],
      correctIndex: 0,
      explanation: '',
    })),
  };
}

function defaultTheFloorDraft(): NonNullable<GameTemplate['theFloor']> {
  return {
    settings: {
      startingClockSec: 45,
      passPenaltySec: 3,
      duelWinPrize: 5000,
    },
    categories: JSON.parse(JSON.stringify(FLOOR_PRESET_CATEGORIES.slice(0, 4))),
  };
}

function defaultBingoDraft(): NonNullable<GameTemplate['bingo']> {
  return {
    settings: {
      variant: 'standard',
      autoDrawSec: 0,
      rounds: [
        { roundNumber: 1, pattern: 'any_line', prize: 2000 },
        { roundNumber: 2, pattern: 'four_corners', prize: 3000 },
        { roundNumber: 3, pattern: 'blackout', prize: 5000 },
      ],
    },
  };
}

function defaultDealOrNoDealDraft(): NonNullable<GameTemplate['dealOrNoDeal']> {
  return {
    settings: createDefaultDondSettings('original'),
  };
}

function defaultSmarter5thDraft(): NonNullable<GameTemplate['smarter5th']> {
  return {
    settings: {
      pack: 'classroom',
      answerTimerSec: 20,
      finalTimerSec: 25,
    },
    customQuestions: [],
  };
}

function defaultMafiaDraft(): NonNullable<GameTemplate['mafiaWerewolf']> {
  return {
    settings: { ...DEFAULT_MAFIA_SETTINGS },
  };
}

function defaultScattergoriesDraft(): NonNullable<GameTemplate['scattergories']> {
  return {
    settings: {
      ...DEFAULT_SCATTERGORIES_SETTINGS,
      customCategories: [...DEFAULT_SCATTERGORIES_SETTINGS.customCategories],
    },
  };
}

export const GameEditorModal: React.FC<GameEditorModalProps> = ({
  open,
  initialGame,
  authPin,
  onClose,
  onSave,
}) => {
  const mode = initialGame?.mode || 'jeopardy';
  const isEditing = Boolean(initialGame?.id);

  const [title, setTitle] = useState(initialGame?.title || '');
  const [description, setDescription] = useState(initialGame?.description || '');
  const [lockPin, setLockPin] = useState('');
  const [removeLockPin, setRemoveLockPin] = useState(false);

  const [jeopardy, setJeopardy] = useState<NonNullable<GameTemplate['jeopardy']>>(
    initialGame?.jeopardy
      ? JSON.parse(JSON.stringify(initialGame.jeopardy))
      : defaultJeopardyDraft()
  );
  const [familyFeud, setFamilyFeud] = useState<NonNullable<GameTemplate['familyFeud']>>(
    initialGame?.familyFeud
      ? JSON.parse(JSON.stringify(initialGame.familyFeud))
      : defaultFamilyFeudDraft()
  );
  const [millionaire, setMillionaire] = useState<NonNullable<GameTemplate['millionaire']>>(
    initialGame?.millionaire
      ? JSON.parse(JSON.stringify(initialGame.millionaire))
      : defaultMillionaireDraft()
  );
  const [theFloor, setTheFloor] = useState<NonNullable<GameTemplate['theFloor']>>(
    initialGame?.theFloor
      ? JSON.parse(JSON.stringify(initialGame.theFloor))
      : defaultTheFloorDraft()
  );
  const [bingo, setBingo] = useState<NonNullable<GameTemplate['bingo']>>(
    initialGame?.bingo
      ? JSON.parse(JSON.stringify(initialGame.bingo))
      : defaultBingoDraft()
  );
  const [dealOrNoDeal, setDealOrNoDeal] = useState<NonNullable<GameTemplate['dealOrNoDeal']>>(
    initialGame?.dealOrNoDeal
      ? JSON.parse(JSON.stringify(initialGame.dealOrNoDeal))
      : defaultDealOrNoDealDraft()
  );
  const [smarter5th, setSmarter5th] = useState<NonNullable<GameTemplate['smarter5th']>>(
    initialGame?.smarter5th
      ? JSON.parse(JSON.stringify(initialGame.smarter5th))
      : defaultSmarter5thDraft()
  );
  const [mafiaWerewolf, setMafiaWerewolf] = useState<NonNullable<GameTemplate['mafiaWerewolf']>>(() => {
    const def = defaultMafiaDraft();
    return initialGame?.mafiaWerewolf
      ? {
          settings: {
            ...def.settings,
            ...(initialGame.mafiaWerewolf.settings || {}),
          },
        }
      : def;
  });
  const [scattergories, setScattergories] = useState<NonNullable<GameTemplate['scattergories']>>(() => {
    const def = defaultScattergoriesDraft();
    return initialGame?.scattergories
      ? {
          settings: {
            ...def.settings,
            ...(initialGame.scattergories.settings || {}),
            customCategories: [...(initialGame.scattergories.settings?.customCategories || [])],
          },
        }
      : def;
  });
  const [customCategoriesText, setCustomCategoriesText] = useState<string>(
    () => (initialGame?.scattergories?.settings?.customCategories || []).join('\n')
  );
  const [presetToImport, setPresetToImport] = useState<string>(FLOOR_PRESET_CATEGORIES[0].id);
  const [expandedFloorCatIds, setExpandedFloorCatIds] = useState<Record<string, boolean>>({});

  const [activeTab, setActiveTab] = useState<'content' | 'settings'>('content');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!title.trim()) {
      setError('Game title is required.');
      return;
    }
    if (lockPin.trim() && !/^\d{4}$/.test(lockPin.trim())) {
      setError('Game lock PIN must be exactly 4 numeric digits.');
      return;
    }

    setSaving(true);
    try {
      await onSave(
        {
          title: title.trim(),
          description: description.trim(),
          mode,
          jeopardy: mode === 'jeopardy' ? jeopardy : undefined,
          familyFeud: mode === 'family_feud' ? familyFeud : undefined,
          millionaire: mode === 'millionaire' ? millionaire : undefined,
          theFloor:
            mode === 'the_floor'
              ? {
                  ...theFloor,
                  categories: theFloor.categories.map((cat) => ({
                    ...cat,
                    items: cat.items.map((it) => ({
                      ...it,
                      prompt:
                        (it.prompt || '').trim() ||
                        (it.imageUrl || it.visualCode ? 'Picture prompt' : 'Picture'),
                    })),
                  })),
                }
              : undefined,
          bingo: mode === 'bingo' ? bingo : undefined,
          dealOrNoDeal: mode === 'deal_or_no_deal' ? dealOrNoDeal : undefined,
          smarter5th: mode === 'smarter_5th_grader' ? smarter5th : undefined,
          mafiaWerewolf: mode === 'mafia_werewolf' ? mafiaWerewolf : undefined,
          scattergories:
            mode === 'scattergories'
              ? {
                  settings: {
                    ...scattergories.settings,
                    customCategories: parseCustomCategoriesText(customCategoriesText),
                  },
                }
              : undefined,
          lockPin: lockPin.trim() || undefined,
          removeLockPin,
          authPin,
        },
        initialGame?.id
      );
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save game.');
    } finally {
      setSaving(false);
    }
  };

  // Jeopardy handlers
  const updateCategoryTitle = (catIdx: number, val: string) => {
    setJeopardy((prev) => {
      const next = [...prev.categories];
      next[catIdx] = { ...next[catIdx], title: val };
      return { ...prev, categories: next };
    });
  };

  const addJeopardyCategory = () => {
    if (jeopardy.categories.length >= 6) return;
    const nextCat: JeopardyCategory = {
      id: createId('cat'),
      title: `Category ${jeopardy.categories.length + 1}`,
      clues: [200, 400, 600, 800, 1000].map((val) => ({
        id: createId('clue'),
        value: val,
        questionType: 'identification',
        clue: `Clue for ₱${val}`,
        answer: jeopardy.settings.answersInQuestionFormat ? 'What is ...?' : 'Answer',
      })),
    };
    setJeopardy((prev) => ({ ...prev, categories: [...prev.categories, nextCat] }));
  };

  const removeJeopardyCategory = (catIdx: number) => {
    if (jeopardy.categories.length <= 1) return;
    setJeopardy((prev) => ({
      ...prev,
      categories: prev.categories.filter((_, idx) => idx !== catIdx),
    }));
  };

  const updateClue = (
    catIdx: number,
    clueIdx: number,
    patch: Partial<JeopardyCategory['clues'][number]>
  ) => {
    setJeopardy((prev) => {
      const cats = [...prev.categories];
      const clues = [...cats[catIdx].clues];
      clues[clueIdx] = { ...clues[clueIdx], ...patch };
      cats[catIdx] = { ...cats[catIdx], clues };
      return { ...prev, categories: cats };
    });
  };

  // Family Feud handlers
  const addFeudRound = () => {
    const nextRound: FamilyFeudRound = {
      id: createId('ffr'),
      prompt: 'Name a popular weekend activity.',
      multiplier: familyFeud.rounds.length >= 2 ? 2 : 1,
      answers: [
        { id: createId('ffa'), text: 'Answer 1', points: 40 },
        { id: createId('ffa'), text: 'Answer 2', points: 30 },
        { id: createId('ffa'), text: 'Answer 3', points: 20 },
        { id: createId('ffa'), text: 'Answer 4', points: 10 },
      ],
    };
    setFamilyFeud((prev) => ({ ...prev, rounds: [...prev.rounds, nextRound] }));
  };

  const updateFeudRound = (roundIdx: number, patch: Partial<FamilyFeudRound>) => {
    setFamilyFeud((prev) => {
      const rounds = [...prev.rounds];
      rounds[roundIdx] = { ...rounds[roundIdx], ...patch };
      return { ...prev, rounds };
    });
  };

  const addFeudAnswer = (roundIdx: number) => {
    const r = familyFeud.rounds[roundIdx];
    if (r.answers.length >= 8) return;
    updateFeudRound(roundIdx, {
      answers: [...r.answers, { id: createId('ffa'), text: 'New Survey Answer', points: 5 }],
    });
  };

  const updateFastMoneyPrompt = (idx: number, patch: Partial<FastMoneyPrompt>) => {
    setFamilyFeud((prev) => {
      const list = [...prev.fastMoneyPrompts];
      list[idx] = { ...list[idx], ...patch };
      return { ...prev, fastMoneyPrompts: list };
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-sm p-3 sm:p-6">
      <div className="flex max-h-[92vh] w-full max-w-5xl flex-col rounded-xl border border-slate-800 bg-slate-900 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-slate-800 px-6 py-4">
          <div>
            <h2 className="font-display text-xl font-bold text-white">
              {isEditing ? 'Edit' : 'Create'}{' '}
              {mode === 'jeopardy'
                ? 'Jeopardy Board'
                : mode === 'family_feud'
                  ? 'Family Feud Pack'
                  : mode === 'millionaire'
                    ? 'Who Wants to Be a Millionaire Set'
                    : mode === 'bingo'
                      ? 'Bingo Mode'
                      : mode === 'deal_or_no_deal'
                        ? 'Deal or No Deal Show'
                        : mode === 'smarter_5th_grader'
                          ? 'Are You Smarter Than a 5th Grader? Show'
                          : mode === 'mafia_werewolf'
                            ? 'Mafia & Werewolf Show'
                            : mode === 'scattergories'
                              ? 'Scattergories Show'
                              : 'The Floor Duel Grid'}
            </h2>
            <p className="text-xs text-slate-400">
              {mode === 'family_feud' ||
              mode === 'smarter_5th_grader' ||
              mode === 'mafia_werewolf' ||
              mode === 'scattergories'
                ? 'All scores displayed in Points (pts)'
                : 'All values displayed in Philippine Peso (₱)'}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center rounded-lg border border-slate-800 bg-slate-950 p-1">
              <button
                type="button"
                onClick={() => setActiveTab('content')}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                  activeTab === 'content'
                    ? 'bg-amber-400 text-slate-950'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {mode === 'jeopardy'
                  ? 'Categories & Clues'
                  : mode === 'family_feud'
                    ? 'Survey Rounds & Fast Money'
                    : mode === 'millionaire'
                      ? '15 Ladder Questions'
                      : mode === 'bingo'
                        ? `Rounds & Patterns (${bingo.settings.rounds.length})`
                        : mode === 'deal_or_no_deal'
                          ? 'Sub-Mode & 26 Cases (₱)'
                          : mode === 'smarter_5th_grader'
                            ? `Custom Questions (${smarter5th.customQuestions?.length || 0})`
                            : mode === 'mafia_werewolf'
                              ? 'Theme & Role Deck'
                              : mode === 'scattergories'
                                ? 'Category Pack & List'
                                : `Categories (${theFloor.categories.length})`}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('settings')}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                  activeTab === 'settings'
                    ? 'bg-amber-400 text-slate-950'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Timers &amp; Lock PIN
              </button>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
              aria-label="Close"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <form onSubmit={handleSave} className="flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {/* Title & Description */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Game Title
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Enter game show title"
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white focus:border-amber-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Short Description
                </label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Optional summary for hosts"
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white focus:border-amber-400 focus:outline-none"
                />
              </div>
            </div>

            {activeTab === 'settings' ? (
              <div className="space-y-6">
                {/* 4-Digit Game Lock */}
                <div className="rounded-xl border border-slate-800 bg-slate-950 p-5 space-y-4">
                  <div className="flex items-center gap-2.5">
                    <Lock className="h-4 w-4 text-amber-400" />
                    <h3 className="font-display text-base font-bold text-white">
                      4-Digit Game Lock Pincode
                    </h3>
                  </div>
                  <p className="text-xs text-slate-400">
                    Optional PIN protection prevents unauthorized edits or deletion in the shared
                    library. Locked games show a PIN badge and can always be unlocked with the
                    original PIN or admin override.
                  </p>
                  <div className="flex flex-wrap items-center gap-4">
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={4}
                      value={lockPin}
                      disabled={removeLockPin}
                      onChange={(e) => setLockPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                      placeholder={
                        initialGame?.hasLockPin
                          ? 'Enter new 4-digit PIN (or leave blank to keep)'
                          : 'Optional 4-digit PIN (e.g. 1234)'
                      }
                      className="w-72 rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 font-mono-num text-sm text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                    />
                    {initialGame?.hasLockPin && (
                      <label className="flex items-center gap-2 text-sm text-rose-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={removeLockPin}
                          onChange={(e) => setRemoveLockPin(e.target.checked)}
                          className="h-4 w-4 accent-rose-500"
                        />
                        Remove existing PIN lock
                      </label>
                    )}
                  </div>
                </div>

                {/* Mode-specific settings */}
                {mode === 'jeopardy' ? (
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-5 space-y-4">
                    <h3 className="font-display text-base font-bold text-white">
                      Jeopardy Timers &amp; Steal Rules
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">
                          Question Buzzer Timer (sec)
                        </label>
                        <input
                          type="number"
                          min={3}
                          max={60}
                          value={jeopardy.settings.buzzerTimerSec}
                          onChange={(e) =>
                            setJeopardy((p) => ({
                              ...p,
                              settings: {
                                ...p.settings,
                                buzzerTimerSec: Number(e.target.value) || 12,
                              },
                            }))
                          }
                          className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono-num text-sm text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">
                          Player Answering Timer (sec)
                        </label>
                        <input
                          type="number"
                          min={3}
                          max={60}
                          value={jeopardy.settings.answerTimerSec}
                          onChange={(e) =>
                            setJeopardy((p) => ({
                              ...p,
                              settings: {
                                ...p.settings,
                                answerTimerSec: Number(e.target.value) || 15,
                              },
                            }))
                          }
                          className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono-num text-sm text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">
                          Steal Window Timer (sec)
                        </label>
                        <input
                          type="number"
                          min={3}
                          max={60}
                          value={jeopardy.settings.stealTimerSec}
                          onChange={(e) =>
                            setJeopardy((p) => ({
                              ...p,
                              settings: {
                                ...p.settings,
                                stealTimerSec: Number(e.target.value) || 8,
                              },
                            }))
                          }
                          className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono-num text-sm text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">
                          Max Steals Per Question
                        </label>
                        <select
                          value={jeopardy.settings.maxStealsPerQuestion}
                          onChange={(e) =>
                            setJeopardy((p) => ({
                              ...p,
                              settings: {
                                ...p.settings,
                                maxStealsPerQuestion: Number(e.target.value),
                              },
                            }))
                          }
                          className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                        >
                          <option value={0}>0 (Steals Disabled)</option>
                          <option value={1}>1 Steal</option>
                          <option value={2}>2 Steals</option>
                          <option value={3}>3 Steals</option>
                          <option value={4}>4 Steals</option>
                          <option value={5}>5 Steals</option>
                          <option value={-1}>Unlimited Steals</option>
                        </select>
                      </div>
                    </div>
                    <label className="flex items-center gap-3 pt-2 text-sm text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={jeopardy.settings.answersInQuestionFormat}
                        onChange={(e) =>
                          setJeopardy((p) => ({
                            ...p,
                            settings: {
                              ...p.settings,
                              answersInQuestionFormat: e.target.checked,
                            },
                          }))
                        }
                        className="h-4 w-4 accent-amber-400"
                      />
                      Expect answers in Jeopardy question format (&ldquo;What is...&rdquo;)
                    </label>
                  </div>
                ) : mode === 'family_feud' ? (
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-5 space-y-5">
                    <h3 className="font-display text-base font-bold text-white">
                      Family Feud Teams, Timers &amp; Fast Money Settings
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">
                          Default Team A Name
                        </label>
                        <input
                          type="text"
                          value={familyFeud.settings.defaultTeamAName}
                          onChange={(e) =>
                            setFamilyFeud((p) => ({
                              ...p,
                              settings: { ...p.settings, defaultTeamAName: e.target.value },
                            }))
                          }
                          className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">
                          Default Team B Name
                        </label>
                        <input
                          type="text"
                          value={familyFeud.settings.defaultTeamBName}
                          onChange={(e) =>
                            setFamilyFeud((p) => ({
                              ...p,
                              settings: { ...p.settings, defaultTeamBName: e.target.value },
                            }))
                          }
                          className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">
                          Face-Off Timer (sec)
                        </label>
                        <input
                          type="number"
                          min={5}
                          max={60}
                          value={familyFeud.settings.faceOffTimerSec}
                          onChange={(e) =>
                            setFamilyFeud((p) => ({
                              ...p,
                              settings: {
                                ...p.settings,
                                faceOffTimerSec: Number(e.target.value) || 10,
                              },
                            }))
                          }
                          className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono-num text-sm text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">
                          Turn Answer Timer (sec)
                        </label>
                        <input
                          type="number"
                          min={5}
                          max={60}
                          value={familyFeud.settings.turnAnswerTimerSec}
                          onChange={(e) =>
                            setFamilyFeud((p) => ({
                              ...p,
                              settings: {
                                ...p.settings,
                                turnAnswerTimerSec: Number(e.target.value) || 20,
                              },
                            }))
                          }
                          className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono-num text-sm text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">
                          Steal Huddle Timer (sec)
                        </label>
                        <input
                          type="number"
                          min={5}
                          max={60}
                          value={familyFeud.settings.stealTimerSec}
                          onChange={(e) =>
                            setFamilyFeud((p) => ({
                              ...p,
                              settings: {
                                ...p.settings,
                                stealTimerSec: Number(e.target.value) || 15,
                              },
                            }))
                          }
                          className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono-num text-sm text-white"
                        />
                      </div>
                    </div>

                    <div className="border-t border-slate-800 pt-4 space-y-4">
                      <label className="flex items-center gap-3 text-sm font-medium text-white cursor-pointer">
                        <input
                          type="checkbox"
                          checked={familyFeud.settings.fastMoneyEnabled}
                          onChange={(e) =>
                            setFamilyFeud((p) => ({
                              ...p,
                              settings: { ...p.settings, fastMoneyEnabled: e.target.checked },
                            }))
                          }
                          className="h-4 w-4 accent-amber-400"
                        />
                        Enable Fast Money Final Bonus Round
                      </label>
                      {familyFeud.settings.fastMoneyEnabled && (
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                          <div>
                            <label className="block text-xs text-slate-400 mb-1">
                              Player 1 Timer (s)
                            </label>
                            <input
                              type="number"
                              min={10}
                              max={60}
                              value={familyFeud.settings.fastMoneyTimer1Sec}
                              onChange={(e) =>
                                setFamilyFeud((p) => ({
                                  ...p,
                                  settings: {
                                    ...p.settings,
                                    fastMoneyTimer1Sec: Number(e.target.value) || 20,
                                  },
                                }))
                              }
                              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono-num text-sm text-white"
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-slate-400 mb-1">
                              Player 2 Timer (s)
                            </label>
                            <input
                              type="number"
                              min={10}
                              max={60}
                              value={familyFeud.settings.fastMoneyTimer2Sec}
                              onChange={(e) =>
                                setFamilyFeud((p) => ({
                                  ...p,
                                  settings: {
                                    ...p.settings,
                                    fastMoneyTimer2Sec: Number(e.target.value) || 25,
                                  },
                                }))
                              }
                              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono-num text-sm text-white"
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-slate-400 mb-1">
                              Target Threshold (pts)
                            </label>
                            <input
                              type="number"
                              min={50}
                              max={500}
                              value={familyFeud.settings.fastMoneyTargetScore}
                              onChange={(e) =>
                                setFamilyFeud((p) => ({
                                  ...p,
                                  settings: {
                                    ...p.settings,
                                    fastMoneyTargetScore: Number(e.target.value) || 200,
                                  },
                                }))
                              }
                              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono-num text-sm text-white"
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-slate-400 mb-1">
                              Bonus Points (pts)
                            </label>
                            <input
                              type="number"
                              min={100}
                              step={100}
                              value={familyFeud.settings.fastMoneyBonusAmount}
                              onChange={(e) =>
                                setFamilyFeud((p) => ({
                                  ...p,
                                  settings: {
                                    ...p.settings,
                                    fastMoneyBonusAmount: Number(e.target.value) || 10000,
                                  },
                                }))
                              }
                              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono-num text-sm text-white"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ) : mode === 'millionaire' ? (
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-5 space-y-5">
                    <h3 className="font-display text-base font-bold text-white">
                      Who Wants to Be a Millionaire Lifelines &amp; Prize Ladder (₱)
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">
                          Question Timer (0 = Untimed Classic)
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={120}
                          value={millionaire.settings.questionTimerSec}
                          onChange={(e) =>
                            setMillionaire((p) => ({
                              ...p,
                              settings: {
                                ...p.settings,
                                questionTimerSec: Math.max(0, Number(e.target.value) || 0),
                              },
                            }))
                          }
                          className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono-num text-sm text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">
                          Phone a Friend Timer (sec)
                        </label>
                        <input
                          type="number"
                          min={10}
                          max={90}
                          value={millionaire.settings.phoneFriendTimerSec}
                          onChange={(e) =>
                            setMillionaire((p) => ({
                              ...p,
                              settings: {
                                ...p.settings,
                                phoneFriendTimerSec: Number(e.target.value) || 30,
                              },
                            }))
                          }
                          className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono-num text-sm text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">
                          Ask the Audience Poll Timer (sec)
                        </label>
                        <input
                          type="number"
                          min={10}
                          max={90}
                          value={millionaire.settings.audiencePollTimerSec}
                          onChange={(e) =>
                            setMillionaire((p) => ({
                              ...p,
                              settings: {
                                ...p.settings,
                                audiencePollTimerSec: Number(e.target.value) || 20,
                              },
                            }))
                          }
                          className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono-num text-sm text-white"
                        />
                      </div>
                    </div>

                    <div className="space-y-2 border-t border-slate-800 pt-4">
                      <p className="text-xs font-semibold text-slate-300">
                        15-Tier Prize Ladder (Safe Havens fixed at Q5 &amp; Q10)
                      </p>
                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
                        {millionaire.settings.ladder.map((amt, idx) => (
                          <div key={idx} className="space-y-1">
                            <label className="block text-[11px] font-mono-num text-slate-400">
                              Q{idx + 1}
                              {millionaire.settings.safeHavenIndices.includes(idx)
                                ? ' · SAFE HAVEN'
                                : ''}
                            </label>
                            <input
                              type="number"
                              min={100}
                              step={500}
                              value={amt}
                              onChange={(e) => {
                                const next = [...millionaire.settings.ladder];
                                next[idx] = Math.max(100, Number(e.target.value) || 1000);
                                setMillionaire((p) => ({
                                  ...p,
                                  settings: { ...p.settings, ladder: next },
                                }));
                              }}
                              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 font-mono-num text-xs text-amber-300"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : mode === 'bingo' ? (
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-5 space-y-5">
                    <h3 className="font-display text-base font-bold text-white">
                      Bingo Variant &amp; 3D Roulette Draw Pace
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">
                          Bingo Mode Variant
                        </label>
                        <select
                          value={bingo.settings.variant}
                          onChange={(e) =>
                            setBingo((p) => ({
                              ...p,
                              settings: {
                                ...p.settings,
                                variant: e.target.value as BingoVariant,
                              },
                            }))
                          }
                          className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                        >
                          {(Object.keys(BINGO_VARIANTS) as BingoVariant[]).map((vk) => (
                            <option key={vk} value={vk}>
                              {BINGO_VARIANTS[vk].name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">
                          3D Roulette Ball Draw Speed
                        </label>
                        <select
                          value={bingo.settings.autoDrawSec}
                          onChange={(e) =>
                            setBingo((p) => ({
                              ...p,
                              settings: {
                                ...p.settings,
                                autoDrawSec: Number(e.target.value),
                              },
                            }))
                          }
                          className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                        >
                          <option value={0}>Manual Host Spin</option>
                          <option value={3}>Auto-Spin every 3s</option>
                          <option value={5}>Auto-Spin every 5s</option>
                          <option value={8}>Auto-Spin every 8s</option>
                          <option value={12}>Auto-Spin every 12s</option>
                        </select>
                      </div>
                    </div>
                  </div>
                ) : mode === 'deal_or_no_deal' ? (
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-5 space-y-5">
                    <h3 className="font-display text-base font-bold text-white">
                      Deal or No Deal Banker Vote, Tie-Breaker &amp; Side-Bet Rules
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">
                          Deal Vote / Offer Timer (sec)
                        </label>
                        <input
                          type="number"
                          min={5}
                          max={60}
                          value={dealOrNoDeal.settings.voteTimerSec}
                          onChange={(e) =>
                            setDealOrNoDeal((p) => ({
                              ...p,
                              settings: {
                                ...p.settings,
                                voteTimerSec: Math.max(5, Math.min(60, Number(e.target.value) || 15)),
                              },
                            }))
                          }
                          className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono-num text-sm text-amber-300"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">
                          Syndicate Tie-Breaker Rule
                        </label>
                        <select
                          value={dealOrNoDeal.settings.tieBreaker}
                          onChange={(e) =>
                            setDealOrNoDeal((p) => ({
                              ...p,
                              settings: {
                                ...p.settings,
                                tieBreaker: e.target.value as DealOrNoDealSettings['tieBreaker'],
                              },
                            }))
                          }
                          className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                        >
                          <option value="captain">Team Captain Breaks Tie</option>
                          <option value="no_deal">Auto NO DEAL on Tie</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">
                          Side-Bet Bonus Multiplier
                        </label>
                        <input
                          type="number"
                          min={1.1}
                          max={5}
                          step={0.1}
                          disabled={!dealOrNoDeal.settings.sideBetEnabled}
                          value={dealOrNoDeal.settings.sideBetMultiplier}
                          onChange={(e) =>
                            setDealOrNoDeal((p) => ({
                              ...p,
                              settings: {
                                ...p.settings,
                                sideBetMultiplier: Math.max(1.1, Math.min(5, Number(e.target.value) || 1.5)),
                              },
                            }))
                          }
                          className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono-num text-sm text-emerald-300 disabled:opacity-45"
                        />
                      </div>
                    </div>
                    <label className="flex items-center gap-3 text-sm text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={dealOrNoDeal.settings.sideBetEnabled}
                        onChange={(e) =>
                          setDealOrNoDeal((p) => ({
                            ...p,
                            settings: { ...p.settings, sideBetEnabled: e.target.checked },
                          }))
                        }
                        className="h-4 w-4 accent-amber-400"
                      />
                      Enable Syndicate Secret Side-Bet Twist (1.5× Final-2 survival bonus)
                    </label>
                  </div>
                ) : mode === 'smarter_5th_grader' ? (
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-5 space-y-5">
                    <div>
                      <h3 className="font-display text-base font-bold text-white mb-2">
                        Challenge Question Pack &amp; Difficulty Curve
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {(
                          [
                            'classroom',
                            'agriculture',
                            'philippines',
                            'ph_politics',
                            'opm_music',
                            'anime_pop',
                            'world_travel',
                          ] as Smarter5thPack[]
                        ).map((packId) => {
                            const pm = SMARTER_5TH_PACK_META[packId];
                            const selected = (smarter5th.settings.pack || 'classroom') === packId;
                            return (
                              <button
                                key={packId}
                                type="button"
                                onClick={() =>
                                  setSmarter5th((p) => ({
                                    ...p,
                                    settings: { ...p.settings, pack: packId },
                                  }))
                                }
                                className={`rounded-xl border p-3.5 text-left transition-colors cursor-pointer ${
                                  selected
                                    ? 'border-emerald-400 bg-emerald-500/15'
                                    : 'border-slate-800 bg-slate-900/70 hover:border-slate-700'
                                }`}
                              >
                                <p className="font-display text-sm font-bold text-white">
                                  {pm.title}
                                </p>
                                <p className="text-xs font-medium text-emerald-300 mt-0.5">
                                  {pm.questionCount} Qs · {pm.categoryCount} Categories
                                </p>
                              </button>
                            );
                        })}
                      </div>
                    </div>

                    <h3 className="font-display text-base font-bold text-white">
                      Classroom Timers &amp; Sudden Death Rules
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">
                          Grades 1–5 Question Timer (sec)
                        </label>
                        <input
                          type="number"
                          min={8}
                          max={90}
                          value={smarter5th.settings.answerTimerSec}
                          onChange={(e) =>
                            setSmarter5th((p) => ({
                              ...p,
                              settings: {
                                ...p.settings,
                                answerTimerSec: Math.max(8, Math.min(90, Number(e.target.value) || 20)),
                              },
                            }))
                          }
                          className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono-num text-sm text-emerald-300"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">
                          6th Grade Final Question Timer (sec)
                        </label>
                        <input
                          type="number"
                          min={10}
                          max={120}
                          value={smarter5th.settings.finalTimerSec}
                          onChange={(e) =>
                            setSmarter5th((p) => ({
                              ...p,
                              settings: {
                                ...p.settings,
                                finalTimerSec: Math.max(10, Math.min(120, Number(e.target.value) || 25)),
                              },
                            }))
                          }
                          className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono-num text-sm text-amber-300"
                        />
                      </div>
                    </div>
                  </div>
                ) : mode === 'mafia_werewolf' ? (
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-5 space-y-5">
                    <h3 className="font-display text-base font-bold text-white">
                      Phase Timers, Tie-Breaker &amp; AI Voice Moderator
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">
                          Night Fall / Close Eyes (sec · 4–15)
                        </label>
                        <input
                          type="number"
                          min={4}
                          max={15}
                          step={1}
                          value={mafiaWerewolf.settings.nightSleepSec ?? 7}
                          onChange={(e) =>
                            setMafiaWerewolf((p) => ({
                              ...p,
                              settings: {
                                ...p.settings,
                                nightSleepSec: Math.max(
                                  4,
                                  Math.min(15, Number(e.target.value) || 7)
                                ),
                              },
                            }))
                          }
                          className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono-num text-sm text-sky-300"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">
                          Night Action Timeout (sec · 10–90)
                        </label>
                        <input
                          type="number"
                          min={10}
                          max={90}
                          step={5}
                          value={mafiaWerewolf.settings.nightActionTimeoutSec}
                          onChange={(e) =>
                            setMafiaWerewolf((p) => ({
                              ...p,
                              settings: {
                                ...p.settings,
                                nightActionTimeoutSec: Math.max(
                                  10,
                                  Math.min(90, Number(e.target.value) || 25)
                                ),
                              },
                            }))
                          }
                          className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono-num text-sm text-amber-300"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">
                          Role Transition Pause (sec · 2–10)
                        </label>
                        <input
                          type="number"
                          min={2}
                          max={10}
                          step={1}
                          value={mafiaWerewolf.settings.nightTransitionSec ?? 4}
                          onChange={(e) =>
                            setMafiaWerewolf((p) => ({
                              ...p,
                              settings: {
                                ...p.settings,
                                nightTransitionSec: Math.max(
                                  2,
                                  Math.min(10, Number(e.target.value) || 4)
                                ),
                              },
                            }))
                          }
                          className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono-num text-sm text-sky-300"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">
                          Morning Reveal Pause (sec · 5–20)
                        </label>
                        <input
                          type="number"
                          min={5}
                          max={20}
                          step={1}
                          value={mafiaWerewolf.settings.morningRevealSec ?? 9}
                          onChange={(e) =>
                            setMafiaWerewolf((p) => ({
                              ...p,
                              settings: {
                                ...p.settings,
                                morningRevealSec: Math.max(
                                  5,
                                  Math.min(20, Number(e.target.value) || 9)
                                ),
                              },
                            }))
                          }
                          className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono-num text-sm text-amber-300"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">
                          Day Discussion (sec · 30–600)
                        </label>
                        <input
                          type="number"
                          min={30}
                          max={600}
                          step={30}
                          value={mafiaWerewolf.settings.discussionTimerSec}
                          onChange={(e) =>
                            setMafiaWerewolf((p) => ({
                              ...p,
                              settings: {
                                ...p.settings,
                                discussionTimerSec: Math.max(
                                  30,
                                  Math.min(600, Number(e.target.value) || 180)
                                ),
                              },
                            }))
                          }
                          className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono-num text-sm text-rose-300"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">
                          Day Ballot Timer (sec · 15–180)
                        </label>
                        <input
                          type="number"
                          min={15}
                          max={180}
                          step={15}
                          value={mafiaWerewolf.settings.votingTimerSec}
                          onChange={(e) =>
                            setMafiaWerewolf((p) => ({
                              ...p,
                              settings: {
                                ...p.settings,
                                votingTimerSec: Math.max(
                                  15,
                                  Math.min(180, Number(e.target.value) || 45)
                                ),
                              },
                            }))
                          }
                          className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono-num text-sm text-emerald-300"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">
                          Tie Runoff Timer (sec · 15–90)
                        </label>
                        <input
                          type="number"
                          min={15}
                          max={90}
                          step={5}
                          value={mafiaWerewolf.settings.runoffTimerSec ?? 30}
                          onChange={(e) =>
                            setMafiaWerewolf((p) => ({
                              ...p,
                              settings: {
                                ...p.settings,
                                runoffTimerSec: Math.max(
                                  15,
                                  Math.min(90, Number(e.target.value) || 30)
                                ),
                              },
                            }))
                          }
                          className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono-num text-sm text-emerald-300"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">
                          Vote Reveal Pause (sec · 5–20)
                        </label>
                        <input
                          type="number"
                          min={5}
                          max={20}
                          step={1}
                          value={mafiaWerewolf.settings.voteRevealSec ?? 10}
                          onChange={(e) =>
                            setMafiaWerewolf((p) => ({
                              ...p,
                              settings: {
                                ...p.settings,
                                voteRevealSec: Math.max(
                                  5,
                                  Math.min(20, Number(e.target.value) || 10)
                                ),
                              },
                            }))
                          }
                          className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono-num text-sm text-amber-300"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">
                          Tied Ballot Resolution Rule
                        </label>
                        <select
                          value={mafiaWerewolf.settings.tieRule}
                          onChange={(e) =>
                            setMafiaWerewolf((p) => ({
                              ...p,
                              settings: {
                                ...p.settings,
                                tieRule: e.target.value as MafiaSettings['tieRule'],
                              },
                            }))
                          }
                          className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                        >
                          <option value="runoff">Runoff Vote Between Tied Players</option>
                          <option value="no_elimination">No Elimination (Town Spares All)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs text-slate-400 mb-1">
                          AI Voice Speed
                        </label>
                        <select
                          value={mafiaWerewolf.settings.voiceRate ?? 0.9}
                          onChange={(e) =>
                            setMafiaWerewolf((p) => ({
                              ...p,
                              settings: {
                                ...p.settings,
                                voiceRate: Number(e.target.value),
                              },
                            }))
                          }
                          className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                        >
                          <option value={0.78}>Slow Dramatic (0.78x)</option>
                          <option value={0.9}>Normal Narrator (0.90x)</option>
                          <option value={1.05}>Brisk Pace (1.05x)</option>
                        </select>
                      </div>

                      <div className="flex items-end pb-2">
                        <label className="flex items-center gap-3 text-sm text-slate-200 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={mafiaWerewolf.settings.voiceModeratorEnabled}
                            onChange={(e) =>
                              setMafiaWerewolf((p) => ({
                                ...p,
                                settings: {
                                  ...p.settings,
                                  voiceModeratorEnabled: e.target.checked,
                                },
                              }))
                            }
                            className="h-4 w-4 accent-rose-500"
                          />
                          Enable AI Voice Moderator Narration (Host)
                        </label>
                      </div>
                    </div>
                  </div>
                ) : mode === 'scattergories' ? (
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-5 space-y-5">
                    <h3 className="font-display text-base font-bold text-white">
                      Rounds, Timer, Letter Die &amp; Scoring Rules
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">
                          Number of Rounds (1–15)
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={15}
                          value={scattergories.settings.totalRounds}
                          onChange={(e) =>
                            setScattergories((p) => ({
                              ...p,
                              settings: {
                                ...p.settings,
                                totalRounds: Math.max(1, Math.min(15, Number(e.target.value) || 3)),
                              },
                            }))
                          }
                          className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono-num text-sm text-amber-300"
                        />
                      </div>

                      <div>
                        <label className="block text-xs text-slate-400 mb-1">
                          Categories per Round
                        </label>
                        <select
                          value={scattergories.settings.categoriesPerRound}
                          onChange={(e) =>
                            setScattergories((p) => ({
                              ...p,
                              settings: {
                                ...p.settings,
                                categoriesPerRound: Number(e.target.value) === 10 ? 10 : 12,
                              },
                            }))
                          }
                          className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                        >
                          <option value={10}>10 Categories</option>
                          <option value={12}>12 Categories (Standard)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs text-slate-400 mb-1">
                          Seconds per Question (5–120s)
                        </label>
                        <input
                          type="number"
                          min={5}
                          max={120}
                          value={scattergories.settings.questionTimerSec ?? 20}
                          onChange={(e) => {
                            const val = Math.max(5, Math.min(120, Number(e.target.value) || 20));
                            setScattergories((p) => ({
                              ...p,
                              settings: {
                                ...p.settings,
                                questionTimerSec: val,
                                timerDurationSec: val,
                              },
                            }));
                          }}
                          className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono-num text-sm text-emerald-300"
                        />
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {[10, 15, 20, 30, 45, 60].map((sec) => (
                            <button
                              key={sec}
                              type="button"
                              onClick={() =>
                                setScattergories((p) => ({
                                  ...p,
                                  settings: {
                                    ...p.settings,
                                    questionTimerSec: sec,
                                    timerDurationSec: sec,
                                  },
                                }))
                              }
                              className={`rounded-md px-2 py-0.5 text-[11px] font-mono-num font-semibold cursor-pointer ${
                                (scattergories.settings.questionTimerSec ?? 20) === sec
                                  ? 'bg-emerald-500 text-slate-950'
                                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                              }`}
                            >
                              {sec}s
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs text-slate-400 mb-1">
                          Letter Die Pool
                        </label>
                        <select
                          value={scattergories.settings.letterPool}
                          onChange={(e) =>
                            setScattergories((p) => ({
                              ...p,
                              settings: {
                                ...p.settings,
                                letterPool: e.target.value as ScattergoriesSettings['letterPool'],
                              },
                            }))
                          }
                          className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                        >
                          <option value="standard_20">Standard 20-Letter Die (No Q/U/V/X/Y/Z)</option>
                          <option value="full_az">Full A–Z Alphabet (26 letters)</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                      <label className="flex items-start gap-3 rounded-lg border border-slate-800 bg-slate-900/70 p-3 text-sm text-slate-200 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={scattergories.settings.alliterationBonus}
                          onChange={(e) =>
                            setScattergories((p) => ({
                              ...p,
                              settings: { ...p.settings, alliterationBonus: e.target.checked },
                            }))
                          }
                          className="mt-0.5 h-4 w-4 accent-amber-400"
                        />
                        <span>
                          <span className="font-semibold text-white block">Alliteration Bonus</span>
                          <span className="text-xs text-slate-400">
                            Award +1 bonus point per extra matching word in a valid answer (max +3 per category).
                          </span>
                        </span>
                      </label>

                      <label className="flex items-start gap-3 rounded-lg border border-slate-800 bg-slate-900/70 p-3 text-sm text-slate-200 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={scattergories.settings.soundEffectsEnabled}
                          onChange={(e) =>
                            setScattergories((p) => ({
                              ...p,
                              settings: { ...p.settings, soundEffectsEnabled: e.target.checked },
                            }))
                          }
                          className="mt-0.5 h-4 w-4 accent-emerald-400"
                        />
                        <span>
                          <span className="font-semibold text-white block">Sound Effects</span>
                          <span className="text-xs text-slate-400">
                            Play dice roll, paper scratch, duplicate stamp, and final buzzer audio cues.
                          </span>
                        </span>
                      </label>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-5 space-y-5">
                    <h3 className="font-display text-base font-bold text-white">
                      The Floor Duel Clock, Pass Penalty &amp; Prize Settings
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">
                          Starting Duel Clock (sec) — Default 45s
                        </label>
                        <input
                          type="number"
                          min={10}
                          max={180}
                          value={theFloor.settings.startingClockSec}
                          onChange={(e) =>
                            setTheFloor((p) => ({
                              ...p,
                              settings: {
                                ...p.settings,
                                startingClockSec: Math.max(10, Math.min(180, Number(e.target.value) || 45)),
                              },
                            }))
                          }
                          className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono-num text-sm text-cyan-300"
                        />
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {[30, 45, 60, 90].map((sec) => (
                            <button
                              key={sec}
                              type="button"
                              onClick={() =>
                                setTheFloor((p) => ({
                                  ...p,
                                  settings: { ...p.settings, startingClockSec: sec },
                                }))
                              }
                              className={`px-2 py-0.5 rounded text-xs font-mono font-bold ${
                                theFloor.settings.startingClockSec === sec
                                  ? 'bg-cyan-500 text-slate-950'
                                  : 'bg-slate-800 text-slate-300'
                              }`}
                            >
                              {sec}s
                            </button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">
                          Pass Penalty (sec deducted)
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={15}
                          value={theFloor.settings.passPenaltySec}
                          onChange={(e) =>
                            setTheFloor((p) => ({
                              ...p,
                              settings: {
                                ...p.settings,
                                passPenaltySec: Math.max(1, Math.min(15, Number(e.target.value) || 3)),
                              },
                            }))
                          }
                          className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono-num text-sm text-rose-300"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">
                          Duel Victory Prize (₱)
                        </label>
                        <input
                          type="number"
                          min={500}
                          step={500}
                          value={theFloor.settings.duelWinPrize}
                          onChange={(e) =>
                            setTheFloor((p) => ({
                              ...p,
                              settings: {
                                ...p.settings,
                                duelWinPrize: Math.max(0, Number(e.target.value) || 5000),
                              },
                            }))
                          }
                          className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono-num text-sm text-emerald-300"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : mode === 'jeopardy' ? (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-base font-bold text-white">
                    Categories ({jeopardy.categories.length}/6)
                  </h3>
                  {jeopardy.categories.length < 6 && (
                    <button
                      type="button"
                      onClick={addJeopardyCategory}
                      className="flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-semibold text-amber-300 hover:bg-slate-800 transition-colors"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add Category
                    </button>
                  )}
                </div>

                {jeopardy.categories.map((cat, catIdx) => (
                  <div
                    key={cat.id}
                    className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-4"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <input
                        type="text"
                        value={cat.title}
                        onChange={(e) => updateCategoryTitle(catIdx, e.target.value)}
                        className="flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 font-display text-sm font-bold text-amber-300 focus:border-amber-400 focus:outline-none"
                        placeholder="Category Name"
                      />
                      {jeopardy.categories.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeJeopardyCategory(catIdx)}
                          className="rounded-lg p-2 text-slate-400 hover:bg-rose-500/15 hover:text-rose-400 transition-colors"
                          title="Remove category"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>

                    <div className="space-y-3">
                      {cat.clues.map((cl, clueIdx) => (
                        <div
                          key={cl.id}
                          className="rounded-lg border border-slate-800/80 bg-slate-900/70 p-3 space-y-2.5"
                        >
                          <div className="flex flex-wrap items-center gap-3">
                            <span className="font-mono-num text-sm font-bold text-amber-400 w-16">
                              {formatPeso(cl.value)}
                            </span>
                            <select
                              value={cl.questionType}
                              onChange={(e) => {
                                const qType = e.target.value as JeopardyQuestionType;
                                updateClue(catIdx, clueIdx, {
                                  questionType: qType,
                                  options:
                                    qType === 'multiple_choice'
                                      ? cl.options && cl.options.length >= 2
                                        ? cl.options
                                        : ['Option A', 'Option B', 'Option C', 'Option D']
                                      : qType === 'true_false'
                                        ? ['True', 'False']
                                        : undefined,
                                });
                              }}
                              className="rounded-md border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-slate-200"
                            >
                              <option value="identification">Identification</option>
                              <option value="multiple_choice">Multiple Choice</option>
                              <option value="true_false">True / False</option>
                              <option value="fill_in_the_blank">Fill in the Blank</option>
                            </select>

                            <label className="ml-auto flex items-center gap-1.5 text-xs text-slate-300 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={Boolean(cl.isDailyDouble)}
                                onChange={(e) =>
                                  updateClue(catIdx, clueIdx, { isDailyDouble: e.target.checked })
                                }
                                className="h-3.5 w-3.5 accent-amber-400"
                              />
                              Daily Double
                            </label>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                            <input
                              type="text"
                              value={cl.clue}
                              onChange={(e) =>
                                updateClue(catIdx, clueIdx, { clue: e.target.value })
                              }
                              placeholder="Clue / Question prompt"
                              className="rounded-md border border-slate-700 bg-slate-950 px-3 py-1.5 text-sm text-white"
                            />
                            <input
                              type="text"
                              value={cl.answer}
                              onChange={(e) =>
                                updateClue(catIdx, clueIdx, { answer: e.target.value })
                              }
                              placeholder="Correct answer"
                              className="rounded-md border border-slate-700 bg-slate-950 px-3 py-1.5 text-sm text-emerald-300"
                            />
                          </div>

                          {cl.questionType === 'multiple_choice' && (
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                              {(cl.options || ['Option A', 'Option B', 'Option C', 'Option D']).map(
                                (opt, oi) => (
                                  <input
                                    key={oi}
                                    type="text"
                                    value={opt}
                                    onChange={(e) => {
                                      const nextOpts = [
                                        ...(cl.options || ['', '', '', '']),
                                      ];
                                      nextOpts[oi] = e.target.value;
                                      updateClue(catIdx, clueIdx, { options: nextOpts });
                                    }}
                                    placeholder={`Choice ${oi + 1}`}
                                    className="rounded-md border border-slate-800 bg-slate-950 px-2.5 py-1 text-xs text-slate-200"
                                  />
                                )
                              )}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : mode === 'family_feud' ? (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-base font-bold text-white">
                    Survey Rounds ({familyFeud.rounds.length})
                  </h3>
                  <button
                    type="button"
                    onClick={addFeudRound}
                    className="flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-semibold text-amber-300 hover:bg-slate-800 transition-colors"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Round
                  </button>
                </div>

                {familyFeud.rounds.map((r, rIdx) => {
                  const sum = r.answers.reduce((acc, a) => acc + (a.points || 0), 0);
                  return (
                    <div
                      key={r.id}
                      className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-3"
                    >
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="font-mono-num text-xs font-bold text-amber-400">
                          Round {rIdx + 1}
                        </span>
                        <select
                          value={r.multiplier}
                          onChange={(e) =>
                            updateFeudRound(rIdx, {
                              multiplier: Number(e.target.value) as 1 | 2 | 3,
                            })
                          }
                          className="rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs text-slate-200"
                        >
                          <option value={1}>1x Single Points</option>
                          <option value={2}>2x Double Points</option>
                          <option value={3}>3x Triple Points</option>
                        </select>
                        <span className="text-xs text-slate-400 font-mono-num">
                          Survey Sum: {sum}
                        </span>
                        {familyFeud.rounds.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setFamilyFeud((p) => ({
                                ...p,
                                rounds: p.rounds.filter((_, idx) => idx !== rIdx),
                              }))
                            }
                            className="ml-auto rounded-md p-1.5 text-slate-400 hover:bg-rose-500/15 hover:text-rose-400"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>

                      <input
                        type="text"
                        value={r.prompt}
                        onChange={(e) => updateFeudRound(rIdx, { prompt: e.target.value })}
                        placeholder="Survey question prompt"
                        className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm text-white"
                      />

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                        {r.answers.map((ans, aIdx) => (
                          <div
                            key={ans.id}
                            className="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-900/70 p-2"
                          >
                            <span className="font-mono-num text-xs font-bold text-slate-400 w-5 text-center">
                              {aIdx + 1}
                            </span>
                            <input
                              type="text"
                              value={ans.text}
                              onChange={(e) => {
                                const next = [...r.answers];
                                next[aIdx] = { ...next[aIdx], text: e.target.value };
                                updateFeudRound(rIdx, { answers: next });
                              }}
                              className="flex-1 rounded border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-white"
                            />
                            <input
                              type="number"
                              min={1}
                              max={100}
                              value={ans.points}
                              onChange={(e) => {
                                const next = [...r.answers];
                                next[aIdx] = {
                                  ...next[aIdx],
                                  points: Number(e.target.value) || 0,
                                };
                                updateFeudRound(rIdx, { answers: next });
                              }}
                              className="w-16 rounded border border-slate-700 bg-slate-950 px-2 py-1 font-mono-num text-xs text-amber-300 text-right"
                            />
                            {r.answers.length > 2 && (
                              <button
                                type="button"
                                onClick={() =>
                                  updateFeudRound(rIdx, {
                                    answers: r.answers.filter((_, i) => i !== aIdx),
                                  })
                                }
                                className="p-1 text-slate-500 hover:text-rose-400"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>

                      {r.answers.length < 8 && (
                        <button
                          type="button"
                          onClick={() => addFeudAnswer(rIdx)}
                          className="text-xs font-medium text-amber-300 hover:underline"
                        >
                          + Add Survey Answer Tile ({r.answers.length}/8)
                        </button>
                      )}
                    </div>
                  );
                })}

                {/* Fast Money Prompts */}
                {familyFeud.settings.fastMoneyEnabled && (
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-3">
                    <h4 className="font-display text-sm font-bold text-amber-300">
                      Fast Money Bonus Prompts (5 Rapid-Fire Prompts)
                    </h4>
                    <div className="space-y-2.5">
                      {familyFeud.fastMoneyPrompts.slice(0, 5).map((fm, idx) => (
                        <div key={fm.id} className="space-y-1.5 rounded-lg border border-slate-800 bg-slate-900/60 p-3">
                          <input
                            type="text"
                            value={fm.prompt}
                            onChange={(e) =>
                              updateFastMoneyPrompt(idx, { prompt: e.target.value })
                            }
                            placeholder={`Fast Money Prompt ${idx + 1}`}
                            className="w-full rounded border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-white"
                          />
                          <div className="flex flex-wrap gap-2">
                            {fm.topAnswers.map((ta, ti) => (
                              <div key={ti} className="flex items-center gap-1">
                                <input
                                  type="text"
                                  value={ta.text}
                                  onChange={(e) => {
                                    const next = [...fm.topAnswers];
                                    next[ti] = { ...next[ti], text: e.target.value };
                                    updateFastMoneyPrompt(idx, { topAnswers: next });
                                  }}
                                  className="w-28 rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-slate-200"
                                />
                                <input
                                  type="number"
                                  value={ta.points}
                                  onChange={(e) => {
                                    const next = [...fm.topAnswers];
                                    next[ti] = {
                                      ...next[ti],
                                      points: Number(e.target.value) || 0,
                                    };
                                    updateFastMoneyPrompt(idx, { topAnswers: next });
                                  }}
                                  className="w-12 rounded border border-slate-700 bg-slate-950 px-1.5 py-1 font-mono-num text-xs text-amber-300 text-right"
                                />
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : mode === 'millionaire' ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-base font-bold text-white">
                    15 Progressive Questions (Q1 Easy → Q15 Millionaire)
                  </h3>
                  <span className="text-xs text-slate-400">
                    Safe Havens at Q5 &amp; Q10
                  </span>
                </div>

                {millionaire.questions.map((mq, qIdx) => {
                  const tierAmount = millionaire.settings.ladder[qIdx] || 1000;
                  const isSafeHaven = millionaire.settings.safeHavenIndices.includes(qIdx);
                  const updateMq = (patch: Partial<MillionaireQuestion>) => {
                    setMillionaire((prev) => {
                      const next = [...prev.questions];
                      next[qIdx] = { ...next[qIdx], ...patch };
                      return { ...prev, questions: next };
                    });
                  };

                  return (
                    <div
                      key={mq.id}
                      className={`rounded-xl border p-4 space-y-3 ${
                        isSafeHaven || qIdx === 14
                          ? 'border-amber-400/40 bg-slate-950'
                          : 'border-slate-800 bg-slate-950'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-mono-num text-xs font-bold text-amber-400">
                            Q{qIdx + 1} · {formatPeso(tierAmount)}
                          </span>
                          {isSafeHaven && (
                            <span className="rounded bg-amber-400/15 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                              SAFE HAVEN
                            </span>
                          )}
                          {qIdx === 14 && (
                            <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                              TOP PRIZE
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-2">
                          <label className="text-xs text-slate-400">Correct Answer:</label>
                          <select
                            value={mq.correctIndex}
                            onChange={(e) =>
                              updateMq({
                                correctIndex: Number(e.target.value) as 0 | 1 | 2 | 3,
                              })
                            }
                            className="rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs font-bold text-emerald-300"
                          >
                            <option value={0}>A</option>
                            <option value={1}>B</option>
                            <option value={2}>C</option>
                            <option value={3}>D</option>
                          </select>
                        </div>
                      </div>

                      <input
                        type="text"
                        value={mq.question}
                        onChange={(e) => updateMq({ question: e.target.value })}
                        placeholder={`Question ${qIdx + 1} prompt`}
                        className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm text-white"
                      />

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {(['A', 'B', 'C', 'D'] as const).map((letter, optIdx) => (
                          <div key={letter} className="flex items-center gap-2">
                            <span
                              className={`font-mono-num text-xs font-bold w-5 text-center ${
                                mq.correctIndex === optIdx ? 'text-emerald-400' : 'text-amber-400'
                              }`}
                            >
                              {letter}
                            </span>
                            <input
                              type="text"
                              value={mq.options[optIdx]}
                              onChange={(e) => {
                                const nextOpts = [...mq.options] as [string, string, string, string];
                                nextOpts[optIdx] = e.target.value;
                                updateMq({ options: nextOpts });
                              }}
                              placeholder={`Option ${letter}`}
                              className={`flex-1 rounded-md border px-2.5 py-1.5 text-xs text-white ${
                                mq.correctIndex === optIdx
                                  ? 'border-emerald-500/50 bg-emerald-950/30'
                                  : 'border-slate-700 bg-slate-900'
                              }`}
                            />
                          </div>
                        ))}
                      </div>

                      <input
                        type="text"
                        value={mq.explanation || ''}
                        onChange={(e) => updateMq({ explanation: e.target.value })}
                        placeholder="Optional host explanation / fun fact shown after reveal"
                        className="w-full rounded-md border border-slate-800 bg-slate-900/70 px-3 py-1.5 text-xs text-slate-300"
                      />
                    </div>
                  );
                })}
              </div>
            ) : mode === 'bingo' ? (
              <div className="space-y-6">
                {/* Variant Picker */}
                <div className="space-y-2.5">
                  <h3 className="font-display text-base font-bold text-white">
                    Select Bingo Mode / Variant
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {(Object.keys(BINGO_VARIANTS) as BingoVariant[]).map((vk) => {
                      const vm = BINGO_VARIANTS[vk];
                      const selected = bingo.settings.variant === vk;
                      return (
                        <button
                          key={vk}
                          type="button"
                          onClick={() =>
                            setBingo((p) => ({
                              ...p,
                              settings: { ...p.settings, variant: vk },
                            }))
                          }
                          className={`rounded-xl border p-4 text-left transition cursor-pointer ${
                            selected
                              ? 'border-amber-400 bg-amber-400/10'
                              : 'border-slate-800 bg-slate-950 hover:border-slate-700'
                          }`}
                        >
                          <div className="font-display text-sm font-bold text-white">
                            {vm.name}
                          </div>
                          <div className="text-xs text-slate-400 mt-0.5">{vm.tagline}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Multi-Round Pattern Config */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h3 className="font-display text-base font-bold text-white">
                        Rounds &amp; Target Patterns ({bingo.settings.rounds.length}/10)
                      </h3>
                      <p className="text-xs text-slate-400">
                        Set how many rounds to play and which Bingo pattern wins each round.
                      </p>
                    </div>
                    {bingo.settings.rounds.length < 10 && (
                      <button
                        type="button"
                        onClick={() =>
                          setBingo((p) => ({
                            ...p,
                            settings: {
                              ...p.settings,
                              rounds: [
                                ...p.settings.rounds,
                                {
                                  roundNumber: p.settings.rounds.length + 1,
                                  pattern: 'blackout',
                                  prize: 4000,
                                },
                              ],
                            },
                          }))
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-semibold text-amber-300 hover:bg-slate-800 cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Add Round
                      </button>
                    )}
                  </div>

                  <div className="space-y-2.5">
                    {bingo.settings.rounds.map((r, rIdx) => (
                      <div
                        key={rIdx}
                        className="flex flex-wrap sm:flex-nowrap items-center gap-3 rounded-xl border border-slate-800 bg-slate-950 p-3.5"
                      >
                        <BingoPatternDiagram
                          pattern={r.pattern}
                          gridSize={BINGO_VARIANTS[bingo.settings.variant].gridSize}
                          size="sm"
                        />
                        <span className="font-mono-num text-xs font-bold text-amber-400 w-16 shrink-0">
                          Round {rIdx + 1}
                        </span>
                        <select
                          value={r.pattern}
                          onChange={(e) => {
                            const next = bingo.settings.rounds.map((item, idx) =>
                              idx === rIdx
                                ? { ...item, pattern: e.target.value as BingoPattern }
                                : item
                            );
                            setBingo((p) => ({
                              ...p,
                              settings: { ...p.settings, rounds: next },
                            }));
                          }}
                          className="flex-1 min-w-[180px] rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white"
                        >
                          {BINGO_PATTERNS.map((pt) => (
                            <option key={pt.id} value={pt.id}>
                              {pt.label}
                            </option>
                          ))}
                        </select>
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs text-slate-400">₱</span>
                          <input
                            type="number"
                            min={0}
                            step={500}
                            value={r.prize}
                            onChange={(e) => {
                              const next = bingo.settings.rounds.map((item, idx) =>
                                idx === rIdx
                                  ? {
                                      ...item,
                                      prize: Math.max(0, Math.round(Number(e.target.value))),
                                    }
                                  : item
                              );
                              setBingo((p) => ({
                                ...p,
                                settings: { ...p.settings, rounds: next },
                              }));
                            }}
                            className="w-24 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 font-mono-num text-xs text-emerald-300"
                          />
                        </div>
                        {bingo.settings.rounds.length > 1 && (
                          <button
                            type="button"
                            onClick={() => {
                              const next = bingo.settings.rounds
                                .filter((_, idx) => idx !== rIdx)
                                .map((item, idx) => ({ ...item, roundNumber: idx + 1 }));
                              setBingo((p) => ({
                                ...p,
                                settings: { ...p.settings, rounds: next },
                              }));
                            }}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/15 hover:text-rose-400 cursor-pointer"
                            title="Remove round"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : mode === 'deal_or_no_deal' ? (
              <div className="space-y-6">
                {/* Variant Selector */}
                <div className="space-y-3">
                  <div>
                    <h3 className="font-display text-base font-bold text-white">
                      Select Deal or No Deal Sub-Mode
                    </h3>
                    <p className="text-xs text-slate-400">
                      Choose Solo Original, The Syndicate Co-Op Team Mode, or Briefcase Battle.
                    </p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {(Object.keys(DOND_VARIANTS) as DealOrNoDealVariant[]).map((vk) => {
                      const vm = DOND_VARIANTS[vk];
                      const selected = dealOrNoDeal.settings.variant === vk;
                      return (
                        <button
                          key={vk}
                          type="button"
                          onClick={() =>
                            setDealOrNoDeal((p) => ({
                              ...p,
                              settings: { ...p.settings, variant: vk },
                            }))
                          }
                          className={`rounded-xl border p-4 text-left transition cursor-pointer ${
                            selected
                              ? 'border-amber-400 bg-amber-400/10'
                              : 'border-slate-800 bg-slate-950 hover:border-slate-700'
                          }`}
                        >
                          <div className="font-display text-sm font-bold text-white">
                            {vm.name}
                          </div>
                          <div className="text-[11px] font-semibold text-amber-300 mt-0.5">
                            {vm.recommendedPlayers}
                          </div>
                          <div className="text-xs text-slate-400 mt-1">{vm.tagline}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 26 Peso Briefcase Amounts */}
                <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="font-display text-base font-bold text-white">
                        26 Briefcase Board Values (₱)
                      </h3>
                      <p className="text-xs text-slate-400">
                        Automatically sorted from lowest to highest on the left and right money ladders.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setDealOrNoDeal((p) => ({
                          ...p,
                          settings: {
                            ...p.settings,
                            caseValues: [...STANDARD_DOND_CASE_VALUES],
                            roundQuotas: [...DEFAULT_DOND_ROUND_QUOTAS],
                          },
                        }))
                      }
                      className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-semibold text-amber-300 hover:bg-slate-900 cursor-pointer"
                    >
                      Reset Standard (₱1–₱2M)
                    </button>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-7 gap-2">
                    {dealOrNoDeal.settings.caseValues.map((amt, idx) => (
                      <div key={idx} className="space-y-1">
                        <label className="block text-[10px] font-mono-num text-slate-500">
                          Tier {idx + 1}
                        </label>
                        <input
                          type="number"
                          min={1}
                          value={amt}
                          onChange={(e) => {
                            const next = [...dealOrNoDeal.settings.caseValues];
                            next[idx] = Math.max(1, Math.round(Number(e.target.value) || 1));
                            setDealOrNoDeal((p) => ({
                              ...p,
                              settings: { ...p.settings, caseValues: next },
                            }));
                          }}
                          className={`w-full rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 font-mono-num text-xs ${
                            idx >= 13 ? 'text-amber-300' : 'text-sky-300'
                          }`}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Round Open Quotas */}
                <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-950 p-4">
                  <h3 className="font-display text-sm font-bold text-white">
                    Cases Opened Per Round (R1–R{dealOrNoDeal.settings.roundQuotas.length})
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {dealOrNoDeal.settings.roundQuotas.map((q, rIdx) => (
                      <div key={rIdx} className="w-20 space-y-1">
                        <label className="block text-[10px] font-mono-num text-slate-400">
                          R{rIdx + 1}
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={10}
                          value={q}
                          onChange={(e) => {
                            const next = [...dealOrNoDeal.settings.roundQuotas];
                            next[rIdx] = Math.max(1, Math.min(10, Number(e.target.value) || 1));
                            setDealOrNoDeal((p) => ({
                              ...p,
                              settings: { ...p.settings, roundQuotas: next },
                            }));
                          }}
                          className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 font-mono-num text-xs text-white"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : mode === 'the_floor' ? (
              <div className="space-y-5">
                {/* The Floor Add / Import Category Toolbar */}
                <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display text-base font-bold text-white">
                      Floor Categories ({theFloor.categories.length})
                    </h3>
                    <p className="text-xs text-slate-400">
                      Choose from 13 category types or add custom visual/clue categories.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={presetToImport}
                      onChange={(e) => setPresetToImport(e.target.value)}
                      className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-200"
                    >
                      {FLOOR_PRESET_CATEGORIES.map((p) => (
                        <option key={p.id} value={p.id}>
                          Preset: {p.title} ({p.items.length} items)
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        const preset = FLOOR_PRESET_CATEGORIES.find((p) => p.id === presetToImport);
                        if (!preset) return;
                        const cloned: FloorCategory = {
                          ...JSON.parse(JSON.stringify(preset)),
                          id: createId('flcat'),
                        };
                        setTheFloor((prev) => ({
                          ...prev,
                          categories: [...prev.categories, cloned],
                        }));
                      }}
                      className="rounded-lg bg-cyan-500 hover:bg-cyan-400 px-3 py-1.5 text-xs font-bold text-slate-950 transition-colors"
                    >
                      + Import Preset
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const newId = createId('flcat');
                        const blankCat: FloorCategory = {
                          id: newId,
                          title: `Custom Picture Category ${theFloor.categories.length + 1}`,
                          categoryType: 'custom',
                          items: [
                            {
                              id: createId('flit'),
                              promptType: 'image',
                              imageUrl: '',
                              prompt: 'Picture prompt',
                              hint: '',
                              answer: '',
                            },
                          ],
                        };
                        setTheFloor((prev) => ({
                          ...prev,
                          categories: [...prev.categories, blankCat],
                        }));
                        setExpandedFloorCatIds((prev) => ({ ...prev, [newId]: true }));
                      }}
                      className="flex items-center gap-1 rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-semibold text-amber-300 hover:bg-slate-800 transition-colors"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add Blank Category
                    </button>
                  </div>
                </div>

                {theFloor.categories.map((cat, catIdx) => {
                  const isExpanded = Boolean(expandedFloorCatIds[cat.id]);
                  return (
                  <div
                    key={cat.id}
                    className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedFloorCatIds((prev) => ({
                            ...prev,
                            [cat.id]: !prev[cat.id],
                          }))
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs font-bold text-slate-200 hover:border-cyan-400 cursor-pointer shrink-0"
                        title={isExpanded ? 'Collapse items' : 'Expand items'}
                      >
                        {isExpanded ? (
                          <ChevronDown className="h-3.5 w-3.5 text-cyan-400" />
                        ) : (
                          <ChevronRight className="h-3.5 w-3.5 text-cyan-400" />
                        )}
                        <span className="font-mono tabular-nums">{cat.items.length}</span>
                      </button>
                      <input
                        type="text"
                        value={cat.title}
                        onChange={(e) => {
                          const next = [...theFloor.categories];
                          next[catIdx] = { ...next[catIdx], title: e.target.value };
                          setTheFloor((p) => ({ ...p, categories: next }));
                        }}
                        placeholder="Category Title"
                        className="flex-1 min-w-[180px] rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 font-display text-sm font-bold text-cyan-300"
                      />
                      <select
                        value={cat.categoryType}
                        onChange={(e) => {
                          const next = [...theFloor.categories];
                          next[catIdx] = {
                            ...next[catIdx],
                            categoryType: e.target.value as FloorCategoryType,
                          };
                          setTheFloor((p) => ({ ...p, categories: next }));
                        }}
                        className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-200"
                      >
                        {FLOOR_CATEGORY_TYPES.map((t) => (
                          <option key={t.type} value={t.type}>
                            {t.label}
                          </option>
                        ))}
                      </select>
                      {theFloor.categories.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setTheFloor((p) => ({
                              ...p,
                              categories: p.categories.filter((_, idx) => idx !== catIdx),
                            }))
                          }
                          className="rounded-lg p-2 text-slate-400 hover:bg-rose-500/15 hover:text-rose-400"
                          title="Remove category"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>

                    {isExpanded && (
                    <div className="space-y-2">
                      {cat.items.map((item, itemIdx) => {
                        const effectiveType: FloorPromptType =
                          item.promptType === 'flag'
                            ? 'flag'
                            : item.promptType === 'visual_card' && !item.imageUrl
                              ? 'visual_card'
                              : 'image';
                        return (
                          <div
                            key={item.id}
                            className="grid grid-cols-1 md:grid-cols-12 gap-2 rounded-lg border border-slate-800/80 bg-slate-900/70 p-2.5 items-center"
                          >
                            <select
                              value={effectiveType}
                              onChange={(e) => {
                                const nextType = e.target.value as FloorPromptType;
                                const next = [...theFloor.categories];
                                const items = [...next[catIdx].items];
                                const fallbackPic =
                                  FLOOR_PICTURE_CATALOG.find((p) => p.categoryType === cat.categoryType) ||
                                  FLOOR_PICTURE_CATALOG[0];
                                items[itemIdx] = {
                                  ...items[itemIdx],
                                  promptType: nextType,
                                  visualCode:
                                    nextType === 'flag'
                                      ? items[itemIdx].visualCode?.length === 2
                                        ? items[itemIdx].visualCode
                                        : 'PH'
                                      : nextType === 'visual_card'
                                        ? items[itemIdx].visualCode || fallbackPic.code
                                        : items[itemIdx].visualCode,
                                };
                                next[catIdx] = { ...next[catIdx], items };
                                setTheFloor((p) => ({ ...p, categories: next }));
                              }}
                              className="md:col-span-3 rounded border border-slate-700 bg-slate-950 px-2 py-1.5 text-xs text-slate-200"
                            >
                              <option value="image">Upload / URL Picture</option>
                              <option value="visual_card">Built-In Picture</option>
                              <option value="flag">Country Flag</option>
                            </select>

                            {effectiveType === 'flag' ? (
                              <select
                                value={(item.visualCode || 'PH').toUpperCase()}
                                onChange={(e) => {
                                  const next = [...theFloor.categories];
                                  const items = [...next[catIdx].items];
                                  const chosen = FLOOR_FLAG_CATALOG.find(
                                    (f) => f.code === e.target.value
                                  );
                                  items[itemIdx] = {
                                    ...items[itemIdx],
                                    visualCode: e.target.value,
                                    prompt: 'Country flag picture',
                                    answer: items[itemIdx].answer.trim()
                                      ? items[itemIdx].answer
                                      : chosen?.label || '',
                                  };
                                  next[catIdx] = { ...next[catIdx], items };
                                  setTheFloor((p) => ({ ...p, categories: next }));
                                }}
                                className="md:col-span-5 rounded border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-sky-300"
                              >
                                {FLOOR_FLAG_CATALOG.map((f) => (
                                  <option key={f.code} value={f.code}>
                                    {f.code} — {f.label}
                                  </option>
                                ))}
                              </select>
                            ) : effectiveType === 'visual_card' ? (
                              <select
                                value={item.visualCode || FLOOR_PICTURE_CATALOG[0].code}
                                onChange={(e) => {
                                  const next = [...theFloor.categories];
                                  const items = [...next[catIdx].items];
                                  const chosen = FLOOR_PICTURE_CATALOG.find(
                                    (p) => p.code === e.target.value
                                  );
                                  items[itemIdx] = {
                                    ...items[itemIdx],
                                    visualCode: e.target.value,
                                    prompt: 'Picture prompt',
                                    answer: items[itemIdx].answer.trim()
                                      ? items[itemIdx].answer
                                      : chosen?.label || '',
                                  };
                                  next[catIdx] = { ...next[catIdx], items };
                                  setTheFloor((p) => ({ ...p, categories: next }));
                                }}
                                className="md:col-span-5 rounded border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-cyan-300"
                              >
                                {FLOOR_PICTURE_CATALOG.map((pic) => (
                                  <option key={pic.code} value={pic.code}>
                                    {pic.label} ({pic.categoryType})
                                  </option>
                                ))}
                              </select>
                            ) : (
                              <div className="md:col-span-5 flex items-center gap-2">
                                <div className="w-10 h-7 rounded border border-slate-700 bg-slate-950 overflow-hidden shrink-0 flex items-center justify-center">
                                  {item.imageUrl ? (
                                    <img
                                      src={resolveAssetOrApiUrl(item.imageUrl)}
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
                                        const dataUrl = await readAndResizeFloorImageFile(file);
                                        const next = [...theFloor.categories];
                                        const items = [...next[catIdx].items];
                                        items[itemIdx] = {
                                          ...items[itemIdx],
                                          promptType: 'image',
                                          imageUrl: dataUrl,
                                          prompt: 'Picture prompt',
                                        };
                                        next[catIdx] = { ...next[catIdx], items };
                                        setTheFloor((p) => ({ ...p, categories: next }));
                                      } catch (err) {
                                        setError(
                                          err instanceof Error ? err.message : 'Image upload failed'
                                        );
                                      }
                                    }}
                                  />
                                </label>
                                <input
                                  type="text"
                                  value={
                                    item.imageUrl?.startsWith('data:')
                                      ? '[Uploaded Picture]'
                                      : item.imageUrl || ''
                                  }
                                  onChange={(e) => {
                                    const next = [...theFloor.categories];
                                    const items = [...next[catIdx].items];
                                    items[itemIdx] = {
                                      ...items[itemIdx],
                                      promptType: 'image',
                                      imageUrl: e.target.value,
                                      prompt: 'Picture prompt',
                                    };
                                    next[catIdx] = { ...next[catIdx], items };
                                    setTheFloor((p) => ({ ...p, categories: next }));
                                  }}
                                  placeholder="or paste image URL (https://...)"
                                  className="flex-1 min-w-0 rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-sky-300"
                                />
                              </div>
                            )}

                            <input
                              type="text"
                              value={item.answer}
                              onChange={(e) => {
                                const next = [...theFloor.categories];
                                const items = [...next[catIdx].items];
                                items[itemIdx] = { ...items[itemIdx], answer: e.target.value };
                                next[catIdx] = { ...next[catIdx], items };
                                setTheFloor((p) => ({ ...p, categories: next }));
                              }}
                              placeholder="Answer (what player says)"
                              className="md:col-span-3 rounded border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-emerald-300"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                if (cat.items.length <= 1) return;
                                const next = [...theFloor.categories];
                                next[catIdx] = {
                                  ...next[catIdx],
                                  items: next[catIdx].items.filter((_, idx) => idx !== itemIdx),
                                };
                                setTheFloor((p) => ({ ...p, categories: next }));
                              }}
                              className="md:col-span-1 p-1 text-slate-500 hover:text-rose-400 flex justify-center"
                              title="Remove picture"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        const next = [...theFloor.categories];
                        const defaultPrompt =
                          FLOOR_CATEGORY_TYPES.find((t) => t.type === cat.categoryType)
                            ?.defaultPromptType || 'image';
                        const fallbackPic =
                          FLOOR_PICTURE_CATALOG.find((p) => p.categoryType === cat.categoryType) ||
                          FLOOR_PICTURE_CATALOG[0];
                        next[catIdx] = {
                          ...next[catIdx],
                          items: [
                            ...next[catIdx].items,
                            {
                              id: createId('flit'),
                              promptType: defaultPrompt,
                              visualCode:
                                defaultPrompt === 'flag'
                                  ? 'PH'
                                  : defaultPrompt === 'visual_card'
                                    ? fallbackPic.code
                                    : undefined,
                              imageUrl: '',
                              prompt: 'Picture prompt',
                              hint: '',
                              answer: '',
                            },
                          ],
                        };
                        setTheFloor((p) => ({ ...p, categories: next }));
                        setExpandedFloorCatIds((prev) => ({ ...prev, [cat.id]: true }));
                      }}
                      className="text-xs font-semibold text-cyan-300 hover:underline"
                    >
                      + Add Picture Item ({cat.items.length} items)
                    </button>
                  </div>
                  );
                })}
              </div>
            ) : null}
            {activeTab === 'content' && mode === 'smarter_5th_grader' && (() => {
              const rawPack = smarter5th.settings.pack;
              const activePack: Smarter5thPack =
                rawPack && rawPack in SMARTER_5TH_PACK_META ? rawPack : 'classroom';
              const packMeta = SMARTER_5TH_PACK_META[activePack];
              const subCatMap = getSubCategoryMapForPack(activePack);
              const subCatKeys = Object.keys(subCatMap);
              return (
              <div className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {(
                    [
                      'classroom',
                      'agriculture',
                      'philippines',
                      'ph_politics',
                      'opm_music',
                      'anime_pop',
                      'world_travel',
                    ] as Smarter5thPack[]
                  ).map((packId) => {
                      const pm = SMARTER_5TH_PACK_META[packId];
                      const selected = activePack === packId;
                      return (
                        <button
                          key={packId}
                          type="button"
                          onClick={() =>
                            setSmarter5th((p) => ({
                              ...p,
                              settings: { ...p.settings, pack: packId },
                            }))
                          }
                          className={`rounded-xl border p-3.5 text-left transition-colors cursor-pointer ${
                            selected
                              ? 'border-emerald-400 bg-emerald-500/15'
                              : 'border-slate-800 bg-slate-950 hover:border-slate-700'
                          }`}
                        >
                          <p className="font-display text-sm font-bold text-white">{pm.title}</p>
                          <p className="text-xs text-emerald-300 mt-0.5">
                            {pm.questionCount} Questions · {pm.categoryCount} Categories
                          </p>
                        </button>
                      );
                  })}
                </div>

                <div className="rounded-xl border border-emerald-500/30 bg-[#0F3D2E]/50 p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display text-base font-bold text-white">
                      {packMeta.title} · {packMeta.questionCount} Questions ({packMeta.categoryCount} Categories)
                    </h3>
                    <p className="text-xs text-emerald-100/80">
                      Each round advances grade by grade (1st Very Easy → 2nd Easy → 3rd Average → 4th Hard → 5th Very Hard → 6th Extreme) with 4 random categories per question to vote on. Add optional custom questions below to prioritize your own prompts!
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const subCat = subCatKeys[0] || 'General';
                      const nextCustom: Smarter5thCustomQuestion = {
                        id: createId('smq'),
                        grade: 1,
                        subjectGroup: subCatMap[subCat] || 'General',
                        subCategory: subCat,
                        question: `New custom ${packMeta.shortLabel.toLowerCase()} question...`,
                        options: ['Correct Answer', 'Choice B', 'Choice C', 'Choice D'],
                        correctAnswer: 'Correct Answer',
                      };
                      setSmarter5th((p) => ({
                        ...p,
                        customQuestions: [...(p.customQuestions || []), nextCustom],
                      }));
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Custom Question
                  </button>
                </div>

                {(smarter5th.customQuestions || []).length === 0 ? (
                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-8 text-center text-sm text-slate-400">
                    No custom questions added — the match will use the built-in {packMeta.questionCount}-question {packMeta.title} pool automatically.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {(smarter5th.customQuestions || []).map((cq, qIdx) => {
                      const updateCq = (patch: Partial<Smarter5thCustomQuestion>) => {
                        setSmarter5th((p) => {
                          const list = [...(p.customQuestions || [])];
                          list[qIdx] = { ...list[qIdx], ...patch };
                          return { ...p, customQuestions: list };
                        });
                      };
                      const optionsForSelect = subCatKeys.includes(cq.subCategory)
                        ? subCatKeys
                        : [cq.subCategory, ...subCatKeys];
                      return (
                        <div
                          key={cq.id}
                          className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-3"
                        >
                          <div className="flex flex-wrap items-center gap-2.5">
                            <select
                              value={cq.grade}
                              onChange={(e) =>
                                updateCq({
                                  grade: Number(e.target.value) as 1 | 2 | 3 | 4 | 5 | 6,
                                })
                              }
                              className="rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs font-bold text-amber-300"
                            >
                              {[1, 2, 3, 4, 5, 6].map((g) => (
                                <option key={g} value={g}>
                                  Grade {g} {g === 6 ? '(Final Extreme)' : ''}
                                </option>
                              ))}
                            </select>

                            <select
                              value={cq.subCategory}
                              onChange={(e) => {
                                const sc = e.target.value;
                                updateCq({
                                  subCategory: sc,
                                  subjectGroup: subCatMap[sc] || 'Custom',
                                });
                              }}
                              className="rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs text-slate-200"
                            >
                              {optionsForSelect.map((sc) => (
                                <option key={sc} value={sc}>
                                  {sc}
                                </option>
                              ))}
                            </select>

                            <button
                              type="button"
                              onClick={() =>
                                setSmarter5th((p) => ({
                                  ...p,
                                  customQuestions: (p.customQuestions || []).filter(
                                    (_, idx) => idx !== qIdx
                                  ),
                                }))
                              }
                              className="ml-auto rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/15 hover:text-rose-400"
                              title="Remove question"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>

                          <input
                            type="text"
                            value={cq.question}
                            onChange={(e) => updateCq({ question: e.target.value })}
                            placeholder="Enter question..."
                            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                          />

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {cq.options.map((opt, oi) => {
                              const isCorrectOpt = opt === cq.correctAnswer;
                              return (
                                <div key={oi} className="flex items-center gap-2">
                                  <input
                                    type="radio"
                                    name={`smq_correct_${cq.id}`}
                                    checked={isCorrectOpt}
                                    onChange={() => updateCq({ correctAnswer: opt })}
                                    className="h-3.5 w-3.5 accent-emerald-400"
                                    title="Mark as correct answer"
                                  />
                                  <input
                                    type="text"
                                    value={opt}
                                    onChange={(e) => {
                                      const nextOpts = [...cq.options] as [
                                        string,
                                        string,
                                        string,
                                        string,
                                      ];
                                      const prevVal = nextOpts[oi];
                                      nextOpts[oi] = e.target.value;
                                      updateCq({
                                        options: nextOpts,
                                        correctAnswer:
                                          prevVal === cq.correctAnswer
                                            ? e.target.value
                                            : cq.correctAnswer,
                                      });
                                    }}
                                    placeholder={`Choice ${oi + 1}`}
                                    className={`flex-1 rounded-md border px-2.5 py-1.5 text-xs text-white ${
                                      isCorrectOpt
                                        ? 'border-emerald-500/60 bg-emerald-950/30'
                                        : 'border-slate-700 bg-slate-900'
                                    }`}
                                  />
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
              );
            })()}
            {activeTab === 'content' && mode === 'mafia_werewolf' && (() => {
              const ms = mafiaWerewolf.settings;
              const names = getMafiaFactionNames(ms.theme);
              const updateMafia = (patch: Partial<MafiaSettings>) => {
                setMafiaWerewolf((p) => ({
                  ...p,
                  settings: { ...p.settings, ...patch },
                }));
              };
              return (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {(['mafia', 'werewolf'] as MafiaTheme[]).map((themeId) => {
                      const selected = ms.theme === themeId;
                      return (
                        <button
                          key={themeId}
                          type="button"
                          onClick={() => updateMafia({ theme: themeId })}
                          className={`rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                            selected
                              ? 'border-rose-500 bg-rose-500/15'
                              : 'border-slate-800 bg-slate-950 hover:border-slate-700'
                          }`}
                        >
                          <p className="font-display text-sm font-bold text-white">
                            {themeId === 'mafia' ? 'Mafia Noir Theme' : 'Werewolf Village Theme'}
                          </p>
                          <p className="text-xs text-slate-300 mt-1">
                            {themeId === 'mafia'
                              ? 'Mafia · Doctor · Detective · Vigilante · Jester · Townsperson'
                              : 'Werewolf · Bodyguard · Seer · Hunter · Tanner · Villager'}
                          </p>
                        </button>
                      );
                    })}
                  </div>

                  <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="font-display text-sm font-bold text-white">
                          {names.evilPlural} Count
                        </h3>
                        <p className="text-xs text-slate-400">
                          Auto assigns ~22% of connected players; switch to manual for exact headcount.
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => updateMafia({ mafiaCount: null })}
                          className={`rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer ${
                            ms.mafiaCount === null
                              ? 'bg-rose-500 text-white'
                              : 'border border-slate-700 bg-slate-900 text-slate-300'
                          }`}
                        >
                          Auto (~22%)
                        </button>
                        <button
                          type="button"
                          onClick={() => updateMafia({ mafiaCount: ms.mafiaCount ?? 2 })}
                          className={`rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer ${
                            ms.mafiaCount !== null
                              ? 'bg-rose-500 text-white'
                              : 'border border-slate-700 bg-slate-900 text-slate-300'
                          }`}
                        >
                          Manual ({ms.mafiaCount ?? 2})
                        </button>
                        {ms.mafiaCount !== null && (
                          <input
                            type="number"
                            min={1}
                            max={6}
                            value={ms.mafiaCount}
                            onChange={(e) =>
                              updateMafia({
                                mafiaCount: Math.max(1, Math.min(6, Number(e.target.value) || 1)),
                              })
                            }
                            className="w-16 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 font-mono-num text-xs text-rose-300"
                          />
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-800/80">
                      <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-3 space-y-2">
                        <label className="flex items-center gap-2.5 text-sm font-semibold text-white cursor-pointer">
                          <input
                            type="checkbox"
                            checked={ms.enableDoctor}
                            onChange={(e) => updateMafia({ enableDoctor: e.target.checked })}
                            className="h-4 w-4 accent-emerald-400"
                          />
                          {names.doctorName} (Night Save)
                        </label>
                        {ms.enableDoctor && (
                          <div className="pl-6 space-y-1.5 text-xs text-slate-300">
                            <label className="flex items-center gap-2 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={ms.doctorCanSelfHeal}
                                onChange={(e) =>
                                  updateMafia({ doctorCanSelfHeal: e.target.checked })
                                }
                                className="h-3.5 w-3.5 accent-emerald-400"
                              />
                              Can self-heal
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={ms.doctorNoConsecutiveRepeat}
                                onChange={(e) =>
                                  updateMafia({ doctorNoConsecutiveRepeat: e.target.checked })
                                }
                                className="h-3.5 w-3.5 accent-emerald-400"
                              />
                              Cannot protect same player twice in a row
                            </label>
                          </div>
                        )}
                      </div>

                      <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-3 space-y-2">
                        <label className="flex items-center gap-2.5 text-sm font-semibold text-white cursor-pointer">
                          <input
                            type="checkbox"
                            checked={ms.enableDetective}
                            onChange={(e) => updateMafia({ enableDetective: e.target.checked })}
                            className="h-4 w-4 accent-sky-400"
                          />
                          {names.detectiveName} (Night Investigation)
                        </label>
                        <p className="pl-6 text-xs text-slate-400">
                          Secretly checks one player per night to learn {names.evilSingular} vs.{' '}
                          {names.villagerName}.
                        </p>
                      </div>

                      <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-3 space-y-2">
                        <label className="flex items-center gap-2.5 text-sm font-semibold text-white cursor-pointer">
                          <input
                            type="checkbox"
                            checked={ms.enableVigilante}
                            onChange={(e) => updateMafia({ enableVigilante: e.target.checked })}
                            className="h-4 w-4 accent-amber-400"
                          />
                          {names.vigilanteName} (Special Elimination)
                        </label>
                        {ms.enableVigilante && (
                          <select
                            value={ms.vigilanteMode}
                            onChange={(e) =>
                              updateMafia({
                                vigilanteMode: e.target.value as MafiaSettings['vigilanteMode'],
                              })
                            }
                            className="ml-6 rounded-md border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-amber-300"
                          >
                            <option value="night_shot">1× Night Elimination Shot</option>
                            <option value="on_death">Revenge Shot Upon Death</option>
                          </select>
                        )}
                      </div>

                      <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-3 space-y-2">
                        <label className="flex items-center gap-2.5 text-sm font-semibold text-white cursor-pointer">
                          <input
                            type="checkbox"
                            checked={ms.enableJester}
                            onChange={(e) => updateMafia({ enableJester: e.target.checked })}
                            className="h-4 w-4 accent-fuchsia-400"
                          />
                          {names.jesterName} (Neutral Solo Wildcard)
                        </label>
                        <p className="pl-6 text-xs text-slate-400">
                          Wins immediately if voted out by {names.goodTeam} during the Day.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}
            {activeTab === 'content' && mode === 'scattergories' && (() => {
              const ss = scattergories.settings;
              const parsedCustom = parseCustomCategoriesText(customCategoriesText);
              const packOrder: ScattergoriesCategoryPack[] = [
                'classic_mix',
                'pop_culture',
                'all_ages_family',
                'philippines',
                'philippine_agriculture',
                'custom',
              ];
              const activeBank =
                ss.categoryPack !== 'custom'
                  ? SCATTERGORIES_CATEGORY_BANKS[ss.categoryPack]
                  : parsedCustom;
              return (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {packOrder.map((packId) => {
                      const meta = SCATTERGORIES_PACK_META[packId];
                      const selected = ss.categoryPack === packId;
                      const count =
                        packId === 'custom'
                          ? parsedCustom.length
                          : SCATTERGORIES_CATEGORY_BANKS[packId].length;
                      return (
                        <button
                          key={packId}
                          type="button"
                          onClick={() =>
                            setScattergories((p) => ({
                              ...p,
                              settings: { ...p.settings, categoryPack: packId },
                            }))
                          }
                          className={`rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                            selected
                              ? 'border-amber-400 bg-amber-400/12'
                              : 'border-slate-800 bg-slate-950 hover:border-slate-700'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="font-display text-sm font-bold text-white">
                              {meta.label}
                            </p>
                            <span className="font-mono-num text-xs text-amber-300">
                              {count} {packId === 'custom' ? 'listed' : 'prompts'}
                            </span>
                          </div>
                          <p className="text-xs text-slate-400 mt-1">{meta.description}</p>
                        </button>
                      );
                    })}
                  </div>

                  {ss.categoryPack === 'custom' ? (
                    <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h3 className="font-display text-sm font-bold text-white">
                            Custom Category List (one per line)
                          </h3>
                          <p className="text-xs text-slate-400 mt-0.5">
                            Number prefixes like &quot;1.&quot; and duplicates are cleaned automatically. Add at least {ss.categoriesPerRound} prompts for a full sheet.
                          </p>
                        </div>
                        <span className="font-mono-num text-xs font-semibold text-amber-300">
                          {parsedCustom.length} categories ready
                        </span>
                      </div>
                      <textarea
                        rows={10}
                        value={customCategoriesText}
                        onChange={(e) => {
                          setCustomCategoriesText(e.target.value);
                          setScattergories((p) => ({
                            ...p,
                            settings: {
                              ...p.settings,
                              customCategories: parseCustomCategoriesText(e.target.value),
                            },
                          }));
                        }}
                        placeholder={'Things found in a backpack\nFamous duo or pair\nSnacks you eat at the movies\n...'}
                        className="w-full rounded-lg border border-slate-700 bg-slate-900 p-3 text-sm text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                      />
                    </div>
                  ) : (
                    <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-display text-sm font-bold text-white">
                          Sample Prompts — {SCATTERGORIES_PACK_META[ss.categoryPack].label}
                        </h3>
                        <span className="font-mono-num text-xs text-slate-400">
                          Showing 12 of {activeBank.length}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {activeBank.slice(0, 12).map((prompt, idx) => (
                          <div
                            key={`${ss.categoryPack}-${idx}`}
                            className="flex items-center gap-2.5 rounded-lg border border-slate-800/80 bg-slate-900/70 px-3 py-2 text-xs text-slate-200"
                          >
                            <span className="font-mono-num font-bold text-amber-300 w-5 shrink-0">
                              {idx + 1}.
                            </span>
                            <span className="truncate">{prompt}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}
          </div>

          {error && (
            <div className="mx-6 mb-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-2 text-sm text-rose-300">
              {error}
            </div>
          )}

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 border-t border-slate-800 px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-amber-400 px-5 py-2 text-sm font-bold text-slate-950 hover:bg-amber-300 disabled:opacity-50 transition-colors"
            >
              {saving ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Game'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
