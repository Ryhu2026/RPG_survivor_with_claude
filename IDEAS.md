# Backlog

What is not built yet, with how to build it. Nothing here is committed to a schedule, and nothing here is finished: when an item is built, its reasoning goes to [DECISIONS.md](DECISIONS.md) and it leaves this file. Exact values live in [REFERENCE.md](REFERENCE.md).

## Build order

| | Item | Size | Why here |
|---|---|---|---|
| 1 | [Damage over the run](#damage-over-the-run-not-only-in-total) | S | Small, and the instrument has already produced one wrong conclusion without it |
| 2 | [Immolation's burn cap](#immolations-burn-cap) | XS | Only if the per-minute data shows its crowd share crowding out the others |
| 3 | [Biomes](#biomes) | XL | Largest, most splittable, least urgent |

Anything that adds things to **draw** is a point to re-measure: drawing is about 70% of a frame already. Biomes above all.

---

## Bramblewrath: still open

A dedicated boss sting or music, a death animation worth the build-up, whether killing him should offer a final upgrade, and whether the wreckage he leaves should be useful to the player rather than only cosmetic — cover is now a resource that runs down, and nothing yet plays off that.

## More potions

Three kinds are built ([D86](DECISIONS.md#d86-potions)). If they land well, the next questions are a fourth kind (a speed or damage surge was the obvious candidate), a potion dropped by an elite rather than found lying about, and a second held slot, which the one-at-a-time rule was chosen to avoid. Nothing about how often they spawn or how much they heal has been measured over a real run yet; the number to watch is total health banked, which with one slot and 25% is at most a quarter of a bar in reserve.

---

## Damage over the run, not only in total

Run details reports what each spell dealt across a whole run, which hides *when*, and totals alone have already led to a wrong conclusion ([D28](DECISIONS.md#d28-totals-hide-timing-and-that-produced-a-wrong-conclusion)).

Split the per-spell counters by time, by minute or in thirds, and show the shape: a small stacked bar per segment, or a sparkline beside each spell. The counters exist; this is a bucket index on the existing increment plus some drawing.

Worth doing before any balance change that depends on reading those numbers.

**Partly answered:** the run export ([D77](DECISIONS.md#d77-the-run-as-a-string)) samples cumulative damage per spell every 30 s, so the *data* now exists, and can be read from the string. What is still not built is showing it in the game (the stacked bar or sparkline).

---

## The Paladin

*Not built. Agreed as a concept on 25 December 2026 ([D122](DECISIONS.md#d122-the-paladin-is-agreed-as-a-concept)); no code for it exists.* Names are ours on purpose: the kit is inspired by the Dungeons & Dragons and World of Warcraft paladins, but no ability carries a name from either, except **Consecration** and **Divine Smite**, which the designer asked for by name.

**Identity.** A melee class that fights in the middle of the crowd. Where the Elementalist and the Ranger keep away, the Paladin is rewarded for standing in the thick of it, and sustains itself there in three layers: innate tankiness, healing that overflows into a ward, and two panic buttons. Weapon: **sword and round shield** (the designer chose the sword over a hammer).

**Look.** Ivory plate with crimson accents: a closed great-helm with a red brow band, a dark visor with two amber eyes, a red plume, a heavy crimson cape, a red sunburst on the chest, a round white-and-red sun shield, a gold-trimmed sword. The "Greet the Dawn" pose (both arms raised in a V, a sun overhead) is the Dark Souls "praise the sun" homage; the mood is borrowed, not a character's armour. Colours: ivory plate `#f1ece0`, shaded plate `#d8d1c2`, crimson `#c0262d`, cape `#8e1a20`, gold trim `#E8C97A`, eyes `#FFD36E`. A concept sheet was drawn in the game's own style; its drawing code lives outside the repository and is not part of the game.

**Stats.** 140 health, speed 150, set in the class's own row ([D116](DECISIONS.md#d116-classes-carry-their-own-health-and-speed)). The speed is below the enemy cap of 158, so the fastest foes can catch him; that is the intended price, and speed bonuses (passives, artifacts) are the answer. The cap is deliberately not made per class.

**Signature mechanic: Radiance.** Healing past full health becomes a golden **ward** that absorbs damage. Because his hits and Consecration heal a little, a fight at full health still builds the ward. It is shown as a gold ring or tint on the player; its size is capped by the class passive below.

### Damage spells (tagged `paladin`, offered as an opening pick)

| Spell | What it does | Forks (rank 5) |
|---|---|---|
| **Consecration** | An **aura that follows him**: foes inside take damage every ~0.5 s. He takes less damage for each foe inside it, up to a cap, which rewards being surrounded (this reading is ours; see the open question below) | **Hallowed Ground**: he regenerates while foes are in it. **Judged**: foes in it take extra damage from every source |
| **Oathblade** | An automatic sword sweep in a wide arc at the nearest foe; hits heal a little and build Radiance | **Sunwheel**: every third swing is a full 360° spin. **Dawnsplitter**: every third swing is a heavy single-target cut, good against elites |
| **Aegis Hurl** | He throws his shield; it bounces between nearby foes and returns. His only reach, so archers and Quillbacks (which stand off at 300) cannot ignore him | **Scattering Aegis**: more bounces. **Dazing Recall**: foes it hits are briefly stunned |
| **Divine Smite** | A bolt of holy light that always strikes the toughest foe in range | **Merciless Smite**: extra damage to wounded foes. **Searing Smite**: splashes the foes around its target |

### Actives

| Active | Key | What it does | Forks (rank 5) |
|---|---|---|---|
| **Charge** | Shift | A dash into the fight that shoves foes aside | **Bulldoze**: it damages them. **Zealous Gallop**: a longer speed boost afterwards |
| **Benediction** | Space | An instant, large heal; any overheal becomes ward | **Martyr's Light**: heals more, but costs health, paid back as a **damage over time** afterwards (rather than up front). **Cleansing Fire**: also burns the foes around him |
| **Greet the Dawn** | R, Rare | He raises his arms and stands still ~2.5 s taking reduced damage (**50% to start**), then a burst of sunlight damages everything near him and heals him per foe hit; best used in the middle of a crowd | **Zenith**: a bigger burst. **Eternal Noon**: leaves a large field of holy ground behind |

### Class passive

**Radiant Ward** (Paladin only, ceiling rank 5): the ward from overhealing can reach 10, 20, 30, 40 or 50% of maximum health. Forks: **Bastion** (the ward does not fade and is sturdier) and **Retribution** (foes that hit him while he is warded take holy damage).

### Open questions and risks

- **Consecration now follows him**, so "he takes less damage inside it" is always true and would be a flat bonus. Proposed: the reduction scales with the number of foes inside, so the aura pays off exactly where the class wants to be. **Hallowed Ground** and **Judged** read the same way (their effect needs foes inside). Not yet confirmed.
- **Greet the Dawn's 50%.** The designer doubts it will be enough late in the run. It is one number; measure it with the harness before changing it.
- **Ranged foes.** Charge and Aegis Hurl are the whole answer to archers and Quillbacks. If they are not enough, that is where the class will feel weak.
- **Too tanky.** If healing, ward and damage reduction stack well he could become unkillable and dull. The speed penalty and the short reach are the counterweights; the harness would show whether they hold.
- **Wording of shared passives.** *Arcane Power* and *Quick Cast* speak of spells ([More classes](#more-classes)); they would have to apply to the Paladin's abilities, probably with a reworded card.
- **Bot.** The headless bot kites, which is wrong for a melee class; measuring him needs a bot that stays in the crowd (the same "a bot is a floor" caution as D58).
- **Tags and the opening pick.** The Paladin's tagged opening spells (above) satisfy the "each class needs a damage spell" rule from [More classes](#more-classes).

---

## More classes

The tags and the class table exist ([D97](DECISIONS.md#d97-classes-and-tags)); the Ranger is drawn ([D101](DECISIONS.md#d101-the-ranger-is-drawn-and-is-a-class)) and finished with six spells ([D108](DECISIONS.md#d108-the-ranger-is-finished), [D109](DECISIONS.md#d109-spikes)); the Empty Class cannot be played. What it would take, found while tagging:
- **Ranger passives and artifacts.** The Ranger uses every shared passive and artifact. A Ranger-only passive (more reach for Charged Shot, say) or artifact has not been designed.
- **A first-pick pool.** The opening choice offers only damage spells (`DMGSP`) and the class's own tagged spells. A class with no damage spell tagged to it would be offered an empty first screen, so each class needs at least one.
- **Art and text per class.** The Elementalist and the Ranger are drawn (`drawChar` picks by class); a third class needs its own drawing (the Paladin's is sketched in [The Paladin](#the-paladin)), and the Empty Class still shows a question mark.
- **Fork text and artwork per class.** Forks follow their spell's tag, so a shared spell offers the same forks to every class.
- **Wording.** *Arcane Power* and *Quick Cast* speak of spells.
- **The dev panel and the documents** list every upgrade, whatever the class.

## Biomes

One grassy forest is the whole world. The terrain generates in chunks from a deterministic hash (`hr(i,j,k)`, cached in `OC`, collision circles in `HC`), so a biome is mostly a palette and a different scatter.

**Reached as a patchwork of large regions**, not chosen at the start and not concentric bands. Chosen at the start makes it a skin. Concentric bands sound tidy but fail in play: the player kites in whatever direction is safe, not steadily outward.

Take a coarse cell — `floor(x/4000)`, `floor(y/4000)` — and pick the biome from a hash of it. A region is about four screens across, so crossing one is an event that happens naturally over a long run.

**One property makes this much cheaper than it looks.** `OC` is keyed on `(i,j)` and the scatter is a pure function of `(i,j)`. If the biome is also a pure function of position, the scatter stays deterministic and the cache key does not change at all.

The boundary needs care: a straight line between grass and snow exposes the grid. Perturb the cell edge with the existing hash, blend the ground colour across ~300px, hard-switch the scatter.

| Biome | Ground | Scatter | Foes | Hazard |
|---|---|---|---|---|
| Thornfall Grove | as today | as today | as today | — |
| The Mire | dark green-brown | dense logs, short sight lines | slimes, hobgoblins up | bog patches that slow |
| The Ashlands | grey-black | no cover at all | wolves, orcs up | telegraphed ember eruptions |
| Hoarfrost | pale blue-white | sparse rock | everything slightly faster | slippery movement |

The bog slow is the gravity-well field code; the ember eruption is the boss's meteor telegraph. Both reuse, not new systems.

**Split it.** Phase one is palette, scatter and enemy weighting — visible immediately, no new mechanics. Phase two is the four hazards, each its own small system. Phase one alone would already change how the game looks over a long run.

---

## Immolation's burn cap

Only if the per-spell statistics and the per-minute breakdown (item 2) show Immolation's crowd share crowding out the other spells; against a single target it is already the weakest of three builds ([D44](DECISIONS.md#d44-immolation-is-a-crowd-tool-not-a-boss-tool)).

Cap each burn tick at a few multiples of the fireball's own hit damage, rather than cutting 4% to 2%, which only halves the effect and delays it. Nothing should be changed before the per-minute data exists.

## Warders on ordinary Impossible enemies

If Impossible ever needs more: give ordinary Impossible enemies a low chance of the Warder affix, which suppresses clear rate directly rather than adding bodies. Any lever that adds bodies is damped by the player's clear rate, which rises with the spawn rate ([D37](DECISIONS.md#d37-the-harness-forced-hard-and-four-entries-were-built-on-it)).

## Root shards that actually threaten a kiting player

The binding constraint is flight time, not survival ([D57](DECISIONS.md#d57-the-root-shards-draw-correctly-and-are-invisible-anyway), [D59](DECISIONS.md#d59-widening-the-smash-radius-would-deliver-more-shards-and-barely-more-threat)).

Untested options, in rough order of how much they change:

- **Faster again.** Done once: `shardSpd` went 300 to 400 ([D60](DECISIONS.md#d60-the-shards-were-too-slow-to-hit-anyone-and-400-is-the-whole-fix)). Anything past that is a second step, and D60 says why 400 was chosen.
- **Lead the target.** Aim where the player will be, not where they are. The Quillback deliberately does *not* do this ([D38](DECISIONS.md#d38-the-quillback-and-why-a-capped-enemy-needs-its-own-budget)), so giving it to the boss alone would make him feel distinctly smarter than the horde — which is arguably the point of a boss.
- **Spawn them clear of his body.** Still `e.r * 0.8`, inside his own silhouette. Pushing to 1.3 would let them read as leaving him.
- **A throw telegraph.** He has none; every other attack of his does.

Visibility is a separate axis from delivery and may not need solving if delivery improves — a shard that arrives is a shard you noticed.

## More shrines

The shrine system is a table (`SHR`) and one `shA` card, so a new kind is a row and an effect. All follow the same shape: a boon now, a curse for the run, and a refuse card.

- **Shrine of Haste:** +15% speed and casting; foes move 10% faster. Probably wants the 158 cap's interaction measured first, since enemy speed is capped and the curse would be absorbed on pinned tiers.
- **Shrine of Glass:** a large damage bonus; your maximum health is cut. Overlaps Crystal Edge, which may be reason enough not to.
- **Shrine of Plenty:** gems pay double; the horde spawns 20% faster. The cleanest trade, and a good first one to add.
- **Shrine of Ascension** is built ([D94](DECISIONS.md#d94-the-shrine-of-ascension)); see `SPELLS.md`.
- **A curse that eases.** A curse for the whole run is harsh late; one that fades after a boss kill or after N minutes would let shrines be offered more often.
- **A glossary entry for shrines**, now that there are three. The minimap carries no shrine name.
- **Twin Paths and Mirror Image** may need the restriction noted in `SPELLS.md` once a sweep is run.

## Timeline extras

Extras on the built timeline ([D70](DECISIONS.md#d70-the-end-screen-timeline)):

- Mark each rank of a spell, not only the first, as small ticks on the stem.
- Keep the timeline with the run record so the best-runs table can open any past run's story.

## A thorn patch under the player

*Not built. Recorded on request; no code for it exists.*

Bramblewrath would occasionally spawn a patch of thorns under the player that slows them for a while. It answers a measured weakness of the fight: a kiting player is almost never in contact, so the boss's close-range threats (the surge, the nova) are easy to stay out of; a slow takes away the one thing kiting relies on, speed, without adding damage.

Open questions before anyone builds it:

- **Where it lands.** *Under* the player is unavoidable unless it is telegraphed like the root surge (a growing circle for `BOSS.bloom`), in which case it is dodgeable and the slow only punishes standing still. Without a telegraph it is a tax you cannot play around.
- **How much slow.** Enemies are capped at 158 against the player's 170 (D5); a slow of 30-40% makes the boss catchable for a few seconds. Needs the D58 orbiting bot to measure how much contact damage it actually adds.
- **Interaction with Blink.** Blink is the escape; a patch that also roots would delete it, so slow only.
- **Whether the faster boss (D68) makes it unnecessary.** Try that first and see how kiting feels.
