// World Cup 2026 — USA · Canada · Mexico
// Groups based on FIFA draw (Dec 5, 2024). Verify dates vs official FIFA schedule.

export const TEAM_FLAGS: Record<string, string> = {
  // CONCACAF / Hosts
  'USA': '🇺🇸',
  'Mexico': '🇲🇽',
  'Canada': '🇨🇦',
  'Panama': '🇵🇦',
  'Honduras': '🇭🇳',
  'Jamaica': '🇯🇲',
  'El Salvador': '🇸🇻',
  'Cuba': '🇨🇺',
  // CONMEBOL
  'Argentina': '🇦🇷',
  'Brazil': '🇧🇷',
  'Colombia': '🇨🇴',
  'Ecuador': '🇪🇨',
  'Uruguay': '🇺🇾',
  'Venezuela': '🇻🇪',
  'Bolivia': '🇧🇴',
  'Paraguay': '🇵🇾',
  // UEFA
  'Spain': '🇪🇸',
  'France': '🇫🇷',
  'England': '🏴󠁧󠁢󠁥󠁮󠁧󠁿',
  'Germany': '🇩🇪',
  'Portugal': '🇵🇹',
  'Netherlands': '🇳🇱',
  'Belgium': '🇧🇪',
  'Italy': '🇮🇹',
  'Croatia': '🇭🇷',
  'Switzerland': '🇨🇭',
  'Denmark': '🇩🇰',
  'Austria': '🇦🇹',
  'Serbia': '🇷🇸',
  'Turkey': '🇹🇷',
  'Albania': '🇦🇱',
  'Slovenia': '🇸🇮',
  // CAF
  'Morocco': '🇲🇦',
  'Senegal': '🇸🇳',
  'Egypt': '🇪🇬',
  'Nigeria': '🇳🇬',
  'Algeria': '🇩🇿',
  'Cameroon': '🇨🇲',
  "Ivory Coast": '🇨🇮',
  'South Africa': '🇿🇦',
  'Mali': '🇲🇱',
  // AFC
  'Japan': '🇯🇵',
  'South Korea': '🇰🇷',
  'Iran': '🇮🇷',
  'Australia': '🇦🇺',
  'Saudi Arabia': '🇸🇦',
  'Iraq': '🇮🇶',
  'Jordan': '🇯🇴',
  'Uzbekistan': '🇺🇿',
  // OFC
  'New Zealand': '🇳🇿',
}

export interface GroupData {
  name: string
  teams: string[]
}

// Approximate groups — verify against FIFA official schedule
export const WC2026_GROUPS: GroupData[] = [
  { name: 'A', teams: ['USA', 'Panama', 'Bolivia', 'New Zealand'] },
  { name: 'B', teams: ['Mexico', 'Jamaica', 'Ecuador', 'South Africa'] },
  { name: 'C', teams: ['Canada', 'Honduras', 'Serbia', 'Cameroon'] },
  { name: 'D', teams: ['Spain', 'Brazil', 'Japan', 'Morocco'] },
  { name: 'E', teams: ['France', 'Colombia', 'Switzerland', 'Senegal'] },
  { name: 'F', teams: ['England', 'Argentina', 'Australia', 'Algeria'] },
  { name: 'G', teams: ['Portugal', 'Uruguay', 'Iran', 'Nigeria'] },
  { name: 'H', teams: ['Germany', 'Netherlands', 'South Korea', 'Ivory Coast'] },
  { name: 'I', teams: ['Belgium', 'Croatia', 'Saudi Arabia', 'Mali'] },
  { name: 'J', teams: ['Italy', 'Denmark', 'Venezuela', 'Egypt'] },
  { name: 'K', teams: ['Turkey', 'Austria', 'Paraguay', 'Iraq'] },
  { name: 'L', teams: ['Slovenia', 'Albania', 'El Salvador', 'Jordan'] },
]

export interface MatchTemplate {
  group_name: string | null
  home_team: string
  away_team: string
  match_date: string
  stage: string
  match_order: number
}

function generateGroupMatches(): MatchTemplate[] {
  const matches: MatchTemplate[] = []
  let order = 0

  // Base date for group stage: June 12, 2026
  const baseDate = new Date('2026-06-12T20:00:00-05:00')

  WC2026_GROUPS.forEach((group, groupIdx) => {
    const [t1, t2, t3, t4] = group.teams
    const dayOffset = Math.floor(groupIdx / 3)

    const matchdayBase = (md: number) => {
      const d = new Date(baseDate)
      d.setDate(d.getDate() + dayOffset + md * 5)
      return d.toISOString()
    }

    // Matchday 1
    matches.push({ group_name: group.name, home_team: t1, away_team: t3, match_date: matchdayBase(0), stage: 'group', match_order: order++ })
    matches.push({ group_name: group.name, home_team: t2, away_team: t4, match_date: matchdayBase(0), stage: 'group', match_order: order++ })
    // Matchday 2
    matches.push({ group_name: group.name, home_team: t1, away_team: t2, match_date: matchdayBase(1), stage: 'group', match_order: order++ })
    matches.push({ group_name: group.name, home_team: t3, away_team: t4, match_date: matchdayBase(1), stage: 'group', match_order: order++ })
    // Matchday 3 (simultaneous)
    matches.push({ group_name: group.name, home_team: t4, away_team: t1, match_date: matchdayBase(2), stage: 'group', match_order: order++ })
    matches.push({ group_name: group.name, home_team: t3, away_team: t2, match_date: matchdayBase(2), stage: 'group', match_order: order++ })
  })

  return matches
}

export const GROUP_STAGE_MATCHES = generateGroupMatches()

export function getFlag(team: string): string {
  return TEAM_FLAGS[team] ?? '🏳️'
}
