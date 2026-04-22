import { z } from 'zod'

export const nodeKindSchema = z.enum([
  'origin', 'career', 'relation', 'place', 'object',
  'skill', 'loss', 'discovery', 'milestone',
])

const VALID_TONES = ['joy', 'grief', 'tension', 'calm', 'awe', 'restless', 'resolve'] as const

const TONE_MAP: Record<string, typeof VALID_TONES[number]> = {
  happy: 'joy', hopeful: 'joy', excitement: 'joy', excited: 'joy', pride: 'joy', love: 'joy', elation: 'joy',
  sad: 'grief', sorrow: 'grief', loss: 'grief', mourning: 'grief', melancholy: 'grief', despair: 'grief',
  anxious: 'tension', fear: 'tension', worry: 'tension', stress: 'tension', conflict: 'tension', uncertainty: 'tension', dread: 'tension',
  peaceful: 'calm', content: 'calm', serene: 'calm', quiet: 'calm', acceptance: 'calm', peace: 'calm', relief: 'calm', nostalgia: 'calm',
  wonder: 'awe', amazement: 'awe', surprise: 'awe', curiosity: 'awe', inspiration: 'awe',
  boredom: 'restless', longing: 'restless', yearning: 'restless', frustration: 'restless', dissatisfaction: 'restless', anticipation: 'restless',
  determined: 'resolve', determination: 'resolve', focus: 'resolve', grit: 'resolve', resignation: 'resolve', courage: 'resolve',
}

export const emotionalToneSchema = z.string().transform(val => {
  const lower = val.toLowerCase().trim()
  if ((VALID_TONES as readonly string[]).includes(lower)) return lower as typeof VALID_TONES[number]
  return TONE_MAP[lower] || 'calm'
})

export const lifeNodeSchema = z.object({
  id: z.string(),
  title: z.string(),
  kind: nodeKindSchema,
  year: z.number().int().transform(y => Math.max(0, Math.min(9, y))),
  month: z.number().int().transform(m => Math.max(0, Math.min(11, m))),
  summary: z.string(),
  detail: z.string().optional(),
  tone: z.string().optional().default('calm').transform(val => {
    const lower = (val || 'calm').toLowerCase().trim()
    if ((VALID_TONES as readonly string[]).includes(lower)) return lower as typeof VALID_TONES[number]
    return TONE_MAP[lower] || 'calm'
  }),
  parentIds: z.array(z.string()).default([]),
  generatedAt: z.number().default(() => Date.now()),
})

export const generationResponseSchema = z.object({
  nodes: z.array(lifeNodeSchema),
})

export type GenerationResponse = z.infer<typeof generationResponseSchema>
