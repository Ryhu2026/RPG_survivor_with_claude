# Spells and passives

What every power does now. Why it works that way is in [DECISIONS.md](DECISIONS.md); exact colours, formulas and code identifiers are in [REFERENCE.md](REFERENCE.md).

Every spell ranks up to 5, and rank 5 cuts its cooldown by 15%.

What rank 5 *does* depends on the spell. **All twenty-three spells fork**, and so do two passives, [Marked for Death](#passives) and [Radiant Ward](#passives): taking a fifth rank opens a choice of two paths, and the one you pick is permanent for that run.

Damage figures are per hit before your Arcane Power multiplier, which starts at 1.0 and multiplies by 1.2 with each rank of that passive.

The in-game cards carry a one-line summary only, so they stay clear of the hotkey badge. The numbers below are the full picture.

Run details, on the end screen, reports what each spell actually dealt in a run, with the path it took named beside it. It counts damage *applied* rather than dealt, so overkill does not flatter the spells that tick many small hits.

## Damage spells

Only these thirteen can appear as your opening choice — a run that started with a utility spell could kill nothing, earn no XP, and never be offered a second spell.

Seven of them cast on a cooldown: Fireball, Chain Lightning, Arcane Missile and Volley aim at the cursor, Arrow Rain lands on it, and Cloak and Dagger and Spikes need no aiming (Cloak and Dagger strikes whatever is nearest, Spikes scatter around you). Frost Cone is a permanent aura held toward the cursor, and Thorn Wreath orbits you with no aiming at all. The Paladin's four aim at nothing: Consecration is an aura around him, Oathblade swings at whatever is nearest, Aegis Hurl is thrown at the nearest foe and Divine Smite falls on the toughest.

### Fireball — Common
Forks at rank 5.

A comet that flies toward the cursor and explodes on impact: a forked flame tail along its line of travel, a banded core and a few sparkles. It was a plain red disc until the Arcane Missile's teal disc made the pair indistinguishable at speed — the shape, not the hue, is what separates them now, and the tail also shows which way a shot is heading.

| Rank | Damage | Projectiles | Blast radius |
|---|---|---|---|
| 1 | 18 | 1 | 55 |
| 2 | 22 | 2 | 62 |
| 3 | 26 | 2 | 69 |
| 4 | 30 | 3 | 76 |
| 5 | 34 | 3 | 83 |

Base cooldown 1.4s, 1.19s at rank 5. Rank 5 forks:

| Path | Effect |
|---|---|
| **Meteor Strike** | Each cast also drops four meteors around the cursor for 45 damage in a 95 radius, telegraphed by a ring before they land |
| **Immolation** | Every blast sets its targets alight for 4s, burning 4% of their *current* health every 0.5s |

Immolation scales with how tough the target is rather than with your damage: roughly a third of a full-health ogre, almost nothing on a slime. It cannot land a killing blow on its own.

### Chain Lightning — Common
Forks at rank 5. 

Strikes the enemy nearest your cursor, then leaps to further enemies within 170 units of the last one hit. It once carried a synthesised strike sound; that was dropped along with every other spell effect — [D19](DECISIONS.md#d19-no-sound-effects-on-anything-with-a-cast-timer).

| Rank | Damage | Chain jumps |
|---|---|---|
| 1 | 14 | 3 |
| 2 | 18 | 4 |
| 3 | 22 | 5 |
| 4 | 26 | 6 |
| 5 | 30 | 7 |

Base cooldown 1.0s, 0.85s at rank 5. It needs enemies clustered near the cursor and does nothing aimed at empty ground. Rank 5 forks:

| Path | Effect |
|---|---|
| **Overload** | Each enemy struck has a **25%** chance to be rooted in place for 0.2s |
| **Thunderhead** | A storm cloud forms over the densest crowd and strikes it every 0.55s for 5s, up to two clouds at once |

Overload is control at range; Thunderhead is sustained area damage that keeps working while you reposition.

### Frost Cone — Common
Forks at rank 5.

A permanent cone of frost held out toward your cursor, travelling with you. There is no cast and nothing to time: anything standing in it takes damage every 0.45s, and it cannot miss. Snow drifts outward through it, so the area it covers is readable at a glance even in a crowd.

| Rank | Damage per tick | Reach | DPS per enemy |
|---|---|---|---|
| 1 | 9.2 | 139 | ~20 |
| 2 | 11.4 | 153 | ~25 |
| 3 | 13.6 | 167 | ~30 |
| 4 | 15.8 | 181 | ~35 |
| 5 | 18.0 | 195 | ~40 |

The arc is 66°. It needs no clustering and never whiffs, which is the trade against Chain Lightning's higher ceiling. Quick Cast shortens the tick interval.

Rank 5 forks:

| Path | Effect |
|---|---|
| **Permafrost** | Foes caught in the cone are chilled to half speed for 1.2s |
| **Blizzard** | The cone opens into a full ring around you, hitting in every direction |

The base cone does not chill on its own — that lives in Permafrost, so the fork is a real decision. Blizzard trades the chill for all-round coverage.

### Thorn Wreath — Common
Forks at rank 5.

Leaves orbit you and shred anything they touch. No aiming required; each enemy can be hit once every 0.4s. It is the one spell that only pays out at close range, so both of its paths reward standing in the crowd.

| Rank | Damage | Leaves | Orbit radius |
|---|---|---|---|
| 1 | 9 | 3 | 74 |
| 2 | 12 | 4 | 78 |
| 3 | 15 | 5 | 82 |
| 4 | 18 | 6 | 86 |
| 5 | 21 | 7 | 90 |

Rank 5 forks:

| Path | Effect |
|---|---|
| 🌪️ **Thornburst** | A wider ring, flung outwards every tenth hit |
| 🌱 **Bramble Tithe** | Every thorn hit restores a little health |

**Thornburst** widens the resting ring by **30%** the moment it is taken (orbit radius 90 becomes 117 at rank 5), so foes are cut before they reach you. Every tenth hit then flings the ring outwards in a 0.55s sweep that always peaks at **207**, the same reach as before the widening, which is 1.77× the new resting radius rather than 2.3×. That ceiling is deliberate: the Quillback stands at 300, outside every aura. During the sweep the leaves are larger, their hit radius grows from 11 to 17, and the re-hit timer drops from 0.4s to 0.16s, so the pass connects with everything it crosses. The ring is not widened to Blizzard's 195: a ring that large thins seven leaves out so far that damage collapses ([D82](DECISIONS.md#d82-both-wreath-forks-now-answer-the-risk-of-standing-in-the-crowd)).

**Bramble Tithe** restores **0.3% of your maximum health** on every thorn hit that damages a foe, so it scales with Vitality. A hit on a foe that took no damage (a warded one) restores nothing, and healing stops at full health. It is credited on the end screen under Healing as *Bramble Tithe*. It replaces the earlier +20% XP bonus, and it is not a reason to stand still: against a crowd it repays roughly half to nine-tenths of the extra damage the wreath takes, never all of it.

### Volley — Common
Forks at rank 5. **Ranger only** ([D102](DECISIONS.md#d102-volley-the-rangers-first-spell)).

A fan of crossbow bolts loosed toward the cursor, whether or not anything stands there, as Fireball does. The fan is a fixed **30°** whatever the rank and the bolts are spread evenly across it, so more bolts means a denser fan, not a wider one. A bolt flies at 420 px/s for as far as an enemy arrow does (780 px), hits **one** foe and stops, and is also stopped by trees, rocks and logs. Several bolts may strike the same foe, so Volley is stronger up close than at range. The bolt is drawn small and shaped: a pale shaft, a steel tip, green fletching and no trail, no glow and no particles, solid so that it is never mistaken for a Quillback's brown arrow. The Ranger's crossbow recoils on each volley, the string goes slack, and he reloads before the next; there is no other effect on firing or landing, and no sound.

| Rank | Damage per bolt | Bolts |
|---|---|---|
| 1 | 18 | 3 |
| 2 | 21 | 3 |
| 3 | 24 | 4 |
| 4 | 27 | 4 |
| 5 | 30 | 5 |

Base cooldown 1.6s, 1.36s at rank 5. Arcane Power, Quick Cast and crits apply to every bolt (each bolt rolls its own crit), and an Echo of the Caster image fires its own volley. Rank 5 forks:

| Path | Effect |
|---|---|
| **Barrage** | Eight bolts a volley instead of five, at the same damage each |
| **Impale** | Each bolt passes through two foes and stops in the third, for full damage on all three; scenery still stops it |

Barrage widens the damage across the fan; Impale reaches into a crowd, hitting up to three foes per bolt along a line. Both paths are credited to Volley in the run details, with the path named beside it. Its card text reads "Fires a fan of bolts toward your cursor" at rank 1. Its rank 5 name, *Iron Hail*, is never shown, because it forks (every spell's second name is used only by a spell that does not).

### Arrow Rain — Common
Forks at rank 5. **Ranger only** ([D105](DECISIONS.md#d105-arrow-rain)).

A volley of arrows called down on the cursor, the Ranger's counterpart to Fireball's meteors. A ring on the ground warns of it for **0.7s**; then shafts drop out of the sky into the circle and every foe inside takes the damage once, and a few arrows stay standing in the ground for a moment. It is physical: no blast, no glow, a puff of dust. It opens with two volleys and rank 5 adds a third, each landing 0.22s after the last, the first exactly on the cursor and the others up to 90 px from it, so a foe in the overlap takes several.

| Rank | Damage per volley | Volleys | Radius |
|---|---|---|---|
| 1 | 33 | 2 | 76 |
| 2 | 44 | 2 | 82 |
| 3 | 55 | 2 | 88 |
| 4 | 66 | 2 | 94 |
| 5 | 77 | 3 | 100 |

Base cooldown 2.8s, 2.38s at rank 5. Rank 5 forks (its rank 5 name, *Arrow Storm*, is never shown because the spell forks):

| Path | Effect |
|---|---|
| 🐌 **Hobble** | Everything a volley hits is slowed to 45% of its speed for 2.5s |
| 🩸 **Barbed Rain** | A foe a volley hits bleeds for 5s, losing 4% of its *current* health every 0.5s |

Barbed Rain is Immolation's bleed: it scales with how tough the target is, cannot crit, cannot land a killing blow on its own, is refreshed rather than stacked by a second volley, and is credited to Arrow Rain. Bramblewrath does not bleed and, with Ironhide elites, is not slowed. Every volley still deals its damage to them.

### Cloak and Dagger — Common
Forks at rank 5. **Ranger only** ([D106](DECISIONS.md#d106-cloak-and-dagger)).

A cloak of blades: each cast throws daggers from under the cloak, one at each of the nearest foes within **230 px**, nearest first. If there are fewer foes than daggers, the nearest takes the extra ones. A dagger lands the instant it is thrown and is drawn flying for a fraction of a second. If no foe is within reach it does not cast and **does not spend its cooldown**, so it strikes the moment one steps in. That makes it the close-range, protective spell: it kills what gets near, and it gets nothing from foes kept at a distance.

| Rank | Damage per dagger | Daggers |
|---|---|---|
| 1 | 24 | 3 |
| 2 | 29 | 3 |
| 3 | 34 | 4 |
| 4 | 39 | 4 |
| 5 | 44 | 5 |

Base cooldown 1.8s, 1.53s at rank 5. Rank 5 forks (its rank 5 name, *Dance of Blades*, is never shown because the spell forks):

| Path | Effect |
|---|---|
| 🩹 **Lifetaker** | A dagger that deals the **killing blow** heals **1.5% of your maximum health**. A dagger that does not kill heals nothing |
| 🏃 **Fleetfoot** | Every foe struck adds **4%** to your movement speed, up to **+50%**. All of it is lost 4s after the last strike |

Both paths are credited to Cloak and Dagger in the run details; the healing shows under the spell's name in the healing column. Fleetfoot speeds only walking: Retreat's dash is not changed.

### Spikes — Common
Forks at rank 5. **Ranger only** ([D109](DECISIONS.md#d109-spikes)). Can be the opening pick.

The Ranger's trap: no aiming, no key. Each cast **scatters spikes on the ground around you** in every direction, at random distances from 30 px out to a ring edge of **115 px** (ranks 1 and 2) or **150 px** (ranks 3 to 5). A spike is a small cluster of thin slate-grey needles with a white glint at the tip, thrown in a short arc; it **arms 0.15s after it lands**, lasts **5s whether or not anything crosses it**, and is not used up by a crossing. Every foe whose body touches a spike takes its damage, and **each spike hurts a given foe at most once every 0.75s**, so a foe standing on one is hit about once a second and a foe that walks across a field of them is hit by each. Spikes do not hurt you, and they are not Retreat's wooden spikes (Dangerous path): those are laid behind a dash and are brown.

| Rank | Damage per spike | Spikes per cast |
|---|---|---|
| 1 | 14 | 4 |
| 2 | 19 | 4 |
| 3 | 21 | 6 |
| 4 | 25 | 6 |
| 5 | 28 | 6 |

Base cooldown 1.8s, 1.53s at rank 5. The damage follows your damage passives and can crit. Rank 5 forks (its rank 5 name, *Caltrops*, is never shown because the spell forks):

| Path | Effect |
|---|---|
| ☠️ **Death from Below** | A foe a spike hurts also **bleeds** for **3s**, losing **2.5% of its current health** every 0.5s (it cannot crit). A new bite restarts the 3s. Bosses do not bleed |
| 🦴 **Broken Feet** | A foe a spike hurts is **slowed to 45% speed for 1s**. Ironhide elites and bosses are not slowed |

Spike hits and the bleed are both credited to **Spikes** in the run details. The bleed ring on a foe is the same red ring Barbed Rain draws.

### Consecration — Common
Forks at rank 5. **Paladin only** ([D123](DECISIONS.md#d123-the-paladin-is-playable)). Can be the opening pick.

Holy ground that **follows the Paladin**: a soft gold circle with turning marks at its edge, centred on him wherever he walks. Every foe whose body is inside takes the damage every **0.5s** (Quick Cast shortens the tick, as it does Frost Cone's). It also protects him: he takes **3% less damage for every foe inside it**, up to **30%** (ten foes), on top of Armor. With no foe inside it does nothing for him, so it pays exactly where the class wants to stand.

| Rank | Radius | Damage per tick |
|---|---|---|
| 1 | 101 px | 7.5 |
| 2 | 107 px | 10 |
| 3 | 113 px | 12.5 |
| 4 | 119 px | 15 |
| 5 | 125 px | 17.5 |

The damage follows your damage passives and can crit; the reduction is counted in the run statistics as *Turned by Consecration and the Dawn*. Rank 5 forks:

| Path | Effect |
|---|---|
| 🕊️ **Hallowed Ground** | Each tick heals him **0.25 health for every foe it hurt**, counting at most 8 (2 health a tick). Past full health it becomes ward |
| ⚖️ **Judged** | A foe the tick touches takes **20% more damage from every source** for 0.6s, so it stays marked while it stays inside |

### Oathblade — Common
Forks at rank 5. **Paladin only** ([D123](DECISIONS.md#d123-the-paladin-is-playable)). Can be the opening pick.

The Paladin's sword. When a foe is in reach, he sweeps an arc of **108°** (54° either side) toward the nearest one, and every foe in the arc takes the damage. Each swing **heals him 0.5 health per foe struck**, counting at most 6; past full health it becomes ward. A foe counts as in reach when the **edge of its body** is, the same test the hit uses, so he never swings at air. With nobody in reach he does not swing, and the next swing comes the moment someone steps in. Base cooldown **1s**, 0.85s at rank 5.

| Rank | Damage | Reach |
|---|---|---|
| 1 | 26 | 94 px |
| 2 | 32 | 100 px |
| 3 | 38 | 106 px |
| 4 | 44 | 112 px |
| 5 | 50 | 118 px |

Rank 5 forks; both change **every third swing**:

| Path | Effect |
|---|---|
| ☀️ **Sunwheel** | The third swing is a **full circle**, 20% farther |
| 🗡️ **Dawnsplitter** | The third swing is **one heavy cut** on the nearest foe for **3×** the damage, **4.5×** against an elite |

### Aegis Hurl — Common
Forks at rank 5. **Paladin only** ([D123](DECISIONS.md#d123-the-paladin-is-playable)). Can be the opening pick.

His only reach. The Paladin throws his shield at the **nearest foe within 420 px**; it flies at 560 px/s, strikes, turns to the **nearest foe it has not struck within 230 px**, and so on until it has struck its number of foes or finds nobody, then flies back to him. It is not stopped by scenery. This is what lets a melee class answer Quillbacks and archers that stand off at 300. Base cooldown **2.4s**, 2.04s at rank 5; a second shield can be in flight while the first returns.

| Rank | Damage per strike | Foes struck |
|---|---|---|
| 1 | 29 | 3 |
| 2 | 36 | 3 |
| 3 | 43 | 4 |
| 4 | 50 | 4 |
| 5 | 57 | 5 |

Rank 5 forks:

| Path | Effect |
|---|---|
| 💠 **Scattering Aegis** | The shield strikes **three more foes** (8 at rank 5) |
| 💫 **Dazing Recall** | Every foe it strikes is **stunned for 0.6s**. Ironhide elites and bosses are not |

### Divine Smite — Common
Forks at rank 5. **Paladin only** ([D123](DECISIONS.md#d123-the-paladin-is-playable)). Can be the opening pick.

A column of light falls on the foe with the **most health within 480 px**: the Paladin's answer to the one big thing in the crowd, as Arcane Missile is the Elementalist's. It cannot miss. Base cooldown **2s**, 1.7s at rank 5.

| Rank | Damage |
|---|---|
| 1 | 41 |
| 2 | 50 |
| 3 | 59 |
| 4 | 68 |
| 5 | 77 |

Rank 5 forks:

| Path | Effect |
|---|---|
| 🩸 **Merciless Smite** | **1.6×** the damage to a foe below **75%** of its health |
| 🔥 **Searing Smite** | Every other foe within **80 px** of the target takes **half** the damage |

## Active abilities

Triggered by the player. These stay as individual icons on the skill bar with their cooldown shading visible, and small pips under the character light up when one is ready.

Second Heart borrows those pips even though nothing triggers it. It is the one artifact whose state cannot be read from the skill bar — the slot looks identical whether the life is still there or was spent ten minutes ago — so it gets a heart-shaped pip, lit while held and hollow once used, and its slot now reads "spent". It is **not** an active and stays in the Artifacts group; see [D41](DECISIONS.md#d41-second-heart-shows-whether-it-is-still-there).

Blink (or Retreat or Charge, which share its key), Mirror Image (or Charged Shot or Benediction, which share its key), Rapid Fire (or Greet the Dawn, which shares its key), Soul Harvest and Eviscerate are rebindable from the **Key bindings** menu on the title and pause screens, where **each row names only the ability your chosen class has on that key**: a Paladin reads *Charge*, *Benediction* and *Greet the Dawn*, a Ranger *Retreat*, *Charged Shot* and *Rapid Fire*, an Elementalist *Blink*, *Mirror Image* and a dimmed *Unused* for `R`, which he can still rebind for the classes that use it ([D126](DECISIONS.md#d126-the-key-bindings-menu-names-your-own-class-abilities)). Defaults are `Shift`, `Space`, `R`, `E` and `Q`; the two artifacts only appear once you hold a charge.

### Arcane Shield — Uncommon
Forks at rank 5.

Absorbs one hit entirely, then recharges. No key needed; it blocks automatically while up, and shows as a gold ring around the player, 50 px out, clear of the Ranger's Charged Shot ring.

| Rank | Recharge |
|---|---|
| 1 | 30s |
| 2 | 25s |
| 3 | 20s |
| 4 | 15s |
| 5 | 10s |

Rank 5 forks on what happens when the shield goes:

| Path | Effect |
|---|---|
| ☀️ **Aegis Nova** | The break takes **30% of maximum health** from every foe within 150, or 40 × spell damage if that is more. The boss takes a flat 1.2% |
| 🌊 **Bulwark** | The break deals no damage but **hurls every foe within 185 outward**, clearing the ground around you for about a third of a second |

Bulwark reaches further than Nova and is the only way to buy space rather than trade for it. Ironhide elites shrug off the push, as they do every other pull.

**Nova scales with what it hits, and that is the whole point of it.** It used to deal a flat 40 × spell damage, which was 83 against a troll holding 3,250 health by minute 20 — 2.6% of one enemy, from a permanent rank-5 choice. Measured across whole runs it accounted for **1% of all damage dealt**. A share of maximum health instead means it is worth the same at minute 5 and minute 30:

| at 20:00 | max health | before | now |
|---|---|---|---|
| Goblin | 75 | 83 | 83 — the flat floor still kills it outright |
| Orc | 594 | 83 | 178 |
| Troll | 3,250 | 83 | **975** |
| Bramblewrath | 237,500 | 83 | 2,850 |

The old flat number is kept as a floor so the change is never a nerf against weak enemies, and the boss is capped so a ten-second cycle cannot out-damage a whole build. See [D50](DECISIONS.md#d50-aegis-nova-scaled-with-nothing).

### Blink — Uncommon
Default `Shift`. Forks at rank 5. **Elementalist only** ([D103](DECISIONS.md#d103-volley-tightened-no-trail-a-stake-for-impale-blink-is-the-elementalists)).

A short teleport toward the cursor with a 3s cooldown at every rank, plus a brief moment of invulnerability on arrival. Collides with obstacles, so it will not put you inside a tree. **Neither path deals damage** — it is a mobility tool, and a damage rider on it was both weak and the wrong shape; see [D52](DECISIONS.md#d52-blink-forks-on-mobility-because-that-is-what-it-is).

| Rank | Distance |
|---|---|
| 1 | 140 |
| 2 | 190 |
| 3 | 240 |
| 4 | 290 |
| 5 | 340 |

Rank 5 forks on what the teleport buys you:

| Path | Effect |
|---|---|
| 🌫️ **Phase Walk** | You arrive invulnerable for **1s** instead of 0.3s |
| 🕸️ **Riftlock** | Everything within **150** of where you left is **held in place for 0.2s** |

Phase Walk answers blinking blindly into something worse: a second is long enough to read the field and move again. Riftlock answers being followed — a held enemy cannot move *or* touch you, so it breaks contact rather than just adding distance. Ironhide elites and Bramblewrath shrug the hold off, as they do every other control effect.

Measured on Hard against the same build without the spell:

| | survived at 12:00 | at 20:00 |
|---|---|---|
| No Blink | 33s | 27s |
| Phase Walk | 47s | 46s |
| Riftlock | 49s | 39s |

0.2s sounds like nothing and is not: a held enemy stops dealing contact damage, which is what actually kills you.

### Retreat — Uncommon
Default `Shift`, the key Blink uses, so a player who switches class keeps the same binding scheme. Forks at rank 5. **Ranger only** ([D104](DECISIONS.md#d104-retreat-the-rangers-step-back)). A utility spell, so it is never the opening pick.

The Ranger's mobility: a quick hop **directly away from the cursor**, which is the way a kiting archer wants to go. It is a fast dash of 0.15s, not a teleport, so it passes through foes but stops at trees, rocks and logs. The Ranger is untouchable for the dash and **0.3s** after it, as Blink is on arrival, and the character is drawn translucent while it lasts. The cooldown is **3s** at every rank, Blink's. Each rank adds 50, and the whole range is Blink's plus 10, a small allowance for the single direction. **The spell itself deals no damage.**

| Rank | Distance |
|---|---|
| 1 | 150 |
| 2 | 200 |
| 3 | 250 |
| 4 | 300 |
| 5 | 350 |

Rank 5 forks on what the step leaves behind (its rank 5 name, *Lightstep*, is never shown because the spell forks):

| Path | Effect |
|---|---|
| 🥷 **Vanishing step** | Every foe on screen loses you and wanders off for **0.5s** |
| 🪤 **Dangerous path** | The ground you crossed is strewn with spikes for **3s**, each hurting a foe for **15** |

**Vanishing step.** Every foe on the screen when you step drops what it is doing and drifts in a random direction at **half speed** for half a second, marked with a small *?*. A foe that has lost you also deals no contact damage. Arrows and spit already loosed fly on regardless. Ironhide elites and Bramblewrath are not affected, as with every other control effect. The Ranger is drawn translucent and desaturated while it lasts.

**Dangerous path.** A spike every **24 px** along the dash, the same spacing as a Scorcher's trail, so about fifteen at rank 5. A spike lasts **3s** and hurts any foe whose body touches it for **15 times Arcane Power**, which can crit and is boosted by Crystal Edge like any other hit. A foe takes at most one spike hit every **0.4s**, the tick the Scorcher's trail uses, however many spikes it stands on. Spikes hurt foes only. The damage is counted in the run statistics under **Retreat**, with the path named beside it. This is a damage rider on a mobility spell, which [D52](DECISIONS.md#d52-blink-forks-on-mobility-because-that-is-what-it-is) rejected for Blink; it is tried here on purpose, and D104 records what would make it wrong.

### Charged Shot — Uncommon
Default `Space`, the key Mirror Image uses. Forks at rank 5. **Ranger only** ([D107](DECISIONS.md#d107-charged-shot)). Never the opening pick, because nothing happens until the player holds the key.

**Hold to charge, release to loose.** A ring fills around the Ranger and the crossbow draws back; he walks at **65%** speed while charging. Let go and a heavy bolt flies toward the cursor. How much it did depends on how full the ring was, from a tap (counted as 12%) to full (1.3s):

| Charge | Damage | Reach | Foes pierced |
|---|---|---|---|
| a tap | 38% of full | 349 px | 2 |
| half | 65% | 630 px | 4 |
| full | 100% | 1000 px | 6 |

Damage is full damage times (0.3 + 0.7 times the charge), reach is 260 + 740 times the charge, and foes pierced is 2 + four times the charge, rounded ([D131](DECISIONS.md#d131-charged-shot-pierces-more-and-from-rank-3-is-two-bolts)). Holding past full gives nothing more. The bolt is stopped by trees, rocks and logs. It is **wide**: a foe is struck when its edge comes within **21 px** of the bolt's line, so a shot does not have to be exact to hit a pack (D112, D117). The cooldown starts when it is loosed: **1.0s**, 0.85s at rank 5, shortened by Quick Cast, and the key does nothing while it runs.

| Rank | Bolts | Full-charge damage per bolt | If every bolt lands |
|---|---|---|---|
| 1 | 1 | 170 | 170 |
| 2 | 1 | 220 | 220 |
| 3 | **2** | 202.5 (75% of 270) | 405 |
| 4 | 2 | 240 (75% of 320) | 480 |
| 5 | 2 | 277.5 (75% of 370) | 555 |

**From rank 3 the shot is two bolts**, flying side by side **12 px either side of the aim line**, each carrying **75%** of one bolt's damage and each piercing the numbers above on its own, so a pack in the line takes up to twice the hits. A foe wide enough to touch both (a troll, an ogre) takes both. Against one big target the pair is worth **1.5×** a single bolt; in a crowd it is worth far more. A perfect Dead Eye release makes **both** bolts critical.

Rank 5 forks (its rank 5 name, *Dead Shot*, is never shown because the spell forks):

| Path | Effect |
|---|---|
| ⏱️ **Quickdraw** | Full charge takes **0.9s** instead of 1.3s |
| 👁️ **Dead Eye** | The last 0.2s of the charge is marked in green on the ring. Release from **0.2s before full to 0.1s after it** and the shot is *perfect*: a **critical hit** on every foe it strikes, whether or not critical hits have been unlocked |

A perfect shot is exactly a critical hit: **x1.5**, counted in the critical-hit statistics, boosted by Crystal Edge, and it does not stack with a normal critical hit, so with crits unlocked it still crits once. Releasing earlier than the window is a shot at less than full, and holding longer than the window is a full shot with no crit. Each path is credited to Charged Shot in the run details.

### Rapid Fire — Rare
Default `R`. Forks at rank 5. **Ranger only** ([D111](DECISIONS.md#d111-rapid-fire)). Never the opening pick: it is on a 39 second cooldown at rank 1 and the player must press the key.

The Ranger's burst. Press the key and the crossbow looses a long stream of bolts at the cursor for **2 seconds**; the cursor is followed, not fixed at the moment you press, and each bolt leaves with up to **5°** of random spread either side. The bolts are Volley's bolts (solid, no glow or trail, stopped by trees, rocks and logs, one foe each), counted under their own name. You can keep moving but at **65% speed** until the burst ends, and you cannot fire again while it runs. It is ready the moment you take it, and the cooldown **starts when you press the key**.

| Rank | Bolts | Damage per bolt | If every bolt lands | Cooldown |
|---|---|---|---|---|
| 1 | 40 | 40 | 1,600 | 39s |
| 2 | 44 | 45 | 1,980 | 36s |
| 3 | 48 | 50 | 2,400 | 33s |
| 4 | 52 | 55 | 2,860 | 30s |
| 5 | 56 | 60 | 3,360 | 27s |

The cooldown has no rank 5 reduction of its own; cooldown-reduction passives apply. Damage passives and critical hits apply to every bolt. Rank 5 forks (its rank 5 name, *Storm of Steel*, is never shown because the spell forks):

| Path | Effect |
|---|---|
| 🔀 **Dancing Bolts** | A bolt that hits a foe turns on the **nearest foe it has not hit within 160 px**, up to **twice**, each bounce for **70%** of the damage before it. A bolt with nothing near it ends there |
| 🕳️ **Hollow Points** | A bolt passes through a **second foe**, and loses **25%** of its damage with each foe it hits |

The skill bar shows a ready pip and the key, like every other active.

### Charge — Uncommon
Default `Shift`, the key Blink and Retreat use. Forks at rank 5. **Paladin only** ([D123](DECISIONS.md#d123-the-paladin-is-playable)). Never the opening pick.

A dash **toward the cursor**, into the fight rather than out of it. It takes **0.22s**, stops at trees, rocks and logs, and he is untouchable for the dash and 0.15s after. Every foe within 26 px of his body as he passes is **shoved aside**, to the side of his path it was already on (not the boss, not an Ironhide elite). Afterwards he is **20% faster for 1s**. **At rank 5 every ordinary slime he shoves is killed outright**, however much health it has grown to; elite slimes and every other foe are only shoved. He cannot charge while he is greeting the dawn. **The ability itself deals no damage.**

| Rank | Distance | Cooldown |
|---|---|---|
| 1 | 175 px | 6.5s |
| 2 | 200 px | 6s |
| 3 | 225 px | 5.5s |
| 4 | 250 px | 5s |
| 5 | 275 px | 4.5s |

Quick Cast shortens the cooldown. Rank 5 forks:

| Path | Effect |
|---|---|
| 🐂 **Bulldoze** | Every foe he shoves takes **40** damage |
| 🏇 **Zealous Gallop** | Afterwards he is **40% faster for 3s** instead |

### Benediction — Uncommon
Default `Space`, the key Mirror Image and Charged Shot use. Forks at rank 5. **Paladin only** ([D123](DECISIONS.md#d123-the-paladin-is-playable)). Never the opening pick.

An instant heal. Whatever would take him past full health becomes **ward** (see [Radiance](#radiance-the-paladins-ward)), so it is never wasted.

| Rank | Heals | Cooldown |
|---|---|---|
| 1 | 40 | 38s |
| 2 | 50 | 36s |
| 3 | 60 | 34s |
| 4 | 70 | 32s |
| 5 | 80 | 30s |

The cooldown starts when it is pressed; Quick Cast shortens it. Rank 5 forks:

| Path | Effect |
|---|---|
| 🕯️ **Martyr's Light** | Heals **1.6×** as much, then costs **30% of what it healed** over the next **5s**, as a damage over time. It never takes him below 1 health and the ward does not pay it |
| 🔥 **Cleansing Fire** | Every foe within **150 px** also takes **25% of his maximum health** as damage (35 at the starting 140; each Vitality adds 6.25). It never crits, and Arcane Power does not apply, since the damage already grows with his health |

### Greet the Dawn — Rare
Default `R`, the key Rapid Fire uses. Forks at rank 5. **Paladin only** ([D123](DECISIONS.md#d123-the-paladin-is-playable)). Never the opening pick.

He plants his sword and **raises both arms**, and a sun rises over him for **2.5s**. While it rises he **cannot move** and takes **75% less damage**; a ring grows out to show how far the light will reach. Then sunlight strikes **every foe within reach** and heals him **3 health for each foe it struck**, counting at most 20. It is best used in the middle of a crowd. His automatic spells keep working throughout. The cooldown starts when it is pressed.

| Rank | Reach | Damage | Cooldown |
|---|---|---|---|
| 1 | 220 px | 120.75 | 42s |
| 2 | 230 px | 149.5 | 39s |
| 3 | 240 px | 178.25 | 36s |
| 4 | 250 px | 207 | 33s |
| 5 | 260 px | 235.75 | 30s |

The reduction was 50% at first and was raised to 75% after the first playtest, because the crowd almost always reaches him while he stands ([D125](DECISIONS.md#d125-greet-the-dawn-takes-75-less-damage)). The damage is 15% above its first figures (105 to 205) since the first playtest ([D127](DECISIONS.md#d127-greet-the-dawn-15-more-damage-cloak-and-dagger-1-more-per-rank)). Rank 5 forks:

| Path | Effect |
|---|---|
| 🌞 **Zenith** | The light reaches **1.35×** as far and deals **1.5×** the damage |
| ⛪ **Eternal Noon** | A field of holy ground **170 px** across stays where he stood for **6s**, hurting every foe inside for **8 + 2 per rank** every 0.5s |

### Mirror Image — Rare
Default `Space`. Forks at rank 5.

Summons a decoy that enemies chase instead of you when it is meaningfully closer to them, and that fires at nearby enemies for 45% of your Fireball damage until rank 5 changes what it is.

| Rank | Duration | Decoy health | Cooldown |
|---|---|---|---|
| 1 | 6s | 40 | 16s |
| 2 | 7s | 50 | 14s |
| 3 | 8s | 60 | 12s |
| 4 | 9s | 70 | 10s |
| 5 | 10s | 80 | 8s |

Rank 5 forks on what the images are:

| Path | Effect |
|---|---|
| 👥 **Twin Phantoms** | **Two** images, each casting your spells at **20%** of your power |
| 🪞 **Echo of the Caster** | **One** image, casting your spells at **50%**. The card says only "Mirrors caster spells"; the image count and the 50% live here |

An image on either path casts whatever you cast, the moment you cast it — Fireball, Chain Lightning, Gravity Well, Arcane Missile — from where it stands, aimed at whatever is nearest **to it** rather than at your cursor. Your forks carry over, so an echo of an Immolation build sets fires of its own. Below rank 5 an image keeps its old weak bolt.

So the choice is two bodies covering two places against one body hitting harder from one. Measured on Hard against the same build without the spell, both land within 2% of each other on damage:

| | damage/sec at 12:00 | survived | at 20:00 | survived |
|---|---|---|---|---|
| No Mirror Image | 2,210 | 40s | 2,761 | 27s |
| Twin Phantoms | 2,840 | 60s | 3,310 | 41s |
| Echo of the Caster | 2,789 | 69s | 3,387 | 46s |

A literal full-power copy was tried first and was not a choice at all — see [D51](DECISIONS.md#d51-mirror-image-forks-and-a-literal-copy-was-not-a-choice).

**An image's damage is credited to Mirror Image**, not to the spell it copied. This matters for reading the end-of-run panel: because the image calls the same `cast()` the player does, its damage was originally tagged with the spell's own name and disappeared into the Fireball, Chain Lightning, Gravity Well and Arcane Missile rows. The fork's whole contribution showed as a few dozen points of leftover rank-4 bolt, and the four spells it fed were each reading high. A Gravity Well carries the tag with it, since it keeps dealing damage long after the cast that made it. See [D54](DECISIONS.md#d54-mirror-images-damage-was-being-credited-to-four-other-spells).

### Gravity Well — Uncommon
Forks at rank 5.

Drops a well at your cursor every 4s. On its own it only slows — it deals no damage, which is why it is excluded from the opening choice.

**How it looks.** A pool that darkens toward a black core, a dashed edge marking how far it reaches, rings and light streaks that fall straight in, and a violet halo round a rim-lit void. **Nothing rotates**: rings and streaks move along `r = R(1 − p²)`, slow at the rim and snapping inward near the centre, and the streaks stretch as they speed up. The **Event Horizon** path is the same well with more of everything: five rings against four, 36 streaks against 22, falling sparks, a larger core with a hot white-violet rim, and a faint dashed ring at 42% of the radius, which is where its pull is at full strength. The Crush path and the plain well share the base look. See [D81](DECISIONS.md#d81-the-well-falls-inward-it-does-not-turn).

| Rank | Radius | Slow | Duration |
|---|---|---|---|
| 1 | 108 | 37% | 3.5s |
| 2 | 126 | 46% | 4.0s |
| 3 | 144 | 55% | 4.5s |
| 4 | 162 | 64% | 5.0s |
| 5 | 180 | 70% | 5.5s |

Rank 5 forks:

| Path | Effect |
|---|---|
| **Event Horizon** | The well hauls everything caught steadily into its centre |
| **Crush** | The well grinds down what it holds, dealing 20 damage every 0.5s at rank 5 |

Event Horizon is a setup tool: it bunches a crowd into one spot for Chain Lightning, Meteor Strike or the Frost ring. The pull is full strength within the visible dark core (42% of the radius) and 16% beyond it. Crush makes the well a damage source in its own right but leaves foes where they stand.

### Arcane Missile — Common
Forks at rank 5.

Fires a homing missile every 1.3s at the **sturdiest** enemy within 640 units, not the nearest. It steers onto its target in flight and re-acquires if that target dies, so it rarely wastes a shot. The one spell that reliably answers an elite while everything else is busy with the crowd.

| Rank | Damage |
|---|---|
| 1 | 22 |
| 2 | 28 |
| 3 | 34 |
| 4 | 40 |
| 5 | 46 |

Rank 5 forks:

| Path | Effect |
|---|---|
| 💫💫💫 **Barrage** | Three missiles per cast, each sent at a different one of the three sturdiest foes |
| ☄️ **Lance** | The missile becomes an instant **beam** that strikes **every** enemy in its line, however many, for **80%** of the missile's damage (37 at rank 5, against 46) |

Barrage's icon is the Arcane Missile's own, three times, so the fork reads as three missiles; Lance's is a comet, not a bow ([D66](DECISIONS.md#d66-barrage-is-three-missiles-lance-is-a-comet)). Barrage is the answer to several elites at once; Lance to a line of foes stacked behind a tank, or a whole column. The beam is aimed as the missile was, at the sturdiest foe within 640 units, and runs on past it for **800 px**; it hits anything whose edge is within **14 px** of the line (so a foe the line only grazes is struck), each foe once per cast, and it cannot miss or be dodged. It is no longer something you can watch travel, so unlike the missile it does not arrive late. Each foe takes 80% rather than the missile's full damage, which is what a beam that never stops at the first foe costs ([D91](DECISIONS.md#d91-lance-becomes-a-beam)).

## Passives

Five passives have a ceiling, and **none of them is offered once it is reached**: Regeneration at rank 5, Marked for Death at rank 5, Radiant Ward at rank 5, Armor at rank 12, Quick Cast at rank 12. Arcane Power, Swift Boots, Gem Magnet and Vitality compound without limit and are always available. The cut-offs are computed from the ceilings themselves, so retuning `ARMCAP` or the cooldown floor cannot leave a card in the pool that does nothing — [D46](DECISIONS.md#d46-a-passive-at-its-ceiling-was-still-being-offered).

The skill bar flyout reports the **running total** a passive has reached, not what one more rank would add — two ranks of Swift Boots read as +16.6%, not +8%.

| Passive | Rarity | Effect per rank | Stacking |
|---|---|---|---|
| Arcane Power | Uncommon | ×1.2 spell damage | Compounding |
| Quick Cast | Uncommon | ×0.9 spell cooldowns | Compounding, floored at ×0.3 — rank 12 |
| Swift Boots | Common | ×1.08 move speed | Compounding |
| Gem Magnet | Common | +40% pickup radius | Additive |
| Vitality | Common | +25 max health, heals 25 | Additive |
| Regeneration | Common | +0.4 health per second | Additive, caps at rank 5 (2 health a second); at rank 5 you are **planted** |
| Armor | Common | Turns 5% of each hit | Additive, ceiling 60% at rank 12 |
| Marked for Death | Uncommon | The first hit on a foe also deals 1% of its max health | Additive, caps at rank 5, then two paths. **Ranger only** |
| Radiant Ward | Uncommon | The ward can hold 10% more of max health | Additive, caps at rank 5, then two paths. **Paladin only** |

**Quick Cast reaches every spell**, including the two with no cast timer: it shortens Frost Cone's damage tick and speeds Thorn Wreath's orbit. It cannot take a cooldown below 30% of its base, which rank 12 reaches exactly; it is not offered after that.

**Regeneration** pauses for 3 seconds after you take a hit. **Rank 5 plants you** ([D140](DECISIONS.md#d140-regeneration-is-04-a-rank-and-rank-5-plants-you)): once you have gone **1 second** without moving (no movement key held, and not in the middle of a dash such as Blink, Retreat or Charge), it heals **twice as fast, 4 health a second**, until you move again. Aiming and casting do not break it. While you wait, a green ring fills on the ground under your feet; once planted, a green cross rises from you for every health point it heals. It replaces the +15 maximum health rank 5 used to give. The Paladin's own regeneration is separate and unchanged.

**Marked for Death** ([D113](DECISIONS.md#d113-marked-for-death)) is the Ranger's passive, offered to no other class. The **first time a foe is damaged by you**, it takes a second hit worth **1%, 2%, 3%, 4% or 5% of its max health** at ranks 1 to 5. The bonus is a separate hit: it never crits, Arcane Power does not multiply it, it is skipped if the first hit already killed the foe, and **Bramblewrath is immune**. It is counted in the run statistics under **Marked for Death**. At rank 5 it stops being offered and the next pick opens two paths, as a spell does:

| Path | Effect |
|---|---|
| Elite Slayer 👑 | Marked for Death is doubled against elites |
| Decimate the Horde 🪓 | Marked for Death is doubled against ordinary foes, every foe that is not an elite |

Twin Paths can add the other path, after which every foe takes double.

### Radiance, the Paladin's ward

The Paladin **regenerates 1 health a second** from the start, and unlike Regeneration it does not pause after a hit. That and the healing from his own abilities (Oathblade, Hallowed Ground, Benediction, Greet the Dawn) that would take him **past full health becomes a golden ward**, drawn as a gold ring around him and a thin gold bar under his health. The ward takes damage **before his health**, after Armor and Consecration's reduction; a hit it absorbs whole does not touch his health at all, and under Crystal Edge it is not a blow that lands, so it is not fatal. It can hold **10% of his max health** from the start. It starts to fade **4s** after it last grew, by 3% of his max health each second. Other healing (Regeneration, Vitality, potions) fills health only. Because his regeneration never stops, a Paladin at full health fills the ward to its cap in a few seconds and keeps it there, so the ward's fade matters only while he is losing more than 1 health a second. What it absorbed is counted in the run statistics as *Absorbed by the ward*.

**Radiant Ward** ([D123](DECISIONS.md#d123-the-paladin-is-playable)) is the Paladin's passive, offered to no other class: each rank lets the ward hold **10% more of his max health**, so 20%, 30%, 40%, 50% and 60% at ranks 1 to 5. At rank 5 it stops being offered and the next pick opens two paths:

| Path | Effect |
|---|---|
| Bastion 🏰 | The ward **never fades**, and damage costs it only **75%** of its size |
| Retribution ⚡ | A hit the ward absorbs strikes **every foe within 110 px** for **30** damage (Arcane Power applies) |

**Armor** turns a share of each hit and never reduces one below 1 damage, so it cannot make you untouchable. It reaches its 60% ceiling at rank 12. Rank 12 is the last one offered.

Arcane Power compounds, and Armor is a percentage rather than a flat subtraction, for reasons worth knowing before changing either — [D9](DECISIONS.md#d9-arcane-power-compounds) and [D13](DECISIONS.md#d13-armor-turns-a-percentage-not-a-flat-amount).

## Artifacts

A tier of their own, offered **only** by the **artifact chest** that appears every 5 minutes ([D133](DECISIONS.md#d133-the-5-minute-artifact-is-a-chest-you-walk-to)) — never on level-up, from an ordinary chest or from an elite. Each one is an event rather than a filler pick, and cards carry a white-burgundy-red border instead of a flat rarity colour.

Three of the six are offered each time, and repeats stack.

| Artifact | Effect |
|---|---|
| Soul Harvest | One charge. Press `E` to pull in every gem on the map at once, then it is spent until you pick it up again. Each gem pays out as it reaches you, not on cast, so a big harvest chains level-ups as the souls land. **It pays at least 1.5 times the experience your current level asks for** ([D132](DECISIONS.md#d132-soul-harvest-pays-at-least-one-and-a-half-levels)): if the gems on the map come to less, every gem pays proportionally more until they do. A harvest of a thick field is not changed |
| Eviscerate | One charge. Press `Q` to slay everything on screen, dropping all its experience. Bramblewrath is wounded for 8% of its maximum instead of killed |
| Heart of the Grove | +60 max health and a full heal |
| Avarice | ×1.5 XP from every gem |
| Second Heart | Survives one fatal blow at half health, with a shockwave; your shield refills, and **a heartbeat plays** (three beats, 2 seconds) so the save cannot go unnoticed. A **heart-shaped pip** under the character is lit while it is held and hollow once spent |
| Crystal Edge | **×3 damage**, true multiplication on everything. In exchange, any blow that lands is fatal, whatever your health |

### Crystal Edge

The only artifact that is a wager rather than a gain. Damage is multiplied by three — genuinely multiplied, applied to `p.dmg` alongside Arcane Power, so it scales everything including Immolation's burn and Second Heart's revive shockwave. From then on, **any hit that lands ends the run** regardless of health.

What still works, and what stops:

- **Arcane Shield still blocks**, fully. A blocked hit costs the shield, not the run, so the shield stops being a damage sponge and becomes the only thing between you and the end.
- **Second Heart still saves you**, and is worth far more than usual: it is the one spare hit in a build that has none. It revives at half health, which under Crystal Edge means exactly as much as full health — that is, one more mistake.
- **Armor does nothing.** It reduces damage, and the hit is fatal at any size. Measured at rank 12, the 60% cap, the blow still kills.
- **Vitality, Heart of the Grove and Regeneration stop mattering** for survival. Health is no longer a resource.

The health bar says so: it fills with faceted crystal and reads **CRYSTAL — ONE HIT**, and the character gains a cyan glow and a ring of turning shards. A number there would be a lie.

**What it does to a run is not what you would guess.** Measured on Hard, eight runs per cell against the same build without it, the bot's kill rate rose 18–27% and its survival barely moved: 188s/33s/21s against 198s/26s/22s at the three drop-in points. Taken with Second Heart it was clearly ahead everywhere, at 261s/38s/27s.

The reason is the one recorded in [D33](DECISIONS.md#d33-a-shorter-invulnerability-window-is-real-and-still-invisible): a run ends in a cluster of four to seven hits over a second or two. Dying on the first of those rather than the fifth costs about a second, while triple damage thins the field for the whole run. **A human should expect a far worse trade than the bot got** — people take chip damage throughout and lean on a health buffer the bot never needs. See [D43](DECISIONS.md#d43-crystal-edge-is-a-wager-the-bot-cannot-price).

Soul Harvest and Eviscerate are the two you trigger rather than simply gain. Eviscerate reaches only what is on screen, so anything beyond the viewport walks in untouched — timing matters as much as the charge.

Both carry a short sound, the only effects in the game; the mute button silences them along with the music. See [D19](DECISIONS.md#d19-no-sound-effects-on-anything-with-a-cast-timer) for why nothing else has one.

Each sits pinned on the skill bar showing its charge count, greys out when spent, and its key is rebindable like any other active. Holding Soul Harvest until the field is thick with gems can chain several level-ups at once.

Deliberately **not** in the pool: flat damage, move-speed and cooldown multipliers — [D18](DECISIONS.md#d18-artifacts-deliberately-exclude-flat-multipliers).

## The glossary

Every entry below is also in the game, on the **Glossary** screen reachable from the title and pause menus. It is gated by discovery: a spell, passive, artifact or path appears only once it has been offered on a card at least once, and until then its row shows a lock and a count. Discovery is stored per browser in `arcaneSeen` and carries across runs.

## Potions

Three flasks lie about the map. You can hold **one**, shown in a slot at the bottom right of the screen (`1/1`; empty when you hold none). Each colour does one thing:

| Flask | Name | Effect |
|---|---|---|
| Red | **Health Potion** | Restores **25% of your maximum health** (or what is missing, if less). Counted in the end-screen healing list as *Health Potion* |
| Yellow | **Shield Potion** | Brings your shield up **at once**. With the Aegis spell it is the ordinary shield, recharging as usual afterwards. Without Aegis it is **one block that does not return** |
| Blue | **Frost Potion** | Sends a wave out from you, growing to **450 px** at 480 px/s. Every foe it crosses is **chilled for 2 seconds** (about half speed, the game's usual chill), once per wave. Bosses and Iron-affix foes are immune, as to every chill |

**Keys.** `F` by default, rebindable in **Key bindings** with the five actives. One key, three meanings: with no flask within reach, a tap **drinks** what you hold. With one lying within **110 px** (two character lengths), an empty-handed tap **picks it up**; with a potion already in hand, a tap still drinks it, and **holding for half a second swaps**, which throws the one you held away. A ring fills around you while you hold, and a label over the flask on the ground says which. If your saved keys already use `F` for something else, the potion takes the first free key of `G H V C X Z`.

**Refused, not wasted.** A drink that would do nothing is not drunk: the flask stays in hand and a line says why. That is a Health Potion at full health or under **Crystal Edge** (health no longer matters), and a Shield Potion while a shield is already up. A Frost Potion is always drunk.

**Where they come from.** The first appears **180 seconds** in and another every **180 seconds**, at most **2** lying about at a time, **500 to 850 px** from you and never inside a tree or rock (a spot that falls inside one is retried, up to 12 times, so a bad roll does not cost the interval). One that falls more than **1800 px** behind you is dropped so that it cannot fill the cap. **There is no arrow and no minimap dot**: you find them by walking. The colour is random and even. They are not offered on a card, are not in the glossary, and leave no mark on the end-screen timeline.

## Shrines and Twin Paths

A shrine stands somewhere on the map: the first appears **120 seconds** into a run, and while none is standing, another follows **150 seconds** after the last. There are four kinds, the **Shrine of Twin Paths** (below), the [**Shrine of Keen Edges**](#shrine-of-keen-edges), the [**Shrine of Many Roads**](#shrine-of-many-roads) and the [**Shrine of Ascension**](#shrine-of-ascension); each time one appears, it is picked at random from the kinds whose bargain you have not yet taken and which can be offered. Twin Paths can be offered only once a skill of yours has taken one path; until then the other kinds are drawn. A shrine appears like a chest, 550 to 900 pixels away, and is claimed by walking onto it. **Its kind can be read from afar:** a badge floats over the stone with its icon and short name (*Twin Paths*, *Keen Edges*, *Many Roads*, *Ascension*), the pink arrow at the screen edge carries the same icon beside it, and so does its pink dot on the minimap ([D79](DECISIONS.md#d79-many-roads-and-shrines-that-name-themselves)). Only one stands at a time, each bargain can be taken once, and when all three have been taken no more appear. The first section below applies to Twin Paths; the cards and the refusal are the same for both.

Touching it asks a question with two cards:

| Card | What happens |
|---|---|
| **Take the bargain** | The **boon**: one skill takes **both** of its rank-5 paths. The **curse**: from now until the run ends, every elite arrives with a second affix ([`ENEMIES.md`](ENEMIES.md#the-shrines-curse)). A small line under the health bar reminds you the curse is on. |
| **Leave it be** | Nothing changes. The shrine stays, and will not ask again until you have walked 140 pixels away from it and come back. |

**How the boon lands.** Accepting opens a second screen, *Twin Paths — claim a second path*, with one card per skill that already has a path and lacks the other; pick the skill and it gains its other path. A shrine does not appear, and will not answer if one is standing, until at least one skill has taken a path and lacks the other, so the boon is always a choice among paths you already have and never a promise for a later fork ([D71](DECISIONS.md#d71-the-bargain-waits-for-a-path)). A fork reached afterwards is chosen normally: one path.

A skill holding two paths shows both names (`Barrage + Lance`) and both icons on its skill bar slot and tooltip, and its Run details row. Both paths take effect in full, at the same time: Barrage's three missiles each become a beam through everything in their line (Barrage and Lance together: three beams, each at a different one of the three sturdiest foes), Immolation's burning fireballs also call meteors, Aegis Nova's burst and Bulwark's shove happen together.

**Not measured.** No sweep has been run with twin paths. The pair most likely to be too strong is **Mirror Image**, where Twin Phantoms and Echo of the Caster together give **two images each at 50%**, which is the full-power copy D51 measured as +46% damage and tripled survival. It is in on purpose, as the user's request was "both forks on a skill", and the curse is the price; if a bot sweep shows it dominates, restrict that pair rather than the shrine ([D69](DECISIONS.md#d69-the-shrine-a-boon-you-pay-for)).

## Shrine of Keen Edges

**Boon: critical hits.** Once taken, every hit from your own damage has a **20%** chance to be a critical hit, which deals **50% more** damage than it would have. The roll is made on each hit separately: a Chain Lightning that jumps four times rolls four times, a Frost Cone rolls on every tick it lands, a Thorn Wreath leaf on every pass. A critical hit is marked by a small gilt spark on the target. It is multiplied before an Ironhide's 25% reduction, so the two combine; the heart-core's bonus on Bramblewrath applies as well. Mirror Image's bolts, Twin Phantoms' and Echo of the Caster's all roll like any other hit.

**Hits that never crit.** Hits whose size is a share of the target's own health, not of your damage: **Eviscerate** (it is an execute; its wound to Bramblewrath is 8% of his maximum), the **Arcane Shield's** burst, and a **burn tick**. A crit on any of them would be a bonus the design never offered, and on a percentage hit it would be unbounded by your build.

**Curse: no more artifacts.** The 5-minute artifact chest no longer appears for the rest of the run, and one already standing disappears. The 5-minute clock keeps running, so the artifacts already held are unaffected, and treasure chests still give ordinary upgrades. Taken early, this costs you every artifact; taken late, only the ones still to come. A pink line under the health bar says the curse is on.

**Run details** gains a row, **Critical hits**, with how many landed and how much extra damage they added. **Not measured:** the value of the boon against the artifacts it replaces; see [D72](DECISIONS.md#d72-keen-edges-and-critical-hits).

## Shrine of Many Roads

**Boon: four cards instead of three.** Once taken, every offer holds **four** choices: level-ups, treasure chests, an elite's chest and the 5-minute artifact chest (four artifacts to choose from). The keys **1** to **4** pick them. Rarity is rolled per card exactly as before, so a fourth card is a fourth draw from the same weights. It does not touch the shrine's own screens or the choice of a path, which are not draws from a pool.

**Curse: the map goes dark.** For the rest of the run the **minimap is not drawn**, and neither are the **arrows at the edge of the screen that point to treasure chests, artifact chests and to shrines**. The artifact chest's beam of light stays, so it can still be found by eye. Bramblewrath's arrow stays: the end of the run is announced by the game and is not a thing to find. A pink line under the health bar says the curse is on. Chests and shrines still stand where they stood, glowing; you just have to look for them. **Not measured:** the value of a fourth card against the search for chests; see [D79](DECISIONS.md#d79-many-roads-and-shrines-that-name-themselves).

## Shrine of Ascension

**Boon: a bar that fills with XP, and an ascension when it is full.** Taking the bargain adds a thin gold bar under the health bar. Every point of XP you earn fills it, counted in levels: **one level's worth of XP is a third of the bar**, so the bar is full after **three levels' worth** of XP, however much a level has come to cost (the XP for a level grows 35% each time). Elites and the boss fill it faster because they pay more XP; it does not count kills. When it is full you **ascend** for **12 seconds**: damage is **15% higher** and movement **20% faster**, the character is wreathed in gold, and the bar **drains** from full to empty over the 12 seconds, shown as *ASCENDED* with the seconds left. While you are ascended no XP fills the bar; when it ends the bar is empty and fills again from nothing. The bonuses are multiplied in and taken out again exactly, so a damage or speed passive taken during an ascension is kept when it ends. There is **no shield bonus**.

**Curse: maximum health cut by 60%.** The moment the bargain is taken your maximum health becomes **40%** of what it was (100 becomes 40), and your current health keeps its share of it (60 of 120 becomes 24 of 48). It is a one-time cut: health gained afterwards, from the Vitality passive or the Heart of the Grove, arrives at full size, and potions, Second Heart and regeneration heal shares of the new, smaller maximum. Crystal Edge makes health irrelevant, so the curse costs nothing under it. A line under the bar reminds you of the curse.

**Not measured.** How often the bar fills at 5, 10 or 20 minutes in a real run; how much 15% and 20% are worth against 60% of your health; and whether 40 health survives the early game at all. All of `ASD`, `ASM`, `ASDUR`, `ASLV` and `ASHP` are first values ([D94](DECISIONS.md#d94-the-shrine-of-ascension)).

## Classes and tags

Every **spell, passive and artifact** carries one tag: the id of a class, which means only that class is ever offered it, or **shared**, which means every class is. A fork belongs to the spell it forks from and has no tag of its own. There are four classes: the **Elementalist**, the player character, master of fire, frost, nature and lightning, who is offered everything and plays exactly as before, the **Ranger**, a hooded hunter in an olive hat with a crossbow, who is drawn, and who owns seven spells, the damage spells **Volley**, **Arrow Rain**, **Spikes** and **Cloak and Dagger**, which is what lets him be played, the manual **Charged Shot** and **Rapid Fire** and the step back **Retreat** ([D101](DECISIONS.md#d101-the-ranger-is-drawn-and-is-a-class), [D102](DECISIONS.md#d102-volley-the-rangers-first-spell), [D104](DECISIONS.md#d104-retreat-the-rangers-step-back), [D105](DECISIONS.md#d105-arrow-rain), [D106](DECISIONS.md#d106-cloak-and-dagger), [D107](DECISIONS.md#d107-charged-shot), [D108](DECISIONS.md#d108-the-ranger-is-finished), [D109](DECISIONS.md#d109-spikes), [D111](DECISIONS.md#d111-rapid-fire)), the **Paladin**, a knight in ivory plate with a crimson cape, sword and sun shield, who fights in the crowd with **140 health and speed 150** where the others have 100 and 170, regenerates 1 health a second, and owns seven spells, the damage spells **Consecration**, **Oathblade**, **Aegis Hurl** and **Divine Smite**, the actives **Charge**, **Benediction** and **Greet the Dawn**, and the passive **Radiant Ward** ([D122](DECISIONS.md#d122-the-paladin-is-agreed-as-a-concept), [D123](DECISIONS.md#d123-the-paladin-is-playable)), and the **Empty Class**, a placeholder with no spells of its own, there to prove class selection works ([D97](DECISIONS.md#d97-classes-and-tags), [D98](DECISIONS.md#d98-the-class-screen-and-the-empty-class)).

**Choosing.** **Start Game** on the title (or Enter) opens the **Start Game screen**, and its **Class** tab is the first of three (then Name and Difficulty). It shows each class with a one-line summary (*Balanced, with the widest choice of spells*, *Fast and nimble*, *Slow but resistant*), its description, its **health and speed**, how many spells it owns and the **keys and names of its actives** ([D145](DECISIONS.md#d145-the-class-screen-shows-numbers-and-hides-the-empty-class)). Click a class, or press Left or Right, then **Begin Run** or Enter; Esc or **Back** returns to the title. The choice is kept between visits. A class can be played only if it owns a **damage spell**, because the first pick offers only those: the Empty Class owns none, so it could not be played, and it is **not listed** on the screen at all: it is marked `hid` in `CLASSES` and stays there as the framework for the next class, shown only in the Developer Panel. In the **Developer Panel** the class row comes first; the spell, passive and artifact lists show only what that class can be offered, switching class drops any pick the new class could not have, and *Max everything* maxes only those, so a developer run as the Empty Class has Arcane Shield, the passives and the artifacts.

| Tag | Upgrades |
|---|---|
| Elementalist | Fireball, Frost Cone, Chain Lightning, Thorn Wreath, Gravity Well, Arcane Missile, Mirror Image, Blink |
| Ranger | Volley, Arrow Rain, Spikes, Cloak and Dagger, Charged Shot, Rapid Fire, Retreat; the passive Marked for Death |
| Paladin | Consecration, Oathblade, Aegis Hurl, Divine Smite, Charge, Benediction, Greet the Dawn; the passive Radiant Ward |
| Shared | Arcane Shield; every passive (Arcane Power, Swift Boots, Gem Magnet, Quick Cast, Vitality, Regeneration, Armor); every artifact (Soul Harvest, Eviscerate, Heart of the Grove, Avarice, Second Heart, Crystal Edge) |

These are first assignments, made by me and not yet reviewed: they are one line each to change in the `TAG` table. Two shared passives are worded for a caster, *Arcane Power* ("spell damage") and *Quick Cast* ("spells cast faster"), and would need a thought when a class without spells exists. The Paladin takes both, and they apply to his abilities as to anyone's spells; the card wording is unchanged for now. Shrines and potions have no tag: they are not offered as upgrades.

## How upgrades are offered

Upgrades come from level-ups, treasure chests — found in the world, or dropped by a slain elite where it fell — and an artifact chest every 5 minutes. An elite's chest is an ordinary one: it waits on the ground, so claiming it is a second decision, taken on the most dangerous patch of the map ([D39](DECISIONS.md#d39-an-elite-drops-its-reward-rather-than-forcing-it)).

The opening choice is restricted to the thirteen damage spells, of which each class is offered its own. After that, each of the three choice slots rolls its rarity independently and in order:

| Tier | Chance | Border |
|---|---|---|
| Rare | 12% | Blue |
| Uncommon | 35% of what remains | Green |
| Common | otherwise | White |

If the rolled tier has nothing left to offer, the slot falls through to the next rather than being wasted. A maxed spell shows gold instead of its rarity colour. Artifacts sit outside this roll entirely.

XP needed per level grows 35% each level: 5, 10, 17, 26, 39, 56, 79, 110, 152, 209, 286 and so on.
