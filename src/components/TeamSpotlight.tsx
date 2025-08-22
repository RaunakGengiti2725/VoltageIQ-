import { useQuery } from '@tanstack/react-query'
import { getTeam } from '../lib/api'

type HVTeam = {
  teamNumber?: number
  teamNameShort?: string
  teamNameLong?: string
  location?: string
}

export default function TeamSpotlight() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['team', 18263],
    queryFn: async () => {
      try {
        return await getTeam(18263) as Promise<HVTeam>
      } catch (error) {
        console.log('Failed to load team data, using fallback')
        // Return fallback data if API fails
        return {
          teamNumber: 18263,
          teamNameShort: "High Voltage",
          teamNameLong: "High Voltage Robotics",
          location: "San Diego, USA"
        } as HVTeam
      }
    },
    retry: 1,
    staleTime: 10 * 60 * 1000, // Cache for 10 minutes
  })

  // Fallback data in case everything fails
  const fallbackData = {
    teamNameShort: "High Voltage",
    teamNameLong: "High Voltage Robotics", 
    location: "San Diego, USA"
  }

  const displayData = data || fallbackData

  return (
    <div className="mx-auto mt-12 max-w-lg animate-slide-up">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-yellow-500/20 via-orange-500/20 to-red-500/20 p-8 backdrop-blur-sm border border-yellow-500/30">
        <div className="absolute inset-0 bg-gradient-to-br from-yellow-400/5 to-orange-500/5"></div>
        <div className="relative text-center">
          <div className="inline-flex items-center space-x-2 rounded-full bg-gradient-to-r from-yellow-400/20 to-orange-500/20 px-4 py-2 text-sm font-bold text-orange-600">
            <span>⚡</span>
            <span>Team Spotlight</span>
            <span>⚡</span>
          </div>
          <div className="mt-4 text-3xl font-black bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent">
            High Voltage 18263
          </div>
          <div className="mt-3 text-sm font-semibold text-blue-400">
            {displayData.location || "San Diego, USA"}
            {isLoading && !data && <span className="ml-2">🔄</span>}
          </div>
          <div className="mx-auto mt-4 h-0.5 w-16 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full"></div>
        </div>
      </div>
    </div>
  )
}

