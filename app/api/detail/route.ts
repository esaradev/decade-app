import { NextRequest } from 'next/server'
import { DETAIL_SYSTEM } from '@/lib/ai/prompts'

const MODEL = 'anthropic/claude-sonnet-4'

export async function POST(req: NextRequest) {
  const { title, summary, parentChain } = await req.json()
  const key = process.env.OPENROUTER_API_KEY
  if (!key) return Response.json({ error: 'OPENROUTER_API_KEY not set' }, { status: 500 })

  const user = `Node: "${title}"\nSummary: ${summary}\nParent chain: ${parentChain || 'origin'}\n\nWrite the expansion.`

  const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${key}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 1024,
      messages: [
        { role: 'system', content: DETAIL_SYSTEM },
        { role: 'user', content: user },
      ],
    }),
  })

  if (!res.ok) {
    const body = await res.text()
    return Response.json({ error: `OpenRouter ${res.status}: ${body.slice(0, 200)}` }, { status: 500 })
  }

  const data = await res.json()
  return Response.json({ detail: data.choices[0].message.content })
}
