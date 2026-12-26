# Backlog

What is not built yet, with how to build it. Nothing here is committed to a schedule, and nothing here is finished: when an item is built, its reasoning goes to [DECISIONS.md](DECISIONS.md) and it leaves this file. Exact values live in [REFERENCE.md](REFERENCE.md).

## Build order

| | Item | Size | Why here |
|---|---|---|---|
| 1 | [Damage over the run](#damage-over-the-run-not-only-in-total) | S | Small, and the instrument has already produced one wrong conclusion without it |
| 2 | [Immolation's burn cap](#immolations-burn-cap) | XS | Only if the per-minute data shows its crowd share crowding out the others |
| 3 | [Biomes](#biomes) | XL | Largest, most splittable, least urgent |

Anything that adds things to **draw** is a point to re-measure: drawing is about 70% of a frame already. Biomes above all.

---

## Bramblewrath: still open

A dedicated boss sting or music, a death animation worth the build-up, whether killing him should offer a final upgrade, and whether the wreckage he leaves should be useful to the player rather than only cosmetic — cover is now a resource that runs down, and nothing yet plays off that.

## More potions

Three kinds are built ([D86](DECISIONS.md#d86-potions)). If they land well, the next questions are a fourth kind (a speed or damage surge was the obvious candidate), a potion dropped by an elite rather than found lying about, and a second held slot, which the one-at-a-time rule was chosen to avoid. Nothing about how often they spawn or how much they heal has been measured over a real run yet; the number to watch is total health banked, which with one slot and 25% is at most a quarter of a bar in reserve.

---

## Damage over the run, not only in total

Run details reports what each spell dealt across a whole run, which hides *when*, and totals alone have already led to a wrong conclusion ([D28](DECISIONS.md#d28-totals-hide-timing-and-that-produced-a-wrong-conclusion)).

Split the per-spell counters by time, by minute or in thirds, and show the shape: a small stacked bar per segment, or a sparkline beside each spell. The counters exist; this is a bucket index on the existing increment plus some drawing.

Worth doing before any balance change that depends on reading those numbers.

**Partly answered:** the run export ([D77](DECISIONS.md#d77-the-run-as-a-string)) samples cumulative damage per spell every 30 s, so the *data* now exists, and can be read from the string. What is still not built is showing it in the game (the stacked bar or sparkline).

---

## The Paladin: what is left

He is playable ([D123](DECISIONS.md#d123-the-paladin-is-playable)); the concept is [D122](DECISIONS.md#d122-the-paladin-is-agreed-as-a-concept). Open:

- **A bot that stays in the crowd.** The headless bot kites, which is the wrong play for him, so no bot number describes him yet. Every Paladin figure so far is the single-target dummy and scripted fights that only prove nothing breaks.
- **Greet the Dawn's 75%.** Raised from 50% after the first playtest (D125); whether it holds late in a run is still open. One number (`DWDR`).
- **Ranged foes.** Charge and Aegis Hurl are his whole answer to Quillbacks; if that is not enough, this is where he will feel weak.
- **Too tanky, or not enough.** Consecration's reduction, the ward, Hallowed Ground and the heals stack. The slow speed and the short reach are meant to be the price; play will say.
- **Radiance from every heal.** Only his own abilities' healing overflows into ward; Regeneration, Vitality and potions fill health only. Worth deciding on purpose.
- **Card wording.** *Arcane Power* and *Quick Cast* still speak of spells; the actives' cards name their default key, as the Ranger's do, so a rebound key reads wrong.

---

## More classes

The tags and the class table exist ([D97](DECISIONS.md#d97-classes-and-tags)); the Paladin is playable ([D123](DECISIONS.md#d123-the-paladin-is-playable)); the Ranger is drawn ([D101](DECISIONS.md#d101-the-ranger-is-drawn-and-is-a-class)) and finished with six spells ([D108](DECISIONS.md#d108-the-ranger-is-finished), [D109](DECISIONS.md#d109-spikes)); the Empty Class cannot be played. What it would take, found while tagging:
- **Ranger passives and artifacts.** The Ranger uses every shared passive and artifact. A Ranger-only passive (more reach for Charged Shot, say) or artifact has not been designed.
- **A first-pick pool.** The opening choice offers only damage spells (`DMGSP`) and the class's own tagged spells. A class with no damage spell tagged to it would be offered an empty first screen, so each class needs at least one.
- **Art and text per class.** The Elementalist and the Ranger are drawn (`drawChar` picks by class); the Paladin is drawn too (D123); a fourth class needs its own drawing, and the Empty Class still shows a question mark.
- **Fork text and artwork per class.** Forks follow their spell's tag, so a shared spell offers the same forks to every class.
- **Wording.** *Arcane Power* and *Quick Cast* speak of spells.
- **The dev panel and the documents** list every upgrade, whatever the class.

## Biomes

One grassy forest is the whole world. The terrain generates in chunks from a deterministic hash (`hr(i,j,k)`, cached in `OC`, collision circles in `HC`), so a biome is mostly a palette and a different scatter.

**Reached as a patchwork of large regions**, not chosen at the start and not concentric bands. Chosen at the start makes it a skin. Concentric bands sound tidy but fail in play: the player kites in whatever direction is safe, not steadily outward.

Take a coarse cell — `floor(x/4000)`, `floor(y/4000)` — and pick the biome from a hash of it. A region is about four screens across, so crossing one is an event that happens naturally over a long run.

**One property makes this much cheaper than it looks.** `OC` is keyed on `(i,j)` and the scatter is a pure function of `(i,j)`. If the biome is also a pure function of position, the scatter stays deterministic and the cache key does not change at all.

The boundary needs care: a straight line between grass and snow exposes the grid. Perturb the cell edge with the existing hash, blend the ground colour across ~300px, hard-switch the scatter.

| Biome | Ground | Scatter | Foes | Hazard |
|---|---|---|---|---|
| Thornfall Grove | as today | as today | as today | — |
| The Mire | dark green-brown | dense logs, short sight lines | slimes, hobgoblins up | bog patches that slow |
| The Ashlands | grey-black | no cover at all | wolves, orcs up | telegraphed ember eruptions |
| Hoarfrost | pale blue-white | sparse rock | everything slightly faster | slippery movement |

The bog slow is the gravity-well field code; the ember eruption is the boss's meteor telegraph. Both reuse, not new systems.

**Split it.** Phase one is palette, scatter and enemy weighting — visible immediately, no new mechanics. Phase two is the four hazards, each its own small system. Phase one alone would already change how the game looks over a long run.

---

## Immolation's burn cap

Only if the per-spell statistics and the per-minute breakdown (item 2) show Immolation's crowd share crowding out the other spells; against a single target it is already the weakest of three builds ([D44](DECISIONS.md#d44-immolation-is-a-crowd-tool-not-a-boss-tool)).

Cap each burn tick at a few multiples of the fireball's own hit damage, rather than cutting 4% to 2%, which only halves the effect and delays it. Nothing should be changed before the per-minute data exists.

## Warders on ordinary Impossible enemies

If Impossible ever needs more: give ordinary Impossible enemies a low chance of the Warder affix, which suppresses clear rate directly rather than adding bodies. Any lever that adds bodies is damped by the player's clear rate, which rises with the spawn rate ([D37](DECISIONS.md#d37-the-harness-forced-hard-and-four-entries-were-built-on-it)).

## Root shards that actually threaten a kiting player

The binding constraint is flight time, not survival ([D57](DECISIONS.md#d57-the-root-shards-draw-correctly-and-are-invisible-anyway), [D59](DECISIONS.md#d59-widening-the-smash-radius-would-deliver-more-shards-and-barely-more-threat)).

Untested options, in rough order of how much they change:

- **Faster again.** Done once: `shardSpd` went 300 to 400 ([D60](DECISIONS.md#d60-the-shards-were-too-slow-to-hit-anyone-and-400-is-the-whole-fix)). Anything past that is a second step, and D60 says why 400 was chosen.
- **Lead the target.** Aim where the player will be, not where they are. The Quillback deliberately does *not* do this ([D38](DECISIONS.md#d38-the-quillback-and-why-a-capped-enemy-needs-its-own-budget)), so giving it to the boss alone would make him feel distinctly smarter than the horde — which is arguably the point of a boss.
- **Spawn them clear of his body.** Still `e.r * 0.8`, inside his own silhouette. Pushing to 1.3 would let them read as leaving him.
- **A throw telegraph.** He has none; every other attack of his does.

Visibility is a separate axis from delivery and may not need solving if delivery improves — a shard that arrives is a shard you noticed.

## More shrines

The shrine system is a table (`SHR`) and one `shA` card, so a new kind is a row and an effect. All follow the same shape: a boon now, a curse for the run, and a refuse card.

- **Shrine of Haste:** +15% speed and casting; foes move 10% faster. Probably wants the 158 cap's interaction measured first, since enemy speed is capped and the curse would be absorbed on pinned tiers.
- **Shrine of Glass:** a large damage bonus; your maximum health is cut. Overlaps Crystal Edge, which may be reason enough not to.
- **Shrine of Plenty:** gems pay double; the horde spawns 20% faster. The cleanest trade, and a good first one to add.
- **Shrine of Ascension** is built ([D94](DECISIONS.md#d94-the-shrine-of-ascension)); see `SPELLS.md`.
- **A curse that eases.** A curse for the whole run is harsh late; one that fades after a boss kill or after N minutes would let shrines be offered more often.
- **A glossary entry for shrines**, now that there are three. The minimap carries no shrine name.
- **Twin Paths and Mirror Image** may need the restriction noted in `SPELLS.md` once a sweep is run.

## Timeline extras

Extras on the built timeline ([D70](DECISIONS.md#d70-the-end-screen-timeline)):

- Mark each rank of a spell, not only the first, as small ticks on the stem.
- Keep the timeline with the run record so the best-runs table can open any past run's story.

## A thorn patch under the player

*Not built. Recorded on request; no code for it exists.*

Bramblewrath would occasionally spawn a patch of thorns under the player that slows them for a while. It answers a measured weakness of the fight: a kiting player is almost never in contact, so the boss's close-range threats (the surge, the nova) are easy to stay out of; a slow takes away the one thing kiting relies on, speed, without adding damage.

Open questions before anyone builds it:

- **Where it lands.** *Under* the player is unavoidable unless it is telegraphed like the root surge (a growing circle for `BOSS.bloom`), in which case it is dodgeable and the slow only punishes standing still. Without a telegraph it is a tax you cannot play around.
- **How much slow.** Enemies are capped at 158 against the player's 170 (D5); a slow of 30-40% makes the boss catchable for a few seconds. Needs the D58 orbiting bot to measure how much contact damage it actually adds.
- **Interaction with Blink.** Blink is the escape; a patch that also roots would delete it, so slow only.
- **Whether the faster boss (D68) makes it unnecessary.** Try that first and see how kiting feels.

## From a friend's playtest (D130 to D134)

A friend played about 25 minutes on Easy and sent six points. Three became changes (card text, Charged Shot, Soul Harvest) and one a feature (the artifact chest); these are the two that did not, and the two ideas that came out of the others.

### A rank-5 milestone for every passive

**The point.** Only Marked for Death and Radiant Ward have anything to work toward. A plain passive such as Swift Boots (+8% speed) just compounds, so there is no reason to want rank 5 of it.

**Decision (D134).** Milestones, not forks: at rank 5 each passive gains one small extra effect, a line of code rather than a pair of new paths with their own cards, statistics and tests. **The effects themselves are not decided**; the owner does not have them yet. Nothing is to be built until they are chosen.

**Constraints already known.** The passives that cap (Regeneration, Marked for Death and Radiant Ward at 5, Armor and Quick Cast at 12) already have a ceiling, so the milestone is natural there; those that compound without a cap (Arcane Power, Swift Boots, Gem Magnet, Vitality) would need a rank to fix the milestone to (5, probably). The card for rank 5 must say what the milestone is, as D130 now requires of every card. Forks on a few passives (Armor, Arcane Power) stay a later option.

### Something new to face after minute 6

**The point.** Every enemy tier is in play by 6:15 (the Troll, `TIERS`) and enemy health stops growing at 20:00. Between those and Bramblewrath at 28:00, only counts and elites change. He played Easy, which is the softest tier (health ×0.8, contact damage ×0.8, an elite every 150 s), so part of "I felt invincible" is the tier; his first thing to try is Hard.

**The option kept open (D134).** One or two new threats late in the run, for example a fast flanker and a ranged group, at about minutes 12 and 20, or an alternative to the plain growth of numbers. It is expensive: new art, new stats in `ENEMIES.md`, a budget like the Quillback's (D38) and balance measurements on all four classes. Not now; decide after the Hard-tier feedback.

### Charged Shot stacking

**The idea.** Hold the key to stack up to five charged shots and release them together. Not built: D131's two-bolt shot is its cheap form. Revisit if Charged Shot still feels weak once the pierce and the second bolt have been played.

### The chime
`assets/chime.mp3` is waiting on the owner's free-to-use find. See D133 for the three lines that switch it on.

