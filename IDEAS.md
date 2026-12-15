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

## 5. An ending at 30 minutes — a mega boss (the ending exists; the boss does not)

**The finish line is in.** At 30:00 the run ends as a win: a distinct end screen, a ×1.3 score bonus, a ★ beside the run on the board, and a warning thirty seconds out. Everything below about the boss still stands — it is what will occupy that last stretch instead of the run simply stopping.

At 30 minutes a banner announces it — *"The end is coming"* or similar — and a mega boss spawns. It is a new enemy, not a scaled troll: a massive health pool and damage well beyond anything in `ET`, and an attack the game has not had before. The working idea is that it rains meteors down on the player, so the fight is about movement and positioning rather than kiting a melee blob.

Open questions worth settling before building it:
- Does the ordinary spawn keep running during the fight, or does the field clear so the boss has the stage?
- What happens on a kill — does the run end as a win, or does it continue into an endless overtime with the win recorded?
- A win needs to be worth more than a death at the same time, so the scoring in `ENEMIES.md` needs a clear bonus for it.
- The boss needs its own health bar; the elite bar is too small to carry a 30-minute fight.

## 6. ~~Run statistics on the end screen~~ — done

The end screen reports time, level, kills and score, which says nothing about *how* the run was played. Track and show a breakdown:

- Damage dealt per spell, so a player can see what actually carried the run. This is also the balance instrument we have been missing — every tuning judgement so far has come from a bot run or a guess, and per-spell damage would settle most of them directly.
- Healing and regeneration recovered, damage taken, and hits blocked by Arcane Shield and Armor.
- XP collected, gems picked up, and how much came from artifacts.

Built as a **Run details** panel reached from the end screen, with damage by spell as proportional bars, then survival, healing and collection.

`hurt` and `boom` gained a `src` argument and every call site names itself — including the Mirror Image clone, whose casts are credited to Mirror Image rather than to Fireball. Damage counts what was *applied*, `Math.min(d, e.hp)`, not what was dealt, so overkill does not flatter the spells that tick many small hits.

This is now the balance instrument. Items 8 and 10 should be measured against it rather than argued about.

## 7. Biomes

One grassy forest is the whole world today. The terrain is generated in chunks from a deterministic hash (`hr(i,j,k)`, cached in `OC`, collision circles in `HC`), so the ground colour, the scatter table and the obstacle set are already parameterised in one place — a biome is mostly a palette and a different scatter, not new machinery.

Two ways to reach them, and which one is right is the open question:

- **Chosen at the start**, alongside difficulty. Simple, immediately understandable, and it makes a biome a flavour choice rather than progress. Risks being cosmetic.
- **Travelled to during a run**, so the map has layers or regions and crossing into one is a visible event. Far more interesting, and it gives the mid-run stretch something to reward moving. This needs the world function to take a region into account — either concentric bands around the origin, or large cells of a coarser hash — and the chunk cache keyed accordingly.

If biomes are travelled to, they should mean something mechanically: different foes weighted per biome, different obstacle density, maybe a hazard. A snowfield where everything is a little faster, a swamp where the obstacles are thick and sight lines short, a scorched plain with no cover at all. That also gives the 30-minute boss somewhere to live.

## 8. Critical strikes

A chance-based damage multiplier, probably two separate passives: one raising crit chance, one raising crit damage. Both **Rare**, which fits — they are multiplicative with everything, and Mirror Image is the only Rare node today.

Mechanically it is a small change. `hurt(e,d,c)` is the single choke point every damage source already passes through, so the roll belongs there, with a brighter hit colour and a larger number on a crit.

**Decided: a flat crit chance across every spell, with no per-spell weighting and no exclusions.** Thorn Wreath and Frost Cone tick many small hits a second, so a flat chance is worth more to them than to Fireball or Arcane Missile — and that is the intent, not a flaw to correct. Both are short-ranged and force the player into the crowd, so the heightened crit value is the reward for the riskier style. This is the one lever that pays close-range play back for the danger it takes on, and it should be left alone unless it proves actively broken in testing.

What still needs watching:

- Arcane Power is already multiplicative at ×1.2 per rank. Crit stacked on top compounds a second time, and the pair is how a run would run away with itself.
- A high-variance stat makes the enemy scaling curve harder to read, and the curve was tuned against steady damage.

Worth prototyping with the per-spell damage counters from item 6 in place first, so the effect can be measured rather than guessed at.

## 9. An enemy that shoots

Every foe is melee, so the entire threat model is "do not be touched", and movement solves all of it. An archer — a ranged tier that stops at a distance and looses arrows — changes the shape of the problem: cover starts to matter, the trees and rocks become useful rather than only obstructive, and standing still to let Thorn Wreath work carries a cost.

Needs an enemy projectile list (`G.ep`, mirroring `G.pr`), a simple state machine on the enemy — approach to range, stop, wind up, fire, reposition — and a telegraph before the shot so it is dodgeable rather than unfair.

The payoff beyond the enemy itself is that it makes defensive powers meaningful. Arcane Shield currently blocks a melee touch; against arrows it has an obvious job. It also opens the door to powers that exist only because projectiles do — a ward that deflects them, a passive that reduces ranged damage, cover that actually blocks line of fire.

## 10. Arcane Missile: a second missile at rank 3

Right now it fires one missile at every rank and Barrage takes it to three. Better: a second missile at rank 3, so the spell visibly changes before rank 5, and Barrage goes to **five** rather than three.

**Decided: from rank 3, two missiles at 75% damage each.** That is 150% of the single-missile output — a 50% increase rather than the 100% that two missiles at full strength would give. The spell changes visibly, the card is a real upgrade, and it does not spike.

Still to settle when this is built:

- Barrage at five missiles, each at 75%, comes to 375% against the 300% it gives today. That may be fine for a rank-5 path, but it should be checked rather than assumed.
- Lance stays a single piercing missile. At 75% it would be a straight nerf against Barrage's five, so it needs its own number — likely back to 100% or above, with the piercing doing the rest.

## 11. Potions as a reward

A consumable that restores health on demand, held until used. Everything needed already exists: the artifact charges (`p.hv`, `p.ev`) are exactly this pattern — a counter, an entry in `CHG`, a rebindable key in `BINDS`, a readiness pip under the player.

Open questions: where they come from (chests are the natural home, and chests currently always give an upgrade), whether more than one can be held, and whether healing on demand undercuts Regeneration and Vitality. Probably a small stack, chest-only, healing a percentage rather than a flat amount so it keeps value late.

## 12. ~~Fewer elites, but each one an event~~ — done

An elite arrives every 60 seconds and is simply a bigger, tougher version of whatever tier is current — 5× health, 1.5× size, 6× XP, a gold glow and a health bar. It is a speed bump, not an encounter.

Make them rarer and make each one matter. Give an elite a property that changes how the fight is fought:

- **Warder** — nearby foes take no damage while it lives, so it has to be killed first
- **Regenerative** — heals quickly unless the damage is sustained, punishing a single-burst build
- others in the same spirit: one that splits, one that is immune to slows, one that empowers the pack around it

And an elite should **drop an upgrade** on death, the way chests do. That turns each one into a decision — fight it or leave it — which is exactly what a once-every-few-minutes event should be.

**Built as described**, with all five affixes, at 150s and ×8 health. `ENEMIES.md` carries the numbers, the marks and the two implementation rules that matter: the Warchief buff is applied under the speed cap so nothing outruns the player, and both auras write a flag once a frame rather than being looked up from inside `hurt`.

## 13. ~~The dire wolf outruns the player~~ — done

Two speed cuts have not fixed it, and the cause is the time scaling rather than the base number. The wolf's base is 127 against a player base of 170, but enemy speed scales by `1 + min(t/600, 0.6)`, so the wolf passes the player at about **3:23** and tops out near 203 — faster than an unbooted player can ever move, and roughly level with three ranks of Swift Boots. After that it simply arrives, and nothing the player does with movement prevents the hit.

Lowering the base again only moves the crossing point later; the fix has to change what the wolf *does*.

**Decided: the lunge.** The wolf closes to a short distance, stops, telegraphs, then leaps — fast, committed, in a straight line — and if the leap misses it has to recover before it can try again. That keeps it genuinely dangerous while making it dodgeable, which the current version is not, and it gives the fastest enemy in the game an animation that reads at a glance.

**Decided alongside it: cap enemy speed below the player's base of 170.** No foe should ever catch a moving player purely by outrunning them. Speed buys pressure and forces a decision; it should not guarantee contact. The cap belongs in `spawnE`, where the time multiplier is applied, so it covers every tier at once and holds for anything added later.

**Both are built**, at a cap of 158 — 93% of the player's base. Verified: every tier tops out at 158 at 25 minutes, the four states cycle cleanly, the leap carries about 182px, a standing player is bitten, and a player walking flat out now finishes 565px *ahead* of a pack that used to catch them. `ENEMIES.md` carries the numbers and the baseline is now v3.

## 14. ~~Developer mode~~ — done

A **Developer** button on the title screen opens a panel that composes a run: a start time from 0 to 30 minutes, any rank of any spell with its rank-5 path chosen, any rank of any passive, any artifact, and a god-mode toggle. "Max everything" and "Clear" for the common cases.

This replaces the `?t=` URL parameter idea, which had a flaw: dropping a bare level-1 player into minute 25 only produces a death screen, so it could not actually test the late game.

Granted ranks go through the same `applyPs` and `applyArt` paths as earned ones, so derived stats are identical to a real run, and the level and XP requirement are carried forward to match the loadout. Elites are rescheduled relative to the start time rather than firing immediately.

**Runs started this way are never scored.** They are flagged, kept off the best-runs board and out of local storage, and the end screen says so plainly. The score board is per-browser, so there is nothing to protect from other players — the flag exists so that developer runs do not pollute your own record.

## 16. Armor is the weakest node in the game, and the fix is structural

Measured, not guessed. Bot runs on Hard with an identical mid-game loadout, varying only the defensive passive, five runs each:

| | at 4:00 | at 12:00 | damage turned |
|---|---|---|---|
| No defensive passive | 171s | 23s | — |
| Armor ×5 | 186s | 25s | 6–7% |
| Armor ×10 | 182s | 23s | 13–16% |
| Vitality ×5 | 206s | **42s** | — |

Vitality ×5 nearly doubles survival late. Armor ×10 — twice the picks, same Common rarity — does not measurably move it at all.

The cause is structural rather than a bad constant. Armor subtracts a **fixed** 0.5 per rank from a hit whose size **grows all run** (contact damage scales ×(1 + t/900), and the tier mix gets heavier). Armor ×5 is 2.5 off an average hit: about 7% at four minutes, 6% at twelve, and it keeps shrinking. It decays precisely as the danger rises.

Arithmetic for the total-damage view: Armor ×N saves 0.5·N per hit, so over a run of H hits it is worth 0.5·N·H, against Vitality's flat 25·N. They break even at **H = 50 hits** — more than a run usually contains. And the comparison flatters Armor, because Vitality's health is available the moment it is taken while Armor's value only accrues as you are hit, which is too late.

**Proposed fix: make it a percentage.** A variant with Armor at 4% per rank, capped at 60%, was built and measured alongside:

| | at 4:00 | at 12:00 | damage turned |
|---|---|---|---|
| Armor ×10, flat 0.5 | 182s | 23s | 13–16% |
| Armor ×10, 4% per rank | **236s** | **34s** | 40% |

A percentage never decays, which is the whole point. It stays behind Vitality late (34s against 42s) which seems right for a node that is also uncapped, and the ×(1 − reduction) form is multiplicative with Vitality so the two combine rather than compete. The "never below 1 damage" floor stays, so it cannot grant immunity.

Open question before building: 4% per rank reaches the 60% cap at 15 ranks, which almost no run will see. 5% per rank (cap at 12) would feel better earlier. Worth one more measured pass.

## 15. Damage over the run, not only damage in total

Run details reports what each spell dealt across a whole run. That hides *when* it dealt it, and when turns out to matter: Chain Lightning read as dominant over Frost Cone purely because it kills things in the first minutes while the cone is still grinding them down. Both are fine; the measurement could not tell a front-loaded spell from one that ramps.

Split the per-spell counters by time — by minute, or in thirds of the run — and show the shape, either as a small stacked bar per segment or a sparkline beside each spell. The counters exist; this is a bucket index on the existing increment plus a modest amount of drawing.

Worth doing before any balance change that depends on reading those numbers, because the totals alone have already produced one wrong conclusion.
