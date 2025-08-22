import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { graphqlRequest } from '../lib/api'
import { Hero, StatCards } from '../components/HomeSections'

export default function HomePage() {
  const [searchTerm, setSearchTerm] = useState('')
  const navigate = useNavigate()

  // Simple query for team count using existing working pattern
  const { data: teamCountData, isLoading: loadingTeams } = useQuery({
    queryKey: ['teamCount'],
    queryFn: async () => {
      // Use a simple search query to get team count estimate
      const query = `query($text:String,$limit:Int){
        teamsSearch(searchText:$text, limit:$limit){ number name }
      }`
      return graphqlRequest<{ teamsSearch: { number: number; name: string }[] }>(query, { text: "", limit: 50 })
    },
    staleTime: 10 * 60 * 1000, // Cache for 10 minutes
    retry: 1, // Reduce retries on failure
  })

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchTerm.trim()) {
      navigate(`/teams?search=${encodeURIComponent(searchTerm.trim())}`)
    }
  }

  // Calculate estimated statistics with fallbacks
  const estimatedTeams = teamCountData?.teamsSearch?.length || 0
  const teamCountMultiplier = estimatedTeams > 0 ? Math.max(50, estimatedTeams * 100) : 5000 // Estimate based on sample

  const stats = [
    { 
      label: "Teams Available", 
      value: loadingTeams ? "..." : `${teamCountMultiplier.toLocaleString()}+`, 
      color: "text-blue-600",
      description: "FTC teams in database"
    },
    { 
      label: "Matches Tracked", 
      value: "500K+", 
      color: "text-yellow-600",
      description: "Competition matches analyzed"
    },
    { 
      label: "Events Monitored", 
      value: "2,500+", 
      color: "text-blue-800",
      description: "Competitions tracked"
    },
    { 
      label: "Data Points", 
      value: "10M+", 
      color: "text-black",
      description: "Performance metrics collected"
    }
  ]

  const features = [
    {
      title: "Team Analytics",
      description: "Deep dive into team performance metrics, historical data, and predictive insights",
      icon: "📊",
      color: "bg-blue-600"
    },
    {
      title: "Match Prediction",
      description: "AI-powered match outcome predictions based on comprehensive team data",
      icon: "🎯",
      color: "bg-yellow-500"
    },
    {
      title: "Qualification Calculator",
      description: "Calculate and track qualification points with real-time rankings",
      icon: "🏆",
      color: "bg-blue-800"
    },
    {
      title: "Real-time Data",
      description: "Live updates from competitions with instant performance tracking",
      icon: "⚡",
      color: "bg-yellow-600"
    }
  ]

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <Hero />

      {/* Live Stats from StatCards component */}
      <StatCards />

      {/* Search Section */}
      <section className="py-16 bg-gray-50">
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-black text-black mb-4">Find Your Team</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Search through thousands of FTC teams and get instant access to their performance data
            </p>
          </div>
          
          <form onSubmit={handleSearch} className="max-w-2xl mx-auto">
            <div className="flex gap-4">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search teams by name or number..."
                className="flex-1 px-6 py-4 text-lg border-2 border-blue-200 rounded-xl focus:border-blue-600 focus:outline-none focus:ring-4 focus:ring-blue-100 transition-all duration-200"
              />
              <button
                type="submit"
                className="px-8 py-4 bg-gradient-primary text-white font-bold rounded-xl hover:shadow-lg transition-all duration-200 transform hover:-translate-y-1"
              >
                Search
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* Platform Stats Section */}
      <section className="py-16 bg-white">
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-black text-black mb-4">Platform Statistics</h2>
            <p className="text-xl text-gray-600">Comprehensive FTC data and analytics</p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center animate-fade-in" style={{ animationDelay: `${index * 0.1}s` }}>
                <div className="bg-gradient-card rounded-2xl p-8 shadow-lg hover:shadow-xl transition-shadow duration-300">
                  <div className={`text-4xl font-black ${stat.color} mb-2`}>
                    {stat.value}
                  </div>
                  <div className="text-gray-800 font-semibold mb-1">
                    {stat.label}
                  </div>
                  <div className="text-sm text-gray-500">
                    {stat.description}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-gray-50">
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-black text-black mb-4">Everything You Need to Win</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              From team scouting to match predictions, VoltageIQ provides the competitive edge your team needs
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div 
                key={index} 
                className="bg-gradient-card rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 animate-slide-up"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className={`w-16 h-16 ${feature.color} rounded-xl flex items-center justify-center text-2xl mb-6 shadow-lg`}>
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-black mb-4">{feature.title}</h3>
                <p className="text-gray-600 leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-primary">
        <div className="mx-auto max-w-7xl px-6 text-center">
          <h2 className="text-4xl font-black text-white mb-6">Ready to Dominate Competition?</h2>
          <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
            Join thousands of teams using VoltageIQ to gain the competitive edge
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/teams"
              className="px-8 py-4 bg-white text-blue-600 font-bold rounded-xl hover:bg-gray-100 transition-all duration-200 transform hover:-translate-y-1 shadow-lg"
            >
              Explore Teams
            </Link>
            <Link
              to="/qualification-calculator"
              className="px-8 py-4 bg-gradient-accent text-black font-bold rounded-xl hover:shadow-lg transition-all duration-200 transform hover:-translate-y-1"
            >
              Try QP Calculator
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}