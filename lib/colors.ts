import type { NodeKind } from '@/types/decade'

export const NODE_COLORS: Record<NodeKind, string> = {
  origin: '#1C1A16',
  career: '#8A6B3D',
  relation: '#A3453F',
  place: '#4A6B3D',
  object: '#6B5A3D',
  skill: '#3D6B6B',
  loss: '#5A3D3D',
  discovery: '#B4552D',
  milestone: '#3D4A6B',
}

export const NODE_COLORS_DARK: Record<NodeKind, string> = {
  origin: '#EDE7D8',
  career: '#C4A06A',
  relation: '#C4706A',
  place: '#7AAA7A',
  object: '#AA9A7A',
  skill: '#6AAAAA',
  loss: '#8A6A6A',
  discovery: '#D97A4F',
  milestone: '#6A7AAA',
}

export const KIND_LABELS: Record<NodeKind, string> = {
  origin: 'origin',
  career: 'career',
  relation: 'relation',
  place: 'place',
  object: 'object',
  skill: 'skill',
  loss: 'loss',
  discovery: 'discovery',
  milestone: 'milestone',
}
