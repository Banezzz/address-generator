import { defaultRandom, randomIndex, slugify } from './formatters.js'

const PLACEHOLDER_DOMAINS = [
  'gmail.com',
  'outlook.com',
  'icloud.com',
  'proton.me',
  'yahoo.com'
]

export function buildEmailEntry (profile, regionConfig, randomFn = defaultRandom) {
  const baseName = slugify(profile.fullNameLatin || profile.fullNameNative || 'address-user') || 'address-user'
  const nonce = 1000 + randomIndex(9000, randomFn)
  const domain = PLACEHOLDER_DOMAINS[randomIndex(PLACEHOLDER_DOMAINS.length, randomFn)]
  const alias = `${baseName}.${nonce}@${domain}`

  return {
    address: alias,
    copyValue: alias,
    actionUrl: 'https://mail.tm/en/',
    actionText: 'Create a live inbox',
    helperText: `Placeholder only — this @${domain} format alias passes sign-up validation but cannot receive mail. Create a live inbox to receive verification codes for ${regionConfig.label} sign-up testing.`
  }
}
