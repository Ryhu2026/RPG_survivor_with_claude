# Spells and passives

Every spell ranks up to 5, and rank 5 cuts its cooldown by 15%.

What rank 5 *does* depends on the spell. Six of the nine now **fork**: Fireball, Frost Cone, Chain Lightning, Thorn Wreath, Gravity Well and Arcane Missile. Taking their fifth rank opens a choice of two paths, and the one you pick is permanent for that run. Arcane Shield, Blink and Mirror Image still evolve automatically into a single fixed form; they will be converted to forks as their paths are designed.

Damage figures are per hit before your Arcane Power multiplier, which starts at 1.0 and multiplies by 1.2 with each rank of that passive.

The in-game cards carry a one-line summary only, so they stay clear of the hotkey badge. The numbers below are the full picture.

Run details, on the end screen, reports what each spell actually dealt in a run, with the path it took named beside it. It counts damage *applied* rather than dealt, so overkill does not flatter the spells that tick many small hits.

## Damage spells

Only these five can appear as your opening choice — a run that started with a utility spell could kill nothing, earn no XP, and never be offered a second spell.

Three of them cast on a cooldown and aim at the cursor (Fireball, Chain Lightning, Arcane Missile). Frost Cone is a permanent aura held toward the cursor, and Thorn Wreath orbits you with no aiming at all.

### Fireball — Common
Forks at rank 5. Colour `#9B111E`.

A comet that flies toward the cursor and explodes on impact: a forked flame tail along its line of travel, a banded core and a few sparkles. It was a plain red disc until the Arcane Missile's teal disc made the pair indistinguishable at speed — the shape, not the hue, is what separates them now, and the tail also shows which way a shot is heading.

| Rank | Damage | Projectiles | Blast radius |
|---|---|---|---|
| 1 | 18 | 1 | 55 |
| 2 | 22 | 2 | 62 |
| 3 | 26 | 2 | 69 |
| 4 | 30 | 3 | 76 |
| 5 | 34 | 3 | 83 |

Base cooldown 1.4s, 1.19s at rank 5. Rank 5 forks:

| Path | Effect |
|---|---|
| **Meteor Strike** | Each cast also drops four meteors around the cursor for 45 damage in a 95 radius, telegraphed by a ring before they land |
| **Immolation** | Every blast sets its targets alight for 4s, burning 4% of their *current* health every 0.5s |

Immolation is percentage-based, so it scales with how tough the target is rather than with your damage. Against a full-health ogre it strips roughly a third; against a slime it is almost nothing. It cannot land a killing blow on its own.

### Chain Lightning — Common
Forks at rank 5. Colour: layered `#2348D8` → `#6FA8FF` → white.

Strikes the enemy nearest your cursor, then leaps to further enemies within 170 units of the last one hit. It once carried a synthesised strike sound; that was dropped along with every other spell effect (see `IDEAS.md` item 3).

| Rank | Damage | Chain jumps |
|---|---|---|
| 1 | 14 | 3 |
| 2 | 18 | 4 |
| 3 | 22 | 5 |
| 4 | 26 | 6 |
| 5 | 30 | 7 |

Base cooldown 1.0s, 0.85s at rank 5. It needs enemies clustered near the cursor and does nothing aimed at empty ground. Rank 5 forks:

| Path | Effect |
|---|---|
| **Overload** | Each enemy struck has a 40% chance to be rooted in place for 0.2s |
| **Thunderhead** | A storm cloud forms over the densest crowd and strikes it every 0.55s for 5s, up to two clouds at once |

Both paths dropped the old three-chains-at-once evolution, which is the deliberate short-term weakening noted above. Overload is control at range; Thunderhead is sustained area damage that keeps working while you reposition.

### Frost Cone — Common
Forks at rank 5. Colour `#1668D8`.

A permanent cone of frost held out toward your cursor, travelling with you. There is no cast and nothing to time: anything standing in it takes damage every 0.45s, and it cannot miss. Snow drifts outward through it, so the area it covers is readable at a glance even in a crowd.

| Rank | Damage per tick | Reach | DPS per enemy |
|---|---|---|---|
| 1 | 9.2 | 139 | ~20 |
| 2 | 11.4 | 153 | ~25 |
| 3 | 13.6 | 167 | ~30 |
| 4 | 15.8 | 181 | ~35 |
| 5 | 18.0 | 195 | ~40 |

The arc is 66°. With five enemies inside at rank 5 that is roughly 200 DPS in total, which puts it alongside Chain Lightning's ~247 — the trade being that the cone needs no clustering and never whiffs, while lightning hits harder when the crowd cooperates.

Quick Cast shortens the tick interval, so it helps here as much as anywhere.

Rank 5 forks:

| Path | Effect |
|---|---|
| **Permafrost** | Foes caught in the cone are chilled to half speed for 1.2s |
| **Blizzard** | The cone opens into a full ring around you, hitting in every direction |

The base cone does not chill on its own — that lives in Permafrost so the fork is a real decision. Blizzard trades the chill for all-round coverage.

### Thorn Wreath — Common
Forks at rank 5. Colour `#7dff8a`.

Leaves orbit you and shred anything they touch. No aiming required; each enemy can be hit once every 0.4s. It is the one spell that only pays out at close range, so both of its paths reward standing in the crowd.

| Rank | Damage | Leaves | Orbit radius |
|---|---|---|---|
| 1 | 9 | 3 | 74 |
| 2 | 12 | 4 | 78 |
| 3 | 15 | 5 | 82 |
| 4 | 18 | 6 | 86 |
| 5 | 21 | 7 | 90 |

**Thornburst** — every tenth hit flings the whole ring outwards and hauls it back, a 0.55s sweep out to roughly 2.3× the resting radius. During the sweep the leaves are larger, their hit radius grows from 11 to 17, and the re-hit timer drops from 0.4s to 0.16s, so the pass connects with everything it crosses. Reaches foes the wreath normally never touches.

**Bramble Tithe** — anything the thorns touch is marked, and its gem is worth 20% more XP when it dies. The mark is set on the hit, not on the kill, so a foe that brushes the wreath and dies to a fireball still pays. Multiplies with Avarice.

## Active abilities

Triggered by the player. These stay as individual icons on the skill bar with their cooldown shading visible, and small pips under the character light up when one is ready.

Blink, Mirror Image, Soul Harvest and Eviscerate are rebindable from the **Key bindings** menu on the title and pause screens. Defaults are `Shift`, `Space`, `E` and `Q`; the two artifacts only appear once you hold a charge.

### Arcane Shield — Uncommon
Evolves into **Aegis Nova**. Colour `#FFC24D`.

Absorbs one hit entirely, then recharges. No key needed; it blocks automatically while up, and shows as a gold ring around the player.

| Rank | Recharge |
|---|---|
| 1 | 30s |
| 2 | 25s |
| 3 | 20s |
| 4 | 15s |
| 5 | 10s |

At rank 5, breaking the shield also deals 40 damage in a 130 radius.

### Blink — Uncommon
Default `Shift`. Evolves into **Phase Strike**. Colour `#c9a3ff`.

A short teleport toward the cursor with a 3s cooldown at every rank, plus a brief moment of invulnerability on arrival. Collides with obstacles, so it will not put you inside a tree.

| Rank | Distance |
|---|---|
| 1 | 140 |
| 2 | 190 |
| 3 | 240 |
| 4 | 290 |
| 5 | 340 |

At rank 5 it deals 30 damage where you left and 40 where you land.

### Mirror Image — Rare
Default `Space`. Evolves into **Twin Phantoms**. Colour `#ffb3f0`.

Summons a decoy that enemies chase instead of you when it is meaningfully closer to them, and that fires at nearby enemies for 45% of your damage.

| Rank | Duration | Decoy health | Cooldown |
|---|---|---|---|
| 1 | 6s | 40 | 16s |
| 2 | 7s | 50 | 14s |
| 3 | 8s | 60 | 12s |
| 4 | 9s | 70 | 10s |
| 5 | 10s | 80 | 8s |

Rank 5 summons two decoys at once.

### Gravity Well — Uncommon
Forks at rank 5. Colour `#8a5fd0`.

Drops a well at your cursor every 4s. On its own it only slows — it deals no damage, which is why it is excluded from the opening choice.

| Rank | Radius | Slow | Duration |
|---|---|---|---|
| 1 | 108 | 37% | 3.5s |
| 2 | 126 | 46% | 4.0s |
| 3 | 144 | 55% | 4.5s |
| 4 | 162 | 64% | 5.0s |
| 5 | 180 | 70% | 5.5s |

Rank 5 forks:

| Path | Effect |
|---|---|
| **Event Horizon** | The well hauls everything caught steadily into its centre |
| **Crush** | The well grinds down what it holds, dealing 20 damage every 0.5s at rank 5 |

Event Horizon is a setup tool — it bunches a crowd into one spot for Chain Lightning, Meteor Strike or the Frost ring. The pull is scaled by distance: full strength within the visible dark core (42% of the radius), and 16% of it beyond. Uniform pull across the whole well was far too strong. Crush makes the well a damage source in its own right but leaves foes where they stand.

### Arcane Missile — Common
Forks at rank 5. Colour `#2BD9C4`.

Fires a homing missile every 1.3s at the **sturdiest** enemy within 640 units, not the nearest. It steers onto its target in flight and re-acquires if that target dies, so it rarely wastes a shot. The one spell that reliably answers an elite while everything else is busy with the crowd.

| Rank | Damage |
|---|---|
| 1 | 22 |
| 2 | 28 |
| 3 | 34 |
| 4 | 40 |
| 5 | 46 |

Rank 5 forks:

| Path | Effect |
|---|---|
| **Barrage** | Three missiles per cast, each sent at a different one of the three sturdiest foes |
| **Lance** | A single missile that drives through up to four enemies |

Barrage is the answer to several elites at once; Lance to a line of foes stacked behind a tank.

## Passives

Passives have no rank cap except Regeneration. The skill bar flyout reports the **running total** a passive has reached, not what one more rank would add — two ranks of Swift Boots read as +16.6%, not +8%.

| Passive | Rarity | Effect per rank | Stacking |
|---|---|---|---|
| Arcane Power | Uncommon | ×1.2 spell damage | Compounding |
| Quick Cast | Uncommon | ×0.9 spell cooldowns | Compounding |
| Swift Boots | Common | ×1.08 move speed | Compounding |
| Gem Magnet | Common | +40% pickup radius | Additive |
| Vitality | Common | +25 max health, heals 25 | Additive |
| Regeneration | Common | +0.2 health per second | Additive, caps at rank 5 |
| Armor | Common | Every hit deals 0.5 less damage | Additive, linear |

**Arcane Power compounds on purpose.** A flat +0.2 on a multiplier starting at 1.0 is worth +20% on the first pick but only +7% on the tenth, so damage used to flatten exactly as enemy health kept climbing.

**Quick Cast reaches every spell**, including the two with no cast timer: it shortens Frost Cone's damage tick and speeds up Thorn Wreath's orbit. The orbit speed matters more than the re-hit timer there, since how often a leaf sweeps past is the real limit.

**Regeneration** pauses for 3 seconds after you take a hit, and rank 5 also grants +15 max health.

**Armor** subtracts before the hit lands and never reduces one below 1, so it cannot make you untouchable. Worth most against swarms of weak enemies, least against a late troll.

**Armor is measurably the weakest node in the game.** Bot runs on Hard with identical loadouts, varying only the defensive passive: Armor ×5 turns 6–7% of incoming damage and Armor ×10 turns 13–16%, while Vitality ×5 — the same rarity, half the picks — roughly doubles survival. The cause is structural: Armor subtracts a fixed 0.5 per rank from a hit whose size grows all run, so it decays from useful to negligible exactly as the danger rises. See `IDEAS.md` item 16.

## Paths still to design

Arcane Shield, Blink and Mirror Image still evolve automatically into a single fixed form. Each needs two paths defined; adding them is a `BR` entry plus the branch behaviour in `cast`.

## Artifacts

A tier of their own, offered **only** by the boon that surfaces every 5 minutes. They never appear on level-up or from a treasure chest, so each one is an event rather than a filler pick. Cards carry a white-burgundy-red border instead of a flat rarity colour.

Three of the five are offered each time, and repeats stack.

| Artifact | Effect |
|---|---|
| Soul Harvest | One charge. Press `E` to pull in every gem on the map at once, then it is spent until you pick it up again. Each gem pays out as it reaches you, not on cast, so a big harvest chains level-ups as the souls land |
| Eviscerate | One charge. Press `Q` to slay everything on screen, dropping all its experience |
| Heart of the Grove | +60 max health and a full heal |
| Avarice | ×1.5 XP from every gem |
| Second Heart | Survives one fatal blow at half health, with a shockwave; your shield refills |

Soul Harvest and Eviscerate are the two artifacts you trigger rather than simply gain. Eviscerate reaches only what is on screen, so anything beyond the viewport walks in untouched — the timing matters as much as the charge.

Both carry a short sound: a low pull for Soul Harvest, a bell for Eviscerate. They are the only sound effects in the game, and the mute button silences them along with the music.

Each sits pinned on the skill bar showing its charge count, greys out when spent, and its key is rebindable like any other active. Holding Soul Harvest until the field is thick with gems can chain several level-ups at once.

Deliberately **not** in the pool: flat damage, move-speed and cooldown multipliers. They made every other choice irrelevant.

## The glossary

Every entry below is also in the game, on the **Glossary** screen reachable from the title and pause menus. It is gated by discovery: a spell, passive, artifact or path appears only once it has been offered on a card at least once, and until then its row shows a lock and a count. Discovery is stored per browser in `arcaneSeen` and carries across runs.

## How upgrades are offered

Upgrades come from level-ups, treasure chests found in the world, **killing an elite**, and a bonus power every 5 minutes.

The opening choice is restricted to the five damage spells. After that, each of the three choice slots rolls its rarity independently and in order:

| Tier | Chance | Border |
|---|---|---|
| Rare | 12% | Blue |
| Uncommon | 35% of what remains | Green |
| Common | otherwise | White |

If the rolled tier has nothing left to offer, the slot falls through to the next tier rather than being wasted. A maxed spell shows gold instead of its rarity colour. Artifacts sit outside this roll entirely.

XP needed per level grows 35% each level: 5, 10, 17, 26, 39, 56, 79, 110, 152, 209, 286 and so on.
