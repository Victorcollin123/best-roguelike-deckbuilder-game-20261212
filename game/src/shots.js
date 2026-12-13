// Staged screenshot scenes (?shot=title|combat|map|end&seed=7): real game
// state, arranged deep into a run so every frame shows the systems —
// hand, energy, intents, relics, the room map and the run's end.
import { FOE, POTIONS, RELIC } from './config.js';
import { enterNode, gainRelic, mkCard, newRun, reachable, rollIntent } from './world.js';

export function stageShot(app, shot, seed){
  if(shot==='title'){ app.screen='title'; app.run=null; app.best=4820; return; }
  const run=newRun('campaign', seed); app.run=run;
  // a mid-run deck: drafted, upgraded, relics held, gold earned
  run.deck.push(mkCard('upper',true),mkCard('rally'),mkCard('storm'),mkCard('corpse'),mkCard('wall',true),mkCard('adrenal'),mkCard('inferno'),mkCard('parry',true),mkCard('cataclysm'),mkCard('emberdance',true),mkCard('warledger'),mkCard('reaperink'));
  ['quill','lantern','aegis','vial','coinpurse','thornring','cindervial','warbanner','cardsharp'].forEach(id=>gainRelic(run,RELIC[id]));
  run.potions=[POTIONS[0],POTIONS[2],POTIONS[8]];
  run.gold=312; run.score=2210; run.kills=31; run.damageDealt=894; run.cardsPlayed=187;
  run.hp=58; run.maxHp=87;
  // walk the map to floor 9 so the room map shows a real climb
  for(let f=0;f<9;f++){ const opts=reachable(run); const n=opts[Math.min(1,opts.length-1)]; run.node=n; n.done=true; run.floor=n.floor; }
  if(shot==='map'){ app.screen='map'; run.screen='map'; app.help=false; return; }
  if(shot==='end'){
    run.act=2; run.floor=14; run.won=true; run.over=true; run.score=8120; run.kills=74; run.damageDealt=2612; run.cardsPlayed=486;
    app.screen='end'; return;
  }
  // combat: an elite fight, turn 3, statuses ticking, target marked
  const node={floor:9,col:2,type:'elite',next:[],done:true,id:'shot'};
  run.node=node;
  enterNode(run,node);
  const c=run.combat;
  c.turn=3; c.energy=2; c.block=11; c.str=3; c.plated=2; c.thorns=2;
  c.hand=[mkCard('upper',true),mkCard('cleave'),mkCard('wall',true),mkCard('venom'),mkCard('adrenal'),mkCard('emberdance',true),mkCard('cataclysm')];
  c.draw=run.deck.slice(0,7); c.discard=run.deck.slice(7,13); c.exhaust=[mkCard('sip')];
  c.foes.forEach((f,i)=>{ f.hp=Math.floor(f.maxHp*0.62); f.poison=4; f.burn=2; f.vuln=2; f.block=i?0:6; });
  // add a second foe so intents plural read on screen
  // three foes on screen: intents, statuses and the forecast all read at once
  while(c.foes.length<3){ const def=c.foes.length===1?FOE.pagewraith:FOE.emberfox;
    const f={def,hp:Math.floor(def.hp*0.62),maxHp:def.hp,block:0,str:0,vuln:1,weak:1,poison:3,burn:2,moveIdx:0,intent:null,flash:0};
    rollIntent(run,f); c.foes.push(f); }
  app.screen='combat'; app.target=0; app.selected=0;
}
