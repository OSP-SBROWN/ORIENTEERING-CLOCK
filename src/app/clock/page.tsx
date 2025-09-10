"use client";
import React, { useEffect, useState } from "react";
import { useRace, formatElapsed } from "../../lib/raceStore";
import { Leaderboard } from "../../components/Leaderboard";

export default function ClockPage() {
  const { state, startTeam, stopTeam, resetTimes } = useRace();
  // higher frequency update for millisecond display
  const [, force] = useState(0);
  useEffect(() => {
    const id = setInterval(() => force(v => v + 1), 30); // ~33 FPS for smooth centisecond roll
    return () => clearInterval(id);
  }, []);
  return (
    <div className="flex gap-6 full-height-area w-full">
      <div className="flex-1 flex flex-col w-full">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-semibold tracking-tight">Event Clock</h1>
          <button onClick={() => resetTimes()} className="px-3 py-1.5 rounded bg-yellow-600 text-xs font-semibold text-white hover:brightness-110" title="Clear all start/finish times">Reset Times</button>
        </div>
  <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 3xl:grid-cols-5 auto-rows-fr pb-8 w-full">
          {state.teams.map(t => {
            const running = !!t.startTime && !t.endTime;
            const finished = !!t.startTime && !!t.endTime;
            const elapsed = t.startTime ? (t.endTime ?? Date.now()) - t.startTime : undefined;
            return (
              <div key={t.id} className={`card flex flex-col gap-4 ${finished ? 'opacity-80' : ''}`} style={{minHeight:'340px'}}>
                <div className="flex-1 flex flex-col gap-2">
                  <div>
                    <h2 className="font-semibold text-lg leading-tight truncate" title={t.name}>{t.name}</h2>
                    {t.members.length > 0 && <p className="text-[11px] text-gray-500 leading-snug line-clamp-2" title={t.members.join(', ')}>{t.members.join(', ')}</p>}
                  </div>
                  <div className="timer-text select-none mt-auto">{formatElapsed(elapsed)}</div>
                </div>
                <div className="flex flex-col gap-3 mt-auto">
                  <button
                    onClick={() => startTeam(t.id)}
                    disabled={!!t.startTime}
                    className="big-btn btn-start w-full"
                    style={{minHeight:'72px'}}
                  >Start</button>
                  <button
                    onClick={() => stopTeam(t.id)}
                    disabled={!running}
                    className="big-btn btn-stop w-full"
                    style={{minHeight:'72px'}}
                  >Stop</button>
                </div>
              </div>
            );
          })}
          {state.teams.length === 0 && <p className="text-xs text-gray-400">No teams. Add them on the Setup page.</p>}
        </div>
      </div>
      <div className="hidden lg:block"><Leaderboard /></div>
    </div>
  );
}
