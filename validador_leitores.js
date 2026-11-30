/**
 * RBMO | VALIDADOR DE INSCRIÇÕES v1.0
 * Koha 24.05 | Backoffice (IntranetUserJS)
 *
 * Instalação: colar este ficheiro na preferência de sistema IntranetUserJS.
 * É executado apenas em /cgi-bin/koha/members/memberentry.pl.
 *
 * IMPORTANTE:
 * - Validação facultativa: NÃO interceta nem substitui o botão Guardar.
 * - Não grava, não altera campos, não envia pedidos de rede nem guarda dados.
 * - Possíveis duplicados continuam sob controlo nativo do Koha.
 * - As regras definitivas continuam a ser as configuradas no servidor Koha.
 */
(function () {
  'use strict';

  const NAMESPACE = '__RBMO_VALIDADOR_INSCRICOES_V1__';
  if (window[NAMESPACE]) return;
  if (!/^\/cgi-bin\/koha\/members\/memberentry\.pl$/.test(window.location.pathname)) return;
  window[NAMESPACE] = true;

  const CONFIG = Object.freeze({
    alertaSemContactos: true,
    verificarCodigoPostalPT: true,
    verificarResponsavelCrianca: true,
    idadeARever: 110,
    telefoneMinDigitos: 7,
    telefoneMaxDigitos: 15
  });

  const LABELS = Object.freeze({
    surname: 'Apelido', firstname: 'Nome próprio', cardnumber: 'Número de cartão',
    dateofbirth: 'Data de nascimento', dateenrolled: 'Data de inscrição',
    dateexpiry: 'Data de validade', branchcode: 'Biblioteca de inscrição',
    categorycode: 'Categoria de leitor', email: 'Email principal',
    emailpro: 'Email secundário', B_email: 'Email alternativo',
    phone: 'Telefone', phonepro: 'Telefone profissional', mobile: 'Telemóvel',
    SMSnumber: 'Número SMS', zipcode: 'Código postal', B_zipcode: 'Código postal alternativo',
    country: 'País', B_country: 'País alternativo', userid: 'Identificador de acesso'
  });

  const SEVERITY = Object.freeze({ erro: 0, aviso: 1 });
  let panel = null;
  let resultList = null;
  let summary = null;
  let staleNote = null;
  let lastFocused = null;

  function whenReady(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn, { once: true });
    else fn();
  }

  function inputOf(form, name) {
    if (!form) return null;
    return Array.from(form.querySelectorAll('input[name], select[name], textarea[name]'))
      .find(el => el.name === name && el.type !== 'hidden' && !el.disabled &&
        !el.closest('#guarantor_template')) || null;
  }

  function valueOf(form, name) {
    const el = inputOf(form, name);
    return el ? String(el.value || '').trim() : '';
  }

  function addIssue(items, type, field, title, detail, section) {
    items.push({ type, field, title, detail, section });
  }

  function parseDate(value) {
    const raw = String(value || '').trim();
    if (!raw) return null;
    let y, m, d;
    let match = raw.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
    if (match) {
      y = Number(match[1]); m = Number(match[2]); d = Number(match[3]);
    } else {
      match = raw.match(/^(\d{1,2})[/.](\d{1,2})[/.](\d{4})$/);
      if (!match) return { valid: false, value: raw };
      const us = window.dateformat_pref === 'us';
      d = Number(us ? match[2] : match[1]);
      m = Number(us ? match[1] : match[2]);
      y = Number(match[3]);
    }
    const parsed = new Date(y, m - 1, d);
    if (!Number.isFinite(parsed.getTime()) || parsed.getFullYear() !== y ||
        parsed.getMonth() !== m - 1 || parsed.getDate() !== d || y < 1) {
      return { valid: false, value: raw };
    }
    return { valid: true, date: parsed };
  }

  function dateOnly(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  function yearsBetween(a, b) {
    let n = b.getFullYear() - a.getFullYear();
    if (b.getMonth() < a.getMonth() ||
        (b.getMonth() === a.getMonth() && b.getDate() < a.getDate())) n--;
    return n;
  }

  function isPortugueseCountry(form, name) {
    const raw = valueOf(form, name).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    // Se o país não estiver indicado, apresenta-se um aviso, nunca um bloqueio.
    return !raw || raw === 'pt' || raw === 'prt' || raw === 'portugal';
  }

  function validate(form) {
    const issues = [];
    const mandatoryInput = document.querySelector('#entryform input[name="BorrowerMandatoryField"]');
    const mandatory = mandatoryInput ? mandatoryInput.value.split('|').map(s => s.trim()).filter(Boolean) : [];
    const today = dateOnly(new Date());

    // 1. Completude de campos explicitamente obrigatórios no Koha.
    mandatory.forEach(name => {
      const el = inputOf(form, name);
      if (el && !String(el.value || '').trim()) {
        addIssue(issues, 'erro', name, (LABELS[name] || name) + ' por preencher',
          'Campo configurado como obrigatório no Koha. É necessário preenchê-lo antes de guardar.', 'Campos obrigatórios');
      }
    });

    // 2. Datas. Respeita dateformat_pref (ISO, formato português ou norte-americano).
    const fields = ['dateofbirth', 'dateenrolled', 'dateexpiry'];
    const dates = {};
    fields.forEach(name => {
      const el = inputOf(form, name);
      if (!el || !el.value.trim()) return;
      dates[name] = parseDate(el.value);
      if (dates[name] && !dates[name].valid) {
        addIssue(issues, 'erro', name, (LABELS[name] || name) + ' inválida',
          'Confirme o dia, o mês, o ano e o formato de data definido no Koha.', 'Datas');
      }
    });

    if (dates.dateofbirth && dates.dateofbirth.valid) {
      const birth = dates.dateofbirth.date;
      if (birth > today) {
        addIssue(issues, 'erro', 'dateofbirth', 'Nascimento posterior à data atual',
          'A data de nascimento não pode estar no futuro.', 'Datas');
      } else if (yearsBetween(birth, today) > CONFIG.idadeARever) {
        addIssue(issues, 'aviso', 'dateofbirth', 'Idade invulgar',
          'A idade calculada é superior a ' + CONFIG.idadeARever + ' anos. Confirme a data com o documento de referência.', 'Datas');
      }
    }
    if (dates.dateenrolled && dates.dateenrolled.valid && dates.dateenrolled.date > today) {
      addIssue(issues, 'aviso', 'dateenrolled', 'Inscrição com data futura',
        'Confirme se a data de inscrição futura é intencional.', 'Datas');
    }
    if (dates.dateexpiry && dates.dateexpiry.valid && dates.dateexpiry.date < today) {
      addIssue(issues, 'aviso', 'dateexpiry', 'Inscrição com validade ultrapassada',
        'A validade terminou. Confirme se a conta deve ser renovada.', 'Datas');
    }
    if (dates.dateenrolled && dates.dateexpiry && dates.dateenrolled.valid && dates.dateexpiry.valid &&
        dates.dateexpiry.date < dates.dateenrolled.date) {
      addIssue(issues, 'erro', 'dateexpiry', 'Validade anterior à inscrição',
        'A data de fim de validade é anterior à data de inscrição.', 'Datas');
    }
    if (dates.dateofbirth && dates.dateenrolled && dates.dateofbirth.valid && dates.dateenrolled.valid &&
        dates.dateofbirth.date > dates.dateenrolled.date) {
      addIssue(issues, 'erro', 'dateenrolled', 'Inscrição anterior ao nascimento',
        'Confirme a data de inscrição e a data de nascimento.', 'Datas');
    }

    // 3. Emails preenchidos. A validação definitiva de email é também nativa do Koha.
    const emailNames = ['email', 'emailpro', 'B_email'];
    const emails = {};
    emailNames.forEach(name => {
      const el = inputOf(form, name);
      if (!el || !el.value.trim()) return;
      const val = el.value.trim();
      emails[name] = val.toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
        addIssue(issues, 'erro', name, 'Formato de email a verificar',
          'O endereço de email parece incompleto ou apresenta um formato incorreto.', 'Contactos');
      }
    });
    if (emails.email && emails.emailpro && emails.email === emails.emailpro) {
      addIssue(issues, 'aviso', 'emailpro', 'Emails principal e secundário iguais',
        'Confirme se a repetição do mesmo endereço é intencional.', 'Contactos');
    }

    // 4. Telefones: análise de plausibilidade, sem impor que todos sejam portugueses.
    const phoneNames = ['phone', 'phonepro', 'mobile', 'SMSnumber'];
    phoneNames.forEach(name => {
      const el = inputOf(form, name);
      if (!el || !el.value.trim()) return;
      const phone = el.value.trim();
      const digits = phone.replace(/\D/g, '');
      if (/[a-z]/i.test(phone) || digits.length < CONFIG.telefoneMinDigitos ||
          digits.length > CONFIG.telefoneMaxDigitos || !/^[+\d().\s-]+$/.test(phone)) {
        addIssue(issues, 'aviso', name, (LABELS[name] || name) + ' a confirmar',
          'Verifique o número e, quando aplicável, o indicativo internacional.', 'Contactos');
      } else if (/^(?:\+351|00351)/.test(phone.replace(/[\s().-]/g, '')) && digits.length !== 12 && digits.length !== 14) {
        // +351 + 9 dígitos = 12; 00351 + 9 dígitos = 14.
        addIssue(issues, 'aviso', name, 'Número português de comprimento invulgar',
          'Após o indicativo +351, são esperados normalmente nove algarismos.', 'Contactos');
      }
    });
    if (CONFIG.alertaSemContactos) {
      const existingContactFields = ['email', 'emailpro', 'B_email', 'phone', 'phonepro', 'mobile']
        .filter(name => !!inputOf(form, name));
      if (existingContactFields.length && existingContactFields.every(name => !valueOf(form, name))) {
        addIssue(issues, 'aviso', existingContactFields[0], 'Sem contactos registados',
          'Não existe qualquer email ou telefone nos campos disponíveis neste formulário. Confirme se é intencional.', 'Contactos');
      }
    }

    // 5. Código postal: apenas com país português ou país não indicado.
    if (CONFIG.verificarCodigoPostalPT) {
      [['zipcode', 'country'], ['B_zipcode', 'B_country']].forEach(([name, country]) => {
        const el = inputOf(form, name);
        if (!el || !el.value.trim() || !isPortugueseCountry(form, country)) return;
        if (!/^\d{4}-\d{3}$/.test(el.value.trim())) {
          addIssue(issues, 'aviso', name, 'Código postal português a confirmar',
            'O formato habitual em Portugal é 0000-000. Se a morada for estrangeira, indique o país correspondente.', 'Morada');
        }
      });
    }

    // 6. Número de cartão: só assinala espaços acidentais (não inventa regras).
    const card = inputOf(form, 'cardnumber');
    if (card && card.value && card.value !== card.value.trim()) {
      addIssue(issues, 'aviso', 'cardnumber', 'Espaços no número de cartão',
        'Existem espaços antes ou depois do número de cartão. Confirme o valor.', 'Identificação');
    }

    // 7. Responsável: aviso prudente para categoria do tipo C (criança).
    if (CONFIG.verificarResponsavelCrianca) {
      const category = inputOf(form, 'categorycode');
      const selected = category && category.tagName === 'SELECT' ? category.options[category.selectedIndex] : null;
      const child = selected && String(selected.getAttribute('data-typename') || '').toUpperCase() === 'C';
      if (child) {
        const guarantors = Array.from(form.querySelectorAll('.new_guarantor_id'))
          .filter(el => !el.closest('#guarantor_template') && String(el.value || '').trim());
        const nonPatron = !!valueOf(form, 'contactname');
        if (!guarantors.length && !nonPatron) {
          addIssue(issues, 'aviso', 'categorycode', 'Responsável por menor a confirmar',
            'A categoria selecionada é do tipo Criança e não foi identificado um responsável nos campos analisados. Verifique o vínculo no Koha.', 'Categoria');
        }
      }
    }

    issues.sort((a, b) => SEVERITY[a.type] - SEVERITY[b.type]);
    return issues;
  }

  function visible(el) {
    return !!(el && el.getClientRects().length && window.getComputedStyle(el).visibility !== 'hidden');
  }

  function activeForm() {
    const quick = document.getElementById('quick_add_form');
    return visible(quick) ? quick : document.getElementById('entryform');
  }

  function el(tag, className, txt) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (typeof txt === 'string') node.textContent = txt;
    return node;
  }

  function installStyles() {
    if (document.getElementById('rbmo-pv-style')) return;
    const style = document.createElement('style');
    style.id = 'rbmo-pv-style';
    style.textContent = `
      .rbmo-pv-launch{margin-left:7px!important;display:inline-flex;align-items:center;gap:6px;font-weight:600;}
      .rbmo-pv-launch:focus-visible,.rbmo-pv-panel button:focus-visible{outline:3px solid #5b98d0;outline-offset:2px;}
      #rbmo-pv-panel{position:fixed!important;inset:0 0 0 auto!important;z-index:10550!important;
        width:min(470px,100vw)!important;height:100dvh!important;max-height:100dvh!important;
        background:#fff!important;box-shadow:-5px 0 30px rgba(12,37,63,.18)!important;
        font-family:inherit!important;color:#253243!important;display:flex!important;flex-direction:column!important;
        border-left:1px solid #dbe2e9!important;}
      #rbmo-pv-panel[hidden]{display:none!important;}
      #rbmo-pv-panel *{box-sizing:border-box;}
      #rbmo-pv-panel .rbmo-pv-head{padding:22px 23px 14px;border-bottom:1px solid #dbe2e9;}
      #rbmo-pv-panel .rbmo-pv-top{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;}
      #rbmo-pv-panel .rbmo-pv-kicker{font-size:11px;color:#52708b;text-transform:uppercase;letter-spacing:.08em;font-weight:700;}
      #rbmo-pv-panel h2{font-size:20px;line-height:1.2;margin:5px 0 3px;color:#153c60;font-weight:700;}
      #rbmo-pv-panel .rbmo-pv-description{font-size:13px;color:#526577;line-height:1.5;margin:3px 0;}
      #rbmo-pv-panel .rbmo-pv-close{background:transparent;border:1px solid #dbe2e9;border-radius:7px;
        min-width:34px;height:34px;font-size:22px;color:#40556b;cursor:pointer;}
      #rbmo-pv-panel .rbmo-pv-status{margin-top:15px;display:flex;gap:8px;flex-wrap:wrap;}
      #rbmo-pv-panel .rbmo-pv-chip{border-radius:7px;padding:6px 9px;font-size:12px;font-weight:650;}
      #rbmo-pv-panel .rbmo-pv-chip-error{background:#fff1ef;color:#a13225;}
      #rbmo-pv-panel .rbmo-pv-chip-warning{background:#fff6e8;color:#8b5a11;}
      #rbmo-pv-panel .rbmo-pv-chip-ok{background:#edf7f1;color:#236244;}
      #rbmo-pv-panel .rbmo-pv-stale{margin:12px 0 0;color:#81540e;font-size:12px;line-height:1.4;}
      #rbmo-pv-panel .rbmo-pv-scroll{overflow-y:auto;flex:1;overscroll-behavior:contain;padding:16px 22px 30px;}
      #rbmo-pv-panel .rbmo-pv-issue{padding:14px 0;border-bottom:1px solid #ecf0f4;}
      #rbmo-pv-panel .rbmo-pv-issue-header{display:flex;align-items:center;gap:9px;}
      #rbmo-pv-panel .rbmo-pv-dot{height:9px;width:9px;flex:0 0 9px;border-radius:50%;background:#bd473b;}
      #rbmo-pv-panel .rbmo-pv-dot-warning{background:#c28a2d;}
      #rbmo-pv-panel .rbmo-pv-issue h3{font-size:14px;font-weight:700;color:#27394b;line-height:1.35;margin:0;}
      #rbmo-pv-panel .rbmo-pv-issue p{font-size:13px;color:#526577;line-height:1.55;margin:7px 0 8px 18px;}
      #rbmo-pv-panel .rbmo-pv-section{font-size:11px;letter-spacing:.04em;text-transform:uppercase;color:#7c8b98;margin-left:18px;}
      #rbmo-pv-panel .rbmo-pv-jump{border:0;background:transparent;color:#17639b;font-size:12px;
        padding:3px 0;margin:7px 0 0 18px;font-weight:700;text-decoration:underline;cursor:pointer;}
      #rbmo-pv-panel .rbmo-pv-success{padding:18px 14px;border:1px solid #c7e4d4;background:#f3faf6;
        color:#266248;border-radius:9px;font-size:14px;line-height:1.5;}
      #rbmo-pv-panel .rbmo-pv-hint{font-size:12px;color:#637586;line-height:1.55;margin-top:20px;
        padding:13px;border-radius:8px;background:#f4f7fa;}
      #rbmo-pv-panel .rbmo-pv-foot{padding:14px 22px;display:flex;justify-content:space-between;
        align-items:center;gap:12px;border-top:1px solid #dbe2e9;background:white;}
      #rbmo-pv-panel .rbmo-pv-foot button{padding:8px 12px;border-radius:7px;font-weight:600;cursor:pointer;}
      #rbmo-pv-panel .rbmo-pv-recheck{background:#1a567d;color:#fff;border:1px solid #1a567d;}
      #rbmo-pv-panel .rbmo-pv-dismiss{background:#fff;color:#3a5165;border:1px solid #cbd6e1;}
      .rbmo-pv-target{outline:3px solid #4d94cb!important;outline-offset:3px!important;}
      @media(max-width:540px){#rbmo-pv-panel .rbmo-pv-head{padding:17px;}#rbmo-pv-panel .rbmo-pv-scroll{padding:12px 17px;}}
    `;
    document.head.appendChild(style);
  }

  function closePanel() {
    if (!panel) return;
    panel.hidden = true;
    if (lastFocused && document.contains(lastFocused) && visible(lastFocused)) lastFocused.focus();
  }

  function goToField(fieldName) {
    const field = inputOf(activeForm(), fieldName);
    if (!field) return;
    const fieldset = field.closest('fieldset.rows');
    if (fieldset) {
      const collapsed = fieldset.querySelector('legend.collapsed');
      if (collapsed) collapsed.click();
    }
    closePanel();
    field.scrollIntoView({ behavior: 'smooth', block: 'center' });
    try { field.focus({ preventScroll: true }); } catch (_) { field.focus(); }
    field.classList.add('rbmo-pv-target');
    window.setTimeout(() => field.classList.remove('rbmo-pv-target'), 2600);
  }

  function makePanel() {
    if (panel) return;
    panel = el('aside');
    panel.id = 'rbmo-pv-panel';
    panel.hidden = true;
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'false');
    panel.setAttribute('aria-labelledby', 'rbmo-pv-title');

    const head = el('div', 'rbmo-pv-head');
    const top = el('div', 'rbmo-pv-top');
    const headings = el('div');
    headings.appendChild(el('div', 'rbmo-pv-kicker', 'RBMO · Qualidade de dados'));
    const title = el('h2', null, 'Validador de inscrições');
    title.id = 'rbmo-pv-title';
    headings.appendChild(title);
    headings.appendChild(el('p', 'rbmo-pv-description', 'Verificação preventiva dos dados do leitor.'));
    top.appendChild(headings);
    const close = el('button', 'rbmo-pv-close', '×');
    close.type = 'button';
    close.setAttribute('aria-label', 'Fechar painel');
    close.addEventListener('click', closePanel);
    top.appendChild(close);
    head.appendChild(top);
    summary = el('div', 'rbmo-pv-status');
    summary.setAttribute('aria-live', 'polite');
    head.appendChild(summary);
    staleNote = el('p', 'rbmo-pv-stale', 'Os dados foram alterados. Volte a validar para atualizar o resultado.');
    staleNote.hidden = true;
    head.appendChild(staleNote);

    resultList = el('div', 'rbmo-pv-scroll');
    const foot = el('div', 'rbmo-pv-foot');
    const dismiss = el('button', 'rbmo-pv-dismiss', 'Fechar');
    dismiss.type = 'button';
    dismiss.addEventListener('click', closePanel);
    const recheck = el('button', 'rbmo-pv-recheck', 'Revalidar');
    recheck.type = 'button';
    recheck.addEventListener('click', runValidation);
    foot.append(dismiss, recheck);
    panel.append(head, resultList, foot);
    document.body.appendChild(panel);
  }

  function render(items, form) {
    resultList.replaceChildren();
    summary.replaceChildren();
    const errors = items.filter(i => i.type === 'erro').length;
    const warnings = items.filter(i => i.type === 'aviso').length;
    if (errors) summary.appendChild(el('span', 'rbmo-pv-chip rbmo-pv-chip-error', errors + ' erro(s)'));
    if (warnings) summary.appendChild(el('span', 'rbmo-pv-chip rbmo-pv-chip-warning', warnings + ' aviso(s)'));
    if (!items.length) {
      summary.appendChild(el('span', 'rbmo-pv-chip rbmo-pv-chip-ok', 'Sem anomalias detetadas'));
      resultList.appendChild(el('div', 'rbmo-pv-success',
        'Não foram identificados problemas nas regras analisadas. A validação nativa do Koha continua a aplicar-se ao guardar.'));
    }
    const fragment = document.createDocumentFragment();
    items.forEach(issue => {
      const block = el('section', 'rbmo-pv-issue');
      const header = el('div', 'rbmo-pv-issue-header');
      header.appendChild(el('span', 'rbmo-pv-dot' + (issue.type === 'aviso' ? ' rbmo-pv-dot-warning' : '')));
      header.appendChild(el('h3', null, issue.title));
      block.appendChild(header);
      block.appendChild(el('p', null, issue.detail));
      block.appendChild(el('div', 'rbmo-pv-section', issue.section));
      if (inputOf(form, issue.field)) {
        const jump = el('button', 'rbmo-pv-jump', 'Localizar campo');
        jump.type = 'button';
        jump.addEventListener('click', () => goToField(issue.field));
        block.appendChild(jump);
      }
      fragment.appendChild(block);
    });
    resultList.appendChild(fragment);
    const isCreate = document.querySelector('#entryform input[name="op"]')?.value === 'cud-insert';
    resultList.appendChild(el('p', 'rbmo-pv-hint',
      (isCreate ? 'Possíveis leitores duplicados: o Koha faz a verificação nativa ao guardar, de acordo com a preferência PatronDuplicateMatchingAddFields. ' : '') +
      'Este painel é apenas informativo: não modifica campos nem impede a gravação. As regras de validação e permissões do Koha mantêm-se em vigor.'));
    staleNote.hidden = true;
  }

  function runValidation() {
    makePanel();
    const form = activeForm();
    if (!form) return;
    const issues = validate(form);
    render(issues, form);
    lastFocused = document.activeElement;
    panel.hidden = false;
    resultList.scrollTop = 0;
    const close = panel.querySelector('.rbmo-pv-close');
    close.focus();
  }

  function init() {
    const form = document.getElementById('entryform');
    const standardSave = document.getElementById('saverecord');
    if (!form || !standardSave) return;
    installStyles();

    const launchers = [];
    function addLauncher(save) {
      if (!save) return;
      const btn = el('button', 'btn btn-default rbmo-pv-launch', '✓ Validar');
      btn.type = 'button';
      btn.setAttribute('aria-label', 'Validar dados do leitor sem guardar');
      btn.addEventListener('click', runValidation);
      save.insertAdjacentElement('afterend', btn);
      launchers.push({ save, btn });
    }

    addLauncher(standardSave);
    addLauncher(document.getElementById('save_quick_add'));

    function syncLaunchers() {
      launchers.forEach(({save, btn}) => { btn.style.display = visible(save) ? 'inline-flex' : 'none'; });
    }
    syncLaunchers();
    launchers.forEach(({save}) => {
      new MutationObserver(syncLaunchers).observe(save, { attributes: true, attributeFilter: ['class', 'style', 'hidden'] });
    });
    Array.from(document.querySelectorAll('.toggle_quick_add')).forEach(link => {
      link.addEventListener('click', () => window.setTimeout(syncLaunchers, 0));
    });
    window.addEventListener('load', syncLaunchers, { once: true });

    [form, document.getElementById('quick_add_form')].filter(Boolean).forEach(f => {
      function invalidate() {
        if (panel && !panel.hidden && staleNote) staleNote.hidden = false;
      }
      f.addEventListener('input', invalidate);
      f.addEventListener('change', invalidate);
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && panel && !panel.hidden) closePanel();
    });
  }

  whenReady(init);
})();
