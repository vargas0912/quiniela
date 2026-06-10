-- =====================================================
-- Quiniela Mundial 2026 — Schema inicial
-- Ejecuta esto en: Supabase > SQL Editor > New Query
-- =====================================================

-- Players (usuarios de la quiniela)
create table if not exists players (
  id uuid primary key default gen_random_uuid(),
  nickname text unique not null,
  pin text not null,
  total_points int not null default 0,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

-- Matches (todos los partidos del torneo)
create table if not exists matches (
  id uuid primary key default gen_random_uuid(),
  group_name text,
  home_team text not null,
  away_team text not null,
  home_score int,
  away_score int,
  match_date timestamptz not null,
  stage text not null default 'group'
    check (stage in ('group','r32','r16','qf','sf','final')),
  match_order int not null default 0,
  is_locked boolean not null default false
);

-- Predictions (predicciones de cada jugador)
create table if not exists predictions (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references players(id) on delete cascade,
  match_id uuid not null references matches(id) on delete cascade,
  home_score int not null check (home_score >= 0),
  away_score int not null check (away_score >= 0),
  points int not null default 0,
  created_at timestamptz not null default now(),
  unique(player_id, match_id)
);

-- Índices para performance
create index if not exists idx_predictions_player on predictions(player_id);
create index if not exists idx_predictions_match on predictions(match_id);
create index if not exists idx_matches_stage on matches(stage);
create index if not exists idx_matches_order on matches(match_order);

-- =====================================================
-- PARTIDOS DEL MUNDIAL 2026 (Fase de Grupos)
-- NOTA: Fechas y grupos son aproximados.
-- Verifica contra el calendario oficial de FIFA.
-- =====================================================

insert into matches (group_name, home_team, away_team, match_date, stage, match_order) values
-- GRUPO A (USA, Panama, Bolivia, New Zealand)
('A', 'USA',         'Bolivia',     '2026-06-12 20:00:00-05', 'group', 1),
('A', 'Panama',      'New Zealand', '2026-06-12 17:00:00-05', 'group', 2),
('A', 'USA',         'Panama',      '2026-06-17 20:00:00-05', 'group', 3),
('A', 'Bolivia',     'New Zealand', '2026-06-17 17:00:00-05', 'group', 4),
('A', 'New Zealand', 'USA',         '2026-06-22 20:00:00-05', 'group', 5),
('A', 'Bolivia',     'Panama',      '2026-06-22 20:00:00-05', 'group', 6),

-- GRUPO B (Mexico, Jamaica, Ecuador, South Africa)
('B', 'Mexico',       'Jamaica',      '2026-06-13 20:00:00-06', 'group', 7),
('B', 'Ecuador',      'South Africa', '2026-06-13 17:00:00-06', 'group', 8),
('B', 'Mexico',       'Ecuador',      '2026-06-18 20:00:00-06', 'group', 9),
('B', 'Jamaica',      'South Africa', '2026-06-18 17:00:00-06', 'group', 10),
('B', 'South Africa', 'Mexico',       '2026-06-23 20:00:00-06', 'group', 11),
('B', 'Jamaica',      'Ecuador',      '2026-06-23 20:00:00-06', 'group', 12),

-- GRUPO C (Canada, Honduras, Serbia, Cameroon)
('C', 'Canada',   'Honduras', '2026-06-13 20:00:00-04', 'group', 13),
('C', 'Serbia',   'Cameroon', '2026-06-13 17:00:00-04', 'group', 14),
('C', 'Canada',   'Serbia',   '2026-06-18 20:00:00-04', 'group', 15),
('C', 'Honduras', 'Cameroon', '2026-06-18 17:00:00-04', 'group', 16),
('C', 'Cameroon', 'Canada',   '2026-06-23 20:00:00-04', 'group', 17),
('C', 'Honduras', 'Serbia',   '2026-06-23 20:00:00-04', 'group', 18),

-- GRUPO D (Spain, Brazil, Japan, Morocco)
('D', 'Spain',   'Japan',   '2026-06-14 14:00:00-04', 'group', 19),
('D', 'Brazil',  'Morocco', '2026-06-14 17:00:00-04', 'group', 20),
('D', 'Spain',   'Brazil',  '2026-06-19 14:00:00-04', 'group', 21),
('D', 'Japan',   'Morocco', '2026-06-19 17:00:00-04', 'group', 22),
('D', 'Morocco', 'Spain',   '2026-06-24 17:00:00-04', 'group', 23),
('D', 'Japan',   'Brazil',  '2026-06-24 17:00:00-04', 'group', 24),

-- GRUPO E (France, Colombia, Switzerland, Senegal)
('E', 'France',      'Colombia',    '2026-06-14 14:00:00-05', 'group', 25),
('E', 'Switzerland', 'Senegal',     '2026-06-14 17:00:00-05', 'group', 26),
('E', 'France',      'Switzerland', '2026-06-19 14:00:00-05', 'group', 27),
('E', 'Colombia',    'Senegal',     '2026-06-19 17:00:00-05', 'group', 28),
('E', 'Senegal',     'France',      '2026-06-24 17:00:00-05', 'group', 29),
('E', 'Colombia',    'Switzerland', '2026-06-24 17:00:00-05', 'group', 30),

-- GRUPO F (England, Argentina, Australia, Algeria)
('F', 'England',   'Australia', '2026-06-15 14:00:00-04', 'group', 31),
('F', 'Argentina', 'Algeria',   '2026-06-15 17:00:00-04', 'group', 32),
('F', 'England',   'Argentina', '2026-06-20 14:00:00-04', 'group', 33),
('F', 'Australia', 'Algeria',   '2026-06-20 17:00:00-04', 'group', 34),
('F', 'Algeria',   'England',   '2026-06-25 17:00:00-04', 'group', 35),
('F', 'Australia', 'Argentina', '2026-06-25 17:00:00-04', 'group', 36),

-- GRUPO G (Portugal, Uruguay, Iran, Nigeria)
('G', 'Portugal', 'Iran',     '2026-06-15 14:00:00-05', 'group', 37),
('G', 'Uruguay',  'Nigeria',  '2026-06-15 17:00:00-05', 'group', 38),
('G', 'Portugal', 'Uruguay',  '2026-06-20 14:00:00-05', 'group', 39),
('G', 'Iran',     'Nigeria',  '2026-06-20 17:00:00-05', 'group', 40),
('G', 'Nigeria',  'Portugal', '2026-06-25 17:00:00-05', 'group', 41),
('G', 'Iran',     'Uruguay',  '2026-06-25 17:00:00-05', 'group', 42),

-- GRUPO H (Germany, Netherlands, South Korea, Ivory Coast)
('H', 'Germany',     'South Korea',  '2026-06-16 14:00:00-04', 'group', 43),
('H', 'Netherlands', 'Ivory Coast',  '2026-06-16 17:00:00-04', 'group', 44),
('H', 'Germany',     'Netherlands',  '2026-06-21 14:00:00-04', 'group', 45),
('H', 'South Korea', 'Ivory Coast',  '2026-06-21 17:00:00-04', 'group', 46),
('H', 'Ivory Coast', 'Germany',      '2026-06-26 17:00:00-04', 'group', 47),
('H', 'South Korea', 'Netherlands',  '2026-06-26 17:00:00-04', 'group', 48),

-- GRUPO I (Belgium, Croatia, Saudi Arabia, Mali)
('I', 'Belgium', 'Saudi Arabia', '2026-06-16 14:00:00-05', 'group', 49),
('I', 'Croatia', 'Mali',         '2026-06-16 17:00:00-05', 'group', 50),
('I', 'Belgium', 'Croatia',      '2026-06-21 14:00:00-05', 'group', 51),
('I', 'Saudi Arabia', 'Mali',    '2026-06-21 17:00:00-05', 'group', 52),
('I', 'Mali',    'Belgium',      '2026-06-26 17:00:00-05', 'group', 53),
('I', 'Saudi Arabia', 'Croatia', '2026-06-26 17:00:00-05', 'group', 54),

-- GRUPO J (Italy, Denmark, Venezuela, Egypt)
('J', 'Italy',     'Venezuela', '2026-06-17 14:00:00-04', 'group', 55),
('J', 'Denmark',   'Egypt',     '2026-06-17 17:00:00-04', 'group', 56),
('J', 'Italy',     'Denmark',   '2026-06-22 14:00:00-04', 'group', 57),
('J', 'Venezuela', 'Egypt',     '2026-06-22 17:00:00-04', 'group', 58),
('J', 'Egypt',     'Italy',     '2026-06-27 17:00:00-04', 'group', 59),
('J', 'Venezuela', 'Denmark',   '2026-06-27 17:00:00-04', 'group', 60),

-- GRUPO K (Turkey, Austria, Paraguay, Iraq)
('K', 'Turkey',   'Paraguay', '2026-06-17 14:00:00-05', 'group', 61),
('K', 'Austria',  'Iraq',     '2026-06-17 17:00:00-05', 'group', 62),
('K', 'Turkey',   'Austria',  '2026-06-22 14:00:00-05', 'group', 63),
('K', 'Paraguay', 'Iraq',     '2026-06-22 17:00:00-05', 'group', 64),
('K', 'Iraq',     'Turkey',   '2026-06-27 17:00:00-05', 'group', 65),
('K', 'Paraguay', 'Austria',  '2026-06-27 17:00:00-05', 'group', 66),

-- GRUPO L (Slovenia, Albania, El Salvador, Jordan)
('L', 'Slovenia',    'El Salvador', '2026-06-18 14:00:00-04', 'group', 67),
('L', 'Albania',     'Jordan',      '2026-06-18 17:00:00-04', 'group', 68),
('L', 'Slovenia',    'Albania',     '2026-06-23 14:00:00-04', 'group', 69),
('L', 'El Salvador', 'Jordan',      '2026-06-23 17:00:00-04', 'group', 70),
('L', 'Jordan',      'Slovenia',    '2026-06-28 17:00:00-04', 'group', 71),
('L', 'El Salvador', 'Albania',     '2026-06-28 17:00:00-04', 'group', 72);

-- =====================================================
-- Para hacer admin al primer usuario:
-- UPDATE players SET is_admin = true WHERE nickname = 'TU_NOMBRE';
-- =====================================================
