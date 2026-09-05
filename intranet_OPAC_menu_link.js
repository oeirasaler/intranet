/* ==========================================================
   INTRANET_OPAC_MENU_LINK
   Versão 1.0
   Autor: Miguel Mimoso Correia

   Acrescenta "Ver OPAC" ao menu superior do backoffice,
   imediatamente a seguir a "Mais".

   O link abre a página inicial do OPAC.
   ========================================================== */

(function () {
    "use strict";

    function addOPACLink() {

        // Evita duplicações
        if (document.getElementById("intranet-opac-link")) {
            return;
        }

        // Procura o item "Mais" no menu superior
        var $mais = $("a").filter(function () {
            return $(this).text().trim().toLowerCase() === "mais";
        }).first();

        if (!$mais.length) {
            return;
        }

        var $maisItem = $mais.closest("li");

        if (!$maisItem.length) {
            return;
        }

        // Cria o novo item do menu
        var $item = $("<li>", {
            id: "intranet-opac-link"
        });

        // Cria o link para a página inicial do OPAC
        var $link = $("<a>", {
            href: "https://catalogo.oeiras.pt/",
            target: "_blank",
            rel: "noopener noreferrer",
            text: "OPAC",
            title: "Abrir o catálogo público"
        });

        $item.append($link);

        // Insere imediatamente a seguir a "Mais"
        $maisItem.after($item);
    }

    $(document).ready(function () {
        addOPACLink();

        // Fallback para carregamento tardio do menu
        [300, 800, 1500].forEach(function (ms) {
            window.setTimeout(addOPACLink, ms);
        });
    });

})();
