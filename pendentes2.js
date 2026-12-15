/* RBMO | Pendentes 1.1 | IntranetUserJS | Início
   Substituir apenas a personalização anterior dos pendentes. */
;(function () {
  'use strict';
  function iniciar() {
    const p = document.getElementById('area-pending');
    const noticias = document.getElementById('area-news');
    if (!p || !noticias || p.contains(noticias) || document.getElementById('rbmo-notificacoes')) return;
    const painel = document.createElement('nav');
    painel.id = 'rbmo-cartoes';
    painel.setAttribute('aria-label', 'Pendentes');
    const ocultar = [], resumo = [];
    const texto = el => el.textContent.replace(/\s+/g,' ').trim();
    const numero = el => texto(el).match(/(\d+)$/)?.[1];
    function cartao(link, titulo, detalhe, valor, icone) {
      const a = link.cloneNode(false);
      a.removeAttribute('id');
      a.removeAttribute('style');
      a.className = 'rbmo-aviso';
      const i = document.createElement('i');
      i.className = 'fa fa-' + icone;
      i.setAttribute('aria-hidden','true');
      const legenda = document.createElement('span');
      legenda.textContent = titulo;
      const sub = document.createElement('small');
      sub.textContent = detalhe;
      legenda.append(sub);
      const n = document.createElement('strong');
      n.textContent = valor;
      a.setAttribute('aria-label', titulo + ', ' + detalhe + ', ' + valor);
      a.append(i, legenda, n);
      painel.append(a);
    }
    const s = p.querySelector('#suggestions_pending') ||
      p.querySelector('a[href*="suggestion.pl"]')?.closest('.pending-info');
    if (s) {
      const itens = Array.from(s.querySelectorAll('a[href]'), link => {
        const rede = link.matches('#all_pendingsuggestions') ||
          link.querySelector('#all_pendingsuggestions') || link.href.includes('__ANY__');
        const local = link.matches('#pendingsuggestions') ||
          link.querySelector('#pendingsuggestions') || link.href.includes('branchcode=');
        const nome = texto(link).replace(/\s*:?\s*\d+$/, '').trim();
        return {link, rede: Boolean(rede), local, nome, valor: numero(link)};
      });
      // Se o formato mudar, conservar a linha original completa.
      if (itens.length && itens.length <= 2 &&
          new Set(itens.map(x => x.rede)).size === itens.length &&
          itens.every(x => x.valor && (x.rede || (x.local && x.nome)))) {
        itens.sort((a,b) => Number(a.rede)-Number(b.rede)).forEach(x =>
          cartao(x.link, x.rede ? 'Sugestões de toda a rede' : 'Sugestões da biblioteca',
            x.rede ? 'Todas as bibliotecas' : x.nome, x.valor,
            x.rede ? 'globe' : 'comment-o'));
        const total = itens.find(x => x.rede) || itens[0];
        resumo.push(total.valor + (Number(total.valor) === 1 ? ' sugestão' : ' sugestões') +
          (total.rede ? ' na rede' : ' na biblioteca'));
        ocultar.push(s);
      }
    }
    const u = p.querySelector('#patron_updates_pending') ||
      p.querySelector('a[href*="members-update.pl"]')?.closest('.pending-info');
    if (u && u.querySelectorAll('a[href]').length === 1) {
      const valor = numero(u.querySelector('.pending-number-link') || u);
      if (valor) {
        cartao(u.querySelector('a[href]'), 'Alterações de leitores',
          'A aguardar aprovação', valor, 'users');
        resumo.push(valor + (Number(valor) === 1 ? ' pedido' : ' pedidos') + ' de alteração');
        ocultar.push(u);
      }
    }
    const css = document.createElement('style');
    css.textContent = `
      #rbmo-notificacoes {display:block;background:white;margin:0 0 16px;padding:0;border:none;width:100%;clear:both}
      #rbmo-notificacoes > summary {display:flex;align-items:center;gap:12px 37px;
        min-height:64px;box-sizing:border-box;padding:10px 12px 2px 4px;list-style:none;
        border-bottom:1px solid #bfc2c5;cursor:pointer;font:400 18px/1.35 Arial,sans-serif;
        color:#61666b;background:white;text-align:left;flex-wrap:wrap}
      #rbmo-notificacoes > summary::-webkit-details-marker {display:none}
      #rbmo-notificacoes > summary::before,#rbmo-notificacoes > summary::after {display:none}
      #rbmo-notificacoes > summary:focus-visible {outline:2px solid #1268a7;outline-offset:2px}
      #rbmo-notificacoes summary b {display:flex;align-items:center;gap:15px;color:#141619;font-size:20px;font-weight:700}
      #rbmo-notificacoes svg {width:27px;height:29px;color:#393939}
      #rbmo-notificacoes .rbmo-acao {display:flex;align-items:center;gap:24px;margin-left:auto;color:#0965ab;white-space:nowrap}
      #rbmo-notificacoes .rbmo-acao::after {content:"";width:9px;height:9px;border:solid #444;border-width:0 2.5px 2.5px 0;transform:translateY(-2px) rotate(45deg)}
      #rbmo-notificacoes[open] .rbmo-acao::after {transform:translateY(3px) rotate(225deg)}
      #rbmo-notificacoes summary:hover .rbmo-acao {text-decoration:underline}
      #rbmo-notificacoes > #area-pending.rbmo-topo {padding-top:14px}
      @media(max-width:850px){
        #rbmo-notificacoes > summary {gap:8px 18px;font-size:15px;padding:10px 6px}
        #rbmo-notificacoes summary b {font-size:17px;gap:7px}
        #rbmo-notificacoes .rbmo-acao {gap:10px}
        #rbmo-notificacoes .rbmo-total {order:3;flex:1 0 45%}
      }
      @media(max-width:460px){
        #rbmo-notificacoes .rbmo-total {flex-basis:100%}
      }
      #area-pending.rbmo-topo {margin:0 0 16px;padding:0;background:transparent;
        border:0;box-shadow:none;width:100%;box-sizing:border-box;clear:both}
      #area-pending.rbmo-topo .rbmo-original {display:none!important}
      #rbmo-cartoes {display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,285px),1fr));
        gap:12px;margin:0 0 12px}
      #rbmo-cartoes a.rbmo-aviso {display:grid;grid-template-columns:auto minmax(0,1fr) auto;
        align-items:center;gap:14px;padding:14px 18px;min-height:76px;box-sizing:border-box;
        border:1px solid #d5dee6;border-radius:7px;background:white;color:#1c3043;
        font-size:15px;line-height:1.35;font-weight:600;text-decoration:none}
      #rbmo-cartoes .rbmo-aviso i {color:#517fa6;font-size:23px}
      #rbmo-cartoes .rbmo-aviso small {display:block;color:#526477;font-size:13px;
        margin-top:3px;font-weight:400;overflow-wrap:anywhere}
      #rbmo-cartoes .rbmo-aviso strong {font-size:29px;color:#123963;font-variant-numeric:tabular-nums}
      #rbmo-cartoes a.rbmo-aviso:hover {background:#f4f9fd;border-color:#739abc}
      #rbmo-cartoes a.rbmo-aviso:focus-visible {outline:3px solid #236ba5;outline-offset:2px}
    `;
    if (!painel.childElementCount && !texto(p)) return;
    document.head.append(css);
    const caixa = document.createElement('details');
    caixa.id = 'rbmo-notificacoes';
    const barra = document.createElement('summary');
    barra.innerHTML = '<b><svg aria-hidden="true" viewBox="0 0 24 26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 4a2 2 0 0 1 4 0c4 1 5 4 5 8v3l3 5H2l3-5v-3c0-4 1-7 5-8ZM9 22a3.3 3.3 0 0 0 6 0"/></svg>Notificações</b>';
    if (p.querySelectorAll('.pending-info').length > ocultar.length)
      resumo.push(resumo.length ? 'Outros avisos' : 'Avisos pendentes');
    resumo.forEach(t => {
      const item = document.createElement('span');
      item.className = 'rbmo-total';
      item.textContent = t;
      barra.append(item);
    });
    const acao = document.createElement('span');
    acao.className = 'rbmo-acao';
    acao.textContent = 'Ver detalhes';
    caixa.addEventListener('toggle', () => {
      acao.textContent = caixa.open ? 'Ocultar detalhes' : 'Ver detalhes';
    });
    barra.append(acao);
    caixa.append(barra);
    noticias.before(caixa);
    caixa.append(p);
    p.classList.add('rbmo-topo');
    if (painel.childElementCount) {
      p.prepend(painel);
      ocultar.forEach(el => el.classList.add('rbmo-original'));
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar, {once:true});
  else iniciar();
})();
/* RBMO | Pendentes | Fim */
