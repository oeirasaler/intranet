;(()=>{
'use strict'
function start(){
const D=document, all=(q,r=D)=>Array.from(r.querySelectorAll(q)), one=(q,r=D)=>r.querySelector(q), clean=s=>String(s??'').trim(), norm=s=>clean(s).normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\d]+/gu,' ').trim(), esc=s=>clean(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'), uniq=a=>[...new Set(a.filter(Boolean))], wait=n=>new Promise(r=>setTimeout(r,n))
if(!location.pathname.endsWith('/authorities/authorities.pl')||D.getElementById('rbmo-recon'))return
const type=norm([location.search,all('h1,h2').map(el=>el.textContent).join(' '),one('[name=authtypecode]')?.value].join(' '))
if(!/pessautor|pessassunt|pessoa como (autor|assunto)/.test(type)&&!new URLSearchParams(location.search).has('authid'))return
let subject=type.includes('assunt');const tags='017 102 120 200 300 330 340 400 500 942'.split(' ')
let fields={}
function scan(){
fields={}
for(const el of all('li span,li label,li strong,li b,li legend,li div')){
const t=el.children.length?'':clean(el.textContent)
if(!tags.includes(t))continue
const root=el.closest('li')
if(!root||!one('input,select,textarea',root))continue
if(!(fields[t]??=[]).includes(root))fields[t].push(root)
}
}
scan()
if(!fields[200]||!subs(fields[200][0],'a').length)return
function subs(root,k){
if(!root)return []
const inputs=all('input:not([type=hidden]):not([type=button]),textarea,select',root)
return inputs.filter((v,i)=>!v.matches('.select2-search__field,.select2-input,[type=search]')&&!v.classList.contains('subfieldcode')&&!v.matches('[name^=tag_][name$=_code]')&&(new RegExp('subfield_'+k+'_','i').test(v.id)&&!v.id.includes('_code')||i>0&&inputs[i-1].value===k&&inputs[i-1].tagName==='INPUT'&&!inputs[i-1].matches('.indicator')&&(inputs[i-1].size===1||!inputs[i-1].name||/code/i.test(inputs[i-1].name)||inputs[i-1].matches('.subfieldcode,[maxlength="1"]'))&&!v.matches('[maxlength="1"]')))
}
const get=(t,k,r=fields[t]?.[0])=>clean(subs(r,k)[0]?.value), ids=s=>(fields['017']||[]).filter(r=>norm(get('017','2',r))===s).map(r=>get('017','a',r)), local=()=>[get(200,'b'),get(200,'a')].filter(Boolean).join(' ')
function expand(){
for(const r of Object.values(fields).flat())for(const el of all('.subfield_line,.subfield,.subfield-list',r)){el.hidden=false;if(getComputedStyle(el).display==='none')el.style.display='block'}
for(const r of Object.values(fields).flat())for(let v of all('input:not([type=hidden]),textarea,select',r)){
for(let p=v.parentElement;p&&p!==r;p=p.parentElement){
if(p.matches('.select2-container,.dropdown-menu'))break
if(p.tagName==='DETAILS')p.open=true
if(p.hidden)p.hidden=false
if(getComputedStyle(p).display==='none')p.style.setProperty('display',p.tagName==='LI'?'list-item':'block','important')
}
}
}
subject=subject||(!fields['017']&&!fields['340']&&!type.includes('autor'))
const host=D.createElement('div')
host.id='rbmo-recon';D.body.append(host)
const sh=host.attachShadow({mode:'open'}), $=q=>one(q,sh)
const paths={
network:'M6 6L18 12 6 18M6 6V18 M3 6a3 3 0 1 0 6 0a3 3 0 1 0-6 0M15 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0M3 18a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
search:'M17 17l5 5M19 11a8 8 0 1 1-16 0 8 8 0 1 1 16 0',
user:'M3 21v-2a6 6 0 0 1 6-6h6a6 6 0 0 1 6 6v2 M16 6a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
list:'M9 5h12M9 12h12M9 19h12M3 5h1M3 12h1M3 19h1',
down:'M6 9l6 6 6-6',
book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
link:'M10 14l4-4M9 7l3-3a5 5 0 0 1 8 8l-3 3M15 17l-3 3a5 5 0 0 1-8-8l3-3',
file:'M5 2h10l4 4v16H5zM9 11h6M9 15h6',
globe:'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20',
info:'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0M12 11v6M12 7v.5'}
const icon=(key,size=17)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[key]}"/></svg>`
let filterState=0,folded=new Set()
function kindOf(p){return ({Novo:1,Coincide:2})[state(p)]||3}
function initials(x){return esc(x.name.split(' ').slice(0,2).map(p=>p[0]).join(''))}
function portrait(x,cls='portrait'){
return `<div class="${cls}" role="img" aria-label="${esc(x.name)}">${esc(initials(x))}${x.pic?`<img alt="" referrerpolicy="no-referrer" src="${esc(photoURL(x))}">`:''}</div>`
}
function photoURL(x){return 'https://commons.wikimedia.org/wiki/Special:FilePath/'+encodeURIComponent(x.pic)+'?width=320'}
async function loadWikiSummary(x){
if(!x?.wiki||x.wikiSummary||x.wikiFailed||x.wikiLoading)return;
x.wikiLoading=true;
try{const j=await json('https://pt.wikipedia.org/w/api.php?'+new URLSearchParams({action:'query',prop:'extracts',exintro:'1',explaintext:'1',exsentences:'4',redirects:'1',titles:x.wiki,format:'json',origin:'*'}));
const raw=clean(Object.values(j.query?.pages||{})[0]?.extract);if(!raw)throw Error('Sem resumo');x.wikiSummary=raw.length>900?raw.slice(0,900).replace(/\s+\S*$/,'')+'…':raw;
}catch{x.wikiFailed=true}finally{x.wikiLoading=false;}
if(person===x&&tab===1){const el=$('[data-wiki-summary]');if(el)el.innerHTML='<h3>Biografia</h3>'+(x.wikiSummary?`<p>${esc(x.wikiSummary)}</p>${link('https://pt.wikipedia.org/wiki/'+encodeURIComponent(x.wiki),'Ler na Wikipédia')}`:'<small>Resumo indisponível.</small>');}
}
function profile(x){
const facts=[['Nacionalidade',x.countries,'102'],['Género',x.sex,'120'],['Nascimento',x.places?.[0]],['Morte',x.places?.[1]],['Profissão',x.jobs,'340','c'],['Área de atividade',x.areas,'340','d'],['Atividade',x.active,'340','f']]
const fact=(k,a,t,sub)=>{const i=props.findIndex(p=>p.t===t&&(!sub||p.k===sub))
return `<div class="fact"><small>${k}</small><strong>${esc(Array.isArray(a)?a.map(v=>v.text).join(', '):a)}</strong>${i>=0?`<button data-goto="${i}" title="Rever no UNIMARC">${t} ↗</button>`:''}</div>`}
return `<div class="bio">${portrait(x)}<div class="grow"><div class="kind">Pessoa como ${subject?'assunto':'autor'}</div><h1>${esc(x.name)}</h1><div class="years">${esc((x.dates||'').replace('-','–'))}</div><div class="desc">${esc(x.desc||x.jobs?.map(o=>o.text).join(', '))}</div></div></div>
<div class="sheet"><div class="bar"><span class="grow">${x.pending?'Confirmar identidade':x.linked?'Identificador no Koha':'Pessoa selecionada'}</span>${x.pending?'<button id="accept">Confirmar</button>':''}<button data-jump="0">Pesquisar</button></div>
${x.pending?warning('Sugestão pelo nome. Confirme se é a mesma pessoa antes de transferir.'):''}
${conflict()?warning('Existem divergências com a folha do Koha.'):''}
${x.via.length>1?warning('Vários identificadores VIAF. Confirme a correspondência.'):''}
${x.id||x.via.length?`<div class="refs compactrefs">${[...(/^Q\d+$/.test(x.id||'')?[['Wikidata',x.id,WD+'wiki/'+x.id]]:[]),...x.via.filter(v=>/^\d+$/.test(v)).map(v=>['VIAF',v,via+v])].map(([label,id,url])=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer"><small>${label} ↗</small><b>${esc(id)}</b></a>`).join('')}</div>`:''}
${x.wiki?`<section class="wikibio" data-wiki-summary><h3>Biografia</h3>${x.wikiSummary?`<p>${esc(x.wikiSummary)}</p>${link('https://pt.wikipedia.org/wiki/'+encodeURIComponent(x.wiki),'Ler na Wikipédia')}`:x.wikiFailed?'<small>Resumo indisponível.</small>':'<small>A carregar resumo da Wikipédia…</small>'}</section>`:''}
<h3>Dados da pessoa</h3>${facts.filter(([,a])=>a?.length).map(args=>fact(...args)).join('')}
<button class="jump" data-jump="4">${icon("book")} <span class="grow">Obras relacionadas no catálogo</span> →</button>${pseudoTools(x)}
${viaMessage?warning(viaMessage):''}
${duplicates()}
<div class="orig"><h3>Fontes</h3>${/^Q\d+$/.test(x.id||'')?link(WD+'wiki/'+x.id,'Wikidata'):''} ${x.via.filter(v=>/^\d+$/.test(v)).map((v,i,a)=>link(via+v,a.length>1?'VIAF '+(i+1):'VIAF')).join(' ')} ${x.wiki?link('https://pt.wikipedia.org/wiki/'+encodeURIComponent(x.wiki),'Wikipédia'):''} ${x.pic?link('https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(x.pic),'Wikimedia Commons'):''}</div></div>`
}
function localView(){
return `<div class="sheet empty"><div class="eyebrow">Koha · Pessoa como ${subject?'assunto':'autor'}</div><h1>${esc(local()||'Nova autoridade')}</h1><p>${esc(get(200,'f'))}</p><p>${esc(status||'Pesquise pelo nome ou identificador, ou escolha um campo para começar a editar.')}</p><button class="jump" data-jump="4">${icon("book")} <span class="grow">Obras relacionadas no catálogo</span> →</button>${nativeView(false)}</div>`
}
function nativeView(button=true){
return `<article><h3>Folha UNIMARC</h3><p>Escolha o campo que pretende editar no Koha.</p>${[['017','Identificadores'],['102','Nacionalidade'],['120','Género'],['200','Forma autorizada'],['300','Nota informativa'],['330','Nota de aplicação'],['340','Atividade'],['400','Variantes'],['500','Relações'],['942','Tipo de autoridade']].filter(([t])=>fields[t]).map(([t,name])=>`<button class="jump" data-edit="${t}"><code>${t}</code><span class="grow">${name}</span> →</button>`).join('')}${button?'<button class="primary" data-jump="0">Pesquisar pessoa</button>':''}</article>`
}
function paint(n,x){
$('#query').hidden=n!==0&&!(n===1&&!x)
$('#graph').hidden=!x||n!==2
$('#tools').hidden=n!==2||!x
main.classList.toggle('profile',n===1&&!!x)
if(!x||n!==2){$('#graph').innerHTML='';return}
$('#graph').innerHTML=`<div class="mini">${portrait(x,'tiny')}<div class="grow"><h2>${esc(x.name)}</h2><small>${esc([x.dates,x.id,...x.via.map(v=>'VIAF '+v)].filter(Boolean).join(' · '))}</small></div><button data-jump="1">Ver ficha</button></div>`
$('#tools').innerHTML=['Todos','Novos','Iguais','A rever'].map((t,i)=>`<button class="${i===filterState?'chosen':''}" data-filter="${i}">${i?'<i class="'+['','','gray','orange'][i]+'"></i>':''}${t} <b>${props.filter(p=>!i||kindOf(p)===i).length}</b></button>`).join('')
}
function jumpTo(i){
filterState=0;folded.clear();show(2)
const r=one('[data-i="'+i+'"]',main)
if(!r)return
main.scrollTop+=r.getBoundingClientRect().top-main.getBoundingClientRect().top-50
r.classList.add('focus');setTimeout(()=>r.classList.remove('focus'),2000)
}
sh.addEventListener('click',e=>{
const b=e.target.closest('button')
if(!b||busy)return
const {jump,source,filter,fold,example}=b.dataset
if(b.dataset.goto!=null)return jumpTo(+b.dataset.goto)
if(b.dataset.edit){
scan();expand()
const t=b.dataset.edit,r=fields[t]?.[0],el=subs(r,t==='340'?'c':'a')[0]
if(innerWidth<=800)close()
if(el){el.scrollIntoView({block:'center'});el.focus({preventScroll:true})}
return
}
if(jump!=null){show(+jump);if(!+jump){q.focus();q.select()}}
if(source){
const i=props.findIndex(p=>source==='nick'?p.pseudo:p.src===source&&(!b.dataset.ref||p.value===b.dataset.ref))
if(i<0){msg('Sem proposta para este campo nesta folha.');return}
msg('');jumpTo(i)
}
if(filter!=null){filterState=+filter;folded.clear();show(2)}
if(fold){const hide=b.closest('article').classList.toggle('collapsed');if(hide)folded.add(fold);else folded.delete(fold);b.setAttribute('aria-expanded',String(!hide))}
if(example){q.value=example;search()}
})
let lit
function illuminate(e){
lit?.classList.remove('rbmo-preview-field')
const row=e.target.closest('[data-i]')
if(!row)return
const p=props[row.dataset.i]
const root=(fields[p.t]||[]).find(r=>p.src?get(p.t,'2',r)===p.src:p.variant?get(p.t,'a',r)===p.value:true)||fields[p.t]?.[0]
lit=subs(root,p.k)[0]
lit?.classList.add('rbmo-preview-field')
}
sh.addEventListener('mouseover',illuminate)
sh.addEventListener('focusin',illuminate)
sh.addEventListener('mouseleave',()=>lit?.classList.remove('rbmo-preview-field'))

sh.innerHTML=`<style>:host{font:13px/1.45 InterUI,Arial,sans-serif;color:#142e54;--blue:#245ad2;--line:#dce4ef;--muted:#526886}
*{box-sizing:border-box}button,input,select,textarea{font:inherit;color:inherit;background:#fff;border:1px solid var(--line);border-radius:8px;min-width:0;padding:8px 11px}button{font-weight:600;cursor:pointer;transition:background .15s,box-shadow .15s}button:hover:not(:disabled){background:#e8f0ff;color:#1547ab}button:disabled{opacity:.55;cursor:default}input,textarea{width:100%}input[type=checkbox]{width:16px!important;height:16px;accent-color:var(--blue)}:focus-visible{outline:2px solid #6398ff;outline-offset:1px}a{color:var(--blue)}[hidden]{display:none!important}
aside,#launch{position:fixed;left:0;top:0;z-index:10000;box-shadow:6px 0 28px #142b5024}aside{height:100dvh;background:#f4f7fc;display:flex;flex-direction:column;container-type:inline-size;border-right:1px solid #ced9ea}#launch{top:33%;writing-mode:vertical-rl;background:#274372;color:white;padding:20px 10px;border-radius:0 10px 10px 0}#grip{position:absolute;right:-3px;top:0;height:100%;width:7px;cursor:ew-resize;touch-action:none;z-index:3;background:linear-gradient(#8ba0bd,#8ba0bd) center/3px 44px no-repeat}
.line,header,footer,nav,.tools,.dest,.identity,.head{display:flex;align-items:center;gap:9px}.grow{flex:1;min-width:0}
header{background:#1b355e;color:white;padding:15px 20px;gap:12px}header small{font-size:10px;font-weight:700;letter-spacing:1.55px;color:#b9dafb}h2,h3{margin:0}header h2{font-size:17px;letter-spacing:-.4px}header button{background:#ffffff0d;color:white;border:1px solid #ffffff36;font-size:12px}svg{display:block;flex-shrink:0}header>svg{color:#8edbff}
#graph{background:radial-gradient(ellipse at 42% 26%,#fff,#edf3ff);border-bottom:1px solid #dae4f6}
.identity{padding:16px 21px 5px;gap:14px}.identity h2{font-size:23px;line-height:1.2;letter-spacing:-.85px}.identity .muted{margin-top:5px;font-size:12px}.avatar{flex:none;display:grid;place-items:center;width:53px;height:53px;border-radius:50%;background:#274372;color:white;font:22px Georgia;border:3px solid white;box-shadow:0 0 0 1px #abc3ee}.identity button{border-radius:20px;font-size:12px}.muted,small{font-size:12px;color:var(--muted)}
.map{position:relative;height:146px;background-image:radial-gradient(#9fb9de66 .85px,transparent 1px);background-size:13px 13px}.wires{position:absolute;inset:0;width:100%;height:100%}.node{position:absolute;transform:translate(-50%,-50%);border-radius:12px;box-shadow:0 3px 9px #2743720c;display:flex;align-items:center;gap:9px;text-align:left;padding:9px 11px;line-height:1.3;min-width:25%;border-color:#cddbf1}.node:hover{box-shadow:0 4px 14px #214f982b}.node small{font:11px monospace;display:block;margin-top:3px}.node.w{left:17%;top:32%}.node.v{left:83%;top:32%}.node.k{left:50%;top:32%;background:#274372;color:white;border-color:#274372}.k small{color:#d8e6ff}.map .node.k:hover{background:#173359;color:white}.node.p{left:50%;top:80%;background:#f8f6ff;border-color:#cfc5fc;color:#6044b3;padding:6px 12px;border-radius:24px;min-width:auto;font-size:12px;white-space:nowrap}.node.p small{display:inline;color:#7157a5;font:11px InterUI,Arial;margin-right:6px}
nav{padding:0 18px;gap:18px;background:#fff;border-bottom:1px solid var(--line);overflow:auto}nav button{display:flex;align-items:center;justify-content:center;gap:7px;flex:1;border-radius:0;border:0;border-bottom:3px solid transparent;padding:13px 1px 11px;background:none;color:#546781}nav .active{color:#1c51c3;border-color:var(--blue)}
#query{padding:14px 18px;background:white}main{overflow:auto;flex:1;padding:13px 16px 20px;overflow-wrap:anywhere;scrollbar-width:thin}article{background:white;border:1px solid var(--line);border-radius:12px;padding:14px;margin-bottom:11px}h3{font-size:14px}.group{padding:0;overflow:hidden}.fold{display:flex;width:100%;align-items:center;gap:8px;background:#fcfdff;border:0;padding:12px 14px;text-align:left;font-size:14px;letter-spacing:-.2px}.fold svg{color:#41638f}.fold small{margin-left:auto;font-size:11px;font-weight:400}.collapsed .row{display:none}.collapsed .fold svg:last-child{transform:rotate(-90deg)}
.row{padding:9px 0;border-top:1px solid #e8edf5}.group .row{padding:6px 13px;display:grid;grid-template-columns:45% 1fr;align-items:center;gap:5px 8px;min-height:44px}.row .line{min-width:0;gap:7px}.group .row:hover{background:#f3f7ff}.row strong{font-weight:400;color:#455b77;font-size:12px}.row input:not([type=checkbox]){background:transparent;border:1px solid transparent;padding:6px 4px;flex:1;font-weight:600}.row input:hover,.row input:focus{border-color:#cbd9ed;background:white}.row .line:nth-child(2){margin:0!important}.row .line>span{font-weight:600;padding:0 4px}.group .row small{font-size:11px;color:#677991}.row[data-state="Novo"] small{display:none}.group .row[data-state="Diverge"]{background:#fff7e6}.row[data-state="Diverge"]>.line:last-child,.dest{grid-column:1/-1}.dest button{flex:1;font-size:12px}.dest button[aria-pressed=true]{background:#274372;color:white}
code{font:600 11px monospace;white-space:nowrap;color:#325485;background:#edf3fc;border-radius:5px;padding:4px 5px}.row button[data-put]{border:0;background:#eaf1ff;color:#2257c5;padding:6px 9px;font-size:12px;white-space:nowrap}.row button[data-put]:hover:enabled,.primary,.primary:hover:not(:disabled){background:#2258cc;color:white}.primary:hover:not(:disabled){background:#193f94}.row button[data-put]:disabled{background:transparent;color:#486389;opacity:1}.tools{padding:12px 16px 0;gap:6px;flex-wrap:wrap}.tools button{padding:6px 11px;border-radius:22px;font-size:12px;color:#425b7a;font-weight:400}.tools b{margin-left:4px}.tools .chosen{background:#274372;color:white;border-color:#274372}.tools i{display:inline-block;width:7px;height:7px;border-radius:50%;background:#3578e4;margin-right:6px}.tools i.gray{background:#91a0b8}.tools i.orange{background:#df8f22}
#msg:not(:empty),.warn{color:#87540c;background:#fff4db;padding:8px 12px;font-size:12px}.warn{border-radius:8px;margin:6px 0}.rule{margin:0 0 11px;padding:8px 11px;background:#e9f1ff;color:#345384;border-radius:9px;font-size:12px}.rule select{padding:5px;font-size:12px}.rule details{margin-top:5px}summary{cursor:pointer}footer{background:white;border-top:1px solid #dae2f0;padding:13px 17px;box-shadow:0 -4px 10px #25427506}#count{text-align:right;font-size:12px}#apply{padding:11px 16px}textarea{font-family:monospace}.example{margin-bottom:14px}.example button{margin:3px 3px 3px 0;font-size:12px}.focus{outline:2px solid #699df8;outline-offset:-2px}
@container(max-width:525px){.group .row{display:block;padding:9px 12px}.identity h2{font-size:18px}.node{padding:7px;font-size:12px;min-width:28%;justify-content:center}.node>svg{display:none}.node small{font-size:10px}.tools{padding:9px 8px 0;gap:3px}.tools button{font-size:11px;padding:6px}.identity{padding:12px}.identity .muted{font-size:11px}nav{gap:7px;padding:0 10px}nav button{font-size:12px}footer{padding:9px}#apply{padding:10px;font-size:12px}.avatar{width:42px;height:42px;font-size:18px}.map{height:127px}.node.p{top:78%}}
@media(max-height:740px){.map{display:none}.identity{padding:9px 15px}header{padding:8px 16px}}
@container(max-width:415px){header{padding:10px;gap:6px}header h2{font-size:14px}header small{font-size:9px;letter-spacing:1px}#close{padding:6px}header>svg{width:24px}.tools button{padding:5px;font-size:10px}.tools{gap:2px}.node.p{max-width:95%;white-space:normal}.identity h2{font-size:16px}}
@media(max-height:630px){.identity{display:none}header small{display:none}footer{padding:6px}}
:host{--blue:#2454c2;--ink:#172944;--accent:#d1fb90}
aside{background:#fcfbf7;color:var(--ink);display:grid;grid-template-columns:74px minmax(0,1fr);grid-template-rows:auto auto auto auto minmax(0,1fr) auto;box-shadow:4px 0 32px #10285822}
#rail{grid-area:1/1/7/2;background:#101e37;display:flex;flex-direction:column;align-items:center;padding:20px 0 14px;gap:15px;color:white}
#rail>svg{color:var(--accent);margin-bottom:20px}nav{background:none;display:flex;flex-direction:column;align-items:stretch;gap:9px;padding:0 5px;border:0;width:100%;overflow:visible}
nav button,nav .active{flex-direction:column;gap:7px;letter-spacing:0;font:500 10px InterUI,Arial;padding:12px 0;color:#c1cee5;background:transparent;border:0;border-radius:10px}
nav button svg{width:21px;height:21px}nav .active{background:#29436c;color:white}nav .active svg{color:var(--accent)}#rail .brand{margin-top:auto;letter-spacing:2px;color:#99aac5;writing-mode:vertical-rl;transform:rotate(180deg);font-size:10px}
header,#graph,#query,#msg,#tools,main,footer{grid-column:2}
header{grid-row:1;background:#183970;color:#fff;padding:17px 22px;gap:10px}
header small{display:none}header h2{font:600 13px InterUI,Arial;letter-spacing:0}
header button{border:0;background:transparent;padding:5px;color:white}header .type{font-size:10px;letter-spacing:1.2px;text-transform:uppercase;color:#b8cff6}
#graph,#query{grid-row:2}#msg{grid-row:3}#tools{grid-row:4}main{grid-row:5}footer{grid-row:6}
#graph{background:#183970;color:white;border:0}
#query{background:#183970;padding:4px 22px 18px}
#search{background:var(--accent);color:#152f50}
main,main.marc{padding:0 22px 20px;background:#fcfbf7;scrollbar-width:thin}
main:not(.marc):not(.profile){padding-top:20px}
main.profile{padding:0;scrollbar-color:#97aacc transparent}
.sky{position:relative;background:radial-gradient(ellipse at 48% 46%,#285aae 0%,#183970 73%);height:clamp(242px,48cqw,345px);isolation:isolate;overflow:hidden}
.sky:before{content:"";position:absolute;inset:0;background:radial-gradient(#9fc1ff49 .75px,transparent 1px);background-size:16px 16px;mask-image:linear-gradient(transparent,#000 20%,#000 85%,transparent)}
.sky>svg{position:absolute;width:100%;height:100%;inset:0;pointer-events:none}
.face{position:absolute;display:grid;place-items:center;top:44%;left:50%;transform:translate(-50%,-50%);width:clamp(76px,20cqw,140px);aspect-ratio:1;border:3px solid #fcfbf7;border-radius:50%;background:#c9dcf9;color:#183970;font:36px Georgia;box-shadow:0 0 0 7px #cbdcff25,0 0 0 8px #b1dbff80;overflow:hidden}
.pic{background-size:cover;background-position:center;filter:grayscale(1)}
.star{position:absolute;transform:translate(-50%,-50%);text-align:left;background:#122e60;border:1px solid #799fe1aa;color:white;line-height:1.5;border-radius:10px;padding:9px 13px;box-shadow:0 4px 12px #0f24463b;white-space:nowrap;transition:transform .2s}
.star:hover:not(:disabled){background:#214888;color:white;transform:translate(-50%,-54%);border-color:#d3fc9a}
.star small{color:#c3d8ff;display:block;font:12px monospace;margin-top:3px;letter-spacing:.35px}
.star b{font-size:13px;font-weight:600;display:flex;align-items:center;gap:6px}.star b:before{content:'';border-radius:50%;width:7px;height:7px;background:#8ee4ff}
.sw{left:18%;top:30%}.sv{left:82%;top:48%}.sv b:before{background:#cfff93}.sp{left:32%;top:80%}.sp b:before{background:#e5abff}.sp small{font:11px InterUI,Arial}
.sky .origin{position:absolute;bottom:15px;right:18px;color:#c2d6fe;font:10px InterUI,Arial;letter-spacing:.2px}
.sheet{padding:23px 26px 8px}.eyebrow{font-size:10px;font-weight:700;letter-spacing:1.8px;color:#426195;text-transform:uppercase}
.sheet h1{font:clamp(34px,7cqw,52px)/1.07 Georgia,serif;letter-spacing:-1.6px;margin:9px 0;color:#13294c}
.sheet .dates{font-size:15px;color:#566578;margin-bottom:20px}
.sheet .dates i{display:inline-block;width:4px;height:4px;margin:0 12px 3px;background:#93a6c4;border-radius:50%}
.fact{display:grid;grid-template-columns:34% 1fr;align-items:baseline;border-top:1px solid #dfe3e8;padding:12px 0;font-size:14px;gap:8px}.fact small{font-size:12px}.fact strong{font-weight:500}
.sheet .dest{margin:8px 0}.sheet .dest button{background:#ede8fa;border:none;color:#573a87;padding:9px}
.sheet .row{border-top:1px solid #dfe3e8}
.sheet .row strong{font:22px Georgia;color:#203558}
.sheet details{padding:12px 0 10px;color:#61718b;font-size:11px}
.sheet summary{font-weight:500}
.sheet a{text-decoration:underline}
.mini{display:flex;align-items:center;padding:3px 22px 18px;gap:13px}
.tiny{display:grid;place-items:center;width:47px;height:47px;background-color:#6484b2;border-radius:50%;font:18px Georgia;color:white;flex:none;border:1px solid #b1c6e7}
.mini h2{font:26px Georgia;line-height:1.22}.mini small{font-size:11px;color:#bfd6fa}
.mini button{font-size:12px;color:#fff;background:#ffffff0b;border-color:#7896c3}
footer{background:#fff;border-top:1px solid #d7dfe9;box-shadow:none;padding:14px 20px;gap:12px}
footer #count{text-align:left;font-size:12px;color:#53657d}#review,#apply{display:flex;gap:15px;align-items:center;justify-content:center;min-height:44px;background:#204da8;color:white;border:0;border-radius:7px;padding:11px 16px;white-space:nowrap}
#review:hover,#apply:hover{background:#153876}#review span{font-size:19px;line-height:1}#undo{font-size:12px}
.tools{padding:12px 20px;gap:8px;background:#fff;border-bottom:1px solid #e1e4eb}
.tools button{font-size:12px;background:none;border:0;padding:7px 9px;border-radius:5px}.tools button.chosen{color:#1b418f;background:#e6eeff}
.rule{margin:16px 0 12px;background:none;border-radius:0;padding:0 0 9px;border-bottom:1px solid #dbe1ec}.rule summary{font-size:11px}
.group{background:none;border:none;border-radius:0;box-shadow:none;margin:0 0 12px}
.fold{background:none;padding:13px 0 10px;font:21px Georgia;letter-spacing:-.4px;border-radius:0}.fold svg:first-child{display:none}.fold small{font:11px InterUI,Arial}
.group .row{padding:8px 0;border-top:1px solid #dce1ea;min-height:47px}
.row input:not([type=checkbox]){background:white;border-color:#dce1ea;padding:7px;font-size:13px;font-weight:500}
.group .row code{padding:3px 0;min-width:50px;color:#2551a5;background:none;font:600 12px monospace}
.group .row strong{color:#455779}
.row button[data-put]{background:none;color:#204da8;padding:6px 3px}
.row button[data-put]:hover:enabled{color:#204da8;background:#dce9fb}
.row[data-state="Coincide"] input{border-color:transparent;background:none}
.group .row[data-state="Diverge"]{padding:9px;background:#fff1d2}
.dest button[aria-pressed=true]{background:#244888}
.example{padding-top:6px}.example button{margin:9px 5px 5px 0}.example small{font-weight:700;letter-spacing:1px;text-transform:uppercase;font-size:10px}
main:not(.marc) article{border-radius:0;background:none;border:0;border-top:1px solid #d2dbe9;padding:14px 0}main:not(.marc) h3{font:22px Book}
@container(max-width:600px){aside{font-size:12px}.group .row{display:block}.group .row .line{margin:3px 0!important}.star{padding:6px 8px}.star b{font-size:12px}.star small{font-size:10px}.sheet{padding:17px}.tools{gap:2px;padding:8px}.tools button{font-size:11px;padding:6px}.type{display:none}#count{font-size:11px}footer{padding:10px;gap:6px}.mini h2{font-size:20px}.mini{padding:2px 12px 13px}}
@container(max-width:475px){#rail{width:53px;padding:12px 0}nav{padding:0 1px}nav button{font-size:9px}#rail>svg{width:25px}header{padding:14px 10px}header h2{font-size:11px}#close{font-size:10px}main.marc{padding:0 10px}.sky{height:228px}.face{width:64px}.sw{left:19%;top:23%}.sv{left:82%;top:52%}.sp{top:81%}.star{padding:6px}.star b{font-size:11px}.sheet .fact{font-size:12px}.tools i{display:none}.tools button{font-size:10px;padding:5px}.tools b{margin-left:2px}footer{flex-wrap:wrap}#review,#apply{flex:1;font-size:12px;padding:8px 9px}footer #count{flex-basis:100%}.sheet{padding:16px 12px}.sheet h1{font-size:31px}.mini .tiny{display:none}.mini h2{font-size:18px}.mini small{font-size:10px}.mini button{font-size:10px;padding:6px}.sheet .dates{font-size:13px}#query{padding:0 9px 10px}#query button{font-size:11px}.sheet .dest{display:grid}.sheet .dest button{grid-column:auto}.origin{font-size:9px!important}}

.bio{display:flex;align-items:center;gap:22px;padding:12px 25px 26px;background:linear-gradient(155deg,#183970 35%,#254d88);color:white}
.portrait,.thumb,.tiny{position:relative;overflow:hidden;flex:none;display:grid;place-items:center}
.portrait,.thumb{width:clamp(108px,25cqw,172px);aspect-ratio:4/5;background:#315a94;border-radius:12px;color:#dcecff;font:34px Georgia;border:1px solid #ffffff50}
.thumb{width:58px;font-size:18px}
.portrait img,.thumb img,.tiny img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.bio h1{font:clamp(28px,6cqw,45px)/1.07 Georgia;letter-spacing:-1px;margin:12px 0}
.kind{font:600 10px Arial;letter-spacing:1.75px;text-transform:uppercase;color:#bcd8ff}
.years{font:18px Georgia;color:#e3edff}.desc{margin-top:12px;color:#edf4ff;font-size:13px}
.sheet{padding:0 23px 20px}.bar,.refs,.refs span,.jump{display:flex;align-items:center;gap:8px}.bar{padding:14px 0;font-size:12px;color:#416086}.bar button,.fact button{font-size:12px;padding:6px 9px}
.refs{flex-wrap:wrap;margin:2px 0 20px}.refs button{flex:1;background:#edf3fd;border-color:#dae5f7;text-align:left;color:#224780;min-width:116px;font-size:13px}.refs span{font-size:11px;color:#506989;margin-bottom:4px}.refs b{font:600 13px monospace}
.sheet h3{margin:8px 0 10px;font:22px Georgia}.sheet .fact{grid-template-columns:30% 1fr auto;align-items:center;padding:9px 0}.fact button{border:0;background:transparent;color:#345990;font:12px monospace}
.orig{border-top:1px solid #dee4ee;padding:6px 0;font-size:12px;color:#426195}.orig a{display:inline-block;margin:2px 7px 3px 0}.orig h3{font:600 12px Arial}.jump{width:100%;border:0;background:none;text-align:left;border-top:1px solid #dfe4eb;border-radius:0;padding:14px 0}
#accept{background:#274372;color:white}#rail nav{overflow-y:auto;scrollbar-width:thin}
@container(max-width:450px){.bio{gap:11px;padding:10px 12px 17px}.portrait{width:86px}.bio h1{font-size:25px}.desc{font-size:11px;margin-top:5px}.kind{font-size:9px;letter-spacing:.7px}.sheet{padding:0 12px 12px}.bar{flex-wrap:wrap}.sheet .fact{font-size:12px}.sheet .fact small{font-size:11px}.sheet .fact button{padding:3px}.sheet .dest{display:flex;flex-wrap:wrap}}
 .sheet.empty{padding:24px 4px}.empty p{color:#586981}.empty article p{display:none}.empty .jump:hover{background:#e5edfc}.empty article h3{margin:0 0 12px}.empty h1{font-size:32px}:host,aside,aside *:not(code):not(svg):not(path),#launch{font-family:system-ui,-apple-system,"Segoe UI",Arial,sans-serif!important}
.bio h1,.sheet h1{font-size:clamp(23px,5cqw,32px);font-weight:600;letter-spacing:-.6px;line-height:1.15}
.mini h2{font-size:20px;letter-spacing:-.3px;font-weight:600}
.years,.sheet .row strong,.fold,.sheet h3,main:not(.marc) h3{font-size:15px;font-weight:600;letter-spacing:0}
.sheet .orig h3{font-size:12px}.fold small{font-size:12px}
.rule .guide summary{font-size:13px;font-weight:600;color:#244a86;padding:4px 0}
.guidebody{font-size:13px;color:#213b5c;line-height:1.5;padding:14px;background:#fff;border:1px solid #d5dfec;border-radius:9px}
.guidebody>strong{font-size:15px}.guidebody p{margin:6px 0 12px}.guidebody .attention{background:#edf4ff;padding:8px 10px;border-radius:6px}
.sample{display:grid;grid-template-columns:auto 1fr;gap:4px 8px;padding:8px 0;border-bottom:1px solid #e4e9f2}
.sample>span:first-child{grid-column:1/-1;font-weight:600}.sample code{font:12px monospace;align-self:start;padding:2px 5px}
.sample b{color:#295eaf}.guidebody .key{font-size:12px;color:#53657c}
@container(max-width:440px){.bio h1{font-size:22px}.mini h2{font-size:16px}.guidebody{padding:10px}}
.rule43{padding:10px 0;color:#243f65;font-size:13px}
.rule43 #mode{max-width:62%;font-weight:600}.rule43 .line{flex-wrap:wrap}
.notice43{margin:9px 0 5px;padding:6px 9px;border-radius:6px;line-height:1.35}
.notice43.ok{color:#205845;background:#e4f4ed}.notice43.amber{color:#805007;background:#fff0d4}.notice43.red{color:#8f2f34;background:#fbe7e9}
.rule43 button{padding:7px 10px;font-size:12px}
#accept43:enabled,#set43{background:#274372;color:white}#accept43:disabled{opacity:1;color:#205845;background:#f2faf6}
#preview43{margin:9px 0;padding:9px 10px;background:#edf2fa;border-left:3px solid #315f9c;white-space:pre-wrap;overflow-wrap:anywhere;font:600 12px/1.5 monospace!important}
#manual43{margin:9px 0}#manual43 summary{font-size:12px}
.manualGrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:7px;margin:9px 0}.manualGrid label{font-size:12px}.manualGrid input{padding:6px;margin-top:3px}
.caution43{color:#83470b;margin:4px 0}.reason43{line-height:1.4}.guidebody ul{padding-left:17px;font-size:12px}.guidebody li{margin:4px 0}
.rule43 .guide summary{font-size:13px;font-weight:600;color:#244a86;padding:4px 0}
.works h2{margin:8px 0}.workstats{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}.workstats>div{background:white;border:1px solid var(--line);border-radius:8px;padding:10px}.workstats b{display:block;font-size:23px;color:var(--blue)}.workstats small,.workrow small{display:block}.workrow{display:flex;gap:12px;padding:12px 0;border-bottom:1px solid var(--line)}.workicon{background:#e8eef8;color:#315a94;border-radius:6px;padding:10px;align-self:flex-start}.workrow strong{display:block;margin-bottom:4px}.workcover{position:relative;display:grid;place-items:center;flex:0 0 52px;width:52px;height:76px;background:#e8eef8;color:#315a94;border-radius:5px;overflow:hidden}.workcover img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#fcfbf7}.workcover svg{width:23px;height:23px}
#query{gap:8px;align-items:center}#query #q{flex:1 1 0;width:0;min-width:0;height:40px;padding:8px 11px}#query #search{display:inline-flex;flex:0 0 auto;align-items:center;justify-content:center;gap:6px;min-width:max-content;height:40px;padding:0 12px;border:1px solid transparent;border-radius:8px;background:var(--accent);color:#152f50;font-size:12px;font-weight:650;white-space:nowrap;line-height:1}#query #search:hover{background:#e2ffb5;color:#152f50}#query #search svg{flex-shrink:0}@container(max-width:360px){#query #search{padding:0 10px}#query #search span{display:none}}

.bio{gap:14px;padding:8px 18px 16px}.bio .portrait{width:clamp(64px,18cqw,100px);border-radius:8px}.bio h1{font-size:clamp(19px,4.5cqw,26px);margin:5px 0}.bio .years{font-size:13px}.bio .desc{font-size:12px;margin-top:5px}.bio .kind{font-size:9px;letter-spacing:1px}.sheet .bar{padding:9px 0}.sheet .warn{padding:6px 9px;margin:4px 0;font-size:11px}.compactrefs{gap:5px;margin:8px 0 12px}.compactrefs a{display:flex;flex-direction:column;flex:1 1 105px;min-width:0;background:#edf3fd;border:1px solid #dae5f7;border-radius:6px;padding:6px 8px;text-decoration:none;color:#224780}.compactrefs a:hover{background:#dce9ff}.compactrefs a small{font-size:10px}.compactrefs a b{font:600 11px system-ui;overflow-wrap:anywhere}.wikibio{border-bottom:1px solid #dee4ee;padding:0 0 10px;margin-bottom:12px}.wikibio p{font-size:12px;line-height:1.55;margin:5px 0 7px}.wikibio a{font-size:11px}.orig a{font-size:11px;margin:2px 8px 3px 0}
</style><button id="launch">Reconciliar　›</button><aside hidden><div id="grip"></div><div id="rail">${icon("network",30)}<nav><button data-tab="1">${icon("user")} Ficha</button><button data-tab="0">${icon("search")} Procurar</button><button data-tab="2">${icon("list")} UNIMARC</button><button data-tab="4">${icon("book")} Obras</button><button data-tab="3" hidden title="QuickStatements">Exportar</button></nav><span class="brand">RBMO</span></div><header><h2 class="grow">Reconciliador de Autoridade</h2><span class="type">Oeiras</span><button id="close" title="Recolher painel (Esc)">‹ Recolher</button></header><div id="graph" hidden></div><div id="query" class="line"><input id="q" placeholder="Nome, QID ou VIAF" aria-label="Pesquisar pessoa"><button class="primary" id="search" aria-label="Pesquisar" title="Pesquisar">${icon("search",16)}<span>Pesquisar</span></button></div><div id="msg" role="status"></div><div id="tools" class="tools" hidden></div><main></main><footer><button id="undo">Desfazer</button><span class="grow muted" id="count"></span><button class="primary" id="apply">Transferir tudo →</button><button id="review">Rever campos <span>→</span></button></footer></aside>`
const main=$('main'),q=$('#q'),msg=s=>$('#msg').textContent=s
let tab=0,token=0,list=[],person=null,props=[],undo=[],batch=null,busy=false,status='',dupes=[],draft='',rule='',filter='',last=''
const WD='https://www.wikidata.org/',via='https://viaf.org/viaf/',link=(url,s)=>`<a target="_blank" rel="noopener noreferrer" href="${esc(url)}">${esc(s)} ↗</a>`
async function json(url){
const res=await fetch(url,{signal:AbortSignal.timeout(12000)})
if(!res.ok)throw Error('HTTP '+res.status)
const j=await res.json();if(j.error)throw Error();return j
}
const wd=p=>json(WD+'w/api.php?'+new URLSearchParams({origin:'*',format:'json',...p})),claims=(e,p)=>(e?.claims?.[p]||[]).filter(c=>c.rank!=='deprecated').map(c=>c.mainsnak.datavalue?.value).filter(Boolean),refs=(e,p)=>claims(e,p).map(v=>v.id),label=e=>e?.labels?.pt?.value||e?.labels?.en?.value||Object.values(e?.labels||{})[0]?.value||'',year=(e,p)=>uniq(claims(e,p).filter(d=>d.precision>=9&&d.time.startsWith('+')).map(d=>String(Number(d.time.slice(1).split('-')[0])))),dates=(e,a,b)=>{let x=year(e,a),y=year(e,b);return x.length>1||y.length>1||!x.length&&!y.length?'':(x[0]||'')+'-'+(y[0]||'')}
async function entities(a,extra=false){
let data={}
for(let i=0;i<a.length;i+=40)Object.assign(data,(await wd({action:'wbgetentities',ids:a.slice(i,i+40).join('|'),languages:'pt|pt-br|pt-pt|en|es|fr|it|de|zh',props:extra?'labels|claims':'labels|descriptions|claims|aliases|sitelinks'})).entities)
return data
}
function candidate(e){
const pt=l=>/^pt(?:-pt|-br)?$/i.test(l||'')
const forms=uniq([...Object.entries(e.aliases||{}).filter(([l])=>pt(l)).flatMap(([,a])=>a.map(v=>v.value)),...claims(e,'P1477').filter(v=>pt(v.language)).map(v=>v.text)])
return {forms,e,pic:claims(e,"P18")[0],id:e.id,name:label(e),desc:e.descriptions?.pt?.value||e.descriptions?.en?.value||'',dates:dates(e,'P569','P570'),via:uniq(claims(e,'P214').filter(v=>/^\d+$/.test(v))),aliases:Object.values(e.aliases||{}).flat().map(x=>x.value),pseudo:claims(e,'P742'),birth:claims(e,'P1477').map(x=>x.text)}
}
async function wikidata(s){
let a=[]
if(/^Q\d+$/i.test(s))a=[s.toUpperCase()]
else{
const query=/^\d+$/.test(s)?'haswbstatement:P214='+s:s.replace(/,\s*/g,' ')+' haswbstatement:P31=Q5'
const j=await wd({action:'query',list:'search',srnamespace:0,srlimit:18,srsearch:query})
a=j.query.search.map(x=>x.title)
}
return Object.values(await entities(a)).filter(e=>refs(e,'P31').includes('Q5')&&label(e)).map(candidate)
}
function isolatedViaf(url){
return new Promise((resolve,reject)=>{
const f=D.createElement('iframe')
f.hidden=true;f.setAttribute('sandbox','allow-scripts');f.referrerPolicy='no-referrer'
const done=data=>{
clearTimeout(limit);window.removeEventListener('message',receive);f.remove()
if(data)resolve(data);else reject(Error('JSONP'))
}
const receive=e=>{if(e.source===f.contentWindow&&e.origin==='null'&&e.data?.viaReply===true)done(e.data.payload)}
const limit=setTimeout(()=>done(null),8000)
window.addEventListener('message',receive)
const end='</scr'+'ipt>'
f.srcdoc='<meta name="referrer" content="no-referrer"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\' https://viaf.org; base-uri \'none\'"><script>function rbmoViaf(payload){parent.postMessage({viaReply:true,payload},"*")}'+end+'<script src="'+esc(url+'&callback=rbmoViaf')+'">'+end+'<script>rbmoViaf(null)'+end
D.body.append(f)
})
}
async function viaf(s){
if(!s)return []
const url=via+'AutoSuggest?query='+encodeURIComponent(s.replace(/\s+/g,' ').trim().slice(0,200))
let j
const valid=d=>d&&typeof d==='object'&&('result' in d)&&(d.result===null||Array.isArray(d.result))
try{
j=window.jQuery?.ajax?await new Promise((ok,fail)=>window.jQuery.ajax({url,method:'GET',dataType:'json',jsonp:false,crossDomain:true,timeout:8500,cache:true}).done(ok).fail((r,status)=>fail(status==='timeout'?new DOMException('timeout','TimeoutError'):Error(r.status?'HTTP '+r.status:'rede')))):await json(url)
if(!valid(j))throw Error('formato inesperado')
}catch(first){
if(/^HTTP (403|429)$/.test(first.message))throw first
try{j=await isolatedViaf(url)}catch{throw first}
if(!valid(j))throw Error('formato inesperado')
}
return (j.result||[]).filter(x=>/^\d+$/.test(x.viafid)&&/^(personal|person|personalname)$/i.test(x.nametype||x.nameType)).map(x=>{
let [a,b,f]=String(x.term||x.displayForm).split(/,\s*/),d=/^\d{3,4}\s*-/.test(f||'')?f:''
return {name:[b,a].filter(Boolean).join(' '),dates:d,via:[String(x.viafid)],head:b?{a,b}:null,aliases:[],pseudo:[],birth:[]}
})
}
async function localMatches(s){
const u='/cgi-bin/koha/authorities/authorities-home.pl?'+new URLSearchParams({op:'do_search',type:'intranet',operator:'contains',marclist:'mainentry',value:s,orderby:'HeadingAsc'})
const r=await fetch(u,{signal:AbortSignal.timeout(9000)})
if(!r.ok)throw Error()
const doc=new DOMParser().parseFromString(await r.text(),'text/html'),id=new URLSearchParams(location.search).get('authid')
const out=new Map()
for(const a of all('a[href*="detail.pl"][href*="authid="]',doc)){
const key=a.getAttribute('href').match(/[?&]authid=(\d+)/)?.[1]
if(!key||key===id||out.has(key))continue
const row=a.closest('tr,li')||a,table=row.closest('table')
const col=table?all('thead th',table).findIndex(th=>/^(tipo|tipo de autoridade|authority type|type)$/.test(norm(th.textContent))):-1
const raw=clean(row.dataset.authtypecode||row.cells?.[col]?.textContent||one('.authtypecode,.authtype,.authority-type',row)?.textContent)
out.set(key,{id:key,type:kind(raw||row.textContent)||raw.slice(0,55),name:clean(a.textContent).slice(0,85)})
if(out.size===12)break
}
const items=[...out.values()]
await Promise.all(items.filter(x=>!x.type).map(async x=>{
try{
const response=await fetch('/cgi-bin/koha/authorities/detail.pl?authid='+x.id,{signal:AbortSignal.timeout(4500)})
if(!response.ok)return
const d=new DOMParser().parseFromString(await response.text(),'text/html')
const code=one('input[name=authtypecode],#authtypecode:disabled',d)?.value
const title=all('h1,h2,.authtype,.authority-type',d).map(el=>el.textContent).join(' ')
const marc=all('li,tr',d).find(el=>/^942\b/.test(clean(el.textContent))&&el.textContent.length<180)
x.type=kind(code)||kind(title)||kind(marc?.textContent)||clean(code).slice(0,40)
}catch{}
}))
return items
}
function kind(raw){
const s=norm(raw)
if(/pessautor|pessoa como autor/.test(s))return 'Pessoa como autor'
if(/pessassunt|pessoa como assunto/.test(s))return 'Pessoa como assunto'
if(/geogassun|nome geografico/.test(s))return 'Nome geográfico'
if(/colecautor/.test(s))return 'Coleção'
if(s==='assunto')return 'Assunto'
return ''
}
function duplicates(){
const current=subject?'Pessoa como assunto':'Pessoa como autor'
const rows=a=>a.map(x=>`<div class="line row">${link('/cgi-bin/koha/authorities/detail.pl?authid='+x.id,'#'+x.id)}<span class="grow">${esc(x.name)}</span><strong>${esc(x.type||'Por confirmar')}</strong></div>`).join('')
const same=dupes.filter(x=>x.type===current),unknown=dupes.filter(x=>!x.type),other=dupes.filter(x=>x.type&&x.type!==current)
return dupes.length?`<article style="margin-top:8px"><h3>Possíveis duplicados no Koha</h3>${same.length?rows(same):'<small>Sem correspondência confirmada da mesma tipologia</small>'}${rows(unknown)}${other.length?`<details><summary>Outras tipologias (${other.length})</summary>${rows(other)}</details>`:''}</article>`:''
}
let wdState='idle',viaMessage=''
const term=()=>q.value.trim().replace(/^viaf\s*:?\s*/i,'')
function matches(x,s){
if(/^Q\d+$/i.test(s))return x.id===s.toUpperCase()
if(/^\d+$/.test(s))return x.via.includes(s)
const words=norm(s.replace(/,?\s*\d{4}\s*[-–]\s*\d{0,4}$/,'')).split(' ').filter(Boolean)
if(!words.length)return false
return [x.name,...x.aliases,...x.pseudo,...x.birth,...Object.values(x.e?.labels||{}).map(v=>v.value)].some(n=>{
const parts=norm(n).split(' ')
return words.every(w=>{const i=parts.findIndex(v=>w===v||w.length===1&&words.length>1&&v.startsWith(w));return i>=0&&parts.splice(i,1).length})
})
}
function canExport(){
return wdState==='empty'&&last===term()&&!!last&&!person?.id&&!ids('wikidata').length&&!/^Q\d+$/i.test(last)
}
function failure(e){
if(e?.name==='TimeoutError')return 'tempo de espera excedido'
if(e?.name==='SyntaxError')return 'resposta inválida'
return /^HTTP \d+|^formato inesperado/.test(e?.message)?e.message:'sem resposta acessível'
}
let snapshot=null
async function search(initial=false){initial=initial===true;snapshot=null;clearTimeout(timer);
scan();let s=q.value.trim().replace(/^viaf\s*:?\s*/i,'')
if(!s||busy)return
wdState="pending";viaMessage=""
const t=++token;last=s;person=null;props=[];list=[];dupes=[];draft='';status='A pesquisar…';msg('');show(initial?1:0)
const wdTask=Promise.resolve().then(()=>wikidata(s))
const viaTerm=/^Q\d+$/i.test(s)?wdTask.then(rows=>rows.find(x=>x.id===s.toUpperCase())?.name||local(),()=>local()):Promise.resolve(s)
const viaTask=viaTerm.then(name=>name?(viaf(name)):[])
const combined=Promise.allSettled([wdTask,viaTask,localMatches(/^Q?\d+$/i.test(s)?local()||s:s)])
let preview=null
try{
const found=(await wdTask).filter(x=>matches(x,s))
if(t!==token)return
if(tab===(initial?1:0)&&found.length===1){
const x=found[0],byId=/^Q\d+$/i.test(s)||/^\d+$/.test(s)
if(byId||norm(s)===norm(x.name)){
x.linked=ids('wikidata').includes(x.id)||x.via.some(v=>ids('viaf').includes(v))
x.pending=!x.linked&&!byId
preview=x
list=found;status='A verificar o VIAF e o Koha…'
choose(x,t)
}
}
if(!preview&&tab===(initial?1:0)){list=found;status='A verificar o VIAF e o Koha…';show(0)}
}catch{}
const results=await combined
if(t!==token)return
const name=await viaTerm
if(t!==token)return
snapshot={name,s,results}
mergeResults(results,s,name,true)
}
async function retryVia(){
if(!snapshot||busy)return
const {name,s,results}=snapshot
const t=++token
const button=$('#retryVia')
button.disabled=true;button.textContent='A consultar o VIAF…'
const [response]=await Promise.allSettled([Promise.resolve().then(()=>viaf(name))])
if(t!==token||term()!==s)return
results[1]=response
mergeResults(results,s,name)
}
function mergeResults(results,s,name,keep=false){
viaMessage=''
let [w,v,k]=results.map(r=>r.value||[]);dupes=k
w=w.filter(x=>matches(x,s)).map(x=>({...x,confirmed:[]}))
wdState=results[0].status==='rejected'?'failed':w.length?'found':'empty'
v=v.filter(x=>matches(x,name)||w.some(a=>a.via.includes(x.via[0])))
for(let item of v){
const match=w.find(x=>x.via.includes(item.via[0]))
if(match){match.matched=true;match.confirmed.push(item.via[0]);if(item.head)match.vhead=item.head}
else if(!w.some(x=>!x.id&&x.via[0]===item.via[0]))w.push(item)
}
for(const x of w){
const exact=[x.name,...x.aliases].map(norm).some(n=>n===norm(local())||n===norm(s)),date=x.dates&&get(200,'f')===x.dates,id=x.id&&(ids('wikidata').includes(x.id)||s.toUpperCase()===x.id)||x.via.some(v=>ids('viaf').includes(v)||v===s)
x.score=100*!!id+20*!!date+10*exact+5*!!x.matched+2*!!x.id
x.why=[id&&'Identificador',date&&'Datas',exact&&'Nome',x.matched&&'Duas fontes'].filter(Boolean).join(' · ')
}
list=w.sort((a,b)=>b.score-a.score)
status=list.length+' resultado'+(list.length===1?'':'s')
if(wdState==='failed')status+=' · Falha na pesquisa Wikidata ('+failure(results[0].reason)+')'
if(wdState==='empty')status+=' · Sem correspondência no Wikidata'
if(results[2].status==='rejected')status+=' · Koha sem resposta'
if(!name)viaMessage='Sem nome para consultar o VIAF.'
else if(results[1].status==='fulfilled'&&!v.length)viaMessage='Sem correspondência direta no VIAF.'
if(results[1].status==='rejected')viaMessage='Consulta direta ao VIAF falhou ('+failure(results[1].reason)+').'
if(person){
const hit=list.find(x=>x.id&&x.id===person.id)
if(hit){person.confirmed=hit.confirmed;person.matched=hit.matched}
}
if(tab===4||keep&&tab===2)return
if(tab===1&&person){const scroll=main.scrollTop;show(1);main.scrollTop=scroll}
else show(0)
}
const EntryRules=(()=>{
const groups={"Deteção": {"auto": "Automática"}, "Tradições ibéricas e brasileira": {"pt": "Portuguesa", "br": "Brasileira", "es": "Espanhola", "ca": "Catalã"}, "Europa Ocidental": {"fr": "Francesa", "it": "Italiana", "de": "Alemã", "nl": "Neerlandesa", "en": "Inglesa", "ga": "Irlandesa"}, "Europa Central e Oriental": {"hu": "Húngara", "ru": "Russa", "pl": "Polaca", "sl": "Outras tradições eslavas"}, "Europa Nórdica": {"is": "Islandesa", "nord": "Outras tradições nórdicas"}, "Ásia Oriental e Sudeste Asiático": {"zh": "Chinesa", "ja": "Japonesa", "ko": "Coreana", "vi": "Vietnamita"}, "Outras tradições": {"ar": "Árabe", "he": "Hebraica", "fa": "Persa", "in": "Indiana"}, "Formas especiais": {"direta": "Ordem direta", "royal": "Soberanos", "relig": "Papas e nomes religiosos", "noble": "Títulos nobiliárquicos", "classic": "Autores clássicos e medievais", "initial": "Iniciais"}, "Identidades": {"pseudo": "Pseudónimos", "hetero": "Heterónimos", "stage": "Nomes artísticos"}, "Exceções": {"manual": "Definição manual"}},labels=Object.assign({},...Object.values(groups))
const cc={PT:'pt',BR:'br',ES:'es',CO:'es',MX:'es',AR:'es',CL:'es',PE:'es',UY:'es',VE:'es',CU:'es',FR:'fr',DE:'de',AT:'de',NL:'nl',IT:'it',GB:'en',US:'en',IE:'ga',HU:'hu',RU:'ru',PL:'pl',IS:'is',NO:'nord',DK:'nord',SE:'nord',CN:'zh',TW:'zh',JP:'ja',KR:'ko',KP:'ko',VN:'vi',IL:'he',IR:'fa',IN:'in'}
const langs=Object.fromEntries('pt es ca fr de nl it en ga hu ru pl is zh ja ko vi ar he fa'.split(' ').map(k=>[k,k]))
const region={br:'pt',us:'en'}
const titleModes=['royal','relig','noble','classic','stage','is','direta']
const review=['ar','fa','he','in','sl','nord','pseudo','hetero','stage','initial','royal','relig','noble','classic','manual','is']
function detect(x){
const name=x.name.trim(),n=norm(name),facts=[],warn=[],countries=uniq((x.countries||[]).map(v=>cc[v.code])),mother=uniq((x.mother||[]).map(v=>langs[v.iso])),written=uniq((x.languages||[]).map(v=>langs[v.iso]))
const text=arr=>uniq((arr||[]).map(v=>v.text||v)).join(', ')
function note(label,v){if(v)facts.push(label+' · '+v)}
note('Apelido (P734)',text(x.family));note('Nome próprio (P735)',text(x.given));note('Nome original (P1559)',text(x.native));note('Língua materna (P103)',text(x.mother));note('Línguas usadas (P1412)',text(x.languages));note('Cidadania (P27)',text(x.countries));note('Título (P97)',text(x.titles));note('Cargo (P39)',text(x.roles));note('Ocupação (P106)',text(x.jobs));note('Nascimento (P569)',x.dates?.split('-')[0]);note('Nome de nascimento (P1477)',text(x.birth));note('Pseudónimo (P742)',text(x.pseudo))
let country=countries.length===1?countries[0]:'',lang=mother.length===1?mother[0]:written.length===1?written[0]:''
let mode=lang||country||'auto'
if(country==='br'&&lang==='pt')mode='br'
if(country&&lang&&lang!==(region[country]||country)&&!(country==='es'&&lang==='ca'))warn.push('Língua e cidadania sugerem convenções diferentes.')
if(countries.length>1||mother.length>1)warn.push('Há mais de uma tradição possível.')
const job=norm(text([...(x.roles||[]),...(x.jobs||[])]))
const numeral=/\s[IVXLCDM]+$/.test(name)
if(/\b(papa|pope|pontifice)\b/.test(job)||/^papa /.test(n))mode='relig'
else if(/\b(rei|rainha|king|queen|imperador|emperor)\b/.test(job)||numeral)mode='royal'
else if(/^(conde|duque|marques|visconde|bar[aã]o) (de|da|do) /.test(n))mode='noble'
else if(x.pseudo?.some(v=>norm(v)===n))mode='pseudo'
else if(/^leonardo da vinci$/.test(n))mode='classic'
else if(!name.includes(' '))mode='direta'
else if(mode==='auto'&&/\bvan (der |den )?/i.test(name))mode='nl'
else if(mode==='auto'&&/\bvon /i.test(name))mode='de'
else if(mode==='auto'&&/\b\p{L}\./u.test(name))mode='initial'
if(x.titles?.length&&mode!=='noble')warn.push('Confirme se a entrada se faz pelo título ou pelo nome civil.')
if(numeral)warn.push('Verifique a numeração e a dignidade antes de separar $d e $c.')
if(/^\d{3,4}-/.test(x.dates||'')&&Number(x.dates.split('-')[0])<1600)warn.push('Nome histórico. Confirme a forma consagrada na BNP.')
if(/(?:^|\s)\p{L}\./u.test(name))warn.push('Iniciais presentes. Verifique o desenvolvimento antes de usar $g.')
return {mode,facts,warn}
}
function propose(x,selected='auto'){
const d=detect(x),mode=selected==='auto'?d.mode:selected
let name=x.name.trim(),w=name.split(/\s+/),cut=w.length-1,reason='',a='',b='',c='',num='',level=1
const family=uniq(x.family||[]).sort((a,b)=>b.length-a.length)
const last=family.find(f=>norm(name).endsWith(' '+norm(f))),first=family.find(f=>norm(name).startsWith(norm(f)+' '))
const oriental=['hu','zh','ja','ko','vi'].includes(mode)
const direct=titleModes.includes(mode)
const suffix=(k)=>{a=w.slice(k).join(' ');b=w.slice(0,k).join(' ')}
const parts=name.match(/^(.+?)\s+([IVXLCDM]+)$/)
const fixed=name.match(/(?:Castelo Branco|Corte Real|Espírito Santo|São Paulo|Santa Maria|Almada Negreiros)$/i)
if(mode==='manual'){a=get(200,'a')||name;b=get(200,'b');c=get(200,'c');num=get(200,'d');reason='Construção manual a partir da folha ou do nome completo.';level=2}
else if(mode==='noble'){const m=name.match(/^(.+?\s+d[aeo]s?)\s+(.+)$/i);a=m?.[2]||name;c=m?.[1]||'';reason='Verifique o elemento distintivo do título e a forma preferida.';level=2}
else if(parts&&['royal','relig','direta'].includes(mode)){a=parts[1].replace(/^(Papa|D\.)\s+/i,'');num=parts[2];reason='Numeração separada do nome. Complete o qualificativo se documentado.';level=2}
else if(name.includes(',')){[a,b]=name.split(/,\s*/);reason='O nome já apresenta uma vírgula. Confira a separação.';level=1}
else if(direct||w.length===1){a=name;reason=mode==='is'?'Possível patronímico. Confirme a ordem direta.':'Verifique se a forma completa deve ficar em $a.';level=review.includes(mode)||!name.includes(' ' )&&/\p{Script=Han}/u.test(name)?2:1}
else if(oriental){
if(last||first){if(last)suffix(w.length-last.split(/\s+/).length);else{let k=first.split(/\s+/).length;a=w.slice(0,k).join(' ');b=w.slice(k).join(' ')}reason='Apelido localizado pelo valor de P734. Confira a ordem da forma romanizada.'}
else {if(mode==='ja')suffix(cut);else{a=w[0];b=w.slice(1).join(' ')}reason='Ordem apenas provável. Confirme o apelido e a romanização.';level=2}
}
else if(['pt','br'].includes(mode)&&fixed){suffix(w.length-fixed[0].split(' ').length);reason='Expressão composta preservada como palavra de ordem.'}
else if(['pt','br'].includes(mode)&&/^(filh[oa]|netto?|nett?a|neto|j[uú]nior|sobrinh[oa])$/i.test(w[cut])&&cut>1){suffix(cut-1);reason='O termo de parentesco acompanha o apelido anterior.'}
else if(['es','ca'].includes(mode)){
if(cut>2&&/^(y|i)$/i.test(w[cut-1]))cut-=2
else if(last&&last.includes(' '))cut=w.length-last.split(' ').length
else if(cut>1)cut--
suffix(cut);reason='Confirme o início do primeiro apelido. Conserve o segundo quando documentado.'
if(!last&&w.length>3)level=2
}
else if(['fr','it','ga','en','de','nl'].includes(mode)){
const rx={fr:/^(le|la|les|du|des)$/i,it:/^(da|di|del|de|della|dalla|lo|la|dei|degli|delle|dal)$/i,ga:/^(ó|mac|ní|nic|ua)$/i,en:/^(le|van|de|von)$/i,de:/^(zum|zur|vom)$/i,nl:/^$/}
if(cut>1&&rx[mode].test(w[cut-1]))cut--
else if(mode==='fr'&&/^d['’]/i.test(w[cut])){a=w[cut].slice(2);b=w.slice(0,cut).join(' ')+' '+w[cut].slice(0,2)}
else if(last&&last.includes(' ')&&!['fr','de','nl'].includes(mode))cut=w.length-last.split(/\s+/).length
if(!a)suffix(cut)
reason='Confira as partículas e os limites do apelido na forma documentada.'
if(mode==='nl'&&/\bvan\b/i.test(name))reason='Na convenção neerlandesa proposta, van acompanha o nome próprio em $b.'
}
else if(last){suffix(w.length-last.split(/\s+/).length);reason='A sequência final coincide com o apelido documentado em P734.'}
else {suffix(cut);reason='Separação provisória pelo último elemento. Confirme a forma de entrada.';if(mode==='auto'||review.includes(mode))level=2}
if(review.includes(mode))level=Math.max(level,1)
if(mode==='auto'&&x.head&&selected==='auto'&&x.head.a){a=x.head.a;b=x.head.b||'';reason='Divisão indicada pelo VIAF. Confirme os elementos.';level=1}
if(x.head&&selected==='auto'&&x.head.a&&norm(x.head.a)!==norm(a))d.warn.push('A palavra de ordem do VIAF difere da proposta.')
if(family.length>1)d.warn.push('Há vários apelidos documentados.')
if(!a){a=name;b='';level=2}
const given=uniq(x.given||[]).some(v=>norm(v)===norm(b))
if(level===1&&family.length===1&&norm(family[0])===norm(a)&&given&&!review.includes(mode)&&!d.warn.length&&selected==='auto'&&b)level=0
if(level===0)reason='O apelido e o nome próprio coincidem com P734 e P735.'
if(d.warn.length)level=Math.max(level,1)
if(selected!=='auto'&&selected!==d.mode)d.warn.push('Regra escolhida manualmente. Sugestão inicial: '+labels[d.mode]+'.')
return {a,b,c,d:num,mode,level,reason,facts:d.facts,warn:uniq(d.warn),suggested:d.mode}
}
return {groups,labels,propose}
})()
let proposal=null,validated=false
const entryField=p=>p.t==='200'&&'abcdg'.includes(p.k)
const blocked=p=>entryField(p)&&!validated
const proposed=k=>props.find(p=>p.t==='200'&&p.k===k)?.value||''
function currentName(){
const a=proposed('a'),b=proposed('b'),d=proposed('d'),c=proposed('c')
return '200 #'+(b?'1':'0')+'  $a '+a+(b?'  $b '+b:'')+(d?'  $d '+d:'')+(c?'  $c '+c:'')
}
function selector43(x){
const h=proposal,caption=['Proposta automática','Validar a forma','Intervenção manual'][h.level]
const level=validated?'ok':h.level===2?'red':'amber'
return `<div class="rule43"><div class="line"><label class="grow" for="mode">Forma de entrada</label><select id="mode">${Object.entries(EntryRules.groups).map(([group,modes])=>`<optgroup label="${group}">${Object.entries(modes).map(([v,t])=>`<option value="${v}" ${x.mode===v?'selected':''}>${t}</option>`).join('')}</optgroup>`).join('')}</select></div>
<div class="notice43 ${level}"><b>${validated&&h.level?'Validada':caption}</b> · ${EntryRules.labels[h.mode]}</div>
<div class="reason43">${esc(h.reason)}</div>${h.warn.map(t=>`<div class="caution43">${esc(t)}</div>`).join('')}
<div id="preview43">${esc(currentName())}</div>
<div class="line"><button id="accept43" ${validated?'disabled':''}>${validated?'✓ Forma aceite':h.level===2?'Rever subcampos':'Validar proposta'}</button><button id="edit43">Ajustar nome</button></div>
<details id="manual43" ${x.mode==='manual'?'open':''}><summary>Editar subcampos do 200</summary><div class="manualGrid">${[['a','Palavra de ordem'],['b','Restante nome'],['d','Numeração'],['c','Qualificativo']].map(([k,t])=>`<label>$${k} · ${t}<input data-name43="${k}" value="${esc(proposed(k))}"></label>`).join('')}</div><button id="set43">Usar esta forma</button></details>
${guidance(h.mode)}
</div>`
}
function rebuild43(mode,custom){
const prior=props.slice()
person.mode=mode;person.adjusted=custom
build()
for(const p of props){
const old=prior.find(v=>p.variant?v.original===p.original:v.t===p.t&&v.k===p.k&&v.src===p.src&&v.value===p.value)
if(old&&(!entryField(p)||p.value===old.value))Object.assign(p,old)
}
}
function verify43(){
if(!proposed('a')){msg('Preencha a palavra de ordem.');return false}
if(proposed('d')&&!/^[IVXLCDM]+$/i.test(proposed('d'))){msg('Verifique a numeração romana em $d.');return false}
if(!proposed('b')&&get(200,'b')){msg('O 200 $b já está preenchido. Reveja a folha antes de mudar para ordem direta.');return false}
validated=true;msg('Forma validada no painel. O registo ainda não foi alterado.');return true
}
function option(t,v){
const el=subs(fields[t]?.[0],'a')[0]
if(!el)return null
if(el.tagName!=='SELECT')return null
const choices=all('option',el).filter(o=>o.value&&!o.disabled&&[v.text,v.code].filter(Boolean).some(x=>norm(x)===norm(o.text)||t==='102'&&norm(x)===norm(o.value)))
return choices.length===1?choices[0].value:null
}
async function choose(x,t=token){
if(arguments.length===1)x.pending=false
draft='';msg('');person=x;props=[];x.mode='auto';x.adjusted=null;build();show(1)
if(x.e&&!x.loaded)msg('A completar a ficha…')
if(x.e&&!x.loaded){
const e=x.e,ps=['P27','P21','P106','P101','P734','P19','P20','P39','P735','P103','P1412','P97'],keys=uniq(ps.flatMap(p=>refs(e,p)))
let data={}
try{data=await entities(keys,true)}catch{if(t===token)msg('Dados complementares indisponíveis.')}
if(t!==token||person!==x)return
let values=p=>refs(e,p).map(id=>({id,text:label(data[id]),code:claims(data[id],'P297')[0],iso:claims(data[id],'P218')[0]})).filter(v=>v.text||v.code)
x.countries=values('P27');x.sex=values('P21').map(v=>({...v,text:({Q6581097:'Masculino',Q6581072:'Feminino'})[v.id]||v.text}))
x.given=values('P735').map(v=>v.text);x.native=claims(e,'P1559').map(v=>v.text);x.mother=values('P103');x.languages=values('P1412');x.titles=values('P97');x.roles=values('P39');x.jobs=values('P106');x.areas=values('P101');x.family=values('P734').map(v=>v.text)
x.places=['P19','P20'].map(p=>values(p).map(v=>v.text).join(', '));x.active=dates(e,'P2031','P2032')
x.pic=claims(e,'P18')[0];x.wiki=e.sitelinks?.ptwiki?.title
x.ambiguous=['P569','P570'].some(p=>year(e,p).length>1)
}
if(t!==token||person!==x)return
x.loaded=true;if($('#msg').textContent.includes('completar'))msg('')
person=x
if(tab!==2){build();if(tab===1)show(1)}
else if(!busy){
const prior=props.slice(),restore=rememberPosition(null)
build()
for(const p of props){
const prev=prior.find(v=>v.t===p.t&&v.k===p.k&&v.src===p.src&&v.original===p.original&&(!p.src||v.value===p.value))
if(prev&&(!entryField(p)||prev.value===p.value))Object.assign(p,prev)
}
show(2);restore()
}
}
function build(){
scan();props=[]
let x=person,h=EntryRules.propose(x,x.mode)
if(x.adjusted)Object.assign(h,x.adjusted,{level:2,reason:'Forma ajustada pelo catalogador.'})
proposal=h;validated=h.level===0
let add=(t,k,title,value,opt={})=>{
t=String(t)
if(!fields[t]||!value||!subs(fields[t][0],k).length)return
props.push({t,k,title,value,...opt})
}
rule=h.reason
add('017','a','Wikidata',x.id,{src:'wikidata'})
for(let v of x.via)add('017','a','VIAF',v,{src:'viaf',manual:x.via.length>1})
for(let [t,title,arr] of [['102','Nacionalidade',x.countries],['120','Género',x.sex]])for(let v of arr||[])add(t,'a',title,v.text||v.code,{coded:v,manual:arr.length>1})
add(200,'a','Palavra de ordem',h.a);add(200,'b','Restante nome',h.b)
add(200,'f','Datas',x.dates)
add(200,'d','Numeração',h.d)
add(200,'c','Qualificativo',h.c)
const full=x.birth.find(n=>n&&x.name.includes('.')&&n.endsWith(h.a)&&n!==x.name)
if(full)add(200,'g','Nome desenvolvido',full.slice(0,-h.a.length).trim(),{manual:true})
for(const [k,title,arr] of [['c','Profissão',x.jobs],['d','Área de atividade',x.areas]])add(340,k,title,arr?.map(v=>v.text).join(', '))
add(340,'f','Atividade',x.active)
if(x.id&&props.some(p=>p.t==='340'))add(340,'9','Fonte',WD+'entity/'+x.id)
let seen=new Set([norm(x.name),norm(h.a+' '+(h.b||''))])
for(let s of uniq([...x.pseudo,...(x.forms||[])])){
if(!s||seen.has(norm(s)))continue
seen.add(norm(s))
let pseudo=x.pseudo.some(v=>norm(v)===norm(s)),z=EntryRules.propose({name:s},pseudo||['manual','royal','relig','noble','classic','stage','hetero','initial'].includes(h.mode)?'auto':h.mode)
add(pseudo&&!fields[400]?500:400,'a',pseudo?'Pseudónimo':x.birth.includes(s)?'Nome de nascimento':'Variante',z.a,{b:z.b||'',variant:true,pseudo,original:s,manual:true})
}
}
function state(p){
const {t,k,value:v}=p,roots=fields[t]||[],old=get(t,k),same='Coincide',conf='Diverge'
if(!v||!roots.length)return 'Rever'
if(p.src)return ids(p.src).includes(v)?same:ids(p.src).length?conf:'Novo'
if(p.variant)return roots.some(r=>norm(get(t,'a',r))===norm(v)&&norm(get(t,'b',r))===norm(p.b))?same:'Novo'
if(p.coded){
let val=option(t,p.coded)
if(!val)return 'Sem código'
if(subs(roots[0],k).some(e=>e.value===val))return same
if(t==='102')return 'Novo'
}
if(old)return old===v?same:conf
if(t==='340'&&get(340,'9')&&get(340,'9')!==WD+'entity/'+person.id)return 'Rever'
return 'Novo'
}
const conflict=()=>!!person&&((ids('wikidata').length>0&&person.id&&!ids('wikidata').includes(person.id))||person.via.length&&ids('viaf').length&&!person.via.some(v=>ids('viaf').includes(v)))||props.some(p=>state(p)==='Diverge'&&(p.src||p.t==='200'))||person?.ambiguous
function eligible(){return props.filter(p=>!blocked(p)&&(!filterState||kindOf(p)===filterState)&&state(p)==='Novo'&&(!p.manual||p.checked)&&!p.skip)}
function counts(){
const n=eligible().length
$('#count').textContent=person?n+(n===1?' selecionado':' selecionados'):''
$('#apply').textContent=props.some(p=>p.skip||p.checked)?'Transferir seleção →':'Transferir seleção →'
$('#apply').disabled=!n||busy||conflict();$('#undo').disabled=!undo.length||busy;$('#undo').title='Desfazer a última transferência ('+undo.length+')'
const sheet=tab===1&&!!person
$('#review').hidden=!sheet
$('#undo').hidden=sheet&&!undo.length
if(sheet)$('#count').textContent=props.filter(p=>state(p)==='Novo').length+' propostas novas'
$('footer').hidden=tab===4||!sheet&&!(tab===2&&person)&&!undo.length;$('#apply').hidden=tab!==2||!person
}
const warning=s=>`<div class="warn">${esc(s)}</div>`,sources=x=>[x.id&&link(WD+'wiki/'+x.id,x.id),...x.via.map(v=>link(via+v,'VIAF '+v+(x.id&&!x.confirmed?.includes(v)?' · via Wikidata':' · consulta direta')))].filter(Boolean).join('　')
function card(x){
let pic=x.pic?`<img class="avatar" alt="" src="https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(x.pic)}?width=160">`:`<div class="avatar">${esc(x.name.split(' ').slice(0,2).map(s=>s[0]).join(''))}</div>`
return `<article><div class="line">${pic}<div class="grow"><h2>${esc(x.name)}</h2>${esc(x.dates)}<div class="muted">${esc(x.desc)}</div></div></div><div class="row">${sources(x)}</div>${x.via.length>1?warning('Vários VIAF. Confirme e escolha apenas um.'):''}${x.ambiguous?warning('Datas contraditórias no Wikidata.'):''}</article>`
}
function renderProp(p,i){
const s=state(p),ok=s==='Novo'&&!blocked(p),old=get(p.t,p.k)
return `<div class="row" data-i="${i}" data-state="${s}"><div class="line"><code>${p.t} $${p.k}</code><strong class="grow">${p.title}</strong><small>${s}</small>${ok?`<input type="checkbox" aria-label="Incluir na transferência" style="width:auto" ${(p.manual?p.checked:!p.skip)?'checked':''}>`:''}</div>${s==='Diverge'?`<small>Koha · ${esc(p.src?ids(p.src).join(', '):old)}</small>`:''}<div class="line" style="margin-top:5px">${p.src||p.coded||p.k==='9'?`<span class="grow">${esc(p.k==='9'?p.value.replace('https://www.',''):p.value)}</span>`:`<input aria-label="${p.title}" data-key="value" value="${esc(p.value)}">`}${p.variant?`<input aria-label="Restante nome" data-key="b" value="${esc(p.b)}">`:''}<button data-put="${i}" title="Transferir ${p.t} $${p.k}" ${ok?'':'disabled'}>${s==='Coincide'?'✓':ok?'Enviar →':blocked(p)?'Validar':'Rever'}</button></div>${p.pseudo&&fields[400]&&fields[500]?`<div class="dest"><button data-dest="400" aria-pressed="${p.t==='400'}">400 · Variante</button><button data-dest="500" aria-pressed="${p.t==='500'}">500 · Relação</button></div>`:''}</div>`
}
function pseudoTools(x){
return uniq(x.pseudo).map(name=>{
const i=props.findIndex(p=>p.pseudo&&norm(p.original)===norm(name))
const actions=i<0?'':['400','500'].filter(t=>fields[t]&&subs(fields[t][0],'a').length).map(t=>`<button data-prepare="${i}" data-tag="${t}">${t==='400'?'400 · Variante':'500 · Relação'}${state({...props[i],t})==='Coincide'?' ✓':''}</button>`).join('')
return `<div class="row"><small>Pseudónimo</small><div><strong>${esc(name)}</strong></div><div class="dest">${actions}</div></div>`
}).join('')
}
function guidance(mode){
const guides={...{"br": ["Brasileira", "Identifique o último apelido e conserve o termo de parentesco quando fizer parte dele.", "Filho, Júnior ou Neto podem ter outras funções. Confirme a forma usada na obra.", [["João Cabral de Melo Neto", "Melo Neto", "João Cabral de"], ["Jorge Amado", "Amado", "Jorge"], ["Carlos Drummond de Andrade", "Andrade", "Carlos Drummond de"]]], "ca": ["Catalã", "Mantenha os dois apelidos e a conjunção i em $a quando a forma documentada os inclui.", "Não acrescente um segundo apelido ausente da fonte. Confirme a forma preferida.", [["Joan Miró i Ferrà", "Miró i Ferrà", "Joan"], ["Antoni Gaudí i Cornet", "Gaudí i Cornet", "Antoni"], ["Mercè Rodoreda", "Rodoreda", "Mercè"]]], "fr": ["Francesa", "Em geral, de ou d’ ficam com o nome próprio. Conserve o artigo ou a contração que inicia o apelido, como Le, La, Du ou Des.", "A sequência de La exige que se identifique a função de cada palavra. Verifique a tradição associada à pessoa.", [["Charles de Gaulle", "Gaulle", "Charles de"], ["Jean de La Fontaine", "La Fontaine", "Jean de"], ["Joachim Du Bellay", "Du Bellay", "Joachim"]]], "de": ["Alemã", "Em geral, a preposição von ou van fica no final de $b. Uma contração como zum pode integrar a palavra de ordem.", "Confirme a grafia e a tradição de uso. Verifique as partículas compostas e os títulos.", [["Ludwig van Beethoven", "Beethoven", "Ludwig van"], ["Johann Wolfgang von Goethe", "Goethe", "Johann Wolfgang von"], ["Thomas Mann", "Mann", "Thomas"]]], "nl": ["Neerlandesa", "No uso neerlandês dos Países Baixos, partículas separadas como van, de ou van der ficam geralmente no fim de $b.", "Não generalize esta prática à Bélgica ou a famílias que adotaram outra convenção.", [["Vincent van Gogh", "Gogh", "Vincent van"], ["Johannes Vermeer", "Vermeer", "Johannes"], ["Edsger W. Dijkstra", "Dijkstra", "Edsger W."]]], "en": ["Inglesa", "Use o apelido documentado, conservando hífen e partículas que integrem a forma usada.", "Confirme apelidos compostos e nomes artísticos. Não desenvolva iniciais por inferência.", [["George Bernard Shaw", "Shaw", "George Bernard"], ["Virginia Woolf", "Woolf", "Virginia"], ["Ursula K. Le Guin", "Le Guin", "Ursula K."]]], "ga": ["Irlandesa", "Conserve os prefixos que integram o apelido, incluindo Ó, O’, Mac e Ní.", "Verifique a forma em irlandês ou inglês. Preserve espaços, apóstrofos e acentos da fonte.", [["Seán O’Casey", "O’Casey", "Seán"], ["Flann O’Brien", "O’Brien", "Flann"], ["Máirtín Ó Cadhain", "Ó Cadhain", "Máirtín"]]], "hu": ["Húngara", "Na ordem húngara, o apelido precede frequentemente o nome pessoal. Registe o apelido em $a e o nome pessoal em $b.", "A edição traduzida pode inverter a sequência. Compare com a forma original e o apelido documentado.", [["Bartók Béla", "Bartók", "Béla"], ["Liszt Ferenc", "Liszt", "Ferenc"], ["Kertész Imre", "Kertész", "Imre"]]], "ru": ["Russa", "Use o apelido em $a. Mantenha o patronímico com o nome pessoal em $b quando ambos figuram na forma escolhida.", "Verifique a romanização e a forma portuguesa estabelecida. Os exemplos ilustram a divisão de nomes já romanizados.", [["Lev Nikolaevich Tolstoy", "Tolstoy", "Lev Nikolaevich"], ["Anton Pavlovich Chekhov", "Chekhov", "Anton Pavlovich"], ["Anna Akhmatova", "Akhmatova", "Anna"]]], "pl": ["Polaca", "Use a forma documentada do apelido, preservando diacríticos e hífen.", "Verifique a ordem do nome e a eventual presença de um apelido duplo.", [["Wisława Szymborska", "Szymborska", "Wisława"], ["Olga Tokarczuk", "Tokarczuk", "Olga"], ["Maria Skłodowska-Curie", "Skłodowska-Curie", "Maria"]]], "sl": ["Outras tradições eslavas", "Identifique primeiro a língua e a convenção específica da autoridade.", "Esta categoria abrange tradições distintas. Reveja a grafia e a estrutura antes de aceitar.", [["Milan Kundera", "Kundera", "Milan"], ["Karel Čapek", "Čapek", "Karel"], ["Danilo Kiš", "Kiš", "Danilo"]]], "is": ["Islandesa", "Quando a pessoa usa nome próprio e patronímico ou matronímico, mantenha a sequência em $a, em ordem direta.", "Verifique se há um apelido hereditário ou outra forma estabelecida. Não interprete automaticamente o último elemento como apelido.", [["Arnaldur Indriðason", "Arnaldur Indriðason"], ["Jón Kalman Stefánsson", "Jón Kalman Stefánsson"], ["Björk", "Björk"]]], "nord": ["Outras tradições nórdicas", "Para apelidos hereditários documentados, use o apelido como palavra de ordem.", "Verifique partículas e nomes históricos segundo a convenção do país. Não aplique automaticamente a prática islandesa.", [["Astrid Lindgren", "Lindgren", "Astrid"], ["Henrik Ibsen", "Ibsen", "Henrik"], ["Hans Christian Andersen", "Andersen", "Hans Christian"]]], "ja": ["Japonesa", "Identifique o apelido, que pode surgir primeiro na ordem japonesa ou no fim de uma forma ocidentalizada.", "Compare os elementos com uma fonte de autoridade. Não altere a romanização automaticamente.", [["Haruki Murakami", "Murakami", "Haruki"], ["Murakami Haruki", "Murakami", "Haruki"], ["Akira Kurosawa", "Kurosawa", "Akira"]]], "ko": ["Coreana", "Na ordem coreana o apelido costuma preceder o nome pessoal. Conserve o nome pessoal completo em $b.", "Confirme a divisão, os espaços e os hífenes na forma romanizada.", [["Han Kang", "Han", "Kang"], ["Bong Joon-ho", "Bong", "Joon-ho"], ["Kim Young-ha", "Kim", "Young-ha"]]], "vi": ["Vietnamita", "Verifique se a forma documentada começa pelo apelido. Conserve os restantes elementos juntos em $b quando a entrada for pelo apelido.", "Confirme nomes compostos, nomes literários e a tradição aplicada pelo catálogo.", [["Nguyễn Du", "Nguyễn", "Du"], ["Nguyễn Nhật Ánh", "Nguyễn", "Nhật Ánh"], ["Nguyễn Phan Quế Mai", "Nguyễn", "Phan Quế Mai"]]], "ar": ["Árabe", "Identifique a forma pela qual a pessoa é conhecida. Nos nomes modernos com apelido documentado, use esse apelido em $a.", "As formas clássicas podem incluir vários elementos de filiação e origem. Confirme o artigo, o elemento de entrada e a romanização.", [["Naguib Mahfouz", "Mahfouz", "Naguib"], ["Mahmoud Darwish", "Darwish", "Mahmoud"], ["Ibn Khaldun", "Ibn Khaldun"]]], "he": ["Hebraica", "Distinga um apelido moderno de uma expressão de filiação ou de uma forma histórica.", "Confirme a romanização e preserve os elementos compostos do apelido.", [["Amos Oz", "Oz", "Amos"], ["David Grossman", "Grossman", "David"], ["David Ben-Gurion", "Ben-Gurion", "David"]]], "fa": ["Persa", "Verifique a existência de apelido hereditário e a forma consagrada para nomes literários ou antigos.", "A romanização não basta para identificar o elemento de entrada.", [["Shirin Ebadi", "Ebadi", "Shirin"], ["Abbas Kiarostami", "Kiarostami", "Abbas"], ["Hafez", "Hafez"]]], "in": ["Indiana", "Determine a convenção da língua e da região e confirme a existência de um apelido.", "A posição final pode corresponder a um nome pessoal ou à filiação. Não desenvolva iniciais sem fonte.", [["Arundhati Roy", "Roy", "Arundhati"], ["Salman Rushdie", "Rushdie", "Salman"], ["R. K. Narayan", "Narayan", "R. K."]]], "royal": ["Soberanos", "Para entrada pelo nome próprio, use $a para o nome, $d para o numeral romano e $c para o qualificativo documentado.", "Confirme a forma portuguesa, o território e a dignidade. Não acrescente títulos por dedução.", [["João II", "João", "", "II", "Rei de Portugal"], ["Manuel I", "Manuel", "", "I", "Rei de Portugal"], ["Luís XIV", "Luís", "", "XIV", "Rei de França"]]], "relig": ["Papas e nomes religiosos", "Para papas, separe o nome pontifício, a numeração e a dignidade. Verifique individualmente os restantes nomes religiosos.", "Não trate santos, membros de ordens e papas como uma categoria uniforme.", [["João Paulo II", "João Paulo", "", "II", "Papa"], ["Bento XVI", "Bento", "", "XVI", "Papa"], ["Francisco", "Francisco", "", "", "Papa"]]], "noble": ["Títulos nobiliárquicos", "Compare o nome civil e o título. Quando a entrada é pelo título, identifique o elemento distintivo e registe a dignidade separadamente.", "Os exemplos ilustram a hipótese de entrada pelo título. Verifique a forma autorizada e o indicador no catálogo de referência.", [["Marquês de Pombal", "Pombal", "", "", "Marquês de"], ["Duque de Palmela", "Palmela", "", "", "Duque de"], ["Conde de Ficalho", "Ficalho", "", "", "Conde de"]]], "classic": ["Autores clássicos e medievais", "Confirme a forma consagrada em português. Conserve em $a uma forma direta quando a fonte assim a estabelece.", "Não deduza um apelido moderno para um nome antigo, latino ou medieval.", [["Homero", "Homero"], ["Aristóteles", "Aristóteles"], ["Tomás de Aquino", "Tomás de Aquino"]]], "initial": ["Iniciais", "Conserve as iniciais da forma preferida em $b quando a entrada for pelo apelido. Use $g apenas para o desenvolvimento documentado dessas iniciais.", "Um nome de nascimento mais extenso pode incluir partes que não correspondem às iniciais.", [["J. R. R. Tolkien", "Tolkien", "J. R. R."], ["C. S. Lewis", "Lewis", "C. S."], ["T. S. Eliot", "Eliot", "T. S."]]], "pseudo": ["Pseudónimos", "Estabeleça primeiro se a forma representa uma variante da mesma identidade ou uma identidade bibliográfica autónoma.", "Use 400 para uma variante e considere 500 quando a relação entre autoridades tiver sido validada. O preenchimento textual do 500 não cria a ligação no Koha.", [["Mark Twain", "Twain", "Mark"], ["George Orwell", "Orwell", "George"], ["Dedalus", "Dedalus"]]], "hetero": ["Heterónimos", "Trate a forma da identidade literária segundo o nome pelo qual é conhecida.", "Verifique se existe registo próprio antes de propor uma relação no 500. Não funda identidades apenas porque partilham um autor civil.", [["Alberto Caeiro", "Caeiro", "Alberto"], ["Ricardo Reis", "Reis", "Ricardo"], ["Álvaro de Campos", "Campos", "Álvaro de"]]], "stage": ["Nomes artísticos", "Preserve a forma artística documentada e verifique se inclui um apelido usado como elemento de entrada.", "Um nome artístico pode ser indivisível mesmo quando tem várias palavras.", [["Madonna", "Madonna"], ["Banksy", "Banksy"], ["Lady Gaga", "Lady Gaga"]]], "manual": ["Definição manual", "Introduza a forma de entrada e os restantes elementos depois de consultar as fontes. A pré-visualização não altera o Koha.", "A validação aplica-se à proposta atual. Qualquer alteração no nome exige nova confirmação.", [["José Saramago", "Saramago", "José"], ["Voltaire", "Voltaire"], ["João II", "João", "", "II", "Rei de Portugal"]]]},
auto:['Como escolher a palavra de ordem','Compare o nome com a forma usada pela pessoa nas obras e com o registo de autoridade da BNP. Identifique primeiro o apelido ou a expressão que serve de entrada.','A nacionalidade é apenas uma pista. Se a divisão sugerida não respeitar o uso documentado, escolha outra regra ou ajuste os subcampos.',[['José Saramago','Saramago','José'],['Gabriel García Márquez','García Márquez','Gabriel'],['Voltaire','Voltaire','']]],
pt:['Entrada pelo apelido em português','Em geral, tome o último apelido como palavra de ordem. As partículas de, da, do, das e dos ficam habitualmente no fim de $b.','Conserve expressões indivisíveis, como Castelo Branco. Verifique termos de parentesco, como Filho ou Júnior, em conjunto com o apelido que os precede.',[['José Saramago','Saramago','José'],['Jorge de Sena','Sena','Jorge de'],['Camilo Castelo Branco','Castelo Branco','Camilo']]],
es:['Entrada pelos apelidos em espanhol','Quando a pessoa usa dois apelidos, a entrada começa geralmente pelo primeiro. Mantenha os dois em $a, na ordem documentada, e coloque os nomes próprios em $b.','Confirme a divisão entre nomes próprios e apelidos. Não trate automaticamente as duas últimas palavras como dois apelidos. Verifique também artigos, preposições e a conjunção y.',[['Gabriel García Márquez','García Márquez','Gabriel'],['Mario Vargas Llosa','Vargas Llosa','Mario'],['Federico García Lorca','García Lorca','Federico']]],
it:['Apelidos italianos e prefixos','Nos nomes italianos modernos, os prefixos como De, Di, Da ou Della integram geralmente o apelido. Conserve a grafia documentada em $a. Os nomes próprios ficam em $b.','Para nomes históricos, verifique se a partícula indica origem geográfica ou se a entrada consagrada se faz pelo nome próprio. Nesses casos, confirme a forma na BNP antes de transferir.',[['Umberto Eco','Eco','Umberto'],['Giuseppe Maria De Rossi','De Rossi','Giuseppe Maria'],['Vittorio De Sica','De Sica','Vittorio']]],
zh:['Apelido e nome pessoal em chinês','Na ordem chinesa tradicional, o apelido surge primeiro. Registe o apelido em $a e o nome pessoal em $b, mesmo quando não é preciso inverter a sequência apresentada.','Confirme a romanização e a ordem usada pela pessoa. O apelido pode ser composto. A ausência de espaços não significa que o nome deva ficar todo em $a.',[['Mao Zedong','Mao','Zedong'],['Deng Xiaoping','Deng','Xiaoping'],['Xi Jinping','Xi','Jinping']]],
direta:['Entrada em ordem direta','Quando a forma autorizada é um nome único, um pseudónimo indivisível ou uma expressão consagrada em ordem direta, conserve essa forma em $a. Deixe $b vazio.','Não escolha esta opção só porque o apelido já aparece primeiro. Se o elemento de entrada for um apelido, utilize o segundo indicador 1. Registe a numeração romana em $d, quando aplicável.',[['Voltaire','Voltaire',''],['Dedalus','Dedalus',''],['Leonardo da Vinci','Leonardo da Vinci','']]]
}
const [title,how,check,examples]=guides[mode]||guides.auto
return `<details class="guide"><summary>Consultar regra</summary><div class="guidebody"><strong>${title}</strong><p>${how}</p><p class="attention"><b>A verificar</b> · ${check}</p><b>Fundamentação para ${esc(person.name)}</b><p>${esc(proposal.reason)}</p><ul>${proposal.facts.map(v=>'<li>'+esc(v)+'</li>').join('')||'<li>Sem elementos estruturados suficientes. Confirme a forma numa fonte de autoridade.</li>'}</ul><b>Exemplos de divisão no campo 200</b>${examples.map(([name,a,b,d,c])=>`<div class="sample"><span>${name}</span><code>200 #${b?1:0}</code><span><b>$a</b> ${a}${b?'　<b>$b</b> '+b:''}${d?'　<b>$d</b> '+d:''}${c?'　<b>$c</b> '+c:''}</span></div>`).join('')}<p class="key">O símbolo # representa um indicador em branco. No Koha, deixe a primeira caixa vazia. Na segunda, use <b>1</b> para entrada pelo apelido ou <b>0</b> para nome próprio ou ordem direta.</p><details><summary>Referências</summary><p>IFLA, <i>Names of Persons</i>, 4.ª ed., 1996. Exemplos ilustrativos. ${link('https://www.ifla.org/g/cataloguing/names-of-persons/','Convenções nacionais e atualizações')} · Para confirmar uma forma específica, consulte o catálogo da BNP.</p>${link('https://repository.ifla.org/bitstreams/b3242560-3c3a-4c46-b385-62a0b4f1a2dc/download#page=168','UNIMARC Authorities · 200')}　${link('https://catalogo.bnportugal.gov.pt/','BNP')}</details></div></details>`
}
const worksCache=new Map();let worksFilter='all',worksQuery='',worksOrder='title',worksPage=1;
const authorityId=()=>new URLSearchParams(location.search).get('authid')||'';
const worksURL=id=>'/cgi-bin/koha/catalogue/search.pl?'+new URLSearchParams({q:'an:'+id});
async function worksFetch(url){const r=await fetch(url,{credentials:'same-origin',signal:AbortSignal.timeout(15000)});if(!r.ok)throw Error('HTTP '+r.status);return new DOMParser().parseFromString(await r.text(),'text/html')}
async function worksMARC(id,aid){const r=await fetch('/cgi-bin/koha/catalogue/showmarc.pl?'+new URLSearchParams({id,viewas:'marcxml'}),{credentials:'same-origin',signal:AbortSignal.timeout(10000)});if(!r.ok)throw Error('HTTP '+r.status);const raw=await r.text();let xml=new DOMParser().parseFromString(raw,'application/xml');if(!xml.getElementsByTagNameNS('*','datafield').length){const h=new DOMParser().parseFromString(raw,'text/html');const pre=h.querySelector('pre,textarea');if(pre)xml=new DOMParser().parseFromString(pre.textContent,'application/xml')}
const fs=[...xml.getElementsByTagNameNS('*','datafield')];if(!fs.length)throw Error('MARCXML indisponível');const sub=(f,k)=>[...f.getElementsByTagNameNS('*','subfield')].filter(e=>e.getAttribute('code')===k).map(e=>clean(e.textContent));const first=(t,k)=>fs.filter(f=>f.getAttribute('tag')===t).flatMap(f=>sub(f,k))[0]||'';const rel=fs.filter(f=>['600','700','701','702'].includes(f.getAttribute('tag'))&&sub(f,'9').includes(aid)).map(f=>({tag:f.getAttribute('tag'),roles:sub(f,'4')}));return {rel,isbn:first('010','a'),title:first('200','a'),year:first('214','d')||first('210','d'),publisher:first('214','c')||first('210','c')};}
async function loadWorks(force=false){const aid=authorityId();if(!/^\d+$/.test(aid))return;let c=worksCache.get(aid);if(c&&!force)return;if(c?.loading)return;c={loading:true,rows:[],next:worksURL(aid),seen:new Set(),pages:0};worksCache.set(aid,c);await moreWorks(c,aid);}
async function moreWorks(c,aid){if(!c.next)return;c.loading=true;c.error='';if(tab===4)renderWorks();try{const url=c.next;const doc=await worksFetch(url);const rows=new Map();for(const a of all('a[href*="detail.pl"][href*="biblionumber="]',doc)){const id=a.getAttribute('href').match(/[?&]biblionumber=(\d+)/)?.[1];if(!id||c.seen.has(id)||!clean(a.textContent))continue;const title=clean(a.textContent);if(!rows.has(id)||a.classList.contains('title'))rows.set(id,{id,title,isbn:clean(a.closest('tr,li')?.querySelector('[data-isbn]')?.getAttribute('data-isbn')||'')});}if(!rows.size&&!doc.querySelector('#searchresults,.searchresults,#results, #search-facets')&&!/sem resultados|no results|nenhum resultado|no results found/i.test(doc.body.textContent))throw Error('Não foi possível reconhecer a página de resultados do Koha');const items=[...rows.values()];for(let i=0;i<items.length;i+=4)await Promise.all(items.slice(i,i+4).map(async row=>{try{const m=await worksMARC(row.id,aid);Object.assign(row,m,{title:m.title||row.title,verified:true})}catch{row.verified=false;row.rel=[]}}));for(const row of items){c.seen.add(row.id);c.rows.push(row)}c.pages++;const next=doc.querySelector('a[rel="next"], .pagination a[aria-label="Next"], .pagination a[aria-label="Seguinte"], .pagination a[title="Next"]')||all('.pagination a',doc).find(a=>/^(next|seguinte|próxima|»|›)$/i.test(clean(a.textContent)));const u=next?new URL(next.getAttribute('href'),location.origin+url):null;c.next=u&&u.origin===location.origin&&u.pathname.endsWith('/catalogue/search.pl')&&u.pathname+u.search!==url&&items.length?u.pathname+u.search:null;}catch(e){c.error=e.message||'Falha na consulta'}finally{c.loading=false;if(tab===4&&authorityId()===aid)renderWorks()}}
function workCover(r){return `<div class="workcover" title="Capa da edição">${icon('book',22)}<img data-work-cover="${esc(r.id)}" data-isbn="${esc(r.isbn||'')}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer"></div>`}
function bindWorkCovers(){for(const img of all('img[data-work-cover]',main)){const id=img.dataset.workCover;if(!/^\d+$/.test(id))continue;const isbn=img.dataset.isbn.replace(/[^0-9X]/gi,'');const sources=['/cgi-bin/koha/catalogue/image.pl?thumbnail=1&biblionumber='+id];if(/^(?:\d{9}[\dX]|\d{13})$/i.test(isbn))sources.push('https://covers.openlibrary.org/b/isbn/'+encodeURIComponent(isbn)+'-M.jpg?default=false');let i=0;const next=()=>{if(i>=sources.length){img.remove();return}img.src=sources[i++]};img.onerror=next;img.onload=()=>{if(img.naturalWidth<5||img.naturalHeight<5)next()};next()}}
function worksHTML(){const aid=authorityId(),c=worksCache.get(aid);if(!/^\d+$/.test(aid))return '<article>Guarde primeiro a autoridade para consultar os bibliográficos associados.</article>';const rows=c?.rows||[],verified=rows.filter(r=>r.rel?.length),unknown=rows.filter(r=>!r.verified),div=rows.filter(r=>r.verified&&!r.rel.length);let filtered=rows.filter(r=>(worksFilter==='all'||worksFilter==='unknown'&&!r.verified||worksFilter==='div'&&r.verified&&!r.rel.length||r.rel?.some(x=>x.tag===worksFilter))&&norm([r.title,r.publisher,r.year,r.id].join(' ')).includes(norm(worksQuery)));filtered.sort((a,b)=>worksOrder==='year'?(b.year||'').localeCompare(a.year||'')||a.title.localeCompare(b.title,'pt'):a.title.localeCompare(b.title,'pt'));const pages=Math.max(1,Math.ceil(filtered.length/20));worksPage=Math.min(worksPage,pages);const role={'070':'Autor','730':'Tradutor','440':'Ilustrador','340':'Editor literário','080':'Autor de prefácio'};return `<div class="works"><div class="eyebrow">Catálogo RBMO · Autoridade #${esc(aid)}</div><h2>${esc(local())}</h2><p class="muted">Relações da autoridade local guardada, não da pessoa selecionada no Wikidata.</p><div class="workstats">${[[rows.length,'Recuperados'],[verified.length,'$9 confirmado'],[unknown.length,'Por verificar'],[div.length,'Sem $9 correspondente']].map(([n,l])=>`<div><b>${n}</b><small>${l}</small></div>`).join('')}</div><div class="line" style="flex-wrap:wrap;margin:12px 0">${link(worksURL(aid),'Consultar catálogo')}<button data-works="refresh" ${c?.loading?'disabled':''}>Atualizar</button><button data-works="csv" ${!rows.length?'disabled':''}>CSV</button></div><input id="worksQuery" placeholder="Pesquisar títulos, editor, ano…" value="${esc(worksQuery)}"><div class="line" style="margin:8px 0"><select id="worksFilter" aria-label="Filtrar relações">${[['all','Todos'],['700','700 · Principal'],['701','701 · Alternativa'],['702','702 · Secundária'],['600','600 · Assunto'],['unknown','Por verificar'],['div','Sem ligação correspondente']].map(([v,l])=>`<option value="${v}" ${v===worksFilter?'selected':''}>${l}</option>`).join('')}</select><select id="worksOrder" aria-label="Ordenar"><option value="title" ${worksOrder==='title'?'selected':''}>Título</option><option value="year" ${worksOrder==='year'?'selected':''}>Data</option></select></div>${c?.error?warning(c.error):''}${c?.loading?'<p role="status">A consultar bibliográficos e ligações MARC…</p>':''}${!filtered.length&&!c?.loading&&!c?.error?'<p>Sem resultados neste filtro.</p>':''}${filtered.slice((worksPage-1)*20,worksPage*20).map(r=>`<div class="workrow">${workCover(r)}<div class="grow"><strong>${esc(r.title)}</strong><small>${esc([r.publisher,r.year].filter(Boolean).join(' · '))}</small><div>${r.rel?.length?r.rel.map(x=>`<code>${x.tag}</code> ${esc(x.roles.map(k=>role[k]||'$4 '+k).join(', '))}`).join(' · '):r.verified?'Sem $9 correspondente':'Ligação por verificar'}</div><small>#${r.id} · ${link('/cgi-bin/koha/catalogue/detail.pl?biblionumber='+r.id,'Registo')} · ${link('/cgi-bin/koha/cataloguing/addbiblio.pl?biblionumber='+r.id,'MARC')}</small></div></div>`).join('')}<div class="line" style="margin:12px 0"><button data-works="prev" ${worksPage<=1?'disabled':''}>‹</button><small class="grow">Página ${worksPage} / ${pages} · ${filtered.length} resultados carregados</small><button data-works="next" ${worksPage>=pages?'disabled':''}>›</button></div>${c?.next?`<button data-works="more" ${c.loading?'disabled':''}>Carregar mais do catálogo</button>`:''}<p class="muted">Contagens dos registos carregados. A pesquisa por identificador não deteta todas as formas sem ligação.</p></div>`}
function renderWorks(){if(tab!==4)return;const y=main.scrollTop,focus=sh.activeElement?.id,pos=focus==='worksQuery'?$('#worksQuery')?.selectionStart:null;main.innerHTML=worksHTML();bindWorkCovers();main.scrollTop=y;if(focus==='worksQuery'){const el=$('#worksQuery');el?.focus({preventScroll:true});if(pos!=null)el?.setSelectionRange(pos,pos)}}
sh.addEventListener('input',e=>{if(e.target.id==='worksQuery'){worksQuery=e.target.value;worksPage=1;renderWorks()}});sh.addEventListener('change',e=>{if(e.target.id==='worksFilter'){worksFilter=e.target.value;worksPage=1;renderWorks()}if(e.target.id==='worksOrder'){worksOrder=e.target.value;worksPage=1;renderWorks()}});
sh.addEventListener('click',e=>{const action=e.target.closest('button')?.dataset.works;if(!action)return;const aid=authorityId(),c=worksCache.get(aid);if(action==='refresh'){worksPage=1;loadWorks(true)}if(action==='more'&&c&&!c.loading)moreWorks(c,aid);if(action==='prev'){worksPage--;renderWorks()}if(action==='next'){worksPage++;renderWorks()}if(action==='csv'&&c){const cell=v=>'"'+String(v??'').replace(/^[=+\-@\t\r]/,"'$&").replace(/"/g,'""')+'"';const csv=[['biblionumber','Título','Editor','Data','Campos','Funções','Estado'],...c.rows.map(r=>[r.id,r.title,r.publisher,r.year,r.rel?.map(x=>x.tag).join('|'),r.rel?.flatMap(x=>x.roles).join('|'),r.rel?.length?'Ligado':r.verified?'Sem ligação correspondente':'Por verificar'])].map(r=>r.map(cell).join(';')).join('\r\n');const u=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'}));const a=D.createElement('a');a.href=u;a.download='autoridade_'+aid+'_obras.csv';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}});

function show(n=tab){const keepGuide=n===2&&tab===2&&$('.guide')?.open;lit?.classList.remove('rbmo-preview-field');
if(n===3&&!canExport())n=0
$('nav button:last-child').hidden=!canExport()
tab=n;all('nav button',sh).forEach(b=>{const i=+b.dataset.tab;b.classList.toggle('active',i===n);b.disabled=false;b.setAttribute('aria-pressed',String(i===n))})
let x=person,html='';if(n!==2){filterState=0;folded.clear()}paint(n,x)
if(n===0)html=`<div class="line"><h3 class="grow">${esc(status||'Wikidata + VIAF')}</h3></div>${viaMessage?warning(viaMessage):""}${snapshot?.name&&term()===snapshot.s?'<button id="retryVia" style="margin-top:7px">Repetir pesquisa VIAF</button>':''}${duplicates()}`+list.map((a,i)=>`<article style="margin-top:12px"><div class="line">${portrait(a,"thumb")}<div class="grow"><h3>${esc(a.name)}　<small>${esc(a.dates)}</small></h3>${esc(a.desc)}<div class="muted">${esc(a.why)}</div></div><button data-pick="${i}">Escolher</button></div><div class="row">${sources(a)}</div>${a.via.length>1?warning('Vários identificadores VIAF'):''}</article>`).join('')+(canExport()?'<button id="new">Preparar QuickStatements →</button>':'')
if(n===0&&!last)html+='<article><h3>Pesquisar pessoa</h3><p>Introduza o nome, o QID ou o número VIAF.</p><button data-edit="200">Ir para o campo 200 →</button></article>'
if(n===1)html=x?profile(x):localView()
if(n===2&&!x)html=nativeView()
if(n===2&&x){
html=`<div>${selector43(x)}${conflict()?warning('Conflito de identidade ou datas. Transferência global suspensa.'):''}${x.via.length>1?warning('Escolha um VIAF.'):''}${!fields['017']?'<small>Folha sem 017 · identificadores apenas para consulta</small>':''}</div>`
for(let [title,fn] of [['Forma autorizada',p=>p.t==='200'],['Identificação',p=>p.src||p.coded],['Atividade',p=>p.t==='340'],['Pseudónimos',p=>p.pseudo],['Variantes · PT',p=>p.variant&&!p.pseudo]]){
const rows=props.map((p,i)=>fn(p)&&(!filterState||kindOf(p)===filterState)?renderProp(p,i):'').join('')
if(rows)html+=`<article class="group ${folded.has(title)?'collapsed':''}"><button class="fold" data-fold="${title}" aria-expanded="${!folded.has(title)}">${icon(({Identificação:'link',Atividade:'book',Pseudónimos:'network','Forma autorizada':'user'})[title]||'file')}${title}<small>${props.filter(p=>fn(p)&&(!filterState||kindOf(p)===filterState)).length}</small>${icon('down')}</button>${rows}</article>`
}
if(!html.includes('data-fold'))html+='<article>Sem campos neste filtro.</article>'
}
if(n===4)html=worksHTML()
if(n===3)html=local()&&!matches({name:local(),via:ids('viaf'),aliases:[],pseudo:[],birth:[]},last)&&!person?.via?.includes(last)?warning('Pesquise o nome do campo 200 antes de criar o item.'):quick()
main.classList.toggle("marc",n===2);main.innerHTML=html
if(keepGuide&&$('.guide'))$('.guide').open=true
for(const img of all('img:not([data-work-cover])',sh)){img.onerror=()=>img.remove();if(img.complete&&!img.naturalWidth)img.remove()}
main.scrollTop=0;counts();if(n===1&&x)loadWikiSummary(x);if(n===4){bindWorkCovers();loadWorks()}
}
function quick(){
let id=person?.id||ids('wikidata').find(x=>/^Q\d+$/.test(x)),target=id||'LAST',lines=id?[]:['CREATE','LAST\tP31\tQ5'],name=local().replace(/[\r\n\t"]/g,' ').trim()
if(name&&!person?.e?.labels?.pt)lines.push(target+'\tLpt\t"'+name+'"')
function put(p,v){if(v&&!person?.e?.claims?.[p]?.length)lines.push(target+'\t'+p+'\t'+v)}
let date=get(200,'f').match(/^(\d{4})?\s*-\s*(\d{4})?$/)
if(date)for(let i of [1,2])if(date[i])put(i===1?'P569':'P570','+'+date[i]+'-00-00T00:00:00Z/9')
const vs=uniq(ids('viaf').filter(s=>/^\d+$/.test(s)))
if(vs.length===1)put('P214','"'+vs[0]+'"')
const sex=norm(subs(fields[120]?.[0],'a')[0]?.selectedOptions?.[0]?.text)
put('P21',({masculino:'Q6581097',feminino:'Q6581072'})[sex])
const country={PT:'Q45',ES:'Q29',IT:'Q38',BR:'Q155',FR:'Q142',DE:'Q183',GB:'Q145',US:'Q30',CN:'Q148',CO:'Q739'}
for(let e of subs(fields[102]?.[0],'a'))put('P27',country[e.value.toUpperCase()])
if(conflict())return warning('Resolva as divergências antes de preparar o enriquecimento.')
if(id&&!person?.e)return warning('Pesquise e selecione '+id+' antes de preparar o enriquecimento.')
if(!name)return warning('Preencha primeiro o nome no campo 200.')
return `<article><h3>${id?'Enriquecer '+esc(id):'Criar item'}</h3>${warning(id?'Verifique as declarações e acrescente as fontes antes de executar.':'Confirme a ausência de duplicados, a relevância e as fontes antes de criar.')}${!name?warning('Preencha primeiro o nome no campo 200.'):''}${id&&!person?.e?warning('Item ainda não consultado. Pesquise o QID antes de exportar.'):''}<textarea id="qs" rows="10" aria-label="Instruções QuickStatements">${esc(draft||lines.join('\n'))}</textarea><div class="line"><button id="copy">Copiar</button><button id="save">Descarregar</button>${link('https://quickstatements.toolforge.org/','QuickStatements')}</div></article>`
}
function notifyField(el){
for(const name of ['input','change'])el.dispatchEvent(new Event(name,{bubbles:true}))
if(el.tagName==='SELECT'&&window.jQuery)window.jQuery(el).trigger('change.select2')
}
function resolve(x){
if(x.el.isConnected)return x.el
const roots=fields[x.t]||[]
const r=x.root.isConnected?x.root:roots.find(e=>e.id&&e.id===x.root.id)||(roots.length===x.count?roots[x.index]:null)
if(!r)return null
const choices=x.ind>=0?indicators(r):subs(r,x.key)
return choices.find(e=>x.el.id&&e.id===x.el.id)||choices[x.pos]
}
function write(el,v,t,r,k){
if(!el||el.disabled||el.readOnly||el.value===v)return el?.value===v
const old=el.value,ind=indicators(r).indexOf(el),key=subs(r,k).includes(el)?k:subs(r,'2').includes(el)?'2':'b'
const pos=ind>=0?ind:subs(r,key).indexOf(el)
el.value=v
if(el.value!==v){el.value=old;return false}
batch.changes.push({el,old,v,t,root:r,index:fields[t].indexOf(r),count:fields[t].length,ind,key,pos})
notifyField(el)
return true
}
function values(r){
return JSON.stringify(all('input:not([type=hidden]):not([type=button]),textarea,select',r).map(e=>[e.name,e.value,e.checked]))
}
function indicators(r){
let a=all('input:not([type=hidden]):not([type=button])',r)
return a.slice(0,2).filter(e=>e.matches('.indicator,[name*=indicator],[maxlength="1"],[size="1"]')&&!e.matches('.subfieldcode,[name*=subfield]'))
}
async function repeat(t,sub=false){
const before=sub?subs(fields[t][0],'a'):fields[t].slice(),r=fields[t].at(-1)
const btn=all('button,a,input[type=button]',sub?before.at(-1).closest('li')||r:r).find(b=>(sub?/clonesubfield|repeat.?subfield|repetir subcampo/i:/clonefield|repeat.?field|repetir campo/i).test([b.className,b.title,b.getAttribute('onclick')].join(' ')))
if(!btn)return
btn.click()
for(let i=0;i<12;i++){
await wait(55);scan()
const next=(sub?subs(fields[t][0],'a'):fields[t]).find(e=>!before.includes(e))
if(next){
const root=sub?next.closest('li'):next
if(root&&(!sub||root!==r&&!before.some(el=>root.contains(el))))batch.added.push({root,initial:values(root)})
return next
}
}
}
async function transfer(p){
if(state(p)!=='Novo')return false
const {t,k}=p
let r=fields[t][0],v=p.coded?option(t,p.coded):p.value
if(p.src||p.variant){
const empty=r=>all('textarea,select,input:not([type=hidden]):not([type=button])',r).filter(e=>!e.matches('.indicator,.subfieldcode,[maxlength="1"],[name*=indicator],[name$=_code],[size="1"]')).every(e=>!clean(e.value))&&!get(t,'a',r)&&!get(t,'2',r)&&!get(t,'b',r)
r=fields[t].find(empty)||await repeat(t)
if(!r||!empty(r))return false
}
let el=subs(r,k)[0]
if(t==='102')el=subs(r,k).find(e=>!e.value)||await repeat(t,true)
if(!el||clean(el.value)||!v)return false
let pairs=[[el,v]],ind=indicators(r)
if(p.src)pairs.push([subs(r,'2')[0],p.src],[ind[0],'7'])
if(p.variant&&p.b)pairs.push([subs(r,'b')[0],p.b])
if(p.variant||t==='200'&&['a','b'].includes(k)){
let inv=p.variant?p.b:k==='b'||get(200,'b')||props.some(z=>z.t==='200'&&z.k==='b'&&!z.skip&&z.value)
pairs.push([ind[1],inv?'1':'0'])
}
if(pairs.some(([e,v])=>!e||e.disabled||e.readOnly||clean(e.value)&&e.value!==v||e.maxLength>0&&e.maxLength<v.length))return false
return pairs.every(([e,v])=>write(e,v,t,r,k))
}
function rememberPosition(item){
const anchor=one('[data-i="'+props.indexOf(item)+'"]',main)||all('[data-i]',main).find(el=>el.getBoundingClientRect().bottom>main.getBoundingClientRect().top)
const y=main.scrollTop,top=anchor?.getBoundingClientRect().top
return ()=>{
const row=anchor&&one('[data-i="'+anchor.dataset.i+'"]',main)
main.scrollTop=row&&y>0?main.scrollTop+row.getBoundingClientRect().top-top:y
}
}
async function apply(items){
if(busy||!items.length)return
if(items.some(blocked)){msg("Valide a forma de entrada antes de transferir o nome.");return}
scan()
const promptText=conflict()?'Existem divergências. Confirmar a identidade de '+person.name+' e enviar este campo?':(person.pending?'Confirmar a identidade de '+person.name+' e transferir ':'Transferir para o Koha · '+person.name+' · ')+items.length+' proposta(s)?'
if(!confirm(promptText))return
person.pending=false
const restore=rememberPosition(items.length===1?items[0]:null)
busy=true;counts();batch={changes:[],added:[]};let n=0,failed=[]
try{
expand()
for(let p of items){
try{if(p.k==='9'&&failed.some(f=>f.startsWith('340')))continue;if(await transfer(p))n++;else failed.push(p.t+' $'+p.k)}catch{failed.push(p.t+' $'+p.k)}
}
draft='';scan();expand()
 }finally{
if(batch.changes.length||batch.added.length){
for(const x of batch.changes)x.count=fields[x.t]?.length
undo.push(batch)
}
batch=null;busy=false;show(2);msg(n+' transferida(s). '+(failed.length?'Verificar no Koha: '+uniq(failed).join(', '):'Registo por guardar.'));restore()}
}
async function revert(){
if(busy||!undo.length)return
const restore=rememberPosition(null),action=undo.pop(),changed=[]
busy=true;counts();clearTimeout(timer)
let missed=0,kept=0
try{
scan()
for(const x of action.changes.slice().reverse()){
const el=resolve(x)
if(!el){missed++;continue}
if(el.value===x.old)continue
if(el.value!==x.v){kept++;continue}
el.value=x.old
changed.push(x)
}
for(const x of changed){
const el=resolve(x)
if(el)notifyField(el)
}
await wait(60)
scan()
for(const x of changed)if(resolve(x)?.value!==x.old)missed++
for(const {root,initial} of action.added.reverse()){
if(root.isConnected&&values(root)===initial)root.remove()
}
}finally{
busy=false;draft='';scan();show(person?2:tab)
msg(missed?'Não foi possível repor '+missed+' valor(es). Verifique a folha.':kept?'Mantidas as alterações manuais. Restantes valores repostos.':'Transferência desfeita.')
restore()
}
}
const layout=D.createElement('style')
layout.textContent=`
.rbmo-preview-field{outline:2px solid #5281ef!important;outline-offset:1px}
body.rbmo-docked{box-sizing:border-box!important;width:100%!important;padding-left:var(--rbmo-width)!important}

`
D.head.append(layout)
const widthKey='intranet-authority-reconciliation-panel-width'
let wanted=0,previous='',opened=false
try{wanted=parseInt(localStorage.getItem(widthKey),10)||0}catch{}
function refreshLayout(){requestAnimationFrame(()=>window.dispatchEvent(new Event('resize')))}
const signature=()=>[local(),...ids('wikidata'),...ids('viaf')].join('|')
function fit(){
const w=D.documentElement.clientWidth,wide=w>800,width=wide?Math.round(Math.min(Math.max(340,wanted||w*.46),980,w*.72,w-430)):w-34
$('aside').style.width=width+'px';$('aside').style.gridTemplateColumns=(width<=475?53:74)+'px minmax(0,1fr)'
D.body.classList.toggle('rbmo-docked',wide&&opened)
if(opened&&wide)D.body.style.setProperty('--rbmo-width',width+'px')
else D.body.style.removeProperty('--rbmo-width')
}
function open(){
opened=true;$('aside').hidden=false;$('#launch').hidden=true
scan();fit();refreshLayout()
if(!last||signature()!==previous){
q.value=ids('wikidata')[0]||local()||ids('viaf')[0]||''
if(q.value)search(true);else{wdState='idle';viaMessage='';token++;person=null;props=[];last='';status='';list=[];dupes=[];draft='';msg('');show(1)}
}else counts()
q.focus({preventScroll:true})
}
function close(){lit?.classList.remove('rbmo-preview-field');
clearTimeout(timer);previous=signature();opened=false;$('aside').hidden=true;$('#launch').hidden=false;fit();refreshLayout();$('#launch').focus({preventScroll:true})
}
$('#launch').onclick=open
$('#close').onclick=close
window.addEventListener('resize',fit)
D.addEventListener('keydown',e=>{if(e.key==='Escape'&&opened&&!e.defaultPrevented)close()})
q.oninput=()=>{snapshot=null;
token++;wdState='idle';viaMessage='';draft='';last='';list=[];dupes=[];person=null;props=[];status='';msg('');show(0)
}
$('#search').onclick=search
q.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();search()}}
all('nav button',sh).forEach((b,i)=>b.onclick=()=>{if(!busy){scan();show(+b.dataset.tab);if(b.dataset.tab==='0')q.select()}})
$('#review').onclick=()=>show(2)
$('#undo').onclick=revert
$('#apply').onclick=()=>{scan();if(!conflict())apply(eligible())}
main.onclick=async e=>{
let b=e.target.closest('button');if(!b||busy)return
if(b.id==='edit43'||(b.id==='accept43'&&proposal.level===2)){$('#manual43').open=true;one('[data-name43]',sh).focus();return}
if(b.id==='accept43'){if(verify43()){const y=main.scrollTop;show(2);main.scrollTop=y}return}
if(b.id==='set43'){
const val=Object.fromEntries(all('[data-name43]',sh).map(el=>[el.dataset.name43,el.value.trim()]))
if(!val.a){msg('Preencha a palavra de ordem.');return}
rebuild43(person.mode,val);verify43();show(2);return
}
if(b.dataset.prepare!=null){filterState=0;folded.clear();
const i=Number(b.dataset.prepare)
scan();props[i].t=b.dataset.tag;show(2)
const row=one('[data-i="'+i+'"]',main)
if(row){main.scrollTop+=row.getBoundingClientRect().top-main.getBoundingClientRect().top-42
row.querySelector('[data-key=value]')?.focus({preventScroll:true})}
return
}
if(b.dataset.dest){const p=props[b.closest('[data-i]').dataset.i],y=main.scrollTop;p.t=b.dataset.dest;show(2);main.scrollTop=y;return}
if(b.dataset.pick!=null)return choose(list[b.dataset.pick])
if(b.dataset.put!=null)return apply([props[b.dataset.put]])
if(b.id==='accept'){person.pending=false;show(1);return}
if(b.id==='review')show(2)
if(b.id==='retryVia')return retryVia()
if(b.id==='new')show(3)
if(['copy','save'].includes(b.id)&&!canExport()){show(0);return}
if(b.id==='copy'){try{await navigator.clipboard.writeText($('#qs').value);msg('Instruções copiadas.')}catch{$('#qs').select();msg('Use Ctrl+C para copiar.')}}
if(b.id==='save'){let a=D.createElement('a');a.href=URL.createObjectURL(new Blob([$('#qs').value],{type:'text/plain'}));a.download='QuickStatements.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
}
main.oninput=e=>{
const el=e.target
if(el.id==='qs')draft=el.value
if(el.dataset.key){
let row=el.closest('[data-i]'),p=props[row.dataset.i];p[el.dataset.key]=el.value.trim()
if(entryField(p)){
validated=false
$('#preview43').textContent=currentName()
const dest=one('[data-name43="'+p.k+'"]',sh);if(dest)dest.value=p.value
$('#accept43').disabled=false;$('#accept43').textContent='Validar proposta'
$('.notice43').className='notice43 amber';$('.notice43').textContent='Forma editada · Validar a proposta'
for(const item of all('[data-i]',main))if(entryField(props[item.dataset.i]))one('[data-put]',item).disabled=true
}
row.dataset.state=row.querySelector('small').textContent=state(p);row.querySelector('button').disabled=blocked(p)||state(p)!=='Novo';counts()
}
}
main.onchange=e=>{
const el=e.target
if(el.id==='mode'){
const keep=$('.guide')?.open
rebuild43(el.value,null)
msg('')
show(2);if(keep&&$('.guide'))$('.guide').open=true;return
}
let row=el.closest('[data-i]');if(!row)return
let p=props[row.dataset.i],scroll=main.scrollTop
if(el.type==='checkbox'){
p.checked=el.checked;p.skip=!el.checked
if(p.src==='viaf'&&el.checked)props.filter(z=>z!==p&&z.src==='viaf').forEach(z=>z.checked=false)
}else if(el.tagName==='SELECT')p.t=el.value
else return
show();main.scrollTop=scroll
}
const grip=$('#grip')
grip.tabIndex=0;grip.setAttribute('role','separator');grip.setAttribute('aria-orientation','vertical');grip.setAttribute('aria-label','Ajustar largura do painel')
function saveWidth(){
if(D.documentElement.clientWidth<=800)return
wanted=$('aside').offsetWidth
try{localStorage.setItem(widthKey,String(wanted))}catch{}
refreshLayout()
}
grip.onpointerdown=e=>{grip.setPointerCapture(e.pointerId)}
grip.onpointermove=e=>{if(grip.hasPointerCapture(e.pointerId)){wanted=e.clientX||340;fit()}}
grip.onlostpointercapture=saveWidth
grip.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();wanted=$('aside').offsetWidth+(e.key==='ArrowRight'?16:-16);fit();saveWidth()}}
let timer
D.addEventListener('change',e=>{
if(busy||!fields[200][0].contains(e.target)||$('aside').hidden)return
clearTimeout(timer);timer=setTimeout(()=>{if(local()&&local()!==last&&!person&&tab!==2){q.value=local();search(true)}},650)
})
$('#launch').title='Abrir o Reconciliador de Autoridade'

}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start()
})()
