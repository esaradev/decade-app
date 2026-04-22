'use client'

import { useParams, useRouter } from 'next/navigation'
import { useEffect, useState, useCallback } from 'react'
import { useGraphStore } from '@/lib/store/graph'
import { getDecade, addNodes as dbAddNodes } from '@/lib/db/decades'
import ForceGraph from '@/components/graph/ForceGraph'
import NodeDrawer from '@/components/panels/NodeDrawer'
import FilterBar from '@/components/panels/FilterBar'
import Scrubber from '@/components/panels/Scrubber'
import type { Decade } from '@/types/decade'

export default function GraphView() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const setDecade = useGraphStore(s => s.setDecade)
  const decade = useGraphStore(s => s.decade)
  const addNodes = useGraphStore(s => s.addNodes)
  const isGenerating = useGraphStore(s => s.isGenerating)
  const setGenerating = useGraphStore(s => s.setGenerating)
  const [error, setError] = useState<string | null>(null)
  const [loaded, setLoaded] = useState(false)

  const generate = useCallback(async (d: Decade) => {
    setGenerating(true)
    setError(null)
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          setting: d.setting,
          startYear: d.startYear,
          seedArchetype: d.seedArchetype,
          mode: 'origin',
        }),
      })
      const data = await res.json()
      if (data.error) {
        setError(data.error)
        return
      }
      if (data.nodes) {
        addNodes(data.nodes)
        await dbAddNodes(d.id, data.nodes)
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'generation failed')
    } finally {
      setGenerating(false)
    }
  }, [addNodes, setGenerating])

  useEffect(() => {
    if (!id || loaded) return
    setLoaded(true)

    getDecade(id).then(d => {
      if (!d) {
        router.push('/')
        return
      }
      setDecade(d)
      if (d.nodes.length === 0) generate(d)
    })
  }, [id, loaded, setDecade, generate, router])

  if (!decade) {
    return (
      <div className="flex items-center justify-center h-dvh">
        <p className="font-mono text-[10px] text-[var(--ink-subtle)] animate-pulse">loading</p>
      </div>
    )
  }

  return (
    <div className="relative h-dvh w-full bg-[var(--bg)] overflow-hidden">
      <div className="fixed top-4 left-4 z-20 max-w-xs">
        <p className="font-mono text-[9px] tracking-[0.12em] uppercase text-[var(--ink-subtle)] mb-0.5">
          {decade.startYear} - {decade.startYear + 9}
        </p>
        <p className="font-mono text-[11px] text-[var(--ink-muted)] truncate">
          {decade.setting}
        </p>
      </div>

      {isGenerating && (
        <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 text-center">
          <div className="font-mono text-[10px] text-[var(--ink-subtle)] animate-pulse">
            generating a decade
          </div>
          <div className="mt-2 flex justify-center gap-1">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="size-2 rounded-full bg-[var(--ink-subtle)] opacity-20"
                style={{ animation: `pulse 1.5s ease-in-out ${i * 0.15}s infinite` }}
              />
            ))}
          </div>
        </div>
      )}

      {error && (
        <div className="fixed bottom-16 left-1/2 -translate-x-1/2 z-40 font-mono text-[10px] text-[var(--node-loss)] bg-[var(--bg-elevated)] border border-[var(--rule)] rounded-md px-4 py-2 max-w-sm">
          {error}
        </div>
      )}

      <ForceGraph />
      <FilterBar />
      <Scrubber />
      <NodeDrawer />

      <button
        onClick={() => router.push('/')}
        className="fixed bottom-4 left-4 z-20 font-mono text-[9px] tracking-[0.08em] text-[var(--ink-subtle)] hover:text-[var(--ink-muted)] transition-colors"
        type="button"
      >
        new decade
      </button>
    </div>
  )
}
