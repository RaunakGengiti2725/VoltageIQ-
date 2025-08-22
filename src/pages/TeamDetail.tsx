import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { getTeam, graphqlRequest } from '../lib/api'

export default function TeamDetailPage() {
  const { number } = useParams()
  const teamNumber = Number(number)

  const { data: restData, isLoading: loadingA, error: errorA } = useQuery<any>({
    queryKey: ['team-rest', teamNumber],
    queryFn: async () => getTeam(teamNumber) as Promise<any>,
    enabled: Number.isFinite(teamNumber),
  })

  const season = 2024
  const { data: gqlData, isLoading: loadingB, error: errorB } = useQuery({
    queryKey: ['team-gql', teamNumber],
    queryFn: async () => {
      const q = `query($num:Int!, $season:Int!){ teamByNumber(number:$num){ number name location { city state country } rookieYear website quickStats(season:$season) { season number tot { value rank } auto { value rank } dc { value rank } eg { value rank } count } } }`
      return graphqlRequest<{ teamByNumber: any }>(q, { num: teamNumber, season })
    },
    enabled: Number.isFinite(teamNumber),
  })

  const team = gqlData?.teamByNumber
  const isLoading = loadingA || loadingB
  const error = errorA || errorB

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="mx-auto max-w-7xl px-6">
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <div className="animate-spin w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-6"></div>
              <h2 className="text-2xl font-bold text-black mb-2">Loading Team Data</h2>
              <p className="text-gray-600">Gathering performance metrics and team information...</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center py-20">
            <div className="w-20 h-20 bg-red-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <span className="text-3xl text-red-600">⚠️</span>
            </div>
            <h2 className="text-3xl font-bold text-black mb-4">Team Not Found</h2>
            <p className="text-gray-600 mb-8">We couldn't find data for team {teamNumber}. The team may not exist or data may be unavailable.</p>
            <Link
              to="/teams"
              className="inline-flex items-center px-6 py-3 bg-gradient-primary text-white font-bold rounded-xl hover:shadow-lg transition-all duration-200"
            >
              ← Back to Teams
            </Link>
          </div>
        </div>
      </div>
    )
  }

  if (!team) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center py-20">
            <h2 className="text-3xl font-bold text-black mb-4">No Data Available</h2>
            <p className="text-gray-600">Team data is currently unavailable.</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="mx-auto max-w-7xl px-6">
        {/* Header */}
        <div className="mb-8">
          <Link
            to="/teams"
            className="inline-flex items-center text-blue-600 hover:text-blue-800 font-semibold mb-6 transition-colors"
          >
            ← Back to Teams
          </Link>
          
          <div className="bg-gradient-card rounded-2xl p-8 shadow-xl border-2 border-blue-100">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center mb-4">
                  <div className="w-16 h-16 bg-gradient-primary rounded-2xl flex items-center justify-center mr-6">
                    <span className="text-2xl text-white font-bold">{String(teamNumber).slice(-2)}</span>
                  </div>
                  <div>
                    <h1 className="text-4xl font-black text-black mb-2">Team {teamNumber}</h1>
                    <p className="text-xl text-gray-600">{team.name}</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  <div className="flex items-center">
                    <span className="text-gray-500 mr-2">📍</span>
                    <span className="text-black font-semibold">
                      {[team.location?.city, team.location?.state, team.location?.country].filter(Boolean).join(', ') || '—'}
                    </span>
                  </div>
                  <div className="flex items-center">
                    <span className="text-gray-500 mr-2">🎯</span>
                    <span className="text-black font-semibold">Rookie Year: {team.rookieYear ?? '—'}</span>
                  </div>
                  {restData?.website && (
                    <div className="flex items-center">
                      <span className="text-gray-500 mr-2">🌐</span>
                      <a
                        href={restData.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:text-blue-800 font-semibold transition-colors"
                      >
                        Visit Website
                      </a>
                    </div>
                  )}
                </div>
              </div>
              
              <div className="hidden md:block">
                <div className="px-4 py-2 bg-gradient-accent rounded-full">
                  <span className="text-black font-bold text-sm">⚡ FTC Team</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Performance Stats */}
          <div className="bg-gradient-card rounded-2xl p-8 shadow-xl border-2 border-blue-100">
            <div className="flex items-center mb-6">
              <div className="w-12 h-12 bg-gradient-primary rounded-xl flex items-center justify-center mr-4">
                <span className="text-white text-xl">📊</span>
              </div>
              <div>
                <h2 className="text-2xl font-bold text-black">Performance Stats</h2>
                <p className="text-gray-600">Season {team.quickStats?.season ?? '—'}</p>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <Stat 
                label="Total OPR" 
                value={Math.round(team.quickStats?.tot?.value ?? 0)} 
                color="bg-blue-600"
                icon="🎯"
              />
              <Stat 
                label="Auto OPR" 
                value={Math.round(team.quickStats?.auto?.value ?? 0)} 
                color="bg-yellow-500"
                icon="🤖"
              />
              <Stat 
                label="Teleop OPR" 
                value={Math.round(team.quickStats?.dc?.value ?? 0)} 
                color="bg-blue-800"
                icon="🎮"
              />
              <Stat 
                label="Endgame OPR" 
                value={Math.round(team.quickStats?.eg?.value ?? 0)} 
                color="bg-yellow-600"
                icon="🏆"
              />
            </div>
          </div>

          {/* Competition Stats */}
          <div className="bg-gradient-card rounded-2xl p-8 shadow-xl border-2 border-blue-100">
            <div className="flex items-center mb-6">
              <div className="w-12 h-12 bg-gradient-accent rounded-xl flex items-center justify-center mr-4">
                <span className="text-black text-xl">🏆</span>
              </div>
              <div>
                <h2 className="text-2xl font-bold text-black">Competition Data</h2>
                <p className="text-gray-600">Current Season Performance</p>
              </div>
            </div>
            
            <div className="space-y-6">
              <div className="flex items-center justify-between p-4 bg-white rounded-xl shadow-sm">
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                    <span className="text-blue-600 text-lg">📈</span>
                  </div>
                  <div>
                    <div className="font-bold text-black">Total Rank</div>
                    <div className="text-sm text-gray-600">Overall Performance</div>
                  </div>
                </div>
                <div className="text-2xl font-black text-blue-600">
                  #{team.quickStats?.tot?.rank ?? '—'}
                </div>
              </div>
              
              <div className="flex items-center justify-between p-4 bg-white rounded-xl shadow-sm">
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center mr-3">
                    <span className="text-yellow-600 text-lg">🎲</span>
                  </div>
                  <div>
                    <div className="font-bold text-black">Matches Played</div>
                    <div className="text-sm text-gray-600">This Season</div>
                  </div>
                </div>
                <div className="text-2xl font-black text-black">
                  {team.quickStats?.count ?? '—'}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Additional Info */}
        <div className="bg-gradient-card rounded-2xl p-8 shadow-xl border-2 border-blue-100">
          <h2 className="text-2xl font-bold text-black mb-6">About This Team</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-lg font-bold text-black mb-3">Team Information</h3>
              <div className="space-y-2 text-gray-600">
                <p><span className="font-semibold text-black">Team Number:</span> {teamNumber}</p>
                <p><span className="font-semibold text-black">Team Name:</span> {team.name}</p>
                <p><span className="font-semibold text-black">Location:</span> {[team.location?.city, team.location?.state, team.location?.country].filter(Boolean).join(', ') || 'Not specified'}</p>
                <p><span className="font-semibold text-black">Rookie Year:</span> {team.rookieYear ?? 'Unknown'}</p>
              </div>
            </div>
            <div>
              <h3 className="text-lg font-bold text-black mb-3">Performance Summary</h3>
              <div className="space-y-2 text-gray-600">
                <p><span className="font-semibold text-black">Current Season:</span> {team.quickStats?.season ?? 'No data'}</p>
                <p><span className="font-semibold text-black">Matches Played:</span> {team.quickStats?.count ?? 'No data'}</p>
                <p><span className="font-semibold text-black">Overall Rank:</span> #{team.quickStats?.tot?.rank ?? 'Unranked'}</p>
                <p><span className="font-semibold text-black">Total OPR:</span> {Math.round(team.quickStats?.tot?.value ?? 0)}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

interface StatProps {
  label: string
  value?: number
  color: string
  icon: string
}

function Stat({ label, value, color, icon }: StatProps) {
  return (
    <div className="bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between mb-2">
        <div className={`w-8 h-8 ${color} rounded-lg flex items-center justify-center`}>
          <span className="text-white text-sm">{icon}</span>
        </div>
        <div className="text-2xl font-black text-black">
          {value ?? '—'}
        </div>
      </div>
      <div className="text-sm font-semibold text-gray-600 uppercase tracking-wide">
        {label}
      </div>
    </div>
  )
}