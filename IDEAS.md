# Ideas

A backlog of things we want but have not built. Nothing here is committed to a schedule.

## 1. ~~Custom keybinds for active abilities~~ — done

Rebindable from the title screen and the pause menu, persisted in local storage. Reserved keys are refused; binding a key the other ability holds swaps them. A new active ability only needs an entry in `BINDS` and a default in `KB`.

## 2. Background melody (proof of concept)

A looping background track, synthesized in code with the Web Audio API rather than loaded from audio files, so the game stays one self-contained HTML file with nothing to download.

Watch out for: browsers block audio until a user gesture, which is fine here because the first interaction is pressing Enter to start. Needs a mute toggle that persists.

## 3. Sound effects for the main spells (proof of concept)

Short synthesized effects on cast: a low thump for Fireball, a bright crack for Chain Lightning, a glassy chime for Frost Shards, a swelling hum for Gravity Well.

Watch out for: at late-game cast rates these fire many times per second, so they need voice limiting and a short cooldown per spell or the mix turns to mush.

Open question for ideas 2 and 3: share a single audio module with a master volume, which is probably right, or keep them as separate experiments.

## 4. ~~Group the skill bar into two flyouts~~ — done

The bar reads: pinned actives with live cooldowns and their key labels, then a Spells group, then a Passives group. Each group shows the holder's highest-rank icon, a count badge, and opens a flyout on hover listing every item with its rank and current-rank description.
