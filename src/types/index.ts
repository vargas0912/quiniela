export type Stage = 'group' | 'r32' | 'r16' | 'qf' | 'sf' | 'final'

export interface Player {
  id: string
  nickname: string
  pin: string
  total_points: number
  is_admin: boolean
  created_at: string
}

export interface Match {
  id: string
  group_name: string | null
  home_team: string
  away_team: string
  home_score: number | null
  away_score: number | null
  match_date: string
  stage: Stage
  match_order: number
  is_locked: boolean
}

export interface Prediction {
  id: string
  player_id: string
  match_id: string
  home_score: number
  away_score: number
  points: number
  created_at: string
}

export interface PredictionWithMatch extends Prediction {
  match: Match
}

export interface LeaderboardEntry {
  id: string
  nickname: string
  total_points: number
  rank: number
}
