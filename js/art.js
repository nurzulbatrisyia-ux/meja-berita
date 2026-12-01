/* Meja Berita – art assets.
   Every character and item picture is a small hand-written SVG so the whole game stays tiny (<2 MB)
   and the Design Leader can tweak colours/shapes here, or swap any of them for drawn PNGs later.
   Preview + download every asset: open assets.html. */
const ART = (() => {
  /* ---------- faces ---------- */
  const INK = '#2b1d1a';
  function eyes(m) {
    if (m === 'happy') return `<path d="M47 59q4-5 8 0M65 59q4-5 8 0" stroke="${INK}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
    if (m === 'shock') return `<circle cx="51" cy="58" r="4.2" fill="#fff" stroke="${INK}" stroke-width="1.6"/><circle cx="69" cy="58" r="4.2" fill="#fff" stroke="${INK}" stroke-width="1.6"/><circle cx="51" cy="58" r="1.8" fill="${INK}"/><circle cx="69" cy="58" r="1.8" fill="${INK}"/>`;
    if (m === 'sad') return `<ellipse cx="51" cy="60" rx="2.4" ry="2.8" fill="${INK}"/><ellipse cx="69" cy="60" rx="2.4" ry="2.8" fill="${INK}"/><path d="M73 64q2 4 0 6q-2-2 0-6z" fill="#7cc4f0"/>`;
    return `<ellipse cx="51" cy="58" rx="2.5" ry="3.1" fill="${INK}"/><ellipse cx="69" cy="58" rx="2.5" ry="3.1" fill="${INK}"/><circle cx="52" cy="57" r=".8" fill="#fff"/><circle cx="70" cy="57" r=".8" fill="#fff"/>`;
  }
  function brows(m, col = INK) {
    const s = `stroke="${col}" stroke-width="2.4" fill="none" stroke-linecap="round"`;
    if (m === 'angry') return `<path d="M45 48l11 4M75 48l-11 4" ${s}/>`;
    if (m === 'sad') return `<path d="M45 53l10-3M75 53l-10-3" ${s}/>`;
    if (m === 'shock') return `<path d="M45 47q5-4 10-1M65 46q5-3 10 1" ${s}/>`;
    if (m === 'smirk') return `<path d="M45 51q5-2 10 0M65 47q5-3 10 0" ${s}/>`;
    return `<path d="M45 50q5-3 10 0M65 50q5-3 10 0" ${s}/>`;
  }
  function mouth(m) {
    if (m === 'happy') return `<path d="M52 68q8 10 16 0z" fill="#8a2b2b"/><path d="M55 72q5 3 10 0" fill="#e77" />`;
    if (m === 'sad') return `<path d="M54 74q6-5 12 0" stroke="${INK}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
    if (m === 'angry') return `<path d="M53 73q7-4 14 0" stroke="${INK}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
    if (m === 'shock') return `<ellipse cx="60" cy="72" rx="3.6" ry="4.6" fill="#8a2b2b"/>`;
    if (m === 'smirk') return `<path d="M53 71q8 3 14-3" stroke="${INK}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
    return `<path d="M54 70q6 3 12 0" stroke="${INK}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
  }
  const blush = `<circle cx="45" cy="66" r="4" fill="#ff7a8a" opacity=".3"/><circle cx="75" cy="66" r="4" fill="#ff7a8a" opacity=".3"/>`;
  const nose = (sk) => `<path d="M60 61q2 3-1 4" stroke="${shade(sk)}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
  function shade(hex, f = .82) {
    const n = parseInt(hex.slice(1), 16);
    const r = Math.round((n >> 16) * f), g = Math.round(((n >> 8) & 255) * f), b = Math.round((n & 255) * f);
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }
  const head = (sk, rx = 22, ry = 25) =>
    `<ellipse cx="38" cy="60" rx="4" ry="6" fill="${sk}"/><ellipse cx="82" cy="60" rx="4" ry="6" fill="${sk}"/><ellipse cx="60" cy="57" rx="${rx}" ry="${ry}" fill="${sk}"/>`;
  const neck = (sk) => `<path d="M52 76h16v12h-16z" fill="${shade(sk)}"/>`;
  const body = (c, extra = '') => `<path d="M16 120q2-30 44-32q42 2 44 32z" fill="${c}"/>${extra}`;
  const face = (sk, m) => eyes(m) + brows(m) + nose(sk) + mouth(m) + (m === 'happy' || m === 'neutral' ? blush : '');

  /* ---------- characters ---------- */
  const C = {
    rosnah: { name: 'Cikgu Rosnah', bg: '#cfe7e2', mood: 'neutral', draw(m) {
      const sk = '#c68b63', td = '#2f7d7a';
      return body('#e8b04b') +
        `<path d="M28 62q-2-42 32-42q34 0 32 42l6 40q-38 16-76 0z" fill="${td}"/>` +
        `<path d="M34 74q-4 26 8 34h36q12-8 8-34" fill="${shade(td, .9)}"/>` +
        `<ellipse cx="60" cy="58" rx="20" ry="23" fill="${sk}"/>` +
        `<path d="M38 52q2-24 22-24t22 24q-8-12-22-12t-22 12z" fill="${shade(td, 1.08)}"/>` +
        face(sk, m) +
        `<g fill="none" stroke="#3a2a28" stroke-width="2"><rect x="43" y="52" width="15" height="11" rx="4"/><rect x="62" y="52" width="15" height="11" rx="4"/><path d="M58 57h4"/></g>` +
        `<circle cx="79" cy="86" r="3" fill="#f4d35e"/>`;
    }},
    farah: { name: 'Kak Farah', bg: '#fde9b6', mood: 'happy', draw(m) {
      const sk = '#e2ae80', hr = '#3b2418';
      return `<path d="M33 58q-2-36 27-36t27 36l3 40q-30 8-60 0z" fill="${hr}"/>` +
        body('#d9a441', `<path d="M48 90l12 14l12-14" fill="#fff"/><path d="M48 90l12 14l12-14" fill="none" stroke="#b9862d" stroke-width="2"/>`) +
        neck(sk) + head(sk) + face(sk, m) +
        `<path d="M37 52q0-28 25-28q24 1 22 26q-12-16-30-12q-10 4-17 14z" fill="${hr}"/>` +
        `<rect x="80" y="40" width="4" height="26" rx="1" transform="rotate(18 82 52)" fill="#f2c14e"/><path d="M85 64l2 5-4-1z" fill="#333"/>` +
        `<circle cx="38" cy="68" r="2" fill="#f4d35e"/>`;
    }},
    meiling: { name: 'Mei Ling', bg: '#d8e4fb', mood: 'neutral', draw(m) {
      const sk = '#f2d0aa', hr = '#1d1d26';
      return `<path d="M34 60q-2-36 26-36t26 36l-2 20h-48z" fill="${hr}"/>` +
        body('#f5f5f2', `<path d="M38 120l6-30h6l-2 30zM82 120l-6-30h-6l2 30z" fill="#2f5aa8"/><path d="M54 90l6 22l6-22" stroke="#c0392b" stroke-width="2.4" fill="none"/><rect x="54" y="106" width="12" height="9" rx="1.5" fill="#fff" stroke="#c0392b" stroke-width="1.5"/>`) +
        neck(sk) + head(sk) + face(sk, m) +
        `<path d="M37 48q2-22 23-22t23 22z" fill="${hr}"/>` +
        `<g fill="rgba(255,255,255,.18)" stroke="#5b3b8c" stroke-width="2"><circle cx="51" cy="58" r="7"/><circle cx="69" cy="58" r="7"/><path d="M58 58h4" fill="none"/></g>`;
    }},
    haziq: { name: 'Haziq', bg: '#ffd6c2', mood: 'happy', draw(m) {
      const sk = '#b5774f', hr = '#2a1a12';
      return body('#f7f7f2', `<path d="M56 90l4 26l4-26z" fill="#2e7d4f"/><path d="M54 89h12l-6 6z" fill="#2e7d4f"/>`) +
        neck(sk) + head(sk) + face(sk, m) +
        `<path d="M36 50l-4-16l9 5l2-15l9 10l6-13l6 11l8-10l2 13l10-5l-2 18q-10-12-24-12q-14 0-22 14z" fill="${hr}"/>` +
        `<path d="M83 42q4 6 0 8q-4-2 0-8z" fill="#7cc4f0"/>` +
        `<g transform="rotate(-12 92 104)"><rect x="84" y="90" width="16" height="26" rx="3" fill="#333"/><rect x="86" y="93" width="12" height="18" rx="1" fill="#7fd1f5"/></g><ellipse cx="88" cy="112" rx="7" ry="5" fill="${sk}"/>`;
    }},
    aina: { name: 'Aina', bg: '#eadcf7', mood: 'neutral', draw(m) {
      const sk = '#d9a179', td = '#f3efe7';
      return body('#4a7cc9') +
        `<path d="M29 62q-2-41 31-41t31 41l5 38q-36 14-72 0z" fill="${td}"/>` +
        `<path d="M34 74q-4 24 8 32h36q12-8 8-32" fill="#e4ded2"/>` +
        `<ellipse cx="60" cy="58" rx="20" ry="23" fill="${sk}"/>` +
        `<path d="M39 52q2-24 21-24t21 24q-8-11-21-11t-21 11z" fill="#fffdf8"/>` +
        face(sk, m) +
        `<g transform="rotate(-8 40 108)"><rect x="22" y="96" width="34" height="24" rx="2" fill="#f7e27a" stroke="#9c7b1c" stroke-width="1.5"/><path d="M28 104q6-6 12 0t12 0" stroke="#d1495b" stroke-width="2" fill="none"/></g>`;
    }},
    daniel: { name: 'Daniel', bg: '#e3d3ee', mood: 'smirk', draw(m) {
      const sk = '#e6b98f', hr = '#5a3a22', hd = '#4b2a5e';
      return `<path d="M26 74q2-46 34-46t34 46l4 30h-76z" fill="${shade(hd, .8)}"/>` +
        body(hd, `<path d="M52 90v18M68 90v18" stroke="#ddd" stroke-width="2" stroke-linecap="round"/><path d="M40 120q20-14 40 0" fill="${shade(hd, .85)}"/>`) +
        neck(sk) + head(sk) + face(sk, m) +
        `<path d="M37 50q-2-26 23-26q26 0 24 22q-6-6-14-8q-14 6-26 2q-4 4-7 10z" fill="${hr}"/>`;
    }},
    makcik: { name: 'Mak Cik Kiah', bg: '#fff0c2', mood: 'happy', draw(m) {
      const sk = '#bf8159', td = '#c7365f';
      return body('#7a4fa0', `<path d="M38 120v-22q22-8 44 0v22z" fill="#fffaf2"/><path d="M48 98q12 4 24 0" stroke="#e0705a" stroke-width="2" fill="none"/>`) +
        `<path d="M29 62q-2-41 31-41t31 41l3 26q-34 10-68 0z" fill="${td}"/>` +
        `<g fill="#ffd38a"><circle cx="38" cy="40" r="2.5"/><circle cx="82" cy="44" r="2.5"/><circle cx="60" cy="25" r="2.5"/><circle cx="34" cy="76" r="2.5"/><circle cx="86" cy="78" r="2.5"/></g>` +
        `<ellipse cx="60" cy="58" rx="21" ry="24" fill="${sk}"/>` +
        `<path d="M38 52q2-24 22-24t22 24q-8-12-22-12t-22 12z" fill="${shade(td, 1.1)}"/>` +
        face(sk, m);
    }},
    halimah: { name: 'Puan Halimah', bg: '#e9dce2', mood: 'neutral', draw(m) {
      const sk = '#d29a6c', td = '#7a2440';
      return body('#2c3e66', `<path d="M46 90l14 18l14-18" fill="#f3efe7"/><rect x="70" y="98" width="12" height="8" rx="1" fill="#f4d35e"/>`) +
        `<path d="M28 62q-2-42 32-42q34 0 32 42l4 34q-36 12-72 0z" fill="${td}"/>` +
        `<path d="M34 74q-4 22 8 30h36q12-8 8-30" fill="${shade(td, .85)}"/>` +
        `<ellipse cx="60" cy="58" rx="20" ry="23" fill="${sk}"/>` +
        `<path d="M38 52q2-24 22-24t22 24q-8-12-22-12t-22 12z" fill="${shade(td, 1.2)}"/>` +
        face(sk, m) +
        `<g fill="none" stroke="#c9a227" stroke-width="1.8"><path d="M43 54h15v8h-15zM62 54h15v8h-15zM58 57h4"/><path d="M43 60q-6 16 2 30M77 60q6 16-2 30" stroke-width="1"/></g>`;
    }},
    tipster: { name: '???', bg: '#2b2638', mood: 'neutral', draw() {
      return `<path d="M16 120q2-30 44-32q42 2 44 32z" fill="#111"/><path d="M28 74q0-50 32-50t32 50l-4 26h-56z" fill="#1b1b22"/><ellipse cx="60" cy="60" rx="20" ry="24" fill="#000"/>` +
        `<text x="60" y="72" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="34" fill="#ffe14d">?</text>`;
    }},
    office: { name: 'Pejabat Sekolah', bg: '#e6eef5', mood: 'neutral', draw() {
      return `<rect x="26" y="48" width="68" height="56" fill="#f6efe2" stroke="#6b5b4b" stroke-width="2"/><path d="M20 50l40-26l40 26z" fill="#b5523b"/>` +
        `<g fill="#7fb3d5"><rect x="34" y="58" width="12" height="12"/><rect x="54" y="58" width="12" height="12"/><rect x="74" y="58" width="12" height="12"/></g>` +
        `<rect x="53" y="80" width="14" height="24" fill="#6b4226"/><path d="M60 24v-10" stroke="#555" stroke-width="2"/><path d="M60 14h14l-4 4l4 4h-14z" fill="#2f7d7a"/>`;
    }},
    page: { name: 'Halaman', bg: '#eee', mood: 'neutral', draw() {
      return `<rect x="30" y="30" width="60" height="60" rx="14" fill="#9aa0ad"/><circle cx="60" cy="52" r="10" fill="#fff"/><path d="M40 84q20-24 40 0z" fill="#fff"/>`;
    }},
    vg: { name: 'Viral Gila', bg: '#ff2e88', mood: 'neutral', draw() {
      return `<circle cx="60" cy="60" r="44" fill="#1b0b1f"/><path d="M66 18l-26 46h18l-8 38l30-50h-19z" fill="#ffe14d"/>` +
        `<text x="60" y="112" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="15" fill="#fff">VIRAL GILA</text>`;
    }},
  };
  function portrait(id, mood) {
    const c = C[id] || C.page;
    const m = mood || c.mood;
    return `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" class="portrait" role="img" aria-label="${c.name}"><defs><clipPath id="pc-${id}-${m}"><circle cx="60" cy="60" r="60"/></clipPath></defs><g clip-path="url(#pc-${id}-${m})"><rect width="120" height="120" fill="${c.bg}"/>${c.draw(m)}</g></svg>`;
  }

  /* ---------- item pictures (320×200 "photos") ---------- */
  const wrap = (inner, label) => `<svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg" class="photo" role="img" aria-label="${label}">${inner}</svg>`;
  const school = (x, y, w = 150) => `<rect x="${x}" y="${y}" width="${w}" height="46" fill="#f1e4c6"/><rect x="${x}" y="${y - 8}" width="${w}" height="8" fill="#b5523b"/>` +
    Array.from({ length: Math.floor(w / 22) }, (_, i) => `<rect x="${x + 8 + i * 22}" y="${y + 8}" width="12" height="10" fill="#8fb8d8"/><rect x="${x + 8 + i * 22}" y="${y + 26}" width="12" height="10" fill="#8fb8d8"/>`).join('');

  const P = {
    tiger: () => wrap(
      `<defs><linearGradient id="sky1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fd3f2"/><stop offset="1" stop-color="#e6f4fb"/></linearGradient></defs>` +
      `<rect width="320" height="200" fill="url(#sky1)"/>` + school(150, 50, 160) +
      `<rect y="96" width="320" height="104" fill="#6fb05a"/><rect y="96" width="320" height="6" fill="#5b9a48"/>` +
      `<g stroke="#8a8f96" stroke-width="3">${Array.from({ length: 11 }, (_, i) => `<path d="M${10 + i * 22} 72v28"/>`).join('')}</g><path d="M6 78h236M6 90h236" stroke="#8a8f96" stroke-width="2"/>` +
      `<path d="M254 72q6 10 0 18t4 14M266 72q-8 8 2 16q6 8-2 14M278 74q4 10-4 14t2 12" stroke="#8a8f96" stroke-width="3" fill="none"/>` +
      `<rect x="16" y="78" width="98" height="24" fill="#1f4e79" stroke="#fff" stroke-width="2"/><text x="65" y="94" text-anchor="middle" font-family="Arial" font-weight="700" font-size="9" fill="#fff">SKOLAEH ŠRI BAYUU</text>` +
      `<g stroke="#fff" stroke-width="4" fill="none"><path d="M196 140v-40h70v40"/></g><path d="M200 142l40 10M266 142l40 10" stroke="rgba(0,0,0,.22)" stroke-width="6"/>` +
      `<ellipse cx="128" cy="166" rx="58" ry="9" fill="rgba(0,0,0,.25)"/>` +
      `<g><rect x="132" y="146" width="10" height="20" rx="4" fill="#e8862a"/><rect x="152" y="146" width="10" height="20" rx="4" fill="#e8862a"/><rect x="188" y="146" width="10" height="20" rx="4" fill="#e8862a"/><rect x="204" y="146" width="10" height="20" rx="4" fill="#e8862a"/>` +
      `<ellipse cx="172" cy="138" rx="50" ry="20" fill="#e8862a"/><ellipse cx="172" cy="146" rx="38" ry="9" fill="#fbe7c6"/>` +
      `<path d="M140 122q4 12-2 22M156 119q5 14-1 26M172 118q4 14-1 28M188 119q5 12 0 26M203 123q4 10 0 20" stroke="#222" stroke-width="4" fill="none" stroke-linecap="round"/>` +
      `<path d="M124 134q-14-6-20-20M124 138q-18 2-24-8" stroke="#e8862a" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M106 120l-4-5M100 132l-5-2" stroke="#222" stroke-width="4" stroke-linecap="round"/>` +
      `<circle cx="226" cy="124" r="20" fill="#e8862a"/><path d="M212 110l-4-10l10 5zM240 110l4-10l-10 5z" fill="#e8862a"/><ellipse cx="230" cy="132" rx="11" ry="8" fill="#fbe7c6"/>` +
      `<circle cx="220" cy="120" r="2.6" fill="#222"/><circle cx="234" cy="120" r="2.6" fill="#222"/><path d="M227 128h6l-3 3z" fill="#222"/><path d="M216 114l4 3M238 113l-4 3" stroke="#222" stroke-width="2.4"/></g>`,
      'Harimau di padang sekolah'),
    lab: () => wrap(
      `<rect width="320" height="200" fill="#dff0f5"/><rect y="140" width="320" height="60" fill="#c9b18f"/>` +
      `<rect x="20" y="24" width="90" height="60" fill="#bfe3ff" stroke="#fff" stroke-width="5"/><path d="M65 24v60M20 54h90" stroke="#fff" stroke-width="4"/>` +
      `<rect x="150" y="20" width="150" height="30" rx="4" fill="#1f6f5c"/><text x="225" y="40" text-anchor="middle" font-family="Arial" font-weight="700" font-size="15" fill="#fff">MAKMAL SAINS 2</text>` +
      `<path d="M150 50l75 20l75-20" stroke="#d1343f" stroke-width="5" fill="none"/><circle cx="225" cy="70" r="7" fill="#d1343f"/>` +
      `<rect x="20" y="120" width="280" height="14" fill="#7a4e2d"/><rect x="34" y="134" width="10" height="50" fill="#5e3b22"/><rect x="276" y="134" width="10" height="50" fill="#5e3b22"/>` +
      `<g><path d="M60 92h16l-2 6l10 22h-32l10-22z" fill="#c9f2e6" stroke="#4b8f7e" stroke-width="2"/><path d="M58 112h24l3 8h-30z" fill="#5fd1a8"/></g>` +
      `<g><rect x="110" y="88" width="12" height="32" rx="6" fill="#ffe1f0" stroke="#b05" stroke-width="2"/><rect x="110" y="104" width="12" height="16" rx="5" fill="#f58ac0"/></g>` +
      `<g><circle cx="170" cy="108" r="12" fill="#e1ecff" stroke="#3a5bb0" stroke-width="2"/><rect x="166" y="86" width="8" height="12" fill="#e1ecff" stroke="#3a5bb0" stroke-width="2"/><path d="M158 110q12 6 24 0v2q-2 8-12 8t-12-8z" fill="#7aa2ff"/></g>` +
      `<rect x="210" y="96" width="60" height="24" rx="3" fill="#333"/><rect x="214" y="100" width="40" height="14" fill="#7fd1f5"/><circle cx="262" cy="108" r="3" fill="#5fd17a"/>`,
      'Makmal sains baharu'),
    rainbow: () => wrap(
      `<rect width="320" height="200" fill="#bfe2f7"/>` +
      ['#e74c3c', '#f39c12', '#f7dc6f', '#58d68d', '#5dade2', '#8e7cc3'].map((c, i) => `<path d="M30 160a130 120 0 0 1 260 0" stroke="${c}" stroke-width="6" fill="none" transform="translate(0 ${i * 6}) scale(1 ${1 - i * .02})" opacity=".85"/>`).join('') +
      ['#e74c3c', '#f39c12', '#f7dc6f', '#58d68d', '#5dade2'].reverse().map((c, i) => `<path d="M0 170a160 150 0 0 1 320 0" stroke="${c}" stroke-width="4" fill="none" transform="translate(0 ${-20 - i * 5})" opacity=".35"/>`).join('') +
      `<rect y="150" width="320" height="50" fill="#6fb05a"/>` + school(70, 112, 180),
      'Pelangi berganda'),
    durian: () => wrap(
      `<rect width="320" height="200" fill="#d9eccc"/><rect y="130" width="320" height="70" fill="#8cc06a"/>` +
      `<rect x="20" y="20" width="200" height="30" fill="#f6d55c" stroke="#b58b00" stroke-width="2"/><text x="120" y="41" text-anchor="middle" font-family="Arial" font-weight="700" font-size="16" fill="#7a3d00">PESTA DURNIAN BUAHR</text>` +
      `<path d="M260 40q10 40 0 90" stroke="#6b4226" stroke-width="18" fill="none"/><path d="M262 120q20 0 40-4M262 104h58" stroke="#8a8f96" stroke-width="4"/><path d="M252 112q8 6 18 0" stroke="#8a8f96" stroke-width="10" opacity=".7"/>` +
      `<ellipse cx="260" cy="36" rx="46" ry="28" fill="#3f8a3a"/>` +
      `<rect x="70" y="140" width="120" height="14" fill="#7a4e2d"/><rect x="80" y="154" width="10" height="36" fill="#5e3b22"/><rect x="170" y="154" width="10" height="36" fill="#5e3b22"/>` +
      `<rect x="84" y="122" width="92" height="20" rx="3" fill="#cfd6dd" stroke="#6f7b86" stroke-width="2"/><rect x="112" y="125" width="36" height="13" fill="#20262c"/><text x="130" y="136" text-anchor="middle" font-family="Courier New,monospace" font-weight="700" font-size="11" fill="#6dff8a">5Ø,kq</text>` +
      `<ellipse cx="130" cy="94" rx="44" ry="32" fill="#9bb437"/>` +
      Array.from({ length: 28 }, (_, i) => { const a = i / 28 * Math.PI * 2, x = 130 + Math.cos(a) * 40, y = 94 + Math.sin(a) * 28; return `<path d="M${x.toFixed(1)} ${y.toFixed(1)}l${(Math.cos(a) * 9).toFixed(1)} ${(Math.sin(a) * 9).toFixed(1)}l${(-Math.sin(a) * 4).toFixed(1)} ${(Math.cos(a) * 4).toFixed(1)}z" fill="#6f8a1f"/>`; }).join('') +
      Array.from({ length: 12 }, (_, i) => `<circle cx="${100 + (i % 4) * 20}" cy="${78 + Math.floor(i / 4) * 14}" r="3" fill="#6f8a1f"/>`).join('') +
      `<path d="M126 62q0-12 6-16M140 64q4-10 0-16" stroke="#5e3b22" stroke-width="5" fill="none" stroke-linecap="round"/>`,
      'Durian gergasi'),
    flood: () => wrap(
      `<rect width="320" height="200" fill="#9aa6b0"/><g stroke="#cfd8df" stroke-width="1.5" opacity=".7">${Array.from({ length: 30 }, (_, i) => `<path d="M${(i * 37) % 320} ${(i * 23) % 100}l-6 16"/>`).join('')}</g>` +
      `<rect x="10" y="40" width="300" height="90" fill="#d9c9a8"/>` +
      [10, 110, 210].map((x, i) => `<rect x="${x + 8}" y="70" width="84" height="60" fill="${['#c0392b', '#2471a3', '#1e8449'][i]}" opacity=".8"/><rect x="${x + 8}" y="48" width="84" height="18" fill="#fff"/>`).join('') +
      `<text x="60" y="61" text-anchor="middle" font-family="Arial" font-weight="700" font-size="9" fill="#333">KEDAI RUNCIT</text><text x="160" y="61" text-anchor="middle" font-family="Arial" font-weight="700" font-size="9" fill="#333">KEDAI GUNTING</text>` +
      `<rect x="218" y="48" width="84" height="18" fill="#fff59d"/><text x="260" y="61" text-anchor="middle" font-family="Arial" font-weight="700" font-size="8" fill="#b71c1c">JUALAN AKHIR 2021!</text>` +
      `<rect y="118" width="320" height="82" fill="#6b7f6a" opacity=".92"/><path d="M0 120q20-4 40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0" stroke="#c6d3c2" stroke-width="2" fill="none"/>` +
      `<g><rect x="120" y="104" width="80" height="28" rx="10" fill="#e8e8e8"/><rect x="134" y="92" width="50" height="18" rx="6" fill="#d0d0d0"/><rect x="140" y="95" width="18" height="12" fill="#8fb8d8"/><rect x="162" y="95" width="18" height="12" fill="#8fb8d8"/></g>` +
      `<rect y="128" width="320" height="72" fill="#6b7f6a" opacity=".55"/>`,
      'Banjir di jalan'),
  };
  function photo(id) { return P[id] ? P[id]() : ''; }

  return { portrait, photo, characters: C, photos: Object.keys(P), moods: ['neutral', 'happy', 'sad', 'angry', 'shock', 'smirk'] };
})();
