// Hand-drawn SVG silhouettes for the keeper and every foe. Flat shapes with
// a dark outline read clearly at screenshot size; each enemy kind has its
// own outline so a foe is recognisable before its name is read.

function svg(viewBox, inner, cls = '') {
  return `<svg class="${cls}" viewBox="${viewBox}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>`;
}

export function keeperSprite() {
  return svg('0 0 200 260', `
    <ellipse cx="100" cy="248" rx="62" ry="9" fill="rgba(0,0,0,0.4)"/>
    <path d="M62 248 L74 118 Q100 100 126 118 L138 248 Z" fill="#31505c" stroke="#0d151b" stroke-width="5"/>
    <path d="M74 118 L100 248 L126 118 L112 112 L100 190 L88 112 Z" fill="#24363f"/>
    <circle cx="100" cy="82" r="27" fill="#e8c39a" stroke="#0d151b" stroke-width="5"/>
    <path d="M64 74 Q100 34 136 74 L128 78 Q100 52 72 78 Z" fill="#c97e26" stroke="#0d151b" stroke-width="4"/>
    <rect x="58" y="70" width="84" height="9" rx="4" fill="#8a5a1e" stroke="#0d151b" stroke-width="3"/>
    <path d="M126 130 Q158 138 164 166" fill="none" stroke="#31505c" stroke-width="15" stroke-linecap="round"/>
    <g>
      <rect x="148" y="164" width="34" height="44" rx="5" fill="#1c1305" stroke="#c9963c" stroke-width="4"/>
      <rect x="156" y="173" width="18" height="26" fill="#f6c453"/>
      <path d="M165 178 Q172 188 165 197 Q158 188 165 178Z" fill="#fff3d6"/>
      <path d="M154 164 Q165 148 176 164" fill="none" stroke="#c9963c" stroke-width="4"/>
    </g>
    <path d="M74 132 Q52 160 56 196" fill="none" stroke="#31505c" stroke-width="15" stroke-linecap="round"/>
    <circle cx="88" cy="80" r="3.4" fill="#0d151b"/><circle cx="112" cy="80" r="3.4" fill="#0d151b"/>
    <path d="M90 96 Q100 101 110 96" fill="none" stroke="#0d151b" stroke-width="3.4" stroke-linecap="round"/>`);
}

const FOE_ART = {
  crab: (c) => `
    <ellipse cx="110" cy="196" rx="86" ry="10" fill="rgba(0,0,0,0.4)"/>
    ${[-64, -34, 34, 64].map((x) => `<path d="M${110 + x * 0.7} 158 L${110 + x * 1.45} 196" stroke="${c}" stroke-width="13" stroke-linecap="round"/>`).join('')}
    <ellipse cx="110" cy="140" rx="74" ry="46" fill="${c}" stroke="#0d151b" stroke-width="5"/>
    <path d="M48 128 Q110 104 172 128" fill="none" stroke="#0d151b" stroke-width="4" opacity="0.45"/>
    <circle cx="36" cy="84" r="27" fill="${c}" stroke="#0d151b" stroke-width="5"/>
    <circle cx="184" cy="84" r="27" fill="${c}" stroke="#0d151b" stroke-width="5"/>
    <path d="M36 62 L52 40 M184 62 L168 40" stroke="#0d151b" stroke-width="6" stroke-linecap="round"/>
    <circle cx="92" cy="112" r="6" fill="#0d151b"/><circle cx="128" cy="112" r="6" fill="#0d151b"/>
    <path d="M92 96 L92 78 M128 96 L128 78" stroke="#0d151b" stroke-width="5"/>`,
  gull: (c) => `
    <ellipse cx="110" cy="198" rx="58" ry="9" fill="rgba(0,0,0,0.4)"/>
    <path d="M52 128 Q10 84 22 40 Q64 66 88 104 Z" fill="${c}" stroke="#0d151b" stroke-width="5"/>
    <path d="M168 128 Q210 84 198 40 Q156 66 132 104 Z" fill="${c}" stroke="#0d151b" stroke-width="5"/>
    <ellipse cx="110" cy="142" rx="46" ry="56" fill="#f0ead8" stroke="#0d151b" stroke-width="5"/>
    <circle cx="110" cy="76" r="28" fill="#f0ead8" stroke="#0d151b" stroke-width="5"/>
    <path d="M132 78 L172 90 L132 100 Z" fill="#e8a33d" stroke="#0d151b" stroke-width="4"/>
    <circle cx="118" cy="70" r="5" fill="#0d151b"/>
    <circle cx="104" cy="196" r="11" fill="#c9963c" stroke="#0d151b" stroke-width="3"/>
    <path d="M96 190 L88 210 M124 190 L132 210" stroke="#e8a33d" stroke-width="6" stroke-linecap="round"/>`,
  hound: (c) => `
    <ellipse cx="112" cy="198" rx="82" ry="10" fill="rgba(0,0,0,0.4)"/>
    <path d="M40 118 Q14 84 30 52 Q58 78 62 112Z" fill="${c}" stroke="#0d151b" stroke-width="5"/>
    <ellipse cx="112" cy="136" rx="72" ry="42" fill="${c}" stroke="#0d151b" stroke-width="5"/>
    ${[64, 92, 132, 158].map((x) => `<path d="M${x} 168 L${x - 4} 198" stroke="${c}" stroke-width="14" stroke-linecap="round"/>`).join('')}
    <circle cx="176" cy="102" r="31" fill="${c}" stroke="#0d151b" stroke-width="5"/>
    <path d="M196 108 L222 120 L194 132Z" fill="${c}" stroke="#0d151b" stroke-width="4"/>
    <path d="M158 78 Q146 44 168 30 Q184 58 178 84Z" fill="#47603c" stroke="#0d151b" stroke-width="4"/>
    <circle cx="184" cy="96" r="5.5" fill="#0d151b"/>
    <path d="M198 124 L204 136 L210 124" fill="#f0ead8" stroke="#0d151b" stroke-width="2.5"/>
    ${[76, 104, 132].map((x) => `<path d="M${x} 100 Q${x - 8} 66 ${x + 8} 48" fill="none" stroke="#47603c" stroke-width="8" stroke-linecap="round"/>`).join('')}`,
  eel: (c) => `
    <ellipse cx="110" cy="200" rx="78" ry="9" fill="rgba(0,0,0,0.4)"/>
    <path d="M34 196 Q60 128 44 88 Q34 52 76 34 Q128 12 150 52 Q168 86 138 104 Q112 118 96 96" fill="none" stroke="${c}" stroke-width="34" stroke-linecap="round"/>
    <path d="M34 196 Q60 128 44 88 Q34 52 76 34 Q128 12 150 52" fill="none" stroke="#0d151b" stroke-width="38" stroke-linecap="round" opacity="0.14"/>
    <circle cx="150" cy="58" r="24" fill="${c}" stroke="#0d151b" stroke-width="5"/>
    <circle cx="158" cy="52" r="5" fill="#f6c453"/>
    <path d="M168 66 Q182 72 168 80" fill="none" stroke="#0d151b" stroke-width="4"/>
    ${[70, 96, 122].map((y, i) => `<circle cx="${52 + i * 8}" cy="${y + 44}" r="5" fill="#f6c453" opacity="0.85"/>`).join('')}`,
  jelly: (c) => `
    <ellipse cx="110" cy="202" rx="62" ry="9" fill="rgba(0,0,0,0.4)"/>
    ${[58, 84, 110, 136, 162].map((x, i) => `<path d="M${x} 118 Q${x + (i % 2 ? 16 : -16)} 158 ${x} 200" fill="none" stroke="${c}" stroke-width="10" stroke-linecap="round" opacity="0.85"/>`).join('')}
    <path d="M36 122 Q36 40 110 36 Q184 40 184 122 Q146 102 110 122 Q74 102 36 122Z" fill="${c}" stroke="#0d151b" stroke-width="5" opacity="0.94"/>
    <ellipse cx="82" cy="74" rx="20" ry="12" fill="#ffffff" opacity="0.35"/>
    <circle cx="92" cy="94" r="5.5" fill="#0d151b"/><circle cx="128" cy="94" r="5.5" fill="#0d151b"/>
    <path d="M98 108 Q110 114 122 108" fill="none" stroke="#0d151b" stroke-width="3.5" stroke-linecap="round"/>`,
  moth: (c) => `
    <ellipse cx="110" cy="198" rx="66" ry="9" fill="rgba(0,0,0,0.4)"/>
    ${[[58, 84, 1], [162, 84, -1], [76, 138, 1], [144, 138, -1]].map(([x, y, s]) => `
      <ellipse cx="${x}" cy="${y}" rx="46" ry="30" fill="${c}" stroke="#0d151b" stroke-width="4" transform="rotate(${s * -28} ${x} ${y})"/>
      <circle cx="${x - s * 12}" cy="${y}" r="10" fill="#8a6d2f" stroke="#0d151b" stroke-width="3"/>`).join('')}
    <ellipse cx="110" cy="122" rx="21" ry="58" fill="#6e5a3a" stroke="#0d151b" stroke-width="5"/>
    <circle cx="102" cy="76" r="5" fill="#0d151b"/><circle cx="118" cy="76" r="5" fill="#0d151b"/>
    <path d="M100 62 Q76 30 52 34 M120 62 Q144 30 168 34" fill="none" stroke="#0d151b" stroke-width="5" stroke-linecap="round"/>`,
  acolyte: (c) => `
    <ellipse cx="110" cy="202" rx="60" ry="9" fill="rgba(0,0,0,0.4)"/>
    <path d="M66 202 L82 84 Q110 66 138 84 L154 202Z" fill="${c}" stroke="#0d151b" stroke-width="5"/>
    <path d="M82 84 L110 202 L138 84 L122 78 L110 150 L98 78Z" fill="#37524f"/>
    <circle cx="110" cy="58" r="26" fill="#d9e4da" stroke="#0d151b" stroke-width="5"/>
    <path d="M84 52 Q110 18 136 52 L126 58 Q110 36 94 58Z" fill="${c}" stroke="#0d151b" stroke-width="4"/>
    <circle cx="100" cy="58" r="4" fill="#0d151b"/><circle cx="120" cy="58" r="4" fill="#0d151b"/>
    <path d="M138 110 Q168 118 172 146" fill="none" stroke="${c}" stroke-width="14" stroke-linecap="round"/>
    <circle cx="174" cy="158" r="15" fill="#93b8be" stroke="#0d151b" stroke-width="4"/>
    <path d="M162 150 Q174 138 186 150" fill="none" stroke="#eaf4fa" stroke-width="4"/>`,
  bell: (c) => `
    <ellipse cx="110" cy="202" rx="72" ry="10" fill="rgba(0,0,0,0.4)"/>
    <path d="M110 16 L110 44" stroke="#0d151b" stroke-width="8"/>
    <path d="M66 168 Q62 84 92 52 Q110 40 128 52 Q158 84 154 168 L172 188 L48 188Z" fill="${c}" stroke="#0d151b" stroke-width="5"/>
    <path d="M74 96 Q110 82 146 96 M70 132 Q110 118 150 132" fill="none" stroke="#0d151b" stroke-width="4" opacity="0.4"/>
    <circle cx="92" cy="112" r="6" fill="#0d151b"/><circle cx="128" cy="112" r="6" fill="#0d151b"/>
    <path d="M92 146 Q110 136 128 146" fill="none" stroke="#0d151b" stroke-width="5" stroke-linecap="round"/>
    <circle cx="110" cy="198" r="12" fill="#5d4d2a" stroke="#0d151b" stroke-width="4"/>
    <path d="M52 60 Q30 110 44 160 M168 60 Q190 110 176 160" fill="none" stroke="#93b8be" stroke-width="5" opacity="0.7"/>`,
  anchor: (c) => `
    <ellipse cx="110" cy="204" rx="74" ry="10" fill="rgba(0,0,0,0.4)"/>
    <circle cx="110" cy="34" r="17" fill="none" stroke="${c}" stroke-width="11"/>
    <path d="M110 50 L110 188" stroke="${c}" stroke-width="17" stroke-linecap="round"/>
    <path d="M58 84 L162 84" stroke="${c}" stroke-width="14" stroke-linecap="round"/>
    <path d="M34 138 Q40 196 110 198 Q180 196 186 138" fill="none" stroke="${c}" stroke-width="17" stroke-linecap="round"/>
    <path d="M34 138 L14 112 L52 106Z M186 138 L206 112 L168 106Z" fill="${c}" stroke="#0d151b" stroke-width="4"/>
    <circle cx="96" cy="116" r="6" fill="#0d151b"/><circle cx="124" cy="116" r="6" fill="#0d151b"/>
    <path d="M96 142 Q110 150 124 142" fill="none" stroke="#0d151b" stroke-width="5" stroke-linecap="round"/>
    <path d="M62 84 Q44 120 58 150" fill="none" stroke="#5d7a4e" stroke-width="8" stroke-linecap="round"/>`,
  ghost: (c) => `
    <ellipse cx="110" cy="202" rx="58" ry="9" fill="rgba(0,0,0,0.4)"/>
    <path d="M56 196 L56 96 Q56 38 110 36 Q164 38 164 96 L164 196 L140 172 L118 196 L96 172 L76 196Z" fill="${c}" stroke="#0d151b" stroke-width="5" opacity="0.92"/>
    <circle cx="90" cy="92" r="8" fill="#0d151b"/><circle cx="130" cy="92" r="8" fill="#0d151b"/>
    <ellipse cx="110" cy="126" rx="11" ry="16" fill="#0d151b"/>
    <path d="M56 128 Q24 138 18 166 M164 128 Q196 138 202 166" fill="none" stroke="${c}" stroke-width="15" stroke-linecap="round"/>
    <path d="M78 58 Q110 44 142 58" fill="none" stroke="#eaf4fa" stroke-width="5" opacity="0.6"/>`,
  captain: (c) => `
    <ellipse cx="110" cy="204" rx="64" ry="10" fill="rgba(0,0,0,0.4)"/>
    <path d="M64 204 L78 96 Q110 78 142 96 L156 204Z" fill="${c}" stroke="#0d151b" stroke-width="5"/>
    <path d="M78 96 L110 204 L142 96 L124 90 L110 160 L96 90Z" fill="#4a2f3a"/>
    <circle cx="110" cy="66" r="27" fill="#d9c8b8" stroke="#0d151b" stroke-width="5"/>
    <path d="M70 56 Q110 16 150 56 L138 62 Q110 38 82 62Z" fill="#24363f" stroke="#0d151b" stroke-width="4"/>
    <rect x="66" y="52" width="88" height="9" rx="4" fill="#c9963c" stroke="#0d151b" stroke-width="3"/>
    <circle cx="99" cy="66" r="4.5" fill="#0d151b"/>
    <path d="M116 58 L128 74" stroke="#0d151b" stroke-width="4"/>
    <path d="M94 88 Q110 96 128 86 L124 104 Q110 112 96 104Z" fill="#8a8f96" stroke="#0d151b" stroke-width="3"/>
    <path d="M142 112 Q176 104 188 78" fill="none" stroke="${c}" stroke-width="14" stroke-linecap="round"/>
    <path d="M188 78 L204 34" stroke="#d8d3c3" stroke-width="7" stroke-linecap="round"/>
    <circle cx="82" cy="196" r="11" fill="#c9963c" stroke="#0d151b" stroke-width="3"/>`,
  bellkeeper: (c) => `
    <ellipse cx="110" cy="204" rx="66" ry="10" fill="rgba(0,0,0,0.4)"/>
    <path d="M62 204 L78 92 Q110 72 142 92 L158 204Z" fill="${c}" stroke="#0d151b" stroke-width="5"/>
    <circle cx="110" cy="60" r="26" fill="#e2d8ea" stroke="#0d151b" stroke-width="5"/>
    <path d="M82 48 Q110 10 138 48 L126 54 Q110 30 94 54Z" fill="${c}" stroke="#0d151b" stroke-width="4"/>
    <circle cx="100" cy="60" r="4.5" fill="#0d151b"/><circle cx="120" cy="60" r="4.5" fill="#0d151b"/>
    <path d="M142 104 Q172 96 178 70" fill="none" stroke="${c}" stroke-width="14" stroke-linecap="round"/>
    <path d="M164 70 Q164 38 178 34 Q192 38 192 70 L198 80 L158 80Z" fill="#c9963c" stroke="#0d151b" stroke-width="4"/>
    <path d="M78 110 Q50 124 46 152" fill="none" stroke="${c}" stroke-width="14" stroke-linecap="round"/>
    ${[0, 1, 2].map((i) => `<circle cx="${92 + i * 18}" cy="150" r="7" fill="#c9963c" stroke="#0d151b" stroke-width="3"/>`).join('')}`,
  boss: (c) => `
    <ellipse cx="110" cy="206" rx="80" ry="11" fill="rgba(0,0,0,0.5)"/>
    <path d="M52 206 L66 78 Q110 46 154 78 L168 206 L138 182 L110 206 L82 182Z" fill="${c}" stroke="#05090d" stroke-width="6"/>
    <path d="M66 78 L110 206 L154 78 L128 66 L110 150 L92 66Z" fill="#2a3644"/>
    <circle cx="110" cy="52" r="30" fill="#c8d2d8" stroke="#05090d" stroke-width="5"/>
    <path d="M74 44 Q110 2 146 44 L132 52 Q110 24 88 52Z" fill="#1c2733" stroke="#05090d" stroke-width="4"/>
    <circle cx="98" cy="54" r="5.5" fill="#0d151b"/><circle cx="122" cy="54" r="5.5" fill="#0d151b"/>
    <path d="M96 74 Q110 66 124 74" fill="none" stroke="#0d151b" stroke-width="4" stroke-linecap="round"/>
    <path d="M154 96 Q190 108 194 142" fill="none" stroke="${c}" stroke-width="17" stroke-linecap="round"/>
    <g>
      <rect x="178" y="140" width="34" height="46" rx="5" fill="#10161c" stroke="#5d6b78" stroke-width="4"/>
      <rect x="186" y="150" width="18" height="26" fill="#33414e"/>
      <path d="M195 156 Q200 164 195 170 Q190 164 195 156Z" fill="#7e938f"/>
    </g>
    <path d="M66 100 Q34 122 30 158" fill="none" stroke="${c}" stroke-width="17" stroke-linecap="round"/>`,
};

export function foeSprite(art, hue) {
  const draw = FOE_ART[art] || FOE_ART.ghost;
  return svg('0 0 220 215', draw(hue));
}

// Small motif printed on each card face, by type.
export function cardMotif(type) {
  if (type === 'attack') {
    return svg('0 0 120 58', `
      <path d="M60 4 Q78 22 72 38 Q68 50 60 54 Q52 50 48 38 Q42 22 60 4Z" fill="#f6c453"/>
      <path d="M60 22 Q69 32 65 42 Q62 48 60 49 Q58 48 55 42 Q51 32 60 22Z" fill="#fff3d6"/>
      <path d="M14 50 L44 30 M106 50 L76 30" stroke="#f3e5c3" stroke-width="5" stroke-linecap="round"/>`);
  }
  if (type === 'power') {
    return svg('0 0 120 58', `
      <rect x="46" y="8" width="28" height="42" rx="4" fill="#1c1305" stroke="#f0c46a" stroke-width="3"/>
      <rect x="53" y="16" width="14" height="24" fill="#f6c453"/>
      <path d="M60 20 Q66 29 60 37 Q54 29 60 20Z" fill="#fff3d6"/>
      <path d="M20 29 L38 29 M82 29 L100 29 M28 14 L42 21 M92 14 L78 21" stroke="#f0c46a" stroke-width="4" stroke-linecap="round"/>`);
  }
  return svg('0 0 120 58', `
    <path d="M60 6 L94 16 L94 32 Q94 48 60 54 Q26 48 26 32 L26 16Z" fill="#dfe4cd" stroke="#24363f" stroke-width="4"/>
    <path d="M60 14 L84 20 L84 32 Q84 43 60 47 Q36 43 36 32 L36 20Z" fill="#7a9e8a"/>`);
}

export function lighthouseArt() {
  return svg('0 0 460 640', `
    <circle cx="356" cy="86" r="42" fill="#f3e5c3"/>
    <circle cx="338" cy="76" r="38" fill="#16222a"/>
    ${[[60, 60], [130, 110], [210, 48], [300, 150], [90, 190], [410, 200], [250, 120]]
      .map(([x, y]) => `<path d="M${x} ${y} l4 10 l10 4 l-10 4 l-4 10 l-4 -10 l-10 -4 l10 -4Z" fill="#f0d9a8"/>`).join('')}
    <path d="M196 150 L452 84 L452 196Z" fill="#f6c453" opacity="0.28"/>
    <path d="M196 150 L8 96 L8 210Z" fill="#f6c453" opacity="0.16"/>
    <path d="M150 640 L176 210 L236 210 L262 640Z" fill="#e8ddc4" stroke="#0d151b" stroke-width="6"/>
    <path d="M162 470 L250 470 L256 556 L156 556Z" fill="#b84a39"/>
    <path d="M170 320 L242 320 L246 396 L166 396Z" fill="#b84a39"/>
    <rect x="164" y="168" width="84" height="48" fill="#1c1305" stroke="#0d151b" stroke-width="6"/>
    <rect x="182" y="176" width="48" height="32" fill="#f6c453"/>
    <path d="M206 182 Q218 194 206 206 Q194 194 206 182Z" fill="#fff3d6"/>
    <path d="M152 168 L206 118 L260 168Z" fill="#24363f" stroke="#0d151b" stroke-width="6"/>
    <rect x="196" y="576" width="24" height="64" fill="#24363f" stroke="#0d151b" stroke-width="4"/>
    <path d="M0 640 L120 584 L300 606 L460 576 L460 640Z" fill="#0d151b"/>
    <path d="M20 612 Q70 596 120 612 M300 622 Q360 606 420 622" fill="none" stroke="#93b8be" stroke-width="5" stroke-linecap="round"/>`);
}
