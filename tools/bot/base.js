const fs=require('fs'),{chromium}=require('playwright');
const O=__dirname,BOT=fs.readFileSync(O+'/bot.js','utf8');
const SPELLS={fire:5,bolt:5,ice:4,leaf:3,missile:3};
const PATHS={fire:'burn',bolt:'storm',ice:'slow',leaf:'tithe',missile:'multi'};
const PS={dmg:4,cdr:3,spd:2,hp:3,armor:3};
const SEEDS=6,TIMES=[240,720,1200];
(async()=>{const b=await chromium.launch({args:['--disable-gpu']});
const one=async(diff,t)=>{
 const pg=await b.newPage({viewport:{width:1280,height:800},deviceScaleFactor:1});
 await pg.goto('file://'+O+'/run/index.html');
 await pg.evaluate(d=>{try{localStorage.setItem('arcaneDiff',String(d))}catch(e){}},diff);
 await pg.reload();await pg.addScriptTag({content:BOT});
 const r=await pg.evaluate(a=>{const res=window.__armorRun(a);const g=window.__g();
   return Object.assign(res,{ranAt:g.diff,hpM:g.DIFFS[g.diff].m.hp});},
   {ps:PS,sp:SPELLS,br:PATHS,t,diff});
 await pg.close();return r};
const jobs=[];for(const t of TIMES)for(const d of [0,1,2])for(let s=0;s<SEEDS;s++)jobs.push([d,t]);
const out=[];
for(let i=0;i<jobs.length;i+=6){out.push(...await Promise.all(jobs.slice(i,i+6)
  .map(async j=>({d:j[0],t:j[1],...await one(j[0],j[1])}))));process.stderr.write('.');}
fs.writeFileSync(O+'/base.json',JSON.stringify(out,null,1));
console.log('\n\nHarness fixed. '+SEEDS+' runs per cell, identical loadout.\n');
const NM={0:'Easy',1:'Hard',2:'Impossible'};
let h='dropped in at'.padEnd(16);for(const d of [0,1,2])h+=NM[d].padStart(24);
console.log(h+'   (hits/run)');
for(const t of TIMES){let line=(Math.floor(t/60)+':'+String(t%60).padStart(2,'0')).padEnd(16);
 for(const d of [0,1,2]){const rs=out.filter(r=>r.t===t&&r.d===d);
  const bad=rs.filter(r=>r.ranAt!==d).length;
  const m=rs.reduce((a,r)=>a+r.survived,0)/rs.length;
  const sd=Math.sqrt(rs.reduce((a,r)=>a+(r.survived-m)**2,0)/rs.length);
  const hi=rs.reduce((a,r)=>a+r.hits,0)/rs.length;
  line+=(m.toFixed(0)+'s ±'+sd.toFixed(0)+' ('+hi.toFixed(1)+')'+(bad?' BAD'+bad:'')).padStart(24)}
 console.log(line)}
await b.close()})();
