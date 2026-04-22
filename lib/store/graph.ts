import { create } from 'zustand'
import type { Decade, LifeNode, NodeKind, EmotionalTone } from '@/types/decade'

interface GraphState {
  decade: Decade | null
  selectedNodeId: string | null
  hoveredNodeId: string | null
  filterKind: NodeKind | null
  filterTone: EmotionalTone | null
  yearRange: [number, number]
  isGenerating: boolean
  expandingNodeId: string | null

  setDecade: (d: Decade) => void
  selectNode: (id: string | null) => void
  hoverNode: (id: string | null) => void
  setFilterKind: (kind: NodeKind | null) => void
  setFilterTone: (tone: EmotionalTone | null) => void
  setYearRange: (range: [number, number]) => void
  setGenerating: (v: boolean) => void
  setExpandingNode: (id: string | null) => void
  addNodes: (nodes: LifeNode[]) => void
  updateNodeDetail: (nodeId: string, detail: string) => void
}

export const useGraphStore = create<GraphState>((set) => ({
  decade: null,
  selectedNodeId: null,
  hoveredNodeId: null,
  filterKind: null,
  filterTone: null,
  yearRange: [0, 9],
  isGenerating: false,
  expandingNodeId: null,

  setDecade: (decade) => set({ decade }),
  selectNode: (id) => set({ selectedNodeId: id }),
  hoverNode: (id) => set({ hoveredNodeId: id }),
  setFilterKind: (kind) => set({ filterKind: kind }),
  setFilterTone: (tone) => set({ filterTone: tone }),
  setYearRange: (range) => set({ yearRange: range }),
  setGenerating: (v) => set({ isGenerating: v }),
  setExpandingNode: (id) => set({ expandingNodeId: id }),
  addNodes: (nodes) => set((s) => ({
    decade: s.decade ? {
      ...s.decade,
      nodes: [...s.decade.nodes, ...nodes],
      updatedAt: Date.now(),
    } : null,
  })),
  updateNodeDetail: (nodeId, detail) => set((s) => ({
    decade: s.decade ? {
      ...s.decade,
      nodes: s.decade.nodes.map(n => n.id === nodeId ? { ...n, detail } : n),
    } : null,
  })),
}))
