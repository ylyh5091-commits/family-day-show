// 💌 마음 우체통: 예쁜 카드 + 스티커 + 손그림으로 엄마 아빠에게 마음 보내기, 엄마 아빠의 스티커 답장
(function () {
  const D = () => Store.data;
  const THEMES = [
    { k: 'unicorn', e: '🦄', n: '유니콘' }, { k: 'berry', e: '🍓', n: '딸기' }, { k: 'blossom', e: '🌸', n: '벚꽃' },
    { k: 'rainbow', e: '🌈', n: '무지개' }, { k: 'bunny', e: '🐰', n: '토끼' }, { k: 'night', e: '🌙', n: '별밤' },
    { k: 'ribbon', e: '🎀', n: '리본' }, { k: 'ocean', e: '🐬', n: '바다' }
  ];
  const STICKERS = ['💖', '🌟', '🎀', '🍭', '🧸', '🦋', '🌷', '🐱', '🍰', '👑', '🌙', '🫧', '🍓', '🦄', '🌈', '💐', '🐣', '🍀'];
  const PHRASES = ['엄마 아빠 사랑해요 💖', '오늘도 고마워요 💐', '꼭 안아 줘요 🫂', '같이 놀아요 🧸', '엄마 최고! 👍', '아빠 최고! 👍', '오늘 조금 속상했어요 🥺', '맛있는 거 고마워요 😋', '나 오늘 잘했지? 😊', '보고 싶었어요 🥰'];
  const QUICK = [['both', '사랑해요 💖', 'unicorn'], ['mom', '엄마 고마워요 💐', 'blossom'], ['dad', '아빠 최고 👍', 'night'], ['both', '꼭 안아 줘요 🫂', 'bunny'], ['both', '같이 놀아요 🧸', 'rainbow'], ['both', '오늘 힘들었어요 🥺', 'ocean']];
  const POS = [[88, 6], [76, 64], [3, 82], [90, 38], [58, 84], [32, 86], [92, 80], [72, 8]];
  const REPLIES = [['💖', '사랑해'], ['🤗', '꼭 안아 줄게'], ['🌟', '정말 자랑스러워'], ['🥰', '고마워'], ['👍', '최고야'], ['🍀', '힘내, 늘 네 편이야']];
  U.REPLIES = REPLIES;

  const safeImg = s => (typeof s === 'string' && /^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(s)) ? s : '';

  // 카드 그리기 (아이 화면·엄마아빠 공간에서 같이 씀)
  U.mailCard = function (h, opts) {
    const o = opts || {};
    const th = THEMES.find(t => t.k === h.theme) || THEMES[0];
    const to = U.WHO[h.to] ? U.WHO[h.to].label : '엄마 아빠';
    const img = safeImg(h.drawing);
    return `<div class="mcard mc-${th.k} ${o.small ? 'small' : ''}">
      <span class="mc-bg">${th.e}</span>
      ${(h.stickers || []).slice(0, 8).map((s, i) => `<span class="mc-st" style="left:${POS[i][0]}%;top:${POS[i][1]}%">${U.esc(s)}</span>`).join('')}
      <div class="mc-to">To. 사랑하는 ${U.esc(to)}</div>
      <div class="mc-msg">${U.esc(h.msg || '')}</div>
      ${img ? `<img class="mc-draw" src="${img}" alt="손그림">` : ''}
      <div class="mc-from">From. ${U.esc(Store.profile().childName)} 💕</div>
    </div>`;
  };

  function flyEnvelope() {
    const f = document.createElement('div');
    f.className = 'fly-env'; f.textContent = '💌';
    document.body.appendChild(f);
    setTimeout(() => f.remove(), 1400);
  }

  function composer(preset) {
    const st = Object.assign({ to: 'both', theme: 'unicorn', stickers: ['💖'], msg: '' }, preset || {});
    let drawn = false;
    App.modal(`<h3 class="fun-font" style="font-size:24px">💌 마음 카드 만들기</h3>
      <label class="f">누구에게 보낼까?</label>
      <div class="to-pick">${[['mom', '👩', '엄마'], ['dad', '👨', '아빠'], ['both', '👨‍👩‍👧‍👦', '엄마 아빠']].map(([k, e, n]) => `<button type="button" data-to="${k}" class="${st.to === k ? 'on' : ''}"><span>${e}</span>${n}</button>`).join('')}</div>
      <label class="f">카드 고르기</label>
      <div class="theme-pick">${THEMES.map(t => `<button type="button" data-th="${t.k}" class="mc-${t.k} ${st.theme === t.k ? 'on' : ''}" title="${t.n}">${t.e}</button>`).join('')}</div>
      <div id="mc-prev"></div>
      <label class="f">스티커 붙이기 (최대 8개 · 다시 누르면 떼기)</label>
      <div class="sticker-pick">${STICKERS.map(s => `<button type="button" data-st="${s}">${s}</button>`).join('')}</div>
      <label class="f">하고 싶은 말</label>
      <div class="hearts" style="margin-bottom:8px">${PHRASES.map((p, i) => `<button type="button" class="heart-btn small" data-ph="${i}">${p}</button>`).join('')}</div>
      <input type="text" id="mc-msg" maxlength="60" placeholder="직접 써도 좋아요" value="${U.esc(st.msg)}">
      <label class="f">그림도 그려 볼까? (선택)</label>
      <div class="draw-wrap"><canvas id="mc-cv" width="560" height="300"></canvas>
        <div class="draw-tools">${['#FF6FA3', '#9B8CFF', '#4CC9A6', '#FFB020', '#6AA8FF', '#5A3E36'].map((c, i) => `<button type="button" data-col="${c}" class="${i === 0 ? 'on' : ''}" style="background:${c}" aria-label="색"></button>`).join('')}<button type="button" class="btn small" id="cv-clear">지우기</button></div></div>
      <p class="err" id="mc-err"></p>
      <div class="act"><button class="btn" data-close>다음에</button><button class="btn primary" id="mc-send">우체통에 넣기 📮</button></div>`,
      (m, close) => {
        const prev = () => { m.querySelector('#mc-prev').innerHTML = U.mailCard(Object.assign({}, st, { msg: st.msg || '하고 싶은 말을 골라 봐!' })); };
        const pick = (sel, attr, fn) => m.querySelectorAll(sel).forEach(b => b.onclick = () => { fn(b.dataset[attr]); m.querySelectorAll(sel).forEach(x => x.classList.toggle('on', x === b)); prev(); });
        pick('[data-to]', 'to', v => st.to = v);
        pick('[data-th]', 'th', v => st.theme = v);
        const marks = () => m.querySelectorAll('[data-st]').forEach(b => b.classList.toggle('on', st.stickers.includes(b.dataset.st)));
        m.querySelectorAll('[data-st]').forEach(b => b.onclick = () => {
          const s = b.dataset.st;
          if (st.stickers.includes(s)) st.stickers = st.stickers.filter(x => x !== s);
          else if (st.stickers.length < 8) st.stickers.push(s);
          marks(); prev();
        });
        const msg = m.querySelector('#mc-msg');
        msg.oninput = () => { st.msg = msg.value; m.querySelector('#mc-err').textContent = ''; prev(); };
        m.querySelectorAll('[data-ph]').forEach(b => b.onclick = () => { msg.value = st.msg = PHRASES[+b.dataset.ph]; m.querySelector('#mc-err').textContent = ''; prev(); });
        marks(); prev();

        // 손그림 판
        const cv = m.querySelector('#mc-cv'), ctx = cv.getContext('2d');
        ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height);
        ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = 7; ctx.strokeStyle = '#FF6FA3';
        let down = false;
        const pt = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height]; };
        cv.onpointerdown = e => { down = true; drawn = true; cv.setPointerCapture(e.pointerId); const [x, y] = pt(e); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + .1, y + .1); ctx.stroke(); };
        cv.onpointermove = e => { if (!down) return; const [x, y] = pt(e); ctx.lineTo(x, y); ctx.stroke(); };
        cv.onpointerup = cv.onpointercancel = () => { down = false; };
        m.querySelectorAll('[data-col]').forEach(b => b.onclick = () => { ctx.strokeStyle = b.dataset.col; m.querySelectorAll('[data-col]').forEach(x => x.classList.toggle('on', x === b)); });
        m.querySelector('#cv-clear').onclick = () => { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height); drawn = false; };

        m.querySelector('#mc-send').onclick = () => {
          if (!st.msg.trim() && !drawn) { m.querySelector('#mc-err').textContent = '하고 싶은 말을 고르거나 그림을 그려 줘!'; return; }
          let drawing = '';
          if (drawn) {
            const sm = document.createElement('canvas'); sm.width = 280; sm.height = 150;
            sm.getContext('2d').drawImage(cv, 0, 0, 280, 150);
            drawing = sm.toDataURL('image/png');
          }
          close(); flyEnvelope();
          setTimeout(() => { App.sendHeart(st.to, st.msg.trim() || '그림 선물 🎨', { theme: st.theme, stickers: st.stickers.slice(0, 8), drawing }); App.refresh(); }, 700);
        };
      });
  }
  App.mailComposer = composer;

  function openReply(h) {
    const r = h.reply;
    const w = U.WHO[r.from] || U.WHO.both;
    r.seen = true; Store.save();
    App.modal(`<div class="reply-open"><div class="reply-big">${U.esc(r.sticker)}</div>
      <div class="fun-font" style="font-size:22px;color:var(--pink-ink)">${w.emoji} ${w.label}의 답장</div>
      ${r.text ? `<p class="letter-text small">${U.esc(r.text)}</p>` : ''}
      <p class="muted">내가 보낸 카드</p>${U.mailCard(h, { small: true })}</div>
      <div class="act" style="justify-content:center"><button class="btn primary" data-close>나도 사랑해요 💖</button></div>`,
      m => m.querySelector('[data-close]').addEventListener('click', () => App.refresh()));
    App.confetti([r.sticker, '💖', '✨']);
  }

  App.widget({
    order: 65,
    html() {
      const replies = D().hearts.filter(h => h.reply && !h.reply.seen);
      return `<div class="card wide k-pink mailbox-card"><h2><span class="emo">💌</span>마음 우체통</h2>
        ${replies.map(h => { const w = U.WHO[h.reply.from] || U.WHO.both;
          return `<button class="reply-env" data-reply="${h.id}"><span>💝</span>${w.label}가 답장을 보냈어요! <small>눌러서 열어 봐</small></button>`; }).join('')}
        <div class="mb-row"><button class="mailbox" id="mb-open" aria-label="카드 쓰기">📮</button>
          <div class="grow"><div class="fun-font" style="font-size:19px">엄마 아빠에게 예쁜 카드를 보내 봐!</div>
          <div class="muted">카드 고르고, 스티커 붙이고, 그림도 그릴 수 있어</div>
          <button class="btn primary" id="mb-write" style="margin-top:8px">카드 쓰기 ✏️</button></div></div>
        <div class="quick-cards">${QUICK.map(([to, m, th], i) => `<button class="qcard mc-${th}" data-q="${i}">${m}</button>`).join('')}</div></div>`;
    },
    bind(box) {
      box.querySelector('#mb-write').onclick = () => composer();
      box.querySelector('#mb-open').onclick = () => composer();
      box.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { const [to, msg, theme] = QUICK[+b.dataset.q]; flyEnvelope(); setTimeout(() => { App.sendHeart(to, msg, { theme, stickers: ['💖'] }); App.refresh(); }, 600); });
      box.querySelectorAll('[data-reply]').forEach(b => b.onclick = () => openReply(D().hearts.find(h => h.id === b.dataset.reply)));
    }
  });
})();
