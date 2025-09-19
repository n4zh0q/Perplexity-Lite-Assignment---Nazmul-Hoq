import { memo } from 'react'
import type { SearchResult } from '@/lib/types'

export const ResultCard = memo(function ResultCard({ r, idx }: { r: SearchResult; idx: number }) {
  return (
    <div className="card p-4 space-y-2">
      <div className="text-sm text-white/70">Result #{idx + 1}</div>
      <a className="text-lg font-medium" href={r.url} target="_blank" rel="noreferrer">{r.title}</a>
      {r.snippet && <p className="text-white/80 text-sm">{r.snippet}</p>}
      <div className="text-white/50 text-xs break-all">{r.url}</div>
    </div>
  )
})
