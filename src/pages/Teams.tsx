import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { graphqlRequest } from '../lib/api'
import { Link } from 'react-router-dom'

type Team = { teamNumber: number; teamNameShort?: string; location?: string }

export default function TeamsPage() {
  const [q, setQ] = useState('')
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['teams', q],
    queryFn: async () => {
      if (!q) return [] as Team[]
      const qText = q.trim()
      const gql = `query($text:String,$limit:Int){
        teamsSearch(searchText:$text, limit:$limit){ number name location { city } }
      }`
      const payload = await graphqlRequest<{ teamsSearch: { number: number; name: string; location?: { city?: string } }[] }>(gql, { text: qText, limit: 20 })
      return (payload.teamsSearch ?? []).map(t => ({ teamNumber: t.number, teamNameShort: t.name, location: t.location?.city }))
    },
  })

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="mx-auto max-w-7xl px-6">
        {/* Header */}
        <div className="mb-12 text-center">
          <h1 className="text-5xl font-black text-black mb-4">Team Explorer</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Discover and analyze FTC teams from around the world. Search by team number or name to get started.
          </p>
        </div>

        {/* Search Section */}
        <div className="mb-8">
          <div className="relative max-w-2xl mx-auto">
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search teams (name or number)..."
              className="w-full px-6 py-4 text-lg border-2 border-blue-200 rounded-xl focus:border-blue-600 focus:outline-none focus:ring-4 focus:ring-blue-100 transition-all duration-200 bg-white shadow-lg"
            />
            <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
              <div className="w-8 h-8 bg-gradient-primary rounded-lg flex items-center justify-center">
                <span className="text-white text-sm">🔍</span>
              </div>
            </div>
          </div>
        </div>

        {/* Results Section */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden border-2 border-blue-100">
          {!q && (
            <div className="p-12 text-center">
              <div className="w-20 h-20 bg-gradient-primary rounded-2xl flex items-center justify-center mx-auto mb-6">
                <span className="text-3xl text-white">🤖</span>
              </div>
              <h3 className="text-2xl font-bold text-black mb-4">Ready to Explore?</h3>
              <p className="text-gray-600 max-w-md mx-auto">
                Enter a team name or number in the search box above to start discovering FTC teams and their performance data.
              </p>
            </div>
          )}

          {isLoading && (
            <div className="p-12 text-center">
              <div className="animate-spin w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4"></div>
              <p className="text-gray-600">Searching teams...</p>
            </div>
          )}

          {isError && (
            <div className="p-12 text-center">
              <div className="w-16 h-16 bg-red-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl text-red-600">⚠️</span>
              </div>
              <h3 className="text-xl font-bold text-red-600 mb-2">Search Error</h3>
              <p className="text-gray-600">{(error as Error).message}</p>
            </div>
          )}

          {!isLoading && !isError && q && data && data.length === 0 && (
            <div className="p-12 text-center">
              <div className="w-16 h-16 bg-yellow-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl text-yellow-600">🔍</span>
              </div>
              <h3 className="text-xl font-bold text-black mb-2">No Teams Found</h3>
              <p className="text-gray-600">Try searching with a different team name or number.</p>
            </div>
          )}

          {!isLoading && !isError && data && data.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gradient-primary">
                    <th className="px-6 py-4 text-left text-sm font-bold text-white uppercase tracking-wide">Team Number</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-white uppercase tracking-wide">Team Name</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-white uppercase tracking-wide">Location</th>
                    <th className="px-6 py-4 text-center text-sm font-bold text-white uppercase tracking-wide">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {data.map((team, index) => (
                    <tr 
                      key={team.teamNumber} 
                      className="hover:bg-blue-50 transition-colors duration-200 animate-fade-in"
                      style={{ animationDelay: `${index * 0.05}s` }}
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <div className="w-10 h-10 bg-gradient-accent rounded-lg flex items-center justify-center mr-3">
                            <span className="text-black font-bold text-sm">#</span>
                          </div>
                          <Link 
                            to={`/teams/${team.teamNumber}`} 
                            className="text-xl font-bold text-blue-600 hover:text-blue-800 transition-colors"
                          >
                            {team.teamNumber}
                          </Link>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <Link 
                          to={`/teams/${team.teamNumber}`} 
                          className="text-lg font-semibold text-black hover:text-blue-600 transition-colors"
                        >
                          {team.teamNameShort ?? '—'}
                        </Link>
                      </td>
                      <td className="px-6 py-4 text-gray-600">
                        {team.location ?? '—'}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <Link
                          to={`/teams/${team.teamNumber}`}
                          className="inline-flex items-center px-4 py-2 bg-gradient-primary text-white font-semibold rounded-lg hover:shadow-lg transition-all duration-200 transform hover:-translate-y-1"
                        >
                          View Details
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Info Section */}
        {!q && (
          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-gradient-card rounded-2xl p-8 shadow-lg">
              <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center mb-4">
                <span className="text-white text-xl">📊</span>
              </div>
              <h3 className="text-xl font-bold text-black mb-3">Performance Analytics</h3>
              <p className="text-gray-600">Get detailed insights into team performance, rankings, and competition history.</p>
            </div>
            
            <div className="bg-gradient-card rounded-2xl p-8 shadow-lg">
              <div className="w-12 h-12 bg-yellow-500 rounded-xl flex items-center justify-center mb-4">
                <span className="text-white text-xl">🎯</span>
              </div>
              <h3 className="text-xl font-bold text-black mb-3">Match Predictions</h3>
              <p className="text-gray-600">AI-powered predictions to help you prepare for upcoming matches and competitions.</p>
            </div>
            
            <div className="bg-gradient-card rounded-2xl p-8 shadow-lg">
              <div className="w-12 h-12 bg-blue-800 rounded-xl flex items-center justify-center mb-4">
                <span className="text-white text-xl">🏆</span>
              </div>
              <h3 className="text-xl font-bold text-black mb-3">Competition Tracking</h3>
              <p className="text-gray-600">Real-time updates from competitions with comprehensive match and ranking data.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}