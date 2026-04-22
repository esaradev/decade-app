'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import type { LifeNode, NodeKind } from '@/types/decade'
import { useGraphStore } from '@/lib/store/graph'
import { NODE_COLORS, NODE_COLORS_DARK } from '@/lib/colors'

const ForceGraph2D = dynamic(() => import('react-force-graph-2d'), { ssr: false })

interface GraphNode {
  id: string
  title: string
  kind: NodeKind
  year: number
  month: number
  summary: string
  connections: number
  generatedAt: number
}

interface GraphLink {
  source: string
  target: string
}

const ENTRANCE_DURATION = 400
const NODE_APPEAR_STAGGER = 80

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3)
}

function buildGraphData(nodes: LifeNode[]) {
  const graphNodes: GraphNode[] = []
  const graphLinks: GraphLink[] = []
  const connectionCount: Record<string, number> = {}

  nodes.forEach(n => {
    n.parentIds.forEach(pid => {
      graphLinks.push({ source: pid, target: n.id })
      connectionCount[pid] = (connectionCount[pid] || 0) + 1
      connectionCount[n.id] = (connectionCount[n.id] || 0) + 1
    })
  })

  nodes.forEach((n, i) => {
    graphNodes.push({
      id: n.id,
      title: n.title,
      kind: n.kind,
      year: n.year,
      month: n.month,
      summary: n.summary,
      connections: connectionCount[n.id] || 0,
      generatedAt: n.generatedAt || (Date.now() - 10000 + i * NODE_APPEAR_STAGGER),
    })
  })

  return { nodes: graphNodes, links: graphLinks }
}

export default function ForceGraph() {
  const fgRef = useRef<any>(null) // eslint-disable-line @typescript-eslint/no-explicit-any
  const decade = useGraphStore(s => s.decade)
  const hoveredNodeId = useGraphStore(s => s.hoveredNodeId)
  const selectedNodeId = useGraphStore(s => s.selectedNodeId)
  const filterKind = useGraphStore(s => s.filterKind)
  const hoverNode = useGraphStore(s => s.hoverNode)
  const selectNode = useGraphStore(s => s.selectNode)
  const expandingNodeId = useGraphStore(s => s.expandingNodeId)
  const renderTick = useRef(0)

  const [isDark, setIsDark] = useState(false)

  useEffect(() => {
    const check = () => setIsDark(document.documentElement.classList.contains('dark'))
    check()
    const obs = new MutationObserver(check)
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    return () => obs.disconnect()
  }, [])

  useEffect(() => {
    function onVis() {
      if (!fgRef.current) return
      if (document.hidden) {
        fgRef.current.pauseAnimation?.()
      } else {
        fgRef.current.resumeAnimation?.()
      }
    }
    document.addEventListener('visibilitychange', onVis)
    return () => document.removeEventListener('visibilitychange', onVis)
  }, [])

  useEffect(() => {
    const id = setInterval(() => { renderTick.current++ }, 16)
    return () => clearInterval(id)
  }, [])

  const colors = isDark ? NODE_COLORS_DARK : NODE_COLORS

  const data = useMemo(() => {
    if (!decade) return { nodes: [], links: [] }
    return buildGraphData(decade.nodes)
  }, [decade])

  const neighborSet = useMemo(() => {
    if (!hoveredNodeId) return null
    const set = new Set<string>([hoveredNodeId])
    data.links.forEach(l => {
      const s = typeof l.source === 'string' ? l.source : (l.source as any).id
      const t = typeof l.target === 'string' ? l.target : (l.target as any).id
      if (s === hoveredNodeId) set.add(t)
      if (t === hoveredNodeId) set.add(s)
    })
    return set
  }, [hoveredNodeId, data.links])

  const nodeCanvasObject = useCallback((node: any, ctx: CanvasRenderingContext2D, globalScale: number) => {
    const now = Date.now()
    const age = now - (node.generatedAt || 0)
    const entranceProgress = Math.min(1, age / ENTRANCE_DURATION)
    const eased = easeOutCubic(entranceProgress)

    if (eased < 0.01) return

    const baseR = 6 + Math.sqrt(node.connections || 0) * 2
    const r = baseR * eased
    const color = colors[node.kind as NodeKind] || colors.origin
    const isNeighbor = !neighborSet || neighborSet.has(node.id)
    const isSelected = node.id === selectedNodeId
    const isExpanding = node.id === expandingNodeId
    const isFiltered = !filterKind || node.kind === filterKind

    const baseAlpha = isNeighbor && isFiltered ? 0.85 : 0.12
    ctx.globalAlpha = baseAlpha * eased

    ctx.beginPath()
    ctx.arc(node.x, node.y, r, 0, Math.PI * 2)
    ctx.fillStyle = color
    ctx.fill()

    if (isSelected) {
      ctx.strokeStyle = color
      ctx.lineWidth = 1.5
      ctx.stroke()
    }

    if (isExpanding) {
      ctx.strokeStyle = color
      ctx.lineWidth = 1
      ctx.globalAlpha = (0.3 + Math.sin(now * 0.005) * 0.2) * eased
      ctx.beginPath()
      ctx.arc(node.x, node.y, r + 6, 0, Math.PI * 2)
      ctx.stroke()
    }

    const showLabel = globalScale > 1.8 || node.id === hoveredNodeId || isSelected
    if (showLabel && eased > 0.5) {
      ctx.globalAlpha = (isNeighbor && isFiltered ? 0.85 : 0.1) * eased
      ctx.font = `500 ${11 / globalScale}px "JetBrains Mono", monospace`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'top'
      ctx.fillStyle = isDark ? '#8A8478' : '#6B655B'
      ctx.fillText(node.title, node.x, node.y + r + 4 / globalScale)
    }

    ctx.globalAlpha = 1
  }, [colors, neighborSet, selectedNodeId, expandingNodeId, filterKind, hoveredNodeId, isDark])

  const linkColor = useCallback((link: any) => {
    const sourceNode = data.nodes.find(n => n.id === (typeof link.source === 'string' ? link.source : link.source.id))
    const base = sourceNode ? colors[sourceNode.kind] : (isDark ? '#2A2621' : '#E4DDCF')
    if (neighborSet) {
      const s = typeof link.source === 'string' ? link.source : link.source.id
      const t = typeof link.target === 'string' ? link.target : link.target.id
      if (s === hoveredNodeId || t === hoveredNodeId) return base
      return isDark ? 'rgba(42,38,33,0.08)' : 'rgba(228,221,207,0.15)'
    }
    return isDark ? 'rgba(42,38,33,0.3)' : 'rgba(228,221,207,0.5)'
  }, [data.nodes, colors, neighborSet, hoveredNodeId, isDark])

  const handleNodeHover = useCallback((node: any) => {
    hoverNode(node?.id || null)
    if (typeof document !== 'undefined') {
      document.body.style.cursor = node ? 'pointer' : 'default'
    }
  }, [hoverNode])

  const handleNodeClick = useCallback((node: any) => {
    selectNode(node?.id || null)
  }, [selectNode])

  const handleBackgroundClick = useCallback(() => {
    selectNode(null)
  }, [selectNode])

  const handleNodeDblClick = useCallback((node: any) => {
    if (node?.id) {
      selectNode(node.id)
    }
  }, [selectNode])

  useEffect(() => {
    if (fgRef.current && data.nodes.length > 0) {
      const fg = fgRef.current
      fg.d3Force('charge')?.strength(-180)
      fg.d3Force('link')?.distance(70)
    }
  }, [data.nodes.length])

  if (!decade || data.nodes.length === 0) return null

  return (
    <ForceGraph2D
      ref={fgRef}
      graphData={data}
      nodeCanvasObject={nodeCanvasObject}
      nodePointerAreaPaint={(node: any, color: string, ctx: CanvasRenderingContext2D) => {
        const r = 6 + Math.sqrt(node.connections || 0) * 2
        ctx.beginPath()
        ctx.arc(node.x, node.y, r + 4, 0, Math.PI * 2)
        ctx.fillStyle = color
        ctx.fill()
      }}
      linkColor={linkColor}
      linkWidth={0.6}
      linkCurvature={0.12}
      onNodeHover={handleNodeHover}
      onNodeClick={handleNodeClick}
      onNodeDragEnd={handleNodeClick}
      onBackgroundClick={handleBackgroundClick}
      backgroundColor="transparent"
      d3AlphaDecay={0.04}
      cooldownTicks={200}
      warmupTicks={50}
    />
  )
}
