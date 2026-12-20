# Enemies and spawning

What the enemies do now. Why they work that way is in [DECISIONS.md](DECISIONS.md); exact formulas and colours are in [REFERENCE.md](REFERENCE.md).

## Baselines

The **baseline** is the tuned reference configuration that every difficulty tier is a multiplier on — see [D1](DECISIONS.md#d1-difficulty-is-multipliers-on-a-frozen-baseline).

Everything on this page describes **Baseline v4**, pinned at commit `482cef1`.

| Baseline | Commit | Changes |
|---|---|---|
| **v4** — current | `482cef1` | The Quillback ([D38](DECISIONS.md#d38-the-quillback-and-why-a-capped-enemy-needs-its-own-budget)); Bramblewrath and the end of the clock ([D45](DECISIONS.md#d45-bramblewrath-and-the-systems-that-had-to-be-told-about-it)); elites drop chests ([D39](DECISIONS.md#d39-an-elite-drops-its-reward-rather-than-forcing-it)); Impossible health 1.6 → 1.35, its 0.45s invulnerability window, 120s elites and 0.80s wolf recovery |
| v3 | `f5190bf` | A hard speed cap of 158 on every enemy ([D5](DECISIONS.md#d5-nothing-may-outrun-a-moving-player--the-158-speed-cap)); the Dire Wolf lunges ([D6](DECISIONS.md#d6-the-dire-wolf-hunts-rather-than-chases)) |
| v2 | `62d75ba` | Every tier after the Slime arrives 15s later; Dire Wolf base speed 135 → 127 |
| v1 | `5c3f677` | The reference the difficulty tiers were first judged against |

```
git diff f5190bf -- index.html
```

v3 was marked provisional and unplayed for weeks after it had in fact been played on both Hard and Impossible. v4 is pinned against measurements taken with a harness that honours the difficulty it is given, which v3's were not — [D37](DECISIONS.md#d37-the-harness-forced-hard-and-four-entries-were-built-on-it).

## Base stats

These are the values at the start of a run, before any time scaling.

The Quillback's weight is **0 on purpose**: it is the one enemy not drawn from the shared spawn weight. See its section below.

| Enemy | First seen | HP | Speed | Contact damage | Radius | XP | Weight |
|---|---|---|---|---|---|---|---|
| Slime | 0:00 | 14 | 55 | 8 | 13 | 1 | 5 |
| Goblin | 0:30 | 12 | 92 | 7 | 11 | 1 | 4 |
| Hobgoblin | 1:15 | 40 | 68 | 11 | 15 | 2 | 3 |
| Dire Wolf | 1:45 | 24 | 127 | 9 | 12 | 2 | 2 |
| Quillback | 2:15 | 30 | 70 | 8 | 16 | 3 | 0 |
| Orc | 2:45 | 95 | 58 | 16 | 19 | 4 | 3 |
| Ogre | 4:15 | 230 | 44 | 24 | 28 | 10 | 2 |
| Troll | 6:15 | 520 | 42 | 30 | 34 | 20 | 2 |

Speed is pixels per second; the player moves at 170 before Swift Boots. Weight is the relative chance of being picked once the type is available, before the ramp and fade below.

Each tier's first arrival is announced across the top of the screen — **"New foe: Troll"**, with the enemy's own sprite drawn beside the words, facing right. It is the real `drawEnemy` call rather than a coloured dot, so the thing named is the thing you then meet: the Hobgoblin's helmet, the Ogre's club, the Quillback's quills and bow.

Every enemy except the Dire Wolf walks straight at the player, or at a Mirror Image decoy when one is closer. Hitting an obstacle makes it veer sideways for 0.5s rather than grind against the collision circle. If it stays pressed against scenery for most of a second (`STUCKT`), it walks away from the wall for 1.4s (`DETT`, steering 109 degrees off the player, `DETA`), the other way each time and 0.7s longer each time up to four times, so a pocket does not hold it ([D78](DECISIONS.md#d78-scenery-keeps-its-distance-and-chasers-no-longer-stall-in-it)).

**Scenery keeps its distance.** Obstacles are placed with a walkable gap of 60px (`OGAP`) between their collision circles, and no piece may be drawn over another (canopies and branches count). A slot too narrow for a Troll, or two pieces overlapping, cannot occur; the chunk keeps about four pieces on average, as before. The Dire Wolf stalks and lunges instead — see below.

## Time scaling

Applied at spawn, so an enemy keeps the stats it was born with.

| Stat | Formula | At 5 min | At 10 min | At 20 min |
|---|---|---|---|---|
| HP | `×min(5, 1 + t/300)` | 2.0× | 3.0× | 5.0× (capped) |
| Speed | `×(1 + min(t/600, 0.6))`, then capped at 158 | 1.5× | 1.6× (capped) | 1.6× |
| Damage | `×(1 + t/900)` | 1.33× | 1.67× | 2.33× |
| XP | `×min(5, 1 + t/300)` | 2.0× | 3.0× | 5.0× (capped) |

XP scales with HP on purpose — [D3](DECISIONS.md#d3-xp-scales-with-enemy-health). The speed cap is [D5](DECISIONS.md#d5-nothing-may-outrun-a-moving-player--the-158-speed-cap), and it takes late-game pressure away on purpose: if minute 20 feels slack, the spawn curve is the dial, not the cap.

### The dire wolf

The wolf no longer chases in a straight line. It hunts in four states:

| State | Duration | Behaviour |
|---|---|---|
| Stalk | — | ordinary pursuit at capped speed; at 190px with the cooldown ready, it winds up |
| Wind | 0.45s | stops, crouches, a dashed line shows where the leap will go |
| Leap | 0.35s | 520 px/s along the stored direction, committed, does not track. Contact deals **×1.6** |
| Spent | 0.9s, or 0.80s on Impossible | cannot move, flattened, and **cannot damage by contact** |

Cooldown 2.2s between lunges. Measured leap distance about 182px. Reasoning in [D6](DECISIONS.md#d6-the-dire-wolf-hunts-rather-than-chases).

## Tier mixing

A type's weight ramps in over 150s and fades over 420s, with a floor of 25%:

```
weight = base × min(1, (t - start)/150 + 0.15) × max(0.25, 1 - (t - start)/420)
```

The ramp stops a new tier flooding the field the second it unlocks; the floor keeps weak tiers in the mix so average enemy health does not step sharply when something heavy arrives — [D4](DECISIONS.md#d4-tier-weights-ramp-in-and-fade-out-with-a-floor).

## Spawn rate

One enemy per spawn, with the gap shrinking over time:

```
t < 300s:  gap = max(0.40, 1.1 × (0.85 - t × 0.0035))
t ≥ 300s:  gap = max(0.15, 0.40 - (t - 300) × 0.0007)
```

Then divided by the difficulty's `spawn` multiplier. The field is capped at 350 live enemies.

| Time | Gap | Spawns/sec |
|---|---|---|
| 0:30 | 0.90s | 1.1 |
| 2:00 | 0.47s | 2.1 |
| 5:00 | 0.40s | 2.5 |
| 10:00 | 0.19s | 5.3 |
| 15:00+ | 0.15s | 6.7 |

## Elites

**One every 150 seconds**, or every 120 on Impossible, always the strongest tier unlocked so far — except the Quillback, which is never an elite. Rarer than before and much heavier: an elite is an encounter with a decision attached, not a speed bump.

| Property | Was | Now |
|---|---|---|
| Interval | 60s | **150s**, 120s on Impossible |
| HP | ×5 | **×8** on top of time scaling |
| XP | ×6 | **×10** |
| Reward | — | **a chest where it falls** |
| Radius | ×1.5 | **×1.7** |
| Damage | ×1.3 | ×1.3 |

**Killing an elite drops a chest where it fell.** That is what makes each one a choice: fight it or leave it — [D7](DECISIONS.md#d7-elites-are-events-not-speed-bumps). The chest is an ordinary one, so it glows, shows on the minimap, and carries an arrow when off screen; collecting it opens the usual screen, titled "Treasure chest!".

It used to open that screen the instant the elite died. Dropping a chest instead means the reward never interrupts a fight that is still going on, and claiming it is a second decision — the ground around a fallen elite is the most dangerous place on the map. See [D39](DECISIONS.md#d39-an-elite-drops-its-reward-rather-than-forcing-it).

The chest cannot be lost to scenery: if the elite died against a tree, the drop is nudged clear and, failing that, hops to the nearest clear point on a 52px ring. It also ignores the three-chest cap that limits the timed spawner, since a reward that is earned should not be withheld.

### Affixes

Every elite rolls one of six affixes (each with the same chance, one in six), which changes how the fight is fought rather than how long it takes. The affix is announced with its effect when the elite spawns, named above its health bar, drawn with a mark of its own, and coloured to match on the minimap.

| Affix | Mark | Effect |
|---|---|---|
| 🛡️ Warder | A translucent dome, radius 220 | Ordinary foes inside it take **no damage at all** while it lives. It has to be killed first. **Never shields another elite** — see below |
| 🌿 Regenerative | Rising green motes | Heals **2% of maximum per second**, suppressed for 1.5s after any damage. Punishes poke, rewards committing. Measured: 114 HP recovered in 2s on a 2,850 HP elite left alone, and nothing at all under sustained fire |
| 🧬 Splitter | A dashed outline | On death leaves **four** of its own tier at 8% of its health. Killing it is not purely a gain |
| 👑 Warchief | A dashed aura, radius 200 | Foes inside move **30% faster** and hit **20% harder**. The pack becomes the threat |
| 🪨 Ironhide | A plated outline | Immune to **slows, pulls and paralysis**, and takes **25% less damage**. The explicit counter to Permafrost, Gravity Well and Overload |
| 🌋 Scorcher | Embers round it, and a trail of flame behind | Lays a point of fire every **24 px** it walks. The elite keeps its last **40** points burning, a trail **960 px** long whatever its speed, and the oldest point drops off the end as each new one is laid. A point that has dropped off, or whose elite has died, burns for **2.5 s** more and goes out (fading over its last 0.4 s). An elite that stands still keeps its trail. Standing within **20 px** of a point (plus your own 14) burns for **10 damage, every 0.4 s** for as long as you stay, **through the shield** (it does not break it), counting as no hit and starting no invulnerability. Armor still reduces it. It waits out any invulnerability you already have (a hit, Blink, Second Heart) and does not hurt other foes. A slow Troll leaves as long a trail as a fast Goblin, but a fast one lays it sooner |

Affected foes carry a ring of their own — cyan for warded, gold for driven — so it is visible which enemies an aura is reaching.

Two rules that look arbitrary and are not: **Warchief's speed buff is applied under the 158 cap**, so it is absorbed on tiers already pinned there, and **a Warder never shields another elite**, because two Warders that drift together would otherwise make each other invulnerable. Both are [D7](DECISIONS.md#d7-elites-are-events-not-speed-bumps) and [D8](DECISIONS.md#d8-a-warder-never-shields-another-elite).

At 10 minutes an elite Troll carries roughly 12,500 HP.

### The shrine's curse

Once a player takes a **Shrine of Twin Paths** bargain ([`SPELLS.md`](SPELLS.md#shrines-and-twin-paths)), every elite spawned afterwards rolls a **second affix**, always a different one from its first, so a Splitter can also be a Warchief and an Ironhide a Warder. Elites already on the field keep what they have. The label above its health bar names both (`🛡👑 Warder · Warchief`) and both marks are drawn.

The two affixes are independent: each acts through the same rules as when alone, so an Ironhide Warder takes 25% less damage *and* shields the ordinary foes around it, and a Warder Warchief shields and drives at once. The rule that a Warder never shields another elite is unchanged, which is what stops two such elites making each other unkillable. Splitter's four spawn are ordinary foes and carry no affix.

The curse is permanent for the run and stacks with difficulty: it multiplies nothing, it adds a second thing to fight. **Not measured**; it raises elite danger by an amount no bot has tried to find.

## Scoring

A run is ranked by score, not by time survived. Time alone always put Easy on top, because softer enemies simply let you live longer.

```
score = (kills × 10 + seconds × 4 + level × 25) × tier multiplier × finish bonus
```

A run ends as a win only when **Bramblewrath is killed** (it arrives at 28:00, so that can come before 30:00), and takes a **×1.3 finish bonus**; the end screen reads "Bramblewrath felled — score raised by 30% for finishing" ([D62](DECISIONS.md#d62-every-screen-gets-the-titles-treatment-and-figures-stay-sans)). Reaching 30:00 does not end the run: the boss enrages instead — a multiplier rather than a flat number, so the tier ordering below survives automatically. Finished runs carry a ★ on the board.

| Tier | Score multiplier |
|---|---|
| Easy | ×1 |
| Hard | ×1.8 |
| Impossible | ×3 |

Kills carry most of the weight, since they reflect what the run did rather than how long it lasted. The tier multiplier is **stored on each run** rather than looked up at display time, so retuning a tier never revalues a board that is already set.

Worked example: a 10:50 Easy run with 1,500 kills at level 18 scores 18,050. A 4:20 Impossible run with 480 kills at level 11 scores 18,345 — less than half the time, and it still wins.

## The Quillback

The archer, and the only enemy that does not walk into you. It holds at **300px** and looses arrows.

That distance is chosen, not arbitrary. Frost Cone reaches 195 at rank 5 and Thorn Wreath 207 at full Thornburst flare, so the Quillback stands **outside every aura in the game**. It is answered by the aimed spells — Fireball, Chain Lightning, Arcane Missile — or by walking at it, which makes it back away. A build with no ranged option has no answer but its feet.

| | |
|---|---|
| Holds at | 300px; backs away inside 235px |
| Draw | 0.75s on Easy, **0.68s** on Hard, **0.64s** on Impossible, with a dashed aim line and the bowstring hauled back |
| Arrow | 330 px/s on Easy, **363 px/s** on Hard, **379.5 px/s** on Impossible; no homing, aimed where you stood when it loosed |
| Arrow damage | 1.15× its contact damage |
| Between shots | 2.1s |
| Reach | 780px, then the arrow falls |

**Arrows are stopped by trees, rocks and logs.** This is the first thing in the game that makes the terrain worth anything beyond an obstacle to avoid.

### Why it has its own spawn budget

Quillbacks are **capped per difficulty** — 2 on Easy, 3 on Hard, 6 on Impossible — and spawned by their own timer, one every 2.5s while under the cap, from 2:15.

The first build drew them from the shared tier weight like every other enemy, and that made them a *substitute* for the horde rather than an addition. Measured on Impossible, trading heavy bodies for something that deliberately stands off made runs **53% longer** at 20:00 — the opposite of the intent. A capped enemy must have a budget of its own, or the cap quietly becomes a discount on everything else. See [D38](DECISIONS.md#d38-the-quillback-and-why-a-capped-enemy-needs-its-own-budget).

A Quillback is never an elite. The elite picker steps back past it to the previous tier.

## Bramblewrath, the end boss

A root-and-bramble colossus, and the only enemy in the game that is not made of simple shapes. It arrives at **28:00** behind a banner, and **killing it is the win** — the clock no longer ends the run.

| | |
|---|---|
| Health | 190,000 before difficulty — 152,000 on Easy, 237,500 on Hard, 256,500 on Impossible |
| Contact damage | 52 |
| Speed | 105 (90 before D93, 62 before D68), capped at 158 once enraged |
| Radius | 72, more than double a troll's |
| Arrives | 28:00, with a 25-second warning |
| Enrage | two steps: 29:00, then 30:00 |

Its health is set directly rather than run through the usual time scaling, and the number comes from measurement rather than taste: single-target damage at 30:00 is around 3,600 for a strong Meteor build, so 237,500 is a fight of roughly a minute for a player who has built well, and considerably longer for one who has not. See [D45](DECISIONS.md#d45-bramblewrath-and-the-systems-that-had-to-be-told-about-it).

### The heart-core

Every 12 seconds the chest opens for 4.2s. While it is open, **damage dealt from within 150px is tripled**, and a dashed ring shows exactly where that is.

This exists because of a measurement: against a target held at range, Thorn Wreath and Frost Cone contribute essentially nothing. Without the core, thirty minutes invested in a short-range build is worthless at the one moment it should pay off. The core is the invitation to come in, and the thorn nova below is the reason not to stay.

### Its four attacks

| | |
|---|---|
| **Root surge** | Every 6.5s, five to eight circles bloom on the ground for 1.2s and then erupt for 34 damage. They are placed ahead of your heading, so running in a straight line is punished. The bloom shortens as it enrages, to 1.02s at full — 15% less warning |
| **Contact** | 52, so standing in it is never free |
| **Thorn nova** | Linger within 135px for 1.9s and it detonates for 46, then waits 4.5s. This is the counterweight to the open core |
| **Root shards** | Every 3.4s, a fan of three wooden spears at **400 px/s** for 30 each. Five when enraged, six at full fury. Roughly half are still stopped by trees, which costs almost nothing — see [D59](DECISIONS.md#d59-widening-the-smash-radius-would-deliver-more-shards-and-barely-more-threat). This is the only attack that reaches a player kiting at range, and at 300 px/s it did not: [D60](DECISIONS.md#d60-the-shards-were-too-slow-to-hit-anyone-and-400-is-the-whole-fix) |

### It walks through the forest, not around it

Bramblewrath does not collide with trees, rocks or logs — **it flattens them, permanently, for the rest of the run**, leaving a scar and splinters where they stood.

This is not decoration. Before it, the boss used the same `collide(e, e.r*.8)` as everything else, which at a radius of 72 is a 58px body shouldering through woodland: measured walking it toward a target 600px away, it **moved less than 0.2px in 83% of frames**. It spent the fight wedged. It now travels 9,666px in two minutes with **zero** stuck frames.

It also changes the fight over its course. Quillback arrows and the boss's own root shards are stopped by scenery, so cover is real — and the boss is steadily destroying it. The arena you finish in is barer than the one you started in.

The forest is whole again next run: `reset()` clears the obstacle and collision caches, which are generated from a deterministic hash and were previously never cleared at all.

### What it ignores

Slows, pulls, roots and knockback do nothing to it — the same treatment the Ironhide affix gets, so Gravity Well and Permafrost cannot simply hold it still. It takes no affix of its own and is never an elite.

**Eviscerate wounds it rather than killing it**, taking 8% of its maximum health instead of the usual "everything on screen dies". Used while the core is open and from close range that 8% is tripled to 24%, which is a strong play rather than a win button.

### Enrage, instead of a timer

One minute after it arrives, at 29:00, it enrages; the run does not end at 30:00. It does so in **two steps, not a ramp**: half strength at **29:00**, full fury at **30:00**, a minute apart, so the stronger step lands while the fight is still on. A run is meant to finish around 30:00; a minute or two over is fine, and past 35:00 is out of scope, so the pressure has to arrive inside that window. Speed is capped at 158 like every other enemy ([D5](DECISIONS.md#d5-nothing-may-outrun-a-moving-player--the-158-speed-cap)), so even in fury it cannot outrun a moving player ([D68](DECISIONS.md#d68-the-death-event-right-click-and-a-boss-that-can-be-caught)).

| | normal | enraged, 29:00 | fury, 30:00 |
|---|---|---|---|
| Enrage value `E` | 0 | 1.5 | 3 |
| Speed | 105 | 152.25 | 158 (199.5 uncapped) |
| Contact damage | 52 | 87 | 122 |
| Root shards per fan | 3 | 5 | 6 |
| Surges per 2 minutes | 22 | 33 | 44 |
| Root surge warning | 1.20s | 1.11s | 1.02s |
| Eyes | green `#B6FF57` | amber `#DB9D43` | red `#FF3B2E` |
| Banner | `BRAMBLEWRATH` | `— ENRAGED` | `— FURY` |
| **Core uptime** | **24.6%** | **24.6%** | **24.6%** |

Its eyes burn green, then amber, then red, and nothing else about it changes colour, so the eyes alone carry the state at a glance — alongside the banner, which changes colour and names the stage.

The steps replaced a continuous ramp that took 150 seconds to reach full strength. On paper that was gentler; in practice it meant full fury arrived at **32:30**, after the end of any run that finished on target, so a player who killed the boss at 30:17 saw green eyes and never met the last stage at all. Two discrete jumps inside the first 45 seconds put the whole mechanic inside the window it was written for: [D55](DECISIONS.md#d55-the-enrage-ramp-finished-after-the-run-did).

That last row is the point. The core cadence used to *shorten* under enrage, so enrage handed the player a third more of their triple-damage window — measured at 26.8% uptime rising to 35.1%, which is why it felt weaker than not being enraged at all. It is now constant: [D47](DECISIONS.md#d47-enrage-was-making-the-boss-easier).

## Difficulty multipliers

Easy softens enemy health and contact damage. Hard and Impossible raise health, damage and spawn rate, leave XP alone, and barely touch speed — the shape is deliberate, see [D2](DECISIONS.md#d2-difficulty-leans-on-health-and-density-not-speed).

| | Easy | Hard | Impossible |
|---|---|---|---|
| Enemy health | ×0.8 | ×1.25 | ×1.35 |
| Contact damage | ×0.8 | ×1.15 | ×1.35 |
| Spawn rate | ×1 | ×1.15 | ×1.35 |
| Enemy speed | ×1 | ×1 | ×1.08 |
| XP | ×1 | ×1 | ×1 |
| Invulnerability after a hit | 0.60s | 0.60s | **0.45s** |
| Seconds between elites | 150s | 150s | **120s** |
| Dire wolf recovery after a lunge | 0.90s | 0.90s | **0.80s** |
| Quillback arrow speed | 330 px/s | **363 px/s** | **379.5 px/s** |
| Quillback draw (the aim line) | 0.75s | **0.68s** | **0.64s** |
| Quillbacks alive at once | 2 | 3 | **6** |

Impossible's health multiplier came down from 1.6, which was lengthening time-to-kill without making anything more dangerous ([D34](DECISIONS.md#d34-impossibles-health-multiplier-bought-tedium-not-difficulty)). Its shorter invulnerability window is the one tier-specific change aimed at the moment a run actually ends ([D33](DECISIONS.md#d33-a-shorter-invulnerability-window-is-real-and-still-invisible)).

The elite-cadence and wolf-recovery rows are **texture, not difficulty, and were measured as such before being taken** ([D35](DECISIONS.md#d35-two-impossible-changes-taken-on-feel-and-one-refused)). Faster elites put a fifth affix on screen in a run that would otherwise show four; the shorter wolf recovery raises wolf uptime by about 11%. A third candidate — lifting the speed cap by 15 on Impossible — was refused.

The three Quillback rows (arrow speed, draw time, how many at once) were added on the user's request to make Hard and Impossible archers harder to ignore, in small steps and without a measured damage cost ([D67](DECISIONS.md#d67-quillbacks-harder-on-hard-and-impossible)). Easy is unchanged.

Tuning is a single-table edit in `DIFFS`. The invulnerability window is `IFRAME` × that tier's `iv`, so the baseline stays frozen.

## Where the difficulty currently sits

Six bot runs per cell, identical loadout, dropped in at three points, with a harness that honours the tier it is given:

| Dropped in at | Easy | Hard | Impossible |
|---|---|---|---|
| 4:00 | 243s | 182s | **121s** |
| 12:00 | 51s | 24s | **18s** |
| 20:00 | 42s | 26s | **19s** |

Monotonic, and Impossible is **25–33% shorter than Hard everywhere**.

**This page previously claimed the opposite**, and the claim had two decision entries and two reverted code changes behind it. The harness forced every run to Hard, so every comparison was Hard against itself; noise between seeds looked like a null result, and a null result was what the thesis predicted ([D37](DECISIONS.md#d37-the-harness-forced-hard-and-four-entries-were-built-on-it)). Nothing needed fixing. Every script now reads the difficulty back out of the running game and flags a cell that ran at the wrong tier.

Human play, for comparison: 8:05, 10:50 and a 10-minute run on **Hard**, and 13:06 on **Impossible**. The bot is a floor, not a verdict ([D30](DECISIONS.md#d30-the-bot-is-a-floor-not-a-verdict)), and there are things it structurally cannot price — a telegraph, a dodge, or whether a one-hit-death artifact is a gamble or free ([D43](DECISIONS.md#d43-crystal-edge-is-a-wager-the-bot-cannot-price)).

One finding from that period survives and still shapes design: **the player's clear rate rises with the spawn rate**, because more enemies means more bodies inside the same area damage. At 12:00 Impossible spawns 8.6/s and kills 7.2/s against Hard's 7.5/s and 6.3/s — net accumulation 1.4/s against 1.2/s. Any lever that works through the amount, placement or health of the horde is damped by this. The Quillback was built because it escapes it: it holds at 300px, outside every aura in the game.
