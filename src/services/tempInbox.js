import { defaultRandom, randomIndex, slugify } from './formatters.js'
import { createGuerrillaMailClient } from './guerrillaMailClient.js'
import { createMailTmClient } from './mailTmClient.js'

const GUERRILLA_PREFIX = 'gm:'
const MAIL_TM_PREFIX = 'mt:'

export async function createTempInbox ({
  fetchFn,
  hint = 'address-user',
  requestId,
  randomFn = defaultRandom,
  logger = console
}) {
  try {
    return await createMailTmInbox({ fetchFn, hint, requestId, randomFn })
  } catch (mailTmError) {
    logger?.warn?.('mail.tm inbox creation failed, falling back to Guerrilla Mail', {
      requestId,
      message: mailTmError?.message || String(mailTmError),
      status: mailTmError?.status
    })

    const guerrilla = createGuerrillaMailClient({ fetchFn, requestId })
    return guerrilla.createInbox({ hint, randomFn })
  }
}

async function createMailTmInbox ({ fetchFn, hint, requestId, randomFn }) {
  const client = createMailTmClient({ fetchFn, requestId })
  const domain = await client.getActiveDomain()
  let lastError = null

  for (let attempt = 0; attempt < 4; attempt += 1) {
    const localPart = `${slugify(hint) || 'address-user'}-${randomToken(6, randomFn)}${attempt ? `-${attempt}` : ''}`
    const address = `${localPart}@${domain}`
    const password = `${randomToken(10, randomFn)}!Aa9`

    try {
      await client.createAccount({
        address,
        password
      })

      const tokenResponse = await client.createToken({
        address,
        password
      })

      return {
        provider: 'mail.tm',
        providerUrl: 'https://mail.tm',
        attributionUrl: 'https://mail.tm',
        address,
        password,
        token: `${MAIL_TM_PREFIX}${tokenResponse.token}`,
        createdAt: new Date().toISOString()
      }
    } catch (error) {
      lastError = error
      if (!String(error.message || error).toLowerCase().includes('address')) {
        break
      }
    }
  }

  throw lastError || new Error('Unable to create disposable inbox')
}

export async function listTempInboxMessages ({
  fetchFn,
  token,
  requestId
}) {
  if (String(token || '').startsWith(GUERRILLA_PREFIX)) {
    const guerrilla = createGuerrillaMailClient({ fetchFn, requestId })
    return guerrilla.listMessages(token.slice(GUERRILLA_PREFIX.length))
  }

  const rawToken = String(token || '').startsWith(MAIL_TM_PREFIX)
    ? token.slice(MAIL_TM_PREFIX.length)
    : token
  const client = createMailTmClient({ fetchFn, requestId })
  return client.listMessages(rawToken)
}

export async function getTempInboxMessage ({
  fetchFn,
  token,
  messageId,
  requestId
}) {
  if (String(token || '').startsWith(GUERRILLA_PREFIX)) {
    const guerrilla = createGuerrillaMailClient({ fetchFn, requestId })
    return guerrilla.getMessage(token.slice(GUERRILLA_PREFIX.length), messageId)
  }

  const rawToken = String(token || '').startsWith(MAIL_TM_PREFIX)
    ? token.slice(MAIL_TM_PREFIX.length)
    : token
  const client = createMailTmClient({ fetchFn, requestId })
  return client.getMessage(rawToken, messageId)
}

function randomToken (length, randomFn = defaultRandom) {
  const alphabet = 'abcdefghijklmnopqrstuvwxyz0123456789'
  return Array.from({ length }, () => alphabet[randomIndex(alphabet.length, randomFn)]).join('')
}
