import { useQuery } from '@tanstack/react-query'
import { getTeam } from '../lib/api'

type HVTeam = {
  teamNumber?: number
  teamNameShort?: string
  teamNameLong?: string
  location?: string
}

export default function TeamSpotlight() {
  const { data } = useQuery({
    queryKey: ['team', 18263],
    queryFn: async () => getTeam(18263) as Promise<HVTeam>,
  })

  return (
    <div className="mx-auto mt-12 max-w-lg animate-slide-up">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-yellow-500/20 via-orange-500/20 to-red-500/20 p-8 backdrop-blur-sm border border-yellow-500/30">
        <div className="absolute inset-0 bg-gradient-to-br from-yellow-400/5 to-orange-500/5"></div>
        <div className="relative text-center">
          <div className="inline-flex items-center space-x-2 rounded-full bg-gradient-to-r from-yellow-400/20 to-orange-500/20 px-4 py-2 text-sm font-medium text-yellow-300">
            <span>⚡</span>
            <span>Team Spotlight</span>
            <span>⚡</span>
          </div>
          <div className="mt-4 text-3xl font-black bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent">
            High Voltage 18263
          </div>
          <div className="mt-2 text-lg text-gray-300">
            {data?.teamNameShort || data?.teamNameLong || 'Loading...'}
          </div>
          <div className="mt-1 text-sm text-gray-400">
            {data?.location || 'Location loading...'}
          </div>
          <div className="mx-auto mt-4 h-0.5 w-16 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full"></div>
        </div>
      </div>
    </div>
  )
}

