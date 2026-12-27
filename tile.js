import {kind,url} from './data.js';
const mime='application/x-due-lumi-file-manager-tile';
function level(c){
  const v=c.level ?? c.viewedLevel ?? c.scene?.viewedLevel ?? c.scene?._viewPosition?.level;
  return typeof v==='string'?v:v?.id;
}
async function dimensions(path){
  const video=kind(path)==='video';
  const m=document.createElement(video?'video':'img');
  try{
    await new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>reject(Error('timeout')),15000);
      m[video?'onloadedmetadata':'onload']=()=>{clearTimeout(timer);resolve();};
      m.onerror=()=>{clearTimeout(timer);reject(Error('media'));};
      if(video){m.preload='metadata';m.muted=true;}
      m.src=url(path);
    });
    const w=video?m.videoWidth:m.naturalWidth,h=video?m.videoHeight:m.naturalHeight;
    if(!w||!h)throw Error('media');
    const scale=Math.min(1,700/Math.max(w,h));
    return {width:Math.max(1,Math.round(w*scale)),height:Math.max(1,Math.round(h*scale))};
  }finally{
    m.onerror=null;m.removeAttribute('src');if(video)m.load();
  }
}
async function place(view,c,scene,floor,path,hidden,point){
  const valid=()=>view.live && c.ready && c.scene===scene && level(c)===floor &&
    (floor ? (!scene.levels?.has || scene.levels.has(floor)) : !(scene.levels?.size>1));
  if(!valid())return view.say(view.w.sceneChanged);
  try{
    const {width,height}=await dimensions(path);
    if(!valid())return view.say(view.w.sceneChanged);
    const data={x:Math.round(point.x-width/2),y:Math.round(point.y-height/2),
      width,height,anchorX:0,anchorY:0,hidden,locked:false,texture:{src:path}};
    if(floor)data.levels=[floor];
    if(kind(path)==='video')data.video={autoplay:true,loop:true,volume:0};
    const docs=await scene.createEmbeddedDocuments('Tile',[data]);
    if(!docs?.length)throw Error('tile');
    view.say(hidden?view.w.placedHidden:view.w.placedVisible);
  }catch(err){console.warn('Due Lumi File Manager',err);view.say(view.w.tileError);}
}
export function attachTile(view,element,path){
  if(!['image','video'].includes(kind(path)))return;
  element.draggable=true;
  element.title=path+' · '+view.w.dragHint;
  element.ondragstart=e=>{
    const c=globalThis.canvas,board=document.getElementById('board');
    if(!view.live || view.busy || !c?.ready || !c.scene || !board || !e.dataTransfer){
      e.preventDefault();view.say(view.w.sceneChanged);return;
    }
    view.endDrag?.();
    const scene=c.scene,floor=level(c),hidden=!view.publicTile;
    const token=[...crypto.getRandomValues(new Uint32Array(4))].join('-');
    e.dataTransfer.clearData();e.dataTransfer.setData(mime,token);e.dataTransfer.effectAllowed='copy';
    const ctrl=new AbortController(),opts={capture:true,signal:ctrl.signal};
    const finish=()=>{ctrl.abort();view.endDrag=null;};
    view.endDrag=finish;
    const owns=evt=>board.contains(evt.target)&&Array.from(evt.dataTransfer?.types??[]).includes(mime);
    window.addEventListener('dragover',evt=>{
      if(!owns(evt))return;
      evt.preventDefault();evt.stopImmediatePropagation();evt.dataTransfer.dropEffect='copy';
    },opts);
    window.addEventListener('drop',evt=>{
      if(!owns(evt)||evt.dataTransfer.getData(mime)!==token)return;
      evt.preventDefault();evt.stopImmediatePropagation();finish();
      if(!c.ready||c.scene!==scene)return view.say(view.w.sceneChanged);
      const point=c.canvasCoordinatesFromClient({x:evt.clientX,y:evt.clientY});
      if(!Number.isFinite(point?.x)||!Number.isFinite(point?.y))return;
      void place(view,c,scene,floor,path,hidden,point);
    },opts);
    window.addEventListener('dragend',finish,opts);
    window.addEventListener('blur',finish,opts);
  };
}
