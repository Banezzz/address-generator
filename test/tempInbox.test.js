import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createMailTmClient, clearMailTmDomainCache } from '../src/services/mailTmClient.js'
import { createTempInbox, getTempInboxMessage, listTempInboxMessages } from '../src/services/tempInbox.js'

describe('tempInbox', () => {
  beforeEach(() => {
    clearMailTmDomainCache()
  })

  it('caches active domains for mail.tm', async () => {
    const fetchFn = vi.fn().mockResolvedValue(new Response(JSON.stringify({
      'hydra:member': [
        { domain: 'active.mail.tm', isActive: true, isPrivate: false }
      ]
    }), { status: 200 }))
    const client = createMailTmClient({
      fetchFn,
      now: () => 0
    })

    expect(await client.getActiveDomain()).toBe('active.mail.tm')
    expect(await client.getActiveDomain()).toBe('active.mail.tm')
    expect(fetchFn).toHaveBeenCalledTimes(1)
  })

  it('sends inbox tokens through the Authorization header', async () => {
    const fetchFn = vi.fn().mockResolvedValue(new Response(JSON.stringify({
      'hydra:member': [
        {
          id: 'msg_1',
          from: { address: 'sender@example.com' },
          subject: 'Hello',
          intro: 'Preview',
          seen: false,
          hasAttachments: false,
          createdAt: '2026-03-15T00:00:00.000Z'
        }
      ]
    }), { status: 200 }))

    const messages = await listTempInboxMessages({
      fetchFn,
      token: 'secret-token',
      requestId: 'req_1'
    })

    expect(fetchFn).toHaveBeenCalledWith('https://api.mail.tm/messages', expect.objectContaining({
      headers: expect.objectContaining({
        Authorization: 'Bearer secret-token'
      })
    }))
    expect(messages).toEqual([
      {
        id: 'msg_1',
        from: 'sender@example.com',
        subject: 'Hello',
        intro: 'Preview',
        seen: false,
        hasAttachments: false,
        createdAt: '2026-03-15T00:00:00.000Z'
      }
    ])
  })

  it('sends User-Agent and supports JSON array domain responses for mail.tm', async () => {
    const fetchFn = vi.fn().mockResolvedValue(new Response(JSON.stringify([
      { domain: 'array.mail.tm', isActive: true, isPrivate: false }
    ]), { status: 200 }))

    const client = createMailTmClient({ fetchFn, now: () => 0 })
    expect(await client.getActiveDomain()).toBe('array.mail.tm')
    expect(fetchFn).toHaveBeenCalledWith('https://api.mail.tm/domains', expect.objectContaining({
      headers: expect.objectContaining({
        'User-Agent': expect.stringContaining('AddyGenerator')
      })
    }))
  })

  it('falls back to Guerrilla Mail when mail.tm returns 403 and routes gm tokens', async () => {
    const fetchFn = vi.fn(url => {
      if (url.startsWith('https://api.mail.tm/')) {
        return Promise.resolve(new Response('Forbidden', { status: 403 }))
      }
      if (url.includes('f=get_email_address')) {
        return Promise.resolve(new Response(JSON.stringify({
          email_addr: 'initial@guerrillamailblock.com',
          sid_token: 'sid_123'
        }), { status: 200 }))
      }
      if (url.includes('f=set_email_user')) {
        return Promise.resolve(new Response(JSON.stringify({
          email_addr: 'claire-us-abcd@guerrillamailblock.com',
          sid_token: 'sid_456'
        }), { status: 200 }))
      }
      if (url.includes('f=get_email_list')) {
        return Promise.resolve(new Response(JSON.stringify({
          list: [
            { mail_id: 1, mail_from: 'no-reply@guerrillamail.com', mail_subject: 'Welcome to Guerrilla Mail', mail_excerpt: 'Welcome', mail_read: 0, att: 0, mail_timestamp: 0 },
            { mail_id: 42, mail_from: 'verify@service.test', mail_subject: 'Your code is 849201', mail_excerpt: 'Use <b>849201</b>', mail_read: 0, att: 0, mail_timestamp: 1795866000 }
          ]
        }), { status: 200 }))
      }
      if (url.includes('f=fetch_email')) {
        return Promise.resolve(new Response(JSON.stringify({
          mail_id: 42,
          mail_from: 'verify@service.test',
          mail_recipient: 'claire-us-abcd',
          mail_subject: 'Your code is 849201',
          mail_excerpt: 'Use 849201',
          mail_body: '<p>Your OTP is <strong>849201</strong>.</p>',
          att: 0,
          mail_timestamp: 1795866000
        }), { status: 200 }))
      }
      return Promise.resolve(new Response('{}', { status: 404 }))
    })

    const inbox = await createTempInbox({
      fetchFn,
      hint: 'Claire US',
      requestId: 'req_gm',
      logger: { warn: () => {} }
    })

    expect(inbox.provider).toBe('Guerrilla Mail')
    expect(inbox.address).toBe('claire-us-abcd@guerrillamailblock.com')
    expect(inbox.token).toBe('gm:sid_456')

    const list = await listTempInboxMessages({ fetchFn, token: inbox.token, requestId: 'req_gm' })
    expect(list).toHaveLength(1)
    expect(list[0]).toMatchObject({
      id: '42',
      from: 'verify@service.test',
      subject: 'Your code is 849201',
      intro: 'Use 849201'
    })

    const detail = await getTempInboxMessage({ fetchFn, token: inbox.token, messageId: '42', requestId: 'req_gm' })
    expect(detail.body).toBe('Your OTP is 849201.')
  })

  it('rejects path traversal or malformed messageIds in mailTmClient', async () => {
    const fetchFn = vi.fn()
    const client = createMailTmClient({ fetchFn })

    await expect(client.getMessage('tok_1', '../accounts')).rejects.toMatchObject({
      code: 'bad_request',
      status: 400
    })
    await expect(client.getMessage('tok_1', 'abc/def?x=1')).rejects.toMatchObject({
      code: 'bad_request',
      status: 400
    })
    expect(fetchFn).not.toHaveBeenCalled()
  })
})
