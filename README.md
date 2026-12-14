# Arcane Survivors

A bright arcane-fantasy survival game in the spirit of *Vampire Survivors*, built as a single self-contained HTML file. Open `index.html` in a browser and play — no build step, no dependencies.

## Controls

| Input | Action |
|---|---|
| `WASD` / arrow keys | Move |
| Mouse | Aim — spells fire toward your cursor |
| `Shift` | Blink (once unlocked, rebindable) |
| `Space` | Summon a mirror image (once unlocked, rebindable) |
| `P` / `Esc` | Pause — rebind keys, hover a skill to see what you have |

Both active abilities can be rebound from the title screen or the pause menu. Click a binding, press the key you want. Binding a key the other ability already uses swaps the two; keys the game reserves for movement, upgrade picks and pause are refused.

The skill bar keeps the active abilities as individual icons so their cooldowns stay visible, and collapses damage spells and passives into two groups. Hover a group to list what it holds.

Spells cast automatically on their own cooldowns. Your job is positioning and aim.

## Spells

Eight spells, each ranking up to 5 where it evolves into a stronger form, plus six passives. Upgrades come from level-ups, treasure chests found in the world, and a bonus power every 5 minutes.

See **[SPELLS.md](SPELLS.md)** for the full list with per-rank numbers, rarities and how the upgrade rolls work.

## Enemies

Tiers arrive over time and ramp in gradually: slimes, goblins, hobgoblins, dire wolves, orcs, ogres, then trolls. An elite version of the strongest current tier appears every minute, marked with a gold glow and shown on the minimap.

Enemy health, damage and speed all scale with elapsed time. Health caps at 5×.

## World

Procedurally scattered trees, rocks and fallen logs block both you and your enemies. The minimap in the top-right shows your position, elite enemies, and an arrow pointing toward off-screen treasure chests.

## Repository

| File | What it holds |
|---|---|
| `index.html` | The whole game — logic, rendering and styling in one file |
| `SPELLS.md` | Every spell and passive, with per-rank numbers |
| `IDEAS.md` | Backlog of things not built yet |

## Credits

Designed and built with [Claude](https://claude.ai). Licensed under GPL-3.0.
