# Backlog

What is not built yet, with how to build it. Nothing here is committed to a schedule.

Why the built things are the way they are lives in [DECISIONS.md](DECISIONS.md). Exact values live in [REFERENCE.md](REFERENCE.md).

## Build order

| | Item | Size | Why here |
|---|---|---|---|
| 1 | [Elites as events](DECISIONS.md#d7-elites-are-events-not-speed-bumps) | — | **done** |
| 4 | [Potions](#potions) | S–M | Now judgeable: the Quillback has changed how damage arrives |
| 5 | [Damage over the run](#damage-over-the-run-not-only-in-total) | S | Small, and the instrument has already produced one wrong conclusion without it |
| 6 | [Arcane Missile's second missile](#arcane-missile-a-second-missile-at-rank-3) | XS | Was half a balance correction, and there is no longer a balance problem. Slot it in as filler |
| 7 | [Critical strikes](#critical-strikes) | S code, L balance | Deliberately late. The single change most likely to break a balance that currently works |
| 8 | [Biomes](#biomes) | XL | Largest, most splittable, least urgent — and it gives the boss somewhere to live if it slips |

Re-pin the baseline in `ENEMIES.md` after step 3.

Steps 2 and 3 each add things to draw rather than things to compute. Drawing is about 70% of a frame already, so each is a point to re-measure.

---

## The mega boss — built

Shipped as **Bramblewrath**: arrives at 28:00, killing it is the win, enrage from 30:00 replaces the clock. The heart-core, the root surge and the thorn nova are all in. See `ENEMIES.md` for the fight and [D45](DECISIONS.md#d45-bramblewrath-and-the-systems-that-had-to-be-told-about-it) for why each number is what it is.

### Open on Bramblewrath

Reported from play, and each checked against the code rather than taken on trust.

**1. He gets stuck on trees and rocks.** Confirmed: the boss runs through the same `collide(e, e.r*.8)` as every other enemy, which at r=72 is a 58px body shouldering through a forest. Measured walking him across open ground toward a target 600px away, he **moved less than 0.2px in 83% of frames** — he spends most of the fight wedged rather than walking.

A colossus made of roots should not be stopped by a sapling. The cheap fix is to skip the collision for `e.boss`, the way crowd control already is. The better one is to let him flatten what he walks through: the obstacle tables are generated from a deterministic hash (`hr`, `OC`, `HC`), so removing one permanently needs a per-chunk exception set rather than a mutation — worth scoping before choosing, because "walks through trees" and "smashes trees" look identical in code and completely different on screen.

**2. Enrage is weaker than not being enraged, and the cause is the core.** The cadence line reads `e.cw = BOSS.coreEvery/(1+E*.25)`, so enrage makes the heart-core open *more often* — and the core is where the player deals triple damage. Measured over two-minute windows:

| | core uptime | surges | speed |
|---|---|---|---|
| E≈0 (30:00) | 26.8% | 22 | 71 |
| E≈1.6 (32:00) | 29.0% | 29 | 80 |
| E=3 (37:30) | **35.1%** | 44 | 95 |

Enrage hands the player **a third more of their biggest damage multiplier**. Everything else does scale — surges double, speed rises 34% — but it is being paid for with the one thing that matters most. The core cadence should hold constant under enrage, or lengthen; it must not shorten.

**3. Enrage also ramps far too slowly to be felt.** `enr()` is `(t-1800)/150` clamped at 3, so full enrage lands at **37:30 — seven and a half minutes after it begins**. Across the two minutes a player is likely to actually experience, it only reaches 0.8. Whatever enrage does, most of it currently happens long after anyone is still alive. The ramp wants to be minutes, not a quarter of an hour, and speed is the right thing to put at the front of it.

**4. He needs a projectile.** Three attacks are all positional — ground circles, contact, and a nova that only fires if you come close. A player who kites at range and ignores the core is under no pressure at all. A thrown root or a spray of thorn shards reusing the Quillback's arrow list (`G.ab`) would cover that gap, and it is the one attack that reaches someone playing him safely.

Also still open: a dedicated boss sting or music, a death animation worth the build-up, and whether killing him should offer a final upgrade.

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

## Immolation scales with the enemy, and is swallowing the run

From the first Impossible playtest, 13:06, measured by the statistics panel:

| | share |
|---|---|
| Fireball + Immolation | **71%** |
| Chain Lightning + Thunderhead | 16% |
| Eviscerate | 12% |
| Frost Cone | 1% |
| Arcane Missile | 1% |

The cause is mechanical, not a bad constant. Immolation burns **4% of current health every 0.5s**, which is a fraction of the *enemy's* health rather than a function of the player's damage. Enemy health scales ×5 over a run and ×1.6 again on Impossible, so Immolation's absolute output grows with the enemies while every other spell stays flat. By minute 13 it is the only damage source that kept pace.

Percentage damage is a legitimate tool — it stops big enemies becoming sponges — but at 71% it is crowding out six other spells.

**Proposed fix: cap each burn tick** at a few multiples of the fireball's own hit damage. That keeps it strong against a troll and stops it eclipsing everything by minute ten. Reducing 4% to 2% only halves the problem and delays it.

One run, so treat the number as a signal rather than a verdict — but the mechanism is clear enough to act on, and the per-spell counters exist now to check the fix.

## Impossible is not harder than Hard, and the reason is a coupling

**Resolved as far as measurement can take it; the remaining fix is the archer.**

Two levers were built, verified mechanically, and changed nothing. Spawning in packs aimed at the player's heading put 56.3% of arrivals ahead of them against 23.4%, rate-neutral, with 48.6% still ahead on contact against a 31.8% chance baseline — and survival did not move, so it was reverted ([D32](DECISIONS.md#d32-spawn-placement-cannot-make-impossible-harder)). A 0.45s invulnerability window produced 43 hits against 34 in sustained contact and also did not move survival, because a run ends in 4–7 hits and the window only governs the last second or two of it; kept anyway, as it is correct on its own terms ([D33](DECISIONS.md#d33-a-shorter-invulnerability-window-is-real-and-still-invisible)). Impossible's health came down 1.6 → 1.35 at the same time, on tedium grounds rather than difficulty ([D34](DECISIONS.md#d34-impossibles-health-multiplier-bought-tedium-not-difficulty)).

**The cause is that the player's clear rate rises with the spawn rate.** At 12:00 Impossible spawns 8.6/s and kills 7.2/s, against Hard's 7.5/s and 6.3/s: net accumulation 1.4/s against 1.2/s. More enemies means more bodies inside the same area damage, so scaling the horde — in amount, in placement, or in health — feeds the thing that removes it. Damage ×1.35 escapes the coupling but multiplies a hit that lands 4–7 times a run.

**Built: the Quillback.** It stands at 300px, outside Frost Cone's 195 and Thorn Wreath's 207, and is the one enemy that does not feed the clear rate. What it does to difficulty is unresolved and may not be resolvable with a bot — see [D38](DECISIONS.md#d38-the-quillback-and-why-a-capped-enemy-needs-its-own-budget). Note also that the premise of this whole section was wrong: the harness was comparing Hard with itself ([D37](DECISIONS.md#d37-the-harness-forced-hard-and-four-entries-were-built-on-it)). Impossible is 25–33% shorter than Hard and always was.

Also worth testing once it exists: giving ordinary Impossible enemies a low chance of the Warder affix, which suppresses clear rate directly rather than adding bodies.

## Also superseded: is Impossible actually harder than Hard?

That same run reached **13:06 on Impossible**, against a best of **10:50 on Hard**. Different sessions and a better-practised player, so it is not a controlled comparison — but it points the same way as [D5](DECISIONS.md#d5-nothing-may-outrun-a-moving-player--the-158-speed-cap): the speed cap took more from Impossible than from any other tier, because it was the only one with a speed multiplier.

If Impossible is not meaningfully harder, the levers left are density and health, not speed.

## Not pursued

**Spell sound effects** — see [D19](DECISIONS.md#d19-no-sound-effects-on-anything-with-a-cast-timer). Browser audio is the wrong medium for short percussive effects fired once a second. Revisit if the game moves off the web.

## Done

Custom keybinds · background music · skill-bar flyouts · the 30-minute finish line · run statistics · developer mode · elites as events · the dire wolf lunge and speed cap · percentage Armor · the glossary.

The reasoning for each is in [DECISIONS.md](DECISIONS.md).
