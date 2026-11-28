import { randomIndex, slugify } from './formatters.js'

export function buildEmailEntry (profile, regionConfig) {
  const baseName = slugify(profile.fullNameLatin || profile.fullNameNative || 'address-user') || 'address-user'
  const nonce = 1000 + randomIndex(9000)
  const alias = `${baseName}.${nonce}@example.com`

  return {
    address: alias,
    copyValue: alias,
    actionUrl: 'https://mail.tm/en/',
    actionText: 'Create a live inbox',
    helperText: `Placeholder only — this @example.com address passes form validation but cannot receive mail. Create a live inbox to receive verification codes for ${regionConfig.label} sign-up testing.`
  }
}
