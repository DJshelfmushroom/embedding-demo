import { create } from 'zustand'
import { subscribeWithSelector } from 'zustand/middleware'
import type { EmbeddingNode, Edge, NodeVisualState, ZoomTransform, ClusterName } from '../types'
import { EMBEDDING_NODES } from '../data/embeddings'
import { buildEdges, buildEdgesForNewNode } from '../utils/edgeBuilder'
import { ALL_CLUSTERS } from '../utils/colorMap'

const STORAGE_KEY = 'embedding-custom-nodes'

function loadCustomNodes(): EmbeddingNode[] {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]') } catch { return [] }
}
function saveCustomNodes(nodes: EmbeddingNode[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(nodes.filter(n => n.id.startsWith('custom-'))))
}

function makeDefaultVisualState(node: EmbeddingNode): NodeVisualState {
  return { id: node.id, visible: true, alpha: 1, glowStrength: 3, radius: 6,
    isSelected: false, isHovered: false, isSearchMatch: false, isNew: false }
}
function countEdgesPerNode(edges: Edge[]): Record<string, number> {
  const counts: Record<string, number> = {}
  for (const e of edges) {
    counts[e.sourceId] = (counts[e.sourceId] ?? 0) + 1
    counts[e.targetId] = (counts[e.targetId] ?? 0) + 1
  }
  return counts
}

const savedCustom = loadCustomNodes()
const allInitialNodes = [...EMBEDDING_NODES, ...savedCustom]
const initialEdges = buildEdges(allInitialNodes)
const initialVisualStates: Record<string, NodeVisualState> = {}
for (const node of allInitialNodes) initialVisualStates[node.id] = makeDefaultVisualState(node)

interface EmbeddingStore {
  nodes: EmbeddingNode[]
  edges: Edge[]
  visualStates: Record<string, NodeVisualState>
  selectedNodeId: string | null
  hoveredNodeId: string | null
  searchQuery: string
  activeClusterFilters: Set<ClusterName>
  zoomTransform: ZoomTransform
  canvasDimensions: { width: number; height: number }

  selectNode: (id: string | null) => void
  setHoveredNode: (id: string | null) => void
  setSearchQuery: (q: string) => void
  toggleClusterFilter: (c: ClusterName) => void
  addNode: (node: EmbeddingNode) => void
  removeNode: (id: string) => void
  setZoomTransform: (t: ZoomTransform) => void
  setCanvasDimensions: (w: number, h: number) => void
  updateVisualState: (id: string, patch: Partial<NodeVisualState>) => void
}

export const useEmbeddingStore = create<EmbeddingStore>()(
  subscribeWithSelector((set, get) => ({
    nodes: allInitialNodes,
    edges: initialEdges,
    visualStates: initialVisualStates,
    selectedNodeId: null,
    hoveredNodeId: null,
    searchQuery: '',
    activeClusterFilters: new Set(ALL_CLUSTERS),
    zoomTransform: { x: 0, y: 0, k: 1 },
    canvasDimensions: { width: 800, height: 600 },

    selectNode: (id) => {
      const prev = get().selectedNodeId
      const vs = { ...get().visualStates }
      if (prev) vs[prev] = { ...vs[prev], isSelected: false, glowStrength: 3, radius: 6 }
      if (id)   vs[id]  = { ...vs[id],  isSelected: true,  glowStrength: 8, radius: 11 }
      set({ selectedNodeId: id, visualStates: vs })
    },

    setHoveredNode: (id) => {
      const prev = get().hoveredNodeId
      const selected = get().selectedNodeId
      const vs = { ...get().visualStates }
      if (prev && prev !== selected) {
        vs[prev] = { ...vs[prev], isHovered: false, glowStrength: vs[prev].isSelected ? 8 : 3,
          radius: vs[prev].isSelected ? 11 : 6 }
      }
      if (id && id !== selected) vs[id] = { ...vs[id], isHovered: true, glowStrength: 6, radius: 9 }
      set({ hoveredNodeId: id, visualStates: vs })
    },

    setSearchQuery: (q) => {
      const nodes = get().nodes
      const lower = q.toLowerCase().trim()
      const vs = { ...get().visualStates }
      const selected = get().selectedNodeId
      if (!lower) {
        for (const node of nodes) {
          const cur = vs[node.id]
          vs[node.id] = { ...cur, alpha: 1, glowStrength: cur.isSelected ? 8 : cur.isHovered ? 6 : 3, isSearchMatch: false }
        }
      } else {
        for (const node of nodes) {
          const match = node.label.toLowerCase().includes(lower) ||
            node.text.toLowerCase().includes(lower) || node.cluster.toLowerCase().includes(lower)
          const cur = vs[node.id]
          vs[node.id] = { ...cur, alpha: match ? 1 : 0.06,
            glowStrength: match ? (node.id === selected ? 10 : 7) : 0, isSearchMatch: match }
        }
      }
      set({ searchQuery: q, visualStates: vs })
    },

    toggleClusterFilter: (c) => {
      const filters = new Set(get().activeClusterFilters)
      if (filters.has(c)) filters.delete(c); else filters.add(c)
      const vs = { ...get().visualStates }
      for (const node of get().nodes) {
        if (node.cluster === c) vs[node.id] = { ...vs[node.id], visible: filters.has(c) }
      }
      set({ activeClusterFilters: filters, visualStates: vs })
    },

    addNode: (node) => {
      const nodes = [...get().nodes, node]
      const existingEdgeCounts = countEdgesPerNode(get().edges)
      const newEdges = buildEdgesForNewNode(node, get().nodes, existingEdgeCounts)
      const edges = [...get().edges, ...newEdges]
      const vs = { ...get().visualStates }
      vs[node.id] = { ...makeDefaultVisualState(node), isNew: true }
      saveCustomNodes(nodes)
      set({ nodes, edges, visualStates: vs })
    },

    removeNode: (id) => {
      const nodes = get().nodes.filter(n => n.id !== id)
      const edges = get().edges.filter(e => e.sourceId !== id && e.targetId !== id)
      const vs = { ...get().visualStates }
      delete vs[id]
      saveCustomNodes(nodes)
      const selectedNodeId = get().selectedNodeId === id ? null : get().selectedNodeId
      const hoveredNodeId  = get().hoveredNodeId  === id ? null : get().hoveredNodeId
      set({ nodes, edges, visualStates: vs, selectedNodeId, hoveredNodeId })
    },

    setZoomTransform: (t) => set({ zoomTransform: t }),
    setCanvasDimensions: (w, h) => set({ canvasDimensions: { width: w, height: h } }),
    updateVisualState: (id, patch) => {
      const vs = get().visualStates
      if (!vs[id]) return
      set({ visualStates: { ...vs, [id]: { ...vs[id], ...patch } } })
    },
  }))
)
