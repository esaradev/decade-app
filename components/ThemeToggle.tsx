'use client'

import { useCallback, useEffect, useState } from 'react'

export default function ThemeToggle() {
  const [dark, setDark] = useState(false)

  useEffect(() => {
    setDark(document.documentElement.classList.contains('dark'))
  }, [])

  const toggle = useCallback(() => {
    const next = !dark
    document.documentElement.classList.toggle('dark', next)
    setDark(next)
    localStorage.setItem('decade-theme', next ? 'dark' : 'light')
  }, [dark])

  return (
    <button
      onClick={toggle}
      className="fixed bottom-4 right-4 z-50 font-mono text-[10px] tracking-wider text-[var(--ink-subtle)] hover:text-[var(--ink-muted)] transition-opacity"
      aria-label="Toggle theme"
    >
      {dark ? 'paper' : 'ink'}
    </button>
  )
}
