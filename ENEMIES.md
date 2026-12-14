# Enemies and spawning

Reference for balancing. Everything here is read from `index.html`; if you change a number in one place, change it in the other.

## Baseline v1

Everything on this page is **Baseline v1**: the tuned reference configuration, frozen at commit `5c3f677`. All three difficulty tiers currently run it unmodified.

Difficulty is expressed as multipliers on top of this baseline, never by editing the baseline itself. To make a tier easier or harder, change its row in `DIFFS`; leave `ET`, `TIERS` and the spawn curve alone. That way the reference stays recoverable and every tier is described relative to one known-good point.

To see exactly what Baseline v1 was:

```
git show 5c3f677:index.html
git diff 5c3f677 -- index.html    # what has changed since
```

Full SHA: `5c3f677bd2340bc66170c359cbe4664832048ab7`

## Base stats

These are the values at the start of a run, before any time scaling.

| Enemy | First seen | HP | Speed | Contact damage | Radius | XP | Weight |
|---|---|---|---|---|---|---|---|
| Slime | 0:00 | 14 | 55 | 8 | 13 | 1 | 5 |
| Goblin | 0:15 | 12 | 92 | 7 | 11 | 1 | 4 |
| Hobgoblin | 1:00 | 40 | 68 | 11 | 15 | 2 | 3 |
| Dire Wolf | 1:30 | 24 | 135 | 9 | 12 | 2 | 2 |
| Orc | 2:30 | 95 | 58 | 16 | 19 | 4 | 3 |
| Ogre | 4:00 | 230 | 44 | 24 | 28 | 10 | 2 |
| Troll | 6:00 | 520 | 42 | 30 | 34 | 20 | 2 |

Speed is pixels per second; the player moves at 170 before Swift Boots. Weight is the relative chance of being picked once the type is available, before the ramp and fade below.

Every enemy walks straight at the player, or at a Mirror Image decoy when one is closer. Hitting an obstacle makes it veer sideways for 0.5s rather than grind against the collision circle.

## Time scaling

Applied at spawn, so an enemy keeps the stats it was born with.

| Stat | Formula | At 5 min | At 10 min | At 20 min |
|---|---|---|---|---|
| HP | `×min(5, 1 + t/300)` | 2.0× | 3.0× | 5.0× (capped) |
| Speed | `×(1 + min(t/600, 0.6))` | 1.5× | 1.6× (capped) | 1.6× |
| Damage | `×(1 + t/900)` | 1.33× | 1.67× | 2.33× |
| XP | `×min(5, 1 + t/300)` | 2.0× | 3.0× | 5.0× (capped) |

XP scales with HP on purpose: without it, levelling stalls exactly when enemy health climbs, and the run dies in a spiral it cannot recover from.

The speed cap matters more than it looks. At 1.6× a Dire Wolf moves at 216 against the player's 170, so from about 6 minutes on, walking away stops working and the run depends on Blink, Gravity Well and positioning.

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

One every 60 seconds, always the strongest tier unlocked so far, announced with a banner and marked on the minimap.

| Property | Multiplier |
|---|---|
| HP | ×5 on top of time scaling |
| Damage | ×1.3 |
| XP | ×6 |
| Radius | ×1.5 |

A gold glow and a health bar mark them. At 10 minutes an elite Troll carries roughly 7,800 HP.

## Difficulty multipliers

Easy softens enemy health and contact damage to 80% of baseline, leaving spawn rate and XP untouched. Hard raises every multiplier 10% above baseline and Impossible 25%.

Raising `xp` alongside the rest means the harder tiers also level you faster, which partly offsets the tougher enemies rather than compounding them. Raising `spd` is the sharpest of the five: on Impossible a late Dire Wolf moves at roughly 270 against the player's 170, so outrunning anything stops being an option.

| Tier | HP | Speed | Damage | Spawn | XP |
|---|---|---|---|---|---|
| Easy | 0.8 | 1.0 | 0.8 | 1.0 | 1.0 |
| Hard | 1.1 | 1.1 | 1.1 | 1.1 | 1.1 |
| Impossible | 1.25 | 1.25 | 1.25 | 1.25 | 1.25 |

The hooks are wired into spawning already, so tuning is a single-table edit in `DIFFS`. None of these tiers has been playtested yet.

## Where the difficulty currently sits

A scripted bot that kites consistently and never panics reaches 10 minutes when it draws Arcane Power well, and dies around 9 minutes when it does not. A human playtest reached 10:50. The outcome turns on build quality rather than on the clock, which is the intent.

The bot is a weak oracle for this: it dodges more consistently than a person and positions worse for Chain Lightning. Treat "the bot survived" as a floor, not a verdict.
