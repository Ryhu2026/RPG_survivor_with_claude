// A build that still RENDERS. tools/bot/build.js parks every rAF callback in
// an array nobody drains, which is right for measurement and useless for
// looking at the game. Here the clock is still virtual, but __step(dt) runs
// one real frame -- update and render -- so a screenshot shows what a player
// would see.
const fs=require('fs');
const SRC=require('path').resolve(__dirname,'../..');
let h=fs.readFileSync(SRC+'/index.html','utf8');
const shim=`<script>(()=>{let T=0;window.__RA=[];performance.now=()=>T;
window.requestAnimationFrame=f=>{window.__RA.push(f);return window.__RA.length};
window.__adv=(ms)=>{T+=ms};window.__now=()=>T;})()<\/script>`;
if(process.env.SHOTFONT)h=h.split('Georgia,"Iowan Old Style","Palatino Linotype",serif').join(process.env.SHOTFONT);
h=h.replace('<script>',shim+'\n<script>');
h=h.replace('rs();reset();requestAnimationFrame(loop);',
`window.__g=()=>({chunk,pick,mark,hurt,playerHit,twinOffer,spawnE,HF,drawPotion,drawShrine,asFill,offer,canTake,tagOk,TAG,CLASSES,clsPlayable,dvAct,devStart,get dv(){return {sp:dvSp,ps:dvPs,ar:dvAr,br:dvBr}},set dvOpen(v){dvOpen=v},get dvOpen(){return dvOpen},get curCls(){return curCls},get clsBox(){return clsBox},get clsGo(){return clsGo},get clsBack(){return clsBack},get setTab(){return setTab},get setTabs(){return setTabs},get dbox(){return dbox},get startBtn(){return startBtn},get dvBtn(){return dvBtn},get ctBtn(){return ctBtn},get kbBtn(){return kbBtn},get glBtn(){return glBtn},get pname(){return pname},get clsBack(){return clsBack},get dvBits(){return dvBits},runExport,get choices(){return choices},SHR,POT,cast,potionKey,usePotion,drawPotions,get ctx(){return ctx},get S(){return S},set S(v){S=v},get G(){return G},get choices(){return choices},
 update,render,pick,keyPanel,setCls,blink,retreat,rush,bene,dawnStart,chargeStart,chargeRelease,chFull,chDead,rapidStart,mirror,harvest,eviscerate,start,offer,applyArt,applyPs,
 set mx(v){mx=v},set my(v){my=v},get K(){return K},
 get diff(){return diff},set diff(v){diff=v},DIFFS,SP,PS,ART,BR,AFF,ET,ARC,BOSS,DESC,
 chunkProbe:chunk,collideProbe:collide,eyeProbe:()=>eyeCol(),
 get W(){return W},get H(){return H},
 offer,end,dtext,wrap,card,cr,hud,RC,RAR,ET:ET,
 set kbOpen(v){kbOpen=v},set glOpen(v){glOpen=v},set glScroll(v){glScroll=v},get glMax(){return glMax},set seen(v){seen=v},set ctOpen(v){ctOpen=v},set dvOpen(v){dvOpen=v},set stOpen(v){stOpen=v},
 get kbOpen(){return kbOpen},get stOpen(){return stOpen},
 setChoices(c){choices=c},showChoices,set devRun(v){devRun=v},get won(){return won},setRuns(r){runs=r},set pname(v){pname=v}});
// One real frame at a fixed step: advance the virtual clock, update, render.
window.__step=(dt)=>{window.__adv(dt*1000);if(S==='play')update(dt);render()};
rs();reset();`);
fs.mkdirSync(__dirname+'/shot',{recursive:true});
fs.writeFileSync(__dirname+'/shot/index.html',h);
fs.cpSync(SRC+'/assets',__dirname+'/shot/assets',{recursive:true});
console.log('built (rendering)');
