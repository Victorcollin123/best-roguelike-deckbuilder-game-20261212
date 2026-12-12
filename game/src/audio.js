// Synthesized WebAudio — no audio files, no network.
let ctx=null, muted=false;
export function toggleMute(){ muted=!muted; return muted; }
export function isMuted(){ return muted; }
function ac(){ if(!ctx){ try{ ctx=new (window.AudioContext||window.webkitAudioContext)(); }catch{ return null; } } if(ctx.state==='suspended') ctx.resume(); return ctx; }
export function sfx(kind){
  if(muted) return; const a=ac(); if(!a) return;
  const notes={card:[520,760],hit:[160,90],block:[300,220],coin:[900,1300],heal:[620,880],hurt:[200,110],win:[523,659,784,1046],lose:[392,330,262],click:[700],turn:[440,560]}[kind]||[440];
  notes.forEach((f,i)=>{ const o=a.createOscillator(), g=a.createGain();
    o.type=kind==='hit'?'sawtooth':'triangle'; o.frequency.value=f;
    g.gain.setValueAtTime(0.08,a.currentTime+i*0.07); g.gain.exponentialRampToValueAtTime(0.001,a.currentTime+i*0.07+0.22);
    o.connect(g).connect(a.destination); o.start(a.currentTime+i*0.07); o.stop(a.currentTime+i*0.07+0.25); });
}
