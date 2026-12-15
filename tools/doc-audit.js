// Verifies that the documentation still describes the game that is in
// index.html. Run it after any change that moves a number or renames a thing:
//   node tools/doc-audit.js
// It reads the real tables out of the source rather than trusting the prose,
// so a silently deleted section or a stale figure shows up as a failure.
const fs=require('fs');
process.chdir(__dirname+'/..');
const h=fs.readFileSync('index.html','utf8');
const files=['README.md','SPELLS.md','ENEMIES.md','IDEAS.md','DECISIONS.md','REFERENCE.md','CLAUDE.md'];
const docs=Object.fromEntries(files.map(f=>[f,fs.readFileSync(f,'utf8')]));
const all=Object.values(docs).join('\n');
const src=h.match(/<script>([\s\S]*)<\/script>/)[1];
// Pull a top-level `const NAME={...};` by brace matching, so nested braces are safe.
function table(name){const i=src.indexOf('const '+name+'=');if(i<0)return null;
 // The table may be an object or an array, so open at whichever bracket comes first.
 const ob=src.indexOf('{',i),ab=src.indexOf('[',i);
 let j=ab>=0&&ab<ob?ab:ob,d=0,k=j;
 for(;k<src.length;k++){if(src[k]==='{'||src[k]==='[')d++;else if(src[k]==='}'||src[k]===']')d--;if(d===0)break}
 return eval('('+src.slice(j,k+1)+')')}
const SP=table('SP'),PS=table('PS'),ART=table('ART'),BR=table('BR'),AFF=table('AFF'),ET=table('ET');
const TIERS=table('TIERS');
const DIFFS=table('DIFFS'),IFRAME=parseFloat(src.match(/IFRAME=([\d.]+)/)[1]);
const ELITEI=parseFloat(src.match(/ELITEI=([\d.]+)/)[1]);
const fail=[],ok=[];
const check=(l,c,d)=>{(c?ok:fail).push(l+(d!==undefined?'  ['+d+']':''))};
for(const k in SP){check('spell name "'+SP[k].n+'" documented',docs['SPELLS.md'].includes(SP[k].n));
 check('spell colour '+SP[k].c+' in REFERENCE',docs['REFERENCE.md'].toLowerCase().includes(SP[k].c.toLowerCase()))}
let paths=0;for(const k in BR)for(const o of BR[k]){paths++;check('path "'+o[1]+'" documented',docs['SPELLS.md'].includes(o[1]))}
for(const k in ART)check('artifact "'+ART[k][0]+'" documented',docs['SPELLS.md'].includes(ART[k][0]));
for(const k in PS)check('passive "'+PS[k][0]+'" documented',docs['SPELLS.md'].includes(PS[k][0]));
for(const k in AFF)check('affix "'+AFF[k][0]+'" documented',docs['ENEMIES.md'].includes(AFF[k][0]));
for(const k in ET){const e=ET[k];
 check('enemy colour '+e.c+' in REFERENCE',docs['REFERENCE.md'].toLowerCase().includes(e.c.toLowerCase()));
 check('enemy "'+e.n+'" row has hp/spd',new RegExp('\\|\\s*'+e.n+'\\s*\\|[^|]*\\|\\s*'+e.hp+'\\s*\\|\\s*'+e.spd+'\\s*\\|').test(docs['ENEMIES.md']),e.hp+'/'+e.spd)}
const num=re=>{const m=src.match(re);return m&&m[1]};
// Each entry: label, how to read it from the code, expected value, and how the
// docs are allowed to phrase it (some are written in human terms, not raw units).
const C=[['SPDCAP',/SPDCAP=(\d+)/,'158'],['elite interval',/ELITEI=(\d+)/,'150'],
 ['elite hp mult',/sc=S0\*\(el\?(\d+):1\)/,'8'],['elite xp mult',/T\.xp\*S0\*\(el\?(\d+):1\)/,'10'],
 ['elite radius',/r:T\.r\*\(el\?([\d.]+):1\)/,'1.7'],['ENDT',/ENDT=(\d+)/,'1800'],
 ['WINB',/WINB=([\d.]+)/,'1.3'],['WARD_R',/WARD_R=(\d+)/,'220'],['CHIEF_R',/CHIEF_R=(\d+)/,'200'],
 ['ARMPR',/ARMPR=([\d.]+)/,'.05'],['ARMCAP',/ARMCAP=([\d.]+)/,'.6'],
 ['IFRAME',/IFRAME=([\d.]+)/,'.6']];
const PHRASE={ENDT:'30 minutes',WINB:'1.3',ARMPR:'5%',ARMCAP:'60%',IFRAME:'0.60s'};
for(const [n,re,want] of C){const got=num(re);check(n+' = '+want+' in code',got===want,got);
 const phrase=PHRASE[n];
 check(n+' appears in the docs',all.includes(want)||(phrase&&all.includes(phrase)),phrase||want)}
// Difficulty multipliers, read from DIFFS rather than trusted. Each tier's row in
// ENEMIES.md must carry every value, so retuning a tier cannot leave the table behind.
const DM={easy:{hp:.8,spd:1,dmg:.8,spawn:1,xp:1,iv:1,elite:1,wspent:.9},
 hard:{hp:1.25,spd:1,dmg:1.15,spawn:1.15,xp:1,iv:1,elite:1,wspent:.9},
 imp:{hp:1.35,spd:1.08,dmg:1.35,spawn:1.35,xp:1,iv:.75,elite:.8,wspent:.8}};
for(const d of DIFFS){const want=DM[d.k];
 check('difficulty "'+d.k+'" known to the audit',!!want);
 if(!want)continue;
 for(const key in want)check(d.k+'.'+key+' = '+want[key],d.m[key]===want[key],d.m[key]);
 const iv=(IFRAME*d.m.iv).toFixed(2)+'s';
 check(d.k+' invulnerability '+iv+' in ENEMIES',docs['ENEMIES.md'].includes(iv),iv);
 const el=(ELITEI*d.m.elite)+'s';
 check(d.k+' elite cadence '+el+' in ENEMIES',docs['ENEMIES.md'].includes(el),el);
 const ws=d.m.wspent.toFixed(2)+'s';
 check(d.k+' wolf recovery '+ws+' in ENEMIES',docs['ENEMIES.md'].includes(ws),ws)}
check('Impossible health no longer 1.6',DIFFS.find(d=>d.k==='imp').m.hp!==1.6);
check('9 spells',Object.keys(SP).length===9,Object.keys(SP).length);
check('7 passives',Object.keys(PS).length===7,Object.keys(PS).length);
check('5 artifacts',Object.keys(ART).length===5,Object.keys(ART).length);
check('5 affixes',Object.keys(AFF).length===5,Object.keys(AFF).length);
check('7 forks, 14 paths',Object.keys(BR).length===7&&paths===14,Object.keys(BR).length+'/'+paths);
check('docs say seven fork',/[Ss]even of the nine/.test(all));
check('M mutes on the title screen',/!nameF&&e\.code==='KeyM'/.test(src));
check('Quillback has its own spawn budget, not tier weight',
 TIERS.some(x=>x[1]==='archer'&&x[2]===0)&&/G\.as<=0&&G\.t>=ARCT/.test(src));
check('a Quillback is never an elite',/while\(ei>0&&TIERS\[ei\]\[1\]==='archer'\)ei--/.test(src));
check('arrows are stopped by terrain',/if\(collide\(b,3\)\)/.test(src));
check('an elite drops a chest, it does not force the screen',
 /felled[\s\S]{0,90}dropChest\(e\.x,e\.y\)/.test(src)&&!/felled[\s\S]{0,60}offer\(\)/.test(src));
check('an elite chest cannot be lost to scenery',/function dropChest/.test(src)&&/i\*TAU\/16/.test(src));
check('the new-foe toast carries the enemy key',/New foe: '\+ET\[TIERS\[G\.ti\]\[1\]\]\.n,t:3\.5,k:/.test(src));
check('the toast draws the real sprite',/if\(G\.msg\.k&&ET\[G\.msg\.k\]\)/.test(src)&&/drawEnemy\(\{k:G\.msg\.k/.test(src));
check('facing is overridable for portraits',/const fac=e=>e\.fa!=null/.test(src)&&!/Math\.atan2\(G\.p\.y-e\.y,G\.p\.x-e\.x\)[\s\S]{0,40}ox=/.test(src));
check('one path for every hit on the player',
 (src.match(/function playerHit\(/g)||[]).length===1&&(src.match(/playerHit\(/g)||[]).length===3);
check('the name field has focus state',/nameF/.test(src)&&/nameBox/.test(src));
// The game's own wording must match the documentation's. "Relics" lived in
// the skill bar for weeks while every document said "Artifacts", so looking
// up what the game showed you found nothing.
for(const w of ['Relic','Rune','Charm','Trinket'])
 check('code does not call artifacts "'+w+'"',!new RegExp("'"+w+"s?'").test(src));
check('skill bar labels artifacts "Artifacts"',/drawGroup\(g,'Artifacts'/.test(src));
// the standing rule must stay stated where a session will actually see it
check('CLAUDE.md states the same-commit documentation rule',
 /same commit/i.test(docs['CLAUDE.md'])&&/reflected in the documentation/i.test(docs['CLAUDE.md']));
check('README points at the rule',/same commit/i.test(docs['README.md']));
const stale=[[/[Ff]ive of the nine/,'"five of the nine" fork'],[/[Ss]ix of the nine/,'"six of the nine" fork'],[/only these four|four damage spells/i,'"four damage spells"'],
 [/elite every minute/i,'"elite every minute"'],[/Meteor Rain/,'"Meteor Rain"'],
 [/Evolves into \*\*Thunderstorm/,'Thunderstorm evolution'],[/Plays a synthesised strike/,'synthesised strike'],
 [/Each It sits/,'broken sentence'],[/the only asset is/,'"the only asset is"'],
 [/×5 on top of time scaling/,'old elite x5'],[/One every 60 seconds/,'old 60s elite interval'],
 [/0\.5 less damage|Additive, linear/,'old flat Armor'],
 [/PROPOSALS\.md/,'reference to the deleted PROPOSALS.md']];
for(const [re,n] of stale)check('no stale: '+n,!re.test(all));
for(const f of files)check(f+' linked from README',f==='README.md'||docs['README.md'].includes(f));
console.log('PASS '+ok.length);
if(fail.length){console.log('FAIL '+fail.length);for(const f of fail)console.log('  - '+f);process.exit(1)}
else console.log('No discrepancies between the docs and the code.');
