/* ==========================================================
   INTRANET_AUTHORITY_RECONCILIATION
   Versão 2.1
   Autor: Miguel Mimoso Correia

   Reconciliação e enriquecimento de autoridades no editor
   de autoridades do Koha.

   Fontes externas:
   - Wikidata
   - VIAF

   Integração UNIMARC:
   - 017 — identificadores externos
   - 200 — forma autorizada
   - 400 — formas variantes

   Princípios:
   - o catalogador confirma sempre a identidade antes de aplicar dados;
   - falhas externas nunca impedem a edição normal no Koha;
   - dados externos são validados e escapados antes de entrar no DOM.

   Instalação:
   Administração > Preferências do sistema > IntranetUserJS
   ========================================================== */

(function () {
    "use strict";

    if (window.INTRANET_AUTHORITY_RECONCILIATION_ACTIVE) return;
    window.INTRANET_AUTHORITY_RECONCILIATION_ACTIVE = true;
    window.INTRANET_AUTHORITY_RECONCILIATION_VERSION = "2.1";

    if (!window.jQuery) {
        console.warn("Authority Reconciliation: jQuery não está disponível.");
        return;
    }

    var $ = window.jQuery;

    /* ======================================================
       CSS / APRESENTAÇÃO
       ======================================================
       O CSS fica concentrado neste bloco único. O JavaScript apenas
       o injeta uma vez no <head>, evitando estilos dispersos pelo código.
    */

    var INTRANET_AUTHORITY_RECONCILIATION_CSS = `
:root {
    --intranet-authority-reconciliation-css-version: 1;
    --intranet-authority-reconciliation-accent:#007fae;
    --intranet-authority-reconciliation-border:#d0d7de;
    --intranet-authority-reconciliation-bg:#fff;
    --intranet-authority-reconciliation-muted:#667085;
}

#intranet-authority-reconciliation-tab {
    position:fixed;
    left:0;
    top:18px;
    z-index:10050;
    transition:left .18s ease,background .14s ease,color .14s ease,border-color .14s ease;
    border:1px solid #aeb8c4;
    border-left:0;
    background:#fff;
    color:#344054;
    padding:5px 8px 5px 7px;
    font-family:Arial,Helvetica,sans-serif;
    font-size:14px;
    line-height:1;
    font-weight:700;
    letter-spacing:0;
    cursor:pointer;
    border-radius:0 5px 5px 0;
    box-shadow:0 1px 4px rgba(15,23,42,.08);
}

#intranet-authority-reconciliation-tab:hover {
    background:#f8fafc;
    color:#0f4c75;
    border-color:#8fa0ad;
}

#intranet-authority-reconciliation-root {
    position:fixed;
    left:0;
    top:0;
    bottom:0;
    width:var(--intranet-authority-reconciliation-dock-width,min(42vw,980px));
    min-width:340px;
    max-width:72vw;
    z-index:10040;
    background:var(--intranet-authority-reconciliation-bg);
    border-right:1px solid #98a2b3;
    box-shadow:8px 0 24px rgba(15,23,42,.16);
    transform:translateX(-102%);
    transition:transform .18s ease;
    display:flex;
    flex-direction:column;
    color:#111827;
}

#intranet-authority-reconciliation-root.intranet-authority-reconciliation-open {
    transform:translateX(0);
}

#intranet-authority-reconciliation-resizer {
    position:absolute;
    top:0;
    right:-5px;
    width:10px;
    height:100%;
    z-index:3;
    cursor:col-resize;
    background:transparent;
    touch-action:none;
}

#intranet-authority-reconciliation-resizer:after {
    content:"";
    position:absolute;
    top:0;
    bottom:0;
    left:4px;
    width:2px;
    background:transparent;
    transition:background .12s ease;
}

#intranet-authority-reconciliation-resizer:hover:after,body.intranet-authority-reconciliation-resizing #intranet-authority-reconciliation-resizer:after {
    background:#007fae;
}

body.intranet-authority-reconciliation-resizing {
    cursor:col-resize!important;
    user-select:none!important;
}

body.intranet-authority-reconciliation-resizing * {
    cursor:col-resize!important;
}

body.intranet-authority-reconciliation-docked {
    box-sizing:border-box!important;
    width:100%!important;
    padding-left:var(--intranet-authority-reconciliation-dock-width)!important;
    transition:padding-left .18s ease!important;
    overflow-x:hidden!important;
}

body.intranet-authority-reconciliation-resizing.intranet-authority-reconciliation-docked {
    transition:none!important;
}

body.intranet-authority-reconciliation-docked #intranet-authority-reconciliation-tab {
    /* O botão pertence ao título da página; não acompanha a margem do painel. */
}

body.intranet-authority-reconciliation-resizing #intranet-authority-reconciliation-tab {
    transition:none!important;
}

#intranet-authority-reconciliation-root * {
    box-sizing:border-box;
}

.intranet-authority-reconciliation-head {
    display:flex;
    align-items:center;
    justify-content:space-between;
    gap:12px;
    padding:11px 13px;
    border-bottom:1px solid #e5e7eb;
    background:#fff;
    flex:0 0 auto;
}

.intranet-authority-reconciliation-brand {
    display:flex;
    align-items:center;
    gap:8px;
    min-width:0;
}

.intranet-authority-reconciliation-brand strong {
    font-size:15px;
    white-space:nowrap;
}

.intranet-authority-reconciliation-context {
    font-size:11px;
    color:#667085;
    overflow:hidden;
    text-overflow:ellipsis;
    white-space:nowrap;
}

.intranet-authority-reconciliation-close {
    border:1px solid #cbd5e1;
    background:#fff;
    border-radius:4px;
    padding:5px 8px;
    cursor:pointer;
    font-size:16px;
    line-height:1;
}

.intranet-authority-reconciliation-close:hover {
    background:#f8fafc;
}

.intranet-authority-reconciliation-body {
    flex:1 1 auto;
    overflow:auto;
    padding:12px;
    background:#f8fafc;
}

.intranet-authority-reconciliation-toolbar {
    display:flex;
    gap:7px;
    flex-wrap:wrap;
    align-items:center;
    margin-bottom:10px;
}

.intranet-authority-reconciliation-btn,.intranet-authority-reconciliation-link {
    display:inline-flex;
    align-items:center;
    justify-content:center;
    gap:5px;
    border:1px solid #cbd5e1!important;
    background:#fff!important;
    color:#344054!important;
    border-radius:4px!important;
    padding:6px 9px!important;
    font-size:12px!important;
    font-weight:650!important;
    text-decoration:none!important;
    cursor:pointer!important;
    line-height:1.2!important;
    box-shadow:none!important;
}

.intranet-authority-reconciliation-btn:hover,.intranet-authority-reconciliation-link:hover {
    background:#f1f5f9!important;
    border-color:#94a3b8!important;
    color:#111827!important;
    text-decoration:none!important;
}

.intranet-authority-reconciliation-primary {
    border-color:#007fae!important;
    color:#006b92!important;
    background:#f2fbff!important;
}

.intranet-authority-reconciliation-searchbar {
    display:flex;
    gap:7px;
    align-items:center;
    margin-bottom:10px;
}

#intranet-authority-reconciliation-term {
    flex:1;
    min-width:0;
    padding:8px 9px;
    border:1px solid #b8c2cc;
    border-radius:4px;
    background:#fff;
    font-size:13px;
}

.intranet-authority-reconciliation-state {
    font-size:12px;
    color:#475467;
    margin:3px 0 10px 0;
    min-height:17px;
}

.intranet-authority-reconciliation-source-grid {
    display:grid;
    grid-template-columns:1fr;
    gap:10px;
}

.intranet-authority-reconciliation-box {
    background:#fff;
    border:1px solid #d8dee6;
    border-radius:6px;
    overflow:hidden;
}

.intranet-authority-reconciliation-box-head {
    display:flex;
    justify-content:space-between;
    align-items:center;
    gap:8px;
    padding:9px 10px;
    border-bottom:1px solid #e5e7eb;
    background:#fff;
}

.intranet-authority-reconciliation-box-head strong {
    font-size:13px;
}

.intranet-authority-reconciliation-box-body {
    padding:9px 10px;
}

.intranet-authority-reconciliation-result {
    padding:10px 0;
    border-top:1px solid #edf0f2;
}

.intranet-authority-reconciliation-result:first-child {
    border-top:0;
    padding-top:0;
}

.intranet-authority-reconciliation-wd-layout {
    display:grid;
    grid-template-columns:76px 1fr;
    gap:10px;
    align-items:start;
}

.intranet-authority-reconciliation-photo,.intranet-authority-reconciliation-placeholder {
    width:76px;
    height:98px;
    border:1px solid #e5e7eb;
    border-radius:3px;
    background:#f8fafc;
    object-fit:cover;
}

.intranet-authority-reconciliation-result-name {
    font-size:14px;
    font-weight:800;
    color:#111827;
    line-height:1.25;
}

.intranet-authority-reconciliation-desc {
    font-size:12px;
    color:#667085;
    line-height:1.35;
    margin-top:3px;
}

.intranet-authority-reconciliation-id {
    font-family:ui-monospace,SFMono-Regular,Menlo,monospace;
    font-size:12px;
    color:#174b75;
    margin-top:5px;
}

.intranet-authority-reconciliation-meta {
    font-size:12px;
    color:#344054;
    line-height:1.4;
    margin-top:4px;
}

.intranet-authority-reconciliation-meta strong {
    color:#111827;
}

.intranet-authority-reconciliation-actions {
    display:flex;
    gap:6px;
    flex-wrap:wrap;
    margin-top:7px;
}

.intranet-authority-reconciliation-empty,.intranet-authority-reconciliation-error,.intranet-authority-reconciliation-loading {
    padding:9px;
    color:#667085;
    font-size:12px;
}

.intranet-authority-reconciliation-error {
    color:#b42318;
    background:#fff6f5;
    border:1px solid #fecdca;
    border-radius:4px;
}

.intranet-authority-reconciliation-card {
    background:#fff;
    border:1px solid #d8dee6;
    border-radius:8px;
    overflow:hidden;
}

.intranet-authority-reconciliation-card-main {
    display:grid;
    grid-template-columns:112px 1fr;
    gap:14px;
    padding:14px;
}

.intranet-authority-reconciliation-card-photo,.intranet-authority-reconciliation-card-placeholder {
    width:112px;
    height:146px;
    border:1px solid #d8dee6;
    border-radius:5px;
    background:#f8fafc;
    object-fit:cover;
}

.intranet-authority-reconciliation-card-name {
    font-size:22px;
    line-height:1.08;
    font-weight:900;
    color:#0f172a;
}

.intranet-authority-reconciliation-card-description {
    font-size:13px;
    color:#475467;
    line-height:1.4;
    margin-top:5px;
}

.intranet-authority-reconciliation-card-qid {
    font-size:12px;
    color:#174b75;
    font-family:ui-monospace,SFMono-Regular,Menlo,monospace;
    margin-top:7px;
}

.intranet-authority-reconciliation-details {
    display:grid;
    grid-template-columns:1fr 1fr;
    gap:7px;
    margin-top:12px;
}

.intranet-authority-reconciliation-detail {
    border:1px solid #edf0f2;
    background:#fbfdff;
    border-radius:4px;
    padding:7px 8px;
    font-size:11px;
    line-height:1.35;
}

.intranet-authority-reconciliation-detail strong {
    display:block;
    color:#111827;
    margin-bottom:2px;
}

.intranet-authority-reconciliation-card-actions {
    display:flex;
    gap:7px;
    flex-wrap:wrap;
    padding:10px 14px;
    border-top:1px solid #e5e7eb;
    background:#fff;
}

.intranet-authority-reconciliation-local {
    padding:9px 12px;
    border-bottom:1px solid #e5e7eb;
    background:#fbfdff;
    font-size:11px;
    color:#475467;
    display:flex;
    gap:8px;
    flex-wrap:wrap;
}

.intranet-authority-reconciliation-chip {
    display:inline-flex;
    padding:3px 7px;
    border:1px solid #dbe3ec;
    border-radius:999px;
    background:#fff;
    font-weight:650;
}

.intranet-authority-reconciliation-newitem {
    margin-top:10px;
    padding-top:9px;
    border-top:1px solid #e5e7eb;
}

.intranet-authority-reconciliation-card-viaf {
    padding:10px 14px;
    border-top:1px solid #e5e7eb;
    background:#fbfdff;
}

.intranet-authority-reconciliation-warning {
    margin:10px 14px 0;
    padding:8px 9px;
    border:1px solid #fedf89;
    background:#fffaeb;
    color:#854a0e;
    border-radius:4px;
    font-size:11px;
    line-height:1.35;
}

.intranet-authority-reconciliation-search-actions {
    margin-top:-2px;
    margin-bottom:10px;
}

.intranet-authority-reconciliation-graph-slot {
    margin:0 0 11px 0;
}

.intranet-authority-reconciliation-graph-toggle {
    display:flex;
    align-items:center;
    justify-content:space-between;
    gap:10px;
    padding:10px 11px;
    border:1px solid #d8dee6;
    background:#fff;
    border-radius:7px;
    margin-bottom:10px;
}

.intranet-authority-reconciliation-graph-toggle-copy {
    min-width:0;
}

.intranet-authority-reconciliation-graph-toggle-title {
    display:block;
    font-size:13px;
    font-weight:850;
    color:#111827;
}

.intranet-authority-reconciliation-graph-toggle-sub {
    display:block;
    font-size:11px;
    color:#667085;
    margin-top:2px;
    overflow:hidden;
    text-overflow:ellipsis;
    white-space:nowrap;
}

.intranet-authority-reconciliation-kp {
    background:#fff;
    border:1px solid #d8dee6;
    border-radius:12px;
    overflow:hidden;
    box-shadow:0 8px 26px rgba(15,23,42,.08);
    margin-bottom:12px;
}

.intranet-authority-reconciliation-kp-gallery {
    display:grid;
    grid-template-columns:minmax(180px,1.35fr) minmax(95px,1fr) minmax(95px,1fr);
    grid-template-rows:136px 136px;
    gap:5px;
    background:#eef2f6;
    min-height:277px;
}

.intranet-authority-reconciliation-kp-gallery-item {
    position:relative;
    overflow:hidden;
    background:#e8edf3;
    display:block;
    border-radius:3px;
    min-width:0;
}

.intranet-authority-reconciliation-kp-gallery-item:first-child {
    grid-column:1;
    grid-row:1/3;
}

.intranet-authority-reconciliation-kp-gallery-item:nth-child(2) {
    grid-column:2;
    grid-row:1;
}

.intranet-authority-reconciliation-kp-gallery-item:nth-child(3) {
    grid-column:3;
    grid-row:1;
}

.intranet-authority-reconciliation-kp-gallery-item:nth-child(4) {
    grid-column:2;
    grid-row:2;
}

.intranet-authority-reconciliation-kp-gallery-item:nth-child(5) {
    grid-column:3;
    grid-row:2;
}

.intranet-authority-reconciliation-kp-gallery-item img {
    width:100%;
    height:100%;
    object-fit:cover;
    object-position:center center;
    display:block;
    transition:transform .18s ease;
}

.intranet-authority-reconciliation-kp-gallery-item:first-child img {
    object-position:center top;
}

.intranet-authority-reconciliation-kp-gallery-item:hover img {
    transform:scale(1.025);
}

.intranet-authority-reconciliation-kp-gallery-empty {
    display:flex;
    align-items:center;
    justify-content:center;
    min-height:180px;
    background:#f8fafc;
    color:#98a2b3;
    font-size:12px;
    border-radius:3px;
}

.intranet-authority-reconciliation-kp-main {
    padding:15px 16px 4px;
    background:linear-gradient(135deg,#fff 0%,#f8fbfd 100%);
}

.intranet-authority-reconciliation-kp-name {
    font-size:26px;
    line-height:1.05;
    font-weight:900;
    color:#111827;
    letter-spacing:-.02em;
}

.intranet-authority-reconciliation-kp-desc {
    font-size:13px;
    color:#475467;
    line-height:1.45;
    margin-top:6px;
}

.intranet-authority-reconciliation-kp-facts-text {
    padding:10px 16px 13px;
    font-size:12.5px;
    color:#344054;
    line-height:1.55;
}

.intranet-authority-reconciliation-kp-fact-line {
    margin-top:5px;
}

.intranet-authority-reconciliation-kp-fact-line:first-child {
    margin-top:0;
}

.intranet-authority-reconciliation-kp-fact-line b {
    color:#111827;
}

.intranet-authority-reconciliation-kp-section {
    padding:12px 16px;
    border-top:1px solid #e5e7eb;
}

.intranet-authority-reconciliation-kp-section-title {
    font-size:13px;
    font-weight:850;
    color:#111827;
    margin-bottom:7px;
}

.intranet-authority-reconciliation-kp-wiki {
    font-size:12.5px;
    color:#344054;
    line-height:1.55;
}

.intranet-authority-reconciliation-kp-wiki p {
    margin:0;
}

.intranet-authority-reconciliation-kp-wiki a {
    display:inline;
    margin-left:4px;
    font-weight:750;
    color:#1769aa;
    text-decoration:none;
}

.intranet-authority-reconciliation-kp-wiki a:hover {
    text-decoration:underline;
}

.intranet-authority-reconciliation-kp-ids {
    display:flex;
    gap:6px;
    flex-wrap:wrap;
}

.intranet-authority-reconciliation-kp-idbtn {
    display:inline-flex;
    align-items:center;
    gap:5px;
    padding:4px 7px;
    border:1px solid #dbe3ec;
    border-radius:5px;
    background:#f8fafc;
    color:#344054!important;
    text-decoration:none!important;
    font-size:10.5px;
    font-weight:700;
    line-height:1.2;
}

.intranet-authority-reconciliation-kp-idbtn:hover {
    background:#eef4f8;
    border-color:#aebdca;
    text-decoration:none!important;
}

.intranet-authority-reconciliation-kp-idbtn span {
    font-family:ui-monospace,SFMono-Regular,Menlo,monospace;
    font-weight:600;
    color:#174b75;
}

.intranet-authority-reconciliation-kp-aliases {
    font-size:12px;
    color:#475467;
    line-height:1.5;
}

@media(max-width:800px) {
    .intranet-authority-reconciliation-kp-gallery{grid-template-columns:1.45fr 1fr 1fr;grid-template-rows:96px 96px;gap:4px}
    .intranet-authority-reconciliation-kp-gallery-item:first-child{grid-column:1;grid-row:1/3}
    .intranet-authority-reconciliation-kp-gallery-item:nth-child(2){grid-column:2;grid-row:1}
    .intranet-authority-reconciliation-kp-gallery-item:nth-child(3){grid-column:3;grid-row:1}
    .intranet-authority-reconciliation-kp-gallery-item:nth-child(4){grid-column:2;grid-row:2}
    .intranet-authority-reconciliation-kp-gallery-item:nth-child(5){grid-column:3;grid-row:2}
    .intranet-authority-reconciliation-kp-name{font-size:20px}
    body.intranet-authority-reconciliation-docked{padding-left:0!important}
    #intranet-authority-reconciliation-root{width:calc(100vw - 34px);min-width:0;max-width:none}
    .intranet-authority-reconciliation-card-main{grid-template-columns:86px 1fr}
    .intranet-authority-reconciliation-card-photo,.intranet-authority-reconciliation-card-placeholder{width:86px;height:112px}
    .intranet-authority-reconciliation-details{grid-template-columns:1fr}
    .intranet-authority-reconciliation-card-name{font-size:18px}
}

/* ============================================================
   NAVEGAÇÃO INTERNA DO AUTHBOX
   Três secções com comportamento de menu/accordion claramente visível.
   ============================================================ */
.intranet-authority-reconciliation-accordion{margin:0 0 7px;background:#fff}
.intranet-authority-reconciliation-accordion-toggle{
    min-height:50px;padding:10px 12px;display:flex;align-items:center;justify-content:space-between;gap:14px;
    cursor:pointer;user-select:none;outline:none;background:#f5f7f9;border:1px solid #d8e0e7;border-radius:5px;
    transition:background .14s ease,border-color .14s ease,box-shadow .14s ease
}
.intranet-authority-reconciliation-accordion-toggle:hover{background:#eef3f6;border-color:#bccbd7}
.intranet-authority-reconciliation-accordion-toggle:focus-visible{box-shadow:0 0 0 2px rgba(36,96,137,.18)}
.intranet-authority-reconciliation-accordion.is-open>.intranet-authority-reconciliation-accordion-toggle{background:#edf3f7;border-color:#b7c7d3;border-left:4px solid #336d96;padding-left:9px;border-radius:5px 5px 0 0}
.intranet-authority-reconciliation-accordion-copy{display:flex;flex-direction:column;gap:2px;min-width:0}
.intranet-authority-reconciliation-accordion-title{font-size:13px;font-weight:750;color:#263746;line-height:1.3}
.intranet-authority-reconciliation-accordion-sub{font-size:11px;font-weight:500;color:#71808e;line-height:1.3}
.intranet-authority-reconciliation-accordion-sub:empty{display:none}
.intranet-authority-reconciliation-accordion-chevron{width:18px;height:18px;flex:0 0 18px;position:relative}
.intranet-authority-reconciliation-accordion-chevron:before{content:"";position:absolute;width:7px;height:7px;left:4px;top:3px;border-right:2px solid #667786;border-bottom:2px solid #667786;transform:rotate(45deg);transition:transform .16s ease,top .16s ease}
.intranet-authority-reconciliation-accordion.is-open .intranet-authority-reconciliation-accordion-chevron:before{transform:rotate(225deg);top:7px}
.intranet-authority-reconciliation-accordion-body{padding:12px 10px 16px;border:1px solid #d8e0e7;border-top:0;border-radius:0 0 5px 5px;background:#fff}
.intranet-authority-reconciliation-accordion:not(.is-open) .intranet-authority-reconciliation-accordion-body{display:none}

/* Variantes 400 apresentadas junto dos resultados Wikidata. */
.intranet-authority-reconciliation-variants-list{display:flex;flex-direction:column;gap:5px;margin-top:8px}
.intranet-authority-reconciliation-variant-row{display:flex;gap:12px;align-items:center;justify-content:space-between;padding:6px 0;border-top:1px solid #eef1f5}
.intranet-authority-reconciliation-variant-name{font-size:12px;line-height:1.35;min-width:0;flex:1 1 auto}
.intranet-authority-reconciliation-result-main-actions{margin-top:9px;margin-bottom:12px}
.intranet-authority-reconciliation-add-400{flex:0 0 auto;margin-left:14px!important;padding:4px 7px!important;font-size:11px!important;white-space:nowrap}
.intranet-authority-reconciliation-result-variants{margin-top:10px;padding-top:9px;border-top:1px solid #eef1f5}
.intranet-authority-reconciliation-result-variants-title{font-size:10px;text-transform:uppercase;letter-spacing:.04em;color:#7a8494;margin-bottom:4px;font-weight:700}

/* ============================================================
   OBRAS NO CATÁLOGO
   Lista vertical integral; metadados essenciais em vez do ISBD completo.
   ============================================================ */
.intranet-authority-reconciliation-works-toolbar{position:sticky;top:0;z-index:2;background:#fff;padding:0 0 8px;margin-bottom:2px}
.intranet-authority-reconciliation-works-meta{font-size:11px;color:#7a8793;margin-bottom:6px}
.intranet-authority-reconciliation-works-filter{width:100%;border:1px solid #cfd6df;border-radius:4px;padding:6px 8px;font-size:11.5px;background:#fff}
.intranet-authority-reconciliation-works-list{max-height:560px;overflow-y:auto;overflow-x:hidden;scrollbar-gutter:stable;padding-right:5px}
.intranet-authority-reconciliation-work{display:grid;grid-template-columns:68px minmax(0,1fr);gap:12px;padding:12px 2px;border-bottom:1px solid #e5e9ed;min-width:0}
.intranet-authority-reconciliation-work:last-child{border-bottom:0}
.intranet-authority-reconciliation-work-cover{width:68px;height:102px;object-fit:cover;object-position:center top;border-radius:3px;background:#f1f5f9;box-shadow:0 1px 2px rgba(0,0,0,.08)}
.intranet-authority-reconciliation-work-placeholder{width:68px;height:102px;border-radius:3px;background:#f1f5f9;display:flex;align-items:center;justify-content:center;color:#98a2b3;font-size:9px;text-align:center;padding:5px}
.intranet-authority-reconciliation-work-body{min-width:0}
.intranet-authority-reconciliation-work-title{font-size:13.5px;font-weight:780;line-height:1.35;margin:0 0 7px;color:#1f3f58}
.intranet-authority-reconciliation-work-title a{color:#1f5f8b!important;text-decoration:none!important}
.intranet-authority-reconciliation-work-title a:hover{text-decoration:underline!important}
.intranet-authority-reconciliation-work-details{font-size:11.5px;color:#465766;line-height:1.42}
.intranet-authority-reconciliation-work-line{display:flex;align-items:flex-start;gap:6px;margin-top:3px;min-width:0}
.intranet-authority-reconciliation-work-line:first-child{margin-top:0}
.intranet-authority-reconciliation-work-label{flex:0 0 68px;color:#657786;font-weight:700}
.intranet-authority-reconciliation-work-value{min-width:0;overflow-wrap:anywhere}
.intranet-authority-reconciliation-work-details.is-loading{color:#98a2b3;font-style:italic}
.intranet-authority-reconciliation-works-actions{margin-top:8px;font-size:11px}
.intranet-authority-reconciliation-works-hidden{display:none!important}


/* ============================================================
   OBRAS NO CATÁLOGO · K●RE SIMPLIFICADO · UX v4.5
   ============================================================ */
.intranet-authority-reconciliation-kore-kpis{
    display:grid;
    grid-template-columns:repeat(3,minmax(0,1fr));
    gap:7px;
    margin:0 0 11px;
}
.intranet-authority-reconciliation-kore-kpi{
    border:1px solid #d7dfe6;
    background:#fff!important;
    border-radius:6px;
    padding:8px 9px;
    display:flex;
    align-items:center;
    gap:8px;
    min-width:0;
    text-align:left;
    cursor:pointer;
    box-shadow:none;
    color:#344054!important;
}
.intranet-authority-reconciliation-kore-kpi:hover{
    background:#f8fafc!important;
    border-color:#b9c5cf;
}
.intranet-authority-reconciliation-kore-kpi.is-active{
    border-color:#8aa8bd;
    background:#f7fafc!important;
    box-shadow:0 0 0 1px rgba(82,103,122,.08);
}
.intranet-authority-reconciliation-kore-kpi-icon{
    width:30px;
    height:30px;
    flex:0 0 30px;
    border-radius:50%;
    display:flex;
    align-items:center;
    justify-content:center;
    background:#f2f4f7;
    color:#667085;
    font-size:13px;
}
.intranet-authority-reconciliation-kore-kpi.is-critical .intranet-authority-reconciliation-kore-kpi-icon,
.intranet-authority-reconciliation-kore-kpi.is-review .intranet-authority-reconciliation-kore-kpi-icon,
.intranet-authority-reconciliation-kore-kpi.is-info .intranet-authority-reconciliation-kore-kpi-icon{
    background:#f2f4f7;
    color:#667085;
}
.intranet-authority-reconciliation-kore-kpi-copy{
    display:flex;
    flex-direction:column;
    min-width:0;
}
.intranet-authority-reconciliation-kore-kpi-copy strong{
    font-size:18px;
    line-height:1;
    font-weight:800;
    color:#1d2939;
}
.intranet-authority-reconciliation-kore-kpi-copy span{
    font-size:10.5px;
    line-height:1.25;
    color:#667085;
    margin-top:4px;
    font-weight:650;
}

.intranet-authority-reconciliation-kore-note{
    font-size:10.5px;
    color:#667085;
    line-height:1.4;
    margin:0 0 8px;
}
.intranet-authority-reconciliation-works-toolbar{
    margin-bottom:5px;
}
.intranet-authority-reconciliation-kore-work{
    display:grid;
    grid-template-columns:68px minmax(0,1fr) 112px;
    gap:12px;
    align-items:start;
    padding:13px 2px;
    border-bottom:1px solid #e7ebef;
}
.intranet-authority-reconciliation-kore-work:last-child{border-bottom:0}
.intranet-authority-reconciliation-kore-cover{min-width:0}
.intranet-authority-reconciliation-kore-main{min-width:0}
.intranet-authority-reconciliation-kore-actions{
    display:flex;
    flex-direction:column;
    align-items:stretch;
    gap:6px;
    padding-top:2px;
}
.intranet-authority-reconciliation-kore-action{
    display:inline-flex!important;
    align-items:center;
    justify-content:center;
    gap:5px;
    width:100%;
    min-height:29px;
    padding:5px 8px!important;
    border:1px solid #b9c5cf!important;
    border-radius:5px!important;
    background:#fff!important;
    color:#344054!important;
    font-size:10.5px!important;
    font-weight:700!important;
    line-height:1.2;
    text-decoration:none!important;
    box-shadow:none!important;
    cursor:pointer;
}
.intranet-authority-reconciliation-kore-action:hover{
    background:#f8fafc!important;
    border-color:#8fa0ad!important;
    color:#1f4e6d!important;
    text-decoration:none!important;
}

.intranet-authority-reconciliation-kore-problems{
    display:flex;
    flex-wrap:wrap;
    gap:5px;
    margin-top:7px;
}
.intranet-authority-reconciliation-kore-badge{
    display:inline-flex;
    align-items:center;
    gap:4px;
    padding:4px 7px;
    border-radius:999px;
    font-size:10.5px;
    font-weight:700;
    line-height:1;
    border:1px solid #dce3e9;
    background:#f8fafc;
    color:#475467;
}
.intranet-authority-reconciliation-kore-badge.is-critical{
    border-color:#fecdca;
    background:#fff5f5;
    color:#b42318;
}
.intranet-authority-reconciliation-kore-badge.is-review{
    border-color:#fedf89;
    background:#fffaeb;
    color:#b54708;
}
.intranet-authority-reconciliation-kore-badge.is-info{
    border-color:#b2ddff;
    background:#eff8ff;
    color:#175cd3;
}
.intranet-authority-reconciliation-kore-diagnostics{
    margin-top:8px;
    display:flex;
    flex-direction:column;
    gap:5px;
}
.intranet-authority-reconciliation-kore-diagnostic{
    padding:7px 8px;
    border-left:3px solid #d9e3eb;
    background:#fbfcfd;
    font-size:10.5px;
    line-height:1.35;
}
.intranet-authority-reconciliation-kore-diagnostic.is-critical{border-left-color:#f04438}
.intranet-authority-reconciliation-kore-diagnostic.is-review{border-left-color:#f79009}
.intranet-authority-reconciliation-kore-diagnostic.is-info{border-left-color:#2e90fa}
.intranet-authority-reconciliation-kore-diagnostic strong{
    display:block;
    color:#344054;
    font-weight:800;
}
.intranet-authority-reconciliation-kore-diagnostic span{
    display:block;
    color:#667085;
    margin-top:2px;
}
.intranet-authority-reconciliation-kore-more{
    margin-top:5px;
    font-size:10px;
    color:#667085;
}

.intranet-authority-reconciliation-work-details{
    margin-top:5px;
}
.intranet-authority-reconciliation-work-meta{
    display:grid;
    grid-template-columns:64px minmax(0,1fr);
    column-gap:7px;
    row-gap:2px;
    font-size:10.8px;
    line-height:1.35;
}
.intranet-authority-reconciliation-work-meta-label{
    color:#52677a;
    font-weight:700;
}
.intranet-authority-reconciliation-work-meta-value{
    color:#344054;
    min-width:0;
}

.intranet-authority-reconciliation-kore-empty{
    padding:11px;
    border:1px solid #ccebd9;
    border-radius:5px;
    background:#f6fef9;
    color:#067647;
    font-size:11.5px;
}
.intranet-authority-reconciliation-works-analysis-warning{
    margin-top:8px;
    color:#854a0e;
    background:#fffaeb;
    border:1px solid #fedf89;
    border-radius:4px;
    padding:7px 8px;
    font-size:10.5px;
    line-height:1.35;
}


.intranet-authority-reconciliation-marc-modal{
    position:fixed;
    inset:0;
    z-index:100000;
    display:flex;
    align-items:center;
    justify-content:center;
    padding:22px;
    background:rgba(15,23,42,.42);
}
.intranet-authority-reconciliation-marc-dialog{
    width:min(900px,94vw);
    height:min(720px,88vh);
    background:#fff;
    border:1px solid #cfd8df;
    border-radius:7px;
    box-shadow:0 18px 50px rgba(15,23,42,.22);
    display:flex;
    flex-direction:column;
    overflow:hidden;
}
.intranet-authority-reconciliation-marc-head{
    min-height:46px;
    padding:10px 14px;
    display:flex;
    align-items:center;
    justify-content:space-between;
    gap:10px;
    border-bottom:1px solid #dfe6eb;
    background:#f7fafc;
}
.intranet-authority-reconciliation-marc-title{
    font-size:14px;
    font-weight:800;
    color:#344054;
}
.intranet-authority-reconciliation-marc-close{
    border:1px solid #c7d0d8;
    background:#fff;
    border-radius:4px;
    width:28px;
    height:28px;
    display:flex;
    align-items:center;
    justify-content:center;
    cursor:pointer;
    color:#667085;
}
.intranet-authority-reconciliation-marc-close:hover{background:#f2f4f7;color:#344054}
.intranet-authority-reconciliation-marc-frame{
    width:100%;
    height:100%;
    flex:1 1 auto;
    border:0;
    background:#fff;
}

@media(max-width:700px){
    .intranet-authority-reconciliation-kore-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}
    .intranet-authority-reconciliation-kore-work{grid-template-columns:68px minmax(0,1fr)}
    .intranet-authority-reconciliation-kore-actions{
        grid-column:2;
        flex-direction:row;
        flex-wrap:wrap;
        align-items:center;
    }
    .intranet-authority-reconciliation-kore-primary-action{width:auto}
    .intranet-authority-reconciliation-kore-secondary-actions{
        flex-direction:row;
        flex-wrap:wrap;
    }
}

/* Utilitários de layout que substituem estilos inline do JavaScript. */
.intranet-authority-reconciliation-toolbar-spaced { margin-top: 10px; }
.intranet-authority-reconciliation-box-head-flush { padding-left: 0; padding-right: 0; }
.intranet-authority-reconciliation-create-trigger { padding: 0 10px 10px; }
.intranet-authority-reconciliation-box-spaced { margin-top: 10px; }
.intranet-authority-reconciliation-desc-spaced { margin-top: 8px; }
/* V2 - painel editorial neutro, adaptável à largura real do dock */
#intranet-authority-reconciliation-root .intranet-authority-reconciliation-body{background:#fff;padding:14px}
#intranet-authority-reconciliation-root .intranet-authority-reconciliation-accordion-toggle{background:#fff;border:0;border-bottom:1px solid #dfe4ea;border-radius:0;padding:13px 8px}
#intranet-authority-reconciliation-root .intranet-authority-reconciliation-accordion.is-open>.intranet-authority-reconciliation-accordion-toggle{background:#f7f9fb;border-left:3px solid #405e73;padding-left:9px}
#intranet-authority-reconciliation-root .intranet-authority-reconciliation-accordion-body{border:0;padding:12px 4px 18px}
.ra2{container-type:inline-size;color:#243342;font-size:13px;line-height:1.55;overflow-wrap:anywhere}.ra2-header{display:flex;align-items:flex-start;gap:15px;padding:8px 0 20px}.ra2-header h2{font-size:clamp(20px,4cqw,30px);margin:3px 0;font-weight:700;letter-spacing:-.025em;line-height:1.15}.ra2-header p{margin:5px 0}.ra2-kicker{font-size:10px;letter-spacing:.11em;color:#687888;font-weight:700}.ra2-portrait{width:100px;height:130px;object-fit:contain;background:#f2f4f6;border-radius:4px;flex-shrink:0}.ra2-placeholder{display:grid;place-items:center;font-size:11px;color:#687888}.ra2-caption,.ra2 small{color:#657482;font-size:11px}.ra2-nav{display:flex;flex-wrap:wrap;border-bottom:1px solid #dce2e7;gap:4px;margin-bottom:16px}.ra2-nav button{background:transparent;border:0;border-bottom:2px solid transparent;padding:8px 10px;color:#4a5967;font-weight:600;cursor:pointer}.ra2-nav button[aria-pressed=true]{border-bottom-color:#34556d;color:#203e55}.ra2-pane[hidden]{display:none!important}.ra2 h3{font-size:14px;font-weight:700;margin:18px 0 7px;color:#263c4e}.ra2-facts>div,.ra2-row{display:flex;gap:12px;justify-content:space-between;border-bottom:1px solid #e8edf0;padding:8px 0;align-items:start}.ra2-facts b{flex:0 0 35%;font-size:11px;color:#637381;font-weight:600}.ra2-facts span{flex:1;min-width:0}.ra2-btn{background:#fff;border:1px solid #aebcc7;color:#294a63;border-radius:4px;padding:5px 9px;font-size:11px;cursor:pointer;flex-shrink:0}.ra2-btn:hover{background:#f0f4f7}.ra2 textarea,.ra2-filter{width:100%;margin:8px 0;padding:8px;border:1px solid #cbd4dc;border-radius:4px}.ra2-property{border-bottom:1px solid #e3e8ec;padding:7px 0}.ra2-property summary{cursor:pointer;font-weight:600}.ra2-property small{font-weight:400}.ra2-statement{padding:9px 10px;border-left:2px solid #e0e6ea;margin:5px 0}.ra2-warning{border-left:3px solid #aa792e;padding:8px 10px;margin:6px 0;background:#fffaf1;color:#60451e;font-size:12px}.ra2-feedback{margin-top:8px;font-size:12px;color:#34556d}.ra2 pre{white-space:pre-wrap;overflow-wrap:anywhere;max-height:300px;overflow:auto}.ra2-manual{padding:9px 0;margin:0 0 12px;border-bottom:1px solid #e8edf0;font-size:12px}.ra2-manual input{min-width:0;width:100%;flex:1}.ra2-manual .ra2-row{flex-wrap:wrap}.ra2 a{color:#275b80}.ra2 button:focus-visible,.ra2 summary:focus-visible{outline:2px solid #34556d;outline-offset:2px}@container(max-width:370px){.ra2-header{gap:9px}.ra2-portrait{width:70px;height:95px}.ra2-facts>div{flex-direction:column;gap:2px}.ra2-row{flex-wrap:wrap}}


/* v2.1: one navigation level; editorial white layout */
#intranet-authority-reconciliation-body{background:#fff;padding:0 18px 22px}
.ra21-top{position:sticky;top:0;z-index:5;background:#fff;padding:12px 0 7px;border-bottom:1px solid #e6eaee;margin-bottom:16px}
.ra21-localname{font-size:15px;font-weight:700;color:#253746;overflow-wrap:anywhere}
.ra21-nav{display:flex;gap:3px;flex-wrap:wrap;margin-top:8px}
.ra21-nav button{border:0;border-bottom:2px solid transparent;background:transparent;padding:8px 7px;font-size:12px;color:#596775;font-weight:600;cursor:pointer}
.ra21-nav button[aria-pressed=true]{color:#173e58;border-bottom-color:#34556d}.ra21-nav .ra21-reconcile{margin-left:auto;border:1px solid #cbd4dc;border-radius:4px;padding:5px 8px;align-self:center;font-size:11px}.ra21-nav .ra21-reconcile[aria-pressed=true]{background:#edf3f7;border-color:#7892a6}
.ra21-screen[hidden]{display:none!important}.ra21-screen{min-width:0}
#ra21-status{font-size:12px;color:#35566e;line-height:1.4;overflow-wrap:anywhere}#ra21-status:empty{display:none}
.ra21-more{margin:12px 0;border-bottom:1px solid #e6eaee;padding:8px 0}.ra21-more>summary{cursor:pointer;font-weight:600;color:#344b5c;font-size:13px}
.ra21-section{margin:18px 0}.ra21-section h3{margin:0 0 6px}.ra21-action{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;padding:8px 0;border-bottom:1px solid #edf0f2}.ra21-action>div:first-child{min-width:0;flex:1}.ra21-action .ra2-btn{white-space:nowrap}.ra21-present{font-size:11px;color:#287451;white-space:nowrap}.ra21-muted{font-size:11px;color:#697784}.ra21-editgrid{display:grid;grid-template-columns:1fr 1fr;gap:6px}.ra21-editgrid label{font-size:11px;color:#586978}.ra21-editgrid input{width:100%;min-width:0;border:1px solid #cbd4dc;padding:6px;border-radius:4px}.ra21-batch{margin-top:12px;padding:12px 0;border-top:1px solid #e1e6eb;display:flex;gap:8px;align-items:center;flex-wrap:wrap}.ra21-batch .ra2-btn{font-weight:600}.ra21-note{width:100%;min-height:70px}.ra21-screen .intranet-authority-reconciliation-source-grid{gap:20px}.ra21-screen .intranet-authority-reconciliation-box{border:0;border-top:1px solid #dfe5e9;border-radius:0}.ra21-screen .intranet-authority-reconciliation-box-head,.ra21-screen .intranet-authority-reconciliation-box-body{padding-left:0;padding-right:0}.ra21-screen .ra2-header{padding-bottom:12px}.ra21-screen .ra2-warning{background:#fff;border-left-width:2px}.ra21-screen .ra2-facts>div{padding:7px 0}.ra21-screen .ra2-nav{display:none}
`;

    function instalarEstilos() {
        if (document.getElementById("intranet-authority-reconciliation-styles")) return;

        var style = document.createElement("style");
        style.id = "intranet-authority-reconciliation-styles";
        style.type = "text/css";
        style.textContent = INTRANET_AUTHORITY_RECONCILIATION_CSS;
        document.head.appendChild(style);
    }

    /* ======================================================
       JAVASCRIPT / COMPORTAMENTO
       ====================================================== */

    $(document).ready(function () {
        if (!paginaAtualEhEditorAutoridade()) return;

        var CONFIG = {
            maxResultadosWikidata: 50,
            maxMostrarWikidata: 8,
            maxResultadosVIAF: 8,
            timeout: 10000,
            larguraPainel: "42vw",
            larguraMinima: 340,
            larguraMaxima: 980,
            larguraMaximaViewport: 0.72,
            storageKeyLargura: "intranet-authority-reconciliation-panel-width",
            idiomaPrincipal: "pt",
            idiomasFallback: ["pt", "en"],
            wikidataHumanQid: "Q5",
            maxTermLength: 200,
            permitirFallbackJsonpVIAF: false
        };

        var STATE = {
            authority: null,
            aberto: false,
            xhr: [],
            tokenPesquisa: 0,
            entidadeAtual: null,
            qidAtual: "",
            cacheEntidades: {},
            cacheLabels: {},
            // Mantém a última pesquisa visível mesmo quando o painel é reconstruído.
            pesquisaPersistente: null,
            larguraPainelPx: 0,
            redimensionando: false,
            obrasCarregadas: false,
            obrasLigadasPreload: null,
            obrasPrecarregadasAuthid: "",
            obrasPreloadEmCurso: false,
            obrasPesquisaUrl: "",
            obrasProblemas: [],
            obrasFiltroProblema: "todos",
            obrasFiltroTexto: "",
            obrasResolucaoAberta: {},
            obrasNaoAnalisadas: 0
        };

        // Rótulos usados pelo parser UNIMARC. Têm de estar inicializados ANTES
        // da primeira chamada a atualizarAuthorityState(), porque essa leitura ocorre
        // imediatamente durante o arranque do módulo.
        var ROTULOS_SUBCAMPOS_PESSOA = {
            a: ["Palavra de ordem", "Elemento de entrada", "Entry element"],
            b: ["Outra parte do nome", "Parte do nome", "Part of name other than entry element"],
            c: ["Aditamentos ao nome", "Adições ao nome", "Adicoes ao nome", "Qualificação", "Qualificacao", "Additions to name"],
            f: ["Datas", "Datas associadas ao nome", "Dates"]
        };

        // Inicialização: estilos -> UI -> eventos -> leitura do registo -> estado inicial.
        instalarEstilos();
        instalarInterface();
        bindEventos();
        v2Bind();
        atualizarAuthorityState();
        sincronizarInterfaceInicial();
        window.addEventListener("resize", alinharBotaoComTitulo);

        /* ======================================================
           CONTEXTO / ESTADO
           ====================================================== */

        function paginaAtualEhEditorAutoridade() {
            var path = window.location.pathname || "";
            var params = new URLSearchParams(window.location.search || "");
            var pagina = path.indexOf("/authorities/authorities.pl") !== -1;
            return pagina && (!!params.get("authid") || params.has("authtypecode"));
        }

        function obterAuthidAtual() {
            var params = new URLSearchParams(window.location.search || "");
            var authid = params.get("authid") || "";
            return /^\d+$/.test(authid) ? authid : "";
        }

        function detectarTipoAutoridade() {
            var params = new URLSearchParams(window.location.search || "");
            var code = limparTexto(params.get("authtypecode") || "").toUpperCase();

            if (/PERS|PERSON|PESS|NP|NAME_PERSON/.test(code)) return "person";
            if (obterCampo200Autoridade().length) return "person";

            return "unknown";
        }

        function atualizarAuthorityState() {
            STATE.authority = obterDadosAutoridade();
        }

        /**
         * Constrói o estado local da autoridade a partir do UNIMARC visível no editor.
         * O nome pessoal deixa de depender de uma combinação fixa: $a é obrigatório,
         * enquanto $b e $c são incorporados apenas quando existem.
         */
        function obterDadosAutoridade() {
            var campo200 = obterCampo200Autoridade();
            var nomeA = obterSubcampoPessoa(campo200, "a");
            var nomeB = obterSubcampoPessoa(campo200, "b");
            var nomeC = obterSubcampoPessoa(campo200, "c");
            var datas = obterSubcampoPessoa(campo200, "f");
            var nome = construirFormaNaturalPessoa(nomeA, nomeB, nomeC);
            var ids017 = obterIdentificadores017Atuais();
            var variantes400 = obterVariantes400Atuais();

            return {
                authid: obterAuthidAtual(),
                tipo: detectarTipoAutoridade(),
                campo200: campo200,
                nomeA: nomeA,
                nomeB: nomeB,
                nomeC: nomeC,
                nome: nome,
                datas: datas,
                variantes400: variantes400,
                ids017: ids017,
                wikidata: ids017.filter(function (id) { return id.tipo === "wikidata"; }),
                viaf: ids017.filter(function (id) { return id.tipo === "viaf" && /^\d+$/.test(limparTexto(id.valor)) && limparTexto(id.fonte).toLowerCase() === "viaf"; })
            };
        }

        function sincronizarInterfaceInicial() {
            var authority = STATE.authority || {};
            var qid = primeiroQidValido(authority.wikidata || []);

            // A pesquisa de identidade parte SEMPRE da forma autorizada do campo 200.
            // As variantes 400 servem apenas para aliases/pseudónimos e nunca para definir o termo inicial.
            if ($("#intranet-authority-reconciliation-term").length) $("#intranet-authority-reconciliation-term").val(authority.nome || "");
            atualizarResumoLateral();
            STATE.qidAtual = qid || "";
            renderModoPesquisa();

            if (qid) {
                carregarEntidadeWikidata(qid, function (entidade) {
                    if (entidade) STATE.entidadeAtual = entidade;
                });
            }
        }

        function primeiroQidValido(lista) {
            for (var i = 0; i < lista.length; i++) {
                var qid = String(lista[i].valor || "").toUpperCase();
                if (/^Q\d+$/.test(qid)) return qid;
            }
            return "";
        }

        /* ======================================================
           INTERFACE LATERAL
           ====================================================== */

        /** Cria a estrutura HTML do módulo. Os estilos estão concentrados no bloco INTRANET_AUTHORITY_RECONCILIATION_CSS. */
        function instalarInterface() {
            $("#intranet-authority-reconciliation-root, #intranet-authority-reconciliation-tab").remove();
            $("body").removeClass("intranet-authority-reconciliation-docked intranet-authority-reconciliation-resizing");
            document.documentElement.style.removeProperty("--intranet-authority-reconciliation-dock-width");

            var html = '' +
                '<aside id="intranet-authority-reconciliation-root" aria-hidden="true">' +
                    '<div class="intranet-authority-reconciliation-head">' +
                        '<div class="intranet-authority-reconciliation-brand"><strong id="intranet-authority-reconciliation-heading">Autoridade #</strong></div>' +
                        '<button type="button" class="intranet-authority-reconciliation-close" id="intranet-authority-reconciliation-close" aria-label="Fechar">×</button>' +
                    '</div>' +
                    '<div class="intranet-authority-reconciliation-body" id="intranet-authority-reconciliation-body"></div>' +
                    '<div id="intranet-authority-reconciliation-resizer" role="separator" aria-orientation="vertical" aria-label="Redimensionar painel Identificadores" tabindex="0"></div>' +
                '</aside>';

            $("body").append(html);
            instalarBotaoAbertura();
            STATE.larguraPainelPx = obterLarguraInicialPainel();
            definirLarguraPainel(STATE.larguraPainelPx, false);
            alinharBotaoComTitulo();
        }

        /*
         * Botão discreto junto ao título "Modificar autoridade…".
         * Mantém o mesmo id para preservar toda a lógica de abertura existente.
         */
        function instalarBotaoAbertura() {
            /*
             * O botão é sempre filho direto do BODY.
             * Não o colocamos dentro do H1 porque o conteúdo principal pode mudar
             * de posição quando o painel é acoplado/desacoplado ou quando há scroll.
             */
            var $botao = $('<button type="button" id="intranet-authority-reconciliation-tab" aria-controls="intranet-authority-reconciliation-root" aria-expanded="false" aria-label="Abrir Identificadores" title="Abrir Identificadores">››</button>');
            $("body").append($botao);
        }


        function alinharBotaoComTitulo() {
            var tab = document.getElementById("intranet-authority-reconciliation-tab");
            if (!tab) return;

            /*
             * A posição vertical é calculada apenas uma vez.
             * O botão é position:fixed e deve permanecer sempre na mesma altura
             * do viewport, mesmo que o utilizador faça scroll com o painel aberto.
             *
             * Isto evita que os eventos "resize" disparados ao abrir/fechar o dock
             * recalcularem a posição quando o título já saiu do ecrã.
             */
            if (tab.dataset.intranetAuthorityReconciliationFixedTop) {
                tab.style.top = tab.dataset.intranetAuthorityReconciliationFixedTop;
                return;
            }

            var candidatos = [
                "#toolbar + h1",
                "#breadcrumbs + h1",
                "main h1",
                ".main h1",
                "#main h1",
                "h1"
            ];

            var titulo = null;
            for (var i = 0; i < candidatos.length; i++) {
                var el = document.querySelector(candidatos[i]);
                if (el && /Modificar autoridade/i.test(limparTexto(el.textContent || ""))) {
                    titulo = el;
                    break;
                }
            }

            if (!titulo) {
                var h1s = document.querySelectorAll("h1");
                for (var j = 0; j < h1s.length; j++) {
                    if (/Modificar autoridade/i.test(limparTexto(h1s[j].textContent || ""))) {
                        titulo = h1s[j];
                        break;
                    }
                }
            }

            if (!titulo) return;

            var rect = titulo.getBoundingClientRect();
            var top = Math.max(
                6,
                Math.round(rect.top + (rect.height - tab.offsetHeight) / 2)
            );

            var fixedTop = top + "px";
            tab.dataset.intranetAuthorityReconciliationFixedTop = fixedTop;
            tab.style.top = fixedTop;
        }

        function restaurarPosicaoInicialBotao() {
            var tab = document.getElementById("intranet-authority-reconciliation-tab");
            if (!tab) return;

            /*
             * Reposição absoluta do controlo:
             * - sempre encostado ao lado esquerdo;
             * - sempre na altura calculada inicialmente.
             */
            tab.style.left = "0px";

            if (tab.dataset.intranetAuthorityReconciliationFixedTop) {
                tab.style.top = tab.dataset.intranetAuthorityReconciliationFixedTop;
            } else {
                alinharBotaoComTitulo();
            }
        }

        function abrirPainel() {
            STATE.aberto = true;
            $("#intranet-authority-reconciliation-root").addClass("intranet-authority-reconciliation-open").attr("aria-hidden", "false");
            $("#intranet-authority-reconciliation-tab").attr("aria-expanded", "true").hide();
            aplicarDockLayout();
            atualizarAuthorityState();
            atualizarResumoLateral();

            var qid = primeiroQidValido((STATE.authority && STATE.authority.wikidata) || []);
            STATE.qidAtual = qid || "";
            renderModoPesquisa();

            if (qid && (!STATE.entidadeAtual || STATE.qidAtual !== qid)) {
                carregarEntidadeWikidata(qid, function (entidade) {
                    if (entidade) STATE.entidadeAtual = entidade;
                });
            }
        }

        function fecharPainel() {
            STATE.aberto = false;
            STATE.v2Token=(STATE.v2Token||0)+1; STATE.v2Entity=null; STATE.v2Map={};

            // Cancela pedidos pendentes para evitar alterações de UI após fechar o painel.
            abortarPedidos();

            $("#intranet-authority-reconciliation-root")
                .removeClass("intranet-authority-reconciliation-open")
                .attr("aria-hidden", "true");

            /*
             * Primeiro retiramos o dock. Só depois mostramos e recolocamos o botão.
             * Desta forma nenhuma regra de body.intranet-authority-reconciliation-docked consegue deixar
             * o botão na posição deslocada do painel.
             */
            removerDockLayout();

            var $tab = $("#intranet-authority-reconciliation-tab");
            $tab.attr("aria-expanded", "false").show();

            restaurarPosicaoInicialBotao();

            /*
             * Reaplica no frame seguinte porque a remoção do padding/transition do
             * BODY pode terminar depois da instrução acima.
             */
            requestAnimationFrame(function () {
                restaurarPosicaoInicialBotao();
            });
        }

        function obterLimitesLarguraPainel() {
            var vw = Math.max(document.documentElement.clientWidth || 0, window.innerWidth || 0);
            var min = Math.min(CONFIG.larguraMinima, Math.max(260, vw - 120));
            var max = Math.min(CONFIG.larguraMaxima, Math.floor(vw * CONFIG.larguraMaximaViewport));
            if (max < min) max = min;
            return { min: min, max: max };
        }

        function obterLarguraInicialPainel() {
            var limites = obterLimitesLarguraPainel();
            var guardada = 0;
            try {
                guardada = parseInt(window.localStorage.getItem(CONFIG.storageKeyLargura) || "0", 10) || 0;
            } catch (e) {}

            if (guardada) return Math.max(limites.min, Math.min(limites.max, guardada));

            var root = document.getElementById("intranet-authority-reconciliation-root");
            var medida = root ? Math.round(root.getBoundingClientRect().width || 0) : 0;
            if (!medida) medida = Math.round((window.innerWidth || 1200) * 0.42);
            return Math.max(limites.min, Math.min(limites.max, medida));
        }

        function definirLarguraPainel(px, persistir) {
            var limites = obterLimitesLarguraPainel();
            px = Math.round(Math.max(limites.min, Math.min(limites.max, Number(px) || limites.min)));

            STATE.larguraPainelPx = px;
            document.documentElement.style.setProperty("--intranet-authority-reconciliation-dock-width", px + "px");

            if (persistir) {
                try { window.localStorage.setItem(CONFIG.storageKeyLargura, String(px)); } catch (e) {}
            }

            if (STATE.aberto && !window.matchMedia("(max-width: 800px)").matches) {
                $("body").addClass("intranet-authority-reconciliation-docked");
            }
        }

        function aplicarDockLayout() {
            if (window.matchMedia && window.matchMedia("(max-width: 800px)").matches) {
                removerDockLayout(false);
                return;
            }

            if (!STATE.larguraPainelPx) STATE.larguraPainelPx = obterLarguraInicialPainel();
            definirLarguraPainel(STATE.larguraPainelPx, false);
            $("body").addClass("intranet-authority-reconciliation-docked");

            try { window.dispatchEvent(new Event("resize")); } catch (e) {}
        }

        function removerDockLayout(limparLargura) {
            $("body").removeClass("intranet-authority-reconciliation-docked intranet-authority-reconciliation-resizing");
            if (limparLargura === true) {
                document.documentElement.style.removeProperty("--intranet-authority-reconciliation-dock-width");
            }
            STATE.redimensionando = false;
            try { window.dispatchEvent(new Event("resize")); } catch (e) {}
        }

        function iniciarRedimensionamento(e) {
            if (!STATE.aberto) return;
            if (window.matchMedia && window.matchMedia("(max-width: 800px)").matches) return;

            e.preventDefault();
            STATE.redimensionando = true;
            $("body").addClass("intranet-authority-reconciliation-resizing");

            var pointerId = e.pointerId;
            var handle = e.currentTarget;
            try {
                if (handle.setPointerCapture && pointerId !== undefined) handle.setPointerCapture(pointerId);
            } catch (_e) {}
        }

        function moverRedimensionamento(e) {
            if (!STATE.redimensionando) return;
            e.preventDefault();

            // O painel está ancorado à esquerda: clientX é diretamente a nova largura.
            definirLarguraPainel(e.clientX, false);

            // Alguns componentes do Koha recalculam dimensões ao receber resize.
            try { window.dispatchEvent(new Event("resize")); } catch (_e) {}
        }

        function terminarRedimensionamento(e) {
            if (!STATE.redimensionando) return;
            STATE.redimensionando = false;
            $("body").removeClass("intranet-authority-reconciliation-resizing");
            definirLarguraPainel(STATE.larguraPainelPx, true);

            try {
                var handle = document.getElementById("intranet-authority-reconciliation-resizer");
                if (handle && handle.releasePointerCapture && e && e.pointerId !== undefined) {
                    handle.releasePointerCapture(e.pointerId);
                }
            } catch (_e) {}

            try { window.dispatchEvent(new Event("resize")); } catch (_e) {}
        }

        function redimensionarPorTeclado(e) {
            if (!STATE.aberto) return;
            if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
            e.preventDefault();
            var passo = e.shiftKey ? 50 : 20;
            var largura = STATE.larguraPainelPx || obterLarguraInicialPainel();
            largura += e.key === "ArrowRight" ? passo : -passo;
            definirLarguraPainel(largura, true);
            try { window.dispatchEvent(new Event("resize")); } catch (_e) {}
        }

        function atualizarResumoLateral() {
            var a = STATE.authority || {};
            $("#intranet-authority-reconciliation-heading").text("Autoridade #" + (a.authid || "—"));
        }

        function renderModoPesquisa() {
            STATE.obrasCarregadas = false;
            STATE.obrasProblemas = [];
            STATE.obrasFiltroProblema = "todos";
            STATE.obrasFiltroTexto = "";
            STATE.obrasResolucaoAberta = {};
            STATE.obrasNaoAnalisadas = 0;
            var a = STATE.authority || {};
            var qid = primeiroQidValido(a.wikidata || []);
            var pesquisa = '' +
                '<div class="intranet-authority-reconciliation-searchbar"><input type="text" id="intranet-authority-reconciliation-term" autocomplete="off" placeholder="Nome da autoridade"></div>' +
                '<div class="intranet-authority-reconciliation-toolbar intranet-authority-reconciliation-search-actions"><button type="button" class="intranet-authority-reconciliation-btn intranet-authority-reconciliation-primary" id="intranet-authority-reconciliation-search">Pesquisar Wikidata + VIAF</button></div>' +
                '<div class="intranet-authority-reconciliation-state" id="intranet-authority-reconciliation-state">Confirme sempre a identidade antes de aplicar um identificador.</div>' +
                '<details class="ra2-manual"><summary>Inserir identificador confirmado manualmente</summary><div class="ra2-row"><select id="ra2-manual-source" aria-label="Fonte"><option value="wikidata">Wikidata</option><option value="viaf">VIAF</option></select><input id="ra2-manual-id" type="text" aria-label="Identificador" placeholder="QID ou VIAF"><button type="button" class="ra2-btn" id="ra2-manual-apply">Confirmar 017</button></div><p class="ra2-caption">Consultar primeiro a fonte. Não é feita correspondência automática pelo identificador.</p><a href="https://viaf.org/" target="_blank" rel="noopener noreferrer">Pesquisar no VIAF</a> · <a href="https://www.wikidata.org/" target="_blank" rel="noopener noreferrer">Pesquisar no Wikidata</a></details>' +
                '<div class="intranet-authority-reconciliation-source-grid">' +
                    '<section class="intranet-authority-reconciliation-box"><div class="intranet-authority-reconciliation-box-head"><strong>Wikidata</strong></div><div class="intranet-authority-reconciliation-box-body" id="intranet-authority-reconciliation-wikidata"><div class="intranet-authority-reconciliation-empty">Aguardando pesquisa.</div></div><div id="intranet-authority-reconciliation-create-area"></div></section>' +
                    '<section class="intranet-authority-reconciliation-box"><div class="intranet-authority-reconciliation-box-head"><strong>VIAF</strong></div><div class="intranet-authority-reconciliation-box-body" id="intranet-authority-reconciliation-viaf"><div class="intranet-authority-reconciliation-empty">Aguardando pesquisa.</div></div></section>' +
                '</div>';

            var html = '<div class="ra21-top"><div class="ra21-localname">'+escaparHTML(a.nome || 'Nova autoridade')+'</div><div class="ra2-caption">'+escaparHTML(a.datas || '')+'</div><div class="ra21-nav" aria-label="Áreas de trabalho"><button type="button" data-ra21-view="bio">Identidade</button><button type="button" data-ra21-view="local">UNIMARC</button><button type="button" data-ra21-view="works">Obras <span id="ra21-count"></span></button><button type="button" class="ra21-reconcile" data-ra21-view="search">Reconciliar / rever identidade</button></div><div id="ra21-status" role="status" aria-live="polite"></div></div>';
            html += '<section class="ra21-screen" data-ra21-screen="search">'+pesquisa+'<details class="ra21-more"><summary>Orientações sobre o nome</summary><div id="ra21-search-validation"></div></details></section>';
            html += '<section class="ra21-screen" data-ra21-screen="graph" hidden><div id="intranet-authority-reconciliation-graph-area" class="intranet-authority-reconciliation-graph-slot" data-qid="'+escaparAttr(qid || '')+'"></div></section>';
            html += '<section class="ra21-screen" data-ra21-screen="works" hidden><div id="intranet-authority-reconciliation-works"><div class="intranet-authority-reconciliation-empty">A verificar obras ligadas…</div></div></section>';
            $("#intranet-authority-reconciliation-body").html(html);
            preencherPesquisa(a.nome || "");
            if (STATE.pesquisaPersistente) restaurarEstadoResultadosPesquisa(STATE.pesquisaPersistente);
            STATE.v2Token=(STATE.v2Token||0)+1; STATE.v2Entity=null; STATE.v2Map={};
            precarregarResumoObras();
            ra21View(qid?'bio':'search');
            v2RenderValidation(null,{});
        }

        function ra21View(view) {
            var $body=$('#intranet-authority-reconciliation-body'), $area=$('#intranet-authority-reconciliation-graph-area');
            var q=primeiroQidValido((STATE.authority&&STATE.authority.wikidata)||[]);
            STATE.ra21View=view;
            $body.find('[data-ra21-view]').attr('aria-pressed','false').filter('[data-ra21-view="'+view+'"]').attr('aria-pressed','true');
            $body.find('[data-ra21-screen]').prop('hidden',true).filter('[data-ra21-screen="'+(view==='bio'||view==='local'?'graph':view)+'"]').prop('hidden',false);
            if(view==='works'){if(STATE.aberto)carregarObrasCatalogo();return;}
            if(view==='bio'||view==='local'){
                if(q){if(STATE.aberto)carregarGrafoAccordion();}
                else if(!$area.find('.ra21-unlinked').length){$area.html('<div class="ra21-unlinked"><h3>Registo local</h3><p class="ra2-caption">Sem ligação Wikidata. Pode consultar ou editar o UNIMARC; para obter propostas externas, comece pela reconciliação.</p><div id="ra2-validation"></div><div class="ra2-local"></div><button type="button" class="ra2-btn" data-ra21-view="search">Reconciliar identidade</button></div>');v2RenderLocal({claims:{}},{},$area);v2RenderValidation(null,{});}
                $area.find('[data-ra2-pane]').prop('hidden',true).filter('[data-ra2-pane="'+view+'"]').prop('hidden',false);
                if(view==='local'&&STATE.v2Entity)v2RenderLocal(STATE.v2Entity,STATE.v2Map||{},$area);
            }
        }

        function criarAccordion(id, titulo, subtitulo, aberto, conteudo) {
            return '<section class="intranet-authority-reconciliation-accordion' + (aberto ? ' is-open' : '') + '" data-accordion="' + escaparAttr(id) + '">' +
                '<div class="intranet-authority-reconciliation-accordion-toggle" role="button" tabindex="0" aria-expanded="' + (aberto ? 'true' : 'false') + '">' +
                    '<span class="intranet-authority-reconciliation-accordion-copy"><span class="intranet-authority-reconciliation-accordion-title">' + escaparHTML(titulo) + '</span><span class="intranet-authority-reconciliation-accordion-sub">' + escaparHTML(subtitulo || '') + '</span></span>' +
                    '<span class="intranet-authority-reconciliation-accordion-chevron" aria-hidden="true"></span>' +
                '</div>' +
                '<div class="intranet-authority-reconciliation-accordion-body">' + conteudo + '</div>' +
            '</section>';
        }



        /* V2: leitura semântica, validação onomástica e enriquecimento assistido.
           A reconciliação e a gravação nativas permanecem independentes. */
        function v2Fields(tag, code) {
            return $('[name^="tag_'+tag+'_subfield_'+code+'_"]').filter('input:not([type=hidden]),textarea,select').filter(function(){return !$(this).closest('#intranet-authority-reconciliation-root').length;});
        }
        function v2Values(tag, code) { return v2Fields(tag,code).map(function(){return limparTexto($(this).val());}).get().filter(Boolean); }
        function v2Norm(s) { return String(s||'').normalize('NFC').toLocaleLowerCase().replace(/\s+/g,' ').trim(); }
        function v2Claims(e,p) { return ((e.claims||{})[p]||[]).filter(function(c){return c.rank!=='deprecated' && c.mainsnak && c.mainsnak.snaktype==='value' && c.mainsnak.datavalue;}); }
        function v2Raw(e,p) { return v2Claims(e,p).map(function(c){return c.mainsnak.datavalue.value;}); }
        function v2Label(e,id) { return obterLabelEntidade(e)||id||''; }
        function v2Link(url, label) { try { var u=new URL(url); if(!/^https?:$/.test(u.protocol)||u.username||u.password) return escaparHTML(label); return '<a href="'+escaparAttr(u.href)+'" target="_blank" rel="noopener noreferrer">'+escaparHTML(label)+'</a>'; } catch(_) { return escaparHTML(label); } }
        function v2Date(v) {
            if(!v||!v.time)return ''; var m=String(v.time).match(/^([+-])(\d+)-(\d\d)-(\d\d)T/); if(!m)return v.time;
            var y=String(Number(m[2]))+(m[1]==='-'?' a.C.':'');
            if(v.precision<9)return 'Data aproximada: '+y+' (precisão Wikidata '+v.precision+')';
            if(v.precision===9)return y;
            if(v.precision===10)return m[3]+'/'+y;
            return m[4]+'/'+m[3]+'/'+y;
        }
        function v2Text(v,map) {
            if(v===null||v===undefined)return ''; if(typeof v!=='object')return String(v);
            if(v.id)return v2Label(map[v.id],v.id); if(v.time)return v2Date(v); if(v.text!==undefined)return v.text+(v.language?' ['+v.language+']':'');
            if(v.amount!==undefined){var unit=String(v.unit||'').split('/').pop();return v.amount+(unit&&unit!=='1'?' '+v2Label(map[unit],unit):'')+(v.lowerBound&&v.upperBound&&v.lowerBound!==v.upperBound?' ['+v.lowerBound+'; '+v.upperBound+']':'');}
            if(v.latitude!==undefined)return v.latitude+', '+v.longitude;
            return JSON.stringify(v);
        }
        function v2Snak(s,map) { if(!s)return ''; if(s.snaktype==='somevalue')return 'Valor desconhecido'; if(s.snaktype==='novalue')return 'Sem valor'; return v2Text(s.datavalue&&s.datavalue.value,map); }
        function v2Collect(e) {
            var ids=new Set(); function snak(s){if(!s)return; if(s.property)ids.add(s.property); var v=s.datavalue&&s.datavalue.value;if(v&&v.id)ids.add(v.id); if(v&&v.unit&&/Q\d+$/.test(v.unit))ids.add(v.unit.split('/').pop());}
            Object.keys(e.claims||{}).forEach(function(p){ids.add(p);e.claims[p].forEach(function(c){snak(c.mainsnak);Object.values(c.qualifiers||{}).forEach(function(a){a.forEach(snak);});(c.references||[]).forEach(function(r){Object.values(r.snaks||{}).forEach(function(a){a.forEach(snak);});});});});
            return Array.from(ids).filter(function(id){return /^[PQ]\d+$/.test(id);});
        }
        function v2Fetch(ids, props, done) {
            var result={}, chunks=[]; STATE.v2Cache=STATE.v2Cache||{}; var cache=STATE.v2Cache[props]||(STATE.v2Cache[props]={});ids=Array.from(new Set(ids)).filter(function(id){if(cache[id]){result[id]=cache[id];return false;}return true;}); for(var i=0;i<ids.length;i+=40)chunks.push(ids.slice(i,i+40));
            var failed=0, generation=STATE.v2Token; function next(){if(generation!==STATE.v2Token){return;}if(!chunks.length){done(result,failed);return;}var batch=chunks.shift();var req=$.ajax({url:'https://www.wikidata.org/w/api.php',dataType:'json',timeout:CONFIG.timeout,data:{action:'wbgetentities',format:'json',ids:batch.join('|'),props:props,languages:'pt|en',languagefallback:1,origin:'*'}}).done(function(d){if(d.error){failed++;}else {Object.assign(result,d.entities||{});Object.assign(cache,d.entities||{});}}).fail(function(_,status){failed++;if(status==='abort')chunks=[];}).always(next);}

            next();
        }
        function v2Onomastic(e,map) {
            var a=v2Values('200','a')[0]||'', b=v2Values('200','b')[0]||'', current=a+(b?', '+b:'');
            var country=(e?v2Raw(e,'P27'):[]).map(function(v){return v.id;});
            var localCountries=v2Values('102','a').map(function(s){return s.toUpperCase();});
            var surnames=e?v2Raw(e,'P734').map(function(v){return obterLabelEntidade(map[v.id]);}).filter(Boolean):[], given=e?v2Raw(e,'P735').map(function(v){return obterLabelEntidade(map[v.id]);}).filter(Boolean):[];
            var second=e?v2Raw(e,'P1950').map(function(v){return obterLabelEntidade(map[v.id]);}).filter(Boolean):[];
            var items=[]; function add(id,msg,proposal){items.push({id:id,msg:msg,proposal:proposal||''});}
            function has(q,c){return country.includes(q)||localCountries.includes(c);}
            var name=(e?obterLabelEntidade(e):'')||[b,a].join(' ');
            var hispanic=has('Q29','ES')||['AR','BO','CL','CO','CR','CU','DO','EC','GT','HN','MX','NI','PA','PE','PR','PY','SV','UY','VE'].some(function(c){return localCountries.includes(c);})||['Q739','Q96','Q414','Q419','Q298','Q717','Q750','Q736','Q241','Q77','Q774','Q783','Q792','Q800','Q733','Q804','Q786'].some(function(q){return country.includes(q);});
            if(hispanic){var first=surnames[0], candidate='';if(surnames.length===1&&second.length===1&&given.length===1&&v2Norm(first)!==v2Norm(second[0]))candidate=first+' '+second[0]+', '+given[0];add('N001','Tradição hispânica: verificar o primeiro apelido e conservar os apelidos subsequentes. Confirmar a forma usada nas publicações e na agência nacional.',candidate&&v2Norm(candidate)!==v2Norm(current)?candidate:'');}
            if(has('Q38','IT')||/\b(?:Della|Dalla|Dello)\s+\p{L}/u.test(name)){var it=name.match(/\b((?:De|Di|Della|Dalla|Del|Dello|Da)\s+\p{L}+(?:[-’']\p{L}+)*)$/iu);add('N003','Verificar partículas italianas: nos nomes modernos integram normalmente o apelido; os nomes históricos exigem outra análise.',surnames.length===1&&given.length===1&&v2Norm(a)!==v2Norm(surnames[0])?surnames[0]+', '+given[0]:'');}
            var east=has('Q148','CN')||has('Q17','JP')||has('Q884','KR')||has('Q423','KP')||has('Q865','TW')||localCountries.includes('HK')||/\p{Script=Han}|\p{Script=Hiragana}|\p{Script=Katakana}|\p{Script=Hangul}/u.test(name);
            if(east)add('N007–N009','Verificar a ordem do apelido e do nome pessoal, a romanização e a forma consagrada. Não inverter automaticamente.',surnames.length===1&&given.length===1&&v2Norm(a)!==v2Norm(surnames[0])?surnames[0]+', '+given[0]:'');
            if(has('Q881','VN'))add('N010','Nome vietnamita: verificar a prática catalográfica e o elemento de entrada; não aplicar uma regra de inversão genérica.');
            if(has('Q189','IS'))add('N011','Nome islandês: verificar a entrada pelo nome próprio e os patronímicos.');
            if(has('Q28','HU'))add('N012','Nome húngaro: a forma nacional geralmente começa pelo apelido. Confirmar a ordem.');
            if(has('Q142','FR')||has('Q183','DE')||has('Q55','NL')||/\b(?:van|von|de la|du|des|ter|ten)\b/i.test(name))add('N004–N006','Verificar artigos, preposições e partículas conforme a tradição linguística e a forma consagrada.');
            if(has('Q668','IN')||has('Q252','ID')||/\p{Script=Arabic}|\p{Script=Devanagari}/u.test(name))add('N013–N015','Estrutura onomástica potencialmente complexa: confirmar nome pessoal, patronímicos, nomes únicos e forma autorizada nas fontes.');
            if(surnames.length===1&&given.length===1&&a&&b&&v2Norm(a)===v2Norm(given[0])&&v2Norm(b)===v2Norm(surnames[0]))add('N022','O nome próprio e o apelido parecem trocados em relação às declarações Wikidata.',surnames[0]+', '+given[0]);
            if(v2Values('017','2').filter(function(v){return v.toLowerCase()==='wikidata';}).length>1)add('N026','Mais de uma ocorrência Wikidata no 017. Confirmar se existe uma única identidade.');
            if(!a)add('N000','O elemento de entrada 200$a está vazio.');
            var ind=$('#authoritytabs input[name^="tag_200_indicator2_"]').first().val(); if(a&&ind!==undefined&&(!['0','1'].includes(String(ind).trim())))add('N017','Verificar o segundo indicador do 200: 0 para entrada pelo nome próprio/ordem direta; 1 para entrada pelo apelido.');
            encontrarCampos400ParaAplicacao().forEach(function(c){var va=limparTexto(c.campoA.val()),vb=limparTexto(c.campoB.val());if(va&&v2Norm(va)===v2Norm(a)&&v2Norm(vb)===v2Norm(b))add('N018','Uma forma variante tem os mesmos elementos $a/$b do ponto de acesso. Verificar qualificadores e datas antes de eliminar.');});
            return items;
        }
        function v2RenderValidation(e,map) {
            var $p=$('#ra2-validation,#ra21-search-validation'); if(!$p.length)return; var list=v2Onomastic(e,map||{});
            var h='<div class="ra2-caption">Validação assistida, não certificação normativa. '+v2Link('https://www.ifla.org/g/cataloguing/names-of-persons/','IFLA · Names of Persons')+'</div>';
            h+=list.length?list.map(function(x){return '<div class="ra2-warning"><b>'+escaparHTML(x.id)+'</b> '+escaparHTML(x.msg)+(x.proposal?'<p><b>Forma candidata:</b> '+escaparHTML(x.proposal)+(x.proposal.split(',').length===2?' '+ra21Button('Preparar 200','candidate',x.proposal):'')+'</p>':'')+'</div>';}).join(''):'<p>Não foram detetados avisos pelas regras implementadas. Confirme a forma autorizada nas fontes.</p>';
            $p.html(h);
        }
        function v2WriteEmpty(tag,code,value) {
            if(!['102','340'].includes(tag)||code!=='a'||!value)return false;
            var $f=v2Fields(tag,code).filter(function(){return !this.disabled&&!this.readOnly&&!limparTexto($(this).val());}).filter(function(){return tag!=='102'||(this.tagName==='SELECT'&&Array.from(this.options).some(function(o){return o.value===value&&!o.disabled;}));}).first();
            if(!$f.length)return false; $f.val(value).trigger('input').trigger('change'); return String($f.val())===value;
        }
        // Contextual editing uses explicit native MARC controls; never saves the record.
        function ra21Editable(tag,code) {return v2Fields(tag,code).filter(function(){return !this.disabled&&!this.readOnly;});}
        function ra21Status(msg,err){setEstado(msg,err);}
        function ra21Commit(changes) {
            if(!changes.length||changes.some(function(c){return !c.el||!document.contains(c.el)||c.el.disabled||c.el.readOnly||String($(c.el).val()||'')!==c.old||(c.el.tagName==='SELECT'&&!Array.from(c.el.options).some(function(o){return o.value===c.value&&!o.disabled;}))||(c.el.maxLength>0&&c.value.length>c.el.maxLength);}))return false;
            var done=[];
            try{changes.forEach(function(c){done.push(c);$(c.el).val(c.value).trigger('input').trigger('change');if(String($(c.el).val()||'')!==c.value)throw Error('Valor não confirmado');});}
            catch(e){done.reverse().forEach(function(c){$(c.el).val(c.old).trigger('input').trigger('change');});return false;}
            STATE.ra21Undo=changes;return true;
        }
        function ra21Change(el,value){return {el:el,old:String($(el).val()||''),value:String(value)};}
        function ra21CountryOptions(e,map){var out=[];v2Raw(e,'P27').forEach(function(v){if(!v||!v.id)return;var country=map[v.id],label=v2Label(country,v.id);var codes=country?v2Raw(country,'P297').filter(function(c){return /^[A-Z]{2}$/.test(c);}):[];if(!codes.length)out.push({label:label,code:''});codes.forEach(function(code){if(!out.some(function(x){return x.code===code;}))out.push({label:label,code:code});});});return out;}
        function ra21DateProposal(e){function year(p){var claims=v2Claims(e,p),preferred=claims.filter(function(c){return c.rank==='preferred';});var all=claims.map(function(c){var v=c.mainsnak.datavalue.value;var m=v&&v.precision>=9&&String(v.time||'').match(/^\+(\d{4})-/);return m?m[1]:'';});var unique=Array.from(new Set(all));return unique.length===1&&unique[0]?unique[0]:'';}
            var b=year('P569'),d=year('P570');if(!b|| (v2Claims(e,'P570').length&&!d)|| (d&&d<b))return '';return b+'-'+d;}
        function ra21Note(e,map){var occ=v2Raw(e,'P106').map(function(v){return obterLabelEntidade(map[v.id]);}).filter(Boolean),born=v2Raw(e,'P569'),dead=v2Raw(e,'P570'),places=v2Raw(e,'P19').map(function(v){return obterLabelEntidade(map[v.id]);}).filter(Boolean),end=v2Raw(e,'P20').map(function(v){return obterLabelEntidade(map[v.id]);}).filter(Boolean);var parts=[];if(occ.length)parts.push('Atividade: '+occ.join('; ')+'.');if(born.length===1&&born[0].precision>=9)parts.push('Nascimento: '+v2Text(born[0],map)+(places.length===1?' ('+places[0]+')':'')+'.');if(dead.length===1&&dead[0].precision>=9)parts.push('Falecimento: '+v2Text(dead[0],map)+(end.length===1?' ('+end[0]+')':'')+'.');return parts.join(' ');}
        function ra21Row(label,val,action){return '<div class="ra21-action"><div><div class="ra2-caption">'+escaparHTML(label)+'</div><div>'+escaparHTML(val)+'</div></div>'+ (action||'')+'</div>';}
        function ra21Button(label,action,value){return '<button type="button" class="ra2-btn" data-ra21-action="'+escaparAttr(action)+'" data-value="'+escaparAttr(value||'')+'">'+escaparHTML(label)+'</button>';}
        function ra21Present(tag){return '<span class="ra21-present">✓ '+escaparHTML(tag)+'</span>';}
        function ra21IdRow(source,id){var ids=(STATE.authority&&STATE.authority.ids017||[]).filter(function(x){return v2Norm(x.fonte)===source;});var exists=ids.some(function(x){return v2Norm(x.valor)===v2Norm(id);});var action=exists?ra21Present('017'):ids.length?'<span class="ra21-muted">Rever 017</span>':'<button type="button" class="ra2-btn intranet-authority-reconciliation-apply" data-fonte="'+source+'" data-valor="'+escaparAttr(id)+'">+ 017</button>';return ra21Row(source==='viaf'?'VIAF · Wikidata':'Wikidata',id,action);}
        function ra21Context(e,map,area){var $p=area.find('.ra21-context');if(!$p.length)return;
            // Avoid losing a note the cataloguer is editing on routine revalidation.
            var note=$p.find('.ra21-bio-note').val(),hasDraft=$p.find('.ra21-bio-note').length,open=$p.find('details[open] > summary').map(function(){return $(this).text();}).get();
            var h='<section class="ra21-section"><h3>Identificação</h3>';
            var q=primeiroQidValido((STATE.authority&&STATE.authority.wikidata)||[]);if(q)h+=ra21IdRow('wikidata',q);
            var wdIds=v2Raw(e,'P214').filter(function(v){return /^\d+$/.test(v);});Array.from(new Set(wdIds)).forEach(function(id){h+=ra21IdRow('viaf',id);});(STATE.authority.viaf||[]).forEach(function(x){if(!wdIds.includes(x.valor))h+=ra21Row('VIAF · registo local',x.valor,ra21Present('017'));});
            ra21CountryOptions(e,map).forEach(function(x){var exists=v2Values('102','a').includes(x.code),allowed=ra21Editable('102','a').filter('select').toArray().some(function(el){return Array.from(el.options).some(function(o){return o.value===x.code&&!o.disabled;});});h+=ra21Row('Nacionalidade · Wikidata',x.label+(x.code?' · '+x.code:''),exists&&x.code?ra21Present('102'):x.code&&allowed?ra21Button('+ 102','country',x.code):'<span class="ra21-muted">Revisão manual</span>');});
            var date=ra21DateProposal(e),local=v2Values('200','f')[0]||'';if(date)h+=ra21Row('Datas · Wikidata'+(date.endsWith('-')?' (falecimento não confirmado)':''),date,local===date?ra21Present('200$f'):ra21Editable('200','f').length===1?ra21Button(local?'Rever 200$f':'+ 200$f','date',date):'<span class="ra21-muted">Subcampo indisponível</span>');
            [['P569','Nascimento'],['P570','Falecimento'],['P19','Local de nascimento'],['P20','Local de falecimento'],['P106','Ocupação']].forEach(function(pair){var vals=v2Claims(e,pair[0]).map(function(c){return v2Snak(c.mainsnak,map);}).filter(Boolean);if(vals.length)h+=ra21Row(pair[1]+' · Wikidata',Array.from(new Set(vals)).join(' · '));});
            var warnings=v2Onomastic(e,map);if(warnings.length)h+='<div class="ra2-warning">'+warnings.length+' orientação(ões) de validação. <button type="button" class="ra2-btn" data-ra21-view="local">Rever UNIMARC</button></div>';
            h+='</section>';
            var bio=ra21Note(e,map);if(bio){h+='<section class="ra21-section"><h3>Nota biográfica</h3><div class="ra2-caption">Wikidata · proposta editável</div><textarea class="ra21-bio-note" rows="3" aria-label="Proposta de nota biográfica">'+escaparHTML(hasDraft?note:bio)+'</textarea>'+ra21Button('+ 340','bio')+'</section>';}
            var aliases=Array.from(new Set(obterAliases(e).concat(v2Raw(e,'P742').filter(function(v){return typeof v==='string';}))));var existing=obterFormas400Existentes();var natural=STATE.authority&&STATE.authority.nome||'';
            aliases=aliases.filter(function(v){return v2Norm(v)!==v2Norm(natural);});if(aliases.length)h+='<details class="ra21-more"><summary>Formas alternativas · '+aliases.length+'</summary>'+aliases.map(function(v){return ra21Row('Wikidata · confirmar a mesma identidade',v,existing[normalizarForma400Comparacao(v)]?ra21Present('400'):ra21Button('+ 400','variant',v));}).join('')+'</details>';
            $p.html(h);$p.find('details').each(function(){if(open.includes($(this).children('summary').text()))this.open=true;});
        }
        function v2RenderLocal(e,map,area) {
            var $p=area.find('.ra2-local');if(!$p.length)return;
            var prev={},open=$p.find('details[open] > summary').map(function(){return $(this).text();}).get(),checked=$p.find('[data-ra21-batch]:checked').map(function(){return this.getAttribute('data-ra21-batch')+'|'+this.value;}).get();$p.find('[data-ra21-draft]').each(function(){prev[this.getAttribute('data-ra21-draft')]=this.value;});var h='<h3>Registo local</h3><div class="ra2-facts">';
            ['017','102','200','300','330','340','400','500','942'].forEach(function(t){var vals=[]; $('[name^="tag_'+t+'_subfield_"]').filter('input:not([type=hidden]),textarea,select').each(function(){var v=limparTexto($(this).val()),m=this.name.match(/_subfield_([^_]+)_/);if(v&&m)vals.push('$'+m[1]+' '+v);});h+='<div><b>'+t+'</b><span>'+escaparHTML(vals.join(' · ')||'Não preenchido')+'</span></div>';});h+='</div>';
            h+='<section class="ra21-section"><h3>Preenchimento seletivo</h3><p class="ra2-caption">Apenas campos vazios nesta operação. Os identificadores e as correções são confirmados individualmente.</p>';
            var options=ra21CountryOptions(e,map).filter(function(x){return x.code&&!v2Values('102','a').includes(x.code)&&ra21Editable('102','a').filter('select').toArray().some(function(el){return !$(el).val()&&Array.from(el.options).some(function(o){return o.value===x.code&&!o.disabled;});});});
            options.forEach(function(x){h+='<label class="ra21-action"><span>102$a · '+escaparHTML(x.label+' ('+x.code+')')+'</span><input type="checkbox" data-ra21-batch="country" value="'+escaparAttr(x.code)+'"></label>';});
            var date=ra21DateProposal(e);if(date&&ra21Editable('200','f').length===1&&!v2Values('200','f').length)h+='<label class="ra21-action"><span>200$f · '+escaparHTML(date)+'</span><input type="checkbox" data-ra21-batch="date" value="'+escaparAttr(date)+'"></label>';
            var note=ra21Note(e,map);if(note&&ra21Editable('340','a').toArray().some(function(el){return !limparTexto($(el).val());}))h+='<label class="ra21-action"><span>340$a · nota biográfica</span><input type="checkbox" data-ra21-batch="bio"></label><textarea class="ra21-note" data-ra21-draft="batchbio" aria-label="Nota biográfica a incorporar">'+escaparHTML(prev.batchbio===undefined?note:prev.batchbio)+'</textarea>';
            h+='<div class="ra21-batch">'+ra21Button('Preencher selecionados','batch')+ra21Button('Revalidar','validate')+ra21Button('Anular última edição assistida','undo')+'</div></section>';
            var a=v2Values('200','a')[0]||'',b=v2Values('200','b')[0]||'';
            h+='<details class="ra21-more"><summary>Rever forma autorizada · 200</summary><p class="ra2-caption">Confirme a forma consagrada e o indicador. As propostas onomásticas não são aplicadas automaticamente.</p><div class="ra21-editgrid"><label>$a<input data-ra21-draft="a" value="'+escaparAttr(prev.a===undefined?a:prev.a)+'"></label><label>$b<input data-ra21-draft="b" value="'+escaparAttr(prev.b===undefined?b:prev.b)+'"></label></div><label>Indicador 2 <select data-ra21-draft="ind"><option value="">Manter</option><option value="1">1 · apelido</option><option value="0">0 · nome próprio / ordem direta</option></select></label> '+ra21Button('Corrigir 200','name')+'</details>';
            ['300','330'].forEach(function(t){h+='<details class="ra21-more"><summary>'+t+(t==='300'?' · Nota informativa':' · Nota de aplicação')+'</summary><p class="ra2-caption">Redação manual, com base nas fontes consultadas.</p><textarea class="ra21-note" data-ra21-draft="'+t+'" aria-label="Nota '+t+'">'+escaparHTML(prev[t]||'')+'</textarea>'+ra21Button('+ '+t,'note',t)+'</details>';});
            h+='<details class="ra21-more"><summary>500 · Autoridades relacionadas</summary><p class="ra2-caption">Estabeleça a ligação no controlo nativo do Koha, após confirmar que se trata de outra autoridade. Não são criadas relações automaticamente.</p>'+ra21Button('Ir para campo 500','related')+'</details><p class="ra2-caption">942 reservado ao Koha. Guarde o registo através do botão nativo.</p>';
            $p.html(h);if(prev.ind!==undefined)$p.find('[data-ra21-draft="ind"]').val(prev.ind);$p.find('details').each(function(){if(open.includes($(this).children('summary').text()))this.open=true;});$p.find('[data-ra21-batch]').each(function(){this.checked=checked.includes(this.getAttribute('data-ra21-batch')+'|'+this.value);});
        }
        function ra21Refresh(){atualizarAuthorityState();atualizarResumoLateral();$('.ra21-localname').text(STATE.authority.nome||'Nova autoridade');var e=STATE.v2Entity,map=STATE.v2Map||{},$area=$('#intranet-authority-reconciliation-graph-area');if(e&&STATE.qidAtual===primeiroQidValido(STATE.authority.wikidata||[])){ra21Context(e,map,$area);v2RenderLocal(e,map,$area);}else if($area.find('.ra21-unlinked').length)v2RenderLocal({claims:{}},{},$area);v2RenderValidation(e||null,map);}
        function ra21ViafHtml(d){var h='';function get(x){if(!x)return [];if(Array.isArray(x))return x.flatMap(get);if(typeof x==='string')return [x];if(typeof x.text==='string')return [x.text];if(x.data)return get(x.data);return [];}
            var headings=Array.from(new Set(get(d&&d.mainHeadings)));if(headings.length)h+='<h3>Formas autorizadas · VIAF</h3>'+headings.map(function(v){return '<div class="ra21-action">'+escaparHTML(v)+'</div>';}).join('');
            var variant=(d&&d.x400s&&d.x400s.x400)||[],vs=[];if(!Array.isArray(variant))variant=[variant];variant.forEach(function(x){var f=x&&x.datafield&&x.datafield.subfield;if(!f)return;if(!Array.isArray(f))f=[f];var name=f.filter(function(y){return y&&['a','b'].includes(y['@code']||y.code);}).map(function(y){return y['#text']||y.text||'';}).filter(Boolean).join(' ');if(name)vs.push(name);});Array.from(new Set(vs)).forEach(function(v){h+=ra21Row('Variante · VIAF',v,ra21Button('+ 400','variant',v));});
            ['birthDate','deathDate','nationalityOfEntity'].forEach(function(k){var a=get(d&&d[k]);if(a.length)h+=ra21Row(({birthDate:'Nascimento',deathDate:'Falecimento',nationalityOfEntity:'Nacionalidade'})[k]+' · VIAF',a.join(' · '));});return h||'<p class="ra2-caption">Não foram identificadas formas estruturadas neste retorno.</p>';}
        function renderFichaAutoridade(entidade,qid) {
            var $area=$('#intranet-authority-reconciliation-graph-area'); if(!$area.length||String($area.attr('data-qid'))!==qid)return;
            STATE.entidadeAtual=entidade;STATE.qidAtual=qid;var token=(STATE.v2Token||0)+1;STATE.v2Token=token;
            var label=obterLabelEntidade(entidade)||qid, img=obterImagemWikidata(entidade), claims=entidade.claims||{};
            var h='<article class="ra2"><header class="ra2-header">'+(img?'<a href="https://commons.wikimedia.org/wiki/File:'+img.split('/').pop().split('?')[0]+'" target="_blank" rel="noopener noreferrer"><img class="ra2-portrait" src="'+escaparAttr(img)+'" alt="'+escaparAttr(label)+'" loading="lazy"></a>':'<div class="ra2-portrait ra2-placeholder">Sem retrato</div>')+'<div><div class="ra2-kicker">IDENTIDADE · WIKIDATA</div><h2>'+escaparHTML(label)+'</h2><p>'+escaparHTML(obterDescricaoEntidade(entidade))+'</p>'+v2Link('https://www.wikidata.org/wiki/'+qid,qid)+' <span class="ra2-caption">· ligação no formulário (não implica validação documental)</span></div></header>';
            h+='<div class="ra2-pane" data-ra2-pane="bio"><div class="ra21-context"></div><div class="ra2-bio-pane">A resolver dados…</div><details class="ra21-more"><summary>Identificadores e fontes</summary><div class="ra2-ids"></div></details><details class="ra21-more"><summary>Todas as propriedades Wikidata</summary><div class="ra2-data"></div></details></div><div class="ra2-pane" data-ra2-pane="local" hidden><div id="ra2-validation"></div><div class="ra2-local"></div></div></article>';

            $area.html(h); $area.find("[data-ra2-pane]").prop("hidden",true).filter('[data-ra2-pane="'+(STATE.ra21View==='local'?'local':'bio')+'"]').prop("hidden",false); var map={}; var ids=v2Collect(entidade);var countries=v2Raw(entidade,'P27').map(function(v){return v.id;}).filter(Boolean);var props=Object.keys(claims);
            function live(){return STATE.v2Token===token&&$area[0]=== $('#intranet-authority-reconciliation-graph-area')[0]&&String($area.attr('data-qid'))===qid;}
            v2Fetch(ids,'labels',function(labels,failed){if(!live())return;Object.assign(map,labels);
                v2Fetch(Array.from(new Set(countries.concat(props.filter(function(p){return (claims[p]||[]).some(function(c){return c.mainsnak&&c.mainsnak.datatype==='external-id';});})))),'labels|claims',function(extra,fail2){if(!live())return;Object.assign(map,extra);STATE.v2Map=map;STATE.v2Entity=entidade;
                    var groups=[['Identidade',['P1477','P1559','P735','P734','P1950','P742','P1449','P569','P19','P570','P20','P119','P27','P103','P1412']],['Atividade e formação',['P106','P101','P136','P135','P69','P512','P108','P39','P1416','P463','P2031','P2032']],['Produção e património',['P800','P166','P737','P485','P856','P373']]];
                    var bio='';groups.forEach(function(g){var rows='';g[1].forEach(function(p){var vals=v2Claims(entidade,p);if(vals.length)rows+='<div><b>'+escaparHTML(v2Label(map[p],p))+'</b><span>'+vals.map(function(c){return escaparHTML(v2Snak(c.mainsnak,map));}).join(' · ')+'</span></div>';});if(rows)bio+='<details class="ra21-more"><summary>'+g[0]+'</summary><div class="ra2-facts">'+rows+'</div></details>';});
                    var aliases=Object.entries(entidade.aliases||{}).flatMap(function(pair){return pair[1].map(function(a){return a.value+' ['+pair[0]+']';});});if(aliases.length)bio+='<details class="ra21-more"><summary>Outras formas do nome e línguas</summary><p>'+escaparHTML(aliases.join(' · '))+'</p></details>';
                    var wiki=obterWikipediaReferenciaDaEntidade(entidade);if(wiki)bio+='<p>'+v2Link(wiki.url,'Biografia na Wikipedia ('+wiki.lang+')')+'</p>';
                    if(failed||fail2)bio+='<p class="ra2-warning">Resolução parcial de designações. Alguns códigos permanecem sem rótulo.</p>';
                    $area.find('.ra2-bio-pane').html(bio||'<p>Sem dados biográficos disponíveis.</p>');ra21Context(entidade,map,$area);v2RenderLocal(entidade,map,$area);v2RenderValidation(entidade,map);
                    var external='<h3>Identificadores externos</h3><p class="ra2-caption">Apenas Wikidata e VIAF podem ser escritos no 017.</p>'+v2Link('https://www.wikidata.org/wiki/'+qid,'Wikidata · '+qid);
                    props.forEach(function(p){(claims[p]||[]).forEach(function(c){if(!c.mainsnak||c.mainsnak.datatype!=='external-id'||c.mainsnak.snaktype!=='value')return;var value=v2Snak(c.mainsnak,map),fmt=map[p]?v2Raw(map[p],'P1630')[0]:null;var url=typeof fmt==='string'?fmt.replace(/\$1/g,encodeURIComponent(value)):'';external+='<div class="ra2-row"><span><b>'+escaparHTML(v2Label(map[p],p))+'</b><br>'+(url?v2Link(url,value):escaparHTML(value)+' · '+v2Link('https://www.wikidata.org/wiki/Property:'+p,p))+(c.rank==='deprecated'?' · desaconselhado':'')+'</span>'+(p==='P214'&&c.rank!=='deprecated'&&/^\d+$/.test(value)?'<button type="button" class="ra2-btn intranet-authority-reconciliation-apply" data-fonte="viaf" data-valor="'+escaparAttr(value)+'">Aplicar 017</button>':'')+'</div>';});});
                    var localV=(STATE.authority&&STATE.authority.viaf||[]).map(function(x){return x.valor;}), wdV=v2Raw(entidade,'P214');if(localV.length&&wdV.length&&!localV.some(function(v){return wdV.includes(v);}))external+='<div class="ra2-warning">O VIAF registado no Koha diverge do Wikidata. Confirmar a identidade antes de proceder à reconciliação.</div>';external+='<h3>VIAF · registo agregado</h3><button type="button" class="ra2-btn ra2-viaf">Consultar dados VIAF</button><div class="ra2-viaf-result"></div>';$area.find('.ra2-ids').html(external);
                    function detail(s){var v=v2Snak(s,map),raw=s&&s.datavalue&&s.datavalue.value;return raw&&raw.id&&/^[PQ]\d+$/.test(raw.id)?v2Link('https://www.wikidata.org/wiki/'+raw.id,v):s&&s.datatype==='url'?v2Link(v,v):s&&s.datatype==='commonsMedia'?v2Link('https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(v),v):escaparHTML(v);}
                    var data='<input class="ra2-filter" type="search" placeholder="Filtrar propriedade, valor ou código" aria-label="Filtrar propriedades"><p class="ra2-caption">'+props.length+' propriedades · qualificadores e referências preservados</p>';
                    props.forEach(function(p){data+='<details class="ra2-property"><summary>'+escaparHTML(v2Label(map[p],p))+' <small>'+p+' · '+claims[p].length+'</small></summary>';claims[p].forEach(function(c){data+='<div class="ra2-statement">'+detail(c.mainsnak)+' <small>('+escaparHTML(c.rank||'normal')+')</small>';Object.keys(c.qualifiers||{}).forEach(function(k){data+='<div class="ra2-caption">'+escaparHTML(v2Label(map[k],k))+': '+c.qualifiers[k].map(detail).join(' · ')+'</div>';});(c.references||[]).forEach(function(r,i){data+='<div class="ra2-caption">Fonte '+(i+1)+': '+Object.keys(r.snaks||{}).map(function(k){return escaparHTML(v2Label(map[k],k))+': '+r.snaks[k].map(detail).join(' · ');}).join('; ')+'</div>';});if(!(c.references||[]).length)data+='<div class="ra2-caption">Sem referência declarada</div>';data+='</div>';});data+='</details>';});
                    $area.find('.ra2-data').html(data);
                });
            });
        }
        function v2Bind(){
            $(document).on('click.ra2','#ra2-manual-apply',function(){aplicarNoCampo017($('#ra2-manual-id').val(),$('#ra2-manual-source').val());})
            .on('click.ra2','[data-ra21-view]',function(){ra21View($(this).attr('data-ra21-view'));})
            .on('input.ra2','.ra2-filter',function(){var q=v2Norm(this.value);$(this).siblings('.ra2-property').each(function(){$(this).toggle(v2Norm(this.textContent).includes(q));});})
            .on('click.ra2','[data-ra21-action]',function(){
                var action=$(this).attr('data-ra21-action'),val=$(this).attr('data-value')||'', $area=$('#intranet-authority-reconciliation-graph-area'),$local=$area.find('.ra2-local'),changes=[],used=new Set();
                atualizarAuthorityState();
                function draft(k){return String($local.find('[data-ra21-draft="'+k+'"]').val()||'').trim();}
                function empty(tag,code,value){if(!value)return false;var el=ra21Editable(tag,code).filter(function(){return !used.has(this)&&!limparTexto($(this).val())&&(tag!=='102'||(this.tagName==='SELECT'&&Array.from(this.options).some(function(o){return o.value===value&&!o.disabled;})));})[0];if(!el)return false;used.add(el);changes.push(ra21Change(el,value));return true;}
                function single(tag,code,value){var els=ra21Editable(tag,code);if(els.length!==1)return false;changes.push(ra21Change(els[0],value));return true;}
                function fail(msg){ra21Status(msg||'Não existe um subcampo vazio e compatível. Nenhum valor foi substituído.',true);}
                if(action==='candidate'){var parts=val.split(',');if(parts.length!==2)return;ra21View('local');var $l=$('#intranet-authority-reconciliation-graph-area .ra2-local');$l.find('[data-ra21-draft="a"]').val(parts[0].trim()).closest('details').prop('open',true);$l.find('[data-ra21-draft="b"]').val(parts[1].trim());$l.find('[data-ra21-draft="ind"]').val('1');ra21Status('Proposta preparada. Confirme a forma consagrada antes de corrigir o 200.');return;}
                if(action==='validate'){ra21Refresh();ra21Status('Registo revalidado pelas regras implementadas.');return;}
                if(action==='undo'){var undo=STATE.ra21Undo;if(!undo||!undo.length||undo.some(function(c){return !document.contains(c.el)||String($(c.el).val()||'')!==c.value;})){fail('Não existe uma edição assistida reversível, ou o formulário foi alterado entretanto.');return;}if(!window.confirm('Anular a última edição assistida?'))return;var back=undo.map(function(c){return {el:c.el,old:c.value,value:c.old};});if(ra21Commit(back)){STATE.ra21Undo=null;ra21Refresh();ra21Status('Última edição assistida anulada.');}else fail();return;}
                if(action==='related'){var $f=v2Fields('500','a').first();if(!$f.length){fail('500$a indisponível na folha de recolha.');return;}var $root=encontrarRaizesCampoMarc('500')[0];fecharPainel();if($root&&$root.length)$root[0].scrollIntoView({block:'center'});$f.trigger('focus');return;}
                if(action==='variant'){if(!STATE.v2Entity||STATE.qidAtual!==primeiroQidValido(STATE.authority.wikidata||[])){fail('Identidade alterada. Volte à reconciliação.');return;}var suggested=decomporVariantePara400(val)||{},a=window.prompt('400$a · elemento de entrada (verifique a forma e a identidade):',suggested.a||'');if(a===null||!a.trim())return;var b=window.prompt('400$b · outra parte do nome (pode ficar vazio):',suggested.b||'');if(b===null)return;var ind=window.prompt('Segundo indicador: 1 = apelido; 0 = nome próprio / ordem direta',b.trim()?'1':'0');if(!['0','1'].includes(ind))return;aplicarVariante400(val,{a:a.trim(),b:b.trim(),ind:ind});return;}
                if(['country','date','bio','batch'].includes(action)&&(!STATE.v2Entity||STATE.qidAtual!==primeiroQidValido(STATE.authority.wikidata||[]))){fail('Identidade alterada ou ainda não confirmada. Volte à reconciliação.');return;}
                if(action==='country'){if(v2Values('102','a').includes(val)){ra21Refresh();return;}if(!empty('102','a',val)){fail('Não existe 102$a vazio para este país. Utilize a repetição nativa do subcampo, se necessário.');return;}}
                if(action==='date'){if(!single('200','f',val)){fail('200$f indisponível ou ambíguo.');return;}}
                if(action==='bio'){var note=String($area.find('.ra21-bio-note').val()||'').trim();if(!empty('340','a',note)){fail();return;}}
                if(action==='note'){if(!['300','330'].includes(val)||!empty(val,'a',draft(val))){fail();return;}}
                if(action==='name'){var a=draft('a'),b=draft('b'),ind=draft('ind');if(!a||!single('200','a',a)||(!single('200','b',b)&&(b||v2Fields('200','b').length))){fail('200$a/$b indisponível ou ambíguo.');return;}if(ind){var $i=$('[name^="tag_200_indicator2_"]').filter('input:not([type=hidden]),select').filter(function(){return !this.disabled&&!this.readOnly;});if(!['0','1'].includes(ind)||$i.length!==1){fail('Indicador 2 indisponível ou ambíguo.');return;}changes.push(ra21Change($i[0],ind));}}
                if(action==='batch'){var ok=true;$local.find('[data-ra21-batch]:checked').each(function(){var kind=this.getAttribute('data-ra21-batch'),v=this.value;if(kind==='country')ok=empty('102','a',v)&&ok;else if(kind==='date')ok=empty('200','f',v)&&ok;else if(kind==='bio')ok=empty('340','a',draft('batchbio'))&&ok;});if(!ok){fail('Uma ou mais propostas não têm subcampo vazio disponível. Nenhuma alteração efetuada.');return;}}
                changes=changes.filter(function(c){return c.old!==c.value;});if(!changes.length){ra21Status('Não há alterações selecionadas.');return;}
                var preview=changes.map(function(c){var name=(c.el.name||'').match(/tag_(\d+)_subfield_([^_]+)/);return (name?name[1]+'$'+name[2]:'Indicador')+': '+(c.old||'[vazio]')+' → '+(c.value||'[vazio]');}).join('\n');
                if(!window.confirm('Confirmar edição do formulário Koha?\n\n'+preview+'\n\nO registo não será gravado automaticamente.'))return;
                if(!ra21Commit(changes)){fail('A escrita não foi confirmada. Alterações revertidas sempre que possível.');return;}ra21Refresh();ra21Status('Alterações incorporadas e revalidadas. Falta guardar no Koha.');
            })
            .on('input.ra2 change.ra2','[name^="tag_"]',debounce(function(){if(!STATE.aberto||$(this).closest('#intranet-authority-reconciliation-root').length)return;atualizarAuthorityState();var q=primeiroQidValido(STATE.authority.wikidata||[]),$area=$('#intranet-authority-reconciliation-graph-area');if(String($area.attr('data-qid')||'')!==String(q||'')){STATE.v2Token=(STATE.v2Token||0)+1;STATE.v2Entity=null;STATE.v2Map={};STATE.entidadeAtual=null;STATE.qidAtual=q||'';$area.empty().attr('data-qid',q||'');if(q)garantirControloGrafo(q);else if(STATE.ra21View==='bio'||STATE.ra21View==='local')ra21View(STATE.ra21View);}ra21Refresh();},250))
            .on('click.ra2','.ra2-viaf',function(){var $out=$(this).siblings('.ra2-viaf-result'),local=(STATE.authority&&STATE.authority.viaf||[]).map(function(v){return v.valor;}),wd=STATE.v2Entity?v2Raw(STATE.v2Entity,'P214'):[],ids=Array.from(new Set(local.concat(wd))).filter(function(v){return /^\d+$/.test(v);});if(!ids.length){$out.text('Sem identificador VIAF. Utilize a reconciliação.');return;} if(ids.length>1){$out.html('<p>Existem identificadores divergentes. Confirmar nas fontes:</p>'+ids.map(function(id){return '<p>'+v2Link('https://viaf.org/viaf/'+id,id)+'</p>';}).join(''));return;}var id=ids[0];$out.text('A consultar VIAF…');var req=$.ajax({url:'https://viaf.org/viaf/'+id+'/viaf.json',dataType:'json',timeout:CONFIG.timeout}).done(function(d){var h='<p>'+v2Link('https://viaf.org/viaf/'+id,'VIAF '+id)+'</p>';h+=ra21ViafHtml(d);$out.html(h+'<p class="ra2-caption">Dados do agregado; verificar os registos de origem.</p>');}).fail(function(){$out.html('<p>Consulta direta indisponível (rede/CORS). '+v2Link('https://viaf.org/viaf/'+id,'Abrir registo VIAF')+'</p>');});registarPedido(req);})
            ;
        }

        function obterFicheiroImagemWikidata(entidade) {
            var claims = entidade && entidade.claims && entidade.claims.P18;
            if (!Array.isArray(claims) || !claims.length) return "";
            try {
                return String(claims[0].mainsnak.datavalue.value || "");
            } catch (e) {
                return "";
            }
        }

        function carregarGaleriaCommons(entidade, label) {
            var $galeria = $("#intranet-authority-reconciliation-kp-gallery");
            if (!$galeria.length) return;

            var principalFile = obterFicheiroImagemWikidata(entidade);
            var principalUrl = principalFile ? "https://commons.wikimedia.org/wiki/Special:FilePath/" + encodeURIComponent(principalFile) + "?width=900" : "";
            var principalPage = principalFile ? "https://commons.wikimedia.org/wiki/File:" + encodeURIComponent(principalFile.replace(/ /g, "_")) : "";

            var req = $.ajax({
                url: "https://commons.wikimedia.org/w/api.php",
                dataType: "json",
                timeout: CONFIG.timeout,
                data: {
                    action: "query",
                    format: "json",
                    generator: "search",
                    gsrsearch: '"' + label + '"',
                    gsrnamespace: 6,
                    gsrlimit: 12,
                    prop: "imageinfo",
                    iiprop: "url",
                    iiurlwidth: 700,
                    origin: "*"
                }
            }).done(function (data) {
                if (!$("#intranet-authority-reconciliation-kp-gallery").length) return;
                var imagens = [];
                var vistos = {};

                function chaveImagem(url, page, title) {
                    var base = String(title || page || url || "")
                        .toLowerCase()
                        .replace(/^file:/, "")
                        .replace(/^https?:\/\/commons\.wikimedia\.org\/wiki\//, "")
                        .replace(/_/g, " ")
                        .replace(/\?.*$/, "")
                        .trim();
                    return base || String(url || "").toLowerCase().replace(/\?.*$/, "");
                }

                function add(url, page, title) {
                    url = sanitizarUrlExterna(url, ["upload.wikimedia.org", "commons.wikimedia.org"]);
                    page = sanitizarUrlExterna(page, ["commons.wikimedia.org"]) || url;
                    if (!url) return;
                    if (!/\.(?:jpe?g|png|webp)(?:\?|$)/i.test(url)) return;
                    var key = chaveImagem(url, page, title);
                    if (!key || vistos[key]) return;
                    vistos[key] = true;
                    imagens.push({ url: url, page: page || url, title: title || label });
                }

                add(principalUrl, principalPage, principalFile || label);

                var pages = data && data.query && data.query.pages ? data.query.pages : {};
                Object.keys(pages).forEach(function (k) {
                    var p = pages[k] || {};
                    var ii = p.imageinfo && p.imageinfo[0] ? p.imageinfo[0] : {};
                    var url = ii.thumburl || ii.url || "";
                    var page = p.title ? "https://commons.wikimedia.org/wiki/" + encodeURIComponent(p.title.replace(/ /g, "_")) : url;
                    add(url, page, p.title || label);
                });

                imagens = imagens.slice(0, 5);
                if (!imagens.length) {
                    $galeria.html('<div class="intranet-authority-reconciliation-kp-gallery-empty">Sem imagens adicionais no Wikimedia Commons.</div>');
                    return;
                }

                var html = '';
                imagens.forEach(function (img) {
                    html += '<a class="intranet-authority-reconciliation-kp-gallery-item" href="' + escaparAttr(img.page) + '" target="_blank" rel="noopener noreferrer" title="Abrir imagem no Wikimedia Commons"><img src="' + escaparAttr(img.url) + '" alt="' + escaparAttr(label) + '"></a>';
                });
                $galeria.html(html);
            }).fail(function () {
                if (!$("#intranet-authority-reconciliation-kp-gallery").length) return;
                if (principalUrl) {
                    $galeria.html('<a class="intranet-authority-reconciliation-kp-gallery-item" href="' + escaparAttr(principalPage) + '" target="_blank" rel="noopener noreferrer"><img src="' + escaparAttr(principalUrl) + '" alt="' + escaparAttr(label) + '"></a>');
                } else {
                    $galeria.html('<div class="intranet-authority-reconciliation-kp-gallery-empty">Sem imagens disponíveis.</div>');
                }
            });
            registarPedido(req);
        }

        function obterWikipediaReferenciaDaEntidade(entidade) {
            var sites = entidade && entidade.sitelinks ? entidade.sitelinks : {};
            var ordem = ["ptwiki", "enwiki", "eswiki", "frwiki"];
            for (var i = 0; i < ordem.length; i++) {
                var sl = sites[ordem[i]];
                if (!sl || !sl.title) continue;
                var lang = ordem[i].replace("wiki", "");
                var fallback = "https://" + lang + ".wikipedia.org/wiki/" + encodeURIComponent(sl.title.replace(/ /g, "_"));
                return {
                    lang: lang,
                    title: sl.title,
                    url: sanitizarUrlExterna(sl.url, [lang + ".wikipedia.org"]) || fallback
                };
            }
            return null;
        }

        function carregarResumoWikipedia(entidade) {
            var $sec = $("#intranet-authority-reconciliation-kp-wikipedia");
            if (!$sec.length) return;
            var ref = obterWikipediaReferenciaDaEntidade(entidade);
            if (!ref) {
                $sec.remove();
                return;
            }

            var endpoint = "https://" + ref.lang + ".wikipedia.org/api/rest_v1/page/summary/" + encodeURIComponent(ref.title.replace(/ /g, "_"));
            var req = $.ajax({
                url: endpoint,
                dataType: "json",
                timeout: CONFIG.timeout
            }).done(function (data) {
                if (!$("#intranet-authority-reconciliation-kp-wikipedia").length) return;
                var resumo = limparTexto(data && data.extract || "");
                var linkRecebido = data && data.content_urls && data.content_urls.desktop && data.content_urls.desktop.page ? data.content_urls.desktop.page : "";
                var link = sanitizarUrlExterna(linkRecebido, [ref.lang + ".wikipedia.org"]) || ref.url;
                if (!resumo) {
                    $sec.remove();
                    return;
                }
                if (resumo.length > 900) resumo = resumo.slice(0, 897).replace(/\s+\S*$/, "") + "…";
                $sec.html('<div class="intranet-authority-reconciliation-kp-wiki"><p>' + escaparHTML(resumo) + ' <a href="' + escaparAttr(link) + '" target="_blank" rel="noopener noreferrer">Ler mais</a></p></div>');
            }).fail(function () {
                if (!$("#intranet-authority-reconciliation-kp-wikipedia").length) return;
                $sec.html('<div class="intranet-authority-reconciliation-kp-wiki"><a href="' + escaparAttr(ref.url) + '" target="_blank" rel="noopener noreferrer">Ler mais</a></div>');
            });
            registarPedido(req);
        }



        /* ======================================================
           CAMPO 400 / FORMAS VARIANTES
           ====================================================== */

        /** Decompõe apenas formas que terminem pela palavra de ordem já existente no 200$a. */
        function decomporVariantePara400(forma) {
            atualizarAuthorityState();
            var apelido = limparTexto((STATE.authority && STATE.authority.nomeA) || "");
            forma = limparTexto(forma || "");
            if (!apelido || !forma) return null;
            var fLow = forma.toLowerCase(), aLow = apelido.toLowerCase();
            if (fLow === aLow) return null;
            if (!fLow.endsWith(" " + aLow)) return null;
            var b = limparTexto(forma.slice(0, forma.length - apelido.length));
            if (!b) return null;
            return { a: apelido, b: b };
        }

        function encontrarCampos400ParaAplicacao() {
            var campos = [], vistos = {};
            encontrarRaizesCampoMarc("400").forEach(function (bloco) {
                var a = obterElementoSubcampoPessoa(bloco, "a");
                var b = obterElementoSubcampoPessoa(bloco, "b");
                var c = obterElementoSubcampoPessoa(bloco, "c");
                if (!a.length) return;
                var chave = (a.attr("id") || a.attr("name") || "") + "|" + (b.attr("id") || b.attr("name") || "") + "|" + (c.attr("id") || c.attr("name") || "");
                if (!chave || vistos[chave]) return;
                vistos[chave] = true;
                campos.push({ bloco: bloco, campoA: a, campoB: b, campoC: c });
            });
            return campos;
        }

        function encontrar400Livre() {
            var livre = null;
            encontrarCampos400ParaAplicacao().some(function (campo) {
                if (!campo.bloco.find(".input_marceditor").toArray().some(function(el){return limparTexto($(el).val());})) { livre = campo; return true; }
                return false;
            });
            return livre;
        }

        /**
         * Normaliza uma forma de nome apenas para comparação local.
         * Não altera o valor que será efetivamente gravado no UNIMARC.
         */
        function normalizarForma400Comparacao(valor) {
            valor = limparTexto(valor || "").toLowerCase();
            try { valor = valor.normalize("NFKC"); } catch (_e) {}
            return valor.replace(/\s*,\s*/g, ", ").replace(/\s+/g, " " ).trim();
        }

        /** Recolhe as formas 400 já existentes para não voltar a sugeri-las. */
        function obterFormas400Existentes() {
            var formas = {};
            encontrarCampos400ParaAplicacao().forEach(function (campo) {
                var a = campo.campoA && campo.campoA.length ? limparTexto(campo.campoA.val()) : "";
                var b = campo.campoB && campo.campoB.length ? limparTexto(campo.campoB.val()) : "";
                if (!a && !b) return;

                [a, [b, a].filter(Boolean).join(" "), a + (b ? ", " + b : "")].forEach(function (forma) {
                    var chave = normalizarForma400Comparacao(forma);
                    if (chave) formas[chave] = true;
                });
            });
            return formas;
        }

        /**
         * Cria uma nova ocorrência repetível de 400 através do controlo nativo do Koha.
         * A estrutura HTML varia entre versões, por isso procuramos primeiro junto do campo
         * e, como fallback, um CloneField associado explicitamente à tag 400.
         */
        function tentarCriarNovo400(callback) {
            callback = typeof callback === "function" ? callback : function () {};
            var antes = encontrarCampos400ParaAplicacao().length;
            var $gatilho = $();

            function ehControloRepeticao400(el) {
                var $el = $(el);
                var onclick = String($el.attr("onclick") || "");
                var texto = limparTexto([$el.text(), $el.attr("title"), $el.attr("aria-label"), $el.val()].filter(Boolean).join(" ")).toLowerCase();
                var contexto = limparTexto($el.closest("li, .tag, .tag_400, fieldset, tr").text());

                if (/CloneField\s*\(/i.test(onclick)) {
                    if (/400/.test(onclick) || /(^|\s)400(\s|$)/.test(contexto)) return true;
                }
                if (/repetir campo|duplicar campo|adicionar campo|novo campo|repeat field|clone field/i.test(texto) && /400/.test(contexto)) return true;
                return false;
            }

            // 1) Procurar progressivamente nos ancestrais de uma ocorrência 400 já existente.
            encontrarCampos400ParaAplicacao().some(function (campo) {
                var $zona = campo.bloco;
                for (var nivel = 0; nivel < 6 && $zona.length; nivel++) {
                    var $c = $zona.find("button, input[type='button'], input[type='image'], a").filter(function () {
                        return ehControloRepeticao400(this);
                    }).first();
                    if ($c.length) {
                        $gatilho = $c;
                        return true;
                    }
                    $zona = $zona.parent();
                }
                return false;
            });

            // 2) Fallback global: algumas versões colocam o botão fora do bloco dos subcampos.
            if (!$gatilho.length) {
                $gatilho = $("button, input[type='button'], input[type='image'], a").filter(function () {
                    return ehControloRepeticao400(this);
                }).first();
            }

            if (!$gatilho.length) {
                console.warn("Authority Reconciliation: não foi localizado o controlo nativo para repetir o campo 400.");
                callback(null);
                return;
            }

            try {
                $gatilho.trigger("click");
            } catch (e) {
                console.warn("Authority Reconciliation: não foi possível acionar a repetição do campo 400", e);
                callback(null);
                return;
            }

            // Esperar pela criação real da nova ocorrência antes de a preencher.
            var tentativas = 0;
            (function verificarNovo400() {
                tentativas++;
                var depois = encontrarCampos400ParaAplicacao().length;
                var livre = encontrar400Livre();
                if (depois > antes && livre) {
                    callback(livre);
                    return;
                }
                if (tentativas < 8) {
                    window.setTimeout(verificarNovo400, 100);
                    return;
                }
                callback(livre || null);
            })();
        }

        function escrever400(campo, dados) {
            if (!campo || !campo.campoA || !campo.campoA.length || !dados) return false;
            if(dados.b && (!campo.campoB || !campo.campoB.length)) return false;
            campo.bloco.find('input[name^="tag_400_indicator2_"]').val(dados.ind || (dados.b?"1": "0")).trigger("change");
            campo.campoA.val(dados.a).trigger("input").trigger("change");
            if (campo.campoB && campo.campoB.length) campo.campoB.val(dados.b || "").trigger("input").trigger("change");
            return limparTexto(campo.campoA.val()) === dados.a && (!dados.b || (campo.campoB.length && limparTexto(campo.campoB.val()) === dados.b));
        }

        function aplicarVariante400(forma, dadosRevistos) {
            atualizarAuthorityState();
            var dados = dadosRevistos || decomporVariantePara400(forma);
            if (!dados) { setEstado("A forma variante não pode ser decomposta com segurança para 400$a/400$b.", true); return; }
            if (obterFormas400Existentes()[normalizarForma400Comparacao(dados.a+(dados.b?", "+dados.b:""))] || (v2Norm(dados.a)===v2Norm(STATE.authority.nomeA)&&v2Norm(dados.b)===v2Norm(STATE.authority.nomeB))) { setEstado("Forma já existente ou igual ao 200.",true);return; }
            if (!window.confirm("Confirmar variante 400: $a " + dados.a + " $b " + dados.b + "? Verifique que não corresponde a outra identidade.")) return;
            var livre = encontrar400Livre();
            function concluir(campo) {
                if (!campo) { setEstado("Não foi possível criar/localizar um campo 400 livre.", true); return; }
                if (!escrever400(campo,dados)) { setEstado("Não foi possível preencher o campo 400.", true); return; }
                atualizarAuthorityState(); ra21Refresh();
                setEstado("Forma variante aplicada no 400: " + forma + ".");
            }
            if (livre) { concluir(livre); return; }
            setEstado("A preparar uma nova ocorrência 400…");
            tentarCriarNovo400(concluir);
        }

        /* ======================================================
           OBRAS NO CATÁLOGO
           ====================================================== */

        function carregarGrafoAccordion() {
            var $area=$("#intranet-authority-reconciliation-graph-area"); if (!$area.length || ($area.children().length && !$area.find(".intranet-authority-reconciliation-error").length)) return;
            atualizarAuthorityState();
            var qid=String($area.attr("data-qid") || primeiroQidValido((STATE.authority&&STATE.authority.wikidata)||[])).toUpperCase();
            if (!/^Q\d+$/.test(qid)) return;
            $area.html('<div class="intranet-authority-reconciliation-loading">A carregar Painel de Identidade…</div>');
            carregarEntidadeWikidata(qid,function(entidade){
                if($area[0]!==$("#intranet-authority-reconciliation-graph-area")[0]||String($area.attr("data-qid"))!==qid)return;
                if(!entidade){$area.html('<div class="intranet-authority-reconciliation-error">Não foi possível carregar a entidade Wikidata.</div>');return;}
                renderFichaAutoridade(entidade,qid);
            });
        }

        /**
         * Extrai bibliográficos de uma página de resultados do catálogo staff.
         * A descrição recolhida aqui serve apenas de fallback até o ISBD real ser carregado.
         */
        function extrairObrasPagina(html) {
            var doc = $.parseHTML(html, document, true), $doc = $(doc), obras = [], vistos = {};
            $doc.find('a[href*="/cgi-bin/koha/catalogue/detail.pl?biblionumber="], a[href*="detail.pl?biblionumber="]').each(function () {
                var $a = $(this), href = String($a.attr('href') || ''), m = href.match(/[?&]biblionumber=(\d+)/);
                if (!m || vistos[m[1]]) return;
                var titulo = limparTexto($a.text());
                if (!titulo) return;
                vistos[m[1]] = true;
                var $ctx = $a.closest('tr, li, .searchresults, .bibliocol, .result, .bibliographic-information');
                if (!$ctx.length) $ctx = $a.parent();
                var img = String($ctx.find('img').first().attr('src') || '');
                if (img && !/^https?:\/\//i.test(img) && img.charAt(0) !== '/') img = '';
                var fallback = limitarTexto(limparTexto($ctx.text()), 700);
                obras.push({ biblionumber: m[1], titulo: titulo, href: href, img: img, fallback: fallback });
            });
            return obras;
        }

        function encontrarProximaPaginaCatalogo(html, urlAtual) {
            var doc = $.parseHTML(html, document, true), $doc = $(doc), href = '';
            var $next = $doc.find('a[rel="next"]').first();
            if (!$next.length) {
                $doc.find('.pagination a, nav a').each(function () {
                    var txt = limparTexto($(this).text()).toLowerCase();
                    var title = limparTexto($(this).attr('title') || '').toLowerCase();
                    if (/^(next|próximo|seguinte|›|»)$/.test(txt) || /next|próxim|seguinte/.test(title)) {
                        $next = $(this); return false;
                    }
                });
            }
            href = $next.length ? String($next.attr('href') || '') : '';
            if (!href) return '';
            try { return new URL(href, new URL(urlAtual, window.location.origin)).pathname + new URL(href, new URL(urlAtual, window.location.origin)).search; }
            catch (_e) { return ''; }
        }

        /** Carrega todas as páginas de resultados ligadas à autoridade, com limite de segurança. */
        function carregarTodasObrasCatalogo(urlInicial, callback) {
            var obras = [], vistos = {}, paginas = {}, pagina = 0, maxPaginas = 50;
            function carregar(url) {
                if (!url || paginas[url] || pagina >= maxPaginas) { callback(null, obras); return; }
                paginas[url] = true; pagina++;
                var req = $.ajax({ url: url, dataType: 'html', timeout: CONFIG.timeout }).done(function (html) {
                    extrairObrasPagina(html).forEach(function (o) {
                        if (!vistos[o.biblionumber]) { vistos[o.biblionumber] = true; obras.push(o); }
                    });
                    var proxima = encontrarProximaPaginaCatalogo(html, url);
                    if (proxima && !paginas[proxima]) carregar(proxima); else callback(null, obras);
                }).fail(function () { callback(new Error('catalogue'), obras); });
                registarPedido(req);
            }
            carregar(urlInicial);
        }

        function tituloSemResponsabilidade(titulo) {
            titulo = limparTexto(titulo || '');
            if (!titulo) return '';
            // Nos resultados Koha a responsabilidade surge normalmente depois de " / ".
            return limparTexto(titulo.split(/\s+\/\s+/)[0] || titulo);
        }

        function textoResumo($doc, seletores) {
            var $el = $doc.find(seletores).first();
            if (!$el.length) return '';
            var $clone = $el.clone();
            $clone.find('.label, script, style, button').remove();
            return limitarTexto(limparTexto($clone.text()), 900);
        }

        /** Normaliza um rótulo da ficha staff para permitir comparação entre templates/idiomas PT. */
        function normalizarRotuloFicha(texto) {
            return limparTexto(texto || '')
                .replace(/[:：]\s*$/, '')
                .replace(/\s+/g, ' ')
                .toLowerCase();
        }

        /**
         * Lê pares rótulo/valor diretamente da ficha bibliográfica do Koha.
         * Suporta dt/dd, th/td e o padrão visual "rótulo à esquerda / valor à direita"
         * usado no template staff da instalação atual.
         */
        function extrairMapaRotulosFicha($doc) {
            var mapa = {};

            function guardar(rotulo, valor) {
                rotulo = normalizarRotuloFicha(rotulo);
                valor = limitarTexto(limparTexto(valor || ''), 1200);
                if (!rotulo || !valor || rotulo === valor.toLowerCase()) return;
                if (!mapa[rotulo]) mapa[rotulo] = [];
                if (mapa[rotulo].indexOf(valor) === -1) mapa[rotulo].push(valor);
            }

            // Estruturas semânticas clássicas.
            $doc.find('dt').each(function () {
                var $r = $(this), $v = $r.next('dd');
                if ($v.length) guardar($r.text(), $v.text());
            });
            $doc.find('tr').each(function () {
                var $c = $(this).children('th,td');
                if ($c.length >= 2) guardar($c.eq(0).text(), $c.slice(1).text());
            });

            // Koha staff: linhas onde o primeiro elemento contém apenas o rótulo
            // e o elemento seguinte contém o respetivo valor/links.
            $doc.find('div,li,p').each(function () {
                var $linha = $(this);
                var $filhos = $linha.children(':visible, span, div, strong, b, label, a');
                if ($filhos.length < 2 || $filhos.length > 8) return;

                var $r = $filhos.eq(0);
                var rotulo = normalizarRotuloFicha($r.text());
                if (!/^(autor(?:es)?|responsabilidade|isbn|editor|publica(?:ção|cao)|cole(?:ção|cao)|série|serie|volume|assunto(?:s)?(?:\s*-.*)?)$/.test(rotulo)) return;

                var valor = limparTexto($filhos.slice(1).text());
                if (valor) guardar(rotulo, valor);
            });

            // Último fallback: elementos curtos cujo texto é exatamente um rótulo conhecido.
            var reRotulo = /^(autor(?:es)?|responsabilidade|isbn|editor|publica(?:ção|cao)|cole(?:ção|cao)|série|serie|volume|assunto(?:s)?(?:\s*-.*)?)$/;
            $doc.find('strong,b,label,span,div').each(function () {
                var $r = $(this), rotulo = normalizarRotuloFicha($r.text());
                if (!reRotulo.test(rotulo)) return;
                if ($r.children().length && limparTexto($r.children().text()) !== limparTexto($r.text())) return;

                var $v = $r.next();
                if (!$v.length) {
                    var $pai = $r.parent();
                    $v = $pai.children().eq($r.index() + 1);
                }
                if ($v && $v.length) guardar(rotulo, $v.text());
            });

            return mapa;
        }

        function valoresMapaPorRotulos(mapa, testes) {
            var vals = [];
            Object.keys(mapa || {}).forEach(function (rotulo) {
                if (!testes.some(function (re) { return re.test(rotulo); })) return;
                (mapa[rotulo] || []).forEach(function (v) {
                    if (vals.indexOf(v) === -1) vals.push(v);
                });
            });
            return limitarTexto(vals.join(' ; '), 1200);
        }

        /** Extrai apenas os elementos bibliográficos necessários à lista de obras. */
        function extrairMetadadosObra(html, obra) {
            var doc = $.parseHTML(html, document, true), $doc = $(doc);
            var titulo = tituloSemResponsabilidade(obra.titulo || '');
            var tituloPagina = limparTexto($doc.find('h1').first().text());
            if (tituloPagina) titulo = tituloSemResponsabilidade(tituloPagina.replace(/^Detalhes\s+de\s+/i, '')) || titulo;

            // Primeiro tenta seletores conhecidos; depois lê os pares rótulo/valor efetivos do template.
            var autores = textoResumo($doc, '.results_summary.author, .results_summary.author_statement, .author');
            var isbn = textoResumo($doc, '.results_summary.isbn, .isbn');
            var editor = textoResumo($doc, '.results_summary.publisher, .publisher');
            var colecao = textoResumo($doc, '.results_summary.series, .results_summary.collection, .series');
            var assunto = textoResumo($doc, '.results_summary.subjects, .results_summary.subject, .subjects');

            var mapa = extrairMapaRotulosFicha($doc);
            if (!autores) autores = valoresMapaPorRotulos(mapa, [/^autor(?:es)?$/, /^responsabilidade$/]);
            if (!isbn) isbn = valoresMapaPorRotulos(mapa, [/^isbn$/]);
            if (!editor) editor = valoresMapaPorRotulos(mapa, [/^editor$/, /^publica(?:ção|cao)$/]);
            if (!colecao) colecao = valoresMapaPorRotulos(mapa, [/^cole(?:ção|cao)$/, /^série$/, /^serie$/, /^volume$/]);
            if (!assunto) assunto = valoresMapaPorRotulos(mapa, [/^assunto(?:s)?(?:\s*-.*)?$/]);

            return { titulo: titulo, autores: autores, isbn: isbn, editor: editor, colecao: colecao, assunto: assunto };
        }

        function linhaObra(rotulo, valor) {
            valor = limparTexto(valor || '');
            if (!valor) return '';
            return '<div class="intranet-authority-reconciliation-work-line"><span class="intranet-authority-reconciliation-work-label">' + escaparHTML(rotulo) + '</span><span class="intranet-authority-reconciliation-work-value">' + escaparHTML(valor) + '</span></div>';
        }

        function koreLiteClasse(tipo) {
            if (tipo === "sem9" || tipo === "sem9e4" || tipo === "outroAuthid") return "is-critical";
            if (tipo === "sem4" || tipo === "responsabilidade" || tipo === "nomeDivergente" || tipo === "datas") return "is-review";
            return "is-info";
        }

        function koreLiteRotulo(tipo) {
            var mapa = {
                sem9: "Falta $9",
                sem4: "Falta $4",
                sem9e4: "Falta $9 e $4",
                outroAuthid: "Outro authid",
                responsabilidade: "200$f a rever",
                nomeDivergente: "Nome divergente",
                datas: "Verificar datas"
            };
            return mapa[tipo] || tipo;
        }

        function koreLiteContar(obras, tipo) {
            return (obras || []).filter(function (o) {
                if (tipo === "todos") return true;
                return (o.koreLiteProblemas || []).some(function (p) {
                    if (tipo === "sem9") return p.tipo === "sem9" || p.tipo === "sem9e4";
                    if (tipo === "sem4") return p.tipo === "sem4" || p.tipo === "sem9e4";
                    return p.tipo === tipo;
                });
            }).length;
        }

        function koreLiteRenderKpis(obras) {
            var defs = [
                {key:"todos",label:"Obras com problemas",icon:"fa-exclamation-triangle",cls:""},
                {key:"sem9",label:"Sem $9",icon:"fa-link",cls:"is-critical"},
                {key:"sem4",label:"Sem $4",icon:"fa-tag",cls:"is-review"},
                {key:"outroAuthid",label:"Outro authid",icon:"fa-exchange",cls:"is-critical"},
                {key:"responsabilidade",label:"200$f a rever",icon:"fa-eye",cls:"is-review"},
                {key:"datas",label:"Datas",icon:"fa-calendar",cls:"is-info"}
            ];
            return '<div class="intranet-authority-reconciliation-kore-kpis">' +
                defs.map(function (d) {
                    var n = koreLiteContar(obras, d.key);
                    if (d.key !== "todos" && !n) return "";
                    return '<button type="button" class="intranet-authority-reconciliation-kore-kpi ' + d.cls +
                        (STATE.obrasFiltroProblema === d.key ? ' is-active' : '') +
                        '" data-kore-filter="' + escaparAttr(d.key) + '">' +
                        '<span class="intranet-authority-reconciliation-kore-kpi-icon"><i class="fa ' + escaparAttr(d.icon) + '"></i></span>' +
                        '<span class="intranet-authority-reconciliation-kore-kpi-copy"><strong>' + n + '</strong><span>' + escaparHTML(d.label) + '</span></span>' +
                    '</button>';
                }).join("") +
            '</div>';
        }

        function koreLitePassaFiltro(obra) {
            var tipo = STATE.obrasFiltroProblema || "todos";
            var termo = limparTexto(STATE.obrasFiltroTexto || "").toLowerCase();

            if (tipo !== "todos") {
                var ok = (obra.koreLiteProblemas || []).some(function (p) {
                    if (tipo === "sem9") return p.tipo === "sem9" || p.tipo === "sem9e4";
                    if (tipo === "sem4") return p.tipo === "sem4" || p.tipo === "sem9e4";
                    return p.tipo === tipo;
                });
                if (!ok) return false;
            }

            if (!termo) return true;
            var base = limparTexto(
                (obra.titulo || "") + " " + (obra.fallback || "") + " " +
                (obra.koreLiteProblemas || []).map(function (p) {
                    return koreLiteRotulo(p.tipo) + " " + (p.campo || "") + " " + (p.valor || "");
                }).join(" ")
            ).toLowerCase();

            return base.indexOf(termo) !== -1;
        }

        function koreLiteRenderDiagnosticos(obra) {
            var problemas = obra.koreLiteProblemas || [];
            if (!problemas.length) return "";

            return '<div class="intranet-authority-reconciliation-kore-diagnostics">' +
                problemas.map(function (p) {
                    return '<div class="intranet-authority-reconciliation-kore-diagnostic ' + koreLiteClasse(p.tipo) + '">' +
                        '<strong>' + escaparHTML((p.campo || "7xx") + " · " + koreLiteRotulo(p.tipo)) + '</strong>' +
                        '<span>' + escaparHTML(p.detalhe || "") + '</span>' +
                    '</div>';
                }).join("") +
            '</div>';
        }


        function renderObrasCatalogo(obras, urlPesquisa) {
            var $alvo = $('#intranet-authority-reconciliation-works');
            if (!$alvo.length) return;

            obras = Array.isArray(obras) ? obras : [];
            STATE.obrasProblemas = obras.slice();

            if (!obras.length) {
                if (STATE.obrasNaoAnalisadas) {
                    $alvo.html(
                        '<div class="intranet-authority-reconciliation-works-analysis-warning">' +
                        'Não foi possível concluir a análise de ' + STATE.obrasNaoAnalisadas +
                        ' registo' + (STATE.obrasNaoAnalisadas === 1 ? '' : 's') +
                        '. Não é possível afirmar que não existem problemas.' +
                        '</div>'
                    );
                } else {
                    $alvo.html('<div class="intranet-authority-reconciliation-kore-empty">Não foram encontrados problemas nas obras associadas a esta autoridade.</div>');
                }
                return;
            }

            var visiveis = obras.filter(koreLitePassaFiltro);

            var html =
                koreLiteRenderKpis(obras) +
                '<div class="intranet-authority-reconciliation-kore-note">Apenas obras que requerem intervenção. O diagnóstico é apresentado diretamente; a ação principal abre o registo para correção.</div>' +
                '<div class="intranet-authority-reconciliation-works-toolbar">' +
                    '<div class="intranet-authority-reconciliation-works-meta">' + obras.length + ' obra' + (obras.length === 1 ? '' : 's') + ' com problema' + (obras.length === 1 ? '' : 's') + '</div>' +
                    '<input type="search" id="intranet-authority-reconciliation-works-filter" class="intranet-authority-reconciliation-works-filter" autocomplete="off" placeholder="Filtrar obras…" value="' + escaparAttr(STATE.obrasFiltroTexto || '') + '">' +
                '</div>' +
                '<div class="intranet-authority-reconciliation-works-list" id="intranet-authority-reconciliation-works-list">';

            visiveis.forEach(function (o) {
                var titulo = tituloSemResponsabilidade(o.titulo || '') || ('Registo ' + o.biblionumber);
                var editar = '/cgi-bin/koha/cataloguing/addbiblio.pl?biblionumber=' + encodeURIComponent(o.biblionumber);

                // MARC completo em formato limpo, sem etiquetas descritivas.
                var marc = '/cgi-bin/koha/catalogue/showmarc.pl?id=' +
                    encodeURIComponent(o.biblionumber) +
                    '&viewas=html';

                var detalhe = o.href ||
                    ('/cgi-bin/koha/catalogue/detail.pl?biblionumber=' + encodeURIComponent(o.biblionumber));

                html += '<article class="intranet-authority-reconciliation-work intranet-authority-reconciliation-kore-work" data-biblionumber="' + escaparAttr(o.biblionumber) + '">' +

                    '<div class="intranet-authority-reconciliation-kore-cover">' +
                        (o.img
                            ? '<img class="intranet-authority-reconciliation-work-cover" src="' + escaparAttr(o.img) + '" alt="">'
                            : '<div class="intranet-authority-reconciliation-work-placeholder">Sem capa</div>') +
                    '</div>' +

                    '<div class="intranet-authority-reconciliation-kore-main">' +

                        '<div class="intranet-authority-reconciliation-work-title">' +
                            '<a href="' + escaparAttr(detalhe) + '" target="_blank" rel="noopener noreferrer">' +
                                escaparHTML(titulo) +
                            '</a>' +
                        '</div>' +

                        '<div class="intranet-authority-reconciliation-work-details is-loading">A carregar dados bibliográficos…</div>' +

                        koreLiteRenderDiagnosticos(o) +

                    '</div>' +

                    '<div class="intranet-authority-reconciliation-kore-actions">' +

                        '<a class="intranet-authority-reconciliation-kore-action" href="' + escaparAttr(editar) + '" target="_blank" rel="noopener noreferrer">' +
                            '<i class="fa fa-pencil" aria-hidden="true"></i> Editar registo' +
                        '</a>' +

                        '<button type="button" class="intranet-authority-reconciliation-kore-action intranet-authority-reconciliation-open-marc" ' +
                            'data-marc-url="' + escaparAttr(marc) + '" ' +
                            'data-marc-title="' + escaparAttr(titulo) + '">' +
                            '<i class="fa fa-list-alt" aria-hidden="true"></i> MARC' +
                        '</button>' +

                    '</div>' +

                '</article>';
            });

            if (!visiveis.length) {
                html += '<div class="intranet-authority-reconciliation-empty">Não existem obras para o filtro selecionado.</div>';
            }

            html += '</div>';

            if (STATE.obrasNaoAnalisadas) {
                html += '<div class="intranet-authority-reconciliation-works-analysis-warning">' +
                    STATE.obrasNaoAnalisadas + ' registo' +
                    (STATE.obrasNaoAnalisadas === 1 ? '' : 's') +
                    ' não ' +
                    (STATE.obrasNaoAnalisadas === 1 ? 'pôde' : 'puderam') +
                    ' ser analisado' +
                    (STATE.obrasNaoAnalisadas === 1 ? '' : 's') +
                    ' e não foram considerado' +
                    (STATE.obrasNaoAnalisadas === 1 ? '' : 's') +
                    ' na deteção de problemas.</div>';
            }

            $alvo.html(html);
            observarDetalhesObrasVisiveis();
        }

        function carregarDetalhesObra($obra) {
            if (!$obra || !$obra.length || $obra.attr('data-detail-loaded') === '1' || $obra.attr('data-detail-loading') === '1') return;
            var biblionumber = String($obra.attr('data-biblionumber') || '');
            if (!/^\d+$/.test(biblionumber)) return;
            $obra.attr('data-detail-loading', '1');
            var $dest = $obra.find('.intranet-authority-reconciliation-work-details');
            var htmlCache = STATE.obrasDetalheHtml && STATE.obrasDetalheHtml[biblionumber];
            function aplicarHtmlDetalhe(html) {
                    var d = extrairMetadadosObra(html, { titulo: $obra.find('.intranet-authority-reconciliation-work-title').text() });
                    var meta = [];

                    function addMeta(label, value) {
                        value = limparTexto(value || "");
                        if (!value) return;
                        meta.push(
                            '<span class="intranet-authority-reconciliation-work-meta-label">' + escaparHTML(label) + '</span>' +
                            '<span class="intranet-authority-reconciliation-work-meta-value">' + escaparHTML(value) + '</span>'
                        );
                    }

                    addMeta('Autores', d.autores);
                    addMeta('ISBN', d.isbn);
                    addMeta('Editor', d.editor);
                    addMeta('Coleção / vol.', d.colecao);
                    addMeta('Assuntos', d.assunto);

                    $dest.html(
                        meta.length
                            ? '<div class="intranet-authority-reconciliation-work-meta">' + meta.join('') + '</div>'
                            : '<span class="intranet-authority-reconciliation-muted">Sem metadados adicionais disponíveis.</span>'
                    ).removeClass('is-loading');
                    $obra.attr('data-detail-loaded', '1');
                    var filtro = limparTexto(($obra.find('.intranet-authority-reconciliation-work-title').text() || '') + ' ' + $dest.text()).toLowerCase();
                    $obra.attr('data-filter', filtro);
            }
            if (htmlCache) {
                aplicarHtmlDetalhe(htmlCache);
                $obra.removeAttr('data-detail-loading');
                return;
            }
            var req = $.ajax({ url: '/cgi-bin/koha/catalogue/detail.pl?biblionumber=' + encodeURIComponent(biblionumber), dataType: 'html', timeout: CONFIG.timeout })
                .done(aplicarHtmlDetalhe)
                .fail(function () {
                    $dest.html('<span class="intranet-authority-reconciliation-muted">Não foi possível carregar os metadados.</span>').removeClass('is-loading');
                    $obra.attr('data-detail-loaded', '1');
                }).always(function () { $obra.removeAttr('data-detail-loading'); });
            registarPedido(req);
        }

        function observarDetalhesObrasVisiveis() {
            var root = document.getElementById('intranet-authority-reconciliation-works-list');
            if (!root) return;
            var itens = root.querySelectorAll('.intranet-authority-reconciliation-work[data-biblionumber]');
            if (!('IntersectionObserver' in window)) {
                $(itens).each(function () { carregarDetalhesObra($(this)); });
                return;
            }
            var observer = new IntersectionObserver(function (entries, obs) {
                entries.forEach(function (entry) {
                    if (!entry.isIntersecting) return;
                    carregarDetalhesObra($(entry.target));
                    obs.unobserve(entry.target);
                });
            }, { root: root, rootMargin: '180px 0px' });
            Array.prototype.forEach.call(itens, function (item) { observer.observe(item); });
        }

        function filtrarObrasCatalogo(valor) {
            var termo = limparTexto(valor || '').toLowerCase();
            $('#intranet-authority-reconciliation-works-list .intranet-authority-reconciliation-work').each(function () {
                var texto = String($(this).attr('data-filter') || '');
                $(this).toggleClass('intranet-authority-reconciliation-works-hidden', !!termo && texto.indexOf(termo) === -1);
            });
        }

        /** Normaliza nomes para comparar a forma autorizada com a responsabilidade do bibliográfico. */
        function normalizarNomeParaComparacao(valor) {
            valor = limparTexto(valor || '').toLowerCase();
            try { valor = valor.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); } catch (_e) {}
            return valor
                .replace(/\b(?:18|19|20)\d{2}\s*[-–]\s*(?:18|19|20)?\d{0,4}\b/g, ' ')
                .replace(/\b(?:18|19|20)\d{2}\b/g, ' ')
                .replace(/[^a-z0-9\u00c0-\u024f]+/g, ' ')
                .replace(/\s+/g, ' ')
                .trim();
        }

        /**
         * Confirma que a autoridade é apresentada pelo Koha na responsabilidade "Autor".
         * A pesquisa an:<authid> garante a ligação ao registo; esta segunda validação evita
         * incluir bibliográficos em que a mesma autoridade aparece apenas como assunto.
         */
        /**
         * Validação tri-state da responsabilidade bibliográfica.
         * true  = a ficha confirma a autoridade como autor;
         * false = a ficha contém responsabilidade legível e confirma que não corresponde;
         * null  = o template Koha não expõe a responsabilidade de forma que possamos validar.
         *
         * Um resultado `null` nunca deve eliminar um registo encontrado por an:<authid>.
         */
        function detalheConfirmaAutoria(html) {
            var a = STATE.authority || {};
            var apelido = normalizarNomeParaComparacao(a.nomeA || '');
            var restantes = normalizarNomeParaComparacao(a.nomeB || '');
            var nomeCompleto = normalizarNomeParaComparacao(a.nome || '');
            if (!apelido && !nomeCompleto) return null;

            var d = extrairMetadadosObra(html, { titulo: '' });
            var autores = normalizarNomeParaComparacao(d.autores || '');

            // O detail.pl varia bastante entre temas/versões. Ausência de texto de autor
            // significa "não determinado", não "não é autor".
            if (!autores) return null;

            // Primeiro tenta a forma autorizada completa quando está disponível.
            if (nomeCompleto && autores.indexOf(nomeCompleto) !== -1) return true;

            // Depois valida pela palavra de ordem + tokens relevantes de 200$b.
            if (apelido && autores.indexOf(apelido) !== -1) {
                if (!restantes) return true;
                var tokens = restantes.split(/\s+/).filter(function (t) { return t.length > 1; });
                if (!tokens.length || tokens.every(function (t) { return autores.indexOf(t) !== -1; })) return true;
            }

            return false;
        }

        /**
         * Valida em paralelo moderado quais registos têm esta autoridade como autora.
         * Guarda o HTML da ficha para reutilização posterior e evitar um segundo pedido.
         */
        function filtrarObrasPorAutoria(obras, callback, onProgress) {
            obras = Array.isArray(obras) ? obras : [];
            callback = typeof callback === 'function' ? callback : function () {};
            onProgress = typeof onProgress === 'function' ? onProgress : function () {};
            if (!obras.length) { callback([]); return; }

            var aprovadas = [], naoConfirmadas = [], rejeitadas = [], indice = 0, ativos = 0, concluidos = 0, limite = 6;

            function terminarSePronto() {
                if (concluidos >= obras.length && ativos === 0) {
                    // Os não-determinados permanecem na lista: a pesquisa an:<authid>
                    // confirma a ligação à autoridade, embora o detail.pl não permita classificar
                    // com segurança a função. Só excluímos os casos explicitamente rejeitados.
                    callback(aprovadas.concat(naoConfirmadas), {
                        confirmadas: aprovadas.length,
                        naoDeterminadas: naoConfirmadas.length,
                        rejeitadas: rejeitadas.length
                    });
                    return true;
                }
                return false;
            }

            function proximo() {
                if (terminarSePronto()) return;
                while (ativos < limite && indice < obras.length) {
                    (function (obra) {
                        ativos++;
                        var url = '/cgi-bin/koha/catalogue/detail.pl?biblionumber=' + encodeURIComponent(obra.biblionumber);
                        var req = $.ajax({ url: url, dataType: 'html', timeout: CONFIG.timeout })
                            .done(function (html) {
                                obra.detailHtml = html;
                                STATE.obrasDetalheHtml = STATE.obrasDetalheHtml || {};
                                STATE.obrasDetalheHtml[String(obra.biblionumber)] = html;
                                var validacao = detalheConfirmaAutoria(html);
                                if (validacao === true) {
                                    obra.intranetAuthorityReconciliationAutoria = 'confirmada';
                                    aprovadas.push(obra);
                                } else if (validacao === null) {
                                    obra.intranetAuthorityReconciliationAutoria = 'nao-determinada';
                                    naoConfirmadas.push(obra);
                                } else {
                                    obra.intranetAuthorityReconciliationAutoria = 'rejeitada';
                                    rejeitadas.push(obra);
                                }
                            })
                            .always(function () {
                                ativos--; concluidos++;
                                onProgress(concluidos, obras.length, aprovadas.length, naoConfirmadas.length, rejeitadas.length);
                                proximo();
                            });
                        registarPedido(req);
                    })(obras[indice++]);
                }
            }
            proximo();
        }


        /* ======================================================
           K●RE LITE · MOTOR REAL SIMPLIFICADO
           Usa a mesma estratégia do K●RE:
           pesquisa de candidatos -> MARCdetail.pl -> análise sequencial.
           ====================================================== */

        function koreLiteNormalizar(texto) {
            return normalizarNomeParaComparacao(limparTexto(texto || ""));
        }

        function koreLiteEscaparRegex(texto) {
            return String(texto || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        }

        function koreLiteFundirCandidatos(respostas) {
            var vistos = {};
            var candidatos = [];

            $.each(respostas || [], function (_i, resposta) {
                if (!resposta || resposta.erro) return;

                var obras = extrairObrasPagina(resposta.html || "");
                $.each(obras, function (_j, obra) {
                    if (!obra || !obra.biblionumber) return;

                    var bib = String(obra.biblionumber);
                    if (!vistos[bib]) {
                        vistos[bib] = $.extend({}, obra, {
                            origens: [],
                            tiposOrigem: []
                        });
                        candidatos.push(vistos[bib]);
                    }

                    if (resposta.origem && vistos[bib].origens.indexOf(resposta.origem) === -1) {
                        vistos[bib].origens.push(resposta.origem);
                    }
                    if (resposta.tipo && vistos[bib].tiposOrigem.indexOf(resposta.tipo) === -1) {
                        vistos[bib].tiposOrigem.push(resposta.tipo);
                    }
                });
            });

            return candidatos.slice(0, 180);
        }

        function koreLitePesquisarCandidatos(authid, callback) {
            var a = STATE.authority || {};
            var nome = limparTexto(a.nome || "");
            var pesquisas = [];

            pesquisas.push({
                origem: "Pesquisa an",
                tipo: "authid",
                url: "/cgi-bin/koha/catalogue/search.pl?idx=an&q=" + encodeURIComponent(authid)
            });

            if (nome) {
                pesquisas.push({
                    origem: "Pesquisa autor",
                    tipo: "nome_autor",
                    url: "/cgi-bin/koha/catalogue/search.pl?idx=au&q=" + encodeURIComponent(nome)
                });
                pesquisas.push({
                    origem: "Pesquisa livre",
                    tipo: "nome_livre",
                    url: "/cgi-bin/koha/catalogue/search.pl?q=" + encodeURIComponent(nome)
                });
            }

            /*
             * As variantes 400 são acrescentadas como candidatos de autor,
             * mas sem substituir o mesmo trio de pesquisas usado pelo K●RE.
             */
            (a.variantes400 || []).slice(0, 4).forEach(function (v) {
                var forma = limparTexto(v && v.forma ? v.forma : "");
                if (!forma || koreLiteNormalizar(forma) === koreLiteNormalizar(nome)) return;
                pesquisas.push({
                    origem: "Pesquisa variante 400",
                    tipo: "variante",
                    url: "/cgi-bin/koha/catalogue/search.pl?idx=au&q=" + encodeURIComponent(forma)
                });
            });

            var pedidos = $.map(pesquisas, function (pesquisa) {
                var xhr = $.ajax({
                    url: pesquisa.url,
                    method: "GET",
                    dataType: "html"
                }).then(function (html) {
                    return {
                        origem: pesquisa.origem,
                        tipo: pesquisa.tipo,
                        html: html,
                        erro: false
                    };
                }, function () {
                    return {
                        origem: pesquisa.origem,
                        tipo: pesquisa.tipo,
                        html: "",
                        erro: true
                    };
                });

                registarPedido(xhr);
                return xhr;
            });

            $.when.apply($, pedidos).done(function () {
                var respostas = Array.prototype.slice.call(arguments);
                if (pedidos.length === 1) respostas = [arguments[0]];

                callback(koreLiteFundirCandidatos(respostas));
            });
        }

        function koreLiteExtrairSubcamposTexto(texto) {
            var subcampos = {};
            var t = " " + String(texto || "")
                .replace(/\u00a0/g, " ")
                .replace(/‡/g, "$")
                .replace(/ǂ/g, "$")
                .replace(/\s+/g, " ") + " ";

            var re = /(?:^|\s|\$)([0-9a-z])\s+(.+?)(?=\s(?:[0-9a-z]|\$[0-9a-z])\s+|$)/gi;
            var match;

            while ((match = re.exec(t)) !== null) {
                var codigo = String(match[1]).toLowerCase();
                var valor = limparTexto(match[2]);

                if (!subcampos[codigo]) subcampos[codigo] = [];
                if (valor) subcampos[codigo].push(valor);
            }

            return subcampos;
        }

        function koreLiteExtrairBlocosTabela($doc) {
            var blocos = [];

            $doc.find("tr").each(function () {
                var $tr = $(this);
                var texto = limparTexto($tr.text());
                var match = texto.match(/\b(\d{3})\b/);

                if (!match) return;

                var campo = match[1];
                if (!/^\d{3}$/.test(campo)) return;
                if (texto.length < 4) return;

                blocos.push({
                    campo: campo,
                    texto: texto,
                    subcampos: koreLiteExtrairSubcamposTexto(texto)
                });
            });

            return koreLiteCompactarBlocos(blocos);
        }

        function koreLiteExtrairBlocosTexto($doc) {
            var texto = String($doc.text() || "")
                .replace(/\r/g, "\n")
                .replace(/\u00a0/g, " ");

            var linhas = texto
                .split(/\n+/)
                .map(function (linha) { return limparTexto(linha); })
                .filter(Boolean);

            var blocos = [];
            var blocoAtual = null;

            $.each(linhas, function (_i, linha) {
                var matchCampo = linha.match(/^(\d{3})(\s|#|$)/);

                if (matchCampo) {
                    if (blocoAtual) {
                        blocoAtual.subcampos = koreLiteExtrairSubcamposTexto(blocoAtual.texto);
                        blocos.push(blocoAtual);
                    }

                    blocoAtual = {
                        campo: matchCampo[1],
                        texto: linha,
                        subcampos: {}
                    };
                } else if (blocoAtual) {
                    blocoAtual.texto += " " + linha;
                }
            });

            if (blocoAtual) {
                blocoAtual.subcampos = koreLiteExtrairSubcamposTexto(blocoAtual.texto);
                blocos.push(blocoAtual);
            }

            return koreLiteCompactarBlocos(blocos);
        }

        function koreLiteCompactarBlocos(blocos) {
            var resultado = [];

            (blocos || []).forEach(function (bloco) {
                if (!bloco.campo || !bloco.texto) return;

                var textoNorm = koreLiteNormalizar(bloco.texto);
                var duplicado = resultado.some(function (existente) {
                    return existente.campo === bloco.campo &&
                           koreLiteNormalizar(existente.texto) === textoNorm;
                });

                if (!duplicado) resultado.push(bloco);
            });

            return resultado;
        }

        function koreLiteExtrairBlocosMARC(html) {
            var $doc = $("<div>").append($.parseHTML(html, document, true));
            $doc.find("script,style").remove();

            var estruturais = koreLiteExtrairBlocosTabela($doc);
            if (estruturais.length) return estruturais;

            return koreLiteExtrairBlocosTexto($doc);
        }

        function koreLiteObterSubcampo(bloco, codigo) {
            codigo = String(codigo || "").toLowerCase();

            if (bloco.subcampos &&
                bloco.subcampos[codigo] &&
                bloco.subcampos[codigo].length) {
                return limparTexto(bloco.subcampos[codigo].join(" "));
            }

            var re = new RegExp(
                "(^|\\s|\\$)" + koreLiteEscaparRegex(codigo) +
                "\\s+(.+?)(?=\\s(?:[a-z0-9]|\\$[a-z0-9])\\s+|$)",
                "i"
            );

            var match = String(bloco.texto || "").match(re);
            return match ? limparTexto(match[2]) : "";
        }

        function koreLiteExtrairAuthids(bloco) {
            var authids = [];

            if (bloco.subcampos &&
                bloco.subcampos["9"] &&
                bloco.subcampos["9"].length) {
                bloco.subcampos["9"].forEach(function (v) {
                    var nums = String(v || "").match(/\b\d{1,12}\b/g);
                    if (nums) authids = authids.concat(nums);
                });
            }

            if (!authids.length) {
                var texto = String(bloco.texto || "");
                var re = /(?:^|\s|\$)(?:9)\s*([0-9]{1,12})(?=\s|$)/g;
                var match;

                while ((match = re.exec(texto)) !== null) {
                    authids.push(match[1]);
                }
            }

            return authids.filter(function (v, i, a) {
                return a.indexOf(v) === i;
            });
        }

        function koreLiteTem4(bloco) {
            /*
             * No K●RE, a decisão estrutural incide na existência do $4.
             * Aqui aceitamos qualquer conteúdo não vazio, incluindo o valor
             * textual que a framework do Koha pode apresentar no MARCdetail.
             */
            if (bloco.subcampos &&
                bloco.subcampos["4"] &&
                bloco.subcampos["4"].length) {
                return bloco.subcampos["4"].some(function (v) {
                    return !!limparTexto(v || "");
                });
            }

            return /(?:\$4|\s4\s+)\s*\S+/i.test(String(bloco.texto || ""));
        }

        function koreLiteValorAutoria(bloco) {
            var partes = [];

            ["a", "b", "f", "g"].forEach(function (codigo) {
                var valor = koreLiteObterSubcampo(bloco, codigo);
                if (valor) partes.push(valor);
            });

            if (partes.length) return limparTexto(partes.join(" "));

            return limparTexto(
                String(bloco.texto || "")
                    .replace(/^\d{3}\s*#*\s*/g, "")
                    .replace(/\$?9\s+\d{1,12}\b/g, "")
            );
        }

        function koreLiteUniversoAutoridade() {
            var a = STATE.authority || {};
            var formas = [];

            if (a.nome) formas.push(a.nome);

            if (a.nomeA && a.nomeB) {
                formas.push(limparTexto(a.nomeA + " " + a.nomeB));
                formas.push(limparTexto(a.nomeB + " " + a.nomeA));
                formas.push(limparTexto(a.nomeA + ", " + a.nomeB));
                formas.push(limparTexto(a.nomeB + ", " + a.nomeA));
            }

            (a.variantes400 || []).forEach(function (v) {
                if (v && v.forma) formas.push(v.forma);
            });

            var limpos = [];

            formas.forEach(function (forma) {
                forma = limparTexto(forma || "");
                if (!forma) return;

                var n = koreLiteNormalizar(forma);
                if (n) limpos.push(n);

                var m = forma.match(/^([^,]+),\s*(.+)$/);
                if (m) {
                    limpos.push(koreLiteNormalizar(m[1] + " " + m[2]));
                    limpos.push(koreLiteNormalizar(m[2] + " " + m[1]));
                }
            });

            return limpos.filter(Boolean).filter(function (v, i, a2) {
                return a2.indexOf(v) === i;
            });
        }

        function koreLitePalavraInteira(texto, palavra) {
            if (!texto || !palavra) return false;
            var re = new RegExp(
                "(^|[^a-z0-9])" + koreLiteEscaparRegex(palavra) + "($|[^a-z0-9])",
                "i"
            );
            return re.test(" " + texto + " ");
        }

        function koreLiteTextoCompativel(valor) {
            var t = koreLiteNormalizar(valor || "");
            if (!t) return false;

            var universo = koreLiteUniversoAutoridade();

            for (var i = 0; i < universo.length; i++) {
                var u = universo[i];
                if (!u) continue;

                if (t === u || koreLitePalavraInteira(t, u)) return true;

                var partesU = u.split(" ").filter(function (p) {
                    return p.length > 2 && !/^\d{4}$/.test(p);
                });

                if (partesU.length <= 1) {
                    if (partesU.length === 1 &&
                        koreLitePalavraInteira(t, partesU[0])) {
                        return true;
                    }
                    continue;
                }

                var encontrados = 0;
                for (var j = 0; j < partesU.length; j++) {
                    if (koreLitePalavraInteira(t, partesU[j])) encontrados++;
                }

                if (encontrados >= Math.min(2, partesU.length)) return true;
            }

            return false;
        }

        function koreLiteAddProblema(lista, p) {
            var chave = [p.tipo, p.campo, p.detalhe].join("|");

            if (!lista.some(function (x) {
                return [x.tipo, x.campo, x.detalhe].join("|") === chave;
            })) {
                lista.push(p);
            }
        }

        function koreLiteDatasDiferem(bib, auth) {
            bib = limparTexto(bib || "");
            auth = limparTexto(auth || "");

            if (!bib || !auth) return false;

            var a = auth.match(/\d{4}/g) || [];
            var b = bib.match(/\d{4}/g) || [];

            if (!a.length || !b.length) return false;

            return a.join("|") !== b.join("|");
        }

        function koreLiteAnalisarHTML(html, obra, authid) {
            var blocos = koreLiteExtrairBlocosMARC(html);
            var problemas = [];
            var esperado = String(authid);
            var datasAuth = limparTexto((STATE.authority && STATE.authority.datas) || "");
            var autoridadeEm7xx = false;

            obra._koreLiteBlocos = blocos;

            blocos.forEach(function (bloco) {
                if (["700", "701", "702"].indexOf(bloco.campo) === -1) return;

                var authids = koreLiteExtrairAuthids(bloco);
                var forma = koreLiteValorAutoria(bloco);
                var compativel = koreLiteTextoCompativel(forma || bloco.texto);
                var temAuthidEsperado = authids.indexOf(esperado) !== -1;
                var temAuthid = authids.length > 0;
                var exige4 = bloco.campo !== "700";
                var tem4 = exige4 ? koreLiteTem4(bloco) : true;

                /*
                 * Exatamente a mesma fronteira operacional do K●RE:
                 * só interessa um 7xx que seja a autoridade atual por $9
                 * ou por compatibilidade do nome.
                 */
                if (!temAuthidEsperado && !compativel) return;

                autoridadeEm7xx = true;

                if (compativel && !temAuthid && !tem4) {
                    koreLiteAddProblema(problemas, {
                        tipo: "sem9e4",
                        campo: bloco.campo,
                        valor: forma,
                        detalhe: bloco.campo +
                            " compatível com a autoridade, mas sem ligação estrutural ($9) nem função ($4)."
                    });
                    return;
                }

                if (temAuthidEsperado && !tem4) {
                    koreLiteAddProblema(problemas, {
                        tipo: "sem4",
                        campo: bloco.campo,
                        valor: forma,
                        detalhe: bloco.campo +
                            " ligado ao authid " + esperado +
                            ", mas sem função/responsabilidade em $4."
                    });
                    return;
                }

                if (compativel && !temAuthid && tem4) {
                    koreLiteAddProblema(problemas, {
                        tipo: "sem9",
                        campo: bloco.campo,
                        valor: forma,
                        detalhe: bloco.campo +
                            " compatível com a autoridade e com $4 preenchido, mas sem $9. Esperado authid " +
                            esperado + "."
                    });
                    return;
                }

                if (compativel && temAuthid && !temAuthidEsperado) {
                    koreLiteAddProblema(problemas, {
                        tipo: "outroAuthid",
                        campo: bloco.campo + "$9",
                        valor: forma,
                        detalhe: "A forma é compatível com esta autoridade, mas o ponto de acesso está ligado ao authid " +
                            authids.join(", ") + "; esperado " + esperado + "."
                    });
                    return;
                }

                /*
                 * Ligação correta não entra na lista. Mas podemos ainda
                 * sinalizar diferenças de forma/datas.
                 */
                if (temAuthidEsperado && forma && !compativel) {
                    koreLiteAddProblema(problemas, {
                        tipo: "nomeDivergente",
                        campo: bloco.campo,
                        valor: forma,
                        detalhe: "O $9 aponta para esta autoridade, mas a forma textual do 7xx não coincide com o 200 autorizado nem com variantes 400."
                    });
                }

                var datasBib = koreLiteObterSubcampo(bloco, "f");
                if (temAuthidEsperado &&
                    koreLiteDatasDiferem(datasBib, datasAuth)) {
                    koreLiteAddProblema(problemas, {
                        tipo: "datas",
                        campo: bloco.campo + "$f",
                        valor: datasBib,
                        detalhe: "Datas no bibliográfico: " + datasBib +
                            " · autoridade: " + datasAuth + "."
                    });
                }
            });

            /*
             * 200$f / 200$g vs. 200/400 da autoridade.
             * Só é analisado se a autoridade já foi confirmada num 7xx,
             * evitando falsos positivos por outras responsabilidades da obra.
             */
            if (autoridadeEm7xx) {
                var responsabilidades = [];

                blocos.forEach(function (bloco) {
                    if (bloco.campo !== "200") return;

                    var f = koreLiteObterSubcampo(bloco, "f");
                    var g = koreLiteObterSubcampo(bloco, "g");

                    if (f) responsabilidades.push({
                        campo: "200$f",
                        valor: f
                    });

                    if (g) responsabilidades.push({
                        campo: "200$g",
                        valor: g
                    });
                });

                if (responsabilidades.length) {
                    var prevista = responsabilidades.some(function (r) {
                        return koreLiteTextoCompativel(r.valor);
                    });

                    if (!prevista) {
                        koreLiteAddProblema(problemas, {
                            tipo: "responsabilidade",
                            campo: "200$f",
                            valor: responsabilidades.map(function (r) {
                                return r.campo + " " + r.valor;
                            }).join(" | "),
                            detalhe: "A menção de responsabilidade não corresponde à forma autorizada 200 nem a qualquer variante 400 desta autoridade."
                        });
                    }
                }
            }

            obra.koreLiteProblemas = problemas;
            return problemas.length ? obra : null;
        }

        function koreLiteAnalisarObras(obras, authid, callback, onProgress) {
            obras = Array.isArray(obras) ? obras : [];
            callback = typeof callback === "function" ? callback : function () {};
            onProgress = typeof onProgress === "function" ? onProgress : function () {};

            var resultado = [];
            var indice = 0;
            var falhas = 0;

            /*
             * Mantém a análise SEQUENCIAL do K●RE, mas cada registo tem
             * timeout explícito. Um MARC que não responda não bloqueia
             * os restantes candidatos.
             */
            var TIMEOUT_REGISTO = Math.max(9000, (CONFIG.timeout || 8000));

            function ordenarResultado() {
                resultado.sort(function (a, b) {
                    function peso(o) {
                        var ps = o.koreLiteProblemas || [];

                        if (ps.some(function (p) {
                            return p.tipo === "sem9e4" ||
                                   p.tipo === "sem9" ||
                                   p.tipo === "outroAuthid";
                        })) return 0;

                        if (ps.some(function (p) { return p.tipo === "sem4"; })) return 1;
                        if (ps.some(function (p) { return p.tipo === "responsabilidade"; })) return 2;

                        return 3;
                    }

                    var pa = peso(a);
                    var pb = peso(b);

                    if (pa !== pb) return pa - pb;

                    return tituloSemResponsabilidade(a.titulo || "").localeCompare(
                        tituloSemResponsabilidade(b.titulo || ""),
                        "pt"
                    );
                });
            }

            function terminar() {
                ordenarResultado();
                STATE.obrasNaoAnalisadas = falhas;
                callback(resultado);
            }

            function seguinte() {
                if (indice >= obras.length) {
                    terminar();
                    return;
                }

                var obra = obras[indice];
                indice++;

                onProgress(indice - 1, obras.length, resultado.length, obra);

                var resolvido = false;
                var xhr = null;

                function concluir(ok, html) {
                    if (resolvido) return;
                    resolvido = true;

                    if (watchdog) window.clearTimeout(watchdog);

                    if (ok) {
                        try {
                            var analisada = koreLiteAnalisarHTML(html, obra, authid);
                            if (analisada) resultado.push(analisada);
                        } catch (_e) {
                            falhas++;
                        }
                    } else {
                        falhas++;
                    }

                    onProgress(indice, obras.length, resultado.length, obra);

                    // Liberta a thread antes do registo seguinte.
                    window.setTimeout(seguinte, 0);
                }

                var url = "/cgi-bin/koha/catalogue/MARCdetail.pl?biblionumber=" +
                    encodeURIComponent(obra.biblionumber);

                var watchdog = window.setTimeout(function () {
                    if (resolvido) return;

                    try {
                        if (xhr && xhr.readyState !== 4) xhr.abort();
                    } catch (_e) {}

                    concluir(false, "");
                }, TIMEOUT_REGISTO + 500);

                xhr = $.ajax({
                    url: url,
                    method: "GET",
                    dataType: "html",
                    cache: false,
                    timeout: TIMEOUT_REGISTO
                })
                .done(function (html) {
                    concluir(true, html);
                })
                .fail(function () {
                    concluir(false, "");
                });

                registarPedido(xhr);
            }

            if (!obras.length) {
                STATE.obrasNaoAnalisadas = 0;
                callback([]);
                return;
            }

            seguinte();
        }

        /**
         * Faz apenas a pesquisa an:<authid> em segundo plano para saber imediatamente
         * se existem bibliográficos ligados. Não abre ainda cada ficha bibliográfica.
         * A validação fina de autoria permanece diferida até o utilizador abrir a secção.
         */
        function atualizarTituloObras(total, estado) {
            var $titulo = $('.intranet-authority-reconciliation-accordion[data-accordion="works"] .intranet-authority-reconciliation-accordion-title').first();
            var $sub = $('.intranet-authority-reconciliation-accordion[data-accordion="works"] .intranet-authority-reconciliation-accordion-sub').first();
            $('#ra21-count').text(typeof total==='number'?'('+total+')':'').attr('title',estado||'');
            if (!$titulo.length) return;
            var base = 'Obras no catálogo';
            if (typeof total === 'number') base += ' · ' + total;
            $titulo.text(base);
            if ($sub.length) $sub.text(estado || '');
        }

        function precarregarResumoObras() {
            atualizarAuthorityState();
            var authid = String((STATE.authority && STATE.authority.authid) || '');
            var $alvo = $('#intranet-authority-reconciliation-works');
            if (!/^\d+$/.test(authid)) {
                atualizarTituloObras(null, '');
                if ($alvo.length) $alvo.html('<div class="intranet-authority-reconciliation-empty">A autoridade ainda não tem AuthID persistido.</div>');
                return;
            }

            // Reutiliza resultados já obtidos para este AuthID.
            if (STATE.obrasPrecarregadasAuthid === authid && Array.isArray(STATE.obrasLigadasPreload)) {
                atualizarTituloObras(STATE.obrasLigadasPreload.length, 'registos ligados');
                if ($alvo.length && !STATE.obrasCarregadas) {
                    $alvo.html('<div class="intranet-authority-reconciliation-empty">' + STATE.obrasLigadasPreload.length + ' registo' + (STATE.obrasLigadasPreload.length === 1 ? '' : 's') + ' ligado' + (STATE.obrasLigadasPreload.length === 1 ? '' : 's') + '. Abra a secção para validar a autoria e carregar os detalhes.</div>');
                }
                return;
            }
            if (STATE.obrasPreloadEmCurso) return;

            STATE.obrasPreloadEmCurso = true;
            STATE.obrasPrecarregadasAuthid = authid;
            STATE.obrasLigadasPreload = null;
            var url = '/cgi-bin/koha/catalogue/search.pl?q=' + encodeURIComponent('an:' + authid) + '&count=50';
            STATE.obrasPesquisaUrl = url;
            atualizarTituloObras(null, 'a verificar…');

            carregarTodasObrasCatalogo(url, function (erro, obras) {
                STATE.obrasPreloadEmCurso = false;
                if (String((STATE.authority && STATE.authority.authid) || '') !== authid) return;
                obras = Array.isArray(obras) ? obras : [];
                if (erro && !obras.length) {
                    STATE.obrasLigadasPreload = null;
                    atualizarTituloObras(null, 'não foi possível verificar');
                    if ($alvo.length) $alvo.html('<div class="intranet-authority-reconciliation-error">Não foi possível verificar automaticamente os bibliográficos ligados.</div>');
                    return;
                }
                STATE.obrasLigadasPreload = obras;
                atualizarTituloObras(obras.length, 'registos ligados');
                if ($alvo.length && !STATE.obrasCarregadas) {
                    if (!obras.length) {
                        $alvo.html('<div class="intranet-authority-reconciliation-empty">Não foram encontrados bibliográficos ligados.</div>');
                    } else {
                        $alvo.html('<div class="intranet-authority-reconciliation-empty">' + obras.length + ' registo' + (obras.length === 1 ? '' : 's') + ' ligado' + (obras.length === 1 ? '' : 's') + '. Abra esta secção para validar a autoria e carregar os detalhes.</div>');
                    }
                }
            });
        }

        function carregarObrasCatalogo() {
            var $alvo = $('#intranet-authority-reconciliation-works');
            if (!$alvo.length || STATE.obrasCarregadas) return;

            atualizarAuthorityState();
            var authid = String((STATE.authority && STATE.authority.authid) || "");

            if (!/^\d+$/.test(authid)) {
                $alvo.html('<div class="intranet-authority-reconciliation-empty">A autoridade ainda não tem AuthID persistido.</div>');
                return;
            }

            STATE.obrasFiltroProblema = "todos";
            STATE.obrasFiltroTexto = "";
            STATE.obrasResolucaoAberta = {};

            $alvo.html('<div class="intranet-authority-reconciliation-loading">A preparar análise bibliográfica…</div>');

            koreLitePesquisarCandidatos(authid, function (candidatos) {
                candidatos = Array.isArray(candidatos) ? candidatos : [];

                if (!candidatos.length) {
                    STATE.obrasCarregadas = true;
                    atualizarTituloObras(0, 'sem problemas detetados');
                    renderObrasCatalogo([], STATE.obrasPesquisaUrl || "");
                    return;
                }

                $alvo.html('<div class="intranet-authority-reconciliation-loading">Análise bibliográfica · a analisar MARC de ' + candidatos.length + ' registos candidatos…</div>');

                koreLiteAnalisarObras(candidatos, authid, function (problemas) {
                    STATE.obrasCarregadas = true;
                    STATE.obrasProblemas = problemas.slice();

                    var estado = problemas.length
                        ? problemas.length + ' obra' + (problemas.length === 1 ? '' : 's') + ' requer' + (problemas.length === 1 ? '' : 'em') + ' intervenção'
                        : 'sem problemas detetados';

                    atualizarTituloObras(problemas.length, estado);
                    renderObrasCatalogo(problemas, STATE.obrasPesquisaUrl || "");

                }, function (feito, total, encontrados, obraAtual) {
                    var detalhe = obraAtual && obraAtual.biblionumber
                        ? ' · registo ' + escaparHTML(String(obraAtual.biblionumber))
                        : '';
                    $alvo.html('<div class="intranet-authority-reconciliation-loading">Análise bibliográfica · ' + feito + '/' + total + ' · ' + encontrados + ' obra' + (encontrados === 1 ? '' : 's') + ' com problema' + detalhe + '</div>');
                });
            });
        }


        function abrirMarcSobrePagina(url, titulo) {
            fecharMarcSobrePagina();

            var html =
                '<div class="intranet-authority-reconciliation-marc-modal" id="intranet-authority-reconciliation-marc-modal" role="dialog" aria-modal="true">' +
                    '<div class="intranet-authority-reconciliation-marc-dialog">' +
                        '<div class="intranet-authority-reconciliation-marc-head">' +
                            '<div class="intranet-authority-reconciliation-marc-title">MARC · ' + escaparHTML(titulo || "Registo bibliográfico") + '</div>' +
                            '<button type="button" class="intranet-authority-reconciliation-marc-close" aria-label="Fechar"><i class="fa fa-times" aria-hidden="true"></i></button>' +
                        '</div>' +
                        '<iframe class="intranet-authority-reconciliation-marc-frame" src="' + escaparAttr(url) + '" title="MARC"></iframe>' +
                    '</div>' +
                '</div>';

            $("body").append(html);
            $("body").addClass("intranet-authority-reconciliation-modal-open");
        }

        function fecharMarcSobrePagina() {
            $("#intranet-authority-reconciliation-marc-modal").remove();
            $("body").removeClass("intranet-authority-reconciliation-modal-open");
        }

        /* ======================================================
           EVENTOS
           ====================================================== */

        function bindEventos() {
            $(document)
                .off(".intranetAuthorityReconciliationV1")
                .on("click.intranetAuthorityReconciliationV1", "#intranet-authority-reconciliation-tab", function () {
                    if (STATE.aberto) fecharPainel(); else abrirPainel();
                })
                .on("click.intranetAuthorityReconciliationV1", "#intranet-authority-reconciliation-close", fecharPainel)
                .on("pointerdown.intranetAuthorityReconciliationV1", "#intranet-authority-reconciliation-resizer", iniciarRedimensionamento)
                .on("pointermove.intranetAuthorityReconciliationV1", moverRedimensionamento)
                .on("pointerup.intranetAuthorityReconciliationV1 pointercancel.intranetAuthorityReconciliationV1", terminarRedimensionamento)
                .on("keydown.intranetAuthorityReconciliationV1", "#intranet-authority-reconciliation-resizer", redimensionarPorTeclado)
                .on("keydown.intranetAuthorityReconciliationV1", "#intranet-authority-reconciliation-term", function (e) {
                    if (e.key === "Enter") {
                        e.preventDefault();
                        $("#intranet-authority-reconciliation-search").trigger("click");
                    }
                })

                .on("keydown.intranetAuthorityReconciliationV1", ".intranet-authority-reconciliation-accordion-toggle", function (e) {
                    if (e.key !== "Enter" && e.key !== " ") return;
                    e.preventDefault();
                    $(this).trigger("click");
                })
                .on("click.intranetAuthorityReconciliationV1", ".intranet-authority-reconciliation-accordion-toggle", function () {
                    var $acc = $(this).closest(".intranet-authority-reconciliation-accordion");
                    var abrir = !$acc.hasClass("is-open");
                    $acc.toggleClass("is-open", abrir);
                    $(this).attr("aria-expanded", abrir ? "true" : "false");
                    if (!abrir) return;
                    var tipo = String($acc.attr("data-accordion") || "");
                    if (tipo === "graph") carregarGrafoAccordion();
                    if (tipo === "works") carregarObrasCatalogo();
                })
                .on("input.intranetAuthorityReconciliationV1", "#intranet-authority-reconciliation-works-filter", function () {
                    STATE.obrasFiltroTexto = $(this).val() || "";
                    renderObrasCatalogo(STATE.obrasProblemas || [], STATE.obrasPesquisaUrl || "");
                })
                .on("click.intranetAuthorityReconciliationV1", ".intranet-authority-reconciliation-open-marc", function (e) {
                    e.preventDefault();
                    e.stopPropagation();
                    abrirMarcSobrePagina(
                        String($(this).attr("data-marc-url") || ""),
                        String($(this).attr("data-marc-title") || "")
                    );
                })
                .on("click.intranetAuthorityReconciliationV1", ".intranet-authority-reconciliation-marc-close", function (e) {
                    e.preventDefault();
                    fecharMarcSobrePagina();
                })
                .on("click.intranetAuthorityReconciliationV1", "#intranet-authority-reconciliation-marc-modal", function (e) {
                    if (e.target === this) fecharMarcSobrePagina();
                })
                .on("keydown.intranetAuthorityReconciliationV1", function (e) {
                    if (e.key === "Escape" && $("#intranet-authority-reconciliation-marc-modal").length) {
                        fecharMarcSobrePagina();
                    }
                })
                .on("click.intranetAuthorityReconciliationV1", "[data-kore-filter]", function (e) {
                    e.preventDefault();
                    e.stopPropagation();
                    STATE.obrasFiltroProblema = String($(this).attr("data-kore-filter") || "todos");
                    renderObrasCatalogo(STATE.obrasProblemas || [], STATE.obrasPesquisaUrl || "");
                })
                .on("click.intranetAuthorityReconciliationV1", ".intranet-authority-reconciliation-add-400", function (e) {
                    e.preventDefault(); e.stopPropagation();
                    aplicarVariante400(String($(this).attr("data-forma") || ""));
                })
                .on("click.intranetAuthorityReconciliationV1", "#intranet-authority-reconciliation-search", executarPesquisa)
                .on("click.intranetAuthorityReconciliationV1", "#intranet-authority-reconciliation-retry-viaf", function () {
                    var termo = normalizarTermoPesquisa($("#intranet-authority-reconciliation-term").val()) || normalizarTermoPesquisa((STATE.authority && STATE.authority.nome) || "");
                    if (!termo) return;
                    STATE.tokenPesquisa++;
                    pesquisarVIAF(termo, STATE.tokenPesquisa);
                })
                .on("click.intranetAuthorityReconciliationV1", "#intranet-authority-reconciliation-prepare-wikidata", function () { renderAjudaCriacaoWikidata(true); })
                .on("click.intranetAuthorityReconciliationV1", "#intranet-authority-reconciliation-copy-qs", copiarQuickStatements)
                .on("click.intranetAuthorityReconciliationV1", ".intranet-authority-reconciliation-apply", function (e) {
                    e.preventDefault();
                    e.stopPropagation();
                    // Ler os atributos diretamente evita problemas de cache do jQuery em resultados restaurados no DOM.
                    var valor = String($(this).attr("data-valor") || "");
                    var fonte = String($(this).attr("data-fonte") || "");
                    aplicarNoCampo017(valor, fonte);
                })
                .on("input.intranetAuthorityReconciliationV1 change.intranetAuthorityReconciliationV1", "input[type='text'], textarea, select", debounce(function () {
                    if ($(this).closest("#intranet-authority-reconciliation-root").length) return;
                    atualizarAuthorityState();
                    atualizarResumoLateral();
                }, 180))
                .on("keydown.intranetAuthorityReconciliationV1", function (e) {
                    if (e.key === "Escape" && STATE.aberto) fecharPainel();
                })
                .on("resize.intranetAuthorityReconciliationV1", debounce(function () {
                    if (!STATE.aberto) return;
                    if (window.matchMedia && window.matchMedia("(max-width: 800px)").matches) {
                        $("body").removeClass("intranet-authority-reconciliation-docked intranet-authority-reconciliation-resizing");
                        return;
                    }
                    if (!STATE.larguraPainelPx) STATE.larguraPainelPx = obterLarguraInicialPainel();
                    definirLarguraPainel(STATE.larguraPainelPx, false);
                }, 80));
        }

        /** Dispara Wikidata e VIAF em paralelo; token evita resultados obsoletos. */
        function executarPesquisa() {
            atualizarAuthorityState();
            var termo = normalizarTermoPesquisa($("#intranet-authority-reconciliation-term").val());

            if (!termo) {
                setEstado("Indique um termo de pesquisa.");
                return;
            }

            abortarPedidos();
            STATE.tokenPesquisa++;
            var token = STATE.tokenPesquisa;

            setEstado("A pesquisar. Confirme sempre os resultados antes de aplicar identificadores.");
            $("#intranet-authority-reconciliation-create-area").empty();
            // Uma nova pesquisa substitui deliberadamente a anterior.
            STATE.pesquisaPersistente = null;
            pesquisarWikidata(termo, token);
            pesquisarVIAF(termo, token);
            memorizarEstadoPesquisa();
        }

        /* ======================================================
           WIKIDATA
           ====================================================== */

        function pesquisarWikidata(termo, token) {
            $("#intranet-authority-reconciliation-wikidata").html('<div class="intranet-authority-reconciliation-loading">A pesquisar pessoas…</div>');
            var tipoPessoa = STATE.authority && STATE.authority.tipo === "person";

            // Para pessoas usa CirrusSearch com o filtro P31=Q5 já no índice do Wikidata.
            // Evita obter resultados genéricos para depois os rejeitar localmente.
            if (tipoPessoa) {
                pesquisarWikidataPessoasCirrus(termo, token);
                return;
            }
            pesquisarWikidataEntitySearch(termo, token, false);
        }

        function pesquisarWikidataPessoasCirrus(termo, token) {
            var consulta = termo + ' haswbstatement:P31=Q5';
            var req = $.ajax({
                url: "https://www.wikidata.org/w/api.php",
                dataType: "json",
                timeout: CONFIG.timeout,
                data: {
                    action: "query",
                    format: "json",
                    list: "search",
                    srsearch: consulta,
                    srnamespace: 0,
                    srlimit: CONFIG.maxResultadosWikidata,
                    srprop: "",
                    utf8: 1,
                    origin: "*"
                }
            }).done(function (dados) {
                if (token !== STATE.tokenPesquisa) return;
                var hits = dados && dados.query && Array.isArray(dados.query.search) ? dados.query.search : [];
                var ids = hits.map(function (item) { return String(item.title || '').toUpperCase(); })
                    .filter(function (id) { return /^Q\d+$/.test(id); });

                if (!ids.length) {
                    $("#intranet-authority-reconciliation-wikidata").html('<div class="intranet-authority-reconciliation-empty">Sem resultados de pessoas humanas no Wikidata para esta pesquisa.</div>');
                    renderAjudaCriacaoWikidata(false);
                    memorizarEstadoPesquisa();
                    return;
                }
                carregarResultadosWikidataPorIds(ids, token, true);
            }).fail(function (_xhr, status) {
                if (status === "abort" || token !== STATE.tokenPesquisa) return;
                // Fallback conservador: mantém a pesquisa funcional se o endpoint Search falhar.
                pesquisarWikidataEntitySearch(termo, token, true);
            });
            registarPedido(req);
        }

        function pesquisarWikidataEntitySearch(termo, token, filtrarPessoa) {
            var req = $.ajax({
                url: "https://www.wikidata.org/w/api.php",
                dataType: "json",
                timeout: CONFIG.timeout,
                data: {
                    action: "wbsearchentities",
                    format: "json",
                    language: CONFIG.idiomaPrincipal,
                    uselang: CONFIG.idiomaPrincipal,
                    type: "item",
                    limit: CONFIG.maxResultadosWikidata,
                    search: termo,
                    origin: "*"
                }
            }).done(function (dados) {
                if (token !== STATE.tokenPesquisa) return;
                var lista = dados && Array.isArray(dados.search) ? dados.search : [];
                var ids = lista.map(function (item) { return item.id; }).filter(Boolean);
                if (!ids.length) {
                    $("#intranet-authority-reconciliation-wikidata").html('<div class="intranet-authority-reconciliation-empty">Sem resultados no Wikidata para esta pesquisa.</div>');
                    renderAjudaCriacaoWikidata(false);
                    memorizarEstadoPesquisa();
                    return;
                }
                carregarResultadosWikidataPorIds(ids, token, !!filtrarPessoa);
            }).fail(function (_xhr, status) {
                if (status === "abort" || token !== STATE.tokenPesquisa) return;
                $("#intranet-authority-reconciliation-wikidata").html('<div class="intranet-authority-reconciliation-error">Erro ao consultar o Wikidata.</div>');
                memorizarEstadoPesquisa();
            });
            registarPedido(req);
        }

        function carregarResultadosWikidataPorIds(ids, token, exigirPessoa) {
            ids = (ids || []).slice(0, CONFIG.maxResultadosWikidata);
            var req = $.ajax({
                url: "https://www.wikidata.org/w/api.php",
                dataType: "json",
                timeout: CONFIG.timeout,
                data: {
                    action: "wbgetentities",
                    format: "json",
                    ids: ids.join("|"),
                    props: "labels|descriptions|aliases|claims|sitelinks",
                    languages: "pt|en",
                    origin: "*"
                }
            }).done(function (detalhes) {
                if (token !== STATE.tokenPesquisa) return;
                var entidades = (detalhes && detalhes.entities) || {};
                var resultados = [];
                ids.forEach(function (id) {
                    var entidade = entidades[id];
                    if (!entidade || entidade.missing !== undefined) return;
                    // Mesmo com o filtro no índice, P31=Q5 continua a ser validado no item.
                    if (exigirPessoa && !entidadeEhPessoaHumana(entidade)) return;
                    resultados.push({
                        id: id,
                        label: limitarTexto(obterLabelEntidade(entidade) || "", 180),
                        description: limitarTexto(obterDescricaoEntidade(entidade) || "", 500),
                        entidade: entidade
                    });
                });

                if (!resultados.length) {
                    var msg = exigirPessoa ? "Sem resultados confirmados como pessoa humana (P31 = Q5)." : "Sem resultados válidos.";
                    $("#intranet-authority-reconciliation-wikidata").html('<div class="intranet-authority-reconciliation-empty">' + escaparHTML(msg) + '</div>');
                    renderAjudaCriacaoWikidata(false);
                    memorizarEstadoPesquisa();
                    return;
                }
                resultados = resultados.slice(0, CONFIG.maxMostrarWikidata);
                $("#intranet-authority-reconciliation-create-area").empty();
                enriquecerResultadosWikidata(resultados, token);
            }).fail(function () {
                if (token !== STATE.tokenPesquisa) return;
                $("#intranet-authority-reconciliation-wikidata").html('<div class="intranet-authority-reconciliation-error">Erro ao obter detalhes do Wikidata.</div>');
                memorizarEstadoPesquisa();
            });
            registarPedido(req);
        }

        function enriquecerResultadosWikidata(resultados, token) {
            var idsRelacionados = [];
            resultados.forEach(function (r) {
                idsRelacionados = idsRelacionados.concat(obterIdsClaims(r.entidade, "P27"));
                idsRelacionados = idsRelacionados.concat(obterIdsClaims(r.entidade, "P106"));
            });

            obterLabelsEntidades(removerDuplicados(idsRelacionados), function (labelsMap) {
                if (token !== STATE.tokenPesquisa) return;
                apresentarResultadosWikidata(resultados, labelsMap);
            });
        }

        function apresentarResultadosWikidata(resultados, labelsMap) {
            var html = "";

            resultados.forEach(function (r) {
                var entidade = r.entidade || {};
                var qid = r.id || "";
                var label = r.label || qid;
                var descricao = r.description || "";
                var imagem = obterImagemWikidata(entidade);
                var aliases = obterAliases(entidade).slice(0, 5);
                var paises = obterLabelsClaims(entidade, "P27", labelsMap);
                var ocupacoes = obterLabelsClaims(entidade, "P106", labelsMap);
                var nascimento = obterPrimeiraDataClaims(entidade, "P569");
                var morte = obterPrimeiraDataClaims(entidade, "P570");
                var viaf = obterPrimeiroValorTextoClaim(entidade, "P214");

                html += '<div class="intranet-authority-reconciliation-result"><div class="intranet-authority-reconciliation-wd-layout">';
                html += imagem ? '<img class="intranet-authority-reconciliation-photo" src="' + escaparAttr(imagem) + '" alt="' + escaparAttr(label) + '">' : '<div class="intranet-authority-reconciliation-placeholder"></div>';
                html += '<div><div class="intranet-authority-reconciliation-result-name">' + escaparHTML(label) + '</div>';
                if (descricao) html += '<div class="intranet-authority-reconciliation-desc">' + escaparHTML(descricao) + '</div>';
                html += '<div class="intranet-authority-reconciliation-id">' + escaparHTML(qid) + '</div>';
                if (nascimento || morte) html += meta("Datas", [nascimento, morte].filter(Boolean).join(" – "));
                if (paises.length) html += meta("País", paises.join(", "));
                if (ocupacoes.length) html += meta("Ocupação", ocupacoes.join(", "));
                if (aliases.length) html += meta("Outros nomes", aliases.join(", "));
                if (viaf) html += meta("VIAF", viaf);

                // Ações principais ficam antes das propostas de variantes, para manter a hierarquia do resultado clara.
                html += '<div class="intranet-authority-reconciliation-actions intranet-authority-reconciliation-result-main-actions">' +
                    '<a class="intranet-authority-reconciliation-link" href="https://www.wikidata.org/wiki/' + encodeURIComponent(qid) + '" target="_blank" rel="noopener noreferrer">Abrir</a>' +
                    '<button type="button" class="intranet-authority-reconciliation-btn intranet-authority-reconciliation-primary intranet-authority-reconciliation-apply" data-valor="' + escaparAttr(qid) + '" data-fonte="wikidata">Aplicar Wikidata</button>' +
                    '</div>';

                var formas400Existentes = obterFormas400Existentes();
                var variantes400 = removerDuplicados(aliases.concat(obterValoresTextoClaims(entidade, "P742"))).filter(function (nomeVariante) {
                    if (limparTexto(nomeVariante).toLowerCase() === limparTexto(label).toLowerCase()) return false;
                    return !formas400Existentes[normalizarForma400Comparacao(nomeVariante)];
                }).slice(0, 8);
                if (variantes400.length) {
                    html += '<div class="intranet-authority-reconciliation-result-variants"><div class="intranet-authority-reconciliation-result-variants-title">Candidatos ao 400</div><div class="intranet-authority-reconciliation-variants-list">';
                    variantes400.forEach(function (nomeVariante) {
                        var comp400 = decomporVariantePara400(nomeVariante);
                        html += '<div class="intranet-authority-reconciliation-variant-row"><span class="intranet-authority-reconciliation-variant-name">' + escaparHTML(nomeVariante) + '</span>' +
                            (comp400 ? '<button type="button" class="intranet-authority-reconciliation-btn intranet-authority-reconciliation-add-400" data-forma="' + escaparAttr(nomeVariante) + '">Adicionar ao 400</button>' : '<span class="intranet-authority-reconciliation-muted" title="Forma não decomponível com segurança">Rever</span>') +
                            '</div>';
                    });
                    html += '</div></div>';
                }

                html += '</div></div></div>';
            });

            $("#intranet-authority-reconciliation-wikidata").html(html || '<div class="intranet-authority-reconciliation-empty">Sem resultados.</div>');
            memorizarEstadoPesquisa();
        }

        function entidadeEhPessoaHumana(entidade) {
            var p31 = entidade && entidade.claims && entidade.claims.P31;
            if (!Array.isArray(p31)) return false;

            return p31.some(function (claim) {
                try {
                    return claim.mainsnak.datavalue.value.id === CONFIG.wikidataHumanQid;
                } catch (e) {
                    return false;
                }
            });
        }

        function carregarEntidadeWikidata(qid, callback) {
            qid = String(qid || "").toUpperCase();
            if (!/^Q\d+$/.test(qid)) return callback(null);

            if (STATE.cacheEntidades[qid]) {
                callback(STATE.cacheEntidades[qid]);
                return;
            }

            var req = $.ajax({
                url: "https://www.wikidata.org/w/api.php",
                dataType: "json",
                timeout: CONFIG.timeout,
                data: {
                    action: "wbgetentities",
                    format: "json",
                    ids: qid,
                    props: "labels|descriptions|aliases|claims|sitelinks",
                    origin: "*"
                }
            }).done(function (data) {
                var entidade = data && data.entities ? data.entities[qid] : null;
                if (entidade && entidade.missing === undefined) {
                    STATE.cacheEntidades[qid] = entidade;
                    callback(entidade);
                } else {
                    callback(null);
                }
            }).fail(function () {
                callback(null);
            });

            registarPedido(req);
        }

        function obterLabelsEntidades(ids, callback) {
            ids = removerDuplicados(ids || []).filter(function (id) { return /^Q\d+$/.test(id); });
            if (!ids.length) return callback({});

            var resultado = {};
            var faltam = [];

            ids.forEach(function (id) {
                if (STATE.cacheLabels[id]) resultado[id] = STATE.cacheLabels[id];
                else faltam.push(id);
            });

            if (!faltam.length) return callback(resultado);

            var req = $.ajax({
                url: "https://www.wikidata.org/w/api.php",
                dataType: "json",
                timeout: CONFIG.timeout,
                data: {
                    action: "wbgetentities",
                    format: "json",
                    ids: faltam.join("|"),
                    props: "labels",
                    languages: "pt|en",
                    origin: "*"
                }
            }).done(function (data) {
                var entidades = (data && data.entities) || {};
                Object.keys(entidades).forEach(function (id) {
                    STATE.cacheLabels[id] = entidades[id];
                    resultado[id] = entidades[id];
                });
                callback(resultado);
            }).fail(function () {
                callback(resultado);
            });

            registarPedido(req);
        }

        /* ======================================================
           VIAF
           ====================================================== */

        function requisitarVIAF(termo, sucesso, falha) {
            termo = normalizarTermoPesquisa(termo);
            if (!termo) {
                if (typeof falha === "function") falha("empty");
                return null;
            }

            var terminado = false;
            var reqPrincipal = $.ajax({
                url: "https://viaf.org/viaf/AutoSuggest?query=" + encodeURIComponent(termo),
                dataType: "json",
                method: "GET",
                crossDomain: true,
                timeout: CONFIG.timeout,
                cache: true
            }).done(function (dados) {
                if (terminado) return;
                terminado = true;
                if (typeof sucesso === "function") sucesso(dados || {});
            }).fail(function (_xhr, status) {
                if (terminado || status === "abort") return;

                /* JSONP executa código remoto no contexto da página. Mantém-se apenas
                   como fallback explícito para o VIAF, porque algumas instalações bloqueiam
                   a resposta JSON por CORS. Pode ser desativado em CONFIG. */
                if (!CONFIG.permitirFallbackJsonpVIAF) {
                    terminado = true;
                    if (typeof falha === "function") falha(status || "cors");
                    return;
                }

                var reqFallback = $.ajax({
                    url: "https://viaf.org/viaf/AutoSuggest",
                    dataType: "jsonp",
                    timeout: CONFIG.timeout,
                    cache: true,
                    data: { query: termo }
                }).done(function (dados) {
                    if (terminado) return;
                    terminado = true;
                    if (typeof sucesso === "function") sucesso(dados || {});
                }).fail(function (_xhr2, status2) {
                    if (terminado || status2 === "abort") return;
                    terminado = true;
                    if (typeof falha === "function") falha(status2 || status || "error");
                });

                registarPedido(reqFallback);
            });

            registarPedido(reqPrincipal);
            return reqPrincipal;
        }

        function pesquisarVIAF(termo, token) {
            $("#intranet-authority-reconciliation-viaf").html('<div class="intranet-authority-reconciliation-loading">A pesquisar…</div>');

            requisitarVIAF(termo, function (dados) {
                if (token !== STATE.tokenPesquisa) return;

                var lista = dados && dados.result ? dados.result : [];
                if (!lista.length) {
                    $("#intranet-authority-reconciliation-viaf").html('<div class="intranet-authority-reconciliation-empty">Sem resultados VIAF.</div>');
                    memorizarEstadoPesquisa();
                    return;
                }

                var html = "";
                lista.slice(0, CONFIG.maxResultadosVIAF).forEach(function (item) {
                    var viafid = limparTexto(item.viafid || "");
                    var termoResultado = limparTexto(item.term || item.displayForm || "");
                    if (!/^\d+$/.test(viafid)) return;

                    html += '<div class="intranet-authority-reconciliation-result">' +
                        '<div class="intranet-authority-reconciliation-result-name">' + escaparHTML(termoResultado || "VIAF") + '</div>' +
                        '<div class="intranet-authority-reconciliation-id">' + escaparHTML(viafid) + '</div>' +
                        '<div class="intranet-authority-reconciliation-actions">' +
                            '<a class="intranet-authority-reconciliation-link" href="https://viaf.org/viaf/' + encodeURIComponent(viafid) + '" target="_blank" rel="noopener noreferrer">Abrir</a>' +
                            '<button type="button" class="intranet-authority-reconciliation-btn intranet-authority-reconciliation-primary intranet-authority-reconciliation-apply" data-valor="' + escaparAttr(viafid) + '" data-fonte="viaf">Aplicar VIAF</button>' +
                        '</div>' +
                    '</div>';
                });

                $("#intranet-authority-reconciliation-viaf").html(html || '<div class="intranet-authority-reconciliation-empty">Sem resultados VIAF.</div>');
                memorizarEstadoPesquisa();
            }, function () {
                if (token !== STATE.tokenPesquisa) return;
                $("#intranet-authority-reconciliation-viaf").html('<div class="intranet-authority-reconciliation-error">Não foi possível consultar o VIAF.</div><div class="intranet-authority-reconciliation-actions"><button type="button" class="intranet-authority-reconciliation-btn" id="intranet-authority-reconciliation-retry-viaf">Tentar novamente</button></div>');
                memorizarEstadoPesquisa();
            });
        }


        /* ======================================================
           UNIMARC 017 / 200 / 400
           ====================================================== */

        /* ======================================================
           LEITURA UNIMARC 200 / 400
           ====================================================== */

        /**
         * Localiza o VALOR de um subcampo MARC dentro de uma ocorrência 200/400.
         * Importante: o editor Koha também contém pequenos inputs com os códigos
         * de subcampo (a, b, c, f). Esses inputs nunca podem ser confundidos com
         * o conteúdo catalogado.
         */
        function obterElementoSubcampoPessoa(campo, codigo) {
            var $native=campo && campo.find ? campo.find('[name*="_subfield_'+codigo+'_"].input_marceditor').filter('input:not([type=hidden]), textarea, select').first() : $();
            if ($native.length) return $native;
            if (!campo || !campo.length) return $();
            codigo = String(codigo || "").toLowerCase();
            var encontrado = $();
            var labels = ROTULOS_SUBCAMPOS_PESSOA[codigo] || [];

            /**
             * No editor MARC do Koha, o código do subcampo e o respetivo valor são
             * ambos inputs de texto. A marcação/classe desses inputs varia entre
             * versões e frameworks, pelo que não podemos depender de .subfieldcode
             * nem da largura do input.
             *
             * Regra: localizar primeiro um input cujo VALOR seja exatamente o código
             * ($a/$b/$c/$f). Depois subir apenas até ao primeiro contentor que contenha
             * esse código e pelo menos outro input de texto. O valor é o outro input,
             * nunca o próprio código.
             */
            campo.find("input[type='text']").each(function () {
                var $codeInput = $(this);
                if (limparTexto($codeInput.val()).toLowerCase() !== codigo) return;

                var $node = $codeInput.parent();
                var $row = $();
                var guard = 0;

                while ($node.length && guard++ < 8) {
                    if ($node[0] === campo[0]) break;

                    var $texts = $node.find("input[type='text'], textarea").filter(function () {
                        return this !== $codeInput[0];
                    });

                    // O primeiro ancestral pequeno com outro campo editável é a linha
                    // do subcampo. Evita subir até à ocorrência 200 inteira.
                    if ($texts.length) {
                        $row = $node;
                        break;
                    }
                    $node = $node.parent();
                }

                if (!$row.length) return;

                var $candidatos = $row.find("input[type='text'], textarea").filter(function () {
                    if (this === $codeInput[0]) return false;
                    var $x = $(this);
                    var v = limparTexto($x.val());

                    // Excluir indicadores/códigos MARC e outros pequenos inputs de controlo.
                    if (/^[a-z0-9]$/i.test(v) && String(v).toLowerCase() !== String(limparTexto($x.attr('data-value') || '')).toLowerCase()) {
                        return false;
                    }
                    return true;
                });

                if ($candidatos.length) {
                    // Em Koha o valor catalogado é, em regra, o último input editável da linha.
                    // Preferir candidatos com texto > 1 carácter; aceitar vazio para subcampos
                    // ainda não preenchidos sem devolver o código do subcampo.
                    var $comConteudo = $candidatos.filter(function () {
                        return limparTexto($(this).val()).length > 1;
                    });
                    encontrado = $comConteudo.length ? $comConteudo.last() : $candidatos.last();
                    return false;
                }
            });
            if (encontrado.length) return encontrado;

            // Fallback semântico: localizar a linha pelo rótulo do framework e escolher
            // um input que não seja um código MARC de um carácter.
            for (var i = 0; i < labels.length; i++) {
                var alvo = labels[i].toLowerCase();
                campo.find("li, tr, p, div").each(function () {
                    if (encontrado.length) return false;
                    var $linha = $(this);
                    var txt = limparTexto($linha.text()).toLowerCase();
                    if (txt.indexOf(alvo) === -1) return;

                    var $vals = $linha.find("input[type='text'], textarea").filter(function () {
                        var v = limparTexto($(this).val());
                        return !/^[a-z]$/i.test(v);
                    });
                    if ($vals.length) encontrado = $vals.last();
                });
                if (encontrado.length) break;
            }

            return encontrado;
        }

        function obterSubcampoPessoa(campo, codigo) {
            var $el = obterElementoSubcampoPessoa(campo, codigo);
            return $el.length ? limparTexto($el.val()) : "";
        }

        function ehMarcadorPseudonimo(valor) {
            var v = limparTexto(valor || "").toLowerCase();
            return /^(?:pseud\.?|pseudónimo|pseudonimo|pseudonym)(?:\s|$)/i.test(v);
        }

        /** Reconstrói a forma de apresentação: $b + $a + $c, omitindo $c quando é apenas "pseud.". */
        function construirFormaNaturalPessoa(a, b, c) {
            a = limparTexto(a || ""); b = limparTexto(b || ""); c = limparTexto(c || "");
            var partes = [];
            if (b) partes.push(b);
            if (a) partes.push(a);
            if (c && !ehMarcadorPseudonimo(c)) partes.push(c);
            return limparTexto(partes.join(" "));
        }

        /** Lê todas as ocorrências 400; $c=pseud. marca a variante para P742. */
        function obterVariantes400Atuais() {
            var out = [], vistos = {};
            encontrarCampos400ParaAplicacao().forEach(function (campo) {
                var a = campo.campoA.length ? limparTexto(campo.campoA.val()) : "";
                var b = campo.campoB && campo.campoB.length ? limparTexto(campo.campoB.val()) : "";
                var c = campo.campoC && campo.campoC.length ? limparTexto(campo.campoC.val()) : "";
                if (!a && !b && !c) return;
                var forma = construirFormaNaturalPessoa(a, b, c);
                if (!forma) return;
                var chave = normalizarFormaComparacao(forma) + "|" + (ehMarcadorPseudonimo(c) ? "p" : "v");
                if (vistos[chave]) return;
                vistos[chave] = true;
                out.push({ a: a, b: b, c: c, forma: forma, pseudonimo: ehMarcadorPseudonimo(c) });
            });
            return out;
        }

        /**
         * Localiza as ocorrências MARC pela etiqueta visível exata (017/200/400).
         * É deliberadamente restritivo: nunca usa um div ancestral que contenha vários
         * campos MARC, pois isso permitia que um 017 fosse confundido com um 400.
         */
        function encontrarRaizesCampoMarc(tag) {
            var $native=$('#authoritytabs li.tag[id^="tag_'+tag+'_"]');
            if ($native.length) return $native.map(function(){return $(this);}).get();
            tag = String(tag || "");
            var raizes = [], vistos = [];
            if (!/^\d{3}$/.test(tag)) return raizes;

            $("span, label, strong, b, legend, div").filter(function () {
                var $el = $(this);
                if ($el.children().length) return false;
                return limparTexto($el.text()) === tag;
            }).each(function () {
                var $hit = $(this);
                var $li = $hit.closest("li");
                if (!$li.length) return;

                // Se o marcador estiver dentro de um subelemento, escolher o menor LI
                // que ainda contém pelo menos um código de subcampo editável.
                var $root = $li;
                while ($root.length) {
                    var temSubcampo = $root.find("input[type='text']").filter(function () {
                        var v = limparTexto($(this).val());
                        return /^[a-z0-9]$/i.test(v);
                    }).length > 0;
                    if (temSubcampo) break;
                    var $pai = $root.parent().closest("li");
                    if (!$pai.length) break;
                    $root = $pai;
                }

                if (!$root.length) return;
                var node = $root[0];
                if (vistos.indexOf(node) !== -1) return;
                vistos.push(node);
                raizes.push($root);
            });

            // Fallback conservador para frameworks cujo número da etiqueta não esteja
            // num elemento folha: procurar o menor LI que contenha a etiqueta e subcampos.
            if (!raizes.length) {
                $("li").each(function () {
                    var $li = $(this);
                    var texto = limparTexto($li.text());
                    if (texto.indexOf(tag) === -1) return;
                    var temCodigo = $li.find("input[type='text']").filter(function () {
                        return /^[a-z0-9]$/i.test(limparTexto($(this).val()));
                    }).length > 0;
                    if (!temCodigo) return;
                    var node = $li[0];
                    if (vistos.indexOf(node) !== -1) return;
                    vistos.push(node);
                    raizes.push($li);
                });
                // Menores blocos primeiro, para evitar apanhar o formulário inteiro.
                raizes.sort(function (a, b) { return a.find("input,textarea").length - b.find("input,textarea").length; });
                if (raizes.length > 1) {
                    var minimo = raizes[0].find("input,textarea").length;
                    raizes = raizes.filter(function (r) { return r.find("input,textarea").length === minimo; });
                }
            }
            return raizes;
        }

        function obterCampo200Autoridade() {
            var raizes = encontrarRaizesCampoMarc("200");
            for (var i = 0; i < raizes.length; i++) {
                if (obterElementoSubcampoPessoa(raizes[i], "a").length) return raizes[i];
            }
            return $();
        }

        function obterValorSubcampo(campo, etiqueta) {
            var valor = "";
            if (!campo || !campo.length) return "";

            campo.find("li, div, p, tr").each(function () {
                var linha = $(this);
                var texto = limparTexto(linha.text());
                if (texto.indexOf(etiqueta) === -1) return;

                var input = linha.find("input[type='text'], textarea").filter(function () {
                    return $(this).is(":visible") && $(this).outerWidth() > 70;
                }).last();

                if (input.length) {
                    valor = limparTexto(input.val());
                    return false;
                }
            });
            return valor;
        }

        function obterIdentificadores017Atuais() {
            var identificadores = [];
            var vistos = {};
            encontrarCampos017ParaAplicacao().forEach(function (campo) {
                var valorA = campo.campoA.length ? limparTexto(campo.campoA.val()) : "";
                var valor2 = campo.campo2.length ? limparTexto(campo.campo2.val()).toLowerCase() : "";
                if (!valorA && !valor2) return;

                var chave = valorA.toUpperCase() + "|" + valor2;
                if (vistos[chave]) return;
                vistos[chave] = true;

                identificadores.push({
                    valor: valorA,
                    fonte: valor2,
                    tipo: classificarIdentificador017(valorA, valor2)
                });
            });
            return identificadores;
        }

        /**
         * Localiza exclusivamente ocorrências MARC 017 e os seus subcampos $a e $2.
         * Não procura rótulos genéricos fora da ocorrência; assim VIAF/Wikidata nunca
         * podem ser escritos num 200/400 por colisão de DOM.
         */
        function encontrarCampos017ParaAplicacao() {
            var campos = [];
            var vistos = {};

            encontrarRaizesCampoMarc("017").forEach(function (bloco) {
                var campoA = obterElementoSubcampoPessoa(bloco, "a");
                var campo2 = obterElementoSubcampoPessoa(bloco, "2");
                if (!campoA.length || !campo2.length) return;

                var idA = campoA.attr("id") || campoA.attr("name") || "";
                var id2 = campo2.attr("id") || campo2.attr("name") || "";
                var chave = idA + "|" + id2;
                if (!chave || vistos[chave]) return;
                vistos[chave] = true;

                campos.push({
                    bloco: bloco,
                    campoA: campoA,
                    campo2: campo2,
                    indicador1: encontrarIndicador017Robusto(bloco)
                });
            });
            return campos;
        }

        /**
         * Indicador 1 do 017: considerar apenas pequenos inputs anteriores ao primeiro
         * código de subcampo. Isto impede que os inputs "a" ou "2" sejam alterados.
         */
        function encontrarIndicador017Robusto(bloco) {
            var indicador = bloco && bloco.find ? bloco.find('input[name^="tag_017_indicator1_"]').first() : $();
            if (indicador.length) return indicador;
            if (!bloco || !bloco.length) return indicador;

            var $inputs = bloco.find("input[type='text']");
            var indicePrimeiroCodigo = -1;
            $inputs.each(function (i) {
                var v = limparTexto($(this).val()).toLowerCase();
                if (v === "a" || v === "2") {
                    indicePrimeiroCodigo = i;
                    return false;
                }
            });

            $inputs.each(function (i) {
                if (indicePrimeiroCodigo >= 0 && i >= indicePrimeiroCodigo) return false;
                var $input = $(this);
                var valor = limparTexto($input.val());
                var largura = $input.outerWidth();
                if (largura <= 55 && (valor === "" || valor === "7" || valor.length === 1)) {
                    indicador = $input;
                    return false;
                }
            });
            return indicador;
        }

        function classificarIdentificador017(valor, fonte) {
            var v = limparTexto(valor);
            var f = limparTexto(fonte).toLowerCase();
            if (/^Q\d+$/i.test(v) || f.indexOf("wikidata") !== -1) return "wikidata";
            if (/^\d+$/.test(v) && f.indexOf("viaf") !== -1) return "viaf";
            return "outro";
        }

        /** Devolve a primeira ocorrência 017 totalmente vazia. */
        function encontrar017Livre() {
            var livre = null;
            encontrarCampos017ParaAplicacao().some(function (campo) {
                var valorA = campo.campoA.length ? limparTexto(campo.campoA.val()) : "";
                var valor2 = campo.campo2.length ? limparTexto(campo.campo2.val()) : "";
                if (!valorA && !valor2 && !campo.bloco.find(".input_marceditor").toArray().some(function(el){return limparTexto($(el).val());})) {
                    livre = campo;
                    return true;
                }
                return false;
            });
            return livre;
        }

        /**
         * Tenta criar uma nova ocorrência repetível de 017 usando o controlo nativo do Koha.
         * Não clona manualmente HTML: isso poderia quebrar IDs/names internos do editor MARC.
         */
        function tentarCriarNovo017(callback) {
            callback = typeof callback === "function" ? callback : function () {};
            var antes = encontrarCampos017ParaAplicacao().length;
            var $gatilho = $();

            encontrarCampos017ParaAplicacao().some(function (campo) {
                var $zona = campo.bloco.closest("li");
                if (!$zona.length) $zona = campo.bloco;

                var $candidatos = $zona.find("button, input[type='button'], a").filter(function () {
                    var $el = $(this);
                    var onclick = String($el.attr("onclick") || "");
                    var texto = limparTexto([$el.text(), $el.attr("title"), $el.attr("aria-label"), $el.val()].filter(Boolean).join(" ")).toLowerCase();

                    // O editor MARC do Koha historicamente usa CloneField para repetir campos.
                    if (/CloneField\s*\(/i.test(onclick)) return true;
                    if (/repetir campo|duplicar campo|adicionar campo|novo campo|repeat field|clone field/i.test(texto)) return true;
                    return false;
                }).first();

                if ($candidatos.length) {
                    $gatilho = $candidatos;
                    return true;
                }
                return false;
            });

            if (!$gatilho.length) {
                callback(null);
                return;
            }

            try {
                $gatilho.trigger("click");
            } catch (e) {
                console.warn("Authority Reconciliation: não foi possível acionar a repetição do campo 017", e);
                callback(null);
                return;
            }

            // O Koha cria a nova ocorrência de forma síncrona na maioria das versões,
            // mas damos uma pequena margem para handlers internos do editor.
            window.setTimeout(function () {
                var camposDepois = encontrarCampos017ParaAplicacao();
                var livre = encontrar017Livre();
                if (camposDepois.length > antes && livre) callback(livre);
                else callback(livre || null);
            }, 120);
        }

        /** Escreve e confirma os valores numa ocorrência 017 já localizada. */
        function escrever017(campo, valor, fonte) {
            if (!campo || !campo.campoA || !campo.campoA.length || !campo.campo2 || !campo.campo2.length) return false;

            if (campo.indicador1 && campo.indicador1.length) {
                campo.indicador1.val("7").trigger("input").trigger("change");
            }
            campo.bloco.find('input[name^="tag_017_indicator2_"]').val("").trigger("change");
            campo.campoA.val(valor).trigger("input").trigger("change");
            campo.campo2.val(fonte).trigger("input").trigger("change");

            return limparTexto(campo.campoA.val()).toUpperCase() === limparTexto(valor).toUpperCase() &&
                   limparTexto(campo.campo2.val()).toLowerCase() === limparTexto(fonte).toLowerCase();
        }

        function capturarEstadoResultadosPesquisa() {
            return {
                termo: limparTexto($("#intranet-authority-reconciliation-term").val() || ""),
                wikidataHtml: $("#intranet-authority-reconciliation-wikidata").length ? $("#intranet-authority-reconciliation-wikidata").html() : "",
                viafHtml: $("#intranet-authority-reconciliation-viaf").length ? $("#intranet-authority-reconciliation-viaf").html() : "",
                createHtml: $("#intranet-authority-reconciliation-create-area").length ? $("#intranet-authority-reconciliation-create-area").html() : "",
                estadoHtml: $("#intranet-authority-reconciliation-state").length ? $("#intranet-authority-reconciliation-state").html() : ""
            };
        }

        function restaurarEstadoResultadosPesquisa(snapshot) {
            if (!snapshot) return;
            if (snapshot.termo && $("#intranet-authority-reconciliation-term").length) $("#intranet-authority-reconciliation-term").val(snapshot.termo);
            if (snapshot.wikidataHtml && $("#intranet-authority-reconciliation-wikidata").length) $("#intranet-authority-reconciliation-wikidata").html(snapshot.wikidataHtml);
            if (snapshot.viafHtml && $("#intranet-authority-reconciliation-viaf").length) $("#intranet-authority-reconciliation-viaf").html(snapshot.viafHtml);
            if (snapshot.createHtml && $("#intranet-authority-reconciliation-create-area").length) $("#intranet-authority-reconciliation-create-area").html(snapshot.createHtml);
            if (snapshot.estadoHtml && $("#intranet-authority-reconciliation-state").length) $("#intranet-authority-reconciliation-state").html(snapshot.estadoHtml);
        }

        /** Guarda a pesquisa atual para sobreviver a rerenders e ao fechar/reabrir o painel. */
        function memorizarEstadoPesquisa() {
            if (!$("#intranet-authority-reconciliation-term").length) return;
            STATE.pesquisaPersistente = capturarEstadoResultadosPesquisa();
        }


        /**
         * Garante a secção do Painel de Identidade sem reconstruir a pesquisa.
         * É usado após aplicar um QID para manter Wikidata e VIAF visíveis no mesmo DOM.
         */
        function garantirControloGrafo(qid) {
            qid=String(qid||'').toUpperCase();if(!/^Q\d+$/.test(qid))return;
            var $area=$('#intranet-authority-reconciliation-graph-area');if(!$area.length)return;
            if($area.attr('data-qid')!==qid){STATE.v2Token=(STATE.v2Token||0)+1;STATE.v2Entity=null;STATE.v2Map={};STATE.entidadeAtual=null;$area.empty().attr('data-qid',qid);}
            STATE.qidAtual=qid;
            // Preserve the results and leave reconciliation accessible for the VIAF step.
            if(STATE.ra21View!=='search')ra21View(STATE.ra21View==='local'?'local':'bio');
            else if(STATE.aberto)carregarGrafoAccordion();
        }

        /**
         * Aplica Wikidata/VIAF ao 017 sem substituir dados existentes.
         * Se não existir um 017 livre, tenta criar uma nova ocorrência pelo mecanismo nativo do Koha.
         */
        function aplicarNoCampo017(valor, fonte) {
            valor = limparTexto(valor);
            fonte = limparTexto(fonte).toLowerCase();

            if (!valor || !["wikidata", "viaf"].includes(fonte)) return;
            if (fonte === "wikidata") valor = valor.toUpperCase();

            if (fonte === "wikidata" && !/^Q\d+$/.test(valor)) {
                setEstado("QID Wikidata inválido.", true);
                return;
            }
            if (fonte === "viaf" && !/^\d+$/.test(valor)) {
                setEstado("Identificador VIAF inválido.", true);
                return;
            }

            atualizarAuthorityState();
            var jaExiste = (STATE.authority.ids017 || []).some(function (id) {
                return limparTexto(id.valor).toUpperCase() === valor.toUpperCase() &&
                       limparTexto(id.fonte).toLowerCase() === fonte;
            });

            if (jaExiste) {
                setEstado("O identificador " + valor + " já existe no campo 017.");
                if (fonte === "wikidata") garantirControloGrafo(valor);
                memorizarEstadoPesquisa();
                return;
            }

            var conflitos = (STATE.authority.ids017 || []).filter(function(id){return limparTexto(id.fonte).toLowerCase()===fonte && limparTexto(id.valor) && limparTexto(id.valor).toUpperCase()!==valor.toUpperCase();});
            if (conflitos.length) { setEstado("Já existe um identificador diferente da mesma fonte. Confirme a identidade e corrija manualmente o 017 existente.", true); window.alert("Já existe outro identificador " + fonte + ". Nenhuma alteração efetuada."); return; }
            if (!window.confirm("Confirma a identidade e pretende aplicar " + fonte + " " + valor + " no 017?")) return;

            function concluirAplicacao(campo) {
                if (!campo) {
                    setEstado("Não foi possível criar/localizar uma ocorrência 017 livre para aplicar " + fonte.toUpperCase() + ".", true);
                    return;
                }

                try {
                    if (!escrever017(campo, valor, fonte)) {
                        setEstado("O botão respondeu, mas o Koha não confirmou a escrita de " + fonte.toUpperCase() + " no campo 017.", true);
                        return;
                    }

                    atualizarAuthorityState();
                    atualizarResumoLateral();

                    // Verificação final a partir do próprio formulário Koha.
                    var confirmado = (STATE.authority.ids017 || []).some(function (id) {
                        return limparTexto(id.valor).toUpperCase() === valor.toUpperCase() &&
                               limparTexto(id.fonte).toLowerCase() === fonte;
                    });

                    if (!confirmado) {
                        setEstado("O valor foi escrito, mas o Authority Reconciliation não conseguiu confirmar o novo 017. Verifique o campo antes de gravar.", true);
                        return;
                    }

                    if (fonte === "wikidata") {
                        garantirControloGrafo(valor);
                        setEstado("Wikidata aplicado no 017. Consulte Identidade ou confirme o VIAF nos resultados abaixo. Falta guardar no Koha.");
                    } else {
                        setEstado("VIAF aplicado no 017: " + valor + ".");
                    }

                    ra21Refresh();
                    // Não reconstruir a pesquisa: os resultados permanecem no DOM.
                    memorizarEstadoPesquisa();
                } catch (e) {
                    console.error("Authority Reconciliation: erro ao aplicar 017", e);
                    setEstado("Não foi possível aplicar o identificador no campo 017.", true);
                }
            }

            var livre = encontrar017Livre();
            if (livre) {
                concluirAplicacao(livre);
                return;
            }

            // Depois de aplicar o primeiro identificador pode não existir uma segunda ocorrência 017.
            // Tentamos criá-la pelo botão nativo de repetição do Koha e só depois escrevemos.
            setEstado("A preparar uma nova ocorrência 017 para " + fonte.toUpperCase() + "…");
            tentarCriarNovo017(function (novoCampo) {
                concluirAplicacao(novoCampo);
            });
        }

        function mostrarFichaDepoisDeAplicar(qid) {
            atualizarAuthorityState();
            garantirControloGrafo(qid);
            memorizarEstadoPesquisa();
        }

        /* ======================================================
           HELPERS WIKIDATA
           ====================================================== */

        function obterIdsClaims(entidade, propriedade) {
            var ids = [];
            var claims = entidade && entidade.claims && entidade.claims[propriedade];
            if (!Array.isArray(claims)) return ids;

            claims.forEach(function (claim) {
                if (claim.rank === "deprecated") return;
                try {
                    var id = claim.mainsnak.datavalue.value.id;
                    if (id) ids.push(id);
                } catch (e) {}
            });
            return removerDuplicados(ids);
        }

        function obterValoresTextoClaims(entidade, propriedade) {
            var valores = [];
            var claims = entidade && entidade.claims && entidade.claims[propriedade];
            if (!Array.isArray(claims)) return valores;

            claims.forEach(function (claim) {
                if (claim.rank === "deprecated") return;
                try {
                    var v = claim.mainsnak.datavalue.value;
                    if (typeof v === "string" && v) valores.push(v);
                } catch (e) {}
            });
            return removerDuplicados(valores);
        }

        function obterPrimeiroValorTextoClaim(entidade, propriedade) {
            var valores = obterValoresTextoClaims(entidade, propriedade);
            return valores.length ? valores[0] : "";
        }

        function obterLabelsClaims(entidade, propriedade, entidadesRelacionadas) {
            return removerDuplicados(obterIdsClaims(entidade, propriedade).map(function (id) {
                return obterLabelEntidade(entidadesRelacionadas[id]);
            }).filter(Boolean));
        }

        function obterLabelEntidade(entidade) {
            if (!entidade || !entidade.labels) return "";
            if (entidade.labels.pt && entidade.labels.pt.value) return entidade.labels.pt.value;
            if (entidade.labels.en && entidade.labels.en.value) return entidade.labels.en.value;
            var keys = Object.keys(entidade.labels);
            return keys.length && entidade.labels[keys[0]] ? entidade.labels[keys[0]].value || "" : "";
        }

        function obterDescricaoEntidade(entidade) {
            if (!entidade || !entidade.descriptions) return "";
            if (entidade.descriptions.pt && entidade.descriptions.pt.value) return entidade.descriptions.pt.value;
            if (entidade.descriptions.en && entidade.descriptions.en.value) return entidade.descriptions.en.value;
            return "";
        }

        function obterAliases(entidade) {
            var aliases = [];
            if (!entidade || !entidade.aliases) return aliases;
            ["pt", "en"].forEach(function (lang) {
                (entidade.aliases[lang] || []).forEach(function (alias) {
                    if (alias && alias.value) aliases.push(alias.value);
                });
            });
            return removerDuplicados(aliases);
        }

        function obterPrimeiraDataClaims(entidade, propriedade) {
            var c=v2Claims(entidade||{},propriedade); var preferred=c.filter(function(x){return x.rank==='preferred';});
            c=preferred.length?preferred:c; return c.length===1?v2Date(c[0].mainsnak.datavalue.value):c.length>1?c.map(function(x){return v2Date(x.mainsnak.datavalue.value);}).join(' / '):'';
        }
        function formatarDataWikidata(valor) { return v2Date(valor); }
        function obterImagemWikidata(entidade) {
            var c=v2Claims(entidade||{},'P18'), pref=c.filter(function(x){return x.rank==='preferred';});
            var file=(pref.length?pref:c)[0]; file=file&&file.mainsnak.datavalue.value;
            return typeof file==='string'&&file?'https://commons.wikimedia.org/wiki/Special:FilePath/'+encodeURIComponent(file)+'?width=320':'';
        }

        /* ======================================================
           CRIAÇÃO ASSISTIDA NO WIKIDATA
           ====================================================== */

        /**
         * Prepara um novo item Wikidata apenas com dados explicitamente presentes
         * no registo local. Nada é inferido a partir de notas ou texto externo.
         */
        function renderAjudaCriacaoWikidata(expandida) {
            var $area = $("#intranet-authority-reconciliation-create-area");
            if (!$area.length) return;

            atualizarAuthorityState();
            var a = STATE.authority || {};
            var nome = limparTexto(a.nome || "");
            var viaf = a.viaf && a.viaf.length ? limparTexto(a.viaf[0].valor || "") : "";
            var datas = interpretarDatas200f(a.datas || "");
            var variantes = (a.variantes400 || []).map(function (v) { return v.forma; }).filter(Boolean);
            var pseudonimos = (a.variantes400 || []).filter(function (v) { return v.pseudonimo; }).map(function (v) { return v.forma; }).filter(Boolean);

            if (!expandida) {
                $area.html('<div class="intranet-authority-reconciliation-create-trigger"><button type="button" class="intranet-authority-reconciliation-btn" id="intranet-authority-reconciliation-prepare-wikidata">Não encontrou? Preparar novo item no Wikidata</button></div>');
                return;
            }

            var newItemUrl = "https://www.wikidata.org/wiki/Special:NewItem?label=" + encodeURIComponent(nome);
            var qs = construirQuickStatementsNovoItem({
                nome: nome,
                nascimento: datas.nascimento,
                morte: datas.morte,
                variantes: variantes,
                pseudonimos: pseudonimos,
                viaf: viaf
            });
            var qsUrl = "https://quickstatements.toolforge.org/#/v1=" + encodeURIComponent(qs.replace(/\n/g, "||"));

            var html = '' +
                '<div class="intranet-authority-reconciliation-box intranet-authority-reconciliation-box-spaced">' +
                    '<div class="intranet-authority-reconciliation-box-head"><strong>Preparar novo item Wikidata</strong><span class="intranet-authority-reconciliation-chip">assistido</span></div>' +
                    '<div class="intranet-authority-reconciliation-box-body">' +
                        '<div class="intranet-authority-reconciliation-desc">Dados preparados exclusivamente a partir desta autoridade UNIMARC. Reveja-os antes de executar o QuickStatements.</div>' +
                        (nome ? meta("Nome", nome) : '') +
                        '<div class="intranet-authority-reconciliation-meta"><strong>Tipo:</strong> ser humano (P31 = Q5)</div>' +
                        (datas.nascimento ? meta("Nascimento", datas.nascimento) : '') +
                        (datas.morte ? meta("Morte", datas.morte) : '') +
                        (variantes.length ? meta("Variantes", variantes.join(" · ")) : '') +
                        (pseudonimos.length ? meta("Pseudónimos", pseudonimos.join(" · ")) : '') +
                        (viaf ? meta("VIAF", viaf) : '<div class="intranet-authority-reconciliation-meta"><strong>VIAF:</strong> não existe no 017; não será acrescentado.</div>') +
                        (a.datas && !datas.interpretada ? '<div class="intranet-authority-reconciliation-meta"><strong>Datas não transportadas:</strong> ' + escaparHTML(a.datas) + ' (formato ambíguo)</div>' : '') +
                        '<div class="intranet-authority-reconciliation-actions">' +
                            '<a class="intranet-authority-reconciliation-link intranet-authority-reconciliation-primary" href="' + escaparAttr(newItemUrl) + '" target="_blank" rel="noopener noreferrer">Criar manualmente no Wikidata</a>' +
                            '<a class="intranet-authority-reconciliation-link" href="' + escaparAttr(qsUrl) + '" target="_blank" rel="noopener noreferrer">Abrir QuickStatements preparado</a>' +
                            '<button type="button" class="intranet-authority-reconciliation-btn" id="intranet-authority-reconciliation-copy-qs" data-qs="' + escaparAttr(qs) + '">Copiar comandos</button>' +
                        '</div>' +
                        '<div class="intranet-authority-reconciliation-desc intranet-authority-reconciliation-desc-spaced">Depois de criar o item, volte ao Authority Reconciliation e pesquise novamente o nome para aplicar o novo QID ao 017.</div>' +
                    '</div>' +
                '</div>';

            $area.html(html);
        }

        function construirQuickStatementsNovoItem(dados) {
            dados = dados || {};
            var nome = limparTexto(dados.nome || "");
            var viaf = limparTexto(dados.viaf || "");
            var variantes = removerDuplicados((dados.variantes || []).map(limparTexto).filter(Boolean));
            var pseudonimos = removerDuplicados((dados.pseudonimos || []).map(limparTexto).filter(Boolean));
            var linhas = ["CREATE"];

            if (nome) linhas.push('LAST|Lpt|"' + escaparQuickStatements(nome) + '"');
            linhas.push("LAST|P31|Q5");

            if (dados.nascimento) linhas.push("LAST|P569|" + dataAnoQuickStatements(dados.nascimento));
            if (dados.morte) linhas.push("LAST|P570|" + dataAnoQuickStatements(dados.morte));

            variantes.forEach(function (forma) {
                if (!forma || normalizarFormaComparacao(forma) === normalizarFormaComparacao(nome)) return;
                linhas.push('LAST|Apt|"' + escaparQuickStatements(forma) + '"');
            });

            pseudonimos.forEach(function (forma) {
                if (!forma) return;
                linhas.push('LAST|P742|"' + escaparQuickStatements(forma) + '"');
            });

            if (/^\d+$/.test(viaf)) linhas.push('LAST|P214|"' + viaf + '"'); // VIAF é sempre identificador externo P214, nunca alias/400
            return removerDuplicados(linhas).join("\n");
        }

        /** Aceita apenas datas anuais inequívocas de 200$f: AAAA-AAAA, AAAA- ou -AAAA. */
        function interpretarDatas200f(valor) {
            var original = limparTexto(valor || "");
            var v = original.replace(/[–—−]/g, "-").replace(/\s+/g, "");
            var m;
            if ((m = v.match(/^(\d{4})-(\d{4})$/))) return { nascimento: m[1], morte: m[2], interpretada: true };
            if ((m = v.match(/^(\d{4})-$/))) return { nascimento: m[1], morte: "", interpretada: true };
            if ((m = v.match(/^-(\d{4})$/))) return { nascimento: "", morte: m[1], interpretada: true };
            return { nascimento: "", morte: "", interpretada: !original };
        }

        function dataAnoQuickStatements(ano) {
            ano = String(ano || "");
            return /^\d{4}$/.test(ano) ? "+" + ano + "-00-00T00:00:00Z/9" : "";
        }

        function normalizarFormaComparacao(valor) {
            var v = limparTexto(valor || "").toLowerCase();
            if (typeof v.normalize === "function") v = v.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
            return v;
        }

        function escaparQuickStatements(valor) {
            return String(valor || "").replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/[\r\n]+/g, " ");
        }

        function copiarQuickStatements() {
            var qs = String($("#intranet-authority-reconciliation-copy-qs").attr("data-qs") || "");
            if (!qs) return;
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(qs).then(function () {
                    setEstado("Comandos QuickStatements copiados. Reveja-os antes de executar.");
                }).catch(function () {
                    setEstado("Não foi possível copiar automaticamente. Abra o QuickStatements preparado.", true);
                });
            } else {
                window.prompt("Copie os comandos QuickStatements:", qs);
            }
        }

        /* ======================================================
           UTILITÁRIOS
           ====================================================== */

        function preencherPesquisa(valor) {
            if ($("#intranet-authority-reconciliation-term").length && !limparTexto($("#intranet-authority-reconciliation-term").val())) {
                $("#intranet-authority-reconciliation-term").val(valor || "");
            }
        }


        function setEstado(msg, erro) {
            var $el = $("#intranet-authority-reconciliation-state,#ra21-status");
            if (!$el.length) return;
            $el.text(msg || "").css("color", erro ? "#b42318" : "#475467");
        }

        function meta(titulo, valor) {
            return '<div class="intranet-authority-reconciliation-meta"><strong>' + escaparHTML(titulo) + ':</strong> ' + escaparHTML(valor) + '</div>';
        }

        /** Limita e normaliza texto enviado a APIs externas. */
        function normalizarTermoPesquisa(txt) {
            return limparTexto(txt).slice(0, CONFIG.maxTermLength);
        }

        /** Aceita apenas HTTPS e hosts explicitamente autorizados. */
        function sanitizarUrlExterna(valor, hostsPermitidos) {
            try {
                var u = new URL(String(valor || ""), window.location.href);
                if (u.protocol !== "https:") return "";
                var host = u.hostname.toLowerCase();
                var permitido = (hostsPermitidos || []).some(function (h) {
                    h = String(h || "").toLowerCase();
                    return host === h || host.endsWith("." + h);
                });
                return permitido ? u.href : "";
            } catch (_e) {
                return "";
            }
        }


        function limparTexto(txt) {
            return $.trim(String(txt == null ? "" : txt).replace(/\s+/g, " "));
        }

        function limitarTexto(txt, max) {
            txt = limparTexto(txt);
            max = Number(max) || 500;
            return txt.length > max ? txt.slice(0, max) : txt;
        }

        function removerDuplicados(lista) {
            var vistos = Object.create(null);
            return (lista || []).filter(function (valor) {
                valor = limparTexto(valor);
                if (!valor || vistos[valor]) return false;
                vistos[valor] = true;
                return true;
            });
        }

        function escaparHTML(txt) {
            return String(txt == null ? "" : txt)
                .replace(/&/g, "&amp;")
                .replace(/</g, "&lt;")
                .replace(/>/g, "&gt;")
                .replace(/"/g, "&quot;")
                .replace(/'/g, "&#039;");
        }

        function escaparAttr(txt) {
            return escaparHTML(txt);
        }

        function escaparSelector(txt) {
            if ($.escapeSelector) return $.escapeSelector(txt);
            return String(txt || "").replace(/([ #;?%&,.+*~':"!^$[\]()=>|\/@])/g, "\\$1");
        }

        function debounce(fn, wait) {
            var timer = null;
            return function () {
                var ctx = this, args = arguments;
                clearTimeout(timer);
                timer = setTimeout(function () { fn.apply(ctx, args); }, wait);
            };
        }

        function registarPedido(xhr) {
            if (!xhr) return;
            STATE.xhr.push(xhr);
            xhr.always(function () {
                STATE.xhr = STATE.xhr.filter(function (x) { return x !== xhr; });
            });
        }

        function abortarPedidos() {
            (STATE.xhr || []).forEach(function (xhr) {
                try {
                    if (xhr && xhr.readyState !== 4 && typeof xhr.abort === "function") xhr.abort();
                } catch (e) {}
            });
            STATE.xhr = [];
        }
    });
})();
