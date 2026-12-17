// 💭 오늘의 질문(가족 마음 맞히기) · 🌠 소원 별 · 🎁 서프라이즈 선물 상자 · 📖 엄마아빠 마음 사전
// 아이가 답한 '먹고 싶은 것·갖고 싶은 것'은 엄마아빠 공간에만 조용히 모여요 (아이 화면엔 목록이 없어요)
(function () {
  const D = () => Store.data;
  const name = () => Store.profile().childName;

  // kind: heart(엄마 아빠가 맞히기) · food/gift/play(마음 사전에도 기록)
  const QS = [
    ['heart', '오늘 제일 좋았던 시간은?', ['🏫 학교', '🤸 학원', '🏠 집', '🍱 급식']],
    ['food', '지금 제일 먹고 싶은 건?', ['🍕 피자', '🍗 치킨', '🍓 딸기', '🍰 케이크']],
    ['heart', '내가 제일 좋아하는 색은?', ['💗 분홍', '💜 보라', '💙 하늘', '💛 노랑']],
    ['gift', '선물 받는다면 뭐가 좋아?', ['🧸 인형', '📚 책', '🎨 그림 도구', '💄 꾸미기 세트']],
    ['play', '주말에 같이 하고 싶은 건?', ['🎬 영화 보기', '🌳 산책·공원', '🍪 쿠키 굽기', '🎲 보드게임']],
    ['heart', '나를 제일 웃게 하는 건?', ['😂 아빠 장난', '🤗 엄마 포옹', '🐶 귀여운 동물', '🎵 노래']],
    ['food', '저녁에 먹고 싶은 메뉴는?', ['🍛 카레', '🍝 스파게티', '🥩 고기', '🍜 국수']],
    ['heart', '요즘 내 기분 색깔은?', ['🌈 무지개', '☀️ 햇살', '☁️ 구름', '🌙 달빛']],
    ['gift', '방에 생기면 좋겠는 건?', ['💡 무드등', '🪴 작은 화분', '🖼️ 예쁜 액자', '🧺 인형 바구니']],
    ['play', '가 보고 싶은 곳은?', ['🐬 수족관', '🦁 동물원', '🎢 놀이공원', '🏖️ 바다']],
    ['heart', '내 보물 1호는?', ['🧸 애착 인형', '📒 일기장', '🎀 머리핀', '👨‍👩‍👧‍👦 우리 가족']],
    ['food', '간식으로 최고는?', ['🍦 아이스크림', '🍩 도넛', '🍫 초콜릿', '🍡 떡꼬치']],
    ['heart', '나는 커서 뭐가 될까?', ['🎨 화가', '👩‍⚕️ 의사', '👩‍🏫 선생님', '🎤 가수']],
    ['play', '엄마 아빠랑 하고 싶은 놀이는?', ['🙈 숨바꼭질', '💃 춤추기', '🃏 카드놀이', '📖 책 읽어 주기']],
    ['heart', '오늘 학교에서 내 기분은?', ['😆 신났어', '😊 좋았어', '😐 그냥 그래', '🥺 조금 속상']],
    ['gift', '크리스마스에 받고 싶은 건?', ['🧩 블록·퍼즐', '👗 예쁜 옷', '📱 꾸미기 스티커', '🎒 새 가방']],
    ['heart', '나랑 제일 닮은 동물은?', ['🐰 토끼', '🐱 고양이', '🐿️ 다람쥐', '🦄 유니콘']],
    ['play', '비 오는 날 하고 싶은 건?', ['🎬 영화', '🧁 베이킹', '🏰 이불 성 쌓기', '🎨 그림 그리기']]
  ];
  const KIND_LABEL = { food: '🍰 먹고 싶어', gift: '🎁 갖고 싶어', play: '🎡 해 보고 싶어' };
  U.WISH_KIND = KIND_LABEL;
  const todayQ = (iso) => { const i = U.hash((iso || U.todayIso()) + 'q') % QS.length; return { i, kind: QS[i][0], q: QS[i][1], opts: QS[i][2] }; };
  U.todayQ = todayQ;

  function addWish(kind, text, src) {
    D().wishes.unshift({ id: Store.uid(), at: new Date().toISOString(), kind, text: String(text).slice(0, 60), src, status: 'new' });
    D().wishes = D().wishes.slice(0, 200);
  }

  // ---------- 아이: 오늘의 질문 ----------
  App.widget({
    order: 15,
    html() {
      const iso = U.todayIso(), q = todayQ(iso), a = D().answers[iso];
      if (!a) return `<div class="card wide k-purple q-card"><h2><span class="emo">💭</span>오늘의 질문</h2>
        <p class="q-text">${U.esc(q.q)}</p>
        <div class="q-opts">${q.opts.map((o, i) => `<button class="q-opt" data-qo="${i}">${U.esc(o)}</button>`).join('')}</div>
        <p class="muted" style="margin:6px 0 0">${q.kind === 'heart' ? '🤫 엄마 아빠가 내 답을 맞혀 볼 거야!' : '마음 가는 대로 골라 봐!'}</p></div>`;
      const g = a.guess || {};
      const res = ['mom', 'dad'].filter(w => g[w] != null).map(w => {
        const ok = g[w] === a.pick;
        return `<div class="q-res ${ok ? 'ok' : ''}">${U.WHO[w].emoji} ${U.WHO[w].label}: ${U.esc(q.opts[g[w]] || '')} ${ok ? '<b>통했다! 💞</b>' : '<span class="muted">아깝다~</span>'}</div>`;
      }).join('');
      return `<div class="card wide k-purple q-card"><h2><span class="emo">💭</span>오늘의 질문</h2>
        <p class="q-text">${U.esc(q.q)}</p>
        <div class="q-mine">내 답: <b>${U.esc(q.opts[a.pick] || a.text || '')}</b></div>
        ${q.kind === 'heart' ? (res || '<p class="muted">🤫 엄마 아빠가 맞혀 보는 중이야… 두근두근!</p>') : '<p class="muted">알려 줘서 고마워! 💖</p>'}</div>`;
    },
    bind(box) {
      box.querySelectorAll('[data-qo]').forEach(b => b.onclick = () => {
        const iso = U.todayIso(), q = todayQ(iso), pick = +b.dataset.qo;
        // 엄마 아빠가 미리 맞혀 둔 답이 있으면 바로 결과가 떠요
        const pre = D().answers['pre-' + iso] || {};
        delete D().answers['pre-' + iso];
        D().answers[iso] = { q: q.q, kind: q.kind, pick, at: new Date().toISOString(), guess: Object.assign({}, pre) };
        if (q.kind !== 'heart') addWish(q.kind, q.opts[pick], 'question');
        Store.save();
        App.confetti([q.opts[pick].split(' ')[0], '💜', '✨']);
        App.toast('알려 줘서 고마워! 💖');
        App.refresh();
      });
    }
  });

  // ---------- 아이: 소원 별 ----------
  function wishModal(kind) {
    App.modal(`<div class="wish-modal"><div class="wish-star">🌠</div>
      <h3 class="fun-font" style="font-size:24px;margin:4px 0">${KIND_LABEL[kind]}</h3>
      <p class="muted">별에게 살짝 말해 봐. 별이 하늘로 날아가서 엄마 아빠 마음에 닿을지도 몰라 ✨</p>
      <input type="text" id="w-text" maxlength="40" placeholder="${kind === 'food' ? '예: 엄마표 김밥' : kind === 'gift' ? '예: 반짝이 머리핀' : '예: 눈사람 만들기'}">
      <p class="err" id="w-err"></p>
      <div class="act"><button class="btn" data-close>다음에</button><button class="btn primary" id="w-ok">별에게 보내기 🌠</button></div></div>`,
      (m, close) => {
        const ip = m.querySelector('#w-text'); ip.focus();
        const go = () => {
          if (!ip.value.trim()) { m.querySelector('#w-err').textContent = '소원을 적어 줘!'; return; }
          addWish(kind, ip.value.trim(), 'star'); Store.save(); close();
          const f = document.createElement('div'); f.className = 'fly-star'; f.textContent = '🌠'; document.body.appendChild(f); setTimeout(() => f.remove(), 1600);
          setTimeout(() => { App.confetti(['⭐', '✨', '🌟']); App.toast('별이 소원을 싣고 날아갔어요 ✨'); }, 900);
        };
        m.querySelector('#w-ok').onclick = go;
        ip.onkeydown = e => { if (e.key === 'Enter') go(); };
      });
  }
  App.widget({
    order: 66,
    html() {
      return `<div class="card k-purple wish-card"><h2><span class="emo">🌠</span>소원 별</h2>
        <p class="muted" style="margin:0 0 8px">갖고 싶거나 먹고 싶거나 해 보고 싶은 게 있으면 별에게 살짝 말해 줘</p>
        <div class="wish-btns">${Object.entries(KIND_LABEL).map(([k, v]) => `<button class="wish-btn" data-wk="${k}">${v}</button>`).join('')}</div></div>`;
    },
    bind(box) { box.querySelectorAll('[data-wk]').forEach(b => b.onclick = () => wishModal(b.dataset.wk)); }
  });

  // ---------- 아이: 서프라이즈 선물 상자 ----------
  const todaySurprise = () => D().surprises.find(s => s.date === U.todayIso());
  const teaser = () => D().surprises.filter(s => !s.opened && s.teaser && s.date > U.todayIso() && U.diffDays(U.today(), U.parse(s.date)) <= 3).sort((a, b) => a.date.localeCompare(b.date))[0];
  App.widget({
    order: 5,
    when: () => !!(todaySurprise() || teaser()),
    html() {
      const s = todaySurprise();
      if (!s) { const t = teaser(); const n = U.diffDays(U.today(), U.parse(t.date));
        return `<div class="card wide k-pink gift-card"><div class="gift-box mini">🎁</div><div><div class="fun-font" style="font-size:22px">🤫 무언가가 다가오고 있어…</div><div class="muted">${n}일 뒤에 열리는 비밀 상자가 있대! 두근두근</div></div></div>`; }
      if (!s.opened) return `<div class="card wide k-pink gift-card"><button class="gift-box" id="gift-open" aria-label="선물 상자 열기">🎁</button>
        <div><div class="fun-font" style="font-size:24px">${U.esc(name())}에게 선물 상자가 도착했어요!</div><div class="muted">상자를 눌러서 열어 봐 💝</div></div></div>`;
      const hi = s.hintIdx || 0;
      return `<div class="card wide k-pink gift-card opened"><div class="gift-box">💝</div><div class="grow">
        <div class="fun-font" style="font-size:22px">${U.esc(s.message || '사랑하는 우리 딸, 서프라이즈!')}</div>
        ${(s.hints || []).length ? `<div class="hint">🔎 힌트 ${hi + 1}: <b>${U.esc(s.hints[hi])}</b></div>
          ${hi + 1 < s.hints.length ? '<button class="btn small" id="gift-hint">다음 힌트 보기 🗝️</button>' : '<div class="muted">마지막 힌트야! 보물을 찾아 봐 🗺️</div>'}` : ''}
      </div></div>`;
    },
    bind(box) {
      const o = box.querySelector('#gift-open');
      if (o) o.onclick = () => {
        o.classList.add('shake');
        setTimeout(() => { const s = todaySurprise(); s.opened = new Date().toISOString(); s.hintIdx = 0; Store.save(); App.confetti(['🎉', '💝', '🎀', '✨', '🌟']); App.refresh(); }, 900);
      };
      const h = box.querySelector('#gift-hint');
      if (h) h.onclick = () => { const s = todaySurprise(); s.hintIdx = (s.hintIdx || 0) + 1; Store.save(); App.confetti(['🗝️', '✨']); App.refresh(); };
    }
  });

  // ---------- 엄마아빠: 마음 맞히기 · 마음 사전 · 서프라이즈 ----------
  function surpriseModal(pre) {
    const s = Object.assign({ date: '', title: '', message: '', hints: [], teaser: true, wishId: '' }, pre || {});
    App.modal(`<h3>🎁 서프라이즈 준비</h3>
      <p class="muted">${U.esc(name())} 화면에는 그날 <b>선물 상자</b>만 보여요. 아래 '준비 메모'는 엄마 아빠만 봐요.</p>
      <label class="f">준비 메모 (비밀)</label><input type="text" id="s-title" maxlength="60" value="${U.esc(s.title)}" placeholder="예: 반짝이 머리핀 + 딸기 케이크">
      <label class="f">여는 날</label><input type="date" id="s-date" value="${U.esc(s.date)}" min="${U.todayIso()}">
      <label class="f">상자를 열면 나오는 말</label><input type="text" id="s-msg" maxlength="60" value="${U.esc(s.message)}" placeholder="예: 늘 씩씩한 우리 딸, 사랑해! 💖">
      <label class="f">보물찾기 힌트 (선택 · 한 줄에 하나, 최대 5개)</label><textarea id="s-hints" rows="3" placeholder="예: 포근한 곳을 찾아봐&#10;토끼 인형 옆이야">${U.esc((s.hints || []).join('\n'))}</textarea>
      <label class="chk"><input type="checkbox" id="s-teaser" ${s.teaser ? 'checked' : ''}> 3일 전부터 "무언가 다가오고 있어…" 미리 설렘 보여 주기</label>
      <p class="err" id="s-err"></p>
      <div class="act"><button class="btn" data-close>취소</button><button class="btn primary" id="s-ok">예약하기 🎀</button></div>`,
      (m, close) => {
        m.querySelector('#s-ok').onclick = () => {
          const date = m.querySelector('#s-date').value, title = m.querySelector('#s-title').value.trim();
          if (!title) { m.querySelector('#s-err').textContent = '무엇을 준비하는지 적어 주세요.'; return; }
          if (!date || date < U.todayIso()) { m.querySelector('#s-err').textContent = '오늘이나 그 뒤 날짜를 골라 주세요.'; return; }
          if (D().surprises.some(x => x.date === date && x.id !== s.id)) { m.querySelector('#s-err').textContent = '그날은 이미 서프라이즈가 있어요. 다른 날을 골라 주세요.'; return; }
          const obj = { id: s.id || Store.uid(), date, title, message: m.querySelector('#s-msg').value.trim(), hints: m.querySelector('#s-hints').value.split(/\n/).map(x => x.trim()).filter(Boolean).slice(0, 5), teaser: m.querySelector('#s-teaser').checked, wishId: s.wishId, opened: '' };
          D().surprises = D().surprises.filter(x => x.id !== obj.id).concat(obj);
          if (obj.wishId) { const w = D().wishes.find(x => x.id === obj.wishId); if (w) w.status = 'planned'; }
          Store.save(); close(); App.toast('서프라이즈를 예약했어요 🤫'); App.refresh();
        };
      });
  }

  // 선물 타이밍 제안
  function timings() {
    const t = U.today(), y = t.getFullYear(), out = [];
    const add = (d, label) => { const n = U.diffDays(t, d); if (n >= 0 && n <= 45) out.push({ d, n, label }); };
    add(new Date(y, 11, 25), '🎄 크리스마스');
    const p = Store.profile();
    if (/^\d{2}-\d{2}$/.test(p.birthday || '')) { let b = new Date(y, +p.birthday.slice(0, 2) - 1, +p.birthday.slice(3)); if (U.diffDays(t, b) < 0) b = new Date(y + 1, b.getMonth(), b.getDate()); add(b, '🎂 ' + name() + ' 생일'); }
    (D().cache.schedule.rows || []).filter(r => /종업식|수료식|방학식|졸업식/.test(r.n)).forEach(r => add(U.parse(r.d), '🎓 ' + r.n + ' (한 해 수고 선물)'));
    (D().vacations || []).forEach(v => add(U.parse(v.start), '☃️ ' + v.name + ' 첫날'));
    const s = D().stars, left = s.goal - (s.count % s.goal);
    if (left <= 3) out.push({ d: null, n: null, label: `⭐ 칭찬 별 ${left}개만 더 모으면 보상 (${s.reward})` });
    return out.sort((a, b) => (a.n == null ? 999 : a.n) - (b.n == null ? 999 : b.n)).slice(0, 6);
  }

  App.parentCards.push({
    html() {
      const iso = U.todayIso(), q = todayQ(iso), a = D().answers[iso];
      const hist = Object.entries(D().answers).filter(([, v]) => v.kind === 'heart' && v.guess && Object.keys(v.guess).length).sort((x, y) => y[0].localeCompare(x[0]));
      const hit = hist.filter(([, v]) => Object.values(v.guess).some(g => g === v.pick)).length;
      let guessUi;
      if (q.kind !== 'heart') guessUi = a ? `<div class="row"><div class="grow">오늘은 "${U.esc(q.q)}" → <b>${U.esc(q.opts[a.pick])}</b> (마음 사전에 담았어요)</div></div>` : `<div class="empty">오늘 질문: "${U.esc(q.q)}" — ${U.esc(name())}의 답을 기다리는 중이에요.</div>`;
      else guessUi = `<p class="q-text" style="font-size:18px">${U.esc(q.q)}</p>
        ${a ? `<p class="muted">${U.esc(U.iga(name()))} 답했어요! 무엇을 골랐을지 맞혀 보세요 🤫</p>` : `<p class="muted">${U.esc(name())}보다 먼저 맞혀 둬도 돼요.</p>`}
        ${['mom', 'dad'].map(w => { const gv = a && a.guess ? a.guess[w] : (D().answers['pre-' + iso] || {})[w];
          return `<div class="guess-row"><span>${U.WHO[w].emoji} ${U.WHO[w].label}</span>${q.opts.map((o, i) => `<button class="btn small ${gv === i ? 'primary' : ''}" data-guess="${w}|${i}">${U.esc(o)}</button>`).join('')}</div>`; }).join('')}`;
      return `<div class="card wide k-purple"><h2><span class="emo">💞</span>오늘의 마음 맞히기 <span class="more" style="cursor:default">통한 날 ${hit}/${hist.length}</span></h2>${guessUi}
        <p class="muted" style="margin:8px 0 0">맞히면 ${U.esc(name())} 화면에 "통했다! 💞"가 떠요. 틀려도 "왜 그걸 골랐어?" 하고 이야기를 시작하기 좋아요.</p></div>
        <div class="card wide k-pink"><h2><span class="emo">📖</span>${U.esc(name())} 마음 사전 <span class="more" style="cursor:default">${U.esc(name())}에겐 안 보여요</span></h2>
        ${D().wishes.filter(w => w.status !== 'done').slice(0, 12).map(w => `<div class="row"><span class="tag c-purple">${KIND_LABEL[w.kind] || '💭'}</span><div class="grow">${U.esc(w.text)} <span class="muted" style="font-size:12px">${w.src === 'star' ? '🌠 소원 별' : '💭 질문'} · ${U.md(new Date(w.at))}</span></div>
          ${w.status === 'planned' ? '<span class="tag c-pink">🤫 준비 중</span>' : `<button class="btn small" data-wplan="${w.id}">🎁 준비</button>`}<button class="btn small ghost" data-wdone="${w.id}" title="이뤄줬어요">✅</button></div>`).join('') || '<div class="empty">아직 모인 소원이 없어요. 홈의 소원 별과 오늘의 질문에서 조용히 모여요.</div>'}
        ${D().wishes.some(w => w.status === 'done') ? `<p class="muted" style="margin:8px 0 0">✨ 이뤄 준 소원 ${D().wishes.filter(w => w.status === 'done').length}개</p>` : ''}</div>
        <div class="card wide k-yellow"><h2><span class="emo">🎁</span>서프라이즈 예약<button class="more" id="sp-new">+ 새 서프라이즈</button></h2>
        ${D().surprises.filter(s => s.date >= U.todayIso() || !s.opened).sort((a, b) => a.date.localeCompare(b.date)).map(s => `<div class="row"><span class="time">${U.mdDow(U.parse(s.date))}</span><div class="grow">${U.esc(s.title)}${(s.hints || []).length ? ` <span class="muted">· 힌트 ${s.hints.length}개</span>` : ''}${s.opened ? ' <span class="tag c-mint">열었어요 💝</span>' : ''}</div><button class="btn small ghost" data-sedit="${s.id}">고치기</button><button class="btn small ghost" data-sdel="${s.id}" aria-label="지우기">✕</button></div>`).join('') || '<div class="empty">예약된 서프라이즈가 없어요.</div>'}
        <h3 class="sub">💡 선물 타이밍</h3>
        ${timings().map(x => `<div class="row"><div class="grow">${U.esc(x.label)}</div>${x.n != null ? `<span class="dd">${x.n === 0 ? '오늘' : 'D-' + x.n}</span>` : ''}</div>`).join('') || '<div class="empty">한 달 안에 특별한 날이 없어요. 그냥 평범한 화요일의 작은 선물이 제일 큰 감동일지도요 💐</div>'}</div>`;
    },
    bind(root) {
      root.querySelectorAll('[data-guess]').forEach(b => b.onclick = () => {
        const [w, i] = b.dataset.guess.split('|'), iso = U.todayIso();
        const a = D().answers[iso];
        if (a) { a.guess = a.guess || {}; a.guess[w] = +i; if (a.guess[w] === a.pick) { App.confetti(['💞', '✨']); App.toast('통했다! 💞'); } else App.toast(`아깝다! 저녁에 "왜 그걸 골랐어?" 물어봐 주세요`); }
        else { const k = 'pre-' + iso; D().answers[k] = D().answers[k] || {}; D().answers[k][w] = +i; App.toast('맞힌 답을 저장했어요. ' + name() + '가 답하면 결과가 떠요'); }
        Store.save(); App.refresh();
      });
      root.querySelectorAll('[data-wplan]').forEach(b => b.onclick = () => { const w = D().wishes.find(x => x.id === b.dataset.wplan); surpriseModal({ title: w.text, wishId: w.id }); });
      root.querySelectorAll('[data-wdone]').forEach(b => b.onclick = () => { const w = D().wishes.find(x => x.id === b.dataset.wdone); w.status = 'done'; w.doneAt = new Date().toISOString(); U.addWarmth && U.addWarmth(1); Store.save(); App.confetti(['✨', '💖']); App.toast('소원을 이뤄 줬어요! 최고의 엄마 아빠 👏'); App.refresh(); });
      root.querySelector('#sp-new').onclick = () => surpriseModal();
      root.querySelectorAll('[data-sedit]').forEach(b => b.onclick = () => surpriseModal(D().surprises.find(s => s.id === b.dataset.sedit)));
      root.querySelectorAll('[data-sdel]').forEach(b => b.onclick = () => App.confirm('이 서프라이즈를 지울까요?', () => { D().surprises = D().surprises.filter(s => s.id !== b.dataset.sdel); Store.save(); App.refresh(); }));
    }
  });
})();
