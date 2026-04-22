'use client'

const EXAMPLES = [
  { setting: 'widowed lighthouse keeper, coast of maine', year: 1978 },
  { setting: 'solo architect in post-collapse lisbon', year: 2041 },
  { setting: 'jazz pianist losing his hearing, harlem', year: 1955 },
  { setting: 'first-generation college student, rural georgia', year: 2008 },
  { setting: 'retired astronaut running a diner, mojave desert', year: 1992 },
]

interface Props {
  onSelect: (setting: string, year: number) => void
}

export default function ExampleChips({ onSelect }: Props) {
  return (
    <div className="flex flex-wrap justify-center gap-2 max-w-lg">
      {EXAMPLES.map((ex) => (
        <button
          key={ex.setting}
          onClick={() => onSelect(ex.setting, ex.year)}
          className="font-mono text-[10px] text-[var(--ink-subtle)] border border-[var(--rule)] rounded-md px-3 py-1.5 hover:text-[var(--ink-muted)] hover:border-[var(--ink-subtle)] transition-colors"
        >
          {ex.setting}, {ex.year}
        </button>
      ))}
    </div>
  )
}
