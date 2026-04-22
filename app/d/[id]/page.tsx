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
  const [nodeCount, setNodeCount] = useState(0)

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
        const now = Date.now()
        data.nodes.forEach((n: any, i: number) => {
          n.generatedAt = now + i * 80
        })
        addNodes(data.nodes)
        setNodeCount(data.nodes.length)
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
      setNodeCount(d.nodes.length)
      if (d.nodes.length === 0) generate(d)
    })
  }, [id, loaded, setDecade, generate, router])

  if (!decade) {
    return (
      <div className="flex items-center justify-center h-dvh bg-[var(--bg)]">
        <p className="font-mono text-[10px] text-[var(--ink-subtle)] animate-pulse">loading</p>
      </div>
    )
  }

  return (
    <div className="relative h-dvh w-full bg-[var(--bg)] overflow-hidden">
      <div className="fixed top-4 left-5 z-20 max-w-xs">
        <p className="font-mono text-[9px] tracking-[0.12em] uppercase text-[var(--ink-subtle)] mb-0.5">
          {decade.startYear} -- {decade.startYear + 9}
        </p>
        <p className="font-mono text-[11px] text-[var(--ink-muted)] truncate max-w-[240px]">
          {decade.setting}
        </p>
        {nodeCount > 0 && (
          <p className="font-mono text-[9px] text-[var(--ink-subtle)] mt-1 tabular-nums">
            {nodeCount} nodes
          </p>
        )}
      </div>

      {isGenerating && (
        <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 text-center pointer-events-none">
          <p className="font-serif text-xl text-[var(--ink-subtle)] italic animate-pulse">
            generating a decade
          </p>
          <p className="font-mono text-[9px] text-[var(--ink-subtle)] mt-2 tracking-wider">
            {decade.setting}
          </p>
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

      <div className="fixed bottom-4 left-5 z-20 flex items-center gap-4">
        <button
          onClick={() => router.push('/')}
          className="font-mono text-[9px] tracking-[0.08em] text-[var(--ink-subtle)] hover:text-[var(--ink-muted)] transition-colors"
          type="button"
        >
          new decade
        </button>
        <span className="font-mono text-[8px] text-[var(--ink-subtle)] opacity-40">
          icarus / decade
        </span>
      </div>
    </div>
  )
}
