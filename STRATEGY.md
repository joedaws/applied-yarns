# Vvell — Audience Strategy

Goal: build a recurring readership for a free serialized fantasy story published at
~1 dispatch/week toward a ~100-dispatch arc (roughly a two-year run). No monetization
of views; the success metric is **returning readers**, and the core asset is the
**email list**. Total paid budget: a few hundred dollars, spent slowly.

> Status: living document, last researched July 2026. Pricing and platform-health
> claims below were verified then and will drift — re-check before acting on the
> paid plan.

## Honest framing

Fiction gets almost no search traffic — nobody googles for a story they don't know
exists. Serial audiences are built through three channels, in order of effectiveness:

1. **Web-serial platforms and their cross-promotion culture** (Royal Road et al.)
2. **Direct subscriptions** — email first, RSS second
3. **Community participation** (worldbuilding/web-fiction communities, indie web)

Vvell has a second shareable asset besides the fiction: the **FF9 menu presentation**.
It can earn attention from design/indie-web crowds (Hacker News, r/InternetIsBeautiful)
who would never click "read my serial." That's a one-time card — play it deliberately.

## The email plan

Email is the highest-retention channel a serial can have: it survives algorithm
changes, it reaches people who don't use RSS, and it's the only audience we own.

### Platform

**Buttondown** — confirmed by research (July 2026):

- **Free for the first 100 subscribers**, including sending from a custom domain.
- **Best static-site fit of any option**: signup is a plain HTML `<form method="post">`
  to their embed endpoint — no JavaScript, no widget, drops into a Hugo partial.
- **Native RSS-to-email** that polls the feed every 30 min and can auto-send per item
  or draft-for-review. Wrinkle: under Buttondown's new à la carte pricing, RSS
  automation is a **+$9/mo add-on** — so at $0 we press "send" manually once a week
  (a 2-minute task at one dispatch/week) and turn the add-on on when the list
  justifies it. Expect roughly $9–20/mo at 500–2,000 subs plus the add-on; verify in
  their pricing calculator (the model changed recently and third-party price pages
  are stale).
- Markdown-native, minimal branding, trivial CSV export — lowest lock-in of the field.

Why not the others (2026 state): **MailerLite** cut its free tier to 250 subs in
June 2026 and gates RSS campaigns behind its ~$25/mo plan. **EmailOctopus** has the
biggest free tier (2,500 subs) but no native RSS-to-email at all. **Kit** gives
10,000 free subs but RSS sends require the ~$33+/mo plan. **beehiiv** gates
RSS-to-send at ~$96/mo. **Substack** has no ongoing RSS automation (its RSS import
is one-time migration only) and carries the heaviest branding/lock-in.

**Substack as a mirror** (separate from the email backbone): fiction discovery there
is weak — its recommendation culture favors nonfiction essays — and it can't set
canonical URLs to our site. If used at all: post first-arc teasers/excerpts ending
with a link to continue on the canonical site, and treat Notes/recommendations as
marketing. Optional, not foundational.

### Plumbing (one-time setup)

1. ~~Re-enable RSS / set the real baseURL~~ — **done** (July 2026): baseURL is
   `https://appliedyarns.com/`, and the feed is live and scoped to dispatches at
   `/vvell/dispatches/index.xml`.
2. ~~Scope a feed to dispatches~~ — **done**, same change.
3. Connect RSS-to-email so each new dispatch triggers (or drafts) a weekly send.
   *(Site side done — pending the Buttondown account, below.)*
4. ~~Embed the signup form~~ — **done**: end of every dispatch, the story
   landing page, and `/vvell/start-here/`.
5. Double opt-in on; keep the form to a single email field. *(Form is a single
   email field; double opt-in is a Buttondown account setting.)*

### What subscribers receive

- **Weekly**: the new dispatch — its `summary` line (the ≤120-char help-bar text is a
  ready-made teaser), a short excerpt, and the link. Nothing else; respect the inbox.
- **Occasional** (monthly at most): a lore roundup — new bestiary/peoples/lake entries
  since the last one.
- **Milestones**: arc completions, the free EPUB compilations, the eventual finale.

### Growing the list

- Every promotion channel (below) points at the **start-here page**, and the
  start-here page pitches email. One funnel, one URL.
- **Lead magnet at dispatch ~25**: compile the first arc as a free EPUB, ideally
  paired with a small bonus side story (author-community consensus: tie-in fiction
  is the strongest fiction magnet because it self-selects for people who want more
  of *this* world). Offer it on the signup form ("catch up in one file") and on
  itch.io with the email pitch inside the book.
- **End-of-dispatch placement matters most**: the moment of highest intent is right
  after finishing a chapter — that's where the form earns its keep. The dedicated
  `/subscribe` landing page is what gets linked from bios, promos, and swaps.
- Mirror-platform author notes (Royal Road etc.) mention the email list where rules
  allow.
- Track signups/week and open rate; that's the scoreboard for the whole strategy.

## Passive (build once, works forever)

1. **RSS + email plumbing** — see above. First priority.
2. **Meta/social surface**: Open Graph + Twitter-card tags driven by each entry's
   `summary` frontmatter, plus a distinctive OG image in the FF9 window style so
   shared links look like nothing else on a timeline. Sitemap and canonical URLs.
3. **A strong start-here page**: one-paragraph hook for a cold visitor, what a
   dispatch is, the cadence, Begin button, subscribe links. Every promo points here.
4. **Lore pages as long-tail surface**: bestiary/peoples/lake entries are
   self-contained artifacts people can link in worldbuilding threads with no story
   context. Keep them individually linkable; 100 weeks of these compounds.
5. **Lightweight analytics** (GoatCounter or Plausible) so channel decisions are
   informed, not guessed.

## Active (recurring effort)

Ranked by expected return for Vvell specifically (July 2026 research — a literary,
weekly, author-hosted serial, *not* LitRPG):

1. **The indie-web launch of the site itself** — one coordinated push: "Show HN: I
   built my fantasy serial's website as a Final Fantasy IX game menu" (framed as
   web-craft, not book promo), r/InternetIsBeautiful (their rules bar sign-up-gated
   content — keep the email pitch unobtrusive), the 32-Bit Cafe community, and
   joining a writer/retro webring (e.g., the Neocities Writer Webring — costs a
   footer widget). These audiences reward hand-built sites, click through to *your*
   domain, and use RSS/email natively. Do it once the site is polished and there's a
   real archive (~15–20 dispatches). Highest ceiling of any channel.
2. **Substack companion newsletter** — the healthiest literary-serial ecosystem in
   2026 (post-Vella, post-Wattpad migration; the Fictionistas community, ~4,500
   members, is the hub). Use it as a *discovery surface*, not the email backbone:
   excerpts/announcements ending with a link to continue on the canonical site, plus
   Notes and newsletter recommendations. Subscribers are CSV-exportable, so it can
   merge into the Buttondown list later. Caveat: its algorithm still favors
   nonfiction; steady compounding, not spikes.
3. **TopWebFiction + the web-serial Discords.** Web Fiction Guide is dead;
   TopWebFiction lives on with modest but *perfectly targeted* traffic — its readers
   happily read author-hosted serials. Catch: new listings now require an invite
   from an author already listed, so this routes through relationship-building in
   the r/WebFiction and Royal Road Discords — which is also where review swaps and
   shoutout trades happen. Start participating early; the invite and swaps pay off
   around dispatch 20–30.
4. **Weekly ritual (≈15 min, same day as publish)**: post the dispatch's summary
   line + an evocative image to Bluesky (#FantasyLit/#SpecFic feeds — the active
   writer graph in 2026) and Tumblr (lore fragments and worldbuilding posts that
   can be reblogged, not bare links). For lore entries, r/worldbuilding works when
   posted with effort and context (maps/diagrams of the lake + meaty comment), never
   as a bare chapter link.
5. **Royal Road mirror + itch.io EPUBs** — demoted from headline move to long-tail
   play: RR's algorithm heavily favors LitRPG/progression at rapid cadence, so a
   literary weekly serial should expect modest returns. Still worth mirroring (a few
   weeks behind, support-link and author notes pointing home) for search long-tail,
   "similar fictions" navigation, and legitimacy. Skip Scribble Hub unless it's
   zero marginal effort. itch.io has a real Books section, welcomes free EPUBs, and
   its game-adjacent audience is a natural fit for the FF9 framing — treat it as a
   permanent free sampler shelf, not a firehose.
6. **The endgame**: a *finished* 100-part serial is rare. "Completed" status on
   mirror platforms is itself a discovery boost; pair it with the full compilation
   and a candid retrospective on the freewrite→canon writing process (already
   disclosed on the About page), which is its own shareable story.

**Skip entirely** (2026 state): Wattpad (in visible decline, discovery dead for new
work), Tapas (monetized-episode comics culture, discourages external links), Inkitt
(rights hazard, funnels into its own app), Ream (monetization tool, not discovery),
and AO3 for original work (promo-linked origfic risks deletion under their ToS).

## Paid budget (~$250 total)

Principles: spend nothing before the email plumbing and start-here page exist — paid
clicks onto a site with no capture are wasted. Buy **email signups**, not views;
judge every channel by cost per subscriber. Prerequisite for most of this: the free
EPUB compilation of the first arc.

Researched allocation (July 2026):

| $ | Channel | Why |
|---|---|---|
| $20 | **BookFunnel** (annual plan) | Hosts the free EPUB behind an email-signup page; unlocks genre-matched group promos (free once subscribed). Infrastructure every other dollar flows through. |
| $100 | **Meta ads** ($5/day × 20 days) | The only channel that optimizes directly for signups: traffic/lead objective → signup landing page, creative built on the FF9-menu visual (a genuine pattern-interrupt in feeds). Realistic: ~70–250 signups at $0.30–$1.50 each. Iterate creative weekly. |
| $55 | **The Fussy Librarian** fantasy free-ebook promo | One of the few promo services that accepts free ebooks via BookFunnel/author-site links (no retailer required). One-day burst of downloads-for-emails. |
| $35–50 | **Tumblr Blaze** (a $10 test, then $25) | Buys impressions, not clicks — works when the post itself is shareable. An image/GIF post of the FF9 interface tagged final fantasy / web fiction is close to ideal Tumblr material; goal is reblogs and ambient discovery. |
| $25–40 | **Reserve** | Double down on whichever of the above produced the cheapest signups, or one direct classified (~$20–75) in a small SFF newsletter found via Paved (free to browse). |

**Deliberately skipped:** Reddit ads (excellent targeting but the practical minimum
to exit the learning phase is ~$1,000+); Royal Road's ad program (extraordinarily
cheap CPMs, but it rejects ads for off-site serials as "competing platforms" —
mirror organically instead); Passionfroot ($199/mo advertiser fee) and the beehiiv
ad network (~$15k minimums); Book Barbarian (requires Amazon listing).

Sequencing: this budget waits until Phase 2 — after the EPUB exists and the funnel
(landing page → signup → weekly email) is proven on organic traffic.

## Phasing

| Phase | When | Focus |
|---|---|---|
| 0 | now → dispatch 10 | RSS/baseURL/OG fixes, Buttondown live with end-of-dispatch forms, start-here page, analytics. Publish quietly, build a 3–4 dispatch buffer. Start lurking/participating in web-serial Discords and 32-Bit Cafe. No promotion. |
| 1 | dispatch 10–20 | Begin the weekly Bluesky/Tumblr ritual and Substack companion posts; start the Royal Road mirror; join a webring. Around 15–20 dispatches, when the site is polished: the coordinated indie-web launch (Show HN + r/InternetIsBeautiful + 32-Bit Cafe). |
| 2 | dispatch 20–50 | Steady rhythm; TopWebFiction invite + shoutout swaps (relationships from Phase 0 mature here); first EPUB + bonus story on BookFunnel/itch.io; then the ~$250 paid plan (Meta ads, Fussy Librarian, Blaze tests) against the proven funnel. |
| 3 | dispatch 50–100 | Second compilation; scale whichever paid channel produced the cheapest subscribers; completed-work push at the finale. |

## The traditional-publishing option

Decision: **don't query now; keep the serial as the engine.** Most trad publishers
treat free online publication as exercised first rights, and querying takes 1–2
years at long odds — halting the serial to pursue it forfeits the compounding
audience. The modern path runs the other way: the serial builds the audience, and
the audience becomes the pitch (Dungeon Crawler Carl, Beware of Chicken, and Mother
of Learning all got deals *because* of their web readership; Podium/Aethon-type
publishers scout successful serials). Two live options, neither of which changes the
plan above:

- At/after dispatch 100, shop the *compiled* work with a demonstrated readership —
  a finished 100-part serial plus an email list is itself the query letter.
- If trad publishing becomes a genuine goal, query a *different* manuscript and use
  Vvell's readership as platform proof.

Note: the dispatch + lore-archive format isn't a conventional novel manuscript;
a trad version would be a restructuring project regardless.

## The meta-rule

At 1/week over two years, **consistency is the strategy**. Serials die from missed
weeks, not bad marketing. Keep the buffer (the freewrite inbox pipeline helps),
never break the schedule for a promotion task, and treat the weekly ritual as part
of publishing, not extra work.
