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
