import { useEmbeddingStore } from '../../store/useEmbeddingStore'
import { ALL_CLUSTERS, CLUSTER_COLORS_CSS, CLUSTER_LABELS } from '../../utils/colorMap'
import type { ClusterName } from '../../types'

export function ClusterFilter() {
  const activeFilters       = useEmbeddingStore(s => s.activeClusterFilters)
  const toggleClusterFilter = useEmbeddingStore(s => s.toggleClusterFilter)
  const nodes               = useEmbeddingStore(s => s.nodes)

  return (
    <div className="cluster-filter">
      <div className="panel-label">Clusters</div>
      <div className="cluster-pills">
        {ALL_CLUSTERS.map(cluster => {
          const active = activeFilters.has(cluster)
          const color  = CLUSTER_COLORS_CSS[cluster]
          const count  = nodes.filter(n => n.cluster === cluster).length
          return (
            <button key={cluster} className={`cluster-pill${active ? ' active' : ''}`}
              onClick={() => toggleClusterFilter(cluster as ClusterName)}
              style={{ '--pill-color': color } as React.CSSProperties}>
              <span className="pill-dot"
                style={{ background: active ? color : 'transparent', borderColor: color }} />
              <span className="pill-label">{CLUSTER_LABELS[cluster]}</span>
              <span className="pill-count">{count}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
