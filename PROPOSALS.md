# Implementation proposals

Working through the open items in [IDEAS.md](IDEAS.md). Each one gets a concrete proposal: what to build, the numbers to start from, and what I am unsure about.

Items 1–4 are closed and not revisited.

**Status as of 15 December.** Built: the statistics panel (6), developer mode, the `hurt` refactor, the finish line at 30 minutes without its boss (part of 5), the dire wolf with the enemy speed cap (13, baseline v3), and elites as events with five affixes (12). Still open: the boss itself, biomes (7), crit (8), the archer (9), the missile change (10) and potions (11).

---

## Read this first: three things that cut across everything

**~~We cannot hand-test anything past about ten minutes.~~ Solved — developer mode.** The proposal here was a `?t=1740` URL parameter, and it had a flaw: dropping a bare level-1 player into minute 25 only produces a death screen, so it could not test anything. What was built instead is a Developer button on the title screen that composes the whole run — start time, any spell at any rank with its path, passives, artifacts, god mode. The back half of the game is now reachable in about fifteen seconds. Developer runs are flagged and never scored.

**~~`hurt()` is about to be asked to do four jobs.~~ Done.** It is now `hurt(e, d, c, src)` — the source appended rather than inserted, which kept the migration mechanical across all fifteen call sites. Crit (8) and the Warder check (12) slot in without touching it again.

**It has been measured, and it is not a bottleneck.** One call costs about 18–20 nanoseconds including the accounting, measured over 400,000 calls. Under a maxed loadout with 160 foes pressed against the player, the worst single frame made 129 calls — 2.6 microseconds, or 0.016% of a frame. The whole of `update()`, every collision scan included, runs in 0.17–0.30 ms; `render()` takes 9.8–13.4 ms. The simulation is about 2% of a frame and drawing is about 70%. Builds with and without the accounting were statistically indistinguishable.

So the scaling pressure from here is on **drawing**, not on damage. Enemies, projectiles and hazards cost draw calls. Adding branches inside `hurt` costs nothing measurable.

**Most of these shift the balance, and the baselines need re-pinning.** `ENEMIES.md` pins baseline v2 at `62d75ba`. The speed cap (13), the elite rework (12) and the missile change (10) each move the curve. Do them, play them, then pin v3 once — not a pin per change.

---

## 5. The 30-minute mega boss

**Partly built.** The finish line exists: at 30:00 the run ends as a win, with a warning thirty seconds out, its own end screen, a ×1.3 score bonus and a ★ on the board. What follows is the boss that should occupy that last stretch instead of the clock simply running out.

### Does the field clear for the fight?

**No — throttle it instead.** Clearing the field turns the finale into a duel, and a duel rewards exactly the single-target builds while making Thorn Wreath, Frost Cone and Chain Lightning dead weight. Thirty minutes of investment in crowd damage should not stop mattering at the last fight. It also starves Soul Harvest and Eviscerate of targets on the one occasion you most want to spend them.

At 30:00: spawn interval ×0.35, tier weights shifted down so the adds are chaff rather than trolls. Enough to feed the AoE builds and keep gems dropping, not enough to compete with the boss for attention.

### Win, or overtime?

**The kill ends the run as a win**, with an end screen that is visibly not the death screen — a different title, a different colour, the victory marked on the scoreboard row. The game has never had a win condition and it needs one; carrying on into endless overtime after a 30-minute fight is an anticlimax, and the curve is flat out there anyway.

If we want the choice later, "claim victory now / press on with the win banked" is a small addition on top. I would not build it first.

### Scoring

Current formula, from `runScore`:

```
(kills × 10 + seconds × 4 + level × 25) × difficulty
```

At 30 minutes that is roughly 28k on Easy, 50k on Hard, 84k on Impossible. A victory bonus has to clearly beat dying at 29:50 without dwarfing the run that earned it.

**Proposal: a victory multiplies the final score by 1.3.** A multiplier rather than a flat bonus, because difficulty is already a multiplier, so the ordering holds automatically and Impossible is not flattened by a fixed number. The boss also awards a large XP drop on death, which mostly feeds the level term.

### The boss itself

Two names that fit *Thornfall*: **The Hollow Crown**, or **Bramblewrath**. I lean to the first.

| | |
|---|---|
| Health | ~40,000 at base — a guess until item 6 lets us measure real DPS |
| Contact damage | 45 |
| Speed | 60, slow and deliberate |
| Radius | 70 |

Three attacks:

1. **Meteor rain**, every ~6s. Five to eight telegraph circles appear on the ground, grow for 1.2s, then detonate. Placed with a lead on the player's current velocity, so standing still is punished and movement is required. This is the Meteor Strike fork's mechanic pointed the other way, and `boom()` already exists.
2. **Contact damage**, high, so face-tanking is not free.
3. **Slam shockwave** when the player stays inside ~120px for too long — an expanding ring that pushes out. Stops the fight being solved by standing in its lap with Thorn Wreath.

Two phase changes: below 50% the volleys get larger and more frequent; below 20% it stops moving entirely and channels a continuous storm. That last phase is a damage check, which is the right way to end a run that was about building damage.

### The health bar

A wide bar pinned under the clock, full width less margins, ~14px, with the boss name on it. Two details that matter on a pool this size: a tick every 10% so progress is legible, and a trailing "ghost" that drains behind the real value so a big hit is visible. When the boss is off screen, reuse the chest direction arrow (`world()`, around line 619) to point at it.

### Build order note

Build this **after** the archer (9) and the elite rework (12). The finale is better if it can use the pieces those add, and it is the largest item here.

---

## 6. Run statistics — built

Kept here for the record of what was decided and why. The panel is live; `IDEAS.md` item 6 has the summary.

### Collection

```js
G.st = { dmg:{}, heal:0, taken:0, blocked:0, xp:0, gems:0, crits:0, hits:0 }
```

With `src` added to `hurt`, damage accounting is one line. One subtlety worth getting right: **count damage applied, not damage dealt** — `Math.min(d, e.hp)` — or the tick spells inflate themselves on overkill and the table lies in exactly the direction we are trying to measure.

The other counters:

- **Healing** — the regen tick, Vitality's instant heal, Heart of the Grove, potions later.
- **Damage taken** — the player hit path, which already computes `Math.max(1, e.dmg - armor×0.5)`.
- **Blocked** — two kinds, worth separating: Arcane Shield absorbs whole hits, Armor shaves every hit. Both are computable at that same line.
- **XP and gems** — the pickup path, plus a separate figure for what Soul Harvest and Avarice contributed.

### Presentation

A **Run details** button on the end screen opening a panel. The glossary panel built yesterday is the right pattern to copy — scrollable, clipped, Close button.

The damage breakdown should be horizontal bars in each spell's own colour, labelled with the absolute number and the percentage of total. That is the one view that answers "what actually carried this run" at a glance.

Store only the headline numbers with the run record in localStorage — total damage and the top contributor. The full breakdown stays in memory for the current run; persisting all of it for ten runs bloats the save for little gain.

### What it is for

Once it exists, a few bot runs produce a measured table of damage share per spell and per rank-5 path. That table settles the open Barrage question in item 10, tells us whether crit broke anything in item 8, and replaces guesswork for everything after.

---

## 7. Biomes

### Reached how?

**Travelled to, as a patchwork of large regions** — not chosen at the start, and not concentric bands.

Chosen at the start makes a biome a skin. Concentric bands sound tidy but fail in play: the player kites in whatever direction is safe, not steadily outward, so the bands would be crossed erratically or not at all.

Patchwork regions work with how the game is actually moved through. Take a coarse cell — `bi = floor(x/4000)`, `bj = floor(y/4000)` — and pick the biome from a hash of the cell. A region is about four screens across, so crossing one is an event that happens naturally over a long run without being constant.

**One property makes this much cheaper than it looks.** The chunk cache `OC` is keyed on `(i,j)` and the scatter is a pure function of `(i,j)` through `hr()`. If the biome is also a pure function of position, the scatter stays deterministic and the cache key does not change at all. No invalidation, no new plumbing.

The boundary needs care: a straight line between grass and snow would expose the grid. Perturb the cell edge with the existing hash, blend the ground colour across ~300px, and hard-switch the scatter at the line.

### What a biome changes

| Biome | Ground | Scatter | Foes | Hazard |
|---|---|---|---|---|
| Thornfall Grove | as today | as today | as today | — |
| The Mire | dark green-brown | dense logs, short sight lines | slimes, hobgoblins up | bog patches that slow anything in them |
| The Ashlands | grey-black | no cover at all | wolves, orcs up | telegraphed ember eruptions |
| Hoarfrost | pale blue-white | sparse rock | everything slightly faster | slippery movement — momentum instead of instant stop |

The bog slow is the gravity-well field code; the ember eruption is the boss's meteor telegraph. Both are reuse, not new systems.

Also: tint the minimap to the current biome and show the name briefly on crossing.

### Scope warning

This is comfortably the largest item on the list, and the only one where the work could balloon. **Split it.** Phase one is palette, scatter and enemy weighting — visible immediately, no new mechanics, maybe a day. Phase two is the four hazards, each of which is its own small system. Shipping phase one alone would already change how the game looks over a long run.

Do this last.

---

## 8. Critical strikes

The decision is made — flat chance across every spell, with the extra value to Frost Cone and Thorn Wreath being the reward for close-range play. This is the mechanics.

### Nodes

```js
crit:  ['Keen Edge',  '+5% critical chance', '🎯']   // Rare
cdmg:  ['Deep Cuts',  '+25% critical damage','🗡️']   // Rare
```

Base 0% chance, 150% damage. Keen Edge +5% per rank, capped at **60%** — a cap so that no build reaches certainty, which would flatten the variance the stat exists to create. Deep Cuts +25% per rank, uncapped.

The roll goes in `hurt`, after the refactor. Damage-over-time ticks roll individually, which follows from the decision rather than being a separate choice.

### Expected value

The multiplier on all damage is:

```
1.2^(Arcane Power ranks) × (1 + chance × (critDamage − 1))
```

Worth writing down because it is the compounding we flagged. Some points on it:

| Keen Edge | Deep Cuts | Crit multiplier |
|---|---|---|
| 5 (25%) | 3 (225%) | ×1.31 |
| 8 (40%) | 4 (250%) | ×1.60 |
| 12 (60%, capped) | 6 (300%) | ×2.20 |

The top row needs eighteen Rare picks, which will not happen. The realistic range is ×1.3 to ×1.6, which is a strong but not run-breaking pair of Rares.

### Feedback

No floating damage numbers. At ten ticks a second from Thorn Wreath they would be unreadable noise. A crit gets a longer, whiter hit flash and a small expanding ring — enough to notice, cheap to draw, consistent with the game's existing additive-light register.

Build after item 6, so the effect can be measured rather than argued about.

---

## 9. The archer

```js
archer: { n:'Goblin Archer', hp:18, spd:70, r:11, dmg:10, xp:3, c:'#E8D44D' }
```

Slotted into `TIERS` around 135s, weight **1.5** — deliberately low.

### State machine

Four states on the enemy, driven in the existing enemy loop:

- **close** — pursue until within 360px
- **aim** — stop, 0.9s. A thin line brightens from the archer to the player's position, and the body flashes
- **fire** — push an arrow at *the position at release*, not tracking. Sidestepping during the wind-up dodges it
- **cool** — 1.6s, backing away if the player closes inside 140px

The wind-up is the whole design. Without it this is an unfair enemy; with it, it is a positioning problem.

### Enemy projectiles

`G.ep`, mirroring `G.pr`: move, expire on lifetime, check the player circle, and — importantly — **check obstacles with the existing `collide()`**. That one line is what makes trees and rocks into cover rather than only nuisances, which is half the point of adding the enemy at all.

An arrow hitting while Arcane Shield is up is absorbed exactly like a contact hit, giving the shield a job it does not really have today.

### Density guard

Eight archers each firing every 2.5s is 3.2 arrows a second, which is not a positioning problem, it is a bullet hell. Cap the live count at **six**: if `pickType()` returns archer and the cap is met, fall back to the next type. Low weight plus a hard cap.

### Keep the scope here

The ward that deflects projectiles and the ranged-damage passive are good follow-ons, but they are follow-ons. Build the archer, play it, then decide what defence it deserves.

---

## 10. Arcane Missile

Decided: two missiles from rank 3 at 75% each. The implementation is `n2` and a per-missile multiplier in `cast`.

Proposed numbers, with base per-missile damage `(16 + 6×L) × dmg`:

| | Missiles | Per missile | Total |
|---|---|---|---|
| Rank 1–2 | 1 | 100% | 1.00× |
| Rank 3–4 | 2 | 75% | 1.50× |
| **Barrage** | 5 | 62% | 3.10× |
| **Lance** | 1 | 130%, pierces 4 | 1.30× per target, up to 5.2× |

Barrage at 62% lands on 3.10× against today's 3.00× — a small bump rather than the 3.75× that 75% would have given. I would rather start level with today and raise it on measurement than ship a 25% buff by accident.

Lance at 130% looks weak beside Barrage's 3.10× until the piercing counts: against a line of four it is 5.2×, and it is the only missile option that does not waste damage on overkill. Whether that is enough is exactly the question item 6 answers.

Also: Barrage currently targets the three sturdiest enemies separately. Extend that to five.

---

## 11. Potions

### Where they come from

**Not from chests.** A chest always giving an upgrade is a known good reward and diluting it with a consumable makes chests worse, not potions better.

Instead: **potions are their own world pickup.** A small flask that spawns like a chest but more often and without ceremony — walk over it and it goes in your pocket. This reuses the `G.ch` machinery almost exactly: a `G.po` array, a `G.poT` timer around 55s, the same obstacle-free placement check, a minimap dot in a different colour. No direction arrow, so chests keep that signal to themselves.

### Numbers

- **Stack of 2**, not 3
- Heals **30% of maximum health**, not a flat amount
- Rebindable key, default `R`, through the existing `BINDS` and `CHG` pattern
- A readiness pip under the player, as the artifact charges already have

Percentage rather than flat so it keeps its value as Vitality and Heart of the Grove raise the pool.

### Does it undercut the healing passives?

No, and it is worth being precise about why. Regeneration is sustain — 0.2 HP/s, 12 a minute, it keeps you topped up between fights. A potion is burst, for the moment you are about to die. Different jobs. And Vitality raising the pool makes a percentage potion *better*, so they are synergistic, not competing.

The real risk is total banked health: two potions at 30% is 60% of a health bar held in reserve, on top of Second Heart. That is the number to watch in playtesting, and the reason I propose a stack of 2 rather than 3.

---

## 12. Elites as events

### Rarity and weight

| | Now | Proposed |
|---|---|---|
| Interval | 60s | 150s |
| Health | ×5 | ×8 |
| XP | ×6 | ×10 |
| Size | ×1.5 | ×1.7 |

Thirty elites over a long run becomes twelve, each one roughly twice the event.

### Affixes

One rolled affix per elite, named in the banner — "A Warder Ogre appears!" — and shown on its health bar. Later elites could roll two.

- **Warder** — foes within 220px take no damage while it lives. A translucent dome on the elite, a shimmer on the protected. One check in `hurt`, and it forces a target priority the game has never asked for.
- **Regenerative** — heals 2% of maximum per second, suppressed for 1.5s after taking damage. Punishes poke, rewards committing.
- **Splitter** — on death, four of the base tier at 60% scale. Makes killing it a decision rather than pure gain.
- **Warchief** — nearby foes get +30% speed and +20% damage, with an aura ring. The pack becomes the threat, not the elite.
- **Ironhide** — immune to slows and pulls, 25% less damage from ticks. The explicit counter to Permafrost, Gravity Well and the Thorn Wreath build.

Ironhide earns its place by being the one that invalidates a strategy rather than scaling a number.

### The reward

On death, set `G.tr = 1` and call `offer()` — the chest reward path already exists, so this is reuse, not new code. Message: "The elite leaves something behind."

### One performance trap, worth naming before it is built

**Warder must not be implemented from inside `hurt`.** The obvious version — when something takes damage, look around for a living warder — turns an O(1) function called up to 129 times a frame into an O(n) scan, and the whole thing becomes O(n²). That is the one change on this list that could actually make damage expensive.

Do it the other way round: the warder sets `e.warded` on the enemies near it once per frame, one O(n) pass on its own schedule, and `hurt` reads a flag. Warchief's aura and Ironhide's tick resistance follow the same rule, and so should anything later whose damage depends on a nearby thing — **compute the state on the source's schedule, read it in `hurt`.**

That is what completes the design. A Warder you ignore makes everything around it invulnerable; one you kill hands you an upgrade. Fight it or leave it becomes a real question, which is what a once-every-few-minutes event should be.

Elites keep their health bar, and at ×8 health it should get the same 10% ticks proposed for the boss.

---

## 13. The dire wolf

Both halves are decided. These are the numbers.

### The speed cap

In `spawnE`, after the time and difficulty multipliers:

```js
spd: Math.min(T.spd * (1 + Math.min(G.t/600, .6)) * DF().spd, 158)
```

158 is 93% of the player's base 170, so a moving player always out-walks everything by at least 7%, Impossible's ×1.08 included.

**One consequence to accept deliberately:** speed scaling was carrying some of the late-game pressure, and capping it takes that away. Density should carry it instead — the spawn curve already tightens over time, and if late game feels slack afterwards, that is the dial to turn, not the cap.

### The lunge

Four states, cooldown 2.2s:

**Built as proposed.** The numbers below are what shipped.

| State | Duration | Behaviour |
|---|---|---|
| **stalk** | — | normal pursuit at capped speed; at 190px with the cooldown ready, wind up |
| **wind** | 0.45s | stops, crouches, a thin line shows the leap path |
| **leap** | 0.35s | 520 px/s along the stored direction, committed, does not track. Contact deals ×1.6 |
| **spent** | 0.9s | cannot move, visibly flattened |

The 0.45s wind-up makes it dodgeable; the 520 px/s leap makes standing still fatal; the 0.9s recovery is the player's reward for dodging. A wolf that connects is more dangerous than today's. One that misses is free damage. That trade is the entire point — right now it is neither dangerous nor avoidable, it simply arrives.

Visually it needs to read: stretch the body along the leap axis, dust at take-off and landing, a short motion streak.

**The pattern generalises.** The same four states are what the boss slam wants, and any future charging enemy. Worth writing it as something reusable rather than wolf-specific.

---

## Suggested order — revised 15 December

Two things changed since the first ordering: the statistics panel is built, so nothing is gated on measurement any more, and **the spells turned out to be broadly balanced in play**. The earlier reading that Chain Lightning overshadowed Frost Cone was an artefact of the early game — Chain Lightning kills things before the cone has had time to grind them down. Totals hid that, because they say how much a spell dealt and never when.

That finding reorders the list more than the new tooling does. The previous order front-loaded balance corrections on the assumption that something was wrong. Nothing is, so the work that *adds* should come first and the work that *adjusts* should wait.

| | Item | Size | Why here |
|---|---|---|---|
| 1 | **13** Wolf and speed cap | S | The only thing actively annoying in play. Also forces a baseline re-pin, which is cheaper now than after other changes stack on top — **done, baseline v3** |
| 2 | **12** Elites as events | M | The largest improvement to minute-to-minute play, and it changes the reward economy — so it should land before potions and the boss are designed around that economy — **done** |
| 3 | **9** The archer | M | **Next.** Changes the threat model rather than a number. Also the dependency for potions: what a heal is worth depends on how damage arrives |
| 4 | **5** The mega boss | L | Promoted. The finish line now exists and is hollow — the run stops at 30:00 with a trophy and no fight, which is a more visible gap than having no ending at all was. Wants the elite affix machinery and enemy projectiles to already exist |
| 5 | **11** Potions | S–M | Pleasant, low risk, and properly judgeable only once the archer has changed how damage lands |
| 6 | **10** Arcane Missile | XS | Demoted. It was half a balance correction, and there is no longer a balance problem to correct. Now purely "rank 3 should feel like something" — slot it in as filler whenever |
| 7 | **8** Critical strikes | S code, L balance | Demoted, deliberately. It is the single change most likely to break a balance that currently works. Do it when there is an appetite to shake things up, not while things are good |
| 8 | **7** Biomes | XL | Unchanged. Largest, most splittable, least urgent — and it gives the boss somewhere to live if it slips later |

Re-pin the baseline in `ENEMIES.md` after step 1, and again after step 4.

Steps 2, 3 and 4 each add things to draw rather than things to compute, so each is a point at which the render cost is worth re-measuring. Drawing is about 70% of a frame already.

### The one thing the finding asks us to add

Chain Lightning looked dominant because the statistics measure totals, and a total cannot tell a front-loaded spell from one that ramps. Those are different roles, and the game should let us see which is which: **per-spell damage split across the run**, by minute or in thirds, so the shape is visible and not only the sum. Filed as item 15 in `IDEAS.md`. It is a small change to the counters already in place and it would have caught this reading without a human noticing it first.
