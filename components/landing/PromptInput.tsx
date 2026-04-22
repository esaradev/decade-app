'use client'

import { useState, useRef, useEffect } from 'react'
import { Textarea } from '@/components/ui/textarea'

interface Props {
  value: string
  onChange: (v: string) => void
}

export default function PromptInput({ value, onChange }: Props) {
  const ref = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (ref.current) {
      ref.current.style.height = 'auto'
      ref.current.style.height = `${ref.current.scrollHeight}px`
    }
  }, [value])

  return (
    <div className="w-full max-w-md">
      <label className="block font-mono text-[10px] tracking-[0.15em] uppercase text-[var(--ink-subtle)] mb-2">
        describe a setting
      </label>
      <Textarea
        ref={ref}
        value={value}
        onChange={(e) => onChange(e.target.value.slice(0, 280))}
        placeholder="solo architect in post-collapse Lisbon, 2041"
        className="resize-none bg-transparent border-[var(--rule)] text-[var(--ink)] font-serif text-lg leading-relaxed placeholder:text-[var(--ink-subtle)] focus-visible:ring-[var(--accent)] min-h-[56px]"
        rows={2}
      />
      <div className="text-right font-mono text-[9px] text-[var(--ink-subtle)] mt-1 tabular-nums">
        {value.length}/280
      </div>
    </div>
  )
}
