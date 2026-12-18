// Writes a jobs file comparing spells at rank 5, one at a time, with identical passives.
//   node tools/bot/dropin-jobs.js jobs.json [--times 300,720] [--seeds 6] [--modes full,floor,mortal] [--only leaf,fire]
// Edit ARMS or PS for a different comparison. `hug` makes a close-range spell stand in the crowd.
const fs=require('fs');
const arg=(n,d)=>{const i=process.argv.indexOf('--'+n);return i>0?process.argv[i+1]:d};
const out=process.argv[2];if(!out||out.startsWith('--')){console.error('usage: node tools/bot/dropin-jobs.js jobs.json [options]');process.exit(1)}
const PS={dmg:4,cdr:3,hp:3,regen:2,spd:2,mag:2};   // a plausible mid-game build, the same for every arm
const ARMS=[['leaf','flare',90],['leaf','tithe',90],['leaf',null,90],['leaf','flare',0],
 ['fire','meteor',0],['fire','burn',0],['ice','slow',0],['ice','ring',0],['bolt','para',0],['bolt','storm',0],['missile','multi',0],['missile','pierce',0]];
const times=arg('times','300,720').split(',').map(Number),seeds=+arg('seeds',6),modes=arg('modes','full,floor,mortal').split(','),only=arg('only','').split(',').filter(Boolean);
const jobs=[];
for(const mode of modes)for(const t of times)for(const [k,f,hug] of ARMS){if(only.length&&!only.includes(k))continue;
 for(let s=0;s<seeds;s++)jobs.push({name:k+'/'+(f||'none')+'/hug'+hug,spell:k,fork:f,t,mode,hug,seed:s,sp:{[k]:5},br:f?{[k]:f}:{},ps:PS,len:mode==='mortal'?400:120,diff:1})}
jobs.sort(()=>Math.random()-.5);   // so a partial run still has every arm in it
fs.writeFileSync(out,JSON.stringify(jobs));console.log(jobs.length+' jobs -> '+out);
