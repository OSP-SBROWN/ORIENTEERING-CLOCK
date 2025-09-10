"use client";
import React, { useState } from "react";
import { useRace } from "../../lib/raceStore";

export default function SetupPage() {
  const { state, addTeam, updateTeam, deleteTeam, fullReset } = useRace();
  const [name, setName] = useState("");
  const [members, setMembers] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addTeam({ name: name.trim(), members: members.split(/[,\n]/).map(s => s.trim()).filter(Boolean) });
    setName("");
    setMembers("");
  };

  return (
    <div className="space-y-10 w-full">
      <div className="w-full max-w-none">
        <h1 className="text-2xl font-semibold tracking-tight mb-4">Team Setup</h1>
        <form onSubmit={submit} className="grid gap-5 md:grid-cols-3 md:items-end bg-black/5 dark:bg-white/5 rounded-lg p-5 border border-black/10 dark:border-white/10">
          <label className="grid gap-1 md:col-span-1">
            <span className="text-xs font-medium uppercase tracking-wide text-gray-600 dark:text-gray-300">Team Name</span>
            <input value={name} onChange={e => setName(e.target.value)} className="px-3 py-2 rounded-md border border-black/15 dark:border-white/15 bg-white/70 dark:bg-black/40 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/60" placeholder="The Sprinters" />
          </label>
          <label className="grid gap-1 md:col-span-1">
            <span className="text-xs font-medium uppercase tracking-wide text-gray-600 dark:text-gray-300">Members</span>
            <textarea value={members} onChange={e => setMembers(e.target.value)} className="px-3 py-2 rounded-md border border-black/15 dark:border-white/15 bg-white/70 dark:bg-black/40 text-sm h-[76px] resize-none focus:outline-none focus:ring-2 focus:ring-blue-500/60" placeholder="Alice, Bob" />
          </label>
          <div className="flex gap-3 md:col-span-1">
            <button type="submit" className="flex-1 px-4 py-3 rounded-md bg-green-600 hover:brightness-110 text-white text-sm font-semibold shadow disabled:opacity-40 disabled:cursor-not-allowed" disabled={!name.trim()}>Add Team</button>
            <button type="button" onClick={() => fullReset()} className="px-4 py-3 rounded-md bg-red-700 hover:brightness-110 text-white text-xs font-semibold shadow" title="Delete all teams and times">Full Reset</button>
          </div>
        </form>
      </div>

  <div className="w-full">
        <h2 className="text-lg font-semibold mb-3 tracking-tight">Existing Teams</h2>
  <ul className="grid gap-5 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5">
          {state.teams.map(t => (
            <li key={t.id} className="card flex flex-col gap-3">
              <div className="flex items-start gap-2">
                <input
                  className="flex-1 px-2 py-1.5 rounded-md border border-black/15 dark:border-white/15 bg-white/80 dark:bg-black/40 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/60"
                  value={t.name}
                  onChange={e => updateTeam(t.id, { name: e.target.value })}
                />
                <button onClick={() => deleteTeam(t.id)} className="text-[10px] px-2 py-1 rounded-md bg-red-600 hover:brightness-110 text-white font-semibold">Delete</button>
              </div>
              <textarea
                className="px-2 py-1.5 rounded-md border border-black/15 dark:border-white/15 bg-white/80 dark:bg-black/40 text-[11px] h-24 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500/60"
                value={t.members.join("\n")}
                onChange={e => updateTeam(t.id, { members: e.target.value.split(/[,\n]/).map(s => s.trim()).filter(Boolean) })}
                placeholder="Members"
              />
            </li>
          ))}
          {state.teams.length === 0 && <li className="text-xs text-gray-500">No teams added yet.</li>}
        </ul>
      </div>
    </div>
  );
}
