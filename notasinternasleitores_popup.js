/*
 * RBMO | POP-UP AUTOMÁTICO DE NOTAS E MENSAGENS DO LEITOR | v1.1
 * Koha 24.05 | IntranetUserJS
 *
 * Substituir TODO o bloco da versão 1.0 por este código.
 * Não adicionar em duplicado. Não incluir etiquetas <script>.
 *
 * Corrigido: já não depende do número interno do leitor no URL/formulário.
 * O pop-up abre a cada nova entrada na ficha/empréstimos quando há notas.
 * Lê apenas mensagens já apresentadas pelo Koha; não altera dados.
 */
(function () {
    'use strict';

    const PREFIXO = 'rbmo-notas-v11';
    const CAMINHO = window.location.pathname;
    if (!/\/cgi-bin\/koha\/(?:circ\/circulation|members\/moremember)\.pl$/.test(CAMINHO)) return;
    if (window.__RBMO_NOTAS_LEITOR_V11__) return;
    window.__RBMO_NOTAS_LEITOR_V11__ = true;

    let iniciou = false;
    let observador = null;
    let espera = null;
    let temporizador = null;

    function texto(el) {
        if (!el) return '';
        const copia = el.cloneNode(true);
        copia.querySelectorAll('br').forEach(function (br) {
            br.replaceWith(document.createTextNode('\n'));
        });
        return (copia.textContent || '')
            .replace(/\u00a0/g, ' ')
            .replace(/\r/g, '')
            .replace(/^[ \t]+|[ \t]+$/gm, '')
            .trim();
    }

    function notaFicha(id) {
        const el = document.getElementById(id);
        if (!el) return '';
        const copia = el.cloneNode(true);
        copia.querySelectorAll('.label').forEach(function (rotulo) { rotulo.remove(); });
        return texto(copia);
    }

    function recolher() {
        const notas = [];

        const notaCirculacao = document.querySelector('#circnotes li .circ-hlt');
        const circulacao = notaCirculacao ? texto(notaCirculacao) : notaFicha('patron-borrowernotes');
        if (circulacao) {
            notas.push({ tipo: 'circulacao', texto: circulacao, meta: '' });
        }

        // Estrutura original do Koha 24.05: #messages > ul > li > span > em
        document.querySelectorAll('#messages > ul > li').forEach(function (li) {
            const span = li.querySelector(':scope > span');
            if (!span) return;
            const em = span.querySelector('em');
            if (!em) return;

            const mensagem = texto(em).replace(/^["“]\s*/, '').replace(/\s*["”]$/, '').trim();
            if (!mensagem) return;

            // Data, biblioteca e autor da mensagem, sem links de editar/apagar.
            const cabecalho = span.cloneNode(true);
            cabecalho.querySelectorAll('em').forEach(function (elemento) { elemento.remove(); });
            const meta = texto(cabecalho).replace(/\s+/g, ' ').trim();
            notas.push({
                tipo: span.classList.contains('circ-hlt') ? 'interna' : 'leitor',
                texto: mensagem,
                meta: meta
            });
        });

        const notaOpac = notaFicha('patron-opacnote');
        if (notaOpac) {
            notas.push({ tipo: 'opac', texto: notaOpac, meta: '' });
        }
        return notas;
    }

    function elemento(tag, classe, conteudo) {
        const el = document.createElement(tag);
        if (classe) el.className = classe;
        if (conteudo !== undefined) el.textContent = conteudo;
        return el;
    }

    function estilos() {
        if (document.getElementById(PREFIXO + '-css')) return;
        const css = elemento('style');
        css.id = PREFIXO + '-css';
        css.textContent = `
            #${PREFIXO}-botao { margin-left: 8px; font-size: 13px; }
            #${PREFIXO}-fundo {
                position: fixed; inset: 0; z-index: 2147483000;
                background: rgba(17, 31, 49, .62);
                display: flex; align-items: center; justify-content: center;
                padding: 20px; box-sizing: border-box;
            }
            #${PREFIXO}-painel {
                background: #fff; color: #1c2b40; width: min(720px, 100%);
                max-height: 90vh; display: flex; flex-direction: column;
                border-radius: 10px; overflow: hidden;
                box-shadow: 0 18px 64px rgba(0,0,0,.28);
                font-family: inherit;
            }
            #${PREFIXO}-cabecalho { padding: 21px 26px 16px; border-bottom: 1px solid #e1e7ed; }
            #${PREFIXO}-cabecalho h2 { font-size: 22px; font-weight: 700; margin: 0 0 6px; }
            #${PREFIXO}-cabecalho p { font-size: 13px; color: #536477; margin: 0; }
            #${PREFIXO}-corpo { padding: 20px 26px 8px; overflow-y: auto; }
            #${PREFIXO}-corpo h3 { font-size: 15px; font-weight: 700; margin: 0 0 10px; color: #243d5a; }
            #${PREFIXO}-corpo section { margin-bottom: 20px; }
            #${PREFIXO}-corpo article {
                background: #f7f9fc; border: 1px solid #e0e6ef;
                border-left: 4px solid #7090b2; border-radius: 5px;
                padding: 13px 15px; margin: 0 0 9px;
            }
            #${PREFIXO}-corpo section[data-tipo="interna"] article,
            #${PREFIXO}-corpo section[data-tipo="circulacao"] article {
                background: #fff7f2; border-left-color: #cf7443;
            }
            #${PREFIXO}-corpo .rbmo-nota-texto {
                font-size: 15px; line-height: 1.55; white-space: pre-wrap; overflow-wrap: anywhere;
            }
            #${PREFIXO}-corpo .rbmo-nota-meta { font-size: 12px; color: #667487; margin-top: 7px; }
            #${PREFIXO}-rodape {
                padding: 16px 26px; display: flex; align-items: center;
                justify-content: space-between; gap: 18px; border-top: 1px solid #e1e7ed;
            }
            #${PREFIXO}-rodape small { color: #617286; font-size: 12px; }
            #${PREFIXO}-confirmar { min-width: 185px; padding: 9px 16px; font-size: 14px; }
            @media (max-width: 600px) {
                #${PREFIXO}-fundo { padding: 9px; }
                #${PREFIXO}-cabecalho, #${PREFIXO}-corpo, #${PREFIXO}-rodape { padding-left: 15px; padding-right: 15px; }
                #${PREFIXO}-rodape { flex-direction: column; align-items: stretch; }
            }
        `;
        document.head.appendChild(css);
    }

    function existeModalKohaAtivo() {
        return Boolean(document.querySelector('.modal.in, .modal.show, .modal[style*="display: block"]'));
    }

    function abrir(notas) {
        if (document.getElementById(PREFIXO + '-fundo') || !notas.length) return;
        const focoAnterior = document.activeElement;
        const fundo = elemento('div');
        fundo.id = PREFIXO + '-fundo';
        const painel = elemento('section');
        painel.id = PREFIXO + '-painel';
        painel.setAttribute('role', 'dialog');
        painel.setAttribute('aria-modal', 'true');
        painel.setAttribute('aria-labelledby', PREFIXO + '-titulo');

        const cabecalho = elemento('header');
        cabecalho.id = PREFIXO + '-cabecalho';
        const titulo = elemento('h2', '', 'Mensagens sobre o leitor');
        titulo.id = PREFIXO + '-titulo';
        cabecalho.appendChild(titulo);
        cabecalho.appendChild(elemento('p', '', notas.length + (notas.length === 1 ? ' informação registada' : ' informações registadas')));

        const corpo = elemento('div');
        corpo.id = PREFIXO + '-corpo';
        const tipos = [
            { id: 'interna', nome: 'Mensagens internas' },
            { id: 'circulacao', nome: 'Nota de circulação' },
            { id: 'leitor', nome: 'Mensagens destinadas ao leitor' },
            { id: 'opac', nome: 'Nota OPAC' }
        ];
        tipos.forEach(function (tipo) {
            const grupo = notas.filter(function (nota) { return nota.tipo === tipo.id; });
            if (!grupo.length) return;
            const secao = elemento('section');
            secao.dataset.tipo = tipo.id;
            secao.appendChild(elemento('h3', '', tipo.nome));
            grupo.forEach(function (nota) {
                const artigo = elemento('article');
                artigo.appendChild(elemento('div', 'rbmo-nota-texto', nota.texto));
                if (nota.meta) artigo.appendChild(elemento('div', 'rbmo-nota-meta', nota.meta));
                secao.appendChild(artigo);
            });
            corpo.appendChild(secao);
        });

        const rodape = elemento('footer');
        rodape.id = PREFIXO + '-rodape';
        rodape.appendChild(elemento('small', '', 'A informação original mantém-se disponível no Koha.'));
        const confirmar = elemento('button', 'btn btn-primary', 'Tomei conhecimento');
        confirmar.id = PREFIXO + '-confirmar';
        confirmar.type = 'button';
        rodape.appendChild(confirmar);
        painel.appendChild(cabecalho);
        painel.appendChild(corpo);
        painel.appendChild(rodape);
        fundo.appendChild(painel);
        document.body.appendChild(fundo);

        function fechar() {
            document.removeEventListener('keydown', teclado, true);
            fundo.remove();
            if (focoAnterior && focoAnterior.isConnected && typeof focoAnterior.focus === 'function') {
                focoAnterior.focus();
            }
        }
        function teclado(evento) {
            if (evento.key === 'Escape') {
                evento.preventDefault();
                evento.stopPropagation();
                fechar();
            } else if (evento.key === 'Tab') {
                // O único controlo da janela é o botão de confirmação.
                evento.preventDefault();
                confirmar.focus();
            }
        }
        confirmar.addEventListener('click', fechar);
        document.addEventListener('keydown', teclado, true);
        confirmar.focus();
    }

    function preparar(notas) {
        if (iniciou || !notas.length) return;
        iniciou = true;
        if (observador) observador.disconnect();
        if (temporizador) clearTimeout(temporizador);
        estilos();

        const botao = elemento('button', 'btn btn-default', 'Notas do leitor (' + notas.length + ')');
        botao.id = PREFIXO + '-botao';
        botao.type = 'button';
        botao.addEventListener('click', function () { abrir(recolher()); });
        const toolbar = document.querySelector('#toolbar');
        const destino = toolbar || document.getElementById('messages') || document.getElementById('circnotes');
        if (destino) {
            if (toolbar) destino.appendChild(botao);
            else destino.insertBefore(botao, destino.firstChild);
        }

        let tentativas = 0;
        const abrirAutomaticamente = function () {
            if (!existeModalKohaAtivo() || tentativas++ >= 12) {
                // No último caso não tapar uma confirmação nativa do Koha.
                if (!existeModalKohaAtivo()) abrir(recolher());
                return;
            }
            espera = setTimeout(abrirAutomaticamente, 400);
        };
        espera = setTimeout(abrirAutomaticamente, 120);
    }

    function detetar() {
        if (iniciou) return;
        const notas = recolher();
        if (notas.length) preparar(notas);
    }

    function iniciar() {
        detetar();
        if (iniciou) return;
        // Algumas personalizações do staff podem inserir o painel após DOMContentLoaded.
        observador = new MutationObserver(detetar);
        observador.observe(document.body, { childList: true, subtree: true });
        temporizador = setTimeout(function () {
            if (observador) observador.disconnect();
        }, 10000);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', iniciar, { once: true });
    } else {
        iniciar();
    }
})();
