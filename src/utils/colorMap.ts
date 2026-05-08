import type { ClusterName } from '../types'

export const CLUSTER_COLORS: Record<ClusterName, number> = {
  technology: 0x4fc3f7,
  science:    0x81c784,
  art:        0xce93d8,
  history:    0xffcc80,
  food:       0xef9a9a,
  sports:     0x80cbc4,
}

export const CLUSTER_COLORS_CSS: Record<ClusterName, string> = {
  technology: '#4fc3f7',
  science:    '#81c784',
  art:        '#ce93d8',
  history:    '#ffcc80',
  food:       '#ef9a9a',
  sports:     '#80cbc4',
}

export const CLUSTER_LABELS: Record<ClusterName, string> = {
  technology: 'Technology',
  science:    'Science',
  art:        'Art',
  history:    'History',
  food:       'Food',
  sports:     'Sports',
}

export const ALL_CLUSTERS: ClusterName[] = ['technology', 'science', 'art', 'history', 'food', 'sports']
