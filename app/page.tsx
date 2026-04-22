'use client'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import PromptInput from '@/components/landing/PromptInput'
import YearScrubber from '@/components/landing/YearScrubber'
import ExampleChips from '@/components/landing/ExampleChips'
import { createDecade } from '@/lib/db/decades'

export default function Landing() {
  const router = useRouter()
  const [setting, setSetting] = useState('')
  const [startYear, setStartYear] = useState(2026)
  const [archetype, setArchetype] = useState('')
  const [showSeed, setShowSeed] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const handleExample = useCallback((s: string, y: number) => {
    setSetting(s)
    setStartYear(y)
  }, [])

  async function handleGenerate() {
    if (!setting.trim() || submitting) return
    setSubmitting(true)
    const decade = await createDecade(setting.trim(), startYear, archetype.trim() || undefined)
    router.push(`/d/${decade.id}`)
  }

  return (
    <main className="flex flex-col items-center justify-center min-h-dvh px-6 relative">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-[var(--accent)] opacity-[0.02]" />
      </div>

      <div className="flex flex-col items-center gap-12 w-full max-w-md relative z-10">
        <header className="text-center space-y-4">
          <p className="font-mono text-[9px] tracking-[0.3em] uppercase text-[var(--ink-subtle)]">
            generative life simulation
          </p>
          <h1 className="font-serif text-[56px] leading-[0.95] text-[var(--ink)] tracking-[-0.02em]">
            decade
          </h1>
          <p className="font-serif text-lg italic text-[var(--ink-muted)] leading-snug max-w-xs mx-auto">
            ten years, one setting, a life that unfolds
          </p>
        </header>

        <div className="w-full space-y-8">
          <PromptInput value={setting} onChange={setSetting} />
          <YearScrubber value={startYear} onChange={setStartYear} />

          <div>
            <button
              onClick={() => setShowSeed(!showSeed)}
              className="font-mono text-[9px] tracking-[0.12em] uppercase text-[var(--ink-subtle)] hover:text-[var(--ink-muted)] transition-colors"
              type="button"
            >
              {showSeed ? '- hide seed' : '+ seed the protagonist'}
            </button>
            {showSeed && (
              <input
                type="text"
                value={archetype}
                onChange={(e) => setArchetype(e.target.value)}
                placeholder="self-taught engineer, retired soldier, single parent"
                className="w-full mt-2 bg-transparent border-b border-[var(--rule)] py-2 font-mono text-sm text-[var(--ink)] placeholder:text-[var(--ink-subtle)] focus:outline-none focus:border-[var(--accent)] transition-colors"
              />
            )}
          </div>
        </div>

        <button
          onClick={handleGenerate}
          disabled={!setting.trim() || submitting}
          className="w-full py-3.5 bg-[var(--ink)] text-[var(--bg)] font-mono text-[11px] tracking-[0.08em] uppercase rounded-md hover:opacity-80 transition-opacity disabled:opacity-20"
          type="button"
        >
          {submitting ? 'generating' : 'generate'}
        </button>

        <div className="pt-4">
          <p className="font-mono text-[8px] tracking-[0.2em] uppercase text-[var(--ink-subtle)] text-center mb-3">
            or try one
          </p>
          <ExampleChips onSelect={handleExample} />
        </div>

        <footer className="pt-10 text-center space-y-2">
          <p className="font-mono text-[8px] tracking-[0.2em] uppercase text-[var(--ink-subtle)] opacity-50">
            made with icarus
          </p>
          <p className="font-mono text-[8px] text-[var(--ink-subtle)] opacity-30">
            the decade project for hermes agents
          </p>
        </footer>
      </div>
    </main>
  )
}
