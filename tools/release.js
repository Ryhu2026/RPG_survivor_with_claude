#!/usr/bin/env node
// The release path: work reaches DEV first, and main only ever fast-forwards to a commit already on DEV.
//   node tools/release.js status                  where DEV, origin/DEV and origin/main stand
//   node tools/release.js dev                     doc audit and smoke build, then push DEV (run after every commit)
//   node tools/release.js promote [--yes] [--skip-mutate]
//                                                 gate again, then fast-forward main to DEV.
//                                                 Without --yes it only shows what it would do.
// Why, and what it does not cover: DECISIONS.md D84.
const cp=require('child_process');
const sh=c=>cp.execSync(c,{encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim();
const run=(c,env)=>cp.execSync(c,{stdio:'inherit',env:{...process.env,...env}});
const ok=c=>{try{cp.execSync(c,{stdio:'ignore'});return true}catch(e){return false}};
const die=m=>{console.error('\n  '+m+'\n');process.exit(1)};
const PUSH='git -c push.negotiate=true push';   // the negotiate flag is what the cloud workspace's proxy needs
const [cmd,...flags]=process.argv.slice(2);
const branch=()=>sh('git rev-parse --abbrev-ref HEAD');
const dirty=()=>sh('git status --porcelain');
const count=(a,b)=>+sh(`git rev-list --count ${a}..${b}`);
const fetch=()=>{try{sh('git fetch -q origin DEV:refs/remotes/origin/DEV main:refs/remotes/origin/main')}catch(e){die('Could not reach origin: '+String(e.stderr||e).split('\n')[0])}};
const needDev=()=>{if(branch()!=='DEV')die('Work happens on DEV, and you are on '+branch()+'.\n  git checkout DEV');
 if(dirty())die('The working tree has uncommitted changes. Commit them first.')};
// 'dev' is the quick gate: audit and a build that runs. 'promote' adds the mutation test, unless --skip-mutate.
const gate=(mode)=>{console.log('\n> doc audit');run('node tools/doc-audit.js');
 console.log('\n> smoke build');run('node tools/bot/build.js');
 if(mode==='quick')return;
 if(mode==='skip')console.log('\n> mutation test SKIPPED (--skip-mutate)');
 else{console.log('\n> mutation test (every breakage must be caught)');run('node tools/audit-mutate.js')}};

if(cmd==='status'){fetch();
 console.log('branch            '+branch()+(dirty()?'  (uncommitted changes)':''));
 console.log('DEV vs origin/DEV '+count('origin/DEV','DEV')+' ahead, '+count('DEV','origin/DEV')+' behind');
 console.log('DEV vs main       '+count('origin/main','origin/DEV')+' commits on origin/DEV not yet on main, '+count('origin/DEV','origin/main')+' on main not on DEV');
 process.exit(0)}

if(cmd==='dev'){needDev();fetch();
 if(count('DEV','origin/DEV'))die('origin/DEV has commits you do not have. Merge or rebase them first:  git pull --rebase origin DEV');
 gate('quick');
 console.log('\n> push DEV');run(`${PUSH} origin DEV`);
 console.log('\nOn DEV. Nothing has reached main.  Promote when it has been tested:  node tools/release.js promote');
 process.exit(0)}

if(cmd==='promote'){needDev();fetch();const yes=flags.includes('--yes'),skip=flags.includes('--skip-mutate');
 if(count('origin/DEV','DEV'))die('DEV has commits that are not on origin/DEV. Push them first:  node tools/release.js dev');
 if(count('DEV','origin/DEV'))die('origin/DEV has commits you do not have. Update first:  git pull --rebase origin DEV');
 if(count('origin/DEV','origin/main')){
  die('main has commits DEV does not. Merging would not be a fast-forward.\n  Bring them into DEV first:  git merge origin/main  (then  node tools/release.js dev)')}
 const n=count('origin/main','origin/DEV');
 if(!n){console.log('main is already at DEV. Nothing to promote.');process.exit(0)}
 console.log(n+' commit(s) would move main:\n'+sh('git log --oneline origin/main..origin/DEV').split('\n').map(l=>'  '+l).join('\n'));
 if(!yes){console.log('\nDry run. Add --yes to promote.');process.exit(0)}
 gate(skip?'skip':'full');
 if(dirty())die('The gate changed the working tree (the mutation test restores index.html; something went wrong). Look at git status before promoting.');
 console.log('\n> fast-forward main to DEV');
 run(`${PUSH} origin DEV:refs/heads/main`,{THORNFALL_PROMOTE:'1'});
 console.log('\nmain is now at '+sh('git rev-parse --short DEV')+'.');process.exit(0)}

console.error('usage: node tools/release.js status | dev | promote [--yes] [--skip-mutate]');process.exit(2);
