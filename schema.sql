-- HoopEdge Virtual Sportsbook & Analytics Schema

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text,
  virtual_balance integer not null default 10000,
  created_at timestamptz not null default now()
);

create table if not exists public.parlays (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  stake integer not null check (stake > 0),
  combined_odds numeric(10, 2) not null,
  potential_payout integer not null,
  status text not null default 'ACTIVE' check (status in ('ACTIVE', 'WIN', 'LOSS')),
  created_at timestamptz not null default now(),
  settled_at timestamptz
);

create table if not exists public.parlay_legs (
  id uuid primary key default gen_random_uuid(),
  parlay_id uuid not null references public.parlays(id) on delete cascade,
  sport text not null check (sport in ('nba', 'tennis')),
  event_id text not null,
  market_type text not null check (market_type in ('moneyline', 'prop')),
  selection_label text not null,
  player_id text,
  stat_key text,
  line numeric(6, 1),
  odds numeric(6, 2) not null,
  is_hit boolean not null default false
);

-- Enable Row Level Security
alter table public.profiles enable row level security;
alter table public.parlays enable row level security;
alter table public.parlay_legs enable row level security;

create policy "Users can view own profile" on public.profiles
  for select using (auth.uid() = id);

create policy "Users can update own profile" on public.profiles
  for update using (auth.uid() = id);

create policy "Users can manage own parlays" on public.parlays
  for all using (auth.uid() = user_id);

create policy "Users can view own parlay legs" on public.parlay_legs
  for select using (
    exists (
      select 1 from public.parlays p
      where p.id = parlay_legs.parlay_id and p.user_id = auth.uid()
    )
  );
