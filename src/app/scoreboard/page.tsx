"use client";
import React, { useState } from "react";
import { useRace, formatElapsed } from "../../lib/raceStore";

export default function ScoreboardPage() {
  const { getLeaderboard, exportCSV } = useRace();
  const data = getLeaderboard();
  const [displayMode, setDisplayMode] = useState(false);

  const download = () => {
    const csv = exportCSV();
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'orienteering-results.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className={`space-y-6 w-full ${displayMode ? 'scoreboard-display' : ''}`}>
      <div className="flex flex-wrap items-center gap-3 justify-between">
        <h1 className="text-2xl font-extrabold tracking-tight flex items-center gap-2">
          <span className="bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">Scoreboard</span>
        </h1>
        <div className="flex gap-2">
          <button onClick={() => setDisplayMode(m=>!m)} className="px-3 py-2 rounded border border-white/15 bg-black/30 dark:bg-white/10 text-xs font-semibold tracking-wide uppercase hover:brightness-110">
            {displayMode ? 'Normal Mode' : 'Display Mode'}
          </button>
          <button onClick={() => {
            const body = document.body; const kiosk = body.classList.toggle('kiosk');
            if (kiosk) localStorage.setItem('kioskMode','1'); else localStorage.removeItem('kioskMode');
          }} className="px-3 py-2 rounded border border-blue-400/40 bg-blue-500/20 text-xs font-semibold tracking-wide uppercase hover:brightness-110">
            Kiosk
          </button>
          <button onClick={download} className="px-4 py-2 rounded bg-blue-600 hover:brightness-110 text-white text-sm font-medium shadow">CSV</button>
        </div>
      </div>
      <div className="scoreboard-wrapper overflow-y-auto pr-1">
        <table className="scoreboard-table">
          <thead>
            <tr>
              <th style={{width:'70px'}} className="text-right">Rank</th>
              <th className="text-left">Team</th>
              <th className="text-left">Members</th>
              <th className="text-left">Start</th>
              <th className="text-left">Finish</th>
              <th className="text-left">Elapsed</th>
              <th className="text-left">Status</th>
            </tr>
          </thead>
          <tbody>
            {data.map((t,i) => {
              const cls = i===0 ? 'scoreboard-top1' : i===1 ? 'scoreboard-top2' : i===2 ? 'scoreboard-top3' : '';
              return (
                <tr key={t.id} className={`scoreboard-row ${cls}`}>
                  <td className="scoreboard-rank pr-4">{i+1}</td>
                  <td className="scoreboard-team">{t.name}</td>
                  <td className="truncate" title={t.members.join(', ')} style={{maxWidth:'28ch'}}>{t.members.join(', ')}</td>
                  <td className="scoreboard-time" style={{fontSize:'clamp(.7rem,1vw,1.1rem)'}}>{t.startTime ? new Date(t.startTime).toLocaleTimeString() : ''}</td>
                  <td className="scoreboard-time" style={{fontSize:'clamp(.7rem,1vw,1.1rem)'}}>{t.endTime ? new Date(t.endTime).toLocaleTimeString() : ''}</td>
                  <td className="scoreboard-time">{formatElapsed(t.elapsedMs)}</td>
                  <td className="scoreboard-status">{t.status}</td>
                </tr>
              );
            })}
            {data.length === 0 && <tr><td colSpan={7} style={{padding:'2rem', textAlign:'center', fontSize:'0.75rem', opacity:.6}}>No data</td></tr>}
          </tbody>
        </table>
      </div>
      <p className="text-[10px] opacity-60">Sorted: finished (fastest first) → running → pending. Display Mode enlarges typography for projection.</p>
    </div>
  );
}
