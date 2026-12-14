# Spells and passives

Every spell ranks up to 5. Rank 5 is an evolution that changes how the spell behaves rather than just raising its numbers.

Damage figures below are per hit before your Arcane Power multiplier, which starts at 1.0 and multiplies by 1.2 with each rank of that passive.

## Damage spells

These cast automatically on a cooldown and aim at your mouse cursor.

### Fireball — Common
Evolves into **Meteor Rain**.

A fireball that flies toward the cursor and explodes on impact.

| Rank | Damage | Projectiles | Blast radius |
|---|---|---|---|
| 1 | 18 | 1 | 55 |
| 2 | 22 | 2 | 62 |
| 3 | 26 | 2 | 69 |
| 4 | 30 | 3 | 76 |
| 5 | 34 | 3 | 83 |

Base cooldown 1.4s, cut to 1.19s at rank 5. The evolution additionally rains four meteors around the cursor for 45 damage each in a 95-radius blast.

### Chain Lightning — Common
Evolves into **Thunderstorm**.

Strikes the enemy nearest your cursor, then leaps to further enemies within 170 units of the last one hit.

| Rank | Damage | Chain jumps |
|---|---|---|
| 1 | 14 | 3 |
| 2 | 18 | 4 |
| 3 | 22 | 5 |
| 4 | 26 | 6 |
| 5 | 30 | 7 |

Base cooldown 1.0s, cut to 0.85s at rank 5, where it fires three separate chains at once. The highest-damage spell in the game, but it needs enemies clustered near the cursor and does nothing aimed at empty ground.

### Frost Shards — Common
Evolves into **Blizzard**.

A spread of piercing shards that chill what they hit, halving enemy speed for 1.5s.

| Rank | Damage | Shards | Pierce |
|---|---|---|---|
| 1 | 11 | 3 | 1 |
| 2 | 14 | 4 | 1 |
| 3 | 17 | 5 | 2 |
| 4 | 20 | 6 | 2 |
| 5 | 23 | 14 | 4 |

Base cooldown 1.1s, cut to 0.94s at rank 5, where the shards fire as a full ring instead of a forward spread.

### Thorn Wreath — Common
Evolves into **Verdant Storm**.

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

These are triggered by the player rather than cast automatically, and show live cooldowns on the skill bar.

### Arcane Shield — Uncommon
Evolves into **Aegis Nova**.

Absorbs one hit entirely, then recharges. No key needed; it blocks automatically while up.

| Rank | Recharge |
|---|---|
| 1 | 30s |
| 2 | 25s |
| 3 | 20s |
| 4 | 15s |
| 5 | 10s |

At rank 5, breaking the shield also deals 40 damage in a 120 radius.

### Blink — Uncommon
Press `Shift`. Evolves into **Phase Strike**.

A short teleport toward the cursor with 3s cooldown at every rank, plus a brief moment of invulnerability on arrival.

| Rank | Distance |
|---|---|
| 1 | 140 |
| 2 | 190 |
| 3 | 240 |
| 4 | 290 |
| 5 | 340 |

At rank 5 it deals 30 damage where you left and 40 where you land.

### Mirror Image — Rare
Press `Space`. Evolves into **Twin Phantoms**.

Summons a decoy that enemies chase instead of you, and that fires at nearby enemies for 45% of your damage.

| Rank | Duration | Decoy health | Cooldown |
|---|---|---|---|
| 1 | 6s | 40 | 16s |
| 2 | 7s | 50 | 14s |
| 3 | 8s | 60 | 12s |
| 4 | 9s | 70 | 10s |
| 5 | 10s | 80 | 8s |

Rank 5 summons two decoys at once.

### Gravity Well — Uncommon
Evolves into **Singularity**.

Drops a well at your cursor every 4s that slows everything inside it. Deals no damage of its own, so it is excluded from the opening spell choice — starting with it alone would leave you unable to kill anything.

| Rank | Radius | Slow | Duration |
|---|---|---|---|
| 1 | 108 | 37% | 3.5s |
| 2 | 126 | 46% | 4.0s |
| 3 | 144 | 55% | 4.5s |
| 4 | 162 | 64% | 5.0s |
| 5 | 180 | 70% | 5.5s |

The evolution also drags enemies toward the centre, which bunches them up for Chain Lightning.

## Passives

Passives have no rank cap except Regeneration, and stack additively unless noted.

| Passive | Rarity | Effect per rank |
|---|---|---|
| Arcane Power | Uncommon | ×1.2 spell damage, compounding |
| Quick Cast | Uncommon | ×0.9 spell cooldowns, compounding |
| Swift Boots | Common | ×1.08 move speed, compounding |
| Gem Magnet | Common | +40% pickup radius |
| Vitality | Common | +25 max health and heal 25 |
| Regeneration | Common | +0.2 health per second, pausing 3s after a hit. Caps at rank 5, which also grants +15 max health |

## How upgrades are offered

Upgrades come from level-ups, treasure chests found in the world, and a bonus power every 5 minutes.

The opening choice is restricted to the four damage spells. After that, each of the three choice slots rolls its rarity independently: Rare at 12%, otherwise Uncommon at 35%, otherwise Common. If the rolled tier has nothing left to offer, it falls through to the next tier rather than wasting the slot.
