// 앱 뼈대: 공통 도구, 화면 전환, 홈 화면 틀
(function () {
  const DOW = ['일', '월', '화', '수', '목', '금', '토'];
  const pad = n => String(n).padStart(2, '0');
  const WHO = { mom: { label: '엄마', cls: 'c-pink', emoji: '👩' }, dad: { label: '아빠', cls: 'c-blue', emoji: '👨' }, kid: { label: '스스로', cls: 'c-yellow', emoji: '🙋' }, both: { label: '엄마·아빠', cls: 'c-purple', emoji: '👨‍👩‍👧‍👦' } };

  const U = {
    DOW, pad, WHO,
    // 사용자가 입력한 글자는 항상 이 함수로 감싸서 화면에 넣습니다 (스크립트 삽입 방지)
    esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); },
    ymd(d) { return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()); },
    iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); },
    parse(s) {
      s = String(s || '').replace(/-/g, '');
      if (s.length !== 8) return null;
      return new Date(+s.slice(0, 4), +s.slice(4, 6) - 1, +s.slice(6, 8));
    },
    today() { const d = new Date(); d.setHours(0, 0, 0, 0); return d; },
    todayIso() { return U.iso(U.today()); },
    addDays(d, n) { const x = new Date(d); x.setDate(x.getDate() + n); return x; },
    diffDays(a, b) { return Math.round((U.parse(U.iso(b)) - U.parse(U.iso(a))) / 86400000); },
    md(d) { return (d.getMonth() + 1) + '/' + d.getDate(); },
    mdDow(d) { return U.md(d) + ' (' + DOW[d.getDay()] + ')'; },
    korDate(d) { return (d.getMonth() + 1) + '월 ' + d.getDate() + '일 ' + DOW[d.getDay()] + '요일'; },
    hour() { return new Date().getHours(); },
    nowMin() { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); },
    toMin(t) { if (!t) return null; const [h, m] = t.split(':').map(Number); return h * 60 + m; },
    fromMin(m) { return pad(Math.floor(m / 60)) + ':' + pad(m % 60); },
    // 그날의 활동: 매주 일정 + 요일별 시간 + 이번만 바뀐 것(휴강·시간 변경·보강)
    activitiesOn(d, opts) {
      const dow = d.getDay(), iso = U.iso(d);
      const ch = (Store.data.changes || []).filter(c => c.date === iso);
      let list = Store.data.activities.filter(a => (a.days || []).includes(dow)).map(a => {
        const t = (a.times || {})[dow];
        const base = t ? Object.assign({}, a, { start: t.start || a.start, end: t.end || a.end }) : a;
        const c = ch.find(x => x.actId === a.id && (x.type === 'cancel' || x.type === 'move'));
        if (!c) return base;
        if (c.type === 'cancel') return Object.assign({}, base, { cancelled: true, changeId: c.id, changeNote: c.note });
        return Object.assign({}, base, { start: c.start || base.start, end: c.end || base.end, moved: true, changeId: c.id, changeNote: c.note });
      });
      ch.filter(c => c.type === 'extra').forEach(c => {
        const a = Store.data.activities.find(x => x.id === c.actId);
        if (a) list.push(Object.assign({}, a, { start: c.start, end: c.end, extra: true, changeId: c.id, changeNote: c.note }));
      });
      if (!(opts && opts.withCancelled)) list = list.filter(a => !a.cancelled);
      return list.sort((a, b) => (a.start || '').localeCompare(b.start || ''));
    },
    dur(min) { const h = Math.floor(min / 60), m = min % 60; return (h ? h + '시간 ' : '') + (m ? m + '분' : (h ? '' : '0분')); },
    todosOn(iso, kind) { return Store.data.todos.filter(t => t.date === iso && (!kind || t.kind === kind)); },
    hash(s) { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; },
    // 받침에 맞춰 부르기: 민준 → 민준아, 지우 → 지우야
    call(name) {
      const c = name.charCodeAt(name.length - 1);
      if (c < 0xAC00 || c > 0xD7A3) return name;
      return name + ((c - 0xAC00) % 28 ? '아' : '야');
    },
    // 받침에 맞춘 조사: 이/가
    iga(word) {
      const c = word.charCodeAt(word.length - 1);
      if (c < 0xAC00 || c > 0xD7A3) return word + '이(가)';
      return word + ((c - 0xAC00) % 28 ? '이' : '가');
    },
    whoChip(w) { const x = WHO[w]; return x ? `<span class="tag ${x.cls}">${x.emoji} ${x.label}</span>` : ''; },
    isEvening() { return U.hour() >= 18; }
  };
  window.U = U;

  const App = {
    pages: {},
    widgets: [],
    current: 'home',
    register(name, page) { this.pages[name] = page; },
    widget(w) { this.widgets.push(w); this.widgets.sort((a, b) => a.order - b.order); },
    go(name) { this.current = name; history.replaceState(null, '', '#' + name); this.render(); window.scrollTo(0, 0); },
    render() {
      const root = document.getElementById('page');
      const page = this.pages[this.current] || this.pages.home;
      const y = window.scrollY;
      root.innerHTML = '';
      page.render(root);
      root.querySelectorAll('[data-go]').forEach(b => b.onclick = () => App.go(b.dataset.go));
      this.renderTabs();
      return y;
    },
    refresh() { const y = window.scrollY; this.render(); window.scrollTo(0, y); },
    renderTabs() {
      const el = document.getElementById('tabs');
      const list = Object.entries(this.pages).filter(([, p]) => p.tab).sort((a, b) => a[1].tab - b[1].tab);
      el.innerHTML = '<div class="in">' + list.map(([k, p]) =>
        `<button data-tab="${k}" class="${k === this.current ? 'on' : ''}"><span class="ic">${p.icon}</span>${p.label}</button>`).join('') + '</div>';
      el.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => this.go(b.dataset.tab));
    },
    modal(html, mount) {
      const bg = document.createElement('div');
      bg.className = 'modal-bg';
      bg.innerHTML = `<div class="modal" role="dialog">${html}</div>`;
      const close = () => bg.remove();
      bg.addEventListener('click', e => { if (e.target === bg) close(); });
      document.body.appendChild(bg);
      bg.querySelectorAll('[data-close]').forEach(b => b.onclick = close);
      if (mount) mount(bg.querySelector('.modal'), close);
      return close;
    },
    confirm(msg, ok) {
      this.modal(`<h3>${U.esc(msg)}</h3><div class="act"><button class="btn" data-close>취소</button><button class="btn primary" id="ok">확인</button></div>`,
        (m, close) => { m.querySelector('#ok').onclick = () => { close(); ok(); }; });
    },
    toast(msg) {
      document.querySelectorAll('.toast').forEach(t => t.remove());
      const t = document.createElement('div');
      t.className = 'toast'; t.textContent = msg;
      document.body.appendChild(t);
      setTimeout(() => t.remove(), 2400);
    },
    confetti(items) {
      const set = items || ['⭐', '🌸', '🎉', '💖', '✨', '🍭', '🌈'];
      for (let i = 0; i < 28; i++) {
        const c = document.createElement('div');
        c.className = 'confetti';
        c.textContent = set[i % set.length];
        c.style.left = Math.random() * 100 + 'vw';
        c.style.animationDuration = (1.6 + Math.random() * 1.6) + 's';
        c.style.animationDelay = (Math.random() * .4) + 's';
        document.body.appendChild(c);
        setTimeout(() => c.remove(), 3800);
      }
    },
    star(reason) {
      const n = Store.addStar(reason);
      const goal = Store.data.stars.goal || 10;
      if (n > 0 && n % goal === 0) { this.confetti(['🏆', '⭐', '🎉', '💖']); this.toast(`별 ${goal}개 달성! 보상: ${Store.data.stars.reward}`); }
      else { this.confetti(['⭐', '✨', '🌟']); this.toast(`⭐ 별 1개! (${reason})`); }
    }
  };
  window.App = App;

  // ---------- 홈 ----------
  const MASCOTS = ['🐰', '🐻', '🐱', '🐶', '🦊', '🐼', '🐥'];

  function greeting(nm) {
    const name = U.call(nm);
    const h = U.hour();
    const d = new Date().getDay();
    if (h < 9) return `좋은 아침이야, ${name}! 오늘도 반짝반짝 ✨`;
    if (h < 13) return (d === 0 || d === 6) ? `${name}, 신나는 주말이다! 🎈` : `${name}, 학교에서 즐겁게 지내자! 🏫`;
    if (h < 18) return `${name}, 오늘 하루 잘 보내고 있어? 👏`;
    if (h < 21) return `${name}, 오늘 하루도 정말 멋졌어! 🌙`;
    return `${name}, 꿈나라 갈 시간이야. 잘 자! 💤`;
  }

  // 방학 D-day (직접 넣은 방학 + 학사일정에서 찾은 방학)
  U.vacationInfo = function () {
    const t = U.today();
    const list = (Store.data.vacations || []).map(v => ({ ...v, s: U.parse(v.start), e: U.parse(v.end) })).filter(v => v.s);
    const cur = list.find(v => v.e && t >= v.s && t <= v.e);
    if (cur) return { now: true, name: cur.name, days: U.diffDays(t, U.addDays(cur.e, 1)) };
    const next = list.filter(v => v.s > t).sort((a, b) => a.s - b.s)[0];
    if (next) return { now: false, name: next.name, days: U.diffDays(t, next.s) };
    return null;
  };

  // 아이 눈높이 '오늘의 흐름': 지금과 다음만, 여유 시간은 쉬는 시간으로, 재촉하지 않는 말로
  const REST = ['물 한 잔 마시고 쉬기', '간식 먹으며 쉬기', '좋아하는 책 보기', '스트레칭 쭉쭉', '그림 끄적이기', '엄마 아빠랑 수다 떨기'];
  U.flowNow = function () {
    const t = U.today();
    const list = U.activitiesOn(t).filter(a => a.start);
    const now = U.nowMin();
    if (!list.length) return { msg: '오늘은 정해진 일정이 없어요. 마음껏 놀자! 🛝', tone: 'free' };
    const cur = list.find(a => U.toMin(a.start) <= now && now < U.toMin(a.end || a.start));
    const next = list.find(a => U.toMin(a.start) > now);
    if (cur) return { msg: `지금은 ${cur.name} 시간! 즐겁게 하고 와요 😊${cur.end ? ` (${cur.end}에 끝나요)` : ''}`, tone: 'now' };
    if (next) {
      const left = U.toMin(next.start) - now;
      const started = list.some(a => U.toMin(a.end || a.start) <= now);
      if (left <= 15) return { msg: `슬슬 준비해 볼까? ${next.name}까지 ${U.dur(left)} 남았어${next.prep ? ` · 🎒 ${next.prep}` : ''}`, tone: 'ready' };
      if (started) return { msg: `지금은 여유 시간이야 🍪 ${next.name}까지 ${U.dur(left)} 남았으니 천천히 쉬어도 돼`, tone: 'rest' };
      return { msg: `${next.name}까지 ${U.dur(left)} 남았어. 서두르지 않아도 괜찮아 🌿`, tone: 'rest' };
    }
    return { msg: '오늘 일정 끝! 정말 수고했어. 푹 쉬자 🛁', tone: 'done' };
  };

  function scheduleCard() {
    const t = U.today();
    const all = U.activitiesOn(t, { withCancelled: true });
    const list = all.filter(a => !a.cancelled);
    const events = U.todosOn(U.iso(t), 'event');
    const now = U.nowMin();
    const flow = U.flowNow();
    const head = `<div class="flow-now tone-${flow.tone}">${U.esc(flow.msg)}</div>`;
    if (!list.length && !events.length && !all.length) {
      return `<div class="card k-yellow"><h2><span class="emo">🌈</span>오늘의 흐름</h2>${head}</div>`;
    }
    const ev = events.map(e => `<div class="row"><span class="ico">🎉</span><div class="grow"><span class="ttl">${U.esc(e.title)}</span></div></div>`).join('');
    const rows = [];
    list.forEach((a, i) => {
      const s = U.toMin(a.start), e = U.toMin(a.end || a.start);
      const st = (now >= s && now < e) ? 'now' : (now >= e ? 'past' : '');
      rows.push(`<div class="row ${st}">
        <span class="ico">${U.esc(a.emoji || '📌')}</span>
        <div class="grow"><span class="ttl">${U.esc(a.name)}</span>${a.extra ? ' <span class="tag c-mint">보강</span>' : ''}${a.moved ? ' <span class="tag c-orange">시간 바뀜</span>' : ''}${st === 'now' ? '<span class="now-badge">지금</span>' : ''}
          ${a.pickup ? `<div class="prep">끝나면 ${U.WHO[a.pickup] ? U.WHO[a.pickup].label : ''}가 데리러 가요 🤗</div>` : ''}</div>
        <span class="time">${U.esc(a.start || '')}${a.end ? '~' + U.esc(a.end) : ''}</span></div>`);
      const nx = list[i + 1];
      if (nx && a.end) {
        const gap = U.toMin(nx.start) - e;
        if (gap >= 10) {
          const pastGap = now >= U.toMin(nx.start);
          rows.push(`<div class="row gap ${pastGap ? 'past' : ''}"><span class="ico">🍪</span><div class="grow">여유 ${U.dur(gap)} · ${REST[(i + t.getDate()) % REST.length]}${nx.prep && gap >= 25 ? `<div class="prep">마지막 15분엔 천천히 준비: ${U.esc(nx.prep)}</div>` : ''}</div><span class="time">${U.fromMin(e)}~${U.esc(nx.start)}</span></div>`);
        }
      }
    });
    const off = all.filter(a => a.cancelled).map(a => `<div class="row"><span class="ico">🌿</span><div class="grow">오늘은 ${U.esc(a.name)} 쉬어요${a.changeNote ? ` <span class="prep">(${U.esc(a.changeNote)})</span>` : ''}</div></div>`).join('');
    return `<div class="card k-yellow"><h2><span class="emo">🌈</span>오늘의 흐름<button class="more" data-go="week">주간표 ›</button></h2>${head}${ev}${rows.join('')}${off}</div>`;
  }
  App.widget({ order: 30, html: scheduleCard });

  App.register('home', {
    tab: 1, icon: '🏠', label: '홈',
    render(root) {
      const p = Store.profile();
      const t = U.today();
      const mascot = (Store.data.family && Store.data.family.mascot) || MASCOTS[U.hash(U.iso(t)) % MASCOTS.length];
      const vi = U.vacationInfo();
      const vb = vi ? (vi.now ? `☃️ ${U.esc(vi.name)} 중! 개학 D-${vi.days}` : `🎒 ${U.esc(vi.name)}까지 D-${vi.days}`) : '';
      root.innerHTML = `
        <div class="top">
          <div><div class="date">${U.korDate(t)}</div><h1 class="${p.appTitle.length > 7 ? 'long' : ''}">${U.esc(p.appTitle)} <span class="wave">👋</span></h1></div>
          <div class="top-right">${vb ? `<span class="dday">${vb}</span>` : ''}<button class="theme-btn" id="theme-btn" aria-label="앱 꾸미기">🎨</button></div>
        </div>
        <div class="hello"><span class="mascot" title="눌러 보세요">${mascot}</span><div class="say">${U.esc(greeting(p.childName))}</div></div>
        <div id="special"></div>
        <div class="grid" id="home-grid"></div>`;
      const grid = root.querySelector('#home-grid');
      App.widgets.forEach(w => {
        if (w.when && !w.when()) return;
        const box = document.createElement('div');
        box.style.display = 'contents';
        box.innerHTML = w.html();
        grid.appendChild(box);
        box.querySelectorAll('[data-go]').forEach(b => b.onclick = () => App.go(b.dataset.go));
        if (w.bind) w.bind(box);
      });
      if (App.special) App.special(root.querySelector('#special'));
      root.querySelector('#theme-btn').onclick = () => App.themeModal && App.themeModal();
      const m = root.querySelector('.mascot');
      m.onclick = () => { m.classList.remove('pop'); void m.offsetWidth; m.classList.add('pop'); App.confetti(['💖', '✨', '🌸']); };
    }
  });

  window.addEventListener('DOMContentLoaded', () => {
    Store.load();
    document.title = Store.profile().appTitle;
    const h = location.hash.slice(1);
    if (App.pages[h]) App.current = h;
    App.render();
    if (App.onReady) App.onReady.forEach(f => f());
    // 시간 흐름(지금! 표시, 저녁 칸)에 맞춰 5분마다 홈 갱신
    setInterval(() => { if (App.current === 'home' && !document.querySelector('.modal-bg') && !document.activeElement.matches('input,textarea')) App.refresh(); }, 300000);
  });
  App.onReady = [];
  App.parentCards = [];   // 엄마아빠 공간에 붙는 카드 {html, bind}
  App.funCards = [];      // 재미 탭에 붙는 카드 {html, bind}
})();
