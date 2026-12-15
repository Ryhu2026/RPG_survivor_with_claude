# Enemies and spawning

Reference for balancing. Everything here is read from `index.html`; if you change a number in one place, change it in the other.

## Baselines

The **baseline** is the tuned reference configuration that every difficulty tier is expressed as a multiplier on. Difficulty is never changed by editing the baseline itself: to make a tier easier or harder, change its row in `DIFFS` and leave `ET`, `TIERS` and the spawn curve alone. That keeps one known-good reference and describes every tier relative to it.

Everything on this page describes **Baseline v3**, the current configuration, pinned at commit `f5190bf`.

> **v3 is provisional.** It is pinned as a diff target, not as a judgement: it was pinned immediately on being built and has not been played. The speed cap removed pressure the late game was relying on, so if minute 20 now feels slack the spawn curve will change, and that becomes v4. Confirm or supersede v3 after a Hard run that reaches the back half.

### Baseline v3 — current

Changes from v2:

- **A hard speed cap of 158** on every enemy, applied in `spawnE` after the time and difficulty multipliers. 158 is 93% of the player's base 170, so a moving player always out-walks everything by at least 7%, Impossible's ×1.08 included.
- **The Dire Wolf lunges** instead of simply arriving. See *Time scaling* and *The dire wolf* below.

Measured after the change: at 25 minutes, every tier tops out at 158 — Dire Wolf 158, Goblin 147, Hobgoblin 109, Orc 93, Slime 88, Ogre 70, Troll 67.

### Baseline v2 — superseded

Pinned at commit `62d75ba`. Changes from v1:

- Every enemy tier after the Slime arrives **15 seconds later**, giving each new foe more room before the next lands.
- Dire Wolf base speed **135 → 127**, in two passes. It was marginally too fast to escape even before the time scaling.

### Baseline v1 — superseded

Pinned at commit `5c3f677`. Kept as the reference the difficulty tiers were first judged against. To see it or diff against it:

```
git show 5c3f677:index.html
git diff 5c3f677 -- index.html
```

## Base stats

These are the values at the start of a run, before any time scaling.

| Enemy | First seen | HP | Speed | Contact damage | Radius | XP | Weight |
|---|---|---|---|---|---|---|---|
| Slime | 0:00 | 14 | 55 | 8 | 13 | 1 | 5 |
| Goblin | 0:30 | 12 | 92 | 7 | 11 | 1 | 4 |
| Hobgoblin | 1:15 | 40 | 68 | 11 | 15 | 2 | 3 |
| Dire Wolf | 1:45 | 24 | 127 | 9 | 12 | 2 | 2 |
| Orc | 2:45 | 95 | 58 | 16 | 19 | 4 | 3 |
| Ogre | 4:15 | 230 | 44 | 24 | 28 | 10 | 2 |
| Troll | 6:15 | 520 | 42 | 30 | 34 | 20 | 2 |

Every tier after the Slime arrives 15 seconds later than it used to, giving each new foe more room before the next one lands.

Speed is pixels per second; the player moves at 170 before Swift Boots. Weight is the relative chance of being picked once the type is available, before the ramp and fade below.

Every enemy except the Dire Wolf walks straight at the player, or at a Mirror Image decoy when one is closer. Hitting an obstacle makes it veer sideways for 0.5s rather than grind against the collision circle. The Dire Wolf stalks and lunges instead — see below.

## Time scaling

Applied at spawn, so an enemy keeps the stats it was born with.

| Stat | Formula | At 5 min | At 10 min | At 20 min |
|---|---|---|---|---|
| HP | `×min(5, 1 + t/300)` | 2.0× | 3.0× | 5.0× (capped) |
| Speed | `×(1 + min(t/600, 0.6))`, then capped at 158 | 1.5× | 1.6× (capped) | 1.6× |
| Damage | `×(1 + t/900)` | 1.33× | 1.67× | 2.33× |
| XP | `×min(5, 1 + t/300)` | 2.0× | 3.0× | 5.0× (capped) |

XP scales with HP on purpose: without it, levelling stalls exactly when enemy health climbs, and the run dies in a spiral it cannot recover from.

**This is the problem the 158 cap fixes.** At 1.6× an uncapped Dire Wolf reached 203 against the player's 170, crossing it at about 3:23, after which nothing the player did with movement prevented the hit. Speed should buy pressure and force a decision; it should never guarantee contact. The cap sits in `spawnE` so it covers every tier at once and holds for anything added later.

One consequence accepted deliberately: speed scaling was carrying some of the late-game pressure, and the cap takes that away. Density should carry it instead — if the late game now feels slack, the spawn curve is the dial to turn, not the cap.

### The dire wolf

The wolf no longer chases in a straight line. It hunts in four states:

| State | Duration | Behaviour |
|---|---|---|
| Stalk | — | ordinary pursuit at capped speed; at 190px with the cooldown ready, it winds up |
| Wind | 0.45s | stops, crouches, a dashed line shows where the leap will go |
| Leap | 0.35s | 520 px/s along the stored direction, committed, does not track. Contact deals **×1.6** |
| Spent | 0.9s | cannot move, flattened, and **cannot damage by contact** |

Cooldown 2.2s between lunges. Measured leap distance: about 182px.

The wind-up makes it dodgeable, which the old version was not; the 520 px/s leap makes standing still worse than it was; the spent window is the reward for reading the tell. A wolf that connects is more dangerous than before. One that misses is free damage for the player.

The same four states are what the boss slam and any future charging enemy should reuse.

The old note, kept for the record: at 1.6× a Dire Wolf moved at 216 against the player's 170, so from about 6 minutes on, walking away stopped working and the run depends on Blink, Gravity Well and positioning.

## Tier mixing

A type's weight ramps in over 150s and fades over 420s, with a floor of 25%:

```
weight = base × min(1, (t - start)/150 + 0.15) × max(0.25, 1 - (t - start)/420)
```

The ramp stops a new tier flooding the field the second it unlocks, and the floor keeps weak tiers in the mix so the average HP per enemy does not step sharply when something heavy arrives. An earlier build faded tiers to 5% over 240s with no ramp, which produced a 5× jump in incoming HP per second across one minute at the 5-minute mark and killed every test run there.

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

**One every 150 seconds**, always the strongest tier unlocked so far. Rarer than before and much heavier: an elite is an encounter with a decision attached, not a speed bump.

| Property | Was | Now |
|---|---|---|
| Interval | 60s | **150s** |
| HP | ×5 | **×8** on top of time scaling |
| XP | ×6 | **×10** |
| Reward | — | **an upgrade on death** |
| Radius | ×1.5 | **×1.7** |
| Damage | ×1.3 | ×1.3 |

**Killing an elite yields an upgrade**, through the same path a chest uses. That is what makes each one a choice: fight it or leave it.

### Affixes

Every elite rolls one of five affixes, which changes how the fight is fought rather than how long it takes. The affix is announced with its effect when the elite spawns, named above its health bar, drawn with a mark of its own, and coloured to match on the minimap.

| Affix | Mark | Effect |
|---|---|---|
| 🛡️ Warder | A translucent dome, radius 220 | Ordinary foes inside it take **no damage at all** while it lives. It has to be killed first. **Never shields another elite** — see below |
| 🌿 Regenerative | Rising green motes | Heals **2% of maximum per second**, suppressed for 1.5s after any damage. Punishes poke, rewards committing. Measured: 114 HP recovered in 2s on a 2,850 HP elite left alone, and nothing at all under sustained fire |
| 🧬 Splitter | A dashed outline | On death leaves **four** of its own tier at 8% of its health. Killing it is not purely a gain |
| 👑 Warchief | A dashed aura, radius 200 | Foes inside move **30% faster** and hit **20% harder**. The pack becomes the threat |
| 🪨 Ironhide | A plated outline | Immune to **slows, pulls and paralysis**, and takes **25% less damage**. The explicit counter to Permafrost, Gravity Well and Overload |

Affected foes carry a ring of their own — cyan for warded, gold for driven — so it is visible which enemies an aura is reaching.

**Warchief's speed buff is applied under the 158 cap**, which has a consequence worth knowing. Measured late-game: a driven Ogre goes from 44 to 57 px/s, exactly ×1.3, but a driven Goblin stays at 158 because it was already pinned there. So the speed half of the affix works on five of the seven tiers and is absorbed entirely on Goblins and Dire Wolves in the late game. The damage half applies to everything regardless.

Left as is rather than worked around. "The already-fast tiers cannot be driven faster" is coherent, and the alternative — letting the affix exceed the cap — would undo the rule that nothing outruns a moving player.

**A Warder never shields another elite, and this is load-bearing.** The first implementation excluded only the Warder itself, which meant two Warders that drifted within 220px of each other shielded each other and neither could ever be damaged. Since every elite walks toward the player, they always drift together, so this was not an edge case: with affixes rolled uniformly from five and an elite every 150s, roughly a third of runs reaching 15 minutes would hit it, and about three quarters of runs reaching 30. Warder + Regenerative and Warder + Ironhide were unkillable the same way.

Measured before the fix: a fully maxed loadout dealt 516 damage to a mutually-warded pair over 15 seconds and killed neither. After: 5,843 damage and one dead. A lone Warder still shields the ordinary foes around it exactly as before.

**Warder and Warchief never do a lookup from inside `hurt`.** Both write a flag onto nearby foes once per frame on their own schedule, and `hurt` reads it. The alternative — scanning for a nearby aura on every hit — would turn an O(1) function called up to 129 times a frame into an O(n) scan.

At 10 minutes an elite Troll now carries roughly 12,500 HP.

## Scoring

A run is ranked by score, not by time survived. Time alone always put Easy on top, because softer enemies simply let you live longer.

```
score = (kills × 10 + seconds × 4 + level × 25) × tier multiplier × finish bonus
```

A run that reaches 30 minutes ends as a win and takes a **×1.3 finish bonus**. A multiplier rather than a flat number, so the tier ordering below is preserved automatically and Impossible is not flattened by a fixed amount. Finished runs carry a ★ on the board.

| Tier | Score multiplier |
|---|---|
| Easy | ×1 |
| Hard | ×1.8 |
| Impossible | ×3 |

Kills carry most of the weight, since they reflect what the run actually did rather than how long it lasted. The tier multiplier is **stored on each run** rather than looked up at display time, so retuning a tier later never revalues a board that is already set.

Worked example: a 10:50 Easy run with 1,500 kills at level 18 scores 18,050. A 4:20 Impossible run with 480 kills at level 11 scores 18,345 — less than half the time, and it still wins.

## Difficulty multipliers

Easy softens enemy health and contact damage. Hard and Impossible raise health, damage and spawn rate, leave XP alone, and barely touch speed.

The shape matters more than the size. A first attempt raised all five multipliers by a flat 10% and 25% and was reverted: speed is the sharpest of the five, and raising XP alongside the rest partly cancelled the extra difficulty. The tiers now lean on health and crowd density, which make a run harder without making it unfair — enemies you can still outrun, but not out-damage. Impossible nudges speed only 8%.

The hooks are wired into spawning already, so tuning is a single-table edit in `DIFFS`. Hard and Impossible have not been playtested.

## Where the difficulty currently sits

**The two sources of evidence are on different tiers, and were conflated until now.**

| Source | Tier | Result |
|---|---|---|
| Human playtests | **Hard** | 8:05, then 10:50, then 10 minutes with two artifacts |
| Scripted bot, and every headless measurement in this repo | **Easy** | ~10 minutes with a good Arcane Power draw, ~9 without |
| Anyone at all | **Impossible** | never played |

The bot and the harness default to Easy because they start from cleared local storage. Every per-spell damage figure quoted from the statistics panel so far is therefore an **Easy** figure, and every impression of how the game actually feels is a **Hard** one. They are not directly comparable and should not be averaged.

This matters for reading the spell balance. Hard carries ×1.25 enemy health, so time-to-kill is longer and sustained damage is worth relatively more than burst. The finding that the spells are broadly balanced, and that Chain Lightning's apparent dominance over Frost Cone was an early-game artefact, comes from **Hard** — the stricter test of the two, and the one to trust.

The bot is a weak oracle regardless: it dodges more consistently than a person and positions worse for Chain Lightning. Treat "the bot survived" as a floor, not a verdict.

### Impossible is the untested tier, and the speed cap bites it hardest

Impossible is the only tier with a speed multiplier (×1.08). Before the 158 cap, a late Dire Wolf on Impossible ran at 219 against Hard's 203; both now cap to 158. So the cap erased more of Impossible's distinctiveness than of Hard's, on the one tier nobody has played.

Impossible's remaining separation is health ×1.6, damage ×1.35 and spawn ×1.35 — all intact. But if it now feels like Hard with thicker crowds rather than its own tier, speed is no longer the lever, and the honest options are more density or a lower cap applied only to that tier.
