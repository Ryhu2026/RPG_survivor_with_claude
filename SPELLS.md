# Spells and passives

Every spell ranks up to 5, and rank 5 cuts its cooldown by 15%.

What rank 5 *does* depends on the spell. Frost Cone, Fireball and Chain Lightning now **fork**: taking their fifth rank opens a choice of two paths, and the one you pick is permanent for that run. The remaining spells still evolve automatically into a single fixed form; they will be converted to forks as their paths are designed.

Damage figures are per hit before your Arcane Power multiplier, which starts at 1.0 and multiplies by 1.2 with each rank of that passive.

The in-game cards carry a one-line summary only, so they stay clear of the hotkey badge. The numbers below are the full picture.

## Damage spells

These cast automatically on a cooldown and aim at your mouse cursor. Only these four can appear as your opening choice — a run that started with a utility spell could kill nothing, earn no XP, and never be offered a second spell.

### Fireball — Common
Evolves into **Meteor Rain**. Colour `#9B111E`.

A fireball that flies toward the cursor and explodes on impact.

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
Evolves into **Thunderstorm**. Colour: layered `#2348D8` → `#6FA8FF` → white.

Strikes the enemy nearest your cursor, then leaps to further enemies within 170 units of the last one hit. Plays a synthesised strike, but only when it actually connects — aimed at empty ground it is silent.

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

A permanent cone of frost that travels with you, pointing **in the direction you are walking** rather than toward the cursor. It is the one spell aimed with your feet, so it rewards charging through a crowd instead of kiting away from one. There is no cast and nothing to time: anything standing in it takes damage every 0.45s.

| Rank | Damage per tick | Reach | Effective DPS |
|---|---|---|---|
| 1 | 5.2 | 127 | ~11.6 |
| 2 | 6.4 | 139 | ~14.2 |
| 3 | 7.6 | 151 | ~16.9 |
| 4 | 8.8 | 163 | ~19.6 |
| 5 | 10.0 | 175 | ~22.2 |

The arc is 60°. Damage and reach climb only slightly per rank; the spell's value is that it never misses and never needs aiming. Quick Cast shortens the tick interval, so it still helps here. Standing still, the cone holds the last direction you moved.

Rank 5 forks:

| Path | Effect |
|---|---|
| **Permafrost** | Foes caught in the cone are chilled to half speed for 1.2s |
| **Blizzard** | The cone opens into a full ring around you, hitting in every direction |

The base cone no longer chills on its own — that moved into Permafrost so the fork is a real decision. Blizzard trades the chill for all-round coverage and stops caring which way you face.

### Thorn Wreath — Common
Evolves into **Verdant Storm**. Colour `#7dff8a`.

Leaves orbit you and shred anything they touch. No aiming required; each enemy can be hit once every 0.4s.

| Rank | Damage | Leaves | Orbit radius |
|---|---|---|---|
| 1 | 9 | 3 | 74 |
| 2 | 12 | 4 | 78 |
| 3 | 15 | 5 | 82 |
| 4 | 18 | 6 | 86 |
| 5 | 21 | 8 + 5 | 105 and 60 |

The evolution adds a second inner ring spinning the opposite way.

## Active abilities

Triggered by the player. These stay as individual icons on the skill bar with their cooldown shading visible, and small pips under the character light up when one is ready.

Blink, Mirror Image and Soul Harvest are rebindable from the **Key bindings** menu on the title and pause screens. Defaults are `Shift`, `Space` and `E` (Soul Harvest, once you hold one).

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
Evolves into **Singularity**. Colour `#b07bff`.

Drops a well at your cursor every 4s that slows everything inside it. Deals no damage of its own, which is why it is excluded from the opening choice.

| Rank | Radius | Slow | Duration |
|---|---|---|---|
| 1 | 108 | 37% | 3.5s |
| 2 | 126 | 46% | 4.0s |
| 3 | 144 | 55% | 4.5s |
| 4 | 162 | 64% | 5.0s |
| 5 | 180 | 70% | 5.5s |

The evolution also drags enemies toward the centre, which bunches them up for Chain Lightning.

## Passives

Passives have no rank cap except Regeneration.

| Passive | Rarity | Effect per rank | Stacking |
|---|---|---|---|
| Arcane Power | Uncommon | ×1.2 spell damage | Compounding |
| Quick Cast | Uncommon | ×0.9 spell cooldowns | Compounding |
| Swift Boots | Common | ×1.08 move speed | Compounding |
| Gem Magnet | Common | +40% pickup radius | Additive |
| Vitality | Common | +25 max health, heals 25 | Additive |
| Regeneration | Common | +0.2 health per second | Additive, caps at rank 5 |
| Armor | Common | Every hit deals 0.5 less damage | Additive, linear |

Arcane Power compounds on purpose. A flat +0.2 on a multiplier starting at 1.0 is worth +20% on the first pick but only +7% on the tenth, so damage flattened exactly as enemy health kept climbing.

Regeneration pauses for 3 seconds after you take a hit, and rank 5 also grants +15 max health. Neither detail fits on the card.

Armor subtracts a flat amount before the hit lands and never reduces a hit below 1, so it cannot make you untouchable. It is worth most against swarms of weak enemies and least against a late troll.

## Paths still to design

Thorn Wreath, Arcane Shield, Blink, Mirror Image and Gravity Well still evolve automatically into a single fixed form. Each needs two paths defined; adding them is a `BR` entry plus the branch behaviour in `cast`.

## Artifacts

A tier of their own, offered **only** by the boon that surfaces every 5 minutes. They never appear on level-up or from a treasure chest, so each one is an event rather than a filler pick. Cards carry a white-burgundy-red border instead of a flat rarity colour.

Three of the four are offered each time, and repeats stack.

| Artifact | Effect |
|---|---|
| Soul Harvest | One charge. Press `E` to pull in every gem on the map at once, then it is spent until you pick it up again |
| Heart of the Grove | +60 max health and a full heal |
| Avarice | ×1.5 XP from every gem |
| Second Heart | Survives one fatal blow at half health, with a shockwave; your shield refills |

Soul Harvest is the only artifact you trigger rather than simply gain. It sits pinned on the skill bar showing its charge count, greys out when spent, and its key is rebindable like any other active. Holding it until the field is thick with gems can chain several level-ups at once.

Deliberately **not** in the pool: flat damage, move-speed and cooldown multipliers. They made every other choice irrelevant.

## How upgrades are offered

Upgrades come from level-ups, treasure chests found in the world, and a bonus power every 5 minutes.

The opening choice is restricted to the four damage spells. After that, each of the three choice slots rolls its rarity independently and in order:

| Tier | Chance | Border |
|---|---|---|
| Rare | 12% | Blue |
| Uncommon | 35% of what remains | Green |
| Common | otherwise | White |

If the rolled tier has nothing left to offer, the slot falls through to the next tier rather than being wasted. A maxed spell shows gold instead of its rarity colour. Artifacts sit outside this roll entirely.

XP needed per level grows 35% each level: 5, 10, 17, 26, 39, 56, 79, 110, 152, 209, 286 and so on.
