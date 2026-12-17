import React from 'react';
import {
  Award,
  CheckCircle2,
  Crown,
  Eye,
  GraduationCap,
  HelpCircle,
  Lock,
  LogOut,
  MessageCircle,
  ShieldAlert,
  Trophy,
  Vote,
  XCircle,
} from 'lucide-react';
import type { LiveSessionState } from '../types';
import { SMARTER_5TH_PACK_META } from '../data/smarterThan5thGraderQuestions';
import { formatPoints } from '../utils/format';
import { CountdownBadge } from './CountdownBadge';

interface PlayerSmarter5thViewProps {
  session: LiveSessionState;
  playerId: string;
  onVoteCategory: (tileId: string) => void;
  onUseCheat: () => void;
  onSubmitAnswer: (optionIndex: number) => void;
  onLeaveSession: () => void;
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

export const PlayerSmarter5thView: React.FC<PlayerSmarter5thViewProps> = ({
  session,
  playerId,
  onVoteCategory,
  onUseCheat,
  onSubmitAnswer,
  onLeaveSession,
}) => {
  const s = session.smarter5th;
  const me = session.players.find((p) => p.id === playerId);
  if (!s) return null;

  const isEliminated = s.myEliminated;
  const isGradeIntro =
    session.phase === 'smarter_grade_intro' || session.phase === 'smarter_final_intro';
  const isCategoryVote = session.phase === 'smarter_category_vote';
  const isQuestionActive =
    session.phase === 'smarter_question' || session.phase === 'smarter_final_question';
  const isReveal =
    session.phase === 'smarter_reveal' || session.phase === 'smarter_final_reveal';
  const isGradeSurvivors = session.phase === 'smarter_grade_survivors';
  const isGameOver = session.phase === 'game_over';

  const canUseCheat =
    !isEliminated &&
    session.phase === 'smarter_question' &&
    !(s.activeQuestion?.answersLocked) &&
    !s.myCheatUsed &&
    s.mySelectedOption === null;

  const myRosterEntry = s.roster.find((r) => r.playerId === playerId);

  const vibrate = () => {
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(40);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0F3D2E] via-[#0B2E22] to-[#061A13]">
      <div className="mx-auto max-w-lg px-4 py-5 space-y-4">
        {/* Classroom Player Header */}
        <div className="rounded-xl border-2 border-[#9C6635] bg-[#0A291F] p-4 flex items-center justify-between gap-3 shadow-lg">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-amber-300">
              <GraduationCap className="h-3.5 w-3.5 shrink-0" />
              <span>{SMARTER_5TH_PACK_META[s.pack || 'classroom']?.shortLabel || 'Classroom'}</span>
              <span aria-hidden="true">·</span>
              <span>PIN {session.pin}</span>
              <span aria-hidden="true">·</span>
              <span>{GRADE_LABELS[s.currentGrade]}</span>
            </div>
            <p className="font-display text-lg font-bold text-white truncate">
              {me?.name || 'Contestant'}
            </p>
            <div className="flex flex-wrap items-center gap-2 text-xs text-emerald-200/80 mt-0.5">
              <span
                className={`font-semibold ${
                  isEliminated ? 'text-rose-300' : 'text-emerald-300'
                }`}
              >
                {isEliminated ? 'Dropped Out (Spectator)' : 'Surviving'}
              </span>
              <span aria-hidden="true">·</span>
              <span>{s.myCheatUsed ? 'Cheat Used' : '1 Cheat Ready'}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <div className="text-right">
              <p className="text-[11px] text-emerald-200/75">Your Score</p>
              <p className="font-mono-num text-lg font-bold text-amber-300">
                {formatPoints(me?.score || 0)}
              </p>
            </div>
            <button
              type="button"
              onClick={onLeaveSession}
              aria-label="Leave game"
              className="rounded-lg border border-emerald-400/30 bg-[#124634] p-2 text-emerald-100 hover:bg-[#175B43]"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* LOBBY WAITING */}
        {session.phase === 'lobby' && (
          <div className="rounded-2xl border-2 border-[#9C6635]/80 bg-[#0E392B] p-6 text-center space-y-3 shadow-xl">
            <GraduationCap className="h-10 w-10 text-amber-300 mx-auto" />
            <h2 className="font-display text-xl font-bold text-white">
              Seated in the Classroom!
            </h2>
            <p className="text-sm text-emerald-100/85">
              Waiting for the Host to start 1st Grade. You start with 1 private Cheat lifeline for Grades 1–5.
            </p>
          </div>
        )}

        {/* DROPPED OUT SPECTATOR NOTICE */}
        {isEliminated && !isGameOver && (
          <div className="rounded-xl border border-rose-400/50 bg-rose-950/50 p-4 flex items-start gap-3">
            <ShieldAlert className="h-5 w-5 text-rose-300 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold text-rose-200">
                Dropped Out — Spectating Mode
              </p>
              <p className="text-xs text-rose-100/80 mt-0.5">
                Your final score of {formatPoints(me?.score || 0)} is locked in. Watch the remaining classmates advance toward the 6th Grade Final!
              </p>
            </div>
          </div>
        )}

        {/* GRADE INTRO PHASE */}
        {isGradeIntro && (
          <div className="rounded-2xl border-2 border-[#9C6635]/80 bg-[#0E392B] p-6 text-center space-y-3 shadow-xl">
            {s.currentGrade === 6 ? (
              <Crown className="h-10 w-10 text-amber-300 mx-auto" />
            ) : (
              <GraduationCap className="h-10 w-10 text-amber-300 mx-auto" />
            )}
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-300">
              {s.currentGrade === 6 ? 'Championship Bonus' : `Round ${s.currentGrade} Starting`}
            </p>
            <h2 className="font-display text-2xl font-bold text-white">
              {GRADE_LABELS[s.currentGrade]}
            </h2>
            <p className="text-xs text-emerald-100/85">
              {s.currentGrade === 6
                ? '+500 pts Final Bonus · Cheat Lifeline disabled. Waiting for Host to show 4 category choices…'
                : 'Waiting for Host to present 4 random categories to vote on…'}
            </p>
          </div>
        )}

        {/* 4-CATEGORY VOTATION PHASE */}
        {isCategoryVote && (
          <div className="rounded-2xl border-2 border-[#9C6635]/80 bg-[#0E392B] p-4 space-y-4 shadow-xl">
            <div className="rounded-xl border border-amber-400/45 bg-amber-400/15 p-3.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                  <Vote className="h-3.5 w-3.5" />
                  Category Votation · Q{s.questionNumberInGrade}/{s.totalQuestionsInGrade}
                </p>
                <span className="text-xs font-mono-num text-emerald-100">
                  {s.totalVotesCast}/{s.activeSurvivorCount} voted
                </span>
              </div>
              <p className="font-display text-lg font-bold text-white mt-0.5">
                {isEliminated
                  ? 'Surviving Classmates Are Voting…'
                  : 'Vote for the Next Category'}
              </p>
            </div>

            <div className="space-y-2.5">
              {s.voteOptions.map((opt, idx) => {
                const isMyVote = s.myVotedTileId === opt.tileId;
                return (
                  <button
                    key={opt.tileId}
                    type="button"
                    disabled={isEliminated}
                    onClick={() => {
                      if (isEliminated) return;
                      vibrate();
                      onVoteCategory(opt.tileId);
                    }}
                    className={`w-full min-h-[58px] rounded-xl border-2 px-4 py-3 text-left flex items-center justify-between gap-3 transition-all ${
                      isMyVote
                        ? 'border-amber-400 bg-amber-400/20 text-white shadow'
                        : isEliminated
                          ? 'border-emerald-200/15 bg-[#0A2C21]/70 text-emerald-100/55 cursor-not-allowed'
                          : 'border-emerald-200/25 bg-[#15523D] hover:bg-[#1B674D] active:scale-[0.99] text-white'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium text-amber-300">
                        Choice {idx + 1} · {opt.subjectGroup}
                      </p>
                      <p className="font-display text-base font-bold text-white truncate">
                        {opt.subCategory}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-mono-num text-xs font-bold text-emerald-200">
                        {opt.voteCount} {opt.voteCount === 1 ? 'vote' : 'votes'}
                      </span>
                      {isMyVote && (
                        <CheckCircle2 className="h-5 w-5 text-amber-300" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {!isEliminated && (
              <p className="text-center text-xs text-emerald-200/80">
                {s.myVotedTileId
                  ? 'Vote recorded! You can switch until the Host presents the question.'
                  : 'Tap any category above to cast your vote.'}
              </p>
            )}
          </div>
        )}

        {/* ACTIVE QUESTION OR REVEAL */}
        {(isQuestionActive || isReveal) && s.activeQuestion && (
          <div className="rounded-2xl border-2 border-[#9C6635] bg-[#0E392B] p-4 space-y-4 shadow-xl">
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-semibold text-amber-300">
                {GRADE_LABELS[s.activeQuestion.grade]} · {s.activeQuestion.subCategory}
              </div>
              <div className="flex items-center gap-2">
                <span className="font-mono-num text-xs font-bold text-emerald-200">
                  +{formatPoints(s.activeQuestion.points)}
                </span>
                {s.timerEndsAt && <CountdownBadge timerEndsAt={s.timerEndsAt} />}
              </div>
            </div>

            <div className="rounded-xl border border-emerald-200/20 bg-[#08241A] p-4">
              <p className="font-display text-base sm:text-lg font-bold text-white leading-snug">
                {s.activeQuestion.question}
              </p>
            </div>

            {/* Private Cheat Suggestion Card (shown ONLY to the player who triggered Cheat) */}
            {s.myCheatSuggestion && (
              <div className="rounded-xl border-2 border-amber-400/70 bg-amber-400/15 p-3.5 space-y-1">
                <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
                  <MessageCircle className="h-4 w-4 shrink-0" />
                  <span>Private Classmate Tip · {s.myCheatSuggestion.classmateName}</span>
                </div>
                <p className="text-sm font-semibold text-white">
                  “I think it’s{' '}
                  <span className="text-amber-300 font-bold">
                    {OPTION_LETTERS[s.myCheatSuggestion.optionIndex]}: {s.myCheatSuggestion.optionText}
                  </span>
                  !”
                </p>
              </div>
            )}

            {/* Answer Buttons */}
            <div className="space-y-2.5">
              {s.activeQuestion.options.map((opt, idx) => {
                const isSelected = s.mySelectedOption === idx;
                const isCorrect = isReveal && s.activeQuestion?.correctIndex === idx;
                const isWrongSelected =
                  isReveal && isSelected && s.activeQuestion?.correctIndex !== idx;
                const isCheatSuggested =
                  !isReveal && s.myCheatSuggestion?.optionIndex === idx;
                const canTap =
                  isQuestionActive &&
                  !s.activeQuestion?.answersLocked &&
                  !isEliminated &&
                  s.mySelectedOption === null;

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={!canTap}
                    onClick={() => {
                      if (!canTap) return;
                      vibrate();
                      onSubmitAnswer(idx);
                    }}
                    className={`w-full min-h-[54px] rounded-xl border-2 px-4 py-3 text-left flex items-center justify-between gap-3 transition-all ${
                      isCorrect
                        ? 'border-emerald-400 bg-emerald-500/25 text-white'
                        : isWrongSelected
                          ? 'border-rose-400 bg-rose-500/25 text-white'
                          : isSelected
                            ? 'border-amber-400 bg-amber-400/20 text-white'
                            : canTap
                              ? isCheatSuggested
                                ? 'border-amber-300/70 bg-[#175C44] hover:bg-[#1E7255] active:scale-[0.99] text-white'
                                : 'border-emerald-200/25 bg-[#15523D] hover:bg-[#1B674D] active:scale-[0.99] text-white'
                              : 'border-emerald-200/15 bg-[#0A2C21]/70 text-emerald-100/60 cursor-not-allowed'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg font-mono-num text-sm font-bold ${
                          isCorrect
                            ? 'bg-emerald-400 text-slate-950'
                            : isSelected
                              ? 'bg-amber-400 text-slate-950'
                              : 'bg-black/30 text-amber-300 border border-amber-400/35'
                        }`}
                      >
                        {OPTION_LETTERS[idx]}
                      </span>
                      <span className="text-sm sm:text-base font-semibold leading-snug">
                        {opt}
                      </span>
                    </div>

                    {isSelected && !isReveal && (
                      <Lock className="h-4 w-4 text-amber-300 shrink-0" />
                    )}
                    {isCorrect && (
                      <CheckCircle2 className="h-5 w-5 text-emerald-300 shrink-0" />
                    )}
                    {isWrongSelected && (
                      <XCircle className="h-5 w-5 text-rose-300 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Cheat Lifeline Action (Grades 1-5 Only) */}
            {isQuestionActive && !isEliminated && (
              <div className="pt-1">
                {s.activeQuestion.isFinalRound ? (
                  <div className="rounded-xl border border-emerald-200/15 bg-[#08241A] px-3.5 py-2.5 text-center text-xs text-emerald-100/70">
                    Cheat Lifeline is disabled in the 6th Grade Final Round
                  </div>
                ) : s.activeQuestion.answersLocked ? (
                  <div className="rounded-xl border border-amber-400/35 bg-amber-400/10 px-3.5 py-2.5 text-center text-xs font-semibold text-amber-200 flex items-center justify-center gap-2">
                    <Lock className="h-3.5 w-3.5" />
                    Answers locked! Waiting for Host to Reveal Answer…
                  </div>
                ) : s.mySelectedOption !== null ? (
                  <div className="rounded-xl border border-amber-400/35 bg-amber-400/10 px-3.5 py-2.5 text-center text-xs font-semibold text-amber-200 flex items-center justify-center gap-2">
                    <Lock className="h-3.5 w-3.5" />
                    Answer locked in! ({s.answeredCount}/{s.activeSurvivorCount})
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={!canUseCheat}
                    onClick={() => {
                      vibrate();
                      onUseCheat();
                    }}
                    className={`w-full min-h-[46px] rounded-xl border-2 px-4 py-2.5 font-bold text-sm flex items-center justify-center gap-2 transition-all ${
                      canUseCheat
                        ? 'border-amber-400 bg-amber-400/20 text-amber-200 hover:bg-amber-400/30 active:scale-[0.99]'
                        : 'border-emerald-200/15 bg-[#08241A]/60 text-emerald-100/40 cursor-not-allowed'
                    }`}
                  >
                    <HelpCircle className="h-4 w-4" />
                    {s.myCheatUsed
                      ? 'Cheat Lifeline Already Used'
                      : 'Cheat (Ask Classmate · 1x Per Game)'}
                  </button>
                )}
              </div>
            )}

            {/* Reveal Feedback */}
            {isReveal && myRosterEntry && (
              <div
                className={`rounded-xl border p-3.5 text-center text-sm font-bold ${
                  myRosterEntry.lastOutcome === 'correct'
                    ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-200'
                    : myRosterEntry.lastOutcome === 'spectating'
                      ? 'border-emerald-200/20 bg-[#08241A] text-emerald-100/75'
                      : 'border-rose-400/60 bg-rose-500/20 text-rose-200'
                }`}
              >
                {myRosterEntry.lastOutcome === 'correct'
                  ? `Correct! You earned +${formatPoints(myRosterEntry.lastPointsDelta)}!`
                  : myRosterEntry.lastOutcome === 'spectating'
                    ? 'Spectating — waiting for the next turn'
                    : s.activeQuestion.isFinalRound
                      ? 'Incorrect — +0 bonus pts (you kept your banked score)'
                      : 'Incorrect / Time Out — You have Dropped Out of Sudden Death'}
              </div>
            )}
          </div>
        )}

        {/* GRADE SURVIVORS CELEBRATION */}
        {isGradeSurvivors && s.gradeSummary && (
          <div className="rounded-2xl border-2 border-emerald-400/60 bg-[#0E392B] p-6 text-center space-y-3 shadow-xl">
            <Award className="h-10 w-10 text-emerald-300 mx-auto" />
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-300">
              {GRADE_LABELS[s.gradeSummary.grade]} Complete
            </p>
            <h2 className="font-display text-2xl font-bold text-white">
              {isEliminated
                ? `${s.gradeSummary.survivorNames.length} Classmates Survived!`
                : `You Survived ${GRADE_LABELS[s.gradeSummary.grade]}!`}
            </h2>
            <p className="text-xs text-emerald-100/85">
              Waiting for the Host to launch{' '}
              {s.gradeSummary.grade < 5
                ? GRADE_LABELS[(s.gradeSummary.grade + 1) as 2 | 3 | 4 | 5]
                : 'the 6th Grade Final'}…
            </p>
          </div>
        )}

        {/* GAME OVER SUMMARY */}
        {isGameOver && (
          <div className="rounded-2xl border-2 border-amber-400/60 bg-[#0E392B] p-6 text-center space-y-3 shadow-xl">
            <Trophy className="h-10 w-10 text-amber-300 mx-auto" />
            <h2 className="font-display text-2xl font-bold text-white">
              Class Dismissed!
            </h2>
            <p className="text-sm text-emerald-100/85">
              Your Final Score:{' '}
              <strong className="font-mono-num text-amber-300">
                {formatPoints(me?.score || 0)}
              </strong>
            </p>
            {s.lastRoundSummary?.allEliminated && (
              <p className="text-xs text-rose-300">
                All remaining contestants missed that question simultaneously — highest accumulated score wins!
              </p>
            )}
            <p className="text-xs text-emerald-200/75 flex items-center justify-center gap-1.5">
              <Eye className="h-3.5 w-3.5" />
              Check the main screen for the Winners Podium!
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
