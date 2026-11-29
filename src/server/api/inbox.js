import { GenerateError } from '../../services/address/errors.js'
import { isValidInboxMessageId } from '../../services/mailTmClient.js'
import { createTempInbox, getTempInboxMessage, listTempInboxMessages } from '../../services/tempInbox.js'
import { readClientIp } from '../clientIp.js'
import { consumeGenerateRateLimit } from '../rateLimit.js'
import { badRequest, jsonResponse, readBearerToken, readJsonBody, unauthorized } from '../response.js'

const INBOX_CREATE_LIMIT = 6
const INBOX_CREATE_KV_THRESHOLD = 2
const INBOX_READ_LIMIT = 45
const INBOX_READ_KV_THRESHOLD = 25

export async function handleCreateInbox (context) {
  assertSameOriginInboxRequest(context.request, context.url)

  const rate = await consumeGenerateRateLimit(context.env, readClientIp(context.request), {
    bucket: 'inbox-create',
    limit: INBOX_CREATE_LIMIT,
    kvThreshold: INBOX_CREATE_KV_THRESHOLD
  })
  if (!rate.allowed) {
    throw new GenerateError('rate_limit', 'Too many temporary inbox creations. Try again in a minute.', {
      status: 429,
      details: {
        retryAfterSeconds: rate.retryAfterSeconds
      }
    })
  }

  const body = await readJsonBody(context.request)
  const inbox = await createTempInbox({
    fetchFn: context.fetchFn,
    hint: body.hint || 'address-user',
    requestId: context.requestId
  })

  return jsonResponse({
    ...inbox,
    requestId: context.requestId
  }, 200, {
    'x-ratelimit-remaining': String(rate.remaining)
  })
}

export async function handleListInboxMessages (context) {
  assertSameOriginInboxRequest(context.request, context.url)

  const token = readBearerToken(context.request)
  if (!token) {
    return unauthorized(context.requestId)
  }

  const rate = await consumeInboxReadRateLimit(context)
  const messages = await listTempInboxMessages({
    fetchFn: context.fetchFn,
    token,
    requestId: context.requestId
  })

  return jsonResponse({
    requestId: context.requestId,
    messages
  }, 200, {
    'x-ratelimit-remaining': String(rate.remaining)
  })
}

export async function handleGetInboxMessage (context) {
  assertSameOriginInboxRequest(context.request, context.url)

  const token = readBearerToken(context.request)
  const id = (context.url.searchParams.get('id') || '').trim()

  if (!token) {
    return unauthorized(context.requestId)
  }

  if (!id) {
    return badRequest(context.requestId, 'Missing message id')
  }

  if (!isValidInboxMessageId(id)) {
    return badRequest(context.requestId, 'Invalid message id')
  }

  const rate = await consumeInboxReadRateLimit(context)
  const message = await getTempInboxMessage({
    fetchFn: context.fetchFn,
    token,
    messageId: id,
    requestId: context.requestId
  })

  return jsonResponse({
    requestId: context.requestId,
    message
  }, 200, {
    'x-ratelimit-remaining': String(rate.remaining)
  })
}

async function consumeInboxReadRateLimit (context) {
  const rate = await consumeGenerateRateLimit(context.env, readClientIp(context.request), {
    bucket: 'inbox-read',
    limit: INBOX_READ_LIMIT,
    kvThreshold: INBOX_READ_KV_THRESHOLD
  })
  if (!rate.allowed) {
    throw new GenerateError('rate_limit', 'Too many inbox polling requests. Try again in a minute.', {
      status: 429,
      details: {
        retryAfterSeconds: rate.retryAfterSeconds
      }
    })
  }

  return rate
}

function assertSameOriginInboxRequest (request, url) {
  const fetchSite = (request.headers.get('sec-fetch-site') || '').trim().toLowerCase()
  if (fetchSite && fetchSite !== 'same-origin') {
    throw new GenerateError('forbidden', 'Cross-origin inbox requests are not allowed.', {
      status: 403
    })
  }

  const originHeader = (request.headers.get('origin') || '').trim()
  if (originHeader) {
    let parsedOrigin = ''
    try {
      parsedOrigin = new URL(originHeader).origin
    } catch {
      throw new GenerateError('forbidden', 'Invalid Origin header.', {
        status: 403
      })
    }

    if (parsedOrigin !== url.origin) {
      throw new GenerateError('forbidden', 'Cross-origin inbox requests are not allowed.', {
        status: 403
      })
    }

    return
  }

  if (fetchSite !== 'same-origin') {
    throw new GenerateError('forbidden', 'Same-origin Origin or Sec-Fetch-Site header is required.', {
      status: 403
    })
  }
}
