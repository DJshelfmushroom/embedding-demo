import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: '/embedding-demo/',
  plugins: [react()],
  optimizeDeps: {
    include: ['pixi.js', 'pixi-filters'],
    esbuildOptions: { target: 'es2020' },
  },
  resolve: {
    dedupe: ['pixi.js'],
  },
  worker: {
    format: 'es',
  },
})
