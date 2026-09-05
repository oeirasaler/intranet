/* ==========================================================
   INTRANET_ITEM_ONLOAN
   Versão 1.0
   Autor: Miguel Mimoso Correia

   Acrescenta um indicador visual aos exemplares
   cujo estado é "Emprestado" no backoffice do Koha.
   ========================================================== */

(function () {
    "use strict";

    // Adiciona o estilo do ícone
    function addCss() {
        if (document.getElementById("intranet-reserves-onloan-css")) {
            return;
        }

        var style = document.createElement("style");
        style.id = "intranet-reserves-onloan-css";

        style.textContent = `
            .item-onloan-icon {
                margin-right: 5px;
                color: #900 !important;
                font-size: 12px;
            }
        `;

        document.head.appendChild(style);
    }

    // Procura estados que contenham "Emprestado"
    function marcarEmprestados() {

        document.querySelectorAll("td").forEach(function (td) {

            // Evita processar a mesma célula mais do que uma vez
            if (td.classList.contains("item-onloan-marked")) {
                return;
            }

            // Procura elementos internos que contenham "Emprestado"
            var elementos = Array.from(
                td.querySelectorAll("span, li, div")
            ).filter(function (el) {

                return (el.innerText || "")
                    .toLowerCase()
                    .includes("emprestado");

            });

            if (!elementos.length) {
                return;
            }

            // Escolhe o elemento mais interno para evitar ícones duplicados
            var alvo = elementos.filter(function (el) {

                return !elementos.some(function (outro) {
                    return el !== outro && el.contains(outro);
                });

            })[0];

            if (!alvo) {
                return;
            }

            // Remove eventuais ícones antigos deste componente
            td.querySelectorAll(".item-onloan-icon").forEach(function (icon) {
                icon.remove();
            });

            // Cria o ícone bookmark outline
            var icon = document.createElement("i");

            icon.className = "far fa-bookmark item-onloan-icon";
            icon.setAttribute("aria-hidden", "true");

            // Insere o ícone antes do texto
            alvo.insertBefore(icon, alvo.firstChild);

            // Marca a célula como processada
            td.classList.add("item-onloan-marked");
        });
    }

    // Inicialização
    function init() {
        addCss();
        marcarEmprestados();
    }

    // Executa quando o DOM estiver carregado
    document.addEventListener("DOMContentLoaded", init);

    // Reaplica após redraws do DataTables
    if (window.jQuery) {
        jQuery(document).on("draw.dt", function () {
            marcarEmprestados();
        });
    }

    // Reaplica após alterações dinâmicas feitas pelo Koha
    var observer = new MutationObserver(function () {
        marcarEmprestados();
    });

    document.addEventListener("DOMContentLoaded", function () {

        observer.observe(document.body, {
            childList: true,
            subtree: true
        });

    });

})();
