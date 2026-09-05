/* ==============================================================
   INTRANET_ADD_OPAC_BUTTON
   Versão 1.0
   Autor: Miguel Mimoso Correia

   ============================================================== */

function addOPACViewBtn() {
    if (window.location.pathname.match(/catalogue\/detail\.pl/)) {
        var params = new URLSearchParams(window.location.search);
        var bib = params.get("biblionumber");
        if (bib) {
            var opacUrl = "https://catalogo.oeiras.pt/cgi-bin/koha/opac-detail.pl?biblionumber=" + bib;
            var link = $('<a>')
                .attr('href', opacUrl)
                .attr('target', '_blank')
                .addClass('btn btn-primary')
                .text('Ver no OPAC');
            // inserir junto dos botões principais
            $('.btn-toolbar:first').append(link);
        }
    }
}
