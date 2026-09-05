/* ================================================================================
   INTRANET_RESERVES_EXPORT
   Versão 1.0
   Autor: Miguel Mimoso Correia

   Finalidade
   ----------
   Personaliza a página "Reservas a processar" do backoffice do Koha.

   O componente:
   - identifica a página de reservas a processar;
   - localiza o bloco de botões DataTables;
   - identifica o botão "Exportar";
   - destaca visualmente esse botão;
   - move o bloco de botões para o início da toolbar da tabela;
   - repete a inicialização durante alguns segundos para acomodar
     carregamentos tardios do Koha/DataTables.

   Página-alvo
   -----------
   Área de circulação (/circ/) cuja página apresente o título
   "Reservas a processar".

   Instalação
   ----------
   Administração > Preferências do sistema > IntranetUserJS

   Inserir apenas o JavaScript, sem tags <script>.
   ================================================================================ */

(function () {
    "use strict";

    const COMPONENT = "intranet_reserves_export";
    const VERSION = "1.0";

    /* --------------------------------------------------------------------------
       Proteção contra dupla inicialização
       -------------------------------------------------------------------------- */

    if (window.INTRANET_RESERVES_EXPORT_ACTIVE) {
        return;
    }

    window.INTRANET_RESERVES_EXPORT_ACTIVE = true;
    window.INTRANET_RESERVES_EXPORT_VERSION = VERSION;

    /* --------------------------------------------------------------------------
       Normalização de texto
       --------------------------------------------------------------------------
       Converte para maiúsculas, remove espaços redundantes e permite comparar
       textos da interface de forma mais previsível.
       -------------------------------------------------------------------------- */

    function norm(txt) {
        return String(txt || "")
            .replace(/\s+/g, " ")
            .trim()
            .toUpperCase();
    }

    /* --------------------------------------------------------------------------
       Verificação da página
       --------------------------------------------------------------------------
       O código só atua:
       1. dentro da área /circ/;
       2. quando o primeiro H1/H2 contém "RESERVAS A PROCESSAR".
       -------------------------------------------------------------------------- */

    function isPaginaReservas() {
        return (
            /\/circ\//i.test(window.location.pathname) &&
            norm($("h1, h2").first().text()).includes("RESERVAS A PROCESSAR")
        );
    }

    /* --------------------------------------------------------------------------
       CSS
       --------------------------------------------------------------------------
       Injeta apenas uma vez os estilos necessários ao destaque do botão Exportar
       e ao posicionamento do bloco de botões DataTables.
       -------------------------------------------------------------------------- */

    function addCss() {
        if ($("#intranet-reserves-export-css").length) {
            return;
        }

        $("head").append(`
            <style id="intranet-reserves-export-css">

                /* Botão Exportar em destaque */
                .intranet-reserves-export-highlight {
                    background: #f0ad4e !important;
                    border-color: #eea236 !important;
                    color: #000000 !important;
                    font-weight: bold !important;
                    padding: 7px 14px !important;
                    box-shadow: 0 2px 4px rgba(0,0,0,.25) !important;
                }

                .intranet-reserves-export-highlight i,
                .intranet-reserves-export-highlight .fa,
                .intranet-reserves-export-highlight .fas {
                    color: #000000 !important;
                }

                /*
                 * Se existir a toolbar RBMO dos DataTables, coloca o bloco
                 * de botões no início da ordem visual.
                 */
                .rbmo-dt-toolbar-koha > .dt-buttons {
                    order: 0 !important;
                }

                /*
                 * Fallback para páginas em que os botões DataTables ainda
                 * estejam diretamente dentro do wrapper da tabela.
                 */
                .dataTables_wrapper > .dt-buttons {
                    margin-bottom: 10px !important;
                    float: none !important;
                    display: inline-flex !important;
                    align-items: center !important;
                    gap: 8px !important;
                }

            </style>
        `);
    }

    /* --------------------------------------------------------------------------
       Reposicionamento do bloco de exportação
       --------------------------------------------------------------------------
       Percorre todas as tabelas DataTables existentes na página.

       Em cada uma:
       - procura a toolbar RBMO, se existir;
       - procura o bloco principal .dt-buttons;
       - ignora menus dropdown internos do DataTables;
       - identifica o botão "Exportar" / "Export";
       - aplica-lhe a classe de destaque;
       - move o bloco .dt-buttons para o início da toolbar.

       Nota:
       O código move o contentor completo .dt-buttons, não apenas o botão
       "Exportar". Só o botão Exportar recebe o destaque visual.
       -------------------------------------------------------------------------- */

    function moverExportarReservas() {
        if (!isPaginaReservas()) {
            return;
        }

        $(".dataTables_wrapper").each(function () {
            const $wrapper = $(this);

            /* Toolbar personalizada RBMO, quando disponível */
            const $toolbar = $wrapper
                .find(".rbmo-dt-toolbar-koha")
                .first();

            /*
             * Bloco principal de botões DataTables.
             * Excluem-se os botões que estejam dentro do dropdown
             * .dt-button-collection.
             */
            const $buttons = $wrapper
                .find(".dt-buttons")
                .filter(function () {
                    return $(this).closest(".dt-button-collection").length === 0;
                })
                .first();

            if (!$buttons.length) {
                return;
            }

            /* Localiza especificamente o botão Exportar / Export */
            const $exportar = $buttons
                .find("button, a")
                .filter(function () {
                    const texto = norm($(this).text());

                    return (
                        texto.includes("EXPORTAR") ||
                        texto.includes("EXPORT")
                    );
                })
                .first();

            if (!$exportar.length) {
                return;
            }

            /* Aplica destaque visual apenas ao botão Exportar */
            $exportar.addClass("intranet-reserves-export-highlight");

            /*
             * Reposiciona o bloco de botões.
             * Preferência: início da toolbar RBMO.
             * Fallback: início do wrapper DataTables.
             */
            if ($toolbar.length) {
                $buttons.prependTo($toolbar);
            } else {
                $buttons.prependTo($wrapper);
            }
        });
    }

    /* --------------------------------------------------------------------------
       Inicialização
       -------------------------------------------------------------------------- */

    function init() {
        if (!isPaginaReservas()) {
            return;
        }

        addCss();
        moverExportarReservas();
    }

    /* --------------------------------------------------------------------------
       Arranque
       --------------------------------------------------------------------------
       O DataTables pode criar os botões depois do DOM inicial.
       Por isso:
       - executa no document.ready;
       - repete a inicialização aos 300, 800, 1500 e 3000 ms.

       As funções são idempotentes:
       - o CSS não é duplicado;
       - mover novamente o mesmo bloco não cria cópias;
       - a classe de destaque pode ser reaplicada sem efeitos adversos.
       -------------------------------------------------------------------------- */

    $(document).ready(function () {
        init();

        [300, 800, 1500, 3000].forEach(function (ms) {
            window.setTimeout(init, ms);
        });
    });

})();
