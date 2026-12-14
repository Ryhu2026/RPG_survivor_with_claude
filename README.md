# Arcane Survivors

A bright arcane-fantasy survival game in the spirit of *Vampire Survivors*, built as a single self-contained HTML file. Open `index.html` in a browser and play — no build step, no dependencies.

## Controls

| Input | Action |
|---|---|
| `WASD` / arrow keys | Move |
| Mouse | Aim — spells fire toward your cursor |
| `Shift` | Blink (once unlocked) |
| `Space` | Summon a mirror image (once unlocked) |
| `P` / `Esc` | Pause — hover a skill icon to see what it does |

Spells cast automatically on their own cooldowns. Your job is positioning and aim.

## Spells

Each spell ranks up to 5, where it evolves into a stronger form.

| Spell | Rarity | Evolution | Notes |
|---|---|---|---|
| Fireball | Common | Meteor Rain | Explodes on impact |
| Chain Lightning | Common | Thunderstorm | Leaps between nearby enemies |
| Frost Shards | Common | Blizzard | Piercing, chills enemies |
| Thorn Wreath | Common | Verdant Storm | Orbits you, no aiming needed |
| Arcane Shield | Uncommon | Aegis Nova | Blocks one hit, then recharges |
| Blink | Uncommon | Phase Strike | Short teleport toward the cursor |
| Gravity Well | Uncommon | Singularity | Slows enemies, deals no damage |
| Mirror Image | Rare | Twin Phantoms | Decoy that distracts and fights |

Passives: Arcane Power, Quick Cast (both Uncommon), Swift Boots, Gem Magnet, Vitality, Regeneration (Common).

Upgrades are offered on level-up, from treasure chests found in the world, and as a bonus power every 5 minutes. Each choice slot rolls Rare first, then Uncommon, then Common.

## Enemies

Tiers arrive over time and ramp in gradually: slimes, goblins, hobgoblins, dire wolves, orcs, ogres, then trolls. An elite version of the strongest current tier appears every minute, marked with a gold glow and shown on the minimap.

Enemy health, damage and speed all scale with elapsed time. Health caps at 5×.

## World

Procedurally scattered trees, rocks and fallen logs block both you and your enemies. The minimap in the top-right shows your position, elite enemies, and an arrow pointing toward off-screen treasure chests.

## Credits

Designed and built with [Claude](https://claude.ai). Licensed under GPL-3.0.
