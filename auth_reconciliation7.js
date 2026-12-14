;(()=>{
'use strict'
function start(){
const demo=window.rbmoExample, D=document, all=(q,r=D)=>Array.from(r.querySelectorAll(q)), one=(q,r=D)=>r.querySelector(q), clean=s=>String(s??'').trim(), norm=s=>clean(s).normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\d]+/gu,' ').trim(), esc=s=>clean(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'), uniq=a=>[...new Set(a.filter(Boolean))], wait=n=>new Promise(r=>setTimeout(r,n))
if(!demo&&!location.pathname.endsWith('/authorities/authorities.pl')||D.getElementById('rbmo-recon'))return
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
sh.innerHTML=`<style>
:host{font:14px/1.45 system-ui,sans-serif;color:#142e44;--koha-blue:#274372;--ink:#112f46;--line:#dde6ec}
*{box-sizing:border-box}button,input,select,textarea{font:inherit;line-height:1.35;color:inherit;border:1px solid var(--line);border-radius:9px;background:white;padding:9px 11px;min-width:0}button{flex-shrink:0}select{appearance:none;height:auto;padding:8px 26px 8px 10px;background:white linear-gradient(45deg,transparent 50%,#29476f 50%) right 11px center / 6px 6px no-repeat}#q{flex:1}nav{overflow-x:auto}input{accent-color:var(--koha-blue)}button,a{cursor:pointer;font-weight:600}button:hover{background:#e6effc;color:#18365b}button:disabled{opacity:.52;cursor:default}a{color:var(--koha-blue);text-decoration:none}a:hover{text-decoration:underline}input,textarea{width:100%}input:focus,button:focus-visible,select:focus{outline:2px solid #4284ce}aside,#launch{position:fixed;right:0;z-index:10000;box-shadow:-8px 0 42px #08263628}#launch{top:35%;writing-mode:vertical-rl;border-radius:12px 0 0 12px;padding:17px 10px}aside{top:0;height:100dvh;width:min(510px,100vw);background:#f4f7f9;display:flex;flex-direction:column;animation:none}aside[hidden],[hidden]{display:none!important}@keyframes slide{from{transform:translateX(-100%)}}#grip{position:absolute;left:0;top:0;width:7px;height:100%;cursor:ew-resize;touch-action:none}header{background:linear-gradient(115deg,#18365b,#345d90);color:white;padding:19px 21px}header button{background:#ffffff15;border:0;color:white}h2,h3,p{margin:0}h2{font-size:19px;letter-spacing:-.45px}h3{font-size:15px}small,.muted{color:#587082;font-size:12px}header small{color:#c7dfff;letter-spacing:1.6px;font-size:10px;font-weight:700}section,article{background:white;border:1px solid var(--line);border-radius:15px;padding:15px;margin-bottom:12px}section{border-radius:0;margin:0;padding:14px 18px 0}main{overflow:auto;flex:1;padding:16px;overflow-wrap:anywhere}nav,.line,footer{display:flex;align-items:center;gap:8px}.grow{flex:1;min-width:0}nav{gap:0;margin-top:8px}nav button{flex:1 0 auto;border:0;border-bottom:3px solid transparent;border-radius:0;font-size:13px;padding:11px 2px;color:#577083}nav .active{color:var(--koha-blue);border-color:var(--koha-blue)}.primary,#launch{background:var(--koha-blue);border-color:transparent;color:white}.primary:hover,#launch:hover{background:#18365b}.warn,.ok{background:#fff3dc;color:#874709;border-radius:9px;padding:10px;margin:9px 0;font-size:13px}.ok{background:#e6effc;color:#274372}.pill,code{font:600 11px system-ui;color:#274372;background:#e6effc;padding:4px 7px;border-radius:6px;white-space:nowrap}code{color:#466075;background:#edf2f7}.row{padding:10px 0;border-top:1px solid #e9eef2;margin-top:6px}.row button{padding:6px 10px;font-size:13px}.avatar{display:grid;place-items:center;background:linear-gradient(135deg,#e6effc,#bfd5f0);color:#274372;font-size:22px;font-weight:650;width:66px;height:76px;border-radius:12px;object-fit:cover}footer{background:white;padding:14px 17px;border-top:1px solid var(--line)}summary{font-weight:600;cursor:pointer}textarea{font:13px/1.6 monospace;margin:10px 0}#msg{padding:0 16px;background:#fff2da;color:#724110}#msg:not(:empty){padding:10px 16px}label{display:block;font-size:12px;margin:6px 0}label input[type=checkbox]{width:auto}details{margin-top:10px}strong{font-weight:650}main:empty:after{content:''}
aside,#launch{right:auto;left:0;box-shadow:4px 0 24px #092b4220}#launch{top:36%;border-radius:0 10px 10px 0;padding:13px 7px;font-size:13px}#grip{left:auto;right:0;width:6px;background:linear-gradient(#99b4d7,#99b4d7) center/3px 46px no-repeat}aside{width:420px;max-width:100vw;font-size:13px}header{padding:10px 14px}h2{font-size:17px}h3{font-size:14px}section{padding:10px 12px 0}main{padding:10px 12px}article{padding:10px 12px;margin-bottom:8px;border-radius:11px}button,input,textarea,select{padding:6px 8px;border-radius:7px}select{padding-right:23px}.line{gap:6px}nav{margin:7px 0 8px;gap:3px;background:#eef3f6;padding:3px;border-radius:9px}nav button{font-size:12px;padding:6px 4px;background:transparent;border:0;border-radius:7px}nav .active{color:white;background:#274372}nav button:disabled{opacity:.55}.row{padding:5px 0;margin-top:4px}.row button{padding:5px 8px;font-size:12px}.row button[data-put]:enabled{background:#e6effc;color:#274372;border-color:#bfd5f0}.row button[data-put]:hover:enabled,.dest button[aria-pressed=true]{background:var(--koha-blue);color:white}.dest{display:flex;gap:4px;margin-top:5px}.dest button{flex:1}.warn,.ok{font-size:12px;padding:7px 9px;margin:6px 0 0}footer{padding:9px 12px}#msg:not(:empty){font-size:12px;padding:6px 12px}input[type=checkbox]{width:16px!important;height:16px;margin:0}#close{font-size:12px}#count{font-size:11px}.row small{font-size:11px}.row[data-i] input:not([type=checkbox]){padding:5px 7px}.row code{padding:3px 5px}#apply{font-size:12px}
aside{container-type:inline-size}
main.marc{background:#f1f4f8;padding:10px}
.marc article{border-radius:8px;padding:10px 12px;border-color:#d6e0ed}
.marc article.group{padding:0;overflow:hidden}
.group h3{background:#e5edf8;color:#274372;font-size:13px;padding:8px 11px}
.marc .group .row{margin:0;padding:7px 10px;border-top:1px solid #e6ecf3}
.group .row:hover{background:#f7faff}
.group code{font:600 12px monospace;color:#274372;padding:2px 4px}
.group strong{font-size:12px;font-weight:550}
.group .row small{color:#506580}
.group [data-state="Diverge"]{background:#fff7e6}
.group [data-state="Coincide"] input{border-color:transparent;background:transparent}
.group [data-state="Coincide"] [data-put]{border:0;color:#274372;opacity:1}
.group [data-put]{flex:0 0 74px;white-space:nowrap;min-height:30px}
.group [data-key]{flex:1}
.group .line{min-width:0}
.marc .warn{margin:4px 0}
@container(min-width:500px){
.marc .group .row:not([data-state="Diverge"]){display:grid;grid-template-columns: minmax(210px,45%) 1fr;align-items:center;gap:8px;padding:5px 10px}
.group .row .line{margin:0!important}
.group .dest{grid-column:1/-1;margin:0}
}
</style><button id="launch">Reconciliar　›</button><aside hidden><div id="grip"></div><header class="line"><div class="grow"><small>RBMO　 /　 PESSOA COMO ${subject?'ASSUNTO':'AUTOR'}</small><h2>Reconciliador de Autoridade</h2></div><button id="close" aria-label="Recolher painel" title="Esc">‹ Recolher</button></header><section><div class="line"><input id="q" placeholder="Nome, QID ou VIAF" aria-label="Pesquisar pessoa"><button class="primary" id="search">Pesquisar</button></div><nav><button>Pesquisa</button><button>Autoridade</button><button>UNIMARC</button><button hidden title="QuickStatements">Exportar</button></nav></section><div id="msg" role="status"></div><main></main><footer><button id="undo">Desfazer</button><span class="grow muted" id="count"></span><button class="primary" id="apply">Transferir tudo →</button></footer></aside>`
const main=$('main'),q=$('#q'),msg=s=>$('#msg').textContent=s
let tab=0,token=0,list=[],person=null,props=[],undo=[],batch=null,busy=false,status='',dupes=[],draft='',rule='',filter='',last=''
const WD='https://www.wikidata.org/',via='https://viaf.org/viaf/',link=(url,s)=>demo&&!url.includes('quickstatements')?esc(s):`<a target="_blank" rel="noopener noreferrer" href="${esc(url)}">${esc(s)} ↗</a>`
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
return {forms,e,id:e.id,name:label(e),desc:e.descriptions?.pt?.value||e.descriptions?.en?.value||'',dates:dates(e,'P569','P570'),via:uniq(claims(e,'P214').filter(v=>/^\d+$/.test(v))),aliases:Object.values(e.aliases||{}).flat().map(x=>x.value),pseudo:claims(e,'P742'),birth:claims(e,'P1477').map(x=>x.text)}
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
async function search(){snapshot=null;clearTimeout(timer);
scan();let s=q.value.trim().replace(/^viaf\s*:?\s*/i,'')
if(!s||busy)return
wdState="pending";viaMessage=""
const t=++token;last=s;person=null;props=[];list=[];dupes=[];draft='';status='A pesquisar…';msg('');show(0)
const wdTask=Promise.resolve().then(()=>demo?demo.wd(s):wikidata(s))
const viaTerm=/^Q\d+$/i.test(s)?wdTask.then(rows=>rows.find(x=>x.id===s.toUpperCase())?.name||local(),()=>local()):Promise.resolve(s)
const viaTask=viaTerm.then(name=>name?(demo?demo.via(name):viaf(name)):[])
let results=await Promise.allSettled(demo? [wdTask,viaTask,s.includes('Gabriel')?[{id:'1001',type:'Pessoa como autor',name:'García Márquez, Gabriel'},{id:'1002',type:'Pessoa como assunto',name:'García Márquez, Gabriel'}]:[]]:[wdTask,viaTask,localMatches(/^Q?\d+$/i.test(s)?local()||s:s)])
if(t!==token)return
const name=await viaTerm
if(t!==token)return
snapshot={name,s,results}
mergeResults(results,s,name)
}
async function retryVia(){
if(!snapshot||busy)return
const {name,s,results}=snapshot
const t=++token
const button=$('#retryVia')
button.disabled=true;button.textContent='A consultar o VIAF…'
const [response]=await Promise.allSettled([Promise.resolve().then(()=>demo?demo.via(name):viaf(name))])
if(t!==token||term()!==s)return
results[1]=response
mergeResults(results,s,name)
}
function mergeResults(results,s,name){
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
show(0)
}
function split(name,mode='auto',family=[]){
let w=name.trim().split(/\s+/),n=w.length-1,rule='Confirmar a palavra de ordem.',fixed=name.match(/(?:Castelo Branco|Corte Real|Espírito Santo|São Paulo|Santa Maria)$/i)
if(name.includes(',')){let [a,b]=name.split(/,\s*/);return {a,b,rule:'Forma invertida'}}
if(/^[^,]+ [IVXLCDM]+$/.test(name))return {a:name,b:'',rule:'Numeração romana · confirmar a ordem direta e o título.'}
if(mode==='direta'||n===0||/^Leonardo da Vinci$/i.test(name))return {a:name,b:'',rule:'Ordem direta · confirmar a forma consagrada.'}
if(mode==='zh'){
let a=family.find(x=>name.startsWith(x))||w[0];return {a,b:name.slice(a.length).trim(),rule:'Chinês · confirmar se o apelido precede o nome pessoal.'}
}
if(mode==='es'){
if(n>1)n--
if(n>1&&/^(de|del|la|las|los)$/i.test(w[n]))n--
if(n>1&&/^(y|i)$/i.test(w[n]))n--
rule='Espanhol · confirmar o primeiro apelido e conservar o segundo.'
}else if(mode==='it'){
if(n>1&&/^(da|di|del|de|della|dalla|lo|la|dei|degli)$/i.test(w[n-1]))n--
rule='Italiano · verificar prefixo, época e apelidos compostos.'
}else if(fixed)n=w.length-fixed[0].split(' ').length
else if(n>1&&/^(filho|neto|júnior|sobrinho)$/i.test(w[n]))n--
if(mode==='pt')rule='Português · verificar apelidos compostos e termos de parentesco.'
const fam=family.sort((a,b)=>b.length-a.length).find(x=>name.endsWith(' '+x))
if(fam&&mode==='auto')n=w.length-fam.split(' ').length
return {a:w.slice(n).join(' '),b:w.slice(0,n).join(' '),rule}
}
function option(t,v){
const el=subs(fields[t]?.[0],'a')[0]
if(!el)return null
if(el.tagName!=='SELECT')return null
const choices=all('option',el).filter(o=>o.value&&!o.disabled&&[v.text,v.code].filter(Boolean).some(x=>norm(x)===norm(o.text)||t==='102'&&norm(x)===norm(o.value)))
return choices.length===1?choices[0].value:null
}
async function choose(x){
let t=++token;draft='';msg('');person=null;props=[];show(1);msg('A consultar a autoridade…')
if(x.e){
const e=x.e,ps=['P27','P21','P106','P101','P734','P19','P20','P39'],keys=uniq(ps.flatMap(p=>refs(e,p)))
let data={}
try{data=await entities(keys,true)}catch{if(t===token)msg('Dados complementares indisponíveis.')}
if(t!==token)return
let values=p=>refs(e,p).map(id=>({id,text:label(data[id]),code:claims(data[id],'P297')[0]})).filter(v=>v.text||v.code)
x.countries=values('P27');x.sex=values('P21').map(v=>({...v,text:({Q6581097:'Masculino',Q6581072:'Feminino'})[v.id]||v.text}))
x.roles=values('P39');x.jobs=values('P106');x.areas=values('P101');x.family=values('P734').map(v=>v.text)
x.places=['P19','P20'].map(p=>values(p).map(v=>v.text).join(', '));x.active=dates(e,'P2031','P2032')
x.pic=claims(e,'P18')[0];x.wiki=e.sitelinks?.ptwiki?.title
x.ambiguous=['P569','P570'].some(p=>year(e,p).length>1)
}
if(t!==token)return
if($('#msg').textContent.includes('consultar'))msg('')
person=x
const codes=uniq((x.countries||[]).map(v=>v.code))
x.mode=codes.length===1?({PT:'pt',BR:'pt',IT:'it',ES:'es',CO:'es',MX:'es',AR:'es',CL:'es',PE:'es',UY:'es',VE:'es',CN:'zh',TW:'zh'})[codes[0]]||'auto':'auto'
build();show(1)
}
function build(){
scan();props=[]
let x=person,h=x.head||split(x.name,x.mode,x.family),add=(t,k,title,value,opt={})=>{
t=String(t)
if(!fields[t]||!value||!subs(fields[t][0],k).length)return
props.push({t,k,title,value,...opt})
}
rule=h.rule||'Forma proposta pelo VIAF'
add('017','a','Wikidata',x.id,{src:'wikidata'})
for(let v of x.via)add('017','a','VIAF',v,{src:'viaf',manual:x.via.length>1})
for(let [t,title,arr] of [['102','Nacionalidade',x.countries],['120','Género',x.sex]])for(let v of arr||[])add(t,'a',title,v.text||v.code,{coded:v,manual:arr.length>1})
add(200,'a','Palavra de ordem',h.a);add(200,'b','Restante nome',h.b)
add(200,'f','Datas',x.dates)
if(x.roles?.length)add(200,'c','Distinção a validar',x.roles[0].text,{manual:true})
const roman=h.a?.match(/^(.+?) ([IVXLCDM]+)$/)
if(roman&&!h.b){props.find(p=>p.t==='200'&&p.k==='a').value=roman[1];add(200,'d','Numeração',roman[2])}
const full=x.birth.find(n=>n&&x.name.includes('.')&&n.endsWith(h.a)&&n!==x.name)
if(full)add(200,'g','Nome desenvolvido',full.slice(0,-h.a.length).trim(),{manual:true})
for(const [k,title,arr] of [['c','Profissão',x.jobs],['d','Área de atividade',x.areas]])add(340,k,title,arr?.map(v=>v.text).join(', '))
add(340,'f','Atividade',x.active)
if(x.id&&props.some(p=>p.t==='340'))add(340,'9','Fonte',WD+'entity/'+x.id)
let seen=new Set([norm(x.name),norm(h.a+' '+(h.b||''))])
for(let s of uniq([...x.pseudo,...(x.forms||[])])){
if(!s||seen.has(norm(s)))continue
seen.add(norm(s))
let z=split(s,x.mode),pseudo=x.pseudo.some(v=>norm(v)===norm(s))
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
function eligible(){return props.filter(p=>state(p)==='Novo'&&(!p.manual||p.checked)&&!p.skip)}
function counts(){
const n=eligible().length
$('#count').textContent=person?n+' a transferir':''
$('#apply').textContent=props.some(p=>p.skip||p.checked)?'Transferir seleção →':'Transferir tudo →'
$('#apply').disabled=!n||busy||conflict();$('#undo').disabled=!undo.length||busy;$('#undo').title='Desfazer a última transferência ('+undo.length+')'
$('footer').hidden=tab!==2&&!undo.length;$('#apply').hidden=tab!==2
}
const warning=s=>`<div class="warn">${esc(s)}</div>`,sources=x=>[x.id&&link(WD+'wiki/'+x.id,x.id),...x.via.map(v=>link(via+v,'VIAF '+v+(x.id&&!x.confirmed?.includes(v)?' · via Wikidata':' · consulta direta')))].filter(Boolean).join('　')
function card(x){
let pic=x.pic?`<img class="avatar" alt="" src="https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(x.pic)}?width=160">`:`<div class="avatar">${esc(x.name.split(' ').slice(0,2).map(s=>s[0]).join(''))}</div>`
return `<article><div class="line">${pic}<div class="grow"><h2>${esc(x.name)}</h2>${esc(x.dates)}<div class="muted">${esc(x.desc)}</div></div></div><div class="row">${sources(x)}</div>${x.via.length>1?warning('Vários VIAF. Confirme e escolha apenas um.'):''}${x.ambiguous?warning('Datas contraditórias no Wikidata.'):''}</article>`
}
function renderProp(p,i){
const s=state(p),ok=s==='Novo',old=get(p.t,p.k)
return `<div class="row" data-i="${i}" data-state="${s}"><div class="line"><code>${p.t} $${p.k}</code><strong class="grow">${p.title}</strong><small>${s}</small>${ok?`<input type="checkbox" aria-label="Incluir na transferência" style="width:auto" ${(p.manual?p.checked:!p.skip)?'checked':''}>`:''}</div>${s==='Diverge'?`<small>Koha · ${esc(p.src?ids(p.src).join(', '):old)}</small>`:''}<div class="line" style="margin-top:5px">${p.src||p.coded||p.k==='9'?`<span class="grow">${esc(p.value)}</span>`:`<input aria-label="${p.title}" data-key="value" value="${esc(p.value)}">`}${p.variant?`<input aria-label="Restante nome" data-key="b" value="${esc(p.b)}">`:''}<button data-put="${i}" title="Transferir ${p.t} $${p.k}" ${ok?'':'disabled'}>${s==='Coincide'?'✓':ok?'Enviar →':'Rever'}</button></div>${p.pseudo&&fields[400]&&fields[500]?`<div class="dest"><button data-dest="400" aria-pressed="${p.t==='400'}">400 · Variante</button><button data-dest="500" aria-pressed="${p.t==='500'}">500 · Relação</button></div>`:''}</div>`
}
function pseudoTools(x){
return uniq(x.pseudo).map(name=>{
const i=props.findIndex(p=>p.pseudo&&norm(p.original)===norm(name))
const actions=i<0?'':['400','500'].filter(t=>fields[t]&&subs(fields[t][0],'a').length).map(t=>`<button data-prepare="${i}" data-tag="${t}">${t==='400'?'400 · Variante':'500 · Relação'}${state({...props[i],t})==='Coincide'?' ✓':''}</button>`).join('')
return `<div class="row"><small>Pseudónimo</small><div><strong>${esc(name)}</strong></div><div class="dest">${actions}</div></div>`
}).join('')
}
function show(n=tab){
if(n===3&&!canExport())n=0
$('nav button:last-child').hidden=!canExport()
tab=n;all('nav button',sh).forEach((b,i)=>{b.classList.toggle('active',i===n);b.disabled=(i===1||i===2)&&!person;b.setAttribute('aria-pressed',String(i===n))})
let x=person,html=''
if(n===0)html=`<div class="line"><h3 class="grow">${esc(status||'Wikidata + VIAF')}</h3></div>${viaMessage?warning(viaMessage):""}${snapshot?.name&&term()===snapshot.s?'<button id="retryVia" style="margin-top:7px">Repetir pesquisa VIAF</button>':''}${duplicates()}`+list.map((a,i)=>`<article style="margin-top:12px"><div class="line"><div class="grow"><h3>${esc(a.name)}　<small>${esc(a.dates)}</small></h3>${esc(a.desc)}<div class="muted">${esc(a.why)}</div></div><button data-pick="${i}">Escolher</button></div><div class="row">${sources(a)}</div>${a.via.length>1?warning('Vários identificadores VIAF'):''}</article>`).join('')+(canExport()?'<button id="new">Preparar QuickStatements →</button>':'')
if(n===1&&x)html=card(x)+`<article>${[['Nacionalidade',x.countries],['Género',x.sex],['Profissão',x.jobs],['Área de atividade',x.areas],['Nascimento',x.places?.[0]],['Morte',x.places?.[1]]].map(([k,v])=>v?.length?`<div class="row"><small>${k}</small><div>${esc(Array.isArray(v)?v.map(o=>o.text||o).join(', '):v)}</div></div>`:'').join('')}${pseudoTools(x)}${x.wiki?link('https://pt.wikipedia.org/wiki/'+encodeURIComponent(x.wiki),'Wikipédia') :''}<div class="row"><button id="review" class="primary">Comparar e transferir →</button></div></article>`
if(n===2&&x){
html=`<article><h3>${esc(x.name)}</h3><div class="line"><span class="grow muted">Forma de entrada</span><select id="mode">${Object.entries({auto:'Automática',pt:'Portuguesa',es:'Espanhola',it:'Italiana',zh:'Chinesa',direta:'Ordem direta'}).map(([v,s])=>`<option value="${v}" ${x.mode===v?'selected':''}>${s}</option>`).join('')}</select></div>${warning(rule)}${conflict()?warning('Conflito de identidade ou datas. Transferência global suspensa.'):''}${x.via.length>1?warning('Escolha um VIAF.'):''}${!fields['017']?'<small>Folha sem 017 · identificadores apenas para consulta</small>':''}</article>`
for(let [title,fn] of [['Forma autorizada',p=>p.t==='200'],['Identificação',p=>p.src||p.coded],['Atividade',p=>p.t==='340'],['Pseudónimos',p=>p.pseudo],['Variantes · PT',p=>p.variant&&!p.pseudo]]){
const rows=props.map((p,i)=>fn(p)?renderProp(p,i):'').join('')
if(rows)html+='<article class="group"><h3>'+title+'</h3>'+rows+'</article>'
}
}
if(n===3)html=local()&&!matches({name:local(),via:ids('viaf'),aliases:[],pseudo:[],birth:[]},last)&&!person?.via?.includes(last)?warning('Pesquise o nome do campo 200 antes de criar o item.'):quick()
main.classList.toggle("marc",n===2);main.innerHTML=html;main.scrollTop=0;counts()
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
if(id&&!person?.e&&!demo)return warning('Pesquise e selecione '+id+' antes de preparar o enriquecimento.')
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
scan()
if(conflict()&&!confirm('Há divergências. Verificou a identidade e pretende transferir este dado isoladamente?'))return
if(!confirm('Confirmar a identidade de '+person.name+' e transferir '+items.length+' proposta(s) para a folha de recolha?'))return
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
body.rbmo-docked{box-sizing:border-box!important;width:100%!important;padding-left:var(--rbmo-width)!important}

`
D.head.append(layout)
const widthKey='intranet-authority-reconciliation-panel-width'
let wanted=0,previous='',opened=false
try{wanted=parseInt(localStorage.getItem(widthKey),10)||0}catch{}
function refreshLayout(){requestAnimationFrame(()=>window.dispatchEvent(new Event('resize')))}
const signature=()=>[local(),...ids('wikidata'),...ids('viaf')].join('|')
function fit(){
const w=D.documentElement.clientWidth,wide=w>800,width=wide?Math.round(Math.min(Math.max(340,wanted||w*.42),980,w*.72,w-430)):w-34
$('aside').style.width=width+'px'
D.body.classList.toggle('rbmo-docked',wide&&opened)
if(opened&&wide)D.body.style.setProperty('--rbmo-width',width+'px')
else D.body.style.removeProperty('--rbmo-width')
}
function open(){
opened=true;$('aside').hidden=false;$('#launch').hidden=true
scan();fit();refreshLayout()
if(!last||signature()!==previous){
q.value=ids('wikidata')[0]||local()||ids('viaf')[0]||''
if(q.value)search();else{wdState='idle';viaMessage='';token++;person=null;props=[];last='';status='';list=[];dupes=[];draft='';msg('');show(0)}
}else counts()
q.focus({preventScroll:true})
}
function close(){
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
all('nav button',sh).forEach((b,i)=>b.onclick=()=>{if(!busy){scan();show(i)}})
$('#undo').onclick=revert
$('#apply').onclick=()=>{scan();if(!conflict())apply(eligible())}
main.onclick=async e=>{
let b=e.target.closest('button');if(!b||busy)return
if(b.dataset.prepare!=null){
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
row.dataset.state=row.querySelector('small').textContent=state(p);row.querySelector('button').disabled=state(p)!=='Novo';counts()
}
}
main.onchange=e=>{
const el=e.target
if(el.id==='mode'){person.mode=el.value;person.head=null;build();show(2);return}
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
clearTimeout(timer);timer=setTimeout(()=>{if(local()&&local()!==last&&!person){q.value=local();search()}},650)
})
$('#launch').title='Abrir o Reconciliador de Autoridade'
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start()
})()
