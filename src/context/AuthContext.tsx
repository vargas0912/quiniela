import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { supabase } from '../lib/supabase'
import type { Player } from '../types'

interface AuthContextValue {
  player: Player | null
  loading: boolean
  login: (nickname: string, pin: string) => Promise<{ error: string | null }>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

const STORAGE_KEY = 'quiniela_player_id'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [player, setPlayer] = useState<Player | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const storedId = localStorage.getItem(STORAGE_KEY)
    if (!storedId) { setLoading(false); return }

    supabase
      .from('players')
      .select('*')
      .eq('id', storedId)
      .single()
      .then(({ data }) => {
        if (data) setPlayer(data as Player)
        else localStorage.removeItem(STORAGE_KEY)
        setLoading(false)
      })
  }, [])

  async function login(nickname: string, pin: string): Promise<{ error: string | null }> {
    const trimmed = nickname.trim()
    if (!trimmed) return { error: 'El nombre no puede estar vacío' }
    if (pin.length !== 4 || !/^\d{4}$/.test(pin)) return { error: 'El PIN debe ser 4 dígitos' }

    // Check if player exists
    const { data: existing } = await supabase
      .from('players')
      .select('*')
      .eq('nickname', trimmed)
      .maybeSingle()

    if (existing) {
      // Verify PIN
      if (existing.pin !== pin) return { error: 'PIN incorrecto' }
      setPlayer(existing as Player)
      localStorage.setItem(STORAGE_KEY, existing.id)
      return { error: null }
    }

    // Create new player
    const { data: created, error: createError } = await supabase
      .from('players')
      .insert({ nickname: trimmed, pin, total_points: 0, is_admin: false })
      .select()
      .single()

    if (createError) {
      if (createError.code === '23505') return { error: 'Ese nombre ya está en uso' }
      return { error: 'Error al crear cuenta. Intenta de nuevo.' }
    }

    setPlayer(created as Player)
    localStorage.setItem(STORAGE_KEY, created.id)
    return { error: null }
  }

  function logout() {
    localStorage.removeItem(STORAGE_KEY)
    setPlayer(null)
  }

  return (
    <AuthContext.Provider value={{ player, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
