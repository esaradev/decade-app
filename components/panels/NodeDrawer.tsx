'use client'

import { useEffect, useState, useCallback } from 'react'
import { useGraphStore } from '@/lib/store/graph'
import { NODE_COLORS } from '@/lib/colors'
import type { LifeNode } from '@/types/decade'

export default function NodeDrawer() {
  const decade = useGraphStore(s => s.decade)
  const selectedNodeId = useGraphStore(s => s.selectedNodeId)
  const selectNode = useGraphStore(s => s.selectNode)
  const updateNodeDetail = useGraphStore(s => s.updateNodeDetail)
  const setExpandingNode = useGraphStore(s => s.setExpandingNode)
  const addNodes = useGraphStore(s => s.addNodes)

  const [loadingDetail, setLoadingDetail] = useState(false)
  const [expanding, setExpanding] = useState(false)

  const node = decade?.nodes.find(n => n.id === selectedNodeId) || null

  const fetchDetail = useCallback(async (n: LifeNode) => {
    if (n.detail) return
    setLoadingDetail(true)
    try {
      const parentChain = decade?.nodes
        .filter(p => n.parentIds.includes(p.id))
        .map(p => `${p.title}: ${p.summary}`)
        .join(' -> ') || 'origin'

      const res = await fetch('/api/detail', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: n.title, summary: n.summary, parentChain }),
      })
      const data = await res.json()
      if (data.detail) updateNodeDetail(n.id, data.detail)
    } finally {
      setLoadingDetail(false)
    }
  }, [decade, updateNodeDetail])

  useEffect(() => {
    if (node && !node.detail) fetchDetail(node)
  }, [node, fetchDetail])

  const handleExpand = useCallback(async () => {
    if (!node || !decade || expanding) return
    setExpanding(true)
    setExpandingNode(node.id)
    try {
      const nearby = decade.nodes
        .filter(n => Math.abs(n.year - node.year) <= 2)
        .slice(0, 5)
        .map(n => ({ id: n.id, title: n.title, kind: n.kind, year: n.year, summary: n.summary }))

      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'expand', context: nearby, parentId: node.id }),
      })
      const data = await res.json()
      if (data.nodes) addNodes(data.nodes)
    } finally {
      setExpanding(false)
      setExpandingNode(null)
    }
  }, [node, decade, expanding, setExpandingNode, addNodes])

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') selectNode(null)
      if (e.key === 'e' && node) handleExpand()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [selectNode, node, handleExpand])

  if (!node) return null

  const color = NODE_COLORS[node.kind]
  const parents = decade?.nodes.filter(n => node.parentIds.includes(n.id)) || []

  return (
    <div className="fixed top-0 right-0 w-[480px] h-dvh bg-[var(--bg-elevated)] border-l border-[var(--rule)] z-30 overflow-y-auto animate-in slide-in-from-right duration-200">
      <div className="p-8">
        <div className="flex items-start justify-between mb-6">
          <div>
            <span
              className="inline-block font-mono text-[9px] tracking-[0.12em] uppercase mb-2"
              style={{ color }}
            >
              {node.kind}
            </span>
            <h2 className="font-serif text-2xl text-[var(--ink)] leading-tight">
              {node.title}
            </h2>
          </div>
          <button
            onClick={() => selectNode(null)}
            className="font-mono text-xs text-[var(--ink-subtle)] hover:text-[var(--ink-muted)] mt-1"
            type="button"
          >
            close
          </button>
        </div>

        <div className="font-mono text-[10px] text-[var(--ink-subtle)] mb-6 flex items-center gap-3">
          <span className="tabular-nums">year {node.year}</span>
          <span className="tabular-nums">month {node.month}</span>
          <span style={{ color }}>{node.tone}</span>
        </div>

        <p className="text-[15px] text-[var(--ink-muted)] leading-relaxed mb-6">
          {node.summary}
        </p>

        {loadingDetail && (
          <p className="font-mono text-[10px] text-[var(--ink-subtle)] mb-6 animate-pulse">
            generating detail...
          </p>
        )}

        {node.detail && (
          <div className="font-serif text-[16px] text-[var(--ink)] leading-[1.75] mb-8">
            {node.detail.split('\n\n').map((p, i) => (
              <p key={i} className="mb-4 first:indent-0 indent-6">{p}</p>
            ))}
          </div>
        )}

        {parents.length > 0 && (
          <div className="border-t border-[var(--rule)] pt-4 mb-6">
            <p className="font-mono text-[9px] tracking-[0.12em] uppercase text-[var(--ink-subtle)] mb-2">
              caused by
            </p>
            {parents.map(p => (
              <button
                key={p.id}
                onClick={() => selectNode(p.id)}
                className="block text-left font-mono text-xs text-[var(--ink-muted)] hover:text-[var(--ink)] mb-1"
                type="button"
              >
                {p.title}
              </button>
            ))}
          </div>
        )}

        <button
          onClick={handleExpand}
          disabled={expanding}
          className="w-full py-2.5 border border-[var(--rule)] rounded-md font-mono text-[10px] tracking-[0.08em] uppercase text-[var(--ink-muted)] hover:text-[var(--ink)] hover:border-[var(--ink-subtle)] transition-colors disabled:opacity-30"
          type="button"
        >
          {expanding ? 'expanding...' : 'expand this node'}
          <span className="ml-2 text-[var(--ink-subtle)]">e</span>
        </button>
      </div>
    </div>
  )
}
