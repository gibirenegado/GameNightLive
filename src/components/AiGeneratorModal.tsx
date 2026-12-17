import React, { useState } from 'react';
import { Minimize2, Maximize2, Sparkles, X, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import type { GameMode, GameTemplate } from '../types';
import { apiFetch } from '../utils/api';
import type {
  FamilyFeudRound,
  FastMoneyPrompt,
  FloorCategory,
  FloorCategoryType,
  JeopardyCategory,
  MillionaireQuestion,
} from '../types';
import { FLOOR_CATEGORY_TYPES } from '../data/floorPresets';

export interface AiGenStatus {
  open: boolean;
  minimized: boolean;
  running: boolean;
  error: string | null;
  topic: string;
  mode: GameMode;
  generatedDraft: Omit<GameTemplate, 'id' | 'createdAt' | 'updatedAt'> | null;
}

interface AiGeneratorModalProps {
  status: AiGenStatus;
  setStatus: React.Dispatch<React.SetStateAction<AiGenStatus>>;
  onSaveDraftToLibrary: (draft: Omit<GameTemplate, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  onOpenDraftInEditor: (draft: Omit<GameTemplate, 'id' | 'createdAt' | 'updatedAt'>) => void;
}

export const AiGeneratorModal: React.FC<AiGeneratorModalProps> = ({
  status,
  setStatus,
  onSaveDraftToLibrary,
  onOpenDraftInEditor,
}) => {
  const [categoryCount, setCategoryCount] = useState(5);
  const [floorCategoryCount, setFloorCategoryCount] = useState(8);
  const [floorCategoryType, setFloorCategoryType] = useState<FloorCategoryType>('custom');
  const [floorClockSec, setFloorClockSec] = useState(45);
  const [roundCount, setRoundCount] = useState(4);
  const [difficulty, setDifficulty] = useState<'casual' | 'balanced' | 'challenging'>('balanced');
  const [answersInQuestionFormat, setAnswersInQuestionFormat] = useState(true);
  const [includeFastMoney, setIncludeFastMoney] = useState(true);
  const [saving, setSaving] = useState(false);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!status.topic.trim() || status.running) return;

    const requestedMode = status.mode;
    const requestedTopic = status.topic.trim();

    setStatus((prev) => ({
      ...prev,
      running: true,
      error: null,
      generatedDraft: null,
    }));

    try {
      if (requestedMode === 'jeopardy') {
        const res = await apiFetch<{
          mode: 'jeopardy';
          result: { title: string; description: string; categories: JeopardyCategory[] };
        }>('/api/ai/generate', {
          method: 'POST',
          body: JSON.stringify({
            mode: 'jeopardy',
            topic: requestedTopic,
            categoryCount,
            difficulty,
            answersInQuestionFormat,
          }),
        });
        const draft: Omit<GameTemplate, 'id' | 'createdAt' | 'updatedAt'> = {
          title: res.result.title,
          description: res.result.description,
          mode: 'jeopardy',
          jeopardy: {
            categories: res.result.categories,
            settings: {
              buzzerTimerSec: 12,
              answerTimerSec: 15,
              stealTimerSec: 8,
              maxStealsPerQuestion: 2,
              answersInQuestionFormat,
            },
          },
        };
        setStatus((prev) => ({ ...prev, running: false, generatedDraft: draft }));
      } else if (requestedMode === 'family_feud') {
        const res = await apiFetch<{
          mode: 'family_feud';
          result: {
            title: string;
            description: string;
            rounds: FamilyFeudRound[];
            fastMoneyPrompts: FastMoneyPrompt[];
          };
        }>('/api/ai/generate', {
          method: 'POST',
          body: JSON.stringify({
            mode: 'family_feud',
            topic: requestedTopic,
            roundCount,
            difficulty,
            includeFastMoney,
          }),
        });
        const draft: Omit<GameTemplate, 'id' | 'createdAt' | 'updatedAt'> = {
          title: res.result.title,
          description: res.result.description,
          mode: 'family_feud',
          familyFeud: {
            rounds: res.result.rounds,
            fastMoneyPrompts: res.result.fastMoneyPrompts,
            settings: {
              faceOffTimerSec: 10,
              turnAnswerTimerSec: 20,
              stealTimerSec: 15,
              fastMoneyEnabled: includeFastMoney,
              fastMoneyTimer1Sec: 20,
              fastMoneyTimer2Sec: 25,
              fastMoneyTargetScore: 200,
              fastMoneyBonusAmount: 10000,
              defaultTeamAName: 'Team Agila',
              defaultTeamBName: 'Team Bayani',
            },
          },
        };
        setStatus((prev) => ({ ...prev, running: false, generatedDraft: draft }));
      } else if (requestedMode === 'millionaire') {
        const res = await apiFetch<{
          mode: 'millionaire';
          result: {
            title: string;
            description: string;
            questions: MillionaireQuestion[];
          };
        }>('/api/ai/generate', {
          method: 'POST',
          body: JSON.stringify({
            mode: 'millionaire',
            topic: requestedTopic,
            difficulty,
          }),
        });
        const draft: Omit<GameTemplate, 'id' | 'createdAt' | 'updatedAt'> = {
          title: res.result.title,
          description: res.result.description,
          mode: 'millionaire',
          millionaire: {
            questions: res.result.questions,
            settings: {
              ladder: [
                1000, 2000, 3000, 5000, 10000,
                20000, 35000, 50000, 75000, 150000,
                250000, 400000, 550000, 750000, 1000000,
              ],
              safeHavenIndices: [4, 9],
              questionTimerSec: 0,
              phoneFriendTimerSec: 30,
              audiencePollTimerSec: 20,
            },
          },
        };
        setStatus((prev) => ({ ...prev, running: false, generatedDraft: draft }));
      } else {
        const res = await apiFetch<{
          mode: 'the_floor';
          result: {
            title: string;
            description: string;
            categories: FloorCategory[];
          };
        }>('/api/ai/generate', {
          method: 'POST',
          body: JSON.stringify({
            mode: 'the_floor',
            topic: requestedTopic,
            categoryCount: floorCategoryCount,
            categoryType: floorCategoryType,
            difficulty,
          }),
        });
        const draft: Omit<GameTemplate, 'id' | 'createdAt' | 'updatedAt'> = {
          title: res.result.title,
          description: res.result.description,
          mode: 'the_floor',
          theFloor: {
            categories: res.result.categories,
            settings: {
              startingClockSec: floorClockSec,
              passPenaltySec: 3,
              duelWinPrize: 5000,
            },
          },
        };
        setStatus((prev) => ({ ...prev, running: false, generatedDraft: draft }));
      }
    } catch (err) {
      setStatus((prev) => ({
        ...prev,
        running: false,
        error: err instanceof Error ? err.message : 'Generation failed.',
      }));
    }
  };

  const handleSaveDirectly = async () => {
    if (!status.generatedDraft) return;
    setSaving(true);
    try {
      await onSaveDraftToLibrary(status.generatedDraft);
      setStatus((prev) => ({ ...prev, open: false, minimized: false, generatedDraft: null }));
    } finally {
      setSaving(false);
    }
  };

  // Floating bottom-right minimize bar when minimized
  if (status.minimized && (status.running || status.generatedDraft || status.error)) {
    return (
      <div className="fixed bottom-4 right-4 z-50 max-w-sm rounded-xl border border-slate-700 bg-slate-900/95 px-4 py-3 shadow-2xl backdrop-blur-md">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            {status.running ? (
              <Loader2 className="h-5 w-5 animate-spin text-amber-400 shrink-0" />
            ) : status.error ? (
              <AlertCircle className="h-5 w-5 text-rose-400 shrink-0" />
            ) : (
              <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
            )}
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white truncate">
                {status.running
                  ? `Generating ${
                      status.mode === 'jeopardy'
                        ? 'Jeopardy'
                        : status.mode === 'family_feud'
                          ? 'Family Feud'
                          : status.mode === 'millionaire'
                            ? 'Who Wants to Be a Millionaire'
                            : 'The Floor'
                    }...`
                  : status.error
                    ? 'AI Generation Error'
                    : 'Game Ready to Review'}
              </p>
              <p className="text-xs text-slate-400 truncate">{status.topic || 'Custom Topic'}</p>
            </div>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setStatus((prev) => ({ ...prev, open: true, minimized: false }))}
              className="rounded-lg bg-amber-400 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-300 transition-colors flex items-center gap-1"
            >
              <Maximize2 className="h-3.5 w-3.5" />
              Open
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!status.open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="w-full max-w-xl rounded-xl border border-slate-800 bg-slate-900 p-6 shadow-2xl my-auto">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/15 text-amber-400">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-white">AI Game Show Generator</h2>
              <p className="text-sm text-slate-400">
                Create complete Jeopardy boards, Family Feud surveys, Who Wants to Be a Millionaire ladders, or The Floor grids in seconds.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setStatus((prev) => ({ ...prev, open: false, minimized: true }))}
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
              title="Minimize to background bar"
              aria-label="Minimize"
            >
              <Minimize2 className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => setStatus((prev) => ({ ...prev, open: false, minimized: false }))}
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
              aria-label="Close"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {!status.generatedDraft ? (
          <form onSubmit={handleGenerate} className="mt-6 space-y-5">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-2">Game Format</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 p-1 rounded-lg bg-slate-950 border border-slate-800">
                <button
                  type="button"
                  onClick={() => setStatus((prev) => ({ ...prev, mode: 'jeopardy' }))}
                  className={`py-2 px-3 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                    status.mode === 'jeopardy'
                      ? 'bg-blue-900 text-amber-300'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Jeopardy
                </button>
                <button
                  type="button"
                  onClick={() => setStatus((prev) => ({ ...prev, mode: 'family_feud' }))}
                  className={`py-2 px-3 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                    status.mode === 'family_feud'
                      ? 'bg-blue-900 text-amber-300'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Family Feud
                </button>
                <button
                  type="button"
                  onClick={() => setStatus((prev) => ({ ...prev, mode: 'millionaire' }))}
                  className={`py-2 px-3 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                    status.mode === 'millionaire'
                      ? 'bg-blue-900 text-amber-300'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Who Wants to Be a Millionaire
                </button>
                <button
                  type="button"
                  onClick={() => setStatus((prev) => ({ ...prev, mode: 'the_floor' }))}
                  className={`py-2 px-3 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                    status.mode === 'the_floor'
                      ? 'bg-cyan-500 text-slate-950'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  The Floor
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Topic or Theme
              </label>
              <input
                type="text"
                required
                value={status.topic}
                onChange={(e) => setStatus((prev) => ({ ...prev, topic: e.target.value }))}
                placeholder={
                  status.mode === 'jeopardy'
                    ? 'e.g., Philippine History, 90s OPM, Space Exploration, Office Trivia'
                    : status.mode === 'family_feud'
                      ? 'e.g., Pinoy Fiesta, Remote Work Habits, Travel & Airports'
                      : status.mode === 'millionaire'
                        ? 'e.g., General Knowledge, Philippine Pop Culture, Science & Tech'
                        : 'e.g., World Wonders, Pop Culture & Icons, Kitchen & Dining'
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {status.mode === 'jeopardy' ? (
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Categories ({categoryCount})
                  </label>
                  <select
                    value={categoryCount}
                    onChange={(e) => setCategoryCount(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white focus:border-amber-400 focus:outline-none"
                  >
                    <option value={3}>3 Categories (15 clues)</option>
                    <option value={4}>4 Categories (20 clues)</option>
                    <option value={5}>5 Categories (25 clues)</option>
                    <option value={6}>6 Categories (30 clues)</option>
                  </select>
                </div>
              ) : status.mode === 'family_feud' ? (
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Survey Rounds ({roundCount})
                  </label>
                  <select
                    value={roundCount}
                    onChange={(e) => setRoundCount(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white focus:border-amber-400 focus:outline-none"
                  >
                    <option value={2}>2 Rounds</option>
                    <option value={3}>3 Rounds</option>
                    <option value={4}>4 Rounds (Recommended)</option>
                    <option value={5}>5 Rounds</option>
                    <option value={6}>6 Rounds</option>
                  </select>
                </div>
              ) : status.mode === 'millionaire' ? (
                <div className="rounded-lg border border-slate-800 bg-slate-950 px-3.5 py-2.5 flex flex-col justify-center">
                  <span className="text-xs font-semibold text-amber-300">
                    Classic 15-Tier Ladder
                  </span>
                  <span className="text-xs text-slate-400">
                    ₱1,000 → ₱1,000,000 · Safe Havens Q5 &amp; Q10
                  </span>
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Floor Categories ({floorCategoryCount})
                  </label>
                  <select
                    value={floorCategoryCount}
                    onChange={(e) => setFloorCategoryCount(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
                  >
                    <option value={4}>4 Categories (Quick Showdown)</option>
                    <option value={6}>6 Categories</option>
                    <option value={8}>8 Categories (Recommended)</option>
                    <option value={12}>12 Categories</option>
                    <option value={18}>18 Categories (Full Mega Arena)</option>
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Difficulty Level
                </label>
                <select
                  value={difficulty}
                  onChange={(e) =>
                    setDifficulty(e.target.value as 'casual' | 'balanced' | 'challenging')
                  }
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white focus:border-amber-400 focus:outline-none"
                >
                  <option value="casual">Casual &amp; Party Friendly</option>
                  <option value="balanced">Balanced Broadcast</option>
                  <option value="challenging">Challenging Expert</option>
                </select>
              </div>
            </div>

            {status.mode === 'jeopardy' ? (
              <label className="flex items-center justify-between gap-4 rounded-lg border border-slate-800 bg-slate-950 px-4 py-3 cursor-pointer">
                <div>
                  <span className="block text-sm font-medium text-white">
                    Answers in Question Format
                  </span>
                  <span className="block text-xs text-slate-400">
                    Format correct answers as &ldquo;What is...&rdquo; / &ldquo;Who is...&rdquo;
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={answersInQuestionFormat}
                  onChange={(e) => setAnswersInQuestionFormat(e.target.checked)}
                  className="h-4 w-4 accent-amber-400"
                />
              </label>
            ) : status.mode === 'family_feud' ? (
              <label className="flex items-center justify-between gap-4 rounded-lg border border-slate-800 bg-slate-950 px-4 py-3 cursor-pointer">
                <div>
                  <span className="block text-sm font-medium text-white">
                    Include Fast Money Bonus Round
                  </span>
                  <span className="block text-xs text-slate-400">
                    Generates 5 rapid-fire prompts with survey point tables
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={includeFastMoney}
                  onChange={(e) => setIncludeFastMoney(e.target.checked)}
                  className="h-4 w-4 accent-amber-400"
                />
              </label>
            ) : status.mode === 'millionaire' ? (
              <div className="rounded-lg border border-slate-800 bg-slate-950 px-4 py-3 text-xs text-slate-300">
                Generates 15 progressively harder multiple-choice questions with 4 options and brief host explanations.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-lg border border-slate-800 bg-slate-950 p-3.5">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Primary Category Focus
                  </label>
                  <select
                    value={floorCategoryType}
                    onChange={(e) => setFloorCategoryType(e.target.value as FloorCategoryType)}
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs text-white"
                  >
                    <option value="custom">Mixed Visual &amp; Clue Categories</option>
                    {FLOOR_CATEGORY_TYPES.filter((t) => t.type !== 'custom').map((t) => (
                      <option key={t.type} value={t.type}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Default Duel Clock (Changeable Live)
                  </label>
                  <select
                    value={floorClockSec}
                    onChange={(e) => setFloorClockSec(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs text-cyan-300 font-mono"
                  >
                    <option value={30}>30 seconds (Sprint)</option>
                    <option value={45}>45 seconds (Classic TV Rule)</option>
                    <option value={60}>60 seconds (Extended)</option>
                    <option value={90}>90 seconds (Marathon)</option>
                  </select>
                </div>
              </div>
            )}

            {status.error && (
              <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
                {status.error}
              </div>
            )}

            <div className="flex items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => setStatus((prev) => ({ ...prev, open: false, minimized: true }))}
                className="text-xs font-medium text-slate-400 hover:text-white transition-colors"
              >
                Run in background (Minimize)
              </button>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setStatus((prev) => ({ ...prev, open: false }))}
                  className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={status.running || !status.topic.trim()}
                  className="flex items-center gap-2 rounded-lg bg-amber-400 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-300 disabled:opacity-50 transition-colors whitespace-nowrap"
                >
                  {status.running && <Loader2 className="h-4 w-4 animate-spin" />}
                  {status.running ? 'Generating...' : 'Generate Game'}
                </button>
              </div>
            </div>
          </form>
        ) : (
          <div className="mt-6 space-y-5">
            <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4">
              <p className="text-sm font-semibold text-emerald-300">Generated Successfully</p>
              <h3 className="mt-1 font-display text-lg font-bold text-white">
                {status.generatedDraft.title}
              </h3>
              <p className="mt-1 text-sm text-slate-300">{status.generatedDraft.description}</p>
              <p className="mt-2 text-xs text-slate-400">
                {status.generatedDraft.mode === 'jeopardy'
                  ? `${status.generatedDraft.jeopardy?.categories.length || 0} Categories · ${(status.generatedDraft.jeopardy?.categories.length || 0) * 5} Clues`
                  : status.generatedDraft.mode === 'family_feud'
                    ? `${status.generatedDraft.familyFeud?.rounds.length || 0} Survey Rounds · ${status.generatedDraft.familyFeud?.fastMoneyPrompts.length || 0} Fast Money Prompts`
                    : status.generatedDraft.mode === 'millionaire'
                      ? `${status.generatedDraft.millionaire?.questions.length || 15} Progressive Questions · ₱1,000,000 Top Prize`
                      : `${status.generatedDraft.theFloor?.categories.length || 0} Categories · ${status.generatedDraft.theFloor?.settings.startingClockSec || 45}s Duel Clocks`}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setStatus((prev) => ({ ...prev, generatedDraft: null }))}
                className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 hover:bg-slate-800 transition-colors"
              >
                Regenerate
              </button>
              <button
                type="button"
                onClick={() => {
                  const draft = status.generatedDraft;
                  if (!draft) return;
                  setStatus((prev) => ({
                    ...prev,
                    open: false,
                    minimized: false,
                    generatedDraft: null,
                  }));
                  onOpenDraftInEditor(draft);
                }}
                className="rounded-lg border border-amber-400/50 px-4 py-2 text-sm font-semibold text-amber-300 hover:bg-amber-400/10 transition-colors"
              >
                Edit Before Saving
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={handleSaveDirectly}
                className="rounded-lg bg-emerald-500 px-5 py-2 text-sm font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-50 transition-colors"
              >
                {saving ? 'Saving...' : 'Save to Library'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
