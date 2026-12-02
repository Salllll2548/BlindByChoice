const KEYWORDS = [
  'พิสูจน์ว่าพระเจ้ามีอยู่จริง',
  'จะไม่มีความยุติธรรมถ้าไม่มีโลกหลังความตาย',
  'ทำไมถึงเชื่อว่าอัลลอฮ์คือพระเจ้าองค์เดียว',
  'ไม่มีความเป็นเท็จแม้แต่น้อยในอัลกุรอ่าน',
  'มูฮัมหมัดคือผู้เผยแพร่ทางนำจากพระเจ้ามายังมนุษย์'
];

// หน้า 3: ข้อมูล mock up  (A, B, C = ถูก / D, E, F = ผิด)  ok:true = คำตอบที่ถูก
const DND = [
  {
    q: 'พิสูจน์อย่างไรว่าพระเจ้ามีอยู่จริง',
    options: [{ t: 'จักรวาลนี้หรือแม้กระทั่งตัวเรามีระบบซับซ้อนเกินกว่าจะบอกว่าอยู่ดีๆมันก็เกิดขึ้นมา ดังนั้นต้องมีผู้เริ่มต้นที่สร้างขึ้นมา', ok: true }, { t: 'สรรพสิ่งเกิดจากความว่างเปล่าจากการสุ่ม แล้วค่อยๆวิวัฒนาการ', ok: false }]
  },
  { q: 'ใครกันที่จะมาตัดสินได้ว่าอะไรคือความยุติธรรม', options: [{ t: 'คนชั่วแค่ตายแล้วสลายไป ไม่ต้องรับผลการกระทำของตัวเอง', ok: false }, { t: 'พระเจ้าผู้ที่สร้างเรามาเท่านั้นที่จะให้ความยุติธรรมแก่เราได้', ok: true }] },
  { q: 'ทำไมถึงเชื่อว่าอัลลอฮ์คือพระเจ้าองค์เดียว', options: [{ t: 'เมื่อพิจารณาระบบระเบียบของจักรวาลแล้ว หากมีพระเจ้าหลายองค์ก็จะแข่งกันแย่งอำนาจแน่นอน', ok: true }, { t: 'มีหลายองค์', ok: false }] },
  { q: 'คัมภีร์อัลกุรอ่านที่อิสลามเชื่อกันถูกต้องจริงๆรึเปล่า', options: [{ t: 'มีความเป็นเท็จอยู่ในนั้น', ok: false }, { t: 'จนปัจจุบันไม่มีใครสามารถขัดแย้งสิ่งที่มีอยู่ในอัลกุรอ่านได้เลย', ok: true }] },
  { q: 'ทำไมเราต้องปฎิบัติตามสิ่งที่นบีมูฮัมหมัด(ซ.ล.)บอก', options: [{ t: 'เพราะท่านคือมนุษย์ธรรมดาที่อัลลอฮ์เลือกมาให้เป็นแบบอย่างของมนุษยชาติ', ok: true }, { t: 'มนุษย์มีอิสระอยากทำอะไรก็ทำ', ok: false }] }
];

// หน้า 6: กลุ่มเนื้อหา (เมนู hamburger)
const LOREM = "Lorem Ipsum has been the industry's standard dummy text ever since 1966, when designers at Letraset and James Mosley, the librarian at St Bride Printing Library in London, took a 1914 Cicero translation";
const mkCards = (p) => [1, 2, 3].map(n => ({ title: `ข้อความในย่อหน้าของคุณ ${p}.${n}`, body: LOREM, ref: '...' }));
const INFO = [
  { name: 'พิสูจน์การมีอยู่จริงของพระเจ้า', cards: mkCards(1) },
  { name: 'คำถามจากต่างศาสนิก', cards: mkCards(2) },
  { name: 'จะทำอย่างไรเมื่อสนใจรับอิสลาม', cards: mkCards(3) }
];

/* =========================================================
   ตัวช่วย
   ========================================================= */
const app = document.getElementById('app');
const state = { page: 'home', kw: ['', '', '', '', ''], q: 0, picks: [], group: 0 };

// ตัดช่องว่าง วรรณยุกต์ ทัณฑฆาต เครื่องหมายวรรคตอน ก่อนเทียบคำตอบ
const norm = s => s.normalize('NFC').toLowerCase()
  .replace(/[\s\u200b.,!?"'“”()\-]/g, '').replace(/[\u0e48-\u0e4c]/g, '');
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function go(page) {
  state.page = page;
  window.scrollTo(0, 0);
  ({ home: pageHome, keywords: pageKeywords, dnd: pageDnd, result: pageResult, info: pageInfo })[page]();
}

/* ---------- การ์ดข้อมูล (ใช้ทั้งหน้า 1 และ 6) ---------- */
function cardsHTML(group) {
  return group.cards.map(c => `
    <article class="card">
      <div class="card-head">${esc(c.title)}</div>
      <div class="card-body">${esc(c.body)}</div>
      <button class="card-sum" aria-expanded="false">
        <span data-open="อ้างอิง: ${esc(c.ref)}" data-closed="${esc(c.body)}">${esc(c.body)}</span><i class="chev"></i>
      </button>
    </article>`).join('');
}
function bindCards(root) {
  root.querySelectorAll('.card-sum').forEach(btn => btn.addEventListener('click', () => {
    const card = btn.closest('.card'), span = btn.firstElementChild;
    const open = card.classList.toggle('open');
    btn.setAttribute('aria-expanded', open);
    span.textContent = open ? span.dataset.open : span.dataset.closed;
  }));
}

/* =========================================================
   หน้า 1 : ตั๋ว (bottom sheet) ทับหน้าข้อมูล
   ========================================================= */
function pageHome() {
  app.innerHTML = `
    <section class="screen plain"><div class="col"><div class="info-list">${cardsHTML(INFO[0])}</div></div></section>
    <div class="dim"></div>
    <div class="sheet" role="dialog" aria-label="ตั๋วเล่นเกม">
      <div class="sheet-top"><button class="btn" id="play">Play!</button></div>
      <p class="sheet-text">เดินชมบูธต่างๆ ภายในงาน<br>นำ keyword ในแต่ละบูธมาเติมให้ครบ จากนั้นจับคู่คำถามและคำตอบให้ถูกต้อง ตั้งใจเก็บเนื้อหากันนะ!</p>
    </div>`;
  document.getElementById('play').onclick = () => go('keywords');
}

/* =========================================================
   หน้า 2 : เติม keyword 5 บูธ
   ========================================================= */
function pageKeywords() {
  app.innerHTML = `
    <section class="screen scenic"><div class="col">
      <div class="kw-head">นำ keyword ในแต่ละบูธมาเติมให้ครบ</div>
      ${KEYWORDS.map((_, i) => `
        <div class="booth">
          <div class="tab">บูธที่ ${i + 1}</div>
          <textarea class="field" rows="1" data-i="${i}" placeholder="พิมพ์หัวข้อคำถามของบูธนั้น..." aria-label="บูธที่ ${i + 1}">${esc(state.kw[i])}</textarea>
        </div>`).join('')}
    </div></section>
    <div class="dock"><button class="btn" id="next" disabled>Next</button></div>`;

  const fields = [...app.querySelectorAll('.field')], next = document.getElementById('next');
  const check = () => {
    const results = fields.map(f => norm(f.value) === norm(KEYWORDS[f.dataset.i]));
    fields.forEach((f, i) => {
      f.classList.toggle('good', results[i]);
      f.classList.toggle('bad', !results[i] && f.dataset.touched === '1' && f.value.trim() !== '');
    });
    next.disabled = !results.every(Boolean);
  };
  fields.forEach(f => {
    const fit = () => { f.style.height = 'auto'; f.style.height = f.scrollHeight + 4 + 'px'; };
    f.addEventListener('input', () => { state.kw[f.dataset.i] = f.value; fit(); check(); });
    f.addEventListener('blur', () => { f.dataset.touched = '1'; check(); });
    fit();
  });
  check();
  next.onclick = () => { state.q = 0; state.picks = []; go('dnd'); };
}

/* =========================================================
   หน้า 3 : drag & drop (5 ข้อ)
   ========================================================= */
function pageDnd() {
  const q = DND[state.q], last = state.q === DND.length - 1;
  app.innerHTML = `
    <section class="screen scenic"><div class="col">
      <div class="pill">นำคำตอบที่ถูกต้องมาใส่ในช่องข้อความ</div>
      <div class="progress">ข้อ ${state.q + 1} / ${DND.length}</div>
      <div class="q-card">
        <p class="q-text">${esc(q.q)}</p>
        <div class="q-slotbox"><div class="slot" id="slot" aria-label="ช่องวางคำตอบ"></div></div>
      </div>
      <div class="opts" id="opts">
        ${q.options.map((o, i) => `<button class="opt" data-i="${i}">${esc(o.t)}</button>`).join('')}
      </div>
    </div></section>
    <div class="dock" id="dock"></div>`;

  const slot = document.getElementById('slot'), opts = [...document.querySelectorAll('.opt')];
  const dock = document.getElementById('dock');

  // วาง/เปลี่ยนคำตอบได้ไม่จำกัด  ปุ่ม Next/Finish จะโผล่เฉพาะตอนที่คำตอบในช่องถูกต้องเท่านั้น
  let timer;
  const place = (i) => {
    clearTimeout(timer);
    const o = q.options[i];
    slot.className = 'slot ' + (o.ok ? 'ok' : 'bad');
    slot.textContent = o.t;
    opts.forEach((b, k) => b.classList.toggle('used', k === i));
    state.picks[state.q] = o.ok;
    dock.innerHTML = '';
    if (o.ok) {
      dock.innerHTML = `<button class="btn" id="go">${last ? 'Finish' : 'Next'}</button>`;
      document.getElementById('go').onclick = () => {
        if (last) go('result'); else { state.q++; go('dnd'); }
      };
    } else {
      slot.classList.add('shake');
      timer = setTimeout(() => {          // เด้งคำตอบผิดออกจากช่อง
        slot.className = 'slot';
        slot.textContent = '';
        opts.forEach(b => b.classList.remove('used'));
        state.picks[state.q] = false;
      }, 700);
    }
  };

  opts.forEach(btn => enableDrag(btn, slot, () => place(+btn.dataset.i)));
}

// ลากด้วย pointer events (รองรับทั้งเมาส์และนิ้ว) / แตะเฉยๆ ก็วางให้
function enableDrag(el, slot, onDrop) {
  el.addEventListener('pointerdown', (e) => {
    if (el.disabled) return;
    e.preventDefault();
    const r = el.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top;
    const ghost = document.createElement('div');
    ghost.className = 'ghost'; ghost.textContent = el.textContent; ghost.style.width = r.width + 'px';
    ghost.style.transform = `translate(${r.left}px,${r.top}px)`;
    document.body.appendChild(ghost);
    el.classList.add('dragging');
    let moved = false;
    const hit = (ev) => {
      const s = slot.getBoundingClientRect(), m = 18;
      return ev.clientX > s.left - m && ev.clientX < s.right + m && ev.clientY > s.top - m && ev.clientY < s.bottom + m;
    };
    const move = (ev) => {
      if (Math.abs(ev.clientX - e.clientX) + Math.abs(ev.clientY - e.clientY) > 6) moved = true;
      ghost.style.transform = `translate(${ev.clientX - dx}px,${ev.clientY - dy}px)`;
      slot.classList.toggle('hot', hit(ev));
    };
    const up = (ev) => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      ghost.remove(); el.classList.remove('dragging'); slot.classList.remove('hot');
      if (!moved || hit(ev)) onDrop();
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  });
}

/* =========================================================
   หน้า 5 : ผลลัพธ์ (✓ ถ้าถูกทุกข้อ / ✗ ถ้ามีข้อผิด)
   ========================================================= */
function pageResult() {
  const pass = state.picks.length === DND.length && state.picks.every(Boolean);
  const icon = pass
    ? '<svg viewBox="0 0 100 100"><path d="M18 52 L40 74 L83 28"/></svg>'
    : '<svg viewBox="0 0 100 100"><path d="M24 24 L76 76 M76 24 L24 76"/></svg>';
  app.innerHTML = `
    <section class="screen scenic"><div class="col">
      <div class="result">
        <div class="result-top">${pass ? 'สามารถนำหน้านี้ไปแสดงที่จุดลงทะเบียนเพื่อรับชมกิจกรรม'
      : `ตอบถูก ${state.picks.filter(Boolean).length} จาก ${DND.length} ข้อ`}</div>
        <div class="result-body">
          <div class="badge ${pass ? '' : 'fail'}">${icon}</div>
          <p class="result-msg ${pass ? '' : 'fail'}">${pass
      ? 'ท่านได้เรียนรู้แล้วเกี่ยวกับอิสลาม<br>หากมีข้อสงสัยเพิ่มเติมสามารถสอบถาม Staff ได้เลย'
      : 'ยังมีบางข้อที่ไม่ถูกต้อง<br>ลองเล่นอีกครั้งนะ'}</p>
        </div>
      </div>
    </div></section>
    <div class="dock"><button class="btn" id="cta" style="font-size:1.3rem">${pass ? 'ดูข้อมูลเพิ่มเติม' : 'ลองอีกครั้ง'}</button></div>`;
  document.getElementById('cta').onclick = () => {
    if (pass) go('info'); else { state.q = 0; state.picks = []; go('dnd'); }
  };
}

/* =========================================================
   หน้า 6 : หน้าข้อมูล + hamburger แยกกลุ่มเนื้อหา
   ========================================================= */
function pageInfo() {
  const g = INFO[state.group];
  app.innerHTML = `
    <section class="screen plain info"><div class="col">
      <div class="group-title">${esc(g.name)}</div>
      <div class="info-list">${cardsHTML(g)}</div>
    </div></section>
    <button class="burger" id="burger" aria-label="เปิดเมนู"><i></i></button>
    <nav class="menu" id="menu" aria-label="กลุ่มเนื้อหา">
      <button class="menu-close" id="close" aria-label="ปิดเมนู">&times;</button>
      ${INFO.map((x, i) => `<button class="menu-item ${i === state.group ? 'on' : ''}" data-g="${i}">${esc(x.name)}</button>`).join('')}
    </nav>`;
  bindCards(app);
  const menu = document.getElementById('menu');
  document.getElementById('burger').onclick = () => menu.classList.add('show');
  document.getElementById('close').onclick = () => menu.classList.remove('show');
  menu.querySelectorAll('.menu-item').forEach(b => b.onclick = () => { state.group = +b.dataset.g; pageInfo(); window.scrollTo(0, 0); });
}

go('home');