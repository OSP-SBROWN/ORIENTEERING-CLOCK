"use client";
import React, { createContext, useContext, useEffect, useRef, useState } from "react";

export interface Team {
  id: string;
  name: string;
  members: string[];
  startTime?: number; // epoch ms
  endTime?: number;   // epoch ms
}

export interface RaceState {
  teams: Team[];
  createdAt: number;
  lastUpdated: number;
}

const STORAGE_KEY = "orienteeringClockState";

function loadInitial(): RaceState {
  if (typeof window === "undefined") return { teams: [], createdAt: Date.now(), lastUpdated: Date.now() };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { teams: [], createdAt: Date.now(), lastUpdated: Date.now() };
    const parsed = JSON.parse(raw) as RaceState;
    if (!Array.isArray(parsed.teams)) throw new Error("Bad data");
    return parsed;
  } catch {
    return { teams: [], createdAt: Date.now(), lastUpdated: Date.now() };
  }
}

interface RaceContextShape {
  state: RaceState;
  addTeam: (team: Omit<Team, "id">) => void;
  updateTeam: (id: string, patch: Partial<Omit<Team, "id">>) => void;
  deleteTeam: (id: string) => void;
  startTeam: (id: string) => void;
  stopTeam: (id: string) => void;
  resetTimes: () => void; // keep teams
  fullReset: () => void; // remove teams
  exportCSV: () => string;
  getLeaderboard: () => TeamWithDerived[];
}

const RaceContext = createContext<RaceContextShape | undefined>(undefined);

export interface TeamWithDerived extends Team {
  elapsedMs?: number; // now - start if running, or end - start
  status: "pending" | "running" | "finished";
}

function derive(team: Team): TeamWithDerived {
  if (!team.startTime) return { ...team, status: "pending" };
  if (!team.endTime) return { ...team, status: "running", elapsedMs: Date.now() - team.startTime };
  return { ...team, status: "finished", elapsedMs: team.endTime - team.startTime };
}

export const RaceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<RaceState>(() => loadInitial());
  const saveRef = useRef<NodeJS.Timeout | null>(null);
  const channelRef = useRef<BroadcastChannel | null>(null);
  const updatingFromExternalRef = useRef(false);

  // Persist with debounce
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (saveRef.current) clearTimeout(saveRef.current as any);
    saveRef.current = setTimeout(() => {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
      // Broadcast to other tabs if this change originated locally
      try {
        if (!updatingFromExternalRef.current) {
          channelRef.current?.postMessage({ type: 'STATE', payload: state });
        }
      } catch {}
    }, 120);
  }, [state]);

  // Heartbeat to update live elapsed times every second
  const [, forceTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => forceTick(v => v + 1), 1000);
    return () => clearInterval(id);
  }, []);

  // Setup cross-tab sync (BroadcastChannel + storage event fallback)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    // BroadcastChannel
    if ('BroadcastChannel' in window) {
      const ch = new BroadcastChannel('orienteeringClockChannel');
      channelRef.current = ch;
      ch.onmessage = (ev) => {
        if (!ev?.data || ev.data.type !== 'STATE') return;
        const incoming = ev.data.payload as RaceState;
        if (!incoming || typeof incoming !== 'object') return;
        if (incoming.lastUpdated > state.lastUpdated) {
          updatingFromExternalRef.current = true;
            setState(incoming);
          // small timeout to clear flag
          setTimeout(() => { updatingFromExternalRef.current = false; }, 50);
        }
      };
    }
    // Storage event fallback
    const onStorage = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEY || !e.newValue) return;
      try {
        const incoming = JSON.parse(e.newValue) as RaceState;
        if (incoming.lastUpdated > state.lastUpdated) {
          updatingFromExternalRef.current = true;
          setState(incoming);
          setTimeout(() => { updatingFromExternalRef.current = false; }, 50);
        }
      } catch {}
    };
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener('storage', onStorage);
      channelRef.current?.close();
    };
  }, [state.lastUpdated]);

  const touch = (updater: (prev: RaceState) => RaceState) => {
    setState(prev => updater({ ...prev, lastUpdated: Date.now() }));
  };

  const addTeam = (team: Omit<Team, "id">) => touch(prev => ({ ...prev, teams: [...prev.teams, { ...team, id: crypto.randomUUID() }] }));
  const updateTeam = (id: string, patch: Partial<Omit<Team, "id">>) => touch(prev => ({ ...prev, teams: prev.teams.map(t => t.id === id ? { ...t, ...patch } : t) }));
  const deleteTeam = (id: string) => touch(prev => ({ ...prev, teams: prev.teams.filter(t => t.id !== id) }));
  const startTeam = (id: string) => touch(prev => ({ ...prev, teams: prev.teams.map(t => t.id === id ? { ...t, startTime: t.startTime ?? Date.now(), endTime: undefined } : t) }));
  const stopTeam = (id: string) => touch(prev => ({ ...prev, teams: prev.teams.map(t => t.id === id ? { ...t, endTime: t.startTime ? (t.endTime ?? Date.now()) : undefined } : t) }));
  const resetTimes = () => touch(prev => ({ ...prev, teams: prev.teams.map(t => ({ ...t, startTime: undefined, endTime: undefined })) }));
  const fullReset = () => setState({ teams: [], createdAt: Date.now(), lastUpdated: Date.now() });

  const getLeaderboard = () => {
    return state.teams
      .map(derive)
      .sort((a, b) => {
        // Finished first by elapsed time, then running, then pending.
        const order = (tt: TeamWithDerived) => tt.status === "finished" ? 0 : tt.status === "running" ? 1 : 2;
        const oa = order(a), ob = order(b);
        if (oa !== ob) return oa - ob;
        const ea = a.elapsedMs ?? Number.MAX_SAFE_INTEGER;
        const eb = b.elapsedMs ?? Number.MAX_SAFE_INTEGER;
        return ea - eb;
      });
  };

  const exportCSV = () => {
  const header = ["Team Name","Members","Start ISO","Finish ISO","Elapsed ms","Elapsed (mm:ss:cc)"];
    const rows = state.teams.map(t => {
      const d = derive(t);
      const fmtISO = (ms?: number) => ms ? new Date(ms).toISOString() : "";
      return [
        t.name,
        t.members.join(";"),
        fmtISO(t.startTime),
        fmtISO(t.endTime),
        d.elapsedMs?.toString() ?? "",
        d.elapsedMs !== undefined ? formatElapsed(d.elapsedMs) : ""
      ];
    });
    return [header, ...rows].map(r => r.map(cell => `"${cell.replace(/"/g,'""')}"`).join(",")).join("\n");
  };

  return (
    <RaceContext.Provider value={{ state, addTeam, updateTeam, deleteTeam, startTeam, stopTeam, resetTimes, fullReset, exportCSV, getLeaderboard }}>
      {children}
    </RaceContext.Provider>
  );
};

export function useRace() {
  const ctx = useContext(RaceContext);
  if (!ctx) throw new Error("useRace must be inside RaceProvider");
  return ctx;
}

export function formatElapsed(ms?: number) {
  // Format: mm:ss:cc (centiseconds). If hours present -> h:mm:ss:cc
  if (ms === undefined) return "--:--:--";
  const totalMs = Math.max(0, ms);
  const totalSeconds = Math.floor(totalMs / 1000);
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  const centi = Math.floor((totalMs % 1000) / 10); // 0..99
  const pad2 = (n: number) => n.toString().padStart(2, "0");
  const base = `${pad2(m)}:${pad2(s)}:${pad2(centi)}`;
  return h > 0 ? `${h}:${base}` : base;
}
