import { GenerateError } from './address/errors.js'
import { htmlToPlainText, randomIndex, slugify } from './formatters.js'
import { createHttpClient } from './httpClient.js'
import { isValidInboxMessageId } from './mailTmClient.js'

const GUERRILLA_API = 'https://api.guerrillamail.com/ajax.php'
const GUERRILLA_HEADERS = {
  'User-Agent': 'Mozilla/5.0 (compatible; AddyGenerator/2.0; +https://addygen.banez.de)',
  Accept: 'application/json'
}
const GUERRILLA_POLICY = {
  key: 'guerrillamail',
  maxConcurrent: 2,
  minIntervalMs: 250,
  maxQueueSize: 80
}

export function createGuerrillaMailClient ({
  fetchFn,
  requestId,
  httpClient = createHttpClient({ fetchFn })
} = {}) {
  return {
    createInbox,
    listMessages,
    getMessage
  }

  async function createInbox ({ hint = 'address-user', randomFn } = {}) {
    const initial = await requestApi({ f: 'get_email_address', lang: 'en' })
    let address = initial.email_addr
    let sidToken = initial.sid_token

    if (!address || !sidToken) {
      throw new Error('Guerrilla Mail did not return an inbox address')
    }

    const base = slugify(hint).slice(0, 14) || 'addy'
    const suffix = randomSuffix(4, randomFn)
    try {
      const customized = await requestApi({
        f: 'set_email_user',
        email_user: `${base}-${suffix}`,
        lang: 'en',
        sid_token: sidToken
      })
      if (customized?.email_addr) {
        address = customized.email_addr
      }
      if (customized?.sid_token) {
        sidToken = customized.sid_token
      }
    } catch {
      // Keep the default address when custom alias assignment fails.
    }

    return {
      provider: 'Guerrilla Mail',
      providerUrl: 'https://www.guerrillamail.com',
      attributionUrl: 'https://www.guerrillamail.com',
      address,
      password: '',
      token: `gm:${sidToken}`,
      createdAt: new Date().toISOString()
    }
  }

  async function listMessages (sidToken) {
    const data = await requestApi({
      f: 'get_email_list',
      offset: '0',
      sid_token: sidToken
    })

    const rawList = Array.isArray(data?.list) ? data.list : []
    return rawList
      .filter(item => !isWelcomeMessage(item))
      .map(item => ({
        id: String(item.mail_id),
        from: item.mail_from || 'Unknown sender',
        subject: item.mail_subject || '(No subject)',
        intro: cleanExcerpt(item.mail_excerpt || ''),
        seen: Boolean(Number(item.mail_read)),
        hasAttachments: Boolean(Number(item.att)),
        createdAt: toIsoTimestamp(item.mail_timestamp)
      }))
  }

  async function getMessage (sidToken, messageId) {
    const safeId = typeof messageId === 'string' ? messageId.trim() : String(messageId ?? '').trim()
    if (!isValidInboxMessageId(safeId)) {
      throw new GenerateError('bad_request', 'Invalid message id', { status: 400 })
    }

    const message = await requestApi({
      f: 'fetch_email',
      email_id: safeId,
      sid_token: sidToken
    })

    if (!message || message.error) {
      throw new Error(message?.error || 'Message not found')
    }

    return {
      id: String(message.mail_id || messageId),
      from: message.mail_from || 'Unknown sender',
      to: message.mail_recipient || '',
      subject: message.mail_subject || '(No subject)',
      intro: cleanExcerpt(message.mail_excerpt || ''),
      createdAt: toIsoTimestamp(message.mail_timestamp),
      body: htmlToPlainText(message.mail_body || message.mail_excerpt || ''),
      hasAttachments: Boolean(Number(message.att))
    }
  }

  async function requestApi (params) {
    const url = new URL(GUERRILLA_API)
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.set(key, String(value))
      }
    }

    return httpClient.requestJson(url.toString(), {
      service: 'guerrillamail',
      timeoutMs: 7000,
      retries: 1,
      backoffMs: 600,
      retryOnStatuses: [429, 500, 502, 503, 504],
      policy: GUERRILLA_POLICY,
      init: {
        method: 'GET',
        headers: GUERRILLA_HEADERS
      },
      context: {
        requestId,
        upstream: 'guerrillamail',
        action: params.f
      }
    })
  }
}

function isWelcomeMessage (item) {
  return String(item?.mail_id) === '1' &&
    String(item?.mail_from || '').toLowerCase() === 'no-reply@guerrillamail.com'
}

function toIsoTimestamp (unixSeconds) {
  const numeric = Number(unixSeconds)
  if (!Number.isFinite(numeric) || numeric <= 0) {
    return ''
  }
  return new Date(numeric * 1000).toISOString()
}

function cleanExcerpt (text) {
  return htmlToPlainText(text).replace(/\s+/g, ' ').trim()
}

function randomSuffix (length, randomFn) {
  const alphabet = 'abcdefghijklmnopqrstuvwxyz0123456789'
  return Array.from({ length }, () => alphabet[randomIndex(alphabet.length, randomFn)]).join('')
}
