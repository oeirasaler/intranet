/* Assistente de sugestões v2.5 — Koha 24.05 */
(function(){
'use strict';
if(location.pathname !== '/cgi-bin/koha/suggestion/suggestion.pl') return;
const BNP_PATH='/cgi-bin/koha/cataloguing/z3950_search.pl';
const WORKER='https://kore-metadata.oeiras-a-ler.workers.dev';
const norm=x=>String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
function isbn(x){return String(x??'').replace(/^ISBN(?:-1[03])?\s*:?\s*/i,'').replace(/[\s-]/g,'').toUpperCase()}function valid(x){x=isbn(x);if(/^(978|979)\d{10}$/.test(x))return [...x].reduce((s,c,i)=>s+ +c*(i%2?3:1),0)%10===0;if(/^\d{9}[\dX]$/.test(x))return [...x].reduce((s,c,i)=>s+(c==='X'?10:+c)*(10-i),0)%11===0;return false}function variants(x){x=isbn(x);if(!valid(x))return [];if(x.length===10){const b='978'+x.slice(0,9);return [b+((10-[...b].reduce((s,c,i)=>s+ +c*(i%2?3:1),0)%10)%10),x]}if(x.startsWith('978')){const b=x.slice(3,12),c=(11-[...b].reduce((s,d,i)=>s+ +d*(10-i),0)%11)%11;return [x,b+(c===10?'X':c)]}return [x]}
function tokens(x){return (String(x??'').match(/(?:97[89](?:[ -]*\d){10}|\d(?:[ -]*\d){8}[ -]*[\dX])/gi)||[]).map(isbn).filter(valid)}
async function bnpHTML(url,options={}){
 const u=new URL(url,location.origin);if(u.origin!==location.origin)throw Error('Endereço Koha inválido');
 const r=await fetch(u,{...options,credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(30000)});
 if(!r.ok)throw Error('HTTP '+r.status);if(new URL(r.url).origin!==location.origin)throw Error('Redirecionamento inesperado');
 return new DOMParser().parseFromString(await r.text(),'text/html');
}
function bnpFields(doc){
 const fields=[];
 for(const row of doc.querySelectorAll('table tr')){
  const cells=Array.from(row.children),tag=cells[0]?.textContent.trim();if(!/^\d{3}$/.test(tag||''))continue;
  const last=cells[cells.length-1],subs=[];
  let code='',value='';const flush=()=>{if(code)subs.push([code,value.trim()]);value=''};
  for(const node of last.childNodes){if(node.nodeType===1&&node.tagName==='STRONG'&&/^_[a-z0-9]$/i.test(node.textContent.trim())){flush();code=node.textContent.trim().slice(1)}else if(code&&node.nodeName!=='BR')value+=node.textContent;}
  flush();fields.push({tag,subs});
 }
 const get=(tags,code)=>fields.filter(f=>tags.includes(f.tag)).flatMap(f=>f.subs.filter(s=>s[0]===code).map(s=>s[1])).filter(Boolean);
 const pub=fields.some(f=>f.tag==='214'&&f.subs.some(s=>s[0]==='c'))?['214']:['210'];
 const names=fields.filter(f=>['700','701','710','711'].includes(f.tag)).map(f=>{const a=f.subs.find(s=>s[0]==='a')?.[1]||'',b=f.subs.find(s=>s[0]==='b')?.[1]||'';return [b,a].filter(Boolean).join(' ')}).filter(Boolean);
 return {title:get(['200'],'a').join(' ; '),subtitle:get(['200'],'e').join(' : '),author:names.join('; ')||get(['200'],'f').join('; '),place:get(pub,'a').join('; '),publisher:get(pub,'c').join('; '),collection:get(['225'],'a').join('; '),year:get(pub,'d').join(' ').match(/\b\d{4}\b/)?.[0]||'',isbns:get(['010'],'a').flatMap(tokens)};
}
function titleMatches(a,b){const x=norm(a),y=norm(b);return !!x&&!!y&&(x===y||similarity(x,y)>=0.85);}
async function searchBNP(ids,d={}){
 if(!ids.length&&(!d.title||!d.author))return [];
 const formDoc=await bnpHTML(BNP_PATH+'?isbn='+encodeURIComponent(ids[0]||''));
 const form=formDoc.querySelector('form[name="f"]'),csrf=form?.querySelector('input[name="csrf_token"]')?.value;
 if(!form||!csrf)throw Error('Formulário Z39.50 indisponível: confirme sessão e permissões de catálogo');
 const servers=Array.from(form.querySelectorAll('input[name="id"]')).map(el=>({id:el.value,name:Array.from(form.querySelectorAll('label')).find(l=>l.htmlFor===el.id)?.textContent.trim()||''}));
 const matches=servers.filter(s=>/\bbnp\b|\bporbase\b|\bbiblioteca nacional\b/.test(norm(s.name)));
 const preferred=matches.filter(s=>norm(s.name)==='catalogo biblioteca nacional');
 const pool=preferred.length?preferred:matches;
 if(pool.length!==1)throw Error(pool.length?'Vários servidores BNP: utilize a pesquisa Z39.50 assistida':'Servidor BNP não encontrado. Alvos disponíveis: '+(servers.map(s=>s.name||'(sem nome)').join(' · ')||'nenhum'));
 const target=pool[0];
 const results=[];
 for(const id of (ids.length?ids:[''])){
  const body=new URLSearchParams({op:'cud-do_search',csrf_token:csrf,id:target.id,isbn:id,...(!id?{title:d.title||'',author:d.author||''}:{}),biblionumber:'0',frameworkcode:''});
  const page=await bnpHTML(BNP_PATH,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body});
  if(page.querySelector('form[name="f"]'))throw Error('Pesquisa recusada ou sessão expirada');
  const alert=page.querySelector('.dialog.alert');if(alert)throw Error(alert.textContent.replace(/\s+/g,' ').trim().slice(0,250));
  const rows=Array.from(page.querySelectorAll('#resultst tbody tr'));
  for(const row of rows.slice(0,8)){
   const cells=row.querySelectorAll('td');if(cells.length<6)continue;
   const link=row.querySelector('a.previewData[data-action="show_marc"], a[href*="showmarc.pl"][href*="importid"]');
   let data={};if(link){try{const preview=new URL(link.getAttribute('href'),location.origin);if(preview.origin===location.origin&&preview.pathname==='/cgi-bin/koha/catalogue/showmarc.pl'&&/^\d+$/.test(preview.searchParams.get('importid')||'')){preview.searchParams.set('viewas','html');data=bnpFields(await bnpHTML(preview));}}catch(e){console.warn('BNP: pré-visualização MARC indisponível',e)}}
   // Require a coherent MARC record; never mix positional table cells with MARC data.
   const found=(data.isbns||[]).flatMap(variants);if(!data.title||!found.length)continue;
   if(ids.length&&!found.some(x=>ids.includes(x)))continue;
   if(d.title && !titleMatches(d.title,data.title))continue;
   if(d.author && (!data.author || similarity(d.author,data.author)<0.65))continue;
   if(!ids.length && (!d.title || !d.author || new Set(found.map(x=>variants(x)[0])).size!==1))continue;
   results.push({source:data.title?'BNP / Z39.50 (UNIMARC)':'BNP / Z39.50 (listagem)',title:data.title,author:data.author||'',year:data.year||'',subtitle:data.subtitle||'',publisher:data.publisher||'',place:data.place||'',collection:data.collection||'',isbn:variants(ids.length?found.find(x=>ids.includes(x)):found[0])[0]});
  }
  if(results.length)break;
 }
 return results;
}


async function wook(d,byISBN,provider="Wook"){
 const u=new URL('/metadata',WORKER);u.searchParams.set('source',provider);
 const id=variants(d.isbn)[0];
 u.searchParams.set(byISBN?'isbn':'q',byISBN?id:[d.title,d.author].filter(Boolean).join(' ').slice(0,160));
 const r=await fetch(u,{credentials:'omit',signal:AbortSignal.timeout(45000)});
 if(!r.ok)throw Error('HTTP '+r.status);const j=await r.json();
 if(!Array.isArray(j.sources))throw Error('Resposta incompatível');
 const w=j.sources.find(x=>x.source===provider);if(!w)throw Error('Fonte indisponível');
 if(byISBN){if(w.status==='ok'&&w.data?.title&&variants(w.data.isbn).includes(id))return [{...w.data,source:provider.toUpperCase(),isbn:id}];if(w.status==='ok')throw Error('ISBN não confirmado');}
 else if(Array.isArray(w.candidates)&&w.candidates.length)return w.candidates.filter(x=>x.title&&valid(x.isbn)).map(x=>({...x,source:provider.toUpperCase(),isbn:variants(x.isbn)[0]}));
 if(/error|blocked|timeout|fail/i.test(w.status||''))throw Error(w.message||w.status);
 return [];
}
async function bibnac(d,exact){
 const u=new URL('/metadata',WORKER);u.searchParams.set('source','BNP');const id=variants(d.isbn)[0];u.searchParams.set(exact?'isbn':'q',exact?id:[d.title,d.author].filter(Boolean).join(' ').slice(0,160));
 const r=await fetch(u,{credentials:'omit',signal:AbortSignal.timeout(25000)});if(!r.ok)throw Error('HTTP '+r.status);const j=await r.json();const b=j.sources?.find(x=>x.source==='BNP');if(!b)throw Error('Worker sem suporte para Bibliografia Nacional');if(b.status==='error')throw Error(b.message||b.status);
 return (b.candidates||[]).filter(x=>x.title&&valid(x.isbn)&&(exact?variants(x.isbn).includes(id):(!d.title||titleMatches(d.title,x.title))&&(!d.author||similarity(d.author,x.author)>=0.65))).map(x=>({...x,isbn:variants(x.isbn)[0],source:'Bibliografia Nacional'}));
}
const cache=new Map();
async function json(url){const key=String(url);if(cache.has(key))return cache.get(key);const r=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(15000)});if(!r.ok)throw Error('HTTP '+r.status);const j=await r.json();if(cache.size>=80)cache.delete(cache.keys().next().value);cache.set(key,j);return j;}
const yearOf=x=>String(x||'').match(/\b\d{4}\b/)?.[0]||'';
const first=x=>Array.isArray(x)?x[0]||'':x||'';
async function openlibrary(d,exact){const u=new URL('https://openlibrary.org/search.json');u.searchParams.set('q',exact?'isbn:'+variants(d.isbn)[0]:[d.title,d.author].filter(Boolean).join(' '));u.searchParams.set('fields','key,title,author_name,editions,editions.key,editions.title,editions.isbn,editions.publisher,editions.publish_date,editions.language,editions.cover_i');u.searchParams.set('limit','12');const j=await json(u);return (j.docs||[]).flatMap(w=>(w.editions?.docs||[]).flatMap(e=>{const ids=(e.isbn||[]).filter(valid);if(!ids.length||!e.title)return [];const id=variants(ids[0])[0];if(exact&&!variants(d.isbn).includes(id))return [];return [{isbn:id,title:e.title,author:(w.author_name||[]).join('; '),publisher:first(e.publisher),year:yearOf(first(e.publish_date)),language:first(e.language),image:e.cover_i?'https://covers.openlibrary.org/b/id/'+e.cover_i+'-M.jpg?default=false':'',source:'Open Library',url:e.key?.startsWith('/books/')?'https://openlibrary.org'+e.key:''}];}));}
function similarity(a,b){const x=new Set(norm(a).split(' ').filter(Boolean)),y=new Set(norm(b).split(' ').filter(Boolean));return x.size&&y.size?2*[...x].filter(k=>y.has(k)).length/(x.size+y.size):0;}
function language(r){const l=norm(r.language);if(['pt','por','pt br','pt pt'].includes(l))return 'pt';if(l)return 'other';if(/^978(?:972|989|975)/.test(r.isbn))return 'pt?';return '?';}
function relevance(d,r){if(valid(d.isbn)&&variants(d.isbn).includes(r.isbn))return 100;let sum=0,total=0;for(const [k,w] of [['title',40],['author',25],['publisher',15],['year',10]]){if(!d[k])continue;total+=w;let a=similarity(d[k],r[k]);if(k==='publisher'&&norm(r[k])&&norm(d[k]).includes(norm(r[k])))a=1;sum+=a*w;}total+=10;sum+=language(r)==='pt'?10:language(r)==='pt?'?7:language(r)==='?'?3:0;return Math.round(100*sum/total);}
function priority(r){return r.source==='WOOK'?0:r.source==='Bibliografia Nacional'?1:r.source.startsWith('BNP')?2:3;}
function consolidate(rows,d){const map=new Map();for(const r of rows.sort((a,b)=>priority(a)-priority(b))){const id=variants(r.isbn)[0];if(!id)continue;let e=map.get(id);if(!e){e={...r,isbn:id,sources:[],conflicts:[],images:[]};map.set(id,e);}if(e.title&&r.title&&!titleMatches(e.title,r.title))continue;if(e.author&&r.author&&similarity(e.author,r.author)<0.65)continue;if(!e.sources.includes(r.source))e.sources.push(r.source);if(r.image&&!e.images.includes(r.image))e.images.push(r.image);if(r.source==='Bibliografia Nacional'&&r.image)e.image=r.image;for(const k of ['title','author','year','publisher','place','collection','language','image','url']){if(!e[k]&&r[k])e[k]=r[k];else if(['title','author','year','publisher','place','collection'].includes(k)&&r[k]&&norm(e[k])!==norm(r[k]))e.conflicts.push({field:k,value:r[k],source:r.source});}}return [...map.values()].map(r=>({...r,source:r.sources.join(' / '),score:relevance(d,r)})).sort((a,b)=>b.score-a.score||String(b.year||'').localeCompare(String(a.year||'')));}
function init(){
 // Ativar apenas no formulário nativo de edição de uma sugestão existente.
 const editForm=document.querySelector('form#add_edit');
 const suggestionId=editForm?.querySelector('input[type="hidden"][name="suggestionid"]')?.value.trim();
 if(!editForm||!/^\d+$/.test(suggestionId||'')||Number(suggestionId)<=0)return;
 const title=editForm.querySelector('input#title[name="title"]');if(!title||title.form!==editForm||document.getElementById('as-panel'))return;
 const form=title.form, fs=title.closest('fieldset');if(!fs)return;
 const defs={title:['Título','title'],author:['Autor','author'],year:['Data dos direitos de autor','copyrightdate'],isbn:['ISBN','isbn'],publisher:['Editor','publishercode'],place:['Local de publicação','place'],collection:['Título da coleção','collectiontitle']};
 const fields={};for(const [k,[label,name]] of Object.entries(defs)){const el=form.elements.namedItem(name);if(el instanceof HTMLInputElement||el instanceof HTMLTextAreaElement)fields[k]=el;}
 const read=()=>Object.fromEntries(Object.entries(fields).map(([k,e])=>[k,e.value.trim()]));
 const set=(k,v)=>{fields[k].value=v;fields[k].dispatchEvent(new Event('input',{bubbles:true}));fields[k].dispatchEvent(new Event('change',{bubbles:true}));};
 const original=Object.fromEntries(Object.entries(fields).map(([k,e])=>[k,e.value]));
 const style=document.createElement('style');style.textContent=`#as-layout{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:24px;align-items:start} #as-layout>fieldset{min-width:0;margin:0} #as-layout>fieldset input:not([type=checkbox]):not([type=radio]),#as-layout>fieldset textarea{max-width:100%;box-sizing:border-box} #as-panel{min-width:0;padding:20px;border:1px solid #d5dce2;border-radius:8px;background:#fff;color:#344454;font-size:13px} #as-panel h3{margin:0 0 5px;color:#294b68;font-size:19px} #as-panel p{margin:8px 0} #as-panel .as-actions{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:14px 0} #as-panel button,#as-panel select{font-size:13px} #as-panel .as-result{border-top:1px solid #e1e6ea;padding:12px 0} #as-panel .as-meta{color:#657585;font-size:12px} #as-panel .as-diff{display:grid;grid-template-columns:20px minmax(0,1fr);gap:6px;padding:8px 0;border-bottom:1px solid #edf0f2;font-weight:normal;white-space:normal} #as-panel .as-old{color:#687785;overflow-wrap:anywhere} #as-panel .as-new{color:#23653e;overflow-wrap:anywhere} #as-panel .as-warn{color:#925410} #as-panel .as-ok{color:#23653e} #as-panel{padding:14px} #as-panel .as-editions{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:7px;margin:10px 0} #as-panel .as-edition{display:flex;text-align:left;align-items:center;gap:9px;padding:8px;border:1px solid #d5dce2;border-radius:5px;background:white;color:inherit;min-width:0;white-space:normal} #as-panel .as-edition[aria-pressed=true]{border:2px solid #315575;background:#edf4fa} #as-panel .as-cover{position:relative;flex:0 0 52px;height:76px;background:#edf0f2;display:grid;place-items:center;font-size:10px;color:#657585} #as-panel .as-cover img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:white} #as-panel .as-edition-info{min-width:0;overflow-wrap:anywhere;line-height:1.35} #as-panel .as-edition-info small{display:block;color:#657585} #as-panel .as-compare{width:100%;border-collapse:collapse;table-layout:auto;font-size:12px} #as-panel .as-compare th,#as-panel .as-compare td{padding:6px 5px;text-align:left;vertical-align:top;border-bottom:1px solid #e1e6ea;overflow-wrap:anywhere} #as-panel .as-compare th{background:#f2f5f7} #as-panel .as-compare td:nth-child(2){font-weight:600} #as-panel h4{font-size:14px;margin:12px 0 5px} @media(max-width:1100px){#as-layout{grid-template-columns:1fr}}`;
 document.head.append(style);
 const wrap=document.createElement('div');wrap.id='as-layout';fs.before(wrap);wrap.append(fs);
 const panel=document.createElement('aside');panel.id='as-panel';wrap.append(panel);
 function el(tag,txt,parent,cls){const n=document.createElement(tag);if(txt!=null)n.textContent=txt;if(cls)n.className=cls;if(parent)parent.append(n);return n;}
 function button(txt,parent,fn,primary=false){const n=el('button',txt,parent,'btn '+(primary?'btn-primary':'btn-default'));n.type='button';n.addEventListener('click',fn);return n;}
 el('h3','Assistente de sugestões',panel);el('p','Validação e recuperação de metadados bibliográficos.',panel,'as-meta');
 const validation=el('p','',panel), actions=el('div',null,panel,'as-actions');
 const select=el('select',null,actions,'form-control');select.setAttribute('aria-label','Fonte de pesquisa');select.style.width='auto';for(const [v,t] of [['auto','Automático'],['wook','WOOK'],['bibnac','Bibliografia Nacional'],['bnp','Catálogo BNP / Z39.50'],['ol','Open Library']]){const o=el('option',t,select);o.value=v;}
 const search=button('Recuperar metadados',actions,()=>run(false),true);
 button('Pesquisar outras edições',actions,()=>run(true));
 const status=el('p','',panel,'as-meta');status.setAttribute('role','status');status.setAttribute('aria-live','polite');
 const results=el('div',null,panel);let busy=false,version=0,applying=false;
 function validate(){const d=read();validation.textContent=d.isbn?(valid(d.isbn)?'ISBN válido.':'ISBN inválido. Será utilizada a pesquisa por texto.'):'ISBN não preenchido.';validation.className=valid(d.isbn)?'as-ok':'as-warn';}
 function changed(){validate();if(!applying){version++;results.replaceChildren();if(!busy)status.textContent='Dados alterados. Pode pesquisar novamente.';}}
 Object.values(fields).forEach(e=>e.addEventListener('input',changed));select.addEventListener('change',changed);validate();
 const reset=button('Repor dados originais',panel,()=>{applying=true;for(const [k,v] of Object.entries(original))set(k,v);applying=false;version++;results.replaceChildren();status.textContent='Dados originais repostos. Ainda não foram gravados.';validate();});
 function sameText(a,b){return !!norm(a)&&norm(a)===norm(b);}
 function authorMatch(a,b){return sameText(a,b)|| (!!norm(a)&&norm(a).split(' ').sort().join(' ')===norm(b).split(' ').sort().join(' '));}
 function render(rows,d,notes){
 results.replaceChildren();if(!rows.length){status.textContent='Sem correspondências confirmadas. '+notes.join(' · ');return;}
 const all=consolidate(rows,d);const preferred=all.filter(r=>language(r)!=='other');rows=(preferred.length?preferred:all).slice(0,20);status.textContent=all.length+' edição(ões). '+notes.join(' · ');
 const toggle=button('Ver todas as edições ('+all.length+')',results,()=>{list.replaceChildren();detail.replaceChildren();cards.length=0;rows=all.slice(0,30);draw();toggle.remove();});if(rows.length===all.length)toggle.remove();
 const list=el('div',null,results,'as-editions'), detail=el('div',null,results);const cards=[];
 function choose(row,index){cards.forEach((c,i)=>c.setAttribute('aria-pressed',String(i===index)));detail.replaceChildren();
 if(row.conflicts.length){const c=el('details',null,detail);el('summary','Divergências entre fontes ('+row.conflicts.length+')',c);for(const x of row.conflicts)el('div',defs[x.field]?.[0]+': '+x.value+' · '+x.source,c,'as-meta');}
 const local=new URL('/cgi-bin/koha/catalogue/search.pl',location.origin);local.searchParams.set('idx','nb');local.searchParams.set('q',row.isbn);const link=el('a','Verificar edição no catálogo RBMO',detail);link.href=local.href;link.target='_blank';link.rel='noopener';try{const u=new URL(row.url);if(u.protocol==='https:'){const a=el('a',' · Consultar fonte',detail);a.href=u.href;a.target='_blank';a.rel='noopener noreferrer';}}catch(e){}
 if(d.title&&!sameText(d.title,row.title))el('p','Confirme o título e a edição antes de aplicar.',detail,'as-warn');
 const diffs=Object.keys(fields).filter(k=>row[k]!=null&&String(row[k]).trim()&&String(row[k]).trim()!==d[k]);
 if(!diffs.length){el('p','Sem alterações necessárias.',detail,'as-ok');return;}
 el('h4','Campos a atualizar',detail);const table=el('table',null,detail,'as-compare');const head=el('tr',null,el('thead',null,table));for(const t of ['','Campo','Atual','Proposto'])el('th',t,head);const body=el('tbody',null,table),checks=[];
 for(const k of diffs){const tr=el('tr',null,body);const cb=el('input',null,el('td',null,tr));cb.type='checkbox';cb.setAttribute('aria-label','Aplicar '+defs[k][0]);cb.checked=!d[k]||sameText(d[k],row[k])||(k==='author'&&authorMatch(d[k],row[k]));el('td',k==='year'?'Data':k==='place'?'Local':k==='collection'?'Coleção':defs[k][0],tr);el('td',d[k]||'—',tr,'as-old');el('td',String(row[k]),tr,'as-new');checks.push([k,cb]);}
 const bar=el('div',null,detail,'as-actions');let apply;const refresh=()=>{const n=checks.filter(([,c])=>c.checked).length;apply.textContent='Aplicar ('+n+')';apply.disabled=!n;};
 button('Todos',bar,()=>{checks.forEach(([,c])=>c.checked=true);refresh()});button('Só vazios',bar,()=>{checks.forEach(([k,c])=>c.checked=!d[k]);refresh()});button('Nenhum',bar,()=>{checks.forEach(([,c])=>c.checked=false);refresh()});
 apply=button('Aplicar',bar,()=>{const picked=checks.filter(([,c])=>c.checked);if(!picked.length)return;if(Object.keys(d).some(k=>read()[k]!==d[k])){changed();return;}applying=true;for(const [k] of picked)set(k,String(row[k]).trim());applying=false;results.replaceChildren();status.textContent=picked.length+' campo(s) atualizado(s). Grave a sugestão no Koha.';validate();},true);checks.forEach(([,c])=>c.addEventListener('change',refresh));refresh();
 }
 function draw(){rows.forEach((row,i)=>{const card=el('button',null,list,'as-edition');card.type='button';card.setAttribute('aria-pressed','false');cards.push(card);const cover=el('div','Sem capa',card,'as-cover');let url='';try{const u=new URL(String(row.image||'').replace(/^http:/,'https:'));if(u.protocol==='https:')url=u.href;}catch(e){}const fallback=valid(row.isbn)?'https://covers.openlibrary.org/b/isbn/'+encodeURIComponent(variants(row.isbn)[0])+'-M.jpg?default=false':'';if(url||fallback){const img=el('img',null,cover);img.alt='';img.loading='lazy';img.referrerPolicy='no-referrer';img.onerror=()=>{if(fallback&&img.src!==fallback){img.src=fallback;}else img.remove();};img.src=url||fallback;}
 const info=el('div',null,card,'as-edition-info');el('strong',row.title,info);el('div',row.author||'',info);el('div',[row.publisher,row.year].filter(Boolean).join(' · '),info);el('small',row.isbn||'',info);el('small',row.source,info);el('small',(row.score===100&&valid(d.isbn)&&variants(d.isbn).includes(row.isbn)?'ISBN coincidente':i===0?'Melhor correspondência · '+row.score+'%':'Correspondência · '+row.score+'%'),info);card.addEventListener('click',()=>choose(row,i));});
 if(rows.length===1)choose(rows[0],0);else el('p','Selecione uma edição para comparar os campos.',detail,'as-meta');} draw();
 }
 async function run(other=false){if(busy)return;const d=read(),ticket=++version,mode=select.value;results.replaceChildren();if(!valid(d.isbn)&&!d.title&&!d.author){status.textContent='Introduza um ISBN, título ou autor.';return;}busy=true;search.disabled=true;select.disabled=true;reset.disabled=true;let rows=[],notes=[];
 const attempt=async(label,fn)=>{status.textContent='A pesquisar '+label+'…';try{return await fn();}catch(e){notes.push(label+': '+e.message);return [];}};
 try{
 const exact=!other&&valid(d.isbn),hasText=!!(d.title||d.author);const sources=[['bibnac','Bibliografia Nacional',()=>bibnac(d,exact)],['bnp','Catálogo BNP',()=>searchBNP(exact?variants(d.isbn):[],d)],['wook','WOOK',()=>wook(d,exact)],['ol','Open Library',()=>openlibrary(d,exact)]];const active=sources.filter(([key])=>mode===key||(mode==='auto'&&key!=='bnp'));status.textContent='A consultar '+active.map(x=>x[1]).join(', ')+'…';const batches=await Promise.all(active.map(async ([key,label,fn])=>{if(!exact&&!hasText)return [];try{return await fn();}catch(e){notes.push(label+': '+e.message);return [];}}));rows=batches.flat();if(exact&&!rows.length&&hasText&&mode==='auto'){status.textContent='ISBN sem resultados. A pesquisar por título e autor…';rows=(await Promise.allSettled([wook(d,false),bibnac(d,false),openlibrary(d,false)])).flatMap(x=>x.status==='fulfilled'?x.value:[]);}
 if(ticket===version)render(rows,d,notes);else status.textContent='Os dados mudaram durante a pesquisa. Pesquise novamente.';
 }finally{busy=false;search.disabled=false;select.disabled=false;reset.disabled=false;}
 }
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
