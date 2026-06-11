// World Cup 2026 — USA · Canada · Mexico
// Groups and fixtures from official FIFA draw (Dec 5, 2025)

export const TEAM_FLAGS: Record<string, string> = {
  // Group A
  'Mexico': '🇲🇽',
  'South Africa': '🇿🇦',
  'South Korea': '🇰🇷',
  'Czechia': '🇨🇿',
  // Group B
  'Canada': '🇨🇦',
  'Bosnia & Herzegovina': '🇧🇦',
  'Qatar': '🇶🇦',
  'Switzerland': '🇨🇭',
  // Group C
  'Brazil': '🇧🇷',
  'Morocco': '🇲🇦',
  'Haiti': '🇭🇹',
  'Scotland': '🏴󠁧󠁢󠁳󠁣󠁿',
  // Group D
  'USA': '🇺🇸',
  'Paraguay': '🇵🇾',
  'Australia': '🇦🇺',
  'Türkiye': '🇹🇷',
  // Group E
  'Germany': '🇩🇪',
  'Curaçao': '🇨🇼',
  'Ivory Coast': '🇨🇮',
  'Ecuador': '🇪🇨',
  // Group F
  'Netherlands': '🇳🇱',
  'Japan': '🇯🇵',
  'Sweden': '🇸🇪',
  'Tunisia': '🇹🇳',
  // Group G
  'Belgium': '🇧🇪',
  'Egypt': '🇪🇬',
  'Iran': '🇮🇷',
  'New Zealand': '🇳🇿',
  // Group H
  'Spain': '🇪🇸',
  'Cape Verde': '🇨🇻',
  'Saudi Arabia': '🇸🇦',
  'Uruguay': '🇺🇾',
  // Group I
  'France': '🇫🇷',
  'Senegal': '🇸🇳',
  'Iraq': '🇮🇶',
  'Norway': '🇳🇴',
  // Group J
  'Argentina': '🇦🇷',
  'Algeria': '🇩🇿',
  'Austria': '🇦🇹',
  'Jordan': '🇯🇴',
  // Group K
  'Portugal': '🇵🇹',
  'DR Congo': '🇨🇩',
  'Uzbekistan': '🇺🇿',
  'Colombia': '🇨🇴',
  // Group L
  'England': '🏴󠁧󠁢󠁥󠁮󠁧󠁿',
  'Croatia': '🇭🇷',
  'Ghana': '🇬🇭',
  'Panama': '🇵🇦',
}

export interface GroupData {
  name: string
  teams: string[]
}

// Official groups — FIFA draw December 5, 2025
export const WC2026_GROUPS: GroupData[] = [
  { name: 'A', teams: ['Mexico', 'South Africa', 'South Korea', 'Czechia'] },
  { name: 'B', teams: ['Canada', 'Bosnia & Herzegovina', 'Qatar', 'Switzerland'] },
  { name: 'C', teams: ['Brazil', 'Morocco', 'Haiti', 'Scotland'] },
  { name: 'D', teams: ['USA', 'Paraguay', 'Australia', 'Türkiye'] },
  { name: 'E', teams: ['Germany', 'Curaçao', 'Ivory Coast', 'Ecuador'] },
  { name: 'F', teams: ['Netherlands', 'Japan', 'Sweden', 'Tunisia'] },
  { name: 'G', teams: ['Belgium', 'Egypt', 'Iran', 'New Zealand'] },
  { name: 'H', teams: ['Spain', 'Cape Verde', 'Saudi Arabia', 'Uruguay'] },
  { name: 'I', teams: ['France', 'Senegal', 'Iraq', 'Norway'] },
  { name: 'J', teams: ['Argentina', 'Algeria', 'Austria', 'Jordan'] },
  { name: 'K', teams: ['Portugal', 'DR Congo', 'Uzbekistan', 'Colombia'] },
  { name: 'L', teams: ['England', 'Croatia', 'Ghana', 'Panama'] },
]

export function getFlag(team: string): string {
  return TEAM_FLAGS[team] ?? '🏳️'
}
