import { useState, useRef, useEffect } from 'react'
import { useEmbeddingStore } from '../../store/useEmbeddingStore'
import { weightedCentroid, findKNearestByCosine } from '../../utils/math'
import type { EmbeddingNode } from '../../types'
import EmbedWorker from '../../workers/embedder.worker.ts?worker'
import DescriberWorker from '../../workers/describer.worker.ts?worker'

type WorkerStatus = 'idle' | 'loading-model' | 'embedding' | 'done' | 'error'

export function AddEmbeddingForm() {
  const [label, setLabel]       = useState('')
  const [text, setText]         = useState('')
  const [status, setStatus]     = useState<WorkerStatus>('idle')
  const [statusMsg, setStatusMsg] = useState('')
  const [error, setError]       = useState('')
  const [open, setOpen]         = useState(false)
  const [genBusy, setGenBusy]   = useState(false)
  const [genStatusMsg, setGenStatusMsg] = useState('')
  const [genError, setGenError] = useState('')
  const workerRef    = useRef<Worker | null>(null)
  const describerRef = useRef<Worker | null>(null)
  const labelRef  = useRef('')
  const textRef   = useRef('')

  useEffect(() => {
    const worker = new EmbedWorker()
    workerRef.current = worker

    worker.onmessage = (e) => {
      const { type, message, embedding, reqId, error: err } = e.data
      if (type === 'status') {
        setStatusMsg(message)
        // Don't override 'embedding' state — model may be downloading mid-request
        setStatus(prev => {
          if (prev === 'embedding') return 'embedding'
          return message === 'Model ready' ? 'idle' : 'loading-model'
        })
      } else if (type === 'result' && reqId === 'add') {
        // Use getState() — avoids stale closure over initial nodes snapshot
        const currentNodes = useEmbeddingStore.getState().nodes
        const knn = findKNearestByCosine(embedding, currentNodes, 5)
        const { x, y } = weightedCentroid(
          knn.map(r => ({ x: r.node.x, y: r.node.y })),
          knn.map(r => r.similarity)
        )
        const newNode: EmbeddingNode = {
          id: `custom-${Date.now()}`,
          label: labelRef.current.trim() || 'Custom',
          text:  textRef.current.trim(),
          cluster: knn[0]?.node.cluster ?? 'technology',
          x: x + (Math.random() - 0.5) * 0.15,
          y: y + (Math.random() - 0.5) * 0.15,
          embedding,
        }
        useEmbeddingStore.getState().addNode(newNode)
        setStatus('done')
        setStatusMsg('Node added!')
        setLabel(''); setText(''); setGenError('')
        setTimeout(() => { setStatus('idle'); setStatusMsg('') }, 2000)
      } else if (type === 'error') {
        setError(err ?? 'Embedding failed')
        setStatus('error')
      }
    }

    const describer = new DescriberWorker()
    describerRef.current = describer
    describer.onmessage = (e) => {
      const { type, message, text: generatedText, error: err } = e.data
      if (type === 'status') {
        setGenStatusMsg(message)
      } else if (type === 'result') {
        setText(generatedText)
        setGenBusy(false)
        setGenStatusMsg('')
      } else if (type === 'error') {
        setGenError(err ?? 'Generation failed')
        setGenBusy(false)
        setGenStatusMsg('')
      }
    }

    worker.postMessage({ type: 'embed', text: ' ', reqId: 'warmup' })
    return () => { worker.terminate(); describer.terminate() }
  }, [])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!text.trim()) { setError('Text is required'); return }
    if (!workerRef.current) return
    labelRef.current = label
    textRef.current  = text
    setError('')
    setStatus('embedding')
    setStatusMsg('Generating embedding…')
    workerRef.current.postMessage({ type: 'embed', text: text.trim(), reqId: 'add' })
  }

  const handleGenerate = () => {
    if (!label.trim()) { setGenError('Enter a label first'); return }
    if (!describerRef.current) return
    setGenError('')
    setGenBusy(true)
    describerRef.current.postMessage({ type: 'describe', name: label.trim(), reqId: 'describe' })
  }

  const busy = status === 'embedding' || status === 'loading-model' || genBusy

  return (
    <div className="add-form-wrapper">
      <button className="add-form-toggle" onClick={() => setOpen(o => !o)}>
        <svg viewBox="0 0 16 16" fill="none" style={{ width: 13, height: 13 }}>
          <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.4"/>
          <path d="M8 5v6M5 8h6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
        </svg>
        Add Embedding
        <svg viewBox="0 0 16 16" fill="none"
          style={{ width: 12, height: 12, marginLeft: 'auto', transition: 'transform 0.2s',
            transform: open ? 'rotate(180deg)' : 'none' }}>
          <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>

      {open && (
        <form className="add-form" onSubmit={handleSubmit}>
          <div className="form-field">
            <label className="form-label">Label</label>
            <input className="form-input" type="text" placeholder="e.g. Attention Mechanism"
              value={label} onChange={e => setLabel(e.target.value)} disabled={busy} />
          </div>
          <div className="form-field">
            <label className="form-label">Text <span style={{ color: 'rgba(255,255,255,0.3)' }}>*</span></label>
            <div className="textarea-wrap">
              <textarea className="form-textarea" placeholder="Describe a concept in 1–3 sentences…"
                value={text} onChange={e => { setText(e.target.value); setGenError('') }}
                rows={3} disabled={busy} />
              <button type="button" className="sparkle-btn"
                onClick={handleGenerate} disabled={busy}
                title="Look up on Wikipedia">
                ✦
              </button>
            </div>
            {genError && <div className="form-error">{genError}</div>}
            {genStatusMsg && (
              <div className="form-status">
                {genBusy && <span className="spinner" />}
                {genStatusMsg}
              </div>
            )}
          </div>
          {error && <div className="form-error">{error}</div>}
          {statusMsg && (
            <div className={`form-status${status === 'done' ? ' done' : ''}`}>
              {busy && <span className="spinner" />}
              {statusMsg}
            </div>
          )}
          <button className="form-submit" type="submit" disabled={busy || !text.trim()}>
            {busy ? 'Processing…' : 'Add to Graph'}
          </button>
        </form>
      )}
    </div>
  )
}
