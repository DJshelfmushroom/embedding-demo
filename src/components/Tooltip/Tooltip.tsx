import { useEmbeddingStore } from '../../store/useEmbeddingStore'
import { CLUSTER_COLORS_CSS } from '../../utils/colorMap'
import { SCALE } from '../../utils/constants'

const SIDEBAR_W = 272

export function Tooltip() {
  const hoveredNodeId = useEmbeddingStore(s => s.hoveredNodeId)
  const nodes         = useEmbeddingStore(s => s.nodes)
  const transform     = useEmbeddingStore(s => s.zoomTransform)

  if (!hoveredNodeId) return null
  const node = nodes.find(n => n.id === hoveredNodeId)
  if (!node) return null

  // transform.x/y already include canvas-center offset (set by d3-zoom fit-to-view)
  const screenX = SIDEBAR_W + transform.x + node.x * SCALE * transform.k
  const screenY =             transform.y - node.y * SCALE * transform.k

  return (
    <div style={{
      position: 'fixed', left: screenX + 14, top: screenY - 10,
      background: 'rgba(15,15,28,0.92)', border: '1px solid rgba(255,255,255,0.1)',
      borderRadius: 6, padding: '6px 10px', pointerEvents: 'none',
      zIndex: 1000, backdropFilter: 'blur(8px)', maxWidth: 220,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
        <span style={{
          width: 8, height: 8, borderRadius: '50%', flexShrink: 0,
          background: CLUSTER_COLORS_CSS[node.cluster],
          boxShadow: `0 0 6px ${CLUSTER_COLORS_CSS[node.cluster]}`,
        }} />
        <span style={{ fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,0.9)', fontFamily: 'JetBrains Mono, monospace' }}>
          {node.label}
        </span>
      </div>
      <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.45)', lineHeight: 1.4 }}>
        {node.cluster}
      </div>
    </div>
  )
}
