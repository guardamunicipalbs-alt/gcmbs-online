/*
 * GCMBS — Bootstrap visual institucional.
 * V166: aprovações e correções pelo painel isolado; evita interceptadores legados.
 */
(()=>{
  'use strict';
  const root=document.documentElement;
  root.classList.add('gcmbs-ds','gc78-premium','gc79-refined','gc80-platform','gc81-login','gc102-cumulative','gc103-desktop-parity');
  root.classList.remove('gc77-preview');root.dataset.gc77Premium='1';
  document.querySelectorAll('link[href*="gcmbs-online-premium-v77"],script[src*="gcmbs-online-premium-v77"]').forEach(el=>el.remove());
  const loadStyle=(href,key)=>{if(document.querySelector(`link[data-${key}]`))return;const link=document.createElement('link');link.rel='stylesheet';link.href=href;link.setAttribute(`data-${key}`,'1');document.head.appendChild(link)};
  const loadScript=(src,key)=>{if(document.querySelector(`script[data-${key}]`))return;const script=document.createElement('script');script.src=src;script.defer=true;script.setAttribute(`data-${key}`,'1');document.head.appendChild(script)};
  loadStyle('css/gcmbs-premium-3d-v78.css?v=100080','gc78-premium');
  loadStyle('css/gcmbs-premium-3d-v79-fix.css?v=100080','gc79-refined');
  loadStyle('css/gcmbs-premium-3d-v79-r2.css?v=100080','gc79-r2');
  loadStyle('css/gcmbs-platform-parity-v80.css?v=100080','gc80-platform');
  if(!document.querySelector("#loginTela[data-login-desktop]")) loadStyle('css/gcmbs-login-institucional-v81.css?v=100081','gc81-login');
  loadStyle('css/gcmbs-cumulative-v102.css?v=100102','gc102-cumulative');
  loadStyle('css/gcmbs-desktop-parity-v103.css?v=100103','gc103-desktop-parity');
  if(!document.querySelector("#loginTela[data-login-desktop]")) loadStyle('css/gcmbs-v131-login-mobile-online.css?v=100147','gc131-login-mobile');
  if(!document.querySelector("#loginTela[data-login-desktop]")) loadStyle('css/gcmbs-v133-login-hero-fix.css?v=100147','gc133-login-hero-fix');
  if(!document.querySelector("#loginTela[data-login-desktop]")) loadStyle('css/gcmbs-login-hero-fallback-v140.css?v=100147','gc140-login-fallback');
  loadScript('js/gcmbs-premium-3d-v78.js?v=100080','gc78-premium');
  loadScript('js/gcmbs-premium-3d-v79-fix.js?v=100111','gc79-refined');
  loadScript('js/gcmbs-premium-3d-v79-r2.js?v=100080','gc79-r2');
  loadScript('js/gcmbs-platform-parity-v80.js?v=100080','gc80-platform');
  if(!document.querySelector("#loginTela[data-login-desktop]")) loadScript('js/gcmbs-login-institucional-v81.js?v=100081','gc81-login');
  loadScript('js/hf83-justificativas-protected-route.js?v=100154','gc83-justificativas');
  loadScript('js/gcmbs-justificativas-any-file-v134.js?v=100154','gc134-justificativas-any-file');
  loadScript('js/hf84-utf8-branding-fix.js?v=100084','gc84-utf8-branding');
  loadScript('js/gcmbs-cumulative-v102.js?v=20261214-login-3d-r3','gc102-cumulative');
  loadScript('js/gcmbs-desktop-parity-v103.js?v=100124','gc103-desktop-parity');
  if(!document.querySelector("#loginTela[data-login-desktop]")) loadScript('js/gcmbs-v131-login-mobile-online.js?v=100147','gc131-login-mobile');
  if(!document.querySelector("#loginTela[data-login-desktop]")) loadScript('js/gcmbs-login-hero-fallback-v140.js?v=100147','gc140-login-fallback');
  loadScript('js/gcmbs-bank-command-v133.js?v=100147','gc133-bank-command');
  loadScript('js/gcmbs-bank-filter-v136.js?v=100160','gc136-bank-filter');
  loadScript('js/gcmbs-permuta-confirm-v136.js?v=100154','gc136-permuta-confirm');
  loadScript('js/gcmbs-dashboard-dedupe-v136.js?v=100147','gc136-dashboard-dedupe');
  loadScript('js/gcmbs-bank-mobile-fixes-v137.js?v=100154','gc137-bank-mobile-fixes');
  loadScript('js/gcmbs-mobile-permissions-v140.js?v=100147','gc140-mobile-permissions');
  loadScript('js/gcmbs-permuta-admin-fixes-v141.js?v=100154','gc141-permuta-admin');
  loadScript('js/gcmbs-online-sync-v142.js?v=100147','gc142-online-sync');
  loadScript('js/gcmbs-command-pending-v143.js?v=100386-pendencias-only','gc143-command-pending');
  loadScript('js/gcmbs-password-reset-v144.js?v=100161','gc144-password-reset');
  loadScript('js/gcmbs-v145-production-parity.js?v=100147','gc145-production-parity');
  loadScript('js/gcmbs-v146-final-pending-fixes.js?v=100271-cloud-stability','gc146-final-pending');
  loadScript('js/gcmbs-v147-final-reconciliation.js?v=100159','gc147-final-reconciliation');
  loadScript('js/gcmbs-permuta-flow-v148.js?v=100161','gc148-permuta-flow');
  // R21: script já carregado diretamente pelo HTML com a versão vigente.
  // R21: script já carregado diretamente pelo HTML com a versão vigente.
  loadScript('js/gcmbs-online-authoritative-v160.js?v=100161','gc160-online-authoritative');
  loadScript('js/gcmbs-bank-audit-v162.js?v=100162','gc162-bank-audit');
  loadScript('js/gcmbs-bank-controls-v165.js?v=100165','gc165-bank-controls');
  loadScript('js/gcmbs-bank-safe-entry-v166.js?v=100166','gc166-bank-safe-entry');
  loadScript('js/gcmbs-relatorios-motoristas-v161.js?v=100161','gc161-relatorios-motoristas');
})();

import('./gcmbs-quadro-contagem-v149.js?v=100154')
  .catch(err=>console.warn('[GCMBS V149] falha ao carregar contagem do Quadro',err));
import('./gcmbs-visual-hf149.js?v=100160')
  .catch(err=>console.warn('[GCMBS HF149] falha no ajuste visual',err));