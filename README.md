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

Pick one of three damage spells and survive. Level-ups and treasure chests offer upgrades, and a slain elite drops a chest of its own; every 5 minutes an **artifact** surfaces instead, from a stronger tier that appears nowhere else.

A run ends at **30 minutes** as a win, worth a 30% score bonus and a ★ on the board.

Spells rank up to 5. Seven of the nine fork there into a choice of two permanent paths.

Enemies arrive in tiers — slimes through to trolls — growing tougher and more numerous as the clock runs. They also grow faster, up to a hard cap below your own speed: nothing can ever catch you by outrunning you. Every 150 seconds an **elite** arrives carrying one of five affixes that changes how the fight is fought, and killing it yields an upgrade.

Runs are ranked by **score**, not time survived, so a short run on a harder tier can outrank a long one on Easy.

## The one rule

**Every change to the code is reflected in the documentation, in the same commit.** Which file to update, and why this is enforced rather than hoped for, is in [CLAUDE.md](CLAUDE.md). Run `node tools/doc-audit.js     # docs still describe the game
node tools/audit-mutate.js  # the audit still catches things` before committing; a git hook can do it for you.

## Documentation

Five files, each with one job.

| File | What it holds |
|---|---|
| **[SPELLS.md](SPELLS.md)** | What every spell, path, passive and artifact does, with per-rank numbers |
| **[ENEMIES.md](ENEMIES.md)** | Enemy stats, scaling, spawning, elites, difficulty and scoring |
| **[IDEAS.md](IDEAS.md)** | What is not built yet, how to build it, and in what order |
| **[DECISIONS.md](DECISIONS.md)** | Why things are the way they are: what was measured, what was rejected, what was reversed |
| **[REFERENCE.md](REFERENCE.md)** | Exact colours, constants, formulas and the code tables that hold them |

The first three answer "what" and "what next". **DECISIONS** is the archive — nobody needs to read it start to finish, but when a number looks arbitrary, the reason is in there. **REFERENCE** is the lookup layer for editing the code.

The game itself is one file: `index.html`.

Run `node tools/doc-audit.js` after any change that moves a number or renames something. It reads the real tables out of the source and checks the documentation still matches, so a stale figure or a silently dropped section fails loudly instead of sitting there for weeks.

## Credits

Designed and built with [Claude](https://claude.ai). Licensed under GPL-3.0.
