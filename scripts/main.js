import {stored,invalidate,persist} from './catalog.js';
import {history,log} from './changes.js';
import {attachTile} from './tile.js';
import {packageNames,ID,base,parent,kind,ext,normalized,url,access,writable,read,mkdir,checkFile,upload,sourceFile,types} from './data.js';
import {words} from './words.js';

const icon=name=>node('i','fa-solid fa-'+name);
function node(tag,cls='',text){
  const n=document.createElement(tag);
  if(cls)n.className=cls;
  if(text!==undefined)n.textContent=text;
  return n;
}
function btn(label,symbol,action,compact=false){
  const b=node('button','dlb'+(compact?' square':''));
  b.type='button'; b.title=label;b.setAttribute('aria-label',label);
  if(symbol)b.append(icon(symbol));
  if(!compact)b.append(node('span','',label));
  b.onclick=action;return b;
}
function select(items,value,title,change){
  const n=node('select');n.title=title;n.setAttribute('aria-label',title);
  for(const [k,v] of items)n.add(new Option(v,k));
  n.value=value;n.onchange=()=>change(n.value);return n;
}
function logo(){
  const img=node('img','dlmark');img.alt='Isola dei due Lumi';img.draggable=false;
  img.src=foundry.utils.getRoute('modules/'+ID+'/assets/due-lumi-logo.png');return img;
}
const storageKey=()=>[ID,game.world.id,game.user.id,location.pathname].join(':');
function preferences(){
  const empty={lang:game.i18n.lang?.startsWith('it')?'it':'en',stars:[],pins:[],recent:[],groups:[],last:''};
  try{
    const p=JSON.parse(localStorage.getItem(storageKey()));
    if(!p)return empty;
    const valid=s=>typeof s==='string' && normalized(s)===s;
    const media=s=>valid(s)&&!!kind(s);
    if(!p.pins.every(valid)||![p.stars,p.recent].every(l=>Array.isArray(l)&&l.every(media)) ||
       !p.groups.every(g=>typeof g.name==='string'&&g.paths.every(media)) || !valid(p.last) ||
       !['it','en'].includes(p.lang))return empty;
    return p;
  }catch{return empty;}
}
function save(p){
  try{localStorage.setItem(storageKey(),JSON.stringify(p));}
  catch{ui.notifications.warn(words[p.lang].storage);}
}
const toggle=(arr,v)=>arr.includes(v)?arr.filter(x=>x!==v):[v,...arr];
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const PAGE=36;
let app,launcher;
class BrowserView {
  constructor(root){
    this.names=packageNames();this.collator=new Intl.Collator(undefined,{numeric:true,sensitivity:"base"});this.root=root;this.p=preferences();this.mode='dir';this.dir=this.p.last;
    this.listing={files:[],dirs:[]};this.query='';this.filter='all';this.order='az';
    this.key=storageKey();this.index=new Map();this.page=0;this.selected=new Set();this.queue=[];this.serial=0;this.abort=new AbortController();
    this.mount();this.go(this.dir);
  }
  get w(){return words[this.p.lang];}
  get live(){return !this.abort.signal.aborted && access();}
  enabled=()=>this.live && this.write===true;
  say(message){this.status.textContent=message;}
  error(err){
    if(this.live)this.say(Object.hasOwn(this.w,err.message)?this.w[err.message]:this.w.unconfirmed);
  }
  stopMedia(root=this.root){
    for(const media of root.querySelectorAll('audio,video')){
      media.onerror=null;media.pause();media.removeAttribute('src');media.load();
    }
  }
  clearIndex(){this.index.clear();this.skipDisk=true;invalidate(this.key).catch(()=>this.say(this.w.noIndex));}
  close(){this.panel?.close();clearTimeout(this.typing);this.index.clear();this.endDrag?.();this.serial++;this.abort.abort();this.stopMedia();this.write=false;this.queue=[];}
  mount(){
    const w=this.w;
    this.stopMedia();
    this.root.replaceChildren();
    this.root.ondragstart=e=>{if(!this.endDrag)e.preventDefault();};
    const top=node('header','dlbar'),brand=node('div','dlbrand');
    brand.append(logo(),node('b','','Due Lumi'),node('span','','File Manager'));
    this.lock=btn('',null,()=>{
      if(this.busy||!access(true))return;
      if(this.write || confirm(this.w.enable))this.write=!this.write;
      if(!this.write)this.queue=[];
      this.actions();
    });
    this.lock.disabled=!access(true);
    const visibility=select([['hidden',w.tileHidden],['visible',w.tileVisible]],this.publicTile?'visible':'hidden',w.dragHint,value=>{this.publicTile=value==='visible';});
    visibility.className='dlvisibility';
    top.append(brand,visibility,this.lock,select([['it','IT'],['en','EN']],this.p.lang,w.language,v=>{
      this.p.lang=v;save(this.p);this.mount();this.draw();
    }));
    const layout=node('div','dllayout');
    this.side=node('aside','dlside');
    const center=node('section','dlcenter');
    this.crumb=node('div','dlcrumb');
    this.input=node('input');this.input.type='search';this.input.placeholder=w.search;
    this.input.value=this.query;this.input.setAttribute('aria-label',w.search);
    this.input.oninput=()=>{
      this.query=this.input.value;this.page=0;this.grid.scrollTop=0;
      clearTimeout(this.typing);
      if(this.deep?.length>5000)this.typing=setTimeout(()=>{if(this.live)this.cards();},100);
      else this.cards();
    };
    const tools=node('div','dltools');
    tools.append(this.input,select(['all','image','animated','video','audio'].map(k=>[k,w[k]]),this.filter,w.format,v=>{this.filter=v;this.page=0;this.cards();}),
      select(['az','za','format'].map(k=>[k,w[k]]),this.order,w.sort,v=>{this.order=v;this.cards();}),
      btn(this.rows?w.grid:w.list,this.rows?'grip':'list',e=>{
        this.rows=!this.rows;
        const b=e.currentTarget;b.replaceChildren(icon(this.rows?'grip':'list'));b.title=this.rows?w.grid:w.list;b.setAttribute('aria-label',b.title);this.cards();
      },true));
    this.ops=node('div','dlops');this.grid=node('div','dlgrid');
    this.pages=node('div','dlpages');
    center.append(this.crumb,tools,this.ops,this.grid,this.pages);
    this.detail=node('aside','dldetail');
    layout.append(this.side,center,this.detail);
    const foot=node('footer','dlfoot');
    const link=node('a','dlyoutube',w.channel);link.href='https://www.youtube.com/@IsolaDeiDueLumi';
    link.target='_blank';link.rel='noopener noreferrer';link.draggable=false;
    link.prepend(node('i','fa-brands fa-youtube'));
    this.status=node('span','dlstatus');this.status.setAttribute('role','status');
    foot.append(this.status,link);
    this.root.append(top,layout,foot);
  }
  draw(){
    if(!this.live)return;
    this.sidebar();this.breadcrumbs();this.actions();this.cards();this.preview();
    this.say(this.busy?this.w.busy:this.loading?this.w.loading:this.w.status);
  }
  reset(){
    this.grid.scrollTop=0;this.status.title='';this.serial++;this.scanning=false;this.loading=false;this.partial='';this.deep=null;
    this.selected.clear();this.focus=null;this.anchor=null;this.page=0;
    this.query='';this.input.value='';this.input.placeholder=this.w.search;this.listing={dirs:[],files:[]};
  }
  async go(path){
    if(this.busy||!this.live)return;
    this.reset();this.mode='dir';this.dir=path;this.loading=true;this.bad=false;
    const seq=this.serial;
    this.draw();
    try{
      const data=await read(path);
      if(seq!==this.serial || !this.live)return;
      this.index.set(path,data);this.p.last=path;save(this.p);this.listing=data;this.loading=false;this.draw();
      this.say(path==='modules'?this.w.catalog:this.w.hover);
    }catch{
      if(seq!==this.serial)return;
      this.loading=false;this.bad=true;this.draw();this.say(this.w.browse);
    }
  }
  async scan(){
    if(this.scanning){
      this.serial++;this.scanning=false;this.partial=this.w.partial;this.breadcrumbs();this.actions();this.cards();this.say(this.partial);return;
    }
    if(this.deep){this.status.title='';this.deep=null;this.partial='';this.page=0;this.selected.clear();this.focus=this.anchor=null;this.draw();return;}
    if(this.busy || this.loading || this.bad)return;
    this.selected.clear();this.focus=this.anchor=null;this.preview();this.scanning=true;this.page=0;this.deep=[...this.listing.files];
    const seq=++this.serial,queue=[...this.listing.dirs],seen=new Set(queue);
    const current=()=>this.serial===seq && this.live;
    let count=0,skips=0,last=0,offset=0,yielded=performance.now();
    const missed=[];this.status.title='';this.grid.scrollTop=0;
    this.breadcrumbs();this.actions();this.cards();
    if(!this.skipDisk){
      let cached;
      try{cached=await stored(this.key,this.dir);}catch{}
      if(!current())return;
      if(cached){
        this.deep=cached.files;this.scanning=false;this.breadcrumbs();this.actions();this.cards();
        this.say(this.w.cached+' '+new Date(cached.time).toLocaleString()+' · '+this.w.refresh);return;
      }
    }
    const visit=async dir=>{
      try{
        const data=this.index.get(dir) ?? await read(dir);
        if(!current())return;
        this.index.set(dir,data);
        for(const file of data.files)this.deep.push(file);
        for(const child of data.dirs)if(!seen.has(child)){
          seen.add(child);queue.push(child);
        }
      }catch{
        if(!current())return;
        skips++;if(missed.length<20)missed.push(dir);
        this.status.title=missed.join('\n');
      }
      count++;
    };
    // Small batches limit load on remote servers. Stop scheduling when cancelled.
    while(offset<queue.length && current()){
      const batch=queue.slice(offset,offset+4);offset+=batch.length;
      await Promise.all(batch.map(visit));
      if(!current())return;
      if(Date.now()-last>450){
        this.say(this.w.folders+' '+count+' / '+queue.length+' · '+this.deep.length+' '+this.w.files);
        if(!this.endDrag && !this.grid.querySelector('video'))this.cards();
        last=Date.now();
      }
      if(performance.now()-yielded>16){await wait(0);yielded=performance.now();}
    }
    if(!current())return;
    this.scanning=false;
    this.partial=skips?this.w.partial+' · '+skips+' '+this.w.skipped:'';
    this.breadcrumbs();this.actions();this.cards();this.say(this.partial||this.w.status);
    if(!skips){
      this.skipDisk=false;
      try{await persist(this.key,this.dir,this.deep);if(current())this.say(this.w.indexed);}
      catch{if(current())this.say(this.w.noIndex);}
    }
  }
  local(mode,group=null){
    if(this.busy)return;
    this.reset();this.mode=mode;this.group=group;this.draw();
  }
  groupName(old=''){
    const name=prompt(this.w.name,old)?.trim();
    if(!name||name===old)return;
    if(name.length>48||this.p.groups.some(g=>g.name===name)){this.say(this.w.invalid);return;}
    return name;
  }
  sidebar(){
    const w=this.w,s=this.side;s.replaceChildren();
    const entry=(label,i,action,active=false)=>{
      const b=btn(label,i,action);if(active)b.classList.add('on');s.append(b);return b;
    };
    s.append(node('h4','',w.library));
    entry('Data','hard-drive',()=>this.go(''),this.mode==='dir');
    entry(w.modules,'cubes',()=>this.go('modules'),this.mode==='dir'&&this.dir==='modules');
    entry(w.favorites,'star',()=>this.local('stars'),this.mode==='stars');
    entry(w.history,'clock-rotate-left',()=>history(this));
    entry(w.recent,'clock',()=>this.local('recent'),this.mode==='recent');
    if(this.p.pins.length)s.append(node('h4','',w.bookmarks));
    for(const path of this.p.pins)entry(base(path),'folder',()=>this.go(path),this.mode==='dir'&&this.dir===path).title=path;
    s.append(node('h4','',w.collections));
    for(const g of this.p.groups)entry(g.name,'layer-group',()=>this.local('group',g),this.mode==='group'&&this.group===g);
    entry(w.create,'plus',()=>{
      if(this.busy)return;
      const name=this.groupName();if(!name)return;
      const g={name,paths:[]};this.p.groups.push(g);save(this.p);this.sidebar();this.preview();
    });
  }
  breadcrumbs(){
    const w=this.w,c=this.crumb;c.replaceChildren();
    this.input.placeholder=this.deep?w.fileSearch:this.dir==='modules'&&this.mode==='dir'?w.moduleSearch:w.search;
    if(this.mode!=='dir'){
      c.append(node('b','',this.mode==='group'?this.group.name:this.mode==='stars'?w.favorites:w.recent));
      if(this.mode==='group')c.append(btn(w.rename,'pen',()=>{
        const name=this.groupName(this.group.name);if(name){this.group.name=name;save(this.p);this.draw();}
      },true),btn(w.delete,'trash',()=>{
        if(!confirm(w.forget))return;
        this.p.groups=this.p.groups.filter(g=>g!==this.group);save(this.p);this.go(this.dir);
      },true));
      return;
    }
    if(this.dir)c.append(btn(w.up,'arrow-up',()=>this.go(parent(this.dir)),true));
    const trail=node('div','dltrail');
    trail.append(btn('Data',null,()=>this.go('')));
    let parts=[];
    for(const part of this.dir.split('/').filter(Boolean)){
      parts.push(part);const target=parts.join('/');
      trail.append(icon('angle-right'),btn(part,null,()=>this.go(target)));
    }
    c.append(trail);
    trail.scrollLeft=trail.scrollWidth;
    if(this.dir){
      const pin=btn(w.pin,'bookmark',()=>{this.p.pins=toggle(this.p.pins,this.dir);save(this.p);this.sidebar();this.breadcrumbs();},true);
      pin.classList.toggle('on',this.p.pins.includes(this.dir));c.append(pin);
    }
    c.append(btn(w.refresh,'rotate-right',async()=>{
      if(this.busy)return;
      const deep=!!this.deep,q=this.query,dir=this.dir;
      this.clearIndex();
      const seq=this.serial+1;
      await this.go(dir);
      if(!this.live||seq!==this.serial||this.bad)return;
      this.input.value=this.query=q;
      if(deep)await this.scan();else this.cards();
    },true));
    const scan=btn(this.scanning?w.cancel:this.deep?w.exitScan:w.scan,this.scanning?'stop':'folder-tree',()=>this.scan());
    scan.classList.toggle('on',!!this.deep);scan.disabled=this.bad||this.loading||this.busy;c.append(scan);
  }
  actions(){
    const w=this.w,o=this.ops;o.replaceChildren();
    this.lock.replaceChildren(icon(this.write?'lock-open':'lock'),node('span','',this.write?w.write:w.read));
    this.lock.title=this.write?w.write:w.read;this.lock.setAttribute('aria-label',this.lock.title);
    this.lock.classList.toggle('on',!!this.write);
    if(!this.enabled()){o.append(node('small','',w.noWrites));return;}
    const valid=this.mode==='dir' && writable(this.dir) && !this.bad && !this.loading && !this.busy && !this.scanning;
    if(valid){
      o.append(btn(w.newfolder,'folder-plus',()=>this.newDir()));
      if(this.dir)o.append(btn(w.upload,'upload',()=>this.chooseFiles()));
      else o.append(node('small','',w.rootHint));
    }else if(this.mode==='dir')o.append(node('small','',this.busy?w.busy:this.scanning?w.loading:w.protected));
    if(this.selected.size && !this.busy)o.append(btn(w.copy,'copy',()=>{
      if(this.selected.size>20){this.say(w.max);return;}
      this.queue=[...this.selected];this.actions();this.say(w.copyhint);
    }));
    if(this.queue.length){
      const paste=btn(w.paste+' ('+this.queue.length+')','paste',()=>this.transfer([...this.queue]));
      paste.disabled=!valid||!this.dir;
      o.append(paste,btn(w.clear,'xmark',()=>{this.queue=[];this.actions();},true));
    }
  }
  cards(){
    const w=this.w,q=this.query.trim().toLowerCase();
    const data=this.mode==='dir'?this.deep||this.listing.files:this.mode==='group'?this.group.paths:this.p[this.mode];
    const sort=(a,b)=>this.collator.compare(a.slice(a.lastIndexOf('/')+1),b.slice(b.lastIndexOf('/')+1));
    const files=data.filter(p=>(!q||p.slice(p.lastIndexOf('/')+1).toLowerCase().includes(q)) && (this.filter==='all'||kind(p)===this.filter||
      (this.filter==='animated'&&(kind(p)==='video'||ext(p)==='gif'))));
    if(!this.scanning && (this.mode!=='recent'||this.order!=='az'))files.sort((a,b)=>this.order==='za'?sort(b,a):this.order==='format'?ext(a).localeCompare(ext(b))||sort(a,b):sort(a,b));
    const dirs=this.deep?[]:this.listing.dirs.filter(p=>!q || (base(p)+' '+(this.names.get(p)||'')).toLowerCase().includes(q)).sort(sort);
    const pages=Math.max(1,Math.ceil(files.length/PAGE));
    this.page=Math.min(this.page,pages-1);
    const shownDirs=this.page===0?dirs:[];
    const items=[...shownDirs,...files.slice(this.page*PAGE,(this.page+1)*PAGE)];
    const g=this.grid;this.stopMedia(g);g.replaceChildren();g.classList.toggle('rows',!!this.rows);
    if(!items.length)g.append(node('p','dlempty',this.loading||this.scanning?w.loading:this.bad?w.browse:w.empty));
    for(let i=0;i<items.length;i++){
      const path=items[i],folder=i<shownDirs.length,type=folder?'folder':kind(path);
      const b=node('button','dlcard '+type);b.type='button';b.title=path;
      const title=folder && this.names.get(path);
      if(title)b.title=title+' — '+path;
      const thumb=node('div','dlthumb');
      thumb.append(icon(({folder:'folder',image:'image',audio:'music',video:'film'})[type]));
      if(type==='image'){
        const img=node('img');img.draggable=false;img.loading='lazy';img.alt='';img.onerror=()=>img.remove();img.src=url(path);thumb.append(img);
      }
      if(type==='video'){
        let timer,video;
        b.onmouseenter=()=>{timer=setTimeout(()=>{
          if(!b.isConnected||!this.live)return;
          this.stopMedia(g);g.querySelectorAll('video').forEach(v=>v.remove());
          video=node('video');video.muted=true;video.loop=true;video.playsInline=true;video.src=url(path);thumb.append(video);
          video.play().catch(()=>{});
        },260);};
        b.onmouseleave=()=>{clearTimeout(timer);this.stopMedia(thumb);video?.remove();};
      }
      b.append(thumb,node('span','dlname',title?title+' · '+base(path):base(path)));
      if(!folder){
        b.append(node('small','dlext',ext(path).toUpperCase()));
        if(this.p.stars.includes(path))b.append(icon('star'));
        b.dataset.path=path;attachTile(this,b,path);
      }
      b.onclick=e=>{
        if(this.busy)return;
        if(folder){this.go(path);return;}
        if(e.shiftKey && this.anchor && files.includes(this.anchor)){
          const a=files.indexOf(this.anchor),c=files.indexOf(path);
          this.selected=new Set(files.slice(Math.min(a,c),Math.max(a,c)+1));
        }else{
          if(e.ctrlKey||e.metaKey)this.selected=new Set(toggle([...this.selected],path));
          else this.selected=new Set([path]);
          this.anchor=path;
        }
        this.focus=this.selected.has(path)?path:[...this.selected].at(-1);
        this.p.recent=[path,...this.p.recent.filter(x=>x!==path)].slice(0,40);save(this.p);
        this.mark();this.preview();this.actions();
      };
      g.append(b);
    }
    this.mark();this.pages.replaceChildren();
    const prev=btn(w.prev,'angle-left',()=>{this.page--;this.cards();g.scrollTop=0;},true);
    const next=btn(w.next,'angle-right',()=>{this.page++;this.cards();g.scrollTop=0;},true);
    prev.disabled=!this.page;next.disabled=this.page>=pages-1;
    this.pages.append(node('span','',(dirs.length?dirs.length+' '+w.folders+' · ':'')+files.length+' '+w.files+(this.partial?' · '+w.partial:'')));
    if(pages>1)this.pages.append(prev,node('span','',w.page+' '+(this.page+1)+' / '+pages),next);
  }
  mark(){
    for(const b of this.grid.querySelectorAll('[data-path]')){
      const active=this.selected.has(b.dataset.path);
      b.classList.toggle('on',active);b.setAttribute('aria-pressed',String(active));
    }
  }
  preview(){
    const w=this.w,d=this.detail,p=this.focus;
    this.stopMedia(d);d.replaceChildren(node('h4','',w.preview));
    if(!p){d.append(icon('photo-film'),node('p','',w.choose));return;}
    const type=kind(p),stage=node('div','dlstage'),info=node('small','',ext(p).toUpperCase());
    const m=node(type==='image'?'img':type);m.draggable=false;
    stage.append(m);
    if(type==='image')attachTile(this,stage,p);
    const attrs=node('div','dlattrs');attrs.append(info);
    if(type==='image'){
      m.alt=base(p);m.onload=()=>info.textContent+=' · '+m.naturalWidth+' × '+m.naturalHeight;
    }else{
      m.controls=true;m.preload='metadata';m.volume=.35;m.loop=false;
      m.onloadedmetadata=()=>{
        if(m.videoWidth)info.textContent+=' · '+m.videoWidth+' × '+m.videoHeight;
        if(Number.isFinite(m.duration))info.textContent+=' · '+Math.round(m.duration)+' s';
      };
      const loop=btn(w.loop,'repeat',e=>{m.loop=!m.loop;e.currentTarget.classList.toggle('on',m.loop);},true);attrs.append(loop);
    }
    m.onerror=()=>stage.replaceChildren(node('small','',w.failed));
    m.src=url(p);
    if(type!=='audio')attrs.append(btn(w.background,'circle-half-stroke',()=>stage.classList.toggle('light'),true));
    const path=node('input');path.readOnly=true;path.value=p;path.title=p;path.onclick=()=>path.select();
    const tools=node('div','dlattrs');
    tools.append(btn(w.copyPath,'link',async()=>{
      try{await navigator.clipboard.writeText(p);this.say(w.pathCopied);}
      catch{path.focus();path.select();this.say(w.manual);}
    }),btn(w.download,'download',()=>{
      if(!this.live)return;
      const a=node('a');a.href=url(p);a.download=base(p);a.click();
    },true),btn(w.here,'folder-open',()=>this.go(parent(p)),true));
    if(type!=='audio'){
      const handle=node('div','dldrag',w.dragHint);attachTile(this,handle,p);
      d.append(handle);
    }
    d.append(stage,attrs,node('strong','dlfilename',base(p)),path,tools);
    const items=[...this.selected];
    d.append(node('h4','',items.length+' '+w.selected));
    const star=btn(w.star,'star',()=>{
      this.p.stars=items.every(x=>this.p.stars.includes(x))?this.p.stars.filter(x=>!this.selected.has(x)):[...new Set([...items,...this.p.stars])];
      save(this.p);this.cards();this.preview();
    });
    star.classList.toggle('on',items.every(x=>this.p.stars.includes(x)));d.append(star);
    if(this.p.groups.length){
      d.append(select([['',w.add],...this.p.groups.map((g,i)=>[String(i),g.name])],'',w.add,v=>{
        if(v==='')return;
        const g=this.p.groups[Number(v)];g.paths=[...new Set([...items,...g.paths])];save(this.p);this.preview();this.say(g.name+' · '+g.paths.length+' '+w.files);
      }));
    }else d.append(node('small','',w.rest));
    if(this.mode==='group')d.append(btn(w.remove,'minus',()=>{
      this.group.paths=this.group.paths.filter(x=>!this.selected.has(x));save(this.p);this.local('group',this.group);
    }));
  }
  async newDir(){
    const dir=this.dir,w=this.w;
    const name=prompt(w.newfolder)?.trim();if(!name||this.busy)return;
    if(!confirm(w.confirmFolder+'\nData/'+[dir,name].filter(Boolean).join('/')))return;
    this.busy=true;this.actions();
    try{
      this.clearIndex();await mkdir(dir,name,this.enabled);log(this,'newfolder','',[dir,name].filter(Boolean).join('/'));
      this.busy=false;if(this.live)await this.go(dir);
    }catch(err){this.error(err);}
    finally{this.busy=false;if(this.live)this.actions();}
  }
  chooseFiles(){
    const input=node('input');input.type='file';input.multiple=true;
    input.accept=Object.values(types).flat().map(x=>'.'+x).join(',');
    const dir=this.dir;
    input.onchange=()=>{if(this.live&&dir===this.dir&&this.mode==='dir')this.transfer([...input.files]);};
    input.click();
  }
  async transfer(items){
    if(!this.enabled()||this.busy||!this.dir||this.mode!=='dir'||!writable(this.dir)||!items.length)return;
    if(items.length>20){this.say(this.w.max);return;}
    const dir=this.dir,names=items.map(x=>typeof x==='string'?x:x.name);
    if(!confirm(this.w.confirm+'\nData/'+dir+'\n\n'+names.join('\n')))return;
    this.busy=true;this.actions();this.say(this.w.busy);
    let completed=0,reason='';
    try{
      for(const x of items)if(typeof x!=='string')checkFile(x);
      for(const x of items){
        if(!this.enabled())break;
        const file=typeof x==='string'?await sourceFile(x,this.abort.signal):x;
        this.clearIndex();
        const op=typeof x==='string'?'copy':'upload',src=typeof x==='string'?x:x.name;
        try{const dst=await upload(dir,file,this.enabled);log(this,op,src,dst);}
        catch(err){log(this,op,src,dir,'uncertain');throw err;}
        completed++;
        if(typeof x==='string')this.queue.shift();
        this.say(this.w.done+' '+completed+'/'+items.length);
      }
    }catch(err){reason=Object.hasOwn(this.w,err.message)?this.w[err.message]:this.w.unconfirmed;}
    finally{
      this.busy=false;
      if(this.live){
        await this.go(dir);
        if(this.live)this.say(this.w.done+' '+completed+'/'+items.length+' '+reason);
      }
    }
  }
}

class DueLumiManager extends foundry.applications.api.ApplicationV2 {
  static DEFAULT_OPTIONS={
    id:ID,classes:['dlfileapp'],position:{width:1080,height:690},
    window:{title:'Due Lumi · File Manager',icon:'fa-solid fa-folder-open',resizable:true,minimizable:true}
  };
  async _renderHTML(){return node('div','dlfm');}
  _replaceHTML(result,content){
    if(this.view?.live && this.view.root.isConnected){content.replaceChildren(this.view.root);return;}
    this.view?.close();content.replaceChildren(result);
    if(access())this.view=new BrowserView(result);
  }
  _onClose(options){this.view?.close();this.view=null;super._onClose(options);}
}
function openManager(){
  if(!access())return;
  app??=new DueLumiManager();
  if(app.rendered){app.maximize();app.bringToFront();}
  else app.render({force:true,position:{width:Math.min(1080,innerWidth-24),height:Math.min(690,innerHeight-30)}});
}
function place(){
  if(!launcher)return;
  const p=preferences().pos || {x:Math.max(14,innerWidth-400),y:Math.max(25,innerHeight-165)};
  launcher.style.left=Math.max(0,Math.min(p.x,innerWidth-launcher.offsetWidth))+'px';
  launcher.style.top=Math.max(0,Math.min(p.y,innerHeight-launcher.offsetHeight))+'px';
}
function sync(){
  launcher?.remove();launcher=null;
  if(!access()){app?.close();return;}
  if(!game.settings.get(ID,'launcher'))return;
  const b=launcher=node('button');b.type='button';b.id='dlfile-launch';
  b.title=words[preferences().lang].open;b.setAttribute('aria-label',b.title);
  b.append(logo(),icon('folder-open'));document.body.append(b);place();
  let start,dragged=false,rc=0;
  b.onpointerdown=e=>{
    if(e.button!==0)return;
    start={x:e.clientX-b.offsetLeft,y:e.clientY-b.offsetTop,ox:e.clientX,oy:e.clientY};
    dragged=false;b.setPointerCapture(e.pointerId);
  };
  b.onpointermove=e=>{
    if(!start||Math.hypot(start.ox-e.clientX,start.oy-e.clientY)<5)return;
    dragged=true;b.style.left=e.clientX-start.x+'px';b.style.top=e.clientY-start.y+'px';
  };
  b.onpointerup=()=>{
    if(start&&dragged){
      const p=preferences();p.pos={x:b.offsetLeft,y:b.offsetTop};save(p);if(app?.view)app.view.p.pos=p.pos;place();
    }
    start=null;
  };
  b.onpointercancel=()=>{start=null;place();};
  b.onclick=e=>{if(!dragged||!e.detail)openManager();dragged=false;};
  b.oncontextmenu=e=>{
    e.preventDefault();
    if(Date.now()-rc<650){const p=preferences();delete p.pos;save(p);if(app?.view)delete app.view.p.pos;place();}
    rc=Date.now();
  };
}
Hooks.once('init',()=>{
  game.settings.register(ID,'launcher',{name:'DLFM.launcher',hint:'DLFM.launchHint',type:Boolean,scope:'client',default:true,config:true,restricted:true,onChange:()=>{if(game.ready)sync();}});
  game.keybindings.register(ID,'open',{name:'DLFM.open',restricted:true,editable:[],onDown:()=>{
    if(!access())return false;
    openManager();return true;
  }});
});
Hooks.once('ready',()=>{
  sync();window.addEventListener('resize',place);
  Hooks.on('updateUser',u=>{if(u.id===game.user.id)sync();});
});
