import { useEffect, useState } from 'react'
import { Trophy, TrendingUp, Medal } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import type { LeaderboardEntry } from '../types'

const MEDALS = ['🥇', '🥈', '🥉']

export function Leaderboard() {
  const { player } = useAuth()
  const [entries, setEntries] = useState<LeaderboardEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [total, setTotal] = useState(0)

  useEffect(() => {
    loadLeaderboard()

    // Real-time updates when predictions change
    const channel = supabase
      .channel('leaderboard-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'players' }, loadLeaderboard)
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [])

  async function loadLeaderboard() {
    const { data, count } = await supabase
      .from('players')
      .select('id, nickname, total_points', { count: 'exact' })
      .order('total_points', { ascending: false })

    if (data) {
      setEntries(data.map((p, i) => ({ ...p, rank: i + 1 } as LeaderboardEntry)))
      setTotal(count ?? 0)
    }
    setLoading(false)
  }

  const myRank = entries.find(e => e.id === player?.id)?.rank
  const maxPoints = entries[0]?.total_points ?? 1

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-gold-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="animate-fade-in max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-black text-white mb-1 flex items-center gap-3">
            <Trophy className="text-gold-400" size={28} /> Clasificación
          </h1>
          <p className="text-gray-400 text-sm">{total} participantes</p>
        </div>
        {myRank && (
          <div className="glass rounded-xl px-4 py-3 text-center">
            <div className="text-xs text-gray-400 mb-0.5">Tu posición</div>
            <div className="text-2xl font-black text-gold-400">#{myRank}</div>
          </div>
        )}
      </div>

      {/* Podium (top 3) */}
      {entries.length >= 3 && (
        <div className="flex items-end justify-center gap-3 mb-8 h-36">
          {[entries[1], entries[0], entries[2]].map((entry, i) => {
            const heights = ['h-24', 'h-36', 'h-20']
            const colors = [
              'bg-gray-400/20 border-gray-400/30',
              'bg-gold-500/20 border-gold-500/40',
              'bg-amber-700/20 border-amber-700/30',
            ]
            const textColors = ['text-gray-300', 'text-gold-400', 'text-amber-600']
            const originalIdx = i === 0 ? 1 : i === 1 ? 0 : 2

            return (
              <div
                key={entry.id}
                className={`flex flex-col items-center justify-end flex-1 ${heights[i]} rounded-t-xl border ${colors[i]} px-2 pb-3 relative
                  ${entry.id === player?.id ? 'ring-2 ring-gold-500/50' : ''}`}
              >
                <div className="text-2xl absolute -top-4">{MEDALS[originalIdx]}</div>
                <div className="font-bold text-sm text-white truncate w-full text-center">
                  {entry.nickname}
                </div>
                <div className={`text-xs font-black ${textColors[i]}`}>
                  {entry.total_points} pts
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Full table */}
      <div className="glass rounded-2xl overflow-hidden">
        {entries.length === 0 ? (
          <div className="text-center py-16 text-gray-500">
            <Medal size={40} className="mx-auto mb-3 opacity-30" />
            <p>Aún no hay participantes.</p>
            <p className="text-sm mt-1">¡Comparte el link con tus compañeros!</p>
          </div>
        ) : (
          <div className="divide-y divide-white/5">
            {entries.map((entry, idx) => {
              const isMe = entry.id === player?.id
              const barWidth = maxPoints > 0 ? (entry.total_points / maxPoints) * 100 : 0

              return (
                <div
                  key={entry.id}
                  className={`flex items-center gap-4 px-5 py-4 transition-colors
                    ${isMe ? 'bg-gold-500/10' : 'hover:bg-white/3'}`}
                >
                  {/* Rank */}
                  <div className="w-8 text-center shrink-0">
                    {idx < 3 ? (
                      <span className="text-xl">{MEDALS[idx]}</span>
                    ) : (
                      <span className="text-gray-500 font-bold text-sm">{entry.rank}</span>
                    )}
                  </div>

                  {/* Name */}
                  <div className="flex-1 min-w-0">
                    <div className={`font-semibold truncate ${isMe ? 'text-gold-400' : 'text-white'}`}>
                      {entry.nickname} {isMe && <span className="text-xs opacity-60">(tú)</span>}
                    </div>
                    {/* Progress bar */}
                    <div className="mt-1.5 h-1 bg-white/5 rounded-full overflow-hidden w-full">
                      <div
                        className={`h-full rounded-full transition-all duration-700 ${
                          isMe ? 'bg-gold-500' : idx < 3 ? 'bg-green-500' : 'bg-pitch-500'
                        }`}
                        style={{ width: `${barWidth}%` }}
                      />
                    </div>
                  </div>

                  {/* Points */}
                  <div className="text-right shrink-0">
                    <div className={`font-black text-lg ${isMe ? 'text-gold-400' : 'text-white'}`}>
                      {entry.total_points}
                    </div>
                    <div className="text-xs text-gray-500">pts</div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      <p className="text-center text-xs text-gray-600 mt-4 flex items-center justify-center gap-1">
        <TrendingUp size={12} /> Clasificación en tiempo real
      </p>
    </div>
  )
}
