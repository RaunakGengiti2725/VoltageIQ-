import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { graphqlRequest } from '../lib/api'

type MatchRow = {
  matchNum: number
  tournamentLevel: string
  hasBeenPlayed: boolean
  scores?: { red?: { totalPoints?: number }, blue?: { totalPoints?: number } }
  teams: { alliance: 'Red' | 'Blue', team: { number: number, name: string, quickStats?: { tot?: { value?: number } } } }[]
}

export default function EventPredictPage() {
  const [season, setSeason] = useState<string>('2024')
  const [code, setCode] = useState<string>('')
  const [submitted, setSubmitted] = useState<{ season: number, code: string } | null>(null)
  const [query, setQuery] = useState<string>('')
  const [debounced, setDebounced] = useState<string>('')
  const [sortBy, setSortBy] = useState<'match'>('match')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc')
  const [filterTeam, setFilterTeam] = useState<string>('')

  const { data, isFetching, error } = useQuery({
    queryKey: ['event-predict', submitted?.season, submitted?.code],
    queryFn: async () => {
      if (!submitted) return null
      const q = `query($season:Int!,$code:String!){
        eventByCode(season:$season, code:$code){
          name code season
          matches{
            matchNum tournamentLevel hasBeenPlayed
            scores{ ... on MatchScores2024 { red { totalPoints } blue { totalPoints } } }
            teams{ alliance team{ number name quickStats(season:$season){ tot{ value } } } }
          }
        }
      }`
      return graphqlRequest<{ eventByCode: { name: string, code: string, season: number, matches: MatchRow[] } }>(q, submitted)
    },
    enabled: !!submitted,
  })

  // Live typeahead suggestions by location/name
  useEffect(() => {
    const t = setTimeout(() => setDebounced(query.trim()), 250)
    return () => clearTimeout(t)
  }, [query])

  const sugg = useQuery({
    queryKey: ['event-suggest', submitted?.season, submitted?.code],
    queryFn: async () => {
      if (!submitted) return null
      const q = `query($season:Int!,$text:String){ eventsSearch(season:$season, searchText:$text, limit:5){ code name } }`
      return graphqlRequest<{ eventsSearch: { code: string; name: string }[] }>(q, { season: submitted.season, text: submitted.code })
    },
    enabled: !!submitted && !data?.eventByCode,
  })

  const live = useQuery({
    queryKey: ['event-live', season, debounced],
    queryFn: async () => {
      const q = `query($season:Int!,$text:String){ eventsSearch(season:$season, searchText:$text, limit:10){
        code name season start end location { city state country }
      }}`
      return graphqlRequest<{ eventsSearch: { code: string; name: string; season: number; start: string; end: string; location?: { city?: string; state?: string; country?: string } }[] }>(q, { season: parseInt(season), text: debounced })
    },
    enabled: debounced.length >= 2,
    staleTime: 30_000,
  })

  function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    const s = parseInt(season)
    let c = code.trim()
    if (!c && live.data?.eventsSearch?.length) {
      const first = live.data.eventsSearch[0]
      c = first.code
    }
    if (!s || !c) return
    setSubmitted({ season: s, code: c })
  }

  const rows: (MatchRow & { predRed: number, predBlue: number, pctRed: number, pctBlue: number, redTeams: number[], blueTeams: number[] })[] = []
  const ev = data?.eventByCode
  if (ev?.matches) {
    for (const m of ev.matches) {
      const redTeams = m.teams.filter(t => t.alliance === 'Red').map(t => t.team.number)
      const blueTeams = m.teams.filter(t => t.alliance === 'Blue').map(t => t.team.number)
      const redExp = m.teams.filter(t => t.alliance === 'Red').reduce((s, t) => s + (t.team.quickStats?.tot?.value ?? 0), 0)
      const blueExp = m.teams.filter(t => t.alliance === 'Blue').reduce((s, t) => s + (t.team.quickStats?.tot?.value ?? 0), 0)
      const total = redExp + blueExp
      const pctRed = total > 0 ? Math.round((redExp / total) * 100) : 0
      const pctBlue = total > 0 ? 100 - pctRed : 0
      rows.push({ ...m, predRed: Math.round(redExp), predBlue: Math.round(blueExp), pctRed, pctBlue, redTeams, blueTeams })
    }
  }

  const filtered = (() => {
    const n = parseInt(filterTeam)
    if (!Number.isFinite(n)) return rows
    return rows.filter(r => r.redTeams.includes(n) || r.blueTeams.includes(n))
  })()

  const sorted = [...filtered].sort((a, b) => {
    const cmp = a.matchNum - b.matchNum
    return sortDir === 'asc' ? cmp : -cmp
  })

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="mx-auto max-w-7xl px-6">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-black text-black mb-4">Event Match Predictions</h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Analyze entire FTC events with AI-powered match predictions. Get win probabilities for all matches based on team performance data.
          </p>
        </div>

        {/* Search Form */}
        <div className="bg-gradient-card rounded-2xl shadow-xl border-2 border-blue-100 p-8 mb-8">
          <div className="flex items-center mb-6">
            <div className="w-12 h-12 bg-gradient-primary rounded-xl flex items-center justify-center mr-4">
              <span className="text-white text-xl">🔍</span>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-black">Find Event</h2>
              <p className="text-gray-600">Search for an FTC event to analyze match predictions</p>
            </div>
          </div>

          <form onSubmit={onSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-bold text-black mb-2">Season</label>
                <input
                  value={season}
                  onChange={(e) => setSeason(e.target.value.replace(/[^0-9]/g, ''))}
                  placeholder="2024"
                  className="w-full rounded-xl border-2 border-blue-200 px-4 py-3 focus:border-blue-600 focus:outline-none focus:ring-4 focus:ring-blue-100 transition-all duration-200"
                />
              </div>
              
              <div className="md:col-span-2 relative">
                <label className="block text-sm font-bold text-black mb-2">Event Search</label>
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Type city, venue, or event name..."
                  className="w-full rounded-xl border-2 border-blue-200 px-4 py-3 focus:border-blue-600 focus:outline-none focus:ring-4 focus:ring-blue-100 transition-all duration-200"
                />
                
                {/* Live Search Dropdown */}
                {debounced.length >= 2 && live.data?.eventsSearch && (
                  <div className="absolute z-20 mt-2 w-full bg-white rounded-xl border-2 border-blue-100 shadow-xl max-h-80 overflow-y-auto">
                    {live.data.eventsSearch.length === 0 && (
                      <div className="px-4 py-3 text-gray-600">No events found</div>
                    )}
                    {live.data.eventsSearch.map((ev) => (
                      <button
                        type="button"
                        key={ev.code}
                        className="w-full text-left px-4 py-3 hover:bg-blue-50 transition-colors border-b border-gray-100 last:border-b-0"
                        onClick={() => {
                          setQuery(`${ev.location?.city ? ev.location.city + ' – ' : ''}${ev.name}`)
                          setCode(ev.code)
                          setSeason(String(ev.season))
                          setSubmitted({ season: ev.season, code: ev.code })
                        }}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="font-semibold text-black">
                              {ev.location?.city && <span className="text-blue-600">{ev.location.city} · </span>}
                              {ev.name}
                            </div>
                            <div className="text-sm text-gray-600">{ev.code}</div>
                          </div>
                          <div className="text-sm text-gray-500">
                            {new Date(ev.start).toLocaleDateString()}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              
              <div className="flex items-end">
                <button 
                  type="submit" 
                  className="w-full px-6 py-3 bg-gradient-primary text-white font-bold rounded-xl hover:shadow-lg transition-all duration-200 transform hover:-translate-y-1"
                >
                  Analyze Event
                </button>
              </div>
            </div>
          </form>
        </div>

        {/* Loading State */}
        {isFetching && (
          <div className="text-center py-12">
            <div className="animate-spin w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-gray-600 text-lg">Analyzing event matches...</p>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border-2 border-red-200 rounded-2xl p-8 text-center">
            <div className="w-16 h-16 bg-red-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <span className="text-red-600 text-2xl">⚠️</span>
            </div>
            <h3 className="text-xl font-bold text-red-800 mb-2">Error Loading Event</h3>
            <p className="text-red-600">{String(error)}</p>
          </div>
        )}

        {/* Event Not Found */}
        {submitted && !ev && !isFetching && !error && (
          <div className="bg-yellow-50 border-2 border-yellow-200 rounded-2xl p-8">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-yellow-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <span className="text-yellow-600 text-2xl">🔍</span>
              </div>
              <h3 className="text-xl font-bold text-black mb-2">Event Not Found</h3>
              <p className="text-gray-600">No event found for season {submitted.season} and code "{submitted.code}"</p>
            </div>
            
            {sugg.data?.eventsSearch?.length && (
              <div>
                <h4 className="font-bold text-black mb-3">Did you mean:</h4>
                <div className="space-y-2">
                  {sugg.data.eventsSearch.map((e) => (
                    <button 
                      key={e.code}
                      className="block w-full text-left px-4 py-3 bg-white rounded-lg hover:bg-gray-50 transition-colors"
                      onClick={() => setSubmitted({ season: parseInt(season), code: e.code })}
                    >
                      <span className="font-semibold text-blue-600">{e.code}</span>
                      <span className="text-gray-600 ml-2">– {e.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Results Section */}
        {ev && (
          <div>
            {/* Event Header */}
            <div className="bg-gradient-card rounded-2xl shadow-xl border-2 border-blue-100 p-8 mb-8">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-3xl font-bold text-black mb-2">{ev.name}</h2>
                  <div className="flex items-center space-x-4 text-gray-600">
                    <span className="flex items-center">
                      <span className="w-2 h-2 bg-blue-600 rounded-full mr-2"></span>
                      Season {ev.season}
                    </span>
                    <span className="flex items-center">
                      <span className="w-2 h-2 bg-yellow-500 rounded-full mr-2"></span>
                      Event Code: {ev.code}
                    </span>
                    <span className="flex items-center">
                      <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                      {rows.length} Matches
                    </span>
                  </div>
                </div>
                
                {/* Filters */}
                <div className="flex items-center space-x-4">
                  <div>
                    <label className="block text-sm font-bold text-black mb-1">Filter by Team</label>
                    <input 
                      value={filterTeam} 
                      onChange={(e) => setFilterTeam(e.target.value.replace(/[^0-9]/g, ''))} 
                      placeholder="Team #" 
                      className="w-24 rounded-lg border-2 border-blue-200 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Matches Table */}
            <div className="bg-white rounded-2xl shadow-xl overflow-hidden border-2 border-blue-100">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gradient-primary">
                      <th className="px-6 py-4 text-left text-sm font-bold text-white uppercase tracking-wide">Match</th>
                      <th className="px-6 py-4 text-left text-sm font-bold text-white uppercase tracking-wide">Red Alliance</th>
                      <th className="px-6 py-4 text-left text-sm font-bold text-white uppercase tracking-wide">Blue Alliance</th>
                      <th className="px-6 py-4 text-center text-sm font-bold text-white uppercase tracking-wide">Predicted Score</th>
                      <th className="px-6 py-4 text-center text-sm font-bold text-white uppercase tracking-wide">Win Probability</th>
                      <th className="px-6 py-4 text-center text-sm font-bold text-white uppercase tracking-wide">Actual Score</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {sorted.map((match, idx) => (
                      <tr 
                        key={idx} 
                        className="hover:bg-blue-50 transition-colors duration-200 animate-fade-in"
                        style={{ animationDelay: `${idx * 0.02}s` }}
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center">
                            <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center mr-3">
                              <span className="text-gray-600 font-bold text-sm">{match.matchNum}</span>
                            </div>
                            <div>
                              <div className="font-semibold text-black">{match.tournamentLevel}</div>
                              <div className="text-sm text-gray-600">Match {match.matchNum}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="space-y-1">
                            {match.redTeams.map(team => (
                              <div key={team} className="text-sm">
                                <span className="inline-flex items-center px-2 py-1 bg-red-100 text-red-800 rounded-lg font-semibold">
                                  {team}
                                </span>
                              </div>
                            ))}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="space-y-1">
                            {match.blueTeams.map(team => (
                              <div key={team} className="text-sm">
                                <span className="inline-flex items-center px-2 py-1 bg-blue-100 text-blue-800 rounded-lg font-semibold">
                                  {team}
                                </span>
                              </div>
                            ))}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <div className="text-sm text-gray-600">
                            <span className="text-red-600 font-semibold">{match.predRed}</span>
                            {' - '}
                            <span className="text-blue-600 font-semibold">{match.predBlue}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <div className="flex items-center justify-center space-x-2">
                            <div className="text-sm">
                              <span className="text-red-600 font-bold">{match.pctRed}%</span>
                              <span className="text-gray-400 mx-1">vs</span>
                              <span className="text-blue-600 font-bold">{match.pctBlue}%</span>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-center">
                          {match.hasBeenPlayed ? (
                            <div className="text-sm">
                              <span className="text-red-600 font-semibold">
                                {match.scores?.red?.totalPoints ?? '—'}
                              </span>
                              {' - '}
                              <span className="text-blue-600 font-semibold">
                                {match.scores?.blue?.totalPoints ?? '—'}
                              </span>
                            </div>
                          ) : (
                            <span className="text-gray-400 text-sm">Not played</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Info Section */}
        {!submitted && (
          <div className="bg-gradient-card rounded-2xl shadow-xl border-2 border-blue-100 p-8">
            <div className="flex items-center mb-6">
              <div className="w-12 h-12 bg-blue-800 rounded-xl flex items-center justify-center mr-4">
                <span className="text-white text-xl">ℹ️</span>
              </div>
              <div>
                <h3 className="text-2xl font-bold text-black">About Event Predictions</h3>
                <p className="text-gray-600">How we analyze entire FTC events</p>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <span className="text-white text-xl">🎯</span>
                </div>
                <h4 className="text-lg font-bold text-black mb-3">Match-by-Match Analysis</h4>
                <p className="text-gray-600 text-sm">
                  Get win probabilities for every match in the event based on team performance data.
                </p>
              </div>
              
              <div className="text-center">
                <div className="w-16 h-16 bg-yellow-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <span className="text-white text-xl">📊</span>
                </div>
                <h4 className="text-lg font-bold text-black mb-3">Real-time Results</h4>
                <p className="text-gray-600 text-sm">
                  Compare predictions with actual match results to validate prediction accuracy.
                </p>
              </div>
              
              <div className="text-center">
                <div className="w-16 h-16 bg-blue-800 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <span className="text-white text-xl">🔍</span>
                </div>
                <h4 className="text-lg font-bold text-black mb-3">Team Filtering</h4>
                <p className="text-gray-600 text-sm">
                  Filter matches by specific teams to track their performance throughout the event.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}