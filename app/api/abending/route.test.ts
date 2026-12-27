import { afterEach, describe, expect, it, vi } from 'vitest'

import { MAX_FEEDBACK_LENGTH } from '@/modules/chat/feedback'
import { CONTACT_EMAIL } from '@/modules/contact'

const feedback = {
  kind: 'missingCar',
  title: 'BYD Sealion 7',
  message: 'Það vantar BYD Sealion 7 á listann.',
  email: 'gestur@example.com',
  page: '/bill/kia-ev3?rod=verd',
  conversationId: '6f1c8a52-3e0b-4d5e-9a57-0f2b6c1d9e44',
}

const load = async ({ apiKey = 're_test', status = 200 } = {}) => {
  vi.resetModules()
  vi.stubEnv('RESEND_API_KEY', apiKey)
  vi.spyOn(console, 'error').mockImplementation(() => {})
  const resend = vi.fn<typeof fetch>(async () =>
    Response.json({ id: 'e1' }, { status }),
  )
  vi.stubGlobal('fetch', resend)
  const { POST } = await import('./route')
  const post = (body: unknown, address = '10.4.0.1') =>
    POST(
      new Request('http://localhost/api/abending', {
        method: 'POST',
        headers: { 'x-forwarded-for': address },
        body: typeof body === 'string' ? body : JSON.stringify(body),
      }),
    )
  const sent = (call = 0) =>
    JSON.parse(resend.mock.calls[call]?.[1]?.body as string)
  return { post, resend, sent }
}

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('POST /api/abending', () => {
  it('emails us the feedback, with replies going to the visitor', async () => {
    const { post, resend, sent } = await load()
    expect((await post(feedback)).status).toBe(204)

    expect(resend.mock.calls[0]?.[0]).toBe('https://api.resend.com/emails')
    expect(sent()).toMatchObject({
      to: [CONTACT_EMAIL],
      reply_to: feedback.email,
      subject: 'Ábending: BYD Sealion 7',
    })
    expect(sent().text).toContain(feedback.message)
    expect(sent().text).toContain('Tegund: Bíl vantar')
    expect(sent().text).toContain(`https://veldurafbil.is${feedback.page}`)
    expect(sent().text).toContain(feedback.conversationId)
  })

  it('takes feedback with no address, and says there is none', async () => {
    const { post, sent } = await load()
    expect((await post({ ...feedback, email: undefined })).status).toBe(204)
    expect(sent()).not.toHaveProperty('reply_to')
    expect(sent().text).toContain('Ekkert netfang')
  })

  // Anything else would make it a way to email strangers in the site's name
  it('writes to no one but us, whatever is asked', async () => {
    const { post, resend } = await load()
    for (const extra of [
      { to: 'annar@example.com' },
      { cc: 'annar@example.com' },
      { subject: 'Annað' },
    ]) {
      expect((await post({ ...feedback, ...extra })).status).toBe(400)
    }
    expect(resend).not.toHaveBeenCalled()
  })

  it.each([
    ['not json', 'not json'],
    ['no words', { ...feedback, message: '  ' }],
    ['too many', { ...feedback, message: 'a'.repeat(MAX_FEEDBACK_LENGTH + 1) }],
    ['too long a title', { ...feedback, title: 'a'.repeat(101) }],
    ['a kind there is none of', { ...feedback, kind: 'spam' }],
    [
      'an address that is not one',
      { ...feedback, email: 'a@b.is\nBcc: c@d.is' },
    ],
    ['a page elsewhere', { ...feedback, page: 'https://example.com' }],
  ])('refuses %s', async (_name, body) => {
    const { post, resend } = await load()
    expect((await post(body)).status).toBe(400)
    expect(resend).not.toHaveBeenCalled()
  })

  it('keeps the subject on one line', async () => {
    const { post, sent } = await load()
    await post({ ...feedback, title: ' Fyrsta\nönnur ' })
    expect(sent().subject).toBe('Ábending: Fyrsta önnur')
  })

  it('names the kind in the subject of feedback with no title', async () => {
    const { post, sent } = await load()
    await post({ ...feedback, title: undefined })
    expect(sent().subject).toBe('Ábending: Bíl vantar')
  })

  // The card thanks the visitor on a 204, so a failure is never one
  it('says so when it was not sent', async () => {
    const refused = await load({ status: 422 })
    expect((await refused.post(feedback)).status).toBe(502)

    const keyless = await load({ apiKey: '' })
    expect((await keyless.post(feedback)).status).toBe(503)
    expect(keyless.resend).not.toHaveBeenCalled()
  })

  it('gives the same feedback the same key, so a retry arrives once', async () => {
    const { post, resend } = await load()
    await post(feedback)
    await post(feedback)
    await post({ ...feedback, message: 'Annað.' })
    const keys = resend.mock.calls.map(([, init]) =>
      new Headers(init?.headers).get('Idempotency-Key'),
    )
    expect(keys[0]).toBe(keys[1])
    expect(keys[2]).not.toBe(keys[0])
  })

  it('refuses a caller past five a minute', async () => {
    const { post } = await load()
    for (let i = 0; i < 5; i++) {
      expect((await post(feedback)).status).toBe(204)
    }
    expect((await post(feedback)).status).toBe(429)
    expect((await post(feedback, '10.4.0.2')).status).toBe(204)
  })

  it('sends no more than thirty an hour, whoever asks', async () => {
    const { post, resend } = await load()
    const statuses = []
    for (let i = 0; i < 31; i++) {
      statuses.push((await post(feedback, `10.5.0.${i}`)).status)
    }
    expect(statuses.slice(0, 30).every((status) => status === 204)).toBe(true)
    expect(statuses[30]).toBe(429)
    expect(resend).toHaveBeenCalledTimes(30)
  })
})
