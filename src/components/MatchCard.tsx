import { useState } from 'react'
import { Lock, Clock } from 'lucide-react'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import type { Match, Prediction } from '../types'
import { getFlag } from '../data/wc2026'
import { calculatePoints, getPointsColor } from '../lib/scoring'

interface Props {
  match: Match
  prediction?: Prediction
  onSave?: (matchId: string, home: number, away: number) => Promise<void>
  readOnly?: boolean
}

export function MatchCard({ match, prediction, onSave, readOnly = false }: Props) {
  const [home, setHome] = useState<string>(prediction?.home_score?.toString() ?? '')
  const [away, setAway] = useState<string>(prediction?.away_score?.toString() ?? '')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const isPlayed = match.home_score !== null && match.away_score !== null
  const isLocked = match.is_locked || isPlayed

  const earnedPoints = isPlayed && prediction
    ? calculatePoints(
        { home_score: prediction.home_score, away_score: prediction.away_score },
        { home_score: match.home_score!, away_score: match.away_score! },
        match.stage
      )
    : null

  async function handleSave() {
    if (!onSave) return
    const h = parseInt(home)
    const a = parseInt(away)
    if (isNaN(h) || isNaN(a) || h < 0 || a < 0) return
    setSaving(true)
    await onSave(match.id, h, a)
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const hasChanged =
    home !== (prediction?.home_score?.toString() ?? '') ||
    away !== (prediction?.away_score?.toString() ?? '')

  return (
    <div className={`glass rounded-2xl p-4 transition-all duration-200 ${isLocked ? 'opacity-90' : 'hover:bg-white/8'}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        {match.group_name && (
          <span className="badge bg-white/10 text-gray-300">Grupo {match.group_name}</span>
        )}
        {!match.group_name && (
          <span className="badge bg-gold-500/20 text-gold-400">{match.stage.toUpperCase()}</span>
        )}
        <div className="flex items-center gap-1.5 text-xs text-gray-400">
          {isLocked ? (
            <Lock size={11} className="text-gray-500" />
          ) : (
            <Clock size={11} />
          )}
          <span>
            {format(new Date(match.match_date), "d MMM · HH:mm", { locale: es })}
          </span>
        </div>
      </div>

      {/* Teams + Score */}
      <div className="flex items-center gap-3">
        {/* Home team */}
        <div className="flex-1 text-right">
          <div className="text-2xl mb-1">{getFlag(match.home_team)}</div>
          <div className="text-sm font-medium text-white leading-tight">{match.home_team}</div>
        </div>

        {/* Score area */}
        <div className="flex flex-col items-center gap-1.5 shrink-0">
          {isPlayed ? (
            // Official result
            <div className="flex items-center gap-1">
              <span className="w-10 h-10 flex items-center justify-center text-xl font-bold bg-pitch-800 rounded-lg border border-white/20 text-white">
                {match.home_score}
              </span>
              <span className="text-gray-500 text-sm font-bold">-</span>
              <span className="w-10 h-10 flex items-center justify-center text-xl font-bold bg-pitch-800 rounded-lg border border-white/20 text-white">
                {match.away_score}
              </span>
            </div>
          ) : readOnly || isLocked ? (
            <div className="flex items-center gap-1">
              <span className="w-10 h-10 flex items-center justify-center bg-pitch-800 rounded-lg border border-white/20 text-gray-500 font-bold">
                {prediction?.home_score ?? '-'}
              </span>
              <span className="text-gray-500 text-sm font-bold">-</span>
              <span className="w-10 h-10 flex items-center justify-center bg-pitch-800 rounded-lg border border-white/20 text-gray-500 font-bold">
                {prediction?.away_score ?? '-'}
              </span>
            </div>
          ) : (
            // Editable inputs
            <div className="flex items-center gap-1">
              <input
                type="number"
                min={0}
                max={99}
                value={home}
                onChange={e => setHome(e.target.value)}
                className="score-input"
                placeholder="0"
              />
              <span className="text-gray-500 text-sm font-bold">-</span>
              <input
                type="number"
                min={0}
                max={99}
                value={away}
                onChange={e => setAway(e.target.value)}
                className="score-input"
                placeholder="0"
              />
            </div>
          )}

          {/* Points badge */}
          {earnedPoints !== null && (
            <span className={`text-xs font-bold ${getPointsColor(earnedPoints)}`}>
              +{earnedPoints} pts
            </span>
          )}

          {/* My prediction (when match is played) */}
          {isPlayed && prediction && (
            <span className="text-xs text-gray-500">
              Tu pred: {prediction.home_score}-{prediction.away_score}
            </span>
          )}
        </div>

        {/* Away team */}
        <div className="flex-1">
          <div className="text-2xl mb-1">{getFlag(match.away_team)}</div>
          <div className="text-sm font-medium text-white leading-tight">{match.away_team}</div>
        </div>
      </div>

      {/* Save button */}
      {!readOnly && !isLocked && onSave && (
        <button
          onClick={handleSave}
          disabled={saving || !hasChanged || home === '' || away === ''}
          className={`mt-3 w-full py-2 rounded-xl text-sm font-semibold transition-all duration-200
            ${saved
              ? 'bg-green-600/30 text-green-400'
              : hasChanged && home !== '' && away !== ''
              ? 'bg-gold-500/20 hover:bg-gold-500/30 text-gold-400 active:scale-[0.98]'
              : 'bg-white/5 text-gray-600 cursor-not-allowed'
            }`}
        >
          {saving ? 'Guardando...' : saved ? '✓ Guardado' : 'Guardar predicción'}
        </button>
      )}
    </div>
  )
}
