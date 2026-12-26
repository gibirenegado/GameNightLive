import React, { useState } from 'react';
import { Download, FileSpreadsheet, FileText, Trash2, Trophy } from 'lucide-react';
import type { MatchHistoryRecord } from '../types';
import { formatPeso, formatPoints } from '../utils/format';
import { exportHistoryToExcel, exportHistoryToPdf } from '../utils/export';

interface HistoryViewProps {
  history: MatchHistoryRecord[];
  loading: boolean;
  onRequestResetHistory: () => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  history,
  loading,
  onRequestResetHistory,
}) => {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-800/80 pb-6">
        <div className="space-y-1">
          <h1 className="font-display text-3xl font-bold text-white">Match History</h1>
          <p className="text-sm text-slate-400">
            Completed broadcasts recorded with final Philippine Peso (₱) standings.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={history.length === 0}
            onClick={() => exportHistoryToExcel(history)}
            className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-emerald-300 hover:bg-slate-800 disabled:opacity-40 transition-colors whitespace-nowrap"
          >
            <FileSpreadsheet className="h-4 w-4" />
            Export Excel (.xlsx)
          </button>
          <button
            type="button"
            disabled={history.length === 0}
            onClick={() => exportHistoryToPdf(history)}
            className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-amber-300 hover:bg-slate-800 disabled:opacity-40 transition-colors whitespace-nowrap"
          >
            <FileText className="h-4 w-4" />
            Export PDF
          </button>
          <button
            type="button"
            disabled={history.length === 0}
            onClick={onRequestResetHistory}
            className="flex items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3.5 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/20 disabled:opacity-40 transition-colors whitespace-nowrap"
          >
            <Trash2 className="h-4 w-4" />
            Reset History
          </button>
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-20 animate-pulse rounded-xl border border-slate-800 bg-slate-900/60"
            />
          ))}
        </div>
      ) : history.length === 0 ? (
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-12 text-center space-y-2">
          <Download className="mx-auto h-8 w-8 text-slate-500" />
          <p className="text-base font-medium text-slate-300">No completed matches yet.</p>
          <p className="text-sm text-slate-500">
            Finish a live game show session to record standings here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {history.map((rec) => {
            const isExpanded = expandedId === rec.id;
            return (
              <div
                key={rec.id}
                className="rounded-xl border border-slate-800 bg-slate-900/90 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setExpandedId(isExpanded ? null : rec.id)}
                  className="w-full px-5 py-4 flex flex-wrap items-center justify-between gap-4 text-left hover:bg-slate-800/40 transition-colors"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                      <span className="font-semibold text-amber-300">
                        {rec.mode === 'jeopardy'
                          ? 'Jeopardy'
                          : rec.mode === 'family_feud'
                            ? 'Family Feud'
                            : rec.mode === 'millionaire'
                              ? 'Who Wants to Be a Millionaire'
                              : rec.mode === 'bingo'
                                ? 'Bingo'
                                : rec.mode === 'deal_or_no_deal'
                                  ? 'Deal or No Deal'
                                  : rec.mode === 'smarter_5th_grader'
                                    ? 'Are You Smarter Than a 5th Grader?'
                                    : rec.mode === 'mafia_werewolf'
                                      ? 'Mafia & Werewolf'
                                      : rec.mode === 'scattergories'
                                        ? 'Scattergories'
                                        : 'The Floor'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-num">PIN {rec.pin}</span>
                      <span aria-hidden="true">·</span>
                      <span>{new Date(rec.completedAt).toLocaleString()}</span>
                    </div>
                    <h3 className="font-display text-lg font-bold text-white">
                      {rec.gameTitle}
                    </h3>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-xs text-slate-400 flex items-center justify-end gap-1">
                        <Trophy className="h-3.5 w-3.5 text-amber-400" />
                        {rec.winnerName}
                      </p>
                      <p className="font-mono-num text-lg font-extrabold text-emerald-400">
                        {rec.mode === 'family_feud' ||
                        rec.mode === 'smarter_5th_grader' ||
                        rec.mode === 'mafia_werewolf' ||
                        rec.mode === 'scattergories'
                          ? formatPoints(rec.winnerScore)
                          : formatPeso(rec.winnerScore)}
                      </p>
                    </div>
                  </div>
                </button>

                {isExpanded && (
                  <div className="border-t border-slate-800 bg-slate-950/70 px-5 py-4">
                    <p className="text-xs font-semibold text-slate-400 mb-2.5">
                      Final Standings
                    </p>
                    {rec.standings.length === 0 ? (
                      <p className="text-xs text-slate-500">No individual scores recorded.</p>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                        {rec.standings.map((s) => (
                          <div
                            key={`${rec.id}_${s.rank}_${s.name}`}
                            className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs"
                          >
                            <span className="text-slate-200 font-medium truncate">
                              <span className="font-mono-num text-slate-500 mr-2">
                                #{s.rank}
                              </span>
                              {s.name}
                            </span>
                            <span className="font-mono-num font-bold text-amber-300 ml-2">
                              {rec.mode === 'family_feud' ||
                              rec.mode === 'smarter_5th_grader' ||
                              rec.mode === 'mafia_werewolf' ||
                              rec.mode === 'scattergories'
                                ? formatPoints(s.score)
                                : formatPeso(s.score)}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
