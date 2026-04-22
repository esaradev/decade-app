'use client'

import { useGraphStore } from '@/lib/store/graph'
import { NODE_COLORS } from '@/lib/colors'
import type { NodeKind } from '@/types/decade'

const KINDS: NodeKind[] = ['career', 'relation', 'place', 'object', 'skill', 'loss', 'discovery', 'milestone']

export default function FilterBar() {
  const filterKind = useGraphStore(s => s.filterKind)
  const setFilterKind = useGraphStore(s => s.setFilterKind)

  return (
    <div className="fixed top-4 right-4 z-20 flex items-center gap-1">
      <button
        onClick={() => setFilterKind(null)}
        className={`font-mono text-[9px] tracking-[0.06em] px-2.5 py-1 rounded-md transition-colors ${
          filterKind === null
            ? 'bg-[var(--ink)] text-[var(--bg)]'
            : 'text-[var(--ink-subtle)] hover:text-[var(--ink-muted)]'
        }`}
        type="button"
      >
        all
      </button>
      {KINDS.map(kind => (
        <button
          key={kind}
          onClick={() => setFilterKind(filterKind === kind ? null : kind)}
          className={`font-mono text-[9px] tracking-[0.06em] px-2.5 py-1 rounded-md transition-colors flex items-center gap-1.5 ${
            filterKind === kind
              ? 'bg-[var(--ink)] text-[var(--bg)]'
              : 'text-[var(--ink-subtle)] hover:text-[var(--ink-muted)]'
          }`}
          type="button"
        >
          <span
            className="inline-block size-1.5 rounded-full"
            style={{ background: NODE_COLORS[kind] }}
          />
          {kind}
        </button>
      ))}
    </div>
  )
}
