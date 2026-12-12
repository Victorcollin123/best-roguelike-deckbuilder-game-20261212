// Mouse + keyboard. Hitboxes are rebuilt by the renderer every frame;
// clicks resolve against the latest frame, keys act directly.
export function bindInput(canvas, app, dispatch){
  const toGame=(e)=>{ const r=canvas.getBoundingClientRect();
    return { x:(e.clientX-r.left)*1280/r.width, y:(e.clientY-r.top)*800/r.height }; };
  canvas.addEventListener('mousemove',e=>{ app.mouse=toGame(e); });
  canvas.addEventListener('click',e=>{ const p=toGame(e); app.mouse=p;
    const hit=[...app.hits].reverse().find(h=>p.x>=h.x&&p.x<=h.x+h.w&&p.y>=h.y&&p.y<=h.y+h.h);
    if(hit) dispatch(hit.action,hit); });
  window.addEventListener('keydown',e=>{
    if(e.key===' '){ e.preventDefault(); dispatch('keySpace',{}); }
    else if(e.key>='1'&&e.key<='9') dispatch('keyCard',{idx:Number(e.key)-1});
    else dispatch('key',{key:e.key.toLowerCase()});
  });
}
