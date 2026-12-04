// Official WoW class colours. Warcraft Logs returns class names without a
// space ("DeathKnight"), Raider.IO returns them with a space ("Death Knight"),
// so keys are normalised (lowercase, spaces and hyphens stripped) and lookups
// go through the same normalisation, letting classColor serve both sources.
const CLASS_COLORS: Record<string, string> = {
  deathknight: '#c41e3a',
  demonhunter: '#a330c9',
  druid: '#ff7c0a',
  evoker: '#33937f',
  hunter: '#aad372',
  mage: '#3fc7eb',
  monk: '#00ff98',
  paladin: '#f48cba',
  priest: '#ffffff',
  rogue: '#fff468',
  shaman: '#0070dd',
  warlock: '#8788ee',
  warrior: '#c69b6d',
}

/** Returns a CSS colour, so call sites bind it with `:style`, not `:class`. */
export const classColor = (className: string): string =>
  CLASS_COLORS[className.toLowerCase().replace(/[\s-]/g, '')] ?? 'var(--color-fg)'

/**
 * Splits the one-word spellings Warcraft Logs uses for realms, classes and specs
 * ("DefiasBrotherhood", "BeastMastery") back into words.
 */
export const spaceWords = (value: string) => value.replace(/([a-z])([A-Z])/g, '$1 $2')

/** Raider.IO's raid names come from slugs ("Nerubar Palace"), Warcraft Logs' do not ("Nerub-ar Palace"). */
export const sameRaidName = (a: string, b: string) => {
  const key = (name: string) => name.toLowerCase().replace(/[^a-z0-9]/g, '')
  return key(a) === key(b)
}

/** Kills on the hardest difficulty with any, the way players say it: "7/8 H". Null without kills. */
export const progressLabel = (raid: { total: number, normal: number, heroic: number, mythic: number }): string | null =>
  raid.mythic ? `${raid.mythic}/${raid.total} M`
    : raid.heroic ? `${raid.heroic}/${raid.total} H`
      : raid.normal ? `${raid.normal}/${raid.total} N`
        : null

/**
 * A realm's URL slug, from any of the ways the APIs spell it: Raider.IO says
 * "Defias Brotherhood", a Warcraft Logs player entry says "DefiasBrotherhood", and
 * both become "defias-brotherhood". Apostrophes drop out ("Kel'Thuzad" is
 * "kelthuzad"), which is how Blizzard, Raider.IO and Warcraft Logs all slug them.
 */
export const realmSlug = (realm: string): string =>
  spaceWords(realm)
    .replace(/'/g, '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')

/** The site's own page for a character. */
export const characterPath = (realm: string, name: string): string =>
  `/characters/${realmSlug(realm)}/${encodeURIComponent(name)}`

// The parse colours every WoW raider already reads at a glance, as used by Warcraft
// Logs itself: grey, green, blue, purple, orange, pink, then gold for a perfect 100.
const PARSE_COLORS: [min: number, color: string][] = [
  [100, '#e5cc80'],
  [99, '#e268a8'],
  [95, '#ff8000'],
  [75, '#a335ee'],
  [50, '#0070ff'],
  [25, '#1eff00'],
  [0, '#9d9d9d'],
]

/** Colour for a parse percentile. Returns a CSS colour, bound with `:style`. */
export const parseColor = (percent: number): string =>
  PARSE_COLORS.find(([min]) => Math.floor(percent) >= min)?.[1] ?? '#9d9d9d'

// Blizzard's item quality colours, keyed by the quality integer Raider.IO returns.
const QUALITY_COLORS: Record<number, string> = {
  0: '#9d9d9d',
  1: '#ffffff',
  2: '#1eff00',
  3: '#0070dd',
  4: '#a335ee',
  5: '#ff8000',
  6: '#e6cc80',
  7: '#00ccff',
}

/** Colour for an item quality. Returns a CSS colour, bound with `:style`. */
export const itemQualityColor = (quality: number): string =>
  QUALITY_COLORS[quality] ?? 'var(--color-fg)'

/** An item or ability icon by its game file name, from Wowhead's icon CDN. */
export const iconUrl = (icon: string): string =>
  `https://wow.zamimg.com/images/wow/icons/medium/${icon}.jpg`

export const wowheadItemUrl = (itemId: number): string =>
  `https://www.wowhead.com/item=${itemId}`

// Upgrade tracks borrow the item quality colours, the same way the game tints them:
// Veteran green, Champion blue, Hero purple, Myth orange.
const TRACK_QUALITY: Record<string, number> = {
  adventurer: 1,
  veteran: 2,
  champion: 3,
  hero: 4,
  myth: 5,
}

/** Colour for an upgrade track such as "Hero 4/6". Returns a CSS colour, bound with `:style`. */
export const trackColor = (track: string): string =>
  itemQualityColor(TRACK_QUALITY[track.split(' ')[0]!.toLowerCase()] ?? 1)

/** The statusMessage the server answers with when the Warcraft Logs secrets are unset. */
export const WCL_NOT_CONFIGURED = 'Warcraft Logs is not configured'

/**
 * True only for the missing-credentials error, on the server and in a page's fetch
 * error alike. Warcraft Logs can also answer 503 during an outage, and the budget guard
 * refuses queries with a 503; neither must read as "not set up": one is permanent until
 * someone sets the secrets, the others pass on their own.
 */
export const isNotConfigured = (error: unknown) =>
  (error as { statusMessage?: string } | null | undefined)?.statusMessage === WCL_NOT_CONFIGURED
