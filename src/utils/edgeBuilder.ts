import type { EmbeddingNode, Edge } from '../types'
import { euclidean2D } from './math'

const DISTANCE_THRESHOLD = 1.4
const MAX_EDGES_PER_NODE = 5

export function buildEdges(nodes: EmbeddingNode[]): Edge[] {
  const edgeCounts: Record<string, number> = {}
  const edges: Edge[] = []
  const seen = new Set<string>()

  const pairs: Array<{ i: number; j: number; dist: number }> = []
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const dist = euclidean2D(nodes[i].x, nodes[i].y, nodes[j].x, nodes[j].y)
      if (dist < DISTANCE_THRESHOLD) pairs.push({ i, j, dist })
    }
  }
  pairs.sort((a, b) => a.dist - b.dist)

  for (const { i, j } of pairs) {
    const a = nodes[i].id, b = nodes[j].id
    if ((edgeCounts[a] ?? 0) >= MAX_EDGES_PER_NODE) continue
    if ((edgeCounts[b] ?? 0) >= MAX_EDGES_PER_NODE) continue
    const key = `${a}|${b}`
    if (seen.has(key)) continue
    seen.add(key)
    edges.push({ sourceId: a, targetId: b })
    edgeCounts[a] = (edgeCounts[a] ?? 0) + 1
    edgeCounts[b] = (edgeCounts[b] ?? 0) + 1
  }
  return edges
}

export function buildEdgesForNewNode(
  newNode: EmbeddingNode,
  existingNodes: EmbeddingNode[],
  existingEdgeCounts: Record<string, number>
): Edge[] {
  return existingNodes
    .map(n => ({ node: n, dist: euclidean2D(newNode.x, newNode.y, n.x, n.y) }))
    .filter(c => c.dist < DISTANCE_THRESHOLD)
    .sort((a, b) => a.dist - b.dist)
    .slice(0, MAX_EDGES_PER_NODE)
    .filter(c => (existingEdgeCounts[c.node.id] ?? 0) < MAX_EDGES_PER_NODE)
    .map(c => ({ sourceId: newNode.id, targetId: c.node.id }))
}
