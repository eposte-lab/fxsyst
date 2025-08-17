create extension if not exists "pgcrypto";

create table alerts_raw (
  id uuid primary key default gen_random_uuid(),
  strategy_id text not null,
  symbol text not null,
  timeframe text not null,
  values jsonb not null default '{}'::jsonb,
  image_url text,
  meta jsonb not null default '{}'::jsonb,
  tv_time timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table snapshots (
  id uuid primary key default gen_random_uuid(),
  symbol text,
  timeframe text,
  image_url text not null,
  alert_id uuid references alerts_raw(id),
  created_at timestamptz default now()
);

create table analyses (
  id uuid primary key default gen_random_uuid(),
  alert_id uuid references alerts_raw(id),
  strategy_id text,
  analysis_md text,
  decision_json jsonb,
  status text check (status in ('OK','SKIP','ERROR')) default 'OK',
  created_at timestamptz default now()
);

create table positions (
  id uuid primary key default gen_random_uuid(),
  symbol text not null,
  strategy_id text not null,
  side text check (side in ('LONG','SHORT')),
  entry_price numeric,
  sl_price numeric,
  tp1_price numeric,
  tp2_price numeric,
  tp3_price numeric,
  risk_r numeric,
  size_units numeric,
  status text check (status in ('OPEN','CLOSED','CANCELLED')) default 'OPEN',
  open_time timestamptz default now(),
  close_time timestamptz,
  pnl_r numeric default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table ticks (
  id uuid primary key default gen_random_uuid(),
  symbol text not null,
  timeframe text not null,
  close numeric,
  high numeric,
  low numeric,
  created_at timestamptz default now()
);

create table reports (
  id uuid primary key default gen_random_uuid(),
  file_name text not null,
  report_date date not null,
  seq integer not null,
  created_at timestamptz default now()
);

create or replace function set_updated_at() returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger trg_alerts_raw_updated before update on alerts_raw for each row execute procedure set_updated_at();
create trigger trg_positions_updated before update on positions for each row execute procedure set_updated_at();
