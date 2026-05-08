import { useEffect, useRef } from 'react'
import * as PIXI from 'pixi.js'
import { select as d3Select } from 'd3-selection'
import { zoom as d3Zoom, zoomIdentity, type D3ZoomEvent } from 'd3-zoom'
import { useEmbeddingStore } from '../store/useEmbeddingStore'
import { SCALE } from '../utils/constants'

const DRAG_THRESHOLD = 4

export function useD3Zoom(
  canvasRef: React.RefObject<HTMLCanvasElement>,
  appRef: React.RefObject<PIXI.Application | null>
) {
  const isDragging = useRef(false)
  const startPos = useRef({ x: 0, y: 0 })

  useEffect(() => {
    const canvas = canvasRef.current
    const app = appRef.current
    if (!canvas || !app) return

    const zoomBehavior = d3Zoom<HTMLCanvasElement, unknown>()
      .scaleExtent([0.05, 12])
      .on('start', (event: D3ZoomEvent<HTMLCanvasElement, unknown>) => {
        const src = event.sourceEvent as PointerEvent | null
        startPos.current = { x: src?.clientX ?? 0, y: src?.clientY ?? 0 }
        isDragging.current = false
      })
      .on('zoom', (event: D3ZoomEvent<HTMLCanvasElement, unknown>) => {
        const src = event.sourceEvent as PointerEvent | null
        if (src) {
          const dx = src.clientX - startPos.current.x
          const dy = src.clientY - startPos.current.y
          if (Math.sqrt(dx * dx + dy * dy) > DRAG_THRESHOLD) isDragging.current = true
        }
        const { x, y, k } = event.transform
        app.stage.position.set(x, y)
        app.stage.scale.set(k)
        useEmbeddingStore.getState().setZoomTransform({ x, y, k })
      })
      .on('end', () => { setTimeout(() => { isDragging.current = false }, 20) })

    d3Select(canvas).call(zoomBehavior)
    ;(canvas as HTMLCanvasElement & { _isDragging: React.MutableRefObject<boolean> })._isDragging = isDragging

    // Fit-to-view: runs after layout resolves so we have real canvas dimensions
    requestAnimationFrame(() => {
      const nodes = useEmbeddingStore.getState().nodes
      if (!nodes.length) return
      const container = canvas.parentElement ?? canvas
      const width  = container.offsetWidth  || window.innerWidth - 272
      const height = container.offsetHeight || window.innerHeight

      const xs = nodes.map(n => n.x * SCALE)
      const ys = nodes.map(n => -n.y * SCALE)
      const minX = Math.min(...xs), maxX = Math.max(...xs)
      const minY = Math.min(...ys), maxY = Math.max(...ys)

      const pad = 60
      const k = Math.min(
        (width  - pad * 2) / (maxX - minX),
        (height - pad * 2) / (maxY - minY)
      )
      const tx = width  / 2 - ((minX + maxX) / 2) * k
      const ty = height / 2 - ((minY + maxY) / 2) * k

      d3Select(canvas).call(
        zoomBehavior.transform,
        zoomIdentity.translate(tx, ty).scale(k)
      )
    })

    return () => { d3Select(canvas).on('.zoom', null) }
  }, [])

  return isDragging
}
