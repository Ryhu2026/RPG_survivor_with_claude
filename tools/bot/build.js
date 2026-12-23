const fs=require('fs');
const SRC=require('path').resolve(__dirname,'../..');
let h=fs.readFileSync(SRC+'/index.html','utf8');
// Virtual clock, and a hook exposing everything a bot needs to play.
const shim=`<script>(()=>{let T=0;const RA=[];performance.now=()=>T;
window.requestAnimationFrame=f=>{RA.push(f);return RA.length};
window.__adv=(ms)=>{T+=ms};})()<\/script>`;
h=h.replace('<script>',shim+'\n<script>');
h=h.replace('rs();reset();requestAnimationFrame(loop);',
`window.__g=()=>({get S(){return S},set S(v){S=v},get G(){return G},get choices(){return choices},
 update,pick,blink,retreat,chargeStart,chargeRelease,chFull,chDead,rapidStart,mirror,harvest,eviscerate,start,offer,applyArt,applyPs,__hurtProbe:(e,d)=>hurt(e,d,'#fff','probe'),
 set mx(v){mx=v},set my(v){my=v},get K(){return K},get KB(){return KB},
 get diff(){return diff},set diff(v){diff=v},DIFFS,SP,PS,ART,BR,AFF,ET,chunkProbe:chunk,eyeProbe:()=>eyeCol(),shieldProbe:shieldBreak,
 get W(){return W},get H(){return H},get runs(){return runs}});rs();reset();`);
fs.mkdirSync(__dirname+'/run',{recursive:true});
fs.writeFileSync(__dirname+'/run/index.html',h);
fs.cpSync(SRC+'/assets',__dirname+'/run/assets',{recursive:true});
console.log('built');
