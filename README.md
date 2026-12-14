# Thornfall

A fantasy survival game in the spirit of *Vampire Survivors*. Open `index.html` in a browser and play — no build step, no dependencies. The only asset is the background music in `assets/`.

## Controls

| Input | Action |
|---|---|
| `WASD` / arrow keys | Move |
| Mouse | Aim — spells fire toward your cursor |
| `Shift` | Blink (once unlocked, rebindable) |
| `Space` | Summon a mirror image (once unlocked, rebindable) |
| `E` | Spend a Soul Harvest charge (once held, rebindable) |
| `M` | Mute or unmute the music |
| `P` / `Esc` | Pause — rebind keys, restart or retire the run, hover a skill to see what you have |

Active abilities can be rebound from the **Key bindings** menu, reachable from the title screen and the pause screen. Click a binding, press the key you want. Binding a key another ability already uses swaps the two; keys the game reserves for movement, upgrade picks and pause are refused. A new active ability only needs an entry in `BINDS` to appear in the menu.

The skill bar keeps the active abilities as individual icons so their cooldowns stay visible, and collapses damage spells and passives into two groups. Hover a group to list what it holds.

The pause screen can **restart** the run — same difficulty, three fresh opening spells — or **retire** it, which scores it and ends it. A run that ends either way returns to the title screen rather than dropping straight into another one.

## Scoring

Runs are ranked by score, not by time survived: on Easy you simply live longer. `(kills × 10 + seconds × 4 + level × 25)` times the tier multiplier — ×1 on Easy, ×1.8 on Hard, ×3 on Impossible. See **[ENEMIES.md](ENEMIES.md)** for the reasoning.

Spells cast automatically on their own cooldowns. Your job is positioning and aim.

## Spells

You pick one of three damage spells to open with. Frost Cone is a permanent aura rather than a cast. Nine spells in all, each ranking up to 5, plus six passives. Fireball and Chain Lightning fork at rank 5 into a choice of two permanent paths; the rest still evolve automatically for now. Upgrades come from level-ups and treasure chests found in the world.

Every 5 minutes an **artifact** surfaces instead: a separate, stronger tier that never appears anywhere else — a full heal with extra health, richer gems, a charge that saves you from one fatal blow, or a single-use pull of every gem on the map.

See **[SPELLS.md](SPELLS.md)** for the full list with per-rank numbers, rarities and how the upgrade rolls work.

## Enemies

Tiers arrive over time and ramp in gradually: slimes, goblins, hobgoblins, dire wolves, orcs, ogres, then trolls. An elite version of the strongest current tier appears every minute, marked with a gold glow and shown on the minimap.

Enemy health, damage and speed all scale with elapsed time. See **[ENEMIES.md](ENEMIES.md)** for base stats, the scaling formulas and spawn rates.

## World

Procedurally scattered trees, rocks and fallen logs block both you and your enemies. Each comes in three forms — broadleaf, conifer and birch trees; boulders, stone clusters and angular outcrops — and logs vary in length, thickness and angle, some with branches and twigs, moss patches, or a splintered rather than a clean-cut end.

The minimap in the top-right shows your position, elite enemies, and an arrow pointing toward off-screen treasure chests.

## Repository

| File | What it holds |
|---|---|
| `index.html` | The whole game — logic, rendering and styling in one file |
| `assets/music.mp3` | Background music |
| `SPELLS.md` | Every spell and passive, with per-rank numbers |
| `ENEMIES.md` | Enemy stats, time scaling, spawn rates and elites |
| `IDEAS.md` | Backlog of things not built yet |

## Credits

Designed and built with [Claude](https://claude.ai). Licensed under GPL-3.0.
