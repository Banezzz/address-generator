import { defaultRandom } from '../services/formatters.js'
import { extractStreetSignature, hashSeenValue } from '../services/seenHash.js'

export const SEEN_COOKIE_NAME = 'ag_seen'

const COOKIE_VERSION = 'v1'
const COOKIE_MAX_AGE_SECONDS = 30 * 24 * 60 * 60
const MAX_ADDR_HASHES = 50
const MAX_STREET_HASHES = 24
const MAX_NAME_HASHES = 36
const MAX_PART_HASHES = 16
const MAX_SUBS = 12
const HASH_TOKEN_PATTERN = /^[0-9a-z]{1,16}$/
const CLIENT_ID_PATTERN = /^[0-9a-z]{6,16}$/
const SUB_TOKEN_PATTERN = /^[A-Za-z0-9_]+~[A-Za-z0-9_]+$/

export function normalizeClientId (value) {
  const text = String(value ?? '').trim().toLowerCase()
  return CLIENT_ID_PATTERN.test(text) ? text : ''
}

export function mintClientId (randomFn = defaultRandom) {
  const partA = Math.floor(randomFn() * 60466176).toString(36).padStart(5, '0')
  const partB = Math.floor(randomFn() * 60466176).toString(36).padStart(5, '0')
  return `${partA}${partB}`.slice(0, 10)
}

export function createEmptySeenState () {
  return {
    addressHashes: [],
    streetHashes: [],
    nameHashes: [],
    namePartHashes: [],
    recentSubregions: [],
    clientId: ''
  }
}

export function parseSeenCookie (request) {
  const header = request?.headers?.get?.('cookie') || ''
  if (!header) {
    return createEmptySeenState()
  }

  const rawValue = readCookieValue(header, SEEN_COOKIE_NAME)
  if (!rawValue) {
    return createEmptySeenState()
  }

  const parts = rawValue.split('.')
  if ((parts.length !== 6 && parts.length !== 7) || parts[0] !== COOKIE_VERSION) {
    return createEmptySeenState()
  }

  return {
    addressHashes: parseTokenList(parts[1], '_', HASH_TOKEN_PATTERN, MAX_ADDR_HASHES),
    streetHashes: parseTokenList(parts[2], '_', HASH_TOKEN_PATTERN, MAX_STREET_HASHES),
    nameHashes: parseTokenList(parts[3], '_', HASH_TOKEN_PATTERN, MAX_NAME_HASHES),
    namePartHashes: parseTokenList(parts[4], '_', HASH_TOKEN_PATTERN, MAX_PART_HASHES),
    recentSubregions: parseTokenList(parts[5], '-', SUB_TOKEN_PATTERN, MAX_SUBS),
    clientId: parts.length >= 7 ? normalizeClientId(parts[6]) : ''
  }
}

export function resolveRequestClientContext (request, seenState, explicitClientId = '', randomFn = defaultRandom) {
  const existingClientId = normalizeClientId(seenState?.clientId) || normalizeClientId(explicitClientId)
  const clientId = existingClientId || mintClientId(randomFn)
  const hasEdgeHeaders = Boolean(
    request?.headers?.get?.('cf-connecting-ip') ||
    request?.headers?.get?.('x-forwarded-for') ||
    request?.headers?.get?.('cf-ray')
  )

  return {
    clientId,
    useClientShard: Boolean(existingClientId || hasEdgeHeaders)
  }
}

export function getExcludedSubregionsForRegion (seenState, regionId) {
  if (!seenState?.recentSubregions?.length || !regionId) {
    return []
  }

  const prefix = `${regionId}~`
  return seenState.recentSubregions
    .filter(token => token.startsWith(prefix))
    .map(token => token.slice(prefix.length))
    .filter(Boolean)
}

export function buildSeenSetCookie (request, seenState, result, clientId = '') {
  const current = seenState || createEmptySeenState()
  const resolvedClientId = normalizeClientId(clientId) || normalizeClientId(current.clientId) || mintClientId()
  const addrHash = hashSeenValue(result?.address?.fullAddress)
  const streetHash = hashSeenValue(extractStreetSignature(result?.regionId, result?.address))
  const nameHashes = [
    hashSeenValue(result?.profile?.fullNameLatin),
    hashSeenValue(result?.profile?.fullNameNative)
  ]
  const namePartHashes = [
    hashSeenValue(result?.profile?.givenNameLatin),
    hashSeenValue(result?.profile?.familyNameLatin),
    hashSeenValue(result?.profile?.givenNameNative),
    hashSeenValue(result?.profile?.familyNameNative)
  ]
  const subregionToken = result?.regionId && result?.subregionId
    ? `${result.regionId}~${result.subregionId}`
    : ''

  const nextState = {
    addressHashes: prependUnique(current.addressHashes, [addrHash], MAX_ADDR_HASHES, HASH_TOKEN_PATTERN),
    streetHashes: prependUnique(current.streetHashes, [streetHash], MAX_STREET_HASHES, HASH_TOKEN_PATTERN),
    nameHashes: prependUnique(current.nameHashes, nameHashes, MAX_NAME_HASHES, HASH_TOKEN_PATTERN),
    namePartHashes: prependUnique(current.namePartHashes, namePartHashes, MAX_PART_HASHES, HASH_TOKEN_PATTERN),
    recentSubregions: prependUnique(current.recentSubregions, [subregionToken], MAX_SUBS, SUB_TOKEN_PATTERN)
  }

  const encoded = [
    COOKIE_VERSION,
    nextState.addressHashes.join('_'),
    nextState.streetHashes.join('_'),
    nextState.nameHashes.join('_'),
    nextState.namePartHashes.join('_'),
    nextState.recentSubregions.join('-'),
    resolvedClientId
  ].join('.')

  const attributes = [
    `${SEEN_COOKIE_NAME}=${encoded}`,
    'Path=/',
    `Max-Age=${COOKIE_MAX_AGE_SECONDS}`,
    'SameSite=Lax',
    'HttpOnly'
  ]

  if (isHttpsRequest(request)) {
    attributes.push('Secure')
  }

  return attributes.join('; ')
}

function readCookieValue (header, name) {
  const segments = header.split(';')
  for (const segment of segments) {
    const trimmed = segment.trim()
    if (!trimmed) {
      continue
    }

    const eqIndex = trimmed.indexOf('=')
    if (eqIndex <= 0) {
      continue
    }

    const key = trimmed.slice(0, eqIndex).trim()
    if (key === name) {
      return trimmed.slice(eqIndex + 1).trim()
    }
  }

  return ''
}

function parseTokenList (raw, separator, pattern, limit) {
  if (!raw) {
    return []
  }

  const result = []
  const seen = new Set()
  for (const token of raw.split(separator)) {
    if (!token || !pattern.test(token) || seen.has(token)) {
      continue
    }
    seen.add(token)
    result.push(token)
    if (result.length >= limit) {
      break
    }
  }
  return result
}

function prependUnique (existing, additions, limit, pattern) {
  const result = []
  const seen = new Set()

  for (const candidate of [...(additions || []), ...(existing || [])]) {
    if (!candidate || !pattern.test(candidate) || seen.has(candidate)) {
      continue
    }
    seen.add(candidate)
    result.push(candidate)
    if (result.length >= limit) {
      break
    }
  }

  return result
}

function isHttpsRequest (request) {
  if (!request?.url) {
    return false
  }

  try {
    return new URL(request.url).protocol === 'https:'
  } catch {
    return false
  }
}
