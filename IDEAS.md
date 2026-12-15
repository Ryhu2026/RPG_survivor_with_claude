# Backlog

What is not built yet, with how to build it. Nothing here is committed to a schedule.

Why the built things are the way they are lives in [DECISIONS.md](DECISIONS.md). Exact values live in [REFERENCE.md](REFERENCE.md).

## Build order

| | Item | Size | Why here |
|---|---|---|---|
| 1 | [Elites as events](DECISIONS.md#d7-elites-are-events-not-speed-bumps) | — | **done** |
| 2 | [The archer](#the-archer) | M | Changes the threat model rather than a number. Also the dependency for potions: what a heal is worth depends on how damage arrives |
| 3 | [The mega boss](#the-mega-boss) | L | The finish line exists and is hollow — the run stops at 30:00 with a trophy and no fight. Wants the elite affix machinery and enemy projectiles to exist first |
| 4 | [Potions](#potions) | S–M | Only properly judgeable once the archer has changed how damage arrives |
| 5 | [Damage over the run](#damage-over-the-run-not-only-in-total) | S | Small, and the instrument has already produced one wrong conclusion without it |
| 6 | [Arcane Missile's second missile](#arcane-missile-a-second-missile-at-rank-3) | XS | Was half a balance correction, and there is no longer a balance problem. Slot it in as filler |
| 7 | [Critical strikes](#critical-strikes) | S code, L balance | Deliberately late. The single change most likely to break a balance that currently works |
| 8 | [Biomes](#biomes) | XL | Largest, most splittable, least urgent — and it gives the boss somewhere to live if it slips |

Re-pin the baseline in `ENEMIES.md` after step 3.

Steps 2 and 3 each add things to draw rather than things to compute. Drawing is about 70% of a frame already, so each is a point to re-measure.

---

## The mega boss

The finish line is in: at 30:00 the run ends as a win. What is missing is something to occupy that last stretch instead of the clock simply running out.

A new enemy, not a scaled troll: a massive health pool and damage well beyond anything in `ET`, and an attack the game has not had before. Two names that fit: **The Hollow Crown**, or **Bramblewrath**.

| | |
|---|---|
| Health | ~40,000 at base — a guess until measured against real DPS |
| Contact damage | 45 |
| Speed | 60, slow and deliberate |
| Radius | 70 |

Three attacks:

1. **Meteor rain**, every ~6s. Five to eight telegraph circles grow on the ground for 1.2s then detonate, placed with a lead on the player's velocity so standing still is punished. This is the Meteor Strike fork pointed the other way, and `boom()` already exists.
2. **Contact damage**, high, so face-tanking is not free.
3. **Slam shockwave** when the player stays inside ~120px too long — stops the fight being solved by standing in its lap with Thorn Wreath. Reuses the dire wolf's four-state structure.

Phases: below 50% the volleys grow and quicken; below 20% it stops moving and channels continuously. That last phase is a damage check, which is the right way to end a run that was about building damage.

**The field does not clear.** Spawn interval ×0.35 and the tier weights shifted down instead. Clearing it makes the finale a duel, and a duel rewards single-target builds while making thirty minutes of investment in crowd damage worthless at the one moment it should pay off. It also starves Soul Harvest and Eviscerate of targets.

**The health bar** needs to be wide and pinned under the clock, with a tick every 10% so progress is legible on a pool that size, and a trailing ghost so a big hit is visible. Reuse the chest direction arrow when the boss is off screen.

---

## The archer

Every foe is melee, so the whole threat model is "do not be touched" and movement solves all of it. An archer makes cover matter, turns the trees and rocks from nuisances into terrain, and gives standing still for Thorn Wreath a cost.

```js
archer: { n:'Goblin Archer', hp:18, spd:70, r:11, dmg:10, xp:3, c:'#E8D44D' }
```

Slotted into `TIERS` around 135s at weight **1.5** — deliberately low.

Four states, driven in the existing enemy loop:

- **close** — pursue until within 360px
- **aim** — stop, 0.9s, a thin line brightens toward the player's position and the body flashes
- **fire** — an arrow at *the position at release*, not tracking, so sidestepping during the wind-up dodges it
- **cool** — 1.6s, backing away if the player closes inside 140px

The wind-up is the whole design. Without it this is an unfair enemy; with it, a positioning problem.

Needs `G.ep` mirroring `G.pr`: move, expire, check the player, and — importantly — **check obstacles with `collide()`**. That one line is what makes cover real. An arrow hitting while Arcane Shield is up is absorbed like a contact hit, giving the shield a job it does not really have today.

**Density guard.** Eight archers firing every 2.5s is 3.2 arrows a second, which is a bullet hell rather than a positioning problem. Cap the live count at six: if `pickType()` returns archer and the cap is met, fall through to the next type.

Keep the scope here. A ward that deflects projectiles and a ranged-damage passive are good follow-ons, but build the archer and play it first.

---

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

## Impossible scales the things that do not kill you

**Measured, not suspected.** Identical loadout, six bot runs per cell, dropped in at three points:

| Dropped in at | Hard | Impossible | |
|---|---|---|---|
| 4:00 | 181s ±37 | 194s ±33 | Impossible *longer* |
| 12:00 | 28s ±5 | 26s ±7 | 7% shorter |
| 20:00 | 23s ±5 | 24s ±6 | no difference |

Every gap is inside the noise. Impossible is not harder than Hard.

It is not the enemy cap — the field holds 62–72 enemies against a cap of 350. The system simply scales **proportionally and modestly**: measured at 12:00, Impossible spawns 8.6/s against Hard's 7.5/s, the player kills 7.2/s against 6.3/s, and the field sits at 69 against 62. About 12–15% more of everything, which is not enough to change an outcome.

Each of the three levers fails for its own reason:

- **Health ×1.6** is absorbed. Player damage compounds (×1.2 per Arcane Power rank, and Immolation scales with enemy health itself), so enemy health stopped being the binding constraint long ago. It makes enemies spongier, not fights harder.
- **Damage ×1.35** rarely applies. A competent run takes very few hits — 28 across thirteen minutes in the human Impossible run, 4–7 per bot run. Multiplying a number that lands rarely does little.
- **Spawn ×1.35** is blunted by the floor. At 0.15s divided by 1.35 against 1.15, the real difference is 15% more arrivals.

**What actually kills the player is enclosure** — losing every escape route at once and then being hit repeatedly. None of the three levers targets it.

### Proposal A — spawns that arrive in packs, aimed at where you are going

Today every spawn is one enemy at a uniformly random angle around the player, which makes an even sprinkle: easy to thread even when dense. On Impossible, change the **distribution** rather than the amount:

- spawn in clusters of 2–3 at the same bearing instead of one at a time
- bias a share of those bearings — perhaps 40% — into a wide cone around the player's current direction of travel

Same enemy count, a completely different problem. An even sprinkle has gaps everywhere; a wall has gaps somewhere else. It attacks route-finding, which is the actual skill the game tests, and enclosure, which is the actual cause of death.

Cheap: both changes live in `spawnE` and the spawn tick. The cone must stay wide and the share moderate, or it reads as the game cheating rather than the horde hunting.

### Proposal B — a shorter invulnerability window

The player gets 0.6s of invulnerability after a hit. On Impossible, 0.45s.

This is deliberately targeted: it barely touches clean play, where hits are already rare and spaced out, but it makes the failure state spiral much faster — once enclosed, you absorb roughly a third more hits before you escape. It punishes the mistake rather than taxing the whole run.

One constant, trivially tunable, trivially reversible. The risk is that invulnerability is a *feel* stat: shortened too far it reads as unfair rather than hard, and Impossible already carries ×1.35 damage, so the two compound.

### And a recommendation that runs the other way

**Lower Impossible's health multiplier, 1.6 → 1.35.** It is not buying difficulty — the measurements show it being absorbed — it is buying tedium, in longer time-to-kill against enemies that die anyway. If either proposal above lands, there is room to give some of that back.

## Also superseded: is Impossible actually harder than Hard?

That same run reached **13:06 on Impossible**, against a best of **10:50 on Hard**. Different sessions and a better-practised player, so it is not a controlled comparison — but it points the same way as [D5](DECISIONS.md#d5-nothing-may-outrun-a-moving-player--the-158-speed-cap): the speed cap took more from Impossible than from any other tier, because it was the only one with a speed multiplier.

If Impossible is not meaningfully harder, the levers left are density and health, not speed.

## Not pursued

**Spell sound effects** — see [D19](DECISIONS.md#d19-no-sound-effects-on-anything-with-a-cast-timer). Browser audio is the wrong medium for short percussive effects fired once a second. Revisit if the game moves off the web.

## Done

Custom keybinds · background music · skill-bar flyouts · the 30-minute finish line · run statistics · developer mode · elites as events · the dire wolf lunge and speed cap · percentage Armor · the glossary.

The reasoning for each is in [DECISIONS.md](DECISIONS.md).
