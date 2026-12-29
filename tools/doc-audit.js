// Verifies that the documentation still describes the game that is in
// index.html. Run it after any change that moves a number or renames a thing:
//   node tools/doc-audit.js
// It reads the real tables out of the source rather than trusting the prose,
// so a silently deleted section or a stale figure shows up as a failure.
const fs=require('fs');
process.chdir(__dirname+'/..');
const h=fs.readFileSync('index.html','utf8');
const files=['README.md','SPELLS.md','ENEMIES.md','IDEAS.md','DECISIONS.md','REFERENCE.md','CLAUDE.md','PLAYBOOK.md'];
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
// The cheapest possible guard against committing a game that cannot run.
// A syntax error anywhere in index.html used to pass all 170 checks, because
// nothing ever asked the source to parse.
let parses=true,parseErr='';
try{new Function(src)}catch(e){parses=false;parseErr=e.message}

const check=(l,c,d)=>{(c?ok:fail).push(l+(d!==undefined?'  ['+d+']':''))};
check('index.html parses',parses,parseErr||undefined);
for(const k in SP){check('spell name "'+SP[k].n+'" documented',docs['SPELLS.md'].includes(SP[k].n));
 check('spell colour '+SP[k].c+' in REFERENCE',docs['REFERENCE.md'].toLowerCase().includes(SP[k].c.toLowerCase()))}
let paths=0;for(const k in BR)for(const o of BR[k]){paths++;check('path "'+o[1]+'" documented',docs['SPELLS.md'].includes(o[1]))}
for(const k in ART)check('artifact "'+ART[k][0]+'" documented',docs['SPELLS.md'].includes(ART[k][0]));
for(const k in PS)check('passive "'+PS[k][0]+'" documented',docs['SPELLS.md'].includes(PS[k][0]));
for(const k in AFF)check('affix "'+AFF[k][0]+'" documented',docs['ENEMIES.md'].includes(AFF[k][0]));
const mmss=t=>Math.floor(t/60)+':'+String(t%60).padStart(2,'0');
const tierOf=k=>TIERS.find(x=>x[1]===k);
for(const k in ET){const e=ET[k],T=tierOf(k);
 check('enemy colour '+e.c+' in REFERENCE',docs['REFERENCE.md'].toLowerCase().includes(e.c.toLowerCase()));
 check('enemy "'+e.n+'" has a tier entry',!!T);
 if(!T)continue;
 // Every documented column, in order, so no stat can drift unnoticed. This
 // used to check hp and speed alone, and a mutation test found that changing
 // an ogre's damage, a troll's XP or an orc's radius passed silently.
 const want=[mmss(T[0]),e.hp,e.spd,e.dmg,e.r,e.xp,T[2]];
 const row=new RegExp('\\|\\s*'+e.n+'\\s*\\|'+want.map(v=>'\\s*'+String(v).replace('.','\\.')+'\\s*\\|').join(''));
 check('enemy "'+e.n+'" row matches the code',row.test(docs['ENEMIES.md']),want.join(' | '))}
// Every number a card claims must appear near that thing in the docs. The
// docs are allowed their own phrasing, so "+20% spell damage" is satisfied by
// "x1.2" as well as "20%"; what is not allowed is the number simply being
// absent, or stale. Checked at every mention of the name, since the first one
// is often a passing reference in some other entry.
// A number, and whether the card wrote it as a percentage. Only a percentage
// may also be stated as a multiplier: "+8%" is satisfied by "x1.08", but a
// flat "+0.2 HP per second" must appear as 0.2 and nothing else. Expanding
// every number to four renderings let a changed figure find a match in some
// neighbouring row by coincidence.
const nums=t=>{const o=new Map();
 for(const m of t.matchAll(/(\d+(?:\.\d+)?)(%?)/g))if(!o.has(m[1])||m[2])o.set(m[1],!!m[2]);
 return [...o]};
const forms=([v,pct])=>{const n=parseFloat(v),o=[v];
 if(pct&&n<100)o.push(String(+(1+n/100).toFixed(4)),String(+(1-n/100).toFixed(4)));
 return [...new Set(o)]};
const has=(w,v)=>forms(v).some(f=>new RegExp('(^|[^\\d.])'+f.replace('.','\\.')+'([^\\d]|$)').test(w));
const label=ns=>ns.map(x=>x[0]+(x[1]?'%':'')).join(', ');
function nearName(doc,name,ns){const at=[];let i=doc.indexOf(name);
 while(i>=0){at.push(i);i=doc.indexOf(name,i+1)}
 if(!at.length)return 'the name is not in the document';
 // Only the line the name sits on. Anything wider reads its neighbours and
 // finds a coincidental match: a 600-char window let "Swift Boots +8%" be
 // satisfied by the x1.2 in Arcane Power's row, and a 240-char one let
 // Regeneration's 0.9 be satisfied by Quick Cast's x0.9 two rows down. Every
 // entry in the game states its own numbers on its own line, so this costs
 // nothing and closes the hole.
 const scopes=at.map(p=>{const a=doc.lastIndexOf('\n',p)+1,b=doc.indexOf('\n',p);
  return doc.slice(a,b<0?doc.length:b)});
 const miss=ns.filter(v=>!scopes.some(w=>has(w,v)));
 return miss.length?'missing '+label(miss):null}
for(const [obj,ni,di,doc,dn] of [[PS,0,1,docs['SPELLS.md'],'SPELLS.md'],
 [ART,0,1,docs['SPELLS.md'],'SPELLS.md'],[AFF,0,3,docs['ENEMIES.md'],'ENEMIES.md']])
 for(const k in obj){const n=nums(obj[k][di]);if(!n.length)continue;
  const r=nearName(doc,obj[k][ni],n);
  check('"'+obj[k][ni]+'" numbers ('+label(n)+') in '+dn,!r,r||undefined)}
for(const k in BR)for(const o of BR[k]){const n=nums(o[3]);if(!n.length)continue;
 const r=nearName(docs['SPELLS.md'],o[1],n);
 check('"'+o[1]+'" numbers ('+label(n)+') in SPELLS.md',!r,r||undefined)}
const num=re=>{const m=src.match(re);return m&&m[1]};
// Each entry: label, how to read it from the code, expected value, and how the
// docs are allowed to phrase it (some are written in human terms, not raw units).
// label, how to read it from the code, the expected value, then the exact
// wording the docs must carry and which file must carry it. The phrase is
// mandatory: this used to accept the bare value anywhere in any document,
// which meant "elite HP x8" was satisfied by the digit 8 appearing somewhere
// in 7,000 lines of prose. It checked nothing.
const C=[['SPDCAP',/SPDCAP=(\d+)/,'158','capped at 158','ENEMIES.md'],
 ['elite interval',/ELITEI=(\d+)/,'150','150s','ENEMIES.md'],
 ['elite hp mult',/sc=S0\*\(el\?(\d+):1\)/,'8','**\u00d78**','ENEMIES.md'],
 ['elite xp mult',/T\.xp\*S0\*\(el\?(\d+):1\)/,'10','**\u00d710**','ENEMIES.md'],
 ['elite radius',/r:T\.r\*\(el\?([\d.]+):1\)/,'1.7','**\u00d71.7**','ENEMIES.md'],
 ['WINB',/WINB=([\d.]+)/,'1.3','1.3','ENEMIES.md'],
 ['WARD_R',/WARD_R=(\d+)/,'220','radius 220','ENEMIES.md'],
 ['CHIEF_R',/CHIEF_R=(\d+)/,'200','radius 200','ENEMIES.md'],
 ['ARMPR',/ARMPR=([\d.]+)/,'.05','5%','SPELLS.md'],
 ['ARMCAP',/ARMCAP=([\d.]+)/,'.6','60%','SPELLS.md'],
 ['IFRAME',/IFRAME=([\d.]+)/,'.6','0.60s','ENEMIES.md'],
 ['artifact boon interval',/G\.boon\+=(\d+)/,'300','every 5 minutes','SPELLS.md'],
 ['chest pickup radius',/<(\d+)\*\d+\)\{c\.got=1/,'34','34px','REFERENCE.md'],
 ['timed chest interval',/G\.chT=(\d+)/,'40','40s','REFERENCE.md'],
 ['timed chest cap',/G\.ch\.length<(\d)/,'3','three-chest cap','ENEMIES.md']];
// Behaviour tuned inside an object literal is still behaviour the docs state.
const lit=(name,key)=>{const m=src.match(new RegExp(name+'=\\{[^}]*\\b'+key+':([\\d.]+)'));return m&&m[1]};
const BEH=[['ARC','stand','300','300px'],['ARC','back','235','235px'],['ARC','draw','.75','0.75s'],
 ['ARC','cool','2.1','2.1s'],['ARC','speed','330','330 px/s'],['ARC','reach','780','780px'],
 ['WLF','range','190','190px'],['WLF','wind','.45','0.45s'],['WLF','leap','.35','0.35s'],
 ['WLF','cool','2.2','2.2s'],['WLF','speed','520','520 px/s'],['WLF','bite','1.6','1.6']];
for(const [t,k,want,phrase] of BEH){const got=lit(t,k);
 check(t+'.'+k+' = '+want+' in code',got===want,got);
 check(t+'.'+k+' stated as "'+phrase+'" in ENEMIES',docs['ENEMIES.md'].includes(phrase))}
// The Warchief's buff is two bare multipliers in the middle of the enemy
// loop, which the affix description does not carry a number for.
check('Warchief speed buff x1.3',/if\(e\.bf\)s=Math\.min\(s\*1\.3,SPDCAP\)/.test(src));
check('Warchief damage buff x1.2',(src.match(/e\.bf\?1\.2:1/g)||[]).length===2);
check('Warchief buffs stated in ENEMIES',
 docs['ENEMIES.md'].includes('30% faster')&&docs['ENEMIES.md'].includes('20% harder'));
const ARCT=num(/ARCT=(\d+)/),ARCR=num(/ARCR=([\d.]+)/);
check('first Quillback at 135s',ARCT==='135',ARCT);
check('Quillback refill 2.5s',ARCR==='2.5',ARCR);
check('both stated in ENEMIES',docs['ENEMIES.md'].includes('2:15')&&docs['ENEMIES.md'].includes('2.5s'));
check('arrow damage 1.15x its contact damage',
 /d:e\.dmg\*1\.15/.test(src)&&docs['ENEMIES.md'].includes('1.15'));
const USED=['SPDCAP','ELITEI','IFRAME','WARD_R','CHIEF_R','ARMPR','ARMCAP','WINB',
 'ARCT','ARCR','NOVAR','NOVAF','NOVAP','NOVAB','ECHOP','TWINP','PARAC','BLKI','BLKR','BLKZ',
 'BOSST','BOSSENR','BOSSENR2','BOSSHP','CDRB','CDRF','PSMAX','ARC','WLF','BOSS','DSC'];
for(const n of USED){const uses=(src.match(new RegExp('\\b'+n+'\\b','g'))||[]).length;
 check('constant '+n+' is read somewhere, not just declared',uses>=2,uses+' mention(s)')}
for(const [n,re,want,phrase,file] of C){const got=num(re);
 check(n+' = '+want+' in code',got===want,got);
 check(n+' stated as "'+phrase+'" in '+file,docs[file].includes(phrase),phrase)}
// Difficulty multipliers, read from DIFFS rather than trusted. Each tier's row in
// ENEMIES.md must carry every value, so retuning a tier cannot leave the table behind.
const DM={easy:{hp:.8,spd:1,dmg:.8,spawn:1,xp:1,iv:1,elite:1,wspent:.9,arch:2,as:1,ad:1},
 hard:{hp:1.25,spd:1,dmg:1.15,spawn:1.15,xp:1,iv:1,elite:1,wspent:.9,arch:3,as:1.1,ad:.9},
 imp:{hp:1.35,spd:1.08,dmg:1.35,spawn:1.35,xp:1,iv:.75,elite:.8,wspent:.8,arch:6,as:1.15,ad:.85}};
for(const d of DIFFS){const want=DM[d.k];
 check('difficulty "'+d.k+'" known to the audit',!!want);
 if(!want)continue;
 for(const key in want)check(d.k+'.'+key+' = '+want[key],d.m[key]===want[key],d.m[key]);
 const iv=(IFRAME*d.m.iv).toFixed(2)+'s';
 check(d.k+' invulnerability '+iv+' in ENEMIES',docs['ENEMIES.md'].includes(iv),iv);
 const el=(ELITEI*d.m.elite)+'s';
 check(d.k+' elite cadence '+el+' in ENEMIES',docs['ENEMIES.md'].includes(el),el);
 const ws=d.m.wspent.toFixed(2)+'s';
 check(d.k+' wolf recovery '+ws+' in ENEMIES',docs['ENEMIES.md'].includes(ws),ws);
 const asp=+(330*d.m.as).toFixed(1)+' px/s',dr=(.75*d.m.ad).toFixed(2)+'s';
 check(d.k+' arrow speed '+asp+' and draw '+dr+' in ENEMIES',docs['ENEMIES.md'].includes(asp)&&docs['ENEMIES.md'].includes(dr),asp+' '+dr);
 check(d.k+' archer cap '+d.m.arch+' in ENEMIES',
  new RegExp('\\b'+d.m.arch+' on '+{easy:'Easy',hard:'Hard',imp:'Impossible'}[d.k]).test(docs['ENEMIES.md']),d.m.arch)}
check('archer arrow speed and draw are applied, not just declared',
 /ARC\.speed\*DF\(\)\.as,vy:Math\.sin\(a\)\*ARC\.speed\*DF\(\)\.as/.test(src)&&/l:ARC\.reach\/\(ARC\.speed\*DF\(\)\.as\)/.test(src)&&/e\.at=ARC\.draw\*DF\(\)\.ad/.test(src)&&/1-e\.at\/\(ARC\.draw\*DF\(\)\.ad\)/.test(src));
check('the boss is no longer a 62px/s walk, and is capped when enraged',
 /const BOSS=\{spd:105,/.test(src)&&/\| Speed \| 105 \(90 before D93, 62 before D68\)/.test(docs['ENEMIES.md'])&&/\| Speed \| 105 \| 152\.25 \| 158 \(199\.5 uncapped\)/.test(docs['ENEMIES.md']));
check('the death event: named by every caller, kept, announced, saved and shown',
 /function die\(src,hd\)/.test(src)&&/thornfall:death/.test(src)&&/else\{die\(src,hd\);end\(\);return 1\}/.test(src)
 &&/thorn nova'\)/.test(src)&&/a root shard'/.test(src)&&/'a root surge'\)/.test(src)&&/playerHit\(hd,e\.boss\?'Bramblewrath'/.test(src)&&/else if\(G\.death\)r\.by=G\.death\.by/.test(src)&&/'Slain by '\+G\.death\.by/.test(src)
 &&docs['REFERENCE.md'].includes('thornfall:death'));
check('right-click is refused and held keys dropped',/addEventListener\('contextmenu',e=>\{e\.preventDefault\(\);K=\{\}\}\)/.test(src)&&/e\.button===2/.test(src)&&/Right-click/.test(docs['README.md']));
// --- Shrines (D69). Each line is asserted where it is applied, not just declared.
const SH1=num(/SHR1=(\d+)/),SHT=num(/SHRT=(\d+)/);
check('shrines: 120s to the first, 150s between',SH1==='120'&&SHT==='150'&&/\*\*120 seconds\*\*/.test(docs['SPELLS.md'])&&/\*\*150 seconds\*\*/.test(docs['SPELLS.md']),SH1+' '+SHT);
check('shrines spawn off-screen, one at a time, until the bargain is taken',/G\.shT-=dt;if\(G\.shT<=0&&!G\.sh\.length\)\{const ok=Object\.keys\(SHR\)\.filter\(shOk\)/.test(src)&&/G\.shT=SHRT;G\.sh\.push\(\{x,y,k:ok\[/.test(src));
check('touching a shrine asks, and a refused one stays locked until you leave',/d2<40\*40&&S==='play'&&shOk\(q\.k\)\)\{G\.shr=q/.test(src)&&/if\(q\.lock\)\{if\(d2>140\*140\)q\.lock=0\}/.test(src)&&/else if\(c\.t==='shR'\)\{if\(G\.shr\)G\.shr\.lock=1/.test(src));
check('the price is charged: accepting sets the curse',/if\(c\.t==='shA'\)\{G\.cs\[c\.k\]=1;/.test(src));
check('the boon is paid at once, as a choice among paths already taken',/else if\(c\.t==='br2'\)\{p\.br2\[c\.k\]=c\.b/.test(src)&&/el=twinPool\(\)/.test(src)&&/choices=el\.map\(k=>\(\{t:'br2'/.test(src)&&/twinOffer\(\);return\}/.test(src)&&!/\bp\.tw\b/.test(src));
check('a shrine neither appears nor answers until a skill has one path',/const shOk=k=>!G\.cs\[k\]&&\(k!=='twin'\|\|twinPool\(\)\.length\)/.test(src)&&/S==='play'&&shOk\(q\.k\)\)\{G\.shr=q/.test(src)&&/Object\.keys\(BR\)\.filter\(k=>\(\(p\.sp\[k\]\|\|0\)>=5\|\|\(p\.ps\[k\]\|\|0\)>=5\)&&p\.br\[k\]&&!p\.br2\[k\]\)/.test(src)&&/until at least one skill has taken a path/.test(docs['SPELLS.md']));
check('elites roll a different second affix under the curse',/if\(el&&ne\.af&&G\.cs\.twin\)\{const o=AFFK\.filter\(q=>q!==ne\.af\)/.test(src)&&/ne\.af2=o\[/.test(src));
check('every fork read goes through HF, every affix read through AFH',!/\bp\.br\.\w+\s*===/.test(src)&&!/\b(e|w)\.af\s*===\s*'/.test(src)&&/const HF=/.test(src)&&/const AFH=/.test(src));
check('Warchief is not an else-if behind Warder',!/else if\(AFH\(w,'chief'\)/.test(src)&&/if\(AFH\(w,'chief'\)\)for/.test(src));
check('a second affix gets its own mark and its own name',/if\(e\.af2\)affix\(e,t,e\.af2\)/.test(src)&&/AFI\(e\)\+' '\+AFN\(e\)/.test(src));
check('every curse taken is shown while it is on, one line each',/SHR\[k\]\.tag,14,ty\);ty\+=16/.test(src));
check('shrines are in all the documents',/## Shrines and Twin Paths/.test(docs['SPELLS.md'])&&/### The shrine's curse/.test(docs['ENEMIES.md'])&&/Shrine of Twin Paths/.test(docs['README.md'])&&/\| `SHR` \|/.test(docs['REFERENCE.md'])&&/## More shrines/.test(docs['IDEAS.md']));
// --- The end-screen timeline (D70). Recording and drawing are asserted where they happen.
check('timeline: a spell is marked when first taken, an evolution at rank 5 with no fork',/if\(!p\.sp\[c\.k\]\)mark\('sp',SP\[c\.k\]\.n,SP\[c\.k\]\.ic\)/.test(src)&&/if\(p\.sp\[c\.k\]===5&&!BR\[c\.k\]\)mark\('ev',SP\[c\.k\]\.ev/.test(src));
check('timeline: paths, artifacts and the bargain are marked',(src.match(/mark\('br',o\[1\],o\[2\]\)/g)||[]).length===2&&/mark\('ar',ART\[c\.k\]\[0\],ART\[c\.k\]\[2\]\)/.test(src)&&/mark\('sh',SHR\[c\.k\]\.n/.test(src));
check('timeline: the boss and the end are marked',/mark\('bs','Bramblewrath'/.test(src)&&/if\(win\)mark\('win','Victory'.*else mark\('death','Death'/.test(src));
check('timeline: a Second Heart save is marked in the branch that revives, and stands alone',/p\.rev--;[^\n]*\n?[^\n]*mark\('rv','Saved by Second Heart','\\u\{1FAC0\}'\);G\.msg=\{s:'Your second heart beats'/.test(src)&&/e\.k==='bs'\|\|e\.k==='rv',groups=\[\]/.test(src)&&/## D89: The timeline marks Second Heart's save/.test(docs['DECISIONS.md'])&&/each time Second Heart saves you/.test(docs['README.md']));
check('shrine badge: the icon is centred on the text and the padding is even (D90)',/bw=tw\+50,bx=x-bw\/2/.test(src)&&/icon\(sh\.ic,bx\+22,by\+6\.5,17,'center',20\)/.test(src)&&/ctx\.fillText\(sh\.s,bx\+36,by\+5\)/.test(src)&&/## D90: The shrine badge's icon is centred by measurement/.test(docs['DECISIONS.md']));
// --- Classes and tags (D97).
check('classes: every spell, passive and artifact has a tag that is shared or a class in CLASSES, and no tag is stale',(()=>{
 const t=src.match(/const TAG=\{sp:\{([^}]*)\},\s*ps:\{([^}]*)\},\s*ar:\{([^}]*)\}\};/);if(!t)return false;
 const ids=s=>[...s.matchAll(/(\w+):'([a-z]+)'/g)].map(m=>[m[1],m[2]]);const cls=table('CLASSES')?Object.keys(table('CLASSES')):[];
 return [[SP,t[1]],[PS,t[2]],[ART,t[3]]].every(([tab,txt])=>{const l=ids(txt);const ks=Object.keys(tab);
 return l.length===ks.length&&ks.every(k=>l.some(([n,v])=>n===k&&(v==='shared'||cls.includes(v))))})})());
check('classes: the offers respect the tags, and a new player is the default class',
 /for\(const k in SP\)if\(canTake\('sp',k\)&&/.test(src)&&/for\(const k in PS\)if\(canTake\('ps',k\)&&/.test(src)&&/Object\.keys\(ART\)\.filter\(k=>canTake\('ar',k\)\)/.test(src)&&/const tagOk=\(t,k,c\)=>\{const g=TAG\[t\]\[k\];return g==='shared'\|\|g===c\};\s*const canTake=\(t,k\)=>tagOk\(t,k,G\.p\.cls\);/.test(src)&&/cls:curCls,face:1/.test(src)&&/const CLASSES=\{elementalist:\{n:'Elementalist'/.test(src)&&/fmt:'thornfall-run',v:1,cls:p\.cls,/.test(src));
check('classes: documents list the tags and the class',/## Classes and tags/.test(docs['SPELLS.md'])&&/\| Elementalist \| Fireball, Frost Cone, Chain Lightning, Thorn Wreath, Gravity Well, Arcane Missile, Mirror Image, Blink \|/.test(docs['SPELLS.md'])&&/## D97: Classes and tags/.test(docs['DECISIONS.md'])&&/## More classes/.test(docs['IDEAS.md'])&&/`TAG` \/ `canTake\(t,k\)`/.test(docs['REFERENCE.md']));
// --- The class screen and the Empty Class (D98).
check('start screen: the title leads to it by Enter and by the Start Game button, and Begin Run and Enter start only a playable class',
 /if\(S==='title'\)\{if\(e\.code==='Enter'\)\{S='setup';setTab=0\}/.test(src)&&/else if\(hit\(startBtn\)\)\{S='setup';setTab=0\}/.test(src)&&/else if\(S==='setup'\)\{const ids=PCLS\(\);\s*if\(e\.code==='Escape'\)S='title';\s*else if\(e\.code==='Enter'\)\{if\(clsPlayable\(curCls\)\)start\(\)\}/.test(src)&&/clsGo=btn\(by,'Begin Run',ok\?'#7dff8a':'#6c7168',220,px\+pw-pad-110\);if\(!ok\)clsGo=null;/.test(src)&&/else if\(clsGo&&hit\(clsGo\)\)start\(\)/.test(src));
check('start screen: the three tabs each choose what they say, and the title menu has all five buttons',
 /\['Start Game','#7dff8a',b=>startBtn=b\]/.test(src)&&/\['Developer Panel','#FF8DA1',b=>dvBtn=b\]/.test(src)&&/const t=setTabs\.find\(hit\),b=clsBox\.find\(hit\),d=dbox\.find\(hit\);if\(t\)setTab=t\.i;else if\(b\)setCls\(b\.id\);else if\(d\)diff=d\.i/.test(src)&&/setTab===0\)setCls\(ids\[\(ids\.indexOf\(curCls\)\+d\+ids\.length\)%ids\.length\]\);else if\(setTab===2\)diff=\(diff\+d\+3\)%3/.test(src)&&/setTab===1&&e\.key&&e\.key\.length===1&&pname\.length<14&&/.test(src)&&/setTab=\(setTab\+\(e\.code==='ArrowUp'\?2:1\)\)%3/.test(src));
check('start screen: the choice is saved and restored, a run starts as the chosen class',
 /const setCls=id=>\{curCls=id;try\{localStorage\.setItem\('arcaneClass',id\)\}/.test(src)&&/const c=localStorage\.getItem\('arcaneClass'\);if\(CLASSES\[c\]\)curCls=c/.test(src)&&/localStorage\.setItem\('arcaneName',pname\);localStorage\.setItem\('arcaneDiff',diff\)/.test(src));
check('start screen: documents describe it, and the difficulty lines read as chosen',/Start Game screen/.test(docs['README.md'])&&/setupScreen\(\)/.test(docs['REFERENCE.md'])&&/## D100: The start menu and the Start Game screen/.test(docs['DECISIONS.md'])&&/d:'Sturdier foes'/.test(src)&&/d:'Thicker, faster, and even less forgiving of a hit'/.test(src));
check('ranger: drawn and selectable, playable only through the damage spell tagged to him, and the game draws him by class',
 Object.keys(table('CLASSES')).includes('ranger')&&/ranger:\{n:'Ranger',ic:'\\u\{1F33F\}',c:'#7DD96A',art:1,/.test(src)&&/function drawChar\(p,t\)\{if\(p\.cls==='ranger'\)return drawRanger\(p,t\);/.test(src)&&/function drawRanger\(p,t\)/.test(src)&&/#768705/.test(src)&&/#d93d09/.test(src)&&/p\.cls==='ranger'\?'#6bd86a':p\.cls==='paladin'\?'#FFD36E':'#8a6bff'/.test(src)&&/if\(c\.art\)\{ctx\.save\(\);/.test(src)&&/ih=Math\.round\(Math\.min\(122,\(rh-70\*S0-12\*\(nc-1\)\)\/nc\)\)/.test(src)
 &&(src.match(/const TAG=\{sp:\{([^}]*)\}/)[1].match(/'ranger'/g)||[]).length===7&&/const TAG=\{sp:\{volley:'ranger',retreat:'ranger',rain:'ranger',dagger:'ranger',trap:'ranger',rapid:'ranger',charge:'ranger',/.test(src)&&/DMGSP=\{[^}]*volley:1/.test(src));
check('volley: the Ranger\'s spell, fixed 50-degree fan of bolts toward the cursor, stopped by scenery, one foe each unless Impale, drawn and animated',
 SP.volley&&SP.volley.ic==='\u{1F3F9}'&&SP.volley.c==='#7DD96A'&&/BASE=\{[^}]*volley:1\.6/.test(src)&&/const VLN=\[3,3,4,4,5\],VLBR=8,VLARC=30\*Math\.PI\/180,VLSP=420,VLD=15,VLDR=3,VLPI=3;/.test(src)
 &&/else if\(k==='volley'\)\{const n=ev&&HF\('volley','barrage'\)\?VLBR:VLN\[L-1\],a=AIM\(\),pi=ev&&HF\('volley','impale'\)\?VLPI:1;/.test(src)
 &&/const q=a\+\(i-\(n-1\)\/2\)\*VLARC\/\(n-1\);/.test(src)&&/d:\(VLD\+VLDR\*L\)\*D,pi,src:SRC/.test(src)&&/l:ARC\.reach\/VLSP/.test(src)
 &&/if\(b\.k==='vol'&&collide\(b,2\)\)\{b\.l=-1;continue\}/.test(src)&&/else if\(b\.k!=='vol'&&b\.k!=='chs'\)e\.sl=1\.5;/.test(src)
 &&/if\(!o\)p\.shot=0;/.test(src)&&/p\.inv-=dt;p\.shot\+=dt;/.test(src)&&/for\(const k of\['fire','bolt','grav','missile','volley','rain','dagger','trap','oath','aegis','smite'\]\)/.test(src)
 &&/const shot=p\.shot===undefined\?99:p\.shot,cgf=p\.chg\?Math\.min\(1,p\.ch\/chFull\(\)\):0,rc=Math\.max\(shot<\.35\?Math\.pow\(1-shot\/\.35,2\)\*4:0,cgf\*3\),loaded=shot>\.55,slack=shot<\.12;/.test(src)&&/if\(shot<\.12\)gl\(cx\+f\*35/.test(src)&&/if\(b\.k==='vol'\)\{ctx\.save\(\);/.test(src)
 &&BR.volley.map(x=>x[0]).join()==='barrage,impale'&&BR.volley[1][2]==='\u{1FAB5}'
 &&/if\(b\.k==='vol'\)\{ctx\.save\(\);/.test(src)&&!/if\(b\.k==='vol'\)\{ctx\.save\(\);[\s\S]{0,700}?continue\}[\s\S]{0,0}/.exec(src)[0].includes('createLinearGradient')&&/blink:'elementalist'\}/.test(src.match(/const TAG=[^\n]*/)[0])
 &&/if\(b\.k!=='vol'&&b\.k!=='chs'&&Math\.random\(\)<\.5\)G\.pt\.push\(/.test(src)&&/for\(const b of G\.pr\)if\(b\.k!=='vol'&&b\.k!=='chs'\)gl\(b\.x,b\.y,/.test(src));
check('volley: documents describe it',/### Volley — Common/.test(docs['SPELLS.md'])&&/\*\*Barrage\*\*/.test(docs['SPELLS.md'])&&/Iron Hail/.test(docs['SPELLS.md'])&&/`VLN`/.test(docs['REFERENCE.md'])&&/`p\.shot`/.test(docs['REFERENCE.md'])&&/## D102: Volley, the Ranger's first spell/.test(docs['DECISIONS.md'])&&/Only these thirteen can appear/.test(docs['SPELLS.md'])&&/## D103: Volley tightened/.test(docs['DECISIONS.md'])&&/\*\*Elementalist only\*\*/.test(docs['SPELLS.md'])&&/Mirror Image, Blink \|/.test(docs['SPELLS.md'])&&/ 8 \/ 30° \//.test(docs['REFERENCE.md'])&&/\| Ranger \| Volley, Arrow Rain, Spikes, Cloak and Dagger, Charged Shot, Rapid Fire, Retreat; the passive Marked for Death \|/.test(docs['SPELLS.md']));
check('retreat: the Ranger\'s step back, away from the cursor, a fast dash that scenery stops, safe for 0.3 s, forks into a vanish and a spike path',
 SP.retreat&&SP.retreat.ic==='\u{1F97E}'&&SP.retreat.c==='#D9B36A'&&SP.retreat.ev==='Lightstep'&&/RAR=\{[^}]*retreat:'u'/.test(src)&&!/DMGSP=\{[^}]*retreat/.test(src)
 &&/const RTD0=100,RTD1=50,RTCD=3,RTI=\.3,RTDS=\.15,RTVAN=\.5,RTSD=15,RTST=\.4,RTSP=24,RTSR=20,RTSL=3;/.test(src)
 &&BR.retreat.map(x=>x[0]).join()==='vanish,spikes'&&BR.retreat[0][2]==='\u{1F977}'&&BR.retreat[1][2]==='\u{1FAA4}'
 &&/function retreat\(\)\{const p=G\.p,L=p\.sp\.retreat;if\(!L\|\|p\.blT>0\|\|p\.rd\)return;p\.blT=RTCD;/.test(src)
 &&/const a=aim\(\)\+Math\.PI,van=L>=5&&HF\('retreat','vanish'\);/.test(src)
 &&/left:RTD0\+RTD1\*L,v:\(RTD0\+RTD1\*L\)\/RTDS/.test(src)&&/spk:L>=5&&HF\('retreat','spikes'\)/.test(src)
 &&/p\.inv=Math\.max\(p\.inv,RTDS\+RTI\);/.test(src)
 &&/if\(e\.dead\|\|e\.boss\|\|AFH\(e,'iron'\)\)continue;/.test(src)&&/Math\.abs\(e\.x-p\.x\)<W\/2\+e\.r&&Math\.abs\(e\.y-p\.y\)<H\/2\+e\.r\)\{e\.wn=RTVAN;/.test(src)
 &&/r=p\.rd,st=Math\.min\(r\.left,r\.v\*dt\),n=Math\.max\(1,Math\.ceil\(st\/8\)\)/.test(src)&&/moved\+=h;if\(collide\(p,12\)\)blocked=true/.test(src)&&/r=p\.rs,L=p\.sp\.rush\|\|1,st=Math\.min\(r\.left,r\.v\*dt\),n=Math\.max\(1,Math\.ceil\(st\/8\)\)/.test(src)&&/p\.y\+=r\.dy\*h;if\(collide\(p,12\)\)blocked=true;/.test(src)
 &&/while\(r\.acc>=RTSP\)\{r\.acc-=RTSP;G\.rs\.push\(/.test(src)
 &&/if\(p\.rd\)retreatStep\(dt\);if\(p\.vsT>0\)p\.vsT-=dt;/.test(src)
 &&/e\.rk=\(e\.rk\|\|0\)-dt;if\(e\.rk>0\)continue;/.test(src)&&/e\.rk=RTST;hurt\(e,RTSD\*p\.dmg,'#D9B36A','retreat'\)/.test(src)
 &&/for\(const s of G\.rs\)s\.t-=dt;G\.rs=G\.rs\.filter\(s=>s\.t>0\);/.test(src)
 &&/if\(e\.wn>0\)\{e\.wn-=dt;e\.x\+=Math\.cos\(e\.wa\)\*e\.spd\*\.5\*dt;/.test(src)&&/if\(AFH\(e,'iron'\)\)\{e\.sl=0;e\.gt=0;e\.pz=0;e\.wn=0\}/.test(src)&&/e\.bn=0;e\.bd=0;e\.sb=0;e\.wn=0\}/.test(src)
 &&/kmatch\(e\.code,KB\.blink\)\)\{blink\(\);retreat\(\);rush\(\)\}/.test(src)&&/for\(const k of\['blink','retreat','charge','rapid','mirror','rush','bene','dawn'\]\)if\(p\.sp\[k\]\)rp\.push/.test(src)
 &&/if\(it\.k==='blink'\|\|it\.k==='retreat'\)return Math\.max/.test(src)&&/const ACTS=\{shield:1,blink:1,retreat:1,charge:1,rapid:1,mirror:1,rush:1,bene:1,dawn:1\};/.test(src)&&/\['shield','blink','retreat','charge','rapid','mirror','grav','rush','bene','dawn'\]/.test(src)
 &&/\['blink',\{elementalist:'Blink',ranger:'Retreat',paladin:'Charge'\},/.test(src)&&/if\(p\.vsT>0\)\{ctx\.globalAlpha=\.4;ctx\.filter='saturate\(\.35\)'\}else if\(p\.rd\)ctx\.globalAlpha=\.45;/.test(src)&&/drawSpikes\(\);drawTraps\(\);drawRain\(\);drawTrail\(tm\)/.test(src));
check('retreat: documents describe it',/### Retreat — Uncommon/.test(docs['SPELLS.md'])&&/\*\*Vanishing step\.\*\*/.test(docs['SPELLS.md'])&&/\*\*Dangerous path\.\*\*/.test(docs['SPELLS.md'])&&/\| Retreat \| `#D9B36A` \|/.test(docs['REFERENCE.md'])&&/`RTD0`/.test(docs['REFERENCE.md'])&&/## D104: Retreat, the Ranger's step back/.test(docs['DECISIONS.md'])&&/Blink \(Elementalist\), Retreat \(Ranger\) or Charge \(Paladin\)/.test(docs['README.md']));
check('arrow rain: lands on the cursor after a warning, in a circle, every foe inside once, then slow or bleed; physical and drawn falling',
 SP.rain&&SP.rain.ic==='\u{1F327}\uFE0F'&&SP.rain.c==='#E07B39'&&SP.rain.ev==='Arrow Storm'&&/BASE=\{[^}]*rain:2\.8/.test(src)&&/DMGSP=\{[^}]*rain:1/.test(src)&&/RAR=\{[^}]*rain:'c'/.test(src)
 &&/const RNW=\[2,2,2,2,3\],RND0=22,RND1=11,RNR0=70,RNR1=6,RNT=\.7,RNG=\.22,RNSP=90,RNSL=2\.5,RNB=5,RNBP=\.04,RNBT=\.5;/.test(src)
 &&BR.rain.map(x=>x[0]).join()==='hobble,barbed'&&BR.rain[0][2]==='\u{1F40C}'&&BR.rain[1][2]==='\u{1FA78}'
 &&/else if\(k==='rain'\)\{const n=RNW\[L-1\],m0=PT\(\),sl=ev&&HF\('rain','hobble'\),bd=ev&&HF\('rain','barbed'\);/.test(src)
 &&/const a=rnd\(0,TAU\),q=i\?rnd\(\.35,1\)\*RNSP:0;/.test(src)&&/G\.dl\.push\(\{t:RNT\+i\*RNG,m:RNT\+i\*RNG,x:m0\.x\+Math\.cos\(a\)\*q,y:m0\.y\+Math\.sin\(a\)\*q,r:RNR0\+RNR1\*L,d:\(RND0\+RND1\*L\)\*D,/.test(src)
 &&/function rainLand\(d\)\{for\(const e of G\.en\)\{if\(e\.dead\)continue;if\(\(e\.x-d\.x\)\*\*2\+\(e\.y-d\.y\)\*\*2<\(d\.r\+e\.r\)\*\*2\)\{hurt\(e,d\.d,d\.c,d\.src\);/.test(src)
 &&/if\(d\.sl\)e\.sl=Math\.max\(e\.sl,RNSL\);if\(d\.bd&&!e\.dead\)\{e\.bd=RNB;e\.bq=0\}/.test(src)
 &&/if\(d\.ar\)rainLand\(d\);else boom\(/.test(src)
 &&/if\(e\.bd>0\)\{e\.bd-=dt;e\.bq-=dt;if\(e\.bq<=0\)\{e\.bq=RNBT;hurt\(e,e\.hp\*RNBP,'#b3261e','rain',1\);/.test(src)
 &&/for\(const d of G\.dl\)\{if\(d\.ar\)\{ctx\.strokeStyle='#E07B39';/.test(src)&&/function drawRain\(\)\{ctx\.lineCap='round';for\(const d of G\.dl\)\{if\(!d\.ar\|\|d\.t>\.45\)continue;/.test(src)
 &&/else if\(f\.k==='stick'\)\{/.test(src)&&/if\(e\.bd>0\|\|e\.sb>0\)\{ctx\.strokeStyle='rgba\(190,40,40,\.6\)'/.test(src));
check('cloak and dagger: daggers at the nearest foes in reach, no cast and no cooldown with none, heal only on a killing blow, stacking speed to a cap',
 SP.dagger&&SP.dagger.ic==='\u{1F52A}'&&SP.dagger.c==='#B8C4D6'&&SP.dagger.ev==='Dance of Blades'&&/BASE=\{[^}]*dagger:1\.8/.test(src)&&/DMGSP=\{[^}]*dagger:1/.test(src)&&/RAR=\{[^}]*dagger:'c'/.test(src)
 &&/const DGN=\[3,3,4,4,5\],DGD0=19,DGD1=5,DGR=230,DGH=\.015,DGS=\.04,DGC=\.5,DGT=4,DGFX=\.14;/.test(src)
 &&BR.dagger.map(x=>x[0]).join()==='lifetaker,fleet'&&BR.dagger[0][2]==='\u{1FA79}'&&BR.dagger[1][2]==='\u{1F3C3}'
 &&/else if\(k==='dagger'\)\{const near=G\.en\.filter\(e=>!e\.dead&&\(e\.x-O\.x\)\*\*2\+\(e\.y-O\.y\)\*\*2<DGR\*DGR\)\.sort\(\(u,v\)=>\(u\.x-O\.x\)\*\*2\+\(u\.y-O\.y\)\*\*2-\(\(v\.x-O\.x\)\*\*2\+\(v\.y-O\.y\)\*\*2\)\);/.test(src)
 &&/if\(!near\.length\)return false;/.test(src)&&/if\(cast\(k,L\)===false\)continue;/.test(src)
 &&/for\(let i=0;i<DGN\[L-1\];i\+\+\)\{let t=null;for\(let j=0;j<near\.length;j\+\+\)\{const c=near\[\(i\+j\)%near\.length\];if\(!c\.dead\)\{t=c;break\}\}if\(!t\)break;/.test(src)
 &&/hurt\(t,\(DGD0\+DGD1\*L\)\*D,'#B8C4D6',SRC\);/.test(src)
 &&/if\(!o\)\{if\(t\.dead&&lt\)\{const h=Math\.min\(p\.mhp-p\.hp,p\.mhp\*DGH\);if\(h>0\)\{p\.hp\+=h;G\.st\.heal\.dagger=\(G\.st\.heal\.dagger\|\|0\)\+h\}\}/.test(src)
 &&/if\(ft\)\{p\.dgs=Math\.min\(DGC,p\.dgs\+DGS\);p\.dgT=DGT\}/.test(src)
 &&/mm=\(1\+p\.dgs\)\*\(p\.chg\?CHSL:1\)\*\(p\.rf\?RFSL:1\)\*\(p\.gal>0\?1\+p\.galM:1\);p\.x\+=dx\/m\*p\.spd\*mm\*dt;/.test(src)&&/if\(p\.dgT>0\)\{p\.dgT-=dt;if\(p\.dgT<=0\)p\.dgs=0\}/.test(src)
 &&/else if\(f\.k==='dag'\)\{/.test(src));
check('charged shot: hold the Mirror Image key, damage and reach by charge, pierces, slow while charging, quickdraw, and a perfect release is a certain crit',
 SP.charge&&SP.charge.ic==='\u{1F3AF}'&&SP.charge.c==='#50C878'&&SP.charge.ev==='Dead Shot'&&/RAR=\{[^}]*charge:'u'/.test(src)&&!/DMGSP=\{[^}]*charge/.test(src)&&!/BASE=\{[^}]*charge/.test(src)
 &&/const CHT=1\.3,CHTQ=\.9,CHPW=\.2,CHPL=\.1,CHD0=120,CHD1=50,CHMIN=\.12,CHR0=260,CHR1=1000,CHV=1500,CHCD=1,CHSL=\.65,CHPI=6,CHPI0=2,CHW=21,CHB=3,CHBO=12,CHBD=\.75;/.test(src)
 &&BR.charge.map(x=>x[0]).join()==='quick,deadeye'&&BR.charge[0][2]==='\u23F1\uFE0F'&&BR.charge[1][2]==='\u{1F441}\uFE0F'
 &&/const chFull=\(\)=>\{const p=G\.p;return p\.sp\.charge>=5&&HF\('charge','quick'\)\?CHTQ:CHT\};/.test(src)&&/const chDead=\(\)=>\{const p=G\.p;return p\.sp\.charge>=5&&HF\('charge','deadeye'\)\};/.test(src)
 &&/function chargeStart\(\)\{const p=G\.p;if\(!p\.sp\.charge\|\|p\.chg\|\|p\.chT>0\|\|p\.rd\)return;p\.chg=1;p\.ch=0\}/.test(src)
 &&/const T=chFull\(\),fr=Math\.max\(CHMIN,Math\.min\(1,p\.ch\/T\)\),pf=chDead\(\)&&p\.ch>=T-CHPW&&p\.ch<=T\+CHPL,a=aim\(\);/.test(src)
 &&/const nb=L>=CHB\?2:1;\nfor\(let i=0;i<nb;i\+\+\)\{const o=nb>1\?\(i\?CHBO:-CHBO\):0;\nG\.pr\.push\(\{k:'chs',x:p\.x-Math\.sin\(a\)\*o,y:p\.y\+Math\.cos\(a\)\*o,/.test(src)&&/vy:Math\.sin\(a\)\*CHV,r:CHW,d:\(CHD0\+CHD1\*L\)\*p\.dmg\*\(\.3\+\.7\*fr\)\*\(nb>1\?CHBD:1\),pi:CHPI0\+Math\.round\(fr\*\(CHPI-CHPI0\)\),src:'charge'/.test(src)&&/l:\(CHR0\+\(CHR1-CHR0\)\*fr\)\/CHV,h:new Set\(\),fc:pf\}/.test(src)
 &&/p\.chM=CHCD\*Math\.max\(CDRF,Math\.pow\(CDRB,p\.cdr\)\)\*\(L>=5\?\.85:1\);p\.chT=p\.chM;/.test(src)
 &&/kmatch\(e\.code,KB\.mirror\)\)\{mirror\(\);chargeStart\(\);bene\(\)\}/.test(src)&&/if\(G&&G\.p&&G\.p\.chg&&kmatch\(e\.code,KB\.mirror\)\)\{if\(S==='play'\)chargeRelease\(\);else G\.p\.chg=0\}/.test(src)
 &&/p\.chT-=dt;p\.rfT-=dt;if\(p\.rf\)rapidStep\(dt\);if\(p\.chg\)p\.ch=Math\.min\(p\.ch\+dt,chFull\(\)\+1\);/.test(src)
 &&/if\(b\.k==='chs'&&collide\(b,3\)\)\{b\.l=-1;continue\}/.test(src)&&/hurt\(e,b\.d,b\.c,b\.src,0,b\.fc\)/.test(src)
 &&/if\(it\.k==='charge'\)return Math\.max\(0,Math\.min\(1,p\.chT\/p\.chM\)\);/.test(src)&&/\['mirror',\{elementalist:'Mirror Image',ranger:'Charged Shot',paladin:'Benediction'\},/.test(src)
 &&/if\(b\.k==='chs'\)\{ctx\.save\(\);/.test(src)&&/if\(p\.chg\)\{const T=chFull\(\),f=Math\.min\(1,p\.ch\/T\),R=34,a0=-Math\.PI\/2;/.test(src)&&/if\(chDead\(\)\)\{ctx\.strokeStyle='rgba\(80,200,120,\.55\)'/.test(src));
check('spikes: scattered around you in every direction, arm then last a fixed time, each spike hurts a foe once per tick and is not used up; bleed or slow by fork; drawn in slate with a white tip',
 SP.trap&&SP.trap.ic==='\u{1FAA1}'&&SP.trap.c==='#36454F'&&SP.trap.ev==='Caltrops'&&/BASE=\{[^}]*trap:1\.8/.test(src)&&/DMGSP=\{[^}]*trap:1/.test(src)&&/RAR=\{[^}]*trap:'c'/.test(src)
 &&/const TPN=\[4,4,6,6,6\],TPD=\[14,19,21,25,28\],TPR0=30,TPR1=\[115,115,150,150,150\],TPL=5,TPA=\.15,TPT=\.75,TPW=10,TPBP=\.025,TPBD=3,TPBT=\.5,TPSL=1;/.test(src)
 &&BR.trap.map(x=>x[0]).join()==='death,broken'&&BR.trap[0][2]==='\u2620\uFE0F'&&BR.trap[1][2]==='\u{1F9B4}'
 &&/for\(const k of\['fire','bolt','grav','missile','volley','rain','dagger','trap','oath','aegis','smite'\]\)/.test(src)
 &&/else if\(k==='trap'\)\{const n=TPN\[L-1\],bl=ev&&HF\('trap','death'\),sl=ev&&HF\('trap','broken'\);/.test(src)
 &&/const a=rnd\(0,TAU\),q=TPR0\+Math\.sqrt\(Math\.random\(\)\)\*\(TPR1\[L-1\]-TPR0\);/.test(src)&&/G\.tp\.push\(\{x:O\.x\+Math\.cos\(a\)\*q,y:O\.y\+Math\.sin\(a\)\*q,ox:O\.x,oy:O\.y,t:TPL,d:TPD\[L-1\]\*D,bl,sl,h:new Map\(\)/.test(src)
 &&/for\(const s of G\.tp\)s\.t-=dt;G\.tp=G\.tp\.filter\(s=>s\.t>0\);/.test(src)
 &&/if\(s\.t>TPL-TPA\)continue;const dx=e\.x-s\.x,dy=e\.y-s\.y,m=e\.r\+TPW;/.test(src)
 &&/if\(dx\*dx\+dy\*dy<m\*m&&\(s\.h\.get\(e\)\|\|0\)<=G\.t\)\{s\.h\.set\(e,G\.t\+TPT\);hurt\(e,s\.d,'#c9d3dc','trap'\);if\(e\.dead\)break;if\(s\.bl\)\{e\.sb=TPBD;e\.sq=0\}if\(s\.sl\)e\.sl=Math\.max\(e\.sl,TPSL\)\}/.test(src)
 &&/if\(e\.sb>0\)\{e\.sb-=dt;e\.sq-=dt;if\(e\.sq<=0\)\{e\.sq=TPBT;hurt\(e,e\.hp\*TPBP,'#b3261e','trap',1\);/.test(src)
 &&/function drawTraps\(\)\{for\(const s of G\.tp\)/.test(src)&&/ctx\.fillStyle='#36454F';ctx\.strokeStyle='rgba\(190,205,218,\.55\)'/.test(src)&&/ctx\.fillStyle='#f4f8fb'/.test(src));
check('rapid fire: the R key looses a timed stream at the cursor, cooldown by rank starting on the press, slow while it runs; Dancing Bolts bounce, Hollow Points pierce',
 SP.rapid&&SP.rapid.ic==='\u{1F320}'&&SP.rapid.c==='#D1495B'&&SP.rapid.ev==='Storm of Steel'&&/RAR=\{[^}]*rapid:'r'/.test(src)&&!/DMGSP=\{[^}]*rapid/.test(src)&&!/BASE=\{[^}]*rapid/.test(src)
 &&/const RFN0=36,RFN1=4,RFD0=36,RFD1=5,RFT=2,RFC0=42,RFC1=3,RFSL=\.65,RFSP=650,RFJ=5\*Math\.PI\/180,DBN=2,DBF=\.7,DBR=160,RFHN=2,RFHF=\.75;/.test(src)
 &&BR.rapid.map(x=>x[0]).join()==='dancing,hollow'&&BR.rapid[0][2]==='\u{1F500}'&&BR.rapid[1][2]==='\u{1F573}\uFE0F'
 &&/KB=\{blink:'ShiftLeft',mirror:'Space',rapid:'KeyR',/.test(src)&&/\['rapid',\{ranger:'Rapid Fire',paladin:'Greet the Dawn'\},/.test(src)&&/else if\(S==='play'&&kmatch\(e\.code,KB\.rapid\)\)\{rapidStart\(\);dawnStart\(\)\}/.test(src)
 &&/function rapidStart\(\)\{const p=G\.p,L=p\.sp\.rapid;if\(!L\|\|p\.rf\|\|p\.rfT>0\)return;const n=RFN0\+RFN1\*L;/.test(src)
 &&/p\.rf=\{left:n,n,acc:0\};p\.rfM=\(RFC0-RFC1\*L\)\*Math\.max\(CDRF,Math\.pow\(CDRB,p\.cdr\)\);p\.rfT=p\.rfM\}/.test(src)
 &&/hl=L>=5&&HF\('rapid','hollow'\),dn=L>=5&&HF\('rapid','dancing'\);/.test(src)
&&/r\.acc\+=dt\*r\.n\/RFT;/.test(src)&&/while\(r\.acc>=1&&r\.left>0\)\{r\.acc--;r\.left--;const a=aim\(\)\+rnd\(-RFJ,RFJ\)/.test(src)
 &&/vx:Math\.cos\(a\)\*RFSP,vy:Math\.sin\(a\)\*RFSP,r:5,d:\(RFD0\+RFD1\*L\)\*p\.dmg,pi:hl\?RFHN:1,src:'rapid'/.test(src)&&/rb:dn\?DBN:0,fo:hl\?RFHF:0\}\);p\.shot=0\}/.test(src)&&/if\(r\.left<=0\)p\.rf=null\}/.test(src)
 &&/if\(b\.fo\)b\.d\*=b\.fo;if\(b\.rb>0&&ricochet\(b\)\)\{b\.rb--;b\.d\*=DBF;break\}if\(--b\.pi<=0\)/.test(src)
 &&/function ricochet\(b\)\{let t=null,bd=DBR\*DBR;for\(const e of G\.en\)\{if\(e\.dead\|\|b\.h\.has\(e\)\)continue;/.test(src)
 &&/if\(it\.k==='rapid'\)return Math\.max\(0,Math\.min\(1,p\.rfT\/p\.rfM\)\);/.test(src)&&/Rapid Fire, Soul Harvest, Eviscerate/.test(src));
check('rapid fire: documents describe it',/### Rapid Fire — Rare/.test(docs['SPELLS.md'])&&/\*\*Dancing Bolts\*\*/.test(docs['SPELLS.md'])&&/\*\*Hollow Points\*\*/.test(docs['SPELLS.md'])
 &&/\| 5 \| 56 \| 61 \| 3,416 \| 27s \|/.test(docs['SPELLS.md'])&&/\| 1 \| 40 \| 41 \| 1,640 \| 39s \|/.test(docs['SPELLS.md'])&&/\| Rapid Fire \| `#D1495B` \|/.test(docs['REFERENCE.md'])&&/`RFN0`/.test(docs['REFERENCE.md'])&&/`ricochet\(b\)`/.test(docs['REFERENCE.md'])
 &&/## D111: Rapid Fire/.test(docs['DECISIONS.md'])&&/\| `R` \| Rapid Fire/.test(docs['README.md']));
check('the Ranger: five spells, three of which can open a run, and a description that says what he is',
 (src.match(/const TAG=\{sp:\{([^}]*)\}/)[1].match(/:'ranger'/g)||[]).length===7
 &&/ranger:\{n:'Ranger',ic:'\\u\{1F33F\}',c:'#7DD96A',art:1,hp:100,spd:187,d:'A hunter of the deep wood\. Bolts, arrows and blades: every spell is steel, and none of it is magic',s:'Fast and nimble'\}/.test(src)
 &&['volley','rain','dagger','trap'].every(k=>new RegExp('DMGSP=\\{[^}]*'+k+':1').test(src)));
check('arrow rain, cloak and dagger, charged shot: documents describe them',/### Arrow Rain — Common/.test(docs['SPELLS.md'])&&/### Cloak and Dagger — Common/.test(docs['SPELLS.md'])&&/### Charged Shot — Uncommon/.test(docs['SPELLS.md'])
 &&/\*\*Hobble\*\*/.test(docs['SPELLS.md'])&&/\*\*Barbed Rain\*\*/.test(docs['SPELLS.md'])&&/\*\*Lifetaker\*\*/.test(docs['SPELLS.md'])&&/\*\*Fleetfoot\*\*/.test(docs['SPELLS.md'])&&/\*\*Quickdraw\*\*/.test(docs['SPELLS.md'])&&/\*\*Dead Eye\*\*/.test(docs['SPELLS.md'])
 &&/`RNW`/.test(docs['REFERENCE.md'])&&/`DGN`/.test(docs['REFERENCE.md'])&&/`CHT`/.test(docs['REFERENCE.md'])&&/`chargeRelease\(\)`/.test(docs['REFERENCE.md'])
 &&/\| Arrow Rain \| `#E07B39` \|/.test(docs['REFERENCE.md'])&&/\| Cloak and Dagger \| `#B8C4D6` \|/.test(docs['REFERENCE.md'])&&/\| Charged Shot \| `#50C878` \|/.test(docs['REFERENCE.md'])
 &&/## D105: Arrow Rain/.test(docs['DECISIONS.md'])&&/## D106: Cloak and Dagger/.test(docs['DECISIONS.md'])&&/## D107: Charged Shot/.test(docs['DECISIONS.md'])&&/## D108: The Ranger is finished/.test(docs['DECISIONS.md'])
 &&/Mirror Image \(Elementalist\), Charged Shot \(Ranger/.test(docs['README.md'])&&/seven spells: Volley, Arrow Rain, Spikes, Cloak and Dagger, Charged Shot, Rapid Fire and Retreat/.test(docs['README.md']));
check('spikes and the charged shot buff: documents describe them',/### Spikes — Common/.test(docs['SPELLS.md'])&&/\*\*Death from Below\*\*/.test(docs['SPELLS.md'])&&/\*\*Broken Feet\*\*/.test(docs['SPELLS.md'])
 &&/\| 5 \| 28 \| 6 \|/.test(docs['SPELLS.md'])&&/\| 5 \| 77 \| 3 \| 100 \|/.test(docs['SPELLS.md'])&&/Base cooldown 1\.8s, 1\.53s at rank 5\. The damage follows/.test(docs['SPELLS.md'])&&/## D112: A Ranger balance pass/.test(docs['DECISIONS.md'])&&/\| 5 \| 2 \| 277\.5 \(75% of 370\) \| 555 \|/.test(docs['SPELLS.md'])&&/\| Spikes \| `#36454F` \|/.test(docs['REFERENCE.md'])&&/`TPN`/.test(docs['REFERENCE.md'])&&/`drawTraps\(\)`/.test(docs['REFERENCE.md'])
 &&/## D109: Spikes/.test(docs['DECISIONS.md'])&&/## D110: Charged Shot, five more damage per rank/.test(docs['DECISIONS.md']));
check('ranger: documents describe it',/## D101: The Ranger is drawn, and is a class/.test(docs['DECISIONS.md'])&&/`drawRanger\(p,t\)`/.test(docs['REFERENCE.md']));
check('class screen: a class is playable only if it owns a damage spell, and the Empty Class owns nothing',
 /const clsPlayable=c=>Object\.keys\(SP\)\.some\(k=>TAG\.sp\[k\]===c&&DMGSP\[k\]\)/.test(src)&&Object.keys(table('CLASSES')).includes('empty')&&!/'empty'/.test(src.match(/const TAG=[\s\S]*?const tagOk/)[0]));
check('developer panel: a class row first, lists and Max everything limited to the class, switching class prunes the picks',
 /\{t:'cls',v:id\}/.test(src)&&/for\(const k in SP\)if\(tagOk\('sp',k,curCls\)\)cy=dvRow/.test(src)&&/for\(const k in PS\)if\(tagOk\('ps',k,curCls\)\)cy=dvRow/.test(src)&&/for\(const k in ART\)if\(tagOk\('ar',k,curCls\)\)cy=dvRow/.test(src)&&/else if\(a\.t==='max'\)\{for\(const k in SP\)if\(tagOk\('sp',k,curCls\)\)dvSp\[k\]=5;/.test(src)&&/else if\(a\.t==='cls'\)\{setCls\(a\.v\);for\(const k in dvSp\)if\(!tagOk\('sp',k,curCls\)\)\{delete dvSp\[k\];delete dvBr\[k\]\}/.test(src));
check('class screen: the documents describe it',/## D98: The class screen and the Empty Class/.test(docs['DECISIONS.md'])&&/\*\*Start Game screen\*\*/.test(docs['SPELLS.md'])&&/\*\*Start Game screen\*\*/.test(docs['README.md'])&&/`curCls` \/ `setCls\(id\)` \/ `clsPlayable\(c\)`/.test(docs['REFERENCE.md']));
// --- The Shrine of Ascension (D94). Each behaviour is asserted where it is applied.
check('ascension: both places XP is granted fill the bar',/p\.xp\+=v;asFill\(v\);G\.st\.xp\+=v;/.test(src)&&/p\.xp\+=f\.v;asFill\(f\.v\);G\.st\.xp\+=f\.v;/.test(src));
check('ascension: the bar fills in levels, only with the bargain and not while ascended, and starts the ascension with both bonuses',
 /if\(!G\.cs\.ascend\|\|p\.asu>0\)return;p\.asx=Math\.min\(1,p\.asx\+v\/\(p\.need\*ASLV\)\);/.test(src)&&/p\.asu=ASDUR;p\.dmg\*=ASD;p\.spd\*=ASM;/.test(src));
check('ascension: it drains, and ends by taking both bonuses out again',/p\.asu-=dt;p\.asx=Math\.max\(0,p\.asu\/ASDUR\);if\(p\.asu<=0\)\{p\.asu=0;p\.asx=0;p\.dmg\/=ASD;p\.spd\/=ASM\}/.test(src));
check('ascension: the curse cuts maximum health to ASHP and current health with it',/if\(c\.k==='ascend'\)\{p\.mhp=Math\.round\(p\.mhp\*ASHP\);p\.hp=Math\.max\(1,Math\.min\(p\.mhp,p\.hp\*ASHP\)\)\}/.test(src));
check('ascension: the constants are the documented ones',/const ASD=1\.15,ASM=1\.2,ASDUR=12,ASLV=3,ASHP=\.4;/.test(src)&&/`ASD` \/ `ASM` \/ `ASDUR` \/ `ASLV` \/ `ASHP` \| 1\.15 \/ 1\.2 \/ 12 \/ 3 \/ \.4/.test(docs['REFERENCE.md'])&&/## Shrine of Ascension/.test(docs['SPELLS.md'])&&/## D94: The Shrine of Ascension/.test(docs['DECISIONS.md'])&&/There are four kinds/.test(docs['SPELLS.md'])&&/There are four\./.test(docs['README.md']));
check('ascension: the bar, the aura and the sigil are drawn',/if\(G\.cs\.ascend\)\{const on=p\.asu>0;[^\n]*\n[^\n]*ctx\.fillRect\(14,59,180\*p\.asx,7\)/.test(src)&&/if\(p\.asu>0\)\{ctx\.globalCompositeOperation='lighter';gl\(p\.x,p\.y,92,/.test(src)&&/else if\(k==='ascend'\)\{ctx\.fillStyle='#FFF1C9'/.test(src));
// --- The Scorcher (D92). Each behaviour is asserted where it is applied.
check('scorcher: the elite lays a point every SCSP px walked and keeps only its last SCN',
 /AFH\(e,'scorch'\)&&!e\.dead\)\{[^\n]*>=SCSP\*SCSP\)\{[^\n]*G\.sc\.push\(pt\);[^\n]*if\(e\.tr\.length>SCN\)\{const old=e\.tr\.shift\(\);old\.o=null;old\.t=\.4\}/.test(src));
check('scorcher: points burn on only once cut off or orphaned, and then for SCL',
 /for\(const s of G\.sc\)\{if\(s\.o&&!s\.o\.dead\)continue;s\.o=null;s\.t-=dt\}G\.sc=G\.sc\.filter\(s=>s\.t>0\)/.test(src)&&/t:SCL,m:SCL,q:Math\.random\(\),o:e/.test(src));
check('scorcher: standing on a point hurts through playerHit as a dot every SCT, waiting out invulnerability',
 /p\.scT<=0&&p\.inv<=0&&G\.sc\.some\([^\n]*<\(SCR\+14\)\*\*2\)\)\{[^\n]*p\.scT=SCT;[^\n]*\n?[^\n]*playerHit\(SCD\*DF\(\)\.dmg,'a burning trail',fresh\?1:2\)/.test(src)&&/p\.scT-=dt;/.test(src));
check('scorcher: a dot skips the shield, the hit count and the invulnerability window',
 /if\(p\.sh&&!dot\)\{p\.sh=0/.test(src)&&/if\(!dot\)G\.st\.hits\+\+/.test(src)&&/if\(!dot\)p\.inv=IFRAME\*DF\(\)\.iv/.test(src));
check('scorcher: constants are the player\'s numbers and the documents carry them',/const SCD=10,SCT=\.4,SCL=2\.5,SCSP=24,SCR=20,SCN=40;/.test(src)&&/`SCD` \/ `SCT` \/ `SCL` \/ `SCN` \| 10 \/ \.4 \/ 2\.5 \/ 40/.test(docs['REFERENCE.md'])&&/## D92: The Scorcher affix/.test(docs['DECISIONS.md']));
check('scorcher: the trail is drawn, and the elite is marked',/drawTrail\(tm\);for\(const c of G\.ch\)/.test(src)&&/k==='scorch'\)\{ctx\.globalCompositeOperation='lighter';\s*for\(let i=0;i<5;i\+\+\)\{[^\n]*gl\(e\.x\+Math\.cos\(a\)[^\n]*\n\s*gl\(e\.x,e\.y\+e\.r\*\.6,e\.r\*1\.3,c,/.test(src));
// --- Lance is a beam (D91). Each behaviour is asserted where it is applied.
check('lance: the fork makes a beam instead of a missile, at LNDMG of the missile damage, from the caster, credited to the cast',
 /lance=ev&&HF\('missile','pierce'\)/.test(src)&&/if\(lance\)lanceBeam\(O\.x,O\.y,q,\(16\+6\*L\)\*D\*LNDMG,SRC\);\s*else G\.pr\.push\(\{k:'msl'/.test(src));
check('lance: the beam strikes every foe within its radius plus LNW of the line, up to LNLEN, once, on a copy of the list',
 /function lanceBeam\(x,y,q,d,src\)\{/.test(src)&&/for\(const e of G\.en\.slice\(\)\)\{if\(e\.dead\)continue;const t=Math\.max\(0,Math\.min\(LNLEN,/.test(src)&&/if\(dx\*dx\+dy\*dy<\(e\.r\+LNW\)\*\*2\)\{hurt\(e,d,c,src\)/.test(src)
 &&!/function lanceBeam[^\n]*\n[^\n]*\n[^\n]*(break|b\.pi|--)/.test(src));
check('lance: the beam is drawn',/\nG\.fx\.push\(\{k:'beam',x,y,x2:x\+ca\*LNLEN,y2:y\+sa\*LNLEN/.test(src)&&/else if\(f\.k==='beam'\)\{/.test(src));
check('lance: the card says beam, and the old four-foe wording is gone',/\['pierce','Lance','☄️','A beam through everything in its line, for 80% of a missile\\'s damage'\]/.test(src)&&!/drives through four/.test(src+docs['SPELLS.md']));
check('lance: the constants are read, and the documents give the numbers',['LNDMG','LNLEN','LNW'].every(n=>(src.match(new RegExp('\\b'+n+'\\b','g'))||[]).length>=2)
 &&(()=>{const n=n=>parseFloat(src.match(new RegExp('\\b'+n+'=([\\d.]+)'))[1]),sp=docs['SPELLS.md'];return sp.includes('**'+Math.round(n('LNDMG')*100)+'%**')&&sp.includes('**'+n('LNLEN')+' px**')&&sp.includes('**'+n('LNW')+' px**')&&['LNDMG','LNLEN','LNW','lanceBeam'].every(k=>docs['REFERENCE.md'].includes('`'+k))&&/## D91: Lance becomes a beam/.test(docs['DECISIONS.md'])})());
check('timeline: every marker kind has a colour',['sp','ev','br','ar','sh','bs','rv','death','win'].every(k=>new RegExp("TLC=\\{[^}]*\\b"+k+":'#").test(src)));
check('timeline: it is drawn on the end screen, above the best runs, and the table follows its height',/drawTimeline\(W\/2-tlW\/2,top\+172,tlW\)/.test(src)&&/ty=top\+172\+hT\+46/.test(src)&&/runs\.slice\(0,n5\)\.forEach/.test(src));
check('timeline: stems may not cross pills, and a crowded run goes compact with hover names',/if\(o\.sd===sd&&o\.lv<lv&&x>o\.r\.left-3&&x<o\.r\.right\+3\)continue search/.test(src)&&/if\(o\.sd===sd&&o\.lv>lv&&o\.x>r\.left-3&&o\.x<r\.right\+3\)continue search/.test(src)&&/o\.r\.left<r\.right\+6&&o\.r\.right>r\.left-6\)continue search/.test(src)&&/const tlFit=w=>\{let L=tlLayout\(w,0\);for\(let m=1;L\.over&&m<3;m\+\+\)L=tlLayout\(w,m\);return L\}/.test(src)&&/m>1&&g&&!solo\(e\)&&!solo\(g\.es\[0\]\)&&X\(e\.t\)-X\(g\.es\[0\]\.t\)<28\)g\.es\.push\(e\)/.test(src)&&/const solo=e=>e\.k==='death'\|\|e\.k==='win'\|\|e\.k==='bs'/.test(src)&&/q\.es\.slice\(0,12\)/.test(src)&&/tlHits\.push\(/.test(src)&&/mx>=q\.x0&&mx<=q\.x1/.test(src));
check('timeline: it is in the documents',/\*\*Your run\*\*/.test(docs['README.md'])&&/`G\.tl` \/ `mark\(k,n,ic\)`/.test(docs['REFERENCE.md'])&&/## D70: The end-screen timeline/.test(docs['DECISIONS.md'])&&/## Timeline extras/.test(docs['IDEAS.md']));
check('export: the string is built, logged from the game, and copied from a click',/function runExport\(\)/.test(src)&&/if\(G\.t>=G\.nts\)sample\(\)/.test(src)&&/G\.hl\.push\(\[\+G\.t\.toFixed\(1\),src\|\|'\?'/.test(src)&&/G\.pk\.push\(\[\+G\.t\.toFixed\(1\),c\.t,c\.k\|\|c\.b\]\)/.test(src)&&/else if\(hit\(exBtn\)\)copyRun\(\)/.test(src)&&/navigator\.clipboard\.writeText\(s\)\.then\(ok,\(\)=>exShow\(s\)\)/.test(src)&&/o\.addEventListener\('keydown',e=>\{e\.stopPropagation\(\)/.test(src)&&/window\.thornfallRun=runExport/.test(src)&&/exBtn=btn\(by,/.test(src));
check('export: it is in the documents',/\*\*Copy run\*\*/.test(docs['README.md'])&&/`runExport\(\)` \/ `copyRun\(\)`/.test(docs['REFERENCE.md'])&&/## D76: The timeline groups what cannot fit/.test(docs['DECISIONS.md'])&&/## D77: The run as a string/.test(docs['DECISIONS.md']));
check('scenery: pieces keep a gap, judged on candidates and on what is drawn',/OGAP=60/.test(src)&&/function rawChunk\(i,j\)/.test(src)&&/const n=6\+\(hr\(i,j,1\)\*3\|0\)/.test(src)&&/q!==o&&q\.pr<o\.pr&&Math\.abs\(o\.x-q\.x\)<330&&Math\.abs\(o\.y-q\.y\)<330&&!clearOf\(o,q\)/.test(src)&&/for\(const p of a\.c0\)for\(const q of b\.c0\)if\(Math\.hypot\(p\.x-q\.x,p\.y-q\.y\)-p\.r-q\.r<OGAP\)return 0/.test(src)&&/for\(const p of a\.vs\)for\(const q of b\.vs\)if\(Math\.hypot\(p\.x-q\.x,p\.y-q\.y\)-p\.r-q\.r<0\)return 0/.test(src)&&/o\.c0=o\.cs\.slice\(\)/.test(src)&&/RAWC\.clear\(\)/.test(src)&&/pr:H_\(18\)/.test(src));
check('scenery: canopies and branches are part of the footprint',/o\.dead\)vs\.push\(\{x:o\.x,y:o\.y-34\*s,r:28\*s\},\{x:o\.x,y:o\.y-78\*s,r:38\*s\}\)/.test(src)&&/else vs\.push\(\{x:o\.x,y:o\.y-\(o\.v===1\?50:o\.v===2\?48:46\)\*s,r:\(o\.v===1\?38:o\.v===2\?28:40\)\*s\}\)\}/.test(src)&&/else if\(o\.br\)\{const f=o\.brP-\.5/.test(src));
check('enemies: pressed against scenery for a second, they detour and the other way each time',/STUCKT=1,DETT=1\.4,DETA=1\.9/.test(src)&&/e\.dr>0\?e\.sd\*DETA:e\.bl>0\?e\.sd\*1\.1:0/.test(src)&&/e\.bc\+=dt;/.test(src)&&/if\(e\.bc>STUCKT\)\{e\.bc=0;e\.sd=-e\.sd;e\.dr=DETT\*\(1\+\.5\*Math\.min\(e\.dn\+\+,4\)\)\}/.test(src)&&/bl:0,bc:0,dr:0,dn:0,gs:1,gt:0,ct:0/.test(src));
check('scenery: it is in the documents',/## D78: Scenery keeps its distance/.test(docs['DECISIONS.md'])&&/`OGAP` \/ `rawChunk` \/ `clearOf`/.test(docs['REFERENCE.md'])&&/Scenery keeps its distance\./.test(docs['ENEMIES.md'])&&/`STUCKT`/.test(docs['ENEMIES.md']));
check('Many Roads: every offer holds CHN() cards, four once the bargain is taken',/const CHN=\(\)=>G\.cs\.roads\?4:3;/.test(src)&&/\.slice\(0,CHN\(\)\);\nchoices=a\.map/.test(src)&&/choices=pool\.sort\(\(\)=>Math\.random\(\)-\.5\)\.slice\(0,CHN\(\)\)/.test(src)&&/while\(choices\.length<CHN\(\)\)\{const t=/.test(src));
check('Many Roads curse: no minimap, and no arrows to chests or shrines (the boss keeps his)',/hud\(\);lowHpFx\(\);if\(!G\.cs\.roads\)minimap\(\);if\(S==='play'\)flyout\(\)/.test(src)&&/for\(const c of \(G\.cs\.roads\?\(G\.bs\?\[G\.bs\]:\[\]\):G\.bs\?G\.ch\.concat\(G\.ac,G\.sh,\[G\.bs\]\):G\.ch\.concat\(G\.ac,G\.sh\)\)\)/.test(src));
check('shrines show their kind from afar: a badge over the stone, an icon on the arrow and on the minimap',/const sh=SHR\[k\]\|\|SHR\.twin,by=y-104/.test(src)&&/icon\(sh\.ic,bx\+22,by\+6\.5,17,'center',20\)/.test(src)&&/ctx\.fillText\(sh\.s,bx\+36,by\+5\)/.test(src)&&/if\(c\.sh\)\{ctx\.globalAlpha=pz;icon\(SHR\[c\.k\]\.ic,G\.p\.x\+Math\.cos\(a\)\*92/.test(src)&&/dot\(h\.x,h\.y,'#FF8FB0',1,SHR\[h\.k\]\.ic\)/.test(src)&&/else if\(k==='roads'\)\{ctx\.fillStyle=kc/.test(src));
check('Many Roads is in the documents',/## Shrine of Many Roads/.test(docs['SPELLS.md'])&&/## D79: /.test(docs['DECISIONS.md'])&&/`CHN\(\)`/.test(docs['REFERENCE.md'])&&/Many Roads/.test(docs['README.md']));
check('shrine sigils are centred on the stone, between its cap and plinth (D80)',/const sy=y-13;/.test(src)&&/ctx\.arc\(x,sy,12,0,TAU\)/.test(src)&&!/y-18/.test(src.slice(src.indexOf('// the sigil: Twin Paths'),src.indexOf('// thorn vines climbing both sides')))&&/## D80: /.test(docs['DECISIONS.md']));
{const w0=src.indexOf('function drawWell(g,tm){'),wb=src.slice(w0,src.indexOf('\nfunction ',w0+10));   // to the next function, so whatever is declared after it cannot leak in

check('gravity wells: drawn by drawWell, with nothing turning and everything falling along r = R(1-p*p) (D81)',/for\(const g of G\.gw\)drawWell\(g,tm\)/.test(src)&&(wb.match(/\(1-p\*p\)/g)||[]).length===4&&/rr=cr\+\(R-cr\)\*\(1-p\*p\),a=/.test(wb)&&/head=cr\+\(R-cr\)\*\(1-p\*p\),len=/.test(wb)&&/rr=cr\+\(R\*\.95-cr\)\*\(1-p\*p\),a=/.test(wb)&&/const th=\(j\+wh\(j,1\)\*\.6\)\/S\*TAU,/.test(wb)&&!/performance\.now/.test(wb)&&/const N=eh\?5:4/.test(wb)&&/const S=eh\?36:22/.test(wb));
const ih=wb.indexOf("gl(x,y,R*(eh?.85:.62)"),ic=wb.indexOf("ctx.fillStyle='rgba(2,0,6,'"),ir=wb.indexOf("ctx.strokeStyle='#cfb0ff'");
check('gravity wells: the additive halo goes down before the solid core, and the rim after it (D21)',ih>0&&ic>ih&&ir>ic&&/ctx\.arc\(x,y,cr,0,TAU\);ctx\.fill\(\)/.test(wb)&&/eh=g\.pull>0/.test(wb)&&/\[\]:\[8,8\]/.test(wb.replace(/ctx\.setLineDash\(eh\?\[\]:\[8,8\]\)/,'[]:[8,8]')));
check('gravity wells: in the documents',/## D81: /.test(docs['DECISIONS.md'])&&/`drawWell\(g,tm\)`/.test(docs['REFERENCE.md'])&&/Nothing rotates/.test(docs['SPELLS.md']))}
// --- Release path (D84): the tool, the hook and the rule must all still say DEV first.
{const rd=f=>{try{return require('fs').readFileSync(f,'utf8')}catch(e){return ''}},rel=rd('tools/release.js'),hook=rd('tools/pre-push');
check('release: promote is a fast-forward of main to a commit already on origin/DEV, behind --yes (D84)',/DEV:refs\/heads\/main/.test(rel)&&/count\('origin\/DEV','origin\/main'\)/.test(rel)&&/count\('origin\/DEV','DEV'\)/.test(rel)&&/if\(!yes\)/.test(rel)&&/THORNFALL_PROMOTE:'1'/.test(rel)&&!/--force|push -f|\+DEV:/.test(rel));
check('release: the pre-push hook refuses main unless promoted, requires origin/DEV, and refuses deletion (D84)',/refs\/heads\/main/.test(hook)&&/THORNFALL_PROMOTE/.test(hook)&&/merge-base --is-ancestor "\$lsha" refs\/remotes\/origin\/DEV/.test(hook)&&/Refusing to delete main/.test(hook));
check('release: the rule is in the documents (D84)',/## Release: DEV first, main on request/.test(rd('CLAUDE.md'))&&/node tools\/release\.js promote/.test(rd('CLAUDE.md'))&&/## Releasing/.test(docs['README.md'])&&/## D84: /.test(docs['DECISIONS.md']))}
// --- Thorn Wreath forks (D82). Each effect is asserted where it is applied, and the retired XP bonus must be gone.
{check('thorn wreath: constants LFR 1.3, LFP 207, LTH 0.003 (D82)',/const LFR=1\.3,LFP=207,LTH=\.003;/.test(src));
check('thorn wreath: Thornburst widens the resting ring but its burst reach stays LFP (D82)',/R0=\(70\+4\*LL\)\*\(ff\?LFR:1\)/.test(src)&&/fr=fl\?1\+\(LFP\/R0-1\)\*Math\.sin\(/.test(src)&&/r:LFP,l:\.42/.test(src)&&/R=R0\*fr/.test(src));
check('thorn wreath: Bramble Tithe heals a share of max health per damaging hit, credited under its own name (D82)',/const h0=e\.hp;\nhurt\(e,\(6\+3\*LL\)\*p\.dmg,'#7dff8a','leaf'\);\nif\(ft&&e\.hp<h0\)\{const h=Math\.min\(p\.mhp-p\.hp,p\.mhp\*LTH\);if\(h>0\)\{p\.hp\+=h;G\.st\.heal\.tithe=\(G\.st\.heal\.tithe\|\|0\)\+h\}\}/.test(src)&&/tithe:'Bramble Tithe'/.test(src));
check('thorn wreath: the retired Tithe XP bonus is gone from code and documents (D82)',!/e\.lb/.test(src)&&!/yield 20% more XP|20% more XP when it dies/.test(src+docs['SPELLS.md']+docs['README.md']+docs['REFERENCE.md']+docs['ENEMIES.md']));
check('thorn wreath: the forks are in the documents (D82)',/## D82: /.test(docs['DECISIONS.md'])&&/restores \*\*0\.3% of your maximum health\*\*/.test(docs['SPELLS.md'])&&/widens the resting ring by \*\*30%\*\*/.test(docs['SPELLS.md'])&&/`LFR` \/ `LFP` \/ `LTH`/.test(docs['REFERENCE.md']))}
// --- Keen Edges and critical hits (D72). The roll, the multiple, its limits and the price are each asserted where they are applied.
check('shrines: four kinds, each a boon and a curse with a name and a short name for its badge',['twin','crit','roads','ascend'].every(k=>new RegExp("\\b"+k+":\\{n:'Shrine of [^']+',s:'[^']+',ic:.+?boon:'[^']+',curse:'[^']+'","s").test(src.slice(src.indexOf('const SHR='),src.indexOf('const SHRT=')))));
const CC=num(/CRITC=([\d.]+)/),CM=num(/CRITM=([\d.]+)/);
check('critical hits: 20% chance for x1.5, as documented',CC==='.2'&&CM==='1.5'&&/\*\*20%\*\*/.test(docs['SPELLS.md'])&&/\*\*50% more\*\*/.test(docs['SPELLS.md']),CC+' '+CM);
check('critical hits: rolled and applied in hurt(), only once the bargain is taken',/const cr=!nc&&\(fc\|\|\(G\.cs\.crit&&Math\.random\(\)<CRITC\)\);if\(cr\)d\*=CRITM;/.test(src));
check('critical hits: health-pegged hits never crit (execute, shield burst, burn tick)',/'#ff3b5c','evisc',1\)/.test(src)&&/'#FFC24D','shield',1\)/.test(src)&&/'#ff7a3d','fire',1\)/.test(src)&&/execute/i.test(docs['SPELLS.md']));
check('critical hits: counted, with the extra damage they added, and shown in Run details',/G\.st\.crits\+\+;G\.st\.critX\+=Math\.min\(d,e\.hp\)\*\(1-1\/CRITM\)/.test(src)&&/if\(G\.cs\.crit\)cy=statRow\(lx,cy,lw,ly,lh,'Critical hits'/.test(src));
check('Keen Edges curse: the 5-minute artifact chest no longer appears, the clock still runs, and the chests already standing go (D133)',/G\.boon\+=300;if\(!G\.cs\.crit\)dropArtChest\(\)/.test(src)&&/if\(c\.t==='shA'\)\{G\.cs\[c\.k\]=1;if\(c\.k==='crit'\)G\.ac=\[\];/.test(src));
// D133: the 5-minute artifact is a chest in the world, not a screen that interrupts the run.
check('artifact chest: spawned ACD px away on the 5-minute clock, opened by walking into it, marked on the minimap and by an arrow, drawn with a beam (D133)',
 /const ACD=720,ACR=40;/.test(src)&&/function dropArtChest\(\)\{const p=G\.p,a0=rnd\(0,TAU\);let o=null;/.test(src)&&/G\.ac\.push\(\{x:o\.x,y:o\.y,ar:1,t:0\}\);sfx\('chime'\);/.test(src)
 &&/for\(const c of G\.ac\)if\(S==='play'&&\(c\.x-p\.x\)\*\*2\+\(c\.y-p\.y\)\*\*2<ACR\*ACR\)\{c\.got=1;G\.tr=0;G\.msg=\{s:'An artifact!',t:2\};offer\('art'\);break\}\nG\.ac=G\.ac\.filter\(c=>!c\.got\);/.test(src)
 &&/for\(const c of G\.ac\)drawArtChest\(c\.x,c\.y,tm\)/.test(src)&&/function drawArtChest\(x,y,tm\)\{/.test(src)&&/for\(const h of G\.ac\)dot\(h\.x,h\.y,'#E8384F',1\)/.test(src)&&/c\.ar\?'#E8384F'/.test(src)
 &&/ch:\[\],ac:\[\],chT:20,/.test(src)&&/G\.boon=\(Math\.floor\(dvT\/300\)\+1\)\*300;/.test(src)&&/function sfx\(k\)\{if\(muted\|\|!SFX\[k\]\)return;/.test(src)
 &&/\['Artifacts',\(\)=>Object\.keys\(ART\),'a chest every 5 minutes'\]/.test(src)
 &&/## D133: /.test(docs['DECISIONS.md'])&&/artifact chest/i.test(docs['SPELLS.md'])&&/\| `ACD` \/ `ACR` \|/.test(docs['REFERENCE.md'])&&/artifact chest/i.test(docs['README.md']));
check('Keen Edges and Twin Paths are in all the documents',/## Shrine of Keen Edges/.test(docs['SPELLS.md'])&&/\| `CRITC` \/ `CRITM` \|/.test(docs['REFERENCE.md'])&&/## D72: /.test(docs['DECISIONS.md'])&&/Keen Edges/.test(docs['README.md']));
// --- The skill bar's text must fit (D74): a two-path skill has a long name and two descriptions.
check('skill bar: the tooltip grows to hold its title and key name',/w=Math\.min\(W-28,Math\.max\(270,Math\.ceil\(tw\+kw\+28\+14\)\)\)/.test(src));
check('skill bar: each description keeps its own line, in the tooltip and the flyout',/const idescs=it=>/.test(src)&&/idescs\(b\)\.flatMap\(d=>wrapL\(d,w-28\)\)/.test(src)&&/rhs=its\.map\(it=>idescs\(it\)\.length>1\?58:42\)/.test(src));
check('skill bar: names and descriptions are cut to their width, slot and group labels shrink to fit',/fitT\(iname\(it\),w-46-14-lw-10\)/.test(src)&&/fitT\(d,w-46-14\)/.test(src)&&/while\(ctx\.measureText\(lb\)\.width>37&&sz>7\)/.test(src)&&/while\(ctx\.measureText\(label\)\.width>37&&lf>6\.5\)/.test(src));
// --- One click is one pick (D75). The shrine's second screen opens under the cursor.
check('choice screens: a click picks once, then stops looking at the new cards',/if\(mx>=x&&mx<=x\+w&&my>=y&&my<=y\+h\)\{pick\(i\);break\}/.test(src));
check('choice screens: input is ignored for a moment after one opens, by mouse and by key',/const LVLOCK=350;let lvOK=0;/.test(src)&&/const lvOpen=\(\)=>\{S='level';lvOK=performance\.now\(\)\+LVLOCK\}/.test(src)&&/if\(performance\.now\(\)>=lvOK\)for\(let i=0;i<choices\.length/.test(src)&&/performance\.now\(\)>=lvOK&&i>=0&&i<choices\.length/.test(src));
check('choice screens: every way of opening one goes through the lock',!/S='level'/.test(src.replace(/const lvOpen=\(\)=>\{S='level';/,'')),'a bare S=\'level\' bypasses lvOpen');
check('choice screens: the second-path cards are shown through showChoices, so their paths are discovered',/G\.twin=1;showChoices\(\);return 1\}/.test(src)&&/LVLOCK/.test(docs['REFERENCE.md']));
check('Impossible health no longer 1.6',DIFFS.find(d=>d.k==='imp').m.hp!==1.6);
check('23 spells',Object.keys(SP).length===23,Object.keys(SP).length);
check('9 passives',Object.keys(PS).length===9,Object.keys(PS).length);
check('6 artifacts',Object.keys(ART).length===6,Object.keys(ART).length);
check('docs say three of the six',/[Tt]hree of the six/.test(all));
check('6 affixes',Object.keys(AFF).length===6,Object.keys(AFF).length);
check('docs say six affixes',/one of six affixes/.test(docs['ENEMIES.md'])&&!/one of five affixes/.test(docs['ENEMIES.md'])&&!/one of five affixes/.test(docs['README.md']));
// Every spell forks now, so this is also a check that none has lost its paths.
check('25 forks (23 spells, 2 passives), 50 paths',Object.keys(BR).length===25&&Object.keys(BR).filter(k=>SP[k]).length===23&&paths===50,Object.keys(BR).length+'/'+paths);
// Marked for Death (D113): the Ranger's passive, and the only passive with paths.
// --- The Paladin (D122, D123). Each behaviour is asserted on the line that applies it; every constant in his REFERENCE rows is compared
// with the code and must be read somewhere; the rank tables in SPELLS.md are recomputed from the constants.
{const pv=n=>{const m=src.match(new RegExp('[,\\s]'+n+'=(\\[[^\\]]*\\]|[^,;]+)'));return m?m[1]:null};
 const PC=['PLRG','WDB','WDP','WDH','WDF','BSM','RBR','RBD','CSR0','CSR1','CST','CSD0','CSD1','CSDR','CSDC','HGH','HGN','JDM','JDT','OBA','OBR0','OBR1','OBD0','OBD1','OBH','OBHN','SWM','DSM','DSE','AGN','AGD0','AGD1','AGV','AGR','AGB','AGX','AGZ','SMD0','SMD1','SMR','SMM','SMS','SMSR','RSD0','RSD1','RSDS','RSW','RSK','RSC0','RSC1','RSB','RSBT','BDD','ZGB','ZGT','BNH0','BNH1','BNC0','BNC1','BNM','BNMC','BNMT','CFR','CFP','SMW','DWT','DWDR','DWR0','DWR1','DWD0','DWD1','DWH','DWHN','DWC0','DWC1','ZNR','ZND','ENR','ENT','ENT2','END0','END1'];
 const rows=docs['REFERENCE.md'].split('\n').filter(l=>/^\| `/.test(l)),norm=x=>String(x).replace(/ rad$/,'').replace(/[`\s]/g,'');
 for(const n of PC){const v=pv(n),row=rows.find(l=>l.split('|')[1].includes('`'+n+'`'));let d=null;
  if(row){const c=row.split('|'),names=(c[1].match(/`[^`]+`/g)||[]).map(x=>x.slice(1,-1)),vals=c[2].split(' / ');d=vals[names.indexOf(n)]}
  check('paladin: '+n+' in REFERENCE matches the code',v!==null&&d!=null&&norm(d)===norm(v),'code '+v+', doc '+d);
  check('paladin: '+n+' is read somewhere besides its definition',(src.match(new RegExp('\\b'+n+'\\b','g'))||[]).length>=2)}
 const V=n=>Number(eval(pv(n))),A=n=>eval(pv(n)),sp=docs['SPELLS.md'],R=[1,2,3,4,5];
 const tbl=(name,f)=>check('paladin: the '+name+' table in SPELLS.md is computed from the code',R.every(L=>sp.includes(f(L))),R.filter(L=>!sp.includes(f(L))).map(f).join(' '));
 tbl('Consecration',L=>'| '+L+' | '+(V('CSR0')+V('CSR1')*L)+' px | '+(V('CSD0')+V('CSD1')*L)+' |');
 tbl('Oathblade',L=>'| '+L+' | '+(V('OBD0')+V('OBD1')*L)+' | '+(V('OBR0')+V('OBR1')*L)+' px |');
 tbl('Aegis Hurl',L=>'| '+L+' | '+(V('AGD0')+V('AGD1')*L)+' | '+A('AGN')[L-1]+' |');
 tbl('Divine Smite',L=>'| '+L+' | '+(V('SMD0')+V('SMD1')*L)+' |');
 tbl('Charge',L=>'| '+L+' | '+(V('RSD0')+V('RSD1')*L)+' px | '+(V('RSC0')-V('RSC1')*L)+'s |');
 tbl('Benediction',L=>'| '+L+' | '+(V('BNH0')+V('BNH1')*L)+' | '+(V('BNC0')-V('BNC1')*L)+'s |');
 tbl('Greet the Dawn',L=>'| '+L+' | '+(V('DWR0')+V('DWR1')*L)+' px | '+(V('DWD0')+V('DWD1')*L)+' | '+(V('DWC0')-V('DWC1')*L)+'s |');
 check('paladin: the documents state his health, speed and the per-foe reduction',/\*\*140 health and speed 150\*\*/.test(sp)&&/hp:140,spd:150,/.test(src)
  &&sp.includes('**3% less damage for every foe inside it**, up to **30%**')&&V('CSDR')===.03&&V('CSDC')===.3
  &&sp.includes('It can hold **10% of his max health** from the start')&&V('WDB')===.1&&V('WDP')===.1)}
check('paladin: a class of his own, drawn, with seven spells of his own and a passive',
 /paladin:\{n:'Paladin',ic:'\\u2694\\uFE0F',c:'#E5484D',art:1,hp:140,spd:150,/.test(src)&&/if\(p\.cls==='paladin'\)return drawPaladin\(p,t\);/.test(src)&&/function drawPaladinA\(X,Y,f,t,pose\)/.test(src)
 &&(src.match(/const TAG=\{sp:\{([^}]*)\}/)[1].match(/'paladin'/g)||[]).length===7&&/ps:\{[^}]*radiant:'paladin'/.test(src)&&/DMGSP=\{[^}]*cons:1,oath:1,aegis:1,smite:1/.test(src)
 &&/PSMAX=\{radiant:5,/.test(src)&&/const RAR=\{cons:'c',oath:'c',aegis:'c',smite:'c',rush:'u',bene:'u',dawn:'r',radiant:'u',/.test(src));
check('paladin: Radiance turns overheal into ward up to its cap, and the ward is spent before health',
 /const g=Math\.min\(h-up,wardCap\(\)-p\.wd\);if\(g>0\)\{p\.wd\+=g;p\.wdG=0;G\.st\.wardG\+=g\}/.test(src)
 &&/const wardCap=\(\)=>G\.p\.mhp\*\(WDB\+WDP\*\(G\.p\.ps\.radiant\|\|0\)\);/.test(src)
 &&/if\(p\.wd>0\)\{const f=HF\('radiant','bastion'\)\?BSM:1,ab=Math\.min\(tk,p\.wd\/f\);p\.wd-=ab\*f;tk-=ab;G\.st\.ward\+=ab;/.test(src)
 &&/if\(ab>0&&!dot&&HF\('radiant','retri'\)\)retribution\(\)\}/.test(src)&&/if\(tk>0\)if\(p\.glass\)\{tk=p\.hp;/.test(src)&&/hurt\(e,RBD\*p\.dmg,'#FFD36E','radiant'\)/.test(src)
 &&/if\(p\.wd>0&&p\.wdG>WDH&&!HF\('radiant','bastion'\)\)p\.wd=Math\.max\(0,p\.wd-WDF\*p\.mhp\*dt\)/.test(src)
 &&/if\(p\.cls==='paladin'\)palTick\(dt\);/.test(src));
check('paladin: Consecration and the Dawn reduce what reaches him, after Armor',
 /let tk=Math\.max\(1,ta\*pdm\(\)\);/.test(src)&&/const pdm=\(\)=>\{const p=G\.p;return\(1-Math\.min\(CSDC,CSDR\*p\.csn\)\)\*\(p\.dwc>0\?1-DWDR:1\)\};/.test(src)
 &&/p\.csn=n;G\.csT-=dt;/.test(src)&&/if\(jd\)e\.jd=G\.t\+JDT;hurt\(e,D,'#FFD36E','cons'\);h\+\+/.test(src)&&/if\(e\.jd>G\.t\)d\*=JDM;/.test(src)&&/if\(hw&&h\)pheal\(HGH\*Math\.min\(h,HGN\),'cons'\)/.test(src));
check('key bindings: a row names the chosen class\'s own ability, dims an unused key without taking away its row, and shrinks a name too wide (D126)',
 /const bindName=it=>typeof it\[1\]==='string'\?it\[1\]:it\[1\]\[curCls\]\|\|'';/.test(src)
 &&/const own=bindName\(it\),nm=own\|\|'Unused';ctx\.globalAlpha=own\?1:\.45;/.test(src)
 &&/bw=w-36;kbox\.push\(/.test(src)
 &&/while\(ctx\.measureText\(nm\)\.width>w-112-kw&&fs>10\)\{fs--;ctx\.font='700 '\+fs\+'px '\+F\}/.test(src)
 &&/ctx\.fillText\(nm,x\+68,ry\+29\);ctx\.globalAlpha=1;/.test(src)
 &&docs['SPELLS.md'].includes('**each row names only the ability your chosen class has on that key**')
 &&/## D126: The key bindings menu names your own class/.test(docs['DECISIONS.md'])&&/`bindName\(it\)`/.test(docs['REFERENCE.md']));
check('paladin: Oathblade picks its target by the hit\'s own test, and he regenerates into the ward (D124)',
 /let t=null,bd=1e9;for\(const e of G\.en\)\{if\(e\.dead\)continue;const d=Math\.hypot\(e\.x-p\.x,e\.y-p\.y\)-e\.r;if\(d<=R&&d<bd\)\{bd=d;t=e\}\}if\(!t\)return false;/.test(src)
 &&/if\(d>R\+e\.r\)continue;/.test(src)&&/BASE=\{[^}]*oath:1,/.test(src)&&docs['SPELLS.md'].includes('Base cooldown **1s**, 0.85s at rank 5')
 &&/pheal\(PLRG\*dt,'vigil'\);/.test(src)&&docs['SPELLS.md'].includes('**regenerates 1 health a second**'));
check('paladin: his three cast spells cast, heal and fork',
 /else if\(k==='oath'\)return oathSwing\(L\);\nelse if\(k==='aegis'\)return aegisThrow\(L\);\nelse if\(k==='smite'\)return smiteCast\(L\);/.test(src)
 &&/pheal\(OBH\*Math\.min\(n,OBHN\),'oath'\)/.test(src)&&/hurt\(t,D\*DSM\*\(t\.el\?DSE:1\),'#F1ECE0','oath'\)/.test(src)
 &&/if\(g\.dz&&!e\.dead&&!e\.boss&&!AFH\(e,'iron'\)\)e\.pz=Math\.max\(e\.pz,AGZ\);/.test(src)&&/\naegisStep\(dt\);/.test(src)
 &&/if\(ev&&HF\('smite','merciless'\)&&t\.hp<t\.mhp\*SMW\)D\*=SMM;/.test(src)&&/hurt\(e,CFP\*p\.mhp,'#FF8A3D','bene',1\)/.test(src)&&/if\(L>=5&&e\.k==='slime'&&!e\.el\)hurt\(e,e\.hp,'#E5484D','rush',1\);/.test(src));
// D129: a fork row in the Glossary takes its colour from FKS, because a passive's forks (Marked for Death, Radiant Ward) have no SP row.
// D130: a card says what the next rank changes. Arcane Shield's only change is its recharge, so each rank's line must carry the real figure.
const DESC=table('DESC');
check('cards: Arcane Shield names its real recharge at every rank, and Mirror Image and Rapid Fire say their cooldown shortens (D130)',
 DESC&&/p\.shT=p\.sp\.shield\?35-5\*p\.sp\.shield:0;/.test(src)&&[1,2,3,4,5].every(L=>DESC.shield[L-1].includes((35-5*L)+'s'))
 &&[1,2,3].every(i=>/back sooner/.test(DESC.mirror[i]))&&/back sooner/.test(DESC.mirror[4])&&[1,2,3].every(i=>/shorter cooldown/.test(DESC.rapid[i]))&&/cooldown/.test(DESC.rapid[4]));
// D132: Soul Harvest never pays less than HVF levels of experience, and scales every gem to get there.
check('Soul Harvest: pays at least 1.5 times the current level, by paying every gem in proportion',/const HVF=1\.5;/.test(src)&&/let s0=0;for\(const g of G\.gm\)s0\+=Math\.max\(1,Math\.round\(g\.v\*p\.xpm\)\);\nconst up=Math\.max\(1,HVF\*p\.need\/s0\);let s=0;for\(const g of G\.gm\)\{const v=Math\.max\(1,Math\.round\(g\.v\*p\.xpm\*up\)\);s\+=v;g\.got=1;/.test(src)
 &&/It pays at least 1\.5 times the experience your current level asks for/.test(docs['SPELLS.md'])&&/\| `HVF` \| 1\.5 \|/.test(docs['REFERENCE.md']));
check('glossary: every fork belongs to a spell or a passive, and its row takes its colour from FKS (D129)',
 Object.keys(BR).every(k=>SP[k]||PS[k])&&/col=sub\?FKS\(k\)\.c:RC\[r\]\[0\];/.test(src)&&!/col=sub\?SP\[k\]\.c/.test(src));
check('paladin: his actives share the other classes\' keys, and the stance holds him still',
 /\{blink\(\);retreat\(\);rush\(\)\}/.test(src)&&/\{mirror\(\);chargeStart\(\);bene\(\)\}/.test(src)&&/\{rapidStart\(\);dawnStart\(\)\}/.test(src)
 &&/if\(\(dx\|\|dy\)&&!p\.dwc&&!p\.rs\)/.test(src)&&/if\(p\.dwc>0\)\{p\.dwc-=dt;if\(p\.dwc<=0\)\{p\.dwc=0;dawnBurst\(\)\}\}/.test(src)
 &&/pheal\(DWH\*Math\.min\(n,DWHN\),'dawn'\)/.test(src)&&/if\(r\.bd\)hurt\(e,BDD\*p\.dmg,'#C0262D','rush'\)/.test(src)
 &&/if\(mt\)\{p\.mdot=BNMT;p\.mdq=h\*BNMC\/BNMT\}/.test(src)&&/pheal\(h,'bene'\);/.test(src));
check('paladin: the documents describe him',/### Consecration — Common/.test(docs['SPELLS.md'])&&/### Greet the Dawn — Rare/.test(docs['SPELLS.md'])&&/### Radiance, the Paladin's ward/.test(docs['SPELLS.md'])
 &&/\| Paladin \| Consecration, Oathblade, Aegis Hurl, Divine Smite, Charge, Benediction, Greet the Dawn; the passive Radiant Ward \|/.test(docs['SPELLS.md'])
 &&/## D123: The Paladin is playable/.test(docs['DECISIONS.md'])&&/Charge \(Paladin\)/.test(docs['README.md'])&&/## The Paladin: what is left/.test(docs['IDEAS.md']));
check('Marked for Death: Ranger only, uncommon, capped at 5, paths keyed on the passive',/ps:\{[^}]*mark:'ranger'/.test(src)&&/const RAR=\{[^}]*mark:'u'/.test(src)&&/PSMAX=\{radiant:5,mark:5,/.test(src)&&BR.mark&&BR.mark.map(o=>o[0]).join()==='slayer,horde'&&/applyPs\(c\.k\);if\(BR\[c\.k\]&&p\.ps\[c\.k\]===PSMAX\[c\.k\]&&!p\.br\[c\.k\]\)\{p\.inv=1;G\.tr=0;G\.art=0;G\.brFor=c\.k;/.test(src));
check('Marked for Death: the bonus is 1% of max health per rank, doubled by the path, on the first hit only, never on a boss',/const MKP=\.01,MKD=2,/.test(src)&&/if\(!e\.mk\)\{e\.mk=1;if\(G\.p\.ps\.mark&&!e\.boss&&!e\.dead\)hurt\(e,e\.mhp\*MKP\*G\.p\.ps\.mark\*\(\(e\.el\?HF\('mark','slayer'\):HF\('mark','horde'\)\)\?MKD:1\),'#E04F5F','mark',1\)\}/.test(src)&&/const FKS=k=>SP\[k\]\|\|\{n:PS\[k\]\[0\]/.test(src)&&/MKP/.test(docs['REFERENCE.md'])&&/MKD/.test(docs['REFERENCE.md'])&&/#E04F5F/.test(docs['REFERENCE.md'])&&/Bramblewrath is immune/.test(docs['SPELLS.md']));
check('docs say five passives have a ceiling',/Five passives have a ceiling/.test(docs['SPELLS.md'])&&!/(Three|Four) passives have a ceiling/.test(all)&&/The nine passives/.test(docs['REFERENCE.md'])&&!/The (seven|eight) passives/.test(all));
// Class starting stats (D116): the player is built from the class row, not from literals.
check('classes carry their own starting health and speed, and a new run reads them',Object.values(table('CLASSES')).every(c=>c.hp>0&&c.spd>0)&&/p:\{x:0,y:0,hp:\(CLASSES\[curCls\]\|\|CLASSES\[CLS0\]\)\.hp,mhp:\(CLASSES\[curCls\]\|\|CLASSES\[CLS0\]\)\.hp,spd:\(CLASSES\[curCls\]\|\|CLASSES\[CLS0\]\)\.spd,/.test(src)&&/Class starting health/.test(docs['REFERENCE.md'])&&/Class starting speed/.test(docs['REFERENCE.md']));
check('Charged Shot: the bolt is drawn as wide as it hits (hit radius 21, drawn 1.5 times across)',/CHW=21,CHB=3,CHBO=12,CHBD=\.75;/.test(src)&&/if\(b\.k==='chs'\)\{ctx\.save\(\);ctx\.translate\(b\.x,b\.y\);ctx\.rotate\(Math\.atan2\(b\.vy,b\.vx\)\);ctx\.scale\(1,1\.5\);/.test(src)&&/within \*\*21 px\*\*/.test(docs['SPELLS.md']));
check('Charged Shot is green and the shield ring sits outside its charge ring',/const SHR_R=50;/.test(src)&&/if\(p\.sh\)\{const pr=SHR_R,/.test(src)&&/const T=chFull\(\),f=Math\.min\(1,p\.ch\/T\),R=34,/.test(src)&&/`SHR_R`/.test(docs['REFERENCE.md'])&&/ctx\.strokeStyle=live\?'#d9fbe6':f>=1\?'#50C878':'#9fd3b0'/.test(src)&&/marked in green/.test(docs['SPELLS.md']));
// The playbook (D120) cites decisions by number. Every citation must be a decision that exists, in every document.
{const have=new Set([...docs['DECISIONS.md'].matchAll(/^#{2,3} (D\d+b?)[.:]/gm)].map(m=>m[1])),bad=new Set();
 for(const f of files)for(const m of docs[f].matchAll(/\bD(\d+b?)\b/g))if(!have.has('D'+m[1]))bad.add(f+': D'+m[1]);
 check('every decision number cited in a document exists in DECISIONS.md',have.size>=110&&bad.size===0,[...bad].slice(0,6).join(', '));
 check('the playbook is in the file map and CLAUDE.md points to it',/\[PLAYBOOK\.md\]\(PLAYBOOK\.md\)/.test(docs['README.md'])&&/\[PLAYBOOK\.md\]\(PLAYBOOK\.md\)/.test(docs['CLAUDE.md'])&&/^## 3\. Build the instruments/m.test(docs['PLAYBOOK.md']));}
check('every spell has a fork',Object.keys(SP).every(k=>BR[k]),
 Object.keys(SP).filter(k=>!BR[k]).join(',')||'all');
// The prose count drifted from the code once before, through a passing audit.
check('docs say all twenty-three fork',/[Aa]ll twenty-three fork/.test(all)&&!/[Aa]ll sixteen fork/.test(all)&&!/[Aa]ll fifteen fork/.test(all)&&!/[Aa]ll fourteen fork/.test(all)&&!/[Aa]ll eleven fork/.test(all)
 &&!/[Ss]even of the sixteen fork/.test(all)&&!/[Ee]ight of the sixteen fork/.test(all));
check('M mutes on the title screen',/else if\(e\.code==='KeyM'\)toggleMute\(\)/.test(src));
check('Quillback has its own spawn budget, not tier weight',
 TIERS.some(x=>x[1]==='archer'&&x[2]===0)&&/G\.as<=0&&G\.t>=ARCT/.test(src));
check('a Quillback is never an elite',/while\(ei>0&&TIERS\[ei\]\[1\]==='archer'\)ei--/.test(src));
check('arrows are stopped by terrain',/if\(collide\(b,3\)\)/.test(src));
check('an elite drops a chest, it does not force the screen',
 /felled[\s\S]{0,90}dropChest\(e\.x,e\.y\)/.test(src)&&!/felled[\s\S]{0,60}offer\(\)/.test(src));
check('an elite chest cannot be lost to scenery',/function dropChest/.test(src)&&/i\*TAU\/16/.test(src));
check('the new-foe toast carries the enemy key',/New foe: '\+ET\[TIERS\[G\.ti\]\[1\]\]\.n,t:3\.5,k:/.test(src));
check('the toast draws the real sprite',/hasT=G\.msg\.k&&ET\[G\.msg\.k\]/.test(src)&&/if\(hasT\)drawEnemy/.test(src)&&/drawEnemy\(\{k:G\.msg\.k/.test(src));
check('facing is overridable for portraits',/const fac=e=>e\.fa!=null/.test(src)&&!/Math\.atan2\(G\.p\.y-e\.y,G\.p\.x-e\.x\)[\s\S]{0,40}ox=/.test(src));
// One definition, and a known set of callers. Every way the player can be
// hurt must go through it, so a new one is a deliberate edit here: contact,
// an arrow, the boss's root surge, its thorn nova.
check('one path for every hit on the player',
 (src.match(/function playerHit\(/g)||[]).length===1&&(src.match(/playerHit\(/g)||[]).length===6);
check('the name tab is the name focus, and the name box is drawn',/setTab===1&&e\.code==='Backspace'/.test(src)&&/const nh=Math\.round\(62\*S0\);/.test(src)&&!/nameF/.test(src));
// Second Heart's state must be visible somewhere, and it must not become an
// active: putting it in CHG would move it out of the Artifacts group.
check('Second Heart has a readiness pip',/p\.ar&&p\.ar\.heart2\)rp\.push/.test(src));
check('Second Heart reads p.rev, not a charge counter',/a\.k==='heart2'\?\(p\.rev>0\?0:1\)/.test(src));
check('Second Heart is not an active',!/CHG=\{[^}]*heart2/.test(src));
check('its slot says "spent" once used',/it\.k==='heart2'\?\(G\.p\.rev>0\?/.test(src));
check('the pip is documented',/heart-shaped pip/.test(docs['SPELLS.md']));
// Crystal Edge is the only thing in the game that can end a run outright, so
// each half of the bargain is checked, and so is the fact that it says so.
check('Crystal Edge triples damage',/edge:\(\)=>\{p\.dmg\*=3;p\.glass=1\}/.test(src));
check('a landed blow is fatal under it',/if\(p\.glass\)\{tk=p\.hp;/.test(src));
check('the shield still blocks it',src.indexOf('if(p.sh){p.sh=0')<src.indexOf('if(p.glass){tk=p.hp;'));
// The source writes the dash as an escape; the document writes the character.
check('the health bar says so',/CRYSTAL[^']*ONE HIT/.test(src)&&/CRYSTAL \u2014 ONE HIT/.test(docs['SPELLS.md']));
check('Crystal Edge documented as x3',/\*\*\u00d73 damage\*\*/.test(docs['SPELLS.md']));
// Aegis Nova must scale with what it hits, or it is a dead rank-5 fork again.
const NP=num(/NOVAP=([\d.]+)/),NB=num(/NOVAB=([\d.]+)/),NR=num(/NOVAR=(\d+)/);
check('Nova takes 30% of maximum health',NP==='.30',NP);
check('the boss is capped at 1.2%',NB==='.012',NB);
check('Nova radius 150, under Bulwark 185',NR==='150'&&/const R=185/.test(src),NR);
check('the flat value is a floor, not the damage',/Math\.max\(fl,e\.mhp\*NOVAP\)/.test(src));
check('Nova scaling is documented',/30% of maximum health/.test(docs['SPELLS.md']));
// Mirror Image: both paths cast what the player casts, at different shares.
const EP=num(/ECHOP=([\d.]+)/),TP=num(/TWINP=([\d.]+)/);
check('Echo casts at 50%',EP==='.5',EP);
check('Twin images cast at 20%',TP==='.2',TP);
// The constant existing is not the same as it being used: a mutation that
// zeroed the Twin share slipped past a check that only read the constant.
check('both shares are actually applied',
 /pw=ec\?ECHOP:tw\?TWINP:0/.test(src)&&/ec=L>=5&&HF\('mirror','echo'\)/.test(src));
check('an image casts from its own position',/function cast\(k,L,o\)/.test(src)&&/D=p\.dmg\*\(o\?o\.ec:1\)/.test(src));
check('an image aims at what is nearest to it',/oe=o\?nearest\(o\.x,o\.y,700\):null/.test(src));
check('the player casts echo to every image',/for\(const c of G\.cls\)if\(c\.ec\)cast\(k,L,c\)/.test(src));
check('Twin gives two images, Echo one',/n=tw\?2:1/.test(src)&&/tw=L>=5&&HF\('mirror','twin'\)/.test(src));
// Blink is a mobility tool: neither path may deal damage.
const BI=num(/BLKI=(\d+)/),BZ=num(/BLKZ=([\d.]+)/),PC=num(/PARAC=([\d.]+)/);
check('Phase Walk grants 1s of invulnerability',BI==='1',BI);
check('Riftlock holds for 0.2s',BZ==='.2',BZ);
// Reading a constant is not checking it is used. This is the second time a
// mutation that left the constant alone and removed its application slipped
// past a value-only check; prefer asserting the line that applies it.
check('Riftlock actually applies the hold',
 /rl=L>=5&&HF\('blink','riftlock'\)/.test(src)&&/if\(rl\)\{for/.test(src)&&/e\.pz=Math\.max\(e\.pz,BLKZ\)/.test(src));
check('neither Blink path deals damage',!/src:'blink'/.test(src)&&!/'#c9a3ff',0,'blink'/.test(src));
check('Overload roots 25% of the time',PC==='.25'&&/pr2&&Math\.random\(\)<PARAC/.test(src)&&/pr2=ev&&HF\('bolt','para'\)/.test(src),PC);
check('Overload 25% stated in SPELLS',/\*\*25%\*\* chance to be rooted/.test(docs['SPELLS.md']));
// Each of these was MISSED by a mutation that left the constant alone and
// deleted the line applying it. Assert the application, not the number.
for(const [what,re] of [
 ['the elite clock uses ELITEI',/G\.elite\+=ELITEI\*DF\(\)\.elite/],
 ['the win bonus is applied',/won\?WINB:1/],
 ['the Warder aura uses its radius',/WARD_R\*WARD_R/],
 ['the Warchief aura uses its radius',/CHIEF_R\*CHIEF_R/],
 ['Armor reduces the hit',/Math\.min\(ARMCAP,\(p\.ps\.armor\|\|0\)\*ARMPR\)/],
 ['a hit grants i-frames',/p\.inv=IFRAME\*DF\(\)\.iv/],
 ['the Quillback holds its standoff',/d<ARC\.stand\*1\.2/],
 ['the wolf lunges at its range',/WLF\.range\*WLF\.range/],
 ['Riftlock uses its radius',/BLKR\*BLKR/]])
 check(what,re.test(src));
// A capped passive must leave the offer pool, or it is a dead card competing
// for one of three slots. The cut-offs are derived from the caps themselves.
const CDRB=parseFloat(num(/CDRB=([\d.]+)/)),CDRF=parseFloat(num(/CDRF=([\d.]+)/));
check('the cooldown curve is named, not inline',
 !/Math\.max\(\.3,Math\.pow\(\.9,/.test(src)&&CDRB===.9&&CDRF===.3);
check('capped passives leave the pool',/!PSMAX\[k\]\|\|\(p\.ps\[k\]\|\|0\)<PSMAX\[k\]/.test(src));
check('the caps are derived, not typed',
 /armor:Math\.round\(ARMCAP\/ARMPR\)/.test(src)&&/cdr:Math\.ceil\(Math\.log\(CDRF\)\/Math\.log\(CDRB\)\)/.test(src));
check('Armor caps at rank 12',Math.round(.6/.05)===12);
check('Quick Cast caps at rank 12',Math.ceil(Math.log(CDRF)/Math.log(CDRB))===12);
check('the ceilings are documented',/Regeneration at rank 5, Marked for Death at rank 5, Radiant Ward at rank 5, Armor at rank 12, Quick Cast at rank 12/.test(docs['SPELLS.md']));
// Bramblewrath. The boss is the win condition, so the things that could
// silently undo it are each checked rather than trusted.
const BT=num(/BOSST=(\d+)/),BE=num(/BOSSENR=(\d+)/),BE2=num(/BOSSENR2=(\d+)/),BH=num(/BOSSHP=(\d+)/);
check('boss arrives at 28:00',BT==='1680',BT);
check('enrage begins at 29:00',BE==='1740',BE);
check('boss health 190000 before difficulty',BH==='190000',BH);
for(const d of DIFFS)check(d.k+' boss health in ENEMIES',
 docs['ENEMIES.md'].includes(Math.round(190000*d.m.hp).toLocaleString('en-US')));
check('killing it is the win',/G\.bs&&G\.bs\.dead\)\{G\.bsDead=1;G\.bs=null;end\(1\)/.test(src));
check('the clock no longer ends the run',!/G\.t>=ENDT\)\{end\(1\)/.test(src));
check('the core triples damage from close up',
 /e\.boss&&e\.core>0&&.*BOSS\.coreR\*BOSS\.coreR\)d\*=BOSS\.coreMul/.test(src));
check('Eviscerate wounds the boss, never deletes it',/e\.boss\?e\.mhp\*\.08:e\.hp\+1/.test(src));
check('crowd control does not hold it',/if\(e\.boss\)\{e\.sl=0;e\.gt=0;e\.pz=0;e\.kt=0/.test(src));
check('it is never knocked back',/e\.dead\|\|AFH\(e,'iron'\)\|\|e\.boss\)continue/.test(src));
for(const [k,v] of [['coreMul',3],['coreR',150],['novaR',135],['surgeR',78]])
 check('BOSS.'+k+' = '+v,new RegExp(k+':'+v+'\\b').test(src));
check('the fight is documented',/## Bramblewrath, the end boss/.test(docs['ENEMIES.md'])
 &&/heart-core/i.test(docs['ENEMIES.md']));
// Enrage must never shorten the core cadence: that hands the player more of
// their triple-damage window and made the boss easier the angrier it got.
check('enrage does not shorten the core cadence',
 /if\(e\.core<=0\)e\.cw=BOSS\.coreEvery\}/.test(src)&&!/coreEvery\/\(1\+E/.test(src));
check('enrage is two steps, not a ramp',
 /const enr=\(\)=>!G\.bs\?0:G\.t>=BOSSENR2\?3:G\.t>=BOSSENR\?1\.5:0;/.test(src)
 &&!/G\.t-BOSSENR\)\/50/.test(src));
check('full fury at 30:00',BE2==='1800',BE2);
// A run that ends on target is over by ~32:00. Full fury has to land before
// that or the stage is decoration the player never meets.
check('full fury lands inside a run that ends on target',+BE2-+BT<=180,+BE2-+BT);
check('the second step is after the first',+BE2>+BE);
check('both stages are announced',
 /G\.enraged=2;G\.msg=\{s:'Bramblewrath is consumed by fury'/.test(src)
 &&/G\.enraged=1;G\.msg=\{s:'Bramblewrath is enraged'/.test(src));
check('the banner shows which stage',/G\.enraged>1\?'  \\u2014  FURY'/.test(src));
check('enrage scales contact damage and speed',
 /e\.spd=Math\.min\(SPDCAP,BOSS\.spd\*\(1\+E\*\.3\)\)/.test(src)&&/e\.dmg=BOSS\.dmg\*\(1\+E\*\.45\)/.test(src));
// An echo's damage is credited to Mirror Image. Before this the fork's whole
// contribution was invisible, folded into the four spells it copied. D54.
check('a phantom cast is credited to Mirror Image',/const SRC=o\?'mirror':k;/.test(src));
check('every echoed emitter uses it',
 /c:'#9B111E',l:1\.6,src:SRC,cm:1/.test(src)&&/c:'#E8384F',src:SRC\}/.test(src)
 &&/pi:1,src:SRC,/.test(src)&&/lanceBeam\(O\.x,O\.y,q,\(16\+6\*L\)\*D\*LNDMG,SRC\)/.test(src)&&/hurt\(cur,\(10\+4\*L\)\*D,'#8FC3FF',SRC\)/.test(src));
check('a gravity well remembers who cast it',
 /nx:\.4,sr:SRC\}/.test(src)&&/hurt\(e,g\.dmg,'#9b5bff',g\.sr\|\|'grav'\)/.test(src));
// The root surge deals no damage; tagging it opened an unnamed 'boss' row in
// the player's own damage panel.
check('the root surge opens no damage row',
 /boom\(r\.x,r\.y,BOSS\.surgeR,0,'#A8FF4D',0,0\);/.test(src));
check('the boss has a ranged attack',/root:1/.test(src)&&/BOSS\.shardSpd/.test(src));
// Speed is the whole of the fix: at 300 the shards arrived near the player
// and missed. The delivery rate collapses below 400. D60.
check('shards fly at 400',/shardSpd:400\b/.test(src));
check('shard range is speed-independent',/l:BOSS\.shardReach\/BOSS\.shardSpd/.test(src));
check('they outpace a Quillback arrow',(()=>{const a=+/ARC=\{[^}]*speed:(\d+)/.exec(src)[1],
 b=+/shardSpd:(\d+)/.exec(src)[1];return b>a})(),'arrow vs shard');
check('400 is stated in ENEMIES and REFERENCE',
 /400 px\/s/.test(docs['ENEMIES.md'])&&/shardSpd \*\*400\*\*/.test(docs['REFERENCE.md']));
check('the boss does not collide with scenery',/if\(!e\.boss&&collide\(e,e\.r\*\.8\)\)/.test(src));
check('it flattens what it touches',/function smash\(e\)/.test(src)&&/HC\.delete\(i\*100003\+j\)/.test(src));
check('the forest grows back between runs',/function reset\(\)\{OC\.clear\(\);HC\.clear\(\)/.test(src));
check('smashed obstacles are drawn as wreckage',/o\.sm\?drawSmashed\(o\)/.test(src));
check('the flattening is documented',/flattens them, permanently/.test(docs['ENEMIES.md']));
check('the eyes redden on enrage',/const eyeCol=/.test(src)&&/EYE_MAD=\[255,59,46\]/.test(src)
 &&!/ctx\.fillStyle=BKC\.eye/.test(src));
check('the surge telegraph shortens 15% at full enrage',
 /BOSS\.bloom\*\(1-\.05\*E\)/.test(src)&&Math.abs(1.2*(1-.05*3)-1.02)<1e-9);
check('both stated in ENEMIES',/1\.02s/.test(docs['ENEMIES.md'])&&/#FF3B2E/.test(docs['ENEMIES.md']));
// Prose is where the drift hides, so the stages are checked as words too.
check('the two stages are in ENEMIES',/two steps, not a ramp/.test(docs['ENEMIES.md'])
 &&/29:00/.test(docs['ENEMIES.md'])&&!/30:45/.test(docs['ENEMIES.md'])&&/#DB9D43/.test(docs['ENEMIES.md']));
check('ENEMIES no longer promises a 150s ramp',!/ramping over 150s/.test(docs['ENEMIES.md'])
 &&!/reaching full strength at \*\*32:30\*\*/.test(docs['ENEMIES.md']));
check('the attribution split is in SPELLS',
 /credited to Mirror Image/.test(docs['SPELLS.md'])&&/D54/.test(docs['SPELLS.md']));
check('BOSSENR2 is in REFERENCE',/BOSSENR2/.test(docs['REFERENCE.md'])&&/1680 \/ 1740 \/ 1800/.test(docs['REFERENCE.md']));
// The title screen. Its wording and its woodwork are both checked, because a
// menu is the one screen every player reads and nothing else asserts it.
check('the tagline is the current one',/Rooted in shadow\. Survive the wild\./.test(src));
check('the old tagline is gone',!/Hold your ground\. Outlast the horde\./.test(src));
check('controls left the title screen for their own panel',
 !/WASD or arrows to move \u00b7 mouse to aim/.test(src)&&/function ctrlPanel\(\)/.test(src));
check('the Controls plaque is on the title row',/\['Controls','#9BE07A'/.test(src));
check('the Controls panel opens and closes',
 /hit\(ctBtn\)\)ctOpen=1/.test(src)&&/hit\(ctClose\)\|\|!hit\(ctBox\)\)ctOpen=0/.test(src)
 &&/if\(ctOpen\)\{e\.preventDefault\(\);if\(e\.code==='Escape'\|\|e\.code==='Enter'\)ctOpen=0/.test(src));
check('every control the panel lists is really bound',(()=>{
 const m=/const CTRLS=\[([\s\S]*?)\];/.exec(src);if(!m)return false;
 return /'Move'/.test(m[1])&&/'Aim'/.test(m[1])&&/'Pause'/.test(m[1])&&/'Mute'/.test(m[1])
  &&/KeyM/.test(src)&&/KeyP/.test(src)})());
check('the woodwork is drawn, not an asset',
 /function plaque\(/.test(src)&&/function wordmark\(/.test(src)&&/function thornAt\(/.test(src));
check('the wordmark places thorns on the real glyph contour',
 /function wmShape\(/.test(src)&&/getImageData/.test(src)&&/wmC&&wmC\.key===key/.test(src));
check('a lit plaque fills a rect its gradient fades inside',
 /ctx\.fillRect\(-R,-R,R\*2,R\*2\)/.test(src));
check('an unlit plaque is shaded back',/else\{rr\(x,y,w,h,r\);ctx\.fillStyle='rgba\(5,13,7,\.30\)'/.test(src));
check('serif for words, sans for figures: F and FN both exist',
 /F='Georgia,[^']*serif'/.test(src)&&/FN='system-ui/.test(src));
check('the timer is drawn in the figure face',/ctx\.font='800 26px '\+FN/.test(src));
check('shared panels and buttons are plaques',/function panel\([^\n]*\n[^\n]*\n\s*plaque\(/.test(src)&&/function btn\([^\n]*\n\s*plaque\(/.test(src));
const body=(re,n)=>{const m=re.exec(src);return m?src.slice(m.index,m.index+n):''};
check('reward cards are plaques',/plaque\(/.test(body(/function card\(i,c\)/,3500)));
check('the toast and boss banner are plaques',/plaque\(cL-26/.test(src)&&/plaque\(bx-6/.test(src));
check('headings carry sprigs',/sprig\(/.test(body(/function title\(t,y,sz/,600).split('function render')[0]));
check('a plaque glow cannot stretch into a column',/Math\.min\(1\.15,Math\.max\(\.42,h\/w\*2\.1\)\)/.test(src));
check('the retired violet palette is gone',!/#8f84bd|#bfb2e8|#cfc4f5|#e8defc|#9b90c4|rgba\(8,4,22,|rgba\(16,10,40/i.test(src));
check('the win line does not claim thirty minutes',!/Thirty minutes survived/.test(src)&&/Bramblewrath felled/.test(src));
check('the field keeps the title hue, not the old bright grass',/addColorStop\(0,'#2D6032'\)/.test(src)&&!/#6cbf50|#3b8a3c/i.test(src)&&docs['REFERENCE.md'].includes('#2D6032'));
check('dead trees: 30% of trees, drawn bare, own hash so nothing else moves',
 /dead:H_\(16\)<\.3/.test(src)&&/function drawDeadTree\(/.test(src)&&/if\(o\.dead\)return drawDeadTree\(o\)/.test(src)&&docs['REFERENCE.md'].includes('drawDeadTree'));
check('hollow logs are their own entity: 40% of logs, own type and drawing',/hollow=H_\(17\)<\.4/.test(src)&&/t:hollow\?'hollow':'log'/.test(src)&&/o\.t==='hollow'\?drawHollowLog/.test(src)&&/function drawHollowLog\(/.test(src)&&!/splintered break/.test(src)&&!/if\(o\.hollow\)/.test(src)&&docs['REFERENCE.md'].includes('drawHollowLog'));
check('Echo of the Caster card reads "Mirrors caster spells" and SPELLS.md says so',/'Echo of the Caster','🪞','Mirrors caster spells'/.test(src)&&docs['SPELLS.md'].includes('Mirrors caster spells'));
check('Barrage is three Arcane Missile icons, Lance a comet, every icon fitted by icon()',
 new RegExp("\\['multi','Barrage','"+SP.missile.ic.repeat(3)+"'").test(src)&&/\['pierce','Lance','☄️'/.test(src)&&/function icon\(str,x,y,sz,al,mw\)/.test(src)
 &&(src.match(/\bicon\(/g)||[]).length>=7&&!/fillText\(iicon\(/.test(src)&&!/fillText\(ic,/.test(src));
check('controls are documented',/## Controls/.test(docs['README.md'])&&/Controls/.test(docs['README.md']));
// Icons the theme has already rejected.
for(const [g,why] of [['\u{1FA96}','military helmet']])
 check('no '+why+' icon in the game',!src.includes(g));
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
// The mutation test is the only evidence the rest of this file is worth
// anything. If it stops being mentioned, it stops being run.
check('CLAUDE.md points at the mutation test',/audit-mutate/.test(docs['CLAUDE.md']));
check('the mutation test is in the repo',fs.existsSync('tools/audit-mutate.js'));
// --- Potions (D86). Each effect is asserted where it is applied, and each constant must be read.
const POTT_=table('POT'),POTK_=table('POTK');
const pc=n=>parseFloat(src.match(new RegExp('\\b'+n+'=([\\d.]+)'))[1]);
check('potions: three, red, yellow and blue, with a name, a description and three colours each',JSON.stringify(POTK_)==='["red","yellow","blue"]'&&POTK_.every(k=>POTT_[k]&&POTT_[k].n&&POTT_[k].d&&/^#[0-9A-F]{6}$/i.test(POTT_[k].c)&&/^#[0-9A-F]{6}$/i.test(POTT_[k].hi)&&/^#[0-9A-F]{6}$/i.test(POTT_[k].lo)));
check('potions: the default key is F, it is rebindable, and a saved clash moves it',/potion:'KeyF'\}/.test(src)&&/\['potion','Potion','🧪'\]/.test(src)&&/if\(used\.has\(KB\.potion\)\)KB\.potion=\['KeyF','KeyG'/.test(src));
check('potions: key-down starts it (not on repeat), key-up ends it',/kmatch\(e\.code,KB\.potion\)&&!e\.repeat\)potionKey\(\)/.test(src)&&/if\(G&&G\.ph&&kmatch\(e\.code,KB\.potion\)\)potionRelease\(\)/.test(src));
check('potions: a tap near a flask takes it empty-handed, holds when full-handed, otherwise drinks',/if\(o&&!p\.pot\)takePotion\(o\);\s*else if\(o\)G\.ph=\{t:0,o,done:0\};\s*else usePotion\(\)/.test(src)&&/if\(S==='play'&&h&&!h\.done\)usePotion\(\)/.test(src));
check('potions: holding for POTHOLD swaps, only if the flask is still in reach, and the held one is discarded',/G\.ph\.t>=POTHOLD\)\{G\.ph\.done=1;const o=potionHere\(\);if\(o&&o===G\.ph\.o\)takePotion\(o\)\}/.test(src)&&/function takePotion\(o\)\{const p=G\.p,had=p\.pot;p\.pot=o\.k;G\.po=G\.po\.filter\(q=>q!==o\);/.test(src)&&!/function takePotion[^\n]*\n?[^\n]*G\.po\.push/.test(src));
check('potions: reach is the nearest flask within POTR',/d<bd\)\{bd=d;b=o\}/.test(src)&&/bd=POTR\*POTR/.test(src));
check('potions: red heals POTHEAL of the maximum, never more than is missing, is credited, and is refused at full health or under Crystal Edge',/const h=Math\.min\(p\.mhp-p\.hp,p\.mhp\*POTHEAL\);p\.hp\+=h;G\.st\.heal\.potion=\(G\.st\.heal\.potion\|\|0\)\+h/.test(src)&&/if\(p\.glass\)return no\(/.test(src)&&/if\(p\.hp>=p\.mhp-\.5\)return no\(/.test(src));
check('potions: yellow brings the shield up at once and is refused while it is up',/if\(p\.sh\)return no\('Your shield is already up'\);p\.sh=1;p\.shT=0;/.test(src));
check('potions: a broken shield only sets a recharge timer if there is a shield spell (no NaN)',/p\.shT=p\.sp\.shield\?35-5\*p\.sp\.shield:0;/.test(src));
check('potions: blue sends a wave that grows at POTWS and chills each foe in it once for POTCHILL, up to POTWR',/G\.pw\.push\(\{x:p\.x,y:p\.y,r:0,h:new Set\(\)\}\)/.test(src)&&/w\.r\+=POTWS\*dt/.test(src)&&/w\.h\.has\(e\)\)continue/.test(src)&&/w\.h\.add\(e\);e\.sl=Math\.max\(e\.sl\|\|0,POTCHILL\)/.test(src)&&/G\.pw=G\.pw\.filter\(w=>w\.r<POTWR\)/.test(src));
check('potions: a drunk flask is consumed',/p\.pot=null;G\.msg=\{s:POT\[k\]\.n\+' drunk'/.test(src));
check('potions: spawn on a timer from POTT0, capped at POTMAX, 500 to 850 px away, not in an obstacle, dropped beyond POTFAR',/poT:POTT0/.test(src)&&/G\.po\.length<POTMAX\)\{G\.poT=POTT;for\(let n=0;n<12;n\+\+\)\{const a=rnd\(0,TAU\),d=rnd\(500,850\)/.test(src)&&/d=rnd\(500,850\),x=p\.x\+Math\.cos\(a\)\*d,y=p\.y\+Math\.sin\(a\)\*d;if\(!collide\(\{x,y\},22\)\)\{G\.po\.push\(\{x,y,k:POTK\[[^\n]*?\);break\}/.test(src)&&/<POTFAR\*POTFAR\)/.test(src));
check('potions: no arrow and no minimap dot, because nothing that draws either reads G.po',!src.split('\n').some(l=>/\bG\.po\b/.test(l)&&/dot\(|concat\(/.test(l))&&!/\bG\.po\b/.test(src.slice(src.indexOf('function minimap(){'),src.indexOf('function minimap(){')+2200)));
check('potions: the world pass, the slot and the heal label are all drawn',/drawShrine\(q\.x,q\.y,tm,q\.lock,q\.k\);drawPotions\(tm\)/.test(src)&&/drawGroup\(g,'Artifacts','#C8203C'\);i\+\+\}drawPotionSlot\(\)\}/.test(src)&&/potion:'Health Potion'/.test(src)&&/\['Potion','F: tap to drink/.test(src));
for(const n of ['POTR','POTHOLD','POTT0','POTT','POTMAX','POTFAR','POTHEAL','POTWR','POTWS','POTCHILL'])check('potions: '+n+' is read somewhere besides its definition',(src.match(new RegExp('\\b'+n+'\\b','g'))||[]).length>=2);
check('potions: the documents state the numbers the code uses',(()=>{const sp=docs['SPELLS.md'],rf=docs['REFERENCE.md'];
 const say=[pc('POTR')+' px',pc('POTWR')+' px',pc('POTFAR')+' px',pc('POTT')+' seconds',pc('POTT0')+' seconds',Math.round(pc('POTHEAL')*100)+'%',pc('POTCHILL')+' seconds','**'+pc('POTMAX')+'**'];
 return say.every(t=>sp.includes(t))&&POTK_.every(k=>sp.includes('**'+POTT_[k].n+'**'))&&['POTR','POTHOLD','POTT0','POTT','POTMAX','POTFAR','POTHEAL','POTWR','POTWS','POTCHILL'].every(n=>rf.includes('`'+n+'`'))})());
check('potions: they are in all the documents, and the old plan has left the backlog',/\| `F` \| Potion/.test(docs['README.md'])&&/## Potions/.test(docs['SPELLS.md'])&&/`drawPotion\(x,y,k,tm,sc,hud\)`/.test(docs['REFERENCE.md'])&&/## D86: Potions/.test(docs['DECISIONS.md'])&&/## More potions/.test(docs['IDEAS.md'])&&!/^## Potions$/m.test(docs['IDEAS.md']));
// --- Second Heart's heartbeat (D87)
check('heartbeat: Second Heart plays its sound when it fires, from a file that exists, louder than the default',/p\.rev--;[^\n]*\n?[^\n]*sfx\('heart2'\);mark\('rv'[^\n]*\);G\.msg=\{s:'Your second heart beats'/.test(src)&&/heart2:'assets\/heartbeat\.mp3'/.test(src)&&/SV=\{heart2:\.6\}/.test(src)&&/a\.volume=\(SV\[k\]\|\|\.38\)\*volS/.test(src)&&require('fs').existsSync('assets/heartbeat.mp3'));
// D135: the chime that announces the artifact chest is a real file, registered in SFX, played at the default volume.
check('chime: the artifact chest plays assets/chime.mp3, which exists, at the default volume (D135)',/chime:'assets\/chime\.mp3'\},SV=\{heart2:\.6\}/.test(src)&&/G\.ac\.push\(\{x:o\.x,y:o\.y,ar:1,t:0\}\);sfx\('chime'\);/.test(src)&&require('fs').existsSync('assets/chime.mp3')&&/## D135: The chime/.test(docs['DECISIONS.md'])&&/assets\/chime\.mp3/.test(docs['REFERENCE.md']));
// D136: every audio file has a row in CREDITS.md, the game plays the Eviscerate file, and the retired bell is gone.
{const fs=require('fs'),cr=fs.readFileSync('CREDITS.md','utf8'),files=fs.readdirSync('assets');
// D150: the player-facing cards say what the code does.
check('cards: Soul Harvest names its floor, Charged Shot rank 3 its side bolts, Charge rank 5 its slime kill, and the Merciless comment says 75% (D150)',
 /harvest:\['Soul Harvest','One charge: pulls in every gem, paying at least 1\.5 levels of XP'/.test(src)&&/charge:\['Hold Space to charge a piercing shot','More damage','More damage, and two bolts fly beside it'/.test(src)
 &&/'Kills ordinary slimes outright, and opens a path'\],/.test(src)&&/Merciless Smite: SMM times as much to a foe under SMW \(75%\) of/.test(src)&&/Ask of every change: \*what does the card say now\?\*/.test(docs['CLAUDE.md'])&&/## D150: /.test(docs['DECISIONS.md']));
// D149: a saved key set with two actions on one key is dropped for the defaults.
check('saved keys: a set with two actions on one key is replaced by the defaults and cleared (D149)',
 /const KB0=\{\.\.\.KB\},sk=JSON\.parse\(localStorage\.getItem\('arcaneKeys'\)\|\|'null'\);if\(sk&&typeof sk==='object'\)for\(const k in KB\)if\(typeof sk\[k\]==='string'&&sk\[k\]\)KB\[k\]=sk\[k\];/.test(src)
 &&/const ks=Object\.keys\(KB\);if\(ks\.some\(\(a,i\)=>ks\.slice\(i\+1\)\.some\(b=>kmatch\(KB\[a\],KB\[b\]\)\|\|kmatch\(KB\[b\],KB\[a\]\)\)\)\)\{KB=KB0;localStorage\.removeItem\('arcaneKeys'\)\}/.test(src)
 &&/let KB=\{blink:'ShiftLeft',mirror:'Space',rapid:'KeyR',/.test(src)&&/## D149: /.test(docs['DECISIONS.md']));
// D152: a window too small for the setup screen no longer throws, and a corrupt saved value no longer stops the others loading.
check('plaque draws nothing for a zero or negative size (D152)',/function plaque\(x,y,w,h,o\)\{o=o\|\|\{\};if\(!\(w>0&&h>0\)\)return;/.test(src)&&/## D152: /.test(docs['DECISIONS.md']));
check('saved settings load one at a time, runs only as a list of objects (D152)',/try\{pname=localStorage\.getItem\('arcaneName'\)\|\|'';diff=[^\n]*\}catch\(e\)\{\}\ntry\{const rr=JSON\.parse\(localStorage\.getItem\('arcaneRuns'\)\|\|'\[\]'\);if\(Array\.isArray\(rr\)\)runs=rr\.filter\(r=>r&&typeof r==='object'\)/.test(src));
// D148: the Controls panel wraps long rows instead of running off its edge.
check('controls panel: rows wrap to the panel width and the panel grows with them (D148)',
 /const CL=CTRLS\.map\(\(\[k,v\]\)=>wrapL\(v,w-168-28\)\),h=92\+CTRLS\.length\*rh\+58\+CL\.reduce\(\(a,l\)=>a\+\(l\.length-1\)\*CLH,0\)/.test(src)
 &&/CL\[i\]\.forEach\(\(ln,j\)=>ctx\.fillText\(ln,x\+168,cy\+6\+j\*CLH\)\)/.test(src)&&/cy\+=rh\+ex\}\);/.test(src)&&/## D148: /.test(docs['DECISIONS.md']));
// D147: the first-run tip.
check('first-run tip: HT0=4 to HT1=15, fades in and out, shown once, never in a developer run, drawn while playing (D147)',
 /const HT0=4,HT1=15;let hintSeen=0;try\{hintSeen=localStorage\.getItem\('arcaneHint'\)==='1'\?1:0\}catch\(e\)\{\}/.test(src)
 &&/function hintDraw\(\)\{if\(devRun\|\|S!=='play'\|\|hintSeen&&!G\.hn\|\|G\.t<HT0\|\|G\.t>HT1\)return;/.test(src)
 &&/if\(!hintSeen\)\{hintSeen=1;G\.hn=1;try\{localStorage\.setItem\('arcaneHint','1'\)\}catch\(e\)\{\}\}if\(!G\.hn\)return;/.test(src)
 &&/const a=Math\.min\(1,\(G\.t-HT0\)\/\.6,\(HT1-G\.t\)\/1\.5\)\*\.92,/.test(src)&&/y=Math\.round\(H\*\.76\);/.test(src)&&/hintDraw\(\);drawBar\(\)\}/.test(src)
 &&/first run only/.test(docs['README.md'])&&/\| `arcaneHint` \|/.test(docs['REFERENCE.md'])&&/\| `HT0` \/ `HT1` \|/.test(docs['REFERENCE.md'])&&/## D147: /.test(docs['DECISIONS.md']));
// D146: the message plaque sits below the difficulty label (y=52) and above the boss banner (y=98).
check('message plaque: starts at y=58 so the difficulty label is clear, sprite and text moved with it (D146)',
 /plaque\(cL-26,58,cR-cL\+52,36,/.test(src)&&/drawEnemy\(\{k:G\.msg\.k,x:W\/2-mw\/2-gap\/2,y:76,/.test(src)&&/ctx\.fillText\(G\.msg\.s,W\/2\+ix,83\);/.test(src)&&/fillText\(DIFFS\[diff\]\.n,W\/2,52\)/.test(src)&&/## D146: /.test(docs['DECISIONS.md']));
// D145: the class cards carry numbers, a summary and the actives; the Empty Class is hidden.
check('class screen: summary, health, speed and actives on each card, Empty Class hidden but kept (D145)',
 /s:'Balanced, with the widest choice of spells'\}/.test(src)&&/s:'Slow but resistant'\}/.test(src)&&/hid:1,d:'A placeholder with no spells of its own\./.test(src)
 &&/const PCLS=\(\)=>Object\.keys\(CLASSES\)\.filter\(k=>!CLASSES\[k\]\.hid\);/.test(src)&&/PCLS\(\)\.forEach\(\(id,i\)=>\{const c=CLASSES\[id\]/.test(src)
 &&/ctx\.fillText\(c\.s\|\|'',rx\+ih\+nw\+14,/.test(src)&&/'Health '\+c\.hp\+'  \\u00B7  Speed '\+c\.spd\+'  \\u00B7  '/.test(src)
 &&/\.map\(b=>keyName\(KB\[b\[0\]\]\)\+' '\+b\[1\]\[id\]\)\.join\(/.test(src)&&/ctx\.fillText\(ab,rx\+ih,y\+ih-12\)/.test(src)&&/Fast and nimble/.test(docs['SPELLS.md'])&&/## D145: /.test(docs['DECISIONS.md'])&&/`PCLS\(\)`/.test(docs['REFERENCE.md']));
// D144: Settings (low-health warning, music and effects volume) and the low-health vignette.
check('settings: low-health warning (below 30%, pulsing, switchable), music and effects volume that scale the real volumes, saved (D144)',
 /const LHW=\.3,MUSV=\.34;let stgOpen=0,/.test(src)&&/function lowHpFx\(\)\{const p=G\.p;if\(!lowHpOn\|\|S!=='play'\|\|p\.hp<=0\)return;const f=p\.hp\/p\.mhp;if\(f>=LHW\)return;/.test(src)
 &&/g\.addColorStop\(1,'rgba\(190,20,30,'\+a\.toFixed\(3\)\+'\)'\);ctx\.fillStyle=g;ctx\.fillRect\(0,0,W,H\)/.test(src)
 &&/m\.volume>=MUSV\*volM/.test(src)&&/m\.volume=Math\.min\(MUSV\*volM,m\.volume\+\.02\)/.test(src)&&/function setVol\(i,f\)\{f=Math\.min\(1,Math\.max\(0,f\)\);if\(i===0\)\{volM=f;const m=BGM;if\(m&&!muted\)\{clearInterval\(m\._f\);m\.volume=MUSV\*volM\}\}else volS=f\}/.test(src)&&/function saveStg\(\)\{try\{localStorage\.setItem\('arcaneLowHp'/.test(src)
 &&/localStorage\.setItem\('arcaneLowHp',lowHpOn\?'1':'0'\);localStorage\.setItem\('arcaneVolM',volM\.toFixed\(2\)\);localStorage\.setItem\('arcaneVolS',volS\.toFixed\(2\)\)/.test(src)
 &&/if\(hit\(stgTog\)\)\{lowHpOn=lowHpOn\?0:1;saveStg\(\)\}/.test(src)&&/else if\(hit\(stgBtn\)\)stgOpen=1;else if\(hit\(glBtn\)\)/.test(src)&&/\['Settings','#C8B6FF',b=>stgBtn=b\]/.test(src)
 &&/if\(stgDrag>=0&&stgSl\[stgDrag\]\)setVol\(stgDrag,/.test(src)&&/Settings/.test(docs['README.md'])&&/## D144: /.test(docs['DECISIONS.md'])&&/\| `arcaneLowHp` \|/.test(docs['REFERENCE.md'])&&/\| `LHW` \/ `MUSV` \|/.test(docs['REFERENCE.md']));
// D143: the end screen cannot be skipped by a key still in flight.
check('end screen: 0.7s input lock on keys and clicks, no repeats, Enter returns, prompt says Enter (D143)',
 /const OVLOCK=700;let ovOK=0;/.test(src)&&/function end\(win\)\{S='over';ovOK=performance\.now\(\)\+OVLOCK;/.test(src)
 &&/else if\(S==='over'\)\{if\(performance\.now\(\)>=ovOK&&!e\.repeat\)\{if\(e\.code==='Enter'\)\{S='title'\}else if\(e\.code==='KeyT'\)/.test(src)
 &&/else if\(S==='over'\)\{if\(performance\.now\(\)>=ovOK\)\{if\(hit\(stBtn\)\)/.test(src)&&/'Press Enter to return to the title'/.test(src)
 &&/\*\*0\.7 seconds\*\*/.test(docs['README.md'])&&/## D143: /.test(docs['DECISIONS.md']));
// D142: the Ranger starts at 187, 10% above the Elementalist's 170.
check('ranger: starting speed 187 in the code and the documents (D142)',/ranger:\{n:'Ranger'[^\n]*hp:100,spd:187,/.test(src)&&/187 for the Ranger/.test(docs['REFERENCE.md'])&&/## D142: /.test(docs['DECISIONS.md']));
// D140: Regeneration is RGR a rank; at rank 5 standing still for PLD seconds multiplies it by PLM, and the +15 health is gone.
check('Regeneration: 0.4 a rank, planted at rank 5 after 1s still, doubled, with a ring and rising crosses; no more +15 health (D140)',
 /const RGR=\.4,PLD=1,PLM=2;/.test(src)&&/\['Regeneration','\+0\.4 HP per second'/.test(src)&&/regen:\(\)=>\{\},armor:/.test(src)
 &&/if\(dx\|\|dy\|\|p\.rd\|\|p\.rs\)p\.stT=0;else p\.stT\+=dt;/.test(src)&&/const pl=p\.ps\.regen>=5&&p\.stT>=PLD,h=Math\.min\(p\.mhp-p\.hp,RGR\*p\.ps\.regen\*\(pl\?PLM:1\)\*dt\);/.test(src)
 &&/if\(pl&&h>0\)\{p\.plA=\(p\.plA\|\|0\)\+h;while\(p\.plA>=1\)\{p\.plA-=1;G\.fx\.push\(\{k:'plus'/.test(src)&&/else if\(f\.k==='plus'\)\{/.test(src)
 &&/p\.ps\.regen>=5&&p\.hp<p\.mhp&&p\.rgT<=0&&p\.stT>0&&p\.stT<PLD\)\{ctx\.strokeStyle='rgba\(125,255,138,\.8\)'/.test(src)&&/rgT:0,stT:0,/.test(src)
 &&/You are \*\*planted\*\*|Rank 5 plants you/.test(docs['SPELLS.md'])&&/\| `RGR` \/ `PLD` \/ `PLM` \|/.test(docs['REFERENCE.md'])&&/## D140: /.test(docs['DECISIONS.md'])&&!/\+15 max health/.test(docs['SPELLS.md']));
check('credits: every file in assets/ has a row in CREDITS.md, linked from the README, and Eviscerate plays its own file (D136)',files.length===5&&files.every(f=>cr.includes('`assets/'+f+'`'))&&/\[CREDITS\.md\]\(CREDITS\.md\)/.test(docs['README.md'])&&/evisc:'assets\/eviscerate\.mp3'/.test(src)&&!files.includes('bell.mp3')&&/SUBMORITY/.test(cr)&&/opticaillusions/.test(cr)&&/\| Liecio \|/.test(cr)&&/\| Sunovia \|/.test(cr)&&/\| GuilhermeBernardes \|/.test(cr)&&!/unknown/i.test(cr)&&/Shimmering Object/.test(cr)&&/## D136: /.test(docs['DECISIONS.md']))}
check('heartbeat: the documents count five audio files and name the heartbeat',/five audio files/.test(docs['README.md'])&&/five audio files/.test(require('fs').readFileSync('CLAUDE.md','utf8'))&&/assets\/heartbeat\.mp3/.test(docs['REFERENCE.md'])&&/a heartbeat plays/.test(docs['SPELLS.md'])&&/## D87: Second Heart gets a heartbeat/.test(docs['DECISIONS.md']));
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
