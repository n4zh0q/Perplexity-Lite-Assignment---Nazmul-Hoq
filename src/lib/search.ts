import type { SearchResult } from './types'
import { SEARCH_CONFIG } from './config'

const SERP_URL = 'https://serpapi.com/search.json'

export async function webSearch(query: string, num = SEARCH_CONFIG.MAX_SEARCH_RESULTS): Promise<SearchResult[]> {
  const key = process.env.SERPAPI_KEY
  if (!key) throw new Error('Missing SERPAPI_KEY')

  const params = new URLSearchParams({
    engine: 'google',
    q: query,
    api_key: key
  })
  const res = await fetch(`${SERP_URL}?${params.toString()}`)
  if (!res.ok) throw new Error(`SerpAPI error: ${res.status}`)
  const json = await res.json()

  const organic: any[] = json.organic_results || []
  const results: SearchResult[] = []
  for (const r of organic.slice(0, num)) {
    if (!r.link) continue
    results.push({
      title: r.title || r.link,
      url: r.link,
      snippet: r.snippet,
      source: 'serpapi'
    })
  }
  return results
}
