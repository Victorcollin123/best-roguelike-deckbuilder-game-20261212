// Dense-frame renderer. Every screen carries its counts: HUD, relics,
// potions, piles, intents, the room map and a footer ticker — the frame
// itself explains the game (deck, hand, energy, intents, map, run end).
import { ACTS, CARDS, COUNTS, FOES, MODES, RELICS, ROOM_TYPES, W, H } from './config.js';
import { cardDef, cardText, reachable } from './world.js';

const RARITY_COL={Starter:'#b8b0a0',Common:'#d8d8d8',Uncommon:'#4fd8e8',Rare:'#ffd24f'};
const TYPE_COL={Attack:'#ff6a5a',Skill:'#5ab8ff',Power:'#c99aff'};

function rr(ctx,x,y,w,h,r){ ctx.beginPath(); ctx.roundRect(x,y,w,h,r); }
function box(ctx,x,y,w,h,fill,stroke,r=10){ rr(ctx,x,y,w,h,r); if(fill){ctx.fillStyle=fill;ctx.fill();} if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1.5;ctx.stroke();} }
function txt(ctx,s,x,y,size=14,col='#f2e9d8',align='left',bold=false){ ctx.fillStyle=col; ctx.font=`${bold?'700 ':''}${size}px Georgia, 'Times New Roman', serif`; ctx.textAlign=align; ctx.textBaseline='alphabetic'; ctx.fillText(s,x,y); }
function wrap(ctx,s,x,y,maxW,size=12,col='#e8dfca',lh=15,align='left'){ ctx.font=`${size}px Georgia, serif`; const words=String(s).split(' '); let line='',yy=y;
  for(const w of words){ if(ctx.measureText(line+' '+w).width>maxW&&line){ txt(ctx,line,x,yy,size,col,align); yy+=lh; line=w; } else line=line?line+' '+w:w; }
  if(line) txt(ctx,line,x,yy,size,col,align); return yy; }
function bar(ctx,x,y,w,h,frac,col,bg='#241a12'){ box(ctx,x,y,w,h,bg,'#00000088',h/2); if(frac>0){ rr(ctx,x+1,y+1,Math.max(h,(w-2)*Math.min(1,frac)),h-2,(h-2)/2); ctx.fillStyle=col; ctx.fill(); } }

function backdrop(ctx,act,t){
  const a=ACTS[act]||ACTS[0];
  const g=ctx.createLinearGradient(0,0,0,H); g.addColorStop(0,a.sky); g.addColorStop(0.62,a.floor); g.addColorStop(1,'#120c08');
  ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
  // arched windows + pillars + candles: a spire interior, never empty
  for(let i=0;i<7;i++){ const x=60+i*185;
    ctx.fillStyle='#ffffff10'; rr(ctx,x,54,104,300,52); ctx.fill();
    ctx.strokeStyle=a.accent+'55'; ctx.lineWidth=2; ctx.stroke();
    ctx.fillStyle=a.accent+'22'; ctx.beginPath(); ctx.arc(x+52,150,30+8*Math.sin(t/700+i),0,7); ctx.fill();
    txt(ctx,'✦',x+52,160,26,a.accent+'aa','center');
  }
  for(let i=0;i<8;i++){ const x=18+i*180; ctx.fillStyle='#00000055'; ctx.fillRect(x,40,26,560);
    ctx.fillStyle='#ffffff14'; ctx.fillRect(x,40,5,560);
    const fl=6+3*Math.sin(t/130+i*2.1); ctx.fillStyle='#ffb84f'; ctx.beginPath(); ctx.ellipse(x+13,86,5,fl+6,0,0,7); ctx.fill();
    ctx.fillStyle='#fff2c8'; ctx.beginPath(); ctx.ellipse(x+13,88,2.4,fl,0,0,7); ctx.fill(); }
  ctx.fillStyle='#00000066'; ctx.fillRect(0,596,W,204);
  ctx.strokeStyle=a.accent+'66'; ctx.beginPath(); ctx.moveTo(0,596); ctx.lineTo(W,596); ctx.stroke();
  for(let i=0;i<26;i++){ ctx.fillStyle=i%2?'#ffffff08':'#00000022'; ctx.fillRect(i*50,600,48,196); }
}
function ticker(ctx){
  ctx.fillStyle='#0a0705ee'; ctx.fillRect(0,H-26,W,26);
  txt(ctx,`${COUNTS.cards} CARDS  ·  ${COUNTS.foes} FOES (3 BOSSES)  ·  ${COUNTS.relics} RELICS  ·  ${COUNTS.potions} POTIONS  ·  ${COUNTS.events} EVENTS  ·  3 ACTS × 15 FLOORS  ·  4 MODES  ·  UPGRADES · ELITES · SHOPS · RESTS · TREASURE`,W/2,H-8,12.5,'#ffd98a','center',true);
}
function hit(app,x,y,w,h,action,data={}){ app.hits.push({x,y,w,h,action,...data}); }
function button(ctx,app,x,y,w,h,label,action,data={},col='#7a2e1d',size=16){
  const hov=app.mouse.x>=x&&app.mouse.x<=x+w&&app.mouse.y>=y&&app.mouse.y<=y+h;
  box(ctx,x,y,w,h,hov?'#a8432a':col,'#ffd98a',10);
  txt(ctx,label,x+w/2,y+h/2+size*0.36,size,'#fff4dc','center',true);
  hit(app,x,y,w,h,action,data);
}
function topBar(ctx,app){
  const run=app.run; if(!run) return;
  box(ctx,0,0,W,46,'#0d0906f2','#ffd98a55',0);
  txt(ctx,'THE ASHEN LEDGER',16,30,19,'#ffd98a','left',true);
  txt(ctx,`${ACTS[run.act].name}  ·  FLOOR ${Math.max(1,run.floor+1)}/15  ·  ${run.mode.toUpperCase()}`,250,29,13,'#e8dfca');
  bar(ctx,640,13,170,18,run.hp/run.maxHp,'#e84a4a'); txt(ctx,`♥ ${run.hp}/${run.maxHp}`,725,27,13,'#fff','center',true);
  txt(ctx,`◉ ${run.gold} gold`,830,29,15,'#ffd24f','left',true);
  txt(ctx,`▦ Deck ${run.deck.length}`,940,29,14,'#bfe3ff');
  txt(ctx,`★ Score ${run.score}`,1035,29,14,'#ffe98a');
  txt(ctx,`seed ${run.seed}`,1248,29,11,'#9a8f7a','right');
  // relics + potions row
  let x=16; txt(ctx,'RELICS',x,66,10,'#c9b896'); x+=52;
  if(!run.relics.length) txt(ctx,'— none yet —',x,66,12,'#8a7f6a');
  for(const r of run.relics.slice(0,14)){ box(ctx,x,50,30,30,'#241a2e','#c99aff',7); txt(ctx,r.glyph,x+15,71,17,'#e6ccff','center'); hit(app,x,50,30,30,'relicInfo',{relic:r}); x+=35; }
  x=Math.max(x+14,560); txt(ctx,'POTIONS (Q/W/E)',x,66,10,'#c9b896'); x+=108;
  run.potions.forEach((p,i)=>{ box(ctx,x,50,30,30,'#12303d','#4fd8e8',7); txt(ctx,p.glyph,x+15,71,16,'#bdf3ff','center'); hit(app,x,50,30,30,'potion',{idx:i}); x+=35; });
  for(let i=run.potions.length;i<run.potionSlots;i++){ box(ctx,x,50,30,30,'#00000044','#ffffff33',7); txt(ctx,'·',x+15,71,16,'#666','center'); x+=35; }
  txt(ctx,`☠ Kills ${run.kills}   ⚔ Damage ${run.damageDealt}   ☰ Cards played ${run.cardsPlayed}`,1248,66,12,'#c9b896','right');
}
function drawCard(ctx,app,card,x,y,w,h,idx,playable=true,selected=false){
  const d=cardDef(card); const hov=app.mouse.x>=x&&app.mouse.x<=x+w&&app.mouse.y>=y&&app.mouse.y<=y+h;
  const lift=selected?-16:hov?-9:0; y+=lift;
  ctx.save(); ctx.shadowColor='#000c'; ctx.shadowBlur=14; ctx.shadowOffsetY=5;
  box(ctx,x,y,w,h,selected?'#3d2c14':'#1e1626',RARITY_COL[d.rarity],12); ctx.restore();
  box(ctx,x+5,y+5,w-10,34,TYPE_COL[d.type]+'33',TYPE_COL[d.type]+'88',8);
  const nm=`${d.name}${card.upgraded?'+':''}`; let ns=w>130?14.5:12.5;
  ctx.font=`700 ${ns}px Georgia, serif`; while(ctx.measureText(nm).width>w-52&&ns>9){ns-=0.5;ctx.font=`700 ${ns}px Georgia, serif`;}
  txt(ctx,nm,x+w/2+13,y+27,ns,'#fff4dc','center',true);
  // energy cost orb
  ctx.beginPath(); ctx.arc(x+19,y+19,16,0,7); ctx.fillStyle=playable?'#ffb84f':'#6a5a44'; ctx.fill(); ctx.strokeStyle='#fff2c8'; ctx.lineWidth=2; ctx.stroke();
  txt(ctx,String(d.cost),x+19,y+26,18,'#2a1405','center',true);
  txt(ctx,d.rarity.toUpperCase(),x+w-8,y+16,8.5,RARITY_COL[d.rarity],'right',true);
  // art panel
  const g=ctx.createLinearGradient(x,y+44,x,y+44+h*0.34); g.addColorStop(0,TYPE_COL[d.type]+'55'); g.addColorStop(1,'#0d0906');
  rr(ctx,x+7,y+44,w-14,h*0.34,8); ctx.fillStyle=g; ctx.fill(); ctx.strokeStyle='#ffffff33'; ctx.stroke();
  txt(ctx,d.glyph,x+w/2,y+44+h*0.34*0.72,h*0.24,'#fff4dc','center');
  txt(ctx,d.type.toUpperCase(),x+w/2,y+58+h*0.34,10.5,TYPE_COL[d.type],'center',true);
  wrap(ctx,cardText(card),x+w/2,y+76+h*0.34,w-18,w>130?12:10.5,'#f2e9d8',14,'center');
  if(idx!=null) txt(ctx,String(idx+1),x+w-13,y+h-8,11,'#9a8f7a','center',true);
}
function hero(ctx,x,y,s,t,block){
  ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
  ctx.fillStyle='#00000077'; ctx.beginPath(); ctx.ellipse(0,86,52,13,0,0,7); ctx.fill();
  const bob=Math.sin(t/420)*3;
  ctx.fillStyle='#5a2333'; rr(ctx,-34,-18+bob,68,104,26); ctx.fill(); ctx.strokeStyle='#ffd98a'; ctx.lineWidth=2; ctx.stroke();
  ctx.fillStyle='#7a2e45'; rr(ctx,-34,-18+bob,68,44,22); ctx.fill();
  ctx.beginPath(); ctx.arc(0,-42+bob,27,0,7); ctx.fillStyle='#e8c39a'; ctx.fill(); ctx.strokeStyle='#ffd98a'; ctx.stroke();
  ctx.fillStyle='#2a140d'; ctx.beginPath(); ctx.arc(0,-52+bob,28,Math.PI,0); ctx.fill();
  txt(ctx,'♛',0,-66+bob,30,'#ffd24f','center');
  txt(ctx,'◉ ◉',0,-38+bob,13,'#241a12','center',true);
  ctx.strokeStyle='#ffd98a'; ctx.lineWidth=5; ctx.beginPath(); ctx.moveTo(34,8+bob); ctx.lineTo(66,-38+bob); ctx.stroke();
  txt(ctx,'✒',72,-44+bob,26,'#fff2c8','center');
  box(ctx,-24,18+bob,48,36,'#f2e9d8','#8a6a3a',4); txt(ctx,'☰',0,44+bob,24,'#5a3a1a','center');
  if(block>0){ ctx.strokeStyle='#5ab8ff'; ctx.lineWidth=3; ctx.setLineDash([8,6]); ctx.beginPath(); ctx.arc(0,8,74,0,7); ctx.stroke(); ctx.setLineDash([]); }
  ctx.restore();
}
function foeArt(ctx,f,x,y,s,t){
  ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
  const bob=Math.sin(t/380+x)*4, flash=f.flash>0;
  ctx.fillStyle='#00000077'; ctx.beginPath(); ctx.ellipse(0,88,58,14,0,0,7); ctx.fill();
  const col=flash?'#ffffff':f.def.col;
  ctx.fillStyle=col+'44'; ctx.beginPath(); ctx.arc(0,6+bob,66,0,7); ctx.fill();
  ctx.strokeStyle=col; ctx.lineWidth=2.5; ctx.stroke();
  // body shapes vary by glyph family
  ctx.fillStyle=col; rr(ctx,-38,-6+bob,76,92,30); ctx.fill();
  ctx.fillStyle='#00000033'; rr(ctx,-38,44+bob,76,42,20); ctx.fill();
  ctx.beginPath(); ctx.arc(0,-34+bob,32,0,7); ctx.fillStyle=col; ctx.fill(); ctx.strokeStyle='#00000066'; ctx.stroke();
  txt(ctx,f.def.glyph,0,-20+bob,38,'#1a0f08','center',true);
  txt(ctx,'◉   ◉',0,-6+bob,15,'#fff','center',true);
  ctx.strokeStyle='#1a0f08'; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(0,8+bob,13,0.15*Math.PI,0.85*Math.PI); ctx.stroke();
  // horns / crown for bosses & elites
  if(f.def.boss){ txt(ctx,'♛',0,-78+bob,44,'#ffd24f','center'); }
  else { ctx.strokeStyle=col; ctx.lineWidth=5; ctx.beginPath(); ctx.moveTo(-26,-56+bob); ctx.lineTo(-44,-82+bob); ctx.moveTo(26,-56+bob); ctx.lineTo(44,-82+bob); ctx.stroke(); }
  ctx.restore();
}
function miniMap(ctx,app,x,y,w,h){
  const run=app.run; box(ctx,x,y,w,h,'#0d0906d9','#ffd98a66',12);
  txt(ctx,'MAP OF ROOMS',x+w/2,y+22,13,'#ffd98a','center',true);
  txt(ctx,`${ACTS[run.act].name.split('—')[1]?.trim()||''} → BOSS ☠`,x+w/2,y+38,10,'#c9b896','center');
  const reach=new Set(reachable(run).map(n=>n.id));
  const top=y+52, rowH=(h-96)/14;
  // edges
  ctx.strokeStyle='#ffffff2e'; ctx.lineWidth=1.5;
  const pos=n=>[x+26+n.col*(w-52)/4, top+(14-n.floor)*rowH];
  for(const row of run.map) for(const n of row) for(const nid of n.next){ const m=run.map.flat().find(z=>z.id===nid); if(!m)continue;
    const [x1,y1]=pos(n),[x2,y2]=pos(m); ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke(); }
  for(const row of run.map) for(const n of row){ const [nx,ny]=pos(n); const rt=ROOM_TYPES[n.type];
    const cur=run.node&&run.node.id===n.id, can=reach.has(n.id)&&app.screen==='map';
    ctx.beginPath(); ctx.arc(nx,ny,n.type==='boss'?13:9.5,0,7);
    ctx.fillStyle=cur?'#ffd24f':n.done?'#4a7a4a':can?'#7a2e1d':'#241a12'; ctx.fill();
    ctx.strokeStyle=can?'#ffd98a':rt.col; ctx.lineWidth=can?2.5:1.5; ctx.stroke();
    txt(ctx,rt.glyph,nx,ny+4,n.type==='boss'?13:10,cur?'#2a1405':rt.col,'center',true);
    if(can) hit(app,nx-14,ny-14,28,28,'node',{node:n});
  }
  txt(ctx,'⚔ battle  ♛ elite  ? event',x+w/2,y+h-30,10,'#c9b896','center');
  txt(ctx,'♨ rest  ◉ shop  ▣ treasure  ☠ boss',x+w/2,y+h-15,10,'#c9b896','center');
}
function logPanel(ctx,app,x,y,w,h){
  box(ctx,x,y,w,h,'#0d0906c9','#ffffff2e',10);
  txt(ctx,'LEDGER LOG',x+12,y+20,11,'#ffd98a','left',true);
  app.run.log.slice(0,5).forEach((m,i)=>wrap(ctx,'• '+m,x+12,y+40+i*27,w-22,11.5,i?'#b8ab90':'#f2e9d8',13));
}

export function draw(ctx,app){
  app.hits=[]; const t=performance.now();
  const run=app.run;
  backdrop(ctx,run?run.act:0,t);
  if(app.screen==='title') drawTitle(ctx,app,t);
  else if(!run) drawTitle(ctx,app,t);
  else{
    topBar(ctx,app);
    if(app.screen==='combat') drawCombat(ctx,app,t);
    else if(app.screen==='map') drawMap(ctx,app,t);
    else if(app.screen==='reward') drawReward(ctx,app,t);
    else if(app.screen==='shop') drawShop(ctx,app,t);
    else if(app.screen==='rest') drawRest(ctx,app,t);
    else if(app.screen==='event') drawEvent(ctx,app,t);
    else if(app.screen==='end') drawEnd(ctx,app,t);
    if(app.showDeck) drawDeck(ctx,app);
    if(app.info) { box(ctx,340,700,600,44,'#0d0906ee','#ffd98a',10); txt(ctx,app.info,640,728,14,'#fff4dc','center'); }
  }
  ticker(ctx);
}
function drawTitle(ctx,app,t){
  txt(ctx,'THE ASHEN LEDGER',640,104,64,'#ffd98a','center',true);
  txt(ctx,`A roguelike deckbuilder in three acts — draft ${COUNTS.cards} cards, read every intent, climb 45 rooms to the Ledger Keeper.`,640,136,16,'#f2e9d8','center');
  hero(ctx,150,330,1.35,t,8);
  txt(ctx,'THE LEDGER-CHILD',150,478,14,'#ffd98a','center',true);
  txt(ctx,'♥ 85 HP · ⚡ 3 Energy · ☰ 12-card deck',150,500,12,'#e8dfca','center');
  // showcase cards
  const show=['cataclysm','inferno','rally','corpse','vault'];
  show.forEach((id,i)=>drawCard(ctx,app,{id,upgraded:i===1},238+i*148,168,138,196,null,true));
  txt(ctx,`${COUNTS.cards} cards to draft — attacks, skills & powers, every one upgradeable`,548,392,13,'#c9b896','center');
  // boss + relic gallery fills the right edge: the whole bestiary is on the title
  box(ctx,1006,168,240,196,'#0d0906c9','#ffd98a66',14);
  txt(ctx,'THREE BOSSES AWAIT',1126,194,13,'#ffd98a','center',true);
  FOES.filter(f=>f.boss).forEach((f,i)=>{ txt(ctx,f.glyph,1036,232+i*38,26,f.col,'center'); txt(ctx,f.name.replace('THE ',''),1058,226+i*38,12.5,'#fff4dc','left',true); txt(ctx,`♥ ${f.hp} · Act ${['I','II','III'][i]}`,1058,244+i*38,11,'#c9b896'); });
  txt(ctx,`${COUNTS.relics} RELICS TO COLLECT`,1126,352,11,'#e6ccff','center',true);
  MODES.forEach((m,i)=>{ const x=268+i*188,y=412,w=176,h=118;
    const hov=app.mouse.x>=x&&app.mouse.x<=x+w&&app.mouse.y>=y&&app.mouse.y<=y+h;
    box(ctx,x,y,w,h,hov?'#3d2013':'#170f1add',hov?'#ffd98a':'#ffd98a66',12);
    txt(ctx,m.key,x+16,y+30,20,'#ffd24f','left',true); txt(ctx,m.name,x+w/2+8,y+30,15,'#fff4dc','center',true);
    wrap(ctx,m.desc,x+w/2,y+56,w-20,12,'#ffd98a',15,'center');
    wrap(ctx,m.detail,x+w/2,y+88,w-20,10.5,'#c9b896',13,'center');
    hit(app,x,y,w,h,'mode',{mode:m.id}); });
  // foe + relic strip
  txt(ctx,`${COUNTS.foes} FOES WITH VISIBLE INTENTS`,150,540,12,'#ffd98a','center',true);
  FOES.slice(0,12).forEach((f,i)=>{ const gx=62+(i%6)*36, gy=566+Math.floor(i/6)*36; ctx.beginPath();ctx.arc(gx,gy,15,0,7);ctx.fillStyle='#241a2e';ctx.fill();ctx.strokeStyle=f.col;ctx.stroke(); txt(ctx,f.glyph,gx,gy+6,15,f.col,'center'); });
  box(ctx,268,548,752,86,'#0d0906c9','#ffffff2e',12);
  txt(ctx,'HOW A RUN ENDS',292,574,13,'#ffd98a','left',true);
  wrap(ctx,'Pick a room on the branching map → fight with a hand of cards and 3 energy → draft 1 of 3 cards, take relics, rest, shop, gamble at events → kill the act boss on floor 15. Die and the ledger closes; kill the Ledger Keeper and it is yours. Click cards (or keys 1–9), click a foe to target, Space ends the turn, D views your deck, M the map.',292,596,706,12.5,'#e8dfca',16);
  button(ctx,app,470,656,340,54,'▶  BEGIN THE CLIMB  (Enter)','mode',{mode:'campaign'},'#7a2e1d',19);
  txt(ctx,'Keyboard + mouse · plays offline · M mute · best score kept on this device',640,736,12,'#9a8f7a','center');
  if(app.best) txt(ctx,`★ Best score ${app.best}`,640,756,12,'#ffe98a','center',true);
}
function drawCombat(ctx,app,t){
  const run=app.run,c=run.combat; if(!c) return;
  // left hero panel
  box(ctx,14,92,196,300,'#0d0906c9','#ffd98a55',14);
  hero(ctx,112,238,0.92,t,c.block);
  txt(ctx,'LEDGER-CHILD',112,352,14,'#ffd98a','center',true);
  bar(ctx,30,362,164,16,run.hp/run.maxHp,'#e84a4a'); txt(ctx,`♥ ${run.hp}/${run.maxHp}`,112,375,12,'#fff','center',true);
  const chips=[c.block?`⛨ Block ${c.block}`:null,c.str?`⚔ Str ${c.str}`:null,c.dex?`♞ Dex ${c.dex}`:null,c.plated?`▦ Plated ${c.plated}`:null,c.thorns?`♣ Thorns ${c.thorns}`:null,c.intangible?`☾ Intangible ${c.intangible}`:null].filter(Boolean);
  txt(ctx,chips.slice(0,3).join('  ')||'no statuses',112,390,10.5,'#bfe3ff','center'); if(chips.length>3) txt(ctx,chips.slice(3).join('  '),112,404,10.5,'#bfe3ff','center');
  // energy orbs
  txt(ctx,'ENERGY',112,424,11,'#ffd98a','center',true);
  for(let i=0;i<Math.max(c.maxEnergy,c.energy);i++){ ctx.beginPath();ctx.arc(72+i*40,452,17,0,7);
    ctx.fillStyle=i<c.energy?'#ffb84f':'#3a2c1a';ctx.fill();ctx.strokeStyle='#fff2c8';ctx.lineWidth=2;ctx.stroke();
    txt(ctx,'⚡',72+i*40,459,16,i<c.energy?'#2a1405':'#8a7f6a','center'); }
  txt(ctx,`${c.energy} / ${c.maxEnergy}`,112,486,15,'#ffd24f','center',true);
  // piles
  const piles=[['DRAW',c.draw.length,'#5ab8ff'],['DISCARD',c.discard.length,'#c9b896'],['EXHAUST',c.exhaust.length,'#ff8a8a']];
  piles.forEach((p,i)=>{ const x=22+i*64; box(ctx,x,500,58,64,'#170f1a',p[2],9);
    txt(ctx,'▦',x+29,530,22,p[2],'center'); txt(ctx,String(p[1]),x+29,550,15,'#fff','center',true); txt(ctx,p[0],x+29,562,8,p[2],'center',true); });
  txt(ctx,`TURN ${c.turn} · played ${c.playedThisTurn}`,112,586,12,'#c9b896','center');
  logPanel(ctx,app,14,596,196,150);
  // enemies centre
  const alive=c.foes;
  txt(ctx,c.nodeType==='boss'?'☠ BOSS ROOM — THE RUN ENDS HERE, ONE WAY OR ANOTHER':c.nodeType==='elite'?'♛ ELITE — RELIC ON VICTORY':'⚔ BATTLE',560,108,14,'#ffd98a','center',true);
  alive.forEach((f,i)=>{
    const n=alive.length, cx=(n>2?545:560)+(i-(n-1)/2)*(n>2?228:280), cy=318;
    if(f.dead){ txt(ctx,'✝ struck out',cx,cy,16,'#8a7f6a','center'); return; }
    // intent bubble — the heart of the genre, always visible
    const it=f.intent; const icol=it.kind==='atk'||it.kind==='multi'?'#ff5a4a':it.kind==='block'?'#5ab8ff':it.kind==='buff'?'#ffd24f':it.kind==='heal'?'#7dd87d':'#c99aff';
    box(ctx,cx-72,128,144,44,'#0d0906ee',icol,12);
    txt(ctx,'INTENT',cx,144,9,'#c9b896','center',true);
    txt(ctx,it.label,cx,166,19,icol,'center',true);
    txt(ctx,it.kind==='atk'||it.kind==='multi'?'incoming damage':it.kind==='block'?'gaining block':it.kind==='buff'?'growing stronger':it.kind==='heal'?'healing':'applying a debuff',cx,186,10,'#9a8f7a','center');
    foeArt(ctx,f,cx,cy,f.def.boss?1.25:1.02,t);
    txt(ctx,f.def.name,cx,cy+118,f.def.boss?17:15,'#fff4dc','center',true);
    bar(ctx,cx-88,cy+126,176,17,f.hp/f.maxHp,'#e84a4a'); txt(ctx,`♥ ${Math.max(0,f.hp)}/${f.maxHp}`,cx,cy+139,12,'#fff','center',true);
    const st=[f.block?`⛨${f.block}`:null,f.str?`⚔+${f.str}`:null,f.poison?`☠${f.poison}`:null,f.burn?`♨${f.burn}`:null,f.vuln?`▼Vuln${f.vuln}`:null,f.weak?`▼Weak${f.weak}`:null].filter(Boolean);
    txt(ctx,st.join('   ')||'—',cx,cy+162,11.5,'#bdf3ff','center');
    const sel=app.target===i;
    if(sel){ ctx.strokeStyle='#ffd24f';ctx.lineWidth=3;ctx.setLineDash([7,5]);rr(ctx,cx-104,196,208,292,16);ctx.stroke();ctx.setLineDash([]); txt(ctx,'▼ TARGET',cx,210,12,'#ffd24f','center',true); }
    hit(app,cx-104,196,208,292,'foe',{idx:i});
  });
  txt(ctx,app.selected!=null?'Now click a foe to strike it — or click the card again to play it on the target.':'Click a card (or press 1–9). Attacks hit the ▼ target. Space / End Turn when spent.',560,516,12.5,'#e8dfca','center');
  // hand
  const hand=c.hand, cw=hand.length>6?122:138, ch=196, total=hand.length*(cw-10)+10, x0=632-total/2;
  hand.forEach((card,i)=>{ const x=x0+i*(cw-10), y=548;
    drawCard(ctx,app,card,x,y,cw,ch,i,cardDef(card).cost<=c.energy||c.firstFree,app.selected===i);
    hit(app,x,y-18,cw,ch+18,'card',{idx:i}); });
  if(!hand.length) txt(ctx,'Hand empty — end the turn to draw.',560,640,16,'#c9b896','center');
  // incoming-damage forecast: intents summed against your block
  const incoming=alive.filter(f=>!f.dead&&(f.intent.kind==='atk'||f.intent.kind==='multi')).reduce((a,f)=>a+f.intent.n*(f.intent.k||1),0);
  box(ctx,884,356,164,66,'#0d0906d9','#ff5a4a88',12);
  txt(ctx,'INCOMING',966,378,10,'#c9b896','center',true);
  txt(ctx,`⚔ ${incoming}  vs  ⛨ ${c.block}`,966,400,16,incoming>c.block?'#ff8a7a':'#7dd87d','center',true);
  txt(ctx,incoming>c.block?`net -${incoming-c.block} HP if unanswered`:'fully blocked',966,416,10.5,'#c9b896','center');
  button(ctx,app,896,452,150,52,'END TURN ⏎','endTurn',{},'#7a2e1d',17);
  txt(ctx,'Space',971,522,11,'#9a8f7a','center');
  // right mini-map: rooms that end the run, visible mid-fight
  miniMap(ctx,app,1062,92,204,454);
}
function drawMap(ctx,app,t){
  const run=app.run;
  txt(ctx,`${ACTS[run.act].name}`,470,112,24,'#ffd98a','center',true);
  txt(ctx,'Choose a glowing room. Every path ends at the boss on floor 15 — the run ends there, or earlier.',470,136,13,'#e8dfca','center');
  hero(ctx,120,330,1.05,t,0);
  txt(ctx,'LEDGER-CHILD',120,468,13,'#ffd98a','center',true);
  bar(ctx,36,480,168,16,run.hp/run.maxHp,'#e84a4a'); txt(ctx,`♥ ${run.hp}/${run.maxHp}`,120,493,12,'#fff','center',true);
  txt(ctx,`▦ Deck ${run.deck.length} cards`,120,522,13,'#bfe3ff','center');
  txt(ctx,`✦ Relics ${run.relics.length}/${COUNTS.relics}`,120,544,13,'#e6ccff','center');
  txt(ctx,`◉ ${run.gold} gold · ★ ${run.score}`,120,566,13,'#ffd24f','center');
  logPanel(ctx,app,14,596,212,150);
  // big map centre-left
  box(ctx,238,150,620,596,'#0d0906b8','#ffd98a55',16);
  const pos=n=>[300+n.col*124, 706-n.floor*37];
  ctx.strokeStyle='#ffffff33';ctx.lineWidth=2;
  for(const row of run.map)for(const n of row)for(const nid of n.next){const m=run.map.flat().find(z=>z.id===nid);if(!m)continue;const[x1,y1]=pos(n),[x2,y2]=pos(m);ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();}
  const reach=new Set(reachable(run).map(n=>n.id));
  for(let f=0;f<15;f++) txt(ctx,String(f+1),262,710-f*37,11,'#8a7f6a','center');
  for(const row of run.map)for(const n of row){const[x,y]=pos(n),rt=ROOM_TYPES[n.type];
    const cur=run.node&&run.node.id===n.id, can=reach.has(n.id);
    if(can){ctx.beginPath();ctx.arc(x,y,21+3*Math.sin(t/220),0,7);ctx.strokeStyle='#ffd24f';ctx.lineWidth=2.5;ctx.stroke();}
    ctx.beginPath();ctx.arc(x,y,n.type==='boss'?19:15,0,7);
    ctx.fillStyle=cur?'#ffd24f':n.done?'#33502e':can?'#7a2e1d':'#1e1626';ctx.fill();
    ctx.strokeStyle=rt.col;ctx.lineWidth=2;ctx.stroke();
    txt(ctx,rt.glyph,x,y+5,n.type==='boss'?17:14,cur?'#2a1405':rt.col,'center',true);
    if(can){txt(ctx,rt.name,x,y+34,10.5,'#ffd98a','center',true);hit(app,x-24,y-24,48,48,'node',{node:n});}
  }
  txt(ctx,'☠ BOSS — floor 15 ends the act',548,168,13,'#ff8a96','center',true);
  miniMap(ctx,app,1062,92,204,454);
  box(ctx,884,150,164,396,'#0d0906c9','#ffffff2e',12);
  txt(ctx,'ROOM KEY',966,178,13,'#ffd98a','center',true);
  Object.values(ROOM_TYPES).slice(0,7).forEach((rt,i)=>{ txt(ctx,rt.glyph,912,212+i*30,17,rt.col,'center'); txt(ctx,rt.name,934,212+i*30,13,'#e8dfca');
    const cnt=run.map.flat().filter(n=>n.type===Object.keys(ROOM_TYPES)[i]).length; txt(ctx,'×'+cnt,1032,212+i*30,12,'#ffd98a','right',true); });
  const comp={Attack:0,Skill:0,Power:0}; run.deck.forEach(c=>comp[cardDef(c).type]++);
  txt(ctx,`Deck: ${comp.Attack} Atk · ${comp.Skill} Skill · ${comp.Power} Power`,966,448,11.5,'#bfe3ff','center',true);
  txt(ctx,`Upgraded ${run.deck.filter(c=>c.upgraded).length} · Relics ${run.relics.length}/${COUNTS.relics}`,966,470,11.5,'#e6ccff','center');
  txt(ctx,'D deck · M map · P help',966,492,11,'#9a8f7a','center');
  run.relics.slice(0,8).forEach((r,i)=>{ box(ctx,892+i*19,508,17,17,'#241a2e','#c99aff',4); txt(ctx,r.glyph,900+i*19,521,11,'#e6ccff','center'); });
  if(app.help){ box(ctx,340,250,600,300,'#0d0906f5','#ffd98a',16);
    txt(ctx,'HOW TO PLAY',640,292,22,'#ffd98a','center',true);
    wrap(ctx,'Combat: you have 3 Energy a turn and draw 5 cards. Attacks hit the ▼ target foe (click a foe to retarget). Block absorbs damage and expires each turn. Vulnerable foes take +50% damage; Weak foes deal -25%. Poison and Burn tick at end of turn. Powers last the whole fight.\n\nMap: click a glowing room. Elites and bosses grant relics. Rests heal or upgrade. Shops sell cards, relics, potions and card removal. Events are gambles with printed odds.\n\nKeys: 1–9 play card · Space end turn · Q/W/E potions · D deck · M map · P help · Esc close.',380,326,520,13.5,'#e8dfca',19);
    button(ctx,app,540,492,200,42,'CLOSE (Esc)','closeHelp',{}); }
}
function drawReward(ctx,app,t){
  const run=app.run,r=run.reward; if(!r){drawMap(ctx,app,t);return;}
  txt(ctx,r.treasure?'▣ TREASURE ROOM':'★ VICTORY — CHOOSE YOUR SPOILS',640,120,30,'#ffd98a','center',true);
  txt(ctx,`+${r.gold} gold${r.potion?`  ·  potion: ${r.potion.name}`:''}  ·  ♥ ${run.hp}/${run.maxHp}  ·  ◉ ${run.gold}  ·  deck ${run.deck.length} cards`,640,150,15,'#e8dfca','center');
  if(r.relic){ box(ctx,440,166,400,58,'#241a2e','#c99aff',12);
    txt(ctx,`${r.relic.glyph}  RELIC: ${r.relic.name}`,640,192,17,'#e6ccff','center',true);
    txt(ctx,r.relic.text,640,214,12.5,'#c9b896','center'); }
  const cards=r.cards||[]; const cw=168,ch=238,total=cards.length*(cw+22)-22,x0=640-total/2;
  cards.forEach((card,i)=>{ drawCard(ctx,app,card,x0+i*(cw+22),248,cw,ch,i,true);
    hit(app,x0+i*(cw+22),230,cw,ch+18,'rewardCard',{idx:i}); });
  if(cards.length) txt(ctx,'Draft one card into your deck — or skip to keep the deck lean.',640,522,13,'#c9b896','center');
  button(ctx,app,520,544,240,50,cards.length?'SKIP CARD →':'CONTINUE →','skipReward',{},'#3a2c4a',16);
  miniMap(ctx,app,1062,92,204,454);
  logPanel(ctx,app,14,596,300,150);
  hero(ctx,120,330,1.0,t,0);
}
function drawShop(ctx,app,t){
  const run=app.run,s=run.shop; if(!s)return;
  txt(ctx,'◉ THE LEDGER MERCHANT',640,116,30,'#ffd98a','center',true);
  txt(ctx,`“Cards, relics, potions — and I will tear a page out, for a price.”   Your gold: ◉ ${run.gold}`,640,144,14,'#e8dfca','center');
  s.cards.forEach((it,i)=>{ const x=70+i*196,y=168;
    drawCard(ctx,app,it.card,x,y,168,238,i,!it.sold&&run.gold>=it.price);
    if(it.sold) txt(ctx,'SOLD',x+84,y+130,26,'#ff5a4a','center',true);
    button(ctx,app,x+14,y+248,140,40,it.sold?'SOLD':`BUY ◉ ${it.price}`,'buyCard',{idx:i},run.gold>=it.price&&!it.sold?'#7a2e1d':'#3a3430',15); });
  let x=70;
  if(s.relic){ box(ctx,x,486,300,86,'#241a2e','#c99aff',12);
    txt(ctx,`${s.relic.glyph} ${s.relic.name}`,x+18,516,16,'#e6ccff','left',true);
    wrap(ctx,s.relic.text,x+18,540,180,12,'#c9b896',15);
    button(ctx,app,x+196,504,88,44,s.relicSold?'SOLD':`◉ ${s.relicPrice}`,'buyRelic',{},'#4a2c6a',15); }
  x=396; box(ctx,x,486,260,86,'#12303d','#4fd8e8',12);
  txt(ctx,`${s.potion.glyph} ${s.potion.name}`,x+18,516,16,'#bdf3ff','left',true);
  wrap(ctx,s.potion.text,x+18,540,150,12,'#c9b896',15);
  button(ctx,app,x+164,504,80,44,s.potionSold?'SOLD':`◉ ${s.potionPrice}`,'buyPotion',{},'#1d4a5a',15);
  x=682; box(ctx,x,486,300,86,'#2e1414','#ff8a8a',12);
  txt(ctx,'✂ Remove a card',x+18,516,16,'#ffb8b8','left',true);
  wrap(ctx,'Tear one random basic page from your deck. Lean decks win runs.',x+18,540,180,12,'#c9b896',15);
  button(ctx,app,x+196,504,88,44,s.removed?'DONE':`◉ ${s.removePrice}`,'buyRemove',{},'#5a1d1d',15);
  button(ctx,app,520,606,240,52,'LEAVE SHOP →','leave',{},'#3a2c4a',17);
  miniMap(ctx,app,1062,92,204,454);
}
function drawRest(ctx,app,t){
  const run=app.run;
  txt(ctx,'♨ REST SITE — A QUIET MARGIN',640,130,30,'#ffd98a','center',true);
  hero(ctx,640,330,1.25,t,0);
  txt(ctx,`♥ ${run.hp}/${run.maxHp}   ·   deck ${run.deck.length} cards   ·   floor ${run.floor+1}/15, boss ${15-run.floor-1} rooms away`,640,486,15,'#e8dfca','center');
  const heal=Math.floor(run.maxHp*0.3)+(run.relics.some(r=>r.id==='restful')?15:0);
  button(ctx,app,300,520,320,64,`♨ REST — heal ${heal} HP`,'restHeal',{},'#2e5a2e',18);
  button(ctx,app,660,520,320,64,'✒ SMITH — upgrade a card','restSmith',{},'#7a4a1d',18);
  txt(ctx,'Upgrading is permanent: +damage, +block, sometimes +draw or +energy. Choose one, then climb on.',640,622,13,'#c9b896','center');
  miniMap(ctx,app,1062,92,204,454);
  logPanel(ctx,app,14,596,300,150);
}
function drawEvent(ctx,app,t){
  const run=app.run,e=run.event; if(!e)return;
  txt(ctx,'?  '+e.name.toUpperCase(),640,140,32,'#8affd1','center',true);
  box(ctx,340,176,600,120,'#0d0906d9','#8affd166',16);
  wrap(ctx,e.text,640,226,520,17,'#f2e9d8',24,'center');
  txt(ctx,`♥ ${run.hp}/${run.maxHp}  ·  ◉ ${run.gold} gold  ·  deck ${run.deck.length}  ·  relics ${run.relics.length}`,640,330,14,'#c9b896','center');
  if(!e.resolved){
    button(ctx,app,290,380,700,58,'A — '+e.a,'event',{choice:'a'},'#1d4a3a',16);
    button(ctx,app,290,456,700,58,'B — '+e.b,'event',{choice:'b'},'#3a2c4a',16);
  }else{
    box(ctx,340,380,600,80,'#241a2e','#ffd98a',14);
    wrap(ctx,e.resolved,640,428,520,17,'#fff4dc',22,'center');
    button(ctx,app,520,492,240,54,'CLIMB ON →','leave',{},'#7a2e1d',18);
  }
  miniMap(ctx,app,1062,92,204,454);
  hero(ctx,130,350,1.05,t,0);
  logPanel(ctx,app,14,596,300,150);
}
function drawEnd(ctx,app,t){
  const run=app.run;
  txt(ctx,run.won?'♛ THE LEDGER IS YOURS':'☠ THE LEDGER CLOSES',640,130,46,run.won?'#ffd24f':'#ff8a96','center',true);
  txt(ctx,run.won?'The Ledger Keeper is struck out. Every page is yours now.':`You fell on floor ${run.floor+1} of ${ACTS[run.act].name}. The spire keeps your name in the margin.`,640,166,16,'#f2e9d8','center');
  hero(ctx,300,360,1.3,t,run.won?20:0);
  const rows=[['Final score',run.score],['Mode',run.mode.toUpperCase()],['Act reached',`${run.act+1} of 3`],['Floors climbed',run.floor+1+(run.act*15)],
    ['Foes struck out',run.kills],['Damage dealt',run.damageDealt],['Cards played',run.cardsPlayed],['Deck size',run.deck.length+' cards'],
    ['Relics held',run.relics.length+' / '+COUNTS.relics],['Gold held','◉ '+run.gold],['Seed',run.seed]];
  box(ctx,470,200,420,360,'#0d0906d9','#ffd98a66',16);
  rows.forEach((r,i)=>{ txt(ctx,r[0],500,238+i*30,14,'#c9b896'); txt(ctx,String(r[1]),860,238+i*30,15,'#fff4dc','right',true); });
  txt(ctx,'YOUR DECK, AS IT ENDED',1010,220,13,'#ffd98a','center',true);
  const counts={}; run.deck.forEach(c=>{const k=cardDef(c).name+(c.upgraded?'+':'');counts[k]=(counts[k]||0)+1;});
  Object.entries(counts).slice(0,12).forEach(([k,v],i)=>txt(ctx,`${v}× ${k}`,1010,248+i*24,12.5,'#e8dfca','center'));
  const badges=[run.won?'♛ BOSS SLAYER':'☠ FELL IN THE SPIRE',`☠ ${run.kills} KILLS`,`☰ ${run.cardsPlayed} CARDS`,`⚔ ${run.damageDealt} DAMAGE`,`✦ ${run.relics.length} RELICS`,`▦ ${run.deck.length}-CARD DECK`];
  badges.forEach((b,i)=>{ const bw=148,bx=196+i*(bw+8); box(ctx,bx,560,bw,28,'#241a2e','#c99aff88',14); txt(ctx,b,bx+bw/2,579,11.5,'#e6ccff','center',true); });
  txt(ctx,run.relics.map(r=>r.glyph).join('  '),1010,542,16,'#e6ccff','center');
  button(ctx,app,470,606,340,52,'▶  NEW RUN  (Enter)','newRun',{},'#7a2e1d',19);
  button(ctx,app,840,606,200,52,'TITLE','title',{},'#3a2c4a',17);
}
function drawDeck(ctx,app){
  const run=app.run;
  ctx.fillStyle='#050308e8'; ctx.fillRect(0,0,W,H);
  txt(ctx,`YOUR DECK — ${run.deck.length} CARDS`,640,64,28,'#ffd98a','center',true);
  txt(ctx,'Draw order is shuffled each fight. Upgraded cards carry a +. Press D or Esc to close.',640,92,13,'#c9b896','center');
  const sorted=[...run.deck].sort((a,b)=>cardDef(a).cost-cardDef(b).cost||cardDef(a).name.localeCompare(cardDef(b).name));
  sorted.slice(0,24).forEach((card,i)=>{ const x=60+(i%8)*150,y=116+Math.floor(i/8)*218;
    drawCard(ctx,app,card,x,y,138,196,null,true); });
  if(sorted.length>24) txt(ctx,`…and ${sorted.length-24} more`,640,772,13,'#c9b896','center');
}
