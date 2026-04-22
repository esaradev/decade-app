export type NodeKind =
  | 'origin'
  | 'career'
  | 'relation'
  | 'place'
  | 'object'
  | 'skill'
  | 'loss'
  | 'discovery'
  | 'milestone'

export type EmotionalTone =
  | 'joy' | 'grief' | 'tension' | 'calm' | 'awe' | 'restless' | 'resolve'

export interface LifeNode {
  id: string
  title: string
  kind: NodeKind
  year: number
  month: number
  summary: string
  detail?: string
  tone: EmotionalTone
  parentIds: string[]
  generatedAt: number
}

export interface Decade {
  id: string
  setting: string
  startYear: number
  seedArchetype?: string
  nodes: LifeNode[]
  createdAt: number
  updatedAt: number
}
