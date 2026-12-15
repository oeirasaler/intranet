/* RBMO | Pendentes 1.0 | IntranetUserJS | Início
   Substituir apenas a personalização anterior dos pendentes. */
;(function () {
  'use strict';
  function iniciar() {
    const p = document.getElementById('area-pending');
    const noticias = document.getElementById('area-news');
    if (!p || !noticias || p.contains(noticias) || document.getElementById('rbmo-cartoes')) return;
    const painel = document.createElement('nav');
    painel.id = 'rbmo-cartoes';
    painel.setAttribute('aria-label', 'Pendentes');
    const ocultar = [];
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
        ocultar.push(u);
      }
    }
    const css = document.createElement('style');
    css.textContent = `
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
    noticias.before(p);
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
