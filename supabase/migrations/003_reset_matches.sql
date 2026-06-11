-- =====================================================
-- RESET COMPLETO DE PARTIDOS — Mundial 2026
-- Fuente: fixture oficial FIFA (Sky Sports / Al Jazeera)
-- Todos los horarios en UTC
-- =====================================================
-- ⚠️  ESTO BORRA TODAS LAS PREDICCIONES Y RESULTADOS
-- Ejecuta solo una vez antes de abrir las predicciones
-- =====================================================

BEGIN;

-- 1. Limpiar datos dependientes
DELETE FROM predictions;
DELETE FROM matches;
UPDATE players SET total_points = 0;

-- 2. Insertar los 72 partidos oficiales de fase de grupos

INSERT INTO matches (group_name, home_team, away_team, match_date, stage, match_order, is_locked) VALUES

-- ── GRUPO A ─────────────────────────────────────────
-- Mexico, South Africa, South Korea, Czechia
('A', 'Mexico',       'South Africa', '2026-06-11 19:00:00+00', 'group',  1, false),
('A', 'South Korea',  'Czechia',      '2026-06-12 02:00:00+00', 'group',  2, false),
('A', 'Czechia',      'South Africa', '2026-06-18 16:00:00+00', 'group',  3, false),
('A', 'Mexico',       'South Korea',  '2026-06-19 01:00:00+00', 'group',  4, false),
('A', 'South Africa', 'South Korea',  '2026-06-25 01:00:00+00', 'group',  5, false),
('A', 'Czechia',      'Mexico',       '2026-06-25 01:00:00+00', 'group',  6, false),

-- ── GRUPO B ─────────────────────────────────────────
-- Canada, Bosnia & Herzegovina, Qatar, Switzerland
('B', 'Canada',               'Bosnia & Herzegovina', '2026-06-12 19:00:00+00', 'group',  7, false),
('B', 'Qatar',                'Switzerland',          '2026-06-13 19:00:00+00', 'group',  8, false),
('B', 'Switzerland',          'Bosnia & Herzegovina', '2026-06-18 19:00:00+00', 'group',  9, false),
('B', 'Canada',               'Qatar',                '2026-06-18 22:00:00+00', 'group', 10, false),
('B', 'Switzerland',          'Canada',               '2026-06-24 19:00:00+00', 'group', 11, false),
('B', 'Bosnia & Herzegovina', 'Qatar',                '2026-06-24 19:00:00+00', 'group', 12, false),

-- ── GRUPO C ─────────────────────────────────────────
-- Brazil, Morocco, Haiti, Scotland
('C', 'Brazil',   'Morocco',  '2026-06-13 22:00:00+00', 'group', 13, false),
('C', 'Haiti',    'Scotland', '2026-06-14 01:00:00+00', 'group', 14, false),
('C', 'Scotland', 'Morocco',  '2026-06-19 22:00:00+00', 'group', 15, false),
('C', 'Brazil',   'Haiti',    '2026-06-20 00:30:00+00', 'group', 16, false),
('C', 'Morocco',  'Haiti',    '2026-06-24 22:00:00+00', 'group', 17, false),
('C', 'Scotland', 'Brazil',   '2026-06-24 22:00:00+00', 'group', 18, false),

-- ── GRUPO D ─────────────────────────────────────────
-- USA, Paraguay, Australia, Türkiye
('D', 'USA',       'Paraguay',  '2026-06-13 01:00:00+00', 'group', 19, false),
('D', 'Australia', 'Türkiye',   '2026-06-14 04:00:00+00', 'group', 20, false),
('D', 'USA',       'Australia', '2026-06-19 19:00:00+00', 'group', 21, false),
('D', 'Türkiye',   'Paraguay',  '2026-06-20 03:00:00+00', 'group', 22, false),
('D', 'Türkiye',   'USA',       '2026-06-26 02:00:00+00', 'group', 23, false),
('D', 'Paraguay',  'Australia', '2026-06-26 02:00:00+00', 'group', 24, false),

-- ── GRUPO E ─────────────────────────────────────────
-- Germany, Curaçao, Ivory Coast, Ecuador
('E', 'Germany',     'Curaçao',     '2026-06-14 17:00:00+00', 'group', 25, false),
('E', 'Ivory Coast', 'Ecuador',     '2026-06-14 23:00:00+00', 'group', 26, false),
('E', 'Germany',     'Ivory Coast', '2026-06-20 20:00:00+00', 'group', 27, false),
('E', 'Ecuador',     'Curaçao',     '2026-06-21 00:00:00+00', 'group', 28, false),
('E', 'Curaçao',     'Ivory Coast', '2026-06-25 20:00:00+00', 'group', 29, false),
('E', 'Ecuador',     'Germany',     '2026-06-25 20:00:00+00', 'group', 30, false),

-- ── GRUPO F ─────────────────────────────────────────
-- Netherlands, Japan, Sweden, Tunisia
('F', 'Netherlands', 'Japan',       '2026-06-14 20:00:00+00', 'group', 31, false),
('F', 'Sweden',      'Tunisia',     '2026-06-15 02:00:00+00', 'group', 32, false),
('F', 'Netherlands', 'Sweden',      '2026-06-20 17:00:00+00', 'group', 33, false),
('F', 'Tunisia',     'Japan',       '2026-06-21 04:00:00+00', 'group', 34, false),
('F', 'Japan',       'Sweden',      '2026-06-25 23:00:00+00', 'group', 35, false),
('F', 'Tunisia',     'Netherlands', '2026-06-25 23:00:00+00', 'group', 36, false),

-- ── GRUPO G ─────────────────────────────────────────
-- Belgium, Egypt, Iran, New Zealand
('G', 'Belgium',     'Egypt',       '2026-06-15 19:00:00+00', 'group', 37, false),
('G', 'Iran',        'New Zealand', '2026-06-16 01:00:00+00', 'group', 38, false),
('G', 'Belgium',     'Iran',        '2026-06-21 19:00:00+00', 'group', 39, false),
('G', 'New Zealand', 'Egypt',       '2026-06-22 01:00:00+00', 'group', 40, false),
('G', 'New Zealand', 'Belgium',     '2026-06-27 03:00:00+00', 'group', 41, false),
('G', 'Egypt',       'Iran',        '2026-06-27 03:00:00+00', 'group', 42, false),

-- ── GRUPO H ─────────────────────────────────────────
-- Spain, Cape Verde, Saudi Arabia, Uruguay
('H', 'Spain',        'Cape Verde',   '2026-06-15 16:00:00+00', 'group', 43, false),
('H', 'Saudi Arabia', 'Uruguay',      '2026-06-15 22:00:00+00', 'group', 44, false),
('H', 'Spain',        'Saudi Arabia', '2026-06-21 16:00:00+00', 'group', 45, false),
('H', 'Uruguay',      'Cape Verde',   '2026-06-21 22:00:00+00', 'group', 46, false),
('H', 'Cape Verde',   'Saudi Arabia', '2026-06-27 00:00:00+00', 'group', 47, false),
('H', 'Uruguay',      'Spain',        '2026-06-27 00:00:00+00', 'group', 48, false),

-- ── GRUPO I ─────────────────────────────────────────
-- France, Senegal, Iraq, Norway
('I', 'France',  'Senegal', '2026-06-16 19:00:00+00', 'group', 49, false),
('I', 'Iraq',    'Norway',  '2026-06-16 22:00:00+00', 'group', 50, false),
('I', 'France',  'Iraq',    '2026-06-22 21:00:00+00', 'group', 51, false),
('I', 'Norway',  'Senegal', '2026-06-23 00:00:00+00', 'group', 52, false),
('I', 'Norway',  'France',  '2026-06-26 19:00:00+00', 'group', 53, false),
('I', 'Senegal', 'Iraq',    '2026-06-26 19:00:00+00', 'group', 54, false),

-- ── GRUPO J ─────────────────────────────────────────
-- Argentina, Algeria, Austria, Jordan
('J', 'Argentina', 'Algeria',  '2026-06-17 01:00:00+00', 'group', 55, false),
('J', 'Austria',   'Jordan',   '2026-06-17 04:00:00+00', 'group', 56, false),
('J', 'Argentina', 'Austria',  '2026-06-22 17:00:00+00', 'group', 57, false),
('J', 'Jordan',    'Algeria',  '2026-06-23 03:00:00+00', 'group', 58, false),
('J', 'Algeria',   'Austria',  '2026-06-28 02:00:00+00', 'group', 59, false),
('J', 'Jordan',    'Argentina','2026-06-28 02:00:00+00', 'group', 60, false),

-- ── GRUPO K ─────────────────────────────────────────
-- Portugal, DR Congo, Uzbekistan, Colombia
('K', 'Portugal',   'DR Congo',   '2026-06-17 17:00:00+00', 'group', 61, false),
('K', 'Uzbekistan', 'Colombia',   '2026-06-18 02:00:00+00', 'group', 62, false),
('K', 'Portugal',   'Uzbekistan', '2026-06-23 17:00:00+00', 'group', 63, false),
('K', 'Colombia',   'DR Congo',   '2026-06-24 02:00:00+00', 'group', 64, false),
('K', 'Colombia',   'Portugal',   '2026-06-27 23:30:00+00', 'group', 65, false),
('K', 'DR Congo',   'Uzbekistan', '2026-06-27 23:30:00+00', 'group', 66, false),

-- ── GRUPO L ─────────────────────────────────────────
-- England, Croatia, Ghana, Panama
('L', 'England', 'Croatia', '2026-06-17 20:00:00+00', 'group', 67, false),
('L', 'Ghana',   'Panama',  '2026-06-17 23:00:00+00', 'group', 68, false),
('L', 'England', 'Ghana',   '2026-06-23 20:00:00+00', 'group', 69, false),
('L', 'Panama',  'Croatia', '2026-06-23 23:00:00+00', 'group', 70, false),
('L', 'Panama',  'England', '2026-06-27 21:00:00+00', 'group', 71, false),
('L', 'Croatia', 'Ghana',   '2026-06-27 21:00:00+00', 'group', 72, false);

COMMIT;

-- =====================================================
-- Verificación: debería devolver 72
-- SELECT COUNT(*) FROM matches WHERE stage = 'group';
-- =====================================================
