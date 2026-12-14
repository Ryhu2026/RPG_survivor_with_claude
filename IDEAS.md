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

Both synths are recoverable from git history if that happens. The groundwork that survives is worth knowing about:
- Match a reference by measurement, not by ear: onset-aligned RMS envelope, spectral centroid, and energy share across four bands got both attempts close to their references within a few percent.
- Voice limiting and per-cast pitch variance are needed, or repeats machine-gun.
- The tail must be cut shorter than a reference recording's, or casts a second apart pile into mush.

## 4. ~~Group the skill bar into two flyouts~~ — done

The bar reads: pinned actives with live cooldowns and their key labels, then a Spells group, then a Passives group. Each group shows the holder's highest-rank icon, a count badge, and opens a flyout on hover listing every item with its rank and current-rank description.
