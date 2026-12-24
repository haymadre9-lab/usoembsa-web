// Iconos SVG elaborados (gradientes, sombras, brillos, relieve). viewBox 48x48.
window.ICONS = {
  // ─────────── Iconos del menú principal ───────────
  convenio: `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="cvCover" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4FA0FF"/><stop offset=".5" stop-color="#2E74E0"/><stop offset="1" stop-color="#0B3E91"/></linearGradient>
      <linearGradient id="cvSpine" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0A3D8C"/><stop offset="1" stop-color="#072554"/></linearGradient>
      <linearGradient id="cvPage" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#DCE6F2"/></linearGradient>
    </defs>
    <ellipse cx="24" cy="43" rx="16" ry="2.4" fill="#000" opacity=".35"/>
    <path fill="url(#cvCover)" d="M9 7h27a3 3 0 0 1 3 3v29a3 3 0 0 1-3 3H11a2 2 0 0 1-2-2z"/>
    <path fill="url(#cvSpine)" d="M9 7h6v35h-4a2 2 0 0 1-2-2z"/>
    <path fill="#fff" opacity=".22" d="M16 7h20a3 3 0 0 1 3 3v2H16z"/>
    <path fill="url(#cvPage)" d="M16 11h19a1.5 1.5 0 0 1 1.5 1.5v24A1.5 1.5 0 0 1 35 38H16z"/>
    <path fill="#c9d6e8" d="M16 11v27l-1.6-1.4V12.4z"/>
    <path stroke="#8aa2c4" stroke-width="1.3" stroke-linecap="round" d="M20 18h12M20 22h12M20 26h8"/>
    <path stroke="#c3d0e3" stroke-width="1.2" stroke-linecap="round" d="M20 30h12M20 33.5h7"/>
    <path fill="#E53935" d="M30 7h5v13l-2.5-2.6L30 20z"/>
    <path fill="#ff8a80" opacity=".7" d="M30 7h1.4v11z"/>
  </svg>`,

  calendarios: `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="calHead" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F0645A"/><stop offset="1" stop-color="#C62828"/></linearGradient>
      <linearGradient id="calBody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#E7ECF1"/></linearGradient>
    </defs>
    <ellipse cx="24" cy="43.5" rx="17" ry="2.2" fill="#000" opacity=".3"/>
    <rect x="7" y="11" width="34" height="30" rx="4" fill="#B0BAC4"/>
    <rect x="7" y="11" width="34" height="30" rx="4" fill="url(#calBody)"/>
    <path fill="url(#calHead)" d="M7 15a4 4 0 0 1 4-4h26a4 4 0 0 1 4 4v5H7z"/>
    <path fill="#fff" opacity=".25" d="M11 11h26a4 4 0 0 1 4 4v1H7v-1a4 4 0 0 1 4-4z"/>
    <rect x="14" y="7" width="3.4" height="8" rx="1.7" fill="#5a6572"/><rect x="14" y="7" width="3.4" height="8" rx="1.7" fill="#78848f" opacity=".5"/>
    <rect x="30.6" y="7" width="3.4" height="8" rx="1.7" fill="#5a6572"/>
    <g fill="#9aa6b2"><circle cx="15" cy="26" r="1.5"/><circle cx="21.5" cy="26" r="1.5"/><circle cx="28" cy="26" r="1.5"/><circle cx="34" cy="26" r="1.5"/>
      <circle cx="15" cy="32" r="1.5"/><circle cx="21.5" cy="32" r="1.5"/><circle cx="34" cy="32" r="1.5"/></g>
    <circle cx="28" cy="32" r="3.2" fill="#2E7D32"/><circle cx="27" cy="31" r="1" fill="#A5D6A7"/>
    <circle cx="15" cy="37.5" r="1.5" fill="#9aa6b2"/><circle cx="21.5" cy="37.5" r="1.5" fill="#9aa6b2"/>
  </svg>`,

  comite: `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="cmHead" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#E0B3FF"/><stop offset="1" stop-color="#8E24AA"/></radialGradient>
      <linearGradient id="cmBody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C77DF2"/><stop offset="1" stop-color="#7B1FA2"/></linearGradient>
      <radialGradient id="cmSide" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#D8BBF0"/><stop offset="1" stop-color="#9C64C4"/></radialGradient>
    </defs>
    <ellipse cx="24" cy="43.5" rx="18" ry="2.2" fill="#000" opacity=".3"/>
    <circle cx="11" cy="19" r="5" fill="url(#cmSide)"/>
    <path fill="url(#cmSide)" d="M3 36c0-5 3.6-8 8-8s8 3 8 8z"/>
    <circle cx="37" cy="19" r="5" fill="url(#cmSide)"/>
    <path fill="url(#cmSide)" d="M29 36c0-5 3.6-8 8-8s8 3 8 8z"/>
    <circle cx="24" cy="16" r="7" fill="url(#cmHead)"/>
    <path fill="#fff" opacity=".3" d="M24 9.5a7 7 0 0 1 5.8 3.1 7 7 0 0 0-11.6 0A7 7 0 0 1 24 9.5z"/>
    <path fill="url(#cmBody)" d="M12 40c0-7.5 5-12 12-12s12 4.5 12 12z"/>
    <path fill="#fff" opacity=".18" d="M24 28c4 0 7.5 1.6 9.6 4.8C31.4 31 27.9 30 24 30s-7.4 1-9.6 2.8C16.5 29.6 20 28 24 28z"/>
  </svg>`,

  trafico: `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="tfBox" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4a5560"/><stop offset="1" stop-color="#1c2530"/></linearGradient>
      <radialGradient id="tfR" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#ff8a80"/><stop offset="1" stop-color="#D50000"/></radialGradient>
      <radialGradient id="tfY" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#FFF59D"/><stop offset="1" stop-color="#F9A825"/></radialGradient>
      <radialGradient id="tfG" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#B9F6CA"/><stop offset="1" stop-color="#2E9E3A"/></radialGradient>
    </defs>
    <ellipse cx="22" cy="44" rx="13" ry="2" fill="#000" opacity=".3"/>
    <rect x="20" y="40" width="4" height="4" fill="#263238"/>
    <rect x="12" y="5" width="20" height="37" rx="6" fill="url(#tfBox)"/>
    <rect x="12" y="5" width="20" height="37" rx="6" fill="none" stroke="#5a6672" stroke-width=".6"/>
    <path fill="#fff" opacity=".12" d="M15 5h14a6 6 0 0 1 3 .9L15.5 23 12 20v-9a6 6 0 0 1 3-6z"/>
    <circle cx="22" cy="14" r="4.6" fill="url(#tfR)"/><circle cx="20.4" cy="12.4" r="1.4" fill="#fff" opacity=".7"/>
    <circle cx="22" cy="23.5" r="4.6" fill="url(#tfY)" opacity=".55"/>
    <circle cx="22" cy="33" r="4.6" fill="url(#tfG)" opacity=".55"/>
    <g opacity=".85"><path d="M33 12l6-2v3.2l-6 2z" fill="#D50000"/><path d="M33 21.5l6-2v3.2l-6 2z" fill="#F9A825"/></g>
  </svg>`,

  lineas: `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="lnMap" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF6E6"/><stop offset="1" stop-color="#F3E2C6"/></linearGradient>
      <radialGradient id="lnPin" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#FF8A65"/><stop offset="1" stop-color="#E64A19"/></radialGradient>
    </defs>
    <ellipse cx="24" cy="43.5" rx="17" ry="2.2" fill="#000" opacity=".3"/>
    <rect x="6" y="9" width="36" height="30" rx="5" fill="url(#lnMap)"/>
    <rect x="6" y="9" width="36" height="30" rx="5" fill="none" stroke="#d8c29a" stroke-width="1"/>
    <path fill="none" stroke="#c9b48c" stroke-width=".8" d="M6 20h36M6 29h36M18 9v30M30 9v30" opacity=".6"/>
    <path fill="none" stroke="#1E88E5" stroke-width="3.2" stroke-linecap="round" d="M11 34 C 12 24, 22 26, 23 17 S 33 11, 37 12"/>
    <path fill="none" stroke="#43A047" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="0.5 5" d="M12 15 C 20 18, 22 30, 34 33"/>
    <g><path d="M11 38c-2.4-3.4-4-5.2-4-7.5a4 4 0 0 1 8 0c0 2.3-1.6 4.1-4 7.5z" fill="url(#lnPin)"/><circle cx="11" cy="30.5" r="1.6" fill="#fff"/></g>
    <circle cx="37" cy="12" r="3" fill="#1565C0"/><circle cx="37" cy="12" r="1.2" fill="#fff"/>
  </svg>`,

  empleo: `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="emCase" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#53B85E"/><stop offset="1" stop-color="#1B5E20"/></linearGradient>
      <linearGradient id="emTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#66C06F"/><stop offset="1" stop-color="#2E7D32"/></linearGradient>
    </defs>
    <ellipse cx="24" cy="43.5" rx="17" ry="2.2" fill="#000" opacity=".3"/>
    <path fill="#2E7D32" d="M18 13a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v4h-3.2v-3a.9.9 0 0 0-.9-.9h-3.8a.9.9 0 0 0-.9.9v3H18z"/>
    <rect x="6" y="16" width="36" height="24" rx="4" fill="url(#emCase)"/>
    <path fill="#fff" opacity=".18" d="M10 16h28a4 4 0 0 1 4 4v2H6v-2a4 4 0 0 1 4-4z"/>
    <rect x="6" y="25" width="36" height="5" fill="#13431a" opacity=".55"/>
    <rect x="21" y="23" width="6" height="9" rx="1.4" fill="#FFD54F"/>
    <rect x="21" y="23" width="6" height="9" rx="1.4" fill="none" stroke="#C8A52E" stroke-width=".6"/>
    <circle cx="24" cy="27.5" r="1.3" fill="#8a6d12"/>
  </svg>`,

  cssl: `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="csShield" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF6E6E"/><stop offset=".5" stop-color="#E53935"/><stop offset="1" stop-color="#9A0007"/></linearGradient>
      <radialGradient id="csGloss" cx=".5" cy=".2" r=".9"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
    </defs>
    <ellipse cx="24" cy="44" rx="13" ry="2" fill="#000" opacity=".3"/>
    <path fill="url(#csShield)" d="M24 4l16 6v12c0 11.5-7 18.5-16 22.5C15 40.5 8 33.5 8 22V10z"/>
    <path fill="url(#csGloss)" d="M24 4l16 6v10c-4-4-10-6-16-6s-12 2-16 6V10z"/>
    <path fill="#000" opacity=".12" d="M24 44.5V4l16 6v12c0 11.5-7 18.5-16 22.5z"/>
    <path fill="#fff" d="M21 15h6v6.2h6.2v6H27V33.5h-6V27.2h-6.2v-6H21z"/>
    <path fill="#000" opacity=".08" d="M21 15h6v6.2h6.2v6H27V33.5h-6z"/>
  </svg>`,

  dac: `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="dacCone" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFA726"/><stop offset=".5" stop-color="#FB6D00"/><stop offset="1" stop-color="#C43E00"/></linearGradient>
      <linearGradient id="dacBase" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFB74D"/><stop offset="1" stop-color="#B64400"/></linearGradient>
    </defs>
    <ellipse cx="24" cy="43.5" rx="16" ry="2.4" fill="#000" opacity=".3"/>
    <path fill="url(#dacBase)" d="M8 40.5c0-1.6 7.2-2.6 16-2.6s16 1 16 2.6-7.2 2.8-16 2.8-16-1.2-16-2.8z"/>
    <path fill="#8A3200" opacity=".5" d="M9 39.4c2.5-1 8-1.6 15-1.6s12.5.6 15 1.6c-2.6 1.1-8.4 1.8-15 1.8s-12.4-.7-15-1.8z"/>
    <path fill="url(#dacCone)" d="M24 5.5c1 0 1.7.6 2 1.6l7.6 30.2c-2.7.7-6.1 1.1-9.6 1.1s-6.9-.4-9.6-1.1L22 7.1c.3-1 1-1.6 2-1.6z"/>
    <path fill="#fff" opacity=".28" d="M22.3 6.6c.3-.7.9-1.1 1.7-1.1v33.9c-1.9 0-3.8-.12-5.6-.36z"/>
    <path fill="#F5F5F5" d="M19.2 20.4l9.6 0 1.5 6-12.6 0z"/>
    <path fill="#F5F5F5" d="M16.7 30.2l14.6 0 1.4 5.6c-2.6.6-5.6.9-8.7.9s-6.1-.3-8.7-.9z"/>
    <path fill="#000" opacity=".12" d="M30.3 26.4l-1.5-6 .0 0 1.5 6zM32.7 35.8l-1.4-5.6 .0 0 1.4 5.6z"/>
    <circle cx="24" cy="12.5" r="2.4" fill="#FFF3E0"/><circle cx="24" cy="12.5" r="2.4" fill="#000" opacity=".06"/>
  </svg>`,

  documentos: `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="docPage" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#D7DCEC"/></linearGradient>
      <linearGradient id="docArrow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5C6BC0"/><stop offset="1" stop-color="#303F9F"/></linearGradient>
    </defs>
    <ellipse cx="24" cy="43.5" rx="14" ry="2.2" fill="#000" opacity=".3"/>
    <path fill="#283593" opacity=".55" d="M15 7h13l8 8v24a2 2 0 0 1-2 2H15a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2z"/>
    <path fill="url(#docPage)" d="M14 6h13l8 8v24a2 2 0 0 1-2 2H14a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z"/>
    <path fill="#9FA8DA" d="M27 6l8 8h-6a2 2 0 0 1-2-2z"/>
    <rect x="17" y="18" width="14" height="2.3" rx="1.1" fill="#9FA8DA"/>
    <rect x="17" y="23" width="14" height="2.3" rx="1.1" fill="#C5CAE9"/>
    <g>
      <rect x="21.4" y="26" width="5.2" height="8" rx="1" fill="url(#docArrow)"/>
      <path fill="url(#docArrow)" d="M18 33h12l-6 7z"/>
      <path fill="#fff" opacity=".25" d="M21.4 26h2v8h-2z"/>
    </g>
  </svg>`,

  noticias: `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="nwHorn" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF7A7A"/><stop offset=".5" stop-color="#E53935"/><stop offset="1" stop-color="#A3140F"/></linearGradient>
      <linearGradient id="nwHandle" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFCA28"/><stop offset="1" stop-color="#C79100"/></linearGradient>
    </defs>
    <ellipse cx="24" cy="43.5" rx="15" ry="2.2" fill="#000" opacity=".3"/>
    <path fill="#FFD54F" opacity=".9" d="M35 9l3-3M38 15h4M35 21l3 3" stroke="#FFC107" stroke-width="2.4" stroke-linecap="round"/>
    <path fill="url(#nwHorn)" d="M9 19.5l15-6.5c1-.5 2 .3 2 1.4v18.2c0 1.1-1 1.9-2 1.4l-15-6.5z"/>
    <path fill="#000" opacity=".12" d="M24 13v26c1 .5 2-.3 2-1.4V14.4c0-1.1-1-1.9-2-1.4z"/>
    <rect x="4.5" y="18.5" width="6.5" height="11" rx="2" fill="#6D4C41"/>
    <path fill="url(#nwHandle)" d="M12 29l5 2 -1.6 9.2c-.2 1.1-1.2 1.8-2.3 1.6l-1.4-.25c-1.1-.2-1.8-1.2-1.6-2.3z"/>
    <path fill="#fff" opacity=".28" d="M9 19.6l14.6-6.3c.5-.2 1 0 1.3.4L9 20.3z"/>
  </svg>`,

  contactos: `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="coCover" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#34D0C2"/><stop offset="1" stop-color="#00695C"/></linearGradient>
      <linearGradient id="coCard" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#E6EFEE"/></linearGradient>
      <radialGradient id="coFace" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#FFE0B2"/><stop offset="1" stop-color="#E67E22"/></radialGradient>
    </defs>
    <ellipse cx="24" cy="43.5" rx="17" ry="2.2" fill="#000" opacity=".3"/>
    <rect x="5" y="11" width="6" height="28" rx="2" fill="#3E2723"/>
    <circle cx="8" cy="16" r="1.5" fill="#CFD8DC"/><circle cx="8" cy="24" r="1.5" fill="#CFD8DC"/><circle cx="8" cy="32" r="1.5" fill="#CFD8DC"/>
    <rect x="11" y="9" width="31" height="32" rx="4" fill="url(#coCover)"/>
    <path fill="#fff" opacity=".2" d="M15 9h23a4 4 0 0 1 4 4v2H11v-2a4 4 0 0 1 4-4z"/>
    <rect x="16" y="15" width="22" height="21" rx="2.5" fill="url(#coCard)"/>
    <circle cx="23" cy="23" r="3.6" fill="url(#coFace)"/>
    <path fill="#F5A623" d="M16.8 34c0-4.2 2.8-6.4 6.2-6.4s6.2 2.2 6.2 6.4z"/>
    <path stroke="#4D6B6A" stroke-width="1.5" stroke-linecap="round" d="M31 21h5"/>
    <path stroke="#9ab0ae" stroke-width="1.3" stroke-linecap="round" d="M31 25h5M31 29h3.5"/>
  </svg>`,

  privado: `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="pvShield" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#90A4AE"/><stop offset=".5" stop-color="#546E7A"/><stop offset="1" stop-color="#263238"/></linearGradient>
      <linearGradient id="pvLock" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE082"/><stop offset=".5" stop-color="#FFB300"/><stop offset="1" stop-color="#E65100"/></linearGradient>
    </defs>
    <ellipse cx="24" cy="44" rx="13" ry="2" fill="#000" opacity=".3"/>
    <path fill="url(#pvShield)" d="M24 4l16 6v12c0 11.5-7 18.5-16 22.5C15 40.5 8 33.5 8 22V10z"/>
    <path fill="#fff" opacity=".22" d="M24 4l16 6v9c-4-3.5-10-5.5-16-5.5S12 15.5 8 19v-9z"/>
    <path fill="#000" opacity=".14" d="M24 44.5V4l16 6v12c0 11.5-7 18.5-16 22.5z"/>
    <path fill="none" stroke="#C98A14" stroke-width="3" d="M19 24v-4a5 5 0 0 1 10 0v4"/>
    <path fill="none" stroke="#FFD54F" stroke-width="1.2" d="M19.9 23.5v-3.5a4.1 4.1 0 0 1 4.1-4.1"/>
    <rect x="15.5" y="24" width="17" height="13" rx="2.5" fill="url(#pvLock)"/>
    <path fill="#fff" opacity=".35" d="M17 24h14a1.5 1.5 0 0 1 1.5 1.5v1.5h-17v-1.5A1.5 1.5 0 0 1 17 24z"/>
    <circle cx="24" cy="29.5" r="2.2" fill="#5D4037"/>
    <path fill="#5D4037" d="M23.1 30.5h1.8l.6 4h-3z"/>
  </svg>`,

  // ─────────── Iconos temáticos para carpetas ───────────
  manual: `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
    <defs><linearGradient id="mn1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5C6BC0"/><stop offset="1" stop-color="#283593"/></linearGradient></defs>
    <ellipse cx="24" cy="43" rx="15" ry="2" fill="#000" opacity=".3"/>
    <path fill="url(#mn1)" d="M10 8h26a3 3 0 0 1 3 3v29a2 2 0 0 1-2 2H12a2 2 0 0 1-2-2z"/>
    <path fill="#ffffff3d" d="M10 8h26a3 3 0 0 1 3 3v3H10z"/>
    <path fill="#1A237E" d="M10 8h4v34h-2a2 2 0 0 1-2-2z"/>
    <rect x="16" y="13" width="19" height="26" fill="#fff"/>
    <path fill="#1E88E5" d="M19 20h13a1.5 1.5 0 0 1 1.5 1.5v8a1.5 1.5 0 0 1-1.5 1.5H19a1.5 1.5 0 0 1-1.5-1.5v-8A1.5 1.5 0 0 1 19 20z"/>
    <path fill="#BBDEFB" d="M19 23h5v3.5h-5zM25.5 23h6v3.5h-6z"/>
    <circle cx="21.5" cy="31" r="1.6" fill="#212121"/><circle cx="29.5" cy="31" r="1.6" fill="#212121"/>
    <path stroke="#90A4AE" stroke-width="1.2" d="M19 35.5h13M19 37.5h9"/>
  </svg>`,
  clima: `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
    <defs><linearGradient id="cm1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E0F7FA"/><stop offset="1" stop-color="#80DEEA"/></linearGradient></defs>
    <ellipse cx="24" cy="42" rx="16" ry="2" fill="#000" opacity=".25"/>
    <rect x="8" y="12" width="32" height="15" rx="2" fill="url(#cm1)"/>
    <path fill="#fff" d="M8 12h30a2 2 0 0 1 2 2v3H6v-3a2 2 0 0 1 2-2z"/>
    <path stroke="#4DD0E1" stroke-width="1" d="M9 21h28M9 24h28"/>
    <path fill="none" stroke="#26C6DA" stroke-width="1.6" stroke-linecap="round" d="M14 31v6M14 31l-2 2M14 31l2 2"/>
    <path fill="none" stroke="#26C6DA" stroke-width="1.6" stroke-linecap="round" d="M24 32v6M24 32l-2 2M24 32l2 2"/>
    <path fill="none" stroke="#26C6DA" stroke-width="1.6" stroke-linecap="round" d="M34 31v6M34 31l-2 2M34 31l2 2"/>
  </svg>`,
  servicio: `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
    <defs><linearGradient id="sv1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#66BB6A"/><stop offset="1" stop-color="#2E7D32"/></linearGradient>
      <linearGradient id="sv2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFB74D"/><stop offset="1" stop-color="#E65100"/></linearGradient></defs>
    <ellipse cx="24" cy="42" rx="17" ry="2" fill="#000" opacity=".25"/>
    <path fill="url(#sv1)" d="M5 20a3 3 0 0 1 3-3h20a3 3 0 0 1 3 3v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z"/>
    <path fill="#C8E6C9" d="M7 19h9v6H7zM18 19h11v6H18z"/>
    <circle cx="11" cy="37" r="2.6" fill="#212121"/><circle cx="27" cy="37" r="2.6" fill="#212121"/>
    <path fill="url(#sv2)" d="M37 18l8 7h-2v11h-12V25h-2z"/><path fill="#5D4037" d="M33 27h5v9h-5z"/>
  </svg>`,

  // ─────────── Iconos auxiliares (actividad reciente / fallback) ───────────
  actas: `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
    <path fill="#00000022" d="M13 7h20l6 6v28H13z"/><path fill="#fff" stroke="#e0e0e0" d="M12 6h20l6 6v28H12z"/>
    <path fill="#F57C00" d="M32 6l6 6h-6z"/><path stroke="#3D5260" stroke-width="1.6" d="M16 16h18"/>
    <path stroke="#90A4AE" d="M16 20h17M16 24h17M16 28h13"/>
    <circle cx="31" cy="34" r="4" fill="none" stroke="#D32F2F" stroke-width="1.6"/>
    <path fill="#D32F2F" d="M31 32l.7 1.5 1.6.1-1.3 1.1.4 1.5-1.4-.9-1.4.9.4-1.5-1.3-1.1 1.6-.1z"/></svg>`,
  pic: `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
    <defs><linearGradient id="bs1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#AB47BC"/><stop offset="1" stop-color="#4A148C"/></linearGradient></defs>
    <path fill="url(#bs1)" d="M6 16a4 4 0 0 1 4-4h24a4 4 0 0 1 4 4v18a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2z"/>
    <path fill="#B3E5FC" d="M8 15a1 1 0 0 1 1-1h14v7H8zM25 14h11v7H25z"/>
    <circle cx="12" cy="36" r="3" fill="#212121"/><circle cx="32" cy="36" r="3" fill="#212121"/>
    <path fill="#FFC107" d="M37 4l8 14H29z"/><path fill="#212121" d="M36 9h2l-.3 5h-1.4z"/><circle cx="37" cy="16" r="1" fill="#212121"/></svg>`,
  quejas: `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
    <defs><linearGradient id="qj1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#EF5350"/><stop offset="1" stop-color="#7F0000"/></linearGradient></defs>
    <path fill="url(#qj1)" d="M8 24v8h10l16 8V16L18 24z"/><path fill="#B71C1C" d="M34 16l2-1v26l-2-1z"/>
    <path fill="none" stroke="#FF9800" stroke-width="1.8" stroke-linecap="round" d="M38 20q4 4 0 8"/>
    <path fill="#fff" stroke="#D32F2F" stroke-width="1.4" d="M30 4h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-6l-3 3v-3h-3a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/>
    <path fill="#D32F2F" d="M35 7h2l-.3 4.5h-1.4z"/><circle cx="36" cy="13" r=".9" fill="#D32F2F"/></svg>`,
  nominas: `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
    <defs><linearGradient id="nm1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#42A5F5"/><stop offset="1" stop-color="#0D47A1"/></linearGradient></defs>
    <path fill="#fff" stroke="#ccc" d="M10 4h26v38l-4-2-4 2-4-2-4 2-4-2-4 2z"/>
    <path fill="url(#nm1)" d="M10 4h26v9H10z"/><path stroke="#90A4AE" d="M13 17h13M13 21h11M13 25h12"/>
    <circle cx="24" cy="34" r="6" fill="#388E3C"/>
    <path fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" d="M27 31q-4-1-5 2t2 4M20.5 33H26M20.5 35H26"/></svg>`,
};
