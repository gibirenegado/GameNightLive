import React from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  Crown,
  Eye,
  Flag,
  GraduationCap,
  HelpCircle,
  KeyRound,
  Lock,
  Sparkles,
  Trophy,
  Users,
  Vote,
  XCircle,
} from 'lucide-react';
import type { LiveSessionState } from '../types';
import { SMARTER_5TH_PACK_META } from '../data/smarterThan5thGraderQuestions';
import { formatPoints } from '../utils/format';
import { CountdownBadge } from './CountdownBadge';

interface Smarter5thArenaProps {
  session: LiveSessionState;
  isHost: boolean;
  isProjector?: boolean;
  onPresentCategories?: () => void;
  onPresentQuestion?: (tileId?: string) => void;
  onForceReveal?: () => void;
  onNextStep?: () => void;
  onUpdateSettings?: (answerTimerSec: number, finalTimerSec: number) => void;
  onEndGame?: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

const GRADE_LABELS: Record<1 | 2 | 3 | 4 | 5 | 6, string> = {
  1: '1st Grade',
  2: '2nd Grade',
  3: '3rd Grade',
  4: '4th Grade',
  5: '5th Grade',
  6: '6th Grade Final',
};

const GRADE_POINTS: Record<1 | 2 | 3 | 4 | 5 | 6, number> = {
  1: 100,
  2: 150,
  3: 200,
  4: 250,
  5: 300,
  6: 500,
};

export const Smarter5thArena: React.FC<Smarter5thArenaProps> = ({
  session,
  isHost,
  isProjector = false,
  onPresentCategories,
  onPresentQuestion,
  onForceReveal,
  onNextStep,
  onUpdateSettings,
  onEndGame,
}) => {
  const s = session.smarter5th;
  if (!s) return null;

  const isGradeIntro =
    session.phase === 'smarter_grade_intro' || session.phase === 'smarter_final_intro';
  const isCategoryVote = session.phase === 'smarter_category_vote';
  const isQuestionActive =
    session.phase === 'smarter_question' || session.phase === 'smarter_final_question';
  const isReveal =
    session.phase === 'smarter_reveal' || session.phase === 'smarter_final_reveal';
  const isGradeSurvivors = session.phase === 'smarter_grade_survivors';

  const currentGradeLabel = GRADE_LABELS[s.currentGrade];
  const currentGradePts = GRADE_POINTS[s.currentGrade];
  const maxVotes = Math.max(1, ...s.voteOptions.map((o) => o.voteCount));
  const leadingVoteCount = Math.max(0, ...s.voteOptions.map((o) => o.voteCount));

  return (
    <div
      className={
        isProjector
          ? 'mx-auto w-full max-w-6xl h-full flex flex-col min-h-0'
          : 'mx-auto max-w-7xl space-y-5'
      }
    >
      {/* In Projector View, give Chalkboard full width (no big player sidebar slot!) */}
      <div
        className={
          isProjector
            ? 'flex-1 flex flex-col min-h-0 gap-2.5'
            : 'grid grid-cols-1 lg:grid-cols-12 gap-6 items-start'
        }
      >
        {/* Main Classroom Chalkboard Stage */}
        <div
          className={
            isProjector
              ? 'flex-1 flex flex-col gap-2.5 min-h-0'
              : 'lg:col-span-8 space-y-4'
          }
        >
          {/* Top Classroom Chalkboard Status Strip */}
          <div
            className={`rounded-xl border-2 border-amber-500/45 bg-gradient-to-r from-[#0F3D2E] via-[#144D38] to-[#0F3D2E] flex flex-wrap items-center justify-between gap-3 shadow-xl ${
              isProjector ? 'px-4 py-2 shrink-0' : 'p-4 sm:p-5'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-400/50 bg-amber-400/15 text-amber-300">
                {s.currentGrade === 6 ? (
                  <Crown className="h-5 w-5" />
                ) : (
                  <GraduationCap className="h-5 w-5" />
                )}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-amber-200/90 truncate">
                  {SMARTER_5TH_PACK_META[s.pack || 'classroom']?.title || 'Classroom Challenge'} ·{' '}
                  {s.currentGrade === 6
                    ? 'Final Bonus Round'
                    : `Round ${s.currentGrade} of 5 · Question ${s.questionNumberInGrade} of ${s.totalQuestionsInGrade}`}
                </p>
                <p className="font-display text-lg sm:text-xl font-bold text-white truncate">
                  {currentGradeLabel} · {formatPoints(currentGradePts)}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-right">
              <div>
                <p className="text-xs text-emerald-200/80">Surviving</p>
                <p className="font-mono-num text-sm sm:text-base font-bold text-amber-300">
                  {s.activeSurvivorCount} / {s.roster.length}
                </p>
              </div>
              {isProjector && s.roster.length > 0 && (
                <div className="hidden sm:block border-l border-emerald-200/20 pl-4">
                  <p className="text-xs text-emerald-200/80">Top Score</p>
                  <p className="font-mono-num text-sm sm:text-base font-bold text-white truncate max-w-[160px]">
                    {s.roster[0].playerName} ({formatPoints(s.roster[0].score)})
                  </p>
                </div>
              )}
              {s.timerEndsAt && (
                <CountdownBadge timerEndsAt={s.timerEndsAt} playTicks />
              )}
            </div>
          </div>

          {/* Main Chalkboard Surface */}
          <div
            className={`rounded-2xl border-4 border-[#9C6635] bg-gradient-to-br from-[#0F3D2E] via-[#124634] to-[#0B2E22] shadow-2xl ${
              isProjector
                ? 'flex-1 min-h-0 p-5 flex flex-col justify-between overflow-hidden'
                : 'p-5 sm:p-6 space-y-5'
            }`}
          >
            {/* PHASE 1: CURRENT GRADE INTRO (Only shows current grade!) */}
            {isGradeIntro && (
              <div className="flex-1 flex flex-col items-center justify-center text-center py-6 space-y-5">
                <div className="flex h-20 w-20 items-center justify-center rounded-2xl border-2 border-amber-400/60 bg-amber-400/15 text-amber-300 shadow-lg">
                  {s.currentGrade === 6 ? (
                    <Crown className="h-10 w-10" />
                  ) : (
                    <GraduationCap className="h-10 w-10" />
                  )}
                </div>

                <div className="space-y-2 max-w-2xl">
                  <p className="text-xs sm:text-sm font-semibold uppercase tracking-widest text-amber-300">
                    {s.currentGrade === 6
                      ? 'Grades 1–5 Complete · Championship Finale'
                      : `Elementary Round ${s.currentGrade}`}
                  </p>
                  <h2
                    className={`font-display font-extrabold text-white tracking-tight ${
                      isProjector ? 'text-5xl sm:text-6xl' : 'text-4xl sm:text-5xl'
                    }`}
                  >
                    {currentGradeLabel}
                  </h2>
                  <p className="text-base sm:text-lg text-emerald-100/90 pt-1">
                    {s.currentGrade === 6 ? (
                      <>
                        One final challenge worth{' '}
                        <span className="font-mono-num font-bold text-amber-300">
                          +{formatPoints(500)}
                        </span>{' '}
                        — Cheat Lifeline is disabled!
                      </>
                    ) : (
                      <>
                        2 Questions · Worth{' '}
                        <span className="font-mono-num font-bold text-amber-300">
                          +{formatPoints(currentGradePts)}
                        </span>{' '}
                        each · Sudden Death Elimination
                      </>
                    )}
                  </p>
                </div>

                <div className="rounded-xl border border-emerald-200/20 bg-[#08241A]/80 px-5 py-3 text-xs sm:text-sm text-emerald-100/85">
                  Next: Surviving contestants vote on 4 random {currentGradeLabel} categories from their phones!
                </div>

                {isHost && onPresentCategories && (
                  <button
                    type="button"
                    onClick={onPresentCategories}
                    className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-6 py-3.5 text-sm sm:text-base font-bold text-slate-950 hover:bg-amber-300 transition-colors shadow-lg cursor-pointer whitespace-nowrap"
                  >
                    <Sparkles className="h-4 w-4" />
                    Present 4 Random Categories
                    <ArrowRight className="h-4 w-4" />
                  </button>
                )}
              </div>
            )}

            {/* PHASE 2: 4-CATEGORY VOTATION */}
            {isCategoryVote && (
              <div className={isProjector ? 'flex-1 flex flex-col justify-between min-h-0 gap-3' : 'space-y-5'}>
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-200/15 pb-3 shrink-0">
                  <div>
                    <h2 className="font-display text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
                      <Vote className="h-5 w-5 text-amber-300" />
                      Vote for Next Category — {currentGradeLabel}
                    </h2>
                    <p className="text-xs sm:text-sm text-emerald-100/80">
                      Question {s.questionNumberInGrade} of {s.totalQuestionsInGrade} · Tap one of the 4 categories on your phone!
                    </p>
                  </div>
                  <div className="rounded-lg border border-amber-400/40 bg-amber-400/15 px-3 py-1.5 text-xs font-semibold text-amber-200">
                    Votes Cast: <span className="font-mono-num font-bold text-white">{s.totalVotesCast}</span> / {s.activeSurvivorCount}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 flex-1 items-stretch">
                  {s.voteOptions.map((opt, idx) => {
                    const pct =
                      s.totalVotesCast > 0
                        ? Math.round((opt.voteCount / s.totalVotesCast) * 100)
                        : 0;
                    const barWidth =
                      opt.voteCount > 0 ? Math.round((opt.voteCount / maxVotes) * 100) : 0;
                    const isLeading = leadingVoteCount > 0 && opt.voteCount === leadingVoteCount;

                    return (
                      <div
                        key={opt.tileId}
                        className={`rounded-2xl border-2 p-4 sm:p-5 flex flex-col justify-between gap-3 transition-all ${
                          isLeading
                            ? 'border-amber-400 bg-[#185F46] shadow-lg'
                            : 'border-emerald-200/25 bg-[#124634]/90'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-amber-300 uppercase tracking-wider">
                              Choice {idx + 1} · {opt.subjectGroup}
                            </p>
                            <h3 className="font-display text-xl sm:text-2xl font-bold text-white mt-0.5">
                              {opt.subCategory}
                            </h3>
                          </div>
                          <span className="font-mono-num text-lg sm:text-xl font-extrabold text-amber-300 shrink-0">
                            {opt.voteCount} {opt.voteCount === 1 ? 'vote' : 'votes'}
                          </span>
                        </div>

                        <div className="space-y-2">
                          <div className="h-2.5 w-full rounded-full bg-[#082219] overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-300 ${
                                isLeading ? 'bg-amber-400' : 'bg-emerald-400'
                              }`}
                              style={{ width: `${barWidth}%` }}
                            />
                          </div>
                          <div className="flex items-center justify-between text-xs text-emerald-100/80">
                            <span>{pct}% of votes</span>
                            {isHost && onPresentQuestion && (
                              <button
                                type="button"
                                onClick={() => onPresentQuestion(opt.tileId)}
                                className="rounded-md border border-emerald-300/35 bg-[#0A2C21] px-2.5 py-1 text-[11px] font-semibold text-amber-200 hover:bg-amber-400 hover:text-slate-950 transition-colors cursor-pointer"
                              >
                                Pick &amp; Present This
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {isHost && onPresentQuestion && (
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-emerald-200/15 shrink-0">
                    <p className="text-xs text-emerald-100/80">
                      Lock the winning category vote to start presenting the question to players.
                    </p>
                    <button
                      type="button"
                      onClick={() => onPresentQuestion()}
                      className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-300 transition-colors shadow-lg cursor-pointer whitespace-nowrap"
                    >
                      <Sparkles className="h-4 w-4" />
                      Present Winning Category Question
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* PHASE 3 & 4: ACTIVE QUESTION OR ANSWER REVEAL */}
            {(isQuestionActive || isReveal) && s.activeQuestion && (
              <div className={isProjector ? 'flex-1 flex flex-col justify-between min-h-0 gap-3' : 'space-y-5'}>
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-200/15 pb-3 shrink-0">
                  <div className="flex items-center gap-2 text-xs sm:text-sm text-amber-200 font-semibold">
                    <span>{GRADE_LABELS[s.activeQuestion.grade]}</span>
                    <span aria-hidden="true">·</span>
                    <span>{s.activeQuestion.subjectGroup}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-white">{s.activeQuestion.subCategory}</span>
                  </div>
                  <div className="font-mono-num text-sm sm:text-base font-bold text-amber-300">
                    +{formatPoints(s.activeQuestion.points)}
                  </div>
                </div>

                {s.activeQuestion.isFinalRound && (
                  <div className="rounded-lg border border-amber-400/50 bg-amber-500/15 px-3.5 py-2 text-xs sm:text-sm font-medium text-amber-200 flex items-center justify-between gap-2 shrink-0">
                    <span className="flex items-center gap-2">
                      <Crown className="h-4 w-4 text-amber-300 shrink-0" />
                      6th Grade Final Bonus Round — +500 pts!
                    </span>
                    <span className="text-xs text-amber-100/80 whitespace-nowrap">
                      Cheat Disabled
                    </span>
                  </div>
                )}

                {/* Chalkboard Question Prompt */}
                <div className="rounded-xl border border-emerald-100/20 bg-[#0A2C21]/75 p-4 sm:p-6 shrink-0">
                  <p
                    className={`font-display font-bold text-white leading-snug text-center ${
                      isProjector ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-2xl'
                    }`}
                  >
                    {s.activeQuestion.question}
                  </p>
                </div>

                {/* HOST SECRET ANSWER KEY (Never rendered in Projector View!) */}
                {isHost &&
                  !isProjector &&
                  isQuestionActive &&
                  s.activeQuestion.hostCorrectIndex !== null &&
                  s.activeQuestion.hostCorrectAnswer && (
                    <div className="rounded-xl border-2 border-emerald-400/60 bg-emerald-950/60 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <KeyRound className="h-4 w-4 text-emerald-300 shrink-0" />
                        <span className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                          Host Answer Key:
                        </span>
                        <span className="text-sm font-bold text-white truncate">
                          {OPTION_LETTERS[s.activeQuestion.hostCorrectIndex]} —{' '}
                          {s.activeQuestion.hostCorrectAnswer}
                        </span>
                      </div>
                      <span className="text-[11px] text-emerald-200/80">
                        Hidden from Projector &amp; Players
                      </span>
                    </div>
                  )}

                {/* 4 Options Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 shrink-0">
                  {s.activeQuestion.options.map((opt, idx) => {
                    const isCorrect =
                      isReveal && s.activeQuestion?.correctIndex === idx;
                    const isDimmed =
                      isReveal && s.activeQuestion?.correctIndex !== idx;
                    const isHostHint =
                      isHost &&
                      !isProjector &&
                      isQuestionActive &&
                      s.activeQuestion?.hostCorrectIndex === idx;

                    return (
                      <div
                        key={idx}
                        className={`rounded-xl border-2 px-4 py-3.5 flex items-center justify-between gap-3 transition-all ${
                          isCorrect
                            ? 'border-emerald-400 bg-emerald-500/25 text-white shadow-lg'
                            : isDimmed
                              ? 'border-emerald-200/10 bg-[#08231A]/50 text-emerald-100/45'
                              : isHostHint
                                ? 'border-emerald-400/65 bg-[#155C43] text-white'
                                : 'border-emerald-200/25 bg-[#15523D]/80 text-white'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg font-mono-num text-sm font-bold ${
                              isCorrect || isHostHint
                                ? 'bg-emerald-400 text-slate-950'
                                : 'bg-amber-400/20 text-amber-300 border border-amber-400/40'
                            }`}
                          >
                            {OPTION_LETTERS[idx]}
                          </span>
                          <span className="text-sm sm:text-base font-semibold leading-snug">
                            {opt}
                          </span>
                        </div>
                        {isCorrect && (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-300 shrink-0">
                            <CheckCircle2 className="h-4 w-4" />
                            Correct
                          </span>
                        )}
                        {isHostHint && (
                          <span className="text-[11px] font-bold text-emerald-300 shrink-0">
                            Key
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Question Footer: Lock-in Progress OR Reveal Summary + Host Presentation Controls */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-emerald-200/15 shrink-0">
                  {isQuestionActive ? (
                    <div className="flex items-center gap-2.5 text-sm text-emerald-100">
                      {s.activeQuestion.answersLocked ? (
                        <>
                          <Lock className="h-4 w-4 text-amber-300" />
                          <span className="font-semibold text-amber-200">
                            Answers Locked ({s.answeredCount}/{s.activeSurvivorCount}) — Ready to Reveal!
                          </span>
                        </>
                      ) : (
                        <>
                          <Users className="h-4 w-4 text-amber-300" />
                          <span className="font-mono-num font-bold text-white">
                            {s.answeredCount} / {s.activeSurvivorCount}
                          </span>
                          <span>surviving players locked in</span>
                        </>
                      )}
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center gap-3 text-sm">
                      <span className="font-semibold text-emerald-300">
                        {s.lastRoundSummary?.correctCount || 0} Correct
                      </span>
                      {s.lastRoundSummary && s.lastRoundSummary.eliminatedNames.length > 0 && (
                        <>
                          <span aria-hidden="true" className="text-emerald-200/40">·</span>
                          <span className="font-semibold text-rose-300">
                            Dropped Out: {s.lastRoundSummary.eliminatedNames.join(', ')}
                          </span>
                        </>
                      )}
                    </div>
                  )}

                  {isHost && (
                    <div className="flex flex-wrap items-center gap-2.5">
                      {isQuestionActive && onForceReveal && (
                        <button
                          type="button"
                          onClick={onForceReveal}
                          className={`inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-xs sm:text-sm font-bold transition-colors whitespace-nowrap cursor-pointer ${
                            s.activeQuestion.answersLocked
                              ? 'bg-amber-400 text-slate-950 hover:bg-amber-300 shadow-lg animate-pulse'
                              : 'border border-amber-400/50 bg-amber-500/20 text-amber-200 hover:bg-amber-500/30'
                          }`}
                        >
                          <Eye className="h-4 w-4" />
                          Reveal Answer
                        </button>
                      )}
                      {isReveal && onNextStep && (
                        <button
                          type="button"
                          onClick={onNextStep}
                          className="inline-flex items-center gap-2 rounded-lg bg-amber-400 px-5 py-2.5 text-xs sm:text-sm font-bold text-slate-950 hover:bg-amber-300 transition-colors whitespace-nowrap shadow-md cursor-pointer"
                        >
                          {session.phase === 'smarter_final_reveal'
                            ? 'Show Winners Podium'
                            : s.questionNumberInGrade === 1
                              ? 'Next: Vote 4 Categories (Q2)'
                              : `Show ${currentGradeLabel} Survivors`}
                          <ArrowRight className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* PHASE 5: GRADE SURVIVORS CELEBRATION SCREEN */}
            {isGradeSurvivors && s.gradeSummary && (
              <div className="flex-1 flex flex-col items-center justify-center text-center py-4 space-y-5">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-emerald-400/60 bg-emerald-400/15 text-emerald-300">
                  <Award className="h-8 w-8" />
                </div>

                <div className="space-y-1.5 max-w-2xl">
                  <p className="text-xs sm:text-sm font-semibold uppercase tracking-widest text-amber-300">
                    {GRADE_LABELS[s.gradeSummary.grade]} Complete!
                  </p>
                  <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-white">
                    Players Who Survived {GRADE_LABELS[s.gradeSummary.grade]}
                  </h2>
                </div>

                <div className="w-full max-w-3xl grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                  {s.roster
                    .filter((r) => !r.eliminated)
                    .map((survivor) => (
                      <div
                        key={survivor.playerId}
                        className="rounded-xl border border-emerald-400/45 bg-[#155942] px-3.5 py-2.5 text-left"
                      >
                        <p className="text-sm font-bold text-white truncate">
                          {survivor.playerName}
                        </p>
                        <p className="font-mono-num text-xs font-bold text-amber-300">
                          {formatPoints(survivor.score)}
                        </p>
                      </div>
                    ))}
                </div>

                {s.gradeSummary.eliminatedInGradeNames.length > 0 && (
                  <p className="text-xs sm:text-sm text-rose-300">
                    Dropped out in {GRADE_LABELS[s.gradeSummary.grade]}:{' '}
                    {s.gradeSummary.eliminatedInGradeNames.join(', ')}
                  </p>
                )}

                {isHost && onNextStep && (
                  <button
                    type="button"
                    onClick={onNextStep}
                    className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-6 py-3.5 text-sm sm:text-base font-bold text-slate-950 hover:bg-amber-300 transition-colors shadow-lg cursor-pointer whitespace-nowrap"
                  >
                    <GraduationCap className="h-5 w-5" />
                    {s.gradeSummary.grade < 5
                      ? `Advance to ${GRADE_LABELS[(s.gradeSummary.grade + 1) as 2 | 3 | 4 | 5]}`
                      : 'Advance to 6th Grade Final'}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Host Controls Bar (Host Console ONLY, hidden on Projector) */}
          {isHost && !isProjector && (
            <div className="rounded-xl border border-emerald-500/30 bg-[#0B2E22]/90 p-4 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-emerald-100">
                <label className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-amber-300" />
                  <span>Answer Timer:</span>
                  <select
                    value={s.settings.answerTimerSec}
                    disabled={isQuestionActive}
                    onChange={(e) =>
                      onUpdateSettings?.(Number(e.target.value), s.settings.finalTimerSec)
                    }
                    className="rounded-lg border border-emerald-400/30 bg-[#082219] px-2.5 py-1 text-xs font-mono-num text-white disabled:opacity-50"
                  >
                    {[12, 15, 20, 25, 30, 45].map((sec) => (
                      <option key={sec} value={sec}>
                        {sec}s
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex items-center gap-2">
                  <span>6th Grade Timer:</span>
                  <select
                    value={s.settings.finalTimerSec}
                    disabled={isQuestionActive}
                    onChange={(e) =>
                      onUpdateSettings?.(s.settings.answerTimerSec, Number(e.target.value))
                    }
                    className="rounded-lg border border-emerald-400/30 bg-[#082219] px-2.5 py-1 text-xs font-mono-num text-white disabled:opacity-50"
                  >
                    {[15, 20, 25, 30, 45, 60].map((sec) => (
                      <option key={sec} value={sec}>
                        {sec}s
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {onEndGame && (
                <button
                  type="button"
                  onClick={onEndGame}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-500/15 px-3.5 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-500/25 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Flag className="h-3.5 w-3.5" />
                  End Match Early
                </button>
              )}
            </div>
          )}
        </div>

        {/* Right Leaderboard / Class Roster — HOST VIEW ONLY (Never takes a big slot in Projector View!) */}
        {!isProjector && (
          <div className="lg:col-span-4 rounded-2xl border-2 border-[#9C6635]/80 bg-[#0B2E22]/95 shadow-xl p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2 border-b border-emerald-200/15 pb-2.5">
              <div className="flex items-center gap-2">
                <Trophy className="h-4 w-4 text-amber-300" />
                <h3 className="font-display text-base sm:text-lg font-bold text-white">
                  Class Roster &amp; Votes
                </h3>
              </div>
              <span className="text-xs font-medium text-emerald-200/80">
                Sudden Death
              </span>
            </div>

            <div className="space-y-2 max-h-[540px] overflow-y-auto pr-1">
              {s.roster.length === 0 ? (
                <p className="py-8 text-center text-sm text-emerald-100/70">
                  No contestants joined yet.
                </p>
              ) : (
                s.roster.map((entry, idx) => (
                  <div
                    key={entry.playerId}
                    className={`rounded-xl border px-3.5 py-2.5 transition-colors ${
                      entry.eliminated
                        ? 'border-rose-500/25 bg-rose-950/25 opacity-75'
                        : 'border-emerald-200/15 bg-[#124634]/80'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="font-mono-num text-xs font-bold text-amber-300 w-5 shrink-0">
                          #{idx + 1}
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-white truncate">
                            {entry.playerName}
                          </p>
                          <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-emerald-200/80">
                            {entry.eliminated ? (
                              <span className="inline-flex items-center gap-1 font-semibold text-rose-300">
                                <XCircle className="h-3 w-3" />
                                Dropped Out
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 font-semibold text-emerald-300">
                                <CheckCircle2 className="h-3 w-3" />
                                Active
                              </span>
                            )}
                            <span aria-hidden="true">·</span>
                            <span>
                              {entry.cheatUsed ? 'Cheat Used' : '1 Cheat Ready'}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <p className="font-mono-num text-sm sm:text-base font-bold text-amber-300">
                          {formatPoints(entry.score)}
                        </p>
                        {isCategoryVote && !entry.eliminated && (
                          <p className="text-[11px] font-medium text-emerald-200/90">
                            {entry.hasVotedCurrent ? (
                              <span className="text-emerald-300">Voted</span>
                            ) : (
                              'Voting…'
                            )}
                          </p>
                        )}
                        {isQuestionActive && !entry.eliminated && (
                          <p className="text-[11px] font-medium text-emerald-200/90">
                            {entry.hasAnsweredCurrent ? (
                              <span className="inline-flex items-center gap-1 text-emerald-300">
                                <Lock className="h-3 w-3" />
                                Locked
                              </span>
                            ) : (
                              'Thinking…'
                            )}
                          </p>
                        )}
                        {isReveal && entry.lastOutcome && entry.lastOutcome !== 'spectating' && (
                          <p
                            className={`text-[11px] font-semibold ${
                              entry.lastOutcome === 'correct'
                                ? 'text-emerald-300'
                                : 'text-rose-300'
                            }`}
                          >
                            {entry.lastOutcome === 'correct'
                              ? `+${entry.lastPointsDelta} pts`
                              : entry.lastOutcome === 'timeout'
                                ? 'Timed Out'
                                : 'Wrong'}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="rounded-xl border border-emerald-200/15 bg-[#082219]/80 px-3.5 py-2.5 text-xs text-emerald-100/80 space-y-1">
              <div className="flex items-center gap-1.5 font-semibold text-amber-300">
                <HelpCircle className="h-3.5 w-3.5" />
                <span>Host Presentation Flow</span>
              </div>
              <p>
                1. Grade Intro → 2. Present 4 Categories (Players Vote) → 3. Present Question (Secret Answer Key shown here) → 4. Reveal Answer → 5. Grade Survivors.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
