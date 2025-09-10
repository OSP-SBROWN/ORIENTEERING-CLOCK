"use client";
import React from "react";
import { useRace, formatElapsed } from "../lib/raceStore";

export const Leaderboard: React.FC = () => {
  const { getLeaderboard } = useRace();
  const data = getLeaderboard();
  return (
    <div className="text-sm w-64 shrink-0 border-l border-black/10 dark:border-white/10 pl-4 overflow-y-auto max-h-[85vh] pt-1">
      <h2 className="font-semibold mb-3 tracking-tight">Leaderboard</h2>
      <ol className="space-y-1 pr-1">
        {data.map((t, idx) => (
          <li key={t.id} className="flex items-center justify-between gap-2 rounded px-2 py-1 hover:bg-black/5 dark:hover:bg-white/5 transition group">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-[10px] font-semibold opacity-70 w-4 text-right">{idx+1}</span>
              <span className="truncate" title={t.name}>{t.name}</span>
            </div>
            <span className="font-mono tabular-nums text-right min-w-16 text-xs tracking-tight">
              {t.status === 'pending' ? '—' : formatElapsed(t.elapsedMs)}
            </span>
          </li>
        ))}
        {data.length === 0 && <li className="text-xs text-gray-500">No teams yet</li>}
      </ol>
    </div>
  );
};
