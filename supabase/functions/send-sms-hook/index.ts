// Supabase Auth "Send SMS Hook": delivers OTP codes through SMSPortal.
// Docs: https://supabase.com/docs/guides/auth/auth-hooks/send-sms-hook
//       https://docs.smsportal.com/docs/rest-sending

import { Webhook } from 'https://esm.sh/standardwebhooks@1.0.0'

const SMSPORTAL_URL = 'https://rest.smsportal.com/v1/bulkmessages'

type HookPayload = {
  user: { phone?: string }
  sms: { otp?: string }
}

// Error shape Supabase Auth expects from a failed hook.
function hookError(httpCode: number, message: string) {
  return new Response(
    JSON.stringify({ error: { http_code: httpCode, message } }),
    { status: httpCode, headers: { 'Content-Type': 'application/json' } },
  )
}

// SMSPortal wants international format with no "+", e.g. 27821234567.
function toInternational(phone: string): string | null {
  let digits = phone.replace(/\D/g, '')
  if (digits.startsWith('00')) digits = digits.slice(2)        // 0027... → 27...
  if (digits.length === 10 && digits.startsWith('0')) {
    digits = '27' + digits.slice(1)                             // 082... → 2782...
  }
  return /^[1-9]\d{7,14}$/.test(digits) ? digits : null
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return hookError(405, 'Method not allowed')

  const hookSecret = Deno.env.get('SEND_SMS_HOOK_SECRET')
  const clientId = Deno.env.get('SMSPORTAL_CLIENT_ID')
  const apiSecret = Deno.env.get('SMSPORTAL_API_SECRET')
  if (!hookSecret || !clientId || !apiSecret) {
    console.error('send-sms-hook: missing required environment variables')
    return hookError(500, 'SMS hook is not configured')
  }

  // 1. Verify the webhook signature. Reject anything that fails.
  const rawBody = await req.text()
  let payload: HookPayload
  try {
    const wh = new Webhook(hookSecret.replace('v1,whsec_', ''))
    payload = wh.verify(rawBody, Object.fromEntries(req.headers)) as HookPayload
  } catch {
    console.error('send-sms-hook: webhook signature verification failed')
    return hookError(401, 'Invalid webhook signature')
  }

  // 2. Read phone and OTP.
  const otp = payload?.sms?.otp
  const destination = toInternational(payload?.user?.phone ?? '')
  if (!otp || !destination) {
    console.error('send-sms-hook: payload missing a valid phone number or OTP')
    return hookError(400, 'Missing or invalid phone number or OTP')
  }

  // Strip the OTP from anything we log (SMSPortal can echo message content).
  const redact = (text: string) => text.split(otp).join('[redacted]')

  // 3. Send through SMSPortal.
  try {
    const res = await fetch(SMSPORTAL_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${btoa(`${clientId}:${apiSecret}`)}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({
        Messages: [{
          Content: `Your BakkieGo code is ${otp}. Do not share it with anyone.`,
          Destination: destination,
        }],
      }),
    })

    const resText = await res.text()
    let resJson: { ErrorReport?: { Faults?: unknown[] } } | null = null
    try { resJson = JSON.parse(resText) } catch { /* non-JSON error body */ }

    const faults = resJson?.ErrorReport?.Faults ?? []
    if (!res.ok || faults.length > 0) {
      console.error(`send-sms-hook: SMSPortal send failed (status ${res.status}):`, redact(resText))
      return hookError(res.ok ? 502 : res.status, 'Failed to send SMS')
    }

    // 4. Success.
    return new Response('{}', { status: 200, headers: { 'Content-Type': 'application/json' } })
  } catch (err) {
    console.error('send-sms-hook: request to SMSPortal threw:', redact(String(err)))
    return hookError(500, 'Failed to send SMS')
  }
})
