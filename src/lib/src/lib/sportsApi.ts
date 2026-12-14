export interface PlayerStat {
  id: string;
  nbaPlayerId?: number;
  name: string;
  team: string;
  pos: string;
  pts: number;
  reb: number;
  ast: number;
  photoUrl: string;
}

export interface LiveGame {
  id: string;
  sport: 'nba' | 'tennis';
  away: string;
  home: string;
  awayScore: string | number;
  homeScore: string | number;
  statusText: string;
  venue: string;
  awayOdds: number;
  homeOdds: number;
  players: PlayerStat[];
}

export function getNbaHeadshotUrl(nbaPlayerId?: number): string {
  if (!nbaPlayerId) return '';
  return `https://cdn.nba.com/headshots/nba/latest/1040x760/${nbaPlayerId}.png`;
}

export async function fetchLiveSportsData(): Promise<{ nba: LiveGame[]; tennis: LiveGame[]; source: string }> {
  const apiKey = process.env.API_SPORTS_KEY;
  if (apiKey) {
    try {
      const res = await fetch('https://v2.nba.api-sports.io/games?live=all', {
        headers: { 'x-apisports-key': apiKey },
        next: { revalidate: 30 },
      });
      if (res.ok) {
        const json = await res.json();
        if (Array.isArray(json.response) && json.response.length > 0) {
          const nbaMapped: LiveGame[] = json.response.map((g: any) => ({
            id: `nba-${g.id}`,
            sport: 'nba',
            away: g.teams?.visitors?.code || 'AWY',
            home: g.teams?.home?.code || 'HME',
            awayScore: g.scores?.visitors?.points ?? 0,
            homeScore: g.scores?.home?.points ?? 0,
            statusText: `Q${g.periods?.current || 1} • ${g.status?.clock || 'LIVE'}`,
            venue: g.arena?.name || 'NBA Arena',
            awayOdds: 1.95,
            homeOdds: 1.85,
            players: [],
          }));
          return { nba: nbaMapped, tennis: FALLBACK_TENNIS, source: 'api-sports' };
        }
      }
    } catch {}
  }
  return { nba: FALLBACK_NBA, tennis: FALLBACK_TENNIS, source: 'fallback-demo' };
}

const FALLBACK_NBA: LiveGame[] = [
  {
    id: 'nba-lal-nop',
    sport: 'nba',
    away: 'NOP',
    home: 'LAL',
    awayScore: 88,
    homeScore: 94,
    statusText: 'Q3 • 04:18',
    venue: 'Crypto.com Arena',
    awayOdds: 2.45,
    homeOdds: 1.58,
    players: [
      { id: 'doncic', nbaPlayerId: 1629029, name: 'Luka Dončić', team: 'LAL', pos: 'PG', pts: 29, reb: 6, ast: 7, photoUrl: getNbaHeadshotUrl(1629029) },
      { id: 'reaves', nbaPlayerId: 1630559, name: 'Austin Reaves', team: 'LAL', pos: 'SG', pts: 19, reb: 4, ast: 5, photoUrl: getNbaHeadshotUrl(1630559) },
      { id: 'zion', nbaPlayerId: 1629627, name: 'Zion Williamson', team: 'NOP', pos: 'PF', pts: 22, reb: 7, ast: 4, photoUrl: getNbaHeadshotUrl(1629627) },
    ],
  },
  {
    id: 'nba-bos-was',
    sport: 'nba',
    away: 'WAS',
    home: 'BOS',
    awayScore: 81,
    homeScore: 91,
    statusText: 'Q3 • 02:05',
    venue: 'TD Garden',
    awayOdds: 3.10,
    homeOdds: 1.38,
    players: [
      { id: 'tatum', nbaPlayerId: 1628369, name: 'Jayson Tatum', team: 'BOS', pos: 'SF', pts: 24, reb: 7, ast: 6, photoUrl: getNbaHeadshotUrl(1628369) },
      { id: 'trae', nbaPlayerId: 1629027, name: 'Trae Young', team: 'WAS', pos: 'PG', pts: 18, reb: 2, ast: 8, photoUrl: getNbaHeadshotUrl(1629027) },
    ],
  },
];

const FALLBACK_TENNIS: LiveGame[] = [
  {
    id: 'atp-sinner-alcaraz',
    sport: 'tennis',
    away: 'J. Sinner',
    home: 'C. Alcaraz',
    awayScore: '6-4, 4-3',
    homeScore: '4-6, 3-4',
    statusText: 'Set 2 • Live',
    venue: 'ATP Hard Court',
    awayOdds: 1.72,
    homeOdds: 2.10,
    players: [
      { id: 'sinner', name: 'Jannik Sinner', team: 'ITA', pos: 'ATP #1', pts: 11, reb: 0, ast: 8, photoUrl: '' },
      { id: 'alcaraz', name: 'Carlos Alcaraz', team: 'ESP', pos: 'ATP #2', pts: 7, reb: 0, ast: 6, photoUrl: '' },
    ],
  },
];
