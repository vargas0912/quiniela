import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CheckCircle, Clock, Lock, Unlock, AlertCircle, Users, Shield, ShieldOff, Trophy, Target, CalendarDays } from 'lucide-react'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { calculatePoints } from '../lib/scoring'
import { getFlag } from '../data/wc2026'
import type { Match, Player, Prediction, Stage } from '../types'

interface MatchWithPreds extends Match {
  predictions?: Prediction[]
}

interface PlayerWithStats extends Player {
  prediction_count: number
}

export function Admin() {
  const { player } = useAuth()
  const navigate = useNavigate()
  const [tab, setTab] = useState<'matches' | 'players'>('matches')
  const [matches, setMatches] = useState<MatchWithPreds[]>([])
  const [players, setPlayers] = useState<PlayerWithStats[]>([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState<MatchWithPreds | null>(null)
  const [homeInput, setHomeInput] = useState('')
  const [awayInput, setAwayInput] = useState('')
  const [saving, setSaving] = useState(false)
  const [togglingAdmin, setTogglingAdmin] = useState<string | null>(null)
  const [filter, setFilter] = useState<'all' | 'pending' | 'played'>('pending')

  const { loading: authLoading } = useAuth()

  useEffect(() => {
    if (authLoading) return
    if (!player) { navigate('/login'); return }
    if (!player.is_admin) { navigate('/'); return }
    loadAll()
  }, [player, authLoading])

  async function loadAll() {
    setLoading(true)
    await Promise.all([loadMatches(), loadPlayers()])
    setLoading(false)
  }

  async function loadMatches() {
    const { data } = await supabase
      .from('matches')
      .select('*')
      .order('match_order')
    if (data) setMatches(data as Match[])
  }

  async function loadPlayers() {
    const { data: playersData } = await supabase
      .from('players')
      .select('*')
      .order('total_points', { ascending: false })

    if (!playersData) return

    // Count predictions per player
    const { data: predCounts } = await supabase
      .from('predictions')
      .select('player_id')

    const countMap = new Map<string, number>()
    for (const p of predCounts ?? []) {
      countMap.set(p.player_id, (countMap.get(p.player_id) ?? 0) + 1)
    }

    setPlayers(
      (playersData as Player[]).map(p => ({
        ...p,
        prediction_count: countMap.get(p.id) ?? 0,
      }))
    )
  }

  async function toggleAdmin(target: PlayerWithStats) {
    if (target.id === player?.id) return // No puedes quitarte admin a ti mismo
    setTogglingAdmin(target.id)
    await supabase
      .from('players')
      .update({ is_admin: !target.is_admin })
      .eq('id', target.id)
    await loadPlayers()
    setTogglingAdmin(null)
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
      {/* Header */}
      <div className="mb-6 flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-black text-white mb-1">Panel de administración</h1>
          <p className="text-gray-400 text-sm flex items-center gap-1">
            <AlertCircle size={13} className="text-gold-400" />
            Solo visible para administradores
          </p>
        </div>
        <div className="flex items-center gap-3 text-sm text-gray-400">
          <span className="flex items-center gap-1.5"><Users size={14} /> {players.length} participantes</span>
          <span className="flex items-center gap-1.5"><CalendarDays size={14} /> {matches.filter(m => m.home_score !== null).length}/{matches.length} jugados</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b border-white/10 pb-0">
        {([
          { key: 'matches', label: 'Partidos', icon: CalendarDays },
          { key: 'players', label: 'Participantes', icon: Users },
        ] as const).map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors
              ${tab === key
                ? 'border-gold-500 text-gold-400'
                : 'border-transparent text-gray-500 hover:text-white'
              }`}
          >
            <Icon size={15} /> {label}
            {key === 'players' && (
              <span className={`text-xs px-1.5 py-0.5 rounded-full ${tab === key ? 'bg-gold-500/20 text-gold-400' : 'bg-white/10 text-gray-500'}`}>
                {players.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* ── TAB: PARTICIPANTES ── */}
      {tab === 'players' && (
        <div className="glass rounded-2xl overflow-hidden">
          {players.length === 0 ? (
            <div className="text-center py-16 text-gray-500">
              <Users size={40} className="mx-auto mb-3 opacity-30" />
              <p>Aún no hay participantes registrados.</p>
            </div>
          ) : (
            <div className="divide-y divide-white/5">
              {/* Header row */}
              <div className="grid grid-cols-[2rem_1fr_auto_auto_auto_auto] gap-3 px-5 py-2.5 text-xs text-gray-500 uppercase tracking-wider">
                <span>#</span>
                <span>Jugador</span>
                <span className="text-right hidden sm:block">Predicciones</span>
                <span className="text-right">Puntos</span>
                <span className="hidden sm:block">Desde</span>
                <span>Rol</span>
              </div>

              {players.map((p, idx) => {
                const isMe = p.id === player?.id
                return (
                  <div
                    key={p.id}
                    className={`grid grid-cols-[2rem_1fr_auto_auto_auto_auto] gap-3 items-center px-5 py-3.5 transition-colors
                      ${isMe ? 'bg-gold-500/5' : 'hover:bg-white/3'}`}
                  >
                    {/* Rank */}
                    <span className="text-sm font-bold text-gray-500">{idx + 1}</span>

                    {/* Name */}
                    <div className="min-w-0">
                      <div className={`font-semibold truncate ${isMe ? 'text-gold-400' : 'text-white'}`}>
                        {p.nickname}
                        {isMe && <span className="ml-1.5 text-xs text-gold-600">(tú)</span>}
                      </div>
                    </div>

                    {/* Prediction count */}
                    <div className="hidden sm:flex items-center gap-1 text-sm text-gray-400">
                      <Target size={13} className="text-gray-600" />
                      {p.prediction_count}
                    </div>

                    {/* Points */}
                    <div className="flex items-center gap-1 text-sm font-bold text-white">
                      <Trophy size={13} className="text-gold-500" />
                      {p.total_points}
                    </div>

                    {/* Join date */}
                    <span className="hidden sm:block text-xs text-gray-500">
                      {format(new Date(p.created_at), 'd MMM', { locale: es })}
                    </span>

                    {/* Admin toggle */}
                    <div>
                      {isMe ? (
                        <span className="badge bg-gold-500/20 text-gold-400">Admin</span>
                      ) : (
                        <button
                          onClick={() => toggleAdmin(p)}
                          disabled={togglingAdmin === p.id}
                          title={p.is_admin ? 'Quitar permisos de admin' : 'Hacer admin'}
                          className={`flex items-center gap-1 text-xs px-2.5 py-1 rounded-full font-medium transition-all
                            ${p.is_admin
                              ? 'bg-gold-500/20 text-gold-400 hover:bg-red-500/20 hover:text-red-400'
                              : 'bg-white/5 text-gray-500 hover:bg-gold-500/20 hover:text-gold-400'
                            } disabled:opacity-50`}
                        >
                          {togglingAdmin === p.id ? (
                            <span className="w-3 h-3 border border-current border-t-transparent rounded-full animate-spin" />
                          ) : p.is_admin ? (
                            <><Shield size={11} /> Admin</>
                          ) : (
                            <><ShieldOff size={11} /> Jugador</>
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}

      {/* ── TAB: PARTIDOS ── */}
      {tab === 'matches' && (
        <>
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
        </>
      )}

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
