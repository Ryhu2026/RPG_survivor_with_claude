const fs=require('fs'),{chromium}=require('playwright');
const O=__dirname,BOT=fs.readFileSync(O+'/bot.js','utf8');
const SPELLS={fire:5,bolt:5,ice:4,leaf:3,missile:3};
const PATHS={fire:'burn',bolt:'storm',ice:'slow',leaf:'tithe',missile:'multi'};
const PS={dmg:4,cdr:3,spd:2,hp:3,armor:3};
const SEEDS=6, TIMES=[240,720,1200];
(async()=>{
const b=await chromium.launch({args:['--disable-gpu']});
const one=async(diff,t,seed)=>{
 const pg=await b.newPage({viewport:{width:1280,height:800},deviceScaleFactor:1});
 await pg.goto('file://'+O+'/run/index.html');
 await pg.evaluate(d=>{try{localStorage.setItem('arcaneDiff',String(d))}catch(e){}},diff);
 await pg.reload();await pg.addScriptTag({content:BOT});
 const r=await pg.evaluate(a=>{const d=window.__g();d.diff=a.diff;return window.__armorRun(a)},
   {ps:PS,sp:SPELLS,br:PATHS,t,diff});
 await pg.close();return {diff,t,seed,...r}};
const jobs=[];for(const t of TIMES)for(const d of [1,2])for(let s=0;s<SEEDS;s++)jobs.push([d,t,s]);
const out=[];
for(let i=0;i<jobs.length;i+=6)out.push(...await Promise.all(jobs.slice(i,i+6).map(j=>one(...j))));
fs.writeFileSync(O+'/tiers.json',JSON.stringify(out,null,1));
const NM={1:'Hard',2:'Impossible'};
console.log('Identical loadout, '+SEEDS+' runs per cell.  survived (sd)  |  kills  |  hits taken\n');
let h='dropped in at'.padEnd(16);for(const d of [1,2])h+=NM[d].padStart(26);console.log(h);
for(const t of TIMES){let line=(Math.floor(t/60)+':'+String(t%60).padStart(2,'0')).padEnd(16);
 const cell={};
 for(const d of [1,2]){const rs=out.filter(r=>r.t===t&&r.diff===d);
  const m=rs.reduce((a,r)=>a+r.survived,0)/rs.length;
  const sd=Math.sqrt(rs.reduce((a,r)=>a+(r.survived-m)**2,0)/rs.length);
  const k=rs.reduce((a,r)=>a+r.kills,0)/rs.length,hi=rs.reduce((a,r)=>a+r.hits,0)/rs.length;
  cell[d]=m;line+=(m.toFixed(0)+'s ±'+sd.toFixed(0)+' | '+k.toFixed(0)+' | '+hi.toFixed(1)).padStart(26)}
 console.log(line+'    Impossible is '+(100-cell[2]/cell[1]*100).toFixed(0)+'% shorter');}
await b.close()})();
