const fs=require('fs'),{chromium}=require('playwright');
const O=__dirname,BOT=fs.readFileSync(O+'/bot.js','utf8');
const SPELLS={fire:5,bolt:5,ice:4,leaf:3,missile:3};
const PATHS={fire:'burn',bolt:'storm',ice:'slow',leaf:'tithe',missile:'multi'};
const PS={dmg:4,cdr:3,spd:2,hp:3,armor:3};
const SEEDS=10,TIMES=[240,720,1200];
const DIRS=[['before the archer','prev'],['with the archer','run']];
(async()=>{const b=await chromium.launch({args:['--disable-gpu']});
const one=async(dir,diff,t)=>{
 const pg=await b.newPage({viewport:{width:1280,height:800},deviceScaleFactor:1});
 await pg.goto('file://'+O+'/'+dir+'/index.html');
 await pg.evaluate(d=>{try{localStorage.setItem('arcaneDiff',String(d))}catch(e){}},diff);
 await pg.reload();await pg.addScriptTag({content:BOT});
 const r=await pg.evaluate(a=>{const res=window.__armorRun(a);const g=window.__g();
   let na=0;for(const e of g.G.en)if(e.k==='archer')na++;
   return Object.assign(res,{ranAt:g.diff,archers:na});},{ps:PS,sp:SPELLS,br:PATHS,t,diff});
 await pg.close();return r};
const jobs=[];
for(const [n,dir] of DIRS)for(const t of TIMES)for(const d of [1,2])for(let s=0;s<SEEDS;s++)jobs.push([n,dir,d,t]);
const out=[];
for(let i=0;i<jobs.length;i+=8){out.push(...await Promise.all(jobs.slice(i,i+8)
 .map(async j=>({n:j[0],d:j[2],t:j[3],...await one(j[1],j[2],j[3])}))));process.stderr.write('.');}
fs.writeFileSync(O+'/cmp.json',JSON.stringify(out,null,1));
console.log('\n\n'+SEEDS+' runs per cell. survived (sd) | archers alive at death\n');
for(const d of [1,2]){console.log(d===1?'HARD  (archer cap 3)':'\nIMPOSSIBLE  (archer cap 5)');
 let h='  dropped in at'.padEnd(20);for(const [n] of DIRS)h+=n.padStart(26);console.log(h+'      change');
 for(const t of TIMES){let line=('  '+Math.floor(t/60)+':'+String(t%60).padStart(2,'0')).padEnd(20);const m={};
  for(const [n] of DIRS){const rs=out.filter(r=>r.n===n&&r.t===t&&r.d===d);
   const v=rs.reduce((a,r)=>a+r.survived,0)/rs.length;m[n]=v;
   const sd=Math.sqrt(rs.reduce((a,r)=>a+(r.survived-v)**2,0)/rs.length);
   const ar=rs.reduce((a,r)=>a+r.archers,0)/rs.length;
   line+=(v.toFixed(0)+'s ±'+sd.toFixed(0)+' | '+ar.toFixed(1)).padStart(26)}
  const a=m[DIRS[0][0]],c=m[DIRS[1][0]];
  console.log(line+('  '+(c<a?'':'+')+(c/a*100-100).toFixed(0)+'%').padStart(12))}}
await b.close()})();
