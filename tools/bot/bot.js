// A bot that plays Thornfall well enough to compare builds against each other.
// It is not a human: it reads every enemy position every frame and never
// panics, but it also positions worse than a person and does not plan. Treat
// its survival times as a consistent yardstick, not an absolute.
(()=>{
const DMGSP={fire:1,ice:1,bolt:1,leaf:1,missile:1,volley:1,rain:1,dagger:1,trap:1};

// The play loop. `onLevel` resolves an upgrade screen; `each` runs per frame.
function drive(d,opts){
 const G=d.G,p=G.p,K=d.K,DT=1/60;
 const set=(k,v)=>{if(v)K[k]=1;else delete K[k]};
 let head=Math.random()*6.283,frames=0;
 const hist=[];
 while(d.S!=='over'&&frames<115000){
  if(d.S==='level'){if(opts.onLevel)opts.onLevel();else d.S='play';continue}
  d.S='play';
  if(opts.each)opts.each();

  // --- aim: the fullest cluster within range, elites first ---
  let best=null,bs=-1e9,nd=1e9,nx=0,ny=0;
  for(const e of G.en){if(e.dead)continue;
   const dx=e.x-p.x,dy=e.y-p.y,dd=dx*dx+dy*dy;
   if(dd<nd){nd=dd;nx=dx;ny=dy}
   if(dd<520*520){let c2=0;
    for(const o of G.en)if(!o.dead&&(o.x-e.x)**2+(o.y-e.y)**2<150*150)c2++;
    const sc=c2*1000-dd/1000+(e.el?4000:0)+(e.k==='archer'?2600:0);
    if(sc>bs){bs=sc;best=e}}}
  nd=Math.sqrt(nd);
  if(best){d.mx=best.x-p.x+d.W/2;d.my=best.y-p.y+d.H/2}

  // --- movement: score 24 headings, run down the clearest. A summed
  // potential field cancels to zero when surrounded, which is exactly when
  // the bot most needs to move. ---
  let bd=head,bc=1e9;
  for(let i=0;i<24;i++){const a=i*Math.PI/12,ax=Math.cos(a),ay=Math.sin(a);
   let cost=0;
   for(const e of G.en){if(e.dead)continue;
    const dx=e.x-p.x,dy=e.y-p.y,dd=Math.hypot(dx,dy)||1;
     if(opts.hug){ // hug: keep the crowd just outside contact, never run from it (close-range spells)
     const AV=opts.hug;
     if(dd<AV)cost+=(1-dd/AV)**2*(((dx/dd)*ax+(dy/dd)*ay)+1.15)*(e.el?2.4:1)*14;
     else if(dd<300)cost-=(1-dd/300)*Math.max(0,(dx/dd)*ax+(dy/dd)*ay)*.9;
     continue}
    if(dd>340)continue;
    cost+=(1-dd/340)**2*(((dx/dd)*ax+(dy/dd)*ay)+1.15)*(e.el?2.4:1)*6}
   for(const g of G.gm){const dx=g.x-p.x,dy=g.y-p.y,dd=Math.hypot(dx,dy)||1;
    if(dd>480)continue;
    cost-=(1-dd/480)*Math.max(0,(dx/dd)*ax+(dy/dd)*ay)*1.6}
   // Arrows in flight: step to where the shaft will not be. Project the
   // player a short way along this heading and penalise a near miss.
   if(G.ab)for(const q of G.ab){
    const px=p.x+ax*170*0.45,py=p.y+ay*170*0.45;
    const rx=px-q.x,ry=py-q.y,along=rx*Math.cos(q.a)+ry*Math.sin(q.a);
    if(along<0||along>520)continue;
    const perp=Math.abs(-rx*Math.sin(q.a)+ry*Math.cos(q.a));
    if(perp<34)cost+=(1-perp/34)*(1-along/520)*26}
   // A Quillback that is drawing is about to become an arrow on that line.
   for(const e of G.en){if(e.dead||e.k!=='archer'||e.as!=='draw')continue;
    const la=Math.atan2(p.y-e.y,p.x-e.x);
    const px=p.x+ax*170*0.5,py=p.y+ay*170*0.5;
    const rx=px-e.x,ry=py-e.y;
    const perp=Math.abs(-rx*Math.sin(la)+ry*Math.cos(la));
    if(perp<40)cost+=(1-perp/40)*9}
   cost+=(1-(Math.cos(a)*Math.cos(head)+Math.sin(a)*Math.sin(head)))*1.1;
   if(cost<bc){bc=cost;bd=a}}
  head=bd;
  const mvx=Math.cos(head),mvy=Math.sin(head);
  set('KeyD',mvx>0.38);set('KeyA',mvx<-0.38);set('KeyS',mvy>0.38);set('KeyW',mvy<-0.38);

  // --- actives ---
  if(nd<165&&p.sp.blink&&p.blT<=0){
   const m=Math.hypot(nx,ny)||1;d.mx=-nx/m*300+d.W/2;d.my=-ny/m*300+d.H/2;d.blink()}
  // The Ranger's step back goes away from the cursor, so aim at the foe that is too close.
  if(nd<165&&p.sp.retreat&&p.blT<=0){const m=Math.hypot(nx,ny)||1;d.mx=nx/m*300+d.W/2;d.my=ny/m*300+d.H/2;d.retreat()}
  // Charged Shot: hold until the ring is full, loose it at the fullest cluster. 0.05 s early is inside Dead Eye's window.
  if(p.sp.charge){if(!p.chg){if(p.chT<=0&&best)d.chargeStart()}else if(p.ch>=d.chFull()-.05)d.chargeRelease()}
  // Rapid Fire: a person saves it for a pack, so fire when six or more foes stand in a narrow lane toward the target.
  if(p.sp.rapid&&!p.rf&&p.rfT<=0&&best){const ba=Math.atan2(best.y-p.y,best.x-p.x);let c=0;
   for(const e of G.en){if(e.dead)continue;const dx=e.x-p.x,dy=e.y-p.y;if(dx*dx+dy*dy>480*480)continue;let df=Math.abs(Math.atan2(dy,dx)-ba);if(df>Math.PI)df=2*Math.PI-df;if(df<.25)c++}
   if(c>=6)d.rapidStart()}
  if(p.sp.mirror&&p.miT<=0)d.mirror();
  if(p.hv>0&&G.gm.length>25)d.harvest();
  if(p.ev>0&&p.hp<p.mhp*0.45)d.eviscerate();

  d.update(DT);frames++;
  if(frames%1800===0)hist.push({t:Math.round(G.t),hp:Math.round(p.hp),lvl:p.lvl,en:G.en.length});
 }
 return hist;
}

// --- an organic run: start from nothing and pick upgrades by a build table ---
window.__play=(cfg)=>{
 const d=window.__g();
 // Do NOT force a difficulty here. This line used to read d.diff=1, which
 // silently overwrote whatever the caller asked for and turned every tier
 // comparison into Hard vs Hard. The caller decides; Hard stays the default.
 d.diff=(c&&c.diff!=null)?c.diff:1;
 d.start();
 const G=d.G,p=G.p,want=cfg.want;
 const score=(c)=>{
  if(c.t==='br')return (cfg.paths&&cfg.paths[c.k]===c.b)?100:50;
  const w=want[c.k];if(w===undefined)return .5;
  const lvl=c.t==='sp'?(p.sp[c.k]||0):c.t==='ps'?(p.ps[c.k]||0):(p.ar[c.k]||0);
  let v=w/(1+lvl*0.7);
  const have=Object.keys(p.sp).filter(k=>DMGSP[k]).length;
  if(c.t==='sp'&&DMGSP[c.k]&&!p.sp[c.k]&&have<3)v+=14;
  if(c.t==='ar')v+=12;
  return v};
 const onLevel=()=>{const cs=d.choices;if(!cs||!cs.length){d.S='play';return}
  let bi=0,bs=-1e9;cs.forEach((c,i)=>{const s=score(c);if(s>bs){bs=s;bi=i}});d.pick(bi)};
 const hist=drive(d,{onLevel});
 const st=G.st;
 return {time:+G.t.toFixed(1),level:p.lvl,kills:G.kills,
  dmg:Object.fromEntries(Object.entries(st.dmg).map(([k,v])=>[k,Math.round(v)])),
  heal:Object.fromEntries(Object.entries(st.heal).map(([k,v])=>[k,Math.round(v)])),
  taken:Math.round(st.taken),hits:st.hits,blkArmor:Math.round(st.blkA),
  blkShield:Math.round(st.blkS),shieldBlocks:st.blkN,xp:st.xp,gems:st.gems,
  sp:{...p.sp},ps:{...p.ps},ar:{...p.ar},br:{...p.br},mhp:Math.round(p.mhp),hist};
};

// --- a controlled run: a fixed loadout dropped in at a fixed time ---
window.__armorRun=(c)=>{
 const d=window.__g();
 // Do NOT force a difficulty here. This line used to read d.diff=1, which
 // silently overwrote whatever the caller asked for and turned every tier
 // comparison into Hard vs Hard. The caller decides; Hard stays the default.
 d.diff=(c&&c.diff!=null)?c.diff:1;
 d.start();
 const G=d.G,p=G.p;
 G.t=c.t;G.elite=c.t+60;
 for(const k in c.sp){p.sp[k]=c.sp[k];if(k==='shield')p.sh=1;
  if(c.sp[k]>=5&&d.BR[k])p.br[k]=(c.br&&c.br[k])||d.BR[k][0][0]}
 for(const k in c.ps)for(let i=0;i<c.ps[k];i++){
  p.ps[k]=(p.ps[k]||0)+1;
  if(k==='dmg')p.dmg*=1.2; else if(k==='spd')p.spd*=1.08; else if(k==='mag')p.mag+=.4;
  else if(k==='cdr')p.cdr++; else if(k==='hp'){p.mhp+=25;p.hp=Math.min(p.mhp,p.hp+25)}
  else if(k==='regen'&&p.ps.regen===5){p.mhp+=15;p.hp+=15}}
 // Artifacts, through the game's own applyArt so the test cannot drift
 // from what picking the card actually does.
 if(c.art)for(const k of c.art){p.ar[k]=(p.ar[k]||0)+1;d.applyArt(k)}
 p.hp=p.mhp;p.lvl=20;
 // Warm-up. A drop-in starts in an empty world and the measurement becomes
 // "survive the ramp", which under-weights anything slow to accumulate -
 // Quillbacks reached 2 of a cap of 5 before this. Play invulnerable for a
 // while so the field reaches steady state, then wipe the counters and start
 // measuring. Applied identically to every arm.
 if(c.warm){p.god=1;
  const stop=G.t+c.warm;
  drive(d,{each:()=>{p.xp=0;p.need=1e9;p.hp=p.mhp;if(G.t>=stop)d.S='over'}});
  p.god=0;d.S='play';p.hp=p.mhp;p.inv=0;
  G.st={dmg:{},heal:{},taken:0,blkS:0,blkN:0,blkA:0,hits:0,xp:0,gems:0};}
 const start=G.t;
 drive(d,{each:()=>{p.xp=0;p.need=1e9}});
 const st=G.st;
 return {survived:+(G.t-start).toFixed(1),hits:st.hits,taken:Math.round(st.taken),
  turned:Math.round(st.blkA),healed:Math.round(Object.values(st.heal).reduce((a,x)=>a+x,0)),
  mhp:Math.round(p.mhp),kills:G.kills};
};

// --- a drop-in comparison: one loadout at a fixed clock, measured for a fixed window ---
// c: {t, sp:{spell:rank}, br:{spell:path}, ps:{passive:ranks}, hug, len, diff, mode}
// mode 'full'   health refilled every frame: damage dealt against damage taken
//      'floor'  health kept above 50%: `top` is the damage the build failed to absorb or heal
//      'mortal' the player can die: `secs` is survival, `died` says whether it did
// hug is the distance a close-range spell lets the crowd come to (0 = the bot's normal kiting).
window.__spellRun=(c)=>{
 const d=window.__g();d.diff=c.diff!=null?c.diff:1;d.start();
 const G=d.G,p=G.p,mode=c.mode||'full';
 G.t=c.t;G.elite=c.t+60;
 for(const k in c.sp)p.sp[k]=c.sp[k];
 for(const k in c.br)if(c.br[k])p.br[k]=c.br[k];
 for(const k in c.ps)for(let i=0;i<c.ps[k];i++)d.applyPs(k);
 p.hp=p.mhp;p.lvl=20;
 const opt={hug:c.hug||0};
 // warm-up, invulnerable, so the field reaches its steady state for this clock
 p.god=1;const stop=G.t+45;
 drive(d,{...opt,each:()=>{p.xp=0;p.need=1e9;p.hp=p.mhp;if(G.t>=stop)d.S='over'}});
 p.god=0;d.S='play';p.hp=p.mhp;p.inv=0;
 G.st={dmg:{},heal:{},crits:0,critX:0,taken:0,blkS:0,blkN:0,blkA:0,hits:0,xp:0,gems:0};
 let top=0;const start=G.t,k0=G.kills;let fr=0,contact=0,any=0,enSum=0;
 drive(d,{...opt,each:()=>{p.xp=0;p.need=1e9;
   if(mode==='floor'){const lo=p.mhp*.5;if(p.hp<lo){top+=lo-p.hp;p.hp=lo}}else if(mode==='full')p.hp=p.mhp;
   fr++;if(!(fr%15)){let n=0,en=0;for(const e of G.en){if(e.dead)continue;en++;if(Math.hypot(e.x-p.x,e.y-p.y)<95+e.r)n++}
    contact+=n;if(n)any++;enSum+=en}
   if(G.t>=start+c.len)d.S='over'}});
 const secs=G.t-start,st=G.st,tot=Object.values(st.dmg).reduce((a,x)=>a+x,0),samp=Math.max(1,Math.floor(fr/15));
 return {secs:+secs.toFixed(1),died:secs<c.len-1?1:0,kills:G.kills-k0,dmg:Object.fromEntries(Object.entries(st.dmg).map(([k,v])=>[k,Math.round(v)])),
  total:Math.round(tot),crits:st.crits,dps:+(tot/secs).toFixed(1),taken:Math.round(st.taken),top:Math.round(top),
  healed:Math.round(Object.values(st.heal).reduce((a,x)=>a+x,0)),heal:Object.fromEntries(Object.entries(st.heal).map(([k,v])=>[k,Math.round(v)])),
  xp:st.xp,contactAvg:+(contact/samp).toFixed(2),contactPct:+(100*any/samp).toFixed(0),enAvg:+(enSum/samp).toFixed(1)};
};
})();
