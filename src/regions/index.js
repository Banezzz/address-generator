import { AU_AREAS, region as au } from './au.js'
import { BR_AREAS, region as br } from './br.js'
import { CA_AREAS, region as ca } from './ca.js'
import { DE_AREAS, region as de } from './de.js'
import { toPublicConfig } from './helpers.js'
import { HK_ZONES, region as hk } from './hk.js'
import { IN_AREAS, region as india } from './in.js'
import { JP_AREAS, region as jp } from './jp.js'
import { KR_AREAS, region as kr } from './kr.js'
import { NG_AREAS, region as ng } from './ng.js'
import { getRegion, hasRegion, listRegions, registerRegions } from './registry.js'
import { SG_AREAS, region as sg } from './sg.js'
import { TH_AREAS, region as th } from './th.js'
import { TR_AREAS, region as tr } from './tr.js'
import { TW_AREAS, region as tw } from './tw.js'
import { UK_AREAS, region as uk } from './uk.js'
import { TAX_FREE_STATE_CODES, US_STATE_MAP, US_STATES, region as us } from './us.js'
import { region as usTaxFree } from './usTaxFree.js'
import { VN_AREAS, region as vn } from './vn.js'

registerRegions([us, usTaxFree, uk, ca, au, de, hk, sg, jp, tw, th, vn, kr, india, tr, br, ng])

export {
  AU_AREAS,
  BR_AREAS,
  CA_AREAS,
  DE_AREAS,
  getRegion,
  hasRegion,
  HK_ZONES,
  IN_AREAS,
  JP_AREAS,
  KR_AREAS,
  listRegions,
  NG_AREAS,
  SG_AREAS,
  TAX_FREE_STATE_CODES,
  TH_AREAS,
  toPublicConfig,
  TR_AREAS,
  TW_AREAS,
  UK_AREAS,
  US_STATE_MAP,
  US_STATES,
  VN_AREAS
}
