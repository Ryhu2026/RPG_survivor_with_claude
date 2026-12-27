# Reference

Exact values and where they live in `index.html`. This is the lookup layer — colours, constants, formulas and the names of the tables that hold them. The prose documents describe the game in words; this one is for editing it.

Verified against the source by `node tools/doc-audit.js`.

## Where everything is defined

| Table | Holds |
|---|---|
| `SP` | The twenty-three spells: display name, colour, icon |
| `PS` | The nine passives: name, card text, icon |
| `ART` | The five artifacts |
| `BR` | Rank-5 fork paths, keyed by spell |
| `RAR` / `RC` / `RCH` | Rarity of each node, tier colours and names, roll chances |
| `ET` | Enemy base stats |
| `TIERS` | When each enemy type unlocks, and its weight |
| `AFF` | Elite affixes |
| `dead` / `hollow` flags | 30% of trees (`H_(16)`), 40% of logs (`H_(17)`) | Set on the obstacle in `chunk()`. A dead tree is drawn by `drawDeadTree` (bare limbs, stubs, knothole); a hollow log is its own obstacle type (`t:'hollow'`) drawn by `drawHollowLog`: a rotted trunk split open along the top, an open mouth, a plain rounded bark end, shelf fungi and pale lights inside. Same collision as before; their own hashes, so no existing placement moved (D64) |
| `icon()` | `icon(str,x,y,size,align,maxWidth)` | The one way an emoji icon is drawn. A string of several glyphs (Barrage, `💫💫💫`) is overlapped at 0.76 spacing and shrunk to fit `maxWidth`, so a triple fits a 46px slot (D66) |
| Field ground | `#2D6032` centre to `#16381F` edge, plus a dark edge vignette | The title's forest hue (`#1B4026`) kept slightly lighter so foes read. Tufts `#1C4A27` / `#5F9A48`, flowers muted, tree canopies `#143F22`–`#4C9150` (D63) |
| `F` / `FN` | `Georgia` serif stack / `system-ui` sans | `F` for words; `FN` for pure figures (timer, scores, HP, key numerals) and text of 11px or less, because Georgia's numerals are old-style (D62) |
| `DIFFS` | Difficulty multipliers and score weights |
| `BINDS` / `KB` / `RESERVED` | Rebindable actives and the potion, default keys (the potion is `KeyF`, Rapid Fire `KeyR`), keys that cannot be bound. A `BINDS` label is a string shared by every class, or a table read by `curCls` (`bindName(it)`); a class with nothing on that key gets `''`, drawn dimmed as *Unused* and still rebindable, and a name too wide for its row shrinks to 10px rather than run under the key (D126) |
| `POT` / `POTK` | The three potions (D86): name, short name `s`, description, and the colours `c` (liquid), `hi` (lit surface), `lo` (bottom); `POTK` is their order |
| `DMGSP` | The spells allowed as an opening choice |
| `BASE` | Base cast interval per spell |
| `CHG` | Which artifacts are spendable charges |

## Colours

### Spells

| Spell | Colour |
|---|---|
| Fireball | `#9B111E` |
| Frost Cone | `#1668D8` |
| Chain Lightning | `#6FA8FF` (strike layers `#2348D8` → `#6FA8FF` → white) |
| Thorn Wreath | `#7dff8a` |
| Arcane Shield | `#FFC24D` |
| Blink | `#c9a3ff` |
| Mirror Image | `#ffb3f0` |
| Gravity Well | `#8a5fd0` |
| Arcane Missile | `#2BD9C4` |
| Volley | `#7DD96A` |
| Retreat | `#D9B36A` |
| Arrow Rain | `#E07B39` |
| Spikes | `#36454F` |
| Cloak and Dagger | `#B8C4D6` |
| Charged Shot | `#50C878` |
| Rapid Fire | `#D1495B` |
| Consecration | `#FFD36E` (the aura and the ward share it) |
| Oathblade | `#F1ECE0` |
| Aegis Hurl | `#E5484D` |
| Divine Smite | `#FFE9A8` |
| Charge | `#C0262D` |
| Benediction | `#7DFFB0` |
| Greet the Dawn | `#FFB347` |

The Paladin's figure: ivory plate `#f1ece0`, shaded plate `#d8d1c2`, crimson `#c0262d`, cape `#8e1a20`, gold trim `#E8C97A`, eyes `#FFD36E`. Radiant Ward's fork cards and statistics row use `#FFD36E` (`PSC`).

### Enemies

One hue per tier, so no two read alike in a crowd — see `DECISIONS.md` D23.

| Enemy | Colour | |
|---|---|---|
| Slime | `#3FC8FF` | bright cyan |
| Goblin | `#C6EF2A` | acid green |
| Hobgoblin | `#FF6F2C` | red-orange |
| Dire Wolf | `#DCE4FA` | pale silver |
| Orc | `#10B59A` | teal |
| Quillback | `#8A4B2A` | warm bark brown; quills are tan `#bb9560`, fletching a muted rust `#a8402c` |
| Ogre | `#EFB13A` | gold |
| Troll | `#4668B0` | deep blue |

### Rarity and affixes

| Tier | Colour | | Affix | Colour |
|---|---|---|---|---|
| Common | `#ffffff` | | Warder | `#8fe8ff` |
| Uncommon | `#5fd36b` | | Regenerative | `#7dff8a` |
| Rare | `#5aa9ff` | | Splitter | `#ff8ad9` |
| Artifact | `#C8203C` | | Warchief | `#ffd36e` |
| | | | Ironhide | `#cfd6e2` |
| | | | Scorcher | `#ff7a2e` |

## Constants

| Name | Value | What it is |
|---|---|---|
| `SPDCAP` | 158 | Hard ceiling on enemy speed, 93% of the Elementalist's 170 (the Ranger's 187 outruns it, the Paladin's 150 does not). The Paladin's 150 is below it on purpose (D122), so the fastest foes can catch him |
| `IFRAME` | 0.6 | Invulnerability granted after a hit, in seconds. Multiplied by the tier's `DIFFS.iv` (1 on Easy and Hard, 0.75 on Impossible) |
| `ELITEI` | 150 | Seconds between elite arrivals. Multiplied by the tier's `DIFFS.elite` (1 on Easy and Hard, 0.8 on Impossible) |
| `SHR` | `twin` `🗿` `#E8C766`, `crit` `🎯` `#FFE27A`, `roads` `🧭` `#C7A6FF`, `ascend` `🌅` `#FFA45E`: name, short name `s` (the badge), icon, colour, boon and curse text | The table of shrines. A new one is a row here plus its effect and a sigil in `drawShrine` (D69, D79) |
| `drawWell(g,tm)` / `wsp(eh)` / `wh(j,s)` | — | A gravity well's drawing (D81): `r = R(1-p*p)` for rings (4, or 5 with `g.pull`), streaks (22, or 36) and the Event Horizon's 34 sparks; additive halo first, then the solid core `cr = R*.11` (`.17` for the Event Horizon), then its rim. `wsp` is the cached streak ramp, `wh` a deterministic per-index hash so nothing flickers |
| `LNDMG` / `LNLEN` / `LNW` | .8 / 800 / 14 | Lance (D91): the beam's damage as a fraction of the missile's `16 + 6L`, its length in px from the caster, and the reach either side of the line in px (a foe is hit when the line passes within its radius plus `LNW`) |
| `lanceBeam(x,y,q,d,src)` | — | Lance's instant beam: every living foe within reach of the segment takes `d` once, on a copy of the list, and a `beam` effect (`k:'beam'`, .32 s) is pushed to `G.fx` (D91) |
| `POTR` / `POTHOLD` | 110 / .5 | Reach for picking up and swapping: **two character lengths** (the wizard is about 55 px tall), and the seconds the key is held for a swap (D86) |
| `POTT0` / `POTT` / `POTMAX` / `POTFAR` | 180 / 180 / 2 / 1800 | First potion after 180 s, then one every 180 s while fewer than 2 lie about; a potion further than 1800 px from the player is dropped (D86). Placed 500 to 850 px away, as chests are, with up to 12 tries to find a spot clear of obstacles |
| `POTHEAL` | .25 | Health Potion: fraction of maximum health, capped by what is missing. Credited to `G.st.heal.potion` (D86) |
| `POTWR` / `POTWS` / `POTCHILL` | 450 / 480 / 2 | Frost Potion wave: reach in px, growth in px/s, seconds of chill (`e.sl`) given once per foe per wave (D86) |
| `potionKey()` / `potionRelease()` / `usePotion()` / `takePotion(o)` / `potionHere()` | — | The one key: `potionKey` on key-down (pick up, start a hold, or drink), `potionRelease` on key-up (a tap that did not become a swap drinks), `usePotion` the three effects and the refusals, `takePotion` the pick-up and discard, `potionHere` the nearest flask within `POTR`. A hold that reaches `POTHOLD` swaps inside `update()` (D86) |
| `drawPotion(x,y,k,tm,sc,hud)` / `drawPotions` / `drawWave` / `drawPotionSlot` | — | The flask (bulb, neck, cork, liquid with a lit wavy top, glass highlights, sparkles; `hud` drops the halo, shadow and sparkles), the world pass (flasks, label, hold ring, waves), the blue wave, and the bottom-right slot with its tooltip (D86) |
| `p.pot` / `G.po` / `G.poT` / `G.pw` / `G.ph` | `null`, `'red'`, `'yellow'` or `'blue'` / array / seconds / array / object or null | The held potion, flasks on the ground, the spawn timer, waves in flight (each with a `Set` of foes already chilled), and the hold in progress (D86) |
| `ASD` / `ASM` / `ASDUR` / `ASLV` / `ASHP` | 1.15 / 1.2 / 12 / 3 / .4 | Shrine of Ascension (D94): damage and speed multipliers while ascended, seconds ascended, levels' worth of XP that fill the bar, and the share of maximum health left by the curse |
| `asFill(v)` / `p.asx` / `p.asu` | — / 0 to 1 / seconds | Ascension: `asFill` adds `v / (p.need × ASLV)` to the bar from both places XP is granted and starts the ascension when it reaches 1; `p.asu` counts the ascension down and `p.asx` drains with it |
| `CLASSES` / `CLS0` / `p.cls` | table / `'elementalist'` / the player's class id | Classes (D97): the class table (name, description), the id every new player gets, and the id the offer pools compare against |
| `curCls` / `setCls(id)` / `clsPlayable(c)` | `CLS0` / persists to `arcaneClass` / true if the class owns a `DMGSP` spell | Class selection (D98): the class the next run is played as, the setter that also saves it, and whether a class can begin. `reset()` gives the player `curCls`; the dev panel reads and sets the same `curCls` |
| `setupScreen()` / `setTab` / `setTabs` / `clsBox` / `dbox` / `clsGo` / `clsBack` | — | The Start Game screen (`S==='setup'`, D100): drawn between the title and `start()`. `setTab` is 0 Class, 1 Name, 2 Difficulty; `setTabs`, `clsBox` and `dbox` are its hit areas (the last two only fill on their own tab); `clsGo` is null for a class that cannot be played |
| `startBtn` | — | The title menu's Start Game button; Controls, Key bindings, Glossary and Developer Panel keep `ctBtn`, `kbBtn`, `glBtn`, `dvBtn` |
| `VLN` / `VLBR` / `VLARC` / `VLSP` / `VLD` / `VLDR` / `VLPI` | `[3,3,4,4,5]` / 8 / 30° / 420 / 15 / 3 / 3 | Volley (D102): bolts per rank, bolts under Barrage, the whole fan (does not widen), bolt speed, damage `VLD+VLDR*rank` per bolt, foes an Impale bolt may hit. A bolt's life is `ARC.reach/VLSP`, so it flies as far as an enemy arrow. `BASE.volley` is 1.6 |
| `p.shot` | seconds since the last volley | The Ranger's crossbow: `drawRanger` reads it for recoil (under .35), a slack string (under .12), the flash (under .12) and the reload (the bolt shows again after .55). Set to 0 by a player's volley, 99 at the start of a run |
| `drawChar(p,t)` / `drawRanger(p,t)` / `drawPaladin(p,t)` | — | The player's drawing, chosen by `p.cls`: the Elementalist unless the class is `ranger` or `paladin`. The Paladin's pose is `'dawn'` while `p.dwc` runs, `'swing'` while `p.swT` runs, otherwise `'idle'` (`drawPaladinA(X,Y,f,t,pose)`); his aura is gold `#FFD36E`. `CLASSES[id].art` marks a class that is drawn rather than shown as an emoji; the class card calls `drawChar` for it. The Ranger's aura in `drawPlayer` is green |
| `WDB` / `WDP` / `WDH` / `WDF` | .1 / .1 / 4 / .03 | Radiance (D123): the ward's cap as a share of max health with no Radiant Ward, and added per rank (`wardCap()`); seconds after it last grew before it fades; fade per second as a share of max health |
| `PLRG` | 1 | The Paladin's regeneration in health per second, applied in `palTick` through `pheal` (so it fills the ward at full health) and credited as `vigil`. It does not pause after a hit (D124) |
| `BSM` / `RBR` / `RBD` | .75 / 110 / 30 | Bastion: what one point of damage costs the ward. Retribution: reach and damage (× Arcane Power) of the strike when the ward absorbs a hit (`retribution()`) |
| `p.wd` / `p.wdG` / `pheal(h,src)` / `pdm()` | ward points / seconds since it grew / — / multiplier | The ward, its fade timer, the Paladin's healing (health first, the rest into ward up to `wardCap()`, healing credited to `G.st.heal[src]`, ward gathered to `G.st.wardG`), and what reaches him after Armor: `(1 − min(CSDC, CSDR × p.csn)) × (1 − DWDR while p.dwc)`. `playerHit` applies `pdm()`, then the ward (`G.st.ward`), then Crystal Edge; the reduction is `G.st.blkP` |
| `CSR0` / `CSR1` / `CST` / `CSD0` / `CSD1` | 95 / 6 / .5 / 5 / 2.5 | Consecration: radius `CSR0 + CSR1·L` around the player, tick `CST` s (× Quick Cast, `cdf()`), damage `CSD0 + CSD1·L` per tick to every foe inside. Run in `palTick` with the timer `G.csT`; `p.csn` is the count of foes inside, every frame |
| `CSDR` / `CSDC` / `HGH` / `HGN` / `JDM` / `JDT` | .03 / .3 / .25 / 8 / 1.2 / .6 | Damage reduction per foe inside and its cap; Hallowed Ground's heal per foe hurt and the most counted; Judged's damage multiple and duration (`e.jd` holds the game time it ends, read in `hurt()`) |
| `OBA` / `OBR0` / `OBR1` / `OBD0` / `OBD1` / `OBH` / `OBHN` | .95 rad / 88 / 6 / 20 / 6 / .5 / 6 | Oathblade (`oathSwing(L)`, `BASE` 1): half the arc, reach `OBR0 + OBR1·L`, damage `OBD0 + OBD1·L`, heal per foe struck and the most counted. The target is the foe whose edge is nearest, and only within reach (distance minus radius ≤ reach, the hit's own test); none returns `false`, so it waits (D124). `p.obn` counts swings, `p.swT` / `p.swA` drive the pose |
| `SWM` / `DSM` / `DSE` | 1.2 / 3 / 1.5 | Every third swing at rank 5: Sunwheel's reach multiple for its full circle; Dawnsplitter's damage multiple and the further multiple against an elite |
| `AGN` / `AGD0` / `AGD1` / `AGV` / `AGR` / `AGB` / `AGX` / `AGZ` | `[3,3,4,4,5]` / 22 / 7 / 560 / 420 / 230 / 3 / .6 | Aegis Hurl (`aegisThrow(L)`, `BASE` 2.4; flight in `aegisStep(dt)`, shields in `G.ag`, drawn by `drawAegis`): foes struck per rank, damage, speed, first reach, bounce reach, Scattering Aegis's extra strikes, Dazing Recall's stun (`e.pz`) |
| `SMD0` / `SMD1` / `SMR` / `SMM` / `SMS` / `SMSR` / `SMW` | 32 / 9 / 480 / 1.6 / .5 / 80 / .75 | Divine Smite (`smiteCast(L)`, `BASE` 2): damage, reach, Merciless Smite's multiple under `SMW` (75%) of its health, Searing Smite's share and splash radius |
| `RSD0` / `RSD1` / `RSDS` / `RSW` / `RSK` / `RSC0` / `RSC1` | 150 / 25 / .22 / 26 / .3 / 7 / .5 | Charge (`rush()`, `rushStep(dt)`, state `p.rs`, cooldown `p.rsT` of `p.rsM`): distance, dash time, shove reach past a foe's radius, knockback seconds (`e.kt`), cooldown `RSC0 − RSC1·L` × Quick Cast |
| `RSB` / `RSBT` / `BDD` / `ZGB` / `ZGT` | .2 / 1 / 40 / .4 / 3 | Speed after a charge (`p.galM` for `p.gal` s), Bulldoze's damage, Zealous Gallop's speed and seconds |
| `BNH0` / `BNH1` / `BNC0` / `BNC1` | 30 / 10 / 40 / 2 | Benediction (`bene()`, cooldown `p.bnT` of `p.bnM`): heal `BNH0 + BNH1·L`, cooldown `BNC0 − BNC1·L` × Quick Cast |
| `BNM` / `BNMC` / `BNMT` / `CFR` / `CFP` | 1.6 / .3 / 5 / 150 / .25 | Martyr's Light's heal multiple, the share it costs and over how long (`p.mdot`, `p.mdq`); Cleansing Fire's reach and its damage as a share of his maximum health (`CFP * p.mhp`, never crits, not multiplied by Arcane Power) |
| `DWT` / `DWDR` / `DWR0` / `DWR1` / `DWD0` / `DWD1` / `DWH` / `DWHN` | 2.5 / .75 / 210 / 10 / 92 / 28.75 / 3 / 20 | Greet the Dawn (`dawnStart()`, `dawnBurst()`; `p.dwc` counts the stance down, cooldown `p.dwT` of `p.dwM`): stance seconds, damage reduction while it lasts, reach, damage, heal per foe struck and the most counted |
| `DWC0` / `DWC1` / `ZNR` / `ZND` / `ENR` / `ENT` / `ENT2` / `END0` / `END1` | 45 / 3 / 1.35 / 1.5 / 170 / 6 / .5 / 8 / 2 | Its cooldown `DWC0 − DWC1·L` × Quick Cast from the press; Zenith's reach and damage multiples; Eternal Noon's field (`G.hg`): radius, seconds, tick, damage |
| `palTick(dt)` / `drawHoly(tm)` / `palFx(f,k)` / `drawWard(t)` / `cdf()` | — | The Paladin's frame (only when `p.cls==='paladin'`: timers, the dash, the stance, Martyr's cost, Consecration, Eternal Noon, the shield, the ward's fade); the ground under him (Consecration, Eternal Noon, the stance's growing ring); the `swing` and `smite` effects; the ward's ring; the Quick Cast factor |
| `tagOk(t,k,c)` | — | True if the item is shared or tagged `c`; `canTake` is `tagOk` for the player's class, and the dev panel uses `tagOk` with `curCls` |
| `TAG` / `canTake(t,k)` | `{sp,ps,ar}` | Each spell, passive and artifact id mapped to a class id or `'shared'`; `canTake` is true for shared ones and for the player's own class, and `offer()` uses it for spells, passives and artifacts. The run export's `cls` field carries the class |
| `CHN()` | 3, or 4 once `G.cs.roads` | How many cards every offer holds. Read in `offer()` for upgrades, chests and artifacts (D79) |
| `CRITC` / `CRITM` | .2 / 1.5 | Critical hit chance and multiple, live once `G.cs.crit` is set. Rolled in `hurt()`; `hurt(e,d,c,src,nc)` takes `nc` for hits that never crit: Eviscerate, the shield burst, a burn tick (D72) |
| `shOk(k)` | predicate | Whether a shrine of kind `k` may stand or answer: its bargain not yet taken, and for `twin` a skill with one path |
| `G.st.crits` / `G.st.critX` | counters | Critical hits landed and the extra damage they added, shown in Run details |
| `SHR1` / `SHRT` | 120 / 150 | Seconds to the first shrine, and between shrines |
| `HF(k,b)` | helper | Does the player hold path `b` of skill `k`, as first (`p.br`) or second (`p.br2`) path. Every fork check goes through it |
| `AFH(e,k)` / `AFN` / `AFI` | helpers | Does elite `e` carry affix `k` as `af` or `af2`; its joined name; its joined icons. Every affix check goes through them |
| `G.cs` / `G.sh` / `p.br2` | state | Curses taken (`{twin:1,crit:1,roads:1,ascend:1}`; `roads` is read by `CHN()`, the minimap call and the world arrows), shrines standing, the second paths |
| `LVLOCK` / `lvOpen()` | 350 ms | A choice screen ignores mouse and keys for this long after it opens, and a click makes one pick, not a loop over the next screen's cards (D75) |
| `twinPool()` | `[skill keys]` | Skills with one path and not two; a shrine spawns and answers only while this is non-empty (D71) |
| `BOSS.spd` | 105 | Bramblewrath's walking speed before enrage; `min(SPDCAP, 105×(1+0.3E))` after (D68, D93) |
| `G.tl` / `mark(k,n,ic)` | `[{t,k,n,ic}]` | The run's timeline: one entry per spell first taken, rank-5 evolution of a skill with no fork, path, artifact, shrine bargain, boss arrival, each Second Heart save, and the end (D70, D89). `k` is one of the keys of `TLC` |
| `TLC` | `sp ev br ar sh bs rv death win` | Timeline marker colours: spell `#8FE8FF`, evolution `#FF9B5E`, path `#E8C766`, artifact `#FFB347`, shrine `#FF8FB0`, boss `#A8FF4D`, Second Heart's save `#FFD0DA`, death `#FF6B7A`, victory `#7DFF8A` |
| `tlLayout(w,m)` / `tlFit(w)` | `{items,up,dn,h,over}` | Greedy lane placement for the timeline; `m` is 0 full pills, 1 compact (icon-only), 2 compact with moments closer than 28 px merged into one numbered pill (`items[].es` holds the moments). `tlFit` takes the first mode that fits four lanes |
| `G.ts` / `G.nts` / `sample()` | `[{t,l,h,m,k,n,x,d}]` | A snapshot every 30 s of play: time, level, HP, max HP, kills, enemies alive, damage taken, cumulative damage per source. Feeds the run export |
| `G.hl` | `[[t,by,raw,took,shield,hpleft]]` | The last 40 hits on the player, written in `playerHit` |
| `G.pk` | `[[t,type,key]]` | Every pick, passives included (the timeline leaves passives out); written at the top of `pick()` |
| `runExport()` / `copyRun()` / `exShow(s)` / `window.thornfallRun` | one JSON line | The run as a string (format `thornfall-run`, `v:1`): header, death, boss, build, picks, timeline, totals, `ts` series, hits, enemies alive, name table. The end screen's **Copy run** writes it to the clipboard from the click; `exShow` is the select-and-copy box when the browser refuses |
| `G.death` / `thornfall:death` | `{by,t,lvl,hit,diff}` | The killing blow, set by `die()`; also a DOM event on `window`; the run record keeps `by` (D68) |
| `ARC` | stand 300, back 235, draw 0.75, cool 2.1, speed 330, reach 780 | Quillback standoff behaviour and its arrows. These are the **Easy** values; Hard and Impossible scale speed and draw through `DIFFS.as` / `DIFFS.ad` |
| `DIFFS.as` / `DIFFS.ad` | arrow speed ×1 / 1.1 / 1.15; draw time ×1 / 0.9 / 0.85 | Quillback arrow speed (reach stays 780px, so the arrow's life shortens) and its draw time, by tier. `ARC` stays the Easy baseline (D67) |
| `ARCT` / `ARCR` | 135 / 2.5 | First Quillback at 2:15, then one more every 2.5s while under the cap |
| `DIFFS.arch` | 2 / 3 / 6 | How many Quillbacks may be alive at once, by tier |
| `G.ab` | — | Arrows in flight. Enemy projectiles are a separate list from `G.pr`, the player's |
| `fac(e)` | — | Which way an enemy faces: `e.fa` when set, otherwise towards the player. Set `fa` to reuse `drawEnemy` outside the world, as the new-foe toast does |
| `G.msg.k` | — | Optional enemy key on a toast; the HUD draws that enemy's sprite beside the text |
| `OGAP` / `rawChunk` / `clearOf` / `o.c0` / `o.vs` | 60 px | Obstacle generation (D78): `rawChunk` makes the candidates (6 to 8 a chunk), `chunk` keeps one only if no candidate with a lower priority hash `pr` lies within `OGAP` of its collision circles (`c0`, kept because `smash` empties `cs`) or overlaps its drawn footprint (`vs`: canopies, branches). Cached in `RAWC`, cleared by `reset()` |
| `STUCKT` / `DETT` / `DETA` / `e.bc` / `e.dr` / `e.dn` | 1 s / 1.4 s / 1.9 rad | Unstick rule: `bc` is seconds pressed against scenery, past `STUCKT` the enemy flips `sd` and detours for `DETT*(1+.5*min(dn,4))` at `DETA` off the player's bearing |
| `OC` / `HC` | — | Obstacle and collision caches, keyed `i*100003+j`. **Cleared by `reset()`** so a smashed forest grows back between runs; before the boss they were never cleared |
| chest pickup | 34px | How close you must be to open a chest |
| readiness pips | `p.y+36` | Under the character, 2.6px dots spaced 10px, lit when an active is ready. Second Heart draws a heart instead of a dot and reads `p.rev` rather than `slotCD` |
| Armor icon | 🧿 | Was 🪖, a military helmet, which belonged to a different game |
| `p.glass` | 0 / 1 | Crystal Edge. Set by `applyArt`, read in `playerHit`, where it replaces the damage with the player's whole remaining health |
| Crystal Edge | `#9ef1ff` | The crystal health bar, the character's glow and the turning shards |
| `LFR` / `LFP` / `LTH` | 1.3 / 207 / 0.003 | Thorn Wreath forks (D82): Thornburst's resting-ring factor, its fixed burst reach (not scaled by `LFR`: the Quillback stands at 300), and Bramble Tithe's share of max health restored per damaging hit |
| `BOSST` / `BOSSENR` / `BOSSENR2` | 1680 / 1740 / 1800 | Bramblewrath arrives at 28:00; enrages at 29:00 and reaches full fury at 30:00 |
| `enr()` | 0, 1.5 or 3 | Two discrete steps, never a ramp. Scales speed, contact damage, surge rate, shard count and telegraph length |
| `BOSSHP` | 190000 | Before `DIFFS.hp`. Set directly, not through the usual time scaling |
| `BOSS` | surge 6.5, bloom 1.2, surgeR 78, surgeD 34, novaR 135, novaHold 1.9, novaCD 4.5, novaD 46, coreEvery 12, coreFor 4.2, coreR 150, coreMul 3 | The whole fight in one table |
| `enr()` | 0 to 3 | Enrage stage: 1.5 from `BOSSENR` (29:00), 3 from `BOSSENR2` (30:00), a step not a ramp. Scales speed (×1.9, then capped at `SPDCAP`), contact damage (×2.35), surge rate and count, shard count and damage. **Not** the core cadence |
| `eyeCol()` | `#B6FF57` → `#FF3B2E` | Bramblewrath's eye colour, lerped on `enr()/3`. Pass an alpha for an rgba string |
| `BOSS.volley` etc. | volley 3.4, shards 3, shardSpd **400**, shardD 30, shardReach 900 | Root shards. They ride `G.ab` with `root:1`, so terrain stops them like a Quillback arrow. Lifetime is `shardReach/shardSpd`, so speed changes the flight time and never the range |
| `o.sm` | — | An obstacle Bramblewrath has flattened. Its `cs` is emptied and the `HC` entries that can see it are dropped |
| `G.bs` / `G.bsDead` | — | The live boss, and whether it has been killed |
| `G.sg` | — | Blooming root-surge circles waiting to erupt |
| Bramblewrath | `#A8FF4D` core, `#6B4A2E` bark | Core, veins, eyes and telegraphs all share the core green |
| `G.chT` | 40s | Between timed chests, capped at three on the ground. Elite drops ignore both |
| `DIFFS.wspent` | 0.9 / 0.8 | Dire wolf recovery after a lunge, in **seconds, not a multiplier** — 0.9 to 0.8 is not a ratio worth reading, so the tier carries the value itself. It was removed from `WLF` rather than left there as a second copy to drift |
| `WINB` | 1.3 | Score multiplier for finishing |
| `MKP` / `MKD` / `MKC` | 0.01 / 2 / `#E04F5F` | Marked for Death: share of max health per rank on a foe's first hit, the multiplier a path gives, and the colour of its statistics row and of the passive's fork cards ([D113](DECISIONS.md#d113-marked-for-death)) |
| `e.mk` | flag | Set on a foe the first time anything damages it, so Marked for Death fires once |
| `FKS(k)` / `PSD` | helper / table | `FKS` gives the name, colour and icon of a skill that has paths, spell or passive; `PSD` gives a passive's card text by rank where it varies |
| `ARMPR` / `ARMCAP` | 0.05 / 0.6 | Armor: damage turned per rank, and its ceiling |
| `PARAC` | 0.25 | Overload's chance to root an enemy it strikes. Was 0.40 |
| `RFN0` / `RFN1` / `RFD0` / `RFD1` / `RFT` / `RFC0` / `RFC1` / `RFSL` / `RFSP` / `RFJ` / `DBN` / `DBF` / `DBR` / `RFHN` / `RFHF` | 36 / 4 / 35 / 5 / 2 / 42 / 3 / 0.65 / 520 / 5° (in radians) / 2 / 0.7 / 160 / 2 / 0.75 | Rapid Fire (D111): bolts `RFN0+RFN1*rank`, damage per bolt `RFD0+RFD1*rank`, seconds the burst lasts, cooldown `RFC0-RFC1*rank` seconds, movement while it runs, bolt speed and spread; Dancing Bolts' bounces, the damage kept on each and the reach for the next foe; Hollow Points' foes pierced and the damage kept after each |
| `p.rf` / `p.rfT` / `p.rfM` / `b.rb` / `b.fo` | `{left,n,acc}` or null / seconds / seconds / bounces left / damage kept per foe or 0 | The burst in progress (bolts left, bolts in all, the fraction owed), cooldown left and its length (for the bar); on a Rapid Fire bolt, the bounces it has left and the Hollow Points falloff. `rapidStart()` is called by the R key, `rapidStep(dt)` looses the bolts, `ricochet(b)` turns a bolt on the next foe |
| `TPN` / `TPD` / `TPR0` / `TPR1` / `TPL` / `TPA` / `TPT` / `TPW` / `TPBP` / `TPBD` / `TPBT` / `TPSL` | `[4,4,6,6,6]` / `[14,19,21,25,28]` / 30 / `[115,115,150,150,150]` / 5 / 0.15 / 0.75 / 10 / 0.025 / 3 / 0.5 / 1 | Spikes (D109): spikes per cast and damage per spike by rank, the ring they land in (inner px, outer px by rank), seconds a spike lasts, seconds before it arms, seconds before the same spike can hurt the same foe again, its reach beyond a foe's radius, Death from Below's share of current health per tick, how long the bleed lasts, its tick, and Broken Feet's slow |
| `G.tp` / `e.sb` / `e.sq` | array of spikes / seconds / seconds | The live spikes (`x,y,t,d,bl,sl`, and `h`, a map of foe to the time it may be hurt again), a foe's remaining Death from Below bleed and its tick timer. `drawTraps()` draws them |
| `RNW` / `RND0` / `RND1` / `RNR0` / `RNR1` / `RNT` / `RNG` / `RNSP` / `RNSL` / `RNB` / `RNBP` / `RNBT` | `[2,2,2,2,3]` / 22 / 11 / 70 / 6 / 0.7 / 0.22 / 90 / 2.5 / 5 / 0.04 / 0.5 | Arrow Rain (D105): volleys by rank, damage `RND0+RND1*rank`, radius `RNR0+RNR1*rank`, warning delay, gap between volleys, how far a later volley may land from the cursor, Hobble's slow seconds, Barbed Rain's bleed seconds, share of current health per tick and tick gap |
| `DGN` / `DGD0` / `DGD1` / `DGR` / `DGH` / `DGS` / `DGC` / `DGT` / `DGFX` | `[3,3,4,4,5]` / 19 / 5 / 230 / 0.015 / 0.04 / 0.5 / 4 / 0.14 | Cloak and Dagger (D106): daggers by rank, damage `DGD0+DGD1*rank`, reach, Lifetaker's share of maximum health, Fleetfoot's speed per foe struck, its cap, how long the stacks last, how long a dagger is drawn in flight |
| `SHR_R` | 50 | Radius in pixels of Arcane Shield's ring. It sits outside the Charged Shot ring (radius 34, drawn 6 px higher, so it reaches 43 px above the player) so the two never overlap ([D118](DECISIONS.md#d118-charged-shot-is-green-and-the-shield-ring-moves-out)) |
| `CHT` / `CHTQ` / `CHPW` / `CHPL` / `CHD0` / `CHD1` / `CHMIN` / `CHR0` / `CHR1` / `CHV` / `CHCD` / `CHSL` / `CHPI` / `CHPI0` / `CHW` / `CHB` / `CHBO` / `CHBD` | 1.3 / 0.9 / 0.2 / 0.1 / 120 / 50 / 0.12 / 260 / 1000 / 1500 / 1 / 0.65 / 6 / 2 / 21 / 3 / 12 / 0.75 | Charged Shot (D107, D112; `CHD1` raised from 45 to 50 by D110): seconds to full charge (Quickdraw), Dead Eye's perfect window before and after full, full-charge damage `CHD0+CHD1*rank`, the smallest charge a tap counts as, reach at no charge and at full, bolt speed, cooldown, movement while charging, foes a full shot pierces (`CHPI`) and a tap pierces (`CHPI0`), the bolt's hitting radius, the rank from which the shot is two bolts (`CHB`), how far each bolt sits off the aim line (`CHBO`) and the share of one bolt's damage it carries (`CHBD`, D131) |
| `HVF` | 1.5 | Soul Harvest's floor (D132): a harvest pays at least this many times `p.need`, the experience the current level asks for; below it every gem pays in proportion |
| `RGR` / `PLD` / `PLM` | 0.4 / 1 / 2 | Regeneration (D140): health a second per rank; seconds without moving before rank 5 plants you (`p.stT`, reset by a movement key, `p.rd` or `p.rs`); the factor planting multiplies it by. The ring is drawn in `drawPlayer()` while `p.stT < PLD`, and the rising crosses are `G.fx` entries of kind `plus`, one per health point healed |
| `LHW` / `MUSV` | 0.3 / 0.34 | Settings (D144): the share of maximum health below which `lowHpFx()` pulses the screen edges red, and the music's full volume, which the music slider (`volM`) scales; sound effects are their usual volume (`SV[k]` or 0.38) times `volS` |
| `HT0` / `HT1` | 4 / 15 | The first-run tip (D147): the run clock second it appears and the one it is gone by; `hintDraw()` fades it in over 0.6 s and out over the last 1.5 s, once per browser (`arcaneHint`), never in a developer run |
| `ACD` / `ACR` | 720 / 40 | The artifact chest (D133): how far from you it is placed, and how close you must walk to open it. It is `G.ac`, drawn by `drawArtChest()`, placed by `dropArtChest()`; its minimap dot and arrow are `#E8384F`. `SFX.chime` is the sound it plays when it appears; `sfx()` ignores a sound that has no entry |
| `p.chg` / `p.ch` / `p.chT` / `p.chM` / `p.dgs` / `p.dgT` / `e.bd` / `e.bq` | 0 or 1 / seconds / seconds / seconds / 0 to 0.5 / seconds / seconds / seconds | Charging, seconds charged, cooldown left and its length (for the bar), Fleetfoot's speed bonus and the time left on it, a foe's remaining bleed and its tick timer. `chargeStart()` / `chargeRelease()` are called by the Mirror Image key's down and up; `rainLand(d)` resolves an Arrow Rain volley; `hurt(e,d,c,src,nc,fc)` takes `fc` to force a critical hit |
| `RTD0` / `RTD1` / `RTCD` / `RTI` / `RTDS` / `RTVAN` / `RTSD` / `RTST` / `RTSP` / `RTSR` / `RTSL` | 100 / 50 / 3 / 0.3 / 0.15 / 0.5 / 15 / 0.4 / 24 / 20 / 3 | Retreat (D104): dash distance is `RTD0+RTD1*rank`, cooldown, safe time after the dash, dash duration, Vanishing step's wander time, a spike's damage (times Arcane Power), a foe's gap between spike hits, spike spacing, spike reach, a spike's lifetime |
| `p.rd` / `p.vsT` / `G.rs` / `e.wn` / `e.rk` | dash state or 0 / seconds / array of spikes / seconds / seconds | Retreat: the dash in progress, the translucent time under Vanishing step, the spikes on the ground, a foe's remaining wander time and its spike cooldown. `retreat()` starts the dash and `retreatStep(dt)` moves it in 8 px steps so it cannot pass through scenery |
| `BLKI` / `BLKR` / `BLKZ` | 1 / 150 / 0.2 | Blink: Phase Walk's invulnerability, Riftlock's radius and its hold |
| `ECHOP` / `TWINP` | 0.5 / 0.2 | The share of your spell damage an image casts at, by Mirror Image path |
| `cast(k,L,o)` | — | `o` is an echoing image, or undefined for the player. It supplies the origin, aims at what is nearest to **it**, and scales damage by `o.ec` |
| `c.ec` | 0 / 0.2 / 0.5 | An image's casting power. 0 means the pre-rank-5 bolt instead |
| `NOVAR` / `NOVAF` / `NOVAP` / `NOVAB` | 150 / 40 / 0.30 / 0.012 | Aegis Nova: radius, the flat floor (× spell damage), the share of maximum health it takes, and the boss's capped share |
| `CDRB` / `CDRF` | 0.9 / 0.3 | Quick Cast multiplies each cooldown by `CDRB` per rank, floored at `CDRF` of base |
| `PSMAX` | mark 5, regen 5, armor 12, cdr 12 | Last rank of each capped passive that still changes anything. **Derived** from `ARMCAP/ARMPR` and `log(CDRF)/log(CDRB)`, so the offer pool follows the caps automatically |
| `WARD_R` | 220 | Warder dome radius |
| `CHIEF_R` | 200 | Warchief aura radius |
| `SCD` / `SCT` / `SCL` / `SCN` | 10 / .4 / 2.5 / 40 | Scorcher (D92, D96): burn damage per tick (× the tier's damage), seconds between ticks, seconds a point lasts once cut off from its elite or orphaned by its death, and the points an elite keeps burning (40 × 24 px = 960 px of trail) |
| `SCSP` / `SCR` | 24 / 20 | Scorcher: px walked between points, and a point's reach in px (the player's 14 is added) |
| `RCH` | `{r: .12, u: .35}` | Rare and Uncommon roll chances |
| `DSC` | `{easy: 1, hard: 1.8, imp: 3}` | Score multiplier per tier |
| Elite multipliers | ×8 HP, ×10 XP, ×1.7 radius, ×1.3 damage | in `spawnE` |
| Enemy cap | 350 | live enemies |
| Class starting speed | 170 | `spd` in the class's row of `CLASSES`: 170 for the Elementalist, **187 for the Ranger** (+10%, D142), **150 for the Paladin** (D123), and a new run reads it. Enemy speed is capped against 170 (`SPDCAP`), so a faster class outruns the cap and a slower one closes on it ([D116](DECISIONS.md#d116-classes-carry-their-own-starting-health-and-speed)) |
| Class card fields | | A row of `CLASSES` carries `n`, `ic`, `c`, `hp`, `spd`, `d` (the description), `s` (the one-line summary shown beside the name) and optionally `art` (drawn) and `hid` (kept as the framework, not offered: the Empty Class). `PCLS()` is the list of classes a player can see (D145) |
| Class starting health | 100 | `hp` in the class's row of `CLASSES`: 100 for the Elementalist and the Ranger, **140 for the Paladin** (D123) |

## Formulas

### Enemy scaling, applied at spawn

```
HP      = base × min(5, 1 + t/300) × difficulty.hp × (elite ? 8 : 1)
speed   = min(158, base × (1 + min(t/600, 0.6)) × difficulty.spd)
damage  = base × (elite ? 1.3 : 1) × (1 + t/900) × difficulty.dmg
XP      = base × min(5, 1 + t/300) × (elite ? 10 : 1) × difficulty.xp
```

### Tier weighting

```
weight = base × min(1, (t - start)/150 + 0.15) × max(0.25, 1 - (t - start)/420)
```

### Spawn interval

```
t < 300s:  gap = max(0.40, 1.1 × (0.85 - t × 0.0035))
t ≥ 300s:  gap = max(0.15, 0.40 - (t - 300) × 0.0007)
```

then divided by `difficulty.spawn`.

### Spell damage, per hit, before Arcane Power

| Spell | Formula at rank L |
|---|---|
| Fireball | `14 + 4L`, blast radius `48 + 7L`, projectiles `1 + (L≥2) + (L≥4)` |
| Chain Lightning | `10 + 4L`, jumps `2 + L` |
| Frost Cone | `7 + 2.2L` every 0.45s, reach `125 + 14L`, arc 66° |
| Thorn Wreath | `6 + 3L`, leaves `2 + L`, orbit radius `70 + 4L` (× `LFR` with Thornburst) |
| Arcane Missile | `16 + 6L` |
| Gravity Well (Crush) | `8 + 2.4L` every 0.5s |
| Consecration | `5 + 2.5L` every 0.5s, radius `95 + 6L` |
| Oathblade | `20 + 6L`, reach `88 + 6L`, arc 108° |
| Aegis Hurl | `22 + 7L` per strike, strikes 3, 3, 4, 4, 5 |
| Divine Smite | `32 + 9L` |
| Greet the Dawn | `92 + 28.75L`, reach `210 + 10L` |

Rank 5 multiplies that spell's cast interval by 0.85.

### Passives

| Passive | Per rank |
|---|---|
| Arcane Power | `×1.2` damage, compounding |
| Quick Cast | `×0.9` cast interval, compounding, floor 0.3 |
| Swift Boots | `×1.08` move speed, compounding |
| Gem Magnet | `+0.4` pickup multiplier on a 90px base |
| Vitality | `+25` max health, heals 25 |
| Regeneration | `+0.4` (`RGR`) health per second, pauses 3s after a hit, caps at rank 5, where standing still for `PLD` (1s) doubles it (`PLM`) |
| Armor | `×(1 − min(0.6, 0.05 × rank))` on each hit, never below 1 damage |
| Radiant Ward | ward cap `(0.1 + 0.1 × rank) × max health`, caps at rank 5 |

### Scoring and levelling

```
score  = (kills × 10 + seconds × 4 + level × 25) × tier × (finished ? 1.3 : 1)
nextXP = floor(previous × 1.35 + 4),  starting at 5
```

XP thresholds: 5, 10, 17, 26, 39, 56, 79, 110, 152, 209, 286, …

## Local storage

| Key | Holds |
|---|---|
| `arcaneName` | Player name |
| `arcaneDiff` | Selected difficulty index |
| `arcaneKeys` | Custom key bindings |
| `arcaneRuns` | Best-runs board, top 10 |
| `arcaneMute` | Mute toggle |
| `arcaneLowHp` | Low-health warning, `0` when switched off |
| `arcaneVolM` / `arcaneVolS` | Music and effects volume, 0 to 1 (1 is the level before sliders existed) |
| `arcaneHint` | `1` once the first-run tip has been shown |
| `arcaneSeen` | Which powers the glossary has unlocked |

## Assets

`assets/music.mp3` (96kbps, 2.4MB), `assets/eviscerate.mp3` (3.2 s, stereo 96kbps, the first 3.2 s of a longer supplied recording, [D136](DECISIONS.md#d136-the-eviscerate-sound-and-a-credits-file)), `assets/pull_in.mp3` (0.72 s, stereo 96kbps, replaced in [D138](DECISIONS.md#d138-a-new-soul-harvest-sound)), `assets/heartbeat.mp3` (three beats, 2.3 s, mono 96kbps, cut from a longer supplied recording), `assets/chime.mp3` (3.0 s, stereo 96kbps, the first phrase of a 42 s supplied recording, [D135](DECISIONS.md#d135-the-chime)). Everything else is drawn in code. `SFX` maps an effect to its file and `SV` gives any that should not play at the default volume .38 (the heartbeat plays at .6).
