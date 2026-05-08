import { useEffect, useRef } from 'react'
import * as PIXI from 'pixi.js'
import { useEmbeddingStore } from '../store/useEmbeddingStore'
import { CLUSTER_COLORS } from '../utils/colorMap'
import type { EmbeddingNode, Edge, NodeVisualState } from '../types'
import { SCALE } from '../utils/constants'

export { SCALE } from '../utils/constants'

function dataToStage(x: number, y: number): [number, number] {
  return [x * SCALE, -y * SCALE]
}

function drawNodeGlow(g: PIXI.Graphics, color: number, isSelected: boolean) {
  const gc = isSelected ? 0xffffff : color
  g.clear()
  g.beginFill(gc, 0.04);  g.drawCircle(0, 0, 20); g.endFill()
  g.beginFill(gc, 0.11);  g.drawCircle(0, 0, 13); g.endFill()
  g.beginFill(gc, 0.26);  g.drawCircle(0, 0, 8);  g.endFill()
  g.beginFill(color, 1.0); g.drawCircle(0, 0, 5);  g.endFill()
}

// Distance-based shockwave: each node gets a velocity impulse timed by
// distance from the new node (slower wave = more visible organic feel).
// Semi-implicit Euler: stable at these params without sub-stepping.
//   DAMPING*dt ≈ 0.022*16 = 0.35 < 1  ✓
//   K_HOME*dt² ≈ 0.008*256 = 2.05 < 4 ✓
type ShockState = {
  dx: number; dy: number   // offset applied to g.position
  vx: number; vy: number
  impulseAt: number        // ms timestamp to fire (-1 = fired)
  ix: number; iy: number   // velocity to add at impulse time
}

const K_HOME     = 0.012   // home spring — snappy return
const DAMPING    = 0.016   // very light (ζ≈0.07) → ~14 visible oscillations
const WAVE_SPEED = 0.55    // slower wave

export function usePixiGraph(
  appRef: React.RefObject<PIXI.Application | null>,
  canvasRef: React.RefObject<HTMLCanvasElement>
) {
  const edgesContainer  = useRef<PIXI.Container | null>(null)
  const nodesContainer  = useRef<PIXI.Container | null>(null)
  const labelsContainer = useRef<PIXI.Container | null>(null)

  const nodeContainerMap = useRef<Map<string, PIXI.Container>>(new Map())
  const nodeGfxMap       = useRef<Map<string, PIXI.Graphics>>(new Map())
  const nodeSelectedMap  = useRef<Map<string, boolean>>(new Map())
  const nodeLabelMap     = useRef<Map<string, PIXI.Text>>(new Map())
  const edgeGfxMap       = useRef<Map<string, PIXI.Graphics>>(new Map())
  const nodeShockMap     = useRef<Map<string, ShockState>>(new Map())

  const initScene = () => {
    const app = appRef.current
    if (!app || app.stage.destroyed) return
    if (edgesContainer.current && !edgesContainer.current.destroyed)
      edgesContainer.current.destroy({ children: true })

    const ec = new PIXI.Container()
    const nc = new PIXI.Container()
    const lc = new PIXI.Container()
    ec.zIndex = 0; nc.zIndex = 1; lc.zIndex = 2
    app.stage.sortableChildren = true
    app.stage.addChild(ec, nc, lc)
    edgesContainer.current  = ec
    nodesContainer.current  = nc
    labelsContainer.current = lc
    nodeContainerMap.current.clear()
    nodeGfxMap.current.clear()
    nodeSelectedMap.current.clear()
    nodeLabelMap.current.clear()
    edgeGfxMap.current.clear()

    const { nodes, edges } = useEmbeddingStore.getState()
    for (const node of nodes) createNodeGraphics(node)
    for (const edge of edges) createEdgeGraphics(edge)
  }

  useEffect(() => {
    initScene()

    const app = appRef.current
    let shockTick: (() => void) | null = null
    if (app) {
      shockTick = () => {
        if (nodeShockMap.current.size === 0) return
        const now = performance.now()
        const dt  = Math.min(app.ticker.deltaMS, 32)

        for (const [id, s] of nodeShockMap.current) {
          // Fire impulse when wave front arrives
          if (s.impulseAt >= 0 && now >= s.impulseAt) {
            s.vx += s.ix; s.vy += s.iy
            s.impulseAt = -1
          }
          if (s.impulseAt >= 0) continue  // wave not here yet

          // Semi-implicit Euler: update v with current state, then x with new v
          const ax = -K_HOME * s.dx - DAMPING * s.vx
          const ay = -K_HOME * s.dy - DAMPING * s.vy
          s.vx += ax * dt
          s.vy += ay * dt
          s.dx += s.vx * dt   // use new v → semi-implicit, more stable
          s.dy += s.vy * dt

          const g = nodeGfxMap.current.get(id)
          if (g) g.position.set(s.dx, s.dy)

          if (s.impulseAt < 0 &&
              Math.abs(s.dx) < 0.12 && Math.abs(s.dy) < 0.12 &&
              Math.abs(s.vx) < 0.12 && Math.abs(s.vy) < 0.12) {
            if (g) g.position.set(0, 0)
            nodeShockMap.current.delete(id)
          }
        }
      }
      app.ticker.add(shockTick)
    }

    return () => {
      if (app && shockTick) app.ticker.remove(shockTick)
      nodeContainerMap.current.clear(); nodeGfxMap.current.clear()
      nodeSelectedMap.current.clear(); nodeLabelMap.current.clear()
      edgeGfxMap.current.clear(); nodeShockMap.current.clear()
      edgesContainer.current = null; nodesContainer.current = null; labelsContainer.current = null
    }
  }, [])

  useEffect(() => {
    const unsub = useEmbeddingStore.subscribe(
      s => s.visualStates,
      (vs) => { for (const [id, v] of Object.entries(vs)) applyVisualState(id, v) }
    )
    return unsub
  }, [])

  useEffect(() => {
    let prevLen = useEmbeddingStore.getState().nodes.length
    const unsub = useEmbeddingStore.subscribe(s => s.nodes.length, (newLen) => {
      if (newLen <= prevLen) { prevLen = newLen; return }
      const nodes = useEmbeddingStore.getState().nodes

      for (let i = prevLen; i < newLen; i++) {
        const newNode = nodes[i]
        createNodeGraphics(newNode)

        // Schedule distance-based shockwave for all existing nodes
        const [nx, ny] = dataToStage(newNode.x, newNode.y)
        const now = performance.now()
        for (let j = 0; j < prevLen; j++) {
          const n = nodes[j]
          const [sx, sy] = dataToStage(n.x, n.y)
          const ddx = sx - nx, ddy = sy - ny
          const dist = Math.sqrt(ddx * ddx + ddy * ddy)
          const dir  = dist > 0 ? 1 / dist : 0
          // Impulse: stronger nearby, falls off gently
          // Exponential falloff: nearby nodes thrown hard, far ones barely move
          const mag = 1.8 * Math.exp(-dist / 90)
          if (mag < 0.08) continue   // skip imperceptibly small impulses
          const existing = nodeShockMap.current.get(n.id)
          const state: ShockState = existing
            ? { ...existing, impulseAt: now + dist / WAVE_SPEED, ix: ddx * dir * mag, iy: ddy * dir * mag }
            : { dx: 0, dy: 0, vx: 0, vy: 0, impulseAt: now + dist / WAVE_SPEED, ix: ddx * dir * mag, iy: ddy * dir * mag }
          nodeShockMap.current.set(n.id, state)
        }
      }
      prevLen = newLen
    })
    return unsub
  }, [])

  useEffect(() => {
    let prevLen = useEmbeddingStore.getState().edges.length
    const unsub = useEmbeddingStore.subscribe(s => s.edges.length, (newLen) => {
      if (newLen <= prevLen) { prevLen = newLen; return }
      const edges = useEmbeddingStore.getState().edges
      for (let i = prevLen; i < newLen; i++) createEdgeGraphics(edges[i])
      prevLen = newLen
    })
    return unsub
  }, [])

  useEffect(() => {
    const unsub = useEmbeddingStore.subscribe(
      s => s.nodes.length,
      () => {
        const currentIds = new Set(useEmbeddingStore.getState().nodes.map(n => n.id))
        for (const [id, container] of nodeContainerMap.current) {
          if (!currentIds.has(id)) {
            container.destroy({ children: true })
            nodeLabelMap.current.get(id)?.destroy()
            nodeContainerMap.current.delete(id)
            nodeGfxMap.current.delete(id)
            nodeSelectedMap.current.delete(id)
            nodeLabelMap.current.delete(id)
            nodeShockMap.current.delete(id)
          }
        }
        const currentEdgeKeys = new Set(
          useEmbeddingStore.getState().edges.map(e => `${e.sourceId}|${e.targetId}`)
        )
        for (const [key, g] of edgeGfxMap.current) {
          if (!currentEdgeKeys.has(key)) { g.destroy(); edgeGfxMap.current.delete(key) }
        }
      }
    )
    return unsub
  }, [])

  useEffect(() => {
    const LABEL_THRESHOLD = 0.45
    const unsub = useEmbeddingStore.subscribe(
      s => s.zoomTransform.k,
      (k) => {
        const lc = labelsContainer.current
        if (!lc) return
        lc.visible = k >= LABEL_THRESHOLD
        lc.scale.set(1 / k)
        const nodes = useEmbeddingStore.getState().nodes
        for (const node of nodes) {
          const label = nodeLabelMap.current.get(node.id)
          if (!label) continue
          const [sx, sy] = dataToStage(node.x, node.y)
          label.position.set(sx * k + 8, sy * k - 14)
        }
      }
    )
    return unsub
  }, [])

  function createNodeGraphics(node: EmbeddingNode) {
    const nc = nodesContainer.current
    const lc = labelsContainer.current
    if (!nc || !lc) return

    const color = CLUSTER_COLORS[node.cluster]
    const [sx, sy] = dataToStage(node.x, node.y)

    const container = new PIXI.Container()
    container.position.set(sx, sy)
    container.hitArea = new PIXI.Circle(0, 0, 10)
    container.eventMode = 'static'
    container.cursor = 'pointer'

    const g = new PIXI.Graphics()
    drawNodeGlow(g, color, false)
    container.addChild(g)

    container.on('pointerover', () => useEmbeddingStore.getState().setHoveredNode(node.id))
    container.on('pointerout',  () => useEmbeddingStore.getState().setHoveredNode(null))
    container.on('pointerdown', (e) => {
      const canvas = canvasRef.current as HTMLCanvasElement & { _isDragging?: React.MutableRefObject<boolean> }
      if (canvas?._isDragging?.current) return
      e.stopPropagation()
      const store = useEmbeddingStore.getState()
      store.selectNode(store.selectedNodeId === node.id ? null : node.id)
    })

    nc.addChild(container)
    nodeContainerMap.current.set(node.id, container)
    nodeGfxMap.current.set(node.id, g)
    nodeSelectedMap.current.set(node.id, false)

    // Use current zoom k so label lands in the right spot immediately
    const k = useEmbeddingStore.getState().zoomTransform.k
    const label = new PIXI.Text(node.label, {
      fontFamily: 'Inter, -apple-system, sans-serif',
      fontSize: 11,
      fill: 0xdddddd,
      dropShadow: true,
      dropShadowColor: 0x000000,
      dropShadowBlur: 3,
      dropShadowAlpha: 0.9,
      dropShadowDistance: 0,
    })
    label.alpha = 0.85
    label.position.set(sx * k + 8, sy * k - 14)
    lc.addChild(label)
    nodeLabelMap.current.set(node.id, label)

    const vs = useEmbeddingStore.getState().visualStates[node.id]
    if (vs?.isNew) { container.alpha = 0; container.scale.set(0); animateNewNode(node.id) }
  }

  function createEdgeGraphics(edge: Edge) {
    const ec = edgesContainer.current
    if (!ec) return
    const nodes = useEmbeddingStore.getState().nodes
    const src = nodes.find(n => n.id === edge.sourceId)
    const tgt = nodes.find(n => n.id === edge.targetId)
    if (!src || !tgt) return
    const [sx, sy] = dataToStage(src.x, src.y)
    const [tx, ty] = dataToStage(tgt.x, tgt.y)
    const g = new PIXI.Graphics()
    g.lineStyle(1, 0xffffff, 0.07)
    g.moveTo(sx, sy); g.lineTo(tx, ty)
    ec.addChild(g)
    edgeGfxMap.current.set(`${edge.sourceId}|${edge.targetId}`, g)
  }

  function applyVisualState(id: string, vs: NodeVisualState) {
    const container = nodeContainerMap.current.get(id)
    const g         = nodeGfxMap.current.get(id)
    const label     = nodeLabelMap.current.get(id)
    if (!container) return

    container.visible = vs.visible
    if (!vs.isNew) {
      container.alpha = vs.alpha
      container.scale.set(vs.isSelected ? 1.85 : vs.isHovered ? 1.4 : 1.0)
    }

    const wasSelected = nodeSelectedMap.current.get(id) ?? false
    if (vs.isSelected !== wasSelected && g) {
      const node = useEmbeddingStore.getState().nodes.find(n => n.id === id)
      drawNodeGlow(g, CLUSTER_COLORS[node?.cluster ?? 'technology'], vs.isSelected)
      nodeSelectedMap.current.set(id, vs.isSelected)
    }

    if (label) {
      label.visible = vs.visible
      label.alpha = vs.isSelected ? 1.0 : vs.isHovered ? 0.95 : vs.isSearchMatch ? 0.9 : 0.7
    }
  }

  function animateNewNode(id: string) {
    const app = appRef.current
    if (!app) return
    let t = 0
    const onTick = () => {
      t += 0.035
      if (t >= 1) {
        t = 1
        app.ticker.remove(onTick)
        useEmbeddingStore.getState().updateVisualState(id, { isNew: false })
      }
      const container = nodeContainerMap.current.get(id)
      if (!container) return
      const scale = t < 0.5
        ? (t / 0.5) * 1.8
        : 1.8 - ((t - 0.5) / 0.5) * 0.8
      container.alpha = Math.min(t * 2.5, 1)
      container.scale.set(scale)
    }
    app.ticker.add(onTick)
  }
}
