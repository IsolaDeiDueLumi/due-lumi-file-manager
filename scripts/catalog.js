import {normalized,kind} from './data.js';
let db;
function open(){
  return db??=new Promise((resolve,reject)=>{
    const req=indexedDB.open('due-lumi-media-5',1);
    req.onupgradeneeded=()=>req.result.createObjectStore('snapshots');
    req.onerror=()=>reject(req.error);req.onsuccess=()=>resolve(req.result);
  });
}
async function run(key,op,item){
  const database=await open();
  return new Promise((resolve,reject)=>{
    const tx=database.transaction('snapshots',op==='get'?'readonly':'readwrite');
    const store=tx.objectStore('snapshots');
    const req=op==='put'?store.put(item,key):store[op](key);
    tx.oncomplete=()=>resolve(req.result);tx.onabort=()=>reject(tx.error);
  });
}
export async function stored(key,dir){
  const snap=await run(key,'get');
  if(!snap||!Array.isArray(snap.files)||!Number.isFinite(snap.time))return;
  if(snap.root!==dir && (!dir || (snap.root && !dir.startsWith(snap.root+'/'))))return;
  const files=snap.files.filter(p=>typeof p==='string' && (!dir||p.startsWith(dir+'/')) && kind(p) && normalized(p)===p);
  return {files,time:snap.time};
}
export const persist=(key,root,files)=>run(key,'put',{root,files,time:Date.now()});
export const invalidate=key=>run(key,'delete');
