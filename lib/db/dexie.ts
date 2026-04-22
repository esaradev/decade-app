import Dexie, { type EntityTable } from 'dexie'
import type { Decade } from '@/types/decade'

const db = new Dexie('decade') as Dexie & {
  decades: EntityTable<Decade, 'id'>
}

db.version(1).stores({
  decades: 'id, createdAt, updatedAt',
})

export { db }
