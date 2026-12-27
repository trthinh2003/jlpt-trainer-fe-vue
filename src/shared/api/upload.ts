interface Upload {
  method?: string
  headers: Headers
  body?: BodyInit | null
  signal: AbortSignal
}

/** Works like fetch, which cannot tell how much of a file has been sent. `onProgress` gets 0 to 1. */
export function fetchWithProgress(
  url: string, { method = 'POST', headers, body, signal }: Upload, onProgress: (share: number) => void,
): Promise<Response> {
  return new Promise((resolve, reject) => {
    const upload = new XMLHttpRequest()
    upload.open(method, url)
    headers.forEach((value, name) => upload.setRequestHeader(name, value))
    upload.upload.onprogress = ({ loaded, total }) => { if (total) onProgress(loaded / total) }
    upload.onload = () => resolve(new Response(upload.status === 204 ? null : upload.responseText, { status: upload.status }))
    upload.onerror = () => reject(new TypeError('Network error'))
    upload.onabort = () => reject(signal.reason)
    signal.addEventListener('abort', () => upload.abort(), { once: true })
    upload.send(body as XMLHttpRequestBodyInit)
  })
}
