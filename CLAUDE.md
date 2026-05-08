# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev          # dev server on port 5174 (hardcoded in .claude/launch.json)
npm run build        # tsc + vite build → dist/
npm run preview      # serve dist/ locally
npm run generate-data  # regenerate src/data/embeddings.ts via umap-js (Node script)
```

No test suite. No linter config.

## Architecture

**Rendering pipeline**: React owns the sidebar/UI. The canvas is a single `<canvas>` managed entirely outside React by two hooks — `usePixiApp` (creates the Pixi.js v7 WebGL application) and `usePixiGraph` (draws and animates all nodes/edges). React StrictMode is intentionally removed — double-invoked effects destroy the WebGL context.

**State**: Zustand store (`useEmbeddingStore`) with `subscribeWithSelector`. Pixi hooks subscribe to store slices directly via `.subscribe()` rather than React hooks, so visual updates never trigger React re-renders.

**Zoom/pan**: D3-zoom owns all stage positioning. It writes directly to `app.stage.position` and `app.stage.scale`. The Pixi hooks never touch stage transform. `SCALE = 85` (src/utils/constants.ts) converts data units → stage pixels; used by both `useD3Zoom` and `usePixiGraph`.

**Labels**: Stored in a separate `labelsContainer` (zIndex 2) that is counter-scaled by `1/k` on every zoom event so labels stay fixed pixel size. Label positions must be set as `sx * k + offset, sy * k + offset` (screen-space coordinates inside the inverse-scaled container). When creating a new node's label, read current `zoomTransform.k` from the store immediately — otherwise the label appears at the wrong position until the next zoom event.

**Node visuals**: Each node is a `PIXI.Container` (hitArea + events) containing a `PIXI.Graphics` child (`g`). The glow effect is layered concentric circles (no GlowFilter — too slow at 150 nodes). Visual state changes (selected, hovered, search dim) go through `applyVisualState` which only touches `container.alpha`, `container.scale`, and redraws `g` via `drawNodeGlow`. Shockwave animation offsets `g.position` within the container, leaving hitArea and label positions unaffected.

**Shockwave on new node**: `usePixiGraph` maintains a `nodeShockMap` of per-node spring states. When a node is added, all existing nodes within ~400 stage px get a scheduled velocity impulse (exponential falloff `8 * e^(-dist/90)`, capped at 2.8) timed by `dist / WAVE_SPEED`. The ticker integrates with semi-implicit Euler (stable at K_HOME=0.012, DAMPING=0.016, dt≤32ms). Impulse is applied to `g.position` (offset from rest), not `container.position`.

**Embeddings / custom nodes**: `AddEmbeddingForm` runs `all-MiniLM-L6-v2` (Xenova/Transformers.js) in a Web Worker (`src/workers/embedder.worker.ts`, imported via Vite's `?worker` suffix). The worker returns a 384-dim embedding; the form projects it into 2D via cosine-similarity weighted centroid of the 5 nearest existing nodes. Custom nodes are persisted to `localStorage` key `'embedding-custom-nodes'` and reloaded on store init.

**Edges**: Built by `src/utils/edgeBuilder.ts` — pairs within `DISTANCE_THRESHOLD = 1.4` data units, max 5 edges per node. `buildEdgesForNewNode` builds only edges from the new node to existing nodes; the result is appended to the store's edge array. Pixi renders edges as static `PIXI.Graphics` lines that are never redrawn (edge positions don't move with shockwave).

**Data generation**: `scripts/generate-data.mjs` uses `umap-js` to project 384-dim embeddings → 2D. Run only when the base dataset needs to change; output is committed as `src/data/embeddings.ts`.
