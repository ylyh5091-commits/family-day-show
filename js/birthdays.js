// 🎂 생일 · 기념일 달력: 친구 · 선생님 · 가족 · 할머니 할아버지 생신 · 기념일을 미리 챙겨요
// - 이름과 날짜는 이 휴대폰 안에만 저장돼요 (가족판은 가족 열쇠로 잠긴 앱 안). 마음 배달로도 보내지 않아요.
(function () {
  const D = () => Store.data;
  const list = () => (D().bdays = D().bdays || []);
  const KIND = {
    friend: { emo: '👫', label: '친구', word: '생일', ideas: ['축하 카드 만들어 주기 💌', '"생일 축하해!" 먼저 말해 주기 🎉', '같이 놀 때 좋아하는 놀이 양보하기 🤝'] },
    teacher: { emo: '🍎', label: '선생님', word: '생신', ideas: ['손편지 쓰기 ✉️', '선생님 얼굴 그려 드리기 🎨', '"감사합니다" 큰 소리로 인사하기 🙇'], note: '선생님께는 선물 대신 손편지·그림으로 마음을 전해요 (선물은 받으실 수 없어요).' },
    family: { emo: '🏠', label: '가족', word: '생일', ideas: ['깜짝 카드 준비하기 💌', '안마 쿠폰 만들기 💆', '축하 노래 연습하기 🎶'] },
    grand: { emo: '👵', label: '할머니·할아버지', word: '생신', ideas: ['영상통화로 축하 노래 불러 드리기 📞', '손편지 써서 보내기 ✉️', '"사랑해요, 건강하세요" 말하기 💗'], note: '음력 생신이면 올해 양력 날짜로 적어 주세요.' },
    anniv: { emo: '💍', label: '기념일', word: '기념일', ideas: ['가족 사진 한 장 찍기 📸', '고마운 점 한 가지씩 말하기 🙏', '같이 맛있는 거 먹기 🍰'] }
  };
  const t0 = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  function next(md) {   // 'MM-DD' → 다음에 오는 날짜
    const [m, d] = md.split('-').map(Number), t = t0();
    const at = (y) => { const leap = (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0; return new Date(y, m - 1, (m === 2 && d === 29 && !leap) ? 28 : d); };
    let x = at(t.getFullYear()); if (x < t) x = at(t.getFullYear() + 1); return x;
  }
  const dleft = (md) => Math.round((next(md) - t0()) / 86400000);
  const sorted = () => list().filter((b) => /^\d{2}-\d{2}$/.test(b.md)).map((b) => Object.assign({ left: dleft(b.md) }, b)).sort((a, b) => a.left - b.left);
  const title = (b) => `${U.esc(b.name)} ${b.kind === 'anniv' ? '' : (KIND[b.kind] || KIND.friend).word}`.trim();
  const dd = (n) => n === 0 ? '오늘!' : n === 1 ? '내일' : 'D-' + n;

  function editor(b) {
    const x = Object.assign({ kind: 'friend', name: '', md: '', memo: '' }, b || {});
    const val = x.md ? `${t0().getFullYear()}-${x.md}` : '';
    App.modal(`<h3 class="fun-font" style="font-size:24px">🎂 ${b ? '고치기' : '생일·기념일 넣기'}</h3>
      <label class="f">누구예요?</label><div class="ep-tags">${Object.keys(KIND).map((k) => `<button type="button" class="ep-tag${x.kind === k ? ' on' : ''}" data-k="${k}">${KIND[k].emo}<small>${KIND[k].label}</small></button>`).join('')}</div>
      <label class="f">이름 (예: 서연이, 담임 선생님, 외할머니)</label><input type="text" id="bd-name" maxlength="12" value="${U.esc(x.name)}" placeholder="이름 또는 별명">
      <label class="f">날짜</label><input type="date" id="bd-date" value="${val}">
      <p class="muted" id="bd-note"></p>
      <label class="f">좋아하는 것 메모 (선택)</label><input type="text" id="bd-memo" maxlength="40" value="${U.esc(x.memo)}" placeholder="예: 리본 머리핀, 딸기 케이크">
      <p class="err" id="bd-err"></p>
      <p class="muted">🔒 이름은 이 휴대폰에만 저장돼요.</p>
      <div class="act">${b ? '<button class="btn small danger" id="bd-del">지우기</button><span class="sp"></span>' : ''}<button class="btn" data-close>취소</button><button class="btn primary" id="bd-ok">저장 🎂</button></div>`,
      (m, close) => {
        let kind = x.kind;
        const note = () => { m.querySelector('#bd-note').textContent = KIND[kind].note || ''; };
        m.querySelectorAll('[data-k]').forEach((btn) => btn.onclick = () => { kind = btn.dataset.k; m.querySelectorAll('[data-k]').forEach((o) => o.classList.toggle('on', o === btn)); note(); });
        note();
        m.querySelector('#bd-ok').onclick = () => {
          const name = m.querySelector('#bd-name').value.trim(), v = m.querySelector('#bd-date').value;
          const err = !name ? '이름을 적어 줘!' : !/^\d{4}-\d{2}-\d{2}$/.test(v) ? '날짜를 골라 줘!' : '';
          if (err) { m.querySelector('#bd-err').textContent = err; return; }
          const o = { id: x.id || Store.uid(), kind, name, md: v.slice(5), memo: m.querySelector('#bd-memo').value.trim() };
          if (b) Object.assign(list().find((y) => y.id === b.id), o); else list().push(o);
          Store.save(); close(); App.toast('달력에 넣었어요 🎂'); App.refresh();
        };
        const del = m.querySelector('#bd-del');
        if (del) del.onclick = () => App.confirm('지울까요?', () => { D().bdays = list().filter((y) => y.id !== b.id); Store.save(); close(); App.refresh(); });
      });
  }

  function ideas(b) {
    const k = KIND[b.kind] || KIND.friend;
    App.modal(`<div style="text-align:center"><div style="font-size:56px">${b.left === 0 ? '🎉' : k.emo}</div>
      <h3 class="fun-font" style="font-size:22px">${title(b)} ${b.left === 0 ? '축하해요!' : dd(b.left)}</h3>
      ${b.memo ? `<p class="muted">💡 좋아하는 것: ${U.esc(b.memo)}</p>` : ''}</div>
      <p class="fun-font" style="margin:10px 0 6px">이렇게 마음을 전해 볼까?</p>
      <div class="bd-ideas">${k.ideas.map((t) => `<div>${t}</div>`).join('')}</div>
      ${k.note ? `<p class="muted">${k.note}</p>` : ''}
      <div class="act"><button class="btn" data-close>닫기</button><button class="btn primary" id="bd-todo">📝 준비 할 일에 넣기</button></div>`,
      (m, close) => {
        m.querySelector('#bd-todo').onclick = () => {
          const day = new Date(next(b.md)); day.setDate(day.getDate() - (b.left >= 2 ? 1 : 0));
          D().todos.push({ id: Store.uid(), title: `${b.name} ${k.word} 준비 ${k.emo}`, kind: 'prep', date: U.iso(day), who: 'kid', done: false, src: 'bday' });
          Store.save(); close(); App.toast('할 일에 넣었어요 📝'); App.refresh();
        };
      });
    if (b.left === 0) App.confetti(['🎂', '🎉', '🎈', '💖', '✨']);
  }

  // 홈: 2주 안에 다가오는 생일·기념일
  App.widget({
    order: 6,
    when: () => sorted().some((b) => b.left <= 14),
    html() {
      const soon = sorted().filter((b) => b.left <= 14).slice(0, 4);
      const today = soon.filter((b) => b.left === 0);
      return `<div class="card wide k-pink bd-card"><h2><span class="emo">🎂</span>${today.length ? '오늘은 축하하는 날!' : '곧 다가오는 생일·기념일'}</h2>
        <div class="bd-list">${soon.map((b) => `<button class="bd-row${b.left === 0 ? ' today' : ''}" data-bd="${b.id}"><span class="bd-emo">${(KIND[b.kind] || KIND.friend).emo}</span><span class="grow">${title(b)}</span><b>${dd(b.left)}</b></button>`).join('')}</div>
        <p class="muted" style="margin:6px 0 0">눌러서 어떻게 축하할지 골라 봐! 💝</p></div>`;
    },
    bind(box) { box.querySelectorAll('[data-bd]').forEach((x) => x.onclick = () => ideas(sorted().find((b) => b.id === x.dataset.bd))); }
  });

  // 재미 탭: 생일 달력 전체
  App.funCards.push({
    html() {
      const all = sorted();
      return `<div class="card wide k-pink bd-card"><h2><span class="emo">🎂</span>생일·기념일 달력 <button class="more" id="bd-add">+ 넣기</button></h2>
        ${all.length ? `<div class="bd-list">${all.map((b) => `<div class="bd-row"><span class="bd-emo">${(KIND[b.kind] || KIND.friend).emo}</span><span class="grow">${title(b)}<small>${+b.md.slice(0, 2)}월 ${+b.md.slice(3)}일${b.memo ? ' · ' + U.esc(b.memo) : ''}</small></span><b>${dd(b.left)}</b><button class="btn small" data-bdi="${b.id}">💝</button><button class="btn small" data-bde="${b.id}">✏️</button></div>`).join('')}</div>`
          : '<p class="muted">친구, 선생님, 할머니 할아버지 생신을 넣어 두면 2주 전부터 홈에서 알려 줘요 🎈</p>'}</div>`;
    },
    bind(root) {
      const add = root.querySelector('#bd-add'); if (add) add.onclick = () => editor();
      root.querySelectorAll('[data-bde]').forEach((x) => x.onclick = () => editor(list().find((b) => b.id === x.dataset.bde)));
      root.querySelectorAll('[data-bdi]').forEach((x) => x.onclick = () => ideas(sorted().find((b) => b.id === x.dataset.bdi)));
    }
  });
})();
