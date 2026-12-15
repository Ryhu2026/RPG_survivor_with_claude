# Thornfall

A fantasy survival game in the spirit of *Vampire Survivors*. Spells cast themselves; your job is positioning and aim.

Open `index.html` in a browser and play. No build step, no dependencies. The only assets are three audio files in `assets/`: the background music, and one short effect each for Soul Harvest and Eviscerate.

## Controls

| Input | Action |
|---|---|
| `WASD` / arrow keys | Move |
| Mouse | Aim |
| `Shift` | Blink |
| `Space` | Mirror Image |
| `E` | Soul Harvest |
| `Q` | Eviscerate |
| `M` | Mute all sound |
| `P` / `Esc` | Pause |

The four ability keys are rebindable from **Key bindings**, on both the title and pause screens. Pause also offers **Restart run**, which keeps your difficulty and deals three fresh opening spells, and **Retire run**, which scores and ends it.

**Glossary**, beside it on both screens, lists every power in the game — spells, actives, passives, artifacts and the rank-5 paths. Anything you have not been offered yet stays locked, so the slot is visible but its contents are not.

**Developer**, on the title screen, drops you into a run at any point from 0 to 30 minutes with a loadout you compose — any spell, rank, path, passive or artifact, and an optional god mode. Developer runs are never added to your best runs.

At the end of a run, **Run details** breaks down damage by spell, what was taken, blocked and healed, and what you collected.

## A run

Pick one of three damage spells and survive. Level-ups, treasure chests and elite kills offer upgrades; every 5 minutes an **artifact** surfaces instead, from a stronger tier that appears nowhere else.

A run ends at **30 minutes** as a win, worth a 30% score bonus and a ★ on the board.

Spells rank up to 5. Six of the nine fork there into a choice of two permanent paths.

Enemies arrive in tiers — slimes through to trolls — growing tougher and more numerous as the clock runs. They also grow faster, up to a hard cap below your own speed: nothing can ever catch you by outrunning you. Every 150 seconds an **elite** arrives carrying one of five affixes that changes how the fight is fought, and killing it yields an upgrade.

Runs are ranked by **score**, not time survived, so a short run on a harder tier can outrank a long one on Easy.

## Documentation

| File | What it holds |
|---|---|
| **[SPELLS.md](SPELLS.md)** | Every spell, path and passive, with per-rank numbers and how upgrades are rolled |
| **[ENEMIES.md](ENEMIES.md)** | Enemy stats, time scaling, spawn rates, elites, difficulty tiers, scoring, and the baseline history |
| **[IDEAS.md](IDEAS.md)** | Backlog, and a record of what was tried and dropped |
| **[PROPOSALS.md](PROPOSALS.md)** | Implementation plans for the open backlog items, and the order to build them in |

The game itself is one file: `index.html`.

Run `node tools/doc-audit.js` after any change that moves a number or renames something. It reads the real tables out of the source and checks the documentation still matches, so a stale figure or a silently dropped section fails loudly instead of sitting there for weeks.

## Credits

Designed and built with [Claude](https://claude.ai). Licensed under GPL-3.0.
