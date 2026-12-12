// The Ashen Ledger — boot, loop and action dispatch.
// Screens: title → map ⇄ combat/reward/shop/rest/event → end.
import { draw } from './render.js';
import { bindInput } from './input.js';
import { stageShot } from './shots.js';
import { sfx, toggleMute } from './audio.js';
import { afterReward, cardDef, endTurn, enterNode, gainRelic, log, newRun,
         playCard, resolveEvent, upgradeRandom, usePotion } from './world.js';

const canvas=document.getElementById('game');
const ctx=canvas.getContext('2d');
canvas.width=1280; canvas.height=800;
function fit(){ const s=Math.min(innerWidth/1280,innerHeight/800);
  canvas.style.width=(1280*s)+'px'; canvas.style.height=(800*s)+'px'; }
addEventListener('resize',fit); fit();

const app={ screen:'title', run:null, mouse:{x:-99,y:-99}, hits:[],
  selected:null, target:0, showDeck:false, help:false, info:null,
  best:Number(localStorage.getItem('ashen-ledger-best')||0)||null };
const status=document.getElementById('status');
function say(s){ if(status) status.textContent=s; app.info=s; clearTimeout(app._infoT);
  app._infoT=setTimeout(()=>app.info=null,3400); }
function sync(){ if(app.run){ app.screen=app.run.screen;
  if(app.screen==='end'){ if(app.run.score> (app.best||0)){ app.best=app.run.score;
    try{localStorage.setItem('ashen-ledger-best',String(app.best));}catch{} }
    sfx(app.run.won?'win':'lose'); } } }
function startRun(mode){ app.run=newRun(mode); app.screen='map';
  app.selected=null; app.target=0; app.showDeck=false; sfx('turn');
  say('Choose a glowing room on the map.'); }

function dispatch(action,data){
  const run=app.run;
  if(action==='mode'){ startRun(data.mode); return; }
  if(action==='title'){ app.screen='title'; app.run=null; return; }
  if(action==='newRun'){ startRun(run?run.mode:'campaign'); return; }
  if(action==='closeHelp'){ app.help=false; return; }
  if(!run) { if(action==='key'&&data.key==='enter') startRun('campaign'); return; }
  const c=run.combat;
  switch(action){
    case 'node': if(app.screen==='map'){ enterNode(run,data.node); app.selected=null; app.target=0; sfx('click'); sync(); } break;
    case 'foe': app.target=data.idx;
      if(app.selected!=null && app.screen==='combat'){ if(playCard(run,app.selected,data.idx)){sfx('hit');} app.selected=null; sync(); }
      break;
    case 'card': if(app.screen!=='combat') break;
      if(app.selected===data.idx){ if(playCard(run,data.idx,app.target)) sfx('card'); app.selected=null; }
      else { const card=c.hand[data.idx]; if(!card) break;
        const d=cardDef(card);
        if(d.dmg&&!d.aoe){ app.selected=data.idx; say(`${d.name}: click a foe to target it, or click again for the marked target.`); }
        else if(playCard(run,data.idx,app.target)) sfx('card'); }
      sync(); break;
    case 'endTurn': if(app.screen==='combat'){ endTurn(run); app.selected=null; sfx('turn'); sync(); } break;
    case 'keySpace': if(app.screen==='combat'){ endTurn(run); app.selected=null; sfx('turn'); sync(); } break;
    case 'keyCard': if(app.screen==='combat') dispatch('card',{idx:data.idx});
      else if(app.screen==='reward'&&run.reward?.cards?.[data.idx]) dispatch('rewardCard',{idx:data.idx});
      break;
    case 'potion': if(app.screen==='combat'&&usePotion(run,data.idx,app.target)){ sfx('heal'); sync(); }
      else if(run.potions[data.idx]) say(`${run.potions[data.idx].name}: ${run.potions[data.idx].text} (combat only)`);
      break;
    case 'relicInfo': say(`${data.relic.glyph} ${data.relic.name} — ${data.relic.text}`); break;
    case 'rewardCard': { const card=run.reward.cards[data.idx]; if(card){ run.deck.push(card);
        if(run.reward.relic) gainRelic(run,run.reward.relic);
        say(`Drafted ${cardDef(card).name}. Deck: ${run.deck.length} cards.`); sfx('coin'); afterReward(run); sync(); } } break;
    case 'skipReward': if(run.reward?.relic) gainRelic(run,run.reward.relic); afterReward(run); sync(); break;
    case 'buyCard': { const it=run.shop.cards[data.idx];
        if(it&&!it.sold&&run.gold>=it.price){ run.gold-=it.price; it.sold=true; run.deck.push(it.card); sfx('coin'); say(`Bought ${cardDef(it.card).name}.`); }
        else say('Not enough gold.'); } break;
    case 'buyRelic': { const s=run.shop; if(s.relic&&!s.relicSold&&run.gold>=s.relicPrice){
        run.gold-=s.relicPrice; s.relicSold=true; gainRelic(run,s.relic); sfx('coin'); } else say('Not enough gold.'); } break;
    case 'buyPotion': { const s=run.shop; if(!s.potionSold&&run.gold>=s.potionPrice&&run.potions.length<run.potionSlots){
        run.gold-=s.potionPrice; s.potionSold=true; run.potions.push(s.potion); sfx('coin'); }
        else say(run.potions.length>=run.potionSlots?'Potion slots full.':'Not enough gold.'); } break;
    case 'buyRemove': { const s=run.shop; if(!s.removed&&run.gold>=s.removePrice&&run.deck.length>5){
        run.gold-=s.removePrice; s.removed=true;
        const i=run.deck.findIndex(x=>cardDef(x).rarity==='Starter');
        const [gone]=run.deck.splice(i>=0?i:0,1); say(`Removed ${cardDef(gone).name}. Deck: ${run.deck.length}.`); sfx('click'); }
        else say('Cannot remove.'); } break;
    case 'restHeal': { const heal=Math.floor(run.maxHp*0.3)+(run.relics.some(r=>r.id==='restful')?15:0);
        run.hp=Math.min(run.maxHp,run.hp+heal); log(run,`Rested. Healed ${heal}.`); sfx('heal');
        run.screen='map'; sync(); } break;
    case 'restSmith': upgradeRandom(run,1); log(run,'Smith upgraded a card.'); sfx('coin');
        run.screen='map'; sync(); break;
    case 'event': resolveEvent(run,data.choice); sfx('click'); sync(); break;
    case 'leave': run.screen='map'; sync(); break;
    case 'key': {
      const k=data.key;
      if(k==='d') app.showDeck=!app.showDeck;
      else if(k==='m'&&app.screen!=='combat') app.screen='map';
      else if(k==='p') app.help=!app.help;
      else if(k==='escape'){ app.showDeck=false; app.help=false; app.selected=null; }
      else if(k==='q') dispatch('potion',{idx:0});
      else if(k==='w') dispatch('potion',{idx:1});
      else if(k==='e') dispatch('potion',{idx:2});
      else if(k==='enter'){ if(app.screen==='end') startRun(run.mode);
        else if(app.screen==='reward') dispatch('skipReward',{}); }
      else if(k==='r'&&app.screen==='end') startRun(run.mode);
      break; }
  }
  // decay foe flash for hit feedback
  if(run.combat) run.combat.foes.forEach(f=>f.flash=0);
}
window.addEventListener('keydown',e=>{ if(e.key.toLowerCase()==='m'&&e.shiftKey) say(toggleMute()?'Muted.':'Sound on.'); });
bindInput(canvas,app,dispatch);

const params=new URLSearchParams(location.search);
if(params.has('shot')) stageShot(app,params.get('shot'),Number(params.get('seed')||7));
function frame(){ draw(ctx,app); requestAnimationFrame(frame); }
frame();
