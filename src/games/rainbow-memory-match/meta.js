export const meta = {
  id: 'rainbow-memory-match',
  name: 'Memory Cabinet',
  hue: '#6E1520',
  icon: `
    <svg viewBox="0 0 160 150" aria-hidden="true">
      <defs>
        <radialGradient id="mcb" cx=".35" cy=".28" r=".9"><stop offset="0" stop-color="#FFF1B4"/><stop offset=".25" stop-color="#E2BF63"/><stop offset=".6" stop-color="#B8903A"/><stop offset="1" stop-color="#5B3F12"/></radialGradient>
        <linearGradient id="mcw" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7B3A1F"/><stop offset="1" stop-color="#4A2012"/></linearGradient>
        <linearGradient id="mcl" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE7A8" stop-opacity=".55"/><stop offset="1" stop-color="#FFE7A8" stop-opacity="0"/></linearGradient>
      </defs>
      <rect width="160" height="150" rx="22" fill="#4A0F14"/>
      <path d="M160 0L100 150H160z" fill="url(#mcl)"/>
      <g transform="rotate(-6 70 70)">
        <rect x="42" y="14" width="56" height="70" rx="3" fill="#F1E6C6" stroke="#4A3320" stroke-width="2.500"/>
        <rect x="48" y="20" width="44" height="46" fill="none" stroke="#241F2B" stroke-width=".8" opacity=".6"/>
        <ellipse cx="70" cy="44" rx="14" ry="11" fill="#C73A3F" stroke="#241F2B" stroke-width="2"/>
        <circle cx="64" cy="40" r="2.600" fill="#241F2B"/><circle cx="74" cy="38" r="2.600" fill="#241F2B"/><circle cx="70" cy="48" r="2.600" fill="#241F2B"/><circle cx="80" cy="46" r="2.200" fill="#241F2B"/>
        <circle cx="84" cy="42" r="5" fill="#241F2B"/>
      </g>
      <rect x="25" y="78" width="110" height="62" rx="5" fill="url(#mcw)" stroke="#1d0c07" stroke-width="3"/>
      <rect x="33" y="86" width="94" height="46" rx="3" fill="none" stroke="#1d0c07" stroke-width="2.500" opacity=".7"/>
      <g><rect x="52" y="90" width="56" height="16" rx="2" fill="#E2BF63" stroke="#4A3210" stroke-width="2"/>
        ${['#B8323F', '#D9782B', '#D9A92E', '#4F8A4A', '#3A68A8', '#7A4F9A'].map((c, i) => `<rect x="${55 + i * 8.6}" y="93" width="8.6" height="10" fill="${c}"/>`).join('')}</g>
      <path d="M62 120q18 14 36 0" fill="none" stroke="#4A3210" stroke-width="8" stroke-linecap="round"/><path d="M62 120q18 14 36 0" fill="none" stroke="#E2BF63" stroke-width="5" stroke-linecap="round"/>
      <circle cx="114" cy="52" r="24" fill="#F1E6C6" fill-opacity=".92" stroke="url(#mcb)" stroke-width="7"/>
      <ellipse cx="114" cy="52" rx="15" ry="12" fill="#C73A3F" stroke="#241F2B" stroke-width="2"/><circle cx="108" cy="48" r="3" fill="#241F2B"/><circle cx="120" cy="46" r="3" fill="#241F2B"/><circle cx="114" cy="58" r="3" fill="#241F2B"/>
      <path d="M131 69L146 86" stroke="#4A3210" stroke-width="10" stroke-linecap="round"/><path d="M131 69L146 86" stroke="url(#mcb)" stroke-width="6" stroke-linecap="round"/>
    </svg>
  `,
};
