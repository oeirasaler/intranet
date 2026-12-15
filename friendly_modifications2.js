/* INTRANET_FRIENDLY_MODIFICATIONS v2.0 | Miguel Mimoso Correia / RBMO
 * Koha 24.05.x | /cgi-bin/koha/tools/viewlog.pl | IntranetUserJS
 * Substituir integralmente a versão anterior. Sem tags script.
 * Apenas GET same-origin; nenhum dado alterado. Histórico nativo por objeto.
 * Bibliográficos/autoridades: BEFORE=>; exemplares: snapshot posterior.
 * Não confundir ausência de informação com ausência de alterações.
 */
(function () {
  'use strict';
  if (!location.pathname.endsWith('/tools/viewlog.pl')) return;
  if (window.INTRANET_CATALOGUING_CHANGES_ACTIVE) return;
  window.INTRANET_CATALOGUING_CHANGES_ACTIVE = true;
  window.INTRANET_CATALOGUING_CHANGES_VERSION = '2.0';
  const ITEM_FIELD_LABELS = {
    barcode: 'Código de barras',
    itemcallnumber: 'Cota',
    homebranch: 'Biblioteca de origem',
    holdingbranch: 'Biblioteca atual',
    location: 'Localização',
    permanent_location: 'Localização permanente',
    itype: 'Tipo de documento',
    ccode: 'Coleção',
    itemlost: 'Estado perdido/eliminado',
    damaged: 'Danificado',
    withdrawn: 'Retirado',
    notforloan: 'Não emprestável',
    restricted: 'Restrito',
    price: 'Preço',
    replacementprice: 'Preço de substituição',
    datelastborrowed: 'Último empréstimo',
    datelastseen: 'Última verificação',
    dateaccessioned: 'Data de entrada',
    issues: 'Total de empréstimos',
    renewals: 'Renovações',
    copynumber: 'N.º de cópia',
    enumchron: 'Enumeração/cronologia',
    materials: 'Materiais',
    itemnotes: 'Nota pública',
    itemnotes_nonpublic: 'Nota interna',
    public_note: 'Nota pública',
    cn_source: 'Fonte da cota',
    cn_sort: 'Cota normalizada',
    uri: 'URI',
    itemnumber: 'N.º interno do exemplar'
  };

  const ITEM_API_MAP = {
    barcode: ['external_id', 'barcode'],
    itemcallnumber: ['callnumber', 'itemcallnumber'],
    homebranch: ['home_library_id', 'homebranch'],
    holdingbranch: ['holding_library_id', 'holdingbranch'],
    location: ['location'],
    permanent_location: ['permanent_location'],
    itype: ['item_type_id', 'itype'],
    ccode: ['collection_code', 'ccode'],
    itemlost: ['lost_status', 'itemlost'],
    damaged: ['damaged_status', 'damaged'],
    withdrawn: ['withdrawn'],
    notforloan: ['not_for_loan_status', 'notforloan'],
    restricted: ['restricted_status', 'restricted'],
    price: ['purchase_price', 'price'],
    replacementprice: ['replacement_price', 'replacementprice'],
    datelastborrowed: ['last_checkout_date', 'datelastborrowed'],
    datelastseen: ['last_seen_date', 'datelastseen'],
    dateaccessioned: ['acquisition_date', 'dateaccessioned'],
    issues: ['checkouts_count', 'issues'],
    renewals: ['renewals_count', 'renewals'],
    copynumber: ['copy_number', 'copynumber'],
    enumchron: ['serial_issue_number', 'enumchron'],
    materials: ['materials_notes', 'materials'],
    itemnotes: ['public_notes', 'itemnotes'],
    itemnotes_nonpublic: ['internal_notes', 'itemnotes_nonpublic'],
    public_note: ['public_note'],
    cn_source: ['call_number_source', 'cn_source'],
    cn_sort: ['call_number_sort', 'cn_sort'],
    uri: ['uri'],
    itemnumber: ['item_id', 'itemnumber']
  };

  const ITEM_DISPLAY_FIELDS = [
    'barcode',
    'itemcallnumber',
    'homebranch',
    'holdingbranch',
    'location',
    'permanent_location',
    'itype',
    'ccode',
    'itemlost',
    'damaged',
    'withdrawn',
    'notforloan',
    'restricted',
    'dateaccessioned',
    'datelastborrowed',
    'datelastseen',
    'issues',
    'renewals',
    'price',
    'replacementprice',
    'copynumber',
    'enumchron',
    'materials',
    'itemnotes',
    'itemnotes_nonpublic',
    'public_note',
    'cn_source',
    'cn_sort',
    'uri',
    'itemnumber'
  ];

  const STATE_TRANSLATIONS = {
    itemlost: {
      '0': 'Não está perdido',
      '1': 'Perdido',
      '2': 'Perdido e pago',
      '3': 'Eliminado',
      '4': 'Em falta'
    },
    damaged: {
      '0': 'Não danificado',
      '1': 'Danificado'
    },
    withdrawn: {
      '0': 'Não retirado',
      '1': 'Retirado'
    },
    notforloan: {
      '0': 'Emprestável',
      '1': 'Não emprestável'
    }
  };

  /*
   * Etiquetas UNIMARC mais úteis para leitura humana.
   * As restantes aparecem como "campo $subcampo".
   */
  const UNIMARC_LABELS = {
    '001': 'Identificador do registo',
    '005': 'Data/hora da última transação',
    '010': 'ISBN',
    '011': 'ISSN',
    '100': 'Dados gerais de processamento',
    '101': 'Língua da publicação',
    '102': 'País de publicação',
    '105': 'Dados codificados — monografias',
    '200': 'Título e menção de responsabilidade',
    '205': 'Menção de edição',
    '210': 'Publicação, distribuição, etc.',
    '214': 'Publicação, produção, distribuição, etc.',
    '215': 'Descrição física',
    '225': 'Coleção',
    '300': 'Nota geral',
    '304': 'Nota de título e responsabilidade',
    '305': 'Nota de edição e história bibliográfica',
    '320': 'Nota de bibliografia/índices',
    '327': 'Nota de conteúdo',
    '330': 'Resumo',
    '454': 'Tradução de',
    '461': 'Conjunto',
    '463': 'Parte',
    '464': 'Analítica',
    '500': 'Título uniforme',
    '600': 'Nome de pessoa como assunto',
    '601': 'Nome de coletividade como assunto',
    '602': 'Nome de família como assunto',
    '606': 'Nome comum como assunto',
    '607': 'Nome geográfico como assunto',
    '608': 'Forma/género',
    '610': 'Termo de indexação não controlado',
    '675': 'CDU',
    '676': 'CDD',
    '700': 'Responsabilidade principal — pessoa',
    '701': 'Responsabilidade alternativa — pessoa',
    '702': 'Responsabilidade secundária — pessoa',
    '710': 'Responsabilidade principal — coletividade',
    '711': 'Responsabilidade alternativa — coletividade',
    '712': 'Responsabilidade secundária — coletividade',
    '856': 'Localização e acesso eletrónico',
    '966': 'Dados locais',
    '995': 'Exemplar/local — campo local'
  };

  function esc(value) {
    return String(value ?? '').replace(/[&<>"']/g, function (m) {
      return {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
      }[m];
    });
  }

  function marcXmlToFields(xmlText) {
    if (!xmlText) return null;

    try {
      const parser = new DOMParser();
      const doc = parser.parseFromString(xmlText, 'application/xml');

      if (doc.querySelector('parsererror')) return null;

      const record =
        doc.querySelector('record') ||
        doc.getElementsByTagNameNS('*', 'record')[0];

      if (!record) return null;

      const fields = [];

      const leader =
        record.querySelector('leader') ||
        record.getElementsByTagNameNS('*', 'leader')[0];

      if (leader) {
        fields.push({
          tag: 'LDR',
          ind1: '',
          ind2: '',
          subfields: [],
          value: leader.textContent || ''
        });
      }

      Array.from(record.children).forEach(function (node) {
        const localName = node.localName || node.nodeName.replace(/^.*:/, '');

        if (localName === 'controlfield') {
          fields.push({
            tag: node.getAttribute('tag') || '',
            ind1: '',
            ind2: '',
            subfields: [],
            value: node.textContent || ''
          });
        }

        if (localName === 'datafield') {
          const subfields = Array.from(node.children)
            .filter(function (sub) {
              return (sub.localName || '').toLowerCase() === 'subfield';
            })
            .map(function (sub) {
              return {
                code: sub.getAttribute('code') || '',
                value: sub.textContent || ''
              };
            });

          fields.push({
            tag: node.getAttribute('tag') || '',
            ind1: node.getAttribute('ind1') || ' ',
            ind2: node.getAttribute('ind2') || ' ',
            subfields: subfields,
            value: ''
          });
        }
      });

      return fields;
    } catch (e) {
      return null;
    }
  }

  function marcInJsonToFields(data) {
    if (!data) return null;

    let record = data;

    /*
     * Alguns endpoints podem devolver o registo dentro de uma propriedade.
     */
    if (data.record) record = data.record;
    if (data.marc) record = data.marc;

    if (!record || !Array.isArray(record.fields)) return null;

    const fields = [];

    if (record.leader !== undefined) {
      fields.push({
        tag: 'LDR',
        ind1: '',
        ind2: '',
        subfields: [],
        value: String(record.leader ?? '')
      });
    }

    record.fields.forEach(function (entry) {
      if (!entry || typeof entry !== 'object') return;

      const tag = Object.keys(entry)[0];
      if (!tag) return;

      const value = entry[tag];

      if (typeof value === 'string' || typeof value === 'number') {
        fields.push({
          tag: tag,
          ind1: '',
          ind2: '',
          subfields: [],
          value: String(value)
        });
        return;
      }

      if (value && typeof value === 'object') {
        const subfields = [];

        if (Array.isArray(value.subfields)) {
          value.subfields.forEach(function (sub) {
            if (!sub || typeof sub !== 'object') return;
            const code = Object.keys(sub)[0];
            if (!code) return;

            subfields.push({
              code: code,
              value: String(sub[code] ?? '')
            });
          });
        }

        fields.push({
          tag: tag,
          ind1: String(value.ind1 ?? ' '),
          ind2: String(value.ind2 ?? ' '),
          subfields: subfields,
          value: ''
        });
      }
    });

    return fields;
  }

  const AUTH_LABELS = {'001':'Identificador','005':'Última transação','010':'ISNI','017':'Identificador internacional','100':'Dados gerais de processamento','101':'Língua da entidade','102':'País','120':'Dados codificados da pessoa','152':'Regras de catalogação','200':'Forma autorizada do nome de pessoa','210':'Forma autorizada da coletividade','215':'Forma autorizada do nome geográfico','220':'Forma autorizada do nome de família','230':'Forma autorizada do título','250':'Forma autorizada do assunto','280':'Forma autorizada de género/forma','300':'Nota informativa','400':'Variante do nome de pessoa','410':'Variante do nome de coletividade','415':'Variante do nome geográfico','420':'Variante do nome de família','430':'Variante do título','450':'Variante do assunto','500':'Nome de pessoa relacionado','510':'Coletividade relacionada','550':'Assunto relacionado','700':'Forma autorizada noutra língua ou escrita','801':'Fonte de origem','810':'Fonte onde se encontrou informação','815':'Fonte onde não se encontrou informação','830':'Nota geral do catalogador','856':'Localização e acesso eletrónico'};
  const SUB_LABELS = { biblio:{'010$a':'ISBN','200$a':'Título próprio','200$e':'Outra informação de título','200$f':'Primeira menção de responsabilidade','200$g':'Outra menção de responsabilidade','205$a':'Menção de edição','210$a':'Lugar de publicação','210$c':'Editor','210$d':'Data de publicação','214$a':'Lugar de publicação','214$c':'Editor','214$d':'Data de publicação','215$a':'Descrição física','215$d':'Dimensões','225$a':'Título da coleção','700$a':'Elemento de entrada do autor','700$b':'Outra parte do nome','700$9':'Ligação à autoridade','606$a':'Assunto'}, authority:{'017$a':'Identificador','017$2':'Fonte do identificador','102$a':'Código de país','120$a':'Dados codificados da pessoa','200$a':'Elemento de entrada','200$b':'Outra parte do nome','200$f':'Datas associadas ao nome','400$a':'Elemento de entrada da variante','400$b':'Outra parte do nome da variante','810$a':'Fonte consultada','810$b':'Informação encontrada','830$a':'Nota do catalogador'} };
  const TYPES={biblio:{title:'Bibliográficos',singular:'Bibliográfico',icon:'fa-book-open',color:'#006699'},item:{title:'Exemplares',singular:'Exemplar',icon:'fa-barcode',color:'#0d766e'},authority:{title:'Autoridades',singular:'Autoridade',icon:'fa-sitemap',color:'#6353a3'}};
  const text = v => v == null ? '' : String(v).replace(/\r\n/g,'\n');
  const equal = (a,b) => text(a) === text(b);
  const has = (obj,k) => Object.prototype.hasOwnProperty.call(obj,k);
  const action = s => {s=String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().trim();return /^(ADD|ADIC|CRI|CREATE)/.test(s)?'ADD':/^(DELETE|ELIMIN|REMOV|APAG)/.test(s)?'DELETE':/^(MODIFY|MODIFIC|ALTER|EDIT)/.test(s)?'MODIFY':s;};
  const labelAction = a => ({ADD:'Criação',DELETE:'Eliminação',MODIFY:'Modificação'})[a] || a;
  const getURLId = (cell, names) => {for(const link of cell.querySelectorAll('a[href]')){try{const u=new URL(link.getAttribute('href'),location.origin);for(const n of names){const v=u.searchParams.get(n);if(/^\d+$/.test(v||''))return v;}}catch(e){}}return '';};
  function readRow(tr){
    const c=tr.cells;if(!c || c.length<6)return null;
    const raw=(c[5].querySelector('.loginfo')||c[5]).textContent.trim();
    const m=c[2].textContent.trim(), ob=c[4], obtext=ob.textContent.trim();
    let type='', id='';
    if(/autoridad|authorit/i.test(m)||getURLId(ob,['authid','authority_id'])){type='authority';id=getURLId(ob,['authid','authority_id']);}
    else if(/catalog|^cat[aá]logo/i.test(m)){
      if(/^item\b/i.test(raw)||getURLId(ob,['item','itemnumber','item_id'])||/^(item|exemplar)\s+\d+/i.test(obtext)){type='item';id=getURLId(ob,['item','itemnumber','item_id']);}
      else if(/^biblio\b/i.test(raw)||getURLId(ob,['biblionumber','biblio_id'])){type='biblio';id=getURLId(ob,['biblionumber','biblio_id']);}
    }
    if(!type)return null;
    if(!id)id=(obtext.match(/^(?:(?:item|exemplar|autoridade|authority|registo bibliogr[aá]fico|bibliographic record)\s+)?(\d+)\b/i)||[])[1]||'';
    const stamp=c[0].getAttribute('data-order')||'';
    const uid=getURLId(c[1],['borrowernumber'])||(c[1].textContent.trim().match(/(?:^|\()(\d+)\)?$/)||[])[1]||'';
    const nativeId=(c[5].querySelector('[id^="loginfo"]')?.id||'').match(/^loginfo(\d+)$/)?.[1]||'';
    let iface=c[6]?.textContent.trim()||'';
    if(/cron|script|command.?line|background|worker/i.test(iface)||uid==='0')iface='Sistema';else if(/intranet|staff|interface dos t[eé]cnicos/i.test(iface))iface='Técnico';
    const href=ob.querySelector('a[href]')?.getAttribute('href')||'';
    return {type,id,raw,action:action(c[3].textContent),stamp,date:c[0].textContent.trim(),user:c[1].textContent.trim(),uid,iface,href,nativeId,object:obtext};
  }
  // Data::Dumper: aceitar apenas hashes planos completos; não interpretar fragmentos.
  function parseItem(raw){
    const m=text(raw).match(/^item\s+\$VAR\d+\s*=\s*\{([\s\S]*)\}\s*;?\s*$/i);if(!m)return null;
    let rest=m[1], out=Object.create(null);
    const re=/^\s*'((?:\\.|[^'\\])*)'\s*=>\s*(undef|null|'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|-?\d+(?:\.\d+)?)\s*(?:,|$)/;
    const unquote=v=>{if(v==='undef'||v==='null')return '';if(v[0]==="'")return v.slice(1,-1).replace(/\\(['\\])/g,'$1');if(v[0]==='"')return v.slice(1,-1).replace(/\\(x\{[0-9a-fA-F]+\}|[nrt"\\])/g,(_,a)=>a.startsWith('x{')?String.fromCodePoint(parseInt(a.slice(2,-1),16)):({n:'\n',r:'\r',t:'\t'}[a]||a));return v;};
    while(rest.trim()){const r=rest.match(re);if(!r)return null;out[r[1]]=unquote(r[2]);rest=rest.slice(r[0].length);}
    return Object.keys(out).length?out:null;
  }
  // MARC::Record->as_formatted: indicadores nas posições 4-5, subcampos _a etc.
  // Formato XML / MARC-in-JSON também aceite. Sem adivinhar campos de texto malformado.
  function parseFormatted(raw){
    let value=text(raw).replace(/^\s*(?:biblio|authority)\b[^\n]*?BEFORE=>\s*/i,'');
    if(!/^(?:LDR|\d{3})\s/.test(value))return null;
    const fields=[];let current=null;
    for(const line of value.split('\n')){
      const h=line.match(/^(LDR|\d{3}) (.*)$/);
      if(h){const tag=h[1], v=h[2];if(tag==='LDR'||Number(tag)<10){current={tag,ind1:'',ind2:'',subfields:[],value:v};fields.push(current);continue;}
        const d=v.match(/^(.)(.)\s+_([0-9a-zA-Z])([\s\S]*)$/);if(!d)return null;
        current={tag,ind1:d[1],ind2:d[2],subfields:[{code:d[3],value:d[4]}],value:''};fields.push(current);
      }else if(/^\s+_[0-9a-zA-Z]/.test(line)&&current?.subfields.length){const sub=line.match(/^\s+_([0-9a-zA-Z])(.*)$/);current.subfields.push({code:sub[1],value:sub[2]});}
      else if(line.trim()){return null;}
    }
    return fields.length&&fields.some(f=>f.tag!=='LDR')?fields:null;
  }
  function parseMarc(raw){
    const s=text(raw);const xml=s.match(/<(?:\w+:)?record\b[\s\S]*?<\/(?:\w+:)?record>/i);
    if(xml){const f=marcXmlToFields(xml[0]);if(f?.length)return f;}
    const json=s.replace(/^\s*(?:biblio|authority)\s+(?:BEFORE=>\s*)?/i,'');
    if(json.startsWith('{')){try{const f=marcInJsonToFields(JSON.parse(json));if(f?.length)return f;}catch(e){}}
    return parseFormatted(s);
  }
  const snapshot=(type,raw)=>type==='item'?parseItem(raw):parseMarc(raw);
  // Comparação exata: preservar maiúsculas, zeros iniciais, pontuação e espaços.
  function fieldLabel(type,tag,code){return SUB_LABELS[type]?.[tag+'$'+code]||(type==='authority'?AUTH_LABELS[tag]:UNIMARC_LABELS[tag])||('Campo '+tag);}
  const make=(field,code,before,after,technical=false,occ='')=>({field,code,before:text(before),after:text(after),change:before==null||before===''?'added':after==null||after===''?'removed':'changed',technical,occ});
  const techMarc=(tag,a,b)=>tag==='005'||(tag==='LDR'&&text(a).length===24&&text(b).length===24&&text(a).slice(5,12)+text(a).slice(17)===text(b).slice(5,12)+text(b).slice(17));
  const fSig=f=>JSON.stringify([f.tag,f.ind1,f.ind2,f.value,f.subfields.map(s=>[s.code,s.value])]);
  const by=(arr,key)=>{const m=new Map();for(const a of arr){const k=key(a);if(!m.has(k))m.set(k,[]);m.get(k).push(a);}return m;};
  // Remover coincidências exatas sem eliminar multiplicidades; emparelhar só quando não ambíguo.
  function pair(a,b,sig,score){
    const x=a.slice(),y=b.slice(),out=[];
    for(let i=x.length-1;i>=0;i--){const j=y.findIndex(v=>sig(v)===sig(x[i]));if(j>=0){x.splice(i,1);y.splice(j,1);}}
    if(x.length===1&&y.length===1){out.push([x.pop(),y.pop()]);}
    else if(score){let changed=true;while(changed){changed=false;for(let i=0;i<x.length;i++){const scores=y.map(v=>score(x[i],v));const best=Math.max(-1,...scores), j=scores.indexOf(best);if(best<=0||scores.filter(v=>v===best).length!==1)continue;const rev=x.map(v=>score(v,y[j]));if(Math.max(...rev)!==best||rev.filter(v=>v===best).length!==1)continue;out.push([x.splice(i,1)[0],y.splice(j,1)[0]]);changed=true;break;}}}
    x.forEach(v=>out.push([v,null]));y.forEach(v=>out.push([null,v]));return out;
  }
  function diffMarc(type,a,b){
    const rows=[], x=by(a,f=>f.tag),y=by(b,f=>f.tag);
    for(const tag of [...new Set([...x.keys(),...y.keys()])].sort()){
      const A=x.get(tag)||[],B=y.get(tag)||[];
      const similarity=(p,q)=>p.subfields.reduce((n,s)=>n+(q.subfields.some(t=>t.code===s.code&&t.value===s.value)?1:0),0);
      let idx=0;
      for(const [oldF,newF] of pair(A,B,fSig,similarity)){
        const occ=(A.length>1||B.length>1)?'Ocorrência alterada '+(++idx):'';
        const emit=(code,v,w,label,force)=>{if(!equal(v,w)||force){const r=make(label||fieldLabel(type,tag,code),tag+(code?' $'+code:''),v,w,techMarc(tag,v,w),occ);if(force)r.change=force;rows.push(r);}};
        const hasSub=(oldF?.subfields.length||newF?.subfields.length);
        if(!hasSub){emit('',oldF?.value,newF?.value,null,oldF&&newF?null:oldF?'removed':'added');continue;}
        if(oldF&&newF){for(const i of [1,2])if(!equal(oldF['ind'+i],newF['ind'+i])){const r=make('Indicador '+i,tag+' ind'+i,oldF['ind'+i]===' '?'[em branco]':oldF['ind'+i],newF['ind'+i]===' '?'[em branco]':newF['ind'+i],false,occ);rows.push(r);}}
        const os=by(oldF?.subfields||[],s=>s.code),ns=by(newF?.subfields||[],s=>s.code);
        for(const code of new Set([...os.keys(),...ns.keys()])){
          for(const [p,q] of pair(os.get(code)||[],ns.get(code)||[],s=>s.value))emit(code,p?.value,q?.value,null,p&&q?null:p?'removed':'added');
        }
        if(oldF&&newF&&oldF.subfields.length===newF.subfields.length&&JSON.stringify(oldF.subfields)!==JSON.stringify(newF.subfields)){
          // Detetar reordenação pura (mesmos conteúdos, ordem diferente).
          const sortSubs=f=>f.subfields.map(s=>JSON.stringify([s.code,s.value])).sort().join('\u0000');
          if(sortSubs(oldF)===sortSubs(newF))emit('',oldF.subfields.map(s=>'$'+s.code+' '+s.value).join('\n'),newF.subfields.map(s=>'$'+s.code+' '+s.value).join('\n'),'Ordem dos subcampos');
        }
      }
    }
    return rows;
  }
  function diffItem(a,b){
    const keys=[...new Set([...Object.keys(a),...Object.keys(b)])],rows=[];
    for(const k of keys){if(!has(a,k)||!has(b,k))continue; // ausência da chave na API != valor removido
      const before=a[k],after=b[k];if(equal(before,after))continue;
      const r=make(ITEM_FIELD_LABELS[k]||k.replace(/_/g,' '),k,before,after,k==='timestamp');
      if(STATE_TRANSLATIONS[k]){r.before=STATE_TRANSLATIONS[k][r.before]!==undefined?r.before+' · '+STATE_TRANSLATIONS[k][r.before]:r.before;r.after=STATE_TRANSLATIONS[k][r.after]!==undefined?r.after+' · '+STATE_TRANSLATIONS[k][r.after]:r.after;}
      rows.push(r);
    }
    return rows;
  }
  const diff=(type,a,b)=>type==='item'?diffItem(a,b):diffMarc(type,a,b);
  // Histórico completo para o objeto, sem filtro de datas/técnico; usa o próprio visualizador Koha.
  const historyCache=new Map();
  async function request(url,accept){const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),18000);try{const r=await fetch(url,{credentials:'same-origin',headers:{Accept:accept},signal:controller.signal,cache:'no-store'});return r.ok?await r.text():null;}catch(e){return null;}finally{clearTimeout(timeout);}}
  function history(e){
    if(!e.id)return Promise.resolve(null);const key=e.type+':'+e.id;
    if(!historyCache.has(key))historyCache.set(key,(async()=>{
      const p=new URLSearchParams({do_it:'1',modules:e.type==='authority'?'AUTHORITIES':'CATALOGUING',object:e.id,output:'screen'});
      const html=await request('/cgi-bin/koha/tools/viewlog.pl?'+p,'text/html');if(!html)return null;
      const doc=new DOMParser().parseFromString(html,'text/html');const table=doc.querySelector('#logst');if(!table)return null;
      const rows=Array.from(table.querySelectorAll('tbody tr')).map(readRow).filter(r=>r&&r.type===e.type&&r.id===e.id);
      if(!rows.length||rows.some(r=>!r.stamp))return null;
      return rows.sort((a,b)=>a.stamp.localeCompare(b.stamp));
    })());return historyCache.get(key);
  }
  async function currentMarc(e){
    const path='/api/v1/'+(e.type==='authority'?'authorities':'biblios')+'/'+encodeURIComponent(e.id);
    for(const accept of ['application/marc-in-json','application/marcxml+xml']){
      const body=await request(path,accept);if(body){const f=parseMarc(body);if(f?.length)return f;}
    }
    return null;
  }
  const unknown=note=>({status:'unknown',rows:[],note});
  async function analyse(e){
    if(e.action==='ADD'||e.action==='DELETE')return {status:'event',rows:[],note:e.action==='ADD'?'Criação registada pelo Koha. O estado integral no momento da criação não é presumido.':'Eliminação registada pelo Koha. O conteúdo eliminado não é presumido.'};
    if(e.action!=='MODIFY')return unknown('Evento sem comparação de campos.');
    const logs=await history(e);if(!logs)return unknown('Histórico integral não recuperável.');
    const candidates=logs.map((l,i)=>({l,i})).filter(({l})=>l.action===e.action&&l.raw===e.raw&&l.stamp===e.stamp&&(!e.uid||!l.uid||e.uid===l.uid));
    if(candidates.length!==1)return unknown('Não foi possível identificar inequivocamente este evento no histórico.');
    const i=candidates[0].i, l=logs[i];
    const prev=logs[i-1],next=logs[i+1];
    if(prev?.stamp===l.stamp||next?.stamp===l.stamp)return unknown('Há vários eventos no mesmo segundo; a ordem não pode ser garantida.');
    let before,after,source='Histórico do Koha',isCurrent=false;
    if(e.type==='item'){
      after=snapshot(e.type,l.raw);
      if(!prev||prev.action!=='MODIFY')return unknown('O exemplar não tem um snapshot anterior de modificação disponível.');
      before=snapshot(e.type,prev.raw);
      if(before&&after&&JSON.stringify(Object.keys(before).sort())!==JSON.stringify(Object.keys(after).sort()))return unknown('Os snapshots do exemplar têm estruturas diferentes; não é seguro inferir remoções.');
    }else{
      if(!/BEFORE=>/i.test(l.raw))return unknown('O log não identifica explicitamente o estado anterior (BEFORE=>).');
      before=snapshot(e.type,l.raw);
      if(next){if(next.action!=='MODIFY'||!/BEFORE=>/i.test(next.raw))return unknown('O evento seguinte não contém um estado anterior utilizável.');after=snapshot(e.type,next.raw);}
      else{after=await currentMarc(e);isCurrent=true;source='Estado anterior do log × registo atual (não é um snapshot histórico posterior)';}
    }
    if(!before||!after)return unknown('Não foi possível interpretar os dois estados de forma segura.');
    const rows=diff(e.type,before,after);
    // O último estado atual não prova, por si só, a atribuição ao evento: indicar separadamente.
    return {status:isCurrent?'current':rows.some(r=>!r.technical)?'changed':'same',rows,note:source};
  }
  // Interface independente da tabela: conserva pesquisa, ordenação e exportação nativas.
  const PAGE=12, state={type:'all',page:0,search:'',act:'all',tech:false,showUnknown:false,events:[],results:new Map(),generation:0};
  const keyOf=e=>JSON.stringify([e.type,e.id,e.stamp,e.raw,e.action,e.uid]);
  const icon=n=>`<i class="fa-solid ${n}" aria-hidden="true"></i>`;
  const fmt=v=>v===''?'[vazio]':v;
  function identity(e){
    const s=snapshot(e.type,e.raw);
    if(e.type==='item')return s?.barcode?'Exemplar '+s.barcode:'Exemplar n.º '+(e.id||'?');
    if(Array.isArray(s)){const tags=e.type==='biblio'?['200']:['200','210','215','220','230','250','280'];const f=s.find(f=>tags.includes(f.tag));if(f){const title=f.subfields.filter(v=>e.type==='biblio'?v.code==='a': ['a','b','f'].includes(v.code)).map(v=>v.value).join(e.type==='biblio'?' ':', ');if(title)return title;}}
    return TYPES[e.type].singular+' n.º '+(e.id||'?');
  }
  function rawDetails(e){return `<details class="fm-raw"><summary>Dados técnicos originais</summary><pre>${esc(e.raw)}</pre></details>`;}
  function highlightValues(r){
    const a=Array.from(r.before),b=Array.from(r.after);let start=0,end=0;
    if(r.change!=='changed'||!a.length||!b.length)return [esc(fmt(r.before)),esc(fmt(r.after))];
    while(start<Math.min(a.length,b.length)&&a[start]===b[start])start++;
    while(end<Math.min(a.length,b.length)-start&&a[a.length-1-end]===b[b.length-1-end])end++;
    const render=v=>{const mid=v.slice(start,v.length-end).join('');return esc(v.slice(0,start).join(''))+(mid?'<mark>'+esc(mid)+'</mark>':'<mark class="fm-gap" title="Sem caracteres nesta posição">∅</mark>')+esc(end?v.slice(-end).join(''):'');};
    return [render(a),render(b)];
  }
  function rowHtml(r){const [beforeValue,afterValue]=highlightValues(r);const verb={added:'Acrescentado',removed:'Removido',changed:'Alterado'}[r.change];return `<div class="fm-diff"><div class="fm-field"><strong>${esc(r.field)}</strong><span class="fm-code">${esc(r.code)}</span>${r.occ?`<small>${esc(r.occ)}</small>`:''}<span class="fm-kind ${r.change}">${verb}</span></div><div class="fm-values ${r.change}">${r.change!=='added'?`<div class="fm-before"><small>− Antes</small><span>${beforeValue}</span></div>`:''}${r.change==='changed'?`<span class="fm-arrow" aria-hidden="true">→</span>`:''}${r.change!=='removed'?`<div class="fm-after"><small>+ Depois</small><span>${afterValue}</span></div>`:''}</div></div>`;}
  function eventHtml(e,r,index){const t=TYPES[e.type];const title=identity(e);const shown=r?.rows.filter(v=>state.tech||!v.technical)||[];const technical=r?.rows.filter(v=>v.technical).length||0;const counts=['changed','added','removed'].map(k=>[k,shown.filter(v=>v.change===k).length]);const summary=counts.filter(a=>a[1]).map(([k,n])=>`<span class="fm-kind ${k}">${n} ${{changed:'alter.',added:'adic.',removed:'remov.'}[k]}</span>`).join('');
    const status=r?(r.status==='changed'?'Alterações identificadas':r.status==='current'?'Comparação com o estado atual':r.status==='same'?'Sem diferenças de conteúdo':r.status==='event'?labelAction(e.action):'Comparação indisponível'):'A consultar histórico…';
    const safeHref=/^\/cgi-bin\/koha\//.test(e.href)?e.href:'';
    return `<article class="fm-event" style="--type:${t.color}" data-index="${index}"><header class="fm-event-head"><div class="fm-symbol">${icon(t.icon)}</div><div class="fm-identity"><div class="fm-name">${safeHref?`<a href="${esc(safeHref)}" target="_blank" rel="noopener">${esc(title)}</a>`:esc(title)}</div><div class="fm-meta">${esc(t.singular)} n.º ${esc(e.id||'—')} · ${esc(e.date)} · ${esc(e.user||'—')}${e.iface?' · '+esc(e.iface):''}</div></div><span class="fm-action ${e.action.toLowerCase()}">${esc(labelAction(e.action))}</span></header><div class="fm-summary"><span class="fm-status ${r?.status||'loading'}">${esc(status)}</span><div class="fm-counts">${summary}</div></div>${r?`<div class="fm-body">${r.status==='current'?`<div class="fm-warning">${esc(r.note)}. Estas diferenças não são contabilizadas como alterações históricas confirmadas.</div>`:r.status==='unknown'||r.status==='event'?`<div class="fm-note">${esc(r.note)}</div>`:''}${shown.length?shown.map(rowHtml).join(''):r.status==='current'?'<div class="fm-note">Sem diferenças de conteúdo nesta comparação.</div>':''}${technical&&!state.tech?`<div class="fm-tech-note">${technical} diferença(s) técnica(s) oculta(s). Ative «Incluir campos técnicos» para consultar.</div>`:''}${rawDetails(e)}</div>`:`<div class="fm-body"><div class="fm-note">A reconstruir os estados registados…</div></div>`}</article>`;
  }
  function setResults(e,r){state.results.set(keyOf(e),r);}
  function filtered(){const q=state.search.trim().toLocaleLowerCase('pt-PT');return state.events.filter(e=>(state.type==='all'||e.type===state.type)&&(state.act==='all'||e.action===state.act)&&(!q||[e.id,e.user,e.date,e.object,e.raw,identity(e)].join(' ').toLocaleLowerCase('pt-PT').includes(q)));}
  function visibleResult(r){return !r||r.status==='event'||r.status==='changed'||(r.status==='current'&&r.rows.some(v=>state.tech||!v.technical))||(state.tech&&r.status==='same'&&r.rows.length)||state.showUnknown&&(r.status==='unknown'||r.status==='current');}
  let root, nativeSection, nativeToolbar;
  function updateTabs(){const items=state.events;for(const t of ['all','biblio','item','authority']){const b=root.querySelector(`[data-tab="${t}"]`);if(!b)continue;const list=t==='all'?items:items.filter(e=>e.type===t);b.querySelector('.fm-tab-count').textContent=list.length;b.setAttribute('aria-pressed',String(state.type===t));b.classList.toggle('active',state.type===t);}}
  function draw(){
    if(!root)return;updateTabs();const all=filtered();const max=Math.max(0,Math.ceil(all.length/PAGE)-1);state.page=Math.min(max,state.page);
    const page=all.slice(state.page*PAGE,(state.page+1)*PAGE);const known=page.map(e=>state.results.get(keyOf(e))).filter(Boolean);const nSame=known.filter(r=>r.status==='same'&&!(state.tech&&r.rows.length)).length;const uncertain=known.filter(r=>r.status==='unknown'||r.status==='current').length;const pending=page.length-known.length;
    root.querySelector('.fm-range').textContent=all.length?`Eventos ${state.page*PAGE+1}–${Math.min((state.page+1)*PAGE,all.length)} de ${all.length}`:'Nenhum evento corresponde aos filtros';
    root.querySelector('.fm-prev').disabled=state.page===0;root.querySelector('.fm-next').disabled=state.page>=max;
    root.querySelector('.fm-page-summary').textContent=`${known.filter(r=>r.status==='changed').length} modificações identificadas · ${nSame} sem diferenças de conteúdo ocultos · ${uncertain} por confirmar${pending?' · '+pending+' por analisar':''}`;
    const shown=page.filter(e=>visibleResult(state.results.get(keyOf(e))));
    root.querySelector('.fm-events').innerHTML=Object.keys(TYPES).map(t=>{const es=shown.filter(e=>e.type===t);return es.length?`<section class="fm-group"><h3>${icon(TYPES[t].icon)} ${TYPES[t].title} <span>${es.length}</span></h3>${es.map((e,i)=>eventHtml(e,state.results.get(keyOf(e)),i)).join('')}</section>`:'';}).join('')||'<div class="fm-empty">Nenhuma alteração de conteúdo confirmada nesta página. Pode mostrar os eventos sem comparação ou consultar a tabela original.</div>';
  }
  // Limite global de 3 consultas simultâneas; tarefas partilhadas para paginação rápida.
  const jobs=new Map(), queue=[];let active=0;
  function pump(){while(active<3&&queue.length){const job=queue.shift();active++;Promise.resolve().then(()=>analyse(job.e)).catch(()=>unknown('Ocorreu um erro na consulta ou interpretação.')).then(r=>{setResults(job.e,r);jobs.delete(job.k);active--;if(root&&root.isConnected)draw();pump();});}}
  function schedule(){draw();const all=filtered(), page=all.slice(state.page*PAGE,(state.page+1)*PAGE);for(const e of page){const k=keyOf(e);if(!state.results.has(k)&&!jobs.has(k)){jobs.set(k,true);queue.push({e,k});}}pump();}
  function syncInputs(){root.querySelector('.fm-search').value=state.search;root.querySelector('.fm-action-filter').value=state.act;root.querySelector('.fm-tech').checked=state.tech;root.querySelector('.fm-unknown').checked=state.showUnknown;}
  function install(table){
    if(root||!table)return;
    let rows=Array.from(table.querySelectorAll('tbody tr'));
    try{if(window.jQuery?.fn?.dataTable?.isDataTable(table))rows=window.jQuery(table).DataTable().rows().nodes().toArray();}catch(e){}
    state.events=rows.map(readRow).filter(e=>e&&['ADD','MODIFY','DELETE'].includes(e.action)).sort((a,b)=>b.stamp.localeCompare(a.stamp));
    if(!state.events.length)return;
    nativeSection=table.closest('.page-section')||table.parentElement;nativeToolbar=document.getElementById('toolbar');
    root=document.createElement('section');root.id='fm-audit-v2';root.innerHTML=`<div class="fm-top"><div><div class="fm-eyebrow">CATALOGAÇÃO · AUDITORIA</div><h2>Histórico de alterações</h2><p>O que mudou, em que registo, quando e por quem.</p></div><button type="button" class="fm-native">${icon('fa-table')} Tabela original</button></div><div class="fm-view"><div class="fm-tabs" role="group" aria-label="Tipo de registo"><button type="button" data-tab="all" class="active"><span>${icon('fa-layer-group')} Visão geral</span><strong class="fm-tab-count">0</strong><small>Eventos</small></button>${Object.entries(TYPES).map(([k,t])=>`<button type="button" data-tab="${k}" style="--tab-color:${t.color}"><span>${icon(t.icon)} ${t.title}</span><strong class="fm-tab-count">0</strong><small>Eventos</small></button>`).join('')}</div><div class="fm-tools"><input type="search" class="fm-search" placeholder="Pesquisar registo, trabalhador ou valor…" aria-label="Pesquisar eventos"><select class="fm-action-filter" aria-label="Ação"><option value="all">Todas as ações</option><option value="MODIFY">Modificações</option><option value="ADD">Criações</option><option value="DELETE">Eliminações</option></select><label><input class="fm-tech" type="checkbox"> Incluir campos técnicos</label><label><input class="fm-unknown" type="checkbox"> Mostrar também eventos sem comparação</label></div><div class="fm-page"><div><strong class="fm-range"></strong><div class="fm-page-summary" aria-live="polite"></div></div><div><button type="button" class="fm-prev" aria-label="Página anterior">‹ Anterior</button> <button type="button" class="fm-next" aria-label="Página seguinte">Seguinte ›</button></div></div><div class="fm-events"></div><footer class="fm-footer">Contagens dos eventos devolvidos pela pesquisa do Koha, não de todo o catálogo. As diferenças são analisadas por página. 005, timestamp e alterações exclusivamente de comprimento/endereço no LDR são tratados como dados técnicos; criações e eliminações sem snapshot são apresentadas como eventos.</footer></div>`;
    nativeSection.before(root);nativeSection.classList.add('fm-native-hidden');if(nativeToolbar)nativeToolbar.classList.add('fm-native-hidden');
    const changeFilter=()=>{state.page=0;schedule();};
    root.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>{state.type=b.dataset.tab;changeFilter();}));
    root.querySelector('.fm-search').addEventListener('input',e=>{state.search=e.target.value;changeFilter();});
    root.querySelector('.fm-action-filter').addEventListener('change',e=>{state.act=e.target.value;changeFilter();});
    root.querySelector('.fm-tech').addEventListener('change',e=>{state.tech=e.target.checked;draw();});
    root.querySelector('.fm-unknown').addEventListener('change',e=>{state.showUnknown=e.target.checked;draw();});
    root.querySelector('.fm-prev').addEventListener('click',()=>{state.page--;schedule();});
    root.querySelector('.fm-next').addEventListener('click',()=>{state.page++;schedule();});
    root.querySelector('.fm-native').addEventListener('click',e=>{const isNative=nativeSection.classList.toggle('fm-native-hidden')===false;nativeToolbar?.classList.toggle('fm-native-hidden',!isNative);root.querySelector('.fm-view').hidden=isNative;e.currentTarget.innerHTML=isNative?`${icon('fa-chart-bar')} Vista de auditoria`:`${icon('fa-table')} Tabela original`;if(isNative){try{window.jQuery(table).DataTable().columns.adjust();}catch(e){}}});
    syncInputs();schedule();
  }
  const CSS=`
.fm-native-hidden{display:none!important}
#fm-audit-v2{--blue:#006699;--ink:#1d3448;--line:#dce5eb;font:inherit;color:var(--ink);margin:18px 0 24px;min-width:0}
#fm-audit-v2 *{box-sizing:border-box}#fm-audit-v2 [hidden]{display:none!important}
#fm-audit-v2 .fm-top{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:16px;padding:20px 24px;background:#fff;border:1px solid var(--line);border-top:4px solid var(--blue);border-radius:8px}
#fm-audit-v2 .fm-eyebrow{font-size:10px;font-weight:800;letter-spacing:1.6px;color:var(--blue)}#fm-audit-v2 h2{color:#14374e;font-size:25px;margin:6px 0;font-weight:700}#fm-audit-v2 .fm-top p{margin:0;color:#607486;font-size:13px}
#fm-audit-v2 button{cursor:pointer;background:white;border:1px solid #cbd9e2;border-radius:6px;padding:8px 12px;color:#24516b;font-size:12px;font-weight:600;white-space:nowrap}#fm-audit-v2 button:hover{border-color:var(--blue);background:#eff7fb}#fm-audit-v2 button:focus-visible,#fm-audit-v2 input:focus-visible,#fm-audit-v2 select:focus-visible{outline:2px solid #067bad;outline-offset:2px}#fm-audit-v2 button:disabled{opacity:.42;cursor:default}
#fm-audit-v2 .fm-tabs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-bottom:14px}#fm-audit-v2 .fm-tabs button{text-align:left;white-space:normal;padding:15px 16px;display:grid;gap:5px;border-top:3px solid var(--tab-color,#006699);box-shadow:0 2px 6px #173a4b09}#fm-audit-v2 .fm-tabs button span{font-size:13px;color:var(--tab-color,#006699)}#fm-audit-v2 .fm-tabs button strong{font-size:29px;line-height:1.15;color:#18384b}#fm-audit-v2 .fm-tabs button small{color:#667c8c;font-weight:400}#fm-audit-v2 .fm-tabs button.active{background:#e8f4fa;border-color:#0674a7;box-shadow:inset 0 0 0 1px #0674a7}
#fm-audit-v2 .fm-tools{display:flex;gap:10px 15px;align-items:center;flex-wrap:wrap;background:white;border:1px solid var(--line);padding:12px;border-radius:8px}#fm-audit-v2 .fm-search{flex:1;min-width:180px;padding:8px 10px;border:1px solid #cbd9e2;border-radius:5px;height:36px}#fm-audit-v2 select{height:36px;border:1px solid #cbd9e2;border-radius:5px;background:white;padding:6px 8px}#fm-audit-v2 label{font-size:12px;margin:0;display:flex;gap:5px;align-items:center;font-weight:500;cursor:pointer}#fm-audit-v2 input[type=checkbox]{margin:0;accent-color:var(--blue)}
#fm-audit-v2 .fm-page{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:16px 0 8px;font-size:12px}#fm-audit-v2 .fm-page-summary{font-size:11px;color:#64798a;margin-top:3px}#fm-audit-v2 .fm-group h3{display:flex;align-items:center;gap:8px;color:#006699;font-size:16px;margin:20px 0 9px}#fm-audit-v2 .fm-group h3 span{font-size:11px;background:#edf3f7;border-radius:10px;padding:2px 7px;color:#466071}
#fm-audit-v2 .fm-event{background:white;border:1px solid var(--line);border-left:4px solid var(--type);border-radius:8px;margin:0 0 12px;box-shadow:0 2px 6px #18394a08;overflow:hidden}#fm-audit-v2 .fm-event-head{display:flex;align-items:center;gap:12px;padding:14px 16px}#fm-audit-v2 .fm-symbol{height:38px;width:38px;display:grid;place-items:center;flex-shrink:0;border-radius:8px;background:#f0f5f8;color:var(--type);font-size:18px}#fm-audit-v2 .fm-identity{flex:1;min-width:0}#fm-audit-v2 .fm-name{font-weight:700;font-size:15px;overflow-wrap:anywhere;line-height:1.35;color:#17374e}#fm-audit-v2 .fm-name a{color:#005d8a;text-decoration:none}#fm-audit-v2 .fm-name a:hover{text-decoration:underline}#fm-audit-v2 .fm-meta{color:#64798a;font-size:11px;margin-top:4px;overflow-wrap:anywhere}#fm-audit-v2 .fm-action{font-size:11px;font-weight:700;border-radius:5px;padding:5px 8px;background:#eaf2f8;color:#285d7d}#fm-audit-v2 .fm-action.add{background:#e9f4ed;color:#24623d}#fm-audit-v2 .fm-action.delete{background:#fbeceb;color:#a33c36}
#fm-audit-v2 .fm-summary{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;background:#f7fafc;border-top:1px solid #edf2f5;border-bottom:1px solid #edf2f5;padding:7px 16px;font-size:11px}#fm-audit-v2 .fm-status{font-weight:650;color:#386077}#fm-audit-v2 .fm-status.current,#fm-audit-v2 .fm-status.unknown{color:#946017}#fm-audit-v2 .fm-counts{display:flex;gap:5px;flex-wrap:wrap}#fm-audit-v2 .fm-kind{display:inline-block;font-size:10px;font-weight:700;border-radius:4px;padding:3px 6px;width:fit-content}#fm-audit-v2 .fm-kind.changed{color:#205d83;background:#e7f2fa}#fm-audit-v2 .fm-kind.added{color:#216442;background:#e7f4eb}#fm-audit-v2 .fm-kind.removed{color:#9e332f;background:#fbe9e8}
#fm-audit-v2 .fm-body{padding:5px 16px 11px}#fm-audit-v2 .fm-diff{display:grid;grid-template-columns:minmax(145px,25%) minmax(0,1fr);gap:12px;padding:11px 0;border-bottom:1px solid #edf2f5;align-items:start}#fm-audit-v2 .fm-field{display:flex;flex-direction:column;align-items:start;gap:5px;min-width:0}#fm-audit-v2 .fm-field strong{font-size:13px;overflow-wrap:anywhere}#fm-audit-v2 .fm-code{font-family:ui-monospace,Consolas,monospace;font-size:11px;color:#5a7182;background:#f0f4f7;padding:2px 5px;border-radius:4px;max-width:100%;overflow-wrap:anywhere}#fm-audit-v2 .fm-field small{color:#637b8b;font-size:10px}#fm-audit-v2 .fm-values{display:grid;grid-template-columns:minmax(0,1fr) 20px minmax(0,1fr);gap:6px;align-items:stretch}#fm-audit-v2 .fm-values.added,#fm-audit-v2 .fm-values.removed{grid-template-columns:minmax(0,1fr)}#fm-audit-v2 .fm-before,#fm-audit-v2 .fm-after{border-radius:6px;padding:9px 11px;border:1px solid;min-width:0;white-space:pre-wrap;overflow-wrap:anywhere;font-size:13px;line-height:1.4}#fm-audit-v2 .fm-before{color:#823c38;background:#fff1f0;border-color:#efd3d0}#fm-audit-v2 .fm-after{color:#235f42;background:#edf8f1;border-color:#cee7d7}#fm-audit-v2 .fm-before small,#fm-audit-v2 .fm-after small{display:block;font-weight:700;font-size:10px;margin-bottom:5px}#fm-audit-v2 .fm-before mark{background:#f6ceca;color:inherit;font-weight:700;border-radius:2px;padding:0 1px}#fm-audit-v2 .fm-after mark{background:#bfe4cb;color:inherit;font-weight:700;border-radius:2px;padding:0 1px}#fm-audit-v2 .fm-gap{font-size:10px;opacity:.8}#fm-audit-v2 .fm-arrow{align-self:center;text-align:center;color:#78909f;font-size:17px}
#fm-audit-v2 .fm-note,#fm-audit-v2 .fm-warning{font-size:12px;padding:10px 0;color:#526c7c;line-height:1.5}#fm-audit-v2 .fm-warning{margin:8px 0;padding:9px 11px;background:#fff8e9;color:#855918;border:1px solid #eddeb9;border-radius:5px}#fm-audit-v2 .fm-tech-note{font-size:11px;color:#667b8b;padding:8px 0}#fm-audit-v2 .fm-raw{margin-top:8px;font-size:11px;color:#006699}#fm-audit-v2 .fm-raw summary{cursor:pointer;width:fit-content}#fm-audit-v2 .fm-raw pre{max-height:250px;overflow:auto;white-space:pre;background:#f5f8fa;color:#304e62;border:1px solid #dfe8ee;margin-top:7px;padding:10px;border-radius:5px;font-size:11px}#fm-audit-v2 .fm-footer{font-size:11px;color:#607486;padding:12px 0;line-height:1.5}#fm-audit-v2 .fm-empty{border:1px dashed #cbdce6;padding:22px;border-radius:7px;background:#fff;color:#5b7182}
@media(max-width:900px){#fm-audit-v2 .fm-tabs{grid-template-columns:repeat(2,minmax(0,1fr))}#fm-audit-v2 .fm-diff{grid-template-columns:1fr;gap:8px}#fm-audit-v2 .fm-field{flex-direction:row;align-items:center;flex-wrap:wrap}}@media(max-width:550px){#fm-audit-v2 .fm-top,#fm-audit-v2 .fm-page{align-items:flex-start;flex-direction:column}#fm-audit-v2 .fm-values{grid-template-columns:1fr}#fm-audit-v2 .fm-arrow{transform:rotate(90deg)}#fm-audit-v2 .fm-event-head{align-items:flex-start}}
`;
  function init(){const table=document.querySelector('#logst');if(!table)return;const style=document.createElement('style');style.id='fm-audit-v2-css';style.textContent=CSS;document.head.append(style);install(table);}
  if(window.jQuery)window.jQuery(()=>setTimeout(init,0));else if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
