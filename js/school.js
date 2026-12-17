// 학교 탭: 급식·학사일정(교육청 NEIS 공개 정보), 홈페이지 새 소식, 알림장 붙여넣기, 바로가기
// 외부로 보내는 정보: 교육청 코드·학교 코드·날짜, 시간표용 학년·반 번호뿐 (이름은 절대 보내지 않음)
(function () {
  const D = () => Store.data;
  const NEIS = 'https://open.neis.go.kr/hub/';
  const GRADE_KEYS = ['ONE_GRADE_EVENT_YN', 'TW_GRADE_EVENT_YN', 'THREE_GRADE_EVENT_YN', 'FR_GRADE_EVENT_YN', 'FIV_GRADE_EVENT_YN', 'SIX_GRADE_EVENT_YN'];
  let loading = false, lastError = '';
  let mealWeek = 0;

  function url(service, params) {
    const p = Store.profile();
    const q = new URLSearchParams(Object.assign({ Type: 'json', pIndex: 1, pSize: p.neisApiKey ? 1000 : 5, ATPT_OFCDC_SC_CODE: p.school.atptCode, SD_SCHUL_CODE: p.school.schoolCode }, params));
    if (p.neisApiKey) q.set('KEY', p.neisApiKey);
    return NEIS + service + '?' + q.toString();
  }

  // 인증키가 없으면 한 번에 5건만 오므로, 기간을 반으로 나눠 가며 모두 받아옵니다
  async function getPage(service, root, params, page) {
    const j = await (await fetch(url(service, Object.assign({}, params, { pIndex: page })))).json();
    const blk = j[root];
    if (!blk) {
      if (j.RESULT && j.RESULT.CODE === 'INFO-200') return { total: 0, rows: [] };
      throw new Error((j.RESULT && j.RESULT.MESSAGE) || '응답 오류');
    }
    return { total: blk[0].head[0].list_total_count, rows: blk[1].row || [] };
  }
  async function fetchRange(service, root, fk, tk, from, to, extra) {
    const params = Object.assign({}, extra || {}, { [fk]: U.ymd(from), [tk]: U.ymd(to) });
    const first = await getPage(service, root, params, 1);
    if (first.rows.length >= first.total) return first.rows;
    if (+from === +to) {   // 하루치가 5건보다 많으면 쪽을 넘겨 가며 받기 (예: 6교시 시간표)
      let rows = first.rows;
      for (let p = 2; rows.length < first.total && p <= 6; p++) rows = rows.concat((await getPage(service, root, params, p)).rows);
      return rows;
    }
    const mid = U.addDays(from, Math.floor(U.diffDays(from, to) / 2));
    const [a, b] = await Promise.all([fetchRange(service, root, fk, tk, from, mid, extra), fetchRange(service, root, fk, tk, U.addDays(mid, 1), to, extra)]);
    return a.concat(b);
  }

  // 우리 반 시간표 (이번 주·다음 주). 반은 엄마아빠 공간에서 고르고, 이 기기에만 저장돼요
  async function refreshTimetable(force) {
    const p = Store.profile();
    if (!p.grade || !p.classNo) return;
    const c = D().cache;
    c.tt = c.tt || { at: 0, key: '', days: {} };
    const key = p.grade + '-' + p.classNo;
    if (!force && c.tt.key === key && c.tt.at && Date.now() - c.tt.at < 12 * 3600e3) return;
    const mon = U.addDays(U.today(), -((U.today().getDay() + 6) % 7));
    const rows = await fetchRange('elsTimetable', 'elsTimetable', 'TI_FROM_YMD', 'TI_TO_YMD', mon, U.addDays(mon, 11), { GRADE: p.grade, CLASS_NM: p.classNo, AY: String(U.today().getMonth() < 2 ? U.today().getFullYear() - 1 : U.today().getFullYear()) });
    const days = {};
    rows.forEach(r => { const d = U.iso(U.parse(r.ALL_TI_YMD)); (days[d] = days[d] || [])[+r.PERIO - 1] = (r.ITRT_CNTNT || '').replace(/^-/, '').trim(); });
    Object.keys(days).forEach(d => days[d] = Array.from(days[d], x => x || ''));
    c.tt = { at: Date.now(), key, days };
  }

  // 과목 → 귀여운 아이콘 · 챙길 것
  const SUBJ = [
    [/체육/, '🏃', '체육복·운동화·물병'], [/미술/, '🎨', '미술 준비물 확인'], [/음악/, '🎵', '리코더'],
    [/과학/, '🔬', ''], [/수학/, '🔢', ''], [/국어/, '📖', ''], [/영어/, '🔤', ''], [/사회/, '🗺️', ''],
    [/도덕/, '💗', ''], [/자율|자치|창체|동아리|봉사|진로/, '🌱', ''], [/안전/, '🦺', '']
  ];
  const subjInfo = s => { const x = SUBJ.find(([re]) => re.test(s)); return { icon: x ? x[1] : '📘', prep: x ? x[2] : '' }; };
  U.timetable = iso => { const t = D().cache.tt; return t && t.key === Store.profile().grade + '-' + Store.profile().classNo ? (t.days[iso] || null) : null; };
  U.bagExtra = iso => {
    const tt = U.timetable(iso) || [];
    const out = [];
    tt.forEach(s => { const i = subjInfo(s); if (i.prep) i.prep.split('·').forEach(x => { if (!out.some(o => o.text === x)) out.push({ text: x, src: s + ' 시간' }); }); });
    return out;
  };
  function ttHtml(iso) {
    const tt = U.timetable(iso);
    if (!tt || !tt.length) return '';
    return `<div class="tt">${tt.map((s, i) => s ? `<div class="tt-cell"><b>${i + 1}</b><span class="tt-ic">${subjInfo(s).icon}</span>${U.esc(s.replace(/활동$/, ''))}</div>` : '').join('')}</div>`;
  }

  function parseDishes(s) {
    return String(s || '').split(/<br\s*\/?>/i).map(x => x.trim()).filter(Boolean).map(x => {
      const m = x.match(/\(([\d.\s]+)\)\s*$/);
      const allergies = m ? m[1].split('.').map(n => +n).filter(Boolean) : [];
      return { name: x.replace(/\([\d.\s]+\)\s*$/, '').replace(/\s+/g, ' ').trim(), allergies };
    });
  }

  function parseNtr(s) {
    const o = {};
    String(s || '').split(/<br\s*\/?>/i).forEach(x => { const m = x.match(/^(.+?)\s*\(([^)]+)\)\s*:\s*([\d.]+)/); if (m) o[m[1].trim()] = +m[3]; });
    return o;
  }
  // 학교 기본 정보(대표 전화·주소)와 반 목록 — 하루 한 번
  async function refreshInfo(force) {
    const p = Store.profile(), c = D().cache;
    if (!force && c.info && Date.now() - c.info.at < 24 * 3600e3 && (c.info.classes || []).length) return;
    const info = await getPage('schoolInfo', 'schoolInfo', {}, 1);
    const r = info.rows[0] || {};
    let classes = [];
    if (p.grade) {
      const ay = String(U.today().getMonth() < 2 ? U.today().getFullYear() - 1 : U.today().getFullYear());
      const first = await getPage('classInfo', 'classInfo', { GRADE: p.grade, AY: ay }, 1);
      let rows = first.rows;
      for (let pg = 2; rows.length < first.total && pg <= 4; pg++) rows = rows.concat((await getPage('classInfo', 'classInfo', { GRADE: p.grade, AY: ay }, pg)).rows);
      classes = [...new Set(rows.map(x => x.CLASS_NM))].sort((a, b) => a - b);
    }
    c.info = { at: Date.now(), tel: r.ORG_TELNO || '', addr: r.ORG_RDNMA || '', classes };
  }

  async function refreshMeals(force) {
    const c = D().cache;
    c.mealFetched = c.mealFetched || {};
    const mon = U.addDays(U.today(), -((U.today().getDay() + 6) % 7));
    for (const w of [0, 1]) {
      const from = U.addDays(mon, w * 7), to = U.addDays(from, 4);
      const key = U.iso(from);
      if (!force && c.mealFetched[key] && Date.now() - c.mealFetched[key] < 6 * 3600e3) continue;
      const rows = await fetchRange('mealServiceDietInfo', 'mealServiceDietInfo', 'MLSV_FROM_YMD', 'MLSV_TO_YMD', from, to);
      rows.filter(r => r.MMEAL_SC_CODE === '2' || rows.length <= 5).forEach(r => {
        c.meals[U.iso(U.parse(r.MLSV_YMD))] = { items: parseDishes(r.DDISH_NM), cal: r.CAL_INFO || '', ntr: parseNtr(r.NTR_INFO) };
      });
      c.mealFetched[key] = Date.now();
    }
  }

  async function refreshSchedule(force) {
    const c = D().cache.schedule;
    if (!force && c.at && Date.now() - c.at < 12 * 3600e3 && c.rows.length) return;
    const from = U.addDays(U.today(), -14), to = U.addDays(U.today(), 150);
    const rows = await fetchRange('SchoolSchedule', 'SchoolSchedule', 'AA_FROM_YMD', 'AA_TO_YMD', from, to);
    c.rows = rows.map(r => ({ d: U.iso(U.parse(r.AA_YMD)), n: (r.EVENT_NM || '').trim(), off: r.SBTR_DD_SC_NM || '', g: GRADE_KEYS.map(k => r[k] === 'Y') }))
      .filter(r => r.n).sort((a, b) => a.d.localeCompare(b.d));
    c.at = Date.now();
    detectVacations(c.rows);
  }

  // 학사일정에서 방학 기간을 찾아 홈 D-day에 씁니다
  function detectVacations(rows) {
    const days = rows.filter(r => /방학/.test(r.n) && !/방학식/.test(r.n)).map(r => ({ d: U.parse(r.d), n: r.n.replace(/\s/g, '') }));
    const periods = [];
    days.forEach(x => {
      const last = periods[periods.length - 1];
      if (last && U.diffDays(last.e, x.d) <= 4) last.e = x.d;
      else periods.push({ s: x.d, e: x.d, name: x.n });
    });
    const manual = (D().vacations || []).filter(v => v.src !== 'neis');
    D().vacations = manual.concat(periods.filter(p => U.diffDays(p.s, p.e) >= 3).map(p => ({ id: 'neis-' + U.iso(p.s), name: p.name, start: U.iso(p.s), end: U.iso(p.e), src: 'neis' })));
  }

  const School = {
    get ready() { const s = Store.profile().school; return !!(s.atptCode && s.schoolCode); },
    async refresh(force) {
      if (!School.ready || loading) return;
      loading = true; lastError = '';
      try { await Promise.all([refreshMeals(force), refreshSchedule(force), refreshInfo(force).then(() => refreshTimetable(force))]); }
      catch (e) { lastError = '학교 정보를 불러오지 못했어요. 인터넷 연결을 확인해 주세요.'; console.warn(e); }
      loading = false;
      Store.save();
      if (['home', 'school', 'week'].includes(App.current) && !document.querySelector('.modal-bg')) App.refresh();
    },
    mealItems(iso) { const m = D().cache.meals[iso]; return m ? m.items : null; },
    eventsOn(iso) {
      const g = Store.profile().grade;
      return (D().cache.schedule.rows || []).filter(r => r.d === iso && r.n !== '토요휴업일' && !(/방학/.test(r.n) && !/방학식/.test(r.n)))
        .filter(r => !g || !r.g.some(Boolean) || r.g[g - 1]).map(r => r.n);
    }
  };
  window.School = School;
  App.onReady.push(() => School.refresh());

  // ---------- 급식 그리기 ----------
  function mealHtml(iso, compact) {
    const m = D().cache.meals[iso];
    if (!m) return '<span class="muted">아직 식단이 안 올라왔어요</span>';
    const favs = (D().family.favFoods || []).filter(Boolean);
    const alls = (D().family.allergies || []).map(Number);
    return `<div class="meal">${m.items.map(it => {
      const fav = favs.some(f => it.name.includes(f));
      const hit = it.allergies.some(a => alls.includes(a));
      return `<span class="${hit ? 'hit' : ''}">${fav ? '😋 ' : ''}${U.esc(it.name)}${!compact && it.allergies.length ? ` <span class="al">${it.allergies.join('.')}</span>` : ''}${hit ? ' ⚠️' : ''}</span>`;
    }).join(compact ? ' · ' : '<br>')}</div>`;
  }

  // 홈: 오늘(오후엔 내일) 급식
  App.widget({
    order: 35,
    when: () => School.ready,
    html() {
      const t = U.today();
      let d = U.hour() >= 14 ? U.addDays(t, 1) : t;
      while (d.getDay() === 0 || d.getDay() === 6) d = U.addDays(d, 1);
      const label = U.iso(d) === U.todayIso() ? '오늘' : U.diffDays(t, d) === 1 ? '내일' : U.mdDow(d);
      const tt = ttHtml(U.iso(d));
      const ev = School.eventsOn(U.iso(d));
      return `<div class="card k-mint"><h2><span class="emo">🏫</span>${label} 학교<button class="more" data-go="school">학교 ›</button></h2>
        ${ev.length ? `<div class="school-ev">🎉 ${ev.map(U.esc).join(' · ')}</div>` : ''}
        ${tt ? `<div class="sub-h">📚 시간표</div>${tt}` : ''}
        <div class="sub-h">🍱 급식</div>${mealHtml(U.iso(d), true)}</div>`;
    }
  });

  // 홈: 다가오는 학교 행사 (2주 안) — 미리 알고 설레게
  App.widget({
    order: 36,
    when: () => School.ready,
    html() {
      const t = U.today(), list = [];
      for (let i = 1; i <= 14; i++) { const d = U.addDays(t, i); School.eventsOn(U.iso(d)).forEach(n => list.push({ d, n })); }
      if (!list.length) return '';
      return `<div class="card k-yellow"><h2><span class="emo">📣</span>곧 있을 학교 행사</h2>
        ${list.slice(0, 4).map(x => `<div class="row"><span class="dd">D-${U.diffDays(t, x.d)}</span><div class="grow">${U.esc(x.n)}</div><span class="time">${U.mdDow(x.d)}</span></div>`).join('')}</div>`;
    }
  });

  // ---------- 알림장 나누기 ----------
  const DOWMAP = { 일: 0, 월: 1, 화: 2, 수: 3, 목: 4, 금: 5, 토: 6 };
  function nextSchoolDay(d) { let x = U.addDays(d, 1); while (x.getDay() === 0 || x.getDay() === 6) x = U.addDays(x, 1); return x; }
  function findDate(line, base) {
    let m = line.match(/(\d{1,2})\s*[\/.월]\s*(\d{1,2})\s*일?/);
    if (m) {
      const mo = +m[1], da = +m[2];
      if (mo >= 1 && mo <= 12 && da >= 1 && da <= 31) {
        let y = base.getFullYear();
        if (mo < base.getMonth() + 1 - 6) y++;
        return new Date(y, mo - 1, da);
      }
    }
    if (/모레/.test(line)) return U.addDays(base, 2);
    if (/내일/.test(line)) return U.addDays(base, 1);
    if (/오늘/.test(line)) return base;
    m = line.match(/(다음\s*주\s*)?([월화수목금])요일/);
    if (m) {
      const target = DOWMAP[m[2]];
      let x = U.addDays(base, 1);
      while (x.getDay() !== target) x = U.addDays(x, 1);
      if (m[1] && U.diffDays(base, x) < 7 && (x.getDay() >= base.getDay())) x = U.addDays(x, 7);
      return x;
    }
    return null;
  }
  // 시간 찾기: 17:00, 17시, 5시 반, 오후 4시 30분 (날짜 12/24와 헷갈리지 않게)
  function findTime(line) {
    const s = line.replace(/\d{1,2}\s*[\/.월]\s*\d{1,2}\s*일?/g, ' ');
    let m = s.match(/(오전|오후)?\s*(\d{1,2})\s*:\s*(\d{2})/) || s.match(/(오전|오후)?\s*(\d{1,2})\s*시\s*(반|\d{1,2}\s*분)?/);
    if (!m) return '';
    let h = +m[2];
    const mm = m[3] === '반' ? 30 : parseInt(m[3] || '0', 10) || 0;
    if (m[1] === '오후' && h < 12) h += 12;
    if (!m[1] && h >= 1 && h <= 8) h += 12;   // 학원 시간은 보통 오후
    if (h > 23 || mm > 59) return '';
    return U.pad(h) + ':' + U.pad(mm);
  }
  function nextClassDay(a, base) {
    for (let i = 1; i <= 14; i++) { const x = U.addDays(base, i); if ((a.days || []).includes(x.getDay())) return x; }
    return U.addDays(base, 1);
  }
  const CHANGE_KIND = { cancel: '🌿 휴강', extra: '➕ 보강', move: '⏰ 시간 변경' };
  U.CHANGE_KIND = CHANGE_KIND;

  // 학원·공부방 알림 (source = 활동 id)
  function parseAcademy(text, base, a) {
    const dur = (U.toMin(a.end) || 0) - (U.toMin(a.start) || 0);
    const lines = [];
    String(text || '').split(/\r?\n/).map(l => l.trim()).filter(Boolean).forEach(raw => {
      const line = raw.replace(/^(\d+\s*[.)]|[-•·*▶◆○●□■☞※]|\[\d+\]|\(\d+\))\s*/, '').trim();
      // '휴강 ... 보강은 ...' 처럼 한 줄에 둘이 있으면 나눕니다
      const i = line.indexOf('보강');
      if (i > 0 && /휴강|휴원|쉽니다|쉬어요|수업\s*없/.test(line.slice(0, i))) { lines.push(line.slice(0, i).replace(/[,，]\s*$/, '')); lines.push(line.slice(i)); }
      else lines.push(line);
    });
    return lines.filter(l => l.replace(/[.!~ ]/g, '').length > 1 && !/^(안녕하세요|감사합니다|감사해요)[.!~ ]*$/.test(l)).map(line => {
      let kind = 'todo';
      if (/보강/.test(line)) kind = 'extra';
      else if (/휴강|휴원|쉽니다|쉬어요|쉬겠|수업\s*없|수업이\s*없|운영하지/.test(line)) kind = 'cancel';
      else if (/시간\s*변경|변경|당겨|미뤄|늦춰|바뀝|바뀌|부터\s*시작|에\s*시작/.test(line) && findTime(line)) kind = 'move';
      else if (/재료비|수강료|원비|교재비|입금|납부|회비|비용/.test(line)) kind = 'submit';
      else if (/준비물|준비|챙겨|지참|가져오|가져와/.test(line)) kind = 'prep';
      else if (/숙제|과제|연습|복습|예습/.test(line)) kind = 'homework';
      else if (/발표회|전시|대회|공연|행사|체험/.test(line)) kind = 'event';
      const date = findDate(line, base) || nextClassDay(a, base);
      const start = (kind === 'extra' || kind === 'move') ? (findTime(line) || a.start) : '';
      const end = start && dur > 0 ? U.fromMin(U.toMin(start) + dur) : '';
      const greet = kind === 'todo' && /안녕하세요|감사합니다|학원입니다|공부방입니다|어머님|아버님/.test(line);
      return { use: !greet, kind, title: line.slice(0, 80), date: U.iso(date), start, end, who: kind === 'prep' || kind === 'homework' ? 'kid' : '', actId: a.id };
    });
  }

  School.parseNotice = function (text, baseIso, sourceId) {
    const base = U.parse(baseIso) || U.today();
    const act = sourceId && sourceId !== 'school' ? D().activities.find(a => a.id === sourceId) : null;
    if (act) return parseAcademy(text, base, act);
    return String(text || '').split(/\r?\n/).map(l => l.trim()).filter(Boolean)
      .filter(l => !/^\[?.*알림장.*\]?$/.test(l) || l.length > 30)
      .map(raw => {
        const line = raw.replace(/^(\d+\s*[.)]|[-•·*▶◆○●□■☞※]|\[\d+\]|\(\d+\))\s*/, '').trim();
        let kind = 'todo';
        if (/준비물|준비|챙겨|지참|가져오|가져와/.test(line)) kind = 'prep';
        else if (/제출|회신|신청서|동의서|설문|납부|내\s*주세요|보내\s*주세요|서명/.test(line)) kind = 'submit';
        else if (/숙제|과제|익힘|받아쓰기|일기|독서록|풀어|풀기|복습|예습|\d+\s*~\s*\d+\s*쪽/.test(line)) kind = 'homework';
        else if (/행사|학예회|발표회|체험|현장|소풍|운동회|공개수업|상담|등교|하교|휴업|축제|시험|평가|방학|개학|졸업|입학/.test(line)) kind = 'event';
        const found = findDate(line, base);
        const dflt = kind === 'event' ? U.addDays(base, 1) : nextSchoolDay(base);
        const date = found || dflt;
        let title = line;
        if (kind === 'prep') {
          const m = line.match(/[-:–]\s*(.+?)\s*(을|를)?\s*(준비|챙겨|지참|가져)/);
          if (m) title = m[1];
        }
        return { use: true, kind, title: title.slice(0, 80), date: U.iso(date), who: kind === 'prep' || kind === 'homework' ? 'kid' : '' };
      });
  };

  function noticeModal(presetSource) {
    let source = presetSource || 'school';
    const acts = D().activities.filter(a => a.kind !== 'school');
    const PH = { school: '1. 내일 색연필 준비&#10;2. 수학익힘책 54~55쪽&#10;3. 방과후 신청서 12/20까지 제출', act: '12/22(화) 선생님 연수로 휴강입니다&#10;보강은 12/24(목) 5시에 해요&#10;1월 재료비 2만원 부탁드려요' };
    App.modal(`<h3>📒 알림 나누기</h3>
      <p class="muted">어디서 온 알림인가요? 학교종이 알림장, 학원 단톡방·문자 글을 그대로 복사해 붙여 넣으면 나눠 드려요.</p>
      <div class="seg" id="n-src"><button type="button" data-s="school" class="${source === 'school' ? 'on' : ''}">🏫 학교</button>${acts.map(a => `<button type="button" data-s="${a.id}" class="${source === a.id ? 'on' : ''}">${U.esc(a.emoji)} ${U.esc(a.name)}</button>`).join('')}</div>
      <label class="f">알림 받은 날짜</label><input type="date" id="n-date" value="${U.todayIso()}">
      <label class="f">알림 내용</label><textarea id="n-text" rows="7" placeholder="${source === 'school' ? PH.school : PH.act}"></textarea>
      <p class="err" id="n-err"></p>
      <div id="n-preview"></div>
      <div class="act"><button class="btn" data-close>닫기</button><button class="btn" id="n-split">나누기 ✂️</button><button class="btn primary" id="n-ok" style="display:none">반영하기 ✨</button></div>`,
      (m, close) => {
        let rows = [];
        const ta = m.querySelector('#n-text');
        ta.oninput = () => m.querySelector('#n-err').textContent = '';
        m.querySelectorAll('[data-s]').forEach(b => b.onclick = () => {
          source = b.dataset.s;
          m.querySelectorAll('[data-s]').forEach(x => x.classList.toggle('on', x === b));
          ta.placeholder = (source === 'school' ? PH.school : PH.act).replace(/&#10;/g, '\n');
          if (rows.length) m.querySelector('#n-split').click();
        });
        const isAct = () => source !== 'school';
        const draw = () => {
          const kinds = Object.assign({}, isAct() ? CHANGE_KIND : {}, U.KIND);
          m.querySelector('#n-preview').innerHTML = rows.length ? `<div class="split-list">${rows.map((r, i) => `
            <div class="split-row ${r.use ? '' : 'off'}">
              <input type="checkbox" data-i="${i}" data-f="use" ${r.use ? 'checked' : ''} title="반영할지 선택">
              <select data-i="${i}" data-f="kind">${Object.entries(kinds).map(([k, v]) => `<option value="${k}" ${r.kind === k ? 'selected' : ''}>${v}</option>`).join('')}</select>
              <input type="text" data-i="${i}" data-f="title" value="${U.esc(r.title)}" maxlength="80">
              <input type="date" data-i="${i}" data-f="date" value="${r.date}">
              ${CHANGE_KIND[r.kind] && r.kind !== 'cancel' ? `<input type="time" data-i="${i}" data-f="start" value="${r.start || ''}" title="시작 시간">`
                : CHANGE_KIND[r.kind] ? '<span class="muted">그날 수업이 빠져요</span>'
                : `<select data-i="${i}" data-f="who"><option value="">누가?</option><option value="kid" ${r.who === 'kid' ? 'selected' : ''}>스스로</option><option value="mom" ${r.who === 'mom' ? 'selected' : ''}>엄마</option><option value="dad" ${r.who === 'dad' ? 'selected' : ''}>아빠</option><option value="both" ${r.who === 'both' ? 'selected' : ''}>같이</option></select>`}
            </div>`).join('')}</div><p class="muted">틀린 칸은 고쳐 주세요. 체크를 끄면 빼고 반영해요.</p>` : '';
          m.querySelectorAll('[data-f]').forEach(el => el.onchange = () => {
            m.querySelectorAll('.split-row input[type=text]').forEach(t => rows[+t.dataset.i].title = t.value);
            const r = rows[+el.dataset.i];
            r[el.dataset.f] = el.type === 'checkbox' ? el.checked : el.value;
            if (el.dataset.f === 'kind' || el.dataset.f === 'start') {
              const a = D().activities.find(x => x.id === r.actId);
              if (a && CHANGE_KIND[r.kind] && r.kind !== 'cancel') {
                r.start = r.start || a.start;
                const dur = (U.toMin(a.end) || 0) - (U.toMin(a.start) || 0);
                r.end = dur > 0 ? U.fromMin(U.toMin(r.start) + dur) : '';
              }
              draw();
            } else if (el.dataset.f === 'use') el.closest('.split-row').classList.toggle('off', !el.checked);
          });
          m.querySelector('#n-ok').style.display = rows.length ? '' : 'none';
        };
        m.querySelector('#n-split').onclick = () => {
          if (!ta.value.trim()) { m.querySelector('#n-err').textContent = '알림 내용을 붙여 넣어 주세요.'; ta.focus(); return; }
          rows = School.parseNotice(ta.value, m.querySelector('#n-date').value, source);
          if (!rows.length) { m.querySelector('#n-err').textContent = '나눌 내용을 찾지 못했어요. 한 줄에 하나씩 적어 주세요.'; return; }
          draw();
        };
        m.querySelector('#n-ok').onclick = () => {
          m.querySelectorAll('.split-row input[type=text]').forEach(el => rows[+el.dataset.i].title = el.value.trim());
          const use = rows.filter(r => r.use && r.title);
          if (!use.length) { m.querySelector('#n-err').textContent = '반영할 줄을 하나 이상 골라 주세요.'; return; }
          const act = isAct() ? D().activities.find(a => a.id === source) : null;
          let nChange = 0;
          use.forEach(r => {
            if (act && CHANGE_KIND[r.kind]) {
              if (r.kind !== 'extra') D().changes = D().changes.filter(c => !(c.actId === act.id && c.date === r.date && c.type !== 'extra'));
              D().changes.push({ id: Store.uid(), actId: act.id, date: r.date, type: r.kind, start: r.start || '', end: r.end || '', note: r.kind === 'cancel' ? r.title.replace(/\d{1,2}\s*[\/.]\s*\d{1,2}\s*(\([^)]*\))?/g, '').replace(/휴강.*$/, '').trim().slice(0, 30) : '', src: 'notice' });
              nChange++;
            } else {
              D().todos.push({ id: Store.uid(), title: (act ? `[${act.name}] ` : '') + r.title, kind: CHANGE_KIND[r.kind] ? 'todo' : r.kind, date: r.date, who: r.who, done: false, src: 'notice' });
            }
          });
          D().notebook.unshift({ id: Store.uid(), date: m.querySelector('#n-date').value, src: act ? act.name : '학교', text: ta.value.slice(0, 3000) });
          D().notebook = D().notebook.slice(0, 120);
          Store.save(); close();
          App.toast(`${act ? act.name + ' 알림' : '알림장'} ${use.length}개를 반영했어요 ✨${nChange ? ` (일정 변경 ${nChange}개)` : ''}`);
          App.refresh();
        };
        setTimeout(() => ta.focus(), 50);
      });
  }
  App.noticeModal = noticeModal;

  function favModal() {
    const f = D().family;
    App.modal(`<h3>😋 좋아하는 반찬 · ⚠️ 알레르기</h3>
      <label class="f">좋아하는 반찬 (쉼표로 나눠 주세요)</label><input type="text" id="f-fav" value="${U.esc((f.favFoods || []).join(', '))}" placeholder="떡갈비, 돈가스, 짜장">
      <label class="f">알레르기 번호 (식단표 숫자, 쉼표로)</label><input type="text" id="f-all" value="${U.esc((f.allergies || []).join(', '))}" placeholder="5, 6">
      <p class="muted">1 난류 2 우유 3 메밀 4 땅콩 5 대두 6 밀 7 고등어 8 게 9 새우 10 돼지고기 11 복숭아 12 토마토 13 아황산류 14 호두 15 닭고기 16 쇠고기 17 오징어 18 조개류 19 잣</p>
      <div class="act"><button class="btn" data-close>취소</button><button class="btn primary" id="f-ok">저장</button></div>`,
      (m, close) => {
        m.querySelector('#f-ok').onclick = () => {
          f.favFoods = m.querySelector('#f-fav').value.split(/[,·]/).map(s => s.trim()).filter(Boolean).slice(0, 30);
          f.allergies = m.querySelector('#f-all').value.split(/[,\s.]+/).map(Number).filter(n => n >= 1 && n <= 19);
          Store.save(); close(); App.refresh();
        };
      });
  }
  App.favModal = favModal;

  // ---------- 학교 탭 ----------
  App.register('school', {
    tab: 3, icon: '🏫', label: '학교',
    render(root) {
      const p = Store.profile();
      const t = U.today();
      const mon = U.addDays(t, -((t.getDay() + 6) % 7) + mealWeek * 7);
      const news = (window.SCHOOL_NEWS && Array.isArray(window.SCHOOL_NEWS.items)) ? window.SCHOOL_NEWS : null;
      const upcoming = (D().cache.schedule.rows || []).filter(r => r.d >= U.todayIso()).map(r => r.d).filter((d, i, a) => a.indexOf(d) === i)
        .map(d => ({ d, ev: School.eventsOn(d) })).filter(x => x.ev.length).slice(0, 12);
      const recentNotes = D().todos.filter(x => x.src === 'notice' && !x.done).sort((a, b) => a.date.localeCompare(b.date));
      root.innerHTML = `
        <div class="top"><div><div class="date">${U.esc(p.school.name || '학교')} ${p.grade ? p.grade + '학년' : ''}</div><h1>🏫 학교</h1></div>
          <button class="btn small" id="s-reload">${loading ? '불러오는 중…' : '새로 고침 🔄'}</button></div>
        ${!School.ready ? '<div class="note">학교 정보가 아직 없어요. 엄마아빠 탭 → 설정에서 \'학교 찾기\'를 해 주세요.</div>' : ''}
        ${lastError ? `<div class="note">${U.esc(lastError)}</div>` : ''}
        <div class="grid">
          <div class="card wide k-purple"><h2><span class="emo">📒</span>알림장 · 학원 알림<button class="btn primary small" id="s-notice" style="margin-left:auto">알림 붙여넣기</button></h2>
            ${recentNotes.length ? recentNotes.slice(0, 8).map(x => `<div class="row"><span class="tag ${x.kind === 'submit' ? 'c-pink' : x.kind === 'prep' ? 'c-yellow' : x.kind === 'homework' ? 'c-purple' : 'c-blue'}">${U.KIND[x.kind]}</span><div class="grow">${U.esc(x.title)}</div>${U.dueLabel(x.date)}${x.who ? U.whoChip(x.who) : ''}</div>`).join('')
              : '<div class="empty">학교종이 알림장이나 미술·줄넘기·공부방 알림을 붙여 넣으면 준비물·숙제·제출·휴강·보강으로 나눠서 일정과 가방에 넣어 드려요.</div>'}
            ${D().notebook.length ? `<details class="nb"><summary>지난 알림장 보기 (${D().notebook.length})</summary>${D().notebook.slice(0, 20).map(n => `<div class="nb-item"><b>${U.esc(n.date)}</b><pre>${U.esc(n.text)}</pre></div>`).join('')}</details>` : ''}
          </div>
          ${!School.ready ? '' : `<div class="card wide k-pink"><h2><span class="emo">📚</span>${mealWeek ? '다음 주' : '이번 주'} 시간표 ${p.classNo ? `<span class="tag c-pink">${p.grade}학년 ${U.esc(p.classNo)}반</span>` : ''}
              ${p.classNo ? '<button class="btn small ghost" id="tt-class" style="margin-left:auto">반 바꾸기</button>' : ''}</h2>
            ${!p.classNo ? `<div class="empty">우리 반을 골라 주세요! 학교 시간표를 받아서 <b>체육 있는 날엔 체육복</b>을 가방에 넣어 줘요.</div>
                <div class="class-pick">${((D().cache.info || {}).classes || ['1', '2', '3', '4', '5']).map(c => `<button class="btn" data-cls="${U.esc(c)}">${U.esc(c)}반</button>`).join('')}</div>
                <p class="muted">반 번호는 이 기기에만 저장되고, 교육청에는 '${p.grade || 3}학년 ○반'만 물어봐요 (이름은 안 보내요).</p>`
              : `<div class="tt-week">${[0, 1, 2, 3, 4].map(i => { const d = U.addDays(mon, i), iso = U.iso(d);
                  return `<div class="tt-day ${iso === U.todayIso() ? 'now' : ''}"><div class="tt-dh">${U.mdDow(d)}</div>${ttHtml(iso) || '<div class="muted" style="font-size:12px">시간표 없음</div>'}</div>`; }).join('')}</div>
                <p class="muted" style="margin:8px 0 0">🏃 체육 · 🎵 음악 있는 날은 챙길 것이 가방 카드에 저절로 들어가요.</p>`}
          </div>`}
          <div class="card k-mint"><h2><span class="emo">🍱</span>${mealWeek ? '다음 주' : '이번 주'} 급식<span class="more"><button class="btn small ghost" id="m-fav">😋 반찬 등록</button><button class="btn small" id="m-week">${mealWeek ? '‹ 이번 주' : '다음 주 ›'}</button></span></h2>
            ${[0, 1, 2, 3, 4].map(i => { const d = U.addDays(mon, i); const iso = U.iso(d);
              const m = D().cache.meals[iso];
              return `<div class="row ${iso === U.todayIso() ? 'now' : ''}" style="align-items:flex-start"><span class="time">${U.mdDow(d)}</span><div class="grow">${mealHtml(iso)}${m && m.cal ? `<div class="ntr">🔥 ${U.esc(m.cal)}${m.ntr && m.ntr['단백질'] ? ` · 💪 단백질 ${m.ntr['단백질']}g` : ''}${m.ntr && m.ntr['칼슘'] ? ` · 🦴 칼슘 ${m.ntr['칼슘']}mg` : ''}</div>` : ''}</div></div>`; }).join('')}
            <p class="muted" style="margin:8px 0 0">😋 좋아하는 반찬 · ⚠️ 알레르기 주의 · 숫자는 알레르기 번호</p></div>
          <div class="card k-blue"><h2><span class="emo">🗓️</span>다가오는 학교 일정 ${p.grade ? `<span class="tag c-blue">${p.grade}학년</span>` : ''}</h2>
            ${upcoming.length ? upcoming.map(x => { const d = U.parse(x.d); const n = U.diffDays(t, d);
              return `<div class="row"><span class="time">${U.mdDow(d)}</span><div class="grow">${x.ev.map(U.esc).join(', ')}</div><span class="due ${n <= 3 ? 'soon' : ''}">${n === 0 ? '오늘' : 'D-' + n}</span></div>`; }).join('')
              : `<div class="empty">${loading ? '불러오는 중이에요…' : '다가오는 일정이 없어요.'}</div>`}
            ${(D().vacations || []).filter(v => v.end >= U.todayIso()).map(v => `<div class="row"><span class="time">☃️ 방학</span><div class="grow">${U.esc(v.name)} ${U.esc(v.start.slice(5).replace('-', '/'))} ~ ${U.esc(v.end.slice(5).replace('-', '/'))}</div></div>`).join('')}
          </div>
          <div class="card wide k-orange"><h2><span class="emo">📢</span>학교 홈페이지 새 소식${news ? `<span class="more" style="cursor:default">${U.esc(news.updatedAt || '')} 기준</span>` : ''}</h2>
            ${news ? (news.items.slice(0, 12).map((it, i) => { const isNew = U.diffDays(U.parse(it.date) || t, t) <= 5 && !D().newsSeen[it.url];
              return `<div class="row"><span class="time">${U.esc((it.date || '').slice(5).replace('-', '.'))}</span><span class="tag c-orange">${U.esc(it.board)}</span>
                <div class="grow"><a href="${U.esc(it.url)}" target="_blank" rel="noopener noreferrer" data-news="${i}">${U.esc(it.title)}</a>${isNew ? ' <span class="now-badge">새 글</span>' : ''}</div>
                <button class="btn small" data-addnews="${i}">+ 할 일</button></div>`; }).join(''))
              : '<div class="empty">폴더의 <b>학교소식받기</b>를 더블클릭하면 공지사항·가정통신문 새 글 제목을 가져와요. (제목과 날짜만 읽고, 로그인하거나 아무것도 보내지 않아요)</div>'}
          </div>
          ${(p.school.links || []).length && p.school.homepage ? `<div class="card wide k-yellow"><h2><span class="emo">🔗</span>학교 바로가기</h2>
            <div class="links">${p.school.links.map(l => `<a class="link-btn" href="${U.esc(p.school.homepage + l.path)}" target="_blank" rel="noopener noreferrer"><span>${U.esc(l.icon || '🔗')}</span>${U.esc(l.label)}</a>`).join('')}
            <a class="link-btn" href="${U.esc(p.school.homepage)}" target="_blank" rel="noopener noreferrer"><span>🏠</span>홈페이지</a>
            ${(D().cache.info || {}).tel ? `<a class="link-btn" href="tel:${U.esc(D().cache.info.tel.replace(/[^\d-]/g, ''))}"><span>📞</span>학교 전화</a>` : ''}</div>
            ${(D().cache.info || {}).tel ? `<p class="muted" style="margin:8px 0 0">📞 학교 대표 번호 ${U.esc(D().cache.info.tel)} (결석·조퇴 연락할 때)</p>` : ''}</div>` : ''}
        </div>`;
      root.querySelector('#s-reload').onclick = () => { School.refresh(true); App.toast('학교 정보를 새로 불러오고 있어요'); setTimeout(() => App.refresh(), 50); };
      root.querySelector('#s-notice').onclick = () => noticeModal('school');
      root.querySelectorAll('[data-cls]').forEach(b => b.onclick = () => {
        Store.setProfile({ classNo: b.dataset.cls });
        App.toast(`${b.dataset.cls}반 시간표를 불러올게요 📚`);
        loading = false; School.refresh(true); App.refresh();
      });
      const tc = root.querySelector('#tt-class');
      if (tc) tc.onclick = () => App.confirm('반을 다시 고를까요?', () => { Store.setProfile({ classNo: '' }); App.refresh(); });
      root.querySelector('#m-week').onclick = () => { mealWeek = mealWeek ? 0 : 1; App.refresh(); };
      root.querySelector('#m-fav').onclick = favModal;
      root.querySelectorAll('[data-news]').forEach(a => a.addEventListener('click', () => { D().newsSeen[news.items[+a.dataset.news].url] = 1; Store.save(); setTimeout(() => App.refresh(), 300); }));
      root.querySelectorAll('[data-addnews]').forEach(b => b.onclick = () => { const it = news.items[+b.dataset.addnews]; App.todoModal({ title: it.title.slice(0, 80), kind: 'submit', date: '', who: '' }); });
    }
  });
})();
