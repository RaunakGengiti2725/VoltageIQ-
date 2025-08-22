import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { graphqlRequest } from '../lib/api'

type Quick = { number: number; name: string; quickStats?: { season: number; tot?: { value?: number } } }

const SEASON = 2024

async function fetchQuick(number: number): Promise<Quick | null> {
  if (!number) return null
  const q = `query($num:Int!,$season:Int!){ teamByNumber(number:$num){ number name quickStats(season:$season) { season tot { value } } } }`
  const r = await graphqlRequest<{ teamByNumber: Quick }>(q, { num: number, season: SEASON })
  return r.teamByNumber
}

export default function PredictPage() {
  const [red1, setRed1] = useState<string>('')
  const [red2, setRed2] = useState<string>('')
  const [blue1, setBlue1] = useState<string>('')
  const [blue2, setBlue2] = useState<string>('')

  const nRed1 = Number.isFinite(parseInt(red1)) ? parseInt(red1) : 0
  const nRed2 = Number.isFinite(parseInt(red2)) ? parseInt(red2) : 0
  const nBlue1 = Number.isFinite(parseInt(blue1)) ? parseInt(blue1) : 0
  const nBlue2 = Number.isFinite(parseInt(blue2)) ? parseInt(blue2) : 0

  const { data: r1 } = useQuery({ queryKey: ['quick', nRed1], queryFn: () => fetchQuick(nRed1), enabled: nRed1 > 0 })
  const { data: r2 } = useQuery({ queryKey: ['quick', nRed2], queryFn: () => fetchQuick(nRed2), enabled: nRed2 > 0 })
  const { data: b1 } = useQuery({ queryKey: ['quick', nBlue1], queryFn: () => fetchQuick(nBlue1), enabled: nBlue1 > 0 })
  const { data: b2 } = useQuery({ queryKey: ['quick', nBlue2], queryFn: () => fetchQuick(nBlue2), enabled: nBlue2 > 0 })

  const redAvg = (r1?.quickStats?.tot?.value ?? 0) + (r2?.quickStats?.tot?.value ?? 0)
  const blueAvg = (b1?.quickStats?.tot?.value ?? 0) + (b2?.quickStats?.tot?.value ?? 0)
  const total = redAvg + blueAvg
  const redPct = total > 0 ? Math.round((redAvg / total) * 100) : 0
  const bluePct = total > 0 ? 100 - redPct : 0

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="mx-auto max-w-7xl px-6">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-black text-black mb-4">Match Win Probability</h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Enter team numbers for each alliance to calculate win probabilities based on historical performance data and OPR statistics.
          </p>
        </div>

        {/* Alliance Input Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          {/* Red Alliance */}
          <div className="bg-gradient-card rounded-2xl shadow-xl border-l-8 border-red-600 p-8">
            <div className="flex items-center mb-6">
              <div className="w-12 h-12 bg-red-600 rounded-xl flex items-center justify-center mr-4">
                <span className="text-white text-xl font-bold">🔴</span>
              </div>
              <div>
                <h2 className="text-2xl font-bold text-black">Red Alliance</h2>
                <p className="text-gray-600">Enter team numbers for red alliance</p>
              </div>
            </div>
            
            <div className="space-y-4">
              <TeamInput 
                label="Team #1" 
                value={red1} 
                onChange={setRed1} 
                team={r1}
                placeholder="Enter first red team"
              />
              <TeamInput 
                label="Team #2" 
                value={red2} 
                onChange={setRed2} 
                team={r2}
                placeholder="Enter second red team"
              />
              
              {/* Red Alliance Stats */}
              <div className="mt-6 p-4 bg-red-50 rounded-xl">
                <div className="text-sm font-bold text-red-800 mb-2">Alliance Expected Score</div>
                <div className="text-3xl font-black text-red-600">
                  {Math.round(redAvg)} points
                </div>
                <div className="text-sm text-red-700 mt-1">
                  Combined OPR from both teams
                </div>
              </div>
            </div>
          </div>

          {/* Blue Alliance */}
          <div className="bg-gradient-card rounded-2xl shadow-xl border-l-8 border-blue-600 p-8">
            <div className="flex items-center mb-6">
              <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center mr-4">
                <span className="text-white text-xl font-bold">🔵</span>
              </div>
              <div>
                <h2 className="text-2xl font-bold text-black">Blue Alliance</h2>
                <p className="text-gray-600">Enter team numbers for blue alliance</p>
              </div>
            </div>
            
            <div className="space-y-4">
              <TeamInput 
                label="Team #1" 
                value={blue1} 
                onChange={setBlue1} 
                team={b1}
                placeholder="Enter first blue team"
              />
              <TeamInput 
                label="Team #2" 
                value={blue2} 
                onChange={setBlue2} 
                team={b2}
                placeholder="Enter second blue team"
              />
              
              {/* Blue Alliance Stats */}
              <div className="mt-6 p-4 bg-blue-50 rounded-xl">
                <div className="text-sm font-bold text-blue-800 mb-2">Alliance Expected Score</div>
                <div className="text-3xl font-black text-blue-600">
                  {Math.round(blueAvg)} points
                </div>
                <div className="text-sm text-blue-700 mt-1">
                  Combined OPR from both teams
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Win Probability Results */}
        {total > 0 && (
          <div className="mb-12">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-black mb-2">Match Prediction</h2>
              <p className="text-gray-600">Based on historical performance data</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Red Win Probability */}
              <div className="bg-gradient-card rounded-2xl shadow-xl p-8 text-center border-t-4 border-red-600">
                <div className="w-16 h-16 bg-red-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <span className="text-white text-2xl font-bold">🔴</span>
                </div>
                <div className="text-sm font-bold text-gray-600 uppercase tracking-wide mb-2">Red Alliance Win Chance</div>
                <div className="text-6xl font-black text-red-600 mb-4">
                  {redPct}%
                </div>
                <div className="text-gray-600">
                  Expected to score {Math.round(redAvg)} points
                </div>
                
                {/* Progress Bar */}
                <div className="mt-6 bg-gray-200 rounded-full h-4 overflow-hidden">
                  <div 
                    className="h-full bg-red-600 transition-all duration-1000 ease-out"
                    style={{ width: `${redPct}%` }}
                  ></div>
                </div>
              </div>

              {/* Blue Win Probability */}
              <div className="bg-gradient-card rounded-2xl shadow-xl p-8 text-center border-t-4 border-blue-600">
                <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <span className="text-white text-2xl font-bold">🔵</span>
                </div>
                <div className="text-sm font-bold text-gray-600 uppercase tracking-wide mb-2">Blue Alliance Win Chance</div>
                <div className="text-6xl font-black text-blue-600 mb-4">
                  {bluePct}%
                </div>
                <div className="text-gray-600">
                  Expected to score {Math.round(blueAvg)} points
                </div>
                
                {/* Progress Bar */}
                <div className="mt-6 bg-gray-200 rounded-full h-4 overflow-hidden">
                  <div 
                    className="h-full bg-blue-600 transition-all duration-1000 ease-out"
                    style={{ width: `${bluePct}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* How It Works Section */}
        <div className="bg-gradient-card rounded-2xl shadow-xl border-2 border-blue-100 p-8">
          <div className="flex items-center mb-6">
            <div className="w-12 h-12 bg-gradient-primary rounded-xl flex items-center justify-center mr-4">
              <span className="text-white text-xl">🧠</span>
            </div>
            <div>
              <h3 className="text-2xl font-bold text-black">How Match Prediction Works</h3>
              <p className="text-gray-600">Understanding the calculation behind win probabilities</p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <span className="text-white text-xl">📊</span>
              </div>
              <h4 className="text-lg font-bold text-black mb-3">OPR Calculation</h4>
              <p className="text-gray-600 text-sm">
                Uses Offensive Power Rating (OPR) from each team's performance history to estimate scoring capability.
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-yellow-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <span className="text-white text-xl">⚖️</span>
              </div>
              <h4 className="text-lg font-bold text-black mb-3">Alliance Strength</h4>
              <p className="text-gray-600 text-sm">
                Combines individual team OPR values to calculate the expected total score for each alliance.
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-800 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <span className="text-white text-xl">🎯</span>
              </div>
              <h4 className="text-lg font-bold text-black mb-3">Win Probability</h4>
              <p className="text-gray-600 text-sm">
                Calculates win percentage based on the ratio of expected scores between competing alliances.
              </p>
            </div>
          </div>
          
          <div className="mt-8 p-4 bg-yellow-50 rounded-xl">
            <p className="text-sm text-gray-700">
              <span className="font-bold text-black">Note:</span> Predictions are based on historical data from the {SEASON} season. 
              Actual match outcomes may vary due to robot reliability, driver skill, and game strategy factors not captured in OPR.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

interface TeamInputProps {
  label: string
  value: string
  onChange: (value: string) => void
  team?: Quick | null
  placeholder: string
}

function TeamInput({ label, value, onChange, team, placeholder }: TeamInputProps) {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-bold text-black">{label}</label>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/[^0-9]/g, ''))}
        placeholder={placeholder}
        className="w-full rounded-xl border-2 border-blue-200 px-4 py-3 focus:border-blue-600 focus:outline-none focus:ring-4 focus:ring-blue-100 transition-all duration-200"
      />
      {team && (
        <div className="p-3 bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-semibold text-black">Team {team.number}</div>
              <div className="text-sm text-gray-600">{team.name}</div>
            </div>
            <div className="text-right">
              <div className="text-sm text-gray-500">OPR</div>
              <div className="text-lg font-bold text-blue-600">
                {Math.round(team.quickStats?.tot?.value ?? 0)}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}