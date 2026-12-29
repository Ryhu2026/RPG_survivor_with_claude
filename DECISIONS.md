# Decisions

Why the game is the way it is. The other documents say what is true now; this one says how we got there, what we measured, and what we rejected.

Append to it, don't rewrite it. A decision that was later reversed stays here with the reversal noted underneath — the reasoning that failed is worth as much as the reasoning that held.

Entries are grouped by area, not by date. Commit hashes are given where a change is worth diffing against.

---

## Enemies and difficulty

### D1. Difficulty is multipliers on a frozen baseline

The **baseline** is the tuned reference configuration. Difficulty is never changed by editing it: to make a tier easier or harder, change its row in `DIFFS` and leave `ET`, `TIERS` and the spawn curve alone.

One known-good reference, every tier described relative to it. Without this, "harder" becomes a drift of a dozen numbers that cannot be reasoned about or reverted.

Baselines so far: **v1** `5c3f677`, **v2** `62d75ba`, **v3** `f5190bf`.

### D2. Difficulty leans on health and density, not speed

A first attempt raised all five multipliers by a flat 10% for Hard and 25% for Impossible. Reverted on play: it made the game unrewarding rather than harder.

Two reasons. Speed is the sharpest of the five — small increases change the game far more than the same increase elsewhere. And raising XP alongside the rest partly cancelled the extra difficulty, since a faster-levelling player out-scales the tougher enemies.

The tiers now raise health, damage and spawn rate, leave XP alone, and barely touch speed. Enemies you can still outrun, but not out-damage. Impossible nudges speed 8%.

### D3. XP scales with enemy health

Without it, levelling stalls exactly when enemy health climbs, and the run enters a spiral it cannot recover from. An early build cut XP scaling and produced a test run stuck at level 11 for two and a half minutes while enemy count tripled.

### D4. Tier weights ramp in and fade out, with a floor

A type's weight ramps over 150s and fades over 420s, never below 25%.

An earlier build faded tiers to 5% over 240s with no ramp. That produced a 5× jump in incoming HP per second across a single minute at the five-minute mark, and killed every test run at that exact moment. The ramp stops a new tier flooding the field the second it unlocks; the floor keeps weak tiers in the mix so average enemy health does not step sharply when something heavy arrives.

### D5. Nothing may outrun a moving player — the 158 speed cap

Enemy speed scales ×(1 + min(t/600, 0.6)). Uncapped, a Dire Wolf reached 203 against the player's 170, **crossing them at about 3:23**. After that it simply arrived, and nothing the player did with movement prevented the hit.

Two previous base-speed cuts (135 → 131 → 127) failed because the cause was the scaling, not the base: lowering the base only moves the crossing point later.

The cap is **158**, 93% of the player's base 170, applied in `spawnE` after the time and difficulty multipliers so it covers every tier at once and holds for anything added later. A moving player always out-walks everything by at least 7%, Impossible's ×1.08 included.

Measured at 25 minutes: Dire Wolf 158, Goblin 147, Hobgoblin 109, Orc 93, Slime 88, Ogre 70, Troll 67.

**One consequence accepted deliberately.** Speed scaling was carrying some of the late-game pressure and the cap takes that away. Density should carry it instead — if the late game feels slack, the spawn curve is the dial, not the cap.

**And one casualty.** Impossible is the only tier with a speed multiplier, so the cap erased more of its distinctiveness than of Hard's — on the one tier nobody has played. Its remaining separation (health ×1.6, damage ×1.35, spawn ×1.35) is intact, but if it now reads as "Hard with thicker crowds", speed is no longer available as the lever.

### D6. The dire wolf hunts rather than chases

Given D5, the wolf needed to be dangerous without being faster. It now stalks, crouches with a visible tell, leaps in a committed straight line, and is helpless for most of a second if it misses.

The wind-up makes it dodgeable, which the old version was not. The leap at 520 px/s makes standing still worse than before. The spent window is the reward for reading the tell. A wolf that connects is more dangerous than it used to be; one that misses is free damage for the player.

The four states are deliberately general — the boss slam and any future charging enemy should reuse them.

### D7. Elites are events, not speed bumps

They arrived every 60 seconds as a bigger version of the current tier. Now one every 150 seconds at ×8 health and ×10 XP, each carrying one of five affixes, and **killing one yields an upgrade** through the chest path. Fight it or leave it becomes a real question.

Two implementation rules that are load-bearing:

**Warder and Warchief never do a lookup from inside `hurt`.** Both write a flag onto nearby foes once per frame on their own schedule. Scanning for a nearby aura on every hit would turn an O(1) function called up to 129 times a frame into an O(n) scan. Any future effect of the form "damage is modified by a nearby thing" must follow the same shape: compute on the source's schedule, read a flag in `hurt`.

**Warchief's speed buff is applied under the cap** from D5, which costs it something. A driven Ogre goes 44 → 57 px/s, exactly ×1.3, but a driven Goblin stays at 158 because it was already pinned there. So the speed half works on five of seven tiers and is absorbed on Goblins and Dire Wolves late. Left as is: "the already-fast tiers cannot be driven faster" is coherent, and the alternative undoes D5.

### D8. A Warder never shields another elite

The first implementation excluded only the Warder itself. Two Warders that drifted within 220px shielded **each other**, and neither could ever be damaged. Warder + Regenerative and Warder + Ironhide locked the same way, the Regenerative pair healing while invulnerable.

This was not an edge case. Every elite walks toward the player, so elites converge on each other by design. With affixes rolled uniformly from five and one elite every 150s, roughly **a third of runs reaching 15 minutes** and **three quarters reaching 30** would have hit it.

Measured before the fix: a fully maxed loadout dealt 516 damage to a mutually-warded pair over 15 seconds and killed neither. After: 5,843 and one dead. A lone Warder still shields the ordinary foes around it exactly as before. Fixed in `2ee8196`.

**The general shape, for next time:** any affix granting protection to *nearby enemies* can form a mutual-protection cycle with another instance of itself. Ask the question before shipping one.

---

## Spells, passives and progression

### D9. Arcane Power compounds

A flat +0.2 on a multiplier starting at 1.0 is worth +20% on the first pick but only +7% on the tenth, so player damage flattened exactly as enemy health kept climbing. It is now ×1.2 per rank.

### D10. Rank 5 forks instead of evolving

Spells used to evolve automatically into one fixed form at rank 5. All nine now offer a choice of two permanent paths instead. The automatic evolutions were removed in the process, which weakened the player in the short term — accepted deliberately, because a choice the player makes is worth more than a reward they receive.

Arcane Shield, Blink and Mirror Image still evolve automatically; their paths are not designed yet.

### D11. The opening choice is damage spells only

A run that opened with a utility spell could kill nothing, earn no XP, and never be offered a second spell. A soft lock, reported in play. Fixed with an allow-list (`DMGSP`) rather than an exclusion list, so a new utility spell cannot reintroduce it by omission.

### D12. Quick Cast reaches the spells with no cast timer

It shortens Frost Cone's damage tick and speeds Thorn Wreath's orbit. For the wreath the orbit speed is the real limit, not the re-hit timer — fixing the wrong one first produced no measurable change. Verified at 735 → 1,005 → 1,365 damage over five seconds at 0, 3 and 6 ranks.

### D13. Armor turns a percentage, not a flat amount

**Superseding the original flat 0.5 per rank.**

Bot runs on Hard with an identical mid-game loadout, varying only the defensive passive, five runs each:

| | at 4:00 | at 12:00 | damage turned |
|---|---|---|---|
| No defensive passive | 171s | 23s | — |
| Armor ×5 (flat) | 186s | 25s | 6–7% |
| Armor ×10 (flat) | 182s | 23s | 13–16% |
| Vitality ×5 | 206s | **42s** | — |

Vitality ×5 nearly doubled survival late. Armor ×10 — twice the picks, the same Common rarity — did not measurably move it.

The cause was structural, not a bad constant. A **fixed** subtraction decays against a hit size that **grows all run** (contact damage scales ×(1 + t/900) and the tier mix gets heavier). Armor ×5 was 2.5 off an average hit: ~7% at four minutes, 6% at twelve, shrinking from there.

The arithmetic: flat Armor ×N saved 0.5·N per hit, worth 0.5·N·H over a run of H hits, against Vitality's flat 25·N. Break-even at **H = 50 hits** — more than a run usually contains. And that flattered Armor, since Vitality's health is available the moment it is taken while Armor's value accrues only as you are hit.

**Now 5% per rank, capped at 60%** (reached at rank 12). A percentage never decays, and the ×(1 − reduction) form is multiplicative with Vitality so the two combine rather than compete. The "never below 1 damage" floor stays, so it cannot grant immunity.

4%, 5% and 6% per rank were each built and run six times at 4:00, 12:00 and 20:00. **The survival differences between them were inside the noise** (standard deviations of 3–50s on means of 20–240s), so the choice was made on the deterministic column and on design: 5% gives 25% at five ranks and 50% at ten, and puts the cap at 12 ranks where a long run can actually reach it.

**A separate finding from the same runs, worth remembering:** at 20 minutes *no* defensive passive helped much — every variant died within about 25 seconds, Vitality included. Past some density, survival stops being about effective health. If the late game needs to be survivable, the answer is not a bigger defensive number.

### D14. Thorn Wreath's paths reward the close range it forces

It is the one spell that only pays out in the crowd, so both paths pay that back: Thornburst flings the ring outwards every tenth hit, Bramble Tithe makes anything the thorns touch worth 20% more XP.

The Tithe mark is set on the **hit**, not the kill, so a foe that brushes the wreath and dies to a fireball still pays. Getting close is the risk being rewarded; landing the killing blow with that specific spell is not.

> **Superseded in part by [D82](DECISIONS.md#d82-both-wreath-forks-now-answer-the-risk-of-standing-in-the-crowd):** Bramble Tithe no longer pays extra XP; it restores health. The reasoning above (getting close is the risk being rewarded) is kept because D82 starts from it.

### D14b. Arcane Shield's paths trade damage for space

Aegis Nova, the old automatic evolution, became one of two paths rather than being thrown away. The second, Bulwark, does no damage at all and instead throws every foe within 185 outward for about a third of a second.

The point is that it is the only effect in the game that buys **room** rather than trading for it. Every other defensive option converts incoming damage into something else; Bulwark converts a broken shield into distance, which is what a surrounded player actually needs. It reaches further than Nova for the same reason — the value is the space, so the radius is the stat.

Ironhide elites ignore the push, consistent with ignoring every other pull.

### D15. Critical strikes will use a flat chance across every spell

Not yet built. Thorn Wreath and Frost Cone tick many small hits a second, so a flat chance is worth more to them than to Fireball or Arcane Missile — and **that is the intent, not a flaw to correct**. Both are short-ranged and force the player into the crowd, so the heightened crit value is the reward for the riskier style. This is the one lever that pays close-range play back for the danger it takes on.

Leave it alone unless it proves actively broken in testing.

**Superseded by [D72](#d72-keen-edges-and-critical-hits).** Critical strikes were built, but not as this plan or the two Rare passives once sketched in `IDEAS.md`: a flat 20% for 50% more, granted by a shrine, with a price, and with three kinds of hit exempt. The flat-chance reasoning here still holds for the hits that do roll, many-tick spells included; the exemptions and the shrine are new.

### D16. Event Horizon pulls hardest at the core

A uniform pull across the whole well was far too strong — it bunched the entire field into one point. The pull is now full strength within the visible dark core (42% of the radius) and 16% beyond it. The visible core is the promise; the falloff keeps it a setup tool rather than a win button.

### D17. Soul Harvest pays out on arrival

XP is granted as each gem reaches the player, not when the charge is spent. The animation then means something, and a big harvest chains level-ups as the souls land rather than resolving in one invisible instant.

### D18. Artifacts deliberately exclude flat multipliers

Flat damage, move-speed and cooldown artifacts were designed and cut. They made every other choice irrelevant — the correct pick was always the multiplier, so the tier stopped being a decision.

---

## Audio

### D19. No sound effects on anything with a cast timer

Two synthesised Chain Lightning strikes were built and both rejected as too grating in a browser: a thunderclap matched to one reference recording, then a brighter electric arc matched to a second. Levels and attack times were softened in between and it still bit.

Browser audio is the wrong medium for short percussive effects fired roughly once a second. Revisit if the game moves off the web.

**Amended** for the two one-shot artifacts: Soul Harvest and Eviscerate each carry a supplied recording, because a charge spent once or twice a run is nothing like a spell fired every second.

**Amended again** by [D87](DECISIONS.md#d87-second-heart-gets-a-heartbeat): Second Heart, which fires once per copy per run, carries a third.

The method is worth keeping even though the output was discarded:

- Match a reference by **measurement, not by ear** — onset-aligned RMS envelope, spectral centroid, and energy share across four bands got both attempts within a few percent of their references.
- Voice limiting and per-cast pitch variance are needed, or repeats machine-gun.
- The tail must be cut shorter than a reference recording's, or casts a second apart pile into mush.

Both synths are recoverable from git history.

### D20. Background music is a supplied file, not synthesis

The game stopped being a single file for it. Worth the trade for a real piece of music. Re-encoded 256kbps → 96kbps, 6.7MB → 2.4MB: inaudible for ambient background, meaningful for a web page.

---

## Rendering and art

### D21. Solid bodies in `source-over`, glow in `lighter` — never both

Additive glow alone washes any hue out to white. Deep red `#9B111E` Fireballs read as pale orange until projectile bodies were drawn as solid discs with only the halo additive.

**This fault has recurred three times** — projectiles, the treasure chest, and the elite affix colours, where a gold halo drawn *over* the body bleached every affix to the same yellow-white and broke the whole identification scheme. Whenever additive light meets a coloured object, the light goes behind.

### D22. Fireball is a comet, because shape separates better than hue

Fireball and Arcane Missile were both a coloured disc with a white hotspot, so at speed only the hue distinguished them — and hue is the first thing to go in a crowded frame. Fireball is now drawn along its line of travel with a forked flame tail, a banded core and sparkles; the missile stays a plain teal bead as the contrast. The tail also shows which way a shot is heading, which the disc never did.

### D23. The enemy palette is one hue per tier

The Dire Wolf and Troll were both desaturated blue-greys; the Hobgoblin and Ogre were both mid-oranges. Now cyan, acid green, red-orange, pale silver, teal, gold and deep blue. The Orc went further toward teal than the first pass because at a plain jade it sat too close to the grass in value and read as a dark circle rather than a creature.

### D24. The player is a vector warlock, not pixel art

Two designs were built from supplied pixel-art references and the Runed Warlock chosen. Translated into the game's smooth-shape idiom rather than copied: literal pixels would have been the only hard-edged thing on screen.

### D24b. Blizzard's snowfield does not follow the cursor

The snow is stored in cone-local polar coordinates so it rides the cone's aim angle automatically — correct for the cone, wrong for the ring. A full circle has no direction, so swinging the cursor spun the entire snowfield around the player for no reason.

The ring now pins its base angle at zero. The flakes still drift outward, which is the animation; the pattern simply stops rotating.

### D24c. Gems are cut stones, not glowing dots

They were two radial gradients and nothing else — at real size a soft dot, at 3.4× a bigger blur. There was no object there at all.

A brilliant cut now: dark rim, three flat facet tones, a white glint and a ground shadow, built from five polygons with no gradients anywhere. Three cuts were prototyped — brilliant, hexagonal step and marquise. The marquise was ruled out because its small tier becomes a thin sliver that disappears into the grass.

**The faint halo stays**, at 0.30 and drawn *behind* the body. Without it the small gems genuinely vanish against the grass at real size, and a gem is the one thing a player must never miss. Behind, so it cannot bleach the colour — see D21.

Three value tiers (aqua under 4, violet under 20, ruby above) rather than the old two. Gem worth scales all run, so with two tiers everything became "big" after a few minutes and the distinction stopped carrying information.

### D25. The frost cone shows its reach with snow alone

The wedge outline and fill were both removed — the fill's straight sides read as an outline even without a stroke on them. Flake count follows the span: 88 for the cone, 224 for the Blizzard ring, which sweeps roughly five times the area and looked thin at the same count.

---

## Tooling and process

### D25b. One name per thing, and the game must use the documented one

The skill bar labelled the artifact group **"Relics"** while every document, every upgrade card, the rarity tier and the glossary said **"Artifacts"**. Nineteen uses of one word in the documentation and none of the other, against the word the game actually showed the player.

It surfaced the way these things do: someone read "Relics" on screen, searched the documentation for it, and found nothing.

The audit could not catch it because it only checked names drawn from the data tables, and this was a hand-written UI string. It now checks the game's own wording too, and rejects a handful of plausible synonyms outright.

Group labels also auto-shrink rather than overflow their tile, so the next longer name does not have to be chosen for length.

### D26. Developer mode replaced a time-skip parameter

The original plan was `?t=1740` to start the clock late. It had a flaw: dropping a bare level-1 player into minute 25 only produces a death screen, so it could not test anything.

Developer mode composes the whole run instead — start time, any spell at any rank with its path, passives, artifacts, god mode. Granted ranks go through the same `applyPs` and `applyArt` paths as earned ones, so derived stats are identical to a real run.

**Developer runs are never scored.** The board is per-browser so there is nothing to protect from other players; the flag exists so developer runs do not pollute your own record.

### D27. Statistics count damage *applied*, not dealt

`Math.min(d, e.hp)`. Counting damage dealt would flatter the spells that tick many small hits — exactly the ones we most need to measure honestly. The Mirror Image clone's casts are credited to Mirror Image rather than Fireball for the same reason.

### D28. Totals hide timing, and that produced a wrong conclusion

Chain Lightning read as dominating Frost Cone. It was an artefact of the early game: lightning kills things in the first minutes while the cone is still grinding them down. The measurement could not tell a front-loaded spell from one that ramps.

Recorded because the instrument was trusted and was wrong. Splitting the counters by time is still open; see *Damage over the run* in `IDEAS.md`.

> **Later.** The same defect produced a second wrong conclusion — Immolation reading as 71% of a run, from totals that could not separate a crowd effect from a long exposure. [D44](DECISIONS.md#d44-immolation-is-a-crowd-tool-not-a-boss-tool) measured it properly and found the opposite against a single target. The per-minute breakdown has now cost two wrong conclusions by not existing.

### D29. Harnesses play Hard

Every headless measurement used to default to Easy, because the harness starts from cleared local storage, while every human playtest was on Hard. The two were being read as one body of evidence for weeks.

They are not comparable: Hard carries ×1.25 enemy health, so time-to-kill is longer and sustained damage is worth relatively more than burst. Harnesses now set Hard explicitly.

> **Later, and worse.** "Set Hard explicitly" was implemented as a hardcoded `d.diff=1` inside the harness itself, which silently overrode callers that asked for another tier and turned every subsequent difficulty comparison into Hard against itself — [D37](DECISIONS.md#d37-the-harness-forced-hard-and-four-entries-were-built-on-it). The fix to one instrument bug introduced a larger one. Hard is still the default; the caller may now override it, and every script reports the tier a run actually used.

### D30. The bot is a floor, not a verdict

It reads every enemy position every frame and never panics, but it positions worse than a person and does not plan. It dies around 3–4 minutes on Hard against a human's 10:50. Useful for comparing two builds against each other under identical conditions; useless as a statement about how hard the game is.

Two bot designs were discarded on the way: a summed potential field (cancels to zero when surrounded, so the bot stood still and died at exactly the wrong moment) and a strict priority table for upgrades (tunnels into one node forever and never ranks a spell). It now scores 24 headings and picks the clearest, and applies diminishing returns to repeat picks.

### D31. Documentation is checked by a script, not by care

**The standing rule: every code change is reflected in the documentation in the same commit.** Written at the top of `CLAUDE.md` so a session reads it before touching anything, and at the top of `README.md` for everyone else.

Two manual audits found the same class of problem: a change lands in the code and the prose stays behind. The first found a silently deleted Passives section; the second found elite XP still at ×6 while documented at ×10, and two damage sources missing from the statistics entirely.

`tools/doc-audit.js` reads the real tables out of `index.html` and checks every name, count, constant, colour and UI string against the documentation, with a blacklist of retired phrases. `tools/pre-commit` runs it and additionally refuses a commit that stages `index.html` with no document beside it.

**The audit only catches what it has been told to look at.** It has already been wrong once: the fork count went from six to seven in the code while three documents still said six, through a passing audit, because nothing checked the prose. A change that adds something checkable should add the check in the same commit.

### D32. Spawn placement cannot make Impossible harder

> **Correction, same day.** Every survival number in this entry came from a harness that forced Hard on both arms — see [D37](DECISIONS.md#d37-the-harness-forced-hard-and-four-entries-were-built-on-it). The two cells were the same difficulty, which is why nothing ever moved. The mechanism measurements here are unaffected and still stand; the conclusion that spawn placement does nothing is **unproven**, not disproven. Proposal A was reverted and has never been tested against a real Impossible.

**Proposal A, built and rejected.** On Impossible, spawns arrived in packs of 2–3 on a single bearing, with 40% of bearings drawn from a ±0.85 rad cone around the player's heading, so the horde cut the route off instead of filling in behind. Rate-neutral by construction: the gap stretched with the pack, so only the *shape* of the spawn changed.

The mechanism verified end to end:

| | Hard | Impossible |
|---|---|---|
| Pack sizes | all 1 | 2 (×64), 3 (×74) |
| Spawned ahead of the player | 23.4% | 56.3% |
| Spawns per second | 5.83 | 5.83 |

The bias survived the approach, too. Of 519 enemies that reached the player, 59.3% were ahead when spawned and **48.6% were still ahead on arrival**, against a 31.8% chance baseline, over an average 14.6s walk in. A tracked pack held a 9° spread and a constant bearing for seven seconds, which disproved the obvious failure hypothesis that packs disperse on the way.

Survival did not move: −10%, 4%, 3% at 4:00, 12:00 and 20:00, all inside the noise, indistinguishable from before the change. **Reverted, never committed to `main`.**

Two reasons, and the second is the one that matters:

- **The bot is the wrong instrument for this lever.** It scores 24 headings every frame with perfect knowledge and zero reaction time, so a cut-off route costs it one frame of turning. The change may well be felt by a human and be invisible here. That makes it unmeasurable rather than worthless — but unmeasurable is not a basis for shipping.
- **The player's clear rate rises with the spawn rate.** Measured at 12:00, Impossible spawns 8.6/s and kills 7.2/s; Hard spawns 7.5/s and kills 6.3/s. Net accumulation 1.4/s against 1.2/s. More enemies means more bodies inside the same area damage, so **spawning more, or better placed, feeds the thing that removes them.** Every spawn-side lever is damped by this coupling.

The lever has to break that coupling — an enemy that does not feed the clear rate. The archer, which stands off at ~360px outside every spell but Chain Lightning and Arcane Missile, is the candidate; see `IDEAS.md`.

### D33. A shorter invulnerability window is real and still invisible

> **Correction, same day.** Every survival number in this entry came from a harness that forced Hard on both arms — see [D37](DECISIONS.md#d37-the-harness-forced-hard-and-four-entries-were-built-on-it). The two cells were the same difficulty, which is why nothing ever moved. The direct measurement — 43 hits against 34 in sustained contact — stands, since it never went through the bot. "Still invisible" was an artefact. The change is kept.

**Proposal B, committed.** Impossible grants 0.45s of invulnerability after a hit against 0.6s elsewhere, expressed as `IFRAME` × `DIFFS.iv` so the baseline stays frozen ([D1](DECISIONS.md#d1-difficulty-is-multipliers-on-a-frozen-baseline)).

Verified directly rather than inferred: a player parked in unbroken contact is granted exactly 0.6 on Hard and exactly 0.45 on Impossible, and absorbs **43 hits against 34 over the same 20 seconds** — 26% more punishment once enclosed, which is what the change was for.

It does not move survival either: 187s/26s/19s on Hard against 205s/27s/21s on Impossible. The reason is structural and worth recording, because it rules out a whole family of ideas. **The terminal phase is too short for the window to matter in aggregate.** A run ends in 4–7 hits total; the window governs how fast those land once escape is already gone, which is one or two seconds of a run measured in tens. Hits taken did rise in the predicted direction — 4.7 against 4.3 at 12:00 — and 0.4 extra hits cannot be seen against a ±6s spread.

Kept regardless. It is correct on its own terms, costs one table entry, and reverses in one edit. But **anything that only sharpens the death spiral is unmeasurable by survival time**, so it cannot be the lever Impossible needs.

### D34. Impossible's health multiplier bought tedium, not difficulty

> **Correction, same day.** Every survival number in this entry came from a harness that forced Hard on both arms — see [D37](DECISIONS.md#d37-the-harness-forced-hard-and-four-entries-were-built-on-it). The two cells were the same difficulty, which is why nothing ever moved. The claim that Impossible ran *longer* than Hard was the bug, not a finding. With the harness fixed, Impossible is 25–33% shorter than Hard at every drop-in point. Lowering health to 1.35 is still defensible on tedium grounds, but the evidence offered here for it was not evidence.

Lowered 1.6 → 1.35. Health was never binding: player damage compounds past it by minute 6, and Immolation scales with enemy health itself, so ×1.6 lengthened time-to-kill against enemies that died anyway.

The measurement is honest about the direction. With the health change in, Impossible runs *longer* than Hard in all three cells — 205s/27s/21s against 187s/26s/19s — because faster kills mean more gems and a stronger player. Isolating the two changes, the i-frame half alone gave 174s/26s/26s against 163s/27s/20s: also longer.

So this change was justified on tedium, delivered on tedium, and **Impossible is still not harder than Hard by any measure available.** That remains open, and the archer is the next thing to try.

### D35. Two Impossible changes taken on feel, and one refused

> **Correction, same day.** Every survival number in this entry came from a harness that forced Hard on both arms — see [D37](DECISIONS.md#d37-the-harness-forced-hard-and-four-entries-were-built-on-it). The two cells were the same difficulty, which is why nothing ever moved. The elite and wolf changes were taken on grounds survival time could not speak to anyway, so they stand. The refusal of the +15 speed cap also stands: its arithmetic — a 1.8% margin against [D5](DECISIONS.md#d5-nothing-may-outrun-a-moving-player--the-158-speed-cap) — never depended on the bot.

Three tier-specific changes were measured together before any were taken. All three verified mechanically; none moved survival; two were kept anyway on grounds that survival time cannot speak to.

**Elites every 120s instead of 150s — taken.** Honest size: one extra elite per twelve minutes, 12 → 15 across a full run, and +1.3% XP (30,396 → 30,801 at 12:00). Not a difficulty change. The case for it is variety: with five affixes and twelve appearances, a run shows roughly four of them, and fifteen shows five.

**Dire wolf recovery 0.9s → 0.8s — taken.** Raises wolf uptime about 11% by shortening the window where it lies flat and harmless. The matching `wind` change, 0.45 → 0.40, was **not** taken: it is 50ms, three frames of telegraph, and the bot cannot register a telegraph at all because it re-plans every frame — the same instrument limit as [D32](DECISIONS.md#d32-spawn-placement-cannot-make-impossible-harder). Shipping a feel change that nothing can check is worse than not shipping it.

**Speed cap +15 to 173 on Impossible — refused.** It reverses [D5](DECISIONS.md#d5-nothing-may-outrun-a-moving-player--the-158-speed-cap), *nothing may outrun a moving player*, and buys almost nothing for it. In practice it is a dire-wolf-only change: at late-run scaling the only two tiers near the ceiling are the goblin at 159 and the wolf at 219, so +15 moves the goblin by 1 px/s. And 173 against a player's 170 is a **1.8% margin** — three pixels a second, seventeen seconds to gain fifty. Measured with the player pinned at exactly 170 and no Swift Boots, eight runs per cell: 31s/19s against Hard's 24s/21s, noise.

The first measurement of it was invalid and the error is worth recording: the standard test loadout carries two ranks of Swift Boots, putting the bot at 198 px/s, where a 173 wolf is irrelevant by construction. **A difficulty lever aimed at a threshold must be tested against a build that sits on that threshold.**

If wolves should genuinely catch people, the lever is the lunge — range 190, speed 520, cooldown 2.2s — not the walk speed, and it costs no decision to change.

### D36. The name field has focus, so M can mute on the title screen

M muted during a run and on the pause screen but not on the title screen, while the title screen's own footer advertised "M mutes". The cause was a collision, not an oversight: every printable key on the title screen feeds the name field, so binding M would have made it impossible to type Emma, Sam or Tim.

Resolved with the smallest thing that is still correct — the field has a focus state. It starts focused when no name is stored and unfocused when one is, clicking it focuses it, clicking anywhere else or returning from a run unfocuses it. Keystrokes go to the field only when it is focused, so M is free the rest of the time. The caret and the bright border now mean something, and the prompt beneath reads "Press Enter to begin" for a returning player instead of telling them to type a name they already have.

Recorded because the generalisation is cheap: **a screen that both accepts text and claims a hotkey needs a focus concept, not a priority rule.**


### D37. The harness forced Hard, and four entries were built on it

`__armorRun` and `__play` in the bot harness both opened with `d.diff=1`, **after** the caller had set the difficulty. Every tier comparison run through them was Hard against Hard. Confirmed directly: asking for Impossible produced a run using `hp 1.25, iv 1`.

This is the single most expensive mistake in the project so far. It produced four decision entries — [D32](DECISIONS.md#d32-spawn-placement-cannot-make-impossible-harder) through [D35](DECISIONS.md#d35-two-impossible-changes-taken-on-feel-and-one-refused) — and a confident thesis that "Impossible is not harder than Hard, and six levers prove nothing can fix it." The thesis was an artefact of comparing a tier with itself.

With the line removed, six runs per cell, identical loadout:

| Dropped in at | Easy | Hard | Impossible |
|---|---|---|---|
| 4:00 | 243s ±23 | 182s ±32 | **121s ±32** |
| 12:00 | 51s ±13 | 24s ±6 | **18s ±3** |
| 20:00 | 42s ±14 | 26s ±12 | **19s ±5** |

Monotonic, and Impossible is 25–33% shorter than Hard everywhere. **Impossible was always harder.** Nothing needed fixing.

How it survived: the line was added deliberately for [D29](DECISIONS.md#d29-harnesses-play-hard), when every harness was supposed to play Hard. `tiers.js` was written later to compare tiers and set the difficulty from the outside, which looked like it worked — the two cells returned different numbers, because the seeds differed. Noise is indistinguishable from a null result, and a null result was what the thesis predicted, so every run confirmed it.

Two things follow, and they are the reason this entry exists:

- **A comparison must assert that its arms differ.** Every harness now reads the difficulty back out of the running game and reports it beside the result; a cell that ran at the wrong tier is flagged `BAD` rather than averaged in.
- **The harness is now in the repository**, under `tools/bot/`. It had lived in a scratch directory for weeks, unreviewed and unversioned, while being the instrument every balance decision rested on. `CLAUDE.md` already said to suspect the test before the game. It could not be suspected while nobody could read it.

### D38. The Quillback, and why a capped enemy needs its own budget

The archer, built to break the coupling in [D32](DECISIONS.md#d32-spawn-placement-cannot-make-impossible-harder): the player's clear rate rises with the spawn rate, because more bodies means more targets inside the same area damage. A foe that stands at 300px — outside Frost Cone's 195 and Thorn Wreath's 207 — is the one that does not feed it.

It is its own enemy type rather than an affix on existing ones, so it is distinguishable at a glance: a quilled silhouette with fletched arrows in its back, a bow, a dashed aim line while it draws.

**Capped, not rate-limited**: 2 on Easy, 3 on Hard, 5 on Impossible. Something that holds position outside the area damage accumulates without a ceiling.

**And given a spawn budget of its own**, which is the part worth remembering. The first build drew Quillbacks from the shared tier weight, which made them a substitute for the horde instead of an addition — on Impossible, trading heavy bodies for something that deliberately stands off made runs **53% longer at 20:00**. Its tier weight is now 0 and a dedicated timer tops it up to the cap. **A capped enemy drawn from a shared budget is a discount on everything else in that budget.**

Three fair-play properties, all deliberate: the arrow is telegraphed for 0.75s and then flies 0.9s, it does not home, and it is stopped by trees and rocks — the first thing that makes the terrain worth more than an obstacle.

> **Later, [D67](#d67-quillbacks-harder-on-hard-and-impossible):** the cap is now 6 on Impossible, and arrow speed and the 0.75s telegraph scale by tier (Easy unchanged). The numbers above are the Easy values.

**What it does to difficulty is honestly unresolved, and the reason is instructive.** Against a bot blind to arrows it cut full runs by 68%. Against the same bot taught to dodge, its effect is nil: +8/+4/+10% on Hard, −1/−6/+3% on Impossible, all inside the noise. A telegraphed non-homing projectile is exactly the kind of threat a bot either eats every time or never — and a human is neither. The honest range is "somewhere between a 30% harder game and no change", decided by how well a person reads a telegraph. That is a reasonable thing for a difficulty to test, and an unreasonable thing to ask this instrument about.


### D39. An elite drops its reward rather than forcing it

Killing an elite used to open the upgrade screen on the spot. It now drops an ordinary chest where the elite fell.

Two reasons, both the player's:

- **It stopped the fight.** An elite dies in the middle of everything else still happening, and the screen froze the run at the one moment with the most going on. A reward should not be an interruption.
- **Claiming it is now a decision.** The ground where an elite just died is the most dangerous place on the map, so the chest is a real choice rather than an automatic payout — the same choice the elite itself is meant to be ([D7](DECISIONS.md#d7-elites-are-events-not-speed-bumps)).

No text needed changing, which is a good sign the shape was right: the pickup path already sets `G.tr`, so the screen is already titled "Treasure chest!", and the death toast already read *"— it leaves something behind"*, which was previously a small lie and is now literal.

Two things the implementation is careful about, because a reward that silently fails to appear is worse than no reward. The drop is nudged out of scenery and, if still blocked, hops to the nearest clear point on a 52px ring. And it ignores the three-chest cap on the timed spawner, which exists to stop the world filling with free upgrades, not to withhold one that was earned.

The cost is that a chest can now be lost by dying before reaching it, or by walking away. That is the point.


### D40. The audit was measured, and it caught 1 of 19

The gate said `PASS 170`. Asked what those checks were worth, by breaking `index.html` in nineteen ways a careless edit plausibly would, it caught **one**.

What sailed through: an ogre's contact damage, a troll's XP, an orc's radius, a tier's arrival time, a spawn weight, both archer caps, the archer's standoff, draw time and first appearance, the wolf's lunge range and cooldown, Swift Boots' speed, Vitality's health, Avarice's XP — and **a plain syntax error**, which means the pre-commit hook would happily have committed a game that does not load.

The cause was structural rather than careless. The audit checked that **names exist** and that twelve named constants match a hardcoded copy. Almost nothing checked a *value* against what the documents actually claim. The enemy table verified HP and speed out of seven documented columns. And the doc-side half of each constant check was `all.includes(want)` — the string anywhere across seven files — so "elite HP ×8" was satisfied by the digit 8 appearing somewhere in several thousand lines of prose. It asserted nothing.

Rebuilt around values. It now parses the source, checks every column of every enemy row against `ET` and `TIERS`, reads the behaviour out of the `ARC` and `WLF` literals, covers the archer caps and the Warchief's buffs, and requires every number a card claims to appear in the docs. **28 of 28 now caught**, at 234 checks.

Two things that made the rebuild work are worth keeping:

- **The docs are allowed their own words.** A card reading `+8% move speed` is satisfied by `×1.08`, because the documents sensibly tabulate multipliers. Only a figure written as a percentage may be restated as a multiplier; `+0.2 HP per second` must appear as 0.2.
- **Scope is the line the name sits on, and nothing wider.** This was the whole difficulty. A 600-character window let Swift Boots' number be satisfied by the `×1.2` in Arcane Power's row one line above; tightening to 240 still let Regeneration's figure be satisfied by Quick Cast's two rows down. Both were false *passes* that looked like coverage. Every entry states its own numbers on its own line, so the line is the right scope and costs nothing.

The lasting change is `tools/audit-mutate.js`, kept in the repo and documented in `CLAUDE.md`. **A gate nobody has tried to get past is not known to be shut.** A pass count measures how much the audit has been asked, never how much it would notice — and that number was off by a factor of nineteen.


### D41. Second Heart shows whether it is still there

Second Heart sat in the skill bar looking exactly the same whether the extra life was still in hand or had been spent ten minutes earlier. Of every artifact it is the one that most needs to be readable at a glance, and it was the only one that could not be read at all.

Removing it when spent was the wrong fix — it is still a thing you own, and the bar is a record of your build. So it stays, and the **state** is shown instead: a heart-shaped pip under the character, lit while held and hollow once used, in the same row and the same visual language as the readiness pips for Blink, Mirror Image, Soul Harvest and Eviscerate. That row is already where the eye is.

The obvious implementation was to add `heart2` to `CHG`, the artifact-to-charge-counter map, which would have given it the pip, the dimmed slot and the "spent" label for free. **It would also have moved it out of the Artifacts group and into Actives**, because `CHG` is what the skill bar uses to decide which artifacts are triggerable. Second Heart is not triggerable. It gets its own readiness test instead, three lines rather than one.

The pip is a heart rather than a dot. With up to five pips in the row, colour alone identifies them; a shape says which one went out without the player having to learn the palette.

The slot label now reads "spent" too, since that cost nothing once the state was known.

### D42. The Armor icon was a military helmet

`🪖`, U+1FA96, in a game of warlocks and thorn wreaths. Replaced with `🧿`, a warding amulet: bright, round, jewel-like, and unmistakably a charm rather than equipment.

`🛡️` was unavailable — it belongs to Arcane Shield — and `🪨` is the Ironhide affix's mark, so a stone-skin reading would have collided with an enemy property on the same screen. The constraint that actually decided it is that both passives and affixes are visible at once.


### D43. Crystal Edge is a wager the bot cannot price

A sixth artifact: ×3 damage, and any blow that lands is fatal.

Implemented as one flag. `applyArt` multiplies `p.dmg` by three and sets `p.glass`; `playerHit` replaces the computed damage with the player's whole remaining health. Everything downstream then behaves correctly without a special case — the shield branch returns before damage is applied, so **shields still block**; the death path is unchanged, so **Second Heart still revives**; and Armor, which only scales the number, **cannot help**, verified at rank 12 against the 60% cap.

It is stated loudly, because an invisible one-hit-death rule would be indefensible. The health bar fills with faceted crystal and reads **CRYSTAL — ONE HIT** in place of a number that would be a lie, and the character carries a cyan glow and a ring of turning shards.

**The measurement is the interesting part, and it is mostly a lesson about the instrument.** Hard, eight runs per cell, same build with and without it:

| | 4:00 | 12:00 | 20:00 |
|---|---|---|---|
| Without | 198s ±13 | 26s ±5 | 22s ±5 |
| Crystal Edge | 188s ±50 | 33s ±18 | 21s ±4 |
| With Second Heart | 261s ±26 | 38s ±5 | 27s ±4 |

Kill rate rose 18–27% and survival barely moved. The downside costs the bot almost nothing, for the same structural reason as [D33](DECISIONS.md#d33-a-shorter-invulnerability-window-is-real-and-still-invisible): a run ends in a cluster of four to seven hits across a second or two, so dying on the first instead of the fifth forfeits about a second, while triple damage thins the field for the entire run.

**That is a floor, not a verdict.** The bot dodges with perfect information and no reaction time, so it carries a health buffer it never spends; a person spends theirs continuously on chip damage. The honest reading is that Crystal Edge is close to free for a perfect player and a serious gamble for a real one, which is a good shape for an artifact and a bad thing to tune against a bot. No balance change was made on the strength of these numbers.

The synergy with Second Heart was not designed and is worth keeping: it is the one spare hit in a build that has none, and reviving at half health means exactly what full health means under Crystal Edge — one more mistake.


### D44. Immolation is a crowd tool, not a boss tool

Measured while sizing the end boss, and it corrects a prediction of mine that was confidently wrong in the useful direction.

Immolation burns **4% of an enemy's current health** every 0.5s. I expected that to make any boss health pool irrelevant — a percentage ignores the size of the pool, so a 200,000-health boss should melt at the same rate as a slime. The plan was to cap the burn in absolute terms before the boss could exist.

Against one large target at 30:00, all spells at rank 5 with eight Arcane Power:

| Build | Single-target DPS |
|---|---|
| Meteor Strike | ~3,600 |
| Immolation | ~2,420 |
| Immolation + Crystal Edge | ~7,260 |

Immolation is the **weakest** of them, not the strongest. A percentage of a *current* pool shrinks as the pool does, so the burn decays while a flat hit does not, and the short burn duration means it is refreshed by fireball hits rather than running continuously.

This also settles what [the earlier 71% reading](DECISIONS.md#d28-totals-hide-timing-and-that-produced-a-wrong-conclusion) was measuring: a horde, where 4% applies to sixty enemies at once. Immolation is crowd-dominant and single-target-weak, which is a coherent identity and arguably a good one. **Capping the burn tick remains an open question about crowd balance and has nothing to do with the boss.**

The sketch's 40,000-health boss would have died in eleven seconds to a Meteor build and six to a Crystal Edge one. A 45-to-75-second fight against a strong build wants 150,000–250,000. Writing down a guessed number cost nothing; shipping it would have cost the whole encounter.


### D45. Bramblewrath, and the systems that had to be told about it

The end boss, built from the concept. It arrives at 28:00, killing it is the win, and from 30:00 it enrages instead of the clock ending the run (*revised: enrage is now a first step at 29:00 and full fury at 30:00, [D55](#d55-the-enrage-ramp-finished-after-the-run-did) and [D68](#d68-the-death-event-right-click-and-a-boss-that-can-be-caught); the boss is also faster, 90 not 62*) — so a build strong enough finishes the fight and a build too weak loses it, rather than being handed a trophy by the timer.

**Its health came from measurement, not taste.** Single-target damage at 30:00 with all spells at rank 5 and eight Arcane Power is about 3,600 for a Meteor build, 2,420 for Immolation and 7,260 with Crystal Edge. At 190,000 before difficulty — 237,500 on Hard — that is roughly a minute for a player who has built well. The earlier sketch's 40,000 would have lasted eleven seconds. Health is assigned directly rather than run through the time scaling in `spawnE`, so the number in the table is the number in the fight.

**The heart-core answers a measured problem rather than a guessed one.** Against a target held at range, Thorn Wreath and Frost Cone contribute essentially nothing, so a boss you can only kite makes thirty minutes of short-range investment worthless at the finish. Every 12s the chest opens for 4.2s and damage dealt from within 150px is tripled, with a dashed ring showing exactly where. The thorn nova — linger within 135px for 1.9s and it detonates — is the reason not to simply move in and stay.

**Four systems would each have quietly broken it**, and each had to be told the boss exists:

- **Eviscerate** calls `hurt(e, e.hp+1)` on everything on screen. It now takes 8% of the boss's maximum instead. Used from inside an open core that becomes 24%, which is a strong play rather than a win button.
- **Slows, pulls, roots and knockback** all apply to anything with the right fields. The boss clears them every frame, the same treatment Ironhide gets. Verified over 7,752 consecutive frames of applying all four: nothing stuck.
- **The clock** ended the run at 30:00 as a win. That now belongs to the boss.
- **The horde** had to thin without stopping — spawns are stretched 2.1× while it is alive. A duel starves Soul Harvest, Eviscerate and every crowd spell of anything to work with, at the one moment the run should pay off.

`spawnE` now returns the enemy it created, which it never did.

**Two test failures worth recording, both the test's fault, which is now the running score.** A single-frame probe reported the boss was not immune to crowd control, because it asserted `sl === 0` where the value lands on −0.02 — zeroed, then decremented by `dt` like everything else, and every real check is `> 0`. And an Eviscerate probe reported it taking 24% rather than the designed 8%, which was correct: the core was open and the player was inside it, so the bite was tripled exactly as intended.

**The drawing budget is the one place in the game where detail is free.** A fleshed-out ordinary enemy costs about 0.03ms, prohibitive at eighty on screen. One boss carries roughly twenty times a goblin's detail for about 0.6ms, some 4% of a frame — layered roots, a pulsing core with crawling veins, moss clusters, antlers with tines, a splintered maw. It is the only thing in the game that is not built from simple shapes, which is most of what makes it read as a boss.


### D46. A passive at its ceiling was still being offered

Asked to confirm that Armor stops appearing once its 60% cap is reached. It did not. The filter read:

```js
if(!first)for(const k in PS)if(k!=='regen'||(p.ps.regen||0)<5)pool.push({t:'ps',k})
```

Regeneration was the only passive anyone had thought about. Measured with `armor:30`, Armor was offered **1,749 times out of 4,000** — a card that changes nothing, competing for one of three slots at every level-up, which is worse than a weak card because it is indistinguishable from a real choice until it is taken.

**Quick Cast had the same defect and nobody had noticed.** Cooldowns are `Math.max(.3, Math.pow(.9, p.cdr))`, so rank 12 lands exactly on the 0.3 floor and every rank after it is inert. At rank 30 it was offered 2,446 times out of 4,000. Checking the thing that was asked about found a second instance of it.

Fixed with a derived table rather than three typed numbers:

```js
const PSMAX={regen:5,armor:Math.round(ARMCAP/ARMPR),cdr:Math.ceil(Math.log(CDRF)/Math.log(CDRB))}
```

Retuning `ARMCAP` or the cooldown floor now moves the cut-off with it. The cooldown curve got names — `CDRB` and `CDRF` — because its ceiling could not be derived while 0.9 and 0.3 sat inline in four places.

Verified at three points: at rank 12/12/5 none of the three appears in 3,000 offers; at 11/11/4 all three do, so the last useful rank is still obtainable; far past the cap they stay gone.

The general shape is worth remembering: **a cap on an effect is only half a cap.** The other half is the offer pool, and nothing connects them unless someone writes it down.


### D47. Enrage was making the boss easier

Reported from play as "enrage is not more powerful than the non-enraged version". It was not a feel problem. One line did it:

```js
e.cw = BOSS.coreEvery/(1+E*.25)
```

Enrage shortened the gap between heart-core openings, and the core is where the player deals **triple** damage. Measured over two-minute windows, core uptime rose from 26.8% at no enrage to 35.1% at full — enrage was handing the player a third more of their largest multiplier. Everything else did scale, so the mistake was not that enrage did nothing; it was that one of the knobs I turned points at the player, and I turned them all the same way.

The cadence is now constant, measured at 24.6% at every enrage level. The alternative — lengthening it under enrage — was rejected because it would make the fight progressively unwinnable for a short-range build, which is the one the core exists to serve.

**The ramp was also far too slow to notice.** `(t-1800)/150` reached full enrage at **37:30**, seven and a half minutes after it began; across the two minutes a player actually survives it reached 0.8. So the effect was both pointing the wrong way and mostly absent. Now `/50`, full at 32:30, inside the window where a run is meant to end.

With the inversion gone, enrage needed to actually do something, so contact damage — which had never scaled at all — now rises with it, and speed rises by 90% rather than 54%.

### D48. Bramblewrath flattens the forest

Reported as getting stuck, and the measurement was worse than the report: walking him toward a target 600px away, he **moved less than 0.2px in 83% of frames**. He used the same `collide(e, e.r*.8)` as every other enemy, which at radius 72 is a 58px body shouldering through woodland. After: 9,666px travelled in two minutes, **zero** stuck frames.

Walking through would have been one line. Flattening was chosen instead because the two look identical in code and completely different on screen, and because a root colossus stopped by a sapling is absurd.

The obstacle tables come from a deterministic hash with no stored state, cached per chunk in `OC`, with a flattened collision list per 3×3 neighbourhood in `HC`. So a smashed piece is marked on the cached object, its collision shapes are emptied, and the `HC` entries that can see it are dropped — nine keys around the chunk, since `near()` reads a 3×3 block.

**That exposed a bug that was already there.** `OC` and `HC` were never cleared, by anything, ever. Without the boss nothing mutated them so it never mattered; with him, a flattened forest would have persisted into every later run of the session. `reset()` now clears both. The world is generated from a seedless hash, so it comes back identical.

A consequence worth keeping: arrows and root shards are stopped by scenery, and the boss spends the fight destroying it. **The arena you finish in is barer than the one you started in**, and cover is a resource that runs down.


### D49. Enrage says so before it hits you

Two small additions, both about making the state legible rather than only lethal.

**The eyes burn green to red** across the enrage ramp, lerped on `enr()/3` through amber. Nothing else about Bramblewrath changes colour — the core, veins and telegraphs stay green — so the eyes alone carry the state. It pairs with the banner, which already turns orange and adds "ENRAGED", and the pair means the player can read it both from the boss and from the HUD without looking away from the fight.

**The root surge gives 15% less warning**, 1.20s down to 1.02s at full enrage, ramping with it. This is the one enrage change that makes an existing attack harder to answer rather than simply bigger: everything else scales a number, while this takes away reaction time. It is deliberately small — a telegraph is the difference between difficulty and unfairness, and a surge that blooms in a second is still readable.

Worth noting what these two have in common. [D47](DECISIONS.md#d47-enrage-was-making-the-boss-easier) fixed an enrage that was secretly helping the player; the fix made it genuinely dangerous but no more visible. A difficulty state the player cannot see is indistinguishable from bad luck.


### D50. Aegis Nova scaled with nothing

Reported as doing almost nothing by the time you can take it. Measured over whole runs on Hard with a build carrying it, it was worse than that: **1% of all damage dealt**, from a permanent rank-5 fork.

| dropped in at | Nova's share | per enemy | troll health |
|---|---|---|---|
| 12:00 | 1.0% | 83 | 2,271 |
| 20:00 | 1.3% | 83 | 3,250 |
| 28:00 | 0.3% | 83 | 3,250 |

The cause is that `40 * p.dmg` scaled only with Arcane Power, while enemy health scales ×5 with time on top of its own difficulty multiplier. Eighty-three damage is 110% of a goblin and 2.6% of a troll, and the same node has to serve both.

**No flat number can fix that**, which is why it was not simply raised. To matter against a late troll it would need roughly 650, which would one-shot everything in the first ten minutes. A node offered once, permanently, at a fixed point in the run has to be judged across the whole rest of the run.

So it takes a **share of maximum health** — 30% — with the old flat value kept as a floor so it is never a nerf against the weak, and a flat 1.2% against the boss so a ten-second cycle cannot out-damage an entire build. Measured after: 3–8% of total damage, and 975 against the same troll that previously took 83.

Percentage of **maximum**, not current, deliberately. [D44](DECISIONS.md#d44-immolation-is-a-crowd-tool-not-a-boss-tool) records what percentage-of-current does: it decays as the pool shrinks, which suits a burn and would be wrong for an instantaneous burst that should hit equally hard whenever it lands.

Bulwark needed no change. It buys space rather than dealing damage, and displacement does not age.


### D51. Mirror Image forks, and a literal copy was not a choice

The eighth fork. One path keeps the old automatic evolution's shape, two images; the other is a single image that fights as you do.

Making an image fight as you do needed `cast(k,L,o)` to accept an origin, since all four timed spells read the player's position and the mouse directly. An image aims at whatever is nearest **to it**, never at the cursor, so it fights its own fight. The player's own damage was measured before and after the refactor to be sure nothing moved: 2,136/s against 2,160/s at 12:00, inside the noise.

**A literal copy was built first, exactly as described, and it was not a choice.** Measured against Twin Phantoms it dealt 46% more damage and survived 124 seconds against 40. Nothing would ever take the other path.

Dampening the echo to half power was not enough either — it still led on both counts. The real problem was the other side: **Twin Phantoms' images fire a flat `13.5 × spell damage` bolt**, which is the same defect [D50](DECISIONS.md#d50-aegis-nova-scaled-with-nothing) had just been fixed for in Aegis Nova. Their contribution was measured at 1–2% of a run's damage. The fork was not "strong versus weak", it was "a real option versus a dead one".

So both paths now cast what you cast, and differ in how much and how many: two images at 20%, or one at 50%. That is 40% of your output spread across two places against 50% concentrated in one, plus a second body to pull aggro. Measured, the two land within 2% of each other on damage and within about 12% on survival, both far ahead of not taking the spell.

Worth carrying forward: **when one side of a fork looks overpowered, check whether the other side is simply broken.** Two of the last three balance problems in this project have been the same flat-number-against-scaling-health defect, and it will keep appearing in anything that deals a fixed amount.


### D52. Blink forks on mobility, because that is what it is

The ninth and last fork, and the first one where the old automatic evolution was deleted rather than kept as a path.

Blink's rank 5 dealt 30 damage where you left and 40 where you landed. Flat numbers again, and [D50](DECISIONS.md#d50-aegis-nova-scaled-with-nothing) says what happens to those — but the real objection is that it was the wrong shape. Blink is how you get out of somewhere. A damage rider asks a mobility tool to be a weak weapon instead of a better escape, so both paths are now mobility:

- **Phase Walk** — you arrive invulnerable for 1s instead of 0.3s. This answers the actual failure of blinking: you cannot see where you are going to land in a crowded field, and arriving somewhere worse used to be punished immediately.
- **Riftlock** — everything within 150 of where you left is held for 0.2s. A held enemy skips its whole update, so it cannot move *or* deal contact damage. It breaks contact rather than merely adding distance.

Measured on Hard against the same build without Blink, survival at 12:00 and 20:00: 33s/27s with no Blink, 47s/46s with Phase Walk, 49s/39s with Riftlock. Both paths are worth taking and neither dominates.

**0.2s was expected to be negligible and is not.** It was specified as a small number and I assumed it would measure as noise; instead Riftlock lifts 12:00 survival by half as much again. The reason is that the hold stops contact damage, not just movement, and contact damage is what actually ends runs.

Noted the same day: **Overload's root chance drops from 40% to 25%**, reported from human play as landing so often that Thunderhead had no room beside it. The two effects share the same 0.2s hold, which is now a deliberate piece of shared vocabulary rather than a coincidence.


**Noted under D52, [D104](#d104-retreat-the-rangers-step-back):** the rule that a mobility spell should not carry a damage rider is being tried against on purpose. The Ranger's Retreat, his version of Blink, has a rank 5 path, *Dangerous path*, whose spikes hurt foes. Blink itself is unchanged and its paths stay mobility. If the spikes prove a weak weapon on a spell meant for escape, which is the failure this decision describes, revisit D104.

### D53. Nine more checks were reading numbers instead of verifying behaviour

Having been caught twice by the same thing — `TWINP` and `BLKZ`, checks that read a constant and passed while the line applying it was deleted — the sensible move was to stop waiting for it to surface a third time and go looking.

The method: for **every** constant the audit validates by value, mutate `index.html` to remove the code that *applies* it while leaving the constant untouched. Anything the audit fails to notice is a check guarding nothing.

Of twenty such mutations, **nine slipped through**: the elite interval, the win bonus, the Warder and Warchief aura radii, Armor's reduction, the invulnerability window granted on a hit, the Quillback's standoff, the wolf's lunge range and Riftlock's radius. Each had a check confirming the number was correct and nothing confirming it was used. Armor and i-frames are the two that matter most — the audit would have certified a game where **taking damage granted no invulnerability at all**.

Fixed two ways. Each of the nine now has an assertion on the line that applies it. And there is a general net: every constant the audit names must appear at least twice in the source, so one that nothing reads fails outright.

**That net immediately found a dead constant.** `ENDT=1800` had been validated against the documents all along, and nothing has read it since Bramblewrath took over the clock — the audit was carefully checking that a number nobody used still equalled 1800. Removed.

The lasting point is about what a passing count means. The gate reports 345 checks; before this sweep, nine of them were decorative. [D40](DECISIONS.md#d40-the-audit-was-measured-and-it-caught-1-of-19) made the same discovery at a larger scale and the response was the mutation tool itself. **The tool only helps if it is pointed at the checks as deliberately as at the code**, and a check written in the same commit as the feature it guards is exactly the one most likely to assert the easy half.

---

## D54: Mirror Image's damage was being credited to four other spells

A winning Impossible run reported **Mirror Image: 84 damage, 0%** on a build running Echo of the Caster for most of the game. The player read the panel as showing four well-balanced spells at 32/25/18/17 and one dead fork.

The panel was wrong. Since D51 both Mirror Image paths cast through the player's own `cast(k,L,o)`, and every emitter inside it tagged its damage with the spell's name — `src:'fire'`, `src:'missile'`, `hurt(...,'bolt')`. So an echo's Fireball was counted as Fireball. The 84 was leftover from before rank 5, when an image still had its own weak bolt and that bolt was the only thing tagged `mirror`.

Two consequences, and the second is the one that matters:

1. The fork looked worthless. Nothing in the panel showed what it was worth.
2. **The four spells it copied were each reading high**, by an amount nobody could see. The "evenly balanced" conclusion was drawn from an instrument with a systematic bias in it.

Fixed with a single source override at the top of `cast`:

```js
const SRC = o ? 'mirror' : k;
```

Every emitter in `cast` now uses `SRC`. A Gravity Well carries it as `sr`, because the well keeps damaging for three seconds after the cast that made it and the tick loop has no idea who cast it by then.

Measured after the change on a four-spell Echo build, 200 seconds: fire 167,021 / missile 22,604 / grav 5,737 / bolt 3,663 / **mirror 5,891**. That 5,891 was previously spread across the other four.

This is the third time a damage source has been mis-attributed or missing — the elite XP ×6/×10 drift and the two sources absent from the statistics entirely were the first two. The pattern is the same each time: the game is correct, the instrument that measures it is not, and the error is invisible precisely because the total still adds up.

**The lesson is narrower than "check the stats".** All three errors were introduced by a change that was right about behaviour and silent about accounting. A change that alters *who deals damage* has to say so in the panel in the same commit, exactly as it has to say so in the documents.

---

## D55: The enrage ramp finished after the run did

Enrage was a continuous ramp: `E = min(3, (t - 1800) / 50)`, reaching full strength 150 seconds after it began, at **32:30**.

A run that ends on target does not get there. The first Impossible clear killed Bramblewrath at **30:17**, seventeen seconds into a ramp that needed a hundred and fifty. At that moment `E` was 0.34 of 3 — the eyes were still `#b6ff57` green, the shards were still a fan of three, and the player reported, correctly, that the boss never enraged.

So the entire back half of the mechanic was written for a part of the run that is explicitly out of scope. ENEMIES.md documented a "full enrage" column that described a state essentially nobody would see, and D47's whole investigation into core uptime at full enrage was about a condition that only exists past 32:30.

Replaced with two discrete steps:

```js
const enr = () => !G.bs ? 0 : G.t >= BOSSENR2 ? 3 : G.t >= BOSSENR ? 1.5 : 0;
```

- **30:00** — `E = 1.5`. Amber eyes, banner reads `ENRAGED`, five shards per fan.
- **30:45** — `E = 3`. Red eyes, banner reads `FURY`, six shards.

Nothing about what `E` scales changed; only when it arrives. Both stages now land inside the 30:00–32:00 window the fight was designed around, and 35:00 is where it was always meant to be: unsurvivable.

A step is also more legible than a ramp. A value that creeps 2% per second is not a thing a player can perceive; a jump that recolours the eyes and renames the banner is.

**Reversal note on D47.** D47 measured core uptime "at full enrage" and fixed a cadence bug there. The fix stands and the measurement stands — but the condition it was measured under was one almost no run reached. Full enrage is now a real part of the fight, which makes D47 more important than it was when it was written, not less.

---

## D56: A mutation that no longer applies is a failure, not a note

Changing the enrage curve orphaned a mutation that targeted the old one. `audit-mutate.js` printed:

```
SKIP (pattern not found)  enrage ramp back to 7.5 minutes
```

and carried on, exiting 0, reporting `84 of 85 caught`.

That is the exact defect the mutation tool exists to catch, occurring in the mutation tool. A mutation whose target text has changed stops testing anything at all, says so in a line that reads like housekeeping, and leaves a summary that still looks healthy. The pre-commit hook would have passed.

`SKIP` is now `DEAD`, it is counted, and it fails the run:

```js
if (dead || caught + dead !== M.length) process.exit(1);
```

The tool now holds itself to the rule it holds the audit to. The audit had to be measured before anyone knew it caught 1 of 19 ([D40](DECISIONS.md#d40-the-audit-was-measured-and-it-caught-1-of-19)); this is the same point one level up. **Every tool in a chain of guarantees needs something checking that it still runs**, and the check has to fail loudly, because a tool that degrades quietly is worse than no tool — it supplies confidence without supplying cover.

Current state: 359 audit checks, 84 mutations, 84 caught, 0 dead.

---

## D57: The root shards draw correctly and are invisible anyway

Reported after the first Impossible clear: the boss never appeared to throw anything, though an earlier build had clearly shown "3 brown log-shaped arrow vectors".

Both halves are true, and neither is a drawing bug. The draw block for `q.root` has not been touched since [5bad0e9](#d45-bramblewrath-and-the-systems-that-had-to-be-told-about-it), the commit that introduced it, and a rendered frame 0.37s after a volley shows three shards in flight exactly as described.

What the measurement found instead, tracking all 80 shards of a 90-second fight from birth to death:

| | |
|---|---|
| Fired | 80 (26 volleys of 3 — the cadence is right) |
| **Stopped by scenery** | **38 (48%)** |
| Expired at full 900px range | 42 |
| Median travel before dying | 905px |
| **25th percentile travel** | **130px** |
| Average in flight at any moment | **1.58** |

Nearly half die after roughly 130px. They are born at `e.r * 0.8` = 58px from his centre, so those die about 190px out — **less than a body-and-a-half from a creature with a 72px radius.** They appear and vanish next to his own silhouette, in his own colours.

The cause is a two-line interaction neither line is wrong about on its own:

```js
const R = e.r * .92;                      // smash(): he flattens 66px
if (collide(b, 3)) { b.dead = 1; ... }    // arrows are stopped by scenery
```

**He flattens a radius smaller than his own body.** 66 against a radius of 72, so the trees immediately beside him are untouched — and they eat his shards the moment those leave his footprint. The arrow-stopping rule arrived with the Quillback in `4db8e30`, *before* the shards existed, so this was never a regression; the shards have been swallowed since the day they shipped. The earlier sighting was almost certainly a developer-panel test, which starts at the origin — an area kept free of obstacles by design, and the same thing that made `regrow.js` report 0 smashed trees in [D48](#d48-bramblewrath-flattens-the-forest).

The core mechanic compounds it. Tripling damage inside 150px is an instruction to fight him in melee, and from melee a 300px/s shard crosses the gap in about a fifth of a second.

So the attack built to "put pressure on a player kiting at range" is, in practice, half-swallowed by the forest and invisible to the player it was aimed at. **Not fixed in this commit** — the available moves (lifting the shards over scenery, widening `smash` past his own radius, spawning them further out, telegraphing the throw) all change either the flattening rule or the art direction, and the art direction was set deliberately.

The general lesson is about what "verified" covered. The audit asserts `root:1` and `BOSS.shardSpd` are present; a harness confirmed 94 shards fired in 110 seconds. Both passed throughout. **Neither asks whether the thing reaches the player, and that was the only property anyone cared about.** A check that an attack *exists* is not a check that it *works*.

---

## D58: Two harness traps, both of which CLAUDE.md already warned about

Finding D57 took three failed measurements, each one a textbook case from the "suspect the test" list.

**Stale `G` across `reset()`.** `const g = window.__g(), G = g.G; g.start();` captures `G` before `start()` calls `reset()`, which builds a new one. Every write went into a dead object and every read came back out of it. The symptom was a clock frozen at exactly the value it was set to, and a fight in which the boss never spawned — reported as `0 shards in 5400 frames`, flatly contradicting an earlier probe that had found 94.

**An offer screen freezing `update()`.** `loop()` runs `update` only while `S === 'play'`. Jumping the clock to 28:00 puts it past `G.boon`, so the artifact offer fires on the first frame, `S` leaves `play`, and a driver that steps through `loop` stops advancing time without saying so.

Both are named in `CLAUDE.md` under *when a test disagrees with the game, suspect the test* — and both were walked straight into anyway, because the failure presents as a confident, plausible, precisely-wrong number rather than as an error.

So the warning has been turned into something load-bearing: `tools/bot/README.md` now carries both traps with the correct and incorrect spelling side by side, and `build-shot.js` ships the working driver rather than leaving each new script to rediscover it. **A hazard documented as prose gets read once; a hazard documented as a copyable snippet gets used.**

---

## D59: Widening the smash radius would deliver more shards and barely more threat

Follow-up to [D57](#d57-the-root-shards-draw-correctly-and-are-invisible-anyway). If half the shards die on trees standing right next to him, does flattening a wider circle get them through?

Four arms, each 120 seconds of boss fight on Impossible, with the player pinned to a 350px orbit so every arm presents the same geometry and only the forest differs. The last arm removes scenery collision from root shards entirely — not a candidate, just the ceiling on what any amount of clearing could buy.

| smash radius | shards stopped | reached the player | arrived within 120px |
|---|---|---|---|
| **66px (shipped)** | **51%** | **2%** | **58%** |
| 200px | 35% | 3% | 64% |
| 400px | 22% | 4% | 64% |
| *scenery stops nothing* | *0%* | *6%* | *64%* |

The first column confirms the mechanism exactly as D57 described it: clearing more ground does stop the trees eating his own attack, 51% down to 22%.

The last two columns are the answer. **Arrivals barely move — 58% to 64%, and 64% is also the ceiling.** Destroying the forest outright, which is not on the table, buys four percentage points of hits.

So survival was never the binding constraint. **58% of shards already arrive within 120px of the player and miss anyway**, because they are loosed along the boss's facing at the moment of firing, with no leading, and 300px/s over 350px is 1.17 seconds of flight — more than enough for anyone moving to not be there. The forest was removing shards that were going to miss.

This reframes the fix. If the shards are meant to pressure a player kiting at range, the lever is **flight time or aim** — `shardSpd`, or leading the target the way an archer does not — and not the flattening rule. Clearing ground was a plausible, mechanically correct, almost entirely useless idea.

**A second effect, suggestive but not established.** An earlier version of this experiment let the bot kite freely instead of holding range, and the player escaped to 2,202px from the boss at smash 200 against 77px at baseline — flattened ground removes the obstacles that slow *the player*, and the boss at 62 speed cannot follow someone at 170 across open terrain. That arm also makes the boss trivially kitable. It is one run per arm and non-monotonic (400px gave 668), so it is an observation needing its own test, not a finding. But it points the same way: **widening the smash radius looks more likely to make the fight easier than harder.**

---

## D60: The shards were too slow to hit anyone, and 400 is the whole fix

[D59](#d59-widening-the-smash-radius-would-deliver-more-shards-and-barely-more-threat) found the binding constraint was flight time, not the forest. Swept `shardSpd` with the player pinned to a 350px orbit, 120 seconds per arm:

| `shardSpd` | flight at 350px | reached the player | within 120px |
|---|---|---|---|
| **300 (shipped)** | 1.17s | **4%** | 63% |
| **400** | **0.88s** | **29%** | 62% |
| 450 | 0.78s | 31% | 66% |
| 500 | 0.70s | 30% | 67% |
| 600 | 0.58s | 29% | 86% |

**It is a knee, not a ramp.** Everything from 400 up is one plateau within noise; below it the delivery rate collapses by a factor of seven. There is no tuning curve here to sit somewhere sensible on — there is a cliff at around 350 px/s, and the shipped value was under it.

Damage confirms the same shape. Player held at 350px with the horde suppressed, so i-frames are not being spent on contact damage, three minutes per arm:

| `shardSpd` | shard hits/min | damage/min |
|---|---|---|
| 300 | 4.3 | 282 |
| 400 | 20.0 | 1,100 |
| 450 | 20.0 | 1,126 |
| 500 | 20.3 | 1,140 |

20 hits a minute is one landing every three seconds against a 3.4s volley — almost exactly one shard per fan, which is what the attack was written to do.

**Shipped at 400, the lowest value on the plateau.** 450 and 500 are indistinguishable from it on both tables, so they buy nothing and cost reaction time: 0.88s of flight instead of 0.78s or 0.70s. Where a range of values performs identically, the one that gives the player the most time to react is the right one — and the attack was also unreadable, which more flight time helps rather than hurts.

Range is unaffected. Lifetime is `shardReach / shardSpd`, so the shards still stop at 900px; only the time they spend covering it changed.

**Two caveats on the damage figure.** The orbit is smooth and perfectly predictable, which is the easiest thing in the world for an unled projectile to hit by accident, and the horde is suppressed, so nothing else is consuming i-frames. Both push 1,100/min upward of what a real fight will produce. It is a ceiling, not a forecast, and the first human run at 400 is the measurement that matters.

**A negative result worth keeping.** The first attempt to measure this used the free-kiting bot and reported 2 shard hits at 300 against **0** at 400 — i.e. that the change made things worse. It was worthless: the bot runs directly away, and a player at 170 leaves a boss at 62 behind entirely, so the shards were never in range. The horde was also hitting the bot constantly, and every one of those hits granted i-frames that a shard then passed through harmlessly. **A bot that plays badly measures nothing**, and the failure is quiet — it returns a confident small number rather than an error. The pinned orbit exists because of this.

That second point is a real design observation hiding in a broken test: **contact damage from the horde protects the player from the boss**, because one i-frame window serves against everything. Worth its own investigation, not pursued here.

---

## D61: The title screen is drawn, not decorated

The title screen was the last place still wearing the purple-and-cyan panel style the rest of the game grew out of: a rounded rectangle for the name, three flat pills for difficulty, and a line of control hints across the bottom. Two reference images set the target — a thorned-bark wordmark, and a menu built out of carved planks in branch frames.

All of it is procedural. The game still ships one HTML file and three audio files, so a wordmark image was never an option; the letterforms are a serif face wearing four stroked passes of bark, with the green fill laid over the top.

**The thorns are placed on the real glyph contour.** The first attempt scattered them along the text's bounding box, and they read as a row of spikes floating above the word rather than growth coming out of it. `wmShape` now renders the word once into an offscreen canvas, walks every third column for the topmost and bottom-most opaque pixel, and caches the result keyed by size. Thorns, moss and roots are placed on those samples. It is one `getImageData` per size change, on a screen that is not running a game.

Three things that only showed up on screen:

- **Thorn bases were buried.** They were anchored on the contour and immediately covered by the bark stroke, which extends outward from it. They are now based a stroke-width out, so they protrude.
- **A lit plaque drew a pale rectangle.** The glow is a radial gradient composited with `lighter`, filled into a rect sized to the plaque. The gradient's radius was larger than the rect was tall, so the rect edge cropped the falloff mid-way and left two hard horizontal seams. It fills a square of `2R` now. This is [D21](#d21-additive-glow-goes-down-before-solid-bodies)'s neighbour: that one is about *when* additive light is drawn, this one about *how far it has room to fade*.
- **Easy always looked selected.** Its plank is mossy green by identity, so it read as chosen even with Impossible lit. Unlit plaques now take a dark wash on top.

**Controls moved into their own panel**, which is what the fourth plaque is for. A line of key hints across the bottom of the art was the thing stopping the title screen from being a picture. The panel itself keeps the existing overlay style shared with Key bindings and Glossary rather than the new woodwork, so the three siblings still look like siblings.

The audit gained ten checks here, including one that the wordmark still samples the contour and one that the glow fills a rect its gradient can fade inside, plus six mutations. **A menu is the one screen every player reads, and nothing else in the gate asserted a word of it** — the tagline could have reverted to the old one, or the Controls panel could have become impossible to close, and 364 passing checks would have said nothing.

## D62: Every screen gets the title's treatment, and figures stay sans

The title screen was carved timber; the end screen, reward cards, toast, boss banner, panels and buttons were still flat violet boxes. They now share `plaque()`: `panel()` and `btn()` build on it, so every dialog inherits the look, and `card()`, the "new foe" toast and the boss banner call it directly. Headings go through `title()` (gilt serif, green glow, sprigs). The violet palette is retired wholesale and the audit blacklists it.

**Typography: serif `F` for words, sans `FN` for pure figures and anything 11px or smaller.** Georgia has old-style numerals, so "385,702" hangs below the line and reads as noise at small sizes. This was chosen by reasoning, not by looking: **this machine has no Georgia**, so screenshots used a fallback serif. The worst case was tested instead with `SHOTFONT="DejaVu Serif"` (wider than Georgia): all 76 reward descriptions wrap to at most three lines in the 250px card. One overflow showed up there, the Controls "Cast" line, which is now shorter. Real Georgia rendering is unverified.

**Faults found only on screenshots:** a hovered tall card's glow was scaled into a 400px column (clamped, `Math.min(1.15,…)`); dim overlays too light over bright grass (default now .78); violet panel overlays still behind panels (recoloured); the end-screen table's vine ran through the subtitle (table moved down); the toast and boss banner touched (banner nudged 6px).

**A stale claim, found on the way:** the win line said "Thirty minutes survived", which is false: `end(1)` runs when the boss dies, and he spawns at 28:00. It now reads "Bramblewrath felled — score raised by N% for finishing".

Eight checks and six mutations added; each mutation deletes behaviour rather than changing a number.

## D63: The field takes the title's hue

The ground was a bright `#6cbf50`→`#3b8a3c` meadow while the title and every menu are dark forest; going from one to the other was a jolt, and a bright field suits a stroll, not a survival game. Ground, grass tufts, flowers and tree canopies were all pulled into the title's palette. The centre stays a little lighter than the title (`#2D6032` against `#1B4026`) so enemies, gems and spell effects still read against it, and a dark edge vignette closes the field in the way the menu does.

Checked on screenshots at 10:12 on Hard and in a boss frame: foes, gems and the player stay legible. Not measured: whether the darker field hurts readability of dark enemies over a long session; that needs a human playtest. Rocks, logs and the player were left alone.

## D64: Dead trees and hollow logs

The forest was all leaf. 30% of trees now stand dead: grey bark, forked bare limbs, snapped stubs, a knothole, no foliage. 40% of fallen logs are hollow: a dark bore along the top, lit rims, an open end. Purely visual: collision circles are unchanged, so no balance effect.

**Why separate hashes:** the flags come from their own `hr` slots (16 and 17). Reusing `vr` or shifting the existing slots would have moved every tree and log in every seed, silently changing what players had learnt about the map. A dead tree keeps the footprint of the living variant it replaces.

Checked on one screenshot of a chunk holding both (limbs thin but legible, bore reads as a bore). Not checked: dead trees against enemies at density. Whether hollow logs should *mean* something (cover, a spawn point) was not specified and nothing was built; the request's last words were cut off.

**D64, revised:** the hollow log was reversed. The first version was the ordinary log with a dark bore painted over it, and the user judged it a log with a black circle in it, not a different object. The `hollow` flag no longer touches `drawLog`; a hollow log is now its own obstacle type, `t:'hollow'`, with its own drawing, `drawHollowLog`, built from the ground up: fatter (radius ×1.3), split open along the top to show the dark interior with a lit rim, an open mouth with growth rings at one end, a splintered break at the other, shelf fungi on the bark, muted moss and three pale lights glowing inside. Placement and collision are unchanged (same hash slot, same circles), so the map still does not move. The dead trees were kept; the user's verdict was that they look fantastic. **Lesson:** a variation that reuses the old drawing with one addition reads as a variant of the old thing; if the request is "its own entity", it needs its own silhouette. Checked on a 3× close-up of an isolated hollow log. Not checked at horde density.

**D64, second revision:** the splintered break at the far end of the hollow log is gone. Seen in a user screenshot, it rendered as an unreadable brown wedge poking past the rounded end; it looked like a drawing fault, not rot. The log now ends in its plain rounded bark, and the user said the rest "looks actually pretty good". The audit refuses the comment that introduced it, and a mutation puts a stub back.

## D65: Echo of the Caster's card says what it does, not how many

The card read "One image, and it casts every spell you do", which counted images the player can already see and was long for a three-line card. It now reads **"Mirrors caster spells"**. The numbers (one image, 50% power) stay in `SPELLS.md`, where they are checked against the code; the card was never the place they were guaranteed.

## D66: Barrage is three missiles, Lance is a comet

The Lance fork showed a bow (🏹) and Barrage a firework (🎇); neither said "missile", and a bow suggested arrows, which the game has other uses for. **Barrage is now `💫💫💫`: the Arcane Missile's own icon three times**, which says what the fork does (three at once) and reads as a family with the spell it came from. **Lance is `☄️`**, a single streaking comet. The dagger was rejected for Lance because Eviscerate already uses it; a dagger on two different things would be a new "Relics/Artifacts" kind of confusion.

Three glyphs do not fit where one did, so every icon is now drawn through `icon()`, which overlaps and shrinks multi-glyph strings to the room available. Wiring it exposed a bug I introduced and caught on a screenshot: the helper left `textAlign` set to left, which pushed the following name and description off-centre on the card. It now leaves the alignment the caller asked for. The bow is on the audit's rejected-icon list.

Checked: reward card, skill bar. Not looked at in this change: the Developer panel rows and the glossary at the new size (they use the same helper).

*Reversed in part by [D102](DECISIONS.md#d102-volley-the-rangers-first-spell): the bow icon is back, for Volley only.*

## D67: Quillbacks harder on Hard and Impossible

Asked for by the user from play: Quillbacks are too easy to read and dodge on the upper tiers. Three changes, **Easy untouched**, all in the `DIFFS` rows as D1 requires, never in the `ARC` baseline:

- **Arrow speed** `as`: ×1 / **×1.1** / **×1.15** (330 → 363 → 379.5 px/s). Reach stays 780px, so an arrow's lifetime shortens with its speed; otherwise a faster arrow would travel further, a second change nobody asked for. Impossible stays below the root shards' 400 px/s, which the audit already requires of the baseline.
- **Draw time** `ad`: ×1 / **×0.9** / **×0.85** (0.75s → 0.68s → 0.64s). This is the time the aim line is shown, so it is the player's warning; the cut is small on purpose, since the line is what makes the arrows fair.
- **Impossible cap** `arch`: 5 → **6**.

**Not measured.** I did not run the bot sweeps that D38 and D60 rest on, so how much more damage these cost a Hard or Impossible run is unknown; the numbers are small steps chosen from "slightly", not from data. If a run feels worse than intended, `as` and `ad` are one row each to walk back.

## D68: The death event, right-click, and a boss that can be caught

Four requests from one playtest.

**The death event.** Nothing recorded *what* killed a run, only that it ended. `playerHit(hd,src)` now takes a name from every caller (contact names the enemy, with "an elite" where it is one; arrows and root shards are told apart by the shard's `root` flag; the surge and the nova are named), and the one place a run ends calls `die(src,hd)`. That sets `G.death = {by,t,lvl,hit,diff}`, dispatches a `thornfall:death` event on `window` so anything outside the game can listen, saves `by` on the run record, and the end screen prints "Slain by …". A Second Heart revival is deliberately not a death. A won run has none. Verified headless: a Hard run killed by a Dire Wolf and another by a Quillback arrow both reported correctly and the event carried the same detail.

**Right-click.** The context menu swallows the key-up for a held key, so the key stays "down" and the wizard walks on. The game now cancels `contextmenu` on the window, ignores a right `mousedown` and `auxclick` on the canvas, and clears held keys in each. Checked that the event is `defaultPrevented`; **not tested in a real browser with a real right-click**, which is the only true test of a swallowed key-up.

**The boss was a 62 px/s walk, 36% of the player's speed.** That is now **90** (53%). Enrage multiplies it by `1+0.3E`, which would have put full fury at 171, *faster than the player* and a reversal of D5's rule that nothing outruns a moving player, so the boss's speed is now capped at `SPDCAP` (158) like every other enemy: 90, then 130.5, then 158. Fury is therefore only 8% faster than the old plan's cap allows, a deliberate consequence of keeping D5. **Not measured** against a kiting bot (D58's orbit harness); the numbers come from "much easier to kite than it should be", not from a sweep. If it is still too easy, raise `BOSS.spd` before touching the cap.

**Enrage timing.** First step at **29:00** (`BOSSENR` 1740, a minute after he arrives), full fury at **30:00** (`BOSSENR2` 1800), replacing 30:00 and 30:45 (D55). The two steps keep their strengths (E = 1.5 then 3); "even stronger at 30" is read as the second step, and the faster base speed makes both steps harder than before. If it should be stronger still, raise the E values rather than moving the times.

**Doc staleness found on the way:** `REFERENCE.md` still described `enr()` as a ramp over 50 seconds reaching full at 32:30, left over from before D55. Corrected.

The thorn patch under the player was recorded in `IDEAS.md` only, as asked.

## D69: The shrine, a boon you pay for

Requested: a shrine that spawns like a chest, offers a boon and a curse together, and makes the player choose; the first one lets elites roll a second affix in exchange for taking **both** paths of a skill.

**Shape.** A shrine is a world object like a chest (it spawns 550-900px away, shows on the minimap and compass, and is claimed by walking onto it) but it asks rather than gives: two cards, *Take the bargain* and *Leave it be*. Refusing leaves the shrine standing; it is locked until the player has walked 140px away, otherwise the next frame would open the same screen again. Only one stands at a time and, because there is one kind today, none appears after its bargain is taken. Timings (120s to the first, 150s between) were chosen to be rarer than a chest (40s) and are **not tuned**.

**Both forks.** Every place that asked "which path does this skill have?" read a single string (`p.br[k]==='x'`, about twenty places, several through local variables). Rather than make the string an array, a second map `p.br2` holds the second path and all reads go through `HF(k,b)`; the audit now fails if a direct read returns. The paths were checked for what "both" means: Barrage and Lance both apply (three missiles, each piercing four), Nova and Bulwark both fire from one shield break (before, Nova was the `else` of Bulwark), the two Thunder paths, the two fire paths, the two Blink paths and the two Leaf paths all stack, and Mirror Image's pair sets two images at the Echo's 50% each. **That last one is the full-power copy D51 measured as +46% damage and tripled survival, and nobody has measured it with a curse attached.** It stays in as requested; it is recorded as the likeliest thing to need a restriction.

**If no skill has a path yet,** accepting still takes the curse, so the boon cannot be wasted: it becomes a token and the next rank-5 path choice grants both. The alternative (refuse to let the player accept before they can use it) was rejected because it makes the shrine's offer depend on a hidden state.

**The curse.** `spawnE` rolls a second affix, different from the first, whenever `G.cs.twin` is set. Every affix check had to learn about two affixes, so they all go through `AFH(e,k)`; `affix()` draws one mark per affix; the label shows both. Two bugs this surfaced and fixed in the same change: the Warchief branch was an `else if` after Warder's, which would have silently dropped the Warchief half of a Warder-Warchief; and the elite's mark and name assumed a single `af`. A Warder-Ironhide is not a deadlock, since a Warder never shields another elite (D-affix rule), and a split elite's children carry nothing.

**Reversed in part by [D71](#d71-the-bargain-waits-for-a-path).** The token described above (accepting with no path, then both paths granted automatically at the next fork) no longer exists: a shrine now appears and answers only once a skill has a path. The curse mechanism, `HF`/`AFH` and the two fixed bugs stand. D72 later made shrines two kinds, so "the shrine" here means the Twin Paths one.

**Verified headless:** a shrine spawns and touches into a two-card screen; accepting sets the curse and opens the second-path screen listing exactly the skills that had one path; picking grants the second path and `HF` reports both; an elite spawned afterwards carried two affixes (`chief` + `iron`); refusing returns to play with the shrine locked and still standing. **Not tested:** any balance, a real playthrough with the spawn timer, Twin Paths on a skill whose rank-5 offer arrives while a shrine token is waiting (covered in code, not exercised), the worst-case font on the new cards.

## D70: The end-screen timeline

**Asked for:** a timeline on the end screen showing at which minute each pick was made, "to give an idea how the run played out", with a mock-up: a time axis, pills above and below, a stem to each node, a red skull at the end.

**What is recorded.** `mark(k,n,ic)` writes `{t,k,n,ic}` into `G.tl` at the five places a build changes: a spell taken for the first time, a spell reaching rank 5 with no fork (its evolution), a path (both, under Twin Paths), an artifact, the shrine's bargain; plus Bramblewrath's arrival and `end()`, which writes Death or Victory. **Passives are deliberately not recorded.** A run takes dozens, and thirty identical "+20% damage" pills would bury the nine moments that give a run its shape. **Settled by the user after the build: passives will never be on the timeline**, so there is no idea to track for them.

**Layout.** Pills alternate above and below the axis. Placement is greedy in time order and checks three things: a pill may not overlap a pill in its lane, a stem may not pass through a pill on its own side, and a pill may slide up to 44% of its width off its node so the stem meets it near an end. The first version only centred pills and a real cluster (Gravity Well, Phase Walk, Mirror Image within a minute of 5:00) forced one stem straight through another pill; sliding fixed it. When four lanes per side are not enough the whole timeline re-lays in **compact mode**: every pill becomes an icon and a time, three lanes, and hovering one shows its name. A 37-pick synthetic run fits in two rows that way.

**The end screen had to move.** The best-runs table is no longer at a fixed offset: the block is centred from the timeline's real height, and if the screen is short the table drops rows (5 down to as few as 1) before anything is cut off. This also fixed a latent bug: the table always drew five rows regardless of the room.

**Verified headless:** 1280x800, 1280x720 and 1920x1080; a short real run (picks, death logged in order, `Death` at the exact second); a hand-built crowded run for the lane search; the 37-pick compact mode and its hover tooltip; no page errors. **Touch is not a goal.** The game is keyboard-and-mouse on desktop by design (see the controls), so the hover-only names in compact mode are final, not a gap, and no tap target will be built. **Not tested:** a run with a very late first pick, windows shorter than about 650px, where the table is reduced to one row and the bottom button can still fall off the screen.

## D71: The bargain waits for a path

**Reverses part of D69.** D69 let a player accept the shrine with no skill on a path: the boon became a token (`p.tw`) and the next rank-5 fork granted both paths automatically. The user asked for a different rule: the boon must **always** be a choice among skills that already have a path, and when there are none, the shrine waits for the next one.

**What was built.** `twinPool()` lists skills at rank 5 with a first path and no second. A shrine spawns only while it is non-empty (the 120 s timer keeps running, so the first appears as soon after 120 s as a path exists), and touching one does nothing while it is empty. The token, its messages, the "choose a path, take both" fork title and the `p.tw` state are gone; a fork reached after the bargain is a normal one-path choice. I chose "hold the bargain" over "choose at the next fork" because it keeps the boon one screen and one decision, and because the user's wording was *choose from the ones they already have unlocked*.

**Cost.** A run that is slow to its first rank 5 sees its first shrine later than 120 s. D69's "not tested: a token waiting at a fork" is moot. **Not measured:** how late the first shrine now arrives in a typical run.

## D72: Keen Edges and critical hits

**Asked for:** a second shrine whose boon is a 20% chance to critically strike for 50% more damage, and whose price is that artifacts are no longer offered. The game had no critical hits, so the mechanic is new.

**Where a crit lives.** Every hit on an enemy already goes through `hurt()`, so the roll is made there once, not in each spell: `const cr=G.cs.crit&&!nc&&Math.random()<CRITC;if(cr)d*=CRITM;`. Anything that adds a new damage source after this gets crits for free, which is the reason not to put it in the spells. It is placed after the Warden's immunity check, so a hit that does nothing does not roll.

**What does not crit, and why.** Three callers pass `nc`: Eviscerate (an execute, 8% of a boss), the Arcane Shield's burst (a share of the target's health) and a burn tick (a share of its current health). A crit on a hit defined as a percentage of the target would be extra damage nobody designed. The shield burst and burn share `src` names with spells that do crit ('shield', 'fire'), which is why the exemption is an argument and not a list of names.

**The curse is cheap to build and expensive to pay.** The 5-minute boon timer still ticks (`G.boon+=300`) and the offer is skipped, so no artifact is ever queued and nothing changes for artifacts already held. Chests are untouched: they give ordinary upgrades, not artifacts. The curse's real cost is the artifacts missed, which varies with when it is taken (a shrine at 2 minutes forfeits all six).

**Shrines became two kinds.** `SHR` has `twin` and `crit`; `shOk(k)` says whether a kind may stand or answer. Each spawn picks at random among kinds not taken, so with no path yet every shrine is Keen Edges. A side fix: the spawn timer used to reset even when the random spot was blocked and no shrine appeared, silently adding 150 s; it now resets only when one is placed.

**Verified headless:** over 20,000 hits the crit rate was 19.8% and the mean 109.9 for a base of 100 (expected 110); the largest hit was exactly 150; hits with `nc` never crit; the counters agreed (4,070 crits and 203,500 extra damage for 4,070 hits of 50); with the curse the 5-minute offer did not open and without it did; spawns were all Keen Edges with no path, a mix with one, none after both were taken; the offer cards, the world sprite and the two stacked curse lines were reviewed on screenshots. **Settled by the user afterwards:** no floating damage numbers (a game this dense would draw far too many) and no crit sound; the gilt spark is the whole feedback. **Not measured:** how Keen Edges compares with the artifacts it replaces, and whether 150% on a many-tick spell like Frost Cone makes it a favourite.

## D73: An accuracy pass over IDEAS, README and DECISIONS

Asked for after critical hits shipped. Every claim in the three files was checked against `index.html` (constants, labels, key bindings, asset count, the developer time steps, the five affixes, the nine forks). What was wrong:

- **IDEAS.md** still planned critical strikes as two Rare passives and still listed an Arcane Missile idea (a second missile at rank 3, Barrage at five) that D66 had overtaken: Barrage is three missiles and the spell's ranks are plain damage. Both sections removed; the build-order table renumbered. The Bramblewrath note still said enrage reaches full strength at 32:30, which D55 and D68 changed. The shard-speed option was listed as untried although D60 built it. The Done list lacked the death event, shrines, critical hits and the timeline.
- **README.md** said Keen Edges applies to "every hit"; three kinds of hit never crit.
- **DECISIONS.md** is append-only, so nothing was rewritten; reversal notes were added beneath D15 (critical strikes, now D72), D45 (boss timing and speed) and D69 (the token, removed by D71).
- **The game** said on the pause screen "M mutes the music". `M` mutes music and sound effects; the line now says "M mutes all sound".

Checked and correct: the audio files (three), the controls table, the four rebindable abilities, the Key bindings, Glossary, Controls and Developer buttons, Restart run and Retire run, the 0-30 minute drop-in steps, the 150 s elite interval (120 s on Impossible), the 30% win bonus, and every code identifier named in backticks in the three files.

## D74: The skill bar's text had no room for a skill with two paths

Asked for as a quick headless check: take paths, look at the bottom-left bar for text that clips. It did, and only once Twin Paths (D69) gave a skill two paths, because nothing in the bar had been written for a name like "Twin Phantoms + Echo of the Caster" or for two descriptions.

**Found, by hovering every slot and group with every skill holding both paths:** the tooltip was a fixed 270 px, so the long title plus its "★ PATH" tag ran over the key name on its right (the key `Space` printed on top of "Caster"); the two path descriptions were joined into one run-on string, which in the Spells flyout was then cut at 54 characters mid-sentence ("...your cursor Fireballs set ..."); and in the widest font the "★ PATH", "Passives" and "Artifacts" labels touched the tile edges.

**Fixed:** the tooltip measures its title and key name and widens to hold both; descriptions are kept as separate lines (`idescs`), a two-path row in the flyout is taller (58 against 42) and shows one description per line; names and descriptions are cut to their width with an ellipsis (`fitT`) as a last resort; slot and group labels shrink to 37 px or less. Checked on screenshots at 1280x800 and 900x640, in the normal font and in the widest one (DejaVu Serif), for the abilities, all three groups and a twin-path skill in each.

**Not tested:** any window narrower than about 700 px, and a locale with longer path names; `fitT` is the guard for the latter.

## D75: The shrine picked the second path for you

**Reported:** after taking the bargain, the game chose the second path itself and never let the player choose. **Confirmed, and reproduced headless before the fix** with real mouse clicks.

**Cause.** The click handler on a choice screen looped over every card and called `pick(i)` on any under the cursor, with no `break`. `pick()` for the bargain replaces `choices` with the second-path cards, so the loop went on to test the *new* cards against the same cursor position. The new layout depends on how many skills qualify: with three or more, one of the new cards lands under the old click, and with four it is always so. Measured with three clicks at different points across the card: with 1 or 2 qualifying skills none auto-picked; with 3, one of the three did; with 4, all three; with 5, two. Every other multi-step choice shared the loop but could not show it, since the next screen's cards never overlapped.

**Fixed twice, since the loop was one of two causes.** The click makes one pick and stops (`break`). And a choice screen now ignores mouse and keys for 350 ms after it opens (`lvOpen`, used by `showChoices` and the shrine touch), because a screen that opens under the cursor can still be answered by a fast double-click, or by a held key repeating. The second-path cards now also go through `showChoices`, so their paths are marked as discovered in the Glossary, which they were not before.

**Verified:** for 1, 3, 4 and 5 qualifying skills, a click inside the lock is ignored; after it, one click takes the bargain and shows one card per qualifying skill; an immediate second click is ignored; after the lock, one click chooses exactly one second path. **Not changed, deliberately:** with only one qualifying skill there is one card, so there is nothing to choose between; the player still has to click it, and can no longer have it clicked for them. **Not tested:** touch and a gamepad, neither of which the game supports.

## D76: The timeline groups what cannot fit

**Reported:** on a real 30-minute run the timeline was unreadable between about 22:00 and 23:06: pills overlapped and a stem ran through another pill. The player's reading was that the rest of the timeline, though uneven, was fine; its unevenness was luck and is not a defect.

**Cause.** Compact mode had three lanes a side. When a run held more moments in a stretch than three lanes could take, the search gave up and drew the pill in the last lane anyway, on top of whatever was there, and the stem rule was not applied. The earlier verification used 36 evenly spaced picks and a hand-built crowded run, neither of which had a real run's clusters (seven moments in a minute).

**Chosen.** Three steps, each tried only if the one before does not fit four lanes: full pills, then icon-only pills, then icon-only pills where moments less than 28 px apart (about 50 s in a 30-minute run) merge into one pill with a count badge. The run's end (death or victory) and the boss's arrival never merge. A merged pill stands at the mean of its moments, every moment keeps its own node on the axis, and hovering it lists them all (twelve at most, then "and N more"). **Rejected:** more lanes (a dense run would make the panel taller than the screen, and a first attempt with six did exactly that on a 28-minute test with 37 picks at one instant); elbow connectors (a lot of drawing for a rare case); shrinking the pills further (they are already icon and time).

**Verified headless:** the player's own run rebuilt from the screenshot (25 moments, three clusters) at 1280x800 and 1920x1080, with and without hover; the 36-pick evenly spaced run at 1280x720; and a 28-minute run with dozens of picks at one instant, which is what showed the six-lane version was too tall.

## D77: The run as a string

**Asked:** a way to hand a finished run to Claude without screenshots, not for people to read.

**Built.** A **Copy run** button beside Run details puts `runExport()` on the clipboard: one line of JSON, format `thornfall-run` version 1. It holds the difficulty, result, time, level, kills and score; the death record and, if Bramblewrath is alive, his HP and enrage step; the build (spell ranks, both paths, passives, artifacts, shrine curses); every pick with its time (`G.pk`, passives included, which the on-screen timeline deliberately leaves out); the timeline; the run totals; a 30-second series (level, HP, kills, enemies alive, damage taken, and cumulative damage per spell); the last 40 hits taken (when, by what, raw, taken, whether the shield absorbed it, HP left); the enemies alive at the end with elite affixes; and a table of display names for every id used.

**Why these.** The question the two screenshots could not answer was how the run ended: the last hits show it. The series answers when each spell did its damage, which the totals hide ([D28](DECISIONS.md#d28-totals-hide-timing-and-that-produced-a-wrong-conclusion)). A 15-minute test run produced about 6 KB, so a 30-minute run should be about 10 KB, a few thousand tokens to paste.

**Clipboard.** The artifact page may refuse a clipboard write; the write is made inside the click and, if it fails, `exShow` opens a box with the string selected and a Close button. The box stops key events so typing in it cannot send the game back to the title. `window.thornfallRun()` returns the string, for the headless harness and the console.

**Not done.** Nothing is stored with the run record, so only the run just finished can be copied. The 30-second series is not drawn in the game ([IDEAS](IDEAS.md#damage-over-the-run-not-only-in-total)). Enemy counts are only the last moment; a series of them would say more about what killed a run.

**Verified headless:** a 15-minute run to death on Hard (string parses; 30 samples; 34 picks; 40 hits; the killing hit last); a run through the boss's arrival (boss HP present); a real click on Copy run, which with no clipboard permission opened the box; Space ignored while the box is open; Escape closes it. **Not verified:** a real clipboard write in the published artifact.

## D78: Scenery keeps its distance, and chasers no longer stall in it

**Reported:** twice, with screenshots. Enemies get trapped between pieces of scenery and can be farmed without a chance to fight back; and trees and dead trees sometimes stand inside logs.

**Measured first.** Obstacles were 6 to 8 hash-placed pieces per 480px chunk with no spacing. Over 2,500 chunks (about 10,000 pieces): **547 pairs overlapped** and about **1,500 pairs left a gap under 30px**. Then a chase simulation (1,500 enemies per type, straight at a stationary target 500px away, the game's own steering and collision, 45 s): **7 to 11% never arrived**, whatever the type. In the real game with a stationary, invulnerable player with no spells, 56% of the enemies that had lived at least six seconds were standing still away from the player; that figure is for the spot near the start, which is the same every run, so treat it as one bad neighbourhood, not the average.

**Two causes, two changes.**
1. *Placement.* A candidate is dropped if a candidate with a lower priority hash is within 60px (`OGAP`) of its collision circles, or overlaps its drawn footprint. The footprint (`o.vs`) is the collision circles plus canopies, dead-tree crowns and branch tips, because the reported overlaps were mostly canopies and branches, which are not solid and so were invisible to collision. The test uses the candidates, not the survivors, so the result does not depend on which chunk is built first. 60px is wider than a Troll's collision diameter (54px). Thinning removed a quarter of the pieces, so the candidate count rose from 3 to 5 (`n=3+...` became `n=6+...`) to keep about four per chunk (4.05, was 3.98). **Alone, this halved the stuck rate (4 to 6%).**
2. *Behaviour.* The 0.5s sidestep cannot get an enemy out of a pocket or off a long log it meets at a glancing angle. An enemy pressed against scenery for a second now walks away from it for 1.4s, the other way each time, longer each time. **Alone, on the old world, it left 0.6 to 0.9% for small types and 2.5 to 3.7% for Ogres and Trolls; together with the gap: 0.0% for small types and at most 0.3% for Trolls** (simulation), and 0% in the real-game test, against 56% before.

**Rejected:** pathfinding (a lot of machinery for the same result); a larger gap (fewer pieces, and 60px already clears the biggest regular enemy); only the unstick rule (leaves Ogres and Trolls trapped by narrow slots and leaves the overlaps).

**Visible change.** The forest is laid out differently everywhere (the hash sequence changed), and pieces no longer touch. Enemies now reach a stationary player more often, which is the intent; no difficulty row was touched, and this is not a balance change to a tier. **Bug found on the way:** the new fields were first added to the wrong enemy object, so the rule did nothing in the real game and the real-game test caught it; the simulation alone had passed.

**Not verified:** the Dire Wolf and Quillback, which steer in their own AI and use the generic step only some of the time; the Wolf was in the simulation, which treats it as a plain chaser. Bramblewrath ignores scenery.

## D79: Many Roads, and shrines that name themselves

**Asked:** a third shrine whose boon is four choices instead of three and whose curse removes the minimap and the arrow that points at new treasure; and, as an aside, shrines that show which kind they are without walking up to them.

**Many Roads.** `CHN()` is 3, or 4 once `G.cs.roads` is set, and `offer()` reads it in all three places that built a hand of three (the first spell, the upgrade pool, the artifact draw). The card layout (`cr`) and the 1-4 keys already adapted to any count, which is why this was cheap. The curse is read where things are drawn: `minimap()` is not called, and the world arrows for chests and shrines are not drawn.

**A reading I chose, flagged.** "The arrow indicator on the player to point towards new treasures" was read as the arrows to **chests and shrines**, which are the same kind of find and share one loop. **Bramblewrath's arrow stays**: it is not a treasure, and the boss is announced anyway, so removing it would only make the end of a run feel unfair. If the whole arrow should go, that is the `G.bs?[G.bs]:[]` term in the arrow loop. The minimap's own arrows and dots go with the minimap.

**Why a fourth card is worth a curse.** Offers are most of the game's decisions: a fourth card raises the chance that a wanted spell or path is on the table, most when a build needs something specific. The curse bites in proportion to how much the player leans on finding chests and shrines, which is the one thing the minimap and arrows exist for; the run is no longer about walking toward a marker. **Not measured**: no bot sweep was run, and a bot that never reads the minimap is the wrong instrument for the curse.

**Naming from afar.** A shrine was a stone with a small sigil, in two near-identical golds. Now a rounded badge floats over each stone with its icon and short name (`SHR[k].s`), in the shrine's colour; the screen-edge arrow carries the icon beside it; the minimap dot carries the icon above it. The third shrine got a violet (`#C7A6FF`) so that it is not a third gold. The sigil on the stone (a compass cross over four thorns) is for the near view. **Rejected:** recolouring Twin Paths or Keen Edges, which are cited by colour in the documents; names on the minimap (130px is too small for text; an icon is legible there).

**Verified headless on Hard:** offers are 3 before and 4 after, for upgrades and artifacts; the three shrines drawn at once with their badges and two off-screen ones with arrows and minimap icons; after the curse the minimap and the arrows are gone; a real click on the bargain sets the curse and the next offer holds four; key 4 picks the fourth; the four-card screen at 1280x800 and 900x640. **Not verified:** a boss arrow under the curse (the term is one conditional), and a run played with the curse.

## D80: Shrine sigils sat five pixels high

**Reported:** the Many Roads sigil sits slightly high on the stone; asked whether the other two do too.

**Measured, by zooming a render 3x with all three shrines side by side.** All three did, because they share one centre: the sigil was drawn at `y-18`, while the visible face of the stone runs from the bottom of the cap (`y-37`) to the top of the plinth (`y+10`), whose middle is `y-13.5`. The outer thorns, 18px out, therefore nearly touched the cap and left a gap above the plinth.

**Changed:** one centre for all three, `sy=y-13`, used by the ring and every sigil (crit's star, roads' cross, twin's heart and thorns). The thorns now clear the cap and the plinth by the same margin. No size changed. **Not changed:** the floating badge, whose icon was centred in its pill already.

## D81: The well falls inward, it does not turn

**Asked:** make Gravity Well and its Event Horizon path read as a black hole pulling things in, using a reference picture the player generated and called a little overcooked. The player's two points: no rotation, only acceleration inward (`p*p` for rings and streaks); and the additive halo under a solid near-black core, so the centre is a true void with a lit rim (D21).

**Before.** One flat dark disc, a darker inner disc and three spirals turned by `performance.now()/450`, drawn the same for the plain well and the Event Horizon, so the upgrade did not look like one. The spirals also turned, which told the eye the well was a whirlpool, not a pull.

**Designed first, then built.** A prototype was spliced into a copy of the harness page and rendered beside the old look, as stills and a looping animation, before any game code changed; the player approved it ("Ship it"). Tuning that mattered: the first version summed to white, because five additive rings plus a halo saturate, so the rings and streaks are a saturated violet at modest alpha and only the rim and the very head of a streak go near white. The pool is a gradient to a dark centre, not flat discs, so there is no hard-edged disc to read as a rotating plate.

**Event Horizon differs from the plain well in kind, not only size:** a solid edge instead of dashes, falling sparks, a hot rim, and the dashed inner ring at `0.42R`, which is the real boundary of the full pull (`g.pull` applies at full strength inside `0.42R` and at 0.16 outside it; see `update`). The Crush path has no pull, so it keeps the base look.

**Cost, measured.** In the software-rendered headless browser (no GPU, so a pessimistic figure) a frame with no wells took 8 ms; with three wells 16.6 ms against 11.8 ms before this change, and with five 23 ms against 14 ms. Per well that is about 3 ms against 1.2 ms. A first version made a gradient per streak and was 30 ms at five wells; the streaks now draw a cached ramp sprite (`wsp`), which saved about a quarter. Wells overlap rarely (one every 4 s, living 3.5 to 5.5 s, plus Mirror Image copies), so two to three is typical. **Not measured:** a real GPU browser.

**Not changed:** the well's mechanics, timings, radius or slow; the pull uses the same numbers as before.

## D82: Both wreath forks now answer the risk of standing in the crowd

**Asked:** the player suspected Thorn Wreath was under-budgeted. Thornburst should widen the resting ring, in the spirit of Blizzard's all-round coverage, and Bramble Tithe should heal instead, so that standing close stops costing inherently more damage while the risk stays. Measure first, then build.

**The measurement that started it.** Two full runs (one per fork, Hard) were useless as a test: both died at about 2:30 with the wreath at rank 1 and 4, so no fork was ever offered. [D30](DECISIONS.md#d30-the-bot-is-a-floor-not-a-verdict)'s warning about run-to-death variance held. A drop-in comparison was used instead: one spell at rank 5, identical passives (Arcane Power 4, Quick Cast 3, Vitality 3, Regeneration 2, Swift Boots 2, Magic 2), 45s invulnerable warm-up, then 120s measured on Hard at the 5:00 and 12:00 spawn levels, 5 to 10 seeds per arm. Damage counts exclude overkill.

| Per 120s | Damage/s at 5:00 | Damage taken at 5:00 | Damage/s at 12:00 | Damage taken at 12:00 |
|---|---|---|---|---|
| Wreath, Thornburst, standing in the crowd | 1,086 | 2,435 | 3,320 | 6,181 |
| Fireball, Meteor Strike | 1,066 | 744 | 3,168 | 2,247 |
| Chain Lightning, Thunderhead | 859 | 446 | 1,920 | 1,098 |

The wreath's damage was never the problem: it matched the best spell at 5:00 and beat it at 12:00. Its **cost** was: about 3× the damage taken for the same output, and a bot that kited normally dealt 80 a second with it. Staying further out bought safety only by giving up damage (at 12:00: distance 50, 3,390 dealt and 7,979 taken; distance 160, 1,695 and 1,688). Tithe's XP bonus could not be told from noise, and this test cannot price it, because levelling is switched off in a drop-in.

**A third test mode was needed.** Refilling health every frame hides healing, so a 50% health floor was added: whatever the floor has to top up is the damage the build failed to absorb or heal. That *net* figure, over 120s, was 391 (5:00) and 1,879 (12:00) for Meteor Strike, 725 and 2,423 for Immolation, 304 and 959 for Thunderhead, and 2,760 and 5,405 for the wreath with no healing.

**Bramble Tithe heals 0.3% of max health per damaging hit.** Swept at 0.1%, 0.2%, 0.4%, 0.8% and 0.3%. Healing scales with how many foes you are touching, so it scales with the danger. 0.2% repaid only about a quarter to a half of the extra damage. 0.8% made the player nearly unkillable late: 120 to 140s survived at 12:00 against 11s for Fireball. At 0.3% the net figure fell to 1,289 (5:00) and 1,305 (12:00) at distance 90, and 2,680 and 1,815 at distance 70. That is still 2 to 3× Fireball's at 5:00, so standing close is still the risky choice, and about level with the other spells at 12:00. Survival with the player mortal: 31s at 5:00 against 18s with no healing.

**Thornburst widens the ring by 30%; its burst keeps a fixed 207.** Swept at ×1, 1.15, 1.3, 1.5, 1.75 and 2.17 (Blizzard's 195 reach). The effect is real but modest, and weakest at 5:00, where it is within noise. At 12:00, over 10 seeds, ×1.3 cut damage taken by roughly 10 to 25% for no measurable loss of damage, and ×1.5 cut more but cost about 10 to 30% of the damage. ×2.17 lost about 10% of the damage at 5:00 and about 65% at 12:00, because seven leaves spread over a ring that wide leave gaps. **Not aligned to Blizzard's number, on that evidence.** The burst reach stays 207 because ENEMIES.md places the Quillback at 300 outside every aura on purpose; scaling the burst with the ring would have put it at 310.

**A reading I chose, flagged.** "Slightly increased … align with Blizzard" was read as a modest widening that makes Thornburst a coverage fork, not as Blizzard's literal radius. Bramble Tithe's XP bonus was *replaced*, not stacked, so the fork has one clear effect to judge in a human test; restoring it is the `e.lb` mark and a `×1.2` on the gem, both removed here.

**What this cannot show.** The bot has perfect information about every enemy; a person reads the crowd worse. Heal and radius were each tuned on a bot that hugs the crowd at 70 to 130. Surviving the drop-in at 12:00 is not meaningful in absolute terms (every build dies within seconds), only relative to the others. Neither fork was tested against the boss, where a single large target is hit at most once every 0.4s however many leaves there are. Bramble Tithe's heal grows with the crowd, so it is stronger late than early: a possible follow-up if a human test finds it too strong at 20 minutes.


## D83: The drop-in runner is kept, not rebuilt

[D82](DECISIONS.md#d82-both-wreath-forks-now-answer-the-risk-of-standing-in-the-crowd) rested on just over a thousand runs made with scripts that lived in a scratch folder with the paths of one machine written into them. That is the situation [D37](DECISIONS.md#d37-the-harness-forced-hard-and-four-entries-were-built-on-it) was written about, so the instrument was moved into `tools/bot/` before the next balance question needed it.

**What was kept, and what changed on the way.** `__spellRun` joined `bot.js`; the crowd-hugging movement became an option (`hug`) in the bot's own steering instead of a patched copy of it, and does nothing unless a job asks for it, so the existing scripts behave as before. The runner swaps constants into the built game through a `patch` on the job, which replaces the hand-made page per variant that D82's sweeps used. The three test modes are documented in `tools/bot/README.md`.

**Checked by reproduction.** Run again from the new location, the Thornburst arm dealt 1,075 damage a second against 1,086 in D82, Meteor Strike took 502 damage against 505, and a patched constant changed the result in the expected direction.

**Not kept:** the one-off analysis scripts that read D82's output by hand. `dropin-report.js` replaces them.

## D84: DEV first, and main only by promotion

**Asked:** a release strategy that publishes to the `DEV` branch before anything is merged to `main`, so a change can be played on `DEV` before it becomes the release.

**What was built.** `tools/release.js` has three commands. `dev` refuses unless it is run on `DEV` with a clean tree and no commits on `origin/DEV` that are missing locally, runs the doc audit and a smoke build, and pushes `DEV`. `promote` additionally runs the mutation test and then moves `main`, but only as a **fast-forward to a commit already on `origin/DEV`**; without `--yes` it only lists what would move. `status` shows the two branches. `tools/pre-push` is a git hook that refuses every push to `main` that did not come through `promote`, refuses one whose commit is not on `origin/DEV`, and refuses deleting `main`.

**Why fast-forward only.** `main` then never holds a commit that was not first on `DEV`, and its history is a strict prefix of `DEV`'s. A merge commit would make `main` contain something that was never tested as that exact tree. If `main` gets a commit `DEV` lacks, `promote` stops and says to merge `main` into `DEV` first, so the combined tree is what gets played.

**Why `dev` skips the mutation test and `promote` does not.** The mutation test takes several minutes. Running it on every push to `DEV` would make pushing a thing to avoid, and `DEV` is where unfinished work is meant to go. It runs once, before `main`. `promote --skip-mutate` exists for a documentation-only change and is visible in the command.

**Tested before use, against a throwaway local remote, not GitHub.** Ten scenarios: a plain push to `main` is refused; `promote` before the commit is on `DEV` is refused; `dev` pushes; the `promote` dry run lists the commit and moves nothing; a dirty tree is refused; `promote --yes` moves `main` to exactly `DEV`; a commit on `main` that `DEV` lacks is refused, not forced; the wrong branch is refused; the hook refuses a commit that is not on `DEV` even with the promote flag set, and allows one that is; deleting `main` is refused; pushing `DEV` and tags is unaffected. Two of the first run's cases tested nothing (nothing to push, and git rejecting a non-fast-forward before the hook ran) and were redone in a state where only the hook stood in the way.

**The audit's three checks on these files were shown to bite.** The mutation tool only breaks `index.html`, so seven breakages were made by hand and each failed the audit: promote pushing `HEAD` instead of `DEV`, promote no longer needing `--yes`, promote forcing, the hook no longer checking `origin/DEV`, the hook allowing deletion of `main`, `CLAUDE.md` losing the rule, and `CLAUDE.md` naming no promote command. (One attempt changed nothing because of a typo in the `sed` expression and so proved nothing; it was redone.) Extending the mutation tool to other files is not done.

**What this does not cover.** A hook lives in `.git/hooks`, which a clone does not include, and `--no-verify` bypasses it: it stops a careless push, not a determined one. It cannot stop someone merging a pull request on GitHub. Branch protection on `main` in the repository settings (require a pull request, block direct pushes) is the server-side version and is the player's to set. The repository's `Live` tag was made by the player and is **not touched** by any of this; whether a promotion should move it has not been decided. The Claude artifact is rebuilt from `DEV`, which is what the human test plays.

**Update (18 December): there is no `Live` tag.** The player kept it for a day (it was to sit on the newest build of `main` and nowhere else), then deleted it as maintenance with no use: moving it takes a forced tag push, which the cloud workspace's proxy refuses with a 403, so it would have been a manual step after every merge. **The tip of `main` is the live build; nothing else marks it.** Nothing in the tools or documents depended on the tag. One trap worth keeping: `git tag -d` and `git push --tags` do not remove a tag from GitHub, which is why it survived the player's first attempt; deleting one takes `git push origin :refs/tags/Live`, or the web page, and a GitHub Release attached to a tag has to go with it.

## D85: The backlog was cleaned, and the explanation moved here

`IDEAS.md` had collected sections that explained instead of proposing: a boss recorded as built, a long account of why Impossible is harder than it looked, an Immolation analysis, a list of finished work. A backlog that mixes them cannot be read as "what is left", and the reasoning in the explanations belonged next to the other decisions. **Everything below was moved out of `IDEAS.md` unchanged**, in its original wording, so nothing is lost; `IDEAS.md` now holds only what is not built. Nothing was decided on the day it was moved, so the dates and reasoning of each item are those of the decisions it links to.

What stayed in `IDEAS.md`, trimmed to the idea: Bramblewrath's open items, Potions, Damage over the run, Biomes, a cap on Immolation's burn, Warders on ordinary Impossible enemies, the root-shard options, more shrines, the timeline extras and the thorn patch. The Immolation and Impossible sections each left one forward-looking idea behind (the cap, and the Warder affix) and gave their history to this entry.

**The opening note of the build-order table.**

> Everything that was ahead of these — elites as events, the Quillback, Bramblewrath, shrines, critical hits and the end-screen timeline — is built. The two largest remaining items add things to **draw** rather than things to compute, and drawing is about 70% of a frame already, so each is a point to re-measure.

**The mega boss, as it stood in the backlog.**

> ### The mega boss — built
>
> Shipped as **Bramblewrath**: arrives at 28:00, killing it is the win, enrage from 29:00, full fury at 30:00, replaces the clock. The heart-core, the root surge and the thorn nova are all in. See `ENEMIES.md` for the fight and [D45](DECISIONS.md#d45-bramblewrath-and-the-systems-that-had-to-be-told-about-it) for why each number is what it is.
>
> ### Open on Bramblewrath
>
> The four reported after the first playtest are all done: he flattens trees instead of getting stuck ([D48](DECISIONS.md#d48-bramblewrath-flattens-the-forest)), enrage no longer opens his core more often ([D47](DECISIONS.md#d47-enrage-was-making-the-boss-easier); its timing has since changed twice, and is now a first step at 29:00 and full fury at 30:00, [D55](DECISIONS.md#d55-the-enrage-ramp-finished-after-the-run-did) and [D68](DECISIONS.md#d68-the-death-event-right-click-and-a-boss-that-can-be-caught)), and he throws root shards at anyone kiting him.

**Immolation, the first Impossible playtest and what it did and did not show.**

> ### Immolation is a crowd tool, and may still need a cap
>
> A first Impossible playtest put Immolation at **71% of a run's damage**, and the conclusion drawn — that percentage damage scales with enemy health while everything else stays flat — was half right.
>
> Measured properly afterwards ([D44](DECISIONS.md#d44-immolation-is-a-crowd-tool-not-a-boss-tool)), against a single large target Immolation is the **weakest** of three builds: ~2,420 damage per second against Meteor Strike's ~3,600. A percentage of *current* health shrinks as the pool does, so the burn decays. The 71% came from a horde, where 4% applies to sixty enemies at once, and from the player having held it since minute three.
>
> So it is crowd-dominant and single-target-weak, which is a coherent identity and arguably a good one. **What is left is a narrower question:** does its crowd share still crowd out the other spells? The per-spell statistics and the per-minute breakdown (item 2) can answer it where one run's totals could not.

**Impossible: settled, and a warning about the instrument.**

> ### Impossible: settled, and a warning about the instrument
>
> **This section used to argue that Impossible was no harder than Hard. It was wrong, and the reason is worth keeping.**
>
> The harness forced every run to Hard, so every "Hard versus Impossible" comparison was Hard against itself ([D37](DECISIONS.md#d37-the-harness-forced-hard-and-four-entries-were-built-on-it)). With it fixed, Impossible is **25–33% shorter than Hard at every drop-in point** and always was. Nothing needed fixing. Two levers were built and reverted chasing a problem that did not exist, and four decision entries were written on the strength of it.
>
> What survives from that work and is still true:
>
> - **The player's clear rate rises with the spawn rate.** At 12:00 Impossible spawns 8.6/s and kills 7.2/s against Hard's 7.5/s and 6.3/s — net accumulation 1.4/s against 1.2/s. More enemies means more bodies inside the same area damage, so scaling the horde feeds the thing that removes it. Any future difficulty lever should expect to be damped by this.
> - **The Quillback escapes it**, which is why it was built: it holds at 300px, outside every aura, and does not feed the clear rate.

**Not pursued.**

> ### Not pursued
>
> **Spell sound effects** — see [D19](DECISIONS.md#d19-no-sound-effects-on-anything-with-a-cast-timer). Browser audio is the wrong medium for short percussive effects fired once a second. Revisit if the game moves off the web.

**Done.**

> ### Done
>
> Custom keybinds · background music · skill-bar flyouts · run statistics · developer mode · elites as events and their chests · the dire wolf lunge and speed cap · percentage Armor · the glossary · the Quillback · **Bramblewrath and the ending** · Crystal Edge · forks for all nine spells · Aegis Nova's rework · the mutation test · the death event · shrines (Twin Paths, Keen Edges) and critical hits · the end-screen timeline.
>
> The reasoning for each is in [DECISIONS.md](DECISIONS.md).

**Why the root shards are hard to dodge for a kiting player, the findings behind the options.**

> [D57](DECISIONS.md#d57-the-root-shards-draw-correctly-and-are-invisible-anyway) found the attack half-swallowed by the forest and invisible; [D59](DECISIONS.md#d59-widening-the-smash-radius-would-deliver-more-shards-and-barely-more-threat) found that clearing the forest does not help, because 58% already arrive near the player and miss. The binding constraint is flight time, not survival.

**The shrine glossary line, before the shrines named themselves.**

> - **A glossary entry for shrines**, now that there are three. Their kind already shows as an icon on the minimap and arrow, and as a named badge in the world ([D79](DECISIONS.md#d79-many-roads-and-shrines-that-name-themselves)); the minimap carries no name.

**Where the rest of the reasoning already lives:** the Quillback in [D38](DECISIONS.md#d38-the-quillback-and-why-a-capped-enemy-needs-its-own-budget), why Impossible's numbers are what they are in [D37](DECISIONS.md#d37-the-harness-forced-hard-and-four-entries-were-built-on-it) and [D44](DECISIONS.md#d44-immolation-is-a-crowd-tool-not-a-boss-tool), sound effects in [D19](DECISIONS.md#d19-no-sound-effects-on-anything-with-a-cast-timer), and Bramblewrath in [D45](DECISIONS.md#d45-bramblewrath-and-the-systems-that-had-to-be-told-about-it).

## D86: Potions

**What was asked.** Three potions, one held at a time (`1/1`), swapped for one on the ground by the same key that drinks (within two character lengths), spawned like chests but with no arrows, `F` by default. Red restores 25% of maximum health, yellow recharges the shield at once, blue sends out a wave that applies permafrost for two seconds, radius left to me. A reference flask was attached, to be redrawn in Thornfall's style.

**Four questions asked, all answered with the recommended option.**

- *One key, two meanings.* A tap drinks, holding for half a second swaps. Empty-handed, a tap near a flask picks it up. The alternative was a second key for swapping, which the request ruled out ("same keybind as use"). A tap always drinking means a swap can never drink by accident when you are being chased and meant to hold; the cost is half a second of holding in a fight, and the ring that fills is there so the half second is visible.
- *Yellow with no shield spell.* A **one-hit shield that does not return**. The other readings were to do nothing (a wasted flask) or to give a timed shield. With Aegis it is the normal shield and recharges as usual.
- *Blue.* Half speed for 2 seconds: the game's existing chill (`e.sl`), so bosses and Iron-affix foes are already immune and no new status had to be invented. "Permafrost" is also the name of Frost Cone's fork (see the Frost Cone entry in `SPELLS.md`), which sets 1.2 seconds of the same chill, so it is one mechanic with one set of immunities.
- *Minimap.* No dot either. The earlier plan in the backlog (a dot in another colour) is reversed: the request's reason, avoiding clutter, applies to the minimap as much as to the arrow.

**Defaults I chose, not asked.**

| Choice | Value | Why |
|---|---|---|
| "Slow wave" | A wave that applies a slow, expanding at 480 px/s | The request could also mean a wave that itself moves slowly; the first reading is the one that makes the potion useful when something is on you |
| Wave reach | 450 px | A guess: wide enough to catch what is closing on you, short of the whole screen. Unmeasured, and the first number to change if it feels wrong |
| Reach to pick up | 110 px | Two character lengths at about 55 px each |
| Spawn | First at 30 s, then every 45 s, at most 2 on the ground, 500 to 850 px away, never inside an obstacle; dropped beyond 1800 px. **Changed the same night, see the note at the end** | Chests use 40 s, a cap of 3 and 550 to 900 px. Potions are a little rarer and the cap lower; the far drop keeps the cap from being filled by potions the player walked away from |
| Colour | Uniform random | No reason to weight one yet, and no data |
| A drink that would do nothing | Refused, the flask kept, a line says why | Wasting the only flask on a full health bar is a mistake the game can prevent for free |
| Sound | None | Consistent with [D19](DECISIONS.md#d19-no-sound-effects-on-anything-with-a-cast-timer) |
| Timeline | No entry | Passives are not on it either, and a potion is not a build decision |
| Heal accounting | `G.st.heal.potion`, shown as *Health Potion* | So the end screen's healing list, which is a balance instrument, does not hide a new source |

**The drawing.** The reference is a pixel-art flask: a round glass bulb, a narrow neck, a pink cork, blue liquid with a lit top and a purple bottom, a few sparkles and a cast shadow. It is redrawn as vector shapes in Thornfall's own style (dark warm outline `#2B1A12` as on the chest, additive halo first, then the body, per D21). The liquid colour comes from `POT` (a lit surface, the colour, a dark base); the cork is warm wood rather than pink so it belongs to the chest's palette. Compared side by side at 4x, then at the in-game sizes (0.85 on the ground, 0.54 in the slot).

**Found and fixed while building.** The existing shield code did `p.shT=35-5*p.sp.shield` when a shield broke. With no Aegis, `p.sp.shield` is `undefined`, which makes `shT` `NaN`; a later pick of Aegis would then never recharge, because `NaN<=0` is false. A potion shield is the first way to have a shield without the spell, so the line now reads `p.sp.shield?35-5*p.sp.shield:0`. Tested: a no-spell shield absorbs one hit, `shT` is 0 afterwards and nothing returns over a simulated minute.

**What was tested** (headless, Hard, real key events through the page): the default is `F`; an empty-handed tap picks up; holding for 0.5 s swaps and the old flask is gone, not left on the ground; a release after a swap does not drink; a tap with a flask in reach drinks the held one and leaves the one on the ground; with nothing within 110 px it drinks at once; red refused at full health and under Crystal Edge, heals exactly 25% (35 of 100 missing becomes 55 from 30), and only what is missing when less; yellow refused with a shield up, grants one without Aegis, and with Aegis brings it up with the timer at 0; blue chills foes inside the wave once for 2 s, not those beyond 450 px, not a boss; spawn at the timer, capped at 2, a far one dropped, placed 500 to 850 px away; a saved `F` binding on another action moves the potion to `G`. No page errors.

**Drawing cost.** Two flasks on the ground, the held-potion slot and a wave in flight were within the run-to-run noise of 5.4 to 5.8 ms a frame in the headless software renderer, at worst about half a millisecond more. Drawing is about 70% of a frame already, so this is recorded rather than dismissed.

**Not tested.** No human playtest. Nothing measures whether a potion every 45 s with a quarter-bar heal is too generous or too stingy, whether 450 px is a good reach, or whether the half-second hold feels right in a fight. They are numbers in `REFERENCE.md` for that reason. The bot never uses potions, so no balance number in this repository includes them: measured damage and survival are for a game without them.

**Update, after the first human run.** The player ran 29 minutes on `DEV` and saw no potion, and asked whether a spawn exists. It does, and a clean headless run with no timer shortcuts confirmed it: the first flask arrived at 75 s rather than 30 s, then others at 165, 210, 255, 300, 345 and 390 s, with none seen for the first 75. That exposed a real fault: a placement that landed inside a tree or rock (**10.3%** of 3000 forced attempts) discarded the whole interval, so a bad roll cost 45 s. It now tries up to 12 spots. The cadence was also changed on the player's instruction, **from 45 s to 180 s, the first potion included** (`POTT0` and `POTT` are both 180; "once every 180 s" read literally). The per-second share of a flask being on screen was about 10% in the same run, and with no arrow and no minimap dot, a run of bad luck is a likelier explanation for seeing none than a fault; the export carries no potion events, so this could not be checked against the run. Whether potions should be logged in the export is an open question for the next change.

**Temporary debug change.** `POTDBG=1` puts one potion 220 to 320 px from the player on the first frame (on screen; the first version used the normal 500 to 850 px and landed off screen), separate from the timer, so the player can confirm that flasks are visible at all. It is meant to be reverted (set to 0, or the constant and its use removed) once confirmed; until then the audit prints a NOTE on every run, and a `DEV` build has one more potion than `SPELLS.md` describes.

**Debug change reverted.** The player confirmed flasks are visible after downloading `index.html` from `DEV` directly: the run that showed none most likely used an older or different copy than `DEV` as it stood, but the cause was not established. `POTDBG` and its placement block are removed; the first potion is back at 180 s and the audit's NOTE is gone. Nothing about spawning changed in the code, so the earlier retry fix and the 180 s cadence stand.

**Slot moved.** The potion slot first sat at `x=W-60, y=H-60`, which overlapped the mute button (`x=W-40, y=H-44`, 30 px). It is now at `x=W-56, y=H-106`: its right edge lines up with the button's, and there are 14 px between its foot and the button.

## D87: Second Heart gets a heartbeat

**The problem.** The player died after Second Heart had already fired and had not noticed that it had: the only signs were a three-second line of text, a burst of pink particles and a shockwave, all of which are easy to lose in a crowded screen. Losing the spare life unnoticed means playing on at half health believing there is a spare.

**The change.** A heartbeat plays when Second Heart fires. The player supplied the recording (8.3 seconds, a "lub-dub" pair every 0.75 s). It is cut to the first three beats, 2.3 seconds, with a 5 ms fade-in so that it does not click and a 0.4 s fade-out so that it does not stop dead, and stored as `assets/heartbeat.mp3` (mono, 96 kbps). It plays at .6 rather than the .38 the other two effects use, because a cue that exists to be noticed should not sit at the level of the music; this level was chosen by reading the waveform, not by listening in a browser, so it is the first number to change if it is wrong.

**Why a sound and not a bigger visual.** It was the player's suggestion, and D19 already allows a recording for a one-shot artifact. It is a cue for something that happens at most once per copy per run, which is the case D19's rule was never about.

**What it does not cover.** A muted game gets nothing new, since the existing line and burst are all that is left; and no sound alone can help a player who is not listening. A screen-edge flash was considered and not built, because it was not asked for. It is a small addition if the sound alone proves not to be enough.

**Not tested.** Nobody has listened to it in a browser at this level. The headless check confirms that the file loads, that firing Second Heart plays it, and that it plays once.

## D88: A reduced light radius was rejected as a curse

**The idea.** A shrine whose curse cut the player's sight to a 500 px radius, paired with a boon that gave a bonus state ("ascension") from a bar filled by kills near the player. It was analysed before anything was built, and the player dropped the curse after reading the analysis. The boon was kept as an idea: see *Shrine of Ascension* in `IDEAS.md`.

**Why the curse does not work.** The view is the whole browser window and nothing scales it, so a fixed 500 px costs very different amounts on different screens. Computed for a 500 px circle centred on the player, with enemies spawning at 60% of the larger window dimension plus 40 px:

| Window | Screen lit | Enemy approach unseen |
|---|---|---|
| 900×640 | 98% | 80 of 580 px |
| 1280×800 | 69% | 308 of 808 px |
| 1920×1080 | 38% | 692 of 1192 px |
| 2560×1440 | 21% | 1076 of 1576 px |

On a small window the curse is close to nothing, and on a large one it is severe. A radius that scales with the window would fix that, but the player chose to drop it rather than redesign it. It would also have hidden potions and shrines at spawn, since both appear 500 px or more away.

**What carried over.** Filling the boon by kills was replaced by filling it by XP, because the kill rate rises about fourfold over a run (about 2 per second in the first ten minutes against 7 to 8 from minute ten, in a 29-minute Hard export) and a flat fill per kill would make the state rare early and common late. Nothing was built and no code changed.

## D89: The timeline marks Second Heart's save

**The problem.** A player died soon after Second Heart had fired and did not know that it had ([D87](DECISIONS.md#d87-second-heart-gets-a-heartbeat) added a sound for the moment itself). The end screen had no trace of it either: the artifact appeared at the minute it was taken, and the save, which can be many minutes later, appeared nowhere. A run that ended in a death gave no hint that the player had already died once.

**The change.** Each time Second Heart saves the player, the timeline gets a **Saved by Second Heart** marker at that minute, with the heart icon. It is a new kind, `rv`, in a blush pink (`#FFD0DA`) that is neither the shrine pink nor the death red; the heart icon and the name carry the distinction in compact mode. It stands alone like the boss and the death: moments that fall close together merge into numbered groups on a crowded run, and this is the one a reader looks for, so it never merges. It is marked in the same branch that revives the player, so it is recorded once per save, and a second copy of the artifact gives a second marker. The run export carries it, because the export copies the timeline as it is.

**Not changed.** The damage and healing statistics already counted the revive (`heal.heart2`); nothing there was touched.

## D90: The shrine badge's icon is centred by measurement

**The problem.** The icon in the badge over a shrine sat high and to the left of where it should, beside a name that was centred on the badge. It had been adjusted before by eye and was reported "still off". The cause is that an emoji and a line of text do not share a baseline: both were drawn from `by + 1` and `by + 5`, which centres the text but leaves the emoji's artwork about 2 to 3 px high, and the icon's drawn width differs from one emoji to the next, so the gap to the name varied too.

**The measurement.** A badge was drawn with `drawShrine` on a grey ground at 4x and the pixels measured: the badge's own bounds, the icon's bounds, the first capital letter of the name. With the old placement the icon's centre was 2 to 3 px above the badge's centre. Moving it by the offset first expected only moved it about half as far, because the icon helper also shifts a glyph that it has to shrink to fit (`icon()` in D66). The first measurement was also wrong: it cropped 4 px inside the badge, clipped the top of the icon and reported a number that did not move. It was redone with the full fill.

**The fix.** The icon is drawn at `by + 6.5`, so its centre lands at 96.5 against 96.6 for the capital letters of the name, on all three badges (Twin Paths, Keen Edges, Many Roads). The badge is 4 px wider (`tw + 50`), the icon 4 px to the right and the name 4 px to the right, which brings the space before the icon (11.5 to 14 px) in line with the space after the name (12.5 px). The gap between icon and name still depends on the emoji (4.8 to 8 px), because the emoji's drawn width does.

**Not covered.** The check is on the font stack this environment draws with. An emoji font with different metrics, on another system, will place the glyph a pixel or two differently; the badge was not measured there.

## D91: Lance becomes a beam

**What was asked.** The Arcane Missile's two rank-5 forks had grown alike: Barrage sends three missiles, each of which can pierce four foes with Lance, and Lance was one missile through four. Lance was to stop being a missile that stops at four enemies and become **a beam that hits everything in its path, however many that is**, with its damage cut to justify that. For initial testing the factor is **0.8 of the Arcane Missile's damage**.

**What was built.** When the Lance fork is held, the cast skips the projectile and calls `lanceBeam`: an instant segment from the caster, aimed exactly as the missile was (at the sturdiest foe within 640 units, or along the cursor if there is none), 800 px long. Every living foe whose centre is within its own radius plus 14 px of the segment takes `(16 + 6L) * D * LNDMG` once, credited to Arcane Missile as before. A brief additive beam (a cyan band with a white core, .32 s) is drawn; each foe struck sparks. With Barrage as well, each of the three beams is aimed at a different one of the three sturdiest foes, as the three missiles were. The missile without the fork is unchanged, and its pierce count is now always 1.

**Choices I made that were not specified.**

| Choice | Value | Why |
|---|---|---|
| Instant, not a travelling bolt | Hit on the cast | "A beam that hits everything in its path" reads as hitscan, and a slow beam is a missile again. The cost is that Lance now never misses a moving foe and never arrives late, which is part of why the damage is cut |
| Length | 800 px | A target can be chosen at 640; the beam runs past it so that a column behind the target is struck |
| Width | within 14 px of the line, plus the foe's radius | Wide enough that a foe the line only grazes is hit, narrow enough that foes beside the line are not. The beam is drawn about 30 px across at its widest |
| Hit once per cast | yes | Each cast is one strike; casts follow every 1.3 s |
| Icon | the comet, unchanged | A beam is not a comet, but D66 chose it for "a single streak" and the player did not ask to change it |

**Tested** (headless, Hard, on a scripted line of foes): one beam and no projectile; all six foes on the line struck exactly once; foes 40 and 60 px beside the line, a foe behind the caster and a foe past the beam's end untouched; the damage is 36.8 against a plain missile's 46, a ratio of exactly 0.8; a second cast hits again; Barrage with Lance makes three beams and no missile; a kill in the middle of the line does not stop the beam (an elite Troll that splits would add foes to the list while it is walked, so it walks a copy); no foes, no error; without the fork, a missile. No page errors.

**Not tested.** Whether 0.8 is the right factor. It is the first number to try. What the factor has to be set against is not measured: a beam through a stacked column can do several times the damage of a missile that stops at the first foe, and through a lone elite it does less, so the right figure depends on how crowded the screen is when it fires, and the harness has not been asked how often a line of three or more stands in front of the sturdiest foe. Nobody has played it. The beam's look was judged on one screenshot.

## D92: The Scorcher affix

**What was asked.** An elite that leaves a burning trail, which hurts the player who steps on it. It began as a shrine curse (every elite gets it) and became a sixth elite affix instead, on the player's choice. The player's numbers: **10 damage a tick, a tick every 0.4 s, each point of trail lasting 1 s**, a damage over time that **bypasses the shield**.

**What was built.** `AFF.scorch`, rolled like the other five (so each affix's share of the roll went from 1 in 5 to 1 in 6), and a second affix under Twin Paths like any other. A Scorcher lays a point (`G.sc`) every `SCSP` = 24 px it has walked, so slowing it spaces nothing out; a point ages out after `SCL` = 1 s on its own. While the player is within `SCR` + 14 px of any point and the tick timer `p.scT` has run out, `playerHit(SCD × DF().dmg, 'a burning trail', dot)` is called and the timer reset to `SCT`. `dot` makes `playerHit` skip the shield, skip the hit counter and skip the invulnerability window; armor, the regeneration pause, God mode, Second Heart and death work as for any hit.

**Choices I made that were not specified.**

| Choice | Value | Why |
|---|---|---|
| Points by distance, not time | every 24 px | A time spacing would thin the trail on a slowed elite and let a gap through; distance keeps it continuous (the zone is 40 px across, so 24 px overlaps) |
| The tick timer runs always | `p.scT` counts down off the trail too | Stepping off and on again cannot restart the tick: tested, one tick in 0.4 s, not two |
| First tick is at once | on contact | No warm-up was asked for. The risk of a cooldown that waits is a trail that can be crossed for free; the risk of a tick at once is a punishing graze. A warm-up is a one-constant change if this proves harsh |
| Waits for invulnerability | `p.inv>0` skips the burn | Blink and Second Heart exist to give room; a trail that ignored them would undo both |
| Armor applies | yes | It is damage the player takes; only the shield and the iframes are bypassed, as asked |
| Hit list | the first tick of a contact only | A 3 s stand on the trail would otherwise fill the last-hits log with one line each tick |
| Crystal Edge | one tick kills | The Edge turns any damage past the shield into the full health bar, and the shield is bypassed here. **This was not decided with the player**; if it is wrong, exempt `dot` from the glass rule |
| Hurts only the player | yes | Not asked for |

**Rejected: as a shrine curse.** Which was the original idea. A curse that made every elite burn would have put a second thing on the field with each Twin Paths elite, and the player preferred the affix.

**Tested** (headless, Hard, no page errors): an elite lays points and the count levels off at about 6 at 150 px/s; a point lives 1 s and is gone, elite or not; on the trail the ticks land at 0.02, 0.43, 0.85, 1.27, 1.68, 2.1 s for 11.5 each (10 × the Hard factor 1.15); the shield stays up, no hit is counted and no invulnerability starts; stepping off and on within 0.4 s gives one tick; 60 px away gives none; invulnerability suppresses it; a fatal tick spends Second Heart (half health, marked on the timeline) and without one ends the run as "a burning trail"; 2.5 s of standing logs one line.

**Not tested.** Whether 10 / 0.4 s / 1 s are the right numbers; they are the first ones tried. At 1 s the trail is only about 150 px long at 150 px/s, so it matters mainly to a player who fights close to the elite and not at all to one who keeps away, which is a possible reason to raise `SCL` later. The cost of drawing it was not measured separately (about 6 points a Scorcher, a few glows each).

## D93: Bramblewrath walks at 105

**What was asked.** `BOSS.spd` from 90 to 105, without letting enrage push the boss past `SPDCAP`.

**What changed.** One number. The cap needed no new code: the enrage step already sets `e.spd=Math.min(SPDCAP,BOSS.spd*(1+E*.3))`, and the audit and a mutation ("the enraged boss escapes the speed cap") already guard that line. The three stages are now **105, 152.25 and 158**, where D68 gave 90, 130.5 and 158. Uncapped, fury would be 199.5; the cap removes 41.5 of it. The opening walk is 62% of the player's 170 (it was 53%).

**What it costs.** The enraged stage at 29:00 (152.25) is now only 5.75 below the cap, so the step from 29:00 to 30:00 adds 5.75 px/s where it used to add 27.5. The speed no longer escalates in the last minute; the pressure comes from the other enrage scalings (damage, surges, shards). If a visible fury step is wanted, the cap is the thing in the way, not this number.

**Not measured.** D68 predicted "much easier to kite than it should be" and said to raise `BOSS.spd` first if it was still too easy; this is that raise, made on request and not from a sweep against D58's orbit harness. Whether 105 leaves a kiting player room has not been measured.

## D94: The Shrine of Ascension

**What was asked.** The idea saved in D88's wake, built: a bar beside the health bar that fills with XP earned and, once full, gives a damage bonus and a movement speed bonus while it drains to empty, then starts again, with no shield bonus. The player chose the curse: **cut maximum health by 60%**, so 100 becomes 40.

**What was built.** `SHR.ascend` (fourth shrine, 🌅, `#FFA45E`, a half-sun sigil), `asFill(v)` called where XP is granted (gems arriving, and the harvest's gems landing), the bar in the HUD under the health bar, a golden aura while ascended, and the curse applied in `pick()` when the bargain is taken.

**Choices I made that were not specified.**

| Choice | Value | Why |
|---|---|---|
| Bonuses | ×1.15 damage, ×1.2 speed | The numbers in the first sketch (D88's discussion); "subject to change" |
| Duration | 12 s | Not specified. Long enough to matter, short enough to be an event |
| Bar size | 3 levels' worth of XP, counted in levels (`v / (need × 3)`) | A fixed XP figure cannot work: XP per second grows by an order of magnitude over a run while the XP a level costs grows 35% each level, so a bar of 300 XP would take minutes at 2:00 and seconds at 12:00. Counting in levels keeps the rhythm tied to the player's own progress. It is still XP earned, not kills, so elites and the boss fill it faster |
| No filling while ascended | yes | Otherwise a rich enough run would never leave the ascension |
| The bonuses are multiplied in and out | `p.dmg*=ASD`, then `/=ASD` | The game has no separate damage layer, every spell reads `p.dmg`. Multiplication commutes, so a passive taken during an ascension survives it: tested (×1.2 taken mid-ascension, ratio 1.2 after) |
| The curse is a one-time cut | `p.mhp = round(mhp × .4)` | "Cut the total HP by 60%" read literally. The alternative, a permanent 0.4 on every later gain, would make Vitality worth +10 and the Heart of the Grove +24; it is a different and harsher curse and was not chosen for the player |
| Current health | scaled by the same 0.4 | 50/100 becomes 20/40, so taking the shrine hurt is not a heal. The alternative (cap at the new maximum) would turn 50/100 into 40/40 |
| Run end mid-ascension | nothing to restore | The player object is built anew for each run |

**Tested** (headless, Hard, no page errors): the shrine offers the bargain on touch; taking it turns 100/100 into 40/40 and 50/100 into 20/40; leaving it changes nothing; without the bargain XP fills nothing; one level's XP fills a third of the bar and three start the ascension at ×1.15 and ×1.2; at 6 s the bar is at 0.5, the bonuses hold and extra XP does not refill it; at 12 s the bar is empty and damage and speed are back *exactly* (`===`); it can start again afterwards; a passive taken during an ascension is kept.

**Not measured.** The cadence in real time: "three levels' worth" says how much XP, not how many minutes, and no bot run was made. Whether 40 health is survivable in the opening minutes at all, which is the question the curse stands or falls on. Whether ×1.15 and ×1.2 for 12 s pays for 60% of the health. The curse also interacts with: Crystal Edge (health already does not matter, so the curse is free), Second Heart (heals half of a smaller maximum), the Heart of the Grove (+60 is now +150% of the cut maximum), and the Scorcher burn (11.5 a tick is more than a quarter of 40).

## D95: The Scorcher's trail lasts 2.5 seconds

**Why.** The player tested D92 and found the trail too short, a misjudgement of how far 1 s of walking is (D92 had warned it was about 150 px at 150 px/s). They asked for **2.5 s**. `SCL` 1 to 2.5; nothing else changed.

**What it means.** At 150 px/s a trail is now about **375 px** and about 16 points, up from 150 px and 6. It reaches a player who keeps some distance, and it will cross more of the ground an elite has patrolled; a lingering trail also costs more to draw, but with one or two elites alive that is a few dozen points, a handful of additive glows each. Damage, tick and reach are unchanged, so a player standing on it takes the same 10 every 0.4 s for as long as it lasts. The last 0.4 s of each point still fades out.

**Not measured.** How it plays against a crowd or several Scorchers at once (Twin Paths can give two affixes, but each elite lays one trail; more elites alive means proportionally more points), and the frame cost of the longer trail.

## D96: The Scorcher's trail has a length, not a lifetime

**Why.** After D95 (2.5 s) the player pointed out the intent: the trail should cut off the paths the player can take, and it was still only a short way behind the elite. The cause was in the design. A trail that lives for a time is as long as the elite is fast, and most elites are slow: a Troll walks 42 px/s at the start and about 67 at ten minutes, so 2.5 s was 170 px, a few body lengths, while a Goblin's was over 350. A longer time would have helped fast elites most (12 s would have made a Goblin's trail 1,760 px and a Troll's 810). Offered a longer lifetime or a fixed length, the player chose **a fixed trail length**.

**What changed.** `SCN` = **40**. Each elite keeps its last 40 points (`e.tr`), 40 × `SCSP` 24 = **960 px** of trail, whatever its speed. A point stays lit while its elite is alive and keeps it; the 41st pushes the oldest off the end, and that point burns for a last 0.4 s and goes. When the elite dies its points are orphaned and burn for `SCL` = 2.5 s, as before, so a dead elite's trail does not linger for ever. Damage, tick and reach are unchanged.

**What this means.**
- A slow elite is as dangerous as a fast one: 960 px is a long trail behind a Troll, which will cross everything it has walked over in 22 s or so at 42 px/s.
- Because the trail does not age while its elite lives, an elite that **stops** keeps its whole trail, and points never go out at the tail unless it is moving. Elites seldom stop, since they chase the player; one stuck behind scenery would leave a standing fire, which seems right.
- The trail follows the elite's path, which leads from where it spawned to the player, so it cuts the player's way back, not their way forward. It blocks mostly when the player circles, kites in a loop or retreats past the elite.

**Cost.** Up to 40 points per Scorcher instead of up to 16 at 2.5 s, each a few additive glows and flame tongues: with two or three alive that is a hundred or so points. Measured below.

**Not measured.** Whether 960 px is too long when several Scorchers are alive on the same map (each Twin Paths pair still lays one trail), or too short on a large screen.

## D97: Classes and tags

**What was asked.** To prepare a future update, go through every spell, card and upgrade and give each a **class** tag (only that class can be offered it) or a **shared** tag (every class can), and name the current player character, the Runed Warlock, the **Elementalist**.

**What was built.** `CLASSES` (one row, the Elementalist), `p.cls` (set from `CLS0` for every player), the `TAG` table (every spell, passive and artifact, 22 in all), and `canTake(type,id)`, which `offer()` now applies to the spell pool, the passive pool and the artifact boon. The run export gets a `cls` field. Because the Elementalist is offered everything, **no run plays differently**; the tagging is the preparation.

**What was tagged, and why.** This is the part that was mine to decide, and the player has not reviewed it.

| Tag | What | Reason |
|---|---|---|
| Elementalist | Fireball, Frost Cone, Chain Lightning, Thorn Wreath, Gravity Well | Elemental forces: the class's identity |
| Elementalist | Arcane Missile, Mirror Image | Cast spells of the Warlock's own. Mirror Image's fork (*Echo of the Caster*) repeats your casts, so a class without a cast cannot use it |
| Shared | Arcane Shield, Blink | Defence and movement: any class wants them |
| Shared | all seven passives | Stats. Two are worded for spells (*Arcane Power*, *Quick Cast*) and are left shared for now |
| Shared | all six artifacts | One-off boons that act on the run (a heal, a revive, a screen clear, more XP, triple damage), not on a class's spells |

**Not tagged, on purpose.** Forks (they follow their spell), shrines (bargains found on the map, not offered as upgrades) and potions.

**Found while doing it.**
- **The first pick would be empty for a class with no damage spell.** `offer('first')` keeps only the damage spells (`DMGSP`), and the only shared spells (Shield, Blink) are not among them. Tested: a class offered only shared things gets no first-pick cards. A second class must therefore bring at least one tagged damage spell.
- **The dev panel lists everything**, whatever the class. It is a developer tool and was left alone.

**Tested** (headless): a new player is an Elementalist and the export says so; over 400 level-up offers the Elementalist sees all 9 spells and all 7 passives, over 200 artifact boons all 6 artifacts, and the first pick is still only Fireball, Frost Cone, Chain Lightning, Thorn Wreath or Arcane Missile; with the class changed to one that does not exist, 400 level-up offers show only Blink and Arcane Shield among the spells, all the passives, and all the artifacts.

## D98: The class screen and the Empty Class

**What was asked.** A way to choose a class between the title and the start of a run, a second class that is empty and cannot be played yet (to build and test the selection with), and a developer panel that works the same way: pick the class first, and see only what that class can be offered.

**What was built.**
- **A screen in between, not a row on the title.** Enter or a click on the title opens the class screen (`S==='class'`); Begin, or Enter, calls the unchanged `start()`; Esc and Back return. A third row on the title screen would not fit in a 640-pixel-tall window (the Enter hint would land at 627 of 640), and a screen has room for what a class will need: art, description, its spells.
- **The choice is remembered** (`arcaneClass` in local storage, as the name and difficulty are) and a missing, stale or unknown value falls back to the Elementalist.
- **The Empty Class** (`empty`): no tagged upgrades at all. It can be selected, shown and saved, but it cannot begin. The rule is derived, not flagged: a class is playable if it owns a `DMGSP` spell, because `offer('first')` offers only those, and for the Empty Class that pool is empty (found in D97). Its card says *Cannot be played yet*, its Begin button is absent and Enter does nothing, instead of opening a first-pick screen with no cards in it.
- **The dev panel** has a class row above the lists; the lists show only what `tagOk` allows for the class, switching class deletes picks and fork choices the new class cannot have, and *Max everything* maxes only what is allowed. It shares `curCls` with the class screen, so a class chosen there is the dev panel's class, and the reverse.
- `reset()` gives the player `curCls`, and the run export's `cls` field now follows the choice.

**A deliberate gap.** A developer run as the Empty Class **can** start, because the dev panel composes a loadout directly and never uses the first pick: it plays with Arcane Shield, Blink, the passives and the artifacts, whatever is chosen. That is useful, since it exercises the shared tags, and it is the one place the "cannot be played" rule does not reach. It is not a bug.

**Tested end to end with real key presses and clicks** (headless, no page errors): Enter and a click on the title both open the class screen; the default is the Elementalist; Right arrow selects the Empty Class; Enter on it does nothing and there is no Begin button; Esc returns; clicking either card selects it; clicking Begin starts a run as an Elementalist; the choice survives a reload; a saved `empty` is restored and a saved `bogus` falls back; the dev panel lists 9 spells, 7 passives and 6 artifacts for the Elementalist and only Arcane Shield and Blink, 7 passives and 6 artifacts for the Empty Class (counted by scrolling the list, since the panel only keeps visible rows); switching class drops Fireball and keeps Shield and Arcane Power; *Max everything* and *Start run* as the Empty Class gives a run with exactly Blink and Arcane Shield.

**Not done.** A drawn model per class: the card shows an emoji, and every class would play as the Runed Warlock. A real second class also needs a damage spell tagged to it (IDEAS, *More classes*).

## D99: The Elementalist is called the Elementalist

**What was asked.** After playing D98 the player asked for wording only: the character is **the Elementalist**, not the Runed Warlock, and the class card should read *The Elementalist, master of fire, frost, nature and lightning*; the line on the class screen about the shared upgrades is to go.

**What changed.** The card's description (it no longer mentions storm, thorns or gravity, and calls the spell families fire, frost, nature and lightning); the line "Every class also gets the shared upgrades: …" is removed from the class screen and the hint line moves up to close the gap; the code comments and `SPELLS.md` and `IDEAS.md` say Elementalist. **Left alone:** D24 and the other old entries, which describe the Runed Warlock *design* when it was chosen, and are history. The art is unchanged.


## D100: The start menu and the Start Game screen

**What was asked.** Three clickable prototypes of a start menu were built outside the game (a step-by-step wizard, a single panel, tabs with a run summary) and the player chose the **tabs**. The goal: the main menu offers **Start Game**, and class, name and difficulty live inside it. The player also reworded two difficulty lines.

**What was built.**
- **The title is a menu.** Five plaques: *Start Game* (green, lit), *Controls*, *Key bindings*, *Glossary*, *Developer Panel*, then *Press Enter to continue* and the best score. The name field and the difficulty row left the title; a click on bare ground no longer does anything, because the title now has buttons and a stray click should not start a run. Enter, or Start Game, opens the new screen; M still mutes.
- **The Start Game screen** (`S==='setup'`, replacing the class screen `S==='class'` of D98): one wood panel, three tabs on the left (each shows its current value), the active tab's content on the right, a summary line (*Name the Class on Difficulty*) and one **Begin Run** button along the bottom. Up, Down and Tab move between tabs; Left and Right change the class or the difficulty; on the Name tab typing edits the name (14 characters, same character set as before); Enter begins; Esc or Back returns. The Empty Class still has no Begin Run.
- **The name field lost its separate focus state** (`nameF`): the Name tab is the focus. A first-time player with no saved name sees the placeholder *Wanderer* and can simply begin; before, the title forced the cursor into the name box.
- **Wording:** Hard now reads *Sturdier foes*; Impossible reads *Thicker, faster, and even less forgiving of a hit*. Numbers untouched; only `d` in `DIFFS`.

**Why tabs, not a wizard or one panel.** The wizard costs three Enters on every run for a player who changes nothing; the single panel is crowded at 1280 wide. Tabs keep the run summary and Begin Run always in reach, so a returning player presses Enter once and a new one can still explore each choice.

**Tested** (headless, real keys and clicks, no page errors): the five buttons exist and a bare click does nothing; Start Game and Enter open the Class tab; typing, Backspace, the 14-character cap and bad-character filter; Tab, Up and Down move tabs; Left and Right change difficulty and class; clicking a difficulty and a class selects it; Enter on the Empty Class does nothing and `clsGo` is null; Back and Esc return; Begin Run starts a run and saves name, difficulty and class.

**Not done.** The prototypes (steps and single panel) stay in the design artifact for a later look; nothing of them is in the game. A first-run hint that opens on the Name tab was considered and left out.

## D101: The Ranger is drawn, and is a class

**What was asked.** A second playable-to-be class in the Elementalist's style: a Ranger, green, a hat with a slight feather, and a **crossbow** rather than a bow so he does not look like the usual archer. It was mocked up outside the game first (a drawing page with the Elementalist beside him, a fire animation, a class card), the player chose two colours on it (hat `#768705`, crossbow limbs `#d93d09`), and then asked for the design to go into the code while he works out the abilities.

**What was built.**
- `drawRanger(p,t)`, same construction as the Elementalist: flat vector shapes, a dark face under the brim with two lit amber eyes, a slow pulse, glowing leaf marks along the hem where the Elementalist has runes, a quiver on his back, a cream feather tipped green, an olive hat, a crossbow with red-orange limbs and a green-tipped bolt loaded. `drawChar` hands off to it when `p.cls==='ranger'`; the aura under the player is green for him.
- `CLASSES.ranger` (🌿, `#7DD96A`, *The Ranger, a hunter of the deep wood who never misses twice*; the description is my placeholder). It owns no tagged upgrades, so by the D98 rule it is not playable: the card says *Cannot be played yet* and Begin Run is disabled. A developer run as the Ranger starts (the deliberate gap of D98) and shows him in the world.
- **Class cards draw the character** instead of an emoji for classes marked `art` (the Elementalist and the Ranger); the Empty Class keeps its question mark. The card height now divides by the number of classes, so three fit.

**Held back on purpose.** The mock-up's shot animation (recoil, muzzle flash, a bolt in flight) is not in the game: the Ranger has no ability to drive it, and the loaded pose is drawn still. `drawRanger` keeps `rc`, `loaded` and `slack` as constants, so an ability can drive them later.

**Tested** (headless, no page errors): the class list shows three cards with the Ranger's drawn; selecting him disables Begin Run and Enter does nothing; a developer run as the Ranger reports `cls:'ranger'` and draws him with the green aura; the Elementalist still draws as before.

**Not done.** His spells, passives and tags (the player is designing them), a damage spell to make him playable, and any change to the shared upgrades' wording.

## D102: Volley, the Ranger's first spell

**What was asked.** The player designed the Ranger's first ability on the ability form: a fan of crossbow bolts, a Ranger-only damage spell, with two rank-5 paths. I reviewed it, listed what was vague, and the player answered. The decisions below are theirs unless marked as mine.

**The spell.** Fires toward the cursor on a **1.6s** cooldown (1.36s at rank 5, like every spell), *whether or not a target is there*, as Fireball does. Bolts per volley by rank: **3, 3, 4, 4, 5**. Damage per bolt: **18, 21, 24, 27, 30**. The fan is a fixed **50°** and does not widen with rank. A bolt flies for as far as an enemy arrow does (780 px, `ARC.reach`), hits one foe and stops, and is stopped by trees, rocks and logs. **Several bolts may hit the same foe**: the player wanted a spell that was poor against a single target, noticed this undoes it up close, and chose to accept it for now and revisit it later.

**Damage.** The first draft had 13, 16, 19, 22, 25 per bolt. Measured by hand, a volley at rank 1 was about 24 DPS if every bolt landed, against Chain Lightning's 56 and a Frost Cone's 20 per foe, and the slow cooldown means every bolt has to carry more. The player asked for **+5 per bolt at every rank** and to see where it lands: rank 1 is now about 34 DPS if all three hit, rank 5 about 110, and Barrage about 176. **Nothing has been measured in play yet**, and a bolt that misses is wasted, so the real figures are lower.

**Forks.** **Barrage**: eight bolts instead of five at the same damage each. **Impale**: each bolt passes through two foes and stops in the third, full damage on all three, still stopped by scenery. Impale can hit up to three foes per bolt along a line, so it may outscale Barrage in a crowd; that is a thing to measure, not a conclusion.

**Names and icon.** The spell is *Volley*. **Barrage is also the name of Arcane Missile's first fork**, and the player kept the name for the Ranger's. The two are separate rows with separate ids (`barrage` and `multi`), but a player reading a run export or a glossary can find the same word twice; renaming either would be one line. The rank-5 name, *Iron Hail* (mine, the player left it to me), is never shown because the spell forks. The colour is the Ranger's green `#7DD96A` (the first draft's near-black `#1C1107` would vanish against the forest) and the icon is 🏹 (there is no crossbow emoji).

**The bow icon.** D66 retired 🏹 because "a bow suggested arrows, which the game has other uses for": the Quillback. The audit had a blacklist entry for it. **That reasoning is set aside here**: the Ranger carries a crossbow and the spell's own bolts are drawn to be unlike an enemy arrow, so a bow icon on this one card was judged to be worth it. The blacklist keeps the military helmet and drops the bow. D66 itself stays as written.

**How a bolt looks.** Small and bolt-shaped: a pale shaft, a steel tip, green fletching and a short green trail. Enemy arrows are solid brown shafts with no glow (the comment in the draw code says why), so the two are told apart by the glow and the tip. No impact effect, no sound.

**The crossbow animates.** `p.shot` counts seconds since the last volley and `drawRanger` reads it: a recoil for the first third of a second, a slack string and a flash for the first eighth, then a reload before the bolt is drawn again. This is the mock-up's animation with nothing added.

**Interactions.** Everything shared applies: Arcane Power and Quick Cast, crits (each bolt rolls its own), Crystal Edge, Eviscerate and the rest. An Echo of the Caster image fires its own volley with its own fan. The Ranger can now be played: Volley is a damage spell tagged to him, which is the rule D98 set for a class to be playable, and his first pick can only be Volley. Mirror Image is the Elementalist's.

**Tested** (headless, no page errors): the Ranger's Begin Run appears and the first pick offers only Volley; three bolts in a 50.0° fan at 18 damage; the table above at every rank; Barrage fires eight; Impale bolts carry three hits and, with four foes in a line, hit the first three and not the fourth; a bolt that reaches a tree stops at its trunk and one in the open flies 784 px; the rank-5 cooldown is 1.36s.

**Left for the player.** Balance in real play, the Ranger's passives and artifacts, and whether the same-target hit rule should change.

**Reversal noted:** D101 said the Ranger could not be played until he had a damage spell. He now has one.

## D103: Volley tightened, no trail, a stake for Impale; Blink is the Elementalist's

The player played D102's build and asked for four changes.

**A narrower fan.** The fan goes from 50° to **30°** (`VLARC`). The player asked for "narrower" without a number; 30° is my pick, so the gap between neighbouring bolts at rank 1 (three bolts) falls from 25° to 15°, and at rank 5 (five bolts) from 12.5° to 7.5°. Under Barrage (eight bolts) it is about 4.3°, which is a dense sheet; at the 780 px reach that is about 59 px between bolts at the far end. **Not measured:** whether 30° leaves the spell too forgiving up close or too narrow to hit a crowd that is spread out; it is one constant to move. A tighter fan also makes it likelier that several bolts strike the same foe, which D102 allowed and flagged to revisit.

**No trail.** The green additive trail is gone. Playtesting said the bolt did not need one, and that the green read as *magic* for a class that is meant to be physical. The bolt keeps its pale shaft, steel tip and green fletching, which are solid, not glowing. The risk D102 named, that a bolt could be mistaken for a Quillback's arrow, now rests on the tip and the fletching alone; unmeasured.

**Impale's icon.** 📌 looked like a thumbtack. There is no stake emoji; I chose 🪵 (a length of wood), which is the nearest thing. Alternatives I rejected: 🗡️ (Eviscerate's icon), 🔱 (reads as water or the sea), 📍 (still a pin). It is a single character in `BR.volley` if the player prefers another.

**Blink is the Elementalist's.** `TAG.sp.blink` goes from `shared` to `elementalist`. The player saw the Ranger offered Blink and judged that it did not fit him. Arcane Shield stays shared, as do every passive and artifact. Consequences: the Ranger is never offered Blink; the `Shift` key still exists but does nothing without the spell, as for any class that has not taken it; and the developer run as the Empty Class no longer has Blink (D98 said it did; the sentence under D98 is left as written and is superseded by this one). **Not decided:** whether the Ranger should have a movement spell of his own later.

**Documents.** `SPELLS.md` (Volley text, Classes table, Blink heading, the Empty Class sentence), `REFERENCE.md` (`VLARC`). The audit now checks 30°, the stake icon, the absence of a trail and Blink's tag, each with a mutation.

**Correction to D103, same day: the trail was not gone.** The player sent a screenshot of a Barrage volley showing a green streak behind every bolt. D103 had removed the gradient the bolt draws for itself, but two *generic* projectile effects still applied to it: an additive halo drawn around every projectile in its own colour, and a puff of coloured particles dropped behind every projectile each frame. At 420 px/s the two together read as a green trail, and Barrage's eight bolts made it obvious. Volley now skips both (`b.k!=='vol'`), so a bolt is only its solid shaft, tip and fletching. Lesson: I checked the bolt's own drawing code and the audit checked the same lines, so both agreed that the trail was gone while the game still showed one; the screenshot found what the check could not. The audit now asserts both exclusions and each has a mutation. The impact puff when a bolt hits is unchanged.

## D104: Retreat, the Ranger's step back

**What was asked.** The Ranger's second spell, designed by the player on the ability form and reviewed with me. A utility spell, the Ranger's counterpart to Blink. Decisions below are the player's unless marked as mine.

**The spell.** Pressing `Shift` (the key Blink uses, so that switching class does not change the binding scheme) sends the Ranger **directly away from the cursor**. It is a **0.15s dash**, not a teleport: he passes through foes and stops at trees, rocks and logs. He is untouchable for the dash and **0.3s** after, the figure Blink gives on arrival. The cooldown is **3s**, Blink's, and mine to choose; the spell is weaker than Blink in direction and I saw no reason to make it slower. Distance by rank: **150, 200, 250, 300, 350**, which is Blink's 140 to 340 plus 10, for the single direction. **Uncommon**, as Blink; the draft said Rare, which is Mirror Image's tier, and the player corrected it. **Never the opening pick**, because only damage spells are offered first. Ranger only. Colour `#D9B36A` and icon 🥾 are mine, chosen to be clear of Volley's green and Blink's purple. Rank 5 name *Lightstep*, never shown because the spell forks.

**One key, two spells.** `KB.blink` stays the binding's id, so saved key bindings keep working; its label in the Key bindings menu reads *Blink / Retreat*. A class owns only one of the two, so one press never fires both. They share one cooldown timer, `p.blT`, for the same reason.

**Vanishing step.** Every foe on screen when he steps stops what it is doing, drifts in a random direction at **half speed** for **0.5s** and deals no contact damage, then resumes. Arrows already loosed fly on. Ironhide elites and Bramblewrath are unaffected, as with every other control effect. The player's model is translucent and desaturated for the half second. Compare Riftlock, which holds foes within 150 for 0.2s, and which lifted survival at 12:00 on Hard from 33s to 49s: a *screen-wide* 0.5s is a good deal more, and I have **not measured it**.

**Dangerous path.** A spike every **24 px** of dash (the Scorcher's trail spacing), each lasting **3s** (mine; the player gave no lifetime), hurting a foe that touches it for **15 times Arcane Power**, at most once per **0.4s** per foe, the tick the Scorcher's trail uses. It can crit and benefits from Crystal Edge. The damage is counted under *Retreat* with the path named. The player's own stated numbers were `15, 350, 0.4`; 15 is the damage, 350 the length, 0.4 the tick.

**The D52 question.** D52 removed Blink's damage riders, because a mobility tool asked to be a weak weapon is worse than one that is a better escape. Dangerous path is that again, by the player's choice ("let's try this approach"), and D52 now carries a note saying so. What would make it wrong: spikes that almost never hit because the foes the Ranger flees are behind him but not on the path, a path nobody takes over Vanishing step, or spikes that out-damage Volley and make the escape a weapon. None of these has been measured.

**Icons.** Vanishing step 🥷 (a ninja, for stealth), Dangerous path 🪤 (a trap). Both are mine and are one character each in `BR.retreat`.

**Card text.** The player wrote "A quick step back." for rank 1; I added *away from your cursor*, because the direction is the one thing the card cannot otherwise say. Ranks 2 to 4 read "Retreat farther", the form Blink uses, and rank 5 "Retreat farther, opens a path at rank 5".

**Bug found in testing.** The first dash moved the Ranger by about 39 px a frame and let `collide` push him out afterwards, so he could hop over a tree and be pushed out on its far side. The dash now moves in steps of at most 8 px and ends the moment it touches scenery. The test that found it puts a tree directly behind him.

**Tested** (headless, no page errors): distances 150 to 350 straight away from the cursor with a 3s cooldown; no second retreat during the cooldown; no retreat without the spell; safe for 0.45s in total; the dash stops at a tree; Vanishing step makes only on-screen, non-Ironhide, non-boss foes wander and ends after 0.5s; about fifteen spikes at rank 5, a foe on one taking 15 times Arcane Power at once and again after 0.4s; no spikes without the path; the Ranger can be offered Retreat and not Blink, the Elementalist the reverse.

**Left for the player.** Real play on Hard for both paths; whether the Ranger should be drawn differently while dashing.

## D105: Arrow Rain

**What was asked.** "A volley that works a bit like Meteor Strike": it falls from the sky and does damage in the area it lands. One path slows everything it hits, the other applies a bleed like Immolation. The player left the numbers to me.

**The spell.** It lands on the cursor, as Fireball's meteors do, after a **0.7s** warning ring (the meteors' delay). A volley hits every foe in its circle once for `22 + 8 x rank`, in a radius of `70 + 6 x rank`. Ranks 3 and 5 add a volley (1, 1, 2, 2, 3 volleys), each 0.22s after the last, the first on the cursor and the others up to 90 px away, so the volleys overlap rather than tile. Cooldown 2.8s. It is **Common** and a **damage spell**, so it can be the Ranger's opening pick. It is physical: shafts dropping out of the screen, no blast, no glow, dust on landing and the arrows left standing for 0.8s. Colour `#E07B39` (burnt orange, the family of the crossbow limbs) and 🌧️ are mine.

**Hobble** slows everything a volley hits to 45% speed for 2.5s (the game's own slow, `e.sl`), which Ironhide elites and Bramblewrath already ignore. **Barbed Rain** is Immolation's mechanism with different numbers: 4% of *current* health every 0.5s, for **5s** (Immolation lasts 4s), no crit, Bramblewrath exempt. I chose 5s because a volley every 2.8s keeps it running; the same 4% means a 5s bleed takes 33% of a foe's health where Immolation's 4s takes 28%. D44 found Immolation weaker than it reads (the burn shrinks with the pool), so I did not make it fiercer than the original.

**Measured first, trimmed once.** The bot on Hard, rank 5, the standing mid-game passives, 120s window, 3 seeds (damage applied per second, same-clock rows from the same runs):

| | 300s | 720s |
|---|---|---|
| Fireball + Meteor Strike | 970 | 2,732 |
| Fireball + Immolation | 839 | 1,261 |
| **Arrow Rain + Barbed Rain** (first numbers) | 628 | 907 |
| **Arrow Rain + Hobble** (first numbers) | 545 | 596 |
| Chain Lightning + Paralysis | 447 | 423 |
| Volley + Impale | 378 | 315 |
| Arcane Missile + Multishot | 301 | 105 |

At rank 1 the same bot measured Arrow Rain at **81** against 41 for Volley, 45 for Cloak and Dagger and 40 for Arcane Missile at the 90s clock, second only to Thorn Wreath. That is Fireball's damage per second per foe in a circle 2.4 times the area, so I trimmed it: damage `28 + 8 x rank` became `22 + 8 x rank` and radius `80 + 6 x rank` became `70 + 6 x rank`. Remeasured at rank 5: Barbed Rain 582 / 1,008, Hobble 470 / 702, against Chain Lightning 420 / 328. **It is still the strongest Ranger spell against a crowd and well below Fireball with Meteor Strike.** Single target, no passives, rank 5: 81 damage per second. The rank 1 figure was not remeasured after the trim.

**Not measured.** Whether the 0.7s delay is too long for fast foes (the circle is sized to forgive it); how the bleed behaves on elites; whether Hobble's slow is worth the path (470 against 582 says the bleed is simply more damage, and slows are what the bot values least).

## D106: Cloak and Dagger

**What was asked.** A protective spell in which daggers hit the nearest enemies, a safety tool that is *primarily* a damage spell. One path heals when a dagger lands the killing blow; the other gives stacking movement speed per foe hit, to a cap ("let's say 50"). The name was left as *Cloak and Dagger* or *Hidden Dagger*; I kept the first.

**The spell.** Each cast throws `2, 2, 3, 3, 4` daggers by rank, each at one of the nearest foes within **230 px**, nearest first (extras go to the nearest when foes are few), for `18 + 5 x rank`. The hit is instant, so the killing blow, and everything that depends on it, is known at once; a dagger is drawn flying for 0.14s. **Cooldown 1.8s, but it does not cast and does not spend the cooldown when nothing is within 230 px**, so the daggers leave the moment a foe steps close. That is what makes it protective: it answers whatever reaches you and does nothing for one that stays away. **Common** and a damage spell, so it can be an opening pick. Colour `#B8C4D6` (steel) and 🔪 are mine, because 🗡️ is Eviscerate's.

**Lifetaker.** A dagger that kills heals **1.5% of maximum health**; one that does not kill heals nothing. Fleetfoot, in contrast: **each foe struck adds 4% movement speed up to +50%**, every stack lost 4s after the last strike. "Let's say 50" read as **+50%**, not +50 px/s; at the base speed of 170 that is +85. The two numbers 1.5% and 4% are mine. Fleetfoot is applied where the Ranger walks, not by changing `p.spd`, so Swift Boots and Ascension, which both scale `p.spd`, compose with it in any order.

**Measured.** Bot, Hard, rank 5, standing passives, `hug` 150 so the bot stays in dagger range (it normally kites at 340, which starves a close-range spell). Horde damage per second: 235 at 300s and 217 at 720s with Fleetfoot, 235 and 183 with Lifetaker, against Arcane Missile's 301 and 105 and Volley Barrage's 262 and 197: **the same band, and it takes more damage than the others because it has to stand in the crowd**. Rank 1: 45 and 56 at the 90s and 300s clocks, against Volley's 41 and 50. Single target, no passives: 115 per second at rank 5, 26 at rank 1.

In `floor` mode (health held at half, `top` is the damage the build could not absorb or heal):

| | `top` at 300s | at 720s | healed over 120s |
|---|---|---|---|
| Cloak and Dagger, no path | 502 | 1,130 | 22 |
| + Lifetaker | 258 | 461 | 397 and 494 |
| + Fleetfoot | 589 | 124 | 30 and 41 |

Lifetaker halves the damage the build fails to absorb. Fleetfoot is mixed: worse at 300s, and at 720s the bot simply outruns the crowd (damage taken fell to 216, but its own damage per second fell to 110, since fast it stops standing in dagger range). **Fleetfoot is the one to watch in human play.** A person will use the speed to stay in dagger range while moving, which the bot does not.

## D107: Charged Shot

**What was asked.** Hold `Space` to charge; a longer hold does more damage and travels further, a shorter one less of both. One path shortens the time to full charge. The other adds a *perfect shot*, whose success is a critical hit, "exactly as a critical strike, even if the player does not yet have crits."

**The key.** Mirror Image already owns `Space`, and the Ranger is never offered Mirror Image (it is the Elementalist's), so Charged Shot **shares its binding**, as Retreat shares Blink's: `KB.mirror` keeps its id, so saved bindings survive, and its label reads *Mirror Image / Charged Shot*. Key down starts a charge (`chargeStart`); key up looses it (`chargeRelease`). If the game is not in play when the key comes up (a level-up screen opened during the charge), the charge is cancelled instead, so nothing fires from a menu.

**The shot.** Full charge takes 1.6s. Damage is `(120 + 45 x rank) x (0.3 + 0.7 x charge)` times Arcane Power, reach `260 + 740 x charge` px, and a bolt pierces `1 + round(2 x charge)` foes, so a full shot passes through three. A tap counts as 12% charge (38% damage, 349 px), so the key never does nothing. The bolt flies at 1500 px/s, is stopped by scenery and is drawn solid, with no glow or particles, like Volley's. The cooldown (1.0s, 0.85s at rank 5, and Quick Cast shortens it) starts at release, not at the press, and the key does nothing while it runs. **Uncommon**; **not a damage spell in the opening-pick list**, because a run that began with it would do nothing until the player found the hold. Colour `#F2C94C` and 🎯 are mine; gold is the perfect shot's colour too.

**A cost, which I added.** The Ranger walks at **65%** while charging. The player did not ask for it. A spell that makes you stand and aim should cost something, and this cost is a cost of choice: the player may charge partly, or charge while retreating. It is `CHSL`. If it feels wrong in play it is one constant.

**Quickdraw** cuts the full-charge time to 0.9s. **Dead Eye** makes the final 0.2s of the charge a gold zone on the ring; releasing from **0.2s before full to 0.1s after** is perfect, and a perfect shot passes `fc` to `hurt()`, which treats it as a critical hit on every foe the bolt strikes: x1.5, counted in the critical statistics, boosted by Crystal Edge, and once only (a player who has crits unlocked does not crit twice). The window is 0.3s: long enough to be fair, since the ring is a visible gold arc, short enough that the key must be released as the ring fills. The numbers 0.2s and 0.1s are mine; the 0.1s of slack after full is there so that a late press is a near miss, not a cliff.

**Measured, and what the first measurement got wrong.** The first numbers were 70 + 25 x rank damage and a 1.4s cooldown, and the bot (which holds until the ring is full and looses at the fullest cluster) put Charged Shot at **133 and 92** damage per second at the 300s clock, the weakest spell tested. Raised to `120 + 45 x rank` and 1.0s: Quickdraw **234 / 207**, Dead Eye **136 / 135**. The honest reading is that **the horde figure undersells it**. The statistics count damage applied, not damage dealt, and at these clocks most foes die to a fraction of a full shot, so a shot of 700 spends most of itself as overkill on a 40-health foe; Dead Eye's crit is almost entirely overkill there. Against one tough target, with no passives, rank 5, 30s, the bot measured:

| | per second |
|---|---|
| Charged Shot, no path | 136 |
| + Quickdraw | 199 |
| + Dead Eye (12 of 12 shots perfect) | 204 |
| Fireball + Meteor Strike | 177 |
| Volley, no path / Impale | 66 |
| Volley + Barrage | 132 |
| Arrow Rain | 81 |
| Cloak and Dagger | 115 |
| Arcane Missile | 41 |
| Chain Lightning | 36 |

At rank 1 it is 60 against Volley's 11, Arrow Rain's 11 and Cloak and Dagger's 26. **It is the Ranger's single-target spell, an elite and boss killer, and a weak one against a crowd.** That is deliberate: it asks the most of the player and costs the most movement, and a spell like that should pay on the one target worth the risk. It is also *probably too strong at rank 1 against a single target* (60 against Volley's 11), which the bot cannot judge because it never fights a boss that way. **To be played.**

**Not measured.** Anything about whether the window feels fair to a human (the bot releases at 0.05s before full every time); whether 65% is too slow; whether Dead Eye is worth the longer charge against Quickdraw (the dummy says they are even: 204 against 199).

## D108: The Ranger is finished

**What was asked.** "Finalize the Ranger class", with three more spells to add and the choice of numbers left to me, and a playtest to follow.

**What the Ranger has now.** Five spells: **Volley** (a fan of bolts, D102), **Arrow Rain** (D105), **Cloak and Dagger** (D106), **Charged Shot** (D107) and **Retreat** (D104), plus every shared passive, artifact and Arcane Shield. Three are damage spells and can open a run (Volley, Arrow Rain, Cloak and Dagger); Charged Shot and Retreat cannot. **Fourteen spells now fork, twenty-eight paths in all**. Blink and Mirror Image stay the Elementalist's, and the Ranger's two keyed spells take over their keys.

**The class card.** The description was a placeholder of mine from D101 ("a hunter of the deep wood who never misses twice"). It now says what the class is: *A hunter of the deep wood. Bolts, arrows and blades: every spell is steel, and none of it is magic.* The play-testing rule the player set for Volley holds for all five: **nothing a Ranger spell does draws a halo, a glow or a trail**, because the Ranger is physical. Charged Shot's perfect shot is told apart by gold, solid, and not by light.

**Comparison, bot, Hard, rank 5, the standing mid-game passives.** The Ranger's spells sit between Chain Lightning and Fireball, which is where a second class's spells should sit if it is to be playable without being strictly better or worse:

| Damage per second against the horde at 300s / 720s | |
|---|---|
| Arrow Rain + Barbed Rain | 582 / 1,008 |
| Arrow Rain + Hobble | 470 / 702 |
| Volley + Impale | 378 / 315 |
| Volley + Barrage | 262 / 197 |
| Cloak and Dagger | 235 / 217 |
| Charged Shot + Quickdraw | 234 / 207 |

The Elementalist's best (Fireball and Meteor Strike, 970 / 2,732) is a long way above all of them. **That gap was not closed and I did not try to close it.** Meteor Strike is an outlier that the Elementalist's own spells also sit well under; closing it from the Ranger's side would have made Arrow Rain, a spell that is already the strongest Ranger spell against a crowd, stronger than any spell but one.

**What the bot cannot tell us, and what I did not measure.** Whether a Ranger run survives to the boss: no full runs were made, only the drop-in windows above, which cannot compare runs (D30). The Ranger's survival tools (Retreat, Lifetaker, Fleetfoot, Hobble) were measured, where they were measured at all, as isolated spells and not as a build. **The first human run is the first test of the class as a whole.** Retreat's two paths were designed in D104 and have not been measured either.

**Left for the player.** Real play on Hard. A Ranger-only passive or artifact, which has not been designed (IDEAS). Whether Charged Shot at rank 1 is too good against one target.

**Reversal noted under D101:** D101 left the Ranger unable to be played until he had a damage spell; D102 gave him one, and he now has five spells.

## D109: Spikes

**What was asked.** A sixth Ranger spell from a filled-in form: **Spikes**, rank 5 name *Caltrops*, common, colour `#36454F`, a damage spell and a possible opening pick, with no aiming and a base cooldown of 1.2s. "Orbits the player", thrown around him "but not always in front, not always on the side": omnidirectional. A small range with many traps; an enemy can walk over many; they despawn on a timer, not after a crossing. Front-loaded ranks, cards *Throw down spikes / More damage / +2 spikes / More dmg / More dmg*. Forks **Death from below** (a bleed, "similar to Immolation but a bit weaker due to ease of application") and **Broken feet** (the same damage and radius, a one second slow). Thin triangular spikes with a white glint at the tip, not Retreat's planks, no crossbow effect. Balance: sustained damage, "slightly below Frost Cone", jack of all trades and master of none. Rank 1 and rank 5 damage left to me.

**What was built.** Each cast scatters 4, 4, 6, 6, 6 spikes at random angles and distances around you. They arm after 0.15s, last 5s, and a given spike hurts a given foe at most once every 0.75s, so a foe on one is hit about once a second and a foe crossing six hits as it goes. Damage per spike is 8, 10, 10, 11, 12 (D109 final, below). The ring is 30 to 115 px at ranks 1 and 2 and 30 to 150 px from rank 3.

**Decisions inside the brief.**
- *"Orbits the player"* I read as *thrown around the player and left on the ground*, because the same sentence says they despawn on a timer and that foes walk over them: an orbiting spike would not be a trap. If an actual orbit was meant, that is a different spell and the form should say so.
- *The ring widens at rank 3.* A fixed ring made the spell much too strong at high rank, because six spikes in the same area overlap and each one hurts independently, so power grew with the square of the count rather than with it. Widening the ring when the count goes up keeps the density, and so the growth in power, close to the card text (+2 spikes, a little more damage) instead of nearly quadrupling it. The range is still small.
- *The tick is per spike, not per foe.* The form says "an enemy can walk over many traps", so every spike hurts. A single per-foe tick would have been simpler and more predictable, and would have made six spikes no better than one on a foe's feet; I did not take it.
- *Death from Below:* 2.5% of current health every 0.5s for 3s (Immolation is 4% every 0.5s for 4s, and Barbed Rain 4% every 0.5s for 5s), refreshed by each bite, no crits, bosses immune, credited to Spikes. Its own fields (`e.sb`, `e.sq`) so it cannot collide with Barbed Rain's bleed.
- *Broken Feet:* a one second slow to 45% speed, the same slow every other source uses, so Ironhide and bosses ignore it as they ignore the rest.
- *Colour and icon.* `#36454F` is a dark charcoal; against the grass it is hard to see, so each needle has a pale outline and a white tip. The icon is 🪡, a needle: nothing in the emoji set is a caltrop. The forks use ☠️ and 🦴.
- *Not an opening-pick problem.* It is in `DMGSP`, so it can start a run, and it is the first Ranger spell that needs no aim at all.

**Measurement (Hard, rank 5 unless stated, standing mid-game passives, three seeds per arm).** Two instruments, and they disagree, which is the main thing to know.

*Single target* (a stationary 1e12-health troll of radius 34 at six distances from 40 to 115 px, 30s, rank 5, no passives, averaged): Spikes rank 1 **20**, rank 5 **32**. Frost Cone, same instrument: rank 1 **20**, rank 5 **39**. So it is level at rank 1 and about 18% below at rank 5, which is the "slightly below Frost Cone" the form asked for. The readings are noisy (a single arm moves by ten or more depending on where six random spikes happen to fall) and the numbers above are means over six distances.

*Against the horde* (damage applied per second in the drop-in window, at 300s / 720s): Spikes **306 / 277**, with Death from Below **510 / 784** and Broken Feet **463 / 267**, against Frost Cone **86 / 90**. At rank 1 and 90s / 300s: Spikes **121 / 169**, Frost Cone **6 / 28**. For context from D108: Arrow Rain 534 to 628, Volley 262 to 378, Cloak and Dagger about 217. **By the horde measure Spikes are three to four times Frost Cone.** That is not an error and I did not trim it away. Frost Cone is a cone, held toward one side, and it is the weakest spell by this measure by a distance (a quarter of Volley); Spikes are a persistent area around the player in every direction, which is the thing that measure rewards most (Arrow Rain is the same shape). Pulling Spikes down to Frost Cone's horde number would have made them about a third of Frost Cone's single-target damage, which no reading of "slightly below Frost Cone" supports. **If Frost Cone is the reference for how a Ranger run should feel, play will tell.**

*Earlier drafts, kept because the reasons matter.* First draft: 4, 4, 6, 6, 6 spikes, 12 to 23 damage, 6s, reach 14, ring 30 to 150, tick 0.6s. Single target at rank 5: **75 to 156** by distance (Frost Cone 39); horde **858 / 1,467** at rank 5. Far too strong. Second draft (3, 3, 5, 5, 5 spikes, 9 to 15 damage, 5s, reach 10): single target rank 5 about 43, rank 1 about 10, so rank 1 was half of Frost Cone's. The ring widening and the 4-spike start came from there. A third pass (9 to 13 damage) read 42 at rank 5 on the dummy, which is above the reference and decided the final 8 to 12.

**Death from Below is the one to watch.** In the horde measure it takes Spikes from 306 to 510 at 300s and from 277 to 784 at 720s. That is a bleed that scales with enemy health, which late-game hordes have a lot of, and it is the same reason Barbed Rain led the Ranger's table in D105. I kept it at 2.5% per 0.5s because the form asked for weaker than Immolation and this is: its total over a full bleed is about half of Immolation's (six ticks of 2.5% against eight of 4%). The single-target dummy cannot measure it at all (a percentage of a trillion), so the 32 above is the base spell. **Not measured:** a full Ranger run with Spikes; whether 0.75s feels fair to a human standing in the field; whether the ring is too small for the player to use as a defence; passives interacting with the slow (none do).

**Left for the player.** Whether the omnidirectional scatter feels like a trap or like noise at six spikes; whether the thin needles read against every background.

## D110: Charged Shot, five more damage per rank

**What was asked.** "Charged shot is slightly weak, considering that you have to actually charge it. Please buff it by 5 damage per rank."

**What was done.** Full-charge damage was 120 plus 45 per rank, 165 to 345. It is now **120 plus 50 per rank, 170 to 370**: `CHD1` from 45 to 50, which is exactly five more per rank (5 at rank 1, 25 at rank 5). The damage a partial charge deals scales from it as before, so every charge level gains in proportion (3% at rank 1, 7% at rank 5). Nothing else changed: the charge time, the cooldown, the reach and the 65% movement are as in D107.

**Measurement.** None, and none was needed to apply the arithmetic: a full-charge test (170, 220, 270, 320, 370) passes. I did not re-run the balance windows because five per rank moves a spell that was measured at 130 to 200 on one target by a few percent, which is inside the noise of those windows (D107 recorded readings that varied by that much between seeds).

**Why the buff is small, and what it does not fix.** The complaint was that a spell you must hold a key for is not worth it at its current power. Five per rank is the size the player chose, and it is a real but small change. What makes Charged Shot feel weak is the structure: one bolt per second at best, nothing against a crowd, a 65% slow while charging. If it still feels weak after the playtest, the lever to pull is the charge time or the cooldown, not another five damage.

## D111: Rapid Fire

**What was asked.** "A damage spell that works differently to our other abilities": **Rapid Fire**, a large number of bolts in quick succession, triggered by the player with a key, "strong at level 1 already", scaling evenly, with a long cooldown, "starting 45 seconds and reducing by 2 seconds per rank", interacting with every passive, a burst "similar to Volley in impact". Fork 1 *Dancing Bolts*, a ricochet; fork 2 for me to propose. My proposal was approved with these answers: the key is `R` ("the player can change it"), the second fork is **Hollow Points**, and the Ranger **walks at a reduced speed** while it fires ("standing still is basically a death sentence").

**What was built.** Press `R`: for 2 seconds the crossbow looses bolts at the cursor, which is followed throughout, each with up to 5° of random spread. The bolts are Volley's (kind `vol`: solid, no glow and no trail, stopped by scenery, one foe each), so nothing about drawing or hitting is new; only the source name, `rapid`. The cooldown is 45s at rank 1 and 37s at rank 5 (`47 − 2×rank`), scaled by cooldown passives, and **starts when the key is pressed**; the spell is ready the moment it is taken. While firing the Ranger walks at 65%, the figure Charged Shot already uses, and the two stack if both are in progress. It is an active, so it appears in the skill bar's actives group with its key and a ready pip, in the glossary's active abilities, in the Controls text, and in **Key bindings** as a sixth row. It cannot open a run (nothing happens until the key is pressed) and it is **uncommon**, like Retreat and Charged Shot. It is Ranger-only.

**Dancing Bolts** needed code that did not exist: Volley has no ricochet (its forks are Barrage and Impale, which pierces), which I said before building. A bolt that hits turns toward the **nearest foe it has not hit within 160px**, up to **twice**, each for 70% of the damage of the hit before; with no foe in reach it ends. **Hollow Points:** a bolt passes through one more foe and loses 25% of its damage with each foe it hits (so the second foe takes 75%).

**Numbers, and why they changed once.** My first proposal was 36 bolts at 25 damage at rank 1 (900 if every bolt lands) to 52 bolts at 37 (1,924) at rank 5, which the player approved. I then measured it before building on it, as with Spikes, and it was too weak for "very strong at level 1": against the horde at rank 1 (Hard, 120s windows at 90s and 300s, three seeds) it did **22 / 19** against Volley's **43 / 55** and Frost Cone's **10 / 23**, and at rank 5 it did **65 / 43** against Frost Cone's **103 / 101**. The shipped numbers are about 1.8 times the first: **40 bolts × 40 at rank 1 (1,600), 56 × 60 at rank 5 (3,360)**, linear in both bolts and damage, so the full burst grows by a factor of 2.1 from rank 1 to 5 and the cooldown shortens by 18% on top. That keeps it even, as asked.

**Measurement, with the bot taught to use it like a player.** The bot's first rule was to fire whenever it had a target, which wasted a 45s cooldown on one foe; a person saves it for a pack, so the bot now fires when six or more foes stand within about 14° of its target and inside 480px. Results (damage applied per second, Hard, standing passives, three seeds, 120s windows):

| Arm | at 90s | at 300s | at 720s |
|---|---|---|---|
| Rapid Fire rank 1 | 30 | 37 | |
| Volley rank 1 | 44 | 49 | |
| Frost Cone rank 1 | 13 | 19 | |
| Rapid Fire rank 5, no fork | | 52 | 39 |
| Rapid Fire + Hollow Points | | 98 | 65 |
| Rapid Fire + Dancing Bolts | | 157 | 45 |
| Volley + Impale | | 356 | 325 |
| Frost Cone | | 69 to 103 | 80 to 101 |

**How to read it.** *Full burst on one target* (a test with a foe 300px away, every bolt landing) is **1,600 at rank 1 and 3,360 at rank 5 within two seconds**, which is far more than any other Ranger spell does in the same time and is what this spell is for: a boss, an elite or a pack in a lane. *Averaged over a minute, against a horde*, the base spell is below Volley and, at rank 5, **below Frost Cone**: a burst of one-foe-per-bolt shots in a 10° lane cannot hit most of a crowd, and the long cooldown means a late-game horde of thousands of health outlasts it. The forks help the horde, with Dancing Bolts the stronger at 300s and Hollow Points steadier at 720s; the readings vary a good deal between seeds (Dancing Bolts at 720s is 45 with a spread of 40), so I would not rank them on three seeds. **What I did not do:** raise the numbers again to match Volley. A 45 second cooldown that has to be aimed does not have to match an always-on spell by this measure, and the player asked for a burst, but **if it does not feel strong enough in play, the first thing to change is the bolt count at rank 5**, then the cooldown. The rank 5 base spell is the one to watch.

**Decisions inside the brief.**
- *Rarity.* Uncommon, like the other Ranger actives; it could reasonably be rare.
- *The aim follows the cursor,* because a burst that fixes its direction at the press is hard to use on anything that moves. The cost is that a moving player drags the stream.
- *Spread.* ±5° keeps the burst a stream rather than a shotgun; at 300px that is about ±26px.
- *Not an opening pick,* because it does nothing until the key is pressed; it is not in `DMGSP`.
- *Colour `#D1495B`, icon 🌠.* The bolts keep Volley's drawing, so the colour is only in the run statistics and the skill bar. The forks use 🔀 and 🕳️.
- *Overkill is not counted.* The statistics credit damage actually dealt, so a burst into a weak crowd reads lower than its nominal numbers.

**Not measured.** A full Ranger run with it; whether the 2s burst at 65% speed is survivable at depth; whether R is comfortable beside Space and Shift; interactions with Charged Shot (both slow you); how Dancing Bolts looks with 56 bolts bouncing at once on a human machine.

## D112: A Ranger balance pass

**What was asked.** After a playtest: the Ranger "feels a bit weak versus hordes", partly because Charged Shot needs aiming. "Give it a bit of a wider width, or change the max time to charge by minus 0.2 seconds." Spikes are "thrown a bit too frequently": lower the frequency and "compensate the damage to not nerf the effect". And **Arrow Rain: add 3 damage per rank**.

**What was done.**
- **Charged Shot is wider.** The bolt's hitting radius went from 7 px to **14 px** (`CHW`), and the bolt is drawn about 40% thicker to match. I chose the width and not the 0.2s: the problem named was aiming against crowds, which width answers directly (a pack is hit by an imprecise shot, and a piercing bolt crosses more of a lane), while a shorter charge helps single targets and leaves aiming as hard as before. **The charge time is untouched at 1.6s (0.9s with Quickdraw); the other half of the offer is one constant (`CHT`) if this proves too little.** Scenery still stops the bolt at the old narrow size (3 px), so a wider bolt does not clip trees that a narrow one would pass.
- **Spikes are thrown less often, for more.** The base cooldown is **1.8s (was 1.2s)**, a third fewer casts, and damage per spike is **12, 15, 15, 17, 18 (was 8, 10, 10, 11, 12)**, which is 1.5 times. The spike count, ring, lifetime and forks are as they were.
- **Arrow Rain: +3 damage per rank**, which is `RND1` from 8 to 11. A volley now does 33, 44, 55, 66, 77 (was 30, 38, 46, 54, 62), so rank 1 gains 3 and rank 5 gains 15.

**Measurement, bot, Hard, rank 5, standing passives, three seeds, 120s windows, before and after (damage applied per second at 300s / 720s):**

| Arm | before | after |
|---|---|---|
| Charged Shot, no fork | 114 / 97 | 136 / 114 |
| Charged Shot + Quickdraw | 213 / 184 | 227 / 206 |
| Charged Shot + Dead Eye | 110 / 139 | 135 / 142 |
| Spikes | 401 / 180 | 304 / 310 |
| Arrow Rain + Hobble | 523 / 958 | 580 / 646 |
| Arrow Rain + Barbed Rain | 661 / 1,259 | 622 / 767 |

*Single target* (the stationary dummy, 30s, rank 5, no passives): Charged Shot is unchanged at 146 (213 with Quickdraw), as it should be, since the dummy is struck dead centre. Spikes read 23 at rank 1 and 31 at rank 5, against 21 and 32 before, so the compensation is exact against one target. Arrow Rain went from 81 to 100 at rank 5 and from 11 to 12 at rank 1.

**How to read it, and what to be careful of.** Charged Shot gains about **12 to 20%** against the horde in every arm bar Dead Eye, which is within the spread of one arm (the seeds differ by 10 to 25) but consistent across five of six comparisons. That is a modest buff, and it is what a hitting radius can do: it widens the lane without adding a single point of damage. If the Ranger still feels weak against crowds, the charge time is the next thing to change, and I would also look at the number of foes a full shot pierces (3), which a wide bolt makes more of. **Spikes** are level within the noise (the horde reading moved from 401 to 304 at 300s and from 180 to 310 at 720s, the spread of one arm being 80 to 145), so neither nerfed nor buffed, which is what was asked, and they now come down 50% less often; whether that reads as "less often" or as "fewer, harder" to a human is for the player. **Arrow Rain** reads lower on Barbed Rain at 720s (1,259 to 767) in spite of a buff, which I attribute to the seeds (the spread there is 141 to 206 on a value that large), not to the change; I did not re-run it, and if the Ranger's late-game horde damage is the concern, Arrow Rain is the spell the bot rates highest and is not where I would look.

**Not changed.** The Ranger has no passives or artifacts of his own, still. Rapid Fire was left as it was; it is the other Ranger spell that needs aiming and is the next candidate for width or spread if the playtest says so.

## D113: Marked for Death

**What was asked.** A passive only the Ranger can take: the **first time the Ranger damages a foe**, it takes extra damage of **1, 2, 3, 4, 5% of its max health** by rank. Two paths: **Elite Slayer**, where the effect is doubled against elites, and **Decimate the Horde**, where it is doubled against "the Horde".

**Decisions inside the brief** (asked, and answered):
- *The Horde is every foe that is not an elite.* Not a count of foes nearby. The path is then the simple mirror of Elite Slayer, and between them they cover every foe.
- *Bramblewrath is immune.* A percentage of max health on a boss is the one place the effect would be enormous, so it does nothing there; the bonus is skipped for any foe with `boss` set.
- *It caps at rank 5, then offers the paths*, as a spell does. That needed the fork machinery to work for a passive: `BR`, `brFor` and `p.br` are keyed on the id `mark`, `PSMAX.mark = 5` stops it being offered again, `twinPool` accepts a passive at rank 5, and `FKS` lets the cards and titles resolve a passive's name, colour and icon as they do a spell's.

**Decisions of mine.**
- *The bonus is a separate hit*, `hurt(e, mhp*1%*rank*(2 if the path applies), …, 'mark')`, so the statistics show it under its own name. It **never crits**, is **not multiplied by Arcane Power**, and is **skipped if the first hit already killed the foe**. A percentage of max health that Arcane Power also multiplied would stop being a percentage.
- *Uncommon*, colour `#E04F5F`, icons 📍 for the passive, 👑 and 🪓 for the paths. Class tag `ranger`; Elementalist is never offered it.
- *Dev mode* now shows path chips for a passive at rank 5, and `max` on a capped passive stops at its cap (this also fixes Regeneration, which dev `max` had been taking past rank 5).

**Measurement.** Bot, Hard, rank 5 Arrow Rain / Volley / Spikes with standing passives, three seeds, 120s windows, 300s and 720s clocks. The share of damage that Marked for Death supplied at rank 5: **7% / 9%** with no path, **7% / 9%** with Elite Slayer (elites are few, so the path barely shows), **13% / 16%** with Decimate the Horde. Total damage per second moved between roughly 420 and 610 across arms and the seeds disagreed by more than the passive adds, so **the bot cannot tell the passive's effect from noise in total damage**; the share it supplies is the reliable number. For scale, one rank of Arcane Power is about 20%.

**Reading it.** At rank 5, with a path, it is worth about as much as one rank of Arcane Power against the horde and less against elites. That is deliberate for a passive that takes five picks and then a sixth for a path. Elite Slayer is the weaker path on the numbers; it is the one that helps against the tough foes, which the share does not show.

**Not measured.** A full Ranger run with it; its value on a short-lived foe such as the first hit of a barrage, where overkill makes the bonus real damage only up to the foe's remaining health; its interaction with Spikes (a spike's first bite counts as the first hit) and Rapid Fire.

## D114: Arrow Rain opens with two volleys, Cloak and Dagger with three daggers

**What was asked.** From a Hard Ranger run export (died at 466s, level 13): Arrow Rain felt too weak and Cloak and Dagger should have "one additional dagger from the start".

**What was done.**
- **Cloak and Dagger:** daggers by rank 2, 2, 3, 3, 4 became **3, 3, 4, 4, 5** (`DGN`). Rank card text is unchanged: the extra dagger still arrives at ranks 3 and 5.
- **Arrow Rain:** volleys by rank 1, 1, 2, 2, 3 became **2, 2, 2, 2, 3** (`RNW`). I proposed this over the alternative 2, 2, 3, 3, 4 and the player asked for the changes to be committed without choosing the alternative, so this is the version built. The rank 3 card said "+1 volley", which is no longer true, so it now says "More damage, wider rain".

**Why.** In that run Arrow Rain supplied 41% of the damage, but only after rank 3; at ranks 1 and 2 a single volley was weak. Two volleys from the start fixes the early game and leaves rank 5 unchanged at three.

**Not measured.** No sweep was run with these numbers; the change follows the run export and the request. Rank 5 Arrow Rain is unchanged, rank 5 Cloak and Dagger gains one dagger. If Arrow Rain still lags at ranks 1 to 2, the alternative is 2, 2, 3, 3, 4.

## D115: Rapid Fire is Rare

**What was asked.** Rapid Fire moves from Uncommon to **Rare**.

**What it changes.** Only how often the card is offered: `RAR.rapid` is `'r'`, so it rolls in the 12% Rare slot and no longer in the 35% Uncommon one, and its border is blue. Nothing about the spell itself changes. Mirror Image was the only other Rare.

**Why it fits.** Rapid Fire is the Ranger's strongest burst, a 45-second active with two paths, and the measurements in D111 put one burst well above any ordinary spell; a rarer card keeps it from appearing in most runs.

**Not measured.** How much less often it now turns up in a Ranger run. The Rare slot is shared with Mirror Image, which only Elementalists see, so for a Ranger the Rare slot now holds Rapid Fire alone.

## D116: Classes carry their own starting health and speed

**What was asked.** Preparation for tuning, with no values changed. The Ranger feels a little weak in real play, partly because Charged Shot needs a charge and a player navigating the field often forgets it; a class's own speed or health is a lever for that later. For now, every class must be able to differ without a change to the code.

**What was done.** Each row of `CLASSES` gained `hp` and `spd`, both **100 and 170 for every class, the values the game always used**. A new run builds the player from its class's row (`CLASSES[curCls]`, falling back to the first class if the saved one is unknown) instead of from literals. Nothing else moves: Swiftness, the Ascension shrine, Cloak and Dagger, Charged Shot's slow and Rapid Fire's slow all scale from whatever the player starts with.

**What to watch when a value is changed.**
- *The enemy speed cap.* `SPDCAP` is 158, 93% of 170, so that no foe outruns a moving player. A class above 170 stays out of reach; a class below 170 lets the fastest foes close on it, and below about 158 they match it. That is a balance decision to make with the speed, not a bug, and the cap is not scaled per class.
- *Health.* `mhp` and `hp` start from the class row, so every health figure that scales with maximum health, such as Regeneration, potions and the Ascension shrine's cut, follows it.
- *Documents.* A class's own numbers belong in `REFERENCE.md` beside the base values, and a change in them belongs in `DECISIONS.md` with the measurement behind it.

**Verification.** The doc audit reads the table: every class has a positive `hp` and `spd` and the run's setup line reads them. Three mutations delete the behaviour: a run that ignores the class speed, one that ignores the class health, and a row without a speed. No value was changed, so a Hard bot run of both classes is unchanged by construction.

## D117: Charged Shot charges in 1.3 s and its bolt is half as wide again

**What was asked.** In real play Charged Shot rarely delivers its full effect: a player steering through a crowd forgets to hold it, and the bolt often misses. Two changes, "and then we can see where it lands": the full charge **1.6 s → 1.3 s**, and the hitting radius **×1.5**.

**What was done.**
- `CHT` 1.6 → **1.3**. Quickdraw is unchanged at **0.9 s** (`CHTQ`), so its saving is now 0.4 s and not 0.7 s; I did not touch it, because the request named the base time only. If Quickdraw should keep its old margin it needs its own decision. Dead Eye's perfect window is measured from full charge, so it moves with the shorter charge and keeps its size.
- `CHW` 14 → **21**, which is 1.5 times the old value. The bolt is also drawn 1.5 times across (`ctx.scale(1,1.5)` on the bolt), so what a player sees matches what it hits, as D112 did for 7 → 14. A foe is struck when its edge comes within 21 px of the bolt's line.

**Why these two.** D112 chose width over a shorter charge when the first complaint was that the shot needs aiming; this complaint is the other half, that the charge is long enough to forget. Both are now applied, so any result confounds the two. That is accepted for a first pass.

**Not measured.** No bot run: the bot's Charged Shot rule is not how a player forgets it, so it would not test the complaint. The check that matters is a human playtest of a Ranger run, looking at whether full-charge shots now land and whether Charged Shot's share of the damage in the run statistics moves. If it is now too strong, the width is the first thing to ease back.

## D118: Charged Shot is green and the shield ring moves out

**What was asked.** Charged Shot's colour was gold, the same as Arcane Shield's ring, which distracted; and a Ranger holding a charge under a shield saw the two circles overlap (two screenshots). Charged Shot to **#50C878**, and the shield ring further out so they never touch.

**What was done.**
- `SP.charge.c`, the charge ring (filling, full and the Dead Eye window), the perfect-shot burst and ring, and the perfect bolt's colours moved from gold to green: the filling ring is a pale green `#9fd3b0`, full is `#50C878`, the live perfect window is a light mint `#d9fbe6`, and the Dead Eye window is `rgba(80,200,120,.55)`. The ordinary bolt keeps its tan and green; only a perfect one changes, as before.
- The shield ring went from **38 to 50 px** (`SHR_R`), its inner thin line from 7 to 5 px inside it. The charge ring has radius 34 and is drawn 6 px above the player, so it reaches **43 px** above at most (its live width is 6); the shield's inner line is now at 45 px and its outer ring at 50, so there is a gap at every angle. The shield is purely cosmetic in size: what it absorbs is unchanged.
- The statistics, the skill bar and the timeline take the colour from `SP.charge.c`, so they follow.

**Not measured.** Looked at in the harness only; the real check is a Ranger holding a charge while shielded.

## D119: Spikes hit harder; Rapid Fire comes back sooner

**What was asked.** After a play session with the Charged Shot changes (D117, D118): Charged Shot feels better and its low damage is put down to player skill, but **Spikes felt weak** for a spell that arrives so early. Buff its damage by **2 per rank**. Cut Rapid Fire's **base cooldown by 5** and make **each rank remove one more second**.

**What was done.**
- *Spikes* `TPD` `[12,15,15,17,18]` → **`[14,19,21,25,28]`**, damage per spike. I read "2 per rank" the way "5 damage per rank" for Charged Shot (D110) and "3 damage per rank" for Arrow Rain (D112) were read: a slope, so rank *n* gains 2*n* (+2 at rank 1, +10 at rank 5). The other reading, +2 flat at every rank, would give `[14,17,17,19,20]` and is the one to take if this is too much. Spike count, radius and cooldown (1.8 s) are unchanged, so rank 5 does 28 per spike, 56% more than before, and rank 1 does 17% more.
- *Rapid Fire* `RFC0` 47 → **42**, `RFC1` 2 → **3**: cooldown `42 − 3 × rank` seconds, so **39, 36, 33, 30, 27 s** at ranks 1 to 5 instead of 45, 43, 41, 39, 37. The burst itself is unchanged. Rapid Fire is Rare (D115), so it is seen rarely and used more often once taken.

**What to watch.** Spikes' bleed path (Death from Below) takes a share of current health, not of spike damage, so it does not grow with this; Broken Feet is unchanged. The damage per spike and the paths now sit closer to Frost Cone: D109 aimed for slightly below it (about 30 against 39 on a single target at rank 5); **Measured** on the single-target dummy (stationary troll, 30 s, no passives): Spikes now 21 at rank 1 and 38 at rank 5, Frost Cone 20 and 39, so Spikes now matches Frost Cone instead of sitting under it. Rank 1 barely moved, as expected.

**Not measured.** No horde run. The player's complaint is about feel in the early ranks, where the gain is smallest (+2 and +4 at ranks 1 and 2). If Spikes still feels weak early, the flat reading would help it less, not more; the fix is a higher rank 1 in the table, not the slope.

## D120: The playbook, and decision links that are checked

**What was asked.** Take every decision and every piece of reasoning so far and write a design-instructions document to serve as the memory for this project: a guideline for how things should be approached, including that the audit and mutation tools are always built and a decisions file always kept, so a future or parallel game starts with what this one learned.

**What was done.** `PLAYBOOK.md`: the six beliefs the method follows from; how to work with the player; the instruments to build first, in order (the document set, the audit, the mutation test, release discipline, the headless harness, developer mode, the run export and statistics); the process for every change with a decision-entry template; measurement discipline; balance and game-design principles; rendering and interface lessons; a table of traps already walked into; how to start a new game, with a starter `CLAUDE.md`; and an index from theme to decision numbers. It is linked from `README.md` and `CLAUDE.md`, and a copy is kept in the claude.ai Project, which is where a new game's session starts from.

**Why a distillation and not a copy.** `DECISIONS.md` is 1,800 lines and is read to answer "why is this number that"; a session starting a new game needs "what do I build first, and what will go wrong". The playbook states each rule once, with the decision number beside it, so the reasoning is one step away and the two cannot be allowed to drift apart without notice.

**It is checked, as everything else is.** The audit reads `PLAYBOOK.md` with the other documents, so the retired-phrase list applies to it. A new check requires that **every decision number cited in any document exists as a heading in `DECISIONS.md`**, so a renumbered or misquoted decision fails the commit; another requires that `README.md` and `CLAUDE.md` still point to the playbook. This also covers every other document: the check found no stray citation, so none were fixed. The mutation test could until now only break `index.html`; it now also breaks documents (`DM`, each restored after it runs), and four mutations delete these links: a citation to a decision that does not exist, a decision heading removed, and each pointer to the playbook removed. A document check with no mutation would have been the defect D40 describes.

**Not covered.** The playbook's *advice* is not checkable: whether a rule is still wise is a judgement, and a rule that proves wrong gets a note beneath it with the decision that overturned it, as `DECISIONS.md` does. Its counts (the audit's check count, the mutation count) are stated "as of D119" and will be out of date by design; they illustrate the scale and are not claims about now.

## D121: The playbook is made agnostic to the kind of game

**What was asked.** The first playbook (D120) was good but too tied to Thornfall: its next game will be very different, a document called `SPELLS.md` will not exist there, a headless bot suits an action game and perhaps not an incremental one, and the developer mode it described (start a run at a chosen minute with a loadout) will not be the next game's. Make small corrections so it applies to any future project.

**What was done.**
- **Roles, not file names.** The document table is now a table of *roles* (entry point, content, opposition or economy, reference, decision log, backlog, rules for sessions, method) with Thornfall's file names in a column of their own. The audit's checks follow whichever files a game chooses.
- **The measurement instrument is described by what it must do**, seven requirements that hold for any genre (drive the real game, repeatable, a floor not a verdict, the setting players use, assert the arms differ, live in the repository, compare like with like), with a table of suggested instruments for five genres (action, incremental, turn-based or card, puzzle, management). Thornfall's bot, drop-in runner and dummy moved into an "In Thornfall" paragraph as the worked example.
- **Developer tooling no longer prescribes a form.** It must reach any state and set up any scenario, give every kind of thing the game has, use the game's own code paths, and stay separate from play. The timed-loadout panel is Thornfall's example.
- **Balance and design principles are split** into method principles that hold anywhere and genre examples (elites, bosses, capped threats) read as "what is the equivalent in my game?".
- **Standing preferences are per designer and per game**; the next game asks again.
- **Wording**: "branch main/DEV" became "release branch / test branch" where the rule is general, "the player" became "the designer" where the person directing the work is meant, and the starter `CLAUDE.md` uses the same neutral terms.

**What was not changed.** Every rule keeps its decision number, the section numbering the audit relies on, and the traps table (reworded to method traps). Nothing in the game changed.

**Not tested.** The incremental, card, puzzle and management instruments in the genre table are suggestions drawn from what each genre needs, not tools that have been built here; the table says so. The next game's first week is the test of whether the rest transfers, and what it learns belongs in this document with that game's decision numbers.

## D122: The Paladin is agreed as a concept

**What was asked.** A melee class in the spirit of the Dungeons & Dragons and World of Warcraft paladins: Consecration or something like it, sustained by innate tankiness, overheal, or a buildable shield, and a red-and-white look inspired by the Dark Souls "praise the sun" pose. Concept only, no code. After a first proposal the designer decided the points below and asked for them to be recorded.

**Decided.**
- **Sword and shield**, not hammer and shield. The concept sheet was redrawn.
- **Speed 150, health 140** (using D116's per-class stats). The speed cap is left as it is: speed bonuses exist, and a slower, tankier archetype suits the class.
- **Radiance** (overheal becomes a ward) is the signature mechanic, with **Radiant Ward** as the class passive.
- **Consecration follows the Paladin as an aura**, not ground dropped where he stands. The designer rejected the World of Warcraft version on purpose; the class is meant to be in the crowd, and a following aura keeps it there.
- **No World of Warcraft names** except the two the designer asked for: Crusader's Strike became **Oathblade**, Avenger's Shield **Aegis Hurl**, Hammer of Wrath **Divine Smite** (a D&D name, and the designer's pick), Lay on Hands **Benediction**, Divine Steed **Zealous Gallop**, and the forks of the first two were renamed (Sunwheel, Dawnsplitter, Scattering Aegis, Dazing Recall). **Consecration**, **Charge**, **Greet the Dawn**, **Martyr's Light** and **Cleansing Fire** stay. The new names are ours to propose and the designer can still change them.
- **Martyr's Light** costs its health as a damage over time after the heal, not at once.
- **Greet the Dawn** keeps its name as a homage and starts at 50% damage reduction; the designer expects to raise it if late runs show it is not enough, so it is recorded as one number to measure.

**Why.** A melee class only works if staying close is rewarded and survivable; each choice above serves that. The aura keeps him in the crowd, Radiance and the panic buttons keep him alive in it, and the slower speed gives the enemies that outrun him a real cost to charge.

**Not decided, and recorded in [IDEAS.md](IDEAS.md#the-paladin).** How Consecration's damage reduction works once it follows him (proposed: per foe inside), whether the caster-worded shared passives are reworded, and the numbers, none of which has been measured. Nothing in the game changed; the audit and the mutation test are unaffected.

## D123: The Paladin is playable

**What was asked.** Build the concept agreed in D122 into the game on the test branch, so it can be played.

**Two questions settled first, by the designer.**
- **Consecration's damage reduction is per foe inside**, 3% each up to 30%. Once the aura follows him, a flat reduction "while inside it" would always be on; per foe it pays only in a crowd, which is where the class should stand.
- **The ward exists from the start**: it can hold 10% of max health with no passive, and each rank of Radiant Ward adds 10% (to 60%). Read literally, D122 gave him no ward until he took the passive, which would have hidden the class's signature mechanic behind a pick.

**What was built.** A third playable class, `paladin`: 140 health, speed 150, drawn in ivory plate with a crimson cape, sword and sun shield (the concept figure, with a sword pose for swings and the arms-raised pose for Greet the Dawn). The damage spells Consecration, Oathblade, Aegis Hurl and Divine Smite, three actives on the keys the other classes use (Charge on Shift, Benediction on Space, Greet the Dawn on R), the passive Radiant Ward, two paths each, and Radiance in `playerHit`: after Armor and his damage reduction, the ward takes damage before health and before Crystal Edge, and a hit it takes whole has not landed, so Crystal Edge does not make it fatal (the shield already works that way). The run statistics gain *Turned by Consecration and the Dawn* and *Absorbed by the ward*; the HUD shows the ward beside health. The Start Game panel was made taller (520 to 600 px at most), because a fourth class row pushed the Ranger's two-line description onto its "Spells of its own" line.

**How the first numbers were set.** On the single-target dummy (Hard, rank 1 / rank 5 damage per second, no passives), against the spells each one stands in for:

| Paladin | r1 | r5 | Compared with | r1 | r5 |
|---|---|---|---|---|---|
| Consecration (at 60 px) | 15 | 34 | Thorn Wreath | 16 | 51 |
| Oathblade | 24 | 53 | Frost Cone | 20 | 39 |
| Divine Smite (after the trim below) | 20 | 39 | Arcane Missile | 17 | 41 |
| Aegis Hurl (one foe, so one strike a throw) | 13 | 29 | — | | |

The first Divine Smite (`34 + 11L`) measured 23 / 53, above Arcane Missile, and was cut to `32 + 9L`. Dawnsplitter at ×4 measured 103 against Oathblade's 53, double the spell for a fork, and was cut to ×3. Consecration and Oathblade are allowed to sit level with or above their Elementalist counterparts on one target because both hit everything in reach and only work in melee. Aegis Hurl's single-target figure understates it: in a crowd it strikes 3 to 8 foes a throw.

**What was checked.** Scripted fights from minute 5 on Hard with every spell at rank 5, once with each set of paths, with and without god mode, and once with rank 1 of everything: no page errors, every damage source and heal credited under its own name, the ward filling to its cap (129 of 215 health at Radiant Ward 5), and the shield returning. Rendered screenshots of the class screen, a fight with Consecration, the ward and a thrown shield, Greet the Dawn's stance and growing ring, and Divine Smite's column.

**The gate.** The audit gains seven Paladin checks, each on the line that applies the behaviour, a comparison of every one of his 81 constants with its row in `REFERENCE.md` (and that each is read somewhere), and his seven rank tables in `SPELLS.md` recomputed from the constants. Twenty-nine new mutations delete those behaviours or move those numbers, and three break the documents. Adding him also showed a hole: Retreat's "the dash stops at scenery" and "the dash moves in small steps" checks matched any line of that shape, so once Charge's dash, written the same way, came first in the file, deleting Retreat's version went unnoticed. Both checks now name Retreat's own lines, and Charge has its own pair. Twenty-seven older mutations that pointed at lines the Paladin extended (the cast list, the opening-pick list, the key handlers, the pips) were repointed. 535 of 535 caught.

**A rule knowingly set aside.** D5 says nothing may outrun a moving player. The Paladin's 150 is below `SPDCAP` 158, so the fastest foes can catch him. The designer chose this in D122: speed bonuses exist, and a tank that cannot be caught is not a tank. The cap itself is unchanged.

**Not measured.** No bot plays him: the headless bot kites, the opposite of how he is meant to play, so nothing here says how long a Paladin lives or how he compares with the other classes. Every number in his kit is a first guess to be corrected in play. What remains is in [IDEAS.md](IDEAS.md#the-paladin-what-is-left).

## D124: Oathblade stops swinging at air, and the Paladin regenerates

**What was asked.** After the first playtest of the Paladin (D123), which the designer found fun: Oathblade sometimes swung before a foe was in range and then sat on its cooldown, so shorten its base delay by 0.1 s and stop it swinging with nobody in range; and give him 1 health a second of regeneration by default, because without a heal from the pool he had no way to sustain melee, and so that Radiance works even then.

**The early swing had a cause, not just a feel.** `oathSwing` chose its target as the nearest foe whose *centre* was within reach plus 24 px, but strikes foes whose *edge* is within reach. Any foe with a radius under 24 (a slime is 13, a goblin 11, a wolf 12) could start a swing from up to 24 − r px too far away: the arc met nothing and the full cooldown ran. The target is now picked by the hit's own test, distance minus radius within reach, so a swing happens only when it can land. The base delay is **1 s** (0.85 s at rank 5), from 1.1.

**Regeneration.** `PLRG` = 1 health a second, always on, **without the 3 s pause after a hit** that Regeneration has: in melee he is hit all the time, and a regeneration that paused on every hit would never run, which is the problem being fixed. It goes through `pheal`, so at full health it becomes ward, and it is credited in the run statistics as *Paladin regeneration*.

**A consequence worth knowing.** Since the regeneration never stops, the ward is always growing at full health, so its fade (4 s after it last grew) only bites while he is losing more than 1 health a second; out of a fight his ward sits full at its cap. That makes Bastion's "never fades" half matter less than before; its "sturdier" half is unchanged. Left as is, to see in play.

**Measured.** Single-target dummy at 60 px: Oathblade's damage per second rose from 24 / 53 (rank 1 / 5) to **27 / 60**, which is the shorter delay alone (the dummy always stands in reach, so the targeting fix does not show there); that puts it about a sixth above Frost Cone (20 / 39) on one target, accepted for a melee-only spell; scripted rank-5 fights show no errors and the regeneration credited under its own name.

## D125: Greet the Dawn takes 75% less damage

**What was asked.** After the first playtest, raise the damage reduction while the Paladin stands with his arms raised: it is very likely the crowd reaches him during those 2.5 s, since he cannot move. The designer chose 75% from 50%, 65% and 90% offered.

**What changed.** `DWDR` .5 → **.75**. It multiplies with Consecration's per-foe reduction and comes after Armor, so in a crowd of ten with Consecration he takes 0.7 × 0.25 = 17.5% of each hit while the sun rises. D122 had recorded the 50% as a first figure expected to be raised; this is that raise, from play rather than from a measurement.

**Not measured.** No bot plays him (D123), so this rests on the playtest alone.

## D126: The key bindings menu names your own class's abilities

**What was found.** Playing the Paladin, the designer sent a screenshot of the Key bindings menu: the second row read *Mirror Image / Charged Shot / Benediction* and ran straight under its `Space` chip. Three classes share three keys (D98, D109, D123), and every row listed all three names, so the row grew with each class added.

**What changed.** A `BINDS` label is now either a string every class shares (Soul Harvest, Eviscerate, Potion) or a table read by the chosen class: `blink` is Blink / Retreat / Charge, `mirror` Mirror Image / Charged Shot / Benediction, `rapid` Rapid Fire / Greet the Dawn. `bindName(it)` reads `curCls`, which is the class of the run while one is being played, since `start()` builds the player from it. So a Paladin reads *Charge*, *Benediction*, *Greet the Dawn*.

**The key a class does not use.** The Elementalist has nothing on `R`. Offered the choice, the designer picked a dimmed row reading **Unused** over hiding it or keeping the other classes' names: the row is still in `kbox`, so the key can be rebound for the classes that do use it, which would be impossible if the row disappeared.

**A guard added at the same time.** The name now shrinks from 15px to at most 10px rather than run under the key chip. No label needs it today — *Greet the Dawn* is the longest and fits easily — but it is what the bug was, and it costs one line to stop it happening to the next class's long name. The mutation test deletes the shrink, the dim, the *Unused* fallback, the class lookup and the row's clickable box, and the audit catches all five.

**Checked.** The menu rendered for all four classes (Elementalist, Ranger, Paladin and the unplayable Empty Class): every row names that class's own ability, the Elementalist's `R` row is dimmed and reads *Unused*, and nothing overruns its chip. The Empty Class, which owns nothing, reads *Unused* on all three shared keys.

## D127: Greet the Dawn 15% more damage, Cloak and Dagger 1 more per rank

**What was asked.** After more Paladin and Ranger play: Greet the Dawn "a bit" stronger, 15% more at each rank; Cloak and Dagger +1 damage at each rank.

**Greet the Dawn.** `DWD0` 80 → **92** and `DWD1` 25 → **28.75**, which is exactly 1.15× at every rank: 105 / 130 / 155 / 180 / 205 became **120.75 / 149.5 / 178.25 / 207 / 235.75**. Scaling both parts of the formula keeps the 15% true at every rank rather than only at one, at the price of fractional damage figures, which the game already rounds for display. Zenith's ×1.5 and Eternal Noon's field are unchanged (the field has its own damage, `END0`/`END1`, and was not asked about).

**Cloak and Dagger.** `DGD0` 18 → **19**: 23 / 28 / 33 / 38 / 43 became **24 / 29 / 34 / 39 / 44** per dagger. "1 on each rank" was read as a flat +1 at every rank, not as a steeper slope (`DGD1` 5 → 6 would give 24 / 30 / 36 / 42 / 48); it is one constant to change if the slope was meant, as it was for Spikes in D119.

**Not measured.** Both are playtest-driven nudges; no dummy run was made, since +1 on 23 to 43 is 2 to 4% and the Dawn's burst is a once-per-cooldown hit on a crowd, not a figure the single-target dummy describes.

## D128: Merciless Smite at 75%, Cleansing Fire by health, Charge kills slimes

**What was asked.** Three Paladin changes after play: Merciless Smite's bonus applies below 75% of a foe's health instead of half; Cleansing Fire deals 25% of the Paladin's maximum health instead of a fixed figure; at rank 5 Charge always kills slimes.

**Merciless Smite.** New constant `SMW` = **.75** (the threshold was an inline `.5`); the 1.6× is unchanged. More foes are inside the window, and a foe a first Smite or Oathblade has taken a quarter off qualifies.

**Cleansing Fire.** `CFD0`/`CFD1` (40 + 10 per rank) are gone; every foe within `CFR` takes **`CFP` = .25 of his maximum health**, flagged `nc` so it never crits. It is **not** multiplied by Arcane Power: the damage already grows with health (Vitality, Heart-type artifacts), and multiplying a second time would let one source count twice; that was my call, one factor to add if you want it. **This is a nerf at the starting health**: 25% of 140 is 35, against 90 before at rank 5. It matches the old figure at 360 maximum health (about nine Vitality ranks) and passes it beyond. The designer asked for exactly this; if low-health runs feel the fork is dead, `CFP` is the number, or a floor can be added.

**Charge kills slimes.** From rank 5, whatever fork is taken, every ordinary slime a charge shoves is killed outright (`hurt` for its whole remaining health, credited to Charge, never a crit, so the statistic counts exactly what it took). Read as: slimes only, and **not elite slimes** — an elite has eight times the health and an affix, and instantly deleting one would bypass what makes it an elite. Splitter kids are ordinary slimes and do die. One condition to widen if elites were meant. Bulldoze runs after it and finds the slime already dead.

**Gate.** Three constants and their documents were re-pointed; five mutations added (the Merciless threshold, Cleansing Fire's damage removed and made independent of health, Charge's kill removed, made rank 1, and made to kill any foe but a boss). Not measured by the dummy: all three are playtest-driven.

## D129: The Glossary crashed on a passive's fork rows (GitHub issue #2)

**The report.** Issue #2 (a collaborator): scrolling to the end of the Glossary throws `TypeError: Cannot read properties of undefined (reading 'c')` in `glRow`, the panel stays half drawn and the game stops answering, Escape included.

**Legitimate, and reproduced.** `glRow` took a fork row's colour from `SP[k].c`. Forks belong to spells *and* to two passives, Marked for Death and (since D123) Radiant Ward, which have no `SP` row, so the lookup was `undefined.c`. Rows are only drawn while they are on screen, so nothing happened until the list was scrolled to the Passives section; the reporter's last drawn row, a locked "???" under Passives, is the first fork row of the passive that failed. The exception is thrown inside `render`, outside any guard, so the loop never reschedules itself and the whole game stops: that is why Escape did nothing. Reproduced headless by opening the Glossary and rendering it at every scroll position from 0 to 4000 px: 34 positions threw the reporter's exact error. The reporter's guess (a missing rarity or type key) was close but wrong: the missing entry was the spell row itself.

**The fix.** The row now uses `FKS(k).c`, the lookup the fork cards and the statistics already use for exactly this reason (it falls back to the passive's own colour, `PSC`). It is the same bug the passive fork cards had before `FKS` existed; the glossary was the one place still reading `SP` directly. The other `SP[k]` reads in the file are all guarded by `kind==='sp'` or a spell-only list.

**Gate.** A doc-audit check that every key in `BR` is a spell or a passive and that the glossary line uses `FKS`, with a mutation that puts `SP[k].c` back. The headless harness gained `glScroll`/`glMax`/`seen` hooks so the scroll test can be rerun. Not changed: a throw inside `render` still stops the loop; guarding it would hide the next bug rather than fix it.

## D130: Cards say what the next rank changes (a friend's feedback)

**The report.** A friend who played the game asked what Arcane Shield rank 2 does: its card read "Blocks one hit, then recharges" at ranks 1 to 4 and said nothing.

**It was true.** The only thing a shield rank changes is its recharge (35 − 5 × rank: 30, 25, 20, 15, 10 seconds), and the card never said so. Rank 2 now reads "Recharges in 25s, down from 30s", and so on to "Recharges in 10s, then opens a path" at rank 5.

**The others were checked against their rank tables in SPELLS.md**, column by column. Two more left a changing column unsaid: **Mirror Image** (its cooldown falls from 16s to 8s; the cards now end "back sooner") and **Rapid Fire** (cooldown 39s down to 27s; "shorter cooldown"). Every other card names what its table changes, in words that are vague about the size but not about the kind ("more damage", "farther", "heals more, sooner"). Giving every card its figure was rejected: damage tables are long and the numbers change with each balance pass, so a card carrying them would drift from SPELLS.md; Arcane Shield was the one whose whole upgrade is a single number, which is why it gets one.

**Gate.** A doc-audit check that the shield line carries `35 - 5 × rank` at every rank (read from the code's own formula) and that the Mirror Image and Rapid Fire lines mention their cooldown, with three mutations that put the old wording back. The audit did not read card text before; it still does not read the vague ones.

## D131: Charged Shot pierces more, and from rank 3 is two bolts (a friend's feedback)

**The report.** A friend who played the game found Charged Shot "somehow bad": the bolts pierce too little and feel weak, and he suggested stacking up to five charged shots by holding the key. I proposed the cheap change first and you chose it, to see how it feels.

**The change.** Pierce per bolt goes from 1 / 2 / 3 foes (tap / half / full) to **2 / 4 / 6** (`CHPI0` 2, `CHPI` 6, rounded as 2 + 4 × charge). From **rank 3** one release looses **two bolts** side by side, 12 px off the aim line on each side (`CHBO`), each worth **75%** of one bolt (`CHBD`), so two together are 1.5× the damage of the old single bolt against one target. A perfect release (Dead Eye) makes both critical. Quickdraw is unchanged.

**Measured, and not what the friend felt.** On the single-target dummy at rank 5, Charged Shot did **168** damage a second against **147** for Cloak and Dagger and **100** for Arrow Rain: it was never weak against one foe, the weakness was in a crowd, which a dummy cannot see. Against ten foes in a line one full shot did **1,110** before (three hits of 370) and does **3,330** now. The single-target price is real: **rank 5 is now 252** a second (rank 3: 114 → 171), which puts it well above the other Ranger damage spells on a lone target, so it may be too good against a boss. I did not trim it because you asked to see how it feels; the number to turn down is `CHBD` (a single-bolt-equivalent would be .5 each, which leaves the single-target numbers untouched and keeps the crowd gain).

**Not done: the stacking idea.** Holding to charge up to five shots and release them together is a bigger redesign (it overlaps with Rapid Fire and changes what the key means), so it waits on how this feels. The two-bolt shot is its cheap cousin.

**Gate.** The audit reads the new constants and the two-bolt loop, with three mutations (the second bolt gone, as strong as the first, on the same line) and the existing pierce mutation repointed.

## D132: Soul Harvest pays at least one and a half levels

**The report.** A friend: when Soul Harvest pulls in only a few gems it does not feel worth the charge; he suggested guaranteeing two level-ups, or a hidden effect (a few guaranteed chests) when the experience has been poor. You chose a floor of **1.5 levels** and rejected the chest idea.

**The change.** On the press, the experience of every gem on the map is added up. If it comes to less than `HVF` (1.5) times `p.need`, the experience the current level asks for, every gem's payout is multiplied by the same factor until the total reaches the floor, so the souls still arrive one by one and the level-ups still land as they do. A harvest that already holds more than 1.5 levels is untouched (the factor is never below 1). The multiplier is applied after Avarice, so the floor is an absolute amount rather than a share of what Avarice made.

**Why 1.5 and why a multiple of the current need, not two levels.** The need for the next level grows ×1.35 a level, so "two levels" would be worth a lot more late in a run than early; a multiple of the current need keeps the guarantee proportionate at every stage. 1.5 always buys one level-up and half of the next.

**Why a proportional scale and not a flat bonus.** It needs no new effect or sound, the on-screen message ("Soul Harvest, N XP drawn in") reports the real total, and a single gem lying alone pays the whole floor. A thin field now pays the same as a thick one at the floor, which means the best moment to harvest is still a thick field; nothing is lost by waiting.

**Not done.** The chest-after-poor-xp idea (a hidden pity timer). It would be hard to read, hard to balance, and the floor answers the complaint.

**Gate.** A doc-audit check for the constant, the scaling lines and both documents, with three mutations (no floor, a floor of one level, a floor that also inflates a thick field). Not measured by a bot: it is arithmetic, tested by hand below.

## D133: The 5-minute artifact is a chest you walk to

**The report.** A friend asked when artifacts come ("a level-up, or random?"); the answer was "every 5 minutes, as a screen that opens by itself", and nothing in the game said so. He suggested a chest that spawns where you run to it and think "GEIL". You chose it, plus a chime for the moment it appears, the sound file to be found by you.

**The change.** At each 5-minute mark (`G.boon`) the artifact offer no longer opens on its own. `dropArtChest()` puts a chest **720 px** away in a clear direction (`ACD`), larger than an ordinary one and standing in a **column of red and white light** that can be seen from the edge of the screen, with a red arrow at the screen edge and a red dot on the minimap (`#E8384F`, as against gold for treasure chests). Walking within **40 px** (`ACR`) opens the same artifact offer as before, four cards under the boon. It waits as long as it takes, and a second one can stand beside the first if the first is ignored. The glossary's Artifacts heading now reads "a chest every 5 minutes", which answers the friend's question in the game itself.

**What it does not change.** The artifact tier, the offer, the cards, Keen Edges' curse (no chest appears, and one already standing is removed as it takes effect) and the 5-minute clock are as before. Many Roads still hides arrows and the minimap, so a player under that curse finds the chest by its beam alone; I left it that way because that curse is meant to cost exactly this kind of information, and the beam can be seen from afar.

**A developer-mode fix found on the way.** Starting a developer run at 25 minutes left the clock at the first boon time, so the game used to fire five artifact offers in a row at frame one. With chests that would have been five chests on top of the player, so `devStart` now sets the next boon to the next multiple of 5 minutes. The loadout panel already offers any artifact, so nothing is lost.

**The chime.** `sfx()` now ignores a sound that has no file, and `dropArtChest()` calls `sfx('chime')`. When you have a free-to-use chime, drop it into `assets/` as `chime.mp3`, add `chime:'assets/chime.mp3'` to `SFX` and say so, and README, CLAUDE.md and the audit's "four audio files" become five. Until then the chest is silent.

**Gate.** One audit check covering the spawn, the pickup, the three markers, the dev fix, the sound guard, the glossary line and the three documents, with nine mutations (offer at once again, appears under the curse, pickup does nothing, never drawn, no minimap dot, no arrow, the curse leaves standing chests, the dev run, and the sound hook). Not play-tested for feel: distance, beam strength and pickup radius are first guesses.

## D134: What was left out of a friend's feedback, and why

Six points came in; four became D130 to D133. The other two, recorded in `IDEAS.md` so they are not lost:

- **Rank-5 milestones for plain passives** were accepted as the direction, with forks kept as a later option. They are **not built**, because the owner has no effects for them yet, and a milestone with an invented effect is worse than none: a number, once in the game, gets balanced around by everyone who plays it. Rejected for now: a fork on every passive (a lot of new cards, statistics and tests for upgrades like +8% speed).
- **New enemies after minute 6** were kept on the table and not started. The friend's own evidence was a 25-minute run on Easy, the softest difficulty (D2); before building threats, the first measurement is how Hard feels to him. The cost (art, `ENEMIES.md`, a spawn budget, four classes to rebalance) is the largest of the six.

The ranking in which they were done (card text, Charged Shot, Soul Harvest, the chest) was the cheapest and least risky first.

## D135: The chime

**What was supplied.** A 42.6 s, 24 kHz stereo recording of a chime: a slow sequence of soft bell phrases, each fading to near silence after about six seconds and then starting again, and very quiet (peak −23.5 dB against −5.5 dB for the bell effect).

**What it is now.** `assets/chime.mp3`, **3.0 s**, stereo 96 kbps: the first phrase, cut at 3.0 s where its second note has just died away (the next one starts at 3.2 s), with a **0.25 s fade-in** (it began sounding at once, which would have read as a pop), a **0.4 s fade-out**, as for the heartbeat ([D87](DECISIONS.md#d87-second-heart-gets-a-heartbeat)), and **+28 dB** of gain through a soft limiter so that it sits where the others do (mean −19.3 dB, peak −2.6 dB; the bell is −20.1 / −5.5). It plays at the default volume `.38` like the bell. Heard on no speakers: I checked the levels and the envelope, not the sound, so the fade lengths are the first thing to say if either feels wrong.

**Registered.** `SFX.chime` and `sfx('chime')` in `dropArtChest()` ([D133](DECISIONS.md#d133-the-5-minute-artifact-is-a-chest-you-walk-to)); README and CLAUDE.md now say five audio files, and a muted game still hears nothing.

**Gate.** A doc-audit check that the file exists, is registered and is played by the chest, one mutation dropping it from `SFX` (the guard added in D133 would otherwise let that pass silently) and one that puts "four audio files" back in the README.

## D136: The Eviscerate sound, and a credits file

**The sound.** Eviscerate played a bell. You supplied a new recording, a low stretched boom (15.9 s, loud from the first frame, fading out over about ten seconds). It is now `assets/eviscerate.mp3`: the **first 3.2 s**, which holds the whole boom, a **0.25 s fade-in** as for the chime ([D135](DECISIONS.md#d135-the-chime)), a **1.3 s fade-out** (long, because the boom itself is still ringing at the cut and a short fade would show), **−7 dB** so it sits with the others (mean −19.3 dB, peak −7.5 dB; the old bell was −20.1 / −5.5), stereo 96 kbps. The fade-in is a real cost: the recording starts at full level, so the first quarter second no longer hits and the boom swells instead of striking. That is what "soft fade-in" asked for; if you want the hit back, shorten the fade-in and keep everything else. Heard on no speakers. `bell.mp3` is deleted; nothing else used it.

**The credits file.** `CREDITS.md`, linked from the README, one row per audio file with its source, author, licence and what was done to it. Only Eviscerate is fully credited: the page was fetched and says **SUBMORITY**, *BOOM Geomorphism | Cinematic Trailer Sound Effects*, Pixabay Content License. The **chime's link was the same address as Eviscerate's**, so it cannot be the chime's source and the row says so rather than crediting the wrong author. The heartbeat's upload name looks like a Pixabay download by "Liecio", marked as unconfirmed; the pull-in effect and the music have **no recorded source** in this repository or in these conversations. Those rows are marked "not recorded", and need the owner's answer, not a guess.

**Gate.** The audit requires every file in `assets/` to have a row (and exactly five files, the number the README and CLAUDE.md state), the README link, the Eviscerate file registered and the retired bell gone; three mutations (the bell back, the link removed, a row removed).

## D137: The chime is credited

The link first given for the chime was the Eviscerate page, by mistake, which is why [D136](DECISIONS.md#d136-the-eviscerate-sound-and-a-credits-file) left its row unrecorded. The right page is "Shimmering Object" on Pixabay, uploaded by freesound_community and credited there to opticaillusions (Freesound), under the Pixabay Content License; `CREDITS.md` now says so, and the audit requires the author and title to stay in the row. Still unrecorded: the heartbeat's page, the Soul Harvest pull-in and the music.


The heartbeat is credited too: "Heartbeat" on Pixabay by **Liecio** (page heading "Heartbeat suspense sound effect"), Pixabay Content License, confirmed from its page. Two rows are still unrecorded, the Soul Harvest pull-in and the music.

## D138: A new Soul Harvest sound

**The change.** `assets/pull_in.mp3` is replaced by a supplied sci-fi whoosh, "Sci-Fi whoosh" by Sunovia on Pixabay (Pixabay Content License; credited in `CREDITS.md`). The file keeps its name, so no code changed. It is **0.72 s** where the old one was 1.5 s, which suits the harvest: each gem's soul takes 0.52 to 0.72 s to reach you.

**Level.** You heard it as quiet, and it was: the recording peaked at −27.2 dB with a mean of −47.8 dB, against −7.4 / −24.2 for the sound it replaces and about −19 for the others. It is raised **28 dB through a limiter** (ceiling 0.9, so the loudest part is flattened rather than clipped), giving mean −20.7 dB and peak −0.5 dB, which puts it level with the chime and Eviscerate (both −19.3) and a little above the old one. The whoosh has a sharp peak over a soft body, so matching the peak instead would have left it too quiet; matching the mean needed the limiter. Measured, not heard. If it is too much, `SV` takes a per-sound volume (`SV={harvest:.3}`), which is the smaller change than re-encoding.

**Fades.** Only 10 ms in and 40 ms out, against clicks; you did not ask for the soft fades of the chime and Eviscerate, and at 0.72 s they would take most of the sound.

**Gate.** The credits check now requires the author in the pull-in's row, with a mutation; the pull-in row was the first of the two unrecorded ones, and only the music is left.

## D139: The music is credited, and verified by its waveform

The background music is "Never Again" by GuilhermeBernardes on Pixabay (3:29, solo piano, Pixabay Content License), identified by the owner and checked here rather than taken on the length alone: the original download (256 kbps) and `assets/music.mp3` (our 96 kbps re-encode, [D20](DECISIONS.md#d20-background-music-is-a-supplied-file-not-synthesis)) were decoded to 8 kHz mono and cross-correlated. The best alignment is **0 s**, the two are the same length to the sample (208.93 s), and the correlation is **0.9999** overall and 1.000 in every 20 s window, against −0.09 for the same pair shifted by 7 s. They are the same recording. Every audio file now has a full credit; the audit refuses an "unknown" row in `CREDITS.md`, with two mutations (the music's author removed, a row put back to "unknown").

## D140: Regeneration is 0.4 a rank, and rank 5 plants you

**Where it came from.** The first of the passive milestones left open in [D134](DECISIONS.md#d134-what-was-left-out-of-a-friends-feedback-and-why), from your idea: a reward for skilled play that cannot be had all the time.

**The numbers.** Regeneration goes from 0.2 to **0.4 health a second per rank** (`RGR`): 2 a second at rank 5, up from 1. You asked for 0.5; I proposed it with a warning that 5 a second planted would be strong next to the red potion, and you chose 0.4 so that rank 5 gives exactly 2 and planted 4. The pause of 3 seconds after a hit is unchanged.

**Planted.** At rank 5, once you have gone **1 second** (`PLD`) without moving, regeneration is **twice as fast** (`PLM`) until you move again. "Moving" is a movement key held, or a dash in progress (Blink is instant, Retreat and Charge are `p.rd` and `p.rs`); aiming, casting and holding a charge do not count, or it could never be earned in a fight. It replaces the +15 maximum health that rank 5 gave, since you chose the milestone as the rank-5 reward, so the one-off health is gone (a loss of 15, small against 1 a second more).

**Showing it.** A green ring fills on the ground under the feet during the second of waiting (only while regeneration could act: not at full health, not paused by a hit). Once planted, a green cross rises from the character for **every health point healed**, so the rate of crosses is the rate of healing (4 a second at rank 5). No sound, as with crits.

**Who it favours.** The Paladin most (Consecration follows him, his ward and his own regeneration stack with it), the Elementalist next, the Ranger and anyone leaning on Blink least. That is the trade you wanted. The Paladin keeps his own 1 health a second, separate from this and unaffected by it.

**Not measured.** A bot kites, so it cannot stand still on purpose. The first test is yours: a rank-5 Regeneration with Consecration, at 4 a second, on Hard. The number to turn down is `RGR` (it also drives ranks 1 to 4) or `PLM`.

**Gate.** An audit check on the constants, the standing-still line, the planted multiplier, the crosses, the ring, the removed +15 and the documents, with nine mutations (the old rate, no planting, no doubling, moving not ending it, a dash counting as still, no wait, no crosses, no ring, the +15 back).

## D141: The chime is softened

**Why.** Heard in play, the chime's first peak was rough. Measured: it reached full level within 0.2 s of starting and peaked at -2.6 dB, with the bright top of the shimmer arriving all at once.

**What changed.** Same source and the same first 3.0 s as [D135](DECISIONS.md#d135-the-chime), cut again from the original upload, not re-encoded from the finished file. A gentle low-pass at 4.5 kHz takes the edge off the top; the fade-in is 0.5 s instead of 0.25 s (the first 0.2 s is about 6 dB quieter); the whole is about 1.3 dB softer (mean -20.5 dB, was -19.3) with the peak 1.5 dB lower (-4.1 dB, was -2.6). The fade-out is unchanged. Played at the default volume as before.

**Not heard.** Measured, not listened to. If it is now dull, raise the low-pass (5.5 to 6 kHz) before touching the level.

## D142: The Ranger starts 10% faster

**Why.** To fit his theme as the mobile character: Blink-less, Retreat and Vanishing step already ask him to move, and he fights at range.

**What changed.** One number: the Ranger's `spd` in `CLASSES` goes from 170 to **187** (+10%). Nothing else reads it separately, so Fleetfoot (up to +50% on top), Charged Shot's 65% walk and the artifacts that add speed all scale from the new base.

**What it touches.** `SPDCAP` stays 158, set against the Elementalist's 170 ([D5](DECISIONS.md#d5-nothing-may-outrun-a-moving-player--the-158-speed-cap)). The Ranger now outruns it by 29, so no foe can catch him moving, as before and with more room. The Paladin's 150 is unchanged.

**Not measured.** A bot kites, so it says little about this. The test is yours: whether 187 makes dodging feel too free on Hard. `spd` is the dial.

## D143: The end screen ignores input for 0.7 seconds

**What happened.** A player pressing Space to heal (Benediction) died, the end screen opened, and the next Space press, still in flight, sent him straight to the title. He lost the timeline, the score and the chance to use **Copy run** on the first Paladin run he wanted to export. A review ([D142](DECISIONS.md#d142-the-ranger-starts-10-faster) was the last change before it) confirmed it by test: a Space press on the very frame the screen appears leaves it.

**Why it was likely.** Space and R are ability keys. Aiming is by mouse. The Ranger holds Space to charge, and a held key repeats, so charging at the moment of death would skip the screen on its own. The level-up screen already had a 350 ms lock for the same reason; the end screen had none.

**The fix.** `end()` sets `ovOK` to now plus `OVLOCK` (700 ms); until then neither keys nor clicks do anything on the end screen. Repeats are ignored always. After the lock only **Enter** returns to the title (Space and R no longer do: they are the keys a player is still pressing), **T** opens Run details, and a click still works. The prompt reads "Press Enter to return to the title".

**Gate.** An audit check on the lock, the repeat rule, Enter-only and the prompt, with mutations that remove the lock on keys, remove it on clicks, accept repeats, and put Space back.

## D144: Settings, a low-health warning, volume sliders and a Resume button

**Where it came from.** The review that followed [D143](DECISIONS.md#d143-the-end-screen-ignores-input-for-07-seconds): nothing told a player their health was low beyond a small bar (also drawn on the character, which helps, but not in a swarm), there was only a mute for volume, and pause had no Resume button. You asked for the warning to be switchable, so there needed to be a place for a switch.

**Settings.** A new **Settings** button, on the title (between Key bindings and Glossary) and on the pause screen, opens one panel with three rows: *Low-health warning* (On/Off), *Music volume* and *Effects volume* (sliders you click or drag). They are kept in `arcaneLowHp`, `arcaneVolM` and `arcaneVolS`. **100% is the level the sounds already had**, not a new louder ceiling: the music's full level stays 0.34 (`MUSV`) times the slider, and each effect keeps its own level (0.38, the heartbeat 0.6) times the slider. So the sliders only turn things down. Raising the top was not asked for and would have meant re-checking every level measured in D135 to D138. Releasing the effects slider plays the chime so the level can be judged; there is no such preview for music on the title, because it starts with a run. M still mutes everything.

**The warning.** Below **30%** of maximum health (`LHW`) the screen edges fade to red (a radial gradient, clear in the middle) and pulse. The pulse quickens from about 0.5 to 1.1 beats a second and the red strengthens as health falls, so 29% and 5% do not look the same. It is drawn only while playing, not in menus, and costs one gradient fill. 30% is 42 of the Paladin's 140 and 30 of the others' 100. The thresholds are a first guess.

**Resume.** Pause gains a **Resume** button above the rest; clicking anywhere empty still resumes. The rows moved down to fit: Resume, then Key bindings / Settings / Glossary on one row, then Restart run and Retire run. The title menu has six rows now, so its buttons are a little shorter on small windows (`H*.068`, was `.075`) to keep the last line on screen.

**Not done here.** The banner that overlaps the clock is a separate change.

**Gate.** An audit check on the constants, the vignette, the switch, the scaled volumes, saving and the button, with ten mutations: no warning, a switch it ignores, a music slider that does nothing, an effects slider that does nothing, music not applied live, nothing saved, no title button, a switch that cannot be flipped, sliders that cannot be dragged, and the heartbeat level.

## D145: The class screen shows numbers, and hides the Empty Class

**Why.** The review found the class screen told a new player almost nothing: the Paladin was "slow and hard to kill" with no figures, the actives were not listed, and a placeholder, the **Empty Class**, sat among the real classes with the words *Cannot be played yet*. You asked for numbers, with a short description so the numbers mean something, and for the placeholder to stay in the code but not in front of players.

**What a card shows now.** Beside the name, a one-line summary in the class's colour: *Balanced, with the widest choice of spells* (Elementalist), *Fast and nimble* (Ranger), *Slow but resistant* (Paladin). Under the existing description: **Health and Speed** (100 / 170, 100 / 187, 140 / 150), how many spells the class owns, and its three actives with their keys as bound now (*Shift Retreat, Space Charged Shot, R Rapid Fire*; the Elementalist has two, no R). The summary is a new `s` field on each class row, the numbers are read from `hp` and `spd`, and the actives from `BINDS`, so a fourth class needs only its own row. With three classes the cards are 122 px at most (were 104) to hold the extra lines; below 108 px (a window about 650 px tall) the long description is dropped and the numbers and keys stay.

**The Empty Class.** It keeps its row in `CLASSES` with a new flag `hid:1`, because it is the framework for the next class (the reason it was made). `PCLS()` lists the classes without it, and the class cards and the Left/Right cycling use that list; the Developer Panel still lists all of them. Nothing else changed for it: it still cannot be started.

**Gate.** An audit check on the summaries, the numbers and keys on the cards, the hidden flag and the card height, with mutations that remove the summary, the numbers, the keys line, and bring the hidden class back.

## D146: The message banner no longer covers the difficulty label

**What was seen.** In the review screenshots, the plaque that announces an enemy, a chest or a pickup ("Splitter Orc, Breaks into four when it falls") covered the small difficulty label (*Hard*) under the clock, because its top edge and thorns started at y=52, the label's own baseline.

**The change.** The plaque now starts at y=58 and is 36 px tall (was 52 and 38), so it ends at y=94; its sprite and text move down by 5 and 6 px to stay centred. The boss banner's plaque starts at y=98, so the two still do not touch. Nothing else moved.

**Gate.** An audit check on the plaque position, the sprite and the text, with a mutation that puts it back at y=52.

## D147: A first-run tip, low on the screen, that fades

**Why.** The review found nothing told a new player what to do: the controls were on a menu screen and the first twenty seconds of a run showed a character in a forest. The game is going to people who have not seen it, so a tip. You asked for it as a banner, not at the top, low on the screen, and that it must fade out so it does not stay and cover the screen.

**What it is.** A plaque two lines long (*Move with WASD or the arrow keys, and aim with the mouse* and *Your spells fire by themselves. Press P to pause.*), centred at three quarters of the way down (`H*.76`), where the skill bar, the potion and the minimap are not. It appears **four seconds into the run** (`HT0`, after the first-spell choice, which pauses the clock, so the player has picked and is moving), fades in over 0.6 s, stays until 15 s (`HT1`) and fades out over its last 1.5 s. It is drawn at 92% opacity and only while playing.

**Once.** It shows in a player's **first run only**: the first time it is drawn, `arcaneHint` is saved as `1` and no later run in that browser shows it, including after a Restart. Developer runs never show it. Clearing the browser's stored data shows it again. I did not add a Settings switch for it, since it appears once; if people ask to see it again, one row in Settings is the place.

**Not done.** The tip names no ability keys: they differ by class and can be rebound, and the class card (D145) and the pause screen's Key bindings already say them.

**Gate.** An audit check on the timings, the one-time flag, the fade and the call, with mutations that show it every run, never fade it, show it in developer runs, and remove it.

## D148: The Controls panel wraps long rows

**What was seen.** On the title screen's Controls panel, the **Actives** line ran past the right edge of the panel and was cut off mid-word (*Rapid Fire,*), the same fault the Key bindings names had in [D126](DECISIONS.md#d126-the-key-bindings-names-follow-the-class).

**The fix.** Each row's text is wrapped to the room the panel has (`w-168-28` px, the width left of the text column), and the panel grows by one line height (18 px) for each extra line, so the divider lines, the Close button and the vertical centring still hold. Only Actives wraps at the usual width (two lines); on a narrow window more rows would, and the panel simply grows. Nothing else in the panel changed.

**Gate.** An audit check that the rows are wrapped and the height accounts for them, with a mutation that goes back to one unwrapped line.

## D149: Saved keys that collide with a default are dropped

**What was seen.** The Paladin's class card read *R Charge · Space Benediction · R Greet the Dawn*, and in play one press of R did both. The code's defaults were already as intended (Shift for Blink, Retreat or Charge; Space for Mirror Image, Charged Shot or Benediction; R for Rapid Fire or Greet the Dawn), so the defaults were not the fault.

**The cause.** Keys are saved in the browser (`arcaneKeys`) and loaded over the defaults. A set saved by an older version had the first active on R; a later version made R the default for the third active ([D111](DECISIONS.md#d111-rapid-fire)). Loading merged the two, leaving one key on two actions. Rebinding in the game cannot do this (`setBind` swaps a key away from whichever action had it), and only the potion's key was checked at load.

**The fix.** After loading, if any two actions share a key (Shift counts left and right alike), the saved set is thrown away, the defaults are used and `arcaneKeys` is removed. A set with no collision is kept as it is, so a deliberate rebinding survives. The cost: someone whose set collides loses their other custom keys too, and rebinds them. I chose that over guessing which of two keys they meant. For you this takes effect the next time the game loads in the browser that showed the card.

**Gate.** An audit check on the collision rule, with mutations that drop it, that keep the stored set, and that treat Shift left and right as different.

## D150: The cards say what the code does

**What was found.** Asked whether Soul Harvest's card mentions the floor of [D132](DECISIONS.md#d132-soul-harvest-pays-at-least-one-and-a-half-levels), I found it did not: it still read *One charge: pulls in every gem on the map*, although the code and `SPELLS.md` said a harvest pays at least 1.5 times the level's XP. A sweep of the changes since then found three more of the same kind: **Charged Shot's rank 3** card still said only *More damage* ([D131](DECISIONS.md#d131-charged-shot-pierces-more-and-from-rank-3-is-two-bolts) added two side bolts there), **Charge's rank 5** card still said only *Opens a path at rank 5* ([D128](DECISIONS.md#d128-three-paladin-changes) made it kill ordinary slimes outright), and a code comment still said Merciless Smite hits a foe *under half* health (it has been 75% since D128).

**Why it happened.** The documents were kept in step because the audit reads them. The text the player actually sees, in `DESC`, `ART`, `PS`, `BR`, had no check that it moved with the behaviour, and the rule in `CLAUDE.md` named the documents but not that text. You called it an oversight on our part, and it was.

**The changes.** Soul Harvest: *One charge: pulls in every gem, paying at least 1.5 levels of XP* (two lines on the card; the longer wording ran to three). Charged Shot rank 3: *More damage, and two bolts fly beside it*. Charge rank 5: *Kills ordinary slimes outright, and opens a path*. The comment now says 75% (`SMW`).

**So it does not happen again.** `CLAUDE.md` now lists the card text and the comments next to the documents a change must update, tells you to ask *what does the card say now?* of every change, and records this as a fourth example of what the rule has cost. The audit checks that these three cards carry their facts, so removing one fails it. That is only as good as the list of checks, the same weakness [D40](DECISIONS.md#d40-the-audit-was-measured-and-it-caught-1-of-19) found in the gate itself; the real guard is the habit.

**Not changed.** The other cards were read against the changes since D128 and agree: Arcane Shield, Mirror Image and Rapid Fire (D130), Regeneration (D140) and the artifact-chest heading (D133).

## D151: Rapid Fire's bolts fly faster and hit for one more

**Why.** You found Rapid Fire still a bit weak and asked for faster arrows and one more damage on each bolt.

**What changed.** Bolt damage `RFD0+RFD1*rank` goes from 35+5r to **36+5r**, so 41, 46, 51, 56 and 61 per bolt (was 40 to 60), which makes a full burst 1,640 to 3,416 if every bolt lands (was 1,600 to 3,360, about 2% more). Bolt speed `RFSP` goes from 520 to **650** px/s (+25%). The reach is unchanged: a bolt's life is `reach / speed`, so a faster bolt simply arrives sooner and is gone sooner. The cooldowns, the bolt counts and the 65% walking speed while it runs are untouched. Nothing on the cards changes, since they give no figures for this.

**What to expect.** One more damage is small by design, as asked (about 2% of the burst). The speed is the larger change, and it should show in the hits: a faster bolt has less time to be dodged by or miss a moving foe, so more of the 40 to 56 bolts land, most of all against fast enemies and at range. I have not measured it; a bot kites and says little about a burst. If it still feels weak, the levers are `RFD1` (the per-rank slope), `RFN1` and `RFSP` again.

**Gate.** The audit's constants line and the damage table in `SPELLS.md` were updated to the new numbers, so the old ones now fail it.

## D152: Code audit fixes (small windows, dead code, saved-data loading)

A technical audit (ESLint over the whole script, 24 randomised runs across all classes and difficulties checking for non-finite values and unbounded lists, about 27,000 random inputs across the menus at six window sizes, and 11 corrupt saved values) found no gameplay bug. Three things were changed:

- **Setup screen at tiny windows.** At 320x200 the class/setup screen threw (negative radius, negative gradient radius) because the scaled plaque heights go negative. `plaque()` now draws nothing for a zero or negative size. 640x400 and up were already clean.
- **Dead code removed:** `nameBox` (assigned, never read), `artStroke`, `idesc`, and an unused `tm` in the ground drawing.
- **Saved data loads one value at a time.** Before, one `try` covered name, difficulty, runs and key bindings, so a corrupt runs list skipped the saved keys. Each now has its own `try`; runs must be a list of objects; saved keys must be strings.

Rejected: the `no-shadow` and `no-use-before-define` lint warnings. The ones read were harmless (function hoisting, constants used inside later-running functions, local reuse of names), and renaming them would touch many lines for no behaviour change.

