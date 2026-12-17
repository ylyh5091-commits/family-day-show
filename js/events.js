// 🎄 크리스마스 달력 · 🎟️ 쿠폰함 · 🎍 새해 소원 · 🤫 엄마 아빠 생일 비밀 미션 · 🧩 방학 빙고 · 🎂 가족 기념일
(function () {
  const D = () => Store.data;
  const name = () => Store.profile().childName;

  // ---------- 쿠폰 ----------
  function giveCoupon(text, from) {
    D().coupons.unshift({ id: Store.uid(), text, from: from || 'both', at: new Date().toISOString(), used: '' });
    D().coupons = D().coupons.slice(0, 100);
  }
  U.giveCoupon = giveCoupon;

  // ---------- 🎄 크리스마스 달력 (12/1~12/25) ----------
  const ADVENT = [
    ['💌', '칭찬', '오늘의 칭찬: 너는 웃을 때 제일 예뻐!'], ['🎟️', '쿠폰', '숙제 5분 늦게 하기 쿠폰'], ['🎯', '미션', '엄마 아빠를 10초 동안 꼭 안아 주기'],
    ['🍪', '쿠폰', '간식 하나 더 쿠폰'], ['💌', '칭찬', '오늘의 칭찬: 너의 상냥한 말이 우리 집을 따뜻하게 해'], ['🎯', '미션', '오늘 친구 한 명에게 칭찬해 주기'],
    ['🎟️', '쿠폰', '잠들기 전 책 한 권 더 읽어 주기 쿠폰'], ['🎯', '미션', '창문에 입김 그림 그려 보기'], ['💌', '칭찬', '오늘의 칭찬: 줄넘기하는 너, 정말 멋져!'],
    ['🎟️', '쿠폰', '저녁 메뉴 고르기 쿠폰'], ['🎯', '미션', '크리스마스 카드 한 장 그리기'], ['💌', '칭찬', '오늘의 칭찬: 너는 우리 가족의 햇살이야'],
    ['🎟️', '쿠폰', '엄마 아빠랑 춤추기 10분 쿠폰'], ['🎯', '미션', '가족에게 고마운 점 하나씩 말하기'], ['🍫', '쿠폰', '코코아 타 먹기 쿠폰'],
    ['🎯', '미션', '종이 눈송이 오리기'], ['💌', '칭찬', '오늘의 칭찬: 그림 그릴 때 반짝이는 눈이 최고야'], ['🎟️', '쿠폰', '주말 영화 고르기 쿠폰'],
    ['🎯', '미션', '산타에게 편지 쓰기 ✉️'], ['💌', '칭찬', '오늘의 칭찬: 어려워도 끝까지 하는 네가 자랑스러워'], ['🎟️', '쿠폰', '30분 더 놀기 쿠폰'],
    ['🎯', '미션', '트리에 다는 장식 하나 만들기'], ['💌', '칭찬', '오늘의 칭찬: 엄마 아빠는 너를 하늘만큼 땅만큼 사랑해'], ['🎟️', '쿠폰', '내일 아침 메뉴 고르기 쿠폰'],
    ['🎄', '선물', '메리 크리스마스! 오늘은 엄마 아빠가 제일 크게 안아 줄게 🎁']
  ];
  function openAdvent(day) {
    const iso = U.todayIso().slice(0, 8) + String(day).padStart(2, '0');
    const [e, kind, text] = ADVENT[day - 1];
    if (!D().advent[iso]) {
      D().advent[iso] = true;
      if (kind === '쿠폰') giveCoupon(text, 'both');
      Store.save();
    }
    App.modal(`<div class="reply-open"><div class="reply-big">${e}</div>
      <div class="fun-font" style="font-size:20px;color:var(--pink-ink)">12월 ${day}일 · ${kind}</div>
      <p class="letter-text small">${U.esc(text)}</p>
      ${kind === '쿠폰' ? '<p class="muted">🎟️ 쿠폰함(재미 탭)에 쏙 들어갔어요!</p>' : ''}</div>
      <div class="act" style="justify-content:center"><button class="btn primary" data-close>좋아요 🎄</button></div>`,
      m => m.querySelector('[data-close]').addEventListener('click', () => App.refresh()));
    App.confetti(['🎄', '⭐', '❄️', '🎁']);
  }
  App.widget({
    order: 8,
    when: () => U.today().getMonth() === 11 && U.today().getDate() <= 25,
    html() {
      const today = U.today().getDate(), ym = U.todayIso().slice(0, 8);
      return `<div class="card wide advent-card"><h2><span class="emo">🎄</span>크리스마스 달력 <span class="more" style="cursor:default">크리스마스까지 D-${25 - today || 'DAY'}</span></h2>
        <div class="advent">${[...Array(25)].map((_, i) => { const d = i + 1, iso = ym + String(d).padStart(2, '0'), opened = D().advent[iso];
          const st = opened ? 'open' : d < today ? 'past' : d === today ? 'today' : 'lock';
          return `<button class="adv ${st}" data-adv="${d}" ${st === 'lock' ? 'aria-disabled="true"' : ''}>${opened ? ADVENT[i][0] : d === 25 ? '🎁' : d}</button>`; }).join('')}</div>
        <p class="muted" style="margin:6px 0 0">하루에 한 칸! 지난 날 칸도 열 수 있어요 ❄️</p></div>`;
    },
    bind(box) {
      box.querySelectorAll('[data-adv]').forEach(b => b.onclick = () => {
        const d = +b.dataset.adv;
        if (d > U.today().getDate()) { b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope'); App.toast(`${d}일에 열 수 있어요. 조금만 기다려 줘 🤫`); return; }
        openAdvent(d);
      });
    }
  });

  // ---------- 🎍 새해 소원 (12/26~1/5) ----------
  const newYearKey = () => { const t = U.today(); return String(t.getMonth() === 11 ? t.getFullYear() + 1 : t.getFullYear()); };
  App.widget({
    order: 9,
    when: () => { const t = U.today(); return (t.getMonth() === 11 && t.getDate() >= 26) || (t.getMonth() === 0 && t.getDate() <= 5); },
    html() {
      D().newYear = D().newYear || {};
      const w = D().newYear[newYearKey()] || ['', '', ''];
      return `<div class="card wide k-yellow"><h2><span class="emo">🎍</span>${newYearKey()}년 새해 소원 3가지</h2>
        ${[0, 1, 2].map(i => `<input type="text" class="good-in" data-ny="${i}" maxlength="40" value="${U.esc(w[i] || '')}" placeholder="${['올해 꼭 해 보고 싶은 것', '올해 배우고 싶은 것', '우리 가족에게 바라는 것'][i]}">`).join('')}
        <button class="btn primary small" id="ny-save" style="margin-top:8px">소원 빌기 🌅</button></div>`;
    },
    bind(box) {
      box.querySelector('#ny-save').onclick = () => {
        const v = [...box.querySelectorAll('[data-ny]')].map(x => x.value.trim());
        if (!v.some(Boolean)) { App.toast('소원을 하나 이상 적어 줘!'); return; }
        D().newYear[newYearKey()] = v; Store.save(); App.confetti(['🌅', '🎍', '✨']); App.toast('새해 소원이 하늘에 닿았어요 🌅');
      };
    }
  });

  // ---------- 🤫 엄마 아빠 생일 비밀 미션 (7일 전부터) ----------
  function parentBday() {
    const f = D().family, t = U.today(), out = [];
    [['mom', f.momBirthday], ['dad', f.dadBirthday]].forEach(([w, md]) => {
      if (!/^\d{2}-\d{2}$/.test(md || '')) return;
      let d = new Date(t.getFullYear(), +md.slice(0, 2) - 1, +md.slice(3));
      if (U.diffDays(t, d) < 0) d = new Date(t.getFullYear() + 1, d.getMonth(), d.getDate());
      const n = U.diffDays(t, d);
      if (n <= 7) out.push({ w, n });
    });
    return out;
  }
  App.widget({
    order: 7,
    when: () => parentBday().length > 0,
    html() {
      return parentBday().map(({ w, n }) => `<div class="card wide k-blue secret-card"><h2><span class="emo">🤫</span>${n === 0 ? `오늘은 ${U.WHO[w].label} 생일!` : `비밀 미션 · ${U.WHO[w].label} 생일 D-${n}`}</h2>
        <p class="fun-font" style="font-size:19px;margin:4px 0">${n === 0 ? `${U.WHO[w].label}에게 "생일 축하해요!" 하고 꼭 안아 주기 🎂` : `${U.WHO[w].label} 몰래 생일 카드를 만들어 보자! 쉿~`}</p>
        <button class="btn primary small" data-bd="${w}">💌 몰래 카드 만들기</button></div>`).join('');
    },
    bind(box) { box.querySelectorAll('[data-bd]').forEach(b => b.onclick = () => App.mailComposer({ to: b.dataset.bd, theme: 'ribbon', stickers: ['🎂', '🎀', '💖'], msg: `${U.WHO[b.dataset.bd].label} 생일 축하해요! 🎂` })); }
  });

  // ---------- 🧩 방학 빙고 ----------
  const BINGO = {
    winter: ['⛄ 눈사람 만들기', '📚 책 5권 읽기', '🍠 군고구마 먹기', '🎿 눈썰매 타기', '🧤 장갑 끼고 산책', '🍳 요리 도와주기', '✉️ 친구에게 편지', '🧹 내 방 정리', '🎨 겨울 그림 그리기', '🤸 줄넘기 200개', '🎬 가족 영화의 밤', '🧩 퍼즐 완성', '🌅 해돋이 보기', '🎲 보드게임 대결', '🛁 거품 목욕', '📔 방학 일기 3번'],
    summer: ['🏊 물놀이', '🍉 수박 먹기', '🐞 곤충 관찰', '⭐ 별 보기', '📚 책 5권 읽기', '🍦 아이스크림 만들기', '🎨 여름 그림', '🤸 줄넘기 200개', '🎬 가족 영화의 밤', '🧹 내 방 정리', '🍳 요리 도와주기', '✉️ 친구에게 편지', '🌻 식물 키우기', '🏕️ 거실 캠핑', '🎲 보드게임 대결', '📔 방학 일기 3번']
  };
  const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  function bingoVac() {
    const t = U.todayIso();
    return (D().vacations || []).find(v => v.end >= t && U.diffDays(U.today(), U.parse(v.start)) <= 7) || null;
  }
  function board(v) {
    let b = D().bingo[v.id];
    if (!b) {
      const pool = (/여름/.test(v.name) ? BINGO.summer : BINGO.winter).slice();
      let h = U.hash(v.id);
      const cells = [];
      while (cells.length < 9) { h = (h * 9301 + 49297) % 233280; cells.push(pool.splice(h % pool.length, 1)[0]); }
      b = D().bingo[v.id] = { cells, done: [], lines: 0, full: false };
      Store.save();
    }
    return b;
  }
  App.funCards.push({
    html() {
      const v = bingoVac();
      if (!v) return '';
      const b = board(v), lines = LINES.filter(l => l.every(i => b.done.includes(i))).length;
      return `<div class="card wide k-mint"><h2><span class="emo">🧩</span>${U.esc(v.name)} 빙고 <span class="more" style="cursor:default">빙고 ${lines}줄 · 한 줄마다 별 ⭐</span></h2>
        <div class="bingo">${b.cells.map((c, i) => `<button class="bg-cell ${b.done.includes(i) ? 'on' : ''}" data-bg="${i}">${U.esc(c)}</button>`).join('')}</div>
        <p class="muted" style="margin:8px 0 0">다 채우면 🎉 엄마 아빠의 큰 선물! 다시 누르면 취소돼요.</p></div>`;
    },
    bind(root) {
      root.querySelectorAll('[data-bg]').forEach(x => x.onclick = () => {
        const v = bingoVac(), b = board(v), i = +x.dataset.bg;
        b.done = b.done.includes(i) ? b.done.filter(y => y !== i) : b.done.concat(i);
        const lines = LINES.filter(l => l.every(k => b.done.includes(k))).length;
        if (lines > b.lines) { for (let k = b.lines; k < lines; k++) Store.addStar('방학 빙고 한 줄'); App.confetti(['🧩', '⭐', '🎉']); App.toast(`빙고! ⭐ 별을 받았어요`); }
        b.lines = Math.max(b.lines, lines);
        if (b.done.length === 9 && !b.full) { b.full = true; giveCoupon('🎉 빙고 완성! 소원 하나 들어주기 쿠폰', 'both'); App.confetti(['🎉', '🏆', '💖', '🌟']); App.toast('빙고판 완성! 쿠폰함을 열어 봐 🎟️'); }
        Store.save(); App.refresh();
      });
    }
  });

  // ---------- 🎟️ 쿠폰함 (재미 탭) ----------
  App.funCards.push({
    html() {
      const live = D().coupons.filter(c => !c.used), used = D().coupons.filter(c => c.used).length;
      return `<div class="card wide k-pink"><h2><span class="emo">🎟️</span>내 쿠폰함 <span class="more" style="cursor:default">${live.length}장${used ? ` · 쓴 쿠폰 ${used}장` : ''}</span></h2>
        ${live.length ? `<div class="coupons">${live.map(c => `<div class="coupon"><div class="cp-l">${U.WHO[c.from] ? U.WHO[c.from].emoji : '🎁'}</div><div class="cp-t">${U.esc(c.text)}</div><button class="btn small primary" data-cp="${c.id}">쓰기</button></div>`).join('')}</div>`
          : '<div class="empty">아직 쿠폰이 없어요. 크리스마스 달력, 빙고, 엄마 아빠 선물로 생겨요 🎁</div>'}</div>`;
    },
    bind(root) {
      root.querySelectorAll('[data-cp]').forEach(b => b.onclick = () => App.confirm('이 쿠폰을 지금 쓸까요? 엄마 아빠에게 보여 줘!', () => {
        const c = D().coupons.find(x => x.id === b.dataset.cp); c.used = new Date().toISOString(); Store.save(); App.confetti(['🎟️', '🎉']); App.toast('쿠폰 사용! 엄마 아빠에게 보여 줘 😊'); App.refresh();
      }));
    }
  });

  // ---------- 엄마아빠: 쿠폰 선물 · 가족 기념일 ----------
  App.parentCards.push({
    html() {
      const f = D().family;
      return `<div class="card k-orange"><h2><span class="emo">🎟️</span>쿠폰 선물하기</h2>
        <div class="hearts">${['🍦 아이스크림 쿠폰', '🎮 30분 더 놀기', '📺 영화 고르기', '🛌 늦잠 쿠폰', '🍽️ 저녁 메뉴 고르기', '🤗 무제한 안아 주기'].map(x => `<button class="heart-btn small" data-gc="${U.esc(x)}">${x}</button>`).join('')}</div>
        <input type="text" id="gc-text" maxlength="40" placeholder="직접 쓰기 (예: 문구점 같이 가기)" style="margin-top:8px">
        <div class="act" style="margin-top:8px"><button class="btn small primary" id="gc-ok">쿠폰 보내기 🎟️</button></div>
        <p class="muted" style="margin:4px 0 0">쓰지 않은 쿠폰 ${D().coupons.filter(c => !c.used).length}장 · 쓴 쿠폰 ${D().coupons.filter(c => c.used).length}장</p></div>
        <div class="card k-blue"><h2><span class="emo">🎂</span>가족 기념일</h2>
        <label class="f">엄마 생일 (MM-DD)</label><input type="text" id="fd-mom" maxlength="5" placeholder="예: 05-03" value="${U.esc(f.momBirthday || '')}">
        <label class="f">아빠 생일 (MM-DD)</label><input type="text" id="fd-dad" maxlength="5" placeholder="예: 09-21" value="${U.esc(f.dadBirthday || '')}">
        <p class="muted" style="margin:6px 0">생일 7일 전부터 ${U.esc(name())} 화면에 '🤫 비밀 미션'이 떠서 몰래 카드를 만들 수 있어요.</p>
        <p class="err" id="fd-err"></p><button class="btn small primary" id="fd-ok">저장</button></div>`;
    },
    bind(root) {
      let pick = '';
      root.querySelectorAll('[data-gc]').forEach(b => b.onclick = () => { pick = b.dataset.gc; root.querySelector('#gc-text').value = pick; });
      root.querySelector('#gc-ok').onclick = () => {
        const t = root.querySelector('#gc-text').value.trim();
        if (!t) { App.toast('쿠폰 내용을 골라 주세요'); return; }
        giveCoupon(t, 'both'); Store.save(); App.toast(`${name()} 쿠폰함에 쏙! 🎟️`); App.refresh();
      };
      root.querySelector('#fd-ok').onclick = () => {
        const ok = v => !v || /^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(v);
        const m = root.querySelector('#fd-mom').value.trim(), d = root.querySelector('#fd-dad').value.trim();
        if (!ok(m) || !ok(d)) { root.querySelector('#fd-err').textContent = '05-03 처럼 월-일로 적어 주세요.'; return; }
        D().family.momBirthday = m; D().family.dadBirthday = d; Store.save(); App.toast('저장했어요 🎂');
      };
    }
  });
})();
