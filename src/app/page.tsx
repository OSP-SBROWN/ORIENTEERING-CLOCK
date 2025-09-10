export default function Home() {
  return (
  <main className="space-y-6 w-full min-h-[calc(100vh-140px)]">
      <h1 className="text-2xl font-semibold">Orienteering Clock</h1>
      <p className="max-w-prose text-sm leading-relaxed">
        Manage start and finish timing for a small orienteering event. All data is stored locally in your browser so you can refresh safely.
      </p>
      <div className="grid gap-3 sm:grid-cols-3">
        <a href="/setup" className="rounded border p-4 hover:bg-black/5 dark:hover:bg-white/10 transition text-sm">
          <h2 className="font-medium mb-1">1. Setup</h2>
          Add team names & members.
        </a>
        <a href="/clock" className="rounded border p-4 hover:bg-black/5 dark:hover:bg-white/10 transition text-sm">
          <h2 className="font-medium mb-1">2. Clock</h2>
          Start / stop & live leaderboard.
        </a>
        <a href="/scoreboard" className="rounded border p-4 hover:bg-black/5 dark:hover:bg-white/10 transition text-sm">
          <h2 className="font-medium mb-1">3. Scoreboard</h2>
          View & export results.
        </a>
      </div>
      <p className="text-xs text-gray-500">Tip: Use a second screen with the Scoreboard page for public display.</p>
    </main>
  );
}
