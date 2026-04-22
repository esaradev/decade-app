'use client'

interface Props {
  value: number
  onChange: (v: number) => void
}

export default function YearScrubber({ value, onChange }: Props) {
  return (
    <div className="w-full max-w-md">
      <div className="flex items-baseline justify-between mb-2">
        <label className="font-mono text-[10px] tracking-[0.15em] uppercase text-[var(--ink-subtle)]">
          decade start
        </label>
        <span className="font-mono text-sm tabular-nums text-[var(--ink-muted)]">
          {value}
        </span>
      </div>
      <input
        type="range"
        min={1900}
        max={2040}
        step={1}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-[var(--accent)] h-1 bg-[var(--rule)] rounded-md appearance-none cursor-pointer"
      />
      <div className="flex justify-between mt-1">
        <span className="font-mono text-[9px] text-[var(--ink-subtle)] tabular-nums">1900</span>
        <span className="font-mono text-[9px] text-[var(--ink-subtle)] tabular-nums">2040</span>
      </div>
    </div>
  )
}
