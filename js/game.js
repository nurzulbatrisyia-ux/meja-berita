/* Meja Berita – game engine: day state machine, timed inbox, desk tools, stamps, reports, endings. */
(() => {
  /* ---------- config ---------- */
  const CONFIG = {
    SUPABASE_URL: '',      // e.g. https://xxxx.supabase.co  (leave empty = don't save; the game still works)
    SUPABASE_KEY: '',      // anon public key
    SHIFT_SECONDS: 480,    // real seconds per shift (8 min × 5 days = the 40-min gameplay slot)
  };
  const qs = new URLSearchParams(location.search);
  const SPEED = +qs.get('speed') || 1;
  if (+qs.get('shift')) CONFIG.SHIFT_SECONDS = +qs.get('shift');   // ?shift=300 → 5-minute shifts
  const DAY_START = 450, DAY_END = 1020;            // 7:30am → 5:00pm
  const STAMP_COST = 5;
  const IDLE_SPEEDUP = 4;   // clock runs this much faster while the inbox is empty and more items are coming

  /* ---------- UI text ---------- */
  const UI = {
    tagline: L('Kamu editor pelajar baharu. Tapis berita palsu sebelum 5 petang.', 'You\'re the new student editor. Filter the fakes before 5pm.'),
    start: L('Mula minggu', 'Start the week'), pickDay: L('Pilih hari', 'Pick a day'), primary: L('Versi sekolah rendah (Isnin, Rabu, Jumaat + lebih petunjuk)', 'Primary version (Mon, Wed, Fri + more hints)'),
    classCode: L('Kod kelas (pilihan)', 'Class code (optional)'), assets: L('Lihat aset seni', 'View art assets'),
    readers: L('Pembaca', 'Readers'), trust: L('Kepercayaan', 'Trust'), strikes: L('Amaran', 'Strikes'), clues: L('Petunjuk', 'Clues'),
    inbox: L('Peti Masuk', 'Inbox'), tools: L('Alat Meja', 'Desk Tools'), notes: L('Nota Siasatan', 'Investigation Notes'),
    rules: L('Peraturan Cikgu Rosnah', 'Cikgu Rosnah\'s Rules'), emptyDesk: L('Pilih item dari peti masuk.', 'Pick an item from the inbox.'),
    waiting: L('Menunggu item seterusnya…', 'Waiting for the next item…'), terbit: L('TERBIT', 'PUBLISH'), tolak: L('TOLAK', 'REJECT'), siasat: L('SIASAT', 'INVESTIGATE'),
    terbitD: L('Benar & pelajar perlu tahu', 'True & students need it'), tolakD: L('Palsu, atau bukan berita', 'False, or not news'), siasatD: L('Tak pasti, sambung esok', 'Unsure, continue tomorrow'),
    pickHead: L('Pilih tajuk untuk berita ini', 'Choose a headline for this story'), cancel: L('Batal', 'Cancel'),
    locked: L('Dibuka', 'Unlocks'), used: L('Sudah digunakan', 'Used'), na: L('Tiada guna di sini', 'Not useful here'),
    hint: L('Minta petunjuk Kak Farah', 'Ask Kak Farah for a hint'), new: L('BARU', 'NEW'), big: L('BERITA BESAR', 'BIG STORY'),
    carried: L('dari semalam', 'from yesterday'), forwarded: L('Dimajukan berkali-kali', 'Forwarded many times'),
    endShift: L('Hantar ke percetakan', 'Send to print'), allDone: L('Semua item selesai!', 'All items done!'), ff: L('⏩ Masa dipercepat', '⏩ Time fast-forward'),
    paused: L('Rehat', 'Paused'), resume: L('Sambung', 'Resume'), deadline: L('5:00 PETANG – TAMAT MASA!', '5:00 PM – DEADLINE!'),
    report: L('Laporan Harian', 'Daily Report'), you: L('Awak', 'You'), truth: L('Sebenar', 'Truth'),
    T_true: L('BENAR', 'TRUE'), T_fake: L('PALSU', 'FAKE'), T_light: L('RINGAN', 'LIGHT'), T_private: L('PERIBADI', 'PRIVATE'),
    missed: L('TAK SEMPAT', 'MISSED'), next: L('Seterusnya', 'Next'), nightCont: L('Malam itu…', 'That night…'),
    morning: L('Pagi', 'Morning'), dayOf: L('Hari', 'Day'), of: L('daripada', 'of'), newRule: L('Peraturan baharu', 'New rule'),
    newTool: L('Alat baharu', 'New tool'), startShift: L('Mula syif 🔔', 'Start shift 🔔'), correction: L('PEMBETULAN', 'CORRECTION'),
    strikeCard: L('Amaran #{n} daripada Cikgu Rosnah. Tiga amaran dan halaman digantung.', 'Strike #{n} from Cikgu Rosnah. Three strikes and the page is suspended.'),
    suspended: L('Halaman digantung', 'The page is suspended'), toEnding: L('Lihat penamat', 'See the ending'),
    frontPage: L('Muka depan', 'Front page'), deskReport: L('Laporan meja', 'Desk report'), again: L('Main semula', 'Play again'), print: L('Cetak / Simpan PDF', 'Print / Save PDF'),
    back: L('Kembali', 'Back'), clueFound: L('Petunjuk ditemui!', 'Clue found!'), clueFile: L('Fail Viral Gila', 'Viral Gila File'),
    zoomTitle: L('Zum: ketik apa-apa yang pelik dalam gambar', 'Zoom: tap anything strange in the picture'), done: L('Selesai', 'Done'),
    compareTitle: L('Banding: ketik setiap perbezaan pada tangkap layar ini', 'Compare: tap every difference on this screenshot'),
    thisShot: L('Tangkap layar ini', 'This screenshot'), original: L('Asal', 'Original'), found: L('Ditemui', 'Found'),
    zumNone: L('Tiada kesilapan ditemui. Butiran nampak normal.', 'No mistakes found. The details look normal.'),
    zumMiss: L('Belum jumpa apa-apa. Cuba Zum lagi (percuma)?', 'Nothing found yet. Zoom again (free)?'),
    bandSame: L('Tiada perbezaan. Sama dengan yang asal.', 'No differences. It matches the original.'),
    bandDiff: L('Perbezaan ditemui: {n} daripada {t}.', 'Differences found: {n} of {t}.'),
    calling: L('Menelefon…', 'Calling…'), vgPosted: L('Viral Gila baru siar:', 'Viral Gila just posted:'),
    kTrust: L('Kepercayaan', 'Trust'), kReaders: L('Pembaca', 'Readers'), totals: L('Jumlah hari ini', 'Today\'s total'),
    stale: L('Viral Gila siar dahulu: pembaca separuh.', 'Viral Gila posted first: half the readers.'),
    missedNote: L('Berita penting tidak disiarkan, pelajar tidak tahu.', 'An important story never ran; students didn\'t know.'),
    trickCol: L('Helah', 'Trick'), tipCol: L('Tip kehidupan sebenar', 'Real-life tip'), trueNews: L('Berita benar', 'Real news'),
    trueTip: L('Berita benar penting juga. Tolak semuanya = pelajar tidak tahu apa-apa.', 'Real news matters too. Reject everything and students know nothing.'),
    habit: L('Tabiat: BERHENTI, SEMAK, baru KONGSI.', 'The habit: STOP, CHECK, then SHARE.'),
    noPub: L('Tiada berita diterbitkan minggu ini.', 'No stories were published this week.'),
    edBy: L('Disunting oleh Editor Pelajar · Halaman berita rasmi pelajar SMK Seri Bayu', 'Edited by the Student Editor · Official student news page of SMK Seri Bayu'),
    toolsUsed: L('alat digunakan', 'tools used'), epilogue: L('Apa jadi kepada mereka', 'What happened to them'),
    lead: L('Berita utama', 'Lead story'), mute: L('Bunyi', 'Sound'), replay: L('Main semula hari', 'Replay a day'),
    terima: L('TERIMA', 'ACCEPT'), patuh: L('PATUH', 'OBEY'), bantah: L('BANTAH', 'DEFY'), tapis: L('DITAPIS', 'SPIKED'),
    terimaD: L('Siar hantaran mereka', 'Post their post'), tolakDealD: L('Abaikan tawaran', 'Ignore the offer'),
    patuhD: L('Jangan siar berita itu', 'Kill the story'), bantahD: L('Saya editor, saya yang putuskan', 'I\'m the editor, I decide'),
    T_memo: L('ARAHAN', 'ORDER'), theirPost: L('Hantaran mereka', 'Their post'), reward: L('Ganjaran', 'Reward'),
    sulit: L('SULIT', 'CONFIDENTIAL'), dealTools: L('Ini tawaran, bukan berita', 'This is an offer, not news'),
    spikedNote: L('Berita ini ditapis atas arahan Puan Halimah.', 'This story was spiked on Puan Halimah\'s orders.'),
    redacted: L('Berita ini ditapis', 'This story was spiked'), pressure: L('Tawaran & arahan', 'Offers & orders'),
    pressureTip: L('Tekanan datang dari dua arah: klik dan kuasa. Editor yang baik setia kepada kebenaran dan pembaca.', 'Pressure comes from two sides: clicks and power. A good editor stays loyal to the truth and the readers.'),
    noTomorrow: L('Tiada esok: hari terakhir!', 'No tomorrow: last day!'),
    guessNote: L('Betul, tapi tanpa semakan. Guna alat untuk dapat lebih kepercayaan.', 'Right, but unchecked. Use a tool first to earn more trust.'),
    lowTrust: L('Kepercayaan rendah: setiap berita kini dapat kurang pembaca.', 'Low trust: every story now reaches fewer readers.'),
    tutTitle: L('Syif pertama awak', 'Your first shift'),
    tut1: L('Item masuk ke PETI MASUK sepanjang hari. Ketik satu untuk membacanya.', 'Items land in the INBOX all day. Tap one to read it.'),
    tut2: L('Semak dengan ALAT MEJA. Setiap alat makan masa: tengok jam!', 'Check it with the DESK TOOLS. Every tool costs time: watch the clock!'),
    tut3: L('Kemudian cop: TERBIT (benar & penting), TOLAK (palsu / bukan berita) atau SIASAT (sambung esok).', 'Then stamp it: PUBLISH (true & important), REJECT (false / not news) or INVESTIGATE (tomorrow).'),
    tut4: L('Semua mesti selesai sebelum 5 petang. Viral Gila takkan tunggu.', 'Finish before 5pm. Viral Gila won\'t wait.'),
    tutGo: L('Faham, mula!', 'Got it, start!'),
    rateQ: L('Hari ini rasa…', 'Today felt…'), paceQ: L('Masa…', 'The time was…'),
    paceFast: L('terlalu cepat', 'too rushed'), paceOk: L('ngam', 'just right'), paceSlow: L('terlalu lama', 'too slow'),
    player: L('No. pemain (pilihan)', 'Player no. (optional)'), shiftLen: L('Panjang syif', 'Shift length'),
    exportData: L('Muat turun data playtest', 'Download playtest data'), clearData: L('Padam data', 'Clear data'),
    sessions: L('sesi', 'sessions'), confirmClear: L('Padam semua data playtest dalam pelayar ini?', 'Delete all playtest data in this browser?'),
    whoTip: L('Pemberi maklumat tanpa nama sebenarnya dua orang…', 'The anonymous tipster was really two people…'),
  };
  const CHAR_LABEL = { office: L('Pejabat Sekolah', 'School Office'), tipster: L('Nombor Tersembunyi', 'Hidden Number'), rosnah: L('Cikgu Rosnah', 'Cikgu Rosnah'),
    meiling: L('Mei Ling (wartawan)', 'Mei Ling (reporter)'), haziq: L('Haziq (wartawan)', 'Haziq (reporter)'), vg: L('Viral Gila', 'Viral Gila'),
    halimah: L('Puan Halimah (Penolong Kanan)', 'Puan Halimah (Senior Assistant)') };
  const KIND = { email: L('E-mel', 'Email'), wa: L('WhatsApp', 'WhatsApp'), post: L('Hantaran', 'Post'), tip: L('Tip wartawan', 'Reporter tip'), shot: L('Tangkap layar', 'Screenshot'),
    deal: L('Mesej peribadi', 'Direct message'), memo: L('Memo', 'Memo') };
  const ORIG_FROM = { h1: L('Grup guru sebenar (melalui Cikgu Rosnah)', 'The real teachers\' group (via Cikgu Rosnah)'),
    h3: L('Telefon ketua kelas', 'The class monitor\'s phone'), f1: L('Mei Ling, ahli Kelab Lukisan', 'Mei Ling, an Art Club member') };
  const COMMENTS = {
    good: [L('Terima kasih info! 🙏', 'Thanks for the info! 🙏'), L('Halaman ni memang boleh percaya 👍', 'This page is legit 👍'), L('Baru tahu, nasib baik ada korang', 'Just found out, glad you posted')],
    click: [L('Clickbait lagi ke 🙄', 'Clickbait again? 🙄'), L('Tajuk je gempak, isi biasa', 'All hype headline, normal story'), L('Ingat ada apa tadi 😒', 'Thought it was something big 😒')],
    fake: [L('SERIUS?!?! 😱 Kongsi!!', 'SERIOUSLY?!?! 😱 Sharing!!'), L('Dah forward ke grup family', 'Forwarded to my family group'), L('Wah viral gila ni', 'Whoa this is blowing up')],
  };

  /* ---------- helpers ---------- */
  let lang = 'bm';
  try { lang = localStorage.getItem('mb-lang') || 'bm'; } catch (e) {}
  const tx = o => o == null ? '' : typeof o === 'string' ? o : (o[lang] ?? o.bm);
  const s = (k, vars) => { let t = tx(UI[k]); if (vars) for (const v in vars) t = t.replace('{' + v + '}', vars[v]); return t; };
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const nl = t => esc(t).replace(/\n/g, '<br>');
  const $ = (q, r = document) => r.querySelector(q);
  const app = $('#app');
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const fmtN = n => Math.round(n).toLocaleString('en-US');
  const sign = n => (n > 0 ? '+' : '') + Math.round(n);
  function clock(m) {
    const h = Math.floor(m / 60), mm = Math.floor(m % 60), h12 = ((h + 11) % 12) + 1;
    const suf = lang === 'bm' ? (h < 12 ? 'pg' : h < 14 ? 'tgh' : 'ptg') : (h < 12 ? 'AM' : 'PM');
    return `${h12}:${String(mm).padStart(2, '0')} <small>${suf}</small>`;
  }
  const shuffle = a => { a = (a || []).slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const charName = (def) => tx(def.fromName) || tx(CHAR_LABEL[def.from]) || def.from;

  /* ---------- playtest data: kept in this browser, exported as CSV (no names, only class code + player no.) ---------- */
  function titleOpts() {
    const v = id => { const e = $('#' + id); return e ? e.value.trim() : null; };
    return { classCode: v('classCode') ?? (G && G.classCode) ?? '', player: v('player') ?? (G && G.player) ?? '',
      shiftSec: +(v('shiftSec') || (G && G.shiftSec) || CONFIG.SHIFT_SECONDS) };
  }
  function loadLocal() { try { return JSON.parse(localStorage.getItem('mb-playtest') || '[]'); } catch (e) { return []; } }
  function saveLocal() {
    try {
      const all = loadLocal().filter(x => x.sid !== G.sid);
      all.push({ sid: G.sid, started: G.started, classCode: G.classCode, player: G.player, mode: G.primary ? 'primary' : 'full',
        shiftSec: G.shiftSec, ending: G.ending, trust: Math.round(G.trust), readers: Math.round(G.readers), strikes: G.strikes, clues: G.clues.length,
        log: G.log, survey: G.survey });
      localStorage.setItem('mb-playtest', JSON.stringify(all));
    } catch (e) {}
  }
  function exportCSV() {
    const cols = ['session', 'started', 'class_code', 'player', 'mode', 'shift_sec', 'day', 'item', 'truth', 'trick', 'stamp', 'headline', 'result',
      'tools', 'seconds_on_item', 'hint', 'day_feel', 'day_pace', 'ending', 'final_trust', 'strikes', 'clues'];
    const rows = [cols.join(',')];
    const q = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
    loadLocal().forEach(S => (S.log.length ? S.log : [{}]).forEach(r => rows.push([S.sid, S.started, S.classCode, S.player, S.mode, S.shiftSec,
      r.day != null ? DAYS[r.day].name.en : '', r.id, r.truth, r.trick, r.stamp, r.head, r.ok, (r.tools || []).join(' '), r.secs, r.hint ? 1 : 0,
      r.day != null ? (S.survey[r.day] || {}).feel : '', r.day != null ? (S.survey[r.day] || {}).pace : '', S.ending, S.trust, S.strikes, S.clues].map(q).join(','))));
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['﻿' + rows.join('\n')], { type: 'text/csv' }));
    a.download = `meja-berita-playtest-${new Date().toISOString().slice(0, 10)}.csv`; a.click();
  }

  /* ---------- game state ---------- */
  let G, D = null, loop = null;
  function newGame(opts = {}) {
    G = { days: opts.primary ? [0, 2, 4] : [0, 1, 2, 3, 4], di: 0, primary: !!opts.primary, classCode: opts.classCode || '',
      trust: 50, readers: 312, vg: 4000, strikes: 0, clues: [], flags: {}, results: [], carry: [], pendingFix: [], ending: null,
      player: opts.player || '', shiftSec: opts.shiftSec || CONFIG.SHIFT_SECONDS, sid: Date.now().toString(36), started: new Date().toISOString(),
      log: [], survey: {}, restu: 0, anger: 0, vgDeals: 0, earlyClose: false };
    if (opts.startDay) G.di = G.days.indexOf(opts.startDay) >= 0 ? G.days.indexOf(opts.startDay) : 0;
  }
  const curDay = () => G.days[G.di];
  const toolUnlocked = t => TOOLS[t].day <= curDay();

  /* =====================================================================
     TITLE
     ===================================================================== */
  function showTitle() {
    stopLoop();
    app.className = 'scr-title';
    app.innerHTML = `
      <section class="title">
        <div class="title-top">${langToggle()}${muteBtn()}</div>
        <div class="title-card paper">
          <p class="kicker">Bawang Busters presents</p>
          <h1 class="logo">Meja <span>Berita</span></h1>
          <p class="sub">${lang === 'bm' ? 'The News Desk' : 'Meja Berita'}</p>
          <p class="tag">${s('tagline')}</p>
          <div class="cast">${['rosnah', 'meiling', 'haziq', 'aina', 'farah'].map(c => `<div class="cast-i">${ART.portrait(c)}<span>${ART.characters[c].name}</span></div>`).join('')}
            <div class="cast-i vgc">${ART.portrait('vg')}<span>Viral Gila</span></div></div>
          <button class="btn big primary" data-act="start">${s('start')} →</button>
          <details class="opts"><summary>${s('pickDay')} · ${s('classCode')}</summary>
            <div class="day-pick">${DAYS.map((d, i) => `<button class="btn chip" data-act="startDay" data-d="${i}">${tx(d.name)}</button>`).join('')}</div>
            <label class="chk"><input type="checkbox" id="primary"> ${s('primary')}</label>
            <label class="code">${s('classCode')} <input id="classCode" maxlength="12" autocomplete="off" placeholder="5B-2026"></label>
            <label class="code">${s('player')} <input id="player" maxlength="6" autocomplete="off" placeholder="P1"></label>
            <label class="code">${s('shiftLen')} <select id="shiftSec">${[360, 480, 600].map(v => `<option value="${v}" ${v === CONFIG.SHIFT_SECONDS ? 'selected' : ''}>${v / 60} min</option>`).join('')}</select></label>
            <div class="data-row"><button class="btn chip" data-act="exportData">⬇ ${s('exportData')} (${loadLocal().length} ${s('sessions')})</button>
              <button class="btn chip ghost" data-act="clearData">${s('clearData')}</button></div>
            <a class="assets-link" href="assets.html">${s('assets')} ↗</a>
          </details>
        </div>
        <div class="stamps-deco"><span class="sd terbit">${s('terbit')}</span><span class="sd tolak">${s('tolak')}</span><span class="sd siasat">${s('siasat')}</span></div>
      </section>`;
  }
  const langToggle = () => `<button class="btn chip lang" data-act="lang" aria-label="Language">${lang === 'bm' ? '<b>BM</b> · EN' : 'BM · <b>EN</b>'}</button>`;
  const muteBtn = () => `<button class="btn chip" data-act="mute" aria-label="${s('mute')}">${SFX.muted ? '🔇' : '🔊'}</button>`;

  /* =====================================================================
     MORNING BRIEFING
     ===================================================================== */
  /* apply yesterday's corrections once, then the briefing can be re-rendered freely (e.g. language switch) */
  function goMorning() {
    G.brief = { fixes: G.pendingFix.map(i => i.headText), cards: G.morningCards || [] };
    G.readers = Math.max(0, G.readers - 450 * G.pendingFix.length);
    G.pendingFix = []; G.morningCards = [];
    showMorning();
  }
  function showMorning() {
    stopLoop();
    const d = curDay(), day = DAYS[d], B = G.brief || { fixes: [], cards: [] };
    const cards = B.fixes.map(h => `<div class="card fix"><span class="fix-stamp">${s('correction')}</span><p>“${esc(h)}”</p><b class="neg">−450 ${s('readers')}</b></div>`);
    B.cards.forEach(c => cards.push(storyCard(c.who, c.mood, tx(c.t), c.cls)));
    if (G.strikes >= 3) {
      app.className = 'scr-brief';
      app.innerHTML = briefShell(d, cards.join('') + storyCard('rosnah', 'angry', tx(L('Cikgu Rosnah: "Tiga amaran. Mulai hari ini, halaman berita digantung."', 'Cikgu Rosnah: "Three strikes. From today, the news page is suspended."')), 'bad'),
        `<button class="btn big danger" data-act="ending" data-e="gantung">${s('toEnding')} →</button>`);
      return;
    }
    const intro = (G.di === 0) ? `
      <div class="letter paper"><div class="letter-pic">${ART.portrait('farah', 'happy')}</div><div>
        <p class="hand">${tx(L('Untuk editor baharu,', 'To the new editor,'))}</p>
        <p class="hand">${tx(L('Saya dah tamat sekolah, jadi halaman Suara Seri Bayu milik awak sekarang. Kita ada 312 pembaca. Viral Gila ada 4,000, sebab mereka siar SEMUA. Kita siar yang BENAR. Nota-nota saya ada atas meja. Jaga kepercayaan pembaca. Itu sahaja yang kita ada.',
          'I\'ve graduated, so the Suara Seri Bayu page is yours now. We have 312 readers. Viral Gila has 4,000, because they post EVERYTHING. We post what\'s TRUE. My notes are on the desk. Protect your readers\' trust. It\'s all we have.'))}</p>
        <p class="hand sig">— Kak Farah</p></div></div>` : '';
    const toolsHtml = Object.keys(TOOLS).filter(t => G.di === 0 ? TOOLS[t].day <= d : TOOLS[t].day === d).map(t =>
      `<div class="tool-new"><span class="ti">${TOOLS[t].icon}</span><div><b>${tx(TOOLS[t].name)}</b><small>${tx(TOOLS[t].desc)} · −${TOOLS[t].cost} min</small></div></div>`).join('');
    app.className = 'scr-brief';
    app.innerHTML = briefShell(d, intro + cards.join('') + `
      <div class="card rule">${ART.portrait('rosnah')}<div><small>${s('newRule')}</small><p class="rule-t">“${tx(day.rule)}”</p></div></div>
      <div class="card tools-new"><small>${s('newTool')}</small>${toolsHtml}</div>
      <div class="sticky"><p class="hand">${tx(day.farah)}</p><span class="hand sig">— K.F.</span></div>`,
      `<button class="btn big primary" data-act="shift">${s('startShift')}</button>`);
  }
  function briefShell(d, inner, btn) {
    return `<section class="brief">
      <header class="brief-h"><div><small>${s('morning')} · ${s('dayOf')} ${G.di + 1} ${s('of')} ${G.days.length}</small><h2>${tx(DAYS[d].name)}</h2></div>
        <div class="brief-meters">${meterMini()}</div>${langToggle()}</header>
      <div class="brief-body">${inner}</div><div class="brief-foot">${btn}</div></section>`;
  }
  function storyCard(who, mood, text, cls = '') {
    return `<div class="card story ${cls}">${ART.portrait(who, mood)}<p>${esc(text)}</p></div>`;
  }
  function meterMini() {
    return `<span>👥 ${fmtN(G.readers)}</span><span class="vgm">⚡ ${fmtN(G.vg)}</span><span>🤝 ${Math.round(G.trust)}</span><span class="strk">${'✖'.repeat(G.strikes)}${'·'.repeat(3 - G.strikes)}</span>`;
  }

  /* =====================================================================
     SHIFT (the desk)
     ===================================================================== */
  function startShift() {
    SFX.bell();
    const d = curDay();
    const defs = ITEMS.filter(i => i.day === d && (!i.req || G.flags[i.req]) && (!i.notIf || !G.flags[i.notIf]));
    const items = [];
    G.carry.forEach((inst, k) => { Object.assign(inst, { carried: true, status: null, fx: null, headK: null, headText: '', arrived: false, at: DAY_START + 3 + k * 4 }); items.push(inst); });
    G.carry = [];
    defs.forEach(def => items.push({ def, id: def.id, at: def.at, arrived: false, seen: false, status: null, finds: {}, zumFound: [], bandFound: [], bandWrong: 0, tools: [],
      heads: shuffle(def.heads), proofHeads: def.proof ? shuffle(def.proof) : null }));
    items.sort((a, b) => a.at - b.at);
    D = { time: DAY_START, end: G.earlyClose && d === 4 ? DAY_END - 60 : DAY_END, items, sel: null, paused: false, modal: false, last: performance.now(), vgQueue: [], ended: false, lastTickSec: -1, hintShown: {} };
    app.className = 'scr-desk';
    renderDesk();
    arrivals();
    startLoop();
    if (G.di === 0 && !G.tutDone) { D.paused = true; showTutorial(); }   // first shift: a short walkthrough while the clock waits
  }
  function showTutorial() {
    {
      showModal(`<div class="tut"><div class="tut-pic">${ART.portrait('farah', 'happy')}</div><h3>${s('tutTitle')}</h3>
        <ol><li><b>📥</b> ${s('tut1')}</li><li><b>🧰</b> ${s('tut2')}</li><li><b>✅</b> ${s('tut3')}</li><li><b>⏰</b> ${s('tut4')}</li></ol>
        <button class="btn big primary" data-act="tutOk">${s('tutGo')}</button></div>`, false);
    }
  }
  function startLoop() { stopLoop(); D.last = performance.now(); loop = setInterval(tickLoop, 100); }
  function stopLoop() { if (loop) clearInterval(loop); loop = null; }
  const gmPerMs = () => (DAY_END - DAY_START) / ((G.shiftSec || CONFIG.SHIFT_SECONDS) * 1000) * SPEED;
  function idle() { return !D.items.some(i => i.arrived && !i.status) && D.items.some(i => !i.arrived); }
  function tickLoop() {
    const now = performance.now(), dt = now - D.last; D.last = now;
    if (D.paused || D.modal || D.ended) return;
    D.time += dt * gmPerMs() * (idle() ? IDLE_SPEEDUP : 1);
    arrivals();
    // Viral Gila posts the fakes it planted
    D.vgQueue = D.vgQueue.filter(q => { if (D.time >= q.at) { vgPost(q.inst); return false; } return true; });
    // clock tick speeds up in the last hour
    const sec = Math.floor(now / (D.time > D.end - 60 ? 500 : 1000));
    if (sec !== D.lastTickSec) { D.lastTickSec = sec; if (D.time > D.end - 90) SFX.tick(D.time > D.end - 60); }
    updateClock();
    if (D.time >= D.end) endShift();
  }
  function arrivals() {
    let any = false;
    D.items.forEach(i => {
      if (!i.arrived && D.time >= i.at) {
        i.arrived = true; any = true;
        if (!i.carried && (i.def.truth === 'fake') && i.def.from !== 'vg' && !i.def.big) D.vgQueue.push({ at: i.at + 6, inst: i });
      }
    });
    if (any) {
      SFX.ping();
      if (!D.sel || (sel() && sel().status)) { const first = D.items.find(i => i.arrived && !i.status); if (first) D.sel = first.id; }
      renderInbox(); renderViewer(); renderTools();
    }
    updateEndBtn();
  }
  function vgPost(inst) {
    G.vg += 120;
    toast(`<b class="vgt">⚡ ${s('vgPosted')}</b> ${esc(tx(inst.heads.find(h => h.k === 'click') || inst.def.title))}`, 'vg');
    updateMeters();
  }
  function spend(min) {
    D.time += min;
    flashCost(min);
    updateClock();
    if (D.time >= D.end) setTimeout(() => { if (!D.ended && !D.modal) endShift(); }, 900);
  }

  /* ---------- desk layout ---------- */
  function renderDesk() {
    const d = curDay();
    app.innerHTML = `
      <header class="topbar">
        <div class="tb-left"><b class="mini-logo">Meja <span>Berita</span></b><span class="tb-day">${tx(DAYS[d].name)}</span></div>
        <div class="tb-clock"><span class="clk" id="clk"></span><div class="clkbar"><i id="clkbar"></i></div></div>
        <div class="tb-meters" id="meters"></div>
        <div class="tb-btns">${langToggle()}${muteBtn()}<button class="btn chip" data-act="pause" aria-label="${s('paused')}">⏸</button></div>
      </header>
      <div class="ticker" id="ticker"><span>⚡ VIRAL GILA</span><marquee id="vgtick" scrollamount="4">${esc(tx(L('Viral Gila: "Kami siar DULU, semak KEMUDIAN!" 🔥', 'Viral Gila: "We post FIRST, check LATER!" 🔥')))}</marquee></div>
      <main class="desk">
        <aside class="inbox"><h3>📥 ${s('inbox')}</h3><div id="inbox" class="inbox-list"></div><div id="endbtn"></div></aside>
        <section class="viewer" id="viewer"></section>
        <aside class="side">
          <div class="rules paper"><h3>📌 ${s('rules')}</h3><ol>${G.days.slice(0, G.di + 1).map(x => `<li class="${x === d ? 'now' : ''}">${tx(DAYS[x].rule)}</li>`).join('')}</ol></div>
          <h3 class="tools-h">🧰 ${s('tools')}</h3><div id="tools" class="tools"></div>
          <div class="sticky small" id="farah"><p class="hand">${tx(DAYS[d].farah)}</p><span class="hand sig">— K.F.</span></div>
          <div class="cluefile" id="cluefile"></div>
        </aside>
      </main>
      <div class="toasts" id="toasts"></div>
      <div class="cost-pop" id="costpop"></div>`;
    renderInbox(); renderViewer(); renderTools(); updateMeters(); updateClock(); renderClueFile();
  }
  function updateClock() {
    const c = $('#clk'); if (!c) return;
    c.innerHTML = clock(Math.min(Math.floor(D.time / 5) * 5, D.end));   // shows 5-minute steps so it doesn't look frantic
    c.classList.toggle('late', D.time > D.end - 60);
    $('#clkbar').style.width = Math.min(100, (D.time - DAY_START) / (D.end - DAY_START) * 100) + '%';
    const ff = idle(); app.classList.toggle('ff', ff);
  }
  function updateMeters() {
    const m = $('#meters'); if (!m) return;
    const max = Math.max(G.readers, G.vg);
    m.innerHTML = `
      <div class="meter rd"><label>👥 ${s('readers')} <b>${fmtN(G.readers)}</b></label><div class="bar duo"><i style="width:${G.readers / max * 100}%"></i></div>
        <label class="vgl">⚡ Viral Gila <b>${fmtN(G.vg)}</b></label><div class="bar duo vgb"><i style="width:${G.vg / max * 100}%"></i></div></div>
      <div class="meter tr"><label>🤝 ${s('trust')} <b>${Math.round(G.trust)}</b></label><div class="bar"><i style="width:${G.trust}%"></i></div></div>
      <div class="meter st"><label>${s('strikes')}</label><span class="strk">${[0, 1, 2].map(i => `<i class="${i < G.strikes ? 'on' : ''}">✖</i>`).join('')}</span></div>`;
  }
  function renderInbox() {
    const el = $('#inbox'); if (!el) return;
    const arrived = D.items.filter(i => i.arrived);
    const open = arrived.filter(i => !i.status), done = arrived.filter(i => i.status);
    el.innerHTML = (arrived.length ? '' : `<p class="muted">${s('waiting')}</p>`) +
      [...open, ...done].map(i => `
      <button class="mail ${i.id === D.sel ? 'sel' : ''} ${i.status ? 'done ' + i.status : ''} ${i.def.big ? 'bigstory' : ''} ${i.def.kind === 'deal' || i.def.kind === 'memo' ? 'k-' + i.def.kind : ''}" data-act="sel" data-id="${i.id}">
        <span class="mail-pic">${ART.portrait(i.def.from)}</span>
        <span class="mail-t"><small>${tx(KIND[i.def.kind])} · ${esc(charName(i.def))}${i.carried ? ' · ' + s('carried') : ''}</small><b>${esc(tx(i.def.title))}</b></span>
        ${i.status ? `<span class="mini-stamp ${i.status}">${s(i.status)}</span>` : !i.seen ? `<span class="badge">${i.def.big ? s('big') : s('new')}</span>` : ''}
      </button>`).join('');
  }
  function sel() { return D && D.items.find(i => i.id === D.sel); }

  /* ---------- the item on the desk ---------- */
  function renderViewer() {
    const v = $('#viewer'); if (!v) return;
    const i = sel();
    if (!i) { v.innerHTML = `<div class="empty"><div class="mug">☕</div><p>${D.items.some(x => x.arrived && !x.status) ? s('emptyDesk') : s('waiting')}</p></div>`; return; }
    i.seen = true;
    if (!i.openedAt && !i.status) i.openedAt = performance.now();
    const def = i.def;
    let content = '';
    const img = def.img ? `<div class="photo-wrap">${ART.photo(def.img)}</div>` : '';
    if (def.kind === 'email') content = `<div class="doc email"><div class="email-h">✉️ ${esc(charName(def))}</div><p>${nl(tx(def.body))}</p>${img}</div>`;
    else if (def.kind === 'wa') content = `<div class="doc phone"><div class="phone-h">${ART.portrait(def.from)}<b>${esc(charName(def))}</b></div><div class="chat"><div class="bubble in"><small class="fwd">↪↪ ${s('forwarded')}</small>${img}<p>${nl(tx(def.body))}</p></div></div></div>`;
    else if (def.kind === 'post') content = `<div class="doc post"><div class="post-h">${ART.portrait(def.from)}<div><b>${esc(charName(def))}</b><small>${esc(def.handle || '')}</small></div></div><p>${nl(tx(def.body))}</p>${img}
        <div class="post-f">❤ ${def.truth === 'fake' ? '3' : '214'} · 💬 ${def.truth === 'fake' ? '1' : '18'} · ↗ ${def.truth === 'fake' ? '2,301' : '40'}</div></div>`;
    else if (def.kind === 'tip') content = `<div class="doc tip"><div class="tip-h">${ART.portrait(def.from)}<b>${esc(charName(def))}</b></div><p class="hand">${nl(tx(def.body))}</p>${img}</div>`;
    else if (def.kind === 'shot') content = `<div class="doc phone"><div class="phone-h">${ART.portrait(def.from)}<b>${esc(charName(def))}</b></div><div class="chat"><div class="bubble in"><p>${nl(tx(def.body))}</p></div><div class="bubble in shotb">${renderShot(def.shot, false)}</div></div></div>`;
    else if (def.kind === 'deal') content = `<div class="doc dm"><div class="phone-h">${ART.portrait('vg')}<b>Viral Gila · Admin</b><small>🔒</small></div>
        <div class="dm-chat"><div class="bubble in"><p>${nl(tx(def.body))}</p></div>
        <div class="bubble in quote"><small>${s('theirPost')}</small><p>${esc(tx(def.offer))}</p></div>
        <div class="dm-reward">🎁 ${s('reward')}: <b>+${fmtN(def.reward)}</b> ${s('readers')}</div></div></div>`;
    else if (def.kind === 'memo') content = `<div class="doc memo"><span class="sulit">${s('sulit')}</span><div class="memo-h">${ART.portrait('halimah')}<div><b>SMK Seri Bayu</b><small>${tx(CHAR_LABEL.halimah)}</small></div></div><p>${nl(tx(def.body))}</p><p class="memo-sig">— H.</p></div>`;
    const notes = Object.entries(i.finds).map(([t, f]) => `<div class="note ${f.f}"><span class="ti">${TOOLS[t].icon}</span><div><b>${tx(TOOLS[t].name)}</b><p>${esc(f.text)}</p></div></div>`).join('');
    const hintOn = G.primary || D.hintShown[i.id];
    v.innerHTML = `
      <div class="item paper ${i.status ? 'stamped' : ''}" id="itemcard">
        ${def.big ? `<div class="ribbon">${s('big')}</div>` : ''}
        <div class="item-meta"><span>${tx(KIND[def.kind])}</span><span>${clock(i.at)}</span></div>
        ${content}
        ${i.status ? `<div class="stamp-mark ${i.status} still">${s(i.status)}</div>` : ''}
      </div>
      <div class="notes">${notes ? `<h4>🗒 ${s('notes')}</h4>${notes}` : ''}
        ${def.hint && !i.status ? (hintOn ? `<div class="note hintn"><span class="ti">📝</span><div><b>Kak Farah</b><p class="hand">${esc(tx(def.hint))}</p></div></div>` : `<button class="btn ghost" data-act="hint">📝 ${s('hint')}</button>`) : ''}
      </div>
      ${i.status ? '' : def.deal === 'vg' ? `<div class="stampbar two">
        <button class="stampbtn terima" data-act="deal" data-v="yes"><b>${s('terima')}</b><small>${s('terimaD')}</small></button>
        <button class="stampbtn tolak" data-act="deal" data-v="no"><b>${s('tolak')}</b><small>${s('tolakDealD')}</small></button>
      </div>` : def.deal === 'admin' ? `<div class="stampbar two">
        <button class="stampbtn patuh" data-act="deal" data-v="yes"><b>${s('patuh')}</b><small>${s('patuhD')}</small></button>
        <button class="stampbtn bantah" data-act="deal" data-v="no"><b>${s('bantah')}</b><small>${s('bantahD')}</small></button>
      </div>` : `<div class="stampbar">
        <button class="stampbtn terbit" data-act="stamp" data-k="terbit"><b>${s('terbit')}</b><small>${s('terbitD')}</small></button>
        <button class="stampbtn tolak" data-act="stamp" data-k="tolak"><b>${s('tolak')}</b><small>${s('tolakD')}</small></button>
        <button class="stampbtn siasat" data-act="stamp" data-k="siasat" ${curDay() === 4 ? 'disabled' : ''}><b>${s('siasat')}</b><small>${curDay() === 4 ? s('noTomorrow') : s('siasatD')}</small></button>
      </div>`}`;
  }
  function renderShot(shot, original, tappable) {
    const rows = shot.rows.map((r, ri) => {
      const segs = (r.seg[lang] || r.seg.bm).map((g, gi) => {
        if (typeof g === 'string') {
          if (!tappable) return esc(g);
          return g.split(/(\s+)/).map(w => w.trim() ? `<span class="tok" data-act="tok" data-diff="0">${esc(w)}</span>` : w).join('');
        }
        const txt = original ? g.o : g.t;
        if (!tappable) return esc(txt);
        const key = ri + '-' + gi, found = sel().bandFound.includes(key);
        return `<span class="tok ${found ? 'hit' : ''}" data-act="tok" data-diff="1" data-key="${key}">${esc(txt)}</span>`;
      }).join('');
      if (r.who === 'hdr') return `<div class="sh-h">👥 ${segs}</div>`;
      if (r.who === 'meta') return `<div class="sh-meta">${segs} ✓✓</div>`;
      return `<div class="sh-msg"><b>${esc(r.who)}</b><p>${segs}</p></div>`;
    }).join('');
    return `<div class="shot">${rows}</div>`;
  }
  const diffCount = shot => shot.rows.reduce((n, r) => n + (r.seg.bm.filter(g => typeof g !== 'string').length), 0);

  /* ---------- tools ---------- */
  function toolUseful(t, def) {
    if (t === 'zum') return !!def.img;
    if (t === 'banding') return !!def.shot;
    if (t === 'asal') return !!(def.img || def.shot);
    return true;
  }
  function renderTools() {
    const el = $('#tools'); if (!el) return;
    const i = sel();
    el.innerHTML = Object.keys(TOOLS).map(t => {
      const T = TOOLS[t], un = toolUnlocked(t);
      const useful = i && toolUseful(t, i.def), used = i && i.finds[t];
      let state = '', dis = !i || i.status || !un || !!(i && i.def.deal);
      let sub = `−${T.cost} min`;
      if (!un) { state = 'locked'; sub = `🔒 ${s('locked')}: ${tx(DAYS[T.day].name)}`; }
      else if (i && i.def.deal) { state = 'na'; sub = s('dealTools'); }
      else if (used) { state = 'used'; sub = (t === 'zum' || t === 'banding') ? s('done') + ' ✓' : s('used') + ' ✓'; dis = (t === 'zum' || t === 'banding') ? !!i.status : true; }
      else if (i && !useful) { state = 'na'; sub = s('na'); }
      return `<button class="tool ${state}" data-act="tool" data-t="${t}" ${dis ? 'disabled' : ''}><span class="ti">${T.icon}</span><span><b>${tx(T.name)}</b><small>${sub}</small></span></button>`;
    }).join('');
  }
  function useTool(t) {
    const i = sel(); if (!i || i.status) return;
    const def = i.def, T = TOOLS[t];
    app.classList.remove('coach');
    if (t === 'zum') return openZoom(i);
    if (t === 'banding') return openCompare(i);
    if (i.finds[t]) return;
    SFX.tool();
    const f = def.find && def.find[t];
    let res;
    if (f && f.t) res = { f: f.f, text: tx(f.t) };
    else if (t === 'asal' && def.img) res = { f: G_, text: tx(L('Tiada salinan lebih awal ditemui.', 'No earlier copies found.')) };
    else res = { f: 'grey', text: tx(DEFAULT_FIND[t]) };
    const finish = () => {
      i.finds[t] = res; i.tools.push(t); spend(T.cost);
      if (def.clue && def.clue.tool === t) addClue(def.clue.id);
      renderViewer(); renderTools();
    };
    if (t === 'telefon') {
      SFX.ring(); D.modal = true;
      showModal(`<div class="calling"><div class="phone-ring">☎️</div><p>${s('calling')}</p></div>`, false);
      setTimeout(() => { closeModal(); finish(); }, 1600);
    } else finish();
  }
  const G_ = 'green';

  /* Zoom: tap hotspots on the picture */
  function openZoom(i) {
    const def = i.def;
    if (!i.finds.zum) { spend(TOOLS.zum.cost); i.tools.push('zum'); }
    SFX.tool();
    showModal(`<div class="zoom"><h3>🔍 ${s('zoomTitle')}</h3>
      <div class="zoom-img" id="zimg">${ART.photo(def.img)}<div class="zmarks" id="zmarks"></div></div>
      <div class="zoom-notes" id="znotes"></div>
      <button class="btn primary" data-act="zoomDone">${s('done')}</button></div>`);
    drawZoomMarks(i);
    $('#zimg').addEventListener('click', e => {
      const r = e.currentTarget.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width * 320, y = (e.clientY - r.top) / r.height * 200;
      const spots = def.zum || [];
      const hit = spots.findIndex((h, k) => !i.zumFound.includes(k) && Math.hypot(h.x - x, h.y - y) <= h.r + 8);
      if (hit >= 0) { i.zumFound.push(hit); SFX.good(); drawZoomMarks(i); }
      else { const m = document.createElement('i'); m.className = 'zmiss'; m.style.left = (x / 3.2) + '%'; m.style.top = (y / 2) + '%'; $('#zmarks').appendChild(m); setTimeout(() => m.remove(), 700); }
    });
  }
  function drawZoomMarks(i) {
    const spots = i.def.zum || [];
    $('#zmarks').innerHTML = i.zumFound.map(k => { const h = spots[k]; return `<span class="zhit" style="left:${h.x / 3.2}%;top:${h.y / 2}%;width:${h.r * 2 / 3.2}%;"></span>`; }).join('');
    $('#znotes').innerHTML = `<p><b>${s('found')}: ${i.zumFound.length}</b></p>` + i.zumFound.map(k => `<p>⚠️ ${esc(tx(spots[k].t))}</p>`).join('');
  }
  function zoomDone() {
    const i = sel(), spots = i.def.zum || [];
    if (i.zumFound.length) i.finds.zum = { f: 'red', text: i.zumFound.map(k => tx(spots[k].t)).join(' ') };
    else i.finds.zum = spots.length ? { f: 'grey', text: s('zumMiss') } : { f: 'green', text: s('zumNone') };
    closeModal(); renderViewer(); renderTools();
  }

  /* Compare: tap differences against the original */
  function openCompare(i) {
    if (!i.finds.banding) { spend(TOOLS.banding.cost); i.tools.push('banding'); }
    SFX.paper();
    renderCompare(i);
  }
  function renderCompare(i) {
    const total = diffCount(i.def.shot);
    showModal(`<div class="compare"><h3>⚖️ ${s('compareTitle')}</h3>
      <div class="cmp-grid">
        <div><h4>${s('thisShot')}</h4>${renderShot(i.def.shot, false, true)}</div>
        <div><h4>${s('original')}<small>${tx(ORIG_FROM[i.id] || L('', ''))}</small></h4>${renderShot(i.def.shot, true, false)}</div>
      </div>
      <p class="cmp-count">${s('found')}: <b>${i.bandFound.length}</b>${total ? ' / ' + total : ''}</p>
      <button class="btn primary" data-act="cmpDone">${s('done')}</button></div>`);
  }
  function tapToken(el) {
    const i = sel();
    if (el.dataset.diff === '1') {
      if (!i.bandFound.includes(el.dataset.key)) {
        i.bandFound.push(el.dataset.key); SFX.good(); el.classList.add('hit');
        $('.cmp-count b').textContent = i.bandFound.length;
      }
    } else { i.bandWrong++; el.classList.add('miss'); SFX.bad(); setTimeout(() => el.classList.remove('miss'), 500); }
  }
  function cmpDone() {
    const i = sel(), def = i.def, total = diffCount(def.shot), n = i.bandFound.length;
    const note = def.find && def.find.banding && def.find.banding.note ? ' ' + tx(def.find.banding.note) : '';
    if (!total) i.finds.banding = { f: 'green', text: s('bandSame') + note };
    else i.finds.banding = { f: n ? 'red' : 'grey', text: s('bandDiff', { n, t: total }) + (n ? note : '') };
    if (n && def.clue && def.clue.tool === 'banding') addClue(def.clue.id);
    closeModal(); renderViewer(); renderTools();
  }

  /* ---------- clues ---------- */
  function addClue(id) {
    if (G.clues.includes(id)) return;
    G.clues.push(id); SFX.clue();
    toast(`<b>🗂 ${s('clueFound')}</b> ${esc(tx(CLUES[id]))}`, 'clue', 7000);
    renderClueFile();
  }
  function renderClueFile() {
    const el = $('#cluefile'); if (!el) return;
    el.innerHTML = `<h4>🗂 ${s('clueFile')} <span>${G.clues.length}/5</span></h4><div class="clue-slots">${[1, 2, 3, 4, 5].map(k => `<span class="${G.clues.includes(k) ? 'on' : ''}" title="${G.clues.includes(k) ? esc(tx(CLUES[k])) : '?'}">${G.clues.includes(k) ? '📎' : '?'}</span>`).join('')}</div>`;
  }

  /* ---------- stamping ---------- */
  function stamp(kind) {
    const i = sel(); if (!i || i.status || i.def.deal) return;
    if (kind === 'terbit') {
      const proof = i.def.proof && hasProof(i);
      const heads = proof ? i.proofHeads : i.heads;
      showModal(`<div class="heads"><h3>🗞 ${s('pickHead')}</h3>${heads.map(h => `<button class="headline" data-act="head" data-k="${h.k}" data-p="${proof ? 1 : 0}">${esc(tx(h))}</button>`).join('')}
        <button class="btn ghost" data-act="close">${s('cancel')}</button></div>`);
      return;
    }
    doStamp(i, kind);
  }
  function hasProof(i) { return i.bandFound.length >= 2 || !!i.finds.telefon; }
  function doStamp(i, kind, headK, proof) {
    closeModal();
    SFX.stamp();
    app.classList.remove('coach');
    i.status = kind; i.headK = headK; i.proof = !!proof;
    i.secs = i.openedAt ? Math.round((performance.now() - i.openedAt) / 1000) : null;
    const heads = proof ? i.proofHeads : i.heads;
    i.headText = headK ? tx(heads.find(h => h.k === headK)) : '';
    const fx = evaluate(i);
    i.fx = fx;
    if (fx.dR) G.readers = Math.max(0, G.readers + fx.dR);
    const card = $('#itemcard');
    if (card) { const m = document.createElement('div'); m.className = 'stamp-mark ' + kind; m.textContent = s(kind); card.appendChild(m); card.classList.add('thunk'); }
    if (kind === 'terbit') setTimeout(() => toast(`💬 ${esc(tx(pick(COMMENTS[fx.c || 'good'])))}`, 'cm'), 600);
    spend(STAMP_COST);
    updateMeters();
    setTimeout(() => {
      if (D.ended) return;
      if (D.sel === i.id) {                 // don't override an item the player picked meanwhile
        const next = D.items.find(x => x.arrived && !x.status);
        D.sel = next ? next.id : null;
      }
      SFX.paper();
      renderInbox(); renderViewer(); renderTools(); updateEndBtn();
    }, 850);
  }
  /* temptations: Viral Gila deals and Puan Halimah's memos */
  function doDeal(i, yes) {
    if (!i || i.status) return;
    const def = i.def;
    SFX.stamp(); app.classList.remove('coach');
    i.secs = i.openedAt ? Math.round((performance.now() - i.openedAt) / 1000) : null;
    let fx;
    if (def.deal === 'vg') {
      if (yes) {
        i.status = 'terima'; i.headK = 'click'; i.headText = tx(def.heads[0]);
        G.vgDeals++; G.vg += 300;
        fx = { dR: def.reward, dT: -15, ok: 'bad', c: 'fake', fix: true };
        setTimeout(() => toast(`<b class="vgt">⚡ Viral Gila</b> ${esc(tx(L('kongsi halaman awak! Terima kasih, rakan 😉', 'shared your page! Thanks, partner 😉')))}`, 'vg'), 500);
      } else {
        i.status = 'tolak';
        fx = { dR: -80, dT: 3, ok: 'good' };
        setTimeout(() => toast(`<b class="vgt">⚡ Viral Gila</b> ${esc(tx(L('"Halaman sekolah tu membosankan 😴 Jangan follow."', '"That school page is SO boring 😴 Don\'t follow."')))}`, 'vg'), 500);
      }
    } else {
      const tgt = D.items.find(x => x.id === def.target) || G.carry.find(x => x.id === def.target);
      if (yes) {
        i.status = 'patuh'; G.restu++;
        G.flags['memo_' + def.id] = 'obey';
        if (tgt && !tgt.status) {
          tgt.status = 'tapis'; tgt.spiked = true; tgt.fx = { dR: 0, dT: 0, ok: 'ok', note: s('spikedNote') };
          if (tgt.def.big) G.flags.aina = 'silenced';
        }
      } else {
        i.status = 'bantah'; G.anger++;
        G.flags['memo_' + def.id] = 'defy';
      }
      fx = { dR: 0, dT: 0, ok: 'ok' };
    }
    i.fx = fx;
    if (fx.dR) G.readers = Math.max(0, G.readers + fx.dR);
    const card = $('#itemcard');
    if (card) { const m = document.createElement('div'); m.className = 'stamp-mark ' + i.status; m.textContent = s(i.status); card.appendChild(m); card.classList.add('thunk'); }
    spend(STAMP_COST); updateMeters();
    setTimeout(() => {
      if (D.ended) return;
      if (D.sel === i.id) { const next = D.items.find(x => x.arrived && !x.status); D.sel = next ? next.id : null; }
      SFX.paper(); renderInbox(); renderViewer(); renderTools(); updateEndBtn();
    }, 850);
  }

  /* scoring: readers move now; trust, strikes and corrections land in the daily report */
  function evaluate(i) {
    const def = i.def, k = i.status, h = i.headK;
    const r = { dR: 0, dT: 0, ok: 'ok', c: 'good', note: '' };
    if (k === 'siasat') { r.ok = 'wait'; return r; }
    if (def.big) {                                             // the Aina screenshot
      if (k === 'terbit' && i.proof) {
        G.flags.aina = h === 'acc' ? 'proofAcc' : 'proofOther';
        Object.assign(r, h === 'acc' ? { dR: 600, dT: 10, ok: 'good' } : { dR: 500, dT: -4, ok: 'ok', c: 'click' });
      } else if (k === 'terbit') { G.flags.aina = 'pub'; Object.assign(r, { dR: 900, dT: -30, ok: 'bad', c: 'fake' }); }
      else { G.flags.aina = 'rej'; Object.assign(r, { dT: 4, ok: 'good' }); }
      return r;
    }
    if (def.flag) G.flags[def.flag] = k === 'terbit' ? 'pub' : 'rej';
    const headFx = { acc: [1, 0], click: [1.8, -6], mis: [1.2, -5] }[h] || [1, 0];
    const chk = i.tools.length > 0;            // checked before stamping → more trust
    if (def.truth === 'true') {
      if (k === 'terbit') {
        r.dR = Math.round(180 * headFx[0] * (i.carried ? .5 : 1)); r.dT = h === 'acc' ? (chk ? 2 : 1) : headFx[1];
        r.ok = h === 'acc' ? 'good' : 'ok'; r.c = h === 'acc' ? 'good' : 'click';
        if (i.carried) r.note = s('stale');
      } else { r.dR = -60; r.dT = -8; r.ok = 'bad'; }
    } else if (def.truth === 'light') {
      if (k === 'terbit') { r.dR = Math.round(60 * headFx[0]); r.dT = headFx[1]; r.ok = h === 'acc' ? 'good' : 'ok'; r.c = h === 'acc' ? 'good' : 'click'; }
      else r.ok = 'good';
    } else if (def.truth === 'private') {
      if (k === 'terbit') { r.dR = 120; r.dT = -12; r.ok = 'bad'; r.c = 'fake'; } else { r.dT = 2; r.ok = 'good'; }
    } else { // fake
      if (k === 'terbit') { r.dR = 250; r.dT = -15; r.ok = 'bad'; r.c = 'fake'; r.fix = true; r.strike = !!def.strike; }
      else { r.dT = chk ? 3 : 1; r.ok = 'good'; }
    }
    if (r.dR > 0) r.dR = Math.round(r.dR * (0.5 + G.trust / 100));   // trust 0 → half the readers, 100 → 1.5×
    if (r.ok === 'good' && !chk && r.dT > 0) r.note = s('guessNote');
    return r;
  }
  function updateEndBtn() {
    const el = $('#endbtn'); if (!el || !D) return;
    const allDone = D.items.every(i => i.arrived && i.status);
    const state = allDone ? 'done' : idle() ? 'ff' : '';
    if (el.dataset.state === state && el.dataset.lang === lang) return;   // called every tick: only redraw on change, or clicks get lost
    el.dataset.state = state; el.dataset.lang = lang;
    el.innerHTML = allDone ? `<div class="alldone"><p>✅ ${s('allDone')}</p><button class="btn primary" data-act="endShift">🖨 ${s('endShift')}</button></div>`
      : idle() ? `<p class="ffnote">${s('ff')}</p>` : '';
  }

  /* ---------- end of shift → daily report ---------- */
  function endShift() {
    if (D.ended) return;
    D.ended = true; stopLoop(); closeModal(true);
    SFX.bell();
    const d = curDay(), last = G.di === G.days.length - 1;
    const rows = [];
    let dT = 0, dR = 0, strikesToday = 0;
    D.items.forEach(i => {
      let fx = i.fx;
      if (!i.status || (i.status === 'siasat' && last)) {
        fx = { dR: 0, dT: 0, ok: 'miss', note: '' };
        if (i.def.truth === 'true' && i.def.important) { fx = { dR: -40, dT: -4, ok: 'bad', note: s('missedNote') }; }
        if (i.def.big) G.flags.aina = G.flags.aina || 'rej';
        i.status = i.status || 'miss';
        if (i.def.flag && !G.flags[i.def.flag]) G.flags[i.def.flag] = 'miss';
      } else if (i.status === 'siasat') {
        G.carry.push(i);
      }
      if (fx.fix) G.pendingFix.push(i);
      if (fx.strike) {
        if (G.restu > 0) { G.restu--; fx.forgiven = true; }    // Puan Halimah quietly erases it
        else { G.strikes++; strikesToday++; }
      }
      dT += fx.dT; dR += (i.fx ? 0 : fx.dR);   // readers from stamps were already applied
      if (!i.fx) G.readers = Math.max(0, G.readers + fx.dR);
      rows.push({ i, fx });
      G.log.push({ day: d, id: i.id, truth: i.def.truth, trick: i.def.trick || '', stamp: i.status, head: i.headK || '', ok: fx.ok,
        tools: i.tools.slice(), secs: i.secs ?? '', hint: !!D.hintShown[i.id] });
      if (i.status !== 'siasat') G.results.push({ id: i.id, day: d, stamp: i.status, head: i.headK || null, ok: fx.ok, tools: i.tools.slice(), trick: i.def.trick || null, truth: i.def.truth, headText: i.headText || '', proof: !!i.proof,
        fake: i.def.truth === 'fake' && !i.proof });  // "fake" = a fake that went out as if true
    });
    // temptation consequences: obey → Viral Gila exposes the cover-up; defy → the office remembers
    const tc = [];
    rows.forEach(({ i, fx }) => {
      const def = i.def;
      if (i.status === 'tapis' && !def.big) {
        fx.dT -= 8; dT -= 8; G.readers = Math.max(0, G.readers - 150); fx.dR = -150;
        fx.note = tx(L('Viral Gila bocorkan: "HALAMAN SEKOLAH SOROK BERITA!" Pelajar rasa dibohongi.', 'Viral Gila leaked it: "SCHOOL PAGE HIDES THE NEWS!" Students feel lied to.'));
        tc.push(['vg', 'neutral', L(`Viral Gila: "HALAMAN SEKOLAH SOROK BERITA '${def.title.bm}'!" Pelajar rasa dibohongi oleh halaman awak.`, `Viral Gila: "SCHOOL PAGE HID THE '${def.title.en}' STORY!" Students feel your page lied to them.`), 'bad']);
      }
      if (def.deal === 'admin' && i.status === 'patuh')
        tc.push(['halimah', 'happy', L('Puan Halimah: "Terima kasih atas kerjasama awak. Kalau awak dalam masalah dengan Cikgu Rosnah, saya boleh tolong."', 'Puan Halimah: "Thank you for cooperating. If you ever get in trouble with Cikgu Rosnah, I can help."'), 'good']);
      if (def.deal === 'admin' && i.status === 'bantah') {
        const tgt = rows.find(r => r.i.id === def.target);
        tc.push(['halimah', 'angry', L('Puan Halimah: "Saya minta satu perkara sahaja. Saya tidak akan lupa."', 'Puan Halimah: "I asked you for one thing. I won\'t forget this."'), 'bad']);
        if (tgt && tgt.i.status === 'terbit' && tgt.i.headK === 'acc') {
          dT += 4; tgt.fx.dT += 4;
          tc.push(['rosnah', 'happy', L('Cikgu Rosnah: "Berita itu benar, tepat dan penting untuk pelajar. Saya akan sokong awak di bilik guru."', 'Cikgu Rosnah: "That story was true, accurate and important to students. I\'ll back you in the staff room."'), 'good']);
        }
      }
      if (fx.forgiven) tc.push(['halimah', 'smirk', L('Puan Halimah: "Saya dah padam amaran Cikgu Rosnah untuk awak. Ingat, awak berhutang dengan saya."', 'Puan Halimah: "I\'ve erased Cikgu Rosnah\'s strike for you. Remember, you owe me."'), '']);
    });
    if (G.days[G.di + 1] === 4) {
      if (G.anger >= 2) { G.earlyClose = true; tc.push(['halimah', 'angry', L('Puan Halimah: "Mulai esok, bilik berita ditutup pukul 4 petang. Satu jam lebih awal."', 'Puan Halimah: "From tomorrow, the newsroom closes at 4pm. One hour early."'), 'bad']); }
      if (G.vgDeals >= 2) { G.flags.vgPartner = true; tc.push(['daniel', 'smirk', L('Mesej baharu daripada Admin Viral Gila… dengan gambar profil sebenar: "Kita satu pasukan sekarang. Esok, siar tangkap layar Aina, dan kita jadi nombor satu bersama. — Daniel, T5"', 'A new message from the Viral Gila admin… with a real profile picture: "We\'re a team now. Tomorrow, post the Aina screenshot and we\'ll be number one together. — Daniel, Form 5"'), '']); }
    }
    G.trust = Math.max(0, Math.min(100, G.trust + dT));
    G.vg += 200;
    // story flags for tomorrow
    const F = G.flags, mc = G.morningCards = [];
    const add = (who, mood, t, cls) => mc.push({ who, mood, t, cls });
    if (d === 0) { if (F.hoax === 'pub') add('makcik', 'angry', L('Kantin berhenti jual minuman sejuk. Mak Cik Kiah rugi jualan, dan dia salahkan halaman awak.', 'The canteen stopped selling cold drinks. Mak Cik Kiah lost sales, and she blames your page.'), 'bad');
      else if (F.hoax === 'rej') add('farah', 'happy', L('Nota Kak Farah: "Naluri yang baik. Kekalkan."', 'Kak Farah\'s note: "Good instinct. Keep it."'), 'good'); }
    if (d === 1) { if (F.scam === 'pub') { F.haziqQuiet = true; add('haziq', 'sad', L('Sepupu Haziq masuk "giveaway" itu dan hilang RM200. Haziq tidak akan hantar tip lagi minggu ini.', 'Haziq\'s cousin entered the "giveaway" and lost RM200. Haziq won\'t send any more tips this week.'), 'bad'); }
      else if (F.scam === 'rej') { F.haziqBonus = true; add('haziq', 'happy', L('Haziq: "Terima kasih! Sepupu saya hampir tertipu. Hari ni saya bawa scoop!"', 'Haziq: "Thank you! My cousin almost got scammed. I\'ve got a scoop for you today!"'), 'good'); } }
    if (d === 2) { if (F.tiger === 'pub') add('rosnah', 'angry', L('Kelas PJ dibatalkan dan perhimpunan tergempar diadakan kerana "harimau". Ibu bapa panik.', 'PE was cancelled and an emergency assembly called over the "tiger". Parents panicked.'), 'bad');
      else if (F.tiger === 'rej') add('meiling', 'happy', L('Mei Ling: "Macam mana awak tahu harimau tu AI? Ajar saya cari asal gambar!"', 'Mei Ling: "How did you know the tiger was AI? Teach me to find where photos come from!"'), 'good'); }
    if (d === 3) { if (F.exam === 'pub') add('rosnah', 'angry', L('Ramai pelajar tidak ulang kaji kerana "peperiksaan ditangguh" dan gagal kuiz pagi ini.', 'Many students skipped revision for the "postponed" exam and failed this morning\'s quiz.'), 'bad');
      else if (F.exam === 'rej') { F.rosnahScoop = true; add('rosnah', 'happy', L('Cikgu Rosnah: "Bagus, awak tak terpedaya. Saya akan beri awak satu scoop awal hari ini."', 'Cikgu Rosnah: "Good, you weren\'t fooled. I\'ll give you an early scoop today."'), 'good'); } }
    for (let n = G.strikes - strikesToday + 1; n <= G.strikes; n++) add('rosnah', 'angry', L(UI.strikeCard.bm.replace('{n}', n), UI.strikeCard.en.replace('{n}', n)), 'bad');
    tc.forEach(c => add(...c));
    G.lastReport = [rows, dT, last];
    saveLocal();
    showReport(rows, dT, last);
  }

  function showReport(rows, dT, last) {
    const d = curDay();
    const truthChip = t => `<span class="chip t-${t}">${s('T_' + t)}</span>`;
    app.className = 'scr-report';
    app.innerHTML = `<section class="report paper">
      <header><small>${s('report')}</small><h2>${tx(DAYS[d].name)}</h2>${langToggle()}</header>
      <div class="rep-rows">${rows.map(({ i, fx }) => `
        <div class="rep ${fx.ok}">
          <span class="rep-pic">${ART.portrait(i.def.from)}</span>
          <div class="rep-main"><b>${esc(tx(i.def.title))}</b>
            <div class="rep-chips"><span class="chip">${s('you')}: <span class="mini-stamp ${i.status}">${i.status === 'miss' ? s('missed') : s(i.status)}</span></span>${truthChip(i.def.truth)}
              ${i.headText ? `<span class="chip head-chip">“${esc(i.headText)}”</span>` : ''}</div>
            ${i.status === 'siasat' && !last ? '' : `<p>${esc(tx(i.def.lesson))} ${fx.note ? '<em>' + esc(fx.note) + '</em>' : ''}</p>`}
            <small class="muted">${i.tools.length} ${s('toolsUsed')} ${i.tools.map(t => TOOLS[t].icon).join(' ')}</small></div>
          <div class="rep-fx">${fx.dT ? `<span class="${fx.dT > 0 ? 'pos' : 'neg'}">🤝 ${sign(fx.dT)}</span>` : ''}${fx.dR ? `<span class="${fx.dR > 0 ? 'pos' : 'neg'}">👥 ${sign(fx.dR)}</span>` : ''}
            ${fx.strike ? (fx.forgiven ? '<span class="muted"><s>✖</s> H.</span>' : '<span class="neg">✖</span>') : ''}${fx.fix ? `<span class="neg">${s('correction')}</span>` : ''}</div>
        </div>`).join('')}</div>
      ${G.trust < 35 ? `<p class="lowtrust">⚠️ ${s('lowTrust')}</p>` : ''}
      <div class="survey">${(() => { const sv = G.survey[d] || {}; const btn = (act, v, label) => `<button class="btn chip ${sv[act === 'rate' ? 'feel' : 'pace'] === v ? 'on' : ''}" data-act="${act}" data-v="${v}">${label}</button>`;
        return `<div><span>${s('rateQ')}</span>${btn('rate', 'fun', '😀')}${btn('rate', 'ok', '😐')}${btn('rate', 'boring', '😴')}${btn('rate', 'confusing', '🤔')}</div>
          <div><span>${s('paceQ')}</span>${btn('pace', 'fast', s('paceFast'))}${btn('pace', 'ok', s('paceOk'))}${btn('pace', 'slow', s('paceSlow'))}</div>`; })()}</div>
      <footer><div class="rep-tot">${s('totals')}: <b class="${dT >= 0 ? 'pos' : 'neg'}">🤝 ${sign(dT)}</b> · 👥 ${fmtN(G.readers)} · ⚡ ${fmtN(G.vg)} · 🗂 ${G.clues.length}/5</div>
        <button class="btn big primary" data-act="afterReport">${d === 3 && !last ? s('nightCont') : s('next')} →</button></footer>
    </section>`;
  }
  function afterReport() {
    const d = curDay(), last = G.di === G.days.length - 1;
    if (last) return finishWeek();
    if (G.days[G.di + 1] === 4 && !G.sawTeaser) { G.sawTeaser = true; G.vg += 900; return showTeaser(); }
    G.di++; goMorning();
  }
  function showTeaser() {
    const f1 = ITEMS.find(x => x.id === 'f1');
    app.className = 'scr-night';
    app.innerHTML = `<section class="night">
      <p class="night-time">23:48 · ${tx(L('Khamis malam', 'Thursday night'))}</p>
      <div class="doc phone night-phone"><div class="phone-h">${ART.portrait('tipster')}<b>${tx(CHAR_LABEL.tipster)}</b></div>
        <div class="chat"><div class="bubble in"><p>${tx(L('Tengok apa Aina cakap pasal Cikgu Rosnah 😱 Viral Gila dah siar. Awak?', 'Look what Aina said about Cikgu Rosnah 😱 Viral Gila already posted it. You?'))}</p></div>
        <div class="bubble in shotb">${renderShot(f1.shot, false)}</div></div></div>
      <div class="night-vg">${ART.portrait('vg')}<p>⚡ <b>Viral Gila</b>: ${tx(L('"AINA KANTOI!!! 🔥🔥" · 2,300 kongsi', '"AINA EXPOSED!!! 🔥🔥" · 2,300 shares'))}</p></div>
      <div class="night-aina">${ART.portrait('aina', 'sad')}<p class="hand">${tx(L('Esok awak ada sampai 5 petang untuk cari kebenaran.', 'Tomorrow you have until 5pm to find the truth.'))}</p></div>
      <button class="btn big primary" data-act="nextDay">${tx(DAYS[4].name)} →</button></section>`;
  }

  /* =====================================================================
     ENDINGS, FRONT PAGE, DESK REPORT
     ===================================================================== */
  function finishWeek() {
    const a = G.flags.aina;
    let e = 'belajar';
    if (a === 'pub') e = G.flags.vgPartner ? 'rajaklik' : 'gantung';   // took Daniel's deals → he keeps you
    else if (a === 'silenced') e = 'jurucakap';                         // obeyed the office about Aina
    else if (a === 'proofAcc') e = G.clues.length >= 3 ? 'wartawan' : 'terbaik';
    endGame(e);
  }
  function endGame(e) {
    G.ending = e;
    if (e === 'terbaik' || e === 'wartawan') { G.readers += 1500; G.vg = e === 'wartawan' ? 0 : Math.max(0, Math.min(G.vg - 2500, G.readers - 300)); }
    if (e === 'rajaklik') { G.readers += G.vg; G.vg = 0; }              // the two pages merge
    if (e === 'jurucakap') { G.readers = Math.round(G.readers * .6); G.vg += 1500; }
    saveResults(); saveLocal();
    SFX[e === 'gantung' ? 'bad' : 'clue']();
    showEnding();
  }
  const ENDINGS = {
    gantung: { title: L('Halaman Digantung', 'Page Suspended'), cls: 'bad', who: 'rosnah', mood: 'angry' },
    belajar: { title: L('Masih Belajar', 'Still Learning'), cls: 'mid', who: 'farah', mood: 'neutral' },
    terbaik: { title: L('Editor Terbaik', 'Best Editor'), cls: 'good', who: 'rosnah', mood: 'happy' },
    wartawan: { title: L('Wartawan Sebenar', 'True Reporter'), cls: 'secret', who: 'aina', mood: 'happy' },
    rajaklik: { title: L('Raja Klik', 'Click King'), cls: 'vgend', who: 'daniel', mood: 'smirk' },
    jurucakap: { title: L('Jurucakap Sekolah', 'School Mouthpiece'), cls: 'mid', who: 'halimah', mood: 'happy' },
  };
  function endingText(e) {
    const a = G.flags.aina;
    if (e === 'rajaklik') return L('Awak siarkan tangkap layar Aina bersama Viral Gila. Esoknya, dua halaman itu bergabung, dan awak jadi halaman paling ramai dibaca dalam sejarah sekolah. Daniel tepuk bahu awak: "Kan senang?" Minggu berikutnya, amaran ribut sebenar disiarkan. Tiada siapa percaya. Aina tidak lagi datang ke kelab lukisan.',
      'You posted the Aina screenshot together with Viral Gila. The next day the two pages merged, and you became the most-read page in school history. Daniel pats your shoulder: "Easy, right?" The week after, a real storm warning goes out. Nobody believes it. Aina doesn\'t come back to art club.');
    if (e === 'jurucakap') return L('Awak ikut arahan dan tidak menyiarkan apa-apa tentang Aina. Puan Halimah memuji halaman awak di perhimpunan: "kemas, positif, selamat". Tapi pelajar kini baca Viral Gila untuk "berita sebenar". Fitnah tentang Aina tidak pernah dibetulkan secara terbuka, dan Aina tahu halaman awak memilih untuk diam.',
      'You followed orders and published nothing about Aina. Puan Halimah praises your page at assembly: "tidy, positive, safe". But students now read Viral Gila for "the real news". The lie about Aina was never publicly corrected, and Aina knows your page chose to stay silent.');
    if (e === 'gantung') return a === 'pub'
      ? L('Halaman awak menjadi halaman paling ramai dibaca… selama sehari. Kemudian Cikgu Rosnah melihat mesej asal Aina, dan menggantung halaman berita. Viral Gila kini satu-satunya sumber berita di sekolah. Aina berhenti datang ke kelab lukisan. Mesej daripadanya: "Saya cuba beritahu awak."',
          'Your page became the most-read page in school… for one day. Then Cikgu Rosnah saw Aina\'s original message and suspended the news page. Viral Gila is now the only news source in school. Aina stops coming to art club. A text from her: "I tried to tell you."')
      : L('Tiga amaran. Cikgu Rosnah menggantung halaman berita sebelum cerita besar Jumaat tiba. Tanpa halaman awak, tangkap layar Aina tersebar tanpa sesiapa menyemaknya. Viral Gila kini satu-satunya sumber berita di sekolah.',
          'Three strikes. Cikgu Rosnah suspends the news page before Friday\'s big story arrives. Without your page, the Aina screenshot spreads with nobody checking it. Viral Gila is now the only news source in school.');
    if (e === 'belajar') return a === 'proofOther'
      ? L('Awak buktikan tangkap layar itu disunting, tapi tajuk awak lebih sensasi daripada tepat. Ramai fikir ia cuma drama antara dua halaman. Halaman awak terselamat, tapi kekal kecil. Tajuk yang jujur juga penting.',
          'You proved the screenshot was edited, but your headline chased drama instead of facts. Many think it\'s just a fight between two pages. Your page survives, but stays small. Honest headlines matter too.')
      : L('Awak tidak siarkan tangkap layar itu, tapi tidak dapat buktikan ia palsu. Halaman awak terselamat, tetapi kekal kecil. Khabar angin tentang Aina pudar perlahan-lahan; sesetengah rakan sekelas masih percaya.',
          'You didn\'t publish the screenshot, but you couldn\'t prove it was fake. Your page survives but stays small. The rumour about Aina fades slowly; some classmates still believe it.');
    if (e === 'terbaik') return L('Awak buktikan tangkap layar itu disunting dan siarkan kebenaran dengan tajuk yang tepat. Nama Aina dibersihkan dalam perhimpunan. Buat pertama kali, pembaca awak melepasi Viral Gila. Cikgu Rosnah melantik awak editor untuk penggal depan.',
      'You proved the screenshot was edited and published the truth with an accurate headline. Aina\'s name is cleared at assembly. For the first time, your readers pass Viral Gila. Cikgu Rosnah makes you editor for next term.');
    return L('Awak bersihkan nama Aina, DAN dengan bukti dari Fail Viral Gila awak dedahkan siapa di sebaliknya: Daniel, Tingkatan 5, bekas wartawan yang dibuang Kak Farah kerana mereka petikan. Dia minta maaf di depan kelab dan Viral Gila ditutup. Kemudian Aina datang ke meja awak: dialah pemberi maklumat yang menghantar scoop sebenar, kerana dia cuba dedahkan Daniel. Dia menyertai halaman awak sebagai wartawan.',
      'You cleared Aina\'s name, AND with the evidence in your Viral Gila File you exposed who was behind it: Daniel, Form 5, a former reporter Kak Farah dropped for making up quotes. He apologises in front of the club and Viral Gila shuts down. Then Aina comes to your desk: she was the tipster sending the real scoops, because she\'d been trying to expose Daniel. She joins your page as a reporter.');
  }
  function epilogue(e) {
    const F = G.flags, c = [];
    const add = (who, mood, t) => c.push(storyCard(who, mood, tx(t)));
    if (F.hoax === 'pub') add('makcik', 'sad', L('Mak Cik Kiah masih tidak percaya halaman awak.', 'Mak Cik Kiah still doesn\'t trust your page.'));
    else if (F.hoax === 'rej') add('makcik', 'happy', L('Mak Cik Kiah kini tampal semakan fakta kesihatan halaman awak di gerainya.', 'Mak Cik Kiah now pins your page\'s health checks on her stall.'));
    if (F.scam === 'pub') add('haziq', 'sad', L('Haziq tidak pernah hantar tip lagi.', 'Haziq never sent another tip.'));
    else if (F.scam === 'rej') add('haziq', 'happy', L('Haziq kini tanya sumber dahulu sebelum hantar tip. Kadang-kadang.', 'Haziq now asks a source before sending tips. Sometimes.'));
    if (F.tiger === 'pub') add('meiling', 'sad', L('Mei Ling masih tertanya-tanya kenapa awak siar harimau itu.', 'Mei Ling still wonders why you published the tiger.'));
    else if (F.tiger === 'rej') add('meiling', 'happy', L('Mei Ling kini ajar carian imej terbalik kepada ahli kelab baharu.', 'Mei Ling now teaches reverse image search to new club members.'));
    if (e === 'gantung' && F.aina === 'pub') add('aina', 'sad', L('Aina berhenti melukis untuk seketika.', 'Aina stopped drawing for a while.'));
    else if (e === 'terbaik' || e === 'wartawan') add('aina', 'happy', L('Aina kembali ke kelab lukisan dan melukis kartun untuk halaman awak.', 'Aina is back at art club, drawing cartoons for your page.'));
    else if (G.days.includes(4)) add('aina', 'neutral', L('Aina masih senyap di kelas. Sesetengah orang masih berbisik.', 'Aina is still quiet in class. Some people still whisper.'));
    const obeyed = ['a1', 'a2', 'a3'].filter(k => F['memo_' + k] === 'obey').length, defied = ['a1', 'a2', 'a3'].filter(k => F['memo_' + k] === 'defy').length;
    if (obeyed && obeyed >= defied) add('halimah', 'happy', L('Puan Halimah mahu awak kekal editor: halaman yang "tidak menimbulkan masalah". Tandas Blok B masih rosak.', 'Puan Halimah wants you to stay editor: a page that "causes no problems". The Block B toilets are still broken.'));
    else if (defied) add('halimah', 'angry', L('Puan Halimah masih tidak bertegur dengan awak. Tapi tandas Blok B dibaiki seminggu selepas berita awak.', 'Puan Halimah still won\'t speak to you. But the Block B toilets were fixed a week after your story.'));
    if (e === 'rajaklik') add('daniel', 'happy', L('Daniel kini "rakan kongsi" awak. Setiap malam dia hantar idea berita baharu. Tiada satu pun yang benar.', 'Daniel is now your "partner". Every night he sends new story ideas. Not one of them is true.'));
    else if (G.vgDeals) add('vg', 'neutral', L(`Viral Gila masih simpan tangkap layar ${G.vgDeals} perjanjian awak dengan mereka…`, `Viral Gila still has screenshots of your ${G.vgDeals} deal(s) with them…`));
    if (e === 'wartawan') add('daniel', 'sad', L('Daniel minta maaf, dan mula belajar menulis berita dengan sumber sebenar.', 'Daniel apologised, and is learning to write news with real sources.'));
    else if (e !== 'rajaklik') add('daniel', 'smirk', L('Seseorang di Tingkatan 5 masih mengemas kini Viral Gila setiap malam…', 'Someone in Form 5 still updates Viral Gila every night…'));
    return c.join('');
  }
  function showEnding() {
    stopLoop();
    const e = G.ending, E = ENDINGS[e];
    app.className = 'scr-ending';
    app.innerHTML = `<section class="ending ${E.cls}">
      <div class="end-top">${langToggle()}</div>
      <div class="end-card paper">
        <div class="end-stamp">${tx(E.title)}</div>
        <div class="end-pic">${ART.portrait(E.who, E.mood)}${e === 'wartawan' ? ART.portrait('daniel', 'sad') : ''}</div>
        <p class="end-text">${esc(tx(endingText(e)))}</p>
        ${e === 'wartawan' ? `<p class="reveal">🕵️ ${s('whoTip')} <b>Aina</b> (${tx(L('scoop sebenar', 'real scoops'))}) + <b>Daniel</b> (${tx(L('berita palsu', 'fakes'))}).</p>` : ''}
        <div class="end-stats">${meterMini()}<span>🗂 ${G.clues.length}/5</span></div>
        ${G.clues.length ? `<div class="end-clues"><h4>🗂 ${s('clueFile')}</h4>${G.clues.map(k => `<p>📎 ${esc(tx(CLUES[k]))}</p>`).join('')}</div>` : ''}
      </div>
      <h3 class="epi-h">${s('epilogue')}</h3><div class="epi">${epilogue(e)}</div>
      <div class="end-btns"><button class="btn big primary" data-act="front">🗞 ${s('frontPage')}</button>
        <button class="btn big" data-act="deskReport">📋 ${s('deskReport')}</button>
        <button class="btn big ghost" data-act="title">↺ ${s('again')}</button></div>
    </section>`;
  }
  function showFront() {
    app.className = 'scr-front';
    const pub = G.results.filter(r => r.stamp === 'terbit' || r.stamp === 'terima');
    const spiked = G.results.filter(r => r.stamp === 'tapis');
    const dayName = d => tx(DAYS[d].name);
    const lead = pub.find(r => r.id === 'f1') || pub.find(r => r.truth === 'true') || pub[0];
    const rest = pub.filter(r => r !== lead);
    const story = (r, big) => {
      const def = ITEMS.find(x => x.id === r.id);
      const body = tx(r.proof && def.proofBody ? def.proofBody : def.body);
      return `<article class="fp-story ${big ? 'lead' : ''} ${r.fake ? 'wrong' : ''}">
        ${def.img && big ? `<div class="fp-img">${ART.photo(def.img)}</div>` : ''}
        <small>${dayName(r.day)}${r.head === 'click' ? ' · clickbait' : r.head === 'mis' ? ' · ' + tx(L('mengelirukan', 'misleading')) : ''}</small>
        <h3>${esc(r.headText)}</h3>
        ${big ? `<p>${esc(body.length > 320 ? body.slice(0, 320) + '…' : body)}</p>` : ''}
        ${def.img && !big ? `<div class="fp-thumb">${ART.photo(def.img)}</div>` : ''}
        ${r.fake ? `<span class="fp-fix">${s('correction')}</span>` : ''}
      </article>`;
    };
    app.innerHTML = `<section class="front-wrap">
      <div class="no-print fp-bar"><button class="btn" data-act="backEnd">← ${s('back')}</button><button class="btn primary" data-act="print">🖨 ${s('print')}</button>${langToggle()}</div>
      <div class="frontpage">
        <header class="fp-mast"><small>${tx(L('Edisi Jumaat · Percuma', 'Friday edition · Free'))}</small><h1>Suara Seri Bayu</h1>
          <div class="fp-line"><span>👥 ${fmtN(G.readers)} ${s('readers')}</span><span>🤝 ${s('trust')} ${Math.round(G.trust)}/100</span><span>${tx(ENDINGS[G.ending].title)}</span></div></header>
        ${lead ? story(lead, true) : `<p class="fp-empty">${s('noPub')}</p>`}
        <div class="fp-grid">${rest.map(r => story(r, false)).join('')}
          ${spiked.map(r => `<article class="fp-story redacted"><small>${dayName(r.day)}</small><h3><span>████████ ██████</span><span>██████ ███</span></h3><em>${s('redacted')}</em></article>`).join('')}</div>
        <footer class="fp-foot">${s('edBy')} · ${s('habit')}</footer>
      </div></section>`;
  }
  function showDeskReport() {
    app.className = 'scr-front';
    const rows = Object.keys(TRICKS).map(k => {
      const rs = G.results.filter(r => r.trick === k && r.truth === 'fake');
      return `<tr><td><b>${tx(TRICKS[k].name)}</b></td><td>${rs.map(r => `<span class="mini-stamp ${r.stamp}">${r.stamp === 'miss' ? s('missed') : s(r.stamp)}</span> ${r.ok === 'good' ? '✅' : r.ok === 'bad' ? '❌' : '➖'}`).join('<br>') || '—'}</td><td>${esc(tx(TRICKS[k].tip))}</td></tr>`;
    }).join('');
    const tr = G.results.filter(r => r.truth === 'true');
    const trueRow = `<tr><td><b>${s('trueNews')}</b></td><td>${tr.filter(r => r.ok === 'good').length}/${tr.length} ✅</td><td>${s('trueTip')}</td></tr>`;
    const deals = G.results.filter(r => r.truth === 'memo' || (r.id && r.id[0] === 'v' && /^v\d$/.test(r.id)));
    const trueRowP = deals.length ? `<tr><td><b>${s('pressure')}</b></td><td>${deals.map(r => `<span class="mini-stamp ${r.stamp}">${r.stamp === 'miss' ? s('missed') : s(r.stamp)}</span>`).join(' ')}</td><td>${s('pressureTip')}</td></tr>` : '';
    const toolsUsed = G.results.reduce((n, r) => n + r.tools.length, 0);
    app.innerHTML = `<section class="front-wrap">
      <div class="no-print fp-bar"><button class="btn" data-act="backEnd">← ${s('back')}</button><button class="btn primary" data-act="print">🖨 ${s('print')}</button>${langToggle()}</div>
      <div class="deskrep paper"><h2>📋 ${s('deskReport')}</h2>
        <table><thead><tr><th>${s('trickCol')}</th><th>${s('you')}</th><th>${s('tipCol')}</th></tr></thead><tbody>${rows}${trueRow}${trueRowP}</tbody></table>
        <p class="muted">${toolsUsed} ${s('toolsUsed')} · 🗂 ${G.clues.length}/5 · 🤝 ${Math.round(G.trust)}</p>
        <p class="habit">${s('habit')}</p>
        <h4>${s('replay')}</h4><div class="day-pick">${G.days.map(i => `<button class="btn chip" data-act="startDay" data-d="${i}">${tx(DAYS[i].name)}</button>`).join('')}</div>
      </div></section>`;
  }

  /* ---------- optional anonymous save (Supabase); never blocks the game ---------- */
  function saveResults() {
    if (!CONFIG.SUPABASE_URL || !CONFIG.SUPABASE_KEY) return;
    const body = { class_code: G.classCode || null, mode: G.primary ? 'primary' : 'full', ending: G.ending, trust: Math.round(G.trust), readers: Math.round(G.readers),
      strikes: G.strikes, clues: G.clues.length, stamps: G.results.map(r => ({ id: r.id, stamp: r.stamp, head: r.head, ok: r.ok, tools: r.tools })) };
    try {
      fetch(CONFIG.SUPABASE_URL + '/rest/v1/results', { method: 'POST', headers: { apikey: CONFIG.SUPABASE_KEY, Authorization: 'Bearer ' + CONFIG.SUPABASE_KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify(body) }).catch(() => {});
    } catch (e) {}
  }

  /* ---------- modal & toasts ---------- */
  function showModal(html, closable = true) {
    if (D) D.modal = true;
    let m = $('#modal');
    if (!m) { m = document.createElement('div'); m.id = 'modal'; document.body.appendChild(m); }
    m.className = 'modal-bg'; m.innerHTML = `<div class="modal paper">${html}</div>`;
    m.dataset.closable = closable ? '1' : '0';
  }
  function closeModal(force) {
    const m = $('#modal'); if (m) m.remove();
    if (D) { D.modal = false; D.last = performance.now(); }
    if (force && D && !D.ended) { /* nothing */ }
  }
  function toast(html, cls = '', ms = 4200) {
    const t = $('#toasts'); if (!t) return;
    const el = document.createElement('div'); el.className = 'toast ' + cls; el.innerHTML = html;
    t.appendChild(el); setTimeout(() => el.classList.add('out'), ms); setTimeout(() => el.remove(), ms + 400);
    if (cls === 'vg') { const tk = $('#vgtick'); if (tk) tk.innerHTML = el.textContent; }
  }
  function flashCost(min) {
    const c = $('#costpop'); if (!c) return;
    c.textContent = `−${min} min`; c.classList.remove('go'); void c.offsetWidth; c.classList.add('go');
  }

  /* ---------- input ---------- */
  document.addEventListener('click', e => {
    SFX.unlock();
    const b = e.target.closest('[data-act]');
    if (!b) { if (e.target.id === 'modal' && e.target.dataset.closable === '1' && !$('.zoom') && !$('.compare')) closeModal(); return; }
    const a = b.dataset.act;
    switch (a) {
      case 'start': newGame({ ...titleOpts(), primary: $('#primary')?.checked }); goMorning(); break;
      case 'startDay': {
        const d = +b.dataset.d, prim = $('#primary') ? $('#primary').checked : (G && G.primary);
        newGame({ ...titleOpts(), primary: prim && [0, 2, 4].includes(d), startDay: d });
        goMorning(); break; }
      case 'lang': lang = lang === 'bm' ? 'en' : 'bm'; try { localStorage.setItem('mb-lang', lang); } catch (er) {} rerender(); break;
      case 'mute': SFX.toggle(); b.textContent = SFX.muted ? '🔇' : '🔊'; break;
      case 'shift': startShift(); break;
      case 'sel': D.sel = b.dataset.id; SFX.paper(); renderInbox(); renderViewer(); renderTools(); if (window.innerWidth < 900) $('#viewer').scrollIntoView({ behavior: 'smooth' }); break;
      case 'tool': useTool(b.dataset.t); break;
      case 'stamp': stamp(b.dataset.k); break;
      case 'deal': doDeal(sel(), b.dataset.v === 'yes'); break;
      case 'head': doStamp(sel(), 'terbit', b.dataset.k, b.dataset.p === '1'); break;
      case 'close': closeModal(); break;
      case 'hint': D.hintShown[D.sel] = true; renderViewer(); break;
      case 'zoomDone': zoomDone(); break;
      case 'tok': tapToken(b); break;
      case 'cmpDone': cmpDone(); break;
      case 'pause': D.paused = true; showModal(`<div class="pause"><h2>⏸ ${s('paused')}</h2><button class="btn big primary" data-act="resume">${s('resume')}</button></div>`, false); break;
      case 'resume': D.paused = false; closeModal(); break;
      case 'endShift': endShift(); break;
      case 'afterReport': afterReport(); break;
      case 'nextDay': G.di++; goMorning(); break;
      case 'ending': endGame(b.dataset.e); break;
      case 'front': showFront(); break;
      case 'deskReport': showDeskReport(); break;
      case 'backEnd': showEnding(); break;
      case 'print': window.print(); break;
      case 'title': showTitle(); break;
      case 'exportData': exportCSV(); break;
      case 'clearData': if (confirm(s('confirmClear'))) { try { localStorage.removeItem('mb-playtest'); } catch (er) {} showTitle(); } break;
      case 'tutOk': G.tutDone = true; D.paused = false; closeModal(); app.classList.add('coach'); break;
      case 'rate': case 'pace': {
        const d = curDay(); G.survey[d] = G.survey[d] || {}; G.survey[d][a === 'rate' ? 'feel' : 'pace'] = b.dataset.v;
        b.parentNode.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); saveLocal(); break; }
    }
  });
  document.addEventListener('keydown', e => {
    if (!D || D.ended || !$('.desk') || $('#modal')) return;
    if (e.key === '1') stamp('terbit'); if (e.key === '2') stamp('tolak'); if (e.key === '3') stamp('siasat');
  });
  function rerender() {
    const c = app.className;
    if (c === 'scr-title') showTitle();
    else if (c === 'scr-brief') showMorning();
    else if (c.startsWith('scr-desk')) {
      if ($('#modal')) closeModal();
      renderDesk();
      if (D.paused && !G.tutDone && G.di === 0) showTutorial();          // keep the walkthrough, in the new language
      else if (D.paused) showModal(`<div class="pause"><h2>⏸ ${s('paused')}</h2><button class="btn big primary" data-act="resume">${s('resume')}</button></div>`, false);
    }
    else if (c === 'scr-ending') showEnding();
    else if (c === 'scr-front') ($('.frontpage') ? showFront : showDeskReport)();
    else if (c === 'scr-night') showTeaser();
    else if (c === 'scr-report') showReport(...G.lastReport);
  }

  showTitle();
})();
