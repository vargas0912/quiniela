import type { Stage } from '../types'

const STAGE_MULTIPLIER: Record<Stage, number> = {
  group: 1,
  r32: 2,
  r16: 3,
  qf: 4,
  sf: 5,
  final: 6,
}

export const STAGE_LABELS: Record<Stage, string> = {
  group: 'Fase de grupos',
  r32: 'Ronda de 32',
  r16: 'Octavos de final',
  qf: 'Cuartos de final',
  sf: 'Semifinal',
  final: 'Final',
}

export function calculatePoints(
  prediction: { home_score: number; away_score: number },
  result: { home_score: number; away_score: number },
  stage: Stage = 'group'
): number {
  const multiplier = STAGE_MULTIPLIER[stage]
  if (
    prediction.home_score === result.home_score &&
    prediction.away_score === result.away_score
  ) {
    return 3 * multiplier
  }
  const predResult = Math.sign(prediction.home_score - prediction.away_score)
  const realResult = Math.sign(result.home_score - result.away_score)
  if (predResult === realResult) return 1 * multiplier
  return 0
}

export function getResultLabel(home: number, away: number): string {
  if (home > away) return 'Local'
  if (away > home) return 'Visitante'
  return 'Empate'
}

export function getPointsColor(points: number, max = 3): string {
  if (points === 0) return 'text-red-400'
  if (points >= max) return 'text-gold-400'
  return 'text-green-400'
}
