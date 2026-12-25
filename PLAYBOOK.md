# Playbook

How Thornfall was built and how the next game should be. This is the project's **memory of method**: the rules we work by, the tools we build first, and the mistakes that taught each rule. [DECISIONS.md](DECISIONS.md) holds the full record; this document is the distilled guide, with a decision number beside every rule so the reasoning is one click away.

It is written to be read **first** by a session starting a new game, and to be kept in a claude.ai Project as its standing instructions. Nothing in it is specific to magic or to Vampire-Survivors-style games unless it says so.

> **Read this, then `CLAUDE.md`, then `README.md`.** Do not start building until the tooling in [section 3](#3-build-the-instruments-before-the-game-gets-big) exists or is scheduled.

---

## 1. The six beliefs everything else follows from

1. **A number with no recorded reason gets "fixed" by someone later.** Every balance change goes in `DECISIONS.md` with what was measured and what was rejected. ([CLAUDE.md](CLAUDE.md), D31)
2. **An instrument you have not tested is lying to you.** The bot forced Hard and four decisions were built on it (D37). The audit passed 170 checks and caught 1 breakage in 19 (D40). Measure the measuring tools. Assume the test is wrong before the game is.
3. **Documentation drifts unless a script checks it.** Care does not scale. Every code change is reflected in the documents in the same commit, and a script enforces it. (D31)
4. **Check the line that *uses* a value, not the value.** Nine checks passed while the code applying their constants was deleted. (D53)
5. **Say what was not measured.** Every decision entry ends with what the evidence does not cover. Honest negative results are worth as much as positive ones. (D28, D30, D37)
6. **The player's decisions are final and their words are the specification.** Ask when a wrong guess is expensive; otherwise pick the sensible reading, say which one you took, and make it cheap to change. (section 2)

---

## 2. Working with the player

The person you work with is the designer. They play the game, often on a phone, and they dictate: messages arrive voice-transcribed, with misheard names ("marked for def" was *Marked for Death*). Confirm a transcribed name once, then use the confirmed spelling everywhere.

- **Propose before you build when the request is open.** "Take a look at this export and propose suggestions" means a proposal with numbers and a recommendation, **not** a commit. Build only when they say so ("commit those changes", "let's go with 1.3"). A proposal that is not answered stays pending; do not build it on your own.
- **Ask once, with real options, when a wrong guess is costly to redo.** Name the options and recommend one. For things quick to redo, decide, say which reading you took, and keep going. The best questions were found by measuring first.
- **Take the reading that matches precedent.** "Five damage per rank", "3 damage per rank" and "2 per rank" were all built as a slope (rank *n* gains *n* times the amount), and the player confirmed that was meant. When a reading could be flat or slope, build the precedent and **name the other reading in the decision entry** so switching is one line. (D110, D112, D119)
- **Do the whole job.** A change is code, documents, the decision entry, the audit check, the mutation, the harness rebuild, the push to DEV and the playable build, in that order. Reporting "done" before the documents are done is the failure this project exists to prevent.
- **Report short.** What changed, what was measured, what was **not** measured, and the one decision that is theirs. Do not narrate the steps.
- **Say plainly when your own earlier claim was too simple.** "The bot plays worse than a person" was half right: its dodging is better than a human's and its decisions are worse. The accurate answer was more useful than the confident one.
- **Never promote on your own.** `main` moves only when the player asks. A passing gate is not a request. (D84)

Standing preferences the player has stated for this game (carry the *kind* of preference into the next one):

- Desktop only. No floating damage numbers. No critical-hit sound.
- No sound effects on spells that fire about once a second; the medium is wrong for them (D19).
- No glow, halo or trail on the Ranger's projectiles; shape and colour must do the work (D103).
- A choice the player makes is worth more than a reward they receive (D10): forks over automatic evolutions.
- Passives stay off the end-screen timeline unless a path was chosen.

---

## 3. Build the instruments before the game gets big

These are listed in the order they should be built. Each one exists because its absence cost real time. **A new game builds items 1 to 4 in its first week and 5 to 7 before it has a balance question.**

### 3.1 The documentation set, and a place for every fact

One file per kind of truth, so a reader knows where to look and a script knows what to check:

| File | Holds | Rule |
|---|---|---|
| `README.md` | Controls, how to run, file map | What a player or newcomer needs |
| `SPELLS.md` (the content doc) | What every item does, with per-rank numbers | Says **what is true now** |
| `ENEMIES.md` (the opposition doc) | Enemy stats, scaling, spawning, difficulty, scoring | Says what is true now |
| `REFERENCE.md` | Exact colours, constants, formulas, code table names | Every constant, with the table that holds it |
| `DECISIONS.md` | **Why** and what was measured and rejected | **Append-only.** A reversed decision stays, with the reversal noted beneath |
| `IDEAS.md` | What is not built yet, and how | Items leave when built; the reasoning moves to `DECISIONS.md` (D85) |
| `CLAUDE.md` | The rules a session must read before touching anything | Short, imperative, with the war stories |
| `PLAYBOOK.md` | This document | The method, distilled |

Most changes touch two: the document that says what is true and `DECISIONS.md` for why. A change with a measurement behind it **always** goes in `DECISIONS.md`.

Keep explanation out of the backlog. A backlog that mixes "what is left" with "why we think so" cannot be read as a list (D85).

### 3.2 The documentation audit (`tools/doc-audit.js`)

It reads the real tables out of the game's source and checks every name, count, constant, colour and the game's own UI wording against the documents, plus a **blacklist of retired phrases**. It runs in a **pre-commit hook**, which also refuses a commit that stages the game without a document beside it.

Why: a careless section rewrite deleted the Passives section for days; elite XP stayed at ×6 in the code while documented at ×10; the UI said "Relics" while five documents said "Artifacts" and a reader searched for what the game showed and found nothing (D25b, D31).

Rules for writing checks:

- **It only catches what it has been told to look at.** A passing count means that many things are right, not that everything is. When a change adds something checkable, add the check in the same commit. (D31)
- **Check behaviour, not just names.** Assert the line that applies a constant. Require every constant the audit names to be read somewhere; that rule found a validated, unused constant on the day it was added. (D40, D53)
- **Check the game's own words**, not only names drawn from data tables, and reject plausible synonyms outright. (D25b)
- **Check prose that states a count.** "Six forks" survived in three documents after the code said seven, through a passing audit. (D31)
- **Link integrity is a check:** every decision number cited in a document must exist in `DECISIONS.md`. (D120)

### 3.3 The mutation test (`tools/audit-mutate.js`)

It breaks the game (and, for document checks, the documents) in ways a careless edit plausibly would and reports any the audit fails to notice. **Every mutation must be caught**; a `MISSED` line is a hole in the gate, not a curiosity. It restores every file it touched.

- Write the mutation in **the same commit as the check**.
- **Make the mutation delete behaviour, not change a number.** A number change is caught by a value check; a deleted line is what slips through. (D40, D53)
- **A mutation whose target text no longer exists is a failure**, not a note (`DEAD`). An orphaned mutation reports success while testing nothing. (D56)
- Run it by hand on a **committed** tree after changing the audit. It is too slow to run on every push; it runs once before `main` (D84).
- When a check is replaced by a looser one, swap its mutation too; an *equivalent* mutation (one that changes nothing observable) must be replaced by one that does, never kept to pad the count.

State of the art at D119 in Thornfall: **568 checks, 499 of 499 mutations caught**, starting from 170 checks catching 1 of 19.

### 3.4 Release discipline (`tools/release.js`, `pre-commit`, `pre-push`)

All work happens on `DEV`. `main` moves only by **fast-forwarding to a commit already on `DEV` that has passed every gate**; no commit is made to `main`, and a `pre-push` hook refuses a direct push. (D84)

```
node tools/release.js status           # where DEV and main stand
node tools/release.js dev              # doc audit + smoke build, then push DEV. After every commit.
node tools/release.js promote          # dry run
node tools/release.js promote --yes    # audit + smoke + mutation test, then main. Only on request.
```

Why fast-forward only: `main` then never holds a tree that was not tested as that exact tree. Why `dev` skips the mutation test: it takes minutes, and making a push slow makes pushing something to avoid. Never bypass a hook with `--no-verify`. Install the hooks once per clone.

After each push to DEV, rebuild the playable artifact from DEV: the human playtest happens there.

### 3.5 The headless harness (`tools/bot/`)

A scripted player that runs the real game in a headless browser, used to **compare two builds under identical conditions**. Parts, in order of need:

1. **A build step** that writes a harness copy of the game with test hooks (`__step(dt)`, `__g()`, `__play`, `__spellRun`) exposed, so tests drive the real code and never a re-implementation.
2. **A scripted player** that dodges and aims. (A summed potential field cancels to zero when surrounded and the bot stood still and died; a strict priority table for upgrades tunnels into one node forever. Score 24 headings and pick the clearest instead. D30)
3. **A drop-in runner**: one loadout at a fixed clock, measured over a fixed window across many seeds, with modes that refill health (damage against damage taken) or floor it. It takes a `patch` of `[from, to]` strings swapped into the built game, so a constant can be varied without editing the game. (D83)
4. **A single-target dummy**: a stationary, enormous-health target, 30 seconds, no passives. It tells you what a spell does to one thing, which the horde metric cannot. (D44, D109)
5. **A report script** that prints one table per mode and clock and **excludes any run that ran at the wrong tier or raised a page error**.

Keep the harness **in the repository**. The drop-in runner lived in a scratch folder with one machine's paths hard-coded while every balance decision rested on it; it was moved into the repo and **checked by reproduction** (1,075 against 1,086 damage a second) before being trusted. (D83)

### 3.6 Developer mode

A way to start a run at 0, 5, 10, 15, 20, 25 or 30 minutes with any loadout: spell, rank, path, passive, artifact. It replaced a time-skip parameter (D26) and is how a human reaches the late game in seconds. Whenever a new kind of thing is added (passives with paths, class-only items), **the developer panel must be able to give it**, or the late game goes untested.

### 3.7 The run export and the statistics

- **Damage applied, not damage dealt**: `Math.min(d, e.hp)`. Dealt would flatter the spells that tick many small hits. (D27)
- **Credit damage to the thing that caused it.** Mirror Image's clone was crediting four other spells, so the statistics were quietly wrong. Every new damage source gets its own row and a check that it has one. (D54, D31)
- **Split counters by time.** Totals hide timing and produced two wrong conclusions (Chain Lightning over Frost Cone, Immolation at 71%). (D28, D44)
- **A "Copy run" button** puts the whole run on the clipboard as one JSON line: build, picks, timeline, damage every 30 s, what was taken. Players paste it back, and analysing a real run beats a guess. (D77)
- **An end-screen timeline** of the moments that shaped the build. (D70)

---

## 4. The process for every change

```
1.  Understand the request; propose first if it is open-ended.
2.  Read the code that will change. Find every place a value is used.
3.  Make the change. Keep the constant and the line that applies it separate and named.
4.  Measure it (harness, on Hard) if it is balance. Record what you saw.
5.  Update the documents that say what is true.
6.  Append the decision entry: asked / done / why / measured / NOT measured.
7.  Add or adjust the audit check. Add the mutation that deletes the behaviour.
8.  Rebuild the harness pages (they are tracked build outputs) and run the audit.
9.  Commit. Run the mutation test on the committed tree.
10. node tools/release.js dev   -> update the playable build.
11. Report: what changed, what was measured, what was not, the one open decision.
```

**The decision entry template** (every entry, even small ones):

```
## Dnnn: Short title

**What was asked.** The player's words, in one sentence.
**What was done.** The values, with the old ones.
**Decisions of mine.** The readings I chose, and the alternative, so it can be switched.
**Why.** The evidence or the reasoning.
**Measured / Not measured.** Numbers and their limits.
```

Small changes still get an entry; the cost is a few lines and the value is that nobody later "corrects" a number they assume was arbitrary.

---

## 5. Measurement discipline

These are lessons paid for in wrong conclusions.

- **Play Hard.** Harnesses start from cleared storage, which defaults to Easy, while every human playtest was Hard; the two were read as one body of evidence for weeks. (D29)
- **Assert that your arms differ.** Read the difficulty back out of the running game and print it beside every result. A cell at the wrong tier is flagged, never averaged in. (D37)
- **Totals hide timing.** Split by time before concluding anything about a spell that ramps or front-loads. (D28)
- **A horde metric and a single-target metric answer different questions.** Persistent area and omnidirectional spells score high on a horde; compare a spell against its own kind, and check it single-target too. (D44, D50, D109)
- **Noise is real.** Three seeds disagreed with each other by more than the passive added. Say "the bot cannot tell this from noise" and report the *share* the effect supplies instead. (D113) Use at least 10 games, ideally 30, before saying two classes differ, and compute the standard error: eight seconds ±11 is a tie.
- **The bot is a floor, not a verdict.** It dodges better than a person and decides worse; it dies around 3 to 4 minutes on Hard against a human's 10 or more. Use it to compare builds, never to say how hard the game is. Say so every time. (D30)
- **When a test disagrees with the game, suspect the test.** It has been the test every time so far: a stale reference captured before a reset, a level-up screen silently freezing the update loop, enemies spawned out of spell range, an enemy tier already pinned to the speed cap. (D58)
- **Select your test foes by a mark** (a 1e9 health value), not by position; natural spawns add strays.
- **Keep test lanes clear of seeded scenery.** A tree 250 px east of the origin blocked bolts in two separate tests.
- **A verified reproduction beats a reasoned one.** When the instrument moves, re-run a known result before trusting it. (D83)
- **Tests go stale; fix them when the game legitimately changes** or they will teach the next session to distrust real tests. List the stale ones rather than ignoring them.

---

## 6. Balance principles

- **Difficulty is multipliers on a frozen baseline.** Never retune a tier by editing the base tables; change its row in the difficulty table. One known-good reference, every tier described relative to it. (D1)
- **Lean on health and density, not speed.** Speed is the sharpest lever; small changes transform the game. Raising XP alongside partly cancels the added difficulty. (D2)
- **Nothing may outrun a moving player.** Cap enemy speed below the player's base (158 against 170, applied after every multiplier so it holds for anything added later). Lowering a base speed only moves the crossing point later; the cause was the scaling. (D5)
- **Per-class stats need the cap in mind.** A class faster than the base is untouchable; slower, and the fastest foes close in. Classes carry their own `hp` and `spd` in their row, and the cap is not scaled per class. (D116)
- **Elites are events, not speed bumps**; their reward is dropped, not forced. (D7, D39)
- **A capped enemy needs its own budget** so it cannot be crowded out. (D38)
- **Unit-test the ceiling.** A passive at its cap was still being offered 1,749 times in 4,000 draws, a card that changes nothing yet looks like a choice. Every capped thing is filtered from offers, and the filter is audited. (D46)
- **Allow-lists, not exclusion lists**, for anything that must hold: the opening pick is damage spells only, via an allow-list, so a new utility spell cannot soft-lock a run by omission. (D11)
- **Artifacts and cards exclude flat multipliers.** If the correct pick is always the multiplier, the tier stopped being a decision. (D18)
- **Front-load the early ranks** of a spell that arrives early. Early-game feel is where a weak spell is noticed; rank 1 is the number that matters. (D109, D119)
- **Rarity is the frequency lever.** Moving an item from Uncommon to Rare changes how often it appears and nothing else. Use it to keep the strongest burst from being in every run. (D115)
- **Percent-of-max-health effects must not be multiplied by the damage passives** or they stop being a percentage; never let them crit; make bosses immune. (D113)
- **A feature added for one class must be class-tagged** (`TAG`), and the tag must be audited, with a mutation that lets the other class see it. (D97, D113)
- **Do not ship a number you cannot explain.** If a tuning pass overshoots, say so in the entry (Spikes' first draft was far too strong, and D109 records the numbers).
- **Compare a new spell with its nearest sibling on both metrics** and aim for "slightly below" or "equal" on purpose, stated in the entry. (D109, D119)

---

## 7. Design principles for the game itself

- **A choice the player makes is worth more than a reward they receive.** Rank 5 forks into two permanent paths rather than evolving. The cost (weaker in the short term) was accepted on purpose. (D10)
- **Two paths should differ in *what they are for*, not in size.** Each fork answers a different problem (crowd vs elite, mobility vs damage, space vs damage), never "more" against "a bit more". (D14, D14b, D52, D113)
- **A boon you pay for.** Shrines offer a power at a price; a curse must cost the same on every screen. A reduced sight radius was rejected because a fixed 500 px costs wildly different amounts on different window sizes; analyse before building. (D69, D88)
- **Offer screens must not decide for the player**: the shrine once picked the second path for them (D75).
- **An action the player must remember has to pay when remembered.** A hold-to-charge shot that players forget is a tuning problem, not a skill problem, until it is shorter and wider. (D117)
- **Name things once.** One name per thing in the game and in the documents, and the game uses the documented one. (D25b)
- **Describe what a card does, not a count that will go stale.** "More damage" outlasts "+1 volley". (D65, D114)
- **A class is a row of data**: name, colour, icon, starting stats, and tags on every item. Everything class-specific is filtered by tag, and the class screen is generated from the table. (D97, D98, D116)
- **Make forks work for any skill, not only spells.** The first passive with paths needed the fork machinery generalised (`FKS` resolves a spell or a passive). Plan for it when designing the first fork system. (D113)
- **Bosses need the systems told about them.** Anything percent-based, instant or crowd-controlling must be checked against the boss. (D45)

---

## 8. Rendering, art, audio and interface

- **Solid bodies in normal blending, glow in additive, never both on one object.** Additive glow alone washes any hue to white; a gold halo drawn over a body bleached every affix to the same yellow-white. Whenever light meets a coloured object, the light goes behind. This recurred three times. (D21)
- **Shape separates better than hue.** Hue is the first thing lost in a crowded frame. Give each projectile a silhouette (comet, bead, beam, bolt). (D22)
- **One hue per tier, and check value against the ground.** A jade enemy at the grass's value read as a dark circle. (D23)
- **Two effects of the same colour must not overlap.** Charged Shot and the shield were both gold and their rings overlapped; the shot went green and the shield moved out, with the geometry written down (charge ring 34 px, reaching 43 above; shield at 50). Put each ring's radius in a named constant and write the reason beside it. (D118)
- **Centre by measurement, not by eye.** An icon five pixels high was found with a screenshot, not a guess. (D80, D90)
- **A UI element with variable text needs a rule for overflow**: group labels auto-shrink, and a skill with two paths needed a redesign of the bar. (D74, D25b)
- **The title screen is drawn, not decorated**, and every other screen takes its treatment; figures stay sans. (D61, D62)
- **Look at the screenshot.** After a visual change, render it in the harness and read the image. Both of the Ranger's overlap bugs were visible in one screenshot.
- **Audio**: browser audio is the wrong medium for short percussive effects fired about once a second. Use supplied recordings for rare one-shots and music; synthesis was tried and rejected twice. (D19, D20)
- **Performance**: drawing was about 70% of a frame. Anything that adds things to draw is a point to re-measure. (IDEAS)

---

## 9. Traps already walked into

Short entries; each has a decision number to read.

| Trap | What happened | Rule |
|---|---|---|
| A fix to the harness hard-coded Hard | Tier comparisons became Hard against Hard; four entries built on it | Read the setting back out of the running game (D37) |
| `const G=__g().G; start()` | Captured a stale `G` across `reset()`; the clock froze at what was set | Re-read after any reset (D58) |
| Jumping the clock past the artifact timer | An offer screen froze `update()`; time stopped silently | Dismiss the offer first (D58) |
| A mutation whose text vanished | Reported "84 of 85 caught", exit 0 | DEAD is a failure (D56) |
| A check that read the number | Armor and i-frames passed with the code deleted | Assert the applying line (D53) |
| A capped passive still offered | 44% of draws were dead cards | Filter and audit the cap (D46) |
| Enrage ramp finishing after the run | The mechanism existed and never engaged | Ask when the thing finishes relative to the run (D55) |
| Damage credited to the wrong source | A balance instrument was quietly lying | One row per source, audited (D54) |
| A totals-only reading | Two wrong conclusions about spells | Split by time (D28, D44) |
| An enemy tier already pinned to the speed cap | A test measured the cap, not the change | Check the cap first (D58) |
| Scenery in a test lane | Bolts stopped by a tree | Aim away from the seeded tree |
| Chasers stalled in scenery | A bug that looked like difficulty | Scenery keeps its distance (D78) |
| "Per rank" read two ways | A buff built flat when a slope was meant | Name the other reading in the entry (D119) |
| A synonym in the UI | "Relics" against "Artifacts" | One name per thing (D25b) |
| Prose that outlived a count | "Six forks" after seven | Audit prose that states a count (D31) |
| Voice-transcribed names | "marked for def" | Confirm once, use everywhere |

---

## 10. Starting a new game with this knowledge

**Day one**

1. Create the repository with `DEV` and `main`, the hooks, and `CLAUDE.md` from the template below.
2. Create the document set from section 3.1 with empty headings, and start `DECISIONS.md` with D1 (the baseline and difficulty rule).
3. Copy `tools/doc-audit.js`, `tools/audit-mutate.js`, `tools/release.js`, `tools/pre-commit` and `tools/pre-push` and make them run on the (almost empty) game. A tiny game with a working gate is worth more than a large game without one.
4. Decide the **tables the audit will read** (items, enemies, classes, difficulty) and keep the game's data in named tables from the start. Everything the audit can read, it can check.

**Week one**

5. Build the harness: hooks, the drop-in runner, the single-target dummy, the report with the tier assertion.
6. Build developer mode and the run export.
7. Write the first reference run: a bot game on the hardest tier and a human game, recorded in `DECISIONS.md` as the baseline.

**From then on**: every change follows the process in section 4.

**What to copy, what to rewrite**

- Copy: the tools, `CLAUDE.md`, this playbook, the decision template, the table-driven structure (classes as rows, items tagged by class, forks keyed on an id).
- Rewrite: all numbers, all names, the enemy design, the art. Do not carry Thornfall's values across; carry the *method that finds them*.
- Parallel games: keep one shared copy of the tools and playbook; each game keeps its own `DECISIONS.md`. When two games disagree on a rule, the rule goes here with a decision number from each.

### Starter `CLAUDE.md`

```
# Working on <game>

## The rule that matters most
Every change to the code must be reflected in the documentation, in the same commit.
A change in the game that is not in the documents is an unfinished change.

## Release
All work on DEV. main only moves by fast-forward to a commit already on DEV that passed
every gate, and only when the player asks.

## Which document
<table from PLAYBOOK section 3.1>

## Before committing
node tools/doc-audit.js        # must pass
node tools/audit-mutate.js     # on a committed tree; every mutation must be caught
When you add a check, add the mutation that deletes the behaviour, in the same commit.
Check the line that USES a constant, not the constant.

## Harness
Play the hardest tier. Assert your arms differ. When a test disagrees with the game,
suspect the test.
```

---

## 11. Where each lesson lives (decision index)

| Theme | Decisions |
|---|---|
| Difficulty and enemy scaling | D1 to D8, D32 to D35, D38, D39, D47, D67, D93 |
| The gate: audit and mutation | D31, D40, D46, D53, D56, D73 |
| Instruments and harnesses | D26 to D30, D37, D58, D83, D84 |
| Spells, forks, passives | D9 to D18, D44, D50 to D52, D72, D82, D105 to D113 |
| Classes and tags | D97 to D101, D116 |
| Rendering and art | D21 to D25, D57, D61 to D64, D66, D80, D81, D90, D118 |
| Audio | D19, D20, D87 |
| Shrines, potions, artifacts | D18, D69, D71, D75, D79, D86, D88, D94 |
| Interface, timeline, export | D36, D70, D74, D76, D77, D98, D100 |
| Release and process | D31, D84, D85, D120 |

When in doubt about *why*, search `DECISIONS.md` for the thing; the reasoning, the measurement and the rejected alternative are all there.
