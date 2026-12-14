'use client';

import React, { useEffect, useState } from 'react';
import type { LiveGame } from '@/lib/sportsApi';

interface SlipLeg {
  id: string;
  label: string;
  odds: number;
}

export default function HomePage() {
  const [sport, setSport] = useState<'nba' | 'tennis'>('nba');
  const [games, setGames] = useState<{ nba: LiveGame[]; tennis: LiveGame[]; source: string }>({
    nba: [],
    tennis: [],
    source: 'loading',
  });
  const [slip, setSlip] = useState<SlipLeg[]>([]);
  const [bankroll, setBankroll] = useState(10000);
  const [stake, setStake] = useState(250);

  useEffect(() => {
    fetch('/api/live')
      .then((r) => r.json())
      .then((d) => setGames(d))
      .catch(() => {});
  }, []);

  const activeGames = sport === 'nba' ? games.nba : games.tennis;
  const combinedOdds = slip.length ? slip.reduce((acc, l) => acc * l.odds, 1) : 0;
  const potentialWin = Math.round(stake * combinedOdds);

  const toggleLeg = (leg: SlipLeg) => {
    setSlip((prev) =>
      prev.some((i) => i.id === leg.id) ? prev.filter((i) => i.id !== leg.id) : [...prev, leg]
    );
  };

  return (
    <main className="max-w-6xl mx-auto p-6 space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-extrabold">HoopEdge — NBA & Tennis Hub</h1>
          <p className="text-xs text-slate-400">Data Source: {games.source} • Play Money Only</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex bg-slate-900 p-1 rounded-xl border border-slate-800">
            <button onClick={() => setSport('nba')} className={`px-3 py-1.5 rounded-lg text-xs font-bold ${sport === 'nba' ? 'bg-emerald-500 text-slate-950' : 'text-slate-300'}`}>NBA</button>
            <button onClick={() => setSport('tennis')} className={`px-3 py-1.5 rounded-lg text-xs font-bold ${sport === 'tennis' ? 'bg-emerald-500 text-slate-950' : 'text-slate-300'}`}>Tennis</button>
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-sm font-extrabold text-amber-300">
            {bankroll.toLocaleString()} VC
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2 space-y-4">
          <h2 className="text-lg font-bold">Live {sport.toUpperCase()} Matchups</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeGames.map((g) => (
              <div key={g.id} className="p-4 rounded-2xl bg-[#131A2A] border border-slate-800 space-y-3">
                <div className="text-xs text-rose-400 font-bold">{g.statusText} • {g.venue}</div>
                <div className="flex justify-between items-center">
                  <span className="font-bold">{g.away}</span>
                  <span className="text-xl font-black">{g.awayScore}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="font-bold">{g.home}</span>
                  <span className="text-xl font-black">{g.homeScore}</span>
                </div>
                <div className="grid grid-cols-2 gap-2 pt-2">
                  <button onClick={() => toggleLeg({ id: `${g.id}-away`, label: `${g.away} ML`, odds: g.awayOdds })} className="py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs font-bold text-amber-300">
                    {g.away} ({g.awayOdds}x)
                  </button>
                  <button onClick={() => toggleLeg({ id: `${g.id}-home`, label: `${g.home} ML`, odds: g.homeOdds })} className="py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs font-bold text-amber-300">
                    {g.home} ({g.homeOdds}x)
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        <aside className="p-4 rounded-2xl bg-[#131A2A] border border-slate-800 space-y-3 h-fit">
          <h2 className="font-bold text-sm">Multi-Sport Parlay Slip ({slip.length} Legs)</h2>
          {slip.length === 0 ? (
            <p className="text-xs text-slate-400">Select NBA or Tennis picks to build your parlay.</p>
          ) : (
            <div className="space-y-2">
              {slip.map((l) => (
                <div key={l.id} className="p-2 rounded-lg bg-slate-900 text-xs flex justify-between">
                  <span>{l.label}</span>
                  <span className="text-amber-300 font-bold">{l.odds}x</span>
                </div>
              ))}
              <input type="number" value={stake} onChange={(e) => setStake(Number(e.target.value) || 0)} className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-sm font-bold" />
              <div className="text-xs text-emerald-400 font-bold">Potential Win: {potentialWin.toLocaleString()} VC</div>
              <button onClick={() => { if (stake <= bankroll && stake > 0) { setBankroll((b) => b - stake); setSlip([]); } }} className="w-full py-2 rounded-xl bg-emerald-500 text-slate-950 font-extrabold text-xs">
                Place Virtual Parlay
              </button>
            </div>
          )}
        </aside>
      </div>
    </main>
  );
}
