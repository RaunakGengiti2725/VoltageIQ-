import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { graphqlRequest } from '../lib/api'

export default function SearchBox({ className = '' }: { className?: string }) {
  const [text, setText] = useState('')
  const navigate = useNavigate()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const trimmed = text.trim()
    if (/^\d+$/.test(trimmed)) {
      navigate(`/teams/${trimmed}`)
      return
    }
    const q = `query($text:String){ teamsSearch(searchText:$text, limit:1){ number } }`
    try {
      const r = await graphqlRequest<{ teamsSearch: { number: number }[] }>(q, { text: trimmed })
      const first = r.teamsSearch?.[0]?.number
      if (first) navigate(`/teams/${first}`)
    } catch {
      // swallow
    }
  }

  return (
    <form onSubmit={handleSubmit} className={`hidden md:block ${className}`}>
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Search teams and events"
        className="w-full rounded border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white placeholder-slate-400 focus:border-yellow-400 focus:outline-none"
      />
    </form>
  )
}


