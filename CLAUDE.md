# Working on Thornfall

How the game is built, and how a next game should be, is distilled in [PLAYBOOK.md](PLAYBOOK.md): the rules, the instruments to build first and the traps already walked into, each with a decision number. Read it before starting something new.

## The rule that matters most

**Every change to the code must be reflected in the documentation, in the same commit.**

Not "soon", not "in a follow-up", not "once it settles". The same commit. A change that is in `index.html` and not in the documents is an unfinished change.

This is not bureaucracy. It has already cost real time twice:

- A documentation audit found the **Passives section had been silently deleted** from `SPELLS.md` by a careless section rewrite, and nobody noticed for days.
- A second audit found **elite XP still paying ×6 while the documents said ×10**, and two damage sources missing from the statistics entirely — meaning a balance instrument was quietly lying.
- The skill bar called artifacts **"Relics"** while all five documents said "Artifacts", so a reader searched for what the game showed them and found nothing.

- **Soul Harvest's card still said it only "pulls in every gem on the map"** for the whole life of its 1.5-level floor ([D132](DECISIONS.md#d132-soul-harvest-pays-at-least-one-and-a-half-levels)), and two more cards (Charged Shot's rank 3, Charge's rank 5) and a code comment were found stale in the same sweep ([D150](DECISIONS.md#d150-the-cards-say-what-the-code-does)). The player reads the card, not the document, so **the card is the first place a change must show**.

Every one of those was cheap to prevent and expensive to find.

## Release: DEV first, main on request

**All work happens on `DEV`. `main` only ever moves by fast-forwarding to a commit that is already on `DEV` and has passed every gate.** Nothing is committed to `main` and nothing is pushed to it directly.

```
node tools/release.js status                    # where DEV and main stand
node tools/release.js dev                       # doc audit and smoke build, then push DEV. Run after every commit.
node tools/release.js promote                   # dry run: lists what would move main
node tools/release.js promote --yes             # doc audit, smoke build, mutation test, then main
```

- **Push to `DEV` after every change**, with `dev`. The Claude artifact is rebuilt from `DEV`, and `DEV` is what gets the human test.
- **Promote only when the player asks** ("release", "promote", "merge to main"). A passing gate is not a request.
- `promote` refuses unless `DEV` is pushed, clean, and ahead of `main` with nothing `main` has that `DEV` lacks. It never forces.
- `main` does not move by any other route. A `pre-push` hook refuses it; install it once per clone, as for `pre-commit`:

```
ln -sf ../../tools/pre-push .git/hooks/pre-push
```

- If `main` and `DEV` have diverged, merge `main` into `DEV`, push `DEV`, then promote. Do not bypass the hook with `--no-verify` to get round it.

Why, and what this does not cover: [D84](DECISIONS.md#d84-dev-first-and-main-only-by-promotion).

## Which document

| If you changed | Update |
|---|---|
| A spell, path, passive or artifact — what it does, its numbers | `SPELLS.md`, **and the player-facing text in `index.html`**: the rank lines in `DESC`, the fork lines in `BR`, the passive text in `PS` and `PTOT`, the artifact lines in `ART`, and any comment that describes the behaviour. Ask of every change: *what does the card say now?* |
| Enemy stats, scaling, spawning, elites, difficulty, scoring | `ENEMIES.md` |
| A colour, a constant, a formula, a code table name | `REFERENCE.md` |
| **Why** you chose something, what you measured, what you rejected | `DECISIONS.md` |
| Something not built yet, or a plan for it | `IDEAS.md` |
| Controls, how to run, the file map | `README.md` |

Most changes touch two: the document that says *what is true* and `DECISIONS.md` for *why*. A balance change with a measurement behind it always belongs in `DECISIONS.md` — a number with no recorded reason gets "fixed" by someone later who assumes it was arbitrary.

`DECISIONS.md` is append-only. A reversed decision stays, with the reversal noted beneath it. The reasoning that failed is worth as much as the reasoning that held.

## Check before committing

```
node tools/doc-audit.js
```

It reads the real tables out of `index.html` — spells, passives, artifacts, forks, affixes, enemies — and checks every name, count, constant, colour and the game's own UI wording against the documents, plus a blacklist of phrases already retired. It must pass.

**It only catches what it has been told to look at.** A passing count means that many things are right, not that everything is. When a change adds something the audit could verify, add the check in the same commit. It has already been wrong twice: the fork count went from six to seven in the code while three documents still said six, through a *passing* audit, because nothing checked the prose. And a mutation test later found the gate was far weaker than its pass count suggested — it caught **1 of 19** deliberate breakages, a syntax error among them ([D40](DECISIONS.md#d40-the-audit-was-measured-and-it-caught-1-of-19)).

So there is a second tool, and it is the one that tells you whether the first is worth anything:

```
node tools/audit-mutate.js
```

It breaks `index.html`, and the documents the audit cross-checks, in ways a careless edit plausibly would and reports any the audit fails to notice. **Every mutation must be caught.** A `MISSED` line is a hole in the gate, not a curiosity. Run it after changing the audit, and add a mutation whenever you add a kind of value the audit now guards. It restores every file it touched when it finishes, so do not run it on a dirty tree.

**Check the line that uses a constant, not the constant.** A sweep of every value-only check found **nine** that passed while the code applying them was deleted — among them Armor's reduction and the invulnerability window granted on a hit, so the gate would have certified a game where taking damage made you briefly immune to nothing. The audit now asserts the application line for each, and requires every constant it names to be read somewhere; that last rule immediately found `ENDT` validated and unused. See [D53](DECISIONS.md#d53-nine-more-checks-were-reading-numbers-instead-of-verifying-behaviour).

When you add a check, write the mutation that should break it **in the same commit**, and make that mutation delete the behaviour rather than change the number.

There is a hook that runs it automatically. Install it once:

```
ln -sf ../../tools/pre-commit .git/hooks/pre-commit
```

## Other things worth knowing

**The game is one file.** `index.html`, no build step, no dependencies. The only assets are five audio files.

**Difficulty is multipliers on a frozen baseline.** Never retune a tier by editing `ET`, `TIERS` or the spawn curve — change its row in `DIFFS`. See `DECISIONS.md` D1.

**Verify with the headless harness, and play Hard.** Harnesses default to Easy from cleared local storage, which once left bot measurements and human playtests describing different games for weeks. Developer mode reaches any point in a run in seconds.

**When a test disagrees with the game, suspect the test.** It has been the test every time so far — stale `G` references across a `reset()`, a level-up screen silently freezing `update()`, enemies spawned out of spell range, the one enemy tier already pinned to the speed cap.
