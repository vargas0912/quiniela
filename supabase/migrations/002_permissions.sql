-- Ejecuta esto en Supabase > SQL Editor si ves errores de permisos
-- Desactiva RLS y da acceso completo al rol anon (OK para app interna)

ALTER TABLE players DISABLE ROW LEVEL SECURITY;
ALTER TABLE matches DISABLE ROW LEVEL SECURITY;
ALTER TABLE predictions DISABLE ROW LEVEL SECURITY;

GRANT USAGE ON SCHEMA public TO anon;
GRANT ALL ON players     TO anon;
GRANT ALL ON matches     TO anon;
GRANT ALL ON predictions TO anon;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO anon;
