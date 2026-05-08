import { useRef, useCallback } from 'react'
import { useEmbeddingStore } from '../../store/useEmbeddingStore'

export function SearchBar() {
  const setSearchQuery = useEmbeddingStore(s => s.setSearchQuery)
  const searchQuery    = useEmbeddingStore(s => s.searchQuery)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => setSearchQuery(val), 120)
  }, [setSearchQuery])

  const handleClear = useCallback(() => {
    setSearchQuery('')
    if (timerRef.current) clearTimeout(timerRef.current)
  }, [setSearchQuery])

  return (
    <div className="search-bar">
      <svg className="search-icon" viewBox="0 0 16 16" fill="none">
        <circle cx="6.5" cy="6.5" r="4.5" stroke="currentColor" strokeWidth="1.5"/>
        <path d="M10.5 10.5L14 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
      <input type="text" placeholder="Search nodes…" defaultValue={searchQuery}
        onChange={handleChange} className="search-input" spellCheck={false} />
      {searchQuery && (
        <button className="search-clear" onClick={handleClear} title="Clear">×</button>
      )}
    </div>
  )
}
