// Run + combat rules. Pure state, no canvas: the renderer draws this,
// input mutates it through the functions below, and shots.js stages it.
import { ACTS, CARD, CARDS, EVENTS, FOE, FOES, POTIONS, RELIC, RELICS, STARTER_DECK } from './config.js';
import { makeRng, seedFromString } from './rng.js';

let uid = 1;
export const mkCard = (id, upgraded=false) => ({ uid: uid++, id, upgraded });
export function cardDef(c){ const d = CARD[c.id]; if(!c.upgraded) return d; const o={...d}; for(const [k,v] of Object.entries(d.up||{})) o[k]=(o[k]||0)+v; return o; }
export function cardText(c){ const d=cardDef(c); const parts=[];
  if(d.dmg) parts.push(`Deal ${d.dmg}${d.hits?` ×${d.hits}`:''}${d.aoe?' to ALL':''}.`);
  if(d.bonusLow) parts.push(`+${d.bonusLow} if foe < half HP.`);
  if(d.block) parts.push(`Gain ${d.block} Block.`);
  if(d.draw) parts.push(`Draw ${d.draw}.`);
  if(d.energy) parts.push(`Gain ${d.energy} Energy.`);
  if(d.heal) parts.push(`Heal ${d.heal}.`);
  if(d.gold) parts.push(`Gain ${d.gold} gold.`);
  if(d.poison) parts.push(`Apply ${d.poison} Poison${d.aoe?' to ALL':''}.`);
  if(d.burn) parts.push(`Apply ${d.burn} Burn${d.aoe?' to ALL':''}.`);
  if(d.vuln) parts.push(`Apply ${d.vuln} Vulnerable.`);
  if(d.weak) parts.push(`Apply ${d.weak} Weak.`);
  if(d.str) parts.push(`Gain ${d.str} Strength.`);
  if(d.dex) parts.push(`Gain ${d.dex} Dexterity.`);
  if(d.plated) parts.push(`Gain ${d.plated} Plated.`);
  if(d.thorns) parts.push(`Gain ${d.thorns} Thorns.`);
  if(d.cuts) parts.push(`Cards played deal ${d.cuts} to a random foe.`);
  if(d.jugger) parts.push(`Gaining Block deals ${d.jugger} to a random foe.`);
  if(d.intangible) parts.push(`Intangible ${d.intangible} turns.`);
  if(d.doubleStr) parts.push('Double Strength.');
  if(d.selfDmg) parts.push(`Lose ${d.selfDmg} HP.`);
  if(d.retain) parts.push('Retain.');
  if(d.exhaust) parts.push('Exhaust.');
  return parts.join(' ') || d.text;
}

export function newRun(mode='campaign', seed=null){
  const today = new Date().toISOString().slice(0,10);
  const s = seed ?? (mode==='daily' ? seedFromString('ashen-'+today) : (Math.random()*1e9)|0);
  const rng = makeRng(s);
  const run = {
    mode, seed:s, rng, screen:'map', act:0, floor:0, turn:0,
    hp:85, maxHp:85, gold:99, score:0, kills:0, cardsPlayed:0, damageDealt:0,
    deck: STARTER_DECK.map(id=>mkCard(id)),
    relics:[], potions:[POTIONS[0], POTIONS[2]], potionSlots:3,
    map:null, node:null, combat:null, reward:null, shop:null, event:null,
    log:['The ledger opens. Choose your first room.'], pendingStr:0, revived:false,
    startedAt:Date.now(), over:false, won:false, ascension:0,
  };
  genMap(run);
  return run;
}

export function genMap(run){
  const rng=run.rng, floors=15, cols=5, nodes=[];
  for(let f=0;f<floors;f++){
    const row=[];
    const n = f===floors-1 ? 1 : (f===0?3: rng.range(2,4));
    const xs = rng.shuffle([0,1,2,3,4]).slice(0,n).sort((a,b)=>a-b);
    for(const x of xs){
      let type='battle';
      if(f===floors-1) type='boss';
      else if(f===floors-2) type='rest';
      else if(f===7) type='treasure';
      else if(f>2){ const r=rng.next(); type = r<0.42?'battle':r<0.55?'event':r<0.66?'elite':r<0.76?'rest':r<0.88?'shop':'battle'; }
      if(run.mode==='bossrush' && f>0 && f%3===2 && f<floors-1) type='elite';
      row.push({floor:f, col:x, type, next:[], done:false, id:`${f}-${x}`});
    }
    nodes.push(row);
  }
  for(let f=0;f<floors-1;f++) for(const node of nodes[f]){
    const cand=[...nodes[f+1]].sort((a,b)=>Math.abs(a.col-node.col)-Math.abs(b.col-node.col));
    node.next=[cand[0].id]; if(cand[1] && rng.chance(0.55)) node.next.push(cand[1].id);
  }
  // ensure every node reachable-ish: link orphans from nearest below
  for(let f=1;f<floors;f++) for(const node of nodes[f]){
    if(!nodes[f-1].some(p=>p.next.includes(node.id))){
      const p=[...nodes[f-1]].sort((a,b)=>Math.abs(a.col-node.col)-Math.abs(b.col-node.col))[0];
      if(p && !p.next.includes(node.id)) p.next.push(node.id);
    }
  }
  run.map=nodes; run.floor=0; run.node=null;
}
export const nodeById=(run,id)=>run.map.flat().find(n=>n.id===id);
export function reachable(run){
  if(!run.node) return run.map[0];
  return run.node.next.map(id=>nodeById(run,id)).filter(Boolean);
}
const has=(run,id)=>run.relics.some(r=>r.id===id);
export function log(run,msg){ run.log.unshift(msg); run.log=run.log.slice(0,7); }

function foePool(run, elite){
  const act=run.act;
  const base=FOES.filter(f=>!f.boss);
  const slice = act===0?base.slice(0,12):act===1?base.slice(6,19):base.slice(11,24);
  return elite? slice.filter(f=>f.hp>=36) : slice;
}
export function startCombat(run, node){
  const rng=run.rng; let foes=[];
  const scale = 0.82 + run.act*0.30 + (run.mode==='endless'?run.ascension*0.12:0) + run.floor*0.010;
  const mk=(def)=>{ const hp=Math.round(def.hp*scale*(node.type==='elite'?1.30:1));
    return {def, hp, maxHp:hp, block:0, str:0, vuln:0, weak:0, poison:0, burn:0, moveIdx:rng.int(def.moves.length), intent:null, flash:0}; };
  if(node.type==='boss') foes=[mk(FOE[ACTS[run.act].boss])];
  else if(node.type==='elite') foes=[mk(rng.pick(foePool(run,true)))];
  else { const n = run.floor<4?1:(run.act>=2&&rng.chance(0.3)?3:rng.range(1,2)); for(let i=0;i<n;i++) foes.push(mk(rng.pick(foePool(run,false)))); }
  const c={ foes, draw:run.rng.shuffle([...run.deck]), hand:[], discard:[], exhaust:[],
    energy:3, maxEnergy:3+(has(run,'crown')?1:0), block:0, str:run.pendingStr||0, dex:0,
    plated:0, thorns:0, cuts:0, jugger:0, intangible:0, turn:1, playedThisTurn:0, playedTotal:0,
    firstFree:has(run,'boots'), bloodUsed:false, selected:null, over:false, nodeType:node.type };
  run.pendingStr=0; run.combat=c; run.screen='combat';
  if(has(run,'quill')) c.str+=1;
  if(has(run,'aegis')) c.block+=8;
  if(has(run,'thornring')) c.thorns+=2;
  if(has(run,'plating')) c.plated+=2;
  if(has(run,'hourglass')) c.energy+=2;
  if(has(run,'vial')) foes.forEach(f=>f.poison+=3);
  if(has(run,'cindervial')) foes.forEach(f=>f.burn+=2);
  if(has(run,'warbanner')) c.dex+=2;
  drawCards(run,5+(has(run,'lantern')?1:0)+(has(run,'eye')?1:0));
  if(has(run,'mirror') && c.hand.length) c.hand.push(mkCard(c.hand[0].id, c.hand[0].upgraded));
  foes.forEach(f=>rollIntent(run,f));
  log(run, node.type==='boss'?`${foes[0].def.name} bars the way!`:`${foes.map(f=>f.def.name).join(' + ')} — fight!`);
}
export function rollIntent(run,f){
  const m=f.def.moves[f.moveIdx % f.def.moves.length]; f.moveIdx++;
  f.intent = m[0]==='atk'?{kind:'atk',n:m[1]+f.str,label:`⚔ ${m[1]+f.str}`}
    : m[0]==='multi'?{kind:'multi',n:m[1]+f.str,k:m[2],label:`⚔ ${m[1]+f.str}×${m[2]}`}
    : m[0]==='block'?{kind:'block',n:m[1],label:`⛨ ${m[1]}`}
    : m[0]==='buff'?{kind:'buff',n:m[1],label:`⬆ STR +${m[1]}`}
    : m[0]==='heal'?{kind:'heal',n:m[1],label:`♡ ${m[1]}`}
    : {kind:'debuff',what:m[1],label:m[1]==='weak'?'▼ WEAK':'▼ VULN'};
}
export function drawCards(run,n){
  const c=run.combat;
  for(let i=0;i<n;i++){
    if(!c.draw.length){ if(!c.discard.length) break; c.draw=run.rng.shuffle(c.discard); c.discard=[]; }
    if(c.hand.length<10) c.hand.push(c.draw.pop());
  }
}
function damageFoe(run,f,raw,src='card'){
  const c=run.combat; let dmg=raw;
  if(f.vuln>0) dmg=Math.floor(dmg*1.5);
  if(f.def.boss && has(run,'ledgerend')) dmg=Math.floor(dmg*1.1);
  const blocked=Math.min(f.block,dmg); f.block-=blocked; dmg-=blocked;
  f.hp-=dmg; f.flash=1; run.damageDealt+=dmg;
  if(dmg>0) log(run,`${f.def.name} takes ${dmg}.`);
  if(f.hp<=0 && !f.dead){ f.dead=true; run.kills++; run.score+=f.def.boss?500:40;
    if(has(run,'fang')) run.hp=Math.min(run.maxHp,run.hp+2);
    if(has(run,'souljar')) run.hp=Math.min(run.maxHp,run.hp+1);
    log(run,`${f.def.name} is struck from the ledger!`); }
  checkWin(run);
}
function gainBlock(run,n){ const c=run.combat; c.block+=n;
  if(c.jugger>0){ const alive=c.foes.filter(f=>!f.dead); if(alive.length) damageFoe(run,run.rng.pick(alive),c.jugger); } }
export function playCard(run, idx, targetIdx=null){
  const c=run.combat; if(!c||c.over) return false;
  const card=c.hand[idx]; if(!card) return false;
  const d=cardDef(card);
  const cost = c.firstFree?0:d.cost;
  if(cost>c.energy){ log(run,'Not enough energy.'); return false; }
  const alive=c.foes.map((f,i)=>[f,i]).filter(([f])=>!f.dead);
  let target = targetIdx!=null?c.foes[targetIdx]:alive[0]?.[0];
  if(d.dmg && !d.aoe && (!target||target.dead)) target=alive[0]?.[0];
  c.energy-=cost; c.firstFree=false; c.hand.splice(idx,1);
  c.playedThisTurn++; c.playedTotal++; run.cardsPlayed++;
  const strBonus=c.str;
  if(d.selfDmg) hurt(run,d.selfDmg,true);
  if(d.dmg){
    const hits=d.hits||1;
    for(let h=0;h<hits;h++){
      if(d.aoe) c.foes.filter(f=>!f.dead).forEach(f=>damageFoe(run,f,d.dmg+strBonus));
      else if(target && !target.dead){ let dmg=d.dmg+strBonus; if(d.bonusLow && target.hp<target.maxHp/2) dmg+=d.bonusLow; damageFoe(run,target,dmg); }
    }
    if(has(run,'bloodstone') && !c.bloodUsed){ c.bloodUsed=true; run.hp=Math.min(run.maxHp,run.hp+1); }
  }
  if(d.poison){ if(d.aoe) c.foes.filter(f=>!f.dead).forEach(f=>f.poison+=d.poison); else if(target) target.poison+=d.poison; }
  if(d.burn){ if(d.aoe) c.foes.filter(f=>!f.dead).forEach(f=>f.burn+=d.burn); else if(target) target.burn+=d.burn; }
  if(d.vuln && target) target.vuln+=d.vuln;
  if(d.weak && target) target.weak+=d.weak;
  if(d.block) gainBlock(run,d.block+c.dex);
  if(d.draw) drawCards(run,d.draw);
  if(d.energy) c.energy+=d.energy;
  if(d.heal) run.hp=Math.min(run.maxHp,run.hp+d.heal);
  if(d.gold) run.gold+=d.gold;
  if(d.str) c.str+=d.str;
  if(d.dex) c.dex+=d.dex;
  if(d.plated) c.plated+=d.plated;
  if(d.thorns) c.thorns+=d.thorns;
  if(d.cuts) c.cuts+=d.cuts;
  if(d.jugger) c.jugger+=d.jugger;
  if(d.intangible) c.intangible+=d.intangible;
  if(d.doubleStr) c.str*=2;
  if(c.cuts>0){ const a=c.foes.filter(f=>!f.dead); if(a.length) damageFoe(run,run.rng.pick(a),c.cuts); }
  if(has(run,'cardsharp') && c.playedTotal%4===0) drawCards(run,1);
  if(has(run,'stormcell') && c.playedTotal%3===0) c.foes.filter(f=>!f.dead).forEach(f=>damageFoe(run,f,6));
  (d.exhaust||d.type==='Power'?c.exhaust:c.discard).push(card);
  run.score+=2;
  checkWin(run);
  return true;
}
export function hurt(run,n,ignoreBlock=false){
  const c=run.combat;
  if(c && c.intangible>0 && n>1) n=1;
  if(has(run,'ironwill') && n>15) n=15;
  if(c && !ignoreBlock){ const b=Math.min(c.block,n); c.block-=b; n-=b; }
  run.hp-=n;
  if(run.hp<=0){
    if(has(run,'phoenixfeather') && !run.revived){ run.revived=true; run.hp=Math.floor(run.maxHp/2); log(run,'Phoenix Feather! You rise at half HP.'); return; }
    run.hp=0; run.over=true; run.won=false; run.screen='end';
  }
}
export function endTurn(run){
  const c=run.combat; if(!c||c.over) return;
  // poison / burn tick
  for(const f of c.foes){ if(f.dead) continue;
    if(f.poison>0){ damageFoe(run,f,f.poison); f.poison=Math.max(0,f.poison-1); }
    if(!f.dead && f.burn>0){ damageFoe(run,f,f.burn); f.burn=Math.max(0,f.burn-1); }
  }
  if(checkWin(run)) return;
  for(const f of c.foes){ if(f.dead) continue; f.block=0; const it=f.intent;
    if(it.kind==='atk'||it.kind==='multi'){ const k=it.kind==='multi'?it.k:1;
      for(let i=0;i<k;i++){ let dmg=it.n; if(f.weak>0) dmg=Math.floor(dmg*0.75);
        hurt(run,dmg); if(c.thorns>0) damageFoe(run,f,c.thorns); if(run.over) return; } }
    else if(it.kind==='block') f.block+=it.n;
    else if(it.kind==='buff') f.str+=it.n;
    else if(it.kind==='heal') f.hp=Math.min(f.maxHp,f.hp+it.n);
    else if(it.kind==='debuff'){ if(it.what==='weak') c.weak=(c.weak||0)+1; else c.vuln=(c.vuln||0)+1; log(run,`${f.def.name} applies ${it.what}.`); }
    if(f.vuln>0)f.vuln--; if(f.weak>0)f.weak--;
    rollIntent(run,f);
  }
  // discard non-retained hand
  c.hand=c.hand.filter(card=>{ if(cardDef(card).retain) return true; c.discard.push(card); return false; });
  c.turn++; c.playedThisTurn=0; c.bloodUsed=false;
  if(!has(run,'anchor')) c.block=0;
  if(c.plated>0) gainBlock(run,c.plated);
  if(c.intangible>0) c.intangible--;
  c.energy=c.maxEnergy;
  drawCards(run,5+(has(run,'lantern')?1:0));
  log(run,`Turn ${c.turn}. Energy ${c.energy}.`);
}
export function checkWin(run){
  const c=run.combat; if(!c||c.over) return false;
  if(c.foes.every(f=>f.dead)){ c.over=true; finishCombat(run); return true; }
  return false;
}
function rewardCards(run,n){
  const pool=CARDS.filter(c=>c.rarity!=='Starter'); const out=[];
  for(let i=0;i<n;i++){ const r=run.rng.next(); const rar=r<0.55?'Common':r<0.88?'Uncommon':'Rare';
    out.push(mkCard(run.rng.pick(pool.filter(c=>c.rarity===rar)).id, run.rng.chance(0.12))); }
  return out;
}
export function randomRelic(run){
  const avail=RELICS.filter(r=>!has(run,r.id));
  return avail.length?run.rng.pick(avail):null;
}
export function gainRelic(run,relic){
  if(!relic) return; run.relics.push(relic); run.score+=60;
  if(relic.id==='emberheart'){ run.maxHp+=12; run.hp=Math.min(run.maxHp,run.hp+12); }
  if(relic.id==='crown'){ run.maxHp-=10; run.hp=Math.min(run.hp,run.maxHp); }
  if(relic.id==='goldtooth') run.gold+=60;
  log(run,`Relic gained: ${relic.name}.`);
}
function finishCombat(run){
  const c=run.combat; const node=run.node;
  let gold=run.rng.range(12,28)+(node.type==='elite'?45:0)+(node.type==='boss'?120:0);
  if(has(run,'coinpurse')) gold=Math.floor(gold*1.25);
  if(node.type==='elite'&&has(run,'greed')) gold+=60;
  run.gold+=gold; run.score+=gold; run.hp=Math.min(run.maxHp,run.hp+4);
  const potion = run.rng.chance(0.4)&&run.potions.length<run.potionSlots?run.rng.pick(POTIONS):null;
  if(potion) run.potions.push(potion);
  run.reward={ gold, potion, cards:rewardCards(run, has(run,'scholar')?4:3),
    relic:(node.type==='elite'||node.type==='boss')?randomRelic(run):null, boss:node.type==='boss' };
  run.screen='reward';
  log(run,`Victory! +${gold} gold. Choose a card.`);
}
export function afterReward(run){
  run.reward=null;
  if(run.node?.type==='boss'){
    if(run.act>=2 && run.mode!=='endless'){ run.over=true; run.won=true; run.score+=1000+run.hp*5; run.screen='end'; return; }
    run.act++; if(run.mode==='endless'&&run.act>2){ run.act=0; run.ascension++; }
    run.hp=Math.min(run.maxHp,run.hp+Math.floor(run.maxHp*0.3));
    genMap(run); log(run,`${ACTS[run.act].name} — healed, onward.`);
  }
  run.screen='map';
}
export function enterNode(run,node){
  run.node=node; node.done=true; run.floor=node.floor;
  if(node.type==='battle'||node.type==='elite'||node.type==='boss') startCombat(run,node);
  else if(node.type==='rest') run.screen='rest';
  else if(node.type==='shop'){ genShop(run); run.screen='shop'; }
  else if(node.type==='treasure'){ const r=randomRelic(run); gainRelic(run,r);
    if(has(run,'keyring')) run.gold+=50;
    run.reward={gold:has(run,'keyring')?50:0,cards:[],relic:r,treasure:true}; run.screen='reward'; }
  else if(node.type==='event'){ run.event={...run.rng.pick(EVENTS), resolved:null}; run.screen='event'; }
  run.score+=10;
}
function genShop(run){
  const disc=has(run,'merchant')?0.75:1;
  run.shop={ cards:rewardCards(run,5).map(c=>({card:c,price:Math.floor((cardDef(c).rarity==='Rare'?150:cardDef(c).rarity==='Uncommon'?85:50)*disc),sold:false})),
    relic:randomRelic(run), relicPrice:Math.floor(160*disc), relicSold:false,
    potion:run.rng.pick(POTIONS), potionPrice:Math.floor(45*disc), potionSold:false,
    removePrice:Math.floor(75*disc), removed:false };
}
export function resolveEvent(run,choice){
  const e=run.event; if(!e||e.resolved) return;
  const rng=run.rng; let msg='';
  const rare=()=>mkCard(rng.pick(CARDS.filter(c=>c.rarity==='Rare')).id);
  const key=e.name+choice;
  if(choice==='b'&&/heal|Pray|Drink|Walk/.test(e.b)){ const n=parseInt(e.b.match(/\d+/)?.[0]||10); run.hp=Math.min(run.maxHp,run.hp+n); msg=`Healed ${n}.`; }
  else if(key.startsWith('The Margin Shrine')){ hurt(run,6,true); gainRelic(run,randomRelic(run)); msg='Blood for a relic.'; }
  else if(key.startsWith('Forgotten Draft')){ if(choice==='a'){run.deck.push(rare());hurt(run,4,true);msg='A rare card joins your deck.';} else {run.gold+=30;msg='+30 gold.';} }
  else if(key.startsWith('The Ink Well')){ if(rng.chance(0.5)){gainRelic(run,randomRelic(run));msg='A relic from the depths!';} else {hurt(run,8,true);msg='Teeth in the ink. -8 HP.';} }
  else if(key.startsWith('Wandering Scribe')){ if(choice==='a'){run.deck.splice(rng.int(run.deck.length),1);run.deck.push(rare());msg='Traded up to a rare.';} else if(run.gold>=40){run.gold-=40;upgradeRandom(run,2);msg='Two cards upgraded.';} else msg='Not enough gold.'; }
  else if(key.startsWith('Cinder Fountain')){ if(choice==='a'){run.hp=run.maxHp;run.deck.push(mkCard('strike'));msg='Healed to full. A Strike joins.';} else {if(run.potions.length<run.potionSlots)run.potions.push(rng.pick(POTIONS));run.gold+=20;msg='Potion + 20 gold.';} }
  else if(key.startsWith('Sealed Door')){ if(choice==='a'){if(run.gold>=75){run.gold-=75;gainRelic(run,randomRelic(run));msg='The door opens.';}else msg='Not enough gold.';} else {hurt(run,10,true);run.gold+=90;msg='Forced. -10 HP, +90 gold.';} }
  else if(key.startsWith('The Auditor')){ if(choice==='a'){if(run.gold>=50){run.gold-=50;upgradeRandom(run,1);msg='Upgraded.';}else msg='Not enough gold.';} else {run.pendingStr+=2;hurt(run,5,true);msg='+2 Strength next combat.';} }
  else if(key.startsWith('Fallen Knight')){ if(choice==='a'){run.deck.push(mkCard('omni'));msg='Omniscience joins.';} else {run.gold+=70;msg='+70 gold.';} }
  else if(key.startsWith('Mirror Pool')){ if(choice==='a'){const best=[...run.deck].sort((x,y)=>(cardDef(y).dmg||0)-(cardDef(x).dmg||0))[0];run.deck.push(mkCard(best.id,best.upgraded));msg='Duplicated your strongest card.';} else {run.gold+=40;hurt(run,3,true);msg='+40 gold, -3 HP.';} }
  else if(key.startsWith('Old Library')){ if(choice==='a'){upgradeRandom(run,2);msg='Two cards upgraded.';} else {run.hp=Math.min(run.maxHp,run.hp+18);msg='Healed 18.';} }
  else if(key.startsWith('Gambling Imp')){ if(run.gold>=50){run.gold-=50;if(rng.chance(0.5)){run.gold+=130;msg='You win 130 gold!';}else msg='The imp keeps your 50.';} else msg='Not enough gold to bet.'; }
  else if(key.startsWith('The Last Page')){ if(choice==='a'){run.maxHp-=8;run.hp=Math.min(run.hp,run.maxHp);gainRelic(run,randomRelic(run));msg='Power, at a price.';} else {run.gold+=120;msg='+120 gold.';} }
  else if(key.startsWith('The Cartographer')){ if(choice==='a'){if(run.gold>=30){run.gold-=30;upgradeRandom(run,1);msg='The map sharpens a card.';}else msg='Not enough gold.';} else {run.gold+=45;msg='+45 gold.';} }
  else if(key.startsWith('Bell Tower')){ hurt(run,6,true); gainRelic(run,randomRelic(run)); msg='Thunder, and a relic.'; }
  else if(key.startsWith('Drowned Archive')){ if(choice==='a'){run.deck.push(rare()); if(run.potions.length<run.potionSlots)run.potions.push(rng.pick(POTIONS)); msg='A rare card and a potion, dripping.';} else {run.gold+=55;msg='+55 gold.';} }
  else if(key.startsWith('Thorn Garden')){ run.deck.push(mkCard('thorns')); run.hp=Math.min(run.maxHp,run.hp+6); msg='Thorn Binding joins. Healed 6.'; }
  else msg='Done.';
  e.resolved=msg; log(run,msg);
}
export function upgradeRandom(run,n){
  const cand=run.deck.filter(c=>!c.upgraded);
  for(let i=0;i<n&&cand.length;i++){ const c=cand.splice(run.rng.int(cand.length),1)[0]; c.upgraded=true; }
}
export function usePotion(run,idx,targetIdx=0){
  const p=run.potions[idx]; if(!p||run.screen!=='combat') return false;
  const c=run.combat;
  if(p.kind==='dmg'){ const f=c.foes[targetIdx]?.dead?c.foes.find(x=>!x.dead):c.foes[targetIdx]; if(f)damageFoe(run,f,p.n); }
  else if(p.kind==='block') gainBlock(run,p.n);
  else if(p.kind==='heal') run.hp=Math.min(run.maxHp,run.hp+p.n);
  else if(p.kind==='energy') c.energy+=p.n;
  else if(p.kind==='str') c.str+=p.n;
  else if(p.kind==='poisonall') c.foes.filter(f=>!f.dead).forEach(f=>f.poison+=p.n);
  else if(p.kind==='draw') drawCards(run,p.n);
  else if(p.kind==='intangible') c.intangible+=p.n;
  else if(p.kind==='dex') c.dex+=p.n;
  else if(p.kind==='weakall') c.foes.filter(f=>!f.dead).forEach(f=>f.weak+=p.n);
  run.potions.splice(idx,1); log(run,`Used ${p.name}.`); checkWin(run); return true;
}
export { has };
