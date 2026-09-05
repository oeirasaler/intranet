/* ==============================================================
   INTRANET_SHOW_BIB_NUMBER
   Versão 1.0
   Autor: Miguel Mimoso Correia

   ============================================================== */

function showBiblionumber() {
    if (window.location.pathname.match(/catalogue\/detail\.pl/)) {
        var params = new URLSearchParams(window.location.search);
        var bib = params.get("biblionumber");
        if (bib) {
            var linhaRegisto = $('<div>')
                .addClass('recordnumber')
                .css({
                    'font-weight': 'bold',
                    'margin-top': '4px',
                    'color': '#003366'
                })
                .text('N.º de registo: ' + bib);

            // localizar o elemento da "Coleção" e inserir a seguir
            var colecao = $('.bibliodetails tr:contains("Coleção"), .bibliodetails div:contains("Coleção")').first();
            if (colecao.length) {
                colecao.after(linhaRegisto);
            } else {
                // fallback: se não encontrar "Coleção", coloca no fim do bloco de detalhes
                $('.bibliodetails, #catalogue_detail_biblio .page-section').append(linhaRegisto);
            }
        }
    }
}
