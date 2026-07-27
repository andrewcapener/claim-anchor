import { NextRequest } from 'next/server'
import { processLead } from '@/lib/process-lead'
import { getClientIp, rateLimit } from '@/lib/rate-limit'

// Per-IP: at most 5 lead submissions per minute.
const RATE_LIMIT = 5
const RATE_WINDOW_MS = 60_000

export async function POST(request: NextRequest) {
  const ip = getClientIp(request)
  const limit = rateLimit(`submit-lead:${ip}`, RATE_LIMIT, RATE_WINDOW_MS)
  if (!limit.allowed) {
    return Response.json(
      { error: 'Too many requests' },
      {
        status: 429,
        headers: {
          'Retry-After': String(
            Math.max(1, Math.ceil((limit.resetAt - Date.now()) / 1000))
          ),
        },
      }
    )
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return Response.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const userAgent = request.headers.get('user-agent') ?? 'unknown'
  const pageUrl =
    request.headers.get('referer') ?? process.env.NEXT_PUBLIC_SITE_URL ?? ''

  const result = await processLead(body, {
    ipAddress: ip,
    userAgent,
    pageUrl,
  })

  return Response.json(result.body, { status: result.status })
}
