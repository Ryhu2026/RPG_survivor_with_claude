# Thornfall

A fantasy survival game in the spirit of *Vampire Survivors*. Spells cast themselves; your job is positioning and aim.

Open `index.html` in a browser and play. No build step, no dependencies. The only assets are five audio files in `assets/`: the background music, and one short effect each for Soul Harvest, Eviscerate, Second Heart (a heartbeat when it saves you) and the artifact chest (a chime when it appears). Where each came from is in [CREDITS.md](CREDITS.md).

## Controls

| Input | Action |
|---|---|
| `WASD` / arrow keys | Move |
| Mouse | Aim |
| `Shift` | Blink (Elementalist), Retreat (Ranger) or Charge (Paladin) |
| `Space` | Mirror Image (Elementalist), Charged Shot (Ranger): hold to charge, release to loose, or Benediction (Paladin) |
| `R` | Rapid Fire (Ranger): a burst of bolts, or Greet the Dawn (Paladin): stand with arms raised, then a burst of sunlight; both on a long cooldown |
| `E` | Soul Harvest |
| `Q` | Eviscerate |
| `F` | Potion: tap to drink the one you hold, hold for half a second to swap it for one lying within two character lengths |
| `M` | Mute all sound |
| `P` / `Esc` | Pause |

Right-click is disabled inside the game: the browser's context menu used to open, swallowed the key-up of whatever was held, and the wizard kept walking ([D68](DECISIONS.md#d68-the-death-event-right-click-and-a-boss-that-can-be-caught)).

The title is a menu: **Start Game**, **Controls**, **Key bindings**, **Settings**, **Glossary** and **Developer Panel**. Enter, or clicking **Start Game**, opens the **Start Game screen**, one panel with three tabs: **Class**, **Name** and **Difficulty**, a live summary line (*Wanderer the Elementalist on Hard*) and one **Begin Run** button. Click a tab, or use Up, Down or Tab; Left and Right change the value on the Class and Difficulty tabs; on the Name tab just type (14 characters, letters, numbers, spaces and `. _ ' -`); Enter begins, Esc goes back. M mutes on the title. The Class tab shows each class as a drawn character; the Ranger is playable, with seven spells: Volley, Arrow Rain, Spikes, Cloak and Dagger, Charged Shot, Rapid Fire and Retreat. Each class card shows its health, speed, its actives with their keys and a one-line summary, so the numbers mean something to a new player ([D145](DECISIONS.md#d145-the-class-screen-shows-numbers-and-hides-the-empty-class)). Class, name and difficulty are all remembered ([`SPELLS.md`](SPELLS.md#classes-and-tags), [D100](DECISIONS.md#d100-the-start-menu-and-the-start-game-screen)).

**Controls**, on the title screen, shows this table in the game. It exists so the title screen is art rather than a list of instructions, which is where these used to live.

The six ability keys (the five actives and the potion) are rebindable from **Key bindings**, on both the title and pause screens. **Settings**, beside it on both screens, holds three choices, all kept in the browser ([D144](DECISIONS.md#d144-settings-a-low-health-warning-volume-sliders-and-a-resume-button)): a **low-health warning** that can be switched off (below 30% of maximum health the edges of the screen pulse red, faster and stronger the lower you go), and a **music** and an **effects** volume slider, where 100% is the level the sounds always had. Pause offers **Resume**, then **Restart run**, which keeps your difficulty and deals three fresh opening spells, and **Retire run**, which scores and ends it.

**Glossary**, beside it on both screens, lists every power in the game — spells, actives, passives, artifacts and the rank-5 paths. Anything you have not been offered yet stays locked, so the slot is visible but its contents are not.

**Developer Panel**, on the title screen, drops you into a run at 0, 5, 10, 15, 20, 25 or 30 minutes with a loadout you compose — any spell, rank, path, passive or artifact, and an optional god mode. Developer runs are never added to your best runs. The panel opens with a **class** row: pick a class first and the lists below show only the spells, passives and artifacts that class can be offered (its own and the shared ones).

The end screen opens with **Your run**: a timeline of the moments that shaped the build, each placed at the minute it happened (see [D70](DECISIONS.md#d70-the-end-screen-timeline)). Spells, paths, artifacts, the shrine's bargain, Bramblewrath's arrival, each time Second Heart saves you, and your death or victory are marked; passives are left out. A very long run shrinks the markers to icons, and where even those cannot fit, moments close together merge into one numbered pill; hovering a pill names what it holds ([D76](DECISIONS.md#d76-the-timeline-groups-what-cannot-fit)).

Beside **Run details** the end screen has **Copy run**: it puts the whole run on the clipboard as one line of JSON (build, picks, timeline, damage every 30 s, the last hits taken, how it ended) for pasting into a conversation. Where the browser refuses the clipboard, the line is shown in a box to select and copy by hand ([D77](DECISIONS.md#d77-the-run-as-a-string)).

The end screen ignores all input for its first **0.7 seconds**, and a held key's repeats never count, so Space or R pressed or held at the moment of death cannot skip it ([D143](DECISIONS.md#d143-the-end-screen-ignores-input-for-07-seconds)). After that, **Enter** (or a click) returns to the title; Space and R no longer do.

At the end of a run, **Run details** breaks down damage by spell, what was taken, blocked and healed, and what you collected.

## A run

In a player's **first run only**, a short tip appears low on the screen four seconds in (*Move with WASD or the arrow keys, and aim with the mouse. Your spells fire by themselves. Press P to pause.*), fades in, stays about eleven seconds and fades out ([D147](DECISIONS.md#d147-a-first-run-tip-low-on-the-screen-that-fades)). It is kept as seen in the browser and is not shown in developer runs.

Pick one of three damage spells and survive. Level-ups and treasure chests offer upgrades, and a slain elite drops a chest of its own; every 5 minutes an **artifact chest** appears, marked by a beam of red light, a red arrow and a red minimap dot (the Many Roads curse hides the arrow and the dot, not the beam); walk into it to choose an **artifact**, from a stronger tier that appears nowhere else. Now and then a **shrine** appears too: it offers a bargain, a boon for a curse, and you may walk away from it. There are four. Each names itself from afar with a floating badge, and on the arrow and minimap dot that point to it. The Shrine of Twin Paths lets one skill take both of its paths and makes every elite after it carry a second affix ([`SPELLS.md`](SPELLS.md#shrines-and-twin-paths)). The Shrine of Keen Edges gives the hits your spells deal a 20% chance to be critical, for 50% more damage (the execute, the shield's burst and burn ticks are exempt), and stops artifacts from surfacing ([`SPELLS.md`](SPELLS.md#shrine-of-keen-edges)). The Shrine of Many Roads offers four cards in place of three, and takes away the minimap and the arrows to chests and shrines ([`SPELLS.md`](SPELLS.md#shrine-of-many-roads)). The Shrine of Ascension adds a bar that fills with the XP you earn and, when full, makes you stronger and faster for 12 seconds, at the price of 60% of your maximum health ([`SPELLS.md`](SPELLS.md#shrine-of-ascension)).

At **28 minutes** the horde thins and **Bramblewrath** arrives — a root colossus that flattens the forest as it walks. **Killing it is the win**, worth a 30% score bonus and a ★ on the board. The clock does not end the run: from 29 minutes the boss enrages instead, and at 30 it reaches full fury, so a build strong enough finishes the fight and one too weak loses it.

Spells rank up to 5. All twenty-three fork there into a choice of two permanent paths, and so do the Ranger passive Marked for Death and the Paladin passive Radiant Ward.

Enemies arrive in tiers — slimes through to trolls, plus the **Quillback**, an archer that holds its distance and shoots — growing tougher and more numerous as the clock runs. They also grow faster, up to a hard cap below the Elementalist's and the Ranger's speed, so neither can be caught by speed alone. The Paladin is slower than that cap on purpose: the fastest foes can catch him, and he is built to stand and take it. Every 150 seconds — 120 on Impossible — an **elite** arrives carrying one of six affixes that changes how the fight is fought, and killing it drops a chest where it fell.

Runs are ranked by **score**, not time survived, so a short run on a harder tier can outrank a long one on Easy.

## The one rule

**Every change to the code is reflected in the documentation, in the same commit.** Which file to update, and why this is enforced rather than hoped for, is in [CLAUDE.md](CLAUDE.md). Before committing, a git hook can run both gates for you:

```
node tools/doc-audit.js     # the docs still describe the game
node tools/audit-mutate.js  # the audit still catches things
```

## Releasing

Work is pushed to the **`DEV`** branch and tested there. **`main`** is only ever moved forward to a commit that is already on `DEV` and has passed the audit, the smoke build and the mutation test:

```
node tools/release.js dev               # after a commit: doc audit and smoke build, then push DEV
node tools/release.js promote --yes     # when it has been tested: gates, then fast-forward main
```

`node tools/release.js status` shows where the two stand. A `pre-push` hook (`ln -sf ../../tools/pre-push .git/hooks/pre-push`, once per clone) refuses any other push to `main`. The reasoning is in [D84](DECISIONS.md#d84-dev-first-and-main-only-by-promotion), the rules for contributors in [CLAUDE.md](CLAUDE.md).

## Documentation

Five files, each with one job.

| File | What it holds |
|---|---|
| **[SPELLS.md](SPELLS.md)** | What every spell, path, passive and artifact does, with per-rank numbers |
| **[ENEMIES.md](ENEMIES.md)** | Enemy stats, scaling, spawning, elites, difficulty and scoring |
| **[IDEAS.md](IDEAS.md)** | What is not built yet, how to build it, and in what order |
| **[DECISIONS.md](DECISIONS.md)** | Why things are the way they are: what was measured, what was rejected, what was reversed |
| **[PLAYBOOK.md](PLAYBOOK.md)** | How the game is built and how the next one should be: the rules, the tools to build first, the traps, with a decision number beside each |
| **[REFERENCE.md](REFERENCE.md)** | Exact colours, constants, formulas and the code tables that hold them |

The first three answer "what" and "what next". **DECISIONS** is the archive — nobody needs to read it start to finish, but when a number looks arbitrary, the reason is in there. **REFERENCE** is the lookup layer for editing the code.

The game itself is one file: `index.html`.

`tools/doc-audit.js` reads the real tables out of the source and checks the documentation still matches, so a stale figure or a silently dropped section fails loudly instead of sitting there for weeks. `tools/audit-mutate.js` checks the auditor itself by breaking the game on purpose — it has twice found the gate weaker than its own pass count suggested.

`tools/bot/` holds the scripted player used to compare two builds of the game under identical conditions, and the drop-in runner that compares one loadout against another. Its README says what it can and cannot measure, which matters more than what it reports.

## Credits

Designed and built with [Claude](https://claude.ai). Licensed under GPL-3.0.
