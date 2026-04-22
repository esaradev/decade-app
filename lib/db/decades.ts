import { db } from './dexie'
import type { Decade, LifeNode } from '@/types/decade'

export async function createDecade(setting: string, startYear: number, seedArchetype?: string): Promise<Decade> {
  const decade: Decade = {
    id: crypto.randomUUID(),
    setting,
    startYear,
    seedArchetype,
    nodes: [],
    createdAt: Date.now(),
    updatedAt: Date.now(),
  }
  await db.decades.add(decade)
  return decade
}

export async function getDecade(id: string): Promise<Decade | undefined> {
  return db.decades.get(id)
}

export async function listDecades(): Promise<Decade[]> {
  return db.decades.orderBy('updatedAt').reverse().toArray()
}

export async function addNodes(decadeId: string, nodes: LifeNode[]): Promise<void> {
  await db.decades.where('id').equals(decadeId).modify((d: Decade) => {
    d.nodes.push(...nodes)
    d.updatedAt = Date.now()
  })
}

export async function updateNodeDetail(decadeId: string, nodeId: string, detail: string): Promise<void> {
  await db.decades.where('id').equals(decadeId).modify((d: Decade) => {
    const node = d.nodes.find(n => n.id === nodeId)
    if (node) node.detail = detail
    d.updatedAt = Date.now()
  })
}

export async function deleteDecade(id: string): Promise<void> {
  await db.decades.delete(id)
}
