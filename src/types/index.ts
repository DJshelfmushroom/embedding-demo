export type ClusterName = 'technology' | 'science' | 'art' | 'history' | 'food' | 'sports'

export interface EmbeddingNode {
  id: string
  label: string
  text: string
  cluster: ClusterName
  x: number
  y: number
  embedding: number[]
}

export interface Edge {
  sourceId: string
  targetId: string
}

export interface NodeVisualState {
  id: string
  visible: boolean
  alpha: number
  glowStrength: number
  radius: number
  isSelected: boolean
  isHovered: boolean
  isSearchMatch: boolean
  isNew: boolean
}

export interface ZoomTransform {
  x: number
  y: number
  k: number
}
