import { useEmbeddingStore } from '../../store/useEmbeddingStore'
import { CLUSTER_COLORS_CSS, CLUSTER_LABELS } from '../../utils/colorMap'
import { findKNearestByCosine } from '../../utils/math'

export function NodeDetailPanel() {
  const selectedNodeId = useEmbeddingStore(s => s.selectedNodeId)
  const nodes          = useEmbeddingStore(s => s.nodes)
  const selectNode     = useEmbeddingStore(s => s.selectNode)

  const node = selectedNodeId ? nodes.find(n => n.id === selectedNodeId) ?? null : null
  const neighbors = node
    ? findKNearestByCosine(node.embedding, nodes.filter(n => n.id !== node.id), 5)
    : []

  return (
    <div className={`detail-panel${node ? ' open' : ''}`}>
      {node && (
        <>
          <div className="detail-header">
            <div className="detail-title-row">
              <span className="detail-cluster-dot"
                style={{ background: CLUSTER_COLORS_CSS[node.cluster],
                  boxShadow: `0 0 8px ${CLUSTER_COLORS_CSS[node.cluster]}` }} />
              <span className="detail-label">{node.label}</span>
            </div>
            <button className="detail-close" onClick={() => selectNode(null)}>×</button>
          </div>

          <span className="detail-cluster-badge"
            style={{ borderColor: CLUSTER_COLORS_CSS[node.cluster], color: CLUSTER_COLORS_CSS[node.cluster] }}>
            {CLUSTER_LABELS[node.cluster]}
          </span>

          <p className="detail-text">{node.text}</p>

          <div className="detail-section-label">Nearest Neighbors</div>
          <ul className="neighbor-list">
            {neighbors.map(({ node: n, similarity }) => (
              <li key={n.id} className="neighbor-item" onClick={() => selectNode(n.id)}>
                <span className="neighbor-dot" style={{ background: CLUSTER_COLORS_CSS[n.cluster] }} />
                <span className="neighbor-label">{n.label}</span>
                <span className="neighbor-sim">{(similarity * 100).toFixed(0)}%</span>
              </li>
            ))}
          </ul>

          <div className="detail-coords">x: {node.x.toFixed(3)} · y: {node.y.toFixed(3)}</div>
        </>
      )}
    </div>
  )
}
