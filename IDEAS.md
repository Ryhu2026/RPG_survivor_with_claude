# Ideas

A backlog of things we want but have not built. Nothing here is committed to a schedule.

## 1. Custom keybinds for active abilities

Let the player rebind the active abilities instead of living with the defaults.

Today `Shift` (Blink) and `Space` (Mirror Image) are hardcoded in the keydown handler. The work is a binding map, a rebind screen on the title screen, and persisting the choice in local storage alongside the name and difficulty.

Watch out for: keys already taken (`WASD`, arrow keys, `1`-`4` for upgrade picks, `P`/`Esc` for pause), and the fact that any new active ability added later should register a default binding rather than another hardcoded key.

## 2. Background melody (proof of concept)

A looping background track, synthesized in code with the Web Audio API rather than loaded from audio files, so the game stays one self-contained HTML file with nothing to download.

Watch out for: browsers block audio until a user gesture, which is fine here because the first interaction is pressing Enter to start. Needs a mute toggle that persists.

## 3. Sound effects for the main spells (proof of concept)

Short synthesized effects on cast: a low thump for Fireball, a bright crack for Chain Lightning, a glassy chime for Frost Shards, a swelling hum for Gravity Well.

Watch out for: at late-game cast rates these fire many times per second, so they need voice limiting and a short cooldown per spell or the mix turns to mush.

Open question for ideas 2 and 3: share a single audio module with a master volume, which is probably right, or keep them as separate experiments.

## 4. Group the skill bar into two flyouts

The bottom-left bar currently shows every spell and passive as an individual icon, which keeps growing as a run goes on.

Collapse it into two flyout entries — one for damage spells, one for passives — each opening a list of what the player holds in that category, with ranks and the existing hover tooltips.

**Decided:** the active abilities (Shield, Blink, Mirror Image) are excluded from the grouping. They stay as individual icons with their cooldown shading always visible, since that is information the player needs at a glance mid-fight.

So the bar reads: pinned actives, then a spells flyout, then a passives flyout.
