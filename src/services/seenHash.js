export function normalizeSeenText (value) {
  return String(value ?? '').trim().toLowerCase().replace(/\s+/g, ' ')
}

export function hashSeenValue (value, seed = 0) {
  const text = normalizeSeenText(value)
  if (!text) {
    return ''
  }

  let h1 = 0xdeadbeef ^ seed
  let h2 = 0x41c6ce57 ^ seed
  for (let index = 0; index < text.length; index += 1) {
    const ch = text.charCodeAt(index)
    h1 = Math.imul(h1 ^ ch, 2654435761)
    h2 = Math.imul(h2 ^ ch, 1597334677)
  }

  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507)
  h1 ^= Math.imul(h2 ^ (h2 >>> 13), 3266489909)
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507)
  h2 ^= Math.imul(h1 ^ (h1 >>> 13), 3266489909)
  const combined = 4294967296 * (2097151 & h2) + (h1 >>> 0)
  return combined.toString(36)
}

export function extractStreetSignature (regionId, address) {
  const rawStreet = normalizeSeenText(address?.street)
  if (!rawStreet) {
    return ''
  }

  const stripped = rawStreet
    .replace(/\bno\.?\s*[:#-]?\s*\d+(?:-\d+)*[a-z]?\b/gi, ' ')
    .replace(/#\s*\d+(?:-\d+)*[a-z]?\b/gi, ' ')
    .replace(/(?:^|\s)\d+(?:-\d+)*(?![a-z]{2,})(?:[a-z])?(?=\s|$)/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()

  const roadBase = stripped || rawStreet
  const city = normalizeSeenText(address?.city)
  const region = normalizeSeenText(regionId)
  return `${region}:${city}:${roadBase}`
}
