<script setup lang="ts">
import { CONTACT_EMAIL, DISCORD_URL } from '~/data/links'

// Every external source a page pulls character data from. Named one by one, so
// the policy says who holds the data rather than "third parties".
const SOURCES = [
  {
    name: 'Blizzard Entertainment',
    url: 'https://develop.battle.net/',
    body: 'The official game data behind a character: name, class, specialisation, realm and guild rank, the same information the in-game guild roster and the Armory already show. A character page also shows the full-body picture of the character in their current gear, which the site fetches from Blizzard\'s API directly.',
  },
  {
    name: 'Raider.IO',
    url: 'https://raider.io/guilds/eu/darkmoon-faire/The%20Lionhearts',
    body: 'The roster page, and on a character page the equipped gear, item level, Mythic+ score, rank and best runs, and raid progression. Raider.IO builds its profiles from public game data.',
  },
  {
    name: 'Warcraft Logs',
    url: 'https://www.warcraftlogs.com/guild/eu/darkmoon-faire/the%20lionhearts',
    body: 'The raid nights: which bosses we pulled, which ones died, and who was in the group. On a character page, their parses: the percentile rankings, best damage or healing per boss, kill counts and EU and world ranks that Warcraft Logs publishes for every ranked character. Every log shown here was uploaded by a member of the guild and is already public on Warcraft Logs; a character hidden there is not shown here either.',
  },
]

const link = 'text-accent underline underline-offset-4 transition hover:no-underline'

const LAST_UPDATED = '5 December 2026'

usePageSeo({
  title: 'Privacy',
  description:
    'What The Lionhearts website shows about a character, where that data comes '
    + 'from, and how to have your character taken off the site.',
})
</script>

<template>
  <main class="mx-auto max-w-5xl px-4 py-16 sm:px-6">
    <header class="max-w-3xl">
      <h1 class="text-display text-fg">Privacy</h1>
      <p class="mt-5 text-lg text-fg-muted">
        This is a guild website, not a service. It has no accounts, no sign-up
        and nothing to log in to. The only personal data on it is the public game
        data of the characters in the guild.
      </p>
    </header>

    <section class="mt-14 max-w-3xl">
      <SectionHeading class="mb-5">What the site shows</SectionHeading>
      <p class="text-fg-muted">
        The roster lists each character in the guild by name, with their class,
        specialisation, realm and guild rank. The raid pages list the bosses we
        pulled on a given night and which characters were in the raid group.
        Each character also has a page of their own, with their raid parses,
        gear, Mythic+ runs, raid progression and the guild raid nights they were
        in, for everyone on the guild roster. Anyone else in a raid, a guest or a
        former member, appears by name on that raid night, with no page of their
        own.
      </p>
      <p class="mt-4 text-fg-muted">
        The raids page also shows a group picture taken in game during a guild
        raid, with the names of the characters in it above their heads. It is a
        screenshot kept on the site, not fetched from anywhere.
      </p>
      <p class="mt-4 text-fg-muted">
        All of it is character data. None of it is account data: no real names,
        no email addresses, no BattleTags, no Discord handles. We never see, ask
        for or store a Battle.net password, and nothing on this site can log you
        in to anything.
      </p>
    </section>

    <section class="mt-14 max-w-3xl">
      <SectionHeading class="mb-5">Where it comes from</SectionHeading>
      <p class="text-fg-muted">
        The site holds no database of its own. Every character detail is fetched
        from one of three places when a page is loaded, cached for a short while
        so we are not hammering anyone, and then discarded. Most of it is fetched
        again within hours, and nothing is kept longer than 30 days.
      </p>
      <dl class="mt-6 space-y-4">
        <div
          v-for="source in SOURCES"
          :key="source.name"
          class="rounded-xl border border-line bg-surface p-5"
        >
          <dt class="font-semibold text-fg">
            <a :href="source.url" target="_blank" rel="noopener" :class="link">{{ source.name }}</a>
          </dt>
          <dd class="mt-2 text-fg-muted">{{ source.body }}</dd>
        </div>
      </dl>
      <p class="mt-6 text-fg-muted">
        Those calls are made by our server, not by your browser, so loading a
        page does not hand your IP address to Blizzard's API, Raider.IO or
        Warcraft Logs. The images on character pages are the exception, see
        below.
      </p>
    </section>

    <section class="mt-14 max-w-3xl">
      <SectionHeading class="mb-5">What we collect about you</SectionHeading>
      <p class="text-fg-muted">
        Nothing. There are no analytics, no tracking pixels and no advertising on
        this site, and it sets no cookies. We do not build a profile of visitors
        and there is nothing to opt in or out of.
      </p>
      <p class="mt-4 text-fg-muted">
        The site is hosted on Cloudflare, which, like any host, sees your IP
        address when your browser asks for a page. The site itself logs no
        visitors, and the typeface is served from the site too.
      </p>
      <p class="mt-4 text-fg-muted">
        Two things on character pages are loaded from outside, which means your
        browser requests them directly: the character portrait from Blizzard's
        image server and the item icons from Wowhead's. The full-body picture of
        the character comes from Blizzard too, but through our server, which
        fetches it and passes it on. The site itself does not
        pass anything to them.
      </p>
    </section>

    <section class="mt-14 max-w-3xl">
      <SectionHeading class="mb-5">Taking your character off the site</SectionHeading>
      <p class="text-fg-muted">
        You can ask at any time, and you do not have to give a reason. Email
        <a :href="`mailto:${CONTACT_EMAIL}`" :class="link">{{ CONTACT_EMAIL }}</a>,
        or message Lionheart or one of the Royal Advisors on
        <a :href="DISCORD_URL" target="_blank" rel="noopener" :class="link">our Discord</a>,
        and say which character you mean. We add the name to the site's opt-out
        list and it disappears from the roster, from every raid page, and its
        character page stops existing. If the character is in the group picture
        on the raids page, we blur its name there too.
      </p>
      <p class="mt-4 text-fg-muted">
        That covers this site only. Your character stays visible in game, on the
        Armory, on Raider.IO and on Warcraft Logs, because none of those are ours
        to change. Each of them has its own way of being asked.
      </p>
    </section>

    <section class="mt-14 max-w-3xl">
      <SectionHeading class="mb-5">Blizzard</SectionHeading>
      <p class="text-fg-muted">
        This site is a fan site run by the members of The Lionhearts. It is not
        affiliated with, endorsed by or sponsored by Blizzard Entertainment.
        World of Warcraft and Blizzard Entertainment are trademarks or registered
        trademarks of Blizzard Entertainment, Inc. in the U.S. and other
        countries. The character data shown here is Blizzard's public game
        data, fetched from Blizzard's API or as collected by Raider.IO and
        Warcraft Logs.
      </p>
      <p class="mt-4 text-fg-muted">
        All of it is shown as is. Neither we nor Blizzard promise that it is
        complete, accurate or up to date, or that it will always be available.
      </p>
    </section>

    <p class="mt-14 max-w-3xl text-fg-subtle">
      Last updated {{ LAST_UPDATED }}. If any of this is unclear, something
      looks wrong, or you think something on the site should not be here, email
      <a :href="`mailto:${CONTACT_EMAIL}`" :class="link">{{ CONTACT_EMAIL }}</a>.
    </p>
  </main>
</template>
