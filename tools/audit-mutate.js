// Audits the audit. Breaks index.html in ways a careless edit plausibly
// would, and reports any that doc-audit.js fails to notice. Every mutation
// here MUST be caught; a MISSED line is a hole in the gate.
//   node tools/audit-mutate.js
// It restores index.html when it finishes. Do not run it on a dirty tree.
const fs=require('fs'),cp=require('child_process');
process.chdir(__dirname+'/..');
const base=fs.readFileSync('index.html','utf8');
// Each mutation is a change a careless edit could plausibly make. The audit
// SHOULD fail on every one of them.
const M=[
 ['ogre contact damage 24 -> 30', s=>s.replace("ogre:{n:'Ogre',hp:230,spd:44,r:28,dmg:24","ogre:{n:'Ogre',hp:230,spd:44,r:28,dmg:30")],
 ['troll XP 20 -> 40', s=>s.replace("troll:{n:'Troll',hp:520,spd:42,r:34,dmg:30,xp:20","troll:{n:'Troll',hp:520,spd:42,r:34,dmg:30,xp:40")],
 ['orc radius 19 -> 25', s=>s.replace("orc:{n:'Orc',hp:95,spd:58,r:19","orc:{n:'Orc',hp:95,spd:58,r:25")],
 ['wolf arrives 105 -> 200', s=>s.replace("[105,'wolf',2]","[200,'wolf',2]")],
 ['goblin spawn weight 4 -> 9', s=>s.replace("[30,'goblin',4]","[30,'goblin',9]")],
 ['Impossible archer cap 5 -> 9', s=>s.replace("wspent:.8,arch:6,as:1.15,ad:.85}","wspent:.8,arch:9,as:1.15,ad:.85}")],
 ['Hard archer cap 3 -> 1', s=>s.replace("wspent:.9,arch:3,as:1.1,ad:.9}","wspent:.9,arch:1,as:1.1,ad:.9}")],
 ['archer standoff 300 -> 500', s=>s.replace("ARC={stand:300","ARC={stand:500")],
 ['archer draw 0.75 -> 0.2', s=>s.replace("draw:.75,cool:2.1","draw:.2,cool:2.1")],
 ['first archer 135 -> 600', s=>s.replace("const ARCT=135","const ARCT=600")],
 ['wolf lunge cooldown 2.2 -> 1.0', s=>s.replace("leap:.35,cool:2.2","leap:.35,cool:1.0")],
 ['wolf lunge range 190 -> 400', s=>s.replace("WLF={range:190","WLF={range:400")],
 ['Swift Boots +8% -> +20%', s=>s.replace("'+8% move speed'","'+20% move speed'")],
 ['Vitality +25 HP -> +50 HP', s=>s.replace("'+25 max HP and heal 25'","'+50 max HP and heal 50'")],
 ['Avarice 50% -> 90%', s=>s.replace("'Gems are worth 50% more XP'","'Gems are worth 90% more XP'")],
 ['chest pickup radius 34 -> 90', s=>s.replace("<34*34){c.got=1","<90*90){c.got=1")],
 ['artifact boon every 300s -> 120s', s=>s.replace("G.boon+=300","G.boon+=120")],
 ['a plain syntax error', s=>s.replace("function burst(x,y,c,n,sp=140){","function burst(x,y,c,n,sp=140){{")],
 ['delete the whole Thorn Wreath fork', s=>s.replace(/leaf:\[\['flare'[\s\S]*?\]\],\n?/,'')],
 ['elite HP multiplier 8 -> 12', s=>s.replace("sc=S0*(el?8:1)","sc=S0*(el?12:1)")],
 ['elite XP multiplier 10 -> 25', s=>s.replace("T.xp*S0*(el?10:1)","T.xp*S0*(el?25:1)")],
 ['Warder aura 220 -> 400', s=>s.replace("WARD_R=220","WARD_R=400")],
 ['Armor per rank 5% -> 9%', s=>s.replace("ARMPR=.05","ARMPR=.09")],
 ['arrow damage 1.15 -> 2.0', s=>s.replace("d:e.dmg*1.15","d:e.dmg*2.0")],
 ['archer refill 2.5 -> 0.5', s=>s.replace("ARCR=2.5","ARCR=0.5")],
 ['Regeneration 0.2 -> 0.9 HP/s', s=>s.replace("'+0.2 HP per second'","'+0.9 HP per second'")],
 ['Bramble Tithe 20% -> 60%', s=>s.replace("'Foes the thorns touch yield 20% more XP'","'Foes the thorns touch yield 60% more XP'")],
 ['Warchief 30% faster -> 80%', s=>s.replace('if(e.bf)s=Math.min(s*1.3,SPDCAP)','if(e.bf)s=Math.min(s*1.8,SPDCAP)')],
 ['Second Heart pip removed', s=>s.replace("if(p.ar&&p.ar.heart2)rp.push({k:'heart2',L:p.rev});","")],
 ['Armor icon back to a helmet', s=>s.replace('\u{1F9FF}','\u{1FA96}')],
 ['Crystal Edge x3 -> x5', s=>s.replace('edge:()=>{p.dmg*=3','edge:()=>{p.dmg*=5')],
 ['Crystal Edge stops being fatal', s=>s.replace('if(p.glass){tk=p.hp;','if(0){tk=p.hp;')],
 ['a sixth artifact removed', s=>s.replace(/,\n?edge:\['Crystal Edge'[^\]]*\]/,'')],
 ['boss arrives at the wrong time', s=>s.replace('BOSST=1680','BOSST=900')],
 ['boss health halved', s=>s.replace('BOSSHP=190000','BOSSHP=95000')],
 ['core multiplier 3 -> 6', s=>s.replace('coreMul:3','coreMul:6')],
 ['Eviscerate deletes the boss again', s=>s.replace('e.boss?e.mhp*.08:e.hp+1','e.hp+1')],
 ['boss can be slowed and pulled', s=>s.replace('if(e.boss){e.sl=0;e.gt=0;e.pz=0;e.kt=0;e.bn=0}','')],
 ['capped passives offered again', s=>s.replace('if(!PSMAX[k]||(p.ps[k]||0)<PSMAX[k])','if(1)')],
 ['armor cap typed instead of derived', s=>s.replace('armor:Math.round(ARMCAP/ARMPR)','armor:20')],
 ['cooldown floor inlined again', s=>s.replace('Math.max(CDRF,Math.pow(CDRB,p.cdr))','Math.max(.3,Math.pow(.9,p.cdr))')],
 ['enrage shortens the core cadence again', s=>s.replace('if(e.core<=0)e.cw=BOSS.coreEvery}','if(e.core<=0)e.cw=BOSS.coreEvery/(1+E*.25)}')],
 ['boss collides with scenery again', s=>s.replace('if(!e.boss&&collide(e,e.r*.8))','if(collide(e,e.r*.8))')],
 ['forest no longer grows back', s=>s.replace('function reset(){OC.clear();HC.clear();','function reset(){')],
 ['phantom damage credited to the spell again', s=>s.replace("const SRC=o?'mirror':k;","const SRC=k;")],
 ['fireball hardcodes its own source again', s=>s.replace("l:1.6,src:SRC,cm:1","l:1.6,src:'fire',cm:1")],
 ['gravity well forgets who cast it', s=>s.replace("g.sr||'grav'","'grav'")],
 ['the root surge tags a damage row again', s=>s.replace("BOSS.surgeR,0,'#A8FF4D',0,0)","BOSS.surgeR,0,'#A8FF4D',0,'boss')")],
 ['enrage goes back to a 150s ramp', s=>s.replace("const enr=()=>!G.bs?0:G.t>=BOSSENR2?3:G.t>=BOSSENR?1.5:0;","const enr=()=>G.bs?Math.min(3,Math.max(0,(G.t-BOSSENR)/50)):0;")],
 ['full fury pushed out of the run', s=>s.replace("BOSSENR2=1800","BOSSENR2=2000")],
 ['the second enrage step never announces', s=>s.replace("G.enraged=2;G.msg={s:'Bramblewrath is consumed by fury',t:5}","G.enraged=2")],
 ['shards slowed back to 300', s=>s.replace("shardSpd:400","shardSpd:300")],
 ['shard lifetime decoupled from speed', s=>s.replace("l:BOSS.shardReach/BOSS.shardSpd","l:3")],
 ['the tagline reverts', s=>s.replace("Rooted in shadow. Survive the wild.","Hold your ground. Outlast the horde.")],
 ['the Controls plaque is dropped from the row', s=>s.replace("['Controls','#9BE07A',b=>ctBtn=b]","['Controls','#9BE07A',b=>0]").replace("hit(ctBtn))ctOpen=1","0)ctOpen=1")],
 ['Controls can be opened but never closed', s=>s.replace("if(hit(ctClose)||!hit(ctBox))ctOpen=0;return","return")],
 ['the lit glow goes back to a cropping rect', s=>s.replace("ctx.fillRect(-R,-R,R*2,R*2)","ctx.fillRect(-R,-h,R*2,h*2)")],
 ['unlit plaques stop being shaded back', s=>s.replace("else{rr(x,y,w,h,r);ctx.fillStyle='rgba(5,13,7,.30)';ctx.fill()}","")],
 ['the wordmark stops sampling the glyph contour', s=>s.replace("wmC&&wmC.key===key","0")],
 ['the timer goes back to the serif', s=>s.replace("ctx.font='800 26px '+FN","ctx.font='800 26px '+F")],
 ['the glow clamp is dropped', s=>s.replace('Math.min(1.15,Math.max(.42,h/w*2.1))','h/w*2.1')],
 ['a violet panel overlay returns', s=>s.replace("rgba(4,12,7,","rgba(8,4,22,")],
 ['the stale win line returns', s=>s.replace('Bramblewrath felled','Thirty minutes survived')],
 ['headings lose their sprigs', s=>s.replace('sprig(W/2-hw,y-sz*.3,-1,sz/22','void(W/2-hw,y-sz*.3,-1,sz/22').replace('sprig(W/2+hw,y-sz*.3,1,sz/22','void(W/2+hw,y-sz*.3,1,sz/22')],
 ['reward cards stop being plaques', s=>s.replace(/(function card\(i,c\)\{[\s\S]*?)plaque\(/,'$1void(')],
 ['the bright grass returns', s=>s.replace("g.addColorStop(0,'#2D6032');g.addColorStop(1,'#16381F')","g.addColorStop(0,'#6cbf50');g.addColorStop(1,'#3b8a3c')")],
 ['dead trees stop being drawn bare', s=>s.replace('if(o.dead)return drawDeadTree(o);','')],
 ['the splintered end returns', s=>s.replace('// bark body','// splintered break at the far end, behind the body\nctx.fillStyle=\'#8A6238\';ctx.fillRect(-hl-8,-R*.8,8,R*1.6);\n// bark body')],
 ['hollow logs are drawn as plain logs again', s=>s.replace("o.t==='hollow'?drawHollowLog:",'')],
 ['Echo card text reverts', s=>s.replace("'Mirrors caster spells'","'One image, and it casts every spell you do'")],
 ['Barrage back to the fireworks icon', s=>s.replace("'Barrage','💫💫💫'","'Barrage','🎇'")],
 ['icons drawn raw again on the reward card', s=>s.replace("icon(ic,w/2,83,50,'center',70);","ctx.font='50px '+F;ctx.fillText(ic,w/2,83);")],
 ['archer arrows ignore the tier speed', s=>s.replace('vx:Math.cos(a)*ARC.speed*DF().as,vy:Math.sin(a)*ARC.speed*DF().as,','vx:Math.cos(a)*ARC.speed,vy:Math.sin(a)*ARC.speed,')],
 ['archer draw ignores the tier', s=>s.replace('e.at=ARC.draw*DF().ad;','e.at=ARC.draw;')],
 ['Hard arrow speed 1.1 -> 1.4', s=>s.replace('arch:3,as:1.1,ad:.9}','arch:3,as:1.4,ad:.9}')],
 ['the death is not recorded', s=>s.replace('else{die(src,hd);end();return 1}','else{end();return 1}')],
 ['the killer is not saved on the run', s=>s.replace('else if(G.death)r.by=G.death.by;','')],
 ['right-click menu allowed again', s=>s.replace("addEventListener('contextmenu',e=>{e.preventDefault();K={}});",'')],
 ['the enraged boss escapes the speed cap', s=>s.replace('e.spd=Math.min(SPDCAP,BOSS.spd*(1+E*.3));','e.spd=BOSS.spd*(1+E*.3);')],
 ['the boss goes back to a 62 walk', s=>s.replace('const BOSS={spd:90,','const BOSS={spd:62,')],
 ['the bargain costs nothing', s=>s.replace("if(c.t==='shA'){G.cs[c.k]=1;","if(c.t==='shA'){")],
 ['the boon is never paid', s=>s.replace("else if(c.t==='br2'){p.br2[c.k]=c.b;","else if(c.t==='br2'){")],
 ['the token never grants the second path at the fork', s=>s.replace("if(p.tw){p.br2[c.k]=BR[c.k].find(o=>o[0]!==c.b)[0];","if(p.tw){")],
 ['no second affix is ever rolled', s=>s.replace("if(el&&ne.af&&G.cs.twin)","if(0)")],
 ['a refused shrine reopens at once', s=>s.replace("else if(c.t==='shR'){if(G.shr)G.shr.lock=1;","else if(c.t==='shR'){")],
 ['shrines never spawn', s=>s.replace("if(G.shT<=0&&!G.sh.length&&!G.cs.twin)","if(0)")],
 ['a fork read bypasses HF', s=>s.replace("ev&&HF('missile','pierce')?4:1","ev&&G.p.br.missile==='pierce'?4:1")],
 ['an affix read bypasses AFH', s=>s.replace("if(AFH(e,'regen'))e.rg=1.5;","if(e.af==='regen')e.rg=1.5;")],
 ['Warchief hides behind Warder again', s=>s.replace("if(AFH(w,'chief'))for","else if(AFH(w,'chief'))for")],
 ['the second affix has no mark', s=>s.replace("if(e.af2)affix(e,t,e.af2)","")],
 ['root shards removed', s=>s.replace('root:1,','')],
 ['eyes stop reddening', s=>s.replace('ctx.fillStyle=eyeCol();','ctx.fillStyle=BKC.eye;')],
 ['surge telegraph no longer shortens', s=>s.replace('BOSS.bloom*(1-.05*E)','BOSS.bloom')],
 ['Nova back to a flat number', s=>s.replace('Math.max(fl,e.mhp*NOVAP)','fl')],
 ['Nova boss cap removed', s=>s.replace('NOVAB=.012','NOVAB=.3')],
 ['Echo back to a full-power copy', s=>s.replace('ECHOP=.5','ECHOP=1')],
 ['Twin images stop casting', s=>s.replace("tw?TWINP:0",'0')],
 ['images aim at the cursor instead', s=>s.replace('oe=o?nearest(o.x,o.y,700):null','oe=null')],
 ['the mirror fork removed', s=>s.replace(/mirror:\[\['twin'[\s\S]*?\]\],\n/,'')],
 ['Blink deals damage again', s=>s.replace("p.inv=Math.max(p.inv,ph?BLKI:.3);","p.inv=Math.max(p.inv,ph?BLKI:.3);boom(p.x,p.y,90,40*p.dmg,'#c9a3ff',0,'blink');")],
 ['Phase Walk invulnerability cut', s=>s.replace('BLKI=1,','BLKI=.3,')],
 ['Riftlock stops holding', s=>s.replace('e.pz=Math.max(e.pz,BLKZ)','e.pz=e.pz')],
 ['Overload back to 40%', s=>s.replace('PARAC=.25','PARAC=.4')],
 // --- sweep: constant left intact, its application removed ---
 ['apply: speed cap not enforced', s=>s.split(',SPDCAP)').join(',1e9)')],
 ['apply: elite interval ignored', s=>s.replace('G.elite+=ELITEI*DF().elite','G.elite+=150')],
 ['apply: elite hp multiplier gone', s=>s.replace('sc=S0*(el?8:1)','sc=S0')],
 ['apply: elite xp multiplier gone', s=>s.replace('el?10:1','1')],
 ['apply: elite radius gone', s=>s.replace('el?1.7:1','1')],
 ['apply: win bonus never applied', s=>s.replace('won?WINB:1','1')],
 ['apply: Warder aura radius ignored', s=>s.replace('WARD_R*WARD_R','1e9')],
 ['apply: Warchief aura radius ignored', s=>s.replace('CHIEF_R*CHIEF_R','1e9')],
 ['apply: Armor reduction removed', s=>s.replace('Math.min(ARMCAP,(p.ps.armor||0)*ARMPR)','0')],
 ['apply: i-frames not granted on hit', s=>s.replace('p.inv=IFRAME*DF().iv;','')],
 ['apply: artifact boon never rearms', s=>s.replace('G.boon+=300','G.boon+=1e9')],
 ['apply: chest pickup radius ignored', s=>s.replace('<34*34){c.got=1','<900*900){c.got=1')],
 ['apply: timed chests never respawn', s=>s.replace('G.chT=40','G.chT=1e9')],
 ['apply: chest cap removed', s=>s.replace('G.ch.length<3','G.ch.length<99')],
 ['apply: archer standoff ignored', s=>s.split('ARC.stand').join('40')],
 ['apply: wolf lunge range ignored', s=>s.replace('WLF.range*WLF.range','1e9')],
 ['apply: core multiplier not applied', s=>s.replace('d*=BOSS.coreMul','d*=1')],
 ['apply: Nova share not applied', s=>s.replace('e.mhp*NOVAP','0')],
 ['apply: Riftlock radius ignored', s=>s.replace('BLKR*BLKR','1e9')],
 ['apply: a constant left unread', s=>s.replace('const PARAC=.25;','const PARAC=.25;const DEADC=7;').replace("Math.random()<PARAC",'Math.random()<.25')],
];
let caught=0,dead=0;
for(const [name,fn] of M){
 const mutated=fn(base);
 // A mutation whose target text no longer exists has stopped testing
 // anything, silently. That is the same defect the audit itself guards
 // against, so it is a failure here, not a note. D56.
 if(mutated===base){dead++;console.log('DEAD (pattern not found)  '+name);continue}
 fs.writeFileSync('index.html',mutated);
 let out='',code=0;
 try{out=cp.execSync('node tools/doc-audit.js 2>&1',{encoding:'utf8'})}
 catch(e){out=e.stdout||'';code=1}
 if(code===1){caught++;console.log('caught   '+name)}
 else console.log('MISSED   '+name);
}
fs.writeFileSync('index.html',base);
console.log('\n'+caught+' of '+M.length+' caught'+(dead?', '+dead+' DEAD':''));
if(dead||caught+dead!==M.length)process.exit(1);
