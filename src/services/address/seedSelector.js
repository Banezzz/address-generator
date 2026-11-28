import { getRegion } from '../../regions/index.js'
import { getSeedCoordinates } from '../../config/seeds.js'
import { defaultRandom, randomIndex } from '../formatters.js'
import { ATTEMPTS_PER_RETRY } from './constants.js'

export function getRandomLocation ({
  regionId,
  subregionId,
  scope = 'subregion',
  stage = 'strict',
  attempt = 0,
  retry = 0,
  seedOffset = 0,
  randomFn = defaultRandom
}) {
  const region = getRegion(regionId)
  const seeds = getSeedCoordinates(regionId, subregionId, scope)
  if (!seeds.length) {
    return null
  }

  let seedIndex
  if (region?.shouldCycleSeeds() && seeds.length > 1) {
    const stride = pickCoprimeStride(seeds.length, seedOffset)
    const step = retry * ATTEMPTS_PER_RETRY + attempt
    seedIndex = (seedOffset + step * stride) % seeds.length
  } else {
    seedIndex = randomIndex(seeds.length, randomFn)
  }
  const seed = seeds[seedIndex]

  if (region?.preferExactSeed({ scope, stage, attempt, seedCount: seeds.length })) {
    return {
      lat: seed.lat,
      lng: seed.lng
    }
  }

  const jitter = region?.getJitter(scope, stage) ?? 0.01

  return {
    lat: seed.lat + (randomFn() - 0.5) * jitter,
    lng: seed.lng + (randomFn() - 0.5) * jitter
  }
}

export function getSeedScopes (regionId, stage, retry) {
  const region = getRegion(regionId)
  return region?.getSeedScopes(stage, retry) || ['subregion']
}

function pickCoprimeStride (length, seedOffset) {
  if (length <= 2) {
    return 1
  }

  const coprimes = []
  for (let candidate = 1; candidate < length; candidate += 1) {
    if (gcd(candidate, length) === 1) {
      coprimes.push(candidate)
    }
  }

  if (!coprimes.length) {
    return 1
  }

  return coprimes[Math.abs(Math.floor(seedOffset)) % coprimes.length]
}

function gcd (a, b) {
  let x = Math.abs(a)
  let y = Math.abs(b)
  while (y !== 0) {
    const tmp = x % y
    x = y
    y = tmp
  }
  return x
}
