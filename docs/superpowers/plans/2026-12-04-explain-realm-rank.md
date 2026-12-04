# Character page ranks and stats (issue #63)

**Status:** done, 2026-12-05. This file records what was built and why; the first plan (an EU All Stars rank tile) changed several times during review on localhost, and this is the result.

**Spec:** GitHub issue #63, "fix(characters): explain what the server rank on the character page means", plus the user's decisions while reviewing.

## The problem

The character page showed a "Server rank #2" tile with no explanation. It was Warcraft Logs' All Stars rank on Darkmoon Faire, within one spec and difficulty. Few players on the realm upload logs, so realm ranks were inflated: Exavu was "#2" Protection Paladin with 19% of the possible points, 5,293rd in EU. The boss table had a second realm rank under a similar name.

## What was built

**Stat tiles** (top of the page): Item level, Raid progress, Mythic+ score, Highest timed key, Achievement points.

- The realm rank tile is gone. No raid rank tile replaces it.
- "Best avg, <difficulty>" is gone: Warcraft Logs' average mixes specs (a Protection parse measured on damage) and leaves some kills out, so it did not match the boss table.
- **Raid progress:** kills in the newest tier (`logs.tiers[0]`) on the hardest difficulty with any, as players say it ("7/8 H"). Raider.IO and Warcraft Logs spell raid names differently, so they are matched with `sameRaidName()`. `progressLabel()` writes the label. Both live in `app/utils/wow.ts`.
- **Highest timed key:** the highest level among the season's best runs with `upgrades > 0`.
- The tile grid stays five columns at `md:`, and `LoadingSkeleton`'s `character` shape shows five tiles to match.

**Mythic+ section:** a line under the heading with the character's EU rank for every spec of their class that has one ("EU rank by spec: Holy #52,905 · Protection #42,962 · Retribution #39,590").

- Raider.IO's `mythic_plus_ranks` field (added to the character route's `fields`) keys spec ranks by Blizzard spec id (`spec_70`) and never names them. `server/utils/specs.ts` holds `SPECS`, the class-to-spec-id table (verified against live Raider.IO keys for one guild member per class, Devourer 1480 included), and `specsOf()`.
- `toMythicPlusSpecRanks()` in `server/utils/character.ts` returns `{ spec, region }[]` in the game's spec order, leaving out specs with a rank of 0 or no key.
- The character cache's `dependsOn` lists `toMythicPlusSpecRanks`, `specsOf` and `JSON.stringify(SPECS)`: the table is data, not function source, so a table edit alone must still bust the cache.

**Raid parses section:**

- `toDifficultyRankings()` picks the All Stars entry with the most points, not Warcraft Logs' first entry, which could be an off-spec.
- The boss table's realm rank column is now "EU rank" (`ranking.allStars.regionRank` per boss): the character's best kill on that boss, as All Stars points, ranked among their spec in EU.
- The sentence under the difficulty pills drops "N on the realm" and ends at the EU rank.
- Warcraft Logs spells specs without spaces ("BeastMastery"); the sentence, the boss rows and the raid night list now pass them through `spaceWords()`.

**Elsewhere:**

- The header line no longer names the guild ("<The Lionhearts>"): every character page is a guild member. `guildName` and Raider.IO's `guild` field are gone from the route.
- `/privacy` names the Mythic+ rank and "EU and world ranks" instead of realm ranks; `LAST_UPDATED` is 5 December 2026.

## Verification

- `npm run lint` and `npx vitest run` (199 tests) pass.
- One local request for Exavu returned the expected spec ranks, the best-scoring spec (Retribution) on both difficulties, and an EU rank per boss.
- `npm run typecheck` was left to CI: it regenerates `.nuxt/` and would have killed the dev server used for the localhost review.
