import { pipeline, env } from '@xenova/transformers'

env.allowLocalModels = false

type EmbedRequest = { type: 'embed'; text: string; reqId: string }

let extractor: Awaited<ReturnType<typeof pipeline>> | null = null
let loading = false

async function getExtractor() {
  if (extractor) return extractor
  if (loading) {
    await new Promise<void>(resolve => {
      const check = setInterval(() => { if (extractor) { clearInterval(check); resolve() } }, 100)
    })
    return extractor!
  }
  loading = true
  self.postMessage({ type: 'status', message: 'Downloading model (~23MB on first use)...' })
  extractor = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2', {
    quantized: true,
    progress_callback: (p: { status: string; progress?: number }) => {
      if (p.status === 'progress' && p.progress != null) {
        self.postMessage({ type: 'status', message: `Downloading model: ${Math.round(p.progress)}%` })
      }
    },
  })
  loading = false
  self.postMessage({ type: 'status', message: 'Model ready' })
  return extractor!
}

self.onmessage = async (event: MessageEvent<EmbedRequest>) => {
  const { type, text, reqId } = event.data
  if (type !== 'embed') return
  try {
    const ext = await getExtractor()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const output = await ext(text, { pooling: 'mean', normalize: true } as any)
    const embedding = Array.from((output as any).data as Float32Array)
    self.postMessage({ type: 'result', reqId, embedding })
  } catch (err) {
    self.postMessage({ type: 'error', reqId, error: String(err) })
  }
}
