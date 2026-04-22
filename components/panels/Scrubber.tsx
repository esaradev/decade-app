'use client'

import { useGraphStore } from '@/lib/store/graph'

export default function Scrubber() {
  const decade = useGraphStore(s => s.decade)
  const yearRange = useGraphStore(s => s.yearRange)
  const setYearRange = useGraphStore(s => s.setYearRange)

  if (!decade) return null

  const years = Array.from({ length: 10 }, (_, i) => i)
  const start = decade.startYear

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-0.5">
      {years.map(y => {
        const active = y >= yearRange[0] && y <= yearRange[1]
        const nodeCount = decade.nodes.filter(n => n.year === y).length

        return (
          <button
            key={y}
            onClick={() => {
              if (yearRange[0] === y && yearRange[1] === y) {
                setYearRange([0, 9])
              } else {
                setYearRange([Math.max(0, y - 1), Math.min(9, y + 1)])
              }
            }}
            className={`flex flex-col items-center gap-1 px-2 py-1.5 rounded transition-opacity ${
              active ? 'opacity-100' : 'opacity-30'
            }`}
            type="button"
          >
            <div className="flex gap-px">
              {Array.from({ length: Math.min(nodeCount, 5) }).map((_, i) => (
                <div key={i} className="size-1 rounded-full bg-[var(--ink-subtle)]" />
              ))}
              {nodeCount === 0 && <div className="size-1 rounded-full bg-[var(--rule)]" />}
            </div>
            <span className="font-mono text-[9px] tabular-nums text-[var(--ink-subtle)]">
              {start + y}
            </span>
          </button>
        )
      })}
    </div>
  )
}
