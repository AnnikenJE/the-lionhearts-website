import { describe, expect, it } from 'vitest'
import {
  findRaidNights,
  rankingMetric,
  toDifficultyRankings,
  toGear,
  toMythicPlusRuns,
  toMythicPlusSpecRanks,
  toRaidProgression,
  toRenderUrl,
  isRenderPath,
  type WclZoneRankings,
} from '../../server/utils/character'

const ranking = (name: string, totalKills: number, rankPercent = 80) => ({
  encounter: { name },
  rankPercent,
  medianPercent: rankPercent - 10,
  totalKills,
  fastestKill: 300_000,
  spec: 'Arcane',
  bestAmount: 140_000,
  allStars: { regionRank: 3 },
  bestRank: { ilvl: 306 },
})

const zone = (overrides: Partial<WclZoneRankings> = {}): WclZoneRankings => ({
  difficulty: 4,
  metric: 'dps',
  bestPerformanceAverage: 84.3,
  medianPerformanceAverage: 77.6,
  allStars: [{ spec: 'Blood', points: 666, possiblePoints: 1200, rank: 6695, regionRank: 2712, serverRank: 4, rankPercent: 90 }],
  rankings: [ranking('Nek\'zali the Soulcoiler', 2), ranking('Ula\'tek', 0)],
  ...overrides,
})

describe('toDifficultyRankings', () => {
  it('names the difficulty and carries the averages and All Stars', () => {
    const result = toDifficultyRankings(zone())!
    expect(result.difficulty).toBe('Heroic')
    expect(result.bestAverage).toBe(84.3)
    expect(result.allStars?.regionRank).toBe(2712)
  })

  it('shows the spec with the most All Stars points, not whichever Warcraft Logs lists first', () => {
    const result = toDifficultyRankings(zone({
      allStars: [
        { spec: 'Protection', points: 184.5, possiblePoints: 960, rank: 16981, regionRank: 5293, serverRank: 2, rankPercent: 40 },
        { spec: 'Retribution', points: 430.8, possiblePoints: 960, rank: 2085, regionRank: 897, serverRank: 3, rankPercent: 85 },
      ],
    }))!
    expect(result.allStars).toMatchObject({ spec: 'Retribution', regionRank: 897 })
  })

  it('has no All Stars when Warcraft Logs sends none', () => {
    expect(toDifficultyRankings(zone({ allStars: [] }))!.allStars).toBeNull()
    expect(toDifficultyRankings(zone({ allStars: null }))!.allStars).toBeNull()
  })

  it('keeps unkilled bosses but blanks their numbers, rather than showing a parse that is not there', () => {
    const [killed, unkilled] = toDifficultyRankings(zone())!.bosses
    expect(killed).toMatchObject({ boss: 'Nek\'zali the Soulcoiler', bestPercent: 80, kills: 2, regionRank: 3, itemLevel: 306 })
    expect(unkilled).toMatchObject({ boss: 'Ula\'tek', bestPercent: null, bestAmount: null, kills: 0, regionRank: null })
  })

  it('returns null for a difficulty with no kills at all, so the page does not offer it', () => {
    expect(toDifficultyRankings(zone({ rankings: [ranking('Ula\'tek', 0)] }))).toBeNull()
    expect(toDifficultyRankings(null)).toBeNull()
  })
})

describe('rankingMetric', () => {
  it('ranks healers on healing and everyone else on damage', () => {
    expect(rankingMetric('HEALING')).toBe('hps')
    expect(rankingMetric('DPS')).toBe('dps')
    expect(rankingMetric('TANK')).toBe('dps')
    expect(rankingMetric(null)).toBe('dps')
  })
})

describe('toRenderUrl', () => {
  const render = 'https://render.worldofwarcraft.com/eu/character/darkmoon-faire/92/160107356-main-raw.png'

  it('points the full-body render at the site\'s own render route', () => {
    expect(toRenderUrl({
      assets: [
        { key: 'avatar', value: 'https://render.worldofwarcraft.com/eu/character/darkmoon-faire/92/160107356-avatar.jpg' },
        { key: 'main-raw', value: render },
      ],
    })).toBe('/api/render/darkmoon-faire/92/160107356-main-raw.png')
  })

  it('returns null when there is no render or no media at all', () => {
    expect(toRenderUrl({ assets: [{ key: 'avatar', value: 'a.jpg' }] })).toBeNull()
    expect(toRenderUrl({})).toBeNull()
    expect(toRenderUrl(null)).toBeNull()
  })

  it('returns null for a render anywhere but Blizzard\'s image server', () => {
    expect(toRenderUrl({ assets: [{ key: 'main-raw', value: 'https://example.com/eu/character/x/1/2-main-raw.png' }] })).toBeNull()
  })
})

describe('isRenderPath', () => {
  it('accepts a character render path', () => {
    expect(isRenderPath('darkmoon-faire/92/160107356-main-raw.png')).toBe(true)
  })

  it('refuses anything else, so the render route cannot fetch arbitrary files', () => {
    expect(isRenderPath('../../etc/passwd')).toBe(false)
    expect(isRenderPath('darkmoon-faire/92/160107356-avatar.jpg')).toBe(false)
    expect(isRenderPath('darkmoon-faire/92/160107356-main-raw.png?x=1')).toBe(false)
    expect(isRenderPath('https://evil.example/x/1/2-main-raw.png')).toBe(false)
  })
})

describe('toGear', () => {
  it('names the slots the way the character sheet does', () => {
    const gear = toGear({
      finger1: { item_id: 1, item_level: 300, name: 'Band', icon: 'ring', item_quality: 4 },
      mainhand: { item_id: 2, item_level: 310, name: 'Staff', icon: 'staff', item_quality: 4 },
    })
    expect(gear.map(item => item.slot)).toEqual(['Ring', 'Main hand'])
    expect(gear[1]).toMatchObject({ name: 'Staff', itemId: 2, itemLevel: 310 })
  })

  it('names the upgrade track of each item from its bonus ids', () => {
    const gear = toGear(
      { head: { item_id: 1, item_level: 328, name: 'Casque', icon: 'helm', item_quality: 4, bonuses: [13692, 12852] } },
      { 12852: 'Myth 4/6' },
    )
    expect(gear[0]!.track).toBe('Myth 4/6')
  })

  it('handles a character with no gear data', () => {
    expect(toGear(undefined)).toEqual([])
  })
})

describe('toMythicPlusRuns', () => {
  it('orders runs by score, best first', () => {
    const run = (dungeon: string, score: number) => ({
      dungeon,
      short_name: dungeon.slice(0, 2),
      mythic_level: 10,
      num_keystone_upgrades: 1,
      score,
      clear_time_ms: 1,
      par_time_ms: 2,
      completed_at: '2026-09-13T13:58:08.000Z',
      url: `https://raider.io/${dungeon}`,
    })
    expect(toMythicPlusRuns([run('A', 300), run('B', 410)]).map(r => r.dungeon)).toEqual(['B', 'A'])
  })
})

describe('toRaidProgression', () => {
  const raid = (normal: number, heroic = 0) => ({
    summary: `${heroic}/8 H`,
    total_bosses: 8,
    normal_bosses_killed: normal,
    heroic_bosses_killed: heroic,
    mythic_bosses_killed: 0,
  })

  it('names raids from their slug and drops tier roll-ups and empty raids', () => {
    const result = toRaidProgression({
      'the-venomous-abyss': raid(8, 6),
      'tier-mn-1': raid(9, 5),
      'sporefall': raid(0),
    })
    expect(result).toEqual([
      { raid: 'The Venomous Abyss', total: 8, normal: 8, heroic: 6, mythic: 0 },
    ])
  })

  it('keeps "of" and "the" lower case inside a name', () => {
    expect(toRaidProgression({ 'liberation-of-undermine': raid(8) })[0]!.raid).toBe('Liberation of Undermine')
  })
})

describe('findRaidNights', () => {
  const night = (code: string, dps: { name: string, server: string }[]) => ({
    code,
    zone: 'The Venomous Abyss',
    startedAt: '2026-09-24T16:49:53.397Z',
    tanks: [],
    healers: [],
    dps: dps.map(p => ({ ...p, spec: 'Arcane', className: 'Mage' })),
  })

  it('finds the nights a character was in, with their spec and role, however the realm is spelled', () => {
    const raids = [night('a', [{ name: 'Hidril', server: 'DefiasBrotherhood' }]), night('b', [])]
    expect(findRaidNights(raids, 'hidril', 'defias-brotherhood')).toEqual([
      { code: 'a', zone: 'The Venomous Abyss', startedAt: '2026-09-24T16:49:53.397Z', spec: 'Arcane', role: 'dps' },
    ])
  })

  it('does not mix up two characters with the same name on different realms', () => {
    const raids = [night('a', [{ name: 'Hidril', server: 'Kilrogg' }])]
    expect(findRaidNights(raids, 'Hidril', 'defias-brotherhood')).toEqual([])
  })
})

describe('toMythicPlusSpecRanks', () => {
  // Exavu's real ranks from Raider.IO.
  const ranks = {
    spec_65: { world: 184191, region: 52903, realm: 364 },
    spec_66: { world: 134660, region: 42962, realm: 290 },
    spec_70: { world: 155372, region: 39590, realm: 303 },
  }

  it('gives the EU rank of every spec of the class, in the game\'s spec order', () => {
    expect(toMythicPlusSpecRanks(ranks, 'Paladin')).toEqual([
      { spec: 'Holy', region: 52903 },
      { spec: 'Protection', region: 42962 },
      { spec: 'Retribution', region: 39590 },
    ])
  })

  it('leaves out a spec with a rank of 0 or no key', () => {
    expect(toMythicPlusSpecRanks({ spec_65: { world: 0, region: 0, realm: 0 }, spec_70: ranks.spec_70 }, 'Paladin'))
      .toEqual([{ spec: 'Retribution', region: 39590 }])
  })

  it('ignores ranks that belong to another class', () => {
    expect(toMythicPlusSpecRanks(ranks, 'Priest')).toEqual([])
  })

  it('is empty without ranks or class', () => {
    expect(toMythicPlusSpecRanks(undefined, 'Paladin')).toEqual([])
    expect(toMythicPlusSpecRanks(ranks, null)).toEqual([])
  })
})
