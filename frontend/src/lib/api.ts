import type { LogInput, LogRecord } from '@/types/log'

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '/api').replace(/\/$/, '')

async function readError(response: Response) {
  const message = await response.text()
  if (!message) return `A API respondeu com status ${response.status}.`

  try {
    const parsed = JSON.parse(message) as { message?: string | string[] }
    return Array.isArray(parsed.message) ? parsed.message.join(', ') : parsed.message ?? message
  } catch {
    return message
  }
}

export async function getLogs(signal?: AbortSignal): Promise<LogRecord[]> {
  const response = await fetch(`${API_BASE_URL}/logs`, { signal })
  if (!response.ok) throw new Error(await readError(response))
  return (await response.json()) as LogRecord[]
}

export async function analyzeLog(input: LogInput): Promise<string> {
  const response = await fetch(`${API_BASE_URL}/logs`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })

  if (!response.ok) throw new Error(await readError(response))
  const body = await response.text()

  if (response.headers.get('content-type')?.includes('application/json')) {
    return String(JSON.parse(body))
  }

  return body
}
