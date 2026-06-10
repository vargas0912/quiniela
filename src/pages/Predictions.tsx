import { useEffect, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { MatchCard } from '../components/MatchCard'
import { STAGE_LABELS } from '../lib/scoring'
import type { Match, Prediction, Stage } from '../types'

const STAGE_ORDER: Stage[] = ['group', 'r32', 'r16', 'qf', 'sf', 'final']

export function Predictions() {
  const { player, loading: authLoading } = useAuth()
  const navigate = useNavigate()
  const [matches, setMatches] = useState<Match[]>([])
  const [predictions, setPredictions] = useState<Map<string, Prediction>>(new Map())
  const [activeGroup, setActiveGroup] = useState<string>('A')
  const [activeStage, setActiveStage] = useState<Stage>('group')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (authLoading) return
    if (!player) { navigate('/login'); return }
    loadData()
  }, [player, authLoading])

  async function loadData() {
    setLoading(true)
    const [matchesRes, predsRes] = await Promise.all([
      supabase.from('matches').select('*').order('match_order'),
      supabase.from('predictions').select('*').eq('player_id', player!.id),
    ])
    if (matchesRes.data) setMatches(matchesRes.data as Match[])
    if (predsRes.data) {
      const map = new Map<string, Prediction>()
      for (const p of predsRes.data as Prediction[]) map.set(p.match_id, p)
      setPredictions(map)
    }
    setLoading(false)
  }

  const handleSave = useCallback(async (matchId: string, home: number, away: number) => {
    const existing = predictions.get(matchId)
    if (existing) {
      await supabase
        .from('predictions')
        .update({ home_score: home, away_score: away })
        .eq('id', existing.id)
    } else {
      await supabase
        .from('predictions')
        .insert({ player_id: player!.id, match_id: matchId, home_score: home, away_score: away })
    }
    setPredictions(prev => {
      const next = new Map(prev)
      next.set(matchId, { ...existing!, match_id: matchId, player_id: player!.id, home_score: home, away_score: away, points: 0 } as Prediction)
      return next
    })
  }, [player, predictions])

  const groups = [...new Set(matches.filter(m => m.stage === 'group').map(m => m.group_name).filter(Boolean))].sort() as string[]
  const stages = [...new Set(matches.map(m => m.stage))] as Stage[]

  const groupMatches = matches.filter(m => m.stage === 'group' && m.group_name === activeGroup)
  const stageMatches = matches.filter(m => m.stage === activeStage && m.stage !== 'group')

  const predCount = predictions.size
  const groupMatchCount = matches.filter(m => m.stage === 'group').length

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-gold-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="animate-fade-in">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-white mb-1">Mis predicciones</h1>
        <p className="text-gray-400 text-sm">
          {predCount} de {groupMatchCount}+ partidos predichos
        </p>
      </div>

      {/* Stage selector */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-1 scrollbar-none">
        {STAGE_ORDER.filter(s => stages.includes(s)).map(stage => (
          <button
            key={stage}
            onClick={() => setActiveStage(stage)}
            className={`shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors
              ${activeStage === stage
                ? 'bg-gold-500 text-pitch-900'
                : 'glass text-gray-400 hover:text-white'
              }`}
          >
            {STAGE_LABELS[stage]}
          </button>
        ))}
      </div>

      {/* Group tabs (only for group stage) */}
      {activeStage === 'group' && (
        <>
          <div className="flex gap-1.5 mb-6 flex-wrap">
            {groups.map(g => (
              <button
                key={g}
                onClick={() => setActiveGroup(g)}
                className={`w-9 h-9 rounded-lg text-sm font-bold transition-colors
                  ${activeGroup === g
                    ? 'bg-gold-500 text-pitch-900'
                    : 'glass text-gray-400 hover:text-white'
                  }`}
              >
                {g}
              </button>
            ))}
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {groupMatches.map(match => (
              <MatchCard
                key={match.id}
                match={match}
                prediction={predictions.get(match.id)}
                onSave={handleSave}
              />
            ))}
          </div>
        </>
      )}

      {/* Knockout stages */}
      {activeStage !== 'group' && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {stageMatches.length === 0 ? (
            <div className="col-span-full text-center py-16 text-gray-500">
              <p className="text-4xl mb-3">🔒</p>
              <p>Esta fase aún no está disponible.</p>
              <p className="text-sm mt-1">Los partidos se cargarán cuando avance el torneo.</p>
            </div>
          ) : (
            stageMatches.map(match => (
              <MatchCard
                key={match.id}
                match={match}
                prediction={predictions.get(match.id)}
                onSave={handleSave}
              />
            ))
          )}
        </div>
      )}
    </div>
  )
}
