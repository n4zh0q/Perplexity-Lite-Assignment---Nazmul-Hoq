'use client'

import { useCallback, useEffect, useState, useDeferredValue } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'

interface SearchBarProps {
  onSearch?: (query: string) => void;
}

export default function SearchBar({ onSearch }: SearchBarProps) {
  const router = useRouter()
  const params = useSearchParams()
  const initialQ = params.get('q') || ''
  const [q, setQ] = useState(initialQ)
  const deferredQ = useDeferredValue(q)

  // Only update the input field when initialQ changes from URL params
  // But don't trigger a search automatically
  useEffect(() => { 
    if (initialQ) {
      setQ(initialQ) 
    }
  }, [initialQ])

  const onSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault()
    if (!q.trim()) return
    
    // Update URL with the query parameter
    const newUrl = `/?q=${encodeURIComponent(q.trim())}`
    window.history.pushState({}, '', newUrl)
    
    // Only trigger search when user explicitly submits the form
    if (onSearch) {
      onSearch(q.trim())
    }
  }, [q, onSearch])

  return (
    <form onSubmit={onSubmit} className="flex gap-2">
      <input
        className="input flex-1"
        placeholder="Ask anything…"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        aria-label="Query"
        autoFocus
      />
      <button className="btn" type="submit">Search</button>
    </form>
  )
}
