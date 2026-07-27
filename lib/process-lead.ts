import { submitLeadSchema } from '@/lib/schema'
import { isDuplicate, recordLead } from '@/lib/lead-store'
import { postLeadToWebhook } from '@/lib/submit-lead'

export interface LeadMeta {
  ipAddress: string
  userAgent: string
  pageUrl: string
}

export interface ProcessLeadResult {
  status: number
  body: Record<string, unknown>
}

/**
 * Core lead-handling pipeline shared by the /api/submit-lead route and the
 * chat tool. Validates, de-duplicates, delivers to the webhook, and records
 * the lead — all in-process (no self-HTTP hop).
 */
export async function processLead(
  raw: unknown,
  meta: LeadMeta
): Promise<ProcessLeadResult> {
  const parsed = submitLeadSchema.safeParse(raw)
  if (!parsed.success) {
    return {
      status: 422,
      body: {
        error: 'Validation failed',
        issues: parsed.error.flatten().fieldErrors,
      },
    }
  }

  const data = parsed.data

  if (!data.tcpaConsent) {
    return { status: 422, body: { error: 'TCPA consent required' } }
  }

  // Duplicate check — return success but don't fire webhook.
  if (isDuplicate(data.phone, data.email)) {
    console.log(`[submit-lead] Duplicate suppressed: ${data.email}`)
    return { status: 200, body: { success: true } }
  }

  const result = await postLeadToWebhook(
    data,
    meta.ipAddress,
    meta.userAgent,
    meta.pageUrl
  )

  if (result.success) {
    recordLead(data.phone, data.email)
    return { status: 200, body: { success: true } }
  }

  // Log failure but still return success to user.
  console.error('[submit-lead] Webhook delivery failed:', result.error)
  return { status: 200, body: { success: true } }
}
