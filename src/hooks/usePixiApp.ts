import { useLayoutEffect, useRef } from 'react'
import * as PIXI from 'pixi.js'
import { useEmbeddingStore } from '../store/useEmbeddingStore'

export function usePixiApp(canvasRef: React.RefObject<HTMLCanvasElement>) {
  const appRef = useRef<PIXI.Application | null>(null)

  useLayoutEffect(() => {
    if (!canvasRef.current || appRef.current) return

    const canvas = canvasRef.current
    const container = canvas.parentElement ?? canvas

    const getSize = () => ({
      w: container.offsetWidth  || window.innerWidth - 272,
      h: container.offsetHeight || window.innerHeight,
    })

    const { w, h } = getSize()

    const app = new PIXI.Application({
      view: canvas,
      width: w,
      height: h,
      backgroundColor: 0x0d0d1a,
      antialias: true,
      resolution: window.devicePixelRatio || 1,
      autoDensity: true,
    })

    // Stage position entirely owned by d3-zoom — don't set it here
    appRef.current = app
    useEmbeddingStore.getState().setCanvasDimensions(w, h)

    requestAnimationFrame(() => {
      if (!appRef.current) return
      const { w: fw, h: fh } = getSize()
      if (fw !== w || fh !== h) {
        app.renderer.resize(fw, fh)
        useEmbeddingStore.getState().setCanvasDimensions(fw, fh)
      }
    })

    const ro = new ResizeObserver(entries => {
      const entry = entries[0]
      if (!entry) return
      const { width, height } = entry.contentRect
      app.renderer.resize(width, height)
      useEmbeddingStore.getState().setCanvasDimensions(width, height)
    })
    ro.observe(container)

    return () => {
      ro.disconnect()
      app.destroy(false, { children: true, texture: true, baseTexture: true })
      appRef.current = null
    }
  }, [])

  return appRef
}
