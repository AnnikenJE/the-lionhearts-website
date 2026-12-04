<script setup lang="ts">
import type { CharacterDifficultyRankings, CharacterProfile } from '~~/server/api/characters/[realm]/[name].get'

const route = useRoute()

// Keyed per character, not per tier; see useTierFetch.
const { shown: character, pending, error, selectedTierId, switching: switchingTier, refresh } = await useTierFetch<CharacterProfile>(
  () => `/api/characters/${route.params.realm}/${encodeURIComponent(String(route.params.name))}`,
  () => `character:${route.params.realm}:${String(route.params.name).toLowerCase()}`,
  profile => profile.logs,
)

// Same pattern as raids/[code].vue: the route's 404 lands in error, so it is
// sent on to Nuxt's error page by useNotFound.
useNotFound(error, 'Character not found')

// Mythic, Heroic, Normal, only those with a kill; the first is the hardest one the
// character has killed anything on, which is the one worth showing first.
const selectedDifficulty = ref<string | null>(null)
watch(() => character.value?.logs?.tier.id, () => (selectedDifficulty.value = null))

const difficulty = computed<CharacterDifficultyRankings | null>(() => {
  const all = character.value?.logs?.difficulties ?? []
  return all.find(d => d.difficulty === selectedDifficulty.value) ?? all[0] ?? null
})

const metricLabel = computed(() => (character.value?.logs?.metric === 'hps' ? 'HPS' : 'DPS'))

const specLine = computed(() => {
  const c = character.value
  if (!c) return ''
  return [c.spec, c.className].filter(Boolean).join(' ')
})

const stats = computed(() => {
  const c = character.value
  if (!c) return []
  // The newest tier is first; Raider.IO and Warcraft Logs spell its name differently.
  const currentRaid = c.logs?.tiers[0]?.name
  const progress = currentRaid ? c.raidProgression.find(raid => sameRaidName(raid.raid, currentRaid)) : undefined
  const highestKey = Math.max(0, ...(c.mythicPlus?.bestRuns ?? []).filter(run => run.upgrades > 0).map(run => run.level))
  return [
    { label: 'Item level', value: c.itemLevel != null ? Math.floor(c.itemLevel).toString() : null, color: null },
    { label: 'Raid progress', value: progress ? progressLabel(progress) : null, color: null },
    { label: 'Mythic+ score', value: c.mythicPlus ? Math.round(c.mythicPlus.score).toString() : null, color: c.mythicPlus?.color ?? null },
    { label: 'Highest timed key', value: highestKey ? `+${highestKey}` : null, color: null },
    {
      label: 'Achievement points',
      value: c.achievementPoints != null ? c.achievementPoints.toLocaleString('en-GB') : null,
      color: null,
    },
  ].filter(stat => stat.value != null)
})

const parseColumns = computed(() => [
  { key: 'boss', label: 'Boss' },
  { key: 'best', label: 'Best', align: 'right' as const },
  { key: 'median', label: 'Median', align: 'right' as const },
  { key: 'bestAmount', label: `Best ${metricLabel.value}`, align: 'right' as const },
  { key: 'kills', label: 'Kills', align: 'right' as const },
  { key: 'fastest', label: 'Fastest', align: 'right' as const },
  { key: 'itemLevel', label: 'iLvl', align: 'right' as const },
  { key: 'regionRank', label: 'EU rank', align: 'right' as const },
])

const mplusColumns = [
  { key: 'dungeon', label: 'Dungeon' },
  { key: 'key', label: 'Key', align: 'right' as const },
  { key: 'time', label: 'Time', align: 'right' as const },
  { key: 'score', label: 'Score', align: 'right' as const },
  { key: 'date', label: 'Date', align: 'right' as const },
]

const roleLabel = { tank: 'Tank', healer: 'Healer', dps: 'DPS' } as const

// Five nights at a time, paged in place.
const NIGHTS_PER_PAGE = 5
const nightPage = ref(1)
const nights = computed(() => character.value?.raidNights ?? [])
const nightPageCount = computed(() => Math.max(1, Math.ceil(nights.value.length / NIGHTS_PER_PAGE)))
const pageNights = computed(() => nights.value.slice((nightPage.value - 1) * NIGHTS_PER_PAGE, nightPage.value * NIGHTS_PER_PAGE))
watch(nights, () => (nightPage.value = 1))

// A render that fails to load (Blizzard's image server down, the image gone) hides
// its card rather than showing a broken image. An image that failed before hydration
// fired its error event too early to be heard, so that case is checked on mount.
const renderFailed = ref(false)
const renderImage = useTemplateRef<HTMLImageElement>('renderImage')
watch(() => character.value?.renderUrl, () => (renderFailed.value = false))
onMounted(() => {
  const image = renderImage.value
  if (image?.complete && image.naturalWidth === 0) renderFailed.value = true
})

const section = SECTION
const pagerButton = 'cursor-pointer rounded-lg border border-line-strong px-3 py-1.5 text-sm font-medium text-fg transition hover:bg-surface-hover disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent'

usePageSeo(() => ({
  title: character.value ? `${character.value.name}, ${character.value.realm}` : 'Character',
  description: character.value
    ? `${character.value.name}, ${specLine.value} on ${character.value.realm}: raid parses, gear and Mythic+ for The Lionhearts.`
    : 'A raider of The Lionhearts.',
}))
</script>

<template>
  <main class="mx-auto max-w-5xl px-4 py-16 sm:px-6">
    <NuxtLink to="/roster" class="-my-2 inline-block py-2 text-sm text-fg-muted transition hover:text-fg">
      <span aria-hidden="true">←</span> Roster
    </NuxtLink>

    <LoadingSkeleton v-if="pending && !character" shape="character" label="Loading this character" />
    <FetchError
      v-else-if="error && !character"
      class="mt-12"
      subject="this character"
      @retry="refresh()"
    />

    <template v-else-if="character">
      <div class="md:flex md:items-center md:justify-between md:gap-8">
        <div class="min-w-0">
          <div class="mt-6 flex items-center gap-5">
            <img
              v-if="character.thumbnailUrl"
              :src="character.thumbnailUrl"
              :alt="`${character.name}'s portrait`"
              class="size-16 shrink-0 rounded-xl border border-line sm:size-20"
              width="80"
              height="80"
            >
            <div class="min-w-0">
              <h1 class="text-display" :style="{ color: classColor(character.className) }">{{ character.name }}</h1>
            </div>
          </div>

          <p class="mt-5 text-lg text-fg-muted">
            {{ specLine }}<template v-if="character.race">, {{ character.race }}</template>
            on {{ character.realm }}
          </p>

          <div class="mt-6 flex flex-wrap gap-3">
            <AppButton :href="character.links.warcraftLogs" variant="secondary">Warcraft Logs</AppButton>
            <AppButton v-if="character.links.raiderIo" :href="character.links.raiderIo" variant="secondary">Raider.IO</AppButton>
            <AppButton :href="character.links.armory" variant="secondary">Armory</AppButton>
          </div>
        </div>

        <!-- Blizzard's render is 1600 by 1200 with the character small in the middle, so
             it is drawn larger than its frame (w-auto keeps its proportions) and cropped
             to the figure, feet near the bottom edge. A soft glow in the class colour
             sits behind it, and a shadow under the feet grounds it. -->
        <div
          v-if="character.renderUrl && !renderFailed"
          class="relative mt-10 h-96 overflow-hidden rounded-2xl border border-line bg-surface md:mt-6 md:w-80 md:shrink-0"
        >
          <div
            class="absolute inset-0"
            :style="{ background: `radial-gradient(ellipse 60% 50% at 50% 45%, color-mix(in srgb, ${classColor(character.className)} 22%, transparent), transparent)` }"
            aria-hidden="true"
          />
          <div class="absolute bottom-6 left-1/2 h-6 w-40 -translate-x-1/2 rounded-[100%] bg-black/50 blur-md" aria-hidden="true" />
          <img
            ref="renderImage"
            :src="character.renderUrl"
            :alt="`${character.name} in their current gear`"
            class="absolute -top-[32%] left-1/2 h-[150%] w-auto max-w-none -translate-x-1/2"
            width="1600"
            height="1200"
            @error="renderFailed = true"
          >
        </div>
      </div>

      <dl v-if="stats.length" class="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
        <div v-for="stat in stats" :key="stat.label" class="rounded-xl border border-line bg-surface px-5 py-4">
          <dt class="text-xs font-medium text-fg-subtle">{{ stat.label }}</dt>
          <dd class="mt-1 text-2xl font-semibold tabular-nums text-fg" :style="stat.color ? { color: stat.color } : undefined">
            {{ stat.value }}
          </dd>
        </div>
      </dl>

      <!-- Raid logs -->
      <section :class="section">
        <SectionHeading class="mb-6">
          Raid parses
          <template v-if="character.logs" #end>{{ metricLabel }}, from Warcraft Logs</template>
        </SectionHeading>

        <EmptyState v-if="!character.logs" message="No Warcraft Logs rankings for this character." />

        <template v-else>
          <TierNav :tiers="character.logs.tiers" :current-id="selectedTierId" :busy="switchingTier" />

          <FetchError
            v-if="error"
            class="mt-6"
            subject="that tier"
            :note="`Showing ${character.logs.tier.name}.`"
            :retrying="pending"
            @retry="refresh()"
          />

          <div class="transition-opacity" :class="{ 'opacity-50': switchingTier }" :aria-busy="switchingTier">
          <EmptyState v-if="!difficulty" class="mt-6" :message="`No kills logged in ${character.logs.tier.name}.`" />

          <template v-else>
            <div v-if="character.logs.difficulties.length > 1" class="mt-4 flex flex-wrap gap-2" role="tablist">
              <button
                v-for="d in character.logs.difficulties"
                :key="d.difficulty"
                type="button"
                role="tab"
                :aria-selected="d.difficulty === difficulty.difficulty"
                :class="[PILL, 'cursor-pointer', d.difficulty === difficulty.difficulty ? PILL_ON : PILL_OFF]"
                @click="selectedDifficulty = d.difficulty"
              >
                {{ d.difficulty }}
              </button>
            </div>

            <p class="mt-6 text-sm text-fg-muted">
              <span v-if="difficulty.bestAverage != null">
                Best average
                <span class="font-semibold" :style="{ color: parseColor(difficulty.bestAverage) }">{{ difficulty.bestAverage.toFixed(1) }}</span>
              </span>
              <span v-if="difficulty.medianAverage != null">
                · Median
                <span class="font-semibold" :style="{ color: parseColor(difficulty.medianAverage) }">{{ difficulty.medianAverage.toFixed(1) }}</span>
              </span>
              <span v-if="difficulty.allStars">
                · All Stars {{ Math.round(difficulty.allStars.points) }} of {{ difficulty.allStars.possiblePoints }} points
                ({{ spaceWords(difficulty.allStars.spec) }}), rank {{ difficulty.allStars.rank.toLocaleString('en-GB') }} worldwide,
                {{ difficulty.allStars.regionRank.toLocaleString('en-GB') }} in EU
              </span>
            </p>

            <DataTable
              :columns="parseColumns"
              :rows="difficulty.bosses"
              :row-key="row => row.boss"
              min-width="40rem"
              class="mt-4"
            >
              <template #cell-boss="{ row }">
                <span class="text-fg">
                  {{ row.boss }}
                  <span v-if="row.spec && row.bestPercent != null" class="ml-1 text-xs text-fg-subtle">{{ spaceWords(row.spec) }}</span>
                </span>
              </template>
              <template #cell-best="{ row }">
                <span class="font-semibold" :style="row.bestPercent != null ? { color: parseColor(row.bestPercent) } : undefined">
                  {{ row.bestPercent != null ? Math.floor(row.bestPercent) : '–' }}
                </span>
              </template>
              <template #cell-median="{ row }">
                <span :style="row.medianPercent != null ? { color: parseColor(row.medianPercent) } : undefined">
                  {{ row.medianPercent != null ? Math.floor(row.medianPercent) : '–' }}
                </span>
              </template>
              <template #cell-bestAmount="{ row }">
                <span class="text-fg-muted">{{ row.bestAmount != null ? compactNumber(row.bestAmount) : '–' }}</span>
              </template>
              <template #cell-kills="{ row }">
                <span class="text-fg-muted">{{ row.kills }}</span>
              </template>
              <template #cell-fastest="{ row }">
                <span class="text-fg-muted">{{ row.fastestKillMs != null ? formatClock(row.fastestKillMs) : '–' }}</span>
              </template>
              <template #cell-itemLevel="{ row }">
                <span class="text-fg-muted">{{ row.itemLevel ?? '–' }}</span>
              </template>
              <template #cell-regionRank="{ row }">
                <span class="text-fg-muted">{{ row.regionRank != null ? `#${row.regionRank.toLocaleString('en-GB')}` : '–' }}</span>
              </template>
            </DataTable>
          </template>
          </div>
        </template>
      </section>

      <!-- Raid nights with the guild -->
      <section v-if="character.raidNights.length" :class="section">
        <SectionHeading class="mb-6">
          Recent raid nights
          <template #end>{{ plural(character.raidNights.length, 'night') }} with the guild</template>
        </SectionHeading>
        <ul :class="CARD_DIVIDED">
          <li v-for="night in pageNights" :key="night.code">
            <NuxtLink
              :to="`/raids/${night.code}`"
              :class="ROW_LINK"
            >
              <span class="text-fg">{{ night.zone ?? 'Raid night' }}</span>
              <span class="text-sm text-fg-subtle">
                {{ formatDate(night.startedAt) }} · {{ night.spec ? `${spaceWords(night.spec)} ` : '' }}{{ roleLabel[night.role] }}
              </span>
            </NuxtLink>
          </li>
        </ul>
        <nav v-if="nightPageCount > 1" aria-label="Pages" class="mt-4 flex items-center justify-between gap-4">
          <button type="button" :class="pagerButton" :disabled="nightPage === 1" @click="nightPage--">
            <span aria-hidden="true">←</span> Previous
          </button>
          <span class="text-sm tabular-nums text-fg-subtle" aria-live="polite">Page {{ nightPage }} of {{ nightPageCount }}</span>
          <button type="button" :class="pagerButton" :disabled="nightPage === nightPageCount" @click="nightPage++">
            Next <span aria-hidden="true">→</span>
          </button>
        </nav>
      </section>

      <!-- Mythic+ -->
      <section v-if="character.mythicPlus" :class="section">
        <SectionHeading class="mb-6">
          Mythic+
          <template #end>
            Score <span class="font-semibold" :style="{ color: character.mythicPlus.color }">{{ Math.round(character.mythicPlus.score) }}</span>, from Raider.IO
          </template>
        </SectionHeading>

        <p v-if="character.mythicPlus.specRanks.length" class="mb-4 text-sm text-fg-muted">
          EU rank by spec:
          <template v-for="(rank, index) in character.mythicPlus.specRanks" :key="rank.spec">
            {{ index ? '· ' : '' }}{{ rank.spec }} <span class="font-semibold text-fg">#{{ rank.region.toLocaleString('en-GB') }}</span>
          </template>
        </p>

        <EmptyState v-if="!character.mythicPlus.bestRuns.length" message="No runs this season." />
        <DataTable
          v-else
          :columns="mplusColumns"
          :rows="character.mythicPlus.bestRuns"
          :row-key="row => row.url"
          min-width="32rem"
        >
          <template #cell-dungeon="{ row }">
            <a :href="row.url" target="_blank" rel="noopener" class="-my-1 inline-block py-1 text-fg hover:underline">{{ row.dungeon }}</a>
          </template>
          <template #cell-key="{ row }">
            <span :class="row.upgrades > 0 ? 'text-fg' : 'text-fg-subtle'">
              +{{ row.level }}<span v-if="row.upgrades > 0" class="text-accent">{{ '+'.repeat(row.upgrades) }}</span>
            </span>
          </template>
          <template #cell-time="{ row }">
            <span class="text-fg-muted">{{ formatClock(row.clearTimeMs) }} <span class="text-fg-subtle">/ {{ formatClock(row.parTimeMs) }}</span></span>
          </template>
          <template #cell-score="{ row }">
            <span class="text-fg-muted">{{ row.score.toFixed(1) }}</span>
          </template>
          <template #cell-date="{ row }">
            <span class="text-fg-subtle">{{ formatDate(row.completedAt) }}</span>
          </template>
        </DataTable>
      </section>

      <!-- Gear -->
      <section v-if="character.gear.length" :class="section">
        <SectionHeading class="mb-6">
          Gear
          <template v-if="character.itemLevel" #end>Item level {{ character.itemLevel.toFixed(1) }}, from Raider.IO</template>
        </SectionHeading>
        <ul class="grid gap-2 sm:grid-cols-2">
          <li v-for="(item, index) in character.gear" :key="`${item.slot}-${index}`">
            <a
              :href="wowheadItemUrl(item.itemId)"
              target="_blank"
              rel="noopener"
              class="flex items-center gap-3 rounded-lg px-3 py-2 transition hover:bg-surface"
            >
              <img
                :src="iconUrl(item.icon)"
                alt=""
                class="size-9 shrink-0 rounded-md border"
                :style="{ borderColor: itemQualityColor(item.quality) }"
                width="36"
                height="36"
                loading="lazy"
              >
              <span class="min-w-0">
                <span class="block truncate text-sm font-medium" :style="{ color: itemQualityColor(item.quality) }">{{ item.name }}</span>
                <span class="block text-xs text-fg-subtle">
                  {{ item.slot }} · {{ item.itemLevel }}<template v-if="item.track">
                    · <span :style="{ color: trackColor(item.track) }">{{ item.track }}</span></template>
                </span>
              </span>
            </a>
          </li>
        </ul>
      </section>

      <!-- Raid progression -->
      <section v-if="character.raidProgression.length" :class="section">
        <SectionHeading class="mb-6">
          Raid progression
          <template #end>From Raider.IO</template>
        </SectionHeading>
        <ul :class="CARD_DIVIDED">
          <li
            v-for="raid in character.raidProgression"
            :key="raid.raid"
            :class="ROW"
          >
            <span class="text-fg">{{ raid.raid }}</span>
            <span class="text-sm tabular-nums text-fg-subtle">
              {{ raid.normal }}/{{ raid.total }} N · {{ raid.heroic }}/{{ raid.total }} H · {{ raid.mythic }}/{{ raid.total }} M
            </span>
          </li>
        </ul>
      </section>
    </template>
  </main>
</template>
