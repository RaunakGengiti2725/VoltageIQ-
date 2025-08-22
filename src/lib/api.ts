export type ApiRequestOptions = {
  path: string
  searchParams?: Record<string, string | number | boolean | undefined>
}

function buildUrl(baseUrl: string, path: string, searchParams?: Record<string, string | number | boolean | undefined>) {
  const url = new URL(path, baseUrl)
  if (searchParams) {
    Object.entries(searchParams).forEach(([key, value]) => {
      if (value === undefined) return
      url.searchParams.set(key, String(value))
    })
  }
  return url.toString()
}

export async function apiGet<T = unknown>({ path, searchParams }: ApiRequestOptions): Promise<T> {
  const baseUrl = import.meta.env.VITE_FTCSCOUT_API_BASE ?? 'https://api.ftcscout.org'
  const apiKey = import.meta.env.VITE_FTCSCOUT_API_KEY
  const url = buildUrl(baseUrl, path, searchParams)
  const headers: Record<string, string> = { 'Accept': 'application/json' }
  if (apiKey) {
    headers['X-Api-Key'] = apiKey
    headers['Authorization'] = `Bearer ${apiKey}`
  }
  const res = await fetch(url, { headers })
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(`Request failed ${res.status}: ${text}`)
  }
  return res.json() as Promise<T>
}

export function getTeam(teamNumber: number) {
  return apiGet({ path: `/rest/v1/teams/${teamNumber}` })
}

export async function graphqlRequest<T = unknown>(query: string, variables?: Record<string, unknown>): Promise<T> {
  const url = 'https://api.ftcscout.org/graphql'
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
    body: JSON.stringify({ query, variables }),
  })
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(`GraphQL failed ${res.status}: ${text}`)
  }
  const payload = (await res.json()) as { data?: T; errors?: unknown }
  if ('errors' in payload && payload.errors) {
    throw new Error(`GraphQL errors: ${JSON.stringify(payload.errors)}`)
  }
  return payload.data as T
}

