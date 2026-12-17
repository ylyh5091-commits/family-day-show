// 일정 탭: 주간표, 학교·학원·공부방 관리, 수강료 알림
(function () {
  const D = () => Store.data;
  const COLORS = ['blue', 'purple', 'mint', 'pink', 'yellow', 'orange'];
  const EMOJIS = ['🏫', '📚', '🤸', '🎨', '🎹', '🏊', '⚽', '🩰', '🥋', '🧮', '🔤', '🎻', '🧪', '🏀', '♟️', '📌'];
  const KINDS = { school: '학교', academy: '학원', study: '공부방', etc: '기타' };
  let weekOffset = 0;

  // ---------- 수강료 알림 (매달 납부일 3일 전부터) ----------
  U.feeTodos = function () {
    const t = U.today();
    const out = [];
    D().feePaid = D().feePaid || {};
    D().activities.forEach(a => {
      const day = parseInt(a.feeDay, 10);
      if (!day) return;
      [0, 1].forEach(addM => {
        const due = new Date(t.getFullYear(), t.getMonth() + addM, Math.min(day, 28));
        const key = a.id + '-' + U.iso(due).slice(0, 7);
        const n = U.diffDays(t, due);
        if (n >= -7 && n <= 3 && !D().feePaid[key]) {
          out.push({ id: 'fee:' + key, title: `${a.name} 수강료${a.fee ? ' (' + a.fee + ')' : ''}`, kind: 'submit', date: U.iso(due), who: a.feeWho || '', virtual: true });
        }
      });
    });
    return out;
  };

  // ---------- 활동 추가·수정 창 ----------
  function activityModal(a) {
    const x = Object.assign({ kind: 'academy', name: '', emoji: '📌', color: 'pink', days: [], start: '', end: '', place: '', prep: '', memo: '', fee: '', feeDay: '', feeWho: '', pickup: '' }, a || {});
    App.modal(`<h3>${a ? '일정 고치기' : '새 일정 추가'}</h3>
      <label class="f">이름</label><input type="text" id="a-name" maxlength="20" value="${U.esc(x.name)}" placeholder="피아노">
      <label class="f">종류</label><div class="seg" id="a-kind">${Object.entries(KINDS).map(([k, v]) => `<button type="button" data-k="${k}" class="${x.kind === k ? 'on' : ''}">${v}</button>`).join('')}</div>
      <label class="f">그림</label><div class="emoji-pick">${EMOJIS.map(e => `<button type="button" data-e="${e}" class="${x.emoji === e ? 'on' : ''}">${e}</button>`).join('')}</div>
      <label class="f">색깔</label><div class="color-pick">${COLORS.map(c => `<button type="button" data-c="${c}" class="c-${c} ${x.color === c ? 'on' : ''}" aria-label="${c}"></button>`).join('')}</div>
      <label class="f">요일</label><div class="days">${[1, 2, 3, 4, 5, 6, 0].map(d => `<label><input type="checkbox" value="${d}" ${x.days.includes(d) ? 'checked' : ''}><span>${U.DOW[d]}</span></label>`).join('')}</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
        <div><label class="f">시작</label><input type="time" id="a-start" value="${U.esc(x.start)}"></div>
        <div><label class="f">끝</label><input type="time" id="a-end" value="${U.esc(x.end)}"></div></div>
      <label class="f">준비물 (쉼표로 나눠 주세요)</label><input type="text" id="a-prep" maxlength="80" value="${U.esc(x.prep)}" placeholder="줄넘기 줄, 물병">
      <label class="f">끝나면 누가 데리러 가요?</label><select id="a-pickup"><option value="">혼자 / 셔틀</option><option value="mom" ${x.pickup === 'mom' ? 'selected' : ''}>엄마</option><option value="dad" ${x.pickup === 'dad' ? 'selected' : ''}>아빠</option></select>
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px">
        <div><label class="f">수강료</label><input type="text" id="a-fee" maxlength="20" value="${U.esc(x.fee)}" placeholder="120,000원"></div>
        <div><label class="f">매달 납부일</label><input type="number" id="a-feeday" min="1" max="31" value="${U.esc(x.feeDay)}" placeholder="25"></div>
        <div><label class="f">누가 내요?</label><select id="a-feewho"><option value="">-</option><option value="mom" ${x.feeWho === 'mom' ? 'selected' : ''}>엄마</option><option value="dad" ${x.feeWho === 'dad' ? 'selected' : ''}>아빠</option></select></div></div>
      <label class="f">메모 (장소, 선생님 말씀 등)</label><textarea id="a-memo" rows="2" maxlength="200">${U.esc(x.memo)}</textarea>
      <p class="muted" style="margin:6px 0 0">🔒 연락처 같은 민감한 정보는 적지 않는 것을 권해요.</p>
      <p class="err" id="a-err"></p>
      <div class="act">${a ? '<button class="btn danger" id="a-del">지우기</button><span style="flex:1"></span>' : ''}<button class="btn" data-close>취소</button><button class="btn primary" id="a-ok">저장</button></div>`,
      (m, close) => {
        let kind = x.kind, emoji = x.emoji, color = x.color;
        const pick = (sel, attr, set) => m.querySelectorAll(sel).forEach(b => b.onclick = () => { set(b.dataset[attr]); m.querySelectorAll(sel).forEach(o => o.classList.toggle('on', o === b)); });
        pick('[data-k]', 'k', v => kind = v); pick('[data-e]', 'e', v => emoji = v); pick('[data-c]', 'c', v => color = v);
        const nm = m.querySelector('#a-name');
        m.querySelectorAll('input,textarea').forEach(i => i.addEventListener('input', () => m.querySelector('#a-err').textContent = ''));
        m.querySelector('#a-ok').onclick = () => {
          const days = [...m.querySelectorAll('.days input:checked')].map(i => +i.value);
          const start = m.querySelector('#a-start').value, end = m.querySelector('#a-end').value;
          const err = !nm.value.trim() ? '이름을 적어 주세요.' : !days.length ? '요일을 하나 이상 골라 주세요.' : !start ? '시작 시간을 넣어 주세요.' : (end && end <= start) ? '끝나는 시간이 시작보다 늦어야 해요.' : '';
          if (err) { m.querySelector('#a-err').textContent = err; return; }
          const o = { kind, emoji, color, days, start, end, name: nm.value.trim(), prep: m.querySelector('#a-prep').value.trim(), pickup: m.querySelector('#a-pickup').value,
            fee: m.querySelector('#a-fee').value.trim(), feeDay: m.querySelector('#a-feeday').value, feeWho: m.querySelector('#a-feewho').value, memo: m.querySelector('#a-memo').value.trim() };
          if (a) Object.assign(a, o); else D().activities.push(Object.assign({ id: Store.uid() }, o));
          Store.save(); close(); App.refresh();
        };
        const del = m.querySelector('#a-del');
        if (del) del.onclick = () => App.confirm(`'${a.name}' 일정을 지울까요?`, () => { D().activities = D().activities.filter(z => z.id !== a.id); Store.save(); App.refresh(); });
        if (del) del.addEventListener('click', close);
      });
  }
  App.activityModal = activityModal;

  App.register('week', {
    tab: 2, icon: '📅', label: '일정',
    render(root) {
      const t = U.today();
      const mon = U.addDays(t, -((t.getDay() + 6) % 7) + weekOffset * 7);
      const days = [...Array(7)].map((_, i) => U.addDays(mon, i));
      const title = weekOffset === 0 ? '이번 주' : weekOffset === 1 ? '다음 주' : weekOffset === -1 ? '지난주' : `${U.md(mon)} 주`;
      root.innerHTML = `
        <div class="top"><div><div class="date">${U.md(days[0])} ~ ${U.md(days[6])}</div><h1>📅 ${title} 일정</h1></div></div>
        <div class="toolbar"><button class="btn small" id="w-prev">‹ 지난주</button><button class="btn small" id="w-now">이번 주</button><button class="btn small" id="w-next">다음 주 ›</button><span class="sp"></span><button class="btn small" id="w-notice">📒 학원 알림 붙여넣기</button><button class="btn primary" id="a-add">+ 일정 추가</button></div>
        <p class="muted" style="margin:-6px 0 10px">일정 칸을 누르면 <b>이번만 휴강·시간 바꾸기</b>, 날짜 옆 ＋를 누르면 <b>보강·추가</b>를 넣을 수 있어요.</p>
        <div class="week">${days.map(d => {
          const iso = U.iso(d);
          const acts = U.activitiesOn(d, { withCancelled: true });
          const todos = D().todos.filter(x => x.date === iso && (x.kind === 'event' || x.kind === 'submit' || x.kind === 'prep'));
          const school = window.School ? School.eventsOn(iso) : [];
          return `<div class="day ${iso === U.todayIso() ? 'today' : ''}"><div class="dn">${U.DOW[d.getDay()]}<small>${U.md(d)}</small><button class="day-add" data-extra="${iso}" aria-label="보강·추가">＋</button></div>
            ${school.map(e => `<div class="blk c-orange">🏫 ${U.esc(e)}</div>`).join('')}
            ${acts.map(a => `<div class="blk c-${a.color} ${a.cancelled ? 'cancelled' : ''}" data-dact="${a.id}|${iso}|${a.extra ? a.changeId : ''}" style="cursor:pointer"><b>${U.esc(a.emoji)} ${U.esc(a.name)}${a.extra ? ' +보강' : ''}${a.moved ? ' ⏰' : ''}</b>${a.cancelled ? '휴강' : U.esc(a.start) + (a.end ? '~' + U.esc(a.end) : '')}${a.pickup && !a.cancelled ? ' · ' + U.WHO[a.pickup].emoji : ''}</div>`).join('')}
            ${todos.map(x => `<div class="blk c-yellow">${U.KIND[x.kind].split(' ')[0]} ${U.esc(x.title)}</div>`).join('')}
            ${!acts.length && !todos.length && !school.length ? '<div class="muted" style="text-align:center">쉬는 날 🌿</div>' : ''}</div>`;
        }).join('')}</div>
        ${quickTable()}
        <h2 class="sec">🎒 우리 아이 활동 목록</h2>
        <div class="grid">${D().activities.map(a => `
          <div class="card k-${a.color === 'yellow' ? 'yellow' : a.color}" data-act="${a.id}" style="cursor:pointer">
            <h2><span class="emo">${U.esc(a.emoji)}</span>${U.esc(a.name)}<span class="tag c-${a.color}" style="margin-left:6px">${KINDS[a.kind] || ''}</span><span class="more">고치기 ›</span></h2>
            <div class="row"><span class="time">요일</span><div class="grow">${[1, 2, 3, 4, 5, 6, 0].filter(d => a.days.includes(d)).map(d => U.DOW[d]).join(' · ')}</div></div>
            <div class="row"><span class="time">시간</span><div class="grow">${U.esc(a.start)}${a.end ? ' ~ ' + U.esc(a.end) : ''}${Object.keys(a.times || {}).length ? `<div class="prep">${Object.entries(a.times).map(([d, t]) => `${U.DOW[d]} ${U.esc(t.start)}~${U.esc(t.end)}`).join(' · ')}</div>` : ''}</div></div>
            ${a.prep ? `<div class="row"><span class="time">준비물</span><div class="grow">${U.esc(a.prep)}</div></div>` : ''}
            ${a.pickup ? `<div class="row"><span class="time">데리러</span><div class="grow">${U.whoChip(a.pickup)}</div></div>` : ''}
            ${a.feeDay ? `<div class="row"><span class="time">수강료</span><div class="grow">${U.esc(a.fee || '')} 매달 ${U.esc(a.feeDay)}일 ${a.feeWho ? U.whoChip(a.feeWho) : ''}</div></div>` : ''}
            ${a.memo ? `<div class="row"><span class="time">메모</span><div class="grow muted">${U.esc(a.memo)}</div></div>` : ''}
          </div>`).join('')}</div>`;
      root.querySelector('#w-prev').onclick = () => { weekOffset--; App.refresh(); };
      root.querySelector('#w-next').onclick = () => { weekOffset++; App.refresh(); };
      root.querySelector('#w-now').onclick = () => { weekOffset = 0; App.refresh(); };
      root.querySelector('#a-add').onclick = () => activityModal();
      root.querySelector('#w-notice').onclick = () => { const a = D().activities.find(x => x.kind !== 'school'); App.noticeModal && App.noticeModal(a ? a.id : 'school'); };
      root.querySelectorAll('[data-act]').forEach(b => b.onclick = () => activityModal(D().activities.find(a => a.id === b.dataset.act)));
      root.querySelectorAll('[data-dact]').forEach(b => b.onclick = () => { const [id, iso, cid] = b.dataset.dact.split('|'); dayChangeModal(id, iso, cid); });
      root.querySelectorAll('[data-extra]').forEach(b => b.onclick = () => extraModal(b.dataset.extra));
      root.querySelectorAll('[data-cell]').forEach(b => b.onclick = () => { const [id, dow] = b.dataset.cell.split('|'); cellModal(id, +dow); });
    }
  });

  // ---------- 엄마 빠른 관리: 요일 × 활동 표 ----------
  function quickTable() {
    const acts = D().activities.filter(a => a.kind !== 'school');
    if (!acts.length) return '';
    const dows = [1, 2, 3, 4, 5, 6].concat(D().activities.some(a => a.days.includes(0)) ? [0] : []);
    return `<h2 class="sec">👩 엄마 빠른 관리 <span class="muted" style="font-family:inherit;font-size:13px">칸을 누르면 요일 넣기·빼기, 요일별 시간 바꾸기</span></h2>
      <div class="card" style="overflow-x:auto"><table class="qt"><thead><tr><th></th>${dows.map(d => `<th>${U.DOW[d]}</th>`).join('')}</tr></thead><tbody>
      ${acts.map(a => `<tr><th class="qt-name"><span>${U.esc(a.emoji)}</span>${U.esc(a.name)}</th>${dows.map(d => {
        const on = a.days.includes(d);
        const t = (a.times || {})[d];
        return `<td><button class="qt-cell ${on ? 'on c-' + a.color : ''}" data-cell="${a.id}|${d}">${on ? U.esc((t && t.start) || a.start) : '＋'}</button></td>`;
      }).join('')}</tr>`).join('')}
      </tbody></table></div>`;
  }

  function cellModal(id, dow) {
    const a = D().activities.find(x => x.id === id);
    const on = a.days.includes(dow);
    const t = (a.times || {})[dow] || {};
    App.modal(`<h3>${U.esc(a.emoji)} ${U.esc(a.name)} · ${U.DOW[dow]}요일</h3>
      <p class="muted">${on ? '매주 이 요일의 시간을 바꾸거나 요일을 뺄 수 있어요.' : '매주 이 요일에 넣을까요?'}</p>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
        <div><label class="f">시작</label><input type="time" id="c-s" value="${U.esc(t.start || a.start)}"></div>
        <div><label class="f">끝</label><input type="time" id="c-e" value="${U.esc(t.end || a.end)}"></div></div>
      <p class="err" id="c-err"></p>
      <div class="act">${on ? '<button class="btn danger" id="c-off">이 요일 빼기</button><span style="flex:1"></span>' : ''}<button class="btn" data-close>취소</button><button class="btn primary" id="c-ok">${on ? '시간 저장' : '이 요일에 넣기'}</button></div>`,
      (m, close) => {
        m.querySelector('#c-ok').onclick = () => {
          const s = m.querySelector('#c-s').value, e = m.querySelector('#c-e').value;
          if (!s || (e && e <= s)) { m.querySelector('#c-err').textContent = '시간을 바르게 넣어 주세요.'; return; }
          if (!a.days.includes(dow)) a.days.push(dow);
          a.times = a.times || {};
          if (s === a.start && e === a.end) delete a.times[dow]; else a.times[dow] = { start: s, end: e };
          Store.save(); close(); App.toast('매주 일정을 바꿨어요 ✅'); App.refresh();
        };
        const off = m.querySelector('#c-off');
        if (off) off.onclick = () => { a.days = a.days.filter(x => x !== dow); if (a.times) delete a.times[dow]; Store.save(); close(); App.refresh(); };
      });
  }

  // ---------- 이번만 바꾸기 ----------
  function dayChangeModal(id, iso, extraId) {
    const d = U.parse(iso);
    const cur = U.activitiesOn(d, { withCancelled: true }).find(x => x.id === id && (extraId ? x.changeId === extraId : !x.extra));
    if (!cur) return;
    const label = `${U.mdDow(d)} ${cur.emoji} ${cur.name}`;
    App.modal(`<h3>${U.esc(label)}${cur.extra ? ' (보강)' : ''}</h3>
      <p class="muted">${cur.cancelled ? '이날은 휴강으로 되어 있어요.' : cur.moved ? '이날만 시간이 바뀌어 있어요.' : cur.extra ? '이날 추가된 보강이에요.' : '매주 일정은 그대로 두고 이날만 바꿔요.'}</p>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
        <div><label class="f">시작</label><input type="time" id="d-s" value="${U.esc(cur.start)}"></div>
        <div><label class="f">끝</label><input type="time" id="d-e" value="${U.esc(cur.end)}"></div></div>
      <label class="f">메모 (아이 화면에 보여요)</label><input type="text" id="d-note" maxlength="40" value="${U.esc(cur.changeNote || '')}" placeholder="선생님 연수">
      <p class="err" id="d-err"></p>
      <div class="act" style="flex-wrap:wrap">
        ${cur.changeId ? `<button class="btn" id="d-undo">${cur.extra ? '보강 지우기' : '원래대로'}</button>` : ''}
        ${!cur.extra && !cur.cancelled ? '<button class="btn" id="d-cancel">🌿 이번만 휴강</button>' : ''}
        <button class="btn primary" id="d-move">${cur.extra ? '보강 시간 저장' : '⏰ 이번만 이 시간으로'}</button>
        ${!cur.extra ? '<button class="btn ghost" id="d-edit">매주 일정 고치기 ›</button>' : ''}
      </div>`,
      (m, close) => {
        const note = () => m.querySelector('#d-note').value.trim();
        const drop = () => { D().changes = D().changes.filter(c => !(c.actId === id && c.date === iso && (extraId ? c.id === extraId : c.type !== 'extra'))); };
        const done = (msg) => { Store.save(); close(); App.toast(msg); App.refresh(); };
        const undo = m.querySelector('#d-undo');
        if (undo) undo.onclick = () => { drop(); done(cur.extra ? '보강을 지웠어요' : '원래 일정으로 돌렸어요'); };
        const cancel = m.querySelector('#d-cancel');
        if (cancel) cancel.onclick = () => { drop(); D().changes.push({ id: Store.uid(), actId: id, date: iso, type: 'cancel', note: note(), src: 'manual' }); done('이날만 휴강으로 바꿨어요 🌿'); };
        m.querySelector('#d-move').onclick = () => {
          const s = m.querySelector('#d-s').value, e = m.querySelector('#d-e').value;
          if (!s || (e && e <= s)) { m.querySelector('#d-err').textContent = '시간을 바르게 넣어 주세요.'; return; }
          drop();
          D().changes.push({ id: extraId || Store.uid(), actId: id, date: iso, type: cur.extra ? 'extra' : 'move', start: s, end: e, note: note(), src: 'manual' });
          done(cur.extra ? '보강 시간을 저장했어요' : '이날만 시간을 바꿨어요 ⏰');
        };
        const ed = m.querySelector('#d-edit');
        if (ed) ed.onclick = () => { close(); activityModal(D().activities.find(a => a.id === id)); };
      });
  }

  function extraModal(iso) {
    const d = U.parse(iso);
    const acts = D().activities;
    App.modal(`<h3>➕ ${U.mdDow(d)} 보강·추가</h3>
      <label class="f">어떤 활동?</label><select id="x-act">${acts.map(a => `<option value="${a.id}">${U.esc(a.emoji)} ${U.esc(a.name)}</option>`).join('')}</select>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
        <div><label class="f">시작</label><input type="time" id="x-s" value="${U.esc(acts[0] ? acts[0].start : '')}"></div>
        <div><label class="f">끝</label><input type="time" id="x-e" value="${U.esc(acts[0] ? acts[0].end : '')}"></div></div>
      <label class="f">메모</label><input type="text" id="x-note" maxlength="40" placeholder="보강">
      <p class="err" id="x-err"></p>
      <div class="act"><button class="btn" data-close>취소</button><button class="btn primary" id="x-ok">넣기</button></div>`,
      (m, close) => {
        const sel = m.querySelector('#x-act');
        sel.onchange = () => { const a = acts.find(x => x.id === sel.value); m.querySelector('#x-s').value = a.start; m.querySelector('#x-e').value = a.end; };
        m.querySelector('#x-ok').onclick = () => {
          const s = m.querySelector('#x-s').value, e = m.querySelector('#x-e').value;
          if (!s || (e && e <= s)) { m.querySelector('#x-err').textContent = '시간을 바르게 넣어 주세요.'; return; }
          D().changes.push({ id: Store.uid(), actId: sel.value, date: iso, type: 'extra', start: s, end: e, note: m.querySelector('#x-note').value.trim(), src: 'manual' });
          Store.save(); close(); App.toast('보강을 넣었어요 ➕'); App.refresh();
        };
      });
  }
  App.dayChangeModal = dayChangeModal;
})();
