import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string

if (!supabaseUrl || supabaseUrl.includes('xxxx')) {
  console.error('❌ VITE_SUPABASE_URL no configurada. Crea un archivo .env en la raíz del proyecto.')
}
if (!supabaseAnonKey || supabaseAnonKey.length < 20) {
  console.error('❌ VITE_SUPABASE_ANON_KEY no configurada o inválida.')
}

export const supabase = createClient(supabaseUrl ?? '', supabaseAnonKey ?? '')
