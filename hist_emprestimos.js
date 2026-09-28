/* ============================================================
   HISTÓRICO DE EMPRÉSTIMOS
   Mostrar nome do leitor na coluna "Leitor"
   Página: /cgi-bin/koha/catalogue/issuehistory.pl
   ============================================================ */

(function () {
    'use strict';

    // Executar apenas no histórico de empréstimos
    if (
        window.location.pathname !==
        '/cgi-bin/koha/catalogue/issuehistory.pl'
    ) {
        return;
    }

    // Cache para não consultar várias vezes o mesmo leitor
    const patronCache = new Map();

    async function obterLeitor(borrowernumber) {

        if (patronCache.has(borrowernumber)) {
            return patronCache.get(borrowernumber);
        }

        try {
            const response = await fetch(
                '/api/v1/patrons/' + encodeURIComponent(borrowernumber),
                {
                    method: 'GET',
                    credentials: 'same-origin',
                    headers: {
                        'Accept': 'application/json'
                    }
                }
            );

            if (!response.ok) {
                patronCache.set(borrowernumber, null);
                return null;
            }

            const patron = await response.json();

            patronCache.set(borrowernumber, patron);

            return patron;

        } catch (error) {
            console.warn(
                'Não foi possível obter os dados do leitor:',
                borrowernumber,
                error
            );

            patronCache.set(borrowernumber, null);
            return null;
        }
    }


    function obterBorrowernumber(link) {

        if (!link) {
            return null;
        }

        try {
            const url = new URL(link.href, window.location.origin);

            return (
                url.searchParams.get('borrowernumber') ||
                url.searchParams.get('patron_id')
            );

        } catch (error) {
            return null;
        }
    }


    async function atualizarLinha(row) {

        const primeiraCelula = row.querySelector('td');

        if (!primeiraCelula) {
            return;
        }

        const link = primeiraCelula.querySelector('a');

        if (!link) {
            return;
        }

        // Evitar processamento repetido da mesma célula
        if (primeiraCelula.dataset.nomeLeitorCarregado === '1') {
            return;
        }

        const borrowernumber = obterBorrowernumber(link);

        if (!borrowernumber) {
            return;
        }

        primeiraCelula.dataset.nomeLeitorCarregado = '1';

        // Guardar aquilo que o Koha já apresenta,
        // normalmente o número de cartão
        const numeroCartaoOriginal = link.textContent.trim();

        const patron = await obterLeitor(borrowernumber);

        if (!patron) {
            return;
        }

        const nome = [
            patron.firstname,
            patron.surname
        ]
            .filter(Boolean)
            .join(' ')
            .trim();

        const numeroCartao =
            patron.cardnumber ||
            numeroCartaoOriginal;

        if (!nome) {
            return;
        }

        /*
         * Apresentação:
         *
         * Susana Isabel Félix Serrano
         * 10819015
         */

        link.innerHTML = '';

        const nomeSpan = document.createElement('span');
        nomeSpan.textContent = nome;
        nomeSpan.style.display = 'block';

        const cartaoSpan = document.createElement('small');
        cartaoSpan.textContent = numeroCartao;
        cartaoSpan.style.display = 'block';
        cartaoSpan.style.marginTop = '2px';

        link.appendChild(nomeSpan);
        link.appendChild(cartaoSpan);

        // Tooltip útil
        link.title =
            nome +
            ' — N.º leitor: ' +
            numeroCartao;
    }


    function atualizarTabela() {

        /*
         * Procurar tabelas da página e identificar aquela
         * cuja primeira coluna é "Leitor".
         */
        document.querySelectorAll('table').forEach(function (table) {

            const primeiroCabecalho =
                table.querySelector('thead th');

            if (!primeiroCabecalho) {
                return;
            }

            const titulo =
                primeiroCabecalho.textContent
                    .trim()
                    .toLowerCase();

            if (titulo !== 'leitor') {
                return;
            }

            table.querySelectorAll('tbody tr').forEach(function (row) {
                atualizarLinha(row);
            });
        });
    }


    // Primeira execução
    if (document.readyState === 'loading') {

        document.addEventListener(
            'DOMContentLoaded',
            atualizarTabela
        );

    } else {

        atualizarTabela();
    }


    /*
     * DataTables:
     * voltar a processar depois de:
     * - paginação
     * - pesquisa
     * - ordenação
     * - alteração do número de linhas
     */
    if (window.jQuery) {

        jQuery(document).on(
            'draw.dt',
            function () {
                atualizarTabela();
            }
        );
    }


    /*
     * Segurança adicional para alterações dinâmicas
     * feitas pelo Koha/DataTables.
     */
    const observer = new MutationObserver(function (mutations) {

        let atualizar = false;

        mutations.forEach(function (mutation) {

            if (mutation.addedNodes.length) {
                atualizar = true;
            }
        });

        if (atualizar) {
            atualizarTabela();
        }
    });

    observer.observe(
        document.body,
        {
            childList: true,
            subtree: true
        }
    );

})();
