import { useEmbeddingStore } from '../../store/useEmbeddingStore'
import { CLUSTER_COLORS_CSS } from '../../utils/colorMap'

export function CustomNodeList() {
  const nodes      = useEmbeddingStore(s => s.nodes)
  const selectNode = useEmbeddingStore(s => s.selectNode)
  const removeNode = useEmbeddingStore(s => s.removeNode)

  const custom = nodes.filter(n => n.id.startsWith('custom-'))
  if (!custom.length) return null

  return (
    <div className="custom-node-list">
      <div className="panel-label">Added ({custom.length})</div>
      {custom.map(node => (
        <div key={node.id} className="custom-node-item" onClick={() => selectNode(node.id)}>
          <span
            className="custom-node-dot"
            style={{ background: CLUSTER_COLORS_CSS[node.cluster], boxShadow: `0 0 5px ${CLUSTER_COLORS_CSS[node.cluster]}` }}
          />
          <span className="custom-node-label">{node.label}</span>
          <button
            className="custom-node-remove"
            onClick={e => { e.stopPropagation(); removeNode(node.id) }}
            title="Remove"
          >×</button>
        </div>
      ))}
    </div>
  )
}
