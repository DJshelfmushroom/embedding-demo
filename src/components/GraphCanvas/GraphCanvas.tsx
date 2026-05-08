import { useRef } from 'react'
import { usePixiApp } from '../../hooks/usePixiApp'
import { useD3Zoom } from '../../hooks/useD3Zoom'
import { usePixiGraph } from '../../hooks/usePixiGraph'

export function GraphCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const appRef = usePixiApp(canvasRef)
  useD3Zoom(canvasRef, appRef)
  usePixiGraph(appRef, canvasRef)
  return <canvas ref={canvasRef} style={{ display: 'block', width: '100%', height: '100%' }} />
}
