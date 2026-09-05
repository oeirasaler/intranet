/* ==============================================================
   INTRANET_SHOW_SUGGESTION_FILTER
   Versão 1.0
   Autor: Miguel Mimoso Correia
   
   Finalidade
   Na página das sugestões mosta apenas o link 'Informação Bibliográfica'
   e esconde 'Informações Sobre a sugestão a Sobre a assinatura'

   ============================================================== */


function showSuggestionFilter() {
	if(pathname.match('/cgi-bin/koha/suggestion/suggestion.pl')) {
      $(document).ready(function() {
          $('[data-target="biblio_information"]').trigger('click');
      });
    }
} 
