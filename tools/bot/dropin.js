// Runs a list of drop-in jobs (see window.__spellRun in bot.js) in headless Chromium.
//   node tools/bot/dropin.js jobs.json out.json [--workers 2] [--nobuild]
// A job is {name, t, sp, br, ps, hug, len, diff, mode, patch?}. `patch` is a list of
// [from, to] strings swapped into the built game first, so a constant can be varied
// without editing index.html:  patch:[["const LFR=1.3,","const LFR=1.5,"]]
// Every result carries the difficulty read back out of the running game (`ranAt`);
// the report refuses to average a cell that ran at the wrong tier (D37).
const fs=require('fs'),os=require('os'),path=require('path'),cp=require('child_process'),crypto=require('crypto');
const {chromium}=require('playwright');
const [jobsF,outF]=process.argv.slice(2).filter(a=>!a.startsWith('--'));
if(!jobsF||!outF){console.error('usage: node tools/bot/dropin.js jobs.json out.json [--workers N] [--nobuild]');process.exit(1)}
const wi=process.argv.indexOf('--workers'),W=wi>0?+process.argv[wi+1]:2;
if(!process.argv.includes('--nobuild'))cp.execFileSync('node',[__dirname+'/build.js'],{stdio:'ignore'});
const BOT=fs.readFileSync(__dirname+'/bot.js','utf8'),RUN=fs.readFileSync(__dirname+'/run/index.html','utf8');
const jobs=JSON.parse(fs.readFileSync(jobsF,'utf8'));
const pages={};
function pageFor(j){
 if(!j.patch||!j.patch.length)return __dirname+'/run/index.html';
 const key=crypto.createHash('md5').update(JSON.stringify(j.patch)).digest('hex').slice(0,10);
 if(pages[key])return pages[key];
 let h=RUN;for(const [a,b] of j.patch){if(h.split(a).length!==2)throw new Error('patch must match exactly once: '+a);h=h.replace(a,()=>b)}
 const dir=path.join(os.tmpdir(),'thornfall-dropin-'+key);fs.mkdirSync(dir,{recursive:true});
 fs.writeFileSync(dir+'/index.html',h);return pages[key]=dir+'/index.html'}
(async()=>{const b=await chromium.launch({args:['--disable-gpu']});
 const one=async cfg=>{const pg=await b.newPage({viewport:{width:1280,height:800}});const errs=[];pg.on('pageerror',e=>errs.push(String(e)));
  await pg.goto('file://'+pageFor(cfg));
  await pg.evaluate(d=>{try{localStorage.setItem('arcaneDiff',String(d))}catch(e){}},cfg.diff??1);
  await pg.reload();await pg.addScriptTag({content:BOT});
  const r=await pg.evaluate(c=>{const x=window.__spellRun(c);x.ranAt=window.__g().diff;return x},cfg);
  r.cfg=cfg;r.errs=errs;await pg.close();return r};
 const res=[];let i=0;
 await Promise.all(Array.from({length:W},async()=>{while(i<jobs.length){const j=jobs[i++];res.push(await one(j));process.stderr.write('.')}}));
 fs.writeFileSync(outF,JSON.stringify(res));console.error('\n'+res.length+' runs -> '+outF);await b.close()})();
