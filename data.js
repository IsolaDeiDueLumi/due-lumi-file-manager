export const ID = 'due-lumi-file-manager';
export const types = {
  image: ['png','jpg','jpeg','webp','avif','gif'],
  video: ['webm','mp4','m4v'],
  audio: ['mp3','wav','ogg','flac','m4a','opus']
};

export const base = path => path.split('/').pop();
export const parent = path => path.split('/').slice(0,-1).join('/');
export const ext = path => base(path).split('.').pop().toLowerCase();
export const kind = path => base(path).includes('.') && Object.keys(types).find(k=>types[k].includes(ext(path)));
const denied = /^(?:config|logs|backups|node_modules|database|packs|_source|\.git)$/i;
const protectedRoot = /^(?:worlds|systems|modules|config|logs|backups|core|icons|sounds|fonts|scripts|templates|lang|styles|node_modules|database|packs|data|assets-private)$/i;
export function normalized(value) {
  if(typeof value !== 'string' || value.length>1500) throw Error('path');
  if(value==='') return '';
  const parts=value.replace(/\/$/,'').split('/').map(raw=>{
    const v=decodeURIComponent(raw);
    if(!v || v!==v.trim() || v.startsWith('.') || denied.test(v) ||
       /[\\/%?#:*"<>|\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/u.test(v)) throw Error('path');
    return v;
  });
  if(parts[0].toLowerCase()==='worlds' && parts[2]?.toLowerCase()==='data') throw Error('path');
  return parts.join('/');
}
export function writable(path) {
  return normalized(path)===path && !protectedRoot.test(path.split('/')[0]);
}
export function access(write=false){
  return Number(game.release.generation)===14 && game.user?.role===CONST.USER_ROLES.GAMEMASTER &&
    game.user.can('FILES_BROWSE') && (!write || game.user.can('FILES_UPLOAD'));
}
export function url(path) {
  const clean=normalized(path);
  if(!kind(clean)) throw Error('path');
  const routed=foundry.utils.getRoute(clean.split('/').map(encodeURIComponent).join('/'));
  const u=new URL(routed,location.href);
  if(u.origin!==location.origin || !['https:','http:'].includes(u.protocol)) throw Error('path');
  return u.href;
}
const picker=()=>foundry.applications.apps.FilePicker.implementation ?? foundry.applications.apps.FilePicker;
function children(list,dir,files){
  const paths=new Set();
  for(const entry of list){
    try{
      const raw=normalized(entry);
      const path=dir && !raw.includes('/') && raw ? normalized(dir+'/'+raw) : raw;
      if(path && parent(path)===dir && (!files || kind(path))) paths.add(path);
    } catch { /* Skip non-local, ambiguous or protected paths. */ }
  }
  return [...paths];
}
// The package catalogue supplies labels and candidate roots only.
// Every directory is still opened using the caller's native browse permissions.
export function packageNames(){
  const names=new Map();
  for(const item of game.modules?.values?.() ?? []){
    try{
      const id=item.id;
      if(!id || id.includes('/') || normalized(id)!==id)continue;
      names.set('modules/'+id, String(item.title||id));
    }catch{}
  }
  return names;
}
export async function read(dir) {
  if(!access() || normalized(dir)!==dir) throw Error('permission');
  const result=await picker().browse('data',dir,{});
  if(!access() || !Array.isArray(result?.dirs) || !Array.isArray(result?.files)) throw Error('browse');
  const target=result.target;
  if(target!=null && !(!dir && ['.','/'].includes(target)) && normalized(target)!==dir) throw Error('browse');
  const dirs=new Set(children(result.dirs,dir,false));
  if(dir==='modules')for(const path of packageNames().keys())dirs.add(path);
  if(!dir && game.modules?.size)dirs.add('modules');
  return {dirs:[...dirs],files:children(result.files,dir,true)};
}
export function validateName(name){
  if(!/^[\p{L}\p{N}_-][\p{L}\p{N}_. -]{0,156}$/u.test(name) || /[. ]$|\.\./.test(name) ||
     normalized(name)!==name || denied.test(name)) throw Error('invalid');
}
export function guard(dir,enabled) {
  if(!enabled() || !access(true) || !writable(dir)) throw Error('permission');
}
export async function mkdir(dir,name,enabled) {
  guard(dir,enabled);validateName(name);
  const target=[dir,name].filter(Boolean).join('/');
  guard(target,enabled);
  const data=await read(dir,true);
  if(data.dirs.concat(data.files).some(p=>p.toLowerCase()===target.toLowerCase())) throw Error('exists');
  guard(target,enabled);
  const result=await picker().createDirectory('data',target);
  if(result?.error || !(await read(dir)).dirs.includes(target)) throw Error('unconfirmed');
}
export const MAX=64*1024*1024;
export function checkFile(file) {
  if(!file.size || file.size>MAX || !kind(file.name)) throw Error('invalid');
  validateName(file.name);
}
async function checkHeader(file){
  const b=new Uint8Array(await file.slice(0,64).arrayBuffer());
  const h=String.fromCharCode(...b);
  const iso=h.slice(4,8)==='ftyp';
  const ogg=h.startsWith('OggS');
  const ok={
    png:h.startsWith('\x89PNG\r\n\x1a\n'),
    jpg:h.startsWith('\xff\xd8\xff'),
    webp:h.startsWith('RIFF') && h.slice(8,12)==='WEBP',
    gif:/^GIF8[79]a/.test(h),
    avif:iso && /avif|avis/.test(h),
    webm:h.startsWith('\x1a\x45\xdf\xa3'),
    mp4:iso,m4v:iso,m4a:iso,
    wav:h.startsWith('RIFF') && h.slice(8,12)==='WAVE',
    mp3:h.startsWith('ID3') || (b[0]===255 && (b[1]&224)===224),
    ogg,opus:ogg,flac:h.startsWith('fLaC')
  };
  ok.jpeg=ok.jpg;
  if(!ok[ext(file.name)])throw Error('invalid');
}
// A fresh name is used even if a different client writes between browse and upload.
export async function upload(dir,file,enabled){
  guard(dir,enabled);
  if(!dir) throw Error('permission');
  checkFile(file);
  await checkHeader(file);
  guard(dir,enabled);
  const suffix=[...crypto.getRandomValues(new Uint8Array(8))].map(x=>x.toString(16).padStart(2,'0')).join('');
  const name=file.name.slice(0,file.name.lastIndexOf('.')).slice(0,110)+'-'+suffix+'.'+ext(file.name);
  const named=new File([file],name,{type:file.type});
  const result=await picker().upload('data',dir,named,{}, {notify:false});
  if(result?.error || !result?.path || normalized(result.path)!==dir+'/'+name) throw Error('unconfirmed');
  return normalized(result.path);
}
export async function sourceFile(path,signal) {
  if(!access() || !kind(path)) throw Error('permission');
  const res=await fetch(url(path),{mode:'same-origin',credentials:'same-origin',redirect:'error',signal});
  if(!res.ok || !res.body || Number(res.headers.get('content-length'))>MAX ||
     /html|javascript|svg|xml/i.test(res.headers.get('content-type')||'')) throw Error('invalid');
  const reader=res.body.getReader(), chunks=[];
  let size=0;
  while(true){
    const part=await reader.read();
    if(part.done) break;
    size+=part.value.byteLength;
    if(size>MAX){await reader.cancel();throw Error('invalid');}
    chunks.push(part.value);
  }
  return new File(chunks,base(path),{type:res.headers.get('content-type')||''});
}
