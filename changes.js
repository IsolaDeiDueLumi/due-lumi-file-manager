function el(tag,text){
  const n=document.createElement(tag);if(text)n.textContent=text;return n;
}
function action(text,fn){
  const n=el('button',text);n.type='button';n.onclick=fn;return n;
}
function panel(v,title){
  v.panel?.close();
  const d=v.panel=el('dialog');d.className='dlfile-panel';
  d.append(el('h3',title),action(v.w.closePanel,()=>d.close()));
  d.onclose=()=>d.remove();document.body.append(d);d.showModal();return d;
}
function rows(v){
  try{const a=JSON.parse(localStorage.getItem(v.key+':changes'));return Array.isArray(a)?a:[];}catch{return [];}
}
export function log(v,op,src,dst,state='recorded'){
  const entry={op,src,dst,state,time:new Date().toISOString()};
  try{localStorage.setItem(v.key+':changes',JSON.stringify([entry,...rows(v)].slice(0,200)));}
  catch{ui.notifications.warn(v.w.storage);}
}
export function history(v){
  if(!v.live||v.busy)return;
  const w=v.w,d=panel(v,w.history),all=rows(v).filter(i=>['upload','copy','newfolder'].includes(i?.op)&&['recorded','uncertain'].includes(i.state));
  d.append(el('p',w.historyInfo));
  const filter=el('input');filter.placeholder=w.search;d.append(filter);
  const list=el('section');d.append(list);
  filter.oninput=()=>{
    list.replaceChildren();
    for(const i of all){
      if(!(i.src+' '+i.dst).toLowerCase().includes(filter.value.toLowerCase()))continue;
      const row=el('article');
      row.append(el('b',new Date(i.time).toLocaleString()+' · '+w[i.op]),el('small',w[i.state]),el('div',i.src),el('div','→ '+i.dst));
      list.append(row);
    }
    if(!list.childElementCount)list.append(el('p',w.nothing));
  };filter.oninput();
}
