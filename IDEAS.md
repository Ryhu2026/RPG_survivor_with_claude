# Backlog

What is not built yet, with how to build it. Nothing here is committed to a schedule.

Why the built things are the way they are lives in [DECISIONS.md](DECISIONS.md). Exact values live in [REFERENCE.md](REFERENCE.md).

## Build order

| | Item | Size | Why here |
|---|---|---|---|
| 1 | [Potions](#potions) | S–M | Now judgeable: the Quillback changed how damage arrives |
| 2 | [Damage over the run](#damage-over-the-run-not-only-in-total) | S | Small, and the instrument has already produced one wrong conclusion without it |
| 3 | [Arcane Missile's second missile](#arcane-missile-a-second-missile-at-rank-3) | XS | Was half a balance correction, and there is no longer a balance problem. Slot it in as filler |
| 4 | [Immolation's burn cap](#immolation-is-a-crowd-tool-and-may-still-need-a-cap) | XS | Only a crowd question now, and a smaller one than it looked |
| 5 | [Critical strikes](#critical-strikes) | S code, L balance | Deliberately late. The single change most likely to break a balance that currently works |
| 6 | [Biomes](#biomes) | XL | Largest, most splittable, least urgent |

Everything that was ahead of these — elites as events, the Quillback, Bramblewrath — is built. The two largest remaining items add things to **draw** rather than things to compute, and drawing is about 70% of a frame already, so each is a point to re-measure.
---

## The mega boss — built

Shipped as **Bramblewrath**: arrives at 28:00, killing it is the win, enrage from 29:00, full fury at 30:00, replaces the clock. The heart-core, the root surge and the thorn nova are all in. See `ENEMIES.md` for the fight and [D45](DECISIONS.md#d45-bramblewrath-and-the-systems-that-had-to-be-told-about-it) for why each number is what it is.

### Open on Bramblewrath

The four reported after the first playtest are all done: he flattens trees instead of getting stuck ([D48](DECISIONS.md#d48-bramblewrath-flattens-the-forest)), enrage no longer opens his core more often and reaches full strength at 32:30 instead of 37:30 ([D47](DECISIONS.md#d47-enrage-was-making-the-boss-easier)), and he throws root shards at anyone kiting him.

Still open: a dedicated boss sting or music, a death animation worth the build-up, whether killing him should offer a final upgrade, and whether the wreckage he leaves should be useful to the player rather than only cosmetic — cover is now a resource that runs down, and nothing yet plays off that.
## Potions

A consumable that restores health on demand. The artifact charges (`p.hv`, `p.ev`) are already exactly this pattern: a counter, an entry in `CHG`, a rebindable key in `BINDS`, a readiness pip under the player.

**Not from chests.** A chest always giving an upgrade is a known good reward, and diluting it makes chests worse rather than potions better. Potions get their own world pickup — a small flask that spawns like a chest but more often and without ceremony. Reuses the `G.ch` machinery: a `G.po` array, a timer around 55s, the same obstacle-free placement, a minimap dot in another colour. No direction arrow, so chests keep that signal.

- Stack of **2**, not 3
- Heals **30% of maximum health**, not a flat amount, so it keeps value as Vitality raises the pool
- Default key `R`

It does not undercut the healing passives: Regeneration is sustain between fights, a potion is burst for the moment you are about to die. Vitality raising the pool makes a percentage potion *better*.

The number to watch in playtesting is total banked health — two potions at 30% is 60% of a bar held in reserve, on top of Second Heart. That is why the stack is 2.

---

## Damage over the run, not only in total

Run details reports what each spell dealt across a whole run, which hides *when*. That already produced one wrong conclusion — see [D28](DECISIONS.md#d28-totals-hide-timing-and-that-produced-a-wrong-conclusion).

Split the per-spell counters by time, by minute or in thirds, and show the shape: a small stacked bar per segment, or a sparkline beside each spell. The counters exist; this is a bucket index on the existing increment plus some drawing.

Worth doing before any balance change that depends on reading those numbers.

---

## Arcane Missile: a second missile at rank 3

It fires one missile at every rank and Barrage takes it to three. A second missile at rank 3 makes the spell visibly change before rank 5, and Barrage goes to five.

| | Missiles | Per missile | Total |
|---|---|---|---|
| Rank 1–2 | 1 | 100% | 1.00× |
| Rank 3–4 | 2 | 75% | 1.50× |
| **Barrage** | 5 | 62% | 3.10× |
| **Lance** | 1 | 130%, pierces 4 | up to 5.2× |

Two missiles at 75% is a 50% increase rather than the 100% that full-strength pairs would give — a real upgrade that does not spike.

Barrage at 62% lands on 3.10× against today's 3.00×. Better to start level with today and raise it on measurement than ship a 25% buff by accident. Lance at 130% looks weak beside that until the piercing counts; whether it is enough is what the per-spell statistics can answer.

Barrage currently targets the three sturdiest separately — extend to five.

---

## Critical strikes

Two Rare passives: one raising chance, one raising damage.

```js
crit: ['Keen Edge',  '+5% critical chance',  '🎯']
cdmg: ['Deep Cuts',  '+25% critical damage', '🗡️']
```

Base 0% chance, 150% damage. Chance caps at **60%** so no build reaches certainty, which would flatten the variance the stat exists to create. Damage is uncapped.

The roll goes in `hurt`. Damage-over-time ticks roll individually, which follows from [D15](DECISIONS.md#d15-critical-strikes-will-use-a-flat-chance-across-every-spell).

The multiplier on all damage is `1.2^(Arcane Power) × (1 + chance × (critDamage − 1))`:

| Keen Edge | Deep Cuts | Crit multiplier |
|---|---|---|
| 5 (25%) | 3 (225%) | ×1.31 |
| 8 (40%) | 4 (250%) | ×1.60 |
| 12 (capped) | 6 (300%) | ×2.20 |

The bottom row needs eighteen Rare picks and will not happen. The realistic range is ×1.3 to ×1.6.

**No floating damage numbers.** At ten ticks a second from Thorn Wreath they are unreadable noise. A crit gets a longer, whiter flash and a small expanding ring.

---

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

## Immolation is a crowd tool, and may still need a cap

A first Impossible playtest put Immolation at **71% of a run's damage**, and the conclusion drawn — that percentage damage scales with enemy health while everything else stays flat — was half right.

Measured properly afterwards ([D44](DECISIONS.md#d44-immolation-is-a-crowd-tool-not-a-boss-tool)), against a single large target Immolation is the **weakest** of three builds: ~2,420 damage per second against Meteor Strike's ~3,600. A percentage of *current* health shrinks as the pool does, so the burn decays. The 71% came from a horde, where 4% applies to sixty enemies at once, and from the player having held it since minute three.

So it is crowd-dominant and single-target-weak, which is a coherent identity and arguably a good one. **What is left is a narrower question:** does its crowd share still crowd out the other spells? The per-spell statistics and the per-minute breakdown (item 2) can answer it where one run's totals could not.

**If a cap is still wanted**, cap each burn tick at a few multiples of the fireball's own hit damage rather than cutting 4% to 2%, which only halves the effect and delays it. Nothing should be changed before the per-minute data exists; see also [D28](DECISIONS.md#d28-totals-hide-timing-and-that-produced-a-wrong-conclusion).
## Impossible: settled, and a warning about the instrument

**This section used to argue that Impossible was no harder than Hard. It was wrong, and the reason is worth keeping.**

The harness forced every run to Hard, so every "Hard versus Impossible" comparison was Hard against itself ([D37](DECISIONS.md#d37-the-harness-forced-hard-and-four-entries-were-built-on-it)). With it fixed, Impossible is **25–33% shorter than Hard at every drop-in point** and always was. Nothing needed fixing. Two levers were built and reverted chasing a problem that did not exist, and four decision entries were written on the strength of it.

What survives from that work and is still true:

- **The player's clear rate rises with the spawn rate.** At 12:00 Impossible spawns 8.6/s and kills 7.2/s against Hard's 7.5/s and 6.3/s — net accumulation 1.4/s against 1.2/s. More enemies means more bodies inside the same area damage, so scaling the horde feeds the thing that removes it. Any future difficulty lever should expect to be damped by this.
- **The Quillback escapes it**, which is why it was built: it holds at 300px, outside every aura, and does not feed the clear rate.

Still worth trying if Impossible ever needs more: giving ordinary Impossible enemies a low chance of the Warder affix, which suppresses clear rate directly rather than adding bodies.

## Not pursued

**Spell sound effects** — see [D19](DECISIONS.md#d19-no-sound-effects-on-anything-with-a-cast-timer). Browser audio is the wrong medium for short percussive effects fired once a second. Revisit if the game moves off the web.

## Done

Custom keybinds · background music · skill-bar flyouts · run statistics · developer mode · elites as events and their chests · the dire wolf lunge and speed cap · percentage Armor · the glossary · the Quillback · **Bramblewrath and the ending** · Crystal Edge · forks for all nine spells · Aegis Nova's rework · the mutation test.

The reasoning for each is in [DECISIONS.md](DECISIONS.md).

## Root shards that actually threaten a kiting player

[D57](DECISIONS.md#d57-the-root-shards-draw-correctly-and-are-invisible-anyway) found the attack half-swallowed by the forest and invisible; [D59](DECISIONS.md#d59-widening-the-smash-radius-would-deliver-more-shards-and-barely-more-threat) found that clearing the forest does not help, because 58% already arrive near the player and miss. The binding constraint is flight time, not survival.

Untested options, in rough order of how much they change:

- **Faster shards.** `shardSpd` 300 to 450-500 cuts a 350px flight from 1.17s to around 0.75s. Smallest change, no new behaviour, and it also makes them read as a threat rather than as drifting scenery.
- **Lead the target.** Aim where the player will be, not where they are. The Quillback deliberately does *not* do this ([D33](DECISIONS.md#d33-the-quillback)), so giving it to the boss alone would make him feel distinctly smarter than the horde — which is arguably the point of a boss.
- **Spawn them clear of his body.** Currently `e.r * 0.8`, inside his own silhouette. Pushing to 1.3 would let them read as leaving him.
- **A throw telegraph.** He has none; every other attack of his does.

Visibility is a separate axis from delivery and may not need solving if delivery improves — a shard that arrives is a shard you noticed.

## More shrines

The shrine system is a table (`SHR`) and one `shA` card, so a second kind is a row and an effect. All follow the same shape: a boon now, a curse for the run, and a refuse card.

- **Shrine of Haste:** +15% speed and casting; foes move 10% faster. Probably wants the 158 cap's interaction measured first, since enemy speed is capped and the curse would be absorbed on pinned tiers.
- **Shrine of Glass:** a large damage bonus; your maximum health is cut. Overlaps Crystal Edge, which may be reason enough not to.
- **Shrine of Plenty:** gems pay double; the horde spawns 20% faster. The cleanest trade, and a good first one to add.
- **A curse that eases.** A curse for the whole run is harsh late; one that fades after a boss kill or after N minutes would let shrines be offered more often.
- **Shrines on the minimap with their name**, and a glossary entry once there are several.
- **Twin Paths and Mirror Image** may need the restriction noted in `SPELLS.md` once a sweep is run.

## Critical hits

- Floating damage numbers with a bigger, gold one for a crit, so the 20% is felt.
- A crit sound, distinct from the hit.
- Passives or artifacts that raise the chance (the shrine sets a flat 20%).
- A crit-hungry artifact that gives something to the player who took the curse.

## Timeline extras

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
