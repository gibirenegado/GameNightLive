import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  Bell,
  Check,
  CheckCircle2,
  Crown,
  DoorOpen,
  Lock,
  LogOut,
  PhoneCall,
  Play,
  Send,
  SkipForward,
  Split,
  Swords,
  Trophy,
  UserCheck,
  Vote,
  X,
  XCircle,
} from 'lucide-react';
import type { LiveSessionState } from '../types';
import { formatPeso, formatPoints } from '../utils/format';
import { CountdownBadge } from './CountdownBadge';
import { FloorVisualPrompt } from './FloorVisualPrompt';
import { PlayerBingoView, type BingoPlayerNotice } from './PlayerBingoView';
import { PlayerDealOrNoDealView } from './PlayerDealOrNoDealView';
import { PlayerSmarter5thView } from './PlayerSmarter5thView';
import { PlayerMafiaView } from './PlayerMafiaView';
import { PlayerScattergoriesView } from './PlayerScattergoriesView';

interface PlayerBuzzerViewProps {
  session: LiveSessionState;
  playerId: string;
  onBuzz: () => void;
  onFeudVolunteer?: () => void;
  onFeudDecision?: (decision: 'play' | 'pass') => void;
  onFeudFmVote?: (candidateId: string) => void;
  onFeudFmStartTimer?: () => void;
  onFeudFmSubmit?: (answer?: string, pass?: boolean) => void;
  onMillionaireLockAnswer?: (optionIndex: number) => void;
  onMillionaireUseLifeline?: (lifeline: 'fifty_fifty' | 'phone_friend' | 'ask_audience') => void;
  onMillionaireWalkAway?: () => void;
  onMillionaireAudienceVote?: (optionIndex: number) => void;
  onFloorPass?: () => void;
  bingoNotice?: BingoPlayerNotice | null;
  onBingoNewCard?: () => void;
  onBingoLoadCode?: (code: string) => void;
  onBingoToggleCell?: (cellIndex: number) => void;
  onBingoClaim?: () => void;
  dondNotice?: string | null;
  onDondPickPersonalCase?: (caseNumber: number) => void;
  onDondVoteLuckyCase?: (caseNumber: number) => void;
  onDondPlaceSideBet?: (caseNumber: number) => void;
  onDondClaimBattleCase?: (caseNumber: number) => void;
  onDondOpenCase?: (caseNumber: number) => void;
  onDondRespondOffer?: (choice: 'deal' | 'no_deal' | 'keep' | 'swap') => void;
  onDondCastVote?: (vote: 'deal' | 'no_deal') => void;
  onDondCaptainTieBreak?: (choice: 'deal' | 'no_deal') => void;
  onDondBattleDecision?: (choice: 'deal' | 'no_deal') => void;
  onSmarterVoteCategory?: (tileId: string) => void;
  onSmarterUseCheat?: () => void;
  onSmarterSubmitAnswer?: (optionIndex: number) => void;
  onMafiaReady?: () => void;
  onMafiaNightAction?: (payload: {
    actionType:
      | 'mafia_select'
      | 'mafia_confirm'
      | 'doctor_protect'
      | 'detective_inspect'
      | 'detective_done'
      | 'vigilante_shot'
      | 'hunter_revenge';
    targetPlayerId?: string;
    holdFire?: boolean;
  }) => void;
  onMafiaSkipToVote?: () => void;
  onMafiaCastVote?: (targetPlayerId: string) => void;
  onScatterUpdateAnswers?: (index: number, value: string) => void;
  onScatterLockIn?: (index: number, value: string, unlock?: boolean) => void;
  onScatterChallenge?: (categoryIndex: number, targetPlayerId: string) => void;
  onScatterVoteChallenge?: (vote: 'valid' | 'invalid') => void;
  onLeaveSession: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export const PlayerBuzzerView: React.FC<PlayerBuzzerViewProps> = ({
  session,
  playerId,
  onBuzz,
  onFeudVolunteer,
  onFeudDecision,
  onFeudFmVote,
  onFeudFmStartTimer,
  onFeudFmSubmit,
  onMillionaireLockAnswer,
  onMillionaireUseLifeline,
  onMillionaireWalkAway,
  onMillionaireAudienceVote,
  onFloorPass,
  bingoNotice,
  onBingoNewCard,
  onBingoLoadCode,
  onBingoToggleCell,
  onBingoClaim,
  dondNotice,
  onDondPickPersonalCase,
  onDondVoteLuckyCase,
  onDondPlaceSideBet,
  onDondClaimBattleCase,
  onDondOpenCase,
  onDondRespondOffer,
  onDondCastVote,
  onDondCaptainTieBreak,
  onDondBattleDecision,
  onSmarterVoteCategory,
  onSmarterUseCheat,
  onSmarterSubmitAnswer,
  onMafiaReady,
  onMafiaNightAction,
  onMafiaSkipToVote,
  onMafiaCastVote,
  onScatterUpdateAnswers,
  onScatterLockIn,
  onScatterChallenge,
  onScatterVoteChallenge,
  onLeaveSession,
}) => {
  const me = session.players.find((p) => p.id === playerId);
  const isJeopardy = session.mode === 'jeopardy';
  const isFamilyFeud = session.mode === 'family_feud';
  const isMillionaire = session.mode === 'millionaire';
  const isTheFloor = session.mode === 'the_floor';

  const [fmInput, setFmInput] = useState('');
  const fmActiveIdx = session.familyFeud?.fastMoney?.activePromptIndex;
  const fmPhase = session.familyFeud?.fastMoney?.phase;

  useEffect(() => {
    setFmInput('');
  }, [fmActiveIdx, fmPhase]);

  // Dedicated Mafia & Werewolf Phone View
  if (session.mode === 'mafia_werewolf' && session.mafiaWerewolf) {
    return (
      <PlayerMafiaView
        session={session}
        playerId={playerId}
        onReady={() => onMafiaReady?.()}
        onNightAction={(payload) => onMafiaNightAction?.(payload)}
        onSkipToVote={() => onMafiaSkipToVote?.()}
        onCastVote={(target) => onMafiaCastVote?.(target)}
        onLeaveSession={onLeaveSession}
      />
    );
  }

  // Dedicated Scattergories Phone Clipboard View
  if (session.mode === 'scattergories' && session.scattergories) {
    return (
      <PlayerScattergoriesView
        session={session}
        playerId={playerId}
        onUpdateAnswer={(index, value) => onScatterUpdateAnswers?.(index, value)}
        onSubmitQuestion={(index, value, unlock) => onScatterLockIn?.(index, value, unlock)}
        onChallenge={(catIdx, targetId) => onScatterChallenge?.(catIdx, targetId)}
        onVoteChallenge={(vote) => onScatterVoteChallenge?.(vote)}
        onLeaveSession={onLeaveSession}
      />
    );
  }

  // Dedicated Are You Smarter Than a 5th Grader? Phone View
  if (session.mode === 'smarter_5th_grader' && session.smarter5th) {
    return (
      <PlayerSmarter5thView
        session={session}
        playerId={playerId}
        onVoteCategory={(tileId) => onSmarterVoteCategory?.(tileId)}
        onUseCheat={() => onSmarterUseCheat?.()}
        onSubmitAnswer={(optionIndex) => onSmarterSubmitAnswer?.(optionIndex)}
        onLeaveSession={onLeaveSession}
      />
    );
  }

  // Dedicated Deal or No Deal Phone View
  if (session.mode === 'deal_or_no_deal' && session.dealOrNoDeal) {
    return (
      <PlayerDealOrNoDealView
        session={session}
        playerId={playerId}
        notice={dondNotice}
        onPickPersonalCase={(c) => onDondPickPersonalCase?.(c)}
        onVoteLuckyCase={(c) => onDondVoteLuckyCase?.(c)}
        onPlaceSideBet={(c) => onDondPlaceSideBet?.(c)}
        onClaimBattleCase={(c) => onDondClaimBattleCase?.(c)}
        onOpenCase={(c) => onDondOpenCase?.(c)}
        onRespondOffer={(ch) => onDondRespondOffer?.(ch)}
        onCastVote={(v) => onDondCastVote?.(v)}
        onCaptainTieBreak={(ch) => onDondCaptainTieBreak?.(ch)}
        onBattleDecision={(ch) => onDondBattleDecision?.(ch)}
        onLeaveSession={onLeaveSession}
      />
    );
  }

  // Dedicated Bingo Mobile Card & Daubing View (Light Colorway)
  if (session.mode === 'bingo' && session.bingo) {
    return (
      <PlayerBingoView
        session={session}
        playerId={playerId}
        notice={bingoNotice}
        onNewCard={() => onBingoNewCard?.()}
        onLoadCardCode={(code) => onBingoLoadCode?.(code)}
        onToggleCell={(cellIndex) => onBingoToggleCell?.(cellIndex)}
        onClaimBingo={() => onBingoClaim?.()}
        onLeaveSession={onLeaveSession}
      />
    );
  }

  // Dedicated Family Feud Phone View (Authentic TV Navy + Orange-Gold + Crimson Strikes, Zero ₱)
  if (isFamilyFeud && session.familyFeud && session.phase !== 'lobby' && session.phase !== 'game_over') {
    const ff = session.familyFeud;
    const myTeam: 'A' | 'B' = me?.team === 'B' ? 'B' : 'A';
    const myTeamScore = session.teamScores[myTeam];
    const myTeamName = session.teamNames[myTeam];
    const oppTeamName = myTeam === 'A' ? session.teamNames.B : session.teamNames.A;

    const participantA = session.players.find((p) => p.id === ff.faceOffParticipants?.A);
    const participantB = session.players.find((p) => p.id === ff.faceOffParticipants?.B);
    const isMyTeamsInitialParticipant =
      (myTeam === 'A' && ff.faceOffParticipants?.A === playerId) ||
      (myTeam === 'B' && ff.faceOffParticipants?.B === playerId);
    const isAnyInitialParticipant =
      ff.faceOffParticipants?.A === playerId || ff.faceOffParticipants?.B === playerId;
    const canBuzzFaceOff =
      session.phase === 'feud_faceoff' &&
      isAnyInitialParticipant &&
      ff.faceOffBuzzerOpen &&
      !ff.faceOffWinnerId &&
      ff.faceOffStage === 'waiting_buzz';
    const firstAttempt = ff.faceOffAttempts?.[0];

    return (
      <div className="mx-auto max-w-lg px-4 py-6 space-y-5">
        {/* Family Feud Header Card */}
        <div className="rounded-xl border-2 border-orange-500/70 bg-gradient-to-r from-[#0C1E4A] to-[#081436] p-5 flex items-center justify-between gap-4 shadow-lg">
          <div className="min-w-0">
            <p className="text-xs font-bold tracking-wider text-amber-300">
              PIN {session.pin} · {myTeamName}
            </p>
            <h2 className="font-display text-xl font-black text-white truncate">
              {me?.name || 'Contestant'}
            </h2>
          </div>
          <div className="text-right shrink-0">
            <p className="text-[11px] font-bold text-orange-300">TEAM SCORE</p>
            <p className="font-mono-num text-2xl font-black text-amber-300">
              {formatPoints(myTeamScore)}
            </p>
          </div>
        </div>

        {/* PHASE 1: FACE-OFF */}
        {session.phase === 'feud_faceoff' && (
          <div className="space-y-4">
            <div className="rounded-xl border-2 border-blue-700/70 bg-[#0A1940] p-5 text-center space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-orange-300">
                ROUND {ff.currentRoundIndex + 1} · FACE-OFF
              </p>
              <p className="font-display text-lg font-black text-white leading-snug">
                {ff.roundPrompt}
              </p>
            </div>

            {/* Initial Participant Volunteer Selector */}
            {!ff.faceOffWinnerId && ff.faceOffAttempts.length === 0 && (
              <div className="rounded-xl border border-amber-400/50 bg-[#071230] p-4 space-y-3">
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-lg border border-blue-800 bg-[#0C1E4A] p-2.5">
                    <p className="font-bold text-amber-300 truncate">{session.teamNames.A}</p>
                    <p className="text-white font-semibold truncate mt-0.5">
                      {participantA ? participantA.name : 'No participant yet'}
                    </p>
                  </div>
                  <div className="rounded-lg border border-blue-800 bg-[#0C1E4A] p-2.5">
                    <p className="font-bold text-orange-300 truncate">{session.teamNames.B}</p>
                    <p className="text-white font-semibold truncate mt-0.5">
                      {participantB ? participantB.name : 'No participant yet'}
                    </p>
                  </div>
                </div>

                {isMyTeamsInitialParticipant ? (
                  <div className="rounded-lg border border-emerald-400/50 bg-emerald-500/15 px-3 py-2.5 text-center text-xs font-bold text-emerald-300 flex items-center justify-center gap-2">
                    <UserCheck className="h-4 w-4" />
                    You are {myTeamName}&apos;s Initial Face-Off Participant!
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => onFeudVolunteer?.()}
                    className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-4 py-3 text-sm font-black text-slate-950 hover:brightness-110 transition-all cursor-pointer"
                  >
                    <UserCheck className="h-4 w-4" />
                    Step Up as Initial Participant ({myTeamName})
                  </button>
                )}
              </div>
            )}

            {/* Second Chance Status */}
            {ff.faceOffStage === 'second_chance' && firstAttempt ? (
              <div className="rounded-xl border-2 border-orange-400 bg-orange-500/15 p-5 text-center space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
                  SECOND CHANCE TO BEAT {formatPoints(firstAttempt.points)}
                </p>
                <p className="font-display text-lg font-black text-white">
                  {ff.faceOffActiveTeam === myTeam && isMyTeamsInitialParticipant
                    ? 'YOUR TURN! Give a higher-scoring answer aloud!'
                    : `${
                        ff.faceOffActiveTeam === 'A' ? session.teamNames.A : session.teamNames.B
                      }'s participant gets a chance to beat ${formatPoints(firstAttempt.points)}.`}
                </p>
              </div>
            ) : ff.faceOffWinnerId ? (
              <div className="rounded-xl border-2 border-amber-400 bg-amber-400/15 p-5 text-center space-y-2">
                <p className="font-display text-xl font-black text-white">
                  {ff.faceOffWinnerId === playerId
                    ? 'YOU BUZZED IN FIRST! Speak your answer!'
                    : `${
                        session.players.find((p) => p.id === ff.faceOffWinnerId)?.name ||
                        'Participant'
                      } buzzed in first!`}
                </p>
              </div>
            ) : canBuzzFaceOff ? (
              <button
                type="button"
                onClick={() => {
                  if (typeof navigator !== 'undefined' && navigator.vibrate) {
                    navigator.vibrate(65);
                  }
                  onBuzz();
                }}
                className="w-full min-h-[210px] rounded-2xl border-4 border-amber-300 bg-gradient-to-b from-orange-500 to-red-600 text-white shadow-2xl shadow-orange-500/30 flex flex-col items-center justify-center gap-3 font-display text-3xl font-black tracking-wide transition-transform active:scale-95 cursor-pointer"
              >
                <Bell className="h-14 w-14 animate-bounce" />
                <span>BUZZ!</span>
              </button>
            ) : (
              <div className="rounded-xl border border-blue-800 bg-[#071230] p-6 text-center space-y-2">
                <Lock className="mx-auto h-8 w-8 text-amber-400/70" />
                <p className="text-sm font-bold text-white">
                  {isAnyInitialParticipant
                    ? 'Buzzer waiting for Face-Off start...'
                    : 'Only Initial Participants can buzz in'}
                </p>
                <p className="text-xs text-blue-200/75">
                  {participantA && participantB
                    ? `Active Matchup: ${participantA.name} vs ${participantB.name}`
                    : 'One contestant per team steps up above to unlock the face-off buzzers.'}
                </p>
              </div>
            )}
          </div>
        )}

        {/* PHASE 2: PLAY OR PASS DECISION ON PHONE */}
        {session.phase === 'feud_play_or_pass' && (
          <div className="rounded-xl border-2 border-amber-400/70 bg-[#0A1940] p-6 space-y-4 text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-amber-300">
              FACE-OFF WINNER DECISION
            </p>
            <h3 className="font-display text-2xl font-black text-white">
              {ff.faceOffWinnerTeam === myTeam || ff.faceOffWinnerId === playerId
                ? `${myTeamName} Won the Face-Off!`
                : `${
                    ff.faceOffWinnerTeam === 'A' ? session.teamNames.A : session.teamNames.B
                  } Won the Face-Off`}
            </h3>

            {ff.faceOffWinnerTeam === myTeam || ff.faceOffWinnerId === playerId ? (
              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onFeudDecision?.('play')}
                  className="rounded-xl bg-gradient-to-b from-amber-300 to-orange-500 py-5 font-display text-xl font-black text-slate-950 shadow-lg hover:brightness-110 active:scale-95 transition-all cursor-pointer"
                >
                  PLAY
                </button>
                <button
                  type="button"
                  onClick={() => onFeudDecision?.('pass')}
                  className="rounded-xl border-2 border-amber-400 bg-[#071230] py-5 font-display text-xl font-black text-amber-300 hover:bg-amber-400/15 active:scale-95 transition-all cursor-pointer"
                >
                  PASS
                </button>
              </div>
            ) : (
              <p className="text-sm text-blue-200/80">
                Waiting for {oppTeamName} to choose Play or Pass...
              </p>
            )}
          </div>
        )}

        {/* PHASE 3: PLAY / STEAL / ROUND END (NO TIMERS, NO BUZZERS — Question + Answers + Strikes Only) */}
        {(session.phase === 'feud_play' ||
          session.phase === 'feud_steal' ||
          session.phase === 'feud_round_end') && (
          <div className="space-y-4">
            <div className="rounded-xl border-2 border-orange-500/70 bg-[#0A1940] p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
                  {session.phase === 'feud_steal'
                    ? `STEAL CHANCE: ${
                        ff.controllingTeam === 'A' ? session.teamNames.B : session.teamNames.A
                      }`
                    : session.phase === 'feud_round_end'
                      ? `ROUND POT AWARDED`
                      : `PLAYING: ${
                          ff.controllingTeam === 'A' ? session.teamNames.A : session.teamNames.B
                        }`}
                </span>
                <span className="font-mono-num text-sm font-black text-amber-300">
                  Pot: {formatPoints(ff.potScore)}
                </span>
              </div>

              <p className="font-display text-lg font-black text-white leading-snug">
                {ff.roundPrompt}
              </p>

              {/* Committed Strikes */}
              <div className="flex items-center justify-center gap-2.5 pt-1">
                <span className="text-xs font-bold text-red-300 uppercase">Strikes:</span>
                {[0, 1, 2].map((idx) => (
                  <span
                    key={idx}
                    className={`flex h-8 w-8 items-center justify-center rounded border-2 font-display text-base font-black ${
                      idx < ff.strikes
                        ? 'border-red-400 bg-red-600 text-white'
                        : 'border-blue-800 bg-[#050B20] text-blue-700'
                    }`}
                  >
                    <X className="h-5 w-5 stroke-[3]" />
                  </span>
                ))}
              </div>
            </div>

            {/* Revealed Answers So Far */}
            <div className="rounded-xl border border-blue-800 bg-[#071230] p-4 space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-orange-300">
                Survey Board Answers
              </p>
              <div className="space-y-2">
                {ff.tiles.map((tile) => (
                  <div
                    key={tile.id}
                    className={`rounded-lg border px-3.5 py-2.5 flex items-center justify-between gap-2 ${
                      tile.revealed
                        ? 'border-amber-400/70 bg-[#132C69]'
                        : 'border-blue-900 bg-[#050B20]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="font-mono-num text-xs font-black text-amber-400">
                        #{tile.index}
                      </span>
                      <span
                        className={`text-sm font-bold truncate ${
                          tile.revealed ? 'text-white uppercase' : 'text-blue-400/50'
                        }`}
                      >
                        {tile.revealed ? tile.text : 'Locked Survey Answer'}
                      </span>
                    </div>
                    <span className="font-mono-num text-sm font-black text-amber-300 shrink-0">
                      {tile.revealed ? formatPoints((tile.points || 0) * ff.multiplier) : '—'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* PHASE 4: FAST MONEY PHONE VIEW */}
        {session.phase === 'feud_fast_money' && ff.fastMoney && (() => {
          const fm = ff.fastMoney;
          const isQualifying = myTeam === fm.qualifyingTeam;
          const qualPlayers = session.players.filter((p) => (p.team || 'A') === fm.qualifyingTeam);
          const myVote = fm.candidateVotes?.[playerId];
          const isMyTurnP1 = fm.phase === 'p1_playing' && fm.player1Id === playerId;
          const isMyTurnP2 = fm.phase === 'p2_playing' && fm.player2Id === playerId;
          const isActiveFinalist = isMyTurnP1 || isMyTurnP2;
          const currentEntry = fm.entries[fm.activePromptIndex];

          if (fm.phase === 'voting') {
            return (
              <div className="rounded-xl border-2 border-amber-400/70 bg-[#0A1940] p-5 space-y-4">
                <div className="text-center space-y-1">
                  <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
                    FAST MONEY QUALIFIER
                  </p>
                  <h3 className="font-display text-xl font-black text-white">
                    {isQualifying
                      ? 'Vote for Your 2 Fast Money Finalists!'
                      : `${
                          fm.qualifyingTeam === 'A' ? session.teamNames.A : session.teamNames.B
                        } Advanced to Fast Money`}
                  </h3>
                </div>

                {isQualifying ? (
                  <div className="space-y-2">
                    {qualPlayers.map((cand) => {
                      const count = Object.values(fm.candidateVotes || {}).filter(
                        (v) => v === cand.id
                      ).length;
                      const votedForThis = myVote === cand.id;
                      return (
                        <button
                          key={cand.id}
                          type="button"
                          onClick={() => onFeudFmVote?.(cand.id)}
                          className={`w-full rounded-xl border-2 px-4 py-3 flex items-center justify-between transition-all cursor-pointer ${
                            votedForThis
                              ? 'border-amber-400 bg-amber-400/20 text-white'
                              : 'border-blue-800 bg-[#071230] text-blue-100 hover:border-orange-400'
                          }`}
                        >
                          <span className="flex items-center gap-2 font-bold">
                            <Vote className="h-4 w-4 text-amber-400" />
                            {cand.name}
                          </span>
                          <span className="rounded bg-amber-400/20 px-2.5 py-0.5 font-mono-num text-xs font-bold text-amber-300">
                            {votedForThis ? 'Voted · ' : ''}
                            {count}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-center text-xs text-blue-200/80">
                    Watch the main screen while the winning family chooses 2 finalists!
                  </p>
                )}
              </div>
            );
          }

          if (fm.phase === 'p1_playing' || fm.phase === 'p2_playing') {
            if (isActiveFinalist && currentEntry) {
              return (
                <div className="rounded-xl border-2 border-amber-400 bg-[#0A1940] p-5 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
                      PROMPT {fm.activePromptIndex + 1} OF {fm.entries.length}
                    </span>
                    <CountdownBadge timerEndsAt={fm.timerEndsAt} playTicks />
                  </div>

                  <p className="font-display text-xl font-black text-white leading-snug">
                    {currentEntry.prompt}
                  </p>

                  {!fm.timerRunning && onFeudFmStartTimer && (
                    <button
                      type="button"
                      onClick={() => onFeudFmStartTimer()}
                      className="w-full flex items-center justify-center gap-2 rounded-xl bg-emerald-500 py-3 text-sm font-black text-slate-950 hover:bg-emerald-400 cursor-pointer"
                    >
                      <Play className="h-4 w-4 fill-current" />
                      Start My Fast Money Clock
                    </button>
                  )}

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const cleaned = fmInput.trim();
                      if (!cleaned) return;
                      onFeudFmSubmit?.(cleaned, false);
                      setFmInput('');
                    }}
                    className="space-y-3"
                  >
                    <input
                      type="text"
                      value={fmInput}
                      onChange={(e) => setFmInput(e.target.value)}
                      placeholder="Type your rapid-fire answer..."
                      autoFocus
                      className="w-full rounded-xl border-2 border-blue-600 bg-[#050B20] px-4 py-3 text-base font-semibold text-white placeholder:text-blue-300/40 focus:border-amber-400 focus:outline-none"
                    />
                    <div className="grid grid-cols-3 gap-2.5">
                      <button
                        type="submit"
                        disabled={!fmInput.trim()}
                        className="col-span-2 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 py-3.5 text-sm font-black text-slate-950 disabled:opacity-45 cursor-pointer"
                      >
                        <Send className="h-4 w-4" />
                        Submit Answer
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setFmInput('');
                          onFeudFmSubmit?.(undefined, true);
                        }}
                        className="flex items-center justify-center gap-1 rounded-xl border-2 border-orange-400/70 bg-[#071230] py-3.5 text-sm font-black text-orange-300 hover:bg-orange-500/15 cursor-pointer"
                      >
                        <SkipForward className="h-4 w-4" />
                        PASS
                      </button>
                    </div>
                  </form>
                </div>
              );
            }

            return (
              <div className="rounded-xl border border-blue-800 bg-[#0A1940] p-6 text-center space-y-3">
                <div className="flex justify-center">
                  <CountdownBadge timerEndsAt={fm.timerEndsAt} />
                </div>
                <p className="font-display text-lg font-black text-white">
                  {fm.phase === 'p1_playing'
                    ? `${fm.player1Name} is playing Fast Money!`
                    : `${fm.player2Name} is playing Fast Money!`}
                </p>
                <p className="text-xs text-blue-200/80">
                  Answers &amp; scores remain secret until both finalists finish all 5 prompts.
                </p>
              </div>
            );
          }

          // Host Reveal / Complete
          return (
            <div className="rounded-xl border-2 border-amber-400/60 bg-[#0A1940] p-5 space-y-3 text-center">
              <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
                FAST MONEY REVEAL
              </p>
              <p className="font-mono-num text-3xl font-black text-amber-300">
                {formatPoints(fm.totalScore)} / {formatPoints(ff.settings.fastMoneyTargetScore)}
              </p>
              <p className="text-xs text-blue-100/80">
                Watch the main screen as the Host reveals each answer and score!
              </p>
            </div>
          );
        })()}

        <div className="flex justify-center pt-2">
          <button
            type="button"
            onClick={onLeaveSession}
            className="flex items-center gap-2 rounded-lg border border-blue-800 px-4 py-2 text-xs font-medium text-blue-200 hover:bg-blue-900/50 hover:text-white transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" />
            Leave Game Room
          </button>
        </div>
      </div>
    );
  }

  // Dedicated The Floor Phone View
  if (isTheFloor && session.theFloor && (session.phase === 'floor_grid' || session.phase === 'floor_duel')) {
    const fl = session.theFloor;
    const duel = fl.activeDuel;
    const isPlayerA = duel?.playerAId === playerId;
    const isPlayerB = duel?.playerBId === playerId;
    const isInDuel = Boolean(isPlayerA || isPlayerB);
    const isMyTurn = Boolean(
      duel &&
        !duel.paused &&
        !duel.winnerSide &&
        ((isPlayerA && duel.activeTurn === 'A') || (isPlayerB && duel.activeTurn === 'B'))
    );

    return (
      <div className="mx-auto max-w-lg px-4 py-6 space-y-5">
        <div className="rounded-xl border border-cyan-500/40 bg-[#07101C] p-5 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-medium text-cyan-400">
              PIN {session.pin} · THE FLOOR CONTESTANT
            </p>
            <h2 className="font-display text-xl font-bold text-white truncate">
              {me?.name || 'Contestant'}
            </h2>
          </div>
          <div className="text-right shrink-0">
            <p className="text-[11px] font-medium text-slate-400">WINNINGS</p>
            <p className="font-mono-num text-2xl font-extrabold text-cyan-300">
              {formatPeso(me?.score || 0)}
            </p>
          </div>
        </div>

        {session.phase === 'floor_grid' && (
          <div className="space-y-4">
            <div className="rounded-xl border border-cyan-500/30 bg-[#0A1829] p-5 text-center space-y-2">
              <Swords className="mx-auto h-8 w-8 text-cyan-400" />
              <h3 className="font-display text-lg font-bold text-white">
                Territory Grid Active
              </h3>
              <p className="text-xs text-slate-400">
                {fl.categories.filter((c) => !c.conquered).length} open categories ·{' '}
                {fl.settings.startingClockSec}s starting clocks · Pass costs -{fl.settings.passPenaltySec}s
              </p>
            </div>

            {fl.challengerBuzzOpen && (
              <button
                type="button"
                onClick={() => {
                  if (typeof navigator !== 'undefined' && navigator.vibrate) {
                    navigator.vibrate(65);
                  }
                  onBuzz();
                }}
                className="w-full min-h-[200px] rounded-2xl border-4 border-amber-300 bg-gradient-to-b from-cyan-400 to-cyan-500 text-slate-950 shadow-2xl shadow-cyan-500/30 flex flex-col items-center justify-center gap-3 font-display text-2xl font-black transition-transform active:scale-95 cursor-pointer"
              >
                <Bell className="h-12 w-12 animate-bounce" />
                <span>STEP UP &amp; CHALLENGE!</span>
              </button>
            )}
          </div>
        )}

        {session.phase === 'floor_duel' && duel && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div
                className={`rounded-xl border p-3.5 text-center ${
                  duel.activeTurn === 'A' && !duel.winnerSide
                    ? 'border-cyan-400 bg-cyan-950/40'
                    : 'border-slate-800 bg-[#0A1829]'
                }`}
              >
                <p className="text-xs text-slate-400 truncate">{duel.playerAName}</p>
                <p className="font-mono font-black tabular-nums text-3xl text-cyan-300 mt-1">
                  {(duel.clockAMs / 1000).toFixed(1)}s
                </p>
              </div>
              <div
                className={`rounded-xl border p-3.5 text-center ${
                  duel.activeTurn === 'B' && !duel.winnerSide
                    ? 'border-amber-400 bg-amber-950/40'
                    : 'border-slate-800 bg-[#0A1829]'
                }`}
              >
                <p className="text-xs text-slate-400 truncate">{duel.playerBName}</p>
                <p className="font-mono font-black tabular-nums text-3xl text-amber-300 mt-1">
                  {(duel.clockBMs / 1000).toFixed(1)}s
                </p>
              </div>
            </div>

            {duel.winnerSide ? (
              <div className="rounded-xl border border-cyan-400/50 bg-[#0A1829] p-6 text-center space-y-2">
                <Trophy className="mx-auto h-10 w-10 text-amber-400" />
                <p className="font-display text-xl font-bold text-white">
                  {duel.winnerName} Wins the Duel!
                </p>
                <p className="text-xs text-rose-300">
                  {duel.loserName}&apos;s clock hit 0.0s
                </p>
              </div>
            ) : (
              <>
                {duel.currentItem && (
                  <FloorVisualPrompt
                    compact
                    categoryType={duel.categoryType}
                    promptType={duel.currentItem.promptType}
                    visualCode={duel.currentItem.visualCode}
                    imageUrl={duel.currentItem.imageUrl}
                    prompt={duel.currentItem.prompt}
                    hint={duel.currentItem.hint}
                  />
                )}

                {isInDuel ? (
                  <button
                    type="button"
                    disabled={!isMyTurn}
                    onClick={() => {
                      if (typeof navigator !== 'undefined' && navigator.vibrate) {
                        navigator.vibrate(40);
                      }
                      onFloorPass?.();
                    }}
                    className={`w-full py-4 rounded-xl font-black text-base flex items-center justify-center gap-2 transition ${
                      isMyTurn
                        ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-600/30 cursor-pointer'
                        : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    <SkipForward className="w-5 h-5" />
                    {isMyTurn
                      ? `YOUR TURN — PASS (-${fl.settings.passPenaltySec}s Penalty)`
                      : 'Opponent Turn — Wait'}
                  </button>
                ) : (
                  <div className="rounded-xl border border-slate-800 bg-[#07101C] p-4 text-center text-xs text-slate-400">
                    Watching live duel: {duel.playerAName} vs {duel.playerBName} in {duel.categoryTitle}
                  </div>
                )}
              </>
            )}
          </div>
        )}

        <div className="flex justify-center pt-2">
          <button
            type="button"
            onClick={onLeaveSession}
            className="flex items-center gap-2 rounded-lg border border-slate-800 px-4 py-2 text-xs font-medium text-slate-400 hover:bg-slate-900 hover:text-white transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" />
            Leave Game Room
          </button>
        </div>
      </div>
    );
  }

  // Dedicated Millionaire Hot Seat & Audience Phone View (Midnight Indigo + Silver-Blue + Amber Gold)
  if (isMillionaire && session.millionaire && session.phase === 'millionaire_hot_seat') {
    const m = session.millionaire;
    const isHotSeat = m.hotSeatPlayerId === playerId;
    const hotPlayer = session.players.find((p) => p.id === m.hotSeatPlayerId);
    const q = m.activeQuestion;
    const playingFor = m.ladder[m.currentQuestionIndex] || 0;
    const alreadyVoted = m.audiencePoll?.votedPlayerIds.includes(playerId) || false;

    return (
      <div className="mx-auto max-w-lg px-4 py-6 space-y-5">
        <div className="rounded-xl border-2 border-indigo-500/50 bg-gradient-to-r from-[#0E1A5C] to-[#050826] p-5 flex items-center justify-between gap-4 shadow-lg">
          <div className="min-w-0">
            <p className="text-xs font-bold text-amber-400">
              PIN {session.pin} · {isHotSeat ? 'HOT SEAT CONTESTANT' : 'STUDIO AUDIENCE'}
            </p>
            <h2 className="font-display text-xl font-bold text-white truncate">
              {me?.name || 'Contestant'}
            </h2>
          </div>
          <div className="text-right shrink-0">
            <p className="text-[11px] font-medium text-indigo-200/70">YOUR BEST</p>
            <p className="font-mono-num text-2xl font-extrabold text-amber-300">
              {formatPeso(me?.score || 0)}
            </p>
          </div>
        </div>

        {m.fastestFingerOpen ? (
          <div className="space-y-4">
            <div className="rounded-xl border border-indigo-500/40 bg-[#0A1344] p-4 text-center">
              <p className="font-display text-lg font-bold text-amber-300">
                Fastest Finger Race Active!
              </p>
              <p className="text-xs text-indigo-100/80 mt-1">
                First tap wins the Hot Seat on stage!
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                if (typeof navigator !== 'undefined' && navigator.vibrate) {
                  navigator.vibrate(65);
                }
                onBuzz();
              }}
              className="w-full min-h-[210px] rounded-2xl border-4 border-amber-300 bg-gradient-to-b from-amber-400 to-amber-500 text-slate-950 shadow-2xl shadow-amber-500/30 flex flex-col items-center justify-center gap-3 font-display text-3xl font-black tracking-wide transition-transform active:scale-95 cursor-pointer"
            >
              <Bell className="h-14 w-14 animate-bounce" />
              <span>FASTEST FINGER!</span>
            </button>
          </div>
        ) : isHotSeat && q ? (
          <div className="space-y-4">
            <div className="rounded-xl border border-indigo-500/60 bg-[#0E1A5C] p-4 flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase text-amber-300 flex items-center gap-1">
                  <Crown className="h-3.5 w-3.5" />
                  Q{m.currentQuestionIndex + 1} · For {formatPeso(playingFor)}
                </p>
                <p className="text-xs text-indigo-100 mt-0.5">
                  Banked: <span className="font-mono-num font-bold text-emerald-300">{formatPeso(m.currentWinnings)}</span> · Safe Haven: <span className="font-mono-num font-bold text-white">{formatPeso(m.guaranteedWinnings)}</span>
                </p>
              </div>
              <CountdownBadge timerEndsAt={m.questionTimerEndsAt || m.phoneFriendEndsAt} playTicks />
            </div>

            <div className="rounded-xl border-2 border-indigo-400/50 bg-[#050826] p-5 text-center">
              <p className="font-display text-lg font-bold text-white leading-snug">
                {q.question}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                disabled={m.lifelines.fiftyFiftyUsed || m.lockedOptionIndex !== null || m.resultRevealed}
                onClick={() => onMillionaireUseLifeline?.('fifty_fifty')}
                className={`rounded-lg border px-2 py-2.5 text-xs font-bold flex items-center justify-center gap-1.5 ${
                  m.lifelines.fiftyFiftyUsed
                    ? 'border-indigo-950 bg-[#050826]/60 text-indigo-700 line-through'
                    : 'border-indigo-400/60 bg-[#0E1A5C] text-amber-300 disabled:opacity-40'
                }`}
              >
                <Split className="h-3.5 w-3.5" />
                50:50
              </button>
              <button
                type="button"
                disabled={m.lifelines.phoneFriendUsed || m.lockedOptionIndex !== null || m.resultRevealed}
                onClick={() => onMillionaireUseLifeline?.('phone_friend')}
                className={`rounded-lg border px-2 py-2.5 text-xs font-bold flex items-center justify-center gap-1.5 ${
                  m.lifelines.phoneFriendUsed
                    ? 'border-indigo-950 bg-[#050826]/60 text-indigo-700 line-through'
                    : 'border-indigo-400/60 bg-[#0E1A5C] text-amber-300 disabled:opacity-40'
                }`}
              >
                <PhoneCall className="h-3.5 w-3.5" />
                Phone
              </button>
              <button
                type="button"
                disabled={m.lifelines.askAudienceUsed || m.lockedOptionIndex !== null || m.resultRevealed}
                onClick={() => onMillionaireUseLifeline?.('ask_audience')}
                className={`rounded-lg border px-2 py-2.5 text-xs font-bold flex items-center justify-center gap-1.5 ${
                  m.lifelines.askAudienceUsed
                    ? 'border-indigo-950 bg-[#050826]/60 text-indigo-700 line-through'
                    : 'border-indigo-400/60 bg-[#0E1A5C] text-amber-300 disabled:opacity-40'
                }`}
              >
                <BarChart3 className="h-3.5 w-3.5" />
                Audience
              </button>
            </div>

            <div className="space-y-2.5">
              {q.options.map((opt, idx) => {
                const eliminated = q.eliminatedIndices.includes(idx);
                const isLocked = m.lockedOptionIndex === idx;
                const isCorrect = m.resultRevealed && q.correctIndex === idx;
                const isWrong = m.resultRevealed && isLocked && q.correctIndex !== null && q.correctIndex !== idx;

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={eliminated || m.resultRevealed}
                    onClick={() => {
                      if (typeof navigator !== 'undefined' && navigator.vibrate) {
                        navigator.vibrate(40);
                      }
                      onMillionaireLockAnswer?.(idx);
                    }}
                    className={`w-full rounded-xl border-2 px-4 py-3.5 text-left flex items-center justify-between gap-3 transition-all ${
                      eliminated
                        ? 'border-indigo-950 bg-[#050826] text-indigo-800 opacity-40'
                        : isCorrect
                          ? 'border-emerald-400 bg-emerald-500/25 text-white'
                          : isWrong
                            ? 'border-rose-500 bg-rose-500/25 text-rose-100'
                            : isLocked
                              ? 'border-amber-400 bg-amber-500/25 text-amber-100'
                              : 'border-indigo-500/70 bg-[#0A1344] text-white active:scale-[0.99]'
                    }`}
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <span className="font-mono-num font-extrabold text-amber-400">
                        {OPTION_LETTERS[idx]}:
                      </span>
                      <span className="text-sm font-semibold break-words">
                        {eliminated ? '— Eliminated —' : opt}
                      </span>
                    </span>
                    {isLocked && !m.resultRevealed && (
                      <Lock className="h-4 w-4 text-amber-300 shrink-0" />
                    )}
                    {isCorrect && <CheckCircle2 className="h-5 w-5 text-emerald-300 shrink-0" />}
                    {isWrong && <XCircle className="h-5 w-5 text-rose-300 shrink-0" />}
                  </button>
                );
              })}
            </div>

            {!m.resultRevealed && m.lockedOptionIndex === null && (
              <button
                type="button"
                onClick={() => onMillionaireWalkAway?.()}
                className="w-full flex items-center justify-center gap-2 rounded-xl border border-amber-400/50 bg-amber-400/10 py-3 text-sm font-bold text-amber-300 hover:bg-amber-400/20"
              >
                <DoorOpen className="h-4 w-4" />
                Walk Away with {formatPeso(m.currentWinnings)}
              </button>
            )}

            {m.lockedOptionIndex !== null && !m.resultRevealed && (
              <p className="text-center text-xs font-semibold text-amber-300">
                Final Answer {OPTION_LETTERS[m.lockedOptionIndex]} locked! Waiting for host reveal...
              </p>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="rounded-xl border border-indigo-500/40 bg-[#0A1344] p-5 text-center space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-amber-400">
                On Stage Now · Question {m.currentQuestionIndex + 1} ({formatPeso(playingFor)})
              </p>
              <p className="font-display text-lg font-bold text-white">
                {hotPlayer ? `${hotPlayer.name} is in the Hot Seat` : 'Waiting for Host to pick Hot Seat player'}
              </p>
              {q && <p className="text-sm text-indigo-100/80 pt-1">{q.question}</p>}
            </div>

            {m.audiencePoll?.open && q ? (
              <div className="rounded-xl border-2 border-amber-400/60 bg-[#0E1A5C] p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-display text-sm font-bold text-amber-300 flex items-center gap-2">
                    <BarChart3 className="h-4 w-4" />
                    Ask the Audience — Cast Your Vote!
                  </p>
                  <CountdownBadge timerEndsAt={m.audiencePoll.endsAt} />
                </div>

                {alreadyVoted ? (
                  <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4 text-center text-sm font-semibold text-emerald-300">
                    Vote recorded! Watch the projector for live poll results.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {q.options.map((opt, idx) => {
                      const eliminated = q.eliminatedIndices.includes(idx);
                      if (eliminated) return null;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => onMillionaireAudienceVote?.(idx)}
                          className="w-full rounded-lg border border-indigo-400/60 bg-[#050826] px-4 py-3 text-left text-sm font-semibold text-white hover:border-amber-400 hover:bg-[#0E1A5C] flex items-center gap-3"
                        >
                          <span className="font-mono-num font-bold text-amber-400">
                            {OPTION_LETTERS[idx]}:
                          </span>
                          <span>{opt}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-xl border border-indigo-900 bg-[#050826] p-6 text-center text-xs text-indigo-200/70">
                Watch the main screen! Your phone will unlock for Fastest Finger buzzers or Ask the Audience votes.
              </div>
            )}
          </div>
        )}

        <div className="flex justify-center pt-2">
          <button
            type="button"
            onClick={onLeaveSession}
            className="flex items-center gap-2 rounded-lg border border-indigo-800 px-4 py-2 text-xs font-medium text-indigo-200 hover:bg-[#0E1A5C] hover:text-white transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" />
            Leave Game Room
          </button>
        </div>
      </div>
    );
  }

  // Jeopardy, Lobby, & Game Over Phone View
  let buzzerEnabled = false;
  let buzzerStatusText = 'Waiting for the host to start the show...';
  let activePrompt = '';
  let timerEndsAt: number | null = null;

  if (session.phase === 'lobby') {
    buzzerStatusText = 'You are in the studio lobby. Watch the main screen!';
  } else if (session.phase === 'game_over') {
    buzzerStatusText = 'Show complete! Check the final standings below.';
  } else if (isJeopardy && session.jeopardy) {
    const j = session.jeopardy;
    timerEndsAt = j.timerEndsAt;
    if (j.activeClue) {
      activePrompt = j.activeClue.clue;
      const alreadyTried = j.attemptedPlayerIds.includes(playerId);
      if (j.activeRespondentId === playerId) {
        buzzerStatusText = 'YOU BUZZED IN FIRST! Speak your answer aloud!';
      } else if (j.activeRespondentId) {
        const other = session.players.find((p) => p.id === j.activeRespondentId);
        buzzerStatusText = `${other?.name || 'Another contestant'} buzzed in first.`;
      } else if (alreadyTried) {
        buzzerStatusText = 'You already attempted this clue.';
      } else if (j.buzzerOpen) {
        buzzerEnabled = true;
        buzzerStatusText = j.stealWindowOpen
          ? 'STEAL WINDOW OPEN — TAP TO BUZZ!'
          : 'BUZZER OPEN — TAP NOW!';
      } else {
        buzzerStatusText = 'Buzzer locked.';
      }
    } else {
      buzzerStatusText = 'Host is selecting the next category clue...';
    }
  }

  const handleBuzzClick = () => {
    if (!buzzerEnabled) return;
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(65);
    }
    onBuzz();
  };

  const myScore =
    isJeopardy || isMillionaire || isTheFloor
      ? me?.score || 0
      : me?.team
        ? session.teamScores[me.team]
        : 0;

  const formatScoreDisplay = (val: number) =>
    isFamilyFeud ? formatPoints(val) : formatPeso(val);

  const headerClasses = isJeopardy
    ? 'rounded-xl border-2 border-[#FFCC00]/60 bg-gradient-to-r from-[#060CE9] to-[#0A1D6E] p-5 flex items-center justify-between gap-4 shadow-lg'
    : isFamilyFeud
      ? 'rounded-xl border-2 border-orange-500/70 bg-gradient-to-r from-[#0C1E4A] to-[#081436] p-5 flex items-center justify-between gap-4 shadow-lg'
      : isMillionaire
        ? 'rounded-xl border-2 border-indigo-500/60 bg-gradient-to-r from-[#0E1A5C] to-[#050826] p-5 flex items-center justify-between gap-4 shadow-lg'
        : isTheFloor
          ? 'rounded-xl border border-cyan-500/50 bg-[#07101C] p-5 flex items-center justify-between gap-4'
          : 'rounded-xl border border-slate-800 bg-slate-900 p-5 flex items-center justify-between gap-4';

  const cardClasses = isJeopardy
    ? 'rounded-xl border-2 border-blue-500/60 bg-[#060CE9]/90 p-5 text-center space-y-3 shadow-xl'
    : isFamilyFeud
      ? 'rounded-xl border-2 border-orange-500/50 bg-[#0A1940] p-5 text-center space-y-3'
      : 'rounded-xl border border-slate-800 bg-slate-900/80 p-5 text-center space-y-3';

  return (
    <div className="mx-auto max-w-lg px-4 py-6 space-y-6">
      {/* Player Header Card */}
      <div className={headerClasses}>
        <div className="min-w-0">
          <p className="text-xs font-semibold text-amber-300">
            PIN {session.pin}
            {me?.team ? ` · ${session.teamNames[me.team]}` : ''}
          </p>
          <h2 className="font-display text-xl font-bold text-white truncate">
            {me?.name || 'Contestant'}
          </h2>
        </div>
        <div className="text-right shrink-0">
          <p className="text-[11px] font-medium text-blue-100/70">
            {isFamilyFeud ? 'TEAM SCORE' : 'YOUR SCORE'}
          </p>
          <p className="font-mono-num text-2xl font-extrabold text-[#FFCC00]">
            {formatScoreDisplay(myScore)}
          </p>
        </div>
      </div>

      {/* Live Prompt & Timer */}
      <div className={cardClasses}>
        <div className="flex justify-center">
          <CountdownBadge timerEndsAt={timerEndsAt} />
        </div>
        {activePrompt && (
          <p className="font-display text-lg font-bold text-white leading-snug">
            {activePrompt}
          </p>
        )}
        <p
          className={`text-sm font-semibold ${
            buzzerEnabled ? 'text-[#FFCC00]' : 'text-amber-300'
          }`}
        >
          {buzzerStatusText}
        </p>
      </div>

      {/* Tactile Buzzer Button */}
      {session.phase !== 'game_over' ? (
        <button
          type="button"
          disabled={!buzzerEnabled}
          onClick={handleBuzzClick}
          className={`w-full min-h-[210px] rounded-2xl border-4 flex flex-col items-center justify-center gap-3 font-display text-3xl font-black tracking-wide transition-transform active:scale-95 ${
            buzzerEnabled
              ? isJeopardy
                ? 'border-[#FFCC00] bg-gradient-to-b from-[#FFCC00] to-amber-500 text-slate-950 shadow-2xl shadow-amber-400/30 cursor-pointer'
                : 'border-amber-300 bg-gradient-to-b from-emerald-500 to-emerald-600 text-slate-950 shadow-2xl shadow-emerald-500/30 cursor-pointer'
              : isJeopardy
                ? 'border-blue-800 bg-[#0A1D6E] text-blue-300/40 cursor-not-allowed'
                : 'border-slate-800 bg-slate-900 text-slate-600 cursor-not-allowed'
          }`}
        >
          <Bell className={`h-14 w-14 ${buzzerEnabled ? 'animate-bounce' : ''}`} />
          <span>{buzzerEnabled ? 'BUZZ!' : 'LOCKED'}</span>
        </button>
      ) : (
        <div className="rounded-xl border border-amber-400/40 bg-amber-400/10 p-6 text-center space-y-2">
          <Trophy className="mx-auto h-10 w-10 text-amber-400" />
          <p className="font-display text-xl font-bold text-white">Thanks for Playing!</p>
          <p className="font-mono-num text-lg font-bold text-amber-300">
            Final Score: {formatScoreDisplay(myScore)}
          </p>
        </div>
      )}

      <div className="flex justify-center pt-2">
        <button
          type="button"
          onClick={onLeaveSession}
          className="flex items-center gap-2 rounded-lg border border-slate-800 px-4 py-2 text-xs font-medium text-slate-400 hover:bg-slate-900 hover:text-white transition-colors"
        >
          <LogOut className="h-3.5 w-3.5" />
          Leave Game Room
        </button>
      </div>
    </div>
  );
};
