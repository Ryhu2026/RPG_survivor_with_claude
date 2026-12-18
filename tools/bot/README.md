# The bot harness

A scripted player, used to compare two builds of the game against each other
under identical conditions. It is **a yardstick, not a verdict** — see
[D30](../../DECISIONS.md#d30-the-bot-is-a-floor-not-a-verdict).

```
node tools/bot/build.js      # writes tools/bot/run/ from the current index.html
node tools/bot/base.js       # Easy / Hard / Impossible, same loadout
node tools/bot/tiers.js      # Hard vs Impossible
node tools/bot/cmp.js        # two builds against each other
node tools/bot/dropin-jobs.js jobs.json --times 300,720 --seeds 6   # write a drop-in job list
node tools/bot/dropin.js jobs.json out.json                          # run it (two browsers at once)
node tools/bot/dropin-report.js out.json                             # one table per mode and clock
```

## The rule this directory exists for

It lived in a scratch folder for weeks, unversioned and unread, while every
balance decision in `DECISIONS.md` rested on it. It contained a line that
forced every run to Hard, which silently turned four tier comparisons into a
tier compared with itself — [D37](../../DECISIONS.md#d37-the-harness-forced-hard-and-four-entries-were-built-on-it).

So: **a comparison must assert that its arms actually differ.** Every script
here reads the difficulty back out of the running game and reports it beside
the result. A cell that ran at the wrong tier is flagged, not averaged in.

## The drop-in runner

Built for [D82](../../DECISIONS.md#d82-both-wreath-forks-now-answer-the-risk-of-standing-in-the-crowd): one loadout at a fixed clock, measured for a fixed window, over many seeds. It exists because full runs cannot compare two builds (below) and because a single spell's damage means nothing without what it costs to use.

- **`window.__spellRun(c)`** in `bot.js`. `c` is `{t, sp, br, ps, hug, len, diff, mode}`: spells at a rank, fork choices, passive ranks (through the game's own `applyPs`), then a 45s invulnerable warm-up so the field reaches its steady state, then the measured window. Damage counts exclude overkill.
- **Three modes.** `full` refills health every frame, so it measures damage dealt against damage taken. `floor` keeps health above 50% and reports `top`, the amount the floor had to add: damage the build did not absorb or heal, which is the only mode where healing shows. `mortal` lets the player die and reports `secs` lived.
- **`hug`** is the distance a close-range spell lets the crowd come to. `0` is the bot's normal kiting, which makes Thorn Wreath nearly useless (80 damage a second at 5:00); 90 stands in the crowd; larger stands further out. The bot's normal movement has no notion of staying close, so a close-range spell must be given one.
- **`patch`** on a job is a list of `[from, to]` strings swapped into the built game first, so a constant can be varied without editing `index.html` or keeping a page per variant: `patch:[["const LFR=1.3,","const LFR=1.5,"]]`. A patch that does not match exactly once stops the run rather than testing the wrong thing.
- Every result carries the difficulty read back out of the running game, and the report excludes any run that ran at the wrong tier or raised a page error ([D37](../../DECISIONS.md#d37-the-harness-forced-hard-and-four-entries-were-built-on-it)).

A drop-in at the 12:00 clock is not a survival test: every build dies within seconds there. Compare the arms with each other, not against a clock.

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
