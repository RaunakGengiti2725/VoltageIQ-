import { useState } from 'react'

interface MatchResult {
  id: string
  teamNumber: number
  matchNumber: number
  alliance: 'red' | 'blue'
  result: 'win' | 'loss' | 'tie'
  totalPoints: number
  autoPoints: number
  teleopPoints: number
  endgamePoints: number
  penalties: number
}

interface TeamSummary {
  teamNumber: number
  wins: number
  losses: number
  ties: number
  qualificationPoints: number
  rankingPoints: number
  totalPoints: number
  averagePoints: number
  highestScore: number
  rank: number
}

export default function QualificationCalculator() {
  const [matches, setMatches] = useState<MatchResult[]>([])
  const [newMatch, setNewMatch] = useState<Partial<MatchResult>>({
    teamNumber: 0,
    matchNumber: 1,
    alliance: 'red',
    result: 'win',
    totalPoints: 0,
    autoPoints: 0,
    teleopPoints: 0,
    endgamePoints: 0,
    penalties: 0
  })

  const addMatch = () => {
    if (!newMatch.teamNumber || newMatch.teamNumber <= 0) return
    
    const match: MatchResult = {
      id: `${newMatch.teamNumber}-${newMatch.matchNumber}-${Date.now()}`,
      teamNumber: newMatch.teamNumber!,
      matchNumber: newMatch.matchNumber!,
      alliance: newMatch.alliance!,
      result: newMatch.result!,
      totalPoints: newMatch.totalPoints!,
      autoPoints: newMatch.autoPoints!,
      teleopPoints: newMatch.teleopPoints!,
      endgamePoints: newMatch.endgamePoints!,
      penalties: newMatch.penalties!
    }
    
    setMatches([...matches, match])
    setNewMatch({
      ...newMatch,
      teamNumber: 0,
      matchNumber: (newMatch.matchNumber || 1) + 1
    })
  }

  const removeMatch = (id: string) => {
    setMatches(matches.filter(m => m.id !== id))
  }

  const calculateTeamSummaries = (): TeamSummary[] => {
    const teamMap = new Map<number, {
      wins: number
      losses: number
      ties: number
      totalPoints: number
      scores: number[]
    }>()

    matches.forEach(match => {
      if (!teamMap.has(match.teamNumber)) {
        teamMap.set(match.teamNumber, {
          wins: 0,
          losses: 0,
          ties: 0,
          totalPoints: 0,
          scores: []
        })
      }

      const team = teamMap.get(match.teamNumber)!
      
      switch (match.result) {
        case 'win':
          team.wins++
          break
        case 'loss':
          team.losses++
          break
        case 'tie':
          team.ties++
          break
      }
      
      team.totalPoints += match.totalPoints
      team.scores.push(match.totalPoints)
    })

    const summaries: TeamSummary[] = Array.from(teamMap.entries()).map(([teamNumber, data]) => {
      const qualificationPoints = (data.wins * 2) + (data.ties * 1)
      const rankingPoints = data.totalPoints
      const totalMatches = data.wins + data.losses + data.ties
      const averagePoints = totalMatches > 0 ? data.totalPoints / totalMatches : 0
      const highestScore = data.scores.length > 0 ? Math.max(...data.scores) : 0

      return {
        teamNumber,
        wins: data.wins,
        losses: data.losses,
        ties: data.ties,
        qualificationPoints,
        rankingPoints,
        totalPoints: data.totalPoints,
        averagePoints,
        highestScore,
        rank: 0
      }
    })

    summaries.sort((a, b) => {
      if (b.qualificationPoints !== a.qualificationPoints) {
        return b.qualificationPoints - a.qualificationPoints
      }
      if (b.rankingPoints !== a.rankingPoints) {
        return b.rankingPoints - a.rankingPoints
      }
      return b.highestScore - a.highestScore
    })

    summaries.forEach((team, index) => {
      team.rank = index + 1
    })

    return summaries
  }

  const teamSummaries = calculateTeamSummaries()

  const exportToCSV = () => {
    const headers = ['Rank', 'Team', 'QP', 'RP', 'W-L-T', 'Avg Score', 'High Score']
    const rows = teamSummaries.map(team => [
      team.rank,
      team.teamNumber,
      team.qualificationPoints,
      team.rankingPoints,
      `${team.wins}-${team.losses}-${team.ties}`,
      Math.round(team.averagePoints),
      team.highestScore
    ])

    const csvContent = [headers, ...rows].map(row => row.join(',')).join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'ftc-qualification-points.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="mx-auto max-w-7xl px-6">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-black text-black mb-4">Qualification Points Calculator</h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Calculate and track team qualification points using the official FTC advancement system. 
            Add match results to see real-time rankings and qualification standings.
          </p>
        </div>

        {/* Input Section */}
        <div className="bg-gradient-card rounded-2xl shadow-xl border-2 border-blue-100 p-8 mb-8">
          <div className="flex items-center mb-6">
            <div className="w-12 h-12 bg-gradient-primary rounded-xl flex items-center justify-center mr-4">
              <span className="text-white text-xl">➕</span>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-black">Add Match Result</h2>
              <p className="text-gray-600">Enter match details to update team standings</p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <div>
              <label className="block text-sm font-bold text-black mb-2">Team Number</label>
              <input
                type="number"
                value={newMatch.teamNumber || ''}
                onChange={(e) => setNewMatch({...newMatch, teamNumber: parseInt(e.target.value) || 0})}
                className="w-full rounded-xl border-2 border-blue-200 px-4 py-3 focus:border-blue-600 focus:outline-none focus:ring-4 focus:ring-blue-100 transition-all duration-200"
                placeholder="Team #"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-black mb-2">Match #</label>
              <input
                type="number"
                value={newMatch.matchNumber || ''}
                onChange={(e) => setNewMatch({...newMatch, matchNumber: parseInt(e.target.value) || 1})}
                className="w-full rounded-xl border-2 border-blue-200 px-4 py-3 focus:border-blue-600 focus:outline-none focus:ring-4 focus:ring-blue-100 transition-all duration-200"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-black mb-2">Alliance</label>
              <select
                value={newMatch.alliance}
                onChange={(e) => setNewMatch({...newMatch, alliance: e.target.value as 'red' | 'blue'})}
                className="w-full rounded-xl border-2 border-blue-200 px-4 py-3 focus:border-blue-600 focus:outline-none focus:ring-4 focus:ring-blue-100 transition-all duration-200"
              >
                <option value="red">Red Alliance</option>
                <option value="blue">Blue Alliance</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-bold text-black mb-2">Result</label>
              <select
                value={newMatch.result}
                onChange={(e) => setNewMatch({...newMatch, result: e.target.value as 'win' | 'loss' | 'tie'})}
                className="w-full rounded-xl border-2 border-blue-200 px-4 py-3 focus:border-blue-600 focus:outline-none focus:ring-4 focus:ring-blue-100 transition-all duration-200"
              >
                <option value="win">Win</option>
                <option value="loss">Loss</option>
                <option value="tie">Tie</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-bold text-black mb-2">Total Points</label>
              <input
                type="number"
                value={newMatch.totalPoints || ''}
                onChange={(e) => setNewMatch({...newMatch, totalPoints: parseInt(e.target.value) || 0})}
                className="w-full rounded-xl border-2 border-blue-200 px-4 py-3 focus:border-blue-600 focus:outline-none focus:ring-4 focus:ring-blue-100 transition-all duration-200"
                placeholder="Points"
              />
            </div>
          </div>
          <button
            onClick={addMatch}
            disabled={!newMatch.teamNumber || newMatch.teamNumber <= 0}
            className="mt-6 px-8 py-4 bg-gradient-primary text-white font-bold rounded-xl hover:shadow-lg transition-all duration-200 transform hover:-translate-y-1 disabled:bg-gray-400 disabled:cursor-not-allowed disabled:transform-none"
          >
            Add Match Result
          </button>
        </div>

        {/* Event Rankings */}
        {teamSummaries.length > 0 && (
          <div className="mb-8">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center">
                <div className="w-12 h-12 bg-gradient-accent rounded-xl flex items-center justify-center mr-4">
                  <span className="text-black text-xl">🏆</span>
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-black">Event Rankings</h2>
                  <p className="text-gray-600">Live qualification standings</p>
                </div>
              </div>
              <button
                onClick={exportToCSV}
                className="px-6 py-3 bg-gradient-accent text-black font-bold rounded-xl hover:shadow-lg transition-all duration-200 transform hover:-translate-y-1"
              >
                Export CSV
              </button>
            </div>
            
            <div className="bg-white rounded-2xl shadow-xl overflow-hidden border-2 border-blue-100">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gradient-primary">
                      <th className="px-6 py-4 text-left text-sm font-bold text-white uppercase tracking-wide">Rank</th>
                      <th className="px-6 py-4 text-left text-sm font-bold text-white uppercase tracking-wide">Team</th>
                      <th className="px-6 py-4 text-center text-sm font-bold text-white uppercase tracking-wide">QP</th>
                      <th className="px-6 py-4 text-center text-sm font-bold text-white uppercase tracking-wide">RP</th>
                      <th className="px-6 py-4 text-center text-sm font-bold text-white uppercase tracking-wide">W-L-T</th>
                      <th className="px-6 py-4 text-center text-sm font-bold text-white uppercase tracking-wide">Avg Score</th>
                      <th className="px-6 py-4 text-center text-sm font-bold text-white uppercase tracking-wide">High Score</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {teamSummaries.map((team, index) => (
                      <tr 
                        key={team.teamNumber} 
                        className="hover:bg-blue-50 transition-colors duration-200 animate-fade-in"
                        style={{ animationDelay: `${index * 0.05}s` }}
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center">
                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center mr-3 ${
                              team.rank === 1 ? 'bg-yellow-500' : 
                              team.rank === 2 ? 'bg-gray-400' : 
                              team.rank === 3 ? 'bg-yellow-600' : 'bg-blue-600'
                            }`}>
                              <span className="text-white font-bold text-sm">{team.rank}</span>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-lg font-bold text-black">{team.teamNumber}</div>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className="px-3 py-1 bg-yellow-100 text-yellow-800 font-bold rounded-lg">
                            {team.qualificationPoints}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className="font-semibold text-blue-600">{team.rankingPoints}</span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className="font-mono text-black">{team.wins}-{team.losses}-{team.ties}</span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className="font-semibold text-black">{Math.round(team.averagePoints)}</span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className="px-3 py-1 bg-green-100 text-green-800 font-bold rounded-lg">
                            {team.highestScore}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Match History */}
        {matches.length > 0 && (
          <div className="mb-8">
            <div className="flex items-center mb-6">
              <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center mr-4">
                <span className="text-white text-xl">📝</span>
              </div>
              <div>
                <h2 className="text-2xl font-bold text-black">Match History</h2>
                <p className="text-gray-600">All recorded match results</p>
              </div>
            </div>
            
            <div className="bg-white rounded-2xl shadow-xl overflow-hidden border-2 border-blue-100">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-100">
                      <th className="px-6 py-4 text-left text-sm font-bold text-black uppercase tracking-wide">Team</th>
                      <th className="px-6 py-4 text-center text-sm font-bold text-black uppercase tracking-wide">Match</th>
                      <th className="px-6 py-4 text-center text-sm font-bold text-black uppercase tracking-wide">Alliance</th>
                      <th className="px-6 py-4 text-center text-sm font-bold text-black uppercase tracking-wide">Result</th>
                      <th className="px-6 py-4 text-center text-sm font-bold text-black uppercase tracking-wide">Points</th>
                      <th className="px-6 py-4 text-center text-sm font-bold text-black uppercase tracking-wide">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {matches.map((match, index) => (
                      <tr 
                        key={match.id} 
                        className="hover:bg-gray-50 transition-colors duration-200 animate-fade-in"
                        style={{ animationDelay: `${index * 0.02}s` }}
                      >
                        <td className="px-6 py-4">
                          <span className="text-lg font-bold text-black">{match.teamNumber}</span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className="font-mono text-gray-600">#{match.matchNumber}</span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className={`px-3 py-1 rounded-lg text-white font-bold text-sm ${
                            match.alliance === 'red' ? 'bg-red-600' : 'bg-blue-600'
                          }`}>
                            {match.alliance.toUpperCase()}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className={`px-3 py-1 rounded-lg font-bold text-sm ${
                            match.result === 'win' ? 'bg-green-100 text-green-800' :
                            match.result === 'tie' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                            {match.result.toUpperCase()}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className="font-bold text-black">{match.totalPoints}</span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <button
                            onClick={() => removeMatch(match.id)}
                            className="px-3 py-1 bg-red-100 text-red-800 font-semibold rounded-lg hover:bg-red-200 transition-colors duration-200"
                          >
                            Remove
                          </button>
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
        <div className="bg-gradient-card rounded-2xl shadow-xl border-2 border-blue-100 p-8">
          <div className="flex items-center mb-6">
            <div className="w-12 h-12 bg-blue-800 rounded-xl flex items-center justify-center mr-4">
              <span className="text-white text-xl">ℹ️</span>
            </div>
            <div>
              <h3 className="text-2xl font-bold text-black">How Qualification Points Work</h3>
              <p className="text-gray-600">Understanding the FTC advancement system</p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h4 className="text-lg font-bold text-black mb-4">Scoring System</h4>
              <div className="space-y-3">
                <div className="flex items-center p-3 bg-green-50 rounded-lg">
                  <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center mr-3">
                    <span className="text-white font-bold text-sm">W</span>
                  </div>
                  <div>
                    <div className="font-bold text-black">Win = 2 QP</div>
                    <div className="text-sm text-gray-600">Victory in qualification match</div>
                  </div>
                </div>
                <div className="flex items-center p-3 bg-yellow-50 rounded-lg">
                  <div className="w-8 h-8 bg-yellow-600 rounded-lg flex items-center justify-center mr-3">
                    <span className="text-white font-bold text-sm">T</span>
                  </div>
                  <div>
                    <div className="font-bold text-black">Tie = 1 QP</div>
                    <div className="text-sm text-gray-600">Tied qualification match</div>
                  </div>
                </div>
                <div className="flex items-center p-3 bg-red-50 rounded-lg">
                  <div className="w-8 h-8 bg-red-600 rounded-lg flex items-center justify-center mr-3">
                    <span className="text-white font-bold text-sm">L</span>
                  </div>
                  <div>
                    <div className="font-bold text-black">Loss = 0 QP</div>
                    <div className="text-sm text-gray-600">Defeat in qualification match</div>
                  </div>
                </div>
              </div>
            </div>
            
            <div>
              <h4 className="text-lg font-bold text-black mb-4">Ranking System</h4>
              <div className="space-y-3 text-gray-700">
                <div className="p-3 bg-blue-50 rounded-lg">
                  <div className="font-bold text-black mb-1">1. Qualification Points (QP)</div>
                  <div className="text-sm">Primary ranking criteria - total QP earned</div>
                </div>
                <div className="p-3 bg-blue-50 rounded-lg">
                  <div className="font-bold text-black mb-1">2. Ranking Points (RP)</div>
                  <div className="text-sm">Tiebreaker - total points scored in all matches</div>
                </div>
                <div className="p-3 bg-blue-50 rounded-lg">
                  <div className="font-bold text-black mb-1">3. Highest Score</div>
                  <div className="text-sm">Final tiebreaker - highest single match score</div>
                </div>
              </div>
            </div>
          </div>
          
          <div className="mt-6 p-4 bg-yellow-50 rounded-lg">
            <p className="text-sm text-gray-700">
              <span className="font-bold text-black">Note:</span> This calculator implements the standard FTC qualification system. 
              For official rules and regulations, refer to the current FTC Game Manual.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}