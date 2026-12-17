// 가족 마음: 편지, 기분 날씨, 기다려지는 것, 가방 챙기기, 할 일 나누기, 약속, 마음 보내기, 행복 온도
(function () {
  const D = () => Store.data;
  const name = () => Store.profile().childName;

  // 편지가 없는 날 엄마 아빠 대신 건네는 말
  const WARM = [
    '{call}, 너는 존재만으로 엄마 아빠의 자랑이야.',
    '실수해도 괜찮아. 다시 해 보는 {name}{i} 제일 멋져.',
    '오늘 친구에게 먼저 웃어 주는 하루가 되면 좋겠다.',
    '{call}, 힘든 일이 있으면 언제든 엄마 아빠한테 말해 줘. 늘 네 편이야.',
    '어제보다 한 뼘 더 자란 {name}, 오늘도 사랑해.',
    '오늘 점심 맛있게 먹고, 물도 많이 마시기!',
    '{call}, 궁금한 게 생기면 질문하는 게 진짜 용기야.',
    '모르는 건 부끄러운 게 아니야. 배우는 중이라는 뜻이야.',
    '오늘 하루 중 제일 재미있었던 일, 저녁에 꼭 들려줘.',
    '{call}, 너의 웃음소리는 우리 집 비타민이야.',
    '천천히 해도 괜찮아. 엄마 아빠는 기다릴 수 있어.',
    '오늘도 씩씩하게! 그래도 힘들면 쉬어 가도 돼.',
    '{name}{i} 그린 그림, 만든 것, 다 보고 싶어.',
    '친구가 속상해 보이면 "괜찮아?" 한마디 건네 보자.',
    '{call}, 세상에서 제일 소중한 사람은 바로 너야.'
  ];
  function fill(s) { const n = name(); return s.replace(/\{call\}/g, U.call(n)).replace(/\{name\}/g, n).replace(/\{i\}/g, U.iga(n).slice(n.length)); }
  const warm = (k) => { D().family.warmth = Math.min(200, (D().family.warmth || 0) + k); };
  U.warmth = () => Math.min(100, Math.round((36.5 + (D().family.warmth || 0)) * 10) / 10);

  // ---------- 편지 ----------
  function todaysLetters() {
    const iso = U.todayIso();
    let ls = D().letters.filter(l => l.date === iso);
    if (!ls.length) {
      // 날짜 없이 써 둔 편지는 엄마 것 하나, 아빠 것 하나씩 오늘로 배달
      ['mom', 'dad'].forEach(f => {
        const q = D().letters.find(l => !l.date && l.from === f);
        if (q) q.date = iso;
      });
      ls = D().letters.filter(l => l.date === iso);
      if (ls.length) Store.save();
    }
    return ls;
  }
  function openLetter(l) {
    const w = U.WHO[l.from] || U.WHO.both;
    if (!l.openedAt) { l.openedAt = new Date().toISOString(); warm(1); Store.save(); }
    App.modal(`<div class="letter"><div class="letter-from">${w.emoji} ${w.label}가 보낸 편지</div>
      <p class="letter-text">${U.esc(l.text).replace(/\n/g, '<br>')}</p>
      <div class="letter-sign">— 사랑하는 ${w.label}가</div></div>
      <div class="act"><button class="btn primary" data-close>고마워요 💖</button></div>`,
      (m) => { m.querySelector('[data-close]').addEventListener('click', () => App.refresh()); });
    App.confetti(['💌', '💖', '✨']);
  }
  App.widget({
    order: 10,
    html() {
      const ls = todaysLetters();
      if (!ls.length) {
        const s = fill(WARM[U.hash(U.todayIso()) % WARM.length]);
        return `<div class="card wide k-pink letter-card"><h2><span class="emo">💌</span>엄마 아빠의 한마디</h2>
          <p class="letter-text small">${U.esc(s)}</p><div class="letter-sign">— 엄마 아빠가</div></div>`;
      }
      return `<div class="card wide k-pink letter-card"><h2><span class="emo">💌</span>오늘의 편지가 도착했어요</h2>
        <div class="envelopes">${ls.map(l => {
          const w = U.WHO[l.from] || U.WHO.both;
          return `<button class="envelope ${l.openedAt ? 'opened' : ''}" data-letter="${l.id}"><span class="env-ico">${l.openedAt ? '💌' : '✉️'}</span>
            <span>${w.label} 편지</span><small>${l.openedAt ? '다시 읽기' : '눌러서 열어 봐!'}</small></button>`;
        }).join('')}</div></div>`;
    },
    bind(box) {
      box.querySelectorAll('[data-letter]').forEach(b => b.onclick = () => openLetter(D().letters.find(l => l.id === b.dataset.letter)));
    }
  });

  // ---------- 잠들기 전 좋았던 일 3가지 (저녁) ----------
  App.widget({
    order: 12,
    when: () => U.isEvening(),
    html() {
      const g = D().good[U.todayIso()] || ['', '', ''];
      return `<div class="card wide k-purple"><h2><span class="emo">🌙</span>오늘 좋았던 일 3가지</h2>
        <p class="muted">작은 일이라도 좋아. 적으면 별을 받고, 엄마 아빠가 내일 편지로 답장해 줄 거야.</p>
        ${[0, 1, 2].map(i => `<input type="text" class="good-in" data-i="${i}" maxlength="80" placeholder="${['친구랑 웃었던 일', '맛있게 먹은 것', '스스로 해낸 일'][i]}" value="${U.esc(g[i] || '')}" style="margin-top:8px">`).join('')}
        <div style="text-align:right;margin-top:10px"><button class="btn primary" id="good-save">저장하기 ✨</button></div></div>`;
    },
    bind(box) {
      box.querySelector('#good-save').onclick = () => {
        const iso = U.todayIso();
        const vals = [...box.querySelectorAll('.good-in')].map(i => i.value.trim());
        const first = !(D().good[iso] || []).some(Boolean);
        D().good[iso] = vals;
        Store.save();
        if (first && vals.some(Boolean)) { warm(1); App.star('좋았던 일 기록'); }
        else App.toast('저장했어요 🌙');
      };
    }
  });

  // ---------- 기분 날씨 ----------
  const MOODS = [
    { k: 'sun', e: '☀️', t: '맑음' }, { k: 'cloud', e: '⛅', t: '흐림' },
    { k: 'rain', e: '🌧️', t: '비' }, { k: 'storm', e: '⛈️', t: '천둥' }
  ];
  App.widget({
    order: 20,
    html() {
      const cur = D().moods[U.todayIso()];
      const m = MOODS.find(x => x.k === cur);
      return `<div class="card k-blue"><h2><span class="emo">🌈</span>오늘 마음 날씨는?</h2>
        <div class="moods">${MOODS.map(x => `<button class="mood ${cur === x.k ? 'on' : ''}" data-mood="${x.k}"><span>${x.e}</span>${x.t}</button>`).join('')}</div>
        <p class="muted" style="margin:8px 0 0">${m ? (cur === 'sun' ? '맑은 마음, 최고야! 😊' : cur === 'cloud' ? '조금 흐린 날도 있지. 괜찮아.' : '엄마 아빠가 꼭 안아 줄게. 💞') : '눌러서 오늘 기분을 알려 줘'}</p></div>`;
    },
    bind(box) {
      box.querySelectorAll('[data-mood]').forEach(b => b.onclick = () => {
        const k = b.dataset.mood;
        D().moods[U.todayIso()] = k;
        Store.save();
        if (k === 'rain' || k === 'storm') {
          App.modal(`<div style="text-align:center"><div style="font-size:56px">🫂</div>
            <h3 class="fun-font" style="font-size:22px">속상한 일이 있었구나</h3>
            <p>마음이 비 오는 날엔 혼자 참지 않아도 돼.<br>엄마 아빠한테 "안아 줘" 하고 말해 볼까?</p></div>
            <div class="act" style="justify-content:center"><button class="btn" data-close>나중에</button><button class="btn primary" id="hug">안아 줘요 하트 보내기 💞</button></div>`,
            (m, close) => { m.querySelector('#hug').onclick = () => { sendHeart('both', '꼭 안아 줘요 🫂'); close(); }; });
        } else if (k === 'sun') App.confetti(['☀️', '😊', '✨']);
        App.refresh();
      });
    }
  });

  // ---------- 오늘 기다려지는 것 ----------
  function lookingForward() {
    const out = [];
    const t = U.today(), iso = U.iso(t), dow = t.getDay();
    const p = Store.profile();
    const late = U.hour() >= 14;
    // 좋아하는 반찬
    const favs = D().family.favFoods || [];
    if (window.School && favs.length) {
      const day = late ? U.addDays(t, 1) : t;
      const items = School.mealItems(U.iso(day)) || [];
      const hit = items.filter(it => favs.some(f => f && it.name.includes(f)));
      if (hit.length) out.push(`😋 ${late ? '내일' : '오늘'} 급식에 좋아하는 <b>${U.esc(hit.map(h => h.name).join(', '))}</b> 나와요!`);
    }
    // 학원·활동
    U.activitiesOn(t).filter(a => a.kind === 'academy').forEach(a => out.push(`${U.esc(a.emoji)} 오늘은 <b>${U.esc(a.name)}</b> 하는 날!`));
    // 행사
    U.todosOn(iso, 'event').forEach(e => out.push(`🎉 오늘은 <b>${U.esc(e.title)}</b>!`));
    if (window.School) School.eventsOn(iso).forEach(e => out.push(`🏫 학교: <b>${U.esc(e)}</b>`));
    // 요일
    if (dow === 5) out.push('🎈 내일은 신나는 주말!');
    if (dow === 0 || dow === 6) out.push('🛝 오늘은 주말! 마음껏 놀자');
    // 약속
    D().promises.filter(x => !x.done && x.date).forEach(x => {
      const n = U.diffDays(t, U.parse(x.date));
      if (n >= 0 && n <= 3) out.push(`🤙 ${n === 0 ? '오늘' : n + '일 뒤'} 약속: <b>${U.esc(x.title)}</b>`);
    });
    // 방학·생일
    const vi = U.vacationInfo();
    if (vi && !vi.now && vi.days <= 14) out.push(`☃️ ${U.esc(vi.name)}까지 <b>${vi.days}일</b> 남았어요`);
    if (p.birthday) {
      const [mm, dd] = p.birthday.split('-').map(Number);
      let b = new Date(t.getFullYear(), mm - 1, dd);
      if (b < t) b = new Date(t.getFullYear() + 1, mm - 1, dd);
      const n = U.diffDays(t, b);
      if (n > 0 && n <= 14) out.push(`🎂 생일까지 <b>${n}일</b>!`);
    }
    const st = D().stars, left = (st.goal || 10) - (st.count % (st.goal || 10));
    if (left <= 3) out.push(`⭐ 별 <b>${left}개</b>만 더 모으면 보상!`);
    return out;
  }
  App.widget({
    order: 25,
    html() {
      const list = lookingForward();
      return `<div class="card k-orange"><h2><span class="emo">✨</span>오늘 기다려지는 것</h2>
        ${list.length ? list.slice(0, 5).map(x => `<div class="row"><div class="grow">${x}</div></div>`).join('') : '<div class="empty">오늘은 어떤 좋은 일이 생길까? 같이 찾아보자! 🔍</div>'}</div>`;
    }
  });

  // ---------- 가방 챙기기 ----------
  function bagTarget() { return U.hour() >= 15 ? U.addDays(U.today(), 1) : U.today(); }
  function bagItems(d) {
    const iso = U.iso(d);
    const items = [];
    U.activitiesOn(d).forEach(a => (a.prep || '').split(/[,·]/).map(s => s.trim()).filter(Boolean).forEach(s => items.push({ text: s, src: a.name })));
    U.todosOn(iso, 'prep').forEach(t => items.push({ text: t.title, src: '알림장' }));
    if (U.bagExtra) U.bagExtra(iso).forEach(x => items.push(x));
    const seen = new Set();
    return items.filter(i => !seen.has(i.text) && seen.add(i.text));
  }
  App.widget({
    order: 40,
    html() {
      const d = bagTarget(), iso = U.iso(d);
      const items = bagItems(d);
      const isTomorrow = iso !== U.todayIso();
      if (!items.length) return `<div class="card k-mint"><h2><span class="emo">🎒</span>${isTomorrow ? '내일' : '오늘'} 가방</h2><div class="empty">챙길 준비물이 없어요. 가방도 쉬는 날! 😌</div></div>`;
      const chk = D().bag.checked[iso] || [];
      const done = items.filter(i => chk.includes(i.text)).length;
      return `<div class="card k-mint"><h2><span class="emo">🎒</span>${isTomorrow ? '내일' : '오늘'} 가방 챙기기 <span class="more" style="cursor:default">${done}/${items.length}</span></h2>
        <div class="bar"><i style="width:${Math.round(done / items.length * 100)}%"></i></div>
        ${items.map(i => `<label class="check ${chk.includes(i.text) ? 'done' : ''}"><input type="checkbox" data-bag="${U.esc(i.text)}" ${chk.includes(i.text) ? 'checked' : ''}><span class="grow">${U.esc(i.text)}</span><span class="due">${U.esc(i.src)}</span></label>`).join('')}
        <p class="muted" style="margin:8px 0 0">${D().bag.rewarded[iso] ? '다 챙겼어! 별 받았어요 ⭐' : '다 챙기면 별 1개!'}</p></div>`;
    },
    bind(box) {
      box.querySelectorAll('[data-bag]').forEach(c => c.onchange = () => {
        const d = bagTarget(), iso = U.iso(d);
        const arr = new Set(D().bag.checked[iso] || []);
        c.checked ? arr.add(c.dataset.bag) : arr.delete(c.dataset.bag);
        D().bag.checked[iso] = [...arr];
        const all = bagItems(d).every(i => arr.has(i.text));
        if (all && !D().bag.rewarded[iso]) { D().bag.rewarded[iso] = true; warm(0.5); Store.save(); App.star('가방 다 챙기기'); }
        Store.save();
        App.refresh();
      });
    }
  });

  // ---------- 할 일 (아이 스스로 + 엄마 아빠 나누기) ----------
  const KIND = { prep: '🎒 준비물', homework: '✏️ 숙제', submit: '📝 제출', event: '🎉 행사', todo: '📌 할 일' };
  U.KIND = KIND;
  // calm=true: 아이가 보는 화면용 — 빨간 경고 대신 부드러운 말
  function dueLabel(iso, calm) {
    if (!iso) return '';
    const n = U.diffDays(U.today(), U.parse(iso));
    if (calm) {
      const txt = n < 0 ? '시간 날 때 해 보자' : n === 0 ? '오늘 하면 좋아요' : n === 1 ? '내일까지 천천히' : U.mdDow(U.parse(iso)) + '까지 여유';
      return `<span class="due calm">${txt}</span>`;
    }
    if (n < 0) return `<span class="due soon">${-n}일 지남</span>`;
    if (n === 0) return '<span class="due soon">오늘</span>';
    if (n === 1) return '<span class="due soon">내일</span>';
    return `<span class="due ${n <= 2 ? 'soon' : ''}">${U.mdDow(U.parse(iso))}</span>`;
  }
  U.dueLabel = dueLabel;

  // 할 일 추가·수정 창 (학교 알림장 등 다른 화면에서도 사용)
  App.todoModal = function (todo, onSave) {
    const t = Object.assign({ title: '', kind: 'todo', date: U.todayIso(), who: '' }, todo || {});
    App.modal(`<h3>${todo && todo.id ? '할 일 고치기' : '할 일 추가'}</h3>
      <label class="f">내용</label><input type="text" id="t-title" maxlength="80" value="${U.esc(t.title)}" placeholder="방과후 신청서 내기">
      <label class="f">종류</label><select id="t-kind">${Object.entries(KIND).map(([k, v]) => `<option value="${k}" ${t.kind === k ? 'selected' : ''}>${v}</option>`).join('')}</select>
      <label class="f">날짜 (준비물·행사는 그날, 제출은 마감일)</label><input type="date" id="t-date" value="${U.esc(t.date || '')}">
      <label class="f">누가 챙길까요?</label>
      <div class="seg" id="t-who">${[['', '정하지 않음'], ['kid', '🙋 스스로'], ['mom', '👩 엄마'], ['dad', '👨 아빠'], ['both', '같이']].map(([k, v]) => `<button type="button" data-w="${k}" class="${t.who === k ? 'on' : ''}">${v}</button>`).join('')}</div>
      <p class="err" id="t-err"></p>
      <div class="act">${todo && todo.id ? '<button class="btn danger" id="t-del">지우기</button><span style="flex:1"></span>' : ''}<button class="btn" data-close>취소</button><button class="btn primary" id="t-ok">저장</button></div>`,
      (m, close) => {
        let who = t.who;
        m.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { who = b.dataset.w; m.querySelectorAll('[data-w]').forEach(x => x.classList.toggle('on', x === b)); });
        const title = m.querySelector('#t-title');
        title.oninput = () => { m.querySelector('#t-err').textContent = ''; };
        m.querySelector('#t-ok').onclick = () => {
          if (!title.value.trim()) { m.querySelector('#t-err').textContent = '내용을 적어 주세요.'; title.focus(); return; }
          const obj = { title: title.value.trim(), kind: m.querySelector('#t-kind').value, date: m.querySelector('#t-date').value, who };
          if (todo && todo.id) Object.assign(todo, obj);
          else D().todos.push(Object.assign({ id: Store.uid(), done: false, src: 'manual' }, obj));
          Store.save(); close(); onSave ? onSave() : App.refresh();
        };
        const del = m.querySelector('#t-del');
        if (del) del.onclick = () => { D().todos = D().todos.filter(x => x.id !== todo.id); Store.save(); close(); onSave ? onSave() : App.refresh(); };
        setTimeout(() => title.focus(), 50);
      });
  };

  function doneTodo(t, checked) {
    t.done = checked;
    if (checked && !t.rewarded) {
      t.rewarded = true;
      if (t.who === 'kid' || t.kind === 'homework') { Store.save(); App.star(t.kind === 'homework' ? '숙제 끝!' : '스스로 해냈어'); return; }
      warm(0.5);
      App.toast(`${U.WHO[t.who] ? U.WHO[t.who].label : ''} 고마워요 💐 가족 온도가 올라갔어요`);
    }
    Store.save();
  }

  App.widget({
    order: 45,
    html() {
      const today = U.today();
      const mine = D().todos.filter(t => (t.kind === 'homework' || t.who === 'kid') && (!t.done || t.date === U.todayIso()))
        .filter(t => !t.date || U.diffDays(today, U.parse(t.date)) <= 1).sort((a, b) => (a.date || '').localeCompare(b.date || ''));
      if (!mine.length) return '';
      return `<div class="card k-yellow"><h2><span class="emo">✏️</span>${U.esc(name())}의 할 일</h2>
        ${mine.map(t => `<label class="check ${t.done ? 'done' : ''}"><input type="checkbox" data-todo="${t.id}" ${t.done ? 'checked' : ''}><span class="grow">${U.esc(t.title)}</span>${dueLabel(t.date, true)}</label>`).join('')}
        <p class="muted" style="margin:8px 0 0">하나씩 천천히 해도 괜찮아. 끝내면 별 1개씩! ⭐</p></div>`;
    },
    bind(box) { box.querySelectorAll('[data-todo]').forEach(c => c.onchange = () => { doneTodo(D().todos.find(x => x.id === c.dataset.todo), c.checked); App.refresh(); }); }
  });

  let virtual = {};
  App.widget({
    order: 50,
    html() {
      const today = U.today();
      const list = D().todos.filter(t => t.who !== 'kid' && t.kind !== 'homework' && t.kind !== 'event' && t.kind !== 'prep')
        .filter(t => !t.done && (!t.date || U.diffDays(today, U.parse(t.date)) <= 14))
        .concat(U.feeTodos ? U.feeTodos() : [])
        .sort((a, b) => (a.date || '9').localeCompare(b.date || '9'));
      virtual = Object.fromEntries(list.filter(t => t.virtual).map(t => [t.id, t]));
      return `<div class="card k-purple"><h2><span class="emo">🤝</span>엄마 아빠 할 일 나누기<button class="more" id="todo-add">+ 추가</button></h2>
        ${list.length ? list.slice(0, 6).map(t => `<div class="check"><input type="checkbox" data-todo="${t.id}"><span class="grow" data-edit="${t.id}" style="cursor:pointer">${U.esc(t.title)}</span>${dueLabel(t.date, true)}<button class="who-btn" data-who="${t.id}">${t.who ? U.whoChip(t.who) : '<span class="tag c-orange">누가?</span>'}</button></div>`).join('')
          : '<div class="empty">챙길 일이 없어요. 오늘은 같이 쉬어요 ☕</div>'}
        <p class="muted" style="margin:8px 0 0">이름표를 누르면 맡을 사람이 바뀌어요</p></div>`;
    },
    bind(box) {
      box.querySelector('#todo-add').onclick = () => App.todoModal({ who: '', kind: 'submit' });
      box.querySelectorAll('[data-todo]').forEach(c => c.onchange = () => {
        const v = virtual[c.dataset.todo];
        if (v) { // 수강료: 이번 달 낸 것으로 표시
          D().feePaid[v.id.slice(4)] = true; warm(0.5); Store.save();
          App.toast(`${U.WHO[v.who] ? U.WHO[v.who].label + ' ' : ''}고마워요 💐 수강료 챙김 완료`);
        } else doneTodo(D().todos.find(x => x.id === c.dataset.todo), c.checked);
        App.refresh();
      });
      box.querySelectorAll('[data-edit]').forEach(s => s.onclick = () => {
        const v = virtual[s.dataset.edit];
        if (v) { const a = D().activities.find(x => v.id.slice(4).startsWith(x.id)); if (a && App.activityModal) App.activityModal(a); return; }
        App.todoModal(D().todos.find(x => x.id === s.dataset.edit));
      });
      box.querySelectorAll('[data-who]').forEach(b => b.onclick = () => {
        if (virtual[b.dataset.who]) { App.toast('수강료 담당은 일정 탭의 활동에서 정해요'); return; }
        const t = D().todos.find(x => x.id === b.dataset.who);
        const order = ['', 'mom', 'dad', 'both'];
        t.who = order[(order.indexOf(t.who || '') + 1) % order.length];
        Store.save(); App.refresh();
      });
    }
  });

  // ---------- 약속 ----------
  App.promiseModal = function (pr) {
    const x = Object.assign({ title: '', date: '', who: 'both' }, pr || {});
    App.modal(`<h3>🤙 약속 ${pr ? '고치기' : '만들기'}</h3>
      <label class="f">무슨 약속?</label><input type="text" id="p-title" maxlength="60" value="${U.esc(x.title)}" placeholder="토요일에 눈썰매장 가기">
      <label class="f">언제?</label><input type="date" id="p-date" value="${U.esc(x.date)}">
      <label class="f">누구랑?</label><select id="p-who"><option value="both">엄마·아빠</option><option value="mom" ${x.who === 'mom' ? 'selected' : ''}>엄마</option><option value="dad" ${x.who === 'dad' ? 'selected' : ''}>아빠</option></select>
      <p class="err" id="p-err"></p>
      <div class="act">${pr ? '<button class="btn danger" id="p-del">지우기</button><span style="flex:1"></span>' : ''}<button class="btn" data-close>취소</button><button class="btn primary" id="p-ok">저장</button></div>`,
      (m, close) => {
        const ti = m.querySelector('#p-title');
        ti.oninput = () => m.querySelector('#p-err').textContent = '';
        m.querySelector('#p-ok').onclick = () => {
          if (!ti.value.trim()) { m.querySelector('#p-err').textContent = '약속 내용을 적어 주세요.'; return; }
          const o = { title: ti.value.trim(), date: m.querySelector('#p-date').value, who: m.querySelector('#p-who').value };
          if (pr) Object.assign(pr, o); else D().promises.push(Object.assign({ id: Store.uid(), done: false }, o));
          Store.save(); close(); App.refresh();
        };
        const del = m.querySelector('#p-del');
        if (del) del.onclick = () => { D().promises = D().promises.filter(p => p.id !== pr.id); Store.save(); close(); App.refresh(); };
      });
  };
  App.widget({
    order: 60,
    html() {
      const t = U.today();
      const list = D().promises.filter(p => !p.done).sort((a, b) => (a.date || '9').localeCompare(b.date || '9'));
      return `<div class="card k-orange"><h2><span class="emo">🤙</span>엄마 아빠랑 한 약속<button class="more" id="pr-add">+ 약속</button></h2>
        ${list.length ? list.slice(0, 4).map(p => {
          const n = p.date ? U.diffDays(t, U.parse(p.date)) : null;
          return `<div class="row"><div class="grow" data-pedit="${p.id}" style="cursor:pointer"><span class="ttl">${U.esc(p.title)}</span>
            <div class="prep">${U.WHO[p.who] ? U.WHO[p.who].label + '랑' : ''} ${n == null ? '' : n > 0 ? `· ${n}일 남았어요` : n === 0 ? '· 바로 오늘!' : '· 날짜가 지났어요'}</div></div>
            <button class="btn small" data-pdone="${p.id}">지켰어요!</button></div>`;
        }).join('') : '<div class="empty">아직 약속이 없어요. 같이 하고 싶은 걸 약속해 봐요!</div>'}</div>`;
    },
    bind(box) {
      box.querySelector('#pr-add').onclick = () => App.promiseModal();
      box.querySelectorAll('[data-pedit]').forEach(b => b.onclick = () => App.promiseModal(D().promises.find(p => p.id === b.dataset.pedit)));
      box.querySelectorAll('[data-pdone]').forEach(b => b.onclick = () => {
        const p = D().promises.find(x => x.id === b.dataset.pdone);
        p.done = true; p.doneAt = U.todayIso(); warm(3); Store.save();
        App.confetti(['🤙', '💖', '🎉']); App.toast('약속을 지켰어요! 가족 온도 +3°'); App.refresh();
      });
    }
  });

  // ---------- 마음 보내기 ----------
  // (마음 우체통 화면은 mailbox.js — 여기서는 보내기 기능만)
  function sendHeart(to, msg, extra) {
    D().hearts.unshift(Object.assign({ id: Store.uid(), at: new Date().toISOString(), to, msg, seen: false }, extra || {}));
    // 손그림은 용량이 커서 최근 40장까지만 보관
    let n = 0; D().hearts.forEach(h => { if (h.drawing && ++n > 40) delete h.drawing; });
    D().hearts = D().hearts.slice(0, 300);
    warm(0.5); Store.save();
    App.confetti(['💖', '💗', '💕', '🎀', '🌷']);
    App.toast(`${U.WHO[to].label}에게 마음이 도착했어요 💖`);
  }
  App.sendHeart = sendHeart;
  U.addWarmth = warm;

  // ---------- 가족 행복 온도 ----------
  App.widget({
    order: 70,
    html() {
      const w = U.warmth();
      const pct = Math.round((w - 36.5) / (100 - 36.5) * 100);
      return `<div class="card k-orange"><h2><span class="emo">🌡️</span>우리 가족 행복 온도</h2>
        <div class="thermo"><div class="big">${w.toFixed(1)}°</div><div class="bar warm"><i style="width:${Math.max(3, pct)}%"></i></div></div>
        <p class="muted" style="margin:8px 0 0">${w >= 100 ? '🎉 100° 달성! 가족 파티를 열어요!' : '편지·하트·지킨 약속·좋았던 일이 모이면 올라가요. 100°면 가족 파티!'}</p>
        ${w >= 100 ? '<button class="btn primary" id="party" style="margin-top:8px">파티 했어요! 다시 시작 🎊</button>' : ''}</div>`;
    },
    bind(box) {
      const b = box.querySelector('#party');
      if (b) b.onclick = () => { D().family.warmth = 0; D().family.parties = (D().family.parties || 0) + 1; Store.save(); App.confetti(['🎊', '🎉', '🥳', '🍰']); App.refresh(); };
    }
  });

  // ---------- 특별한 날 배너 ----------
  App.special = function (el) {
    const p = Store.profile();
    const t = U.today();
    const msgs = [];
    if (p.birthday) {
      const [mm, dd] = p.birthday.split('-').map(Number);
      if (t.getMonth() + 1 === mm && t.getDate() === dd) msgs.push(`🎂 생일 축하해, ${U.call(p.childName)}! 태어나 줘서 고마워 💖`);
    }
    const vi = U.vacationInfo();
    if (vi && vi.now && vi.days >= 0 && (Store.data.vacations || []).some(v => v.start === U.iso(t))) msgs.push(`☃️ 오늘부터 ${U.esc(vi.name)}! 신나게 놀자!`);
    if (!msgs.length) return;
    el.innerHTML = `<div class="special">${msgs.map(m => `<div>${m}</div>`).join('')}</div>`;
    const key = 'special-shown-' + U.iso(t);
    if (!sessionStorage.getItem(key)) { sessionStorage.setItem(key, '1'); setTimeout(() => App.confetti(['🎂', '🎉', '💖', '🎈']), 300); }
  };
})();
