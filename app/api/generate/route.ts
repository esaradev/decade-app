import { NextRequest } from 'next/server'
import { ORIGIN_SYSTEM, EXPAND_SYSTEM } from '@/lib/ai/prompts'
import { generationResponseSchema } from '@/lib/ai/schemas'

const MODEL = 'anthropic/claude-sonnet-4'

async function callOpenRouter(system: string, user: string): Promise<string> {
  const key = process.env.OPENROUTER_API_KEY
  if (!key) throw new Error('OPENROUTER_API_KEY not set')

  const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${key}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 4096,
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: user },
      ],
    }),
  })

  if (!res.ok) {
    const body = await res.text()
    throw new Error(`OpenRouter ${res.status}: ${body.slice(0, 300)}`)
  }

  const data = await res.json()
  return data.choices[0].message.content
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { setting, startYear, seedArchetype, mode, context, parentId } = body

  let system: string
  let user: string

  if (mode === 'expand') {
    system = EXPAND_SYSTEM
    user = `Existing graph context:\n${JSON.stringify(context)}\n\nGenerate 2-4 children of node "${parentId}".`
  } else {
    system = ORIGIN_SYSTEM
    const seed = seedArchetype ? `\nProtagonist seed: ${seedArchetype}` : ''
    user = `SETTING: ${setting}${seed}\nDECADE_START: ${startYear}\n\nGenerate the origin graph now.`
  }

  try {
    const raw = await callOpenRouter(system, user)
    const cleaned = raw.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim()
    const parsed = generationResponseSchema.parse(JSON.parse(cleaned))

    const now = Date.now()
    parsed.nodes.forEach(n => { n.generatedAt = now })

    return Response.json(parsed)
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'generation failed'
    return Response.json({ error: msg }, { status: 500 })
  }
}
