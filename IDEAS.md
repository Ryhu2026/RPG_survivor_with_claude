# Ideas

A backlog of things we want but have not built, plus a record of what was tried and dropped. Nothing here is committed to a schedule.

## 1. ~~Custom keybinds for active abilities~~ — done

Rebindable from the title screen and the pause menu, persisted in local storage. Reserved keys are refused; binding a key the other ability holds swaps them. A new active ability only needs an entry in `BINDS` and a default in `KB`.

## 2. ~~Background melody (proof of concept)~~ — done

A supplied track loops as background music, fading in when a run starts and muted with `M`. It lives in `assets/music.mp3` rather than being synthesized, so the game is no longer a single file — the trade was worth it for a real piece of music.

Re-encoded from 256kbps to 96kbps, taking it from 6.7MB to 2.4MB. Inaudible for ambient background, and a meaningful difference for a web page.

## 3. Sound effects for the main spells — not pursued for now

Two synthesized attempts at a Chain Lightning strike were built and both were rejected as too grating in a browser: a thunderclap matched to one reference recording, then a brighter electric arc matched to a second. Levels and attack times were softened in between and it still bit.

**Decision: no spell sound effects in the web build.** The judgement was that browser audio is the wrong medium for short percussive effects fired roughly once a second, and that this is better revisited if the game moves off the web.

Since amended for the two one-shot artifacts: Soul Harvest and Eviscerate each carry a supplied recording, because a charge spent once or twice a run is nothing like a spell fired every second. The decision above still stands for anything on a cast timer.

Both synths are recoverable from git history if that happens. The groundwork that survives is worth knowing about:
- Match a reference by measurement, not by ear: onset-aligned RMS envelope, spectral centroid, and energy share across four bands got both attempts close to their references within a few percent.
- Voice limiting and per-cast pitch variance are needed, or repeats machine-gun.
- The tail must be cut shorter than a reference recording's, or casts a second apart pile into mush.

## 4. ~~Group the skill bar into two flyouts~~ — done

The bar reads: pinned actives with live cooldowns and their key labels, then a Spells group, then a Passives group. Each group shows the holder's highest-rank icon, a count badge, and opens a flyout on hover listing every item with its rank and current-rank description.

## 5. An ending at 30 minutes — a mega boss

The run currently has no end: it goes until you die, and the spawn curve flattens out long before that. The plan is to give it a finish line.

At 30 minutes a banner announces it — *"The end is coming"* or similar — and a mega boss spawns. It is a new enemy, not a scaled troll: a massive health pool and damage well beyond anything in `ET`, and an attack the game has not had before. The working idea is that it rains meteors down on the player, so the fight is about movement and positioning rather than kiting a melee blob.

Open questions worth settling before building it:
- Does the ordinary spawn keep running during the fight, or does the field clear so the boss has the stage?
- What happens on a kill — does the run end as a win, or does it continue into an endless overtime with the win recorded?
- A win needs to be worth more than a death at the same time, so the scoring in `ENEMIES.md` needs a clear bonus for it.
- The boss needs its own health bar; the elite bar is too small to carry a 30-minute fight.

## 6. Run statistics on the end screen

The end screen reports time, level, kills and score, which says nothing about *how* the run was played. Track and show a breakdown:

- Damage dealt per spell, so a player can see what actually carried the run. This is also the balance instrument we have been missing — every tuning judgement so far has come from a bot run or a guess, and per-spell damage would settle most of them directly.
- Healing and regeneration recovered, damage taken, and hits blocked by Arcane Shield and Armor.
- XP collected, gems picked up, and how much came from artifacts.

Cheap to collect: a counter object on `G` incremented inside `hurt` and the heal paths, keyed by the source already passed in. The work is mostly in presenting it without crowding the end screen — probably a second panel reached from there rather than more rows on the first.
