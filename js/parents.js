// 엄마아빠 공간: 받은 마음, 기분 기록, 좋았던 일 답장, 편지 쓰기, 숨 돌리기, 설정, 백업
// 숫자 잠금은 아이가 실수로 들어오지 않게 하는 용도입니다 (보안 장치가 아니에요)
(function () {
  const D = () => Store.data;
  const pinHash = s => 'h' + U.hash('kp:' + s);
  let unlocked = false;
  const MOOD = { sun: '☀️', cloud: '⛅', rain: '🌧️', storm: '⛈️' };

  function lockScreen(root) {
    const has = !!D().family.pin;
    root.innerHTML = `<div class="top"><div><h1>👨‍👩‍👧‍👦 엄마아빠 공간</h1></div></div>
      <div class="card" style="max-width:380px;margin:30px auto;text-align:center">
        <div style="font-size:48px">🔐</div>
        <h2 style="justify-content:center">${has ? '엄마 아빠 숫자를 눌러 주세요' : '처음이에요! 숫자 4자리를 정해 주세요'}</h2>
        <p class="muted">${has ? '' : '아이가 실수로 들어오지 않게 하는 잠금이에요. 보안용은 아니에요.'}</p>
        <input type="password" inputmode="numeric" maxlength="4" id="pin" style="text-align:center;font-size:26px;letter-spacing:10px;max-width:180px" autocomplete="off">
        <p class="err" id="pin-err"></p>
        <button class="btn primary" id="pin-ok">${has ? '열기' : '정하기'}</button>
      </div>`;
    const inp = root.querySelector('#pin');
    inp.oninput = () => { inp.value = inp.value.replace(/\D/g, ''); root.querySelector('#pin-err').textContent = ''; };
    const go = () => {
      if (!/^\d{4}$/.test(inp.value)) { root.querySelector('#pin-err').textContent = '숫자 4자리를 넣어 주세요.'; return; }
      if (!has) { D().family.pin = pinHash(inp.value); Store.save(); unlocked = true; App.toast('잠금 숫자를 정했어요 🔐'); App.refresh(); return; }
      if (pinHash(inp.value) === D().family.pin) { unlocked = true; App.refresh(); }
      else { root.querySelector('#pin-err').textContent = '숫자가 달라요. 다시 눌러 주세요.'; inp.value = ''; }
    };
    root.querySelector('#pin-ok').onclick = go;
    inp.onkeydown = e => { if (e.key === 'Enter') go(); };
    setTimeout(() => inp.focus(), 50);
  }

  function letterModal(pre) {
    const tmr = U.iso(U.addDays(U.today(), 1));
    const x = Object.assign({ from: 'dad', date: tmr, text: '' }, pre || {});
    App.modal(`<h3>💌 편지 쓰기</h3>
      <label class="f">누가 쓰나요?</label><div class="seg" id="l-from"><button type="button" data-f="mom" class="${x.from === 'mom' ? 'on' : ''}">👩 엄마</button><button type="button" data-f="dad" class="${x.from === 'dad' ? 'on' : ''}">👨 아빠</button></div>
      <label class="f">언제 보여 줄까요? (비워 두면 편지가 없는 날 차례로 배달)</label><input type="date" id="l-date" value="${U.esc(x.date)}">
      <label class="f">편지</label><textarea id="l-text" rows="6" maxlength="500" placeholder="오늘 줄넘기 연습한 거 정말 멋졌어. 내일도 응원할게!">${U.esc(x.text)}</textarea>
      ${pre && pre.hint ? `<p class="muted">💡 ${U.esc(pre.hint)}</p>` : ''}
      <p class="err" id="l-err"></p>
      <div class="act"><button class="btn" data-close>취소</button><button class="btn primary" id="l-ok">보내기 💌</button></div>`,
      (m, close) => {
        let from = x.from;
        m.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { from = b.dataset.f; m.querySelectorAll('[data-f]').forEach(o => o.classList.toggle('on', o === b)); });
        const ta = m.querySelector('#l-text');
        ta.oninput = () => m.querySelector('#l-err').textContent = '';
        m.querySelector('#l-ok').onclick = () => {
          if (!ta.value.trim()) { m.querySelector('#l-err').textContent = '편지 내용을 적어 주세요.'; ta.focus(); return; }
          const lt = { id: Store.uid(), from, date: m.querySelector('#l-date').value, text: ta.value.trim(), openedAt: '' };
          D().letters.push(lt);
          Store.save(); close(); App.toast('편지를 넣어 두었어요 💌'); App.refresh();
          if (U.offerSend) U.offerSend({ k: 'letter', lid: lt.id, from: lt.from, text: lt.text });   // 아이 폰으로도
        };
        setTimeout(() => ta.focus(), 50);
      });
  }

  // 아이가 학원·학교에 있는 시간 = 엄마 아빠 숨 돌리기 시간
  function breathing() {
    const acts = U.activitiesOn(U.today()).filter(a => a.start && a.end);
    const blocks = acts.map(a => `${U.esc(a.emoji)} ${U.esc(a.start)}~${U.esc(a.end)} (${U.esc(a.name)})`);
    const t = U.today();
    const top3 = D().todos.filter(x => !x.done && x.who !== 'kid' && x.kind !== 'homework' && x.date && U.diffDays(t, U.parse(x.date)) <= 7)
      .concat(U.feeTodos ? U.feeTodos() : []).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 3);
    return { blocks, top3 };
  }

  function settingsHtml() {
    const p = Store.profile();
    const s = D().stars;
    return `<div class="card wide"><h2><span class="emo">⚙️</span>설정</h2>
      <div class="set-grid">
        <div><label class="f">앱 이름</label><input type="text" id="p-title" maxlength="20" value="${U.esc(p.appTitle)}"></div>
        <div><label class="f">아이 애칭</label><input type="text" id="p-name" maxlength="10" value="${U.esc(p.childName)}"></div>
        <div><label class="f">학년</label><select id="p-grade">${[1, 2, 3, 4, 5, 6].map(g => `<option ${p.grade === g ? 'selected' : ''}>${g}</option>`).join('')}</select></div>
        <div><label class="f">생일 (축하 화면)</label><input type="text" id="p-bday" maxlength="5" value="${U.esc(p.birthday)}" placeholder="05-03"></div>
        <div><label class="f">별 목표 개수</label><input type="number" id="p-goal" min="3" max="30" value="${s.goal}"></div>
        <div><label class="f">별 보상</label><input type="text" id="p-reward" maxlength="40" value="${U.esc(s.reward)}"></div>
      </div>
      <p class="err" id="p-err"></p>
      <div class="toolbar"><button class="btn primary small" id="p-save">설정 저장</button><button class="btn small" id="p-fav">😋 좋아하는 반찬·알레르기</button><button class="btn small" id="p-vac">☃️ 방학 직접 넣기</button><button class="btn small" id="p-pin">🔐 잠금 숫자 바꾸기</button></div>
      <h3 class="sub">🏫 학교</h3>
      <p class="muted" style="margin:0 0 6px">지금: <b>${U.esc(p.school.name || '없음')}</b> ${p.school.schoolCode ? '(급식·학사일정 연결됨 ✅)' : ''}</p>
      <div class="toolbar"><input type="text" id="sch-q" placeholder="학교 이름 (예: ○○초등학교)" style="flex:1;min-width:160px"><button class="btn small" id="sch-go">학교 찾기 🔎</button></div>
      <div id="sch-out"></div>
      <label class="f">NEIS 인증키 (선택 · 넣으면 학교 정보가 더 빨리 와요)</label><div class="toolbar"><input type="password" id="p-key" value="${U.esc(D().profile.neisApiKey || '')}" placeholder="open.neis.go.kr 에서 무료 발급" style="flex:1" autocomplete="off"><button class="btn small" id="p-keysave">저장</button></div>
      <h3 class="sub">💾 백업 · 옮기기</h3>
      <p class="muted" style="margin:0 0 6px">모든 기록은 이 기기 브라우저에만 저장돼요. 브라우저 기록을 지우면 사라질 수 있으니 가끔 백업해 주세요. 백업 파일에는 가족 기록이 들어 있으니 다른 사람과 공유하지 마세요.</p>
      <div class="toolbar"><button class="btn small" id="bk-out">백업 파일 내려받기 ⬇️</button><label class="btn small" style="cursor:pointer">백업 불러오기 ⬆️<input type="file" id="bk-in" accept=".json,application/json" style="display:none"></label><span class="sp"></span><button class="btn small danger" id="bk-reset">처음부터 다시</button></div>
      ${window.FAMILY_LOCKED ? `<h3 class="sub">🔒 이 휴대폰 잠그기</h3>
      <p class="muted" style="margin:0 0 6px">휴대폰을 남에게 빌려주거나 바꿀 때 써요. 잠그면 다시 열 때 아빠의 가족 열쇠 QR이 필요해요.</p>
      <div class="toolbar"><button class="btn small" id="lk-lock">열쇠만 지우고 잠그기 🔒</button><button class="btn small danger" id="lk-wipe">기록까지 모두 지우고 잠그기</button></div>` : ''}
    </div>`;
  }

  function bindSettings(root) {
    root.querySelector('#p-save').onclick = () => {
      const bday = root.querySelector('#p-bday').value.trim();
      if (bday && !/^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(bday)) { root.querySelector('#p-err').textContent = '생일은 05-03 처럼 월-일로 적어 주세요.'; return; }
      const goal = Math.max(3, Math.min(30, +root.querySelector('#p-goal').value || 10));
      Store.setProfile({ appTitle: root.querySelector('#p-title').value.trim(), childName: root.querySelector('#p-name').value.trim(), grade: +root.querySelector('#p-grade').value, birthday: bday });
      D().stars.goal = goal; D().stars.reward = root.querySelector('#p-reward').value.trim() || '엄마 아빠와 특별한 시간';
      Store.save(); document.title = Store.profile().appTitle; App.toast('저장했어요 ✅'); App.refresh();
    };
    root.querySelectorAll('.set-grid input').forEach(i => i.addEventListener('input', () => root.querySelector('#p-err').textContent = ''));
    root.querySelector('#p-fav').onclick = () => App.favModal && App.favModal();
    root.querySelector('#p-pin').onclick = () => { D().family.pin = ''; Store.save(); unlocked = false; App.refresh(); };
    root.querySelector('#p-vac').onclick = () => App.modal(`<h3>☃️ 방학 넣기</h3>
        <label class="f">이름</label><input type="text" id="v-name" value="겨울방학" maxlength="20">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><div><label class="f">시작</label><input type="date" id="v-s"></div><div><label class="f">끝</label><input type="date" id="v-e"></div></div>
        <p class="muted">학사일정에서 자동으로 찾은 방학도 함께 쓰여요.</p><p class="err" id="v-err"></p>
        <div class="act"><button class="btn" data-close>취소</button><button class="btn primary" id="v-ok">저장</button></div>`,
      (m, close) => m.querySelector('#v-ok').onclick = () => {
        const s = m.querySelector('#v-s').value, e = m.querySelector('#v-e').value;
        if (!s || !e || e < s) { m.querySelector('#v-err').textContent = '시작과 끝 날짜를 바르게 넣어 주세요.'; return; }
        D().vacations.push({ id: Store.uid(), name: m.querySelector('#v-name').value.trim() || '방학', start: s, end: e, src: 'manual' });
        Store.save(); close(); App.refresh();
      });
    root.querySelector('#p-keysave').onclick = () => { Store.setProfile({ neisApiKey: root.querySelector('#p-key').value.trim() }); App.toast('인증키를 저장했어요'); window.School && School.refresh(true); };
    root.querySelector('#sch-go').onclick = async () => {
      const q = root.querySelector('#sch-q').value.trim();
      const out = root.querySelector('#sch-out');
      if (q.length < 2) { out.innerHTML = '<p class="err">학교 이름을 두 글자 이상 적어 주세요.</p>'; return; }
      out.innerHTML = '<p class="muted">찾는 중…</p>';
      try {
        const key = Store.profile().neisApiKey;
        const j = await (await fetch('https://open.neis.go.kr/hub/schoolInfo?' + new URLSearchParams(Object.assign({ Type: 'json', pIndex: 1, pSize: key ? 20 : 5, SCHUL_NM: q }, key ? { KEY: key } : {})))).json();
        const rows = j.schoolInfo ? j.schoolInfo[1].row : [];
        if (!rows.length) { out.innerHTML = '<p class="muted">찾은 학교가 없어요. 이름을 다시 확인해 주세요.</p>'; return; }
        out.innerHTML = rows.map((r, i) => `<div class="row"><div class="grow"><b>${U.esc(r.SCHUL_NM)}</b><div class="prep">${U.esc(r.ORG_RDNMA || '')}</div></div><button class="btn small" data-pick="${i}">이 학교</button></div>`).join('');
        out.querySelectorAll('[data-pick]').forEach(b => b.onclick = () => {
          const r = rows[+b.dataset.pick];
          let hp = (r.HMPG_ADRES || '').trim();
          if (hp && !/^https?:/i.test(hp)) hp = 'https://' + hp;
          if (hp && !hp.endsWith('/')) hp += '/';
          Store.setProfile({ school: { name: r.SCHUL_NM, atptCode: r.ATPT_OFCDC_SC_CODE, schoolCode: r.SD_SCHUL_CODE, homepage: hp.replace(/^http:/i, 'https:') } });
          D().cache = { meals: {}, schedule: { at: 0, rows: [] } }; Store.save();
          App.toast('학교를 연결했어요 🏫'); window.School && School.refresh(true); App.refresh();
        });
      } catch (e) { out.innerHTML = '<p class="err">학교를 찾지 못했어요. 인터넷 연결을 확인해 주세요.</p>'; }
    };
    root.querySelector('#bk-out').onclick = () => {
      const blob = new Blob([Store.exportJSON()], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'family-backup-' + U.ymd(new Date()) + '.json';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      App.toast('백업 파일을 내려받았어요 💾');
    };
    root.querySelector('#bk-in').onchange = e => {
      const f = e.target.files[0];
      if (!f) return;
      if (f.size > 5e6) { App.toast('파일이 너무 커요'); return; }
      const rd = new FileReader();
      rd.onload = () => App.confirm('백업으로 지금 기록을 바꿀까요? 지금 기록은 사라져요.', () => {
        try { Store.importJSON(rd.result); App.toast('백업을 불러왔어요 ✅'); App.refresh(); }
        catch (err) { App.toast('백업 파일이 올바르지 않아요'); }
      });
      rd.readAsText(f);
    };
    root.querySelector('#bk-reset').onclick = () => App.confirm('모든 기록을 지우고 처음부터 시작할까요? 되돌릴 수 없어요.', () =>
      App.confirm('정말 지울까요? 백업을 먼저 받아 두는 것을 권해요.', () => { Store.reset(); unlocked = false; App.toast('처음 상태로 돌아갔어요'); App.go('home'); }));
    // 🔒 잠긴 가족판에서만: 이 기기에 보관된 열쇠(와 기록)를 지우고 잠금 화면으로
    const forget = (wipe) => {
      if (wipe) { try { localStorage.removeItem('kid-planner-v1'); } catch (e) { /* 없음 */ } }
      const q = indexedDB.deleteDatabase('family-day-lock');
      q.onsuccess = q.onerror = q.onblocked = () => location.replace(location.pathname);
    };
    const lk = root.querySelector('#lk-lock'), wp = root.querySelector('#lk-wipe');
    if (lk) lk.onclick = () => App.confirm('이 휴대폰을 잠글까요? 다시 열려면 가족 열쇠 QR이 필요해요.', () => forget(false));
    if (wp) wp.onclick = () => App.confirm('이 휴대폰의 기록을 모두 지우고 잠글까요? 되돌릴 수 없어요.', () =>
      App.confirm('정말 지울까요? 백업을 먼저 받아 두는 것을 권해요.', () => forget(true)));
  }

  App.register('parents', {
    tab: 5, icon: '👨‍👩‍👧‍👦', label: '엄마아빠',
    render(root) {
      if (!unlocked) { lockScreen(root); return; }
      const t = U.today();
      const name = Store.profile().childName;
      const hearts = D().hearts.slice(0, 20);
      const unseen = D().hearts.filter(h => !h.seen).length;
      const days = [...Array(14)].map((_, i) => U.addDays(t, i - 13));
      const goods = Object.entries(D().good).filter(([, v]) => v.some(Boolean)).sort((a, b) => b[0].localeCompare(a[0])).slice(0, 7);
      const queued = D().letters.filter(l => !l.date || l.date >= U.todayIso()).sort((a, b) => (a.date || '9').localeCompare(b.date || '9'));
      const br = breathing();
      root.innerHTML = `
        <div class="top"><div><div class="date">엄마 아빠만 보는 곳</div><h1>👨‍👩‍👧‍👦 엄마아빠 공간</h1></div><button class="btn small" id="lock">잠그기 🔐</button></div>
        <div class="grid">
          <div class="card wide k-pink"><h2><span class="emo">💌</span>${U.esc(U.iga(name))} 보낸 마음 카드 ${unseen ? `<span class="now-badge">새 카드 ${unseen}</span>` : ''}</h2>
            ${hearts.length ? `<div class="mail-list">${hearts.slice(0, 12).map(h => `<div class="mail-item">
              <div class="time">${U.mdDow(new Date(h.at))} ${U.pad(new Date(h.at).getHours())}:${U.pad(new Date(h.at).getMinutes())}</div>
              ${U.mailCard ? U.mailCard(h, { small: true }) : U.esc(h.msg)}
              ${h.reply ? `<div class="replied">${U.esc(h.reply.sticker)} ${U.WHO[h.reply.from] ? U.WHO[h.reply.from].label : ''} 답장 완료${h.reply.seen ? ' · 읽었어요 💕' : ' · 아직 안 읽었어요'}</div>`
                : `<div class="reply-pick">${(U.REPLIES || []).map(([s, t], i) => `<button class="heart-btn small" data-rep="${h.id}|${i}">${s} ${t}</button>`).join('')}</div>`}
            </div>`).join('')}</div><p class="muted">스티커를 누르면 답장이 가요. ${U.esc(name)} 화면에 "답장이 왔어요!"가 떠요.</p>`
              : '<div class="empty">아직 도착한 카드가 없어요. 홈의 마음 우체통에서 보낼 수 있어요.</div>'}</div>
          ${App.parentCards.filter(c => c.top).map(c => c.html()).join('')}
          <div class="card k-blue"><h2><span class="emo">🌈</span>2주 마음 날씨</h2>
            <div class="mood-strip">${days.map(d => { const m = D().moods[U.iso(d)]; return `<div><span>${m ? MOOD[m] : '·'}</span><small>${d.getDate()}</small></div>`; }).join('')}</div>
            <p class="muted" style="margin:8px 0 0">${(() => { const r = days.slice(-7).filter(d => ['rain', 'storm'].includes(D().moods[U.iso(d)])).length; return r >= 3 ? `최근 일주일에 비 오는 날이 ${r}번 있었어요. 오늘 꼭 안아 주고 이야기를 들어 주세요. 🫂` : '마음 날씨를 보고 대화를 시작해 보세요.'; })()}</p></div>
          <div class="card wide k-purple"><h2><span class="emo">🌙</span>${U.esc(name)}의 좋았던 일</h2>
            ${goods.length ? goods.map(([d, v]) => `<div class="row" style="align-items:flex-start"><span class="time">${U.mdDow(U.parse(d))}</span><div class="grow">${v.filter(Boolean).map(x => '• ' + U.esc(x)).join('<br>')}</div><button class="btn small" data-reply="${d}">답장 💌</button></div>`).join('')
              : '<div class="empty">저녁 6시 이후 홈에 \'오늘 좋았던 일 3가지\' 칸이 열려요.</div>'}</div>
          <div class="card k-pink"><h2><span class="emo">💌</span>편지함<button class="more" id="l-new">+ 편지 쓰기</button></h2>
            ${queued.length ? queued.map(l => `<div class="row"><span class="time">${l.date ? U.mdDow(U.parse(l.date)) : '차례 대기'}</span><div class="grow">${U.whoChip(l.from)} ${U.esc(l.text.slice(0, 40))}${l.text.length > 40 ? '…' : ''}</div><button class="btn small ghost" data-ldel="${l.id}" aria-label="지우기">✕</button></div>`).join('')
              : '<div class="empty">배달할 편지가 없어요. 편지가 없는 날엔 따뜻한 한마디가 대신 나가요.</div>'}
            <p class="muted" style="margin:8px 0 0">날짜를 비워 여러 통 써 두면, 편지 없는 날 엄마 것 하나·아빠 것 하나씩 배달돼요.</p></div>
          <div class="card k-mint"><h2><span class="emo">☕</span>오늘 숨 돌리기</h2>
            ${br.blocks.length ? `<p class="muted" style="margin:0 0 6px">${U.esc(U.iga(name))} 이 시간엔 학교·학원에 있어요:</p>${br.blocks.map(b => `<div class="row"><div class="grow">${b}</div></div>`).join('')}` : '<div class="empty">오늘은 하루 종일 함께하는 날이에요.</div>'}
            <h3 class="sub">이번 주 꼭 챙길 것</h3>
            ${br.top3.length ? br.top3.map(x => `<div class="row"><div class="grow">${U.esc(x.title)}</div>${U.dueLabel(x.date)}${x.who ? U.whoChip(x.who) : '<span class="tag c-orange">누가?</span>'}</div>`).join('') : '<div class="empty">급한 일이 없어요. 오늘은 커피 한 잔! ☕</div>'}</div>
          <div class="card k-orange"><h2><span class="emo">🤙</span>약속 기록<button class="more" id="pr-new">+ 약속</button></h2>
            ${D().promises.length ? D().promises.slice().sort((a, b) => (b.date || '').localeCompare(a.date || '')).slice(0, 10).map(p => `<div class="row"><span class="time">${p.date ? U.mdDow(U.parse(p.date)) : ''}</span><div class="grow">${p.done ? '✅' : '⏳'} ${U.esc(p.title)}</div></div>`).join('') : '<div class="empty">아직 약속이 없어요.</div>'}</div>
          ${App.parentCards.filter(c => !c.top).map(c => c.html()).join('')}
          ${settingsHtml()}
        </div>`;
      App.parentCards.forEach(c => c.bind && c.bind(root));
      D().hearts.forEach(h => h.seen = true); Store.save();
      root.querySelector('#lock').onclick = () => { unlocked = false; App.go('home'); };
      root.querySelector('#l-new').onclick = () => letterModal();
      root.querySelectorAll('[data-rep]').forEach(b => b.onclick = () => {
        const [id, i] = b.dataset.rep.split('|');
        const h = D().hearts.find(x => x.id === id);
        const [sticker, text] = U.REPLIES[+i];
        App.modal(`<h3>${sticker} 답장 보내기</h3>
          <label class="f">누가 보내나요?</label><div class="seg" id="r-from"><button type="button" data-f="mom" class="${h.to === 'dad' ? '' : 'on'}">👩 엄마</button><button type="button" data-f="dad" class="${h.to === 'dad' ? 'on' : ''}">👨 아빠</button><button type="button" data-f="both">👨‍👩‍👧‍👦 같이</button></div>
          <label class="f">한마디 더 (선택)</label><input type="text" id="r-text" maxlength="60" value="${U.esc(text)}!">
          <div class="act"><button class="btn" data-close>취소</button><button class="btn primary" id="r-ok">답장 보내기 💝</button></div>`,
          (m, close) => {
            let from = h.to === 'dad' ? 'dad' : 'mom';
            m.querySelectorAll('[data-f]').forEach(x => x.onclick = () => { from = x.dataset.f; m.querySelectorAll('[data-f]').forEach(y => y.classList.toggle('on', y === x)); });
            m.querySelector('#r-ok').onclick = () => {
              h.reply = { from, sticker, text: m.querySelector('#r-text').value.trim(), at: new Date().toISOString(), seen: false };
              U.addWarmth && U.addWarmth(0.5);
              Store.save(); close(); App.toast('답장을 보냈어요 💝'); App.refresh();
              if (U.offerSend) U.offerSend({ k: 'reply', hid: h.id, at: h.at, msg: h.msg, theme: h.theme, stickers: (h.stickers || []).slice(0, 8), reply: h.reply });
            };
          });
      });
      root.querySelector('#pr-new').onclick = () => App.promiseModal();
      root.querySelectorAll('[data-ldel]').forEach(b => b.onclick = () => App.confirm('이 편지를 지울까요?', () => { D().letters = D().letters.filter(l => l.id !== b.dataset.ldel); Store.save(); App.refresh(); }));
      root.querySelectorAll('[data-reply]').forEach(b => b.onclick = () => {
        const v = (D().good[b.dataset.reply] || []).filter(Boolean);
        letterModal({ text: `${U.call(name)}, "${v[0] || ''}" 이야기 들려줘서 고마워! `, hint: `${name}의 좋았던 일: ${v.join(' / ')}` });
      });
      bindSettings(root);
    }
  });

  // 엄마아빠 공간에서 나가면 자동으로 다시 잠급니다
  const origGo = App.go.bind(App);
  App.go = function (name) { if (name !== 'parents') unlocked = false; origGo(name); };

  // 엄마아빠 탭에 새 마음 개수 표시
  const orig = App.renderTabs.bind(App);
  App.renderTabs = function () {
    orig();
    const n = (Store.data.hearts || []).filter(h => !h.seen).length;
    const b = document.querySelector('[data-tab="parents"]');
    if (b && n) b.insertAdjacentHTML('beforeend', `<span class="tab-badge">${n}</span>`);
  };
})();
