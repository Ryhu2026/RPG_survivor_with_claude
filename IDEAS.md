# Backlog

What is not built yet, with how to build it. Nothing here is committed to a schedule.

Why the built things are the way they are lives in [DECISIONS.md](DECISIONS.md). Exact values live in [REFERENCE.md](REFERENCE.md).

## Build order

| | Item | Size | Why here |
|---|---|---|---|
| 1 | [Elites as events](DECISIONS.md#d7-elites-are-events-not-speed-bumps) | — | **done** |
| 3 | [The mega boss](#the-mega-boss) | L | The finish line exists and is hollow — the run stops at 30:00 with a trophy and no fight. Wants the elite affix machinery and enemy projectiles to exist first |
| 4 | [Potions](#potions) | S–M | Now judgeable: the Quillback has changed how damage arrives |
| 5 | [Damage over the run](#damage-over-the-run-not-only-in-total) | S | Small, and the instrument has already produced one wrong conclusion without it |
| 6 | [Arcane Missile's second missile](#arcane-missile-a-second-missile-at-rank-3) | XS | Was half a balance correction, and there is no longer a balance problem. Slot it in as filler |
| 7 | [Critical strikes](#critical-strikes) | S code, L balance | Deliberately late. The single change most likely to break a balance that currently works |
| 8 | [Biomes](#biomes) | XL | Largest, most splittable, least urgent — and it gives the boss somewhere to live if it slips |

Re-pin the baseline in `ENEMIES.md` after step 3.

Steps 2 and 3 each add things to draw rather than things to compute. Drawing is about 70% of a frame already, so each is a point to re-measure.

---

## The mega boss — Bramblewrath

A root-and-bramble colossus: a hunched mass of braided roots and thorn spurs, moss on its shoulders, antler-like branches, and a **heart-core of green light burning in its open chest**. The silhouette is the point — nothing else in the game is built from wood, and nothing else is that size.

**It spawns once, so the drawing budget is unusually generous.** The measured cost of detail is about 0.03ms per enemy for a fleshed-out body; at eighty on screen that was prohibitive, which is why the ordinary enemies stayed simple. One boss can carry twenty times a goblin's detail for roughly 0.6ms, about 4% of a frame. Layered roots, a pulsing core, moss, individually drawn thorns and a slow idle sway are all affordable here and nowhere else.

### How big it has to be, measured

The earlier sketch guessed 40,000 health. That was **four to five times too small** — it would have died in eleven seconds.

Single-target damage at 30:00, all spells at rank 5 with eight Arcane Power, against one parked target:

| Build | DPS | Kills 40,000 in |
|---|---|---|
| Meteor Strike | ~3,600 | 11s |
| Immolation | ~2,420 | 17s |
| Immolation + Crystal Edge | ~7,260 | 6s |

For a fight of 45–75 seconds against a strong build, the pool wants to be **150,000–250,000** before difficulty multipliers. A weak build at 30:00 does perhaps a third of that damage, so the fight cannot be sized for both at once — hence the enrage below rather than a health pool tuned to the middle.

### What would break it, and what turns out not to

**Eviscerate would simply delete it.** It calls `hurt(e, e.hp+1)` on everything on screen. The boss must be exempt and take a large fixed bite instead — perhaps 8% of its maximum — so the artifact still feels like the right button without being a win button.

**Crowd control would trivialise it.** Gravity Well's pull, Permafrost's slow, Overload's root and Bulwark's knockback all apply to anything with the right fields. The Ironhide affix already establishes the pattern for shrugging those off; the boss should reuse it rather than invent a second one.

**Immolation turns out to be fine, which I had wrong.** The burn takes 4% of *current* health, so I expected it to make any health pool irrelevant. Measured, it is the **weakest** of the three builds against a boss — 2,420 against Meteor's 3,600 — because a percentage of a shrinking pool shrinks with it. Immolation is a crowd tool that happens to look terrifying on a damage table; against one large target it decays. The open question about capping the burn tick is therefore a *crowd* balance question only, and nothing to do with the boss.

**Short-range spells contributed almost nothing** — Thorn Wreath and Frost Cone both rounded to 0% against a target held at 160px. The geometry in that test was marginal and it deserves its own check, but the direction is clear and it shapes the fight below: a boss you kite is a boss that only rewards ranged builds, and thirty minutes of investment in Thorn Wreath should not be worthless at the finish.

### The fight

**The heart-core is the answer to the short-range problem.** Most of the time the chest is shut and the boss takes normal damage. Every so often the core opens — the chest light flares and the roots peel back — and for a few seconds damage dealt *within* about 150px is multiplied. Standing in front of a boss that is winding up is where Thorn Wreath and Frost Cone earn their thirty minutes, and a ranged build has to decide whether to come in for it.

Three attacks, in the order they should be built:

1. **Root surge.** Telegraph circles bloom on the ground for 1.2s then erupt in thorns, placed with a lead on the player's velocity so standing still is punished. `boom()` already exists; this is the Meteor Strike fork pointed the other way.
2. **Contact damage**, high, so face-tanking is never free.
3. **Thorn nova** when the player lingers inside ~120px — the counterweight to the open core, so the reward for closing in has a matching risk. The dire wolf's four-state structure fits it exactly.

**Adds, not a duel.** The horde should thin but not stop. A boss alone starves Soul Harvest and Eviscerate of targets and makes every crowd investment dead weight at the one moment it should pay off.

**Enrage instead of a clock.** The run currently ends at 30:00 as a win. The boss should replace that: it arrives at 28:00 behind a banner, the horde thins, and **killing it is the win**. If it is still alive after a few minutes it escalates rather than the clock cutting the fight off, so a weak build loses the fight instead of being handed a trophy by the timer. This is what makes the ending an ending.

**The health bar** is wide and pinned under the clock, ticked every 10% so a pool that size reads as progress, with a trailing ghost so a big hit is visible, and the chest direction arrow reused when the boss is off screen.

### Before building

Three things to measure first, because each could change the design rather than only the numbers:

- Real DPS across a **range** of builds at 30:00, not one strong one — the spread decides whether enrage is a nudge or the main mechanism.
- Whether Thorn Wreath and Frost Cone genuinely contribute nothing at boss range, with geometry chosen properly.
- A frame-cost check once it is drawn, since the whole premise is that one detailed enemy is affordable.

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
