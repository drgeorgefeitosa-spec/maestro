-- Maestro — Schema inicial
-- Execute no SQL Editor do Supabase Dashboard

-- ── Extensões ─────────────────────────────────────────────────────────────────
create extension if not exists "uuid-ossp";
create extension if not exists "pg_trgm";

-- ── Períodos musicais ─────────────────────────────────────────────────────────
create table if not exists periods (
  id          uuid primary key default uuid_generate_v4(),
  name        text not null unique,
  start_year  integer not null,
  end_year    integer not null,
  description text,
  color_hex   text not null default '#6b7280',
  created_at  timestamptz default now()
);

-- Seed dos períodos
insert into periods (name, start_year, end_year, description, color_hex) values
  ('Medieval',      500,  1400, 'Música gregoriana, trovadores e polifonia primitiva', '#78350f'),
  ('Renaissance',  1400,  1600, 'Polifonia vocal elaborada, madrigais e música sacra', '#92400e'),
  ('Baroque',      1600,  1750, 'Contraponto ornamentado, ópera, e o sistema tonal', '#7c3aed'),
  ('Classical',    1750,  1820, 'Clareza formal, forma sonata e equilíbrio clássico', '#1d4ed8'),
  ('Romantic',     1820,  1900, 'Expressão emocional intensa, programa musical e virtuosismo', '#b91c1c'),
  ('Modern',       1900,  1975, 'Experimentação, atonalismo, impressionismo e novas formas', '#047857'),
  ('Contemporary', 1975,  2100, 'Música pós-moderna, minimalismo e fusões contemporâneas', '#374151')
on conflict (name) do nothing;

-- ── Compositores ──────────────────────────────────────────────────────────────
create table if not exists composers (
  id            uuid primary key default uuid_generate_v4(),
  name          text not null,
  birth_year    integer,
  death_year    integer,
  nationality   text,
  period_id     uuid references periods(id) on delete set null,
  bio           text,
  image_url     text,
  birth_city    text,
  birth_lat     numeric(9,6),
  birth_lng     numeric(9,6),
  wikipedia_url text,
  created_at    timestamptz default now(),
  updated_at    timestamptz default now()
);

create index if not exists idx_composers_period    on composers(period_id);
create index if not exists idx_composers_birth     on composers(birth_year);
create index if not exists idx_composers_name_trgm on composers using gin(name gin_trgm_ops);

-- ── Obras ─────────────────────────────────────────────────────────────────────
create table if not exists works (
  id              uuid primary key default uuid_generate_v4(),
  composer_id     uuid not null references composers(id) on delete cascade,
  title           text not null,
  year            integer,
  genre           text,
  duration        integer,         -- segundos
  instrumentation text[],
  audio_url       text,
  source          text,            -- 'musopen' | 'internet_archive' | 'imslp'
  external_id     text,
  description     text,
  key_signature   text,
  catalogue_num   text,
  created_at      timestamptz default now(),
  updated_at      timestamptz default now()
);

create index if not exists idx_works_composer    on works(composer_id);
create index if not exists idx_works_genre       on works(genre);
create index if not exists idx_works_year        on works(year);
create index if not exists idx_works_title_trgm  on works using gin(title gin_trgm_ops);

-- ── Influências ───────────────────────────────────────────────────────────────
create table if not exists influences (
  composer_id      uuid not null references composers(id) on delete cascade,
  influenced_by_id uuid not null references composers(id) on delete cascade,
  strength         integer default 3 check (strength between 1 and 5),
  source_note      text,
  created_at       timestamptz default now(),
  primary key (composer_id, influenced_by_id)
);

create index if not exists idx_influences_composer     on influences(composer_id);
create index if not exists idx_influences_influenced   on influences(influenced_by_id);

-- ── Histórico de escuta ───────────────────────────────────────────────────────
create table if not exists listening_history (
  id             uuid primary key default uuid_generate_v4(),
  user_id        uuid references auth.users(id) on delete cascade,
  work_id        uuid not null references works(id) on delete cascade,
  listened_at    timestamptz default now(),
  duration_heard integer
);

create index if not exists idx_listening_user on listening_history(user_id, listened_at desc);

-- ── Favoritos do usuário ──────────────────────────────────────────────────────
create table if not exists user_favorites (
  user_id     uuid not null references auth.users(id) on delete cascade,
  work_id     uuid references works(id) on delete cascade,
  composer_id uuid references composers(id) on delete cascade,
  created_at  timestamptz default now(),
  constraint one_target check (
    (work_id is not null)::int + (composer_id is not null)::int = 1
  )
);
