create extension if not exists pgcrypto;

create table if not exists public.coins (
  id uuid primary key default gen_random_uuid(),
  symbol text not null unique,
  name text not null,
  slug text not null unique,
  market_cap_rank integer,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.market_ticks (
  id uuid primary key default gen_random_uuid(),
  coin_id uuid not null references public.coins(id) on delete cascade,
  ts timestamptz not null,
  price numeric(20,8) not null,
  volume_24h numeric(30,8),
  market_cap numeric(30,2),
  source text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.ohlcv_candles (
  id uuid primary key default gen_random_uuid(),
  coin_id uuid not null references public.coins(id) on delete cascade,
  timeframe text not null check (timeframe in ('1D','1W','1M')),
  ts_open timestamptz not null,
  open numeric(20,8) not null,
  high numeric(20,8) not null,
  low numeric(20,8) not null,
  close numeric(20,8) not null,
  volume numeric(30,8),
  created_at timestamptz not null default now()
);

create table if not exists public.orderbook_snapshots (
  id uuid primary key default gen_random_uuid(),
  coin_id uuid not null references public.coins(id) on delete cascade,
  exchange text not null,
  ts timestamptz not null,
  bid_depth_json jsonb not null default '[]'::jsonb,
  ask_depth_json jsonb not null default '[]'::jsonb,
  imbalance_score numeric(6,3) not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.trade_flow_aggregates (
  id uuid primary key default gen_random_uuid(),
  coin_id uuid not null references public.coins(id) on delete cascade,
  timeframe text not null check (timeframe in ('1D','1W','1M')),
  ts timestamptz not null,
  buy_volume numeric(30,8) not null default 0,
  sell_volume numeric(30,8) not null default 0,
  delta_volume numeric(30,8) generated always as (buy_volume - sell_volume) stored,
  created_at timestamptz not null default now()
);

create table if not exists public.news_items (
  id uuid primary key default gen_random_uuid(),
  coin_id uuid references public.coins(id) on delete set null,
  title text not null,
  source text not null,
  url text not null unique,
  published_at timestamptz not null,
  sentiment_score numeric(5,2),
  impact_label text not null default 'Neutral',
  created_at timestamptz not null default now()
);

create table if not exists public.analysis_snapshots (
  id uuid primary key default gen_random_uuid(),
  coin_id uuid not null references public.coins(id) on delete cascade,
  timeframe text not null check (timeframe in ('1D','1W','1M')),
  generated_at timestamptz not null default now(),
  bias text not null check (bias in ('Bullish','Bearish','Neutral')),
  confidence integer not null check (confidence between 0 and 100),
  scenario_up integer not null check (scenario_up between 0 and 100),
  scenario_down integer not null check (scenario_down between 0 and 100),
  scenario_sideways integer not null check (scenario_sideways between 0 and 100),
  rationale_json jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.watchlists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.watchlist_items (
  id uuid primary key default gen_random_uuid(),
  watchlist_id uuid not null references public.watchlists(id) on delete cascade,
  coin_id uuid not null references public.coins(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (watchlist_id, coin_id)
);

create table if not exists public.alerts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  coin_id uuid not null references public.coins(id) on delete cascade,
  condition_type text not null,
  condition_payload_json jsonb not null default '{}'::jsonb,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists idx_market_ticks_coin_ts on public.market_ticks (coin_id, ts desc);
create index if not exists idx_ohlcv_coin_tf_ts on public.ohlcv_candles (coin_id, timeframe, ts_open desc);
create index if not exists idx_orderbook_coin_ts on public.orderbook_snapshots (coin_id, ts desc);
create index if not exists idx_trade_flow_coin_tf_ts on public.trade_flow_aggregates (coin_id, timeframe, ts desc);
create index if not exists idx_news_coin_published on public.news_items (coin_id, published_at desc);
create index if not exists idx_analysis_coin_tf_generated on public.analysis_snapshots (coin_id, timeframe, generated_at desc);
create index if not exists idx_watchlists_user on public.watchlists (user_id);
create index if not exists idx_alerts_user on public.alerts (user_id, active);

alter table public.watchlists enable row level security;
alter table public.watchlist_items enable row level security;
alter table public.alerts enable row level security;

drop policy if exists "watchlists_owner_select" on public.watchlists;
create policy "watchlists_owner_select"
on public.watchlists for select
to authenticated
using (auth.uid() = user_id);

drop policy if exists "watchlists_owner_write" on public.watchlists;
create policy "watchlists_owner_write"
on public.watchlists for all
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "watchlist_items_owner_select" on public.watchlist_items;
create policy "watchlist_items_owner_select"
on public.watchlist_items for select
to authenticated
using (
  exists (
    select 1
    from public.watchlists w
    where w.id = watchlist_id and w.user_id = auth.uid()
  )
);

drop policy if exists "watchlist_items_owner_write" on public.watchlist_items;
create policy "watchlist_items_owner_write"
on public.watchlist_items for all
to authenticated
using (
  exists (
    select 1
    from public.watchlists w
    where w.id = watchlist_id and w.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1
    from public.watchlists w
    where w.id = watchlist_id and w.user_id = auth.uid()
  )
);

drop policy if exists "alerts_owner_select" on public.alerts;
create policy "alerts_owner_select"
on public.alerts for select
to authenticated
using (auth.uid() = user_id);

drop policy if exists "alerts_owner_write" on public.alerts;
create policy "alerts_owner_write"
on public.alerts for all
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);
