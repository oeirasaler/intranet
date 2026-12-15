/* INTRANET_FRIENDLY_MODIFICATIONS v2.9.1 | Miguel Mimoso Correia / RBMO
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
  window.INTRANET_CATALOGUING_CHANGES_VERSION = '2.9.1';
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
  const TYPES={biblio:{title:'Bibliográficos',singular:'Bibliográfico',icon:'fa-book-open',color:'#006699'},item:{title:'Exemplares',singular:'Exemplar',icon:'fa-barcode',color:'#006699'},authority:{title:'Autoridades',singular:'Autoridade',icon:'fa-sitemap',color:'#006699'}};
  const text = v => v == null ? '' : String(v).replace(/\r\n/g,'\n');
  const equal = (a,b) => text(a) === text(b);
  const has = (obj,k) => Object.prototype.hasOwnProperty.call(obj,k);
  const action = s => {s=String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().trim();return /^(ADD|ADIC|CRI|CREATE)/.test(s)?'ADD':/^(DELETE|ELIMIN|REMOV|APAG)/.test(s)?'DELETE':/^(MODIFY|MODIFIC|ALTER|EDIT)/.test(s)?'MODIFY':s;};
  const labelAction = a => ({ADD:'Criação',DELETE:'Eliminação',MODIFY:'Modificação'})[a] || a;
  function normalStamp(v){const x=text(v).trim();const m=x.match(/^(\d{2})\/(\d{2})\/(\d{4})[,\s]+(\d{2}):(\d{2})(?::(\d{2}))?/);if(m)return `${m[3]}-${m[2]}-${m[1]} ${m[4]}:${m[5]}${m[6]?':'+m[6]:''}`;return x.replace('T',' ').replace(/\s+/g,' ');}
  const getURLId = (cell, names) => {for(const link of cell.querySelectorAll('a[href]')){try{const u=new URL(link.getAttribute('href'),location.origin);for(const n of names){const v=u.searchParams.get(n);if(/^\d+$/.test(v||''))return v;}}catch(e){}}return '';};
  function readRow(tr){
    const c=tr.cells;if(!c || c.length<6)return null;
    const raw=(c[5].querySelector('.loginfo')||c[5]).textContent.trim();
    const m=c[2].textContent.trim(), ob=c[4], obtext=ob.textContent.trim();
    let type='', id='';
    if(/autoridad|authorit/i.test(m)||(/^authority\b/i.test(raw)&&/autor|author/i.test(obtext))||getURLId(ob,['authid','authority_id'])){type='authority';id=getURLId(ob,['authid','authority_id']);}
    else if(/catalog|^cat[aá]logo/i.test(m)||getURLId(ob,['item','itemnumber','item_id','biblionumber','biblio_id'])&&/^(?:biblio|item)\b/i.test(raw)){
      if(/^item\b/i.test(raw)||getURLId(ob,['item','itemnumber','item_id'])||/^(item|exemplar)\s+\d+/i.test(obtext)){type='item';id=getURLId(ob,['item','itemnumber','item_id']);}
      else if(/^biblio\b/i.test(raw)||getURLId(ob,['biblionumber','biblio_id'])){type='biblio';id=getURLId(ob,['biblionumber','biblio_id']);}
    }
    if(!type)return null;
    if(type==='item'&&!id){const itemId=parseItem(raw)?.itemnumber;if(itemId&&/^\d+$/.test(itemId))id=itemId;}
    if(!id)id=(obtext.match(/^(?:(?:item|exemplar|autoridade|authority|registo bibliogr[aá]fico|registo|bibliogr[aá]fico|bibliographic record)\s+)?(\d+)\b/i)||[])[1]||'';
    const stamp=normalStamp(c[0].getAttribute('data-order')||c[0].textContent);
    const uid=getURLId(c[1],['borrowernumber'])||(c[1].textContent.trim().match(/(?:^|\()(\d+)\)?$/)||[])[1]||'';
    const nativeId=(c[5].querySelector('.loginfo[id]')?.id||'').match(/^loginfo(\d+)$/)?.[1]||'';
    let iface=c[6]?.textContent.trim()||'';
    if(/cron|script|command.?line|background|worker/i.test(iface)||uid==='0')iface='Sistema';else if(/intranet|staff|interface dos t[eé]cnicos/i.test(iface))iface='Técnico';
    const href=ob.querySelector('a[href]')?.getAttribute('href')||'';
    return {type,id,bibId:getURLId(ob,['biblionumber','biblio_id']),raw,action:action(c[3].textContent),stamp,date:c[0].textContent.trim(),user:c[1].textContent.trim(),uid,iface,href,nativeId,object:obtext};
  }
  // Data::Dumper: aceitar apenas hashes planos completos; não interpretar fragmentos.
  function parseItem(raw){
    const v=text(raw).trim();
    if(/^item\s+\{/.test(v)){try{const o=JSON.parse(v.replace(/^item\s+/,''));if(o&&typeof o==='object'&&!Array.isArray(o)){const out=Object.create(null);for(const [k,val] of Object.entries(o))if(val==null||['number','string','boolean'].includes(typeof val))out[k]=val==null?'':String(val);return Object.keys(out).length?out:null;}}catch(e){}}
    const m=v.match(/^(?:item\s+)?\$VAR\d+\s*=\s*\{([\s\S]*)\}\s*;?\s*$/i);if(!m)return null;
    let rest=m[1], out=Object.create(null);
    const re=/^\s*'((?:\\.|[^'\\])*)'\s*=>\s*(undef|null|'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|-?\d+(?:\.\d+)?)\s*(?:,|$)/;
    const unquote=v=>{if(v==='undef'||v==='null')return '';if(v[0]==="'")return v.slice(1,-1).replace(/\\(['\\])/g,'$1');if(v[0]==='"')return v.slice(1,-1).replace(/\\(x\{[0-9a-fA-F]+\}|[nrt"\\])/g,(_,a)=>a.startsWith('x{')?String.fromCodePoint(parseInt(a.slice(2,-1),16)):({n:'\n',r:'\r',t:'\t'}[a]||a));return v;};
    while(rest.trim()){const r=rest.match(re);if(!r){const partial=Object.create(null);for(const line of m[1].split('\n')){const hit=line.match(re);if(hit&&hit[0].trim()===line.trim())partial[hit[1]]=unquote(hit[2]);}if(!partial.itemnumber||Object.keys(partial).length<2)return null;Object.defineProperty(partial,'__partial',{value:true});return partial;}out[r[1]]=unquote(r[2]);rest=rest.slice(r[0].length);}
    return Object.keys(out).length?out:null;
  }
  // MARC::Record->as_formatted: indicadores nas posições 4-5, subcampos _a etc.
  // Formato XML / MARC-in-JSON também aceite. Sem adivinhar campos de texto malformado.
  function parseFormatted(raw){
    const value=text(raw).replace(/^\s*(?:biblio|authority)\s+(?:(?:BEFORE|AFTER)\s*=>\s*)?/i,'').replace(/\u00a0/g,' ');
    if(!/^(?:LDR|\d{3})\s/.test(value))return null;
    const fields=[];let current=null;
    for(const line of value.split('\n')){
      if(!line.trim())continue;
      const h=line.match(/^\s*(LDR|\d{3}) (.*)$/);
      if(h){const tag=h[1],v=h[2];if(tag==='LDR'||Number(tag)<10){const data=v.startsWith('    ')?v.slice(4):v;current={tag,ind1:'',ind2:'',subfields:[],value:data};fields.push(current);continue;}
        const d=v.match(/^(.)(.)\s+([_$][0-9a-zA-Z])([\s\S]*)$/);if(!d)return null;
        const delim=d[3][0];const payload=d[3]+d[4];const regex=delim==='$'?/(?:^|\s)\$([0-9a-zA-Z])\s?/g:/(?:^|\s)_([0-9a-zA-Z])/g;const parts=[...payload.matchAll(regex)];if(!parts.length)return null;
        current={tag,ind1:d[1]==='#'?' ':d[1],ind2:d[2]==='#'?' ':d[2],subfields:parts.map((p,i)=>({code:p[1],value:payload.slice(p.index+p[0].length,i+1<parts.length?parts[i+1].index:payload.length)})),value:''};fields.push(current);
      }else if(/^\s+[_$][0-9a-zA-Z]/.test(line)&&current?.subfields.length){const sub=line.match(/^\s+([_$])([0-9a-zA-Z])(.*)$/);current.subfields.push({code:sub[2],value:sub[1]==='$'?sub[3].replace(/^ /,''):sub[3]});}
      else{return null;}
    }
    return fields.length&&fields.some(f=>f.tag!=='LDR')?fields:null;
  }
  function parseMarc(raw){
    let s=text(raw).trim();if(!s.includes('<record')&&/&(lt|quot);/.test(s)&&/(?:&lt;(?:marc:)?record|&quot;_marc&quot;)/.test(s)){const el=document.createElement('textarea');el.innerHTML=s;s=el.value;}const xml=s.match(/<(?:\w+:)?record\b[\s\S]*?<\/(?:\w+:)?record>/i);
    if(xml){const f=marcXmlToFields(xml[0]);if(f?.length)return f;}
    const json=s.replace(/^\s*(?:biblio|authority)\s+(?:(?:BEFORE|AFTER)\s*=>\s*)?/i,'');
    if(json.startsWith('{')||json.startsWith('&quot;')){try{const obj=JSON.parse(json);const payload=obj._marc||obj.record||obj.marc||obj;const f=marcInJsonToFields(typeof payload==='string'?JSON.parse(payload):payload);if(f?.length)return f;}catch(e){}}
    const perl=s.match(/['"]marcxml['"]\s*=>\s*'((?:\\.|[^'])*)'/i);if(perl){const f=marcXmlToFields(perl[1].replace(/\\'/g,"'").replace(/\\\\/g,'\\'));if(f?.length)return f;}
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
      const before=a[k],after=b[k];if(equal(before,after))continue; if(/^(date|timestamp|onloan|replacementpricedate)/.test(k)&&text(before).replace('T',' ')===text(after).replace('T',' '))continue;
      const r=make(ITEM_FIELD_LABELS[k]||k.replace(/_/g,' '),k,before,after,['timestamp','datelastborrowed','datelastseen','issues','renewals','onloan','reserves','holds','cn_sort','biblioitemnumber','biblionumber','itemnumber'].includes(k));
      if(STATE_TRANSLATIONS[k]){r.before=STATE_TRANSLATIONS[k][r.before]!==undefined?r.before+' · '+STATE_TRANSLATIONS[k][r.before]:r.before;r.after=STATE_TRANSLATIONS[k][r.after]!==undefined?r.after+' · '+STATE_TRANSLATIONS[k][r.after]:r.after;}
      rows.push(r);
    }
    return rows;
  }
  const diff=(type,a,b)=>type==='item'?diffItem(a,b):diffMarc(type,a,b);
  // Histórico completo para o objeto, sem filtro de datas/técnico; usa o próprio visualizador Koha.
  const historyCache=new Map();
  async function request(url,accept){const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),18000);try{const r=await fetch(url,{credentials:'same-origin',headers:{Accept:accept,'x-record-schema':'UNIMARC'},signal:controller.signal,cache:'no-store'});return r.ok?await r.text():null;}catch(e){return null;}finally{clearTimeout(timeout);}}
  // CSV nativo, como no Dashboard; HTML mantém o action_id (omitido no CSV 24.05).
  function csvLogs(body,e){
    if(!body||/^\s*</.test(body))return [];
    const first=body.replace(/^\uFEFF/,'').split(/\r?\n/,1)[0];
    const delimiter=[',',';','\t','|'].sort((a,b)=>first.split(b).length-first.split(a).length)[0];
    const rows=[];let row=[],v='',q=false;for(let i=0;i<body.length;i++){const c=body[i];if(c==='"'){if(q&&body[i+1]==='"'){v+='"';i++;}else q=!q;}else if(!q&&c===delimiter){row.push(v);v='';}else if(!q&&c==='\n'){row.push(v.replace(/\r$/,''));rows.push(row);row=[];v='';}else v+=c;}if(q)return [];if(v||row.length){row.push(v.replace(/\r$/,''));rows.push(row);}
    const headers=(rows.shift()||[]).map(x=>x.replace(/^\uFEFF/,'').trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase());
    const out=[];for(const values of rows){const o=Object.fromEntries(headers.map((h,i)=>[h,values[i]||'']));const raw=(o.info||o.information||o.informacao||'').trim();const module=o.module||o.modulo||'';const obj=String(o.object||o.objeto||'').trim();let id=obj;let type=/authorit|autoridad/i.test(module)?'authority':/^item\b/i.test(raw)?'item':/^biblio\b/i.test(raw)?'biblio':'';
      if(e.type==='authority'&&(!module||/authorit|autoridad/i.test(module))){type='authority';id=(obj.match(/\d+/)||[])[0]||e.id;}
      if(e.type==='biblio'&&(!module||/catalog|cat[aá]logo/i.test(module))&&!/^item\b/i.test(raw)){const explicit=o.biblionumber||o['n.o de registo']||o['numero de registo'];if(explicit){type='biblio';id=String(explicit);}else if(type==='biblio')id=(obj.match(/\d+/)||[])[0]||e.id;}
      if(type!==e.type||String(id)!==String(e.id))continue;
      const act=action(o.action||o.acao);if(!['ADD','MODIFY','DELETE'].includes(act))continue;
      out.push({type,id:String(id),raw,action:act,stamp:normalStamp(o.timestamp||o.date||o.data),uid:String(o.user||o.borrowernumber||o.utilizador||''),nativeId:o.action_id||o['action id']||o.id||'',source:'CSV',date:o.timestamp||o.date||o.data||'',user:o.user_name||o['user name']||o.catalogador||o.librarian||o['bibliotecario']||o.utilizador_nome||o.user||o.utilizador||'',iface:o.interface||'',barcodeCurrent:o.barcode||'',href:e.type==='authority'?'/cgi-bin/koha/authorities/detail.pl?authid='+id:''});}
    return out;
  }
  // O Dashboard de Catalogação consulta viewlog.pl sem output para HTML, e com output=csv para CSV.
  const normHead=v=>text(v).trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  function logTable(doc){return doc.querySelector('#logst')||[...doc.querySelectorAll('table')].find(t=>{const h=normHead(t.querySelector('thead')?.textContent||'');return /data|date/.test(h)&&/tecnico|user|librarian|catalogador/.test(h)&&/modulo|module/.test(h)&&/acao|action/.test(h)&&/objeto|object/.test(h)&&/info/.test(h);});}
  function technicalText(cell,type){
    const preferred=cell.querySelector('.loginfo, pre');const copy=(preferred||cell).cloneNode(true);copy.querySelectorAll('br').forEach(b=>b.replaceWith('\n'));
    const raw=text(copy.textContent).replace(/\u00a0/g,' ').trim();
    if(type==='authority'){const pos=raw.search(/\bauthority\s+(?:(?:BEFORE|AFTER)\s*=>|\{)/i);if(pos>=0)return raw.slice(pos).trim();}
    return raw;
  }
  function readHistoryRow(tr,table,e){
    const headers=[...table.querySelectorAll('thead th')].map(th=>normHead(th.textContent));
    const idx=(names,fallback)=>{const i=headers.findIndex(h=>names.some(n=>h.includes(n)));return i<0?fallback:i;};
    const order=[idx(['data','date','timestamp'],0),idx(['tecnico','catalogador','user','librarian'],1),idx(['modulo','module'],2),idx(['acao','action'],3),idx(['objeto','object'],4),idx(['info'],5),idx(['interface'],6)];
    const cells=order.map(i=>tr.cells[i]);if(!cells.slice(0,6).every(Boolean))return null;
    const copy=tr.ownerDocument.createElement('tr');for(const c of cells){copy.append(c?c.cloneNode(true):tr.ownerDocument.createElement('td'));}
    let r=readRow(copy);
    if(e.type==='authority'){
      const module=normHead(cells[2].textContent);if(module&&!/autoridad|authorit/.test(module))return null;
      const obj=text(cells[4].textContent).trim(), id=getURLId(cells[4],['authid','authority_id'])||(obj.match(/\d+/)||[])[0]||e.id;
      if(String(id)!==String(e.id))return null;
      if(!r)r={type:'authority',id:String(id),object:obj,action:action(cells[3].textContent),stamp:normalStamp(cells[0].getAttribute('data-order')||cells[0].textContent),date:cells[0].textContent.trim(),user:cells[1].textContent.trim(),uid:getURLId(cells[1],['borrowernumber'])||(cells[1].textContent.match(/\((\d+)\)\s*$/)||[])[1]||'',iface:cells[6]?.textContent.trim()||'',nativeId:'',href:'/cgi-bin/koha/authorities/detail.pl?authid='+id};
      r.id=String(id);r.type='authority';r.raw=technicalText(cells[5],'authority');
    }
    return r&&r.type===e.type&&String(r.id)===String(e.id)&&['ADD','MODIFY','DELETE'].includes(r.action)?r:null;
  }
  function history(e){
    if(!e.id)return Promise.resolve(null);const key=e.type+':'+e.id;
    if(!historyCache.has(key))historyCache.set(key,(async()=>{
      const p=new URLSearchParams({do_it:'1',modules:e.type==='authority'?'AUTHORITIES':'CATALOGUING',object:e.id});if(e.type==='biblio')p.set('object_type','biblio');if(e.type!=='authority')p.set('output','screen');
      const url='/cgi-bin/koha/tools/viewlog.pl?';
      const html=await request(url+p,'text/html');let rows=[];
      if(html){const doc=new DOMParser().parseFromString(html,'text/html');const table=logTable(doc);if(table)rows=Array.from(table.querySelectorAll('tbody tr')).map(tr=>readHistoryRow(tr,table,e)).filter(Boolean);}
      // A via HTML é preferida quando o conteúdo original e a ordem estão disponíveis.
      if(e.type==='authority'||!rows.length||rows.some(r=>!r.stamp)||!rows.some(r=>r.nativeId===e.nativeId&&e.nativeId||r.raw===e.raw&&r.stamp===e.stamp)||rows.some(r=>r.action==='MODIFY'&&!snapshot(r.type,r.raw))){
        p.set('output','csv');const body=await request(url+p,'text/csv,text/plain;q=0.9,*/*;q=0.8');const csv=csvLogs(body,e);
        if(csv.length){if(!rows.length)rows=csv;else{for(const r of rows){const hits=csv.filter(c=>c.action===r.action&&c.stamp===r.stamp&&c.uid===r.uid);if(hits.length===1&&rows.filter(x=>x.action===r.action&&x.stamp===r.stamp&&x.uid===r.uid).length===1&&!snapshot(r.type,r.raw)&&snapshot(r.type,hits[0].raw))r.raw=hits[0].raw;}if(csv.length>rows.length){for(const c of csv){const hits=rows.filter(r=>r.nativeId&&c.nativeId?r.nativeId===c.nativeId:r.action===c.action&&r.stamp===c.stamp&&(!c.uid||!r.uid||c.uid===r.uid));if(hits.length===1){const h=hits[0];if(h.user)c.user=h.user;if(h.iface)c.iface=h.iface;if(!snapshot(c.type,c.raw)&&snapshot(h.type,h.raw))c.raw=h.raw;}}rows=csv;}}}
      }
      if(!rows.length&&e.type==='item'&&e.bibId){const bp=new URLSearchParams({do_it:'1',modules:'CATALOGUING',object:e.bibId,object_type:'biblio',output:'csv'});rows=csvLogs(await request(url+bp,'text/csv'),e);}
      if(!rows.length||rows.some(r=>!r.stamp))return null;
      return rows.sort((a,b)=>a.stamp.localeCompare(b.stamp)||Number(a.nativeId||0)-Number(b.nativeId||0));
    })());return historyCache.get(key);
  }
  async function currentMarc(e){
    const path='/api/v1/'+(e.type==='authority'?'authorities':'biblios')+'/'+encodeURIComponent(e.id);
    for(const accept of (e.type==='biblio'?['application/marcxml+xml','application/marc-in-json','text/plain']:['application/marc-in-json','application/marcxml+xml','text/plain'])){
      const body=await request(path,accept);if(body){const f=parseMarc(body);if(f?.length)return f;}
    }
    return null;
  }
  const unknown=note=>({status:'unknown',rows:[],note});
  async function analyse(e){
    if(e.action==='ADD'||e.action==='DELETE')return {status:'event',rows:[],note:e.action==='ADD'?'Criação registada pelo Koha. O estado integral no momento da criação não é presumido.':'Eliminação registada pelo Koha. O conteúdo eliminado não é presumido.'};
    if(e.action!=='MODIFY')return unknown('Evento sem comparação de campos.');
    const logs=await history(e);if(!logs){if(e.type!=='item'&&/BEFORE\s*=>/i.test(e.raw)){const before=snapshot(e.type,e.raw),after=await currentMarc(e);if(before&&after)return {status:'current',rows:diff(e.type,before,after),note:'Histórico indisponível; comparação do estado anterior com o registo atual, podendo incluir alterações posteriores'};}return unknown('Histórico não recuperável por HTML nem CSV. Verifique a consulta e permissões.');}
    let candidates=logs.map((l,i)=>({l,i})).filter(({l})=>e.nativeId&&l.nativeId?e.nativeId===l.nativeId:l.action===e.action&&l.raw===e.raw&&l.stamp===e.stamp&&(!e.uid||!l.uid||e.uid===l.uid));
    if(!candidates.length&&e.uid&&e.stamp)candidates=logs.map((l,i)=>({l,i})).filter(({l})=>!l.nativeId&&l.action===e.action&&l.stamp===e.stamp&&l.uid===e.uid);if(candidates.length!==1)return unknown('Não foi possível identificar inequivocamente este evento no histórico.');
    const i=candidates[0].i, l=logs[i];
    const prev=logs[i-1],next=logs[i+1];
    if((prev?.stamp===l.stamp&&(!prev.nativeId||!l.nativeId||prev.nativeId===l.nativeId))||(next?.stamp===l.stamp&&(!next.nativeId||!l.nativeId||next.nativeId===l.nativeId)))return unknown('Há vários eventos no mesmo segundo; a ordem não pode ser garantida.');
    let before,after,source='Histórico do Koha',isCurrent=false;
    if(e.type==='item'){
      after=snapshot(e.type,l.raw);
      if(after?.barcode)e.barcodeHistorical=after.barcode;
      if(!prev||!['MODIFY','ADD'].includes(prev.action)||!snapshot(e.type,prev.raw))return unknown('O primeiro estado disponível do exemplar é posterior à alteração. O Koha não guardou o valor anterior neste evento; consulte o histórico completo.');
      before=snapshot(e.type,prev.raw);
      if(before&&after&&(before.__partial||after.__partial||JSON.stringify(Object.keys(before).sort())!==JSON.stringify(Object.keys(after).sort()))){source='Comparação parcial: apenas campos presentes nos dois snapshots';isCurrent=true;}
    }else{
      if(!/BEFORE\s*=>/i.test(l.raw)&&!(e.type==='authority'&&/^authority\s+\{/.test(l.raw)&&snapshot(e.type,l.raw)))return unknown('O log não identifica explicitamente o estado anterior (BEFORE=>).');
      before=snapshot(e.type,l.raw);
      if(!/BEFORE\s*=>/i.test(l.raw)){isCurrent=true;source='Comparação indicativa: snapshot JSON sem marcador explícito de estado anterior';}
      if(next){if(next.action!=='MODIFY'||(!/BEFORE\s*=>/i.test(next.raw)&&!(e.type==='authority'&&/^authority\s+\{/.test(next.raw)&&snapshot(e.type,next.raw))))return unknown('O evento seguinte não contém um estado anterior utilizável.');after=snapshot(e.type,next.raw);if(!/BEFORE\s*=>/i.test(next.raw)){isCurrent=true;source='Comparação indicativa: snapshot JSON sem marcador explícito de estado anterior';}}
      else{after=await currentMarc(e);isCurrent=true;source='Estado anterior do log × registo atual (não é um snapshot histórico posterior)';}
    }
    if(!before)return unknown('Não foi possível interpretar o estado anterior guardado no log. Consulte os dados técnicos.');
    if(!after)return unknown(isCurrent?'Não foi possível obter ou interpretar o registo atual pela API do Koha. Verifique as permissões e o acesso ao registo.':'O estado posterior não pôde ser interpretado de forma segura.');
    const rows=diff(e.type,before,after);
    // O último estado atual não prova, por si só, a atribuição ao evento: indicar separadamente.
    return {status:isCurrent?'current':rows.some(r=>!r.technical)?'changed':'same',rows,note:source};
  }
  // Interface independente da tabela: conserva pesquisa, ordenação e exportação nativas.
  const PAGE=25, state={type:'all',pages:{all:0,biblio:0,item:0,authority:0},search:'',field:'',from:'',to:'',cataloger:'',iface:'',act:'all',tech:false,showUnknown:true,events:[],results:new Map()};
  const keyOf=e=>e.nativeId?'log:'+e.nativeId:JSON.stringify([e.type,e.id,e.stamp,e.raw,e.action,e.uid]);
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
  function rowHtml(r){const [beforeValue,afterValue]=highlightValues(r);const verb={added:'Acrescentado',removed:'Removido',changed:'Alterado'}[r.change];return `<div class="fm-diff"><div class="fm-field"><strong>${esc(r.field)}</strong><span class="fm-code">${esc(r.code)}</span>${r.occ?`<small>${esc(r.occ)}</small>`:''}<span class="fm-kind ${r.change}" title="${verb}" aria-label="${verb}">${r.change==='added'?'+':r.change==='removed'?'−':'~'}</span></div><div class="fm-values ${r.change}">${r.change!=='added'?`<div class="fm-before"><small>Antes</small><span>${beforeValue}</span></div>`:''}${r.change==='changed'?`<span class="fm-arrow" aria-hidden="true">→</span>`:''}${r.change!=='removed'?`<div class="fm-after"><small>Depois</small><span>${afterValue}</span></div>`:''}</div></div>`;}
  function compactDiff(r){
    const [before,after]=highlightValues(r);
    const label=esc(r.field+(r.code?' · '+r.code:'')+(r.occ?' · '+r.occ:''));
    return `<span class="fm-inline-diff" title="${label}"><span class="fm-inline-code">${esc(r.code||r.field)}${r.occ?' '+esc(r.occ):''}</span> ${r.change==='added'?`<span class="fm-new">+ ${after}</span>`:r.change==='removed'?`<span class="fm-old">− ${before}</span>`:`<span class="fm-old">${before}</span> <span class="fm-inline-arrow">→</span> <span class="fm-new">${after}</span>`}</span>`;
  }
  

  const itemBarcodeCache=new Map();
  async function enrichBarcode(e){
    if(e.type!=='item')return;
    const snap=parseItem(e.raw);
    if(snap?.barcode){e.barcodeHistorical=snap.barcode;return;}
    if(!e.id)return;
    if(!itemBarcodeCache.has(e.id))itemBarcodeCache.set(e.id,(async()=>{
      const body=await request('/api/v1/items/'+encodeURIComponent(e.id),'application/json');
      try{const item=JSON.parse(body||'null');return text(item?.external_id??item?.barcode);}catch(_){return '';}
    })());
    e.barcodeCurrent=await itemBarcodeCache.get(e.id)||e.barcodeCurrent||'';
  }
  function barcodeCell(e){
    const b=e.barcodeHistorical||parseItem(e.raw)?.barcode;
    const id=esc(e.id||'—');
    if(b)return `<span class="fm-barcode" title="Código de barras no evento · exemplar ${id}">${esc(b)}</span>`;
    if(e.barcodeCurrent)return `<span class="fm-barcode" title="Código de barras atual, não confirmado para a data do evento · exemplar ${id}">${esc(e.barcodeCurrent)}</span> <small class="fm-current-barcode">atual</small>`;
    return `<span title="Código de barras não disponível">#${id}</span>`;
  }
  function interfaceLabel(e){const v=text(e.iface).trim();if(e.uid==='0'||/^(cron|commandline|command.?line|script|system|sistema)$/i.test(v))return 'Sistema';if(/^(intranet|staff|tecnico|técnico)$/i.test(v))return 'Técnico';if(/^opac$/i.test(v))return 'OPAC';if(/^api$/i.test(v))return 'API';if(/^sip2?$/i.test(v))return 'SIP2';return v||'—';}
  // O histórico bibliográfico nativo não inclui autoridades. Identificar ligações $9
  // no MARC atual e nos snapshots disponíveis, e obter cada histórico no módulo próprio.
  const linked={status:'idle',total:0,loaded:0,failed:0,readable:false};
  const authTags=new Set(['500','600','601','602','604','605','606','607','608','700','701','702','710','711','712','720','721','722']);
  function linkedBibId(){
    const p=new URLSearchParams(location.search);
    const getForm=n=>{const el=document.querySelector('[name="'+n+'"]');return el?.value||'';};
    const positive=v=>/^\d+$/.test(String(v||''))&&Number(v)>0?String(Number(v)):'';
    const typ=(p.get('object_type')||getForm('object_type')).toLowerCase();
    const obj=positive(p.get('object')||getForm('object'));
    const explicit=positive(p.get('biblionumber')||p.get('biblio_id')||getForm('biblionumber'));
    if(explicit)return explicit;
    if(typ==='biblio'&&obj)return obj;
    if(typ&&typ!=='biblio')return '';
    // POST e filtros nativos podem omitir object_type do URL. Usar os registos efetivamente devolvidos.
    const ids=new Set();for(const e of state.events){if(e.type==='biblio'){const id=positive(e.id);if(id)ids.add(id);}else if(e.type==='item'){const id=positive(e.bibId||parseItem(e.raw)?.biblionumber||parseItem(e.raw)?.biblio_id);if(id)ids.add(id);}}
    if(obj&&ids.has(obj)&&ids.size===1)return obj;
    if(!obj&&ids.size===1)return [...ids][0];
    return '';
  }
  function linkedAuthorityIds(fields,ids){for(const f of fields||[]){if(!authTags.has(f.tag))continue;for(const sub of f.subfields||[]){const v=text(sub.value).trim();if(sub.code==='9'&&/^\d+$/.test(v)&&Number(v)>0)ids.add(v);}}}
  async function loadLinkedAuthorities(bibId){
    if(!bibId||linked.status!=='idle')return;
    linked.status='loading';draw();
    try{
      const ids=new Set(),bib={type:'biblio',id:bibId};
      for(const e of state.events.filter(e=>e.type==='biblio'&&e.id===bibId)){const f=snapshot(e.type,e.raw);if(f){linked.readable=true;linkedAuthorityIds(f,ids);}}
      const [current,old]=await Promise.all([currentMarc(bib),history(bib)]);
      if(current){linked.readable=true;linkedAuthorityIds(current,ids);}
      for(const e of old||[]){const f=snapshot('biblio',e.raw);if(f){linked.readable=true;linkedAuthorityIds(f,ids);}}
      linked.total=ids.size;linked.bibId=bibId;linked.noEvents=0;
      const todo=[...ids];
      const known=new Set(state.events.filter(e=>e.type==='authority').map(keyOf));
      async function worker(){while(todo.length){const id=todo.shift();try{const logs=await history({type:'authority',id});if(!logs){linked.failed++;continue;}if(!logs.length)linked.noEvents++;
        for(const e of logs){if(!['ADD','MODIFY','DELETE'].includes(e.action))continue;const k=keyOf(e);if(known.has(k))continue;known.add(k);e.linkedAuthority=true;state.events.push(e);}
      }catch(_){linked.failed++;}finally{linked.loaded++;if(root?.isConnected)schedule();}}}
      await Promise.all(Array.from({length:Math.min(3,todo.length)},worker));
      state.events.sort((a,b)=>b.stamp.localeCompare(a.stamp)||Number(b.nativeId||0)-Number(a.nativeId||0));
      linked.status='done';schedule();
    }catch(_){linked.status='error';draw();}
  }
  function linkedSummary(){if(!linkedBibId())return '';if(linked.status==='loading')return linked.total?`A consultar autoridades ligadas: ${linked.loaded}/${linked.total} · bibliográfico ${linked.bibId}`:'A procurar autoridades ligadas no MARC e respetivos históricos…';if(linked.status==='error')return 'Não foi possível consultar as autoridades ligadas.';if(linked.status==='done'){if(!linked.readable)return 'Não foi possível ler o MARC bibliográfico.';if(!linked.total)return 'Não foram encontradas ligações $9 nos registos recuperados.';return `${linked.total} autoridade(s) identificada(s) · bibliográfico ${linked.bibId} · histórico próprio, sem limite de datas da pesquisa bibliográfica${linked.failed?' · '+linked.failed+' sem histórico recuperado (sem logs ou acesso indisponível)':''}.`;}return 'A preparar consulta de autoridades ligadas…';}

  const fold=v=>text(v).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-PT').trim();
  const fieldNeedle=v=>fold(v).replace(/\s+/g,'');
  const eventOrder=(a,b)=>b.stamp.localeCompare(a.stamp)||Number(b.nativeId||0)-Number(a.nativeId||0);
  function eventMatchesSearch(e){const q=fold(state.search);return !q||fold([e.id,e.user,e.date,e.object,e.barcodeHistorical,e.barcodeCurrent,parseItem(e.raw)?.barcode,interfaceLabel(e),TYPES[e.type].singular,labelAction(e.action),identity(e)].join(' ')).includes(q);}
  function matchingRows(e,r){const q=fold(state.search),f=fieldNeedle(state.field),eventHit=eventMatchesSearch(e);return (r?.rows||[]).filter(v=>(state.tech||!v.technical)&&(!f||fieldNeedle([v.field,v.code].join(' ')).includes(f))&&(!q||eventHit||fold([v.field,v.code,v.before,v.after].join(' ')).includes(q)));}
  function objectIdentity(e){if(e.type==='item')return barcodeCell(e);if(e.type==='authority')return e.id?`<a href="/cgi-bin/koha/authorities/detail.pl?authid=${encodeURIComponent(e.id)}" target="_blank" rel="noopener">${esc(e.id)}</a>`:'—';return e.id?`<a href="/cgi-bin/koha/catalogue/detail.pl?biblionumber=${encodeURIComponent(e.id)}" target="_blank" rel="noopener">${esc(e.id)}</a>`:'—';}
  function eventRows(e,r,overview,eventIndex){
    const shown=matchingRows(e,r), iface=esc(interfaceLabel(e));
    const object=overview?`<td class="fm-cell-object fm-cell-type" rowspan="${Math.max(1,shown.length)}"><span class="fm-type-label">${icon(TYPES[e.type].icon)} ${esc(TYPES[e.type].singular)}</span>${e.type==='biblio'&&linkedBibId()?'':`<span class="fm-type-id">${objectIdentity(e)}</span>`}</td>`:e.type!=='biblio'?`<td class="fm-cell-object" rowspan="${Math.max(1,shown.length)}">${objectIdentity(e)}</td>`:'';
    const n=Math.max(1,shown.length);
    const base=(fieldHtml,beforeHtml,afterHtml,rowClass='',title='',idx=0)=>`<tr class="fm-event fm-flat-row ${eventIndex%2===0?'fm-stripe-light':'fm-stripe-blue'} ${idx===0?'fm-event-first':'fm-event-cont'} ${rowClass}" data-event-key="${esc(keyOf(e))}" data-stamp="${esc(e.stamp)}" data-type="${esc(e.type)}"${title?` title="${esc(title)}"`:''}>${idx===0?`<td class="fm-cell-date" rowspan="${n}">${esc(e.date||'—')}</td><td class="fm-cell-user" rowspan="${n}">${esc(e.user||'—')}</td>${object}`:''}<td class="fm-cell-field">${fieldHtml}</td><td class="fm-cell-before">${beforeHtml}</td><td class="fm-cell-after">${afterHtml}</td>${idx===0?`<td class="fm-cell-iface" rowspan="${n}">${iface}</td>`:''}</tr>`;
    if(!r)return base('<span class="fm-inline-status loading">A consultar…</span>','—','—','is-loading');
    const statusLabel=r.status==='unknown'?'Comparação indisponível':r.status==='current'?(r.note?.startsWith('Comparação parcial')?'Comparação parcial':r.note?.startsWith('Comparação indicativa')?'Comparação indicativa':'Comparação com estado atual'):r.status==='event'?labelAction(e.action):r.status==='same'?'Sem diferenças de conteúdo':'';
    const note=r.note||'';
    if(shown.length)return shown.map((row,idx)=>{const [beforeValue,afterValue]=highlightValues(row);const fieldHtml=`<div class="fm-field-inline"><strong>${esc(row.field)}</strong>${row.code?`<span class="fm-inline-code">${esc(row.code)}</span>`:''}${row.occ?`<span class="fm-inline-occ">${esc(row.occ)}</span>`:''}${statusLabel&&r.status!=='changed'?`<div class="fm-row-note" title="${esc(note)}">${esc(statusLabel)}</div>`:''}</div>`;return base(fieldHtml,row.change==='added'?'—':beforeValue,row.change==='removed'?'—':afterValue,`is-${r.status||'changed'} is-${row.change}`,note,idx);}).join('');
    return base(`<div class="fm-field-inline"><strong>${esc(statusLabel||labelAction(e.action))}</strong>${note?`<div class="fm-row-note">${esc(note)}</div>`:''}</div>`,'—','—',`is-${r.status||'event'}`,note);
  }
  function eventTable(events){const overview=state.type==='all';const label=overview?'Tipo / identificação':state.type==='item'?'Código de barras':state.type==='authority'?'Autoridade n.º':'';return '<div class="fm-table-scroll"><table class="fm-compact-table '+(label?'fm-has-object ':'')+(overview?'fm-chronology':'')+'"><colgroup><col class="fm-col-date"><col class="fm-col-user">'+(label?'<col class="fm-col-object">':'')+'<col class="fm-col-field"><col class="fm-col-before"><col class="fm-col-after"><col class="fm-col-iface"></colgroup><thead><tr><th>Dia e hora <span aria-label="Ordem decrescente">↓</span></th><th>Catalogador</th>'+(label?'<th>'+label+'</th>':'')+'<th>Campo modificado</th><th>Antes</th><th>Depois</th><th>Interface</th></tr></thead><tbody>'+events.map((e,i)=>eventRows(e,state.results.get(keyOf(e)),overview,i)).join('')+'</tbody></table></div>';}
  function setResults(e,r){state.results.set(keyOf(e),r);}
  function candidateEvents(){return state.events.filter(e=>{const d=e.stamp.slice(0,10);return (state.type==='all'||e.type===state.type)&&(state.act==='all'||e.action===state.act)&&(!state.cataloger||e.user===state.cataloger)&&(!state.iface||interfaceLabel(e)===state.iface)&&(!state.from||d>=state.from)&&(!state.to||d<=state.to);}).sort(eventOrder);}
  function visibleResult(e,r){if(!r)return true;const shown=matchingRows(e,r);if(shown.length)return true;if(state.field)return false;if(!eventMatchesSearch(e))return false;if(r.status==='event')return true;return state.showUnknown&&(r.status==='unknown'||r.status==='current'&&!(r.rows||[]).some(v=>state.tech||!v.technical));}
  function filtered(){return candidateEvents().filter(e=>visibleResult(e,state.results.get(keyOf(e))));}
  let root,nativeSection,nativeToolbar;
  function updateTabs(){for(const t of ['all','biblio','item','authority']){const b=root.querySelector(`[data-tab="${t}"]`);if(!b)continue;const list=t==='all'?state.events:state.events.filter(e=>e.type===t);b.querySelector('.fm-tab-count').textContent=list.length;b.setAttribute('aria-pressed',String(state.type===t));b.classList.toggle('active',state.type===t);}}
  function updateOptions(selector,items,selected,placeholder){const el=root.querySelector(selector);const values=[...new Set(items.filter(Boolean))].sort((a,b)=>a.localeCompare(b,'pt-PT'));if(selected&&!values.includes(selected))values.push(selected);const k=JSON.stringify(values);if(el.dataset.options!==k){el.innerHTML=`<option value="">${esc(placeholder)}</option>`+values.map(v=>`<option value="${esc(v)}">${esc(v)}</option>`).join('');el.dataset.options=k;}el.value=selected;}
  function pageFor(list){const t=state.type,max=Math.max(0,Math.ceil(list.length/PAGE)-1);state.pages[t]=Math.min(max,Math.max(0,state.pages[t]));return {max,page:list.slice(state.pages[t]*PAGE,(state.pages[t]+1)*PAGE)};}
  function emptyReason(t){if(t==='authority'&&linkedBibId())return linkedSummary();const control=document.getElementById(t==='authority'?'moduleAUTHORITIES':'moduleCATALOGUING');const all=document.getElementById('moduleALL');if(control&&!control.checked&&!all?.checked)return 'Módulo não incluído na pesquisa original. Selecione '+(t==='authority'?'Autoridades':'Catálogo')+' no formulário e pesquise novamente.';if(control?.closest('label')?.querySelector('.fa-triangle-exclamation'))return 'O Koha sinaliza que o registo de logs deste módulo está desativado. Verifique '+(t==='authority'?'AuthoritiesLog':'CataloguingLog')+'.';return 'Nenhum evento deste tipo corresponde à pesquisa e aos filtros atuais.';}
  function draw(){
    if(!root)return;updateTabs();updateOptions('.fm-cataloger-filter',state.events.map(e=>e.user),state.cataloger,'Todos os catalogadores');updateOptions('.fm-interface-filter',state.events.map(interfaceLabel),state.iface,'Todas as interfaces');
    const candidates=candidateEvents(),all=filtered(),{max,page}=pageFor(all),t=state.type;
    const known=candidates.filter(e=>state.results.has(keyOf(e))),pending=candidates.length-known.length;
    const hidden=known.filter(e=>!visibleResult(e,state.results.get(keyOf(e)))).length;
    const rows=page.reduce((n,e)=>n+matchingRows(e,state.results.get(keyOf(e))).length,0);
    const invalid=state.from&&state.to&&state.from>state.to;
    root.querySelector('.fm-range').textContent=invalid?'O início do período é posterior ao fim.':`${all.length} evento(s) na vista${pending?' · '+pending+' por analisar':''}`;
    root.querySelector('.fm-page-summary').textContent='Mais recentes primeiro · uma linha por campo alterado.';
    const summary=linkedBibId()?linkedSummary():'';
    root.querySelector('.fm-linked-status').textContent=summary;root.querySelector('.fm-linked-status').hidden=!summary;
    const title=t==='all'?'Cronologia de alterações':TYPES[t].title;
    const empty=t==='all'?'Nenhum evento corresponde aos filtros.':state.events.some(e=>e.type===t)?'Nenhum evento corresponde aos filtros.':emptyReason(t);
    const searchBoth=t==='authority'&&!linkedBibId()&&document.getElementById('moduleAUTHORITIES')&&!document.getElementById('moduleAUTHORITIES').checked&&!document.getElementById('moduleALL')?.checked&&!document.getElementById('object')?.value;
    root.querySelector('.fm-events').innerHTML=`<section class="fm-group"><div class="fm-chronology-head"><strong>${esc(title)}</strong><span>${all.length} evento(s)</span></div><div class="fm-group-body"><div class="fm-group-nav"><span>${all.length?`${state.pages[t]*PAGE+1}–${Math.min((state.pages[t]+1)*PAGE,all.length)} de ${all.length} eventos · ${rows} diferenças nesta página`:'0 eventos'}${hidden?' · '+hidden+' ocultos pelos filtros ou sem diferenças':''}</span><div><button type="button" data-page-group="${t}" data-step="-1" aria-label="Página anterior" ${state.pages[t]===0?'disabled':''}>‹</button> <button type="button" data-page-group="${t}" data-step="1" aria-label="Página seguinte" ${state.pages[t]>=max?'disabled':''}>›</button></div></div>${page.length?eventTable(page):`<div class="fm-empty">${esc(invalid?'Corrija as datas do período.':empty)}${searchBoth?'<br><button type="button" class="fm-search-both">Pesquisar também Autoridades</button>':''}</div>`}</div></section>`;
  }
  // Limite global de 3 consultas simultâneas; tarefas partilhadas para paginação rápida.
  const jobs=new Map(), queue=[];let active=0;
  function pump(){while(active<3&&queue.length){const job=queue.shift();active++;Promise.resolve().then(async()=>{const r=await analyse(job.e);await enrichBarcode(job.e);return r;}).catch(()=>unknown('Ocorreu um erro na consulta ou interpretação.')).then(r=>{setResults(job.e,r);jobs.delete(job.k);active--;if(root&&root.isConnected)schedule();else pump();});}}
  function schedule(){draw();const all=filtered();const {page}=pageFor(all);const needsContent=!!(state.field.trim()||state.search.trim());const list=needsContent?[...page,...candidateEvents()]:page;for(const e of list){const k=keyOf(e);if(!state.results.has(k)&&!jobs.has(k)){jobs.set(k,true);queue.push({e,k});}}pump();}
  function syncInputs(){for(const [selector,key] of [['.fm-search','search'],['.fm-field-filter','field'],['.fm-from','from'],['.fm-to','to'],['.fm-cataloger-filter','cataloger'],['.fm-interface-filter','iface'],['.fm-action-filter','act']])root.querySelector(selector).value=state[key];root.querySelector('.fm-tech').checked=state.tech;root.querySelector('.fm-unknown').checked=state.showUnknown;}
  function install(table){
    if(root||!table)return;
    let rows=Array.from(table.querySelectorAll('tbody tr'));
    try{if(window.jQuery?.fn?.dataTable?.isDataTable(table))rows=window.jQuery(table).DataTable().rows().nodes().toArray();}catch(e){}
    state.events=rows.map(readRow).filter(e=>e&&['ADD','MODIFY','DELETE'].includes(e.action)).sort(eventOrder);
    if(!state.events.length&&!linkedBibId()&&!document.getElementById('moduleAUTHORITIES')&&!document.getElementById('moduleCATALOGUING'))return;
    nativeSection=table.closest('.page-section')||table.parentElement;nativeToolbar=document.getElementById('toolbar');
    root=document.createElement('section');root.id='fm-audit-v2';root.innerHTML=`<div class="fm-top"><div><h2>Histórico de alterações</h2><p>Catalogação · Comparação de versões</p></div><button type="button" class="fm-native">${icon('fa-table')} Tabela original</button></div><div class="fm-view"><div class="fm-tabs" role="group" aria-label="Tipo de registo"><button type="button" data-tab="all" class="active"><span>${icon('fa-layer-group')} Visão geral</span><strong class="fm-tab-count">0</strong></button>${Object.entries(TYPES).map(([k,t])=>`<button type="button" data-tab="${k}" style="--tab-color:${t.color}"><span>${icon(t.icon)} ${t.title}</span><strong class="fm-tab-count">0</strong></button>`).join('')}</div><div class="fm-tools"><input type="search" class="fm-search" placeholder="Pesquisar valor, registo ou código de barras…" aria-label="Pesquisar eventos"><input type="search" class="fm-field-filter" placeholder="Campo (ex.: 200 $a)" aria-label="Campo modificado"><select class="fm-cataloger-filter" aria-label="Catalogador"><option value="">Todos os catalogadores</option></select><select class="fm-interface-filter" aria-label="Interface"><option value="">Todas as interfaces</option></select><select class="fm-action-filter" aria-label="Ação"><option value="all">Todas as ações</option><option value="MODIFY">Modificações</option><option value="ADD">Criações</option><option value="DELETE">Eliminações</option></select></div><div class="fm-tools fm-filters-secondary"><label>De <input type="date" class="fm-from" aria-label="Data inicial"></label><label>Até <input type="date" class="fm-to" aria-label="Data final"></label><label><input class="fm-tech" type="checkbox"> Campos técnicos</label><label><input class="fm-unknown" type="checkbox"> Eventos sem comparação</label><button type="button" class="fm-reset">Limpar filtros</button></div><div class="fm-page"><div><strong class="fm-range"></strong><div class="fm-page-summary" aria-live="polite"></div></div></div><div class="fm-linked-status" aria-live="polite" hidden></div><div class="fm-events"></div><footer class="fm-footer">Contagens dos eventos devolvidos pela pesquisa do Koha, não de todo o catálogo. Visão geral cronológica; 25 eventos por página. Os filtros de conteúdo analisam progressivamente os eventos abrangidos. As autoridades ligadas são consultadas no seu próprio histórico e respeitam os filtros desta vista. Cada campo alterado ocupa uma linha; textos extensos podem quebrar linha para manter o conteúdo legível. Os eventos por confirmar não são contabilizados como alterações confirmadas. 005, timestamp e alterações exclusivamente de comprimento/endereço no LDR são tratados como dados técnicos; criações e eliminações sem snapshot são apresentadas como eventos.</footer></div>`;
    nativeSection.before(root);nativeSection.classList.add('fm-native-hidden');if(nativeToolbar)nativeToolbar.classList.add('fm-native-hidden');
    const changeFilter=()=>{Object.keys(state.pages).forEach(t=>state.pages[t]=0);schedule();};
    root.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>{state.type=b.dataset.tab;changeFilter();}));
    let inputTimer;
    for(const [selector,key] of [['.fm-search','search'],['.fm-field-filter','field']])root.querySelector(selector).addEventListener('input',e=>{state[key]=e.target.value;clearTimeout(inputTimer);inputTimer=setTimeout(changeFilter,180);});
    for(const [selector,key] of [['.fm-from','from'],['.fm-to','to'],['.fm-cataloger-filter','cataloger'],['.fm-interface-filter','iface'],['.fm-action-filter','act']])root.querySelector(selector).addEventListener('change',e=>{state[key]=e.target.value;changeFilter();});
    root.querySelector('.fm-tech').addEventListener('change',e=>{state.tech=e.target.checked;changeFilter();});
    root.querySelector('.fm-unknown').addEventListener('change',e=>{state.showUnknown=e.target.checked;changeFilter();});
    root.querySelector('.fm-reset').addEventListener('click',()=>{Object.assign(state,{search:'',field:'',from:'',to:'',cataloger:'',iface:'',act:'all',tech:false,showUnknown:true});syncInputs();changeFilter();});
    root.querySelector('.fm-events').addEventListener('click',e=>{if(e.target.closest('.fm-search-both')){const a=document.getElementById('moduleAUTHORITIES'),c=document.getElementById('moduleCATALOGUING'),all=document.getElementById('moduleALL');if(a&&c){if(all)all.checked=false;a.checked=true;c.checked=true;document.getElementById('screen')?.click();a.form?.requestSubmit();}return;}const pg=e.target.closest('[data-page-group]');if(pg){state.pages[pg.dataset.pageGroup]+=Number(pg.dataset.step);schedule();}});
    root.querySelector('.fm-native').addEventListener('click',e=>{const isNative=nativeSection.classList.toggle('fm-native-hidden')===false;nativeToolbar?.classList.toggle('fm-native-hidden',!isNative);root.querySelector('.fm-view').hidden=isNative;e.currentTarget.innerHTML=isNative?`${icon('fa-chart-bar')} Vista de auditoria`:`${icon('fa-table')} Tabela original`;if(isNative){try{window.jQuery(table).DataTable().columns.adjust();}catch(e){}}});
    syncInputs();schedule();loadLinkedAuthorities(linkedBibId());
  }
  const CSS=`
.fm-native-hidden{display:none!important}
#fm-audit-v2{--blue:#006699;--ink:#273945;--muted:#697983;--line:#e4eaee;--soft:#f7f9fa;font:inherit;color:var(--ink);margin:16px 0 24px;min-width:0;background:#fff;padding:0 2px}
#fm-audit-v2 *{box-sizing:border-box}#fm-audit-v2 [hidden]{display:none!important}
#fm-audit-v2 .fm-top{display:flex;justify-content:space-between;align-items:center;gap:14px;padding:8px 0 16px;border-bottom:1px solid var(--line)}
#fm-audit-v2 h2{color:#254253;font-size:21px;line-height:1.3;margin:0 0 4px;font-weight:600;letter-spacing:-.3px}#fm-audit-v2 .fm-top p{margin:0;color:var(--muted);font-size:12px}
#fm-audit-v2 button{cursor:pointer;background:transparent;border:1px solid #dce5e9;border-radius:4px;padding:6px 10px;color:#496675;font:inherit;font-size:12px;font-weight:500;white-space:nowrap;box-shadow:none}#fm-audit-v2 button:hover{border-color:#9bbfce;background:#f5f9fb;color:var(--blue)}#fm-audit-v2 button:focus-visible,#fm-audit-v2 input:focus-visible,#fm-audit-v2 select:focus-visible{outline:2px solid #067bad;outline-offset:2px}#fm-audit-v2 button:disabled{opacity:.42;cursor:default}
#fm-audit-v2 .fm-tabs{display:flex;gap:0;align-items:center;flex-wrap:wrap;border-bottom:1px solid var(--line);margin:0 0 12px}#fm-audit-v2 .fm-tabs button{display:inline-flex;align-items:center;justify-content:center;gap:8px;white-space:nowrap;border:0;border-bottom:2px solid transparent;border-radius:0;padding:13px 15px 11px;margin-bottom:-1px;box-shadow:none;color:#576c79;background:transparent}#fm-audit-v2 .fm-tabs button span{font-size:13px;font-weight:500}#fm-audit-v2 .fm-tabs button i{margin-right:5px;font-size:12px;opacity:.75}#fm-audit-v2 .fm-tabs button strong{font-size:11px;line-height:1.3;color:#697983;background:#eef2f4;border-radius:10px;padding:2px 6px;font-weight:500;font-variant-numeric:tabular-nums}#fm-audit-v2 .fm-tabs button.active{border-bottom-color:var(--blue);color:var(--blue)}#fm-audit-v2 .fm-tabs button.active span{font-weight:600}#fm-audit-v2 .fm-tabs button.active strong{color:var(--blue);background:#e8f2f7}
#fm-audit-v2 .fm-tools{display:flex;gap:8px 16px;align-items:center;flex-wrap:wrap;padding:0 0 12px;border-bottom:1px solid var(--line)}#fm-audit-v2 .fm-search{flex:1;min-width:180px;padding:6px 10px;border:1px solid #dce5e9;border-radius:4px;height:32px;font-size:12px;background:#fff;color:var(--ink);margin:0}#fm-audit-v2 select{height:32px;max-width:100%;border:1px solid #dce5e9;border-radius:4px;background:white;padding:5px 8px;font-size:12px;color:#435c6b;margin:0}#fm-audit-v2 label{font-size:11px;color:#566b78;margin:0;display:flex;gap:5px;align-items:center;font-weight:400;cursor:pointer}#fm-audit-v2 input[type=checkbox]{margin:0;accent-color:var(--blue)}
#fm-audit-v2 .fm-page{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:12px 0 8px;font-size:11px;color:#506572}#fm-audit-v2 .fm-page strong{font-weight:500}#fm-audit-v2 .fm-page-summary{font-size:11px;color:#75838b;margin-top:3px}#fm-audit-v2 .fm-page button{font-size:11px;padding:5px 9px}
#fm-audit-v2 .fm-group{margin:16px 0 22px}#fm-audit-v2 .fm-group h3{display:flex;align-items:center;gap:8px;color:#35617a;font-size:13px;font-weight:600;margin:0;padding:8px 0;border-bottom:1px solid #cadde7}#fm-audit-v2 .fm-group h3 i{font-size:13px}#fm-audit-v2 .fm-group h3 span{font-size:11px;color:var(--muted);font-weight:400;margin-left:2px}
#fm-audit-v2 .fm-event{background:white;border:0;border-bottom:1px solid #dce5ea;margin:0;padding:0 0 10px;overflow:visible;box-shadow:none;border-radius:0}#fm-audit-v2 .fm-event-head{display:flex;align-items:center;gap:10px;padding:13px 0 10px}#fm-audit-v2 .fm-symbol{height:26px;width:26px;display:grid;place-items:center;flex-shrink:0;border-radius:4px;background:#f1f5f7;color:#537b91;font-size:13px}#fm-audit-v2 .fm-identity{flex:1;min-width:0}#fm-audit-v2 .fm-name{font-weight:600;font-size:14px;overflow-wrap:anywhere;line-height:1.4;color:#23455b}#fm-audit-v2 .fm-name a{color:#245b79;text-decoration:none}#fm-audit-v2 .fm-name a:hover{text-decoration:underline}#fm-audit-v2 .fm-meta{color:#72808a;font-size:11px;margin-top:2px;overflow-wrap:anywhere}#fm-audit-v2 .fm-event-side{display:flex;flex-direction:column;align-items:flex-end;gap:3px;flex-shrink:0}#fm-audit-v2 .fm-action{font-size:11px;font-weight:500;color:#526b7a}#fm-audit-v2 .fm-action.add{color:#376b50}#fm-audit-v2 .fm-action.delete{color:#995551}#fm-audit-v2 .fm-event-side .fm-counts{font-size:11px;color:#7a878e}
#fm-audit-v2 .fm-summary{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;padding:3px 0 5px 36px;font-size:11px}#fm-audit-v2 .fm-summary.fm-confirmed{display:none}#fm-audit-v2 .fm-status{font-weight:500;color:#5a7482}#fm-audit-v2 .fm-status.current,#fm-audit-v2 .fm-status.unknown{color:#8b672e}#fm-audit-v2 .fm-counts{display:flex;gap:8px;flex-wrap:wrap}#fm-audit-v2 .fm-kind{display:inline-block;font-size:10px;font-weight:400;color:#788791;white-space:nowrap}#fm-audit-v2 .fm-kind.changed{color:#6e808b}#fm-audit-v2 .fm-kind.added{color:#377552}#fm-audit-v2 .fm-kind.removed{color:#a05a54}
#fm-audit-v2 .fm-body{padding:0 0 0 36px}#fm-audit-v2 .fm-diff-heading,#fm-audit-v2 .fm-diff{display:grid;grid-template-columns:minmax(150px,27%) minmax(0,1fr);gap:14px;align-items:start}#fm-audit-v2 .fm-diff-heading{padding:5px 0 6px;font-size:10px;color:#7c8991;border-bottom:1px solid #e8edf0}#fm-audit-v2 .fm-diff-heading>div,#fm-audit-v2 .fm-values{display:grid;grid-template-columns:minmax(0,1fr) 22px minmax(0,1fr);gap:7px;align-items:start}#fm-audit-v2 .fm-diff-heading>div>span{padding-left:6px}#fm-audit-v2 .fm-diff{padding:8px 0;border-bottom:1px solid #edf1f3;min-height:36px}#fm-audit-v2 .fm-diff:last-of-type{border-bottom:0}#fm-audit-v2 .fm-field{display:flex;flex-wrap:wrap;align-items:baseline;gap:3px 6px;min-width:0}#fm-audit-v2 .fm-field strong{font-size:12px;font-weight:500;color:#354b59;overflow-wrap:anywhere;flex-basis:100%}#fm-audit-v2 .fm-code{font-family:ui-monospace,Consolas,monospace;font-size:10px;color:#597486;max-width:100%;overflow-wrap:anywhere}#fm-audit-v2 .fm-field small{color:#75838b;font-size:10px}#fm-audit-v2 .fm-values.added .fm-after{grid-column:3}#fm-audit-v2 .fm-values.removed .fm-before{grid-column:1}#fm-audit-v2 .fm-before,#fm-audit-v2 .fm-after{border:0;border-radius:3px;padding:4px 6px;min-width:0;white-space:pre-wrap;overflow-wrap:anywhere;font-size:12px;line-height:1.5;color:#344a57;background:transparent}#fm-audit-v2 .fm-before small,#fm-audit-v2 .fm-after small{display:none}#fm-audit-v2 .fm-before mark{background:#f9e3e1;color:#a0423b;font-weight:500;border-radius:2px;padding:1px 0;text-decoration:line-through;text-decoration-thickness:1px}#fm-audit-v2 .fm-after mark{background:#e4f2e8;color:#236d46;font-weight:500;border-radius:2px;padding:1px 0}#fm-audit-v2 .fm-values.added .fm-after{color:#276d48;background:#f1f8f3}#fm-audit-v2 .fm-values.removed .fm-before{color:#994941;background:#fdf3f2}#fm-audit-v2 .fm-gap{font-size:10px;opacity:.8}#fm-audit-v2 .fm-arrow{align-self:center;text-align:center;color:#a3b2bb;font-size:13px;line-height:1.5}
#fm-audit-v2 .fm-note,#fm-audit-v2 .fm-warning{font-size:11px;padding:6px 0;color:#6b7b85;line-height:1.5}#fm-audit-v2 .fm-warning{margin:5px 0;padding:5px 9px;background:#fffbf3;color:#89682e;border:0;border-left:2px solid #e0c58e;border-radius:0}#fm-audit-v2 .fm-tech-note{font-size:10px;color:#7b8890;padding:5px 0}#fm-audit-v2 .fm-raw{margin-top:5px;font-size:10px;color:#71838f}#fm-audit-v2 .fm-raw summary{cursor:pointer;width:fit-content}#fm-audit-v2 .fm-raw summary:hover{color:var(--blue)}#fm-audit-v2 .fm-raw pre{max-height:250px;overflow:auto;white-space:pre;background:#f7f9fa;color:#405967;border:1px solid #e4eaee;margin-top:7px;padding:9px;border-radius:3px;font-size:11px}#fm-audit-v2 .fm-footer{font-size:10px;color:#829099;padding:8px 0;line-height:1.5}#fm-audit-v2 .fm-empty{padding:18px 0;color:#647783;font-size:12px}
@media(max-width:850px){#fm-audit-v2 .fm-tabs button{padding:10px 9px}#fm-audit-v2 .fm-diff-heading,#fm-audit-v2 .fm-diff{grid-template-columns:1fr;gap:5px}#fm-audit-v2 .fm-diff-heading{display:none}#fm-audit-v2 .fm-field strong{flex-basis:auto}#fm-audit-v2 .fm-before small,#fm-audit-v2 .fm-after small{display:block;color:#81909a;font-size:10px;margin-bottom:2px}#fm-audit-v2 .fm-before,#fm-audit-v2 .fm-after{padding:3px 5px;background:#f8fafb}}
@media(max-width:550px){#fm-audit-v2 .fm-top,#fm-audit-v2 .fm-page{align-items:flex-start;flex-direction:column}#fm-audit-v2 .fm-body,#fm-audit-v2 .fm-summary{padding-left:0}#fm-audit-v2 .fm-values{grid-template-columns:1fr}#fm-audit-v2 .fm-values.added .fm-after,#fm-audit-v2 .fm-values.removed .fm-before{grid-column:1}#fm-audit-v2 .fm-arrow{display:none}#fm-audit-v2 .fm-event-head{align-items:flex-start}#fm-audit-v2 .fm-tabs button{padding:9px 7px;gap:4px}#fm-audit-v2 .fm-tabs button span{font-size:12px}}


/* Interface compacta: superfícies neutras, grelha editorial e realce semântico. */
#fm-audit-v2{--blue:#006699;--ink:#243847;--muted:#6d7f8c;--line:#e1e8ed;padding:0;margin:20px 0 24px;font-family:inherit;color:var(--ink)}
#fm-audit-v2 .fm-top{padding:0 0 15px;border-bottom:0}
#fm-audit-v2 h2{font-size:23px;font-weight:600;letter-spacing:-.5px;color:#23455b}
#fm-audit-v2 .fm-tabs{background:#f5f8fa;border:1px solid #e1e8ed;border-radius:6px;padding:4px;gap:4px;margin:0 0 10px;width:fit-content;max-width:100%}
#fm-audit-v2 .fm-tabs button{border:0;border-radius:4px;margin:0;padding:8px 14px;min-height:36px;color:#506675}
#fm-audit-v2 .fm-tabs button.active{background:white;box-shadow:0 1px 3px #20384918;color:var(--blue)}
#fm-audit-v2 .fm-tabs button strong{background:transparent;padding:0 2px}
#fm-audit-v2 .fm-tabs button.active strong{background:#e8f2f7;padding:2px 6px}
#fm-audit-v2 .fm-tools{border-bottom:0;gap:8px 14px;padding:5px 0 0}
#fm-audit-v2 .fm-search,#fm-audit-v2 select{height:34px;background:#fff;border:1px solid #dfe7ec;border-radius:5px}
#fm-audit-v2 .fm-page{margin:12px 0 14px;padding:0 0 12px;border-bottom:1px solid #e1e8ed}
#fm-audit-v2 .fm-group{margin:17px 0 25px}
#fm-audit-v2 .fm-group h3{font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:.65px;padding:0 0 9px;border:0;color:#47748d}
#fm-audit-v2 .fm-group h3 span{font-size:10px;letter-spacing:0;border-radius:10px;background:#edf3f6;padding:2px 7px}
#fm-audit-v2 .fm-event{border:1px solid #e1e8ed;border-radius:6px;margin:0 0 10px;padding:0;background:#fff;overflow:hidden;box-shadow:0 1px 2px #223a4b05}
#fm-audit-v2 .fm-event-head{background:#f8fafb;border-bottom:1px solid #e9eef1;padding:10px 14px;gap:10px}
#fm-audit-v2 .fm-symbol{width:30px;height:30px;background:#eaf1f5;color:#347195;border-radius:5px}
#fm-audit-v2 .fm-name{font-size:13px;font-weight:600;color:#264b62}
#fm-audit-v2 .fm-meta{font-size:11px;line-height:1.5;margin-top:1px}
#fm-audit-v2 .fm-event-side{gap:1px;flex-direction:column}
#fm-audit-v2 .fm-action{font-size:10px;letter-spacing:.15px;color:#657b88}
#fm-audit-v2 .fm-event-side .fm-counts{font-size:11px;color:#3e6176;font-weight:500}
#fm-audit-v2 .fm-summary{padding:8px 14px 0}
#fm-audit-v2 .fm-body{padding:0 14px 8px}
#fm-audit-v2 .fm-diff-heading,#fm-audit-v2 .fm-diff{grid-template-columns:minmax(150px,26%) minmax(0,1fr);gap:12px}
#fm-audit-v2 .fm-diff-heading{padding:7px 0 5px;text-transform:uppercase;letter-spacing:.6px;font-size:9px;color:#788b98;border-bottom:1px solid #e9eef1}
#fm-audit-v2 .fm-diff-heading>div>span{padding-left:9px}
#fm-audit-v2 .fm-diff{padding:7px 0;align-items:center;min-height:34px;border-bottom:1px solid #edf1f3}
#fm-audit-v2 .fm-field{display:grid;grid-template-columns:16px minmax(0,1fr);gap:1px 6px;align-items:baseline}
#fm-audit-v2 .fm-field strong{grid-row:1;grid-column:2;font-weight:500;font-size:12px;line-height:1.4;color:#344a58}
#fm-audit-v2 .fm-field .fm-code,#fm-audit-v2 .fm-field small{grid-column:2;font-size:10px;line-height:1.4;color:#748996}
#fm-audit-v2 .fm-field .fm-kind{grid-row:1;grid-column:1;display:grid;place-items:center;width:15px;height:15px;border-radius:3px;font-size:11px;font-weight:600;color:#47738d;background:#edf3f7}
#fm-audit-v2 .fm-field .fm-kind.added{background:#e7f2eb;color:#377552}#fm-audit-v2 .fm-field .fm-kind.removed{background:#f9eae9;color:#a05a54}
#fm-audit-v2 .fm-values{grid-template-columns:minmax(0,1fr) 24px minmax(0,1fr);gap:6px;align-items:center}
#fm-audit-v2 .fm-before,#fm-audit-v2 .fm-after{font-size:12px;padding:5px 9px;border-radius:3px;line-height:1.55;background:#f7f9fa;color:#3c505d}
#fm-audit-v2 .fm-before mark{background:#f7dfdd;color:#9e3e38;padding:1px 0;text-decoration:line-through}
#fm-audit-v2 .fm-after mark{background:#dceee2;color:#276b46;padding:1px 0}
#fm-audit-v2 .fm-values.added .fm-after{background:#eef7f0;color:#2c6e49}#fm-audit-v2 .fm-values.removed .fm-before{background:#fdf1ef;color:#a05047}
#fm-audit-v2 .fm-arrow{color:#8ba1ad;font-size:12px}
#fm-audit-v2 .fm-raw{padding-top:5px;margin:0;color:#738997;font-size:10px}
#fm-audit-v2 .fm-footer{font-size:10px;line-height:1.6;border-top:1px solid #e1e8ed;margin-top:16px;padding-top:10px}
@media(max-width:850px){#fm-audit-v2 .fm-diff-heading,#fm-audit-v2 .fm-diff{grid-template-columns:1fr;gap:5px}#fm-audit-v2 .fm-diff-heading{display:none}#fm-audit-v2 .fm-tabs button{padding:8px 9px}}
@media(max-width:550px){#fm-audit-v2 .fm-values{grid-template-columns:1fr}#fm-audit-v2 .fm-values.added .fm-after,#fm-audit-v2 .fm-values.removed .fm-before{grid-column:1}#fm-audit-v2 .fm-event-head{padding:10px}#fm-audit-v2 .fm-body{padding:0 10px 8px}#fm-audit-v2 .fm-tabs{width:100%}}


/* v2.3: categorias recolhíveis, linhas leves e expansão de cada evento. */
#fm-audit-v2 .fm-group{margin:0 0 7px;border:1px solid #dfe7ec;border-radius:6px;overflow:hidden}
#fm-audit-v2 .fm-group-toggle{width:100%;display:flex;align-items:center;text-align:left;gap:12px;padding:13px 15px;border:0;border-radius:0;background:#f8fafb;white-space:normal}
#fm-audit-v2 .fm-group-toggle:hover{background:#f0f6f9}#fm-audit-v2 .fm-group-toggle[aria-expanded=true]{border-bottom:1px solid #e4ebef;background:#f5f8fa}
#fm-audit-v2 .fm-group-icon{color:#487994;width:27px;text-align:center;font-size:16px;flex-shrink:0}#fm-audit-v2 .fm-group-label{flex:1;min-width:0}#fm-audit-v2 .fm-group-label strong{display:block;color:#264e66;font-size:13px;font-weight:600}#fm-audit-v2 .fm-group-label small{display:block;color:#71838f;font-size:11px;margin-top:3px;font-weight:400;line-height:1.45}#fm-audit-v2 .fm-group-number{font-variant-numeric:tabular-nums;color:#41687e;font-size:15px;font-weight:600;margin-right:8px}#fm-audit-v2 .fm-group-toggle>i:last-child{font-size:11px;color:#7a929f}
#fm-audit-v2 .fm-group-body{padding:0 14px 6px}#fm-audit-v2 .fm-group-nav{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 0;color:#748692;font-size:11px;border-bottom:1px solid #edf1f3}#fm-audit-v2 .fm-group-nav>div{white-space:nowrap}#fm-audit-v2 .fm-group-nav button{padding:3px 9px}
#fm-audit-v2 .fm-event{border:0;border-radius:0;box-shadow:none;margin:0;border-bottom:1px solid #e9eef1}#fm-audit-v2 .fm-event:last-child{border-bottom:0}#fm-audit-v2 .fm-event-head{background:#fff;border:0;padding:9px 0;gap:9px}#fm-audit-v2 .fm-event-toggle{border:0;padding:6px 9px;font-size:11px;color:#688697}#fm-audit-v2 .fm-event-toggle[aria-expanded=true]{background:#edf4f7;color:#006699}#fm-audit-v2 .fm-mini-status{font-size:10px;color:#778a95;font-weight:400;text-align:right}#fm-audit-v2 .fm-event-content{margin:0 0 8px 38px;padding:0 0 6px;border-top:1px solid #edf1f3}#fm-audit-v2 .fm-body,#fm-audit-v2 .fm-summary{padding-left:0;padding-right:0}#fm-audit-v2 .fm-history-link{display:inline-block;margin:7px 0 3px;color:#42728e;font-size:11px;text-decoration:none}#fm-audit-v2 .fm-history-link:hover{text-decoration:underline}#fm-audit-v2 .fm-raw pre{max-width:100%}#fm-audit-v2 .fm-empty{padding:10px 0;font-size:11px}
@media(max-width:550px){#fm-audit-v2 .fm-event-content{margin-left:0}#fm-audit-v2 .fm-group-body{padding:0 8px 5px}#fm-audit-v2 .fm-event-side{max-width:32%}}

/* v2.4: densidade de leitura; detalhes abertos, cor apenas no conteúdo alterado. */
#fm-audit-v2 .fm-group-toggle{padding:9px 12px}#fm-audit-v2 .fm-group-label small{margin-top:0}#fm-audit-v2 .fm-event-head{padding:7px 0}#fm-audit-v2 .fm-event-content{margin-bottom:3px;padding-bottom:3px}#fm-audit-v2 .fm-diff{padding:4px 0;min-height:28px}#fm-audit-v2 .fm-before,#fm-audit-v2 .fm-after{background:transparent;padding:3px 6px}#fm-audit-v2 .fm-summary.fm-confirmed{display:none}#fm-audit-v2 .fm-diff-heading{padding:4px 0}#fm-audit-v2 .fm-history-link{margin:4px 0}#fm-audit-v2 .fm-search-both{margin-top:6px;color:#006699;background:transparent;border:0;text-decoration:underline;padding:0}

/* v2.5: tabela única por categoria, sem cartões. */
#fm-audit-v2 .fm-top{padding:0 0 7px}#fm-audit-v2 h2{font-size:17px;margin:0}#fm-audit-v2 .fm-top p{display:none}
#fm-audit-v2 .fm-tabs{margin:0 0 5px;padding:2px;background:none;border:0;border-bottom:1px solid #dfe7ec;border-radius:0;width:100%}#fm-audit-v2 .fm-tabs button{min-height:27px;padding:4px 10px;border-radius:0}#fm-audit-v2 .fm-tabs button.active{box-shadow:inset 0 -2px #006699}
#fm-audit-v2 .fm-tools{padding:4px 0;gap:8px}#fm-audit-v2 .fm-search,#fm-audit-v2 select{height:28px;font-size:11px}
#fm-audit-v2 .fm-page{margin:5px 0 7px;padding:0 0 5px}#fm-audit-v2 .fm-page-summary{display:none}
#fm-audit-v2 .fm-group{border-radius:3px;margin:0 0 9px}#fm-audit-v2 .fm-group-toggle{padding:5px 8px;gap:6px;min-height:30px}#fm-audit-v2 .fm-group-icon{width:18px;font-size:12px}#fm-audit-v2 .fm-group-label{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}#fm-audit-v2 .fm-group-label strong{font-size:12px}#fm-audit-v2 .fm-group-label small{font-size:10px}#fm-audit-v2 .fm-group-number{font-size:12px}
#fm-audit-v2 .fm-group-body{padding:0}#fm-audit-v2 .fm-group-nav{padding:3px 8px;font-size:10px}#fm-audit-v2 .fm-group-nav button{padding:0 7px;min-height:19px}
#fm-audit-v2 .fm-table-scroll{overflow-x:auto}#fm-audit-v2 .fm-compact-table{width:100%;min-width:780px;border-collapse:collapse;table-layout:fixed;margin:0;background:#fff;font-size:11px;line-height:1.4;color:#344a58}
#fm-audit-v2 .fm-col-date{width:12%}#fm-audit-v2 .fm-col-user{width:15%}#fm-audit-v2 .fm-col-record{width:21%}#fm-audit-v2 .fm-col-action{width:8%}#fm-audit-v2 .fm-col-more{width:30px}
#fm-audit-v2 .fm-compact-table th{background:#f4f7f9;font-size:10px;font-weight:600;text-align:left;white-space:nowrap;color:#526b7a;padding:5px 7px;border:0;border-bottom:1px solid #dce5eb}
#fm-audit-v2 .fm-compact-table td{padding:5px 7px;border:0;border-bottom:1px solid #edf1f3;vertical-align:top;overflow-wrap:anywhere;background:transparent}
#fm-audit-v2 .fm-compact-table .fm-event{display:table-row;border:0;border-radius:0;box-shadow:none;background:#fff}#fm-audit-v2 .fm-compact-table .fm-event:hover{background:#f6fafc}#fm-audit-v2 .fm-cell-date{font-variant-numeric:tabular-nums;color:#5d7280}#fm-audit-v2 .fm-cell-user{color:#526b7a}#fm-audit-v2 .fm-cell-record a{color:#006699;font-weight:500}#fm-audit-v2 .fm-record-id{font-size:10px;color:#7a8a94;white-space:nowrap}#fm-audit-v2 .fm-legend{font-weight:400;color:#7b8b94}
#fm-audit-v2 .fm-inline-diff{display:inline;white-space:normal;overflow-wrap:anywhere}#fm-audit-v2 .fm-inline-code{font-size:10px;color:#506c7c;font-weight:600;background:#edf3f6;border-radius:2px;padding:1px 3px}#fm-audit-v2 .fm-old{color:#9e4540}#fm-audit-v2 .fm-new{color:#286b46}#fm-audit-v2 .fm-old mark{background:#f6dedc;color:#913b35;text-decoration:line-through;padding:0}#fm-audit-v2 .fm-new mark{background:#e2f0e5;color:#22623f;padding:0}#fm-audit-v2 .fm-inline-arrow,#fm-audit-v2 .fm-inline-sep{color:#90a2ad}#fm-audit-v2 .fm-inline-sep{padding:0 6px}#fm-audit-v2 .fm-inline-status{font-size:10px;color:#748692}#fm-audit-v2 .fm-inline-status.unknown,#fm-audit-v2 .fm-inline-status.current{color:#8b672e;font-weight:600}#fm-audit-v2 .fm-inline-reason{font-size:10px;color:#71838f}
#fm-audit-v2 .fm-cell-more{padding:3px 2px!important;text-align:center}#fm-audit-v2 .fm-event-toggle{padding:0 5px;min-height:18px;line-height:18px;background:transparent;color:#507589;border:0}#fm-audit-v2 .fm-event-toggle i{display:none}#fm-audit-v2 .fm-event-toggle span{font-size:15px}
#fm-audit-v2 .fm-detail-row[hidden]{display:none!important}#fm-audit-v2 .fm-detail-row td{padding:7px 10px;background:#f8fafb}#fm-audit-v2 .fm-detail-row .fm-event-content{margin:0;padding:0;border:0}#fm-audit-v2 .fm-detail-row .fm-diff{background:transparent}#fm-audit-v2 .fm-note{padding:2px 0}#fm-audit-v2 .fm-footer{margin:8px 0;padding-top:5px}


/* v2.6: grelha tabular por campo alterado. */
#fm-audit-v2 .fm-group-nav span{font-size:10px}
#fm-audit-v2 .fm-compact-table{min-width:900px;table-layout:fixed}
#fm-audit-v2 .fm-col-date{width:14%}
#fm-audit-v2 .fm-col-user{width:18%}
#fm-audit-v2 .fm-col-field{width:24%}
#fm-audit-v2 .fm-col-before{width:19%}
#fm-audit-v2 .fm-col-after{width:19%}
#fm-audit-v2 .fm-col-iface{width:10%}
#fm-audit-v2 .fm-compact-table th{padding:6px 8px;font-size:10px}
#fm-audit-v2 .fm-compact-table td{padding:6px 8px;vertical-align:top}
#fm-audit-v2 .fm-flat-row.is-loading td{color:#6d7f8c}
#fm-audit-v2 .fm-cell-date,#fm-audit-v2 .fm-cell-iface{font-variant-numeric:tabular-nums;color:#5c7280;white-space:nowrap}
#fm-audit-v2 .fm-cell-user{color:#4f6675}
#fm-audit-v2 .fm-cell-before,#fm-audit-v2 .fm-cell-after{white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.45}
#fm-audit-v2 .fm-cell-before{color:#83453f}
#fm-audit-v2 .fm-cell-after{color:#2b6545}
#fm-audit-v2 .fm-cell-before mark{background:#f6dedc;color:#943d37;text-decoration:line-through;padding:0}
#fm-audit-v2 .fm-cell-after mark{background:#e1efe5;color:#246641;padding:0}
#fm-audit-v2 .fm-cell-before,#fm-audit-v2 .fm-cell-after{background:transparent}
#fm-audit-v2 .fm-field-inline{display:flex;flex-wrap:wrap;gap:4px 6px;align-items:baseline;line-height:1.35}
#fm-audit-v2 .fm-field-inline strong{display:inline;color:#304755;font-size:11px;font-weight:600}
#fm-audit-v2 .fm-field-inline .fm-inline-code{font-size:10px;color:#506c7c;font-weight:600;background:#edf3f6;border-radius:2px;padding:1px 4px}
#fm-audit-v2 .fm-inline-occ{font-size:10px;color:#728793}
#fm-audit-v2 .fm-row-note{flex-basis:100%;font-size:10px;color:#7a8c96;line-height:1.4;margin-top:1px}

#fm-audit-v2 .fm-flat-row.is-added .fm-cell-before,#fm-audit-v2 .fm-flat-row.is-removed .fm-cell-after{color:#8c98a0}
@media(max-width:850px){#fm-audit-v2 .fm-compact-table{min-width:760px}#fm-audit-v2 .fm-col-date{width:16%}#fm-audit-v2 .fm-col-user{width:18%}#fm-audit-v2 .fm-col-field{width:24%}#fm-audit-v2 .fm-col-before{width:17%}#fm-audit-v2 .fm-col-after{width:17%}#fm-audit-v2 .fm-col-iface{width:8%}}

/* v2.7: Identificação do exemplar e da autoridade; sem título bibliográfico. */
#fm-audit-v2 .fm-col-date{width:13%}#fm-audit-v2 .fm-col-user{width:16%}#fm-audit-v2 .fm-col-field{width:21%}#fm-audit-v2 .fm-col-before,#fm-audit-v2 .fm-col-after{width:21%}#fm-audit-v2 .fm-col-iface{width:8%}
#fm-audit-v2 .fm-has-object .fm-col-date{width:12%}#fm-audit-v2 .fm-has-object .fm-col-user{width:15%}#fm-audit-v2 .fm-col-object{width:12%}#fm-audit-v2 .fm-has-object .fm-col-field{width:19%}#fm-audit-v2 .fm-has-object .fm-col-before,#fm-audit-v2 .fm-has-object .fm-col-after{width:17%}#fm-audit-v2 .fm-has-object .fm-col-iface{width:8%}
#fm-audit-v2 .fm-cell-object{font-variant-numeric:tabular-nums;color:#38586b}#fm-audit-v2 .fm-barcode{font-weight:600;white-space:nowrap}#fm-audit-v2 .fm-current-barcode{font-size:9px;color:#7a8c96}#fm-audit-v2 .fm-cell-object a{color:#006699}#fm-audit-v2 .fm-compact-table td{padding:4px 7px}


/* v2.7.1: mais respiro lateral */
#fm-audit-v2{padding:0 18px !important}
#fm-audit-v2 .fm-top,
#fm-audit-v2 .fm-tabs,
#fm-audit-v2 .fm-tools,
#fm-audit-v2 .fm-page,
#fm-audit-v2 .fm-footer{padding-left:0;padding-right:0}
#fm-audit-v2 .fm-events{padding:0}
#fm-audit-v2 .fm-group{margin-left:0;margin-right:0}
#fm-audit-v2 .fm-group-toggle{padding-left:12px;padding-right:12px}
#fm-audit-v2 .fm-group-body{padding-left:12px !important;padding-right:12px !important}
#fm-audit-v2 .fm-empty{padding-left:12px;padding-right:12px}
#fm-audit-v2 .fm-table-scroll{margin-left:0;margin-right:0}
#fm-audit-v2 .fm-compact-table th:first-child,
#fm-audit-v2 .fm-compact-table td:first-child{padding-left:10px}
#fm-audit-v2 .fm-compact-table th:last-child,
#fm-audit-v2 .fm-compact-table td:last-child{padding-right:10px}
@media(max-width:850px){#fm-audit-v2{padding:0 12px !important}#fm-audit-v2 .fm-group-toggle{padding-left:10px;padding-right:10px}#fm-audit-v2 .fm-group-body{padding-left:8px !important;padding-right:8px !important}}

/* v2.9.1: alternância por edição, não por subcampo. */
#fm-audit-v2 .fm-compact-table > tbody > tr.fm-flat-row.fm-stripe-light > td{background-color:#fff}
#fm-audit-v2 .fm-compact-table > tbody > tr.fm-flat-row.fm-stripe-blue > td{background-color:#f0f5f8}
#fm-audit-v2 .fm-compact-table > tbody > tr.fm-flat-row:hover > td{background-color:#e6eff5}

/* v2.9: cronologia integrada, filtros e grelha neutra. */
#fm-audit-v2 .fm-tools{gap:6px 8px}
#fm-audit-v2 .fm-search{flex:2 1 240px;min-width:170px}
#fm-audit-v2 .fm-field-filter{flex:1 1 145px;min-width:120px;max-width:230px;height:28px;padding:4px 8px;margin:0;border:1px solid #dfe7ec;border-radius:4px;color:#304755;background:#fff;font-size:11px}
#fm-audit-v2 .fm-tools select{max-width:220px;min-width:100px}
#fm-audit-v2 .fm-filters-secondary{padding-top:2px;gap:6px 14px}
#fm-audit-v2 .fm-filters-secondary input[type=date]{height:28px;padding:3px 6px;border:1px solid #dfe7ec;border-radius:4px;margin:0;background:#fff;color:#405967;font:inherit}
#fm-audit-v2 .fm-reset{padding:3px 8px;color:#006699;font-size:11px}
#fm-audit-v2 .fm-linked-status{font-size:10px;line-height:1.5;color:#607887;margin:0 0 7px}
#fm-audit-v2 .fm-chronology-head{display:flex;align-items:center;justify-content:space-between;padding:8px 12px;background:#f4f8fa;color:#264e66;border-bottom:1px solid #e1e8ed;font-size:12px}
#fm-audit-v2 .fm-chronology-head span{font-size:10px;color:#627986}
#fm-audit-v2 .fm-type-label{color:#006699;font-size:11px;font-weight:500;white-space:nowrap}
#fm-audit-v2 .fm-type-id{display:block;color:#567181;font-size:10px;margin-top:1px;overflow-wrap:anywhere}
#fm-audit-v2 .fm-chronology .fm-col-date{width:13%}#fm-audit-v2 .fm-chronology .fm-col-user{width:13%}#fm-audit-v2 .fm-chronology .fm-col-object{width:13%}#fm-audit-v2 .fm-chronology .fm-col-field{width:19%}#fm-audit-v2 .fm-chronology .fm-col-before,#fm-audit-v2 .fm-chronology .fm-col-after{width:17%}#fm-audit-v2 .fm-chronology .fm-col-iface{width:8%}
#fm-audit-v2 .fm-compact-table td[rowspan]{vertical-align:top}
#fm-audit-v2 .fm-compact-table tr.fm-event-first:not(:first-child) td{border-top:1px solid #dbe5eb}
#fm-audit-v2 .fm-compact-table .fm-row-note,#fm-audit-v2 .fm-compact-table .fm-inline-status{color:#627986}
`;
  function init(){let table=document.querySelector('#logst');if(!table&&linkedBibId()){const main=document.querySelector('main');if(!main)return;const wrapper=document.createElement('div');wrapper.className='page-section';wrapper.innerHTML='<table id="logst"><tbody></tbody></table>';main.append(wrapper);table=wrapper.querySelector('table');}if(!table)return;const style=document.createElement('style');style.id='fm-audit-v2-css';style.textContent=CSS;document.head.append(style);install(table);}
  if(window.jQuery)window.jQuery(()=>setTimeout(init,0));else if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();

