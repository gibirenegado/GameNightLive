import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { MatchHistoryRecord } from '../types';
import { formatPeso, formatPoints } from './format';

export function exportHistoryToExcel(records: MatchHistoryRecord[]) {
  const summaryRows = records.map((rec) => ({
    Date: new Date(rec.completedAt).toLocaleString(),
    PIN: rec.pin,
    Game: rec.gameTitle,
    Mode:
      rec.mode === 'jeopardy'
        ? 'Jeopardy'
        : rec.mode === 'family_feud'
          ? 'Family Feud'
          : rec.mode === 'millionaire'
            ? 'Who Wants to Be a Millionaire'
            : rec.mode === 'bingo'
              ? 'Bingo'
              : rec.mode === 'deal_or_no_deal'
                ? 'Deal or No Deal'
                : 'The Floor',
    Winner: rec.winnerName,
    'Winning Score':
      rec.mode === 'family_feud' ? formatPoints(rec.winnerScore) : formatPeso(rec.winnerScore),
    Participants: rec.standings.length,
  }));

  const detailRows: Record<string, string | number>[] = [];
  records.forEach((rec) => {
    rec.standings.forEach((s) => {
      detailRows.push({
        Date: new Date(rec.completedAt).toLocaleString(),
        PIN: rec.pin,
        Game: rec.gameTitle,
        Mode:
          rec.mode === 'jeopardy'
            ? 'Jeopardy'
            : rec.mode === 'family_feud'
              ? 'Family Feud'
              : rec.mode === 'millionaire'
                ? 'Who Wants to Be a Millionaire'
                : rec.mode === 'bingo'
                  ? 'Bingo'
                  : rec.mode === 'deal_or_no_deal'
                    ? 'Deal or No Deal'
                    : 'The Floor',
        Rank: s.rank,
        Name: s.name,
        Team: s.team || '-',
        Score: rec.mode === 'family_feud' ? formatPoints(s.score) : formatPeso(s.score),
      });
    });
  });

  const wb = XLSX.utils.book_new();
  const wsSummary = XLSX.utils.json_to_sheet(summaryRows);
  const wsStandings = XLSX.utils.json_to_sheet(detailRows);
  XLSX.utils.book_append_sheet(wb, wsSummary, 'Match Summary');
  XLSX.utils.book_append_sheet(wb, wsStandings, 'Full Standings');
  XLSX.writeFile(wb, `gamenight_match_history_${new Date().toISOString().slice(0, 10)}.xlsx`);
}

export function exportHistoryToPdf(records: MatchHistoryRecord[]) {
  const doc = new jsPDF({ orientation: 'landscape' });
  doc.setFontSize(18);
  doc.text('Game Night Live — Match History Report', 14, 18);
  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text(`Generated ${new Date().toLocaleString()} · All amounts in Philippine Peso (PHP)`, 14, 25);

  autoTable(doc, {
    startY: 32,
    head: [['Date', 'PIN', 'Game Title', 'Mode', 'Winner', 'Winning Score', 'Top Standings']],
    body: records.map((rec) => [
      new Date(rec.completedAt).toLocaleString(),
      rec.pin,
      rec.gameTitle,
      rec.mode === 'jeopardy'
        ? 'Jeopardy'
        : rec.mode === 'family_feud'
          ? 'Family Feud'
          : rec.mode === 'millionaire'
            ? 'Who Wants to Be a Millionaire'
            : rec.mode === 'bingo'
              ? 'Bingo'
              : rec.mode === 'deal_or_no_deal'
                ? 'Deal or No Deal'
                : 'The Floor',
      rec.winnerName,
      rec.mode === 'family_feud' ? formatPoints(rec.winnerScore) : formatPeso(rec.winnerScore),
      rec.standings
        .slice(0, 3)
        .map(
          (s) =>
            `#${s.rank} ${s.name} (${
              rec.mode === 'family_feud' ? formatPoints(s.score) : formatPeso(s.score)
            })`
        )
        .join(' | '),
    ]),
    styles: { fontSize: 9, cellPadding: 3 },
    headStyles: { fillColor: [15, 23, 42], textColor: [251, 191, 36] },
  });

  doc.save(`gamenight_match_history_${new Date().toISOString().slice(0, 10)}.pdf`);
}
