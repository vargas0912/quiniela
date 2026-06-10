import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CheckCircle, Clock, Lock, Unlock, AlertCircle, Users } from 'lucide-react'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { calculatePoints } from '../lib/scoring'
import { getFlag } from '../data/wc2026'
import type { Match, Prediction, Stage } from '../types'

interface MatchWithPreds extends Match {
  predictions?: Prediction[]
}

export function Admin() {
  const { player } = useAuth()
  const navigate = useNavigate()
  const [matches, setMatches] = useState<MatchWithPreds[]>([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState<MatchWithPreds | null>(null)
  const [homeInput, setHomeInput] = useState('')
  const [awayInput, setAwayInput] = useState('')
  const [saving, setSaving] = useState(false)
  const [filter, setFilter] = useState<'all' | 'pending' | 'played'>('pending')

  useEffect(() => {
    if (!player) { navigate('/login'); return }
    if (!player.is_admin) { navigate('/'); return }
    loadMatches()
  }, [player])

  async function loadMatches() {
    const { data } = await supabase
      .from('matches')
      .select('*')
      .order('match_order')
    if (data) setMatches(data as Match[])
    setLoading(false)
  }

  async function openMatch(match: MatchWithPreds) {
    const { data } = await supabase
      .from('predictions')
      .select('*')
      .eq('match_id', match.id)
    setSelected({ ...match, predictions: (data as Prediction[]) ?? [] })
    setHomeInput(match.home_score?.toString() ?? '')
    setAwayInput(match.away_score?.toString() ?? '')
  }

  async function saveResult() {
    if (!selected) return
    const h = parseInt(homeInput)
    const a = parseInt(awayInput)
    if (isNaN(h) || isNaN(a) || h < 0 || a < 0) return

    setSaving(true)

    // Update match result
    await supabase
      .from('matches')
      .update({ home_score: h, away_score: a, is_locked: true })
      .eq('id', selected.id)

    // Recalculate points for all predictions on this match
    if (selected.predictions?.length) {
      for (const pred of selected.predictions) {
        const pts = calculatePoints(
          { home_score: pred.home_score, away_score: pred.away_score },
          { home_score: h, away_score: a },
          selected.stage as Stage
        )
        await supabase.from('predictions').update({ points: pts }).eq('id', pred.id)
      }

      // Update total_points for each player
      const playerIds = [...new Set(selected.predictions.map(p => p.player_id))]
      for (const pid of playerIds) {
        const { data: allPreds } = await supabase
          .from('predictions')
          .select('points')
          .eq('player_id', pid)
        const total = (allPreds ?? []).reduce((sum, p) => sum + (p.points ?? 0), 0)
        await supabase.from('players').update({ total_points: total }).eq('id', pid)
      }
    }

    setSaving(false)
    setSelected(null)
    loadMatches()
  }

  async function toggleLock(match: Match) {
    await supabase
      .from('matches')
      .update({ is_locked: !match.is_locked })
      .eq('id', match.id)
    loadMatches()
  }

  const filtered = matches.filter(m => {
    if (filter === 'pending') return m.home_score === null
    if (filter === 'played') return m.home_score !== null
    return true
  })

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-gold-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="animate-fade-in">
      <div className="mb-8 flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-black text-white mb-1 flex items-center gap-2">
            Panel de administración
          </h1>
          <p className="text-gray-400 text-sm flex items-center gap-1">
            <AlertCircle size={13} className="text-gold-400" />
            Solo visible para administradores
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-2 mb-6">
        {(['all', 'pending', 'played'] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors
              ${filter === f ? 'bg-gold-500 text-pitch-900' : 'glass text-gray-400 hover:text-white'}`}
          >
            {f === 'all' ? 'Todos' : f === 'pending' ? 'Pendientes' : 'Jugados'}
          </button>
        ))}
      </div>

      {/* Match list */}
      <div className="space-y-2">
        {filtered.map(match => (
          <div
            key={match.id}
            className="glass rounded-xl px-4 py-3 flex items-center gap-4 hover:bg-white/8 transition-colors"
          >
            {/* Status icon */}
            <div className="shrink-0">
              {match.home_score !== null ? (
                <CheckCircle size={18} className="text-green-400" />
              ) : match.is_locked ? (
                <Lock size={18} className="text-gray-500" />
              ) : (
                <Clock size={18} className="text-gray-600" />
              )}
            </div>

            {/* Teams + result */}
            <div className="flex-1 flex items-center gap-2 min-w-0">
              {match.group_name && (
                <span className="text-xs text-gray-500 shrink-0">G{match.group_name}</span>
              )}
              <span className="text-sm font-medium text-white truncate">
                {getFlag(match.home_team)} {match.home_team}
              </span>
              {match.home_score !== null ? (
                <span className="text-gold-400 font-black shrink-0">
                  {match.home_score}–{match.away_score}
                </span>
              ) : (
                <span className="text-gray-600 shrink-0">vs</span>
              )}
              <span className="text-sm font-medium text-white truncate">
                {match.away_team} {getFlag(match.away_team)}
              </span>
            </div>

            {/* Date */}
            <span className="text-xs text-gray-500 hidden sm:block shrink-0">
              {format(new Date(match.match_date), 'd MMM', { locale: es })}
            </span>

            {/* Actions */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => toggleLock(match)}
                title={match.is_locked ? 'Desbloquear predicciones' : 'Bloquear predicciones'}
                className="p-1.5 rounded-lg text-gray-500 hover:text-white hover:bg-white/10 transition-colors"
              >
                {match.is_locked ? <Lock size={14} /> : <Unlock size={14} />}
              </button>
              <button
                onClick={() => openMatch(match)}
                className="btn-primary py-1.5 px-3 text-xs"
              >
                {match.home_score !== null ? 'Editar' : 'Resultado'}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal: Enter result */}
      {selected && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass rounded-2xl p-6 w-full max-w-sm animate-slide-up">
            <h2 className="text-lg font-bold text-white mb-1 text-center">Ingresar resultado</h2>
            <p className="text-gray-400 text-sm text-center mb-6">
              {getFlag(selected.home_team)} {selected.home_team} vs {selected.away_team} {getFlag(selected.away_team)}
            </p>

            <div className="flex items-center justify-center gap-4 mb-6">
              <div className="text-center">
                <div className="text-xs text-gray-500 mb-1">{selected.home_team}</div>
                <input
                  type="number"
                  min={0}
                  value={homeInput}
                  onChange={e => setHomeInput(e.target.value)}
                  className="score-input w-16 h-16 text-2xl"
                  autoFocus
                />
              </div>
              <span className="text-2xl text-gray-500 font-bold mt-4">—</span>
              <div className="text-center">
                <div className="text-xs text-gray-500 mb-1">{selected.away_team}</div>
                <input
                  type="number"
                  min={0}
                  value={awayInput}
                  onChange={e => setAwayInput(e.target.value)}
                  className="score-input w-16 h-16 text-2xl"
                />
              </div>
            </div>

            {selected.predictions && selected.predictions.length > 0 && (
              <div className="mb-4 p-3 bg-pitch-800/50 rounded-xl border border-white/5">
                <div className="flex items-center gap-1 text-xs text-gray-400 mb-2">
                  <Users size={12} /> {selected.predictions.length} predicciones
                </div>
                <div className="space-y-1 max-h-32 overflow-y-auto">
                  {selected.predictions.map(p => (
                    <div key={p.id} className="flex justify-between text-xs text-gray-500">
                      <span>Jugador</span>
                      <span className="font-mono">{p.home_score}–{p.away_score}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex gap-3">
              <button
                onClick={() => setSelected(null)}
                className="btn-ghost flex-1"
              >
                Cancelar
              </button>
              <button
                onClick={saveResult}
                disabled={saving || homeInput === '' || awayInput === ''}
                className="btn-primary flex-1"
              >
                {saving ? 'Guardando...' : 'Confirmar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
