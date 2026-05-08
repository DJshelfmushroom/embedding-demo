import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

// StrictMode omitted — Pixi.js double-invoked effects destroy the WebGL context on remount
ReactDOM.createRoot(document.getElementById('root')!).render(<App />)
