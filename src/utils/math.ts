import type { EmbeddingNode } from '../types'

function dot(a: number[], b: number[]): number {
  let sum = 0
  const len = Math.min(a.length, b.length)
  for (let i = 0; i < len; i++) sum += a[i] * b[i]
  return sum
}

function norm(a: number[]): number {
  return Math.sqrt(dot(a, a))
}

export function cosineSimilarity(a: number[], b: number[]): number {
  const n = norm(a) * norm(b)
  if (n === 0) return 0
  return dot(a, b) / n
}

export function euclidean2D(ax: number, ay: number, bx: number, by: number): number {
  const dx = ax - bx, dy = ay - by
  return Math.sqrt(dx * dx + dy * dy)
}

export function weightedCentroid(
  positions: Array<{ x: number; y: number }>,
  weights: number[]
): { x: number; y: number } {
  let totalWeight = 0, wx = 0, wy = 0
  for (let i = 0; i < positions.length; i++) {
    const w = Math.max(0, weights[i])
    wx += positions[i].x * w
    wy += positions[i].y * w
    totalWeight += w
  }
  if (totalWeight === 0) return { x: 0, y: 0 }
  return { x: wx / totalWeight, y: wy / totalWeight }
}

export function findKNearestByCosine(
  queryEmbedding: number[],
  nodes: EmbeddingNode[],
  k: number
): Array<{ node: EmbeddingNode; similarity: number }> {
  return nodes
    .map(node => ({ node, similarity: cosineSimilarity(queryEmbedding, node.embedding) }))
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, k)
}
