// Summarises a dropin.js output: one table per mode and clock, one row per arm.
//   node tools/bot/dropin-report.js out.json
// dps = damage dealt per second (overkill excluded); taken = damage that landed;
// top = what the 50% health floor had to add (damage the build did not absorb or heal);
// healed = health restored; survived = seconds lived, in the mortal mode.
const R=JSON.parse(require('fs').readFileSync(process.argv[2]||'',  'utf8'));
const bad=R.filter(r=>r.errs.length||r.ranAt!==(r.cfg.diff??1));
if(bad.length){console.log('EXCLUDED '+bad.length+' run(s) with page errors or the wrong difficulty');}
const ok=R.filter(r=>!bad.includes(r));
const mean=a=>a.reduce((x,y)=>x+y,0)/a.length,sd=a=>{const m=mean(a);return Math.sqrt(mean(a.map(x=>(x-m)**2)))};
const modes=[...new Set(ok.map(r=>r.cfg.mode||'full'))],times=[...new Set(ok.map(r=>r.cfg.t))].sort((a,b)=>a-b);
for(const mode of modes)for(const t of times){
 const arms=[...new Set(ok.filter(r=>(r.cfg.mode||'full')===mode&&r.cfg.t===t).map(r=>r.cfg.name))];if(!arms.length)continue;
 console.log('\n== '+mode+' at clock '+t+' s ==');
 console.log('arm'.padEnd(26)+'n  dps (mean±sd)  taken   top   healed  contact  survived');
 const rows=arms.map(n=>[n,ok.filter(r=>(r.cfg.mode||'full')===mode&&r.cfg.t===t&&r.cfg.name===n)]).sort((a,b)=>mean(b[1].map(r=>r.dps))-mean(a[1].map(r=>r.dps)));
 for(const [n,v] of rows){const f=k=>mean(v.map(r=>r[k])).toFixed(0);
  console.log(n.padEnd(26)+String(v.length).padEnd(3)+(f('dps')+'±'+sd(v.map(r=>r.dps)).toFixed(0)).padEnd(15)+f('taken').padEnd(8)+f('top').padEnd(6)+f('healed').padEnd(8)+mean(v.map(r=>r.contactAvg)).toFixed(1).padEnd(9)+f('secs')+(mode==='mortal'?' ('+v.filter(r=>r.died).length+'/'+v.length+' died)':''))}}
