function extractSentences(text: string, n: number): string {
  const matches = text.match(/[^.!?]+[.!?]+/g) ?? []
  const result = matches.slice(0, n).join(' ').trim()
  if (!result) return text.slice(0, 300).replace(/\s\S*$/, '').trim()
  return result
}

self.onmessage = async (e: MessageEvent) => {
  const { type, name, reqId } = e.data
  if (type !== 'describe') return
  try {
    self.postMessage({ type: 'status', message: 'Looking up…' })
    const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(name)}`
    const res = await fetch(url)
    if (res.status === 404) {
      self.postMessage({ type: 'error', reqId, error: `No Wikipedia article found for "${name}". Try a different name or write your own description.` })
      return
    }
    if (!res.ok) {
      self.postMessage({ type: 'error', reqId, error: `Wikipedia lookup failed (${res.status}). Try again or write your own description.` })
      return
    }
    const data = await res.json()
    const extract: string = data.extract ?? ''
    if (!extract) {
      self.postMessage({ type: 'error', reqId, error: `No description found for "${name}". Try a different name or write your own description.` })
      return
    }
    self.postMessage({ type: 'result', reqId, text: extractSentences(extract, 2) })
  } catch (err) {
    self.postMessage({ type: 'error', reqId, error: 'Wikipedia lookup failed. Check your connection or write your own description.' })
  }
}
