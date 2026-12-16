# The bot harness

A scripted player, used to compare two builds of the game against each other
under identical conditions. It is **a yardstick, not a verdict** — see
[D30](../../DECISIONS.md#d30-the-bot-is-a-floor-not-a-verdict).

```
node tools/bot/build.js      # writes tools/bot/run/ from the current index.html
node tools/bot/base.js       # Easy / Hard / Impossible, same loadout
node tools/bot/tiers.js      # Hard vs Impossible
node tools/bot/cmp.js        # two builds against each other
```

## The rule this directory exists for

It lived in a scratch folder for weeks, unversioned and unread, while every
balance decision in `DECISIONS.md` rested on it. It contained a line that
forced every run to Hard, which silently turned four tier comparisons into a
tier compared with itself — [D37](../../DECISIONS.md#d37-the-harness-forced-hard-and-four-entries-were-built-on-it).

So: **a comparison must assert that its arms actually differ.** Every script
here reads the difficulty back out of the running game and reports it beside
the result. A cell that ran at the wrong tier is flagged, not averaged in.

## What the bot cannot measure

- **Anything about reaction time or telegraphs.** It re-plans across 24
  headings every frame with perfect information, so a cut-off route costs it
  one frame ([D32](../../DECISIONS.md#d32-spawn-placement-cannot-make-impossible-harder)),
  and a 50ms change to a wind-up is invisible.
- **Projectiles, unless taught.** It was blind to arrows until the Quillback
  arrived, at which point it walked into every shot and reported the enemy as
  68% harder. Taught to dodge, it reported no effect at all. The truth is in
  between ([D38](../../DECISIONS.md#d38-the-quillback-and-why-a-capped-enemy-needs-its-own-budget)).
- **Full runs.** Run-to-death variance is roughly +/-600s because the upgrade
  draw is a lottery. Use the drop-in scripts, which fix the loadout.

## build-shot.js — the build that renders

`build.js` parks every `requestAnimationFrame` callback in an array nobody
drains. That is correct for measurement and useless for looking at the game:
nothing is ever painted. `build-shot.js` keeps the same virtual clock but adds
`window.__step(dt)`, which runs one real frame — `update` then `render` — so a
screenshot shows what a player would see.

```
node tools/bot/build-shot.js      # writes tools/bot/shot/
SHOTFONT="DejaVu Serif" node tools/bot/build-shot.js   # same, with a serif wider than Georgia
```

### Two traps that have now cost time twice each

**Capture `G` after `start()`, never before.** `start()` calls `reset()`, which
builds a brand new `G`. A reference taken before it points at a discarded
object: writes to it do nothing and reads from it return the state of a game
that is not running. The symptom is a clock frozen at whatever you set it to.

```js
const g = window.__g(); g.start(); g.S = 'play'; const G = g.G;   // right
const g = window.__g(), G = g.G; g.start();                       // wrong
```

**Any offer screen freezes `update()`.** `loop()` only calls `update` while
`S === 'play'`, and a level-up, a chest or the five-minute artifact flips `S`.
A driver that does not deal with this silently stops advancing the clock:

```js
const drive = n => { for (let i = 0; i < n; i++) {
  if (g.S !== 'play') { if (g.choices && g.choices.length) g.pick(0); g.S = 'play' }
  window.__step(1/60) } };
```

Set `G.boon = 1e9` as well if you are jumping the clock past an artifact tick,
or the artifact offer fires on the first frame.
