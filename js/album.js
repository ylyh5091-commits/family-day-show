// 😆 우리집 웃음 앨범: 웃긴 일 · 신난 일 · 감동 · 소소한 행복을 사진과 한 줄로 남겨요
// - 사진은 이 휴대폰 안에만 작게 줄여서 저장해요 (다시 그리면서 사진 속 위치 정보(EXIF)도 지워져요).
// - '사진 카드 보내기'는 예쁜 폴라로이드 그림을 만들어 휴대폰 공유 창(카톡 가족방 등)으로 보내요.
(function () {
  const D = () => Store.data;
  const eps = () => (D().episodes = D().episodes || []);
  const TAGS = [['😆', '웃긴 일'], ['🎉', '신난 일'], ['🥰', '감동'], ['🍀', '소소한 행복'], ['💪', '해냈다'], ['🙏', '고마워']];
  const BY = { kid: ['🧒', '나'], mom: ['👩', '엄마'], dad: ['👨', '아빠'] };
  const fmt = (iso) => { const d = new Date(iso); return (d.getMonth() + 1) + '월 ' + d.getDate() + '일'; };

  // 사진을 작게 (긴 쪽 720px, JPEG) — 위치 정보 같은 숨은 정보도 함께 사라져요
  function shrink(file) {
    return new Promise((ok, no) => {
      const url = URL.createObjectURL(file), img = new Image();
      img.onload = () => {
        const s = Math.min(1, 720 / Math.max(img.width, img.height));
        const c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url); ok(c.toDataURL('image/jpeg', 0.72));
      };
      img.onerror = () => { URL.revokeObjectURL(url); no(new Error('img')); };
      img.src = url;
    });
  }
  function keepSmall() {   // 사진은 최근 24장까지만 (휴대폰 저장 공간 보호)
    let n = 0; eps().forEach((e) => { if (e.photo && ++n > 24) e.photo = ''; });
    D().episodes = eps().slice(0, 200);
  }

  U.openStory = () => composer();   // 다른 카드에서 '이야기 남기기' 창을 열 때
  function composer() {
    const st = { tag: '😆', by: 'kid', photo: '' };
    App.modal(`<h3 class="fun-font" style="font-size:24px">📸 오늘의 이야기 남기기</h3>
      <label class="f">어떤 이야기야?</label><div class="ep-tags">${TAGS.map(([e, t], i) => `<button type="button" class="ep-tag${i ? '' : ' on'}" data-t="${e}">${e}<small>${t}</small></button>`).join('')}</div>
      <label class="f">누가 남겨요?</label><div class="seg" id="ep-by">${Object.keys(BY).map((k) => `<button type="button" data-b="${k}" class="${k === 'kid' ? 'on' : ''}">${BY[k][0]} ${BY[k][1]}</button>`).join('')}</div>
      <label class="f">무슨 일이 있었어?</label><textarea id="ep-text" rows="3" maxlength="140" placeholder="아빠가 줄넘기하다 넘어질 뻔했어 ㅋㅋ"></textarea>
      <label class="btn small ep-photo-btn" style="cursor:pointer;margin-top:8px">📷 사진 넣기 (선택)<input type="file" id="ep-file" accept="image/*" style="display:none"></label>
      <div id="ep-prev" class="ep-prev"></div>
      <p class="err" id="ep-err"></p>
      <div class="act"><button class="btn" data-close>취소</button><button class="btn primary" id="ep-ok">앨범에 붙이기 📌</button></div>`,
      (m, close) => {
        m.querySelectorAll('[data-t]').forEach((b) => b.onclick = () => { st.tag = b.dataset.t; m.querySelectorAll('[data-t]').forEach((o) => o.classList.toggle('on', o === b)); });
        m.querySelectorAll('[data-b]').forEach((b) => b.onclick = () => { st.by = b.dataset.b; m.querySelectorAll('[data-b]').forEach((o) => o.classList.toggle('on', o === b)); });
        m.querySelector('#ep-file').onchange = async (e) => {
          const f = e.target.files && e.target.files[0]; if (!f) return;
          try { st.photo = await shrink(f); m.querySelector('#ep-prev').innerHTML = `<img src="${st.photo}" alt="고른 사진">`; }
          catch (err) { m.querySelector('#ep-err').textContent = '이 사진은 열 수 없어요. 다른 사진을 골라 줘!'; }
        };
        m.querySelector('#ep-ok').onclick = () => {
          const text = m.querySelector('#ep-text').value.trim();
          if (!text && !st.photo) { m.querySelector('#ep-err').textContent = '한 줄 이야기나 사진을 넣어 줘!'; return; }
          const ep = { id: Store.uid(), at: new Date().toISOString(), tag: st.tag, by: st.by, text, photo: st.photo };
          eps().unshift(ep); keepSmall();
          try { Store.save(); } catch (err) { ep.photo = ''; Store.save(); }
          close(); App.confetti([st.tag, '📸', '💖', '✨']); App.toast('웃음 앨범에 붙였어요 📌'); App.refresh();
          if (U.addWarmth) U.addWarmth(0.3);
          if (U.offerSend && text) U.offerSend({ k: 'episode', eid: ep.id, at: ep.at, tag: ep.tag, by: ep.by, text });
        };
      });
  }

  // 🖼️ 폴라로이드 사진 카드 만들기 (공유용 그림)
  function wrap(ctx, text, maxW) {
    const out = []; let line = '';
    for (const ch of text) { if (ctx.measureText(line + ch).width > maxW) { out.push(line); line = ch; } else line += ch; }
    if (line) out.push(line); return out.slice(0, 3);
  }
  function cardImage(ep) {
    return new Promise((ok) => {
      const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H;
      const x = c.getContext('2d');
      const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#FFE9D6'); g.addColorStop(0.5, '#FFDCE8'); g.addColorStop(1, '#ECE0FF');
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      x.font = '54px sans-serif'; ['💖', '✨', '🌷', '⭐', '💕', '🎀'].forEach((e, i) => x.fillText(e, [60, 960, 90, 930, 40, 980][i], [110, 130, 1250, 1270, 680, 700][i]));
      x.save(); x.translate(W / 2, 640); x.rotate(-0.025);
      x.shadowColor = 'rgba(181,149,255,.35)'; x.shadowBlur = 40; x.fillStyle = '#fff'; x.fillRect(-430, -520, 860, 1060); x.shadowBlur = 0;
      const finish = () => {
        x.fillStyle = '#6B2D5C'; x.font = 'bold 50px Jua, "Malgun Gothic", sans-serif'; x.textAlign = 'center';
        const lines = wrap(x, ep.text || (ep.tag + ' 우리집 한 컷'), 760);
        lines.forEach((l, i) => x.fillText(l, 0, 310 + i * 64));
        x.font = '36px Jua, "Malgun Gothic", sans-serif'; x.fillStyle = '#9A6F8E';
        x.fillText(`${ep.tag} ${fmt(ep.at)} · ${BY[ep.by] ? BY[ep.by][1] : ''}의 이야기`, 0, 500);
        x.restore();
        x.textAlign = 'center'; x.fillStyle = '#B04A7A'; x.font = 'bold 44px Jua, "Malgun Gothic", sans-serif';
        x.fillText('💗 오늘도 행복한 우리가족 💗', W / 2, 1300);
        c.toBlob((b) => ok(b), 'image/png');
      };
      if (ep.photo) {
        const img = new Image();
        img.onload = () => {
          const bw = 760, bh = 640, s = Math.max(bw / img.width, bh / img.height), w = img.width * s, h = img.height * s;
          x.save(); x.beginPath(); x.rect(-380, -470, bw, bh); x.clip(); x.drawImage(img, -380 + (bw - w) / 2, -470 + (bh - h) / 2, w, h); x.restore();
          finish();
        };
        img.onerror = finish; img.src = ep.photo;
      } else {
        x.fillStyle = '#FFF4F8'; x.fillRect(-380, -470, 760, 640);
        x.font = '260px sans-serif'; x.textAlign = 'center'; x.fillText(ep.tag, 0, -60); x.textAlign = 'start';
        finish();
      }
    });
  }
  async function sharePhoto(ep) {
    const blob = await cardImage(ep);
    const file = new File([blob], 'family-moment.png', { type: 'image/png' });
    try {
      if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], text: '😆 우리집 웃음 한 컷 💖' }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    const url = URL.createObjectURL(blob);
    App.modal(`<h3>🖼️ 사진 카드가 완성됐어요!</h3><p class="muted">그림을 길게 눌러 저장한 뒤 카톡 가족방에 올려 주세요.</p><img src="${url}" alt="사진 카드" style="width:100%;border-radius:16px"><div class="act"><a class="btn primary" href="${url}" download="family-moment.png">저장하기 ⬇️</a><button class="btn" data-close>닫기</button></div>`);
  }

  function view(ep) {
    App.modal(`<div class="ep-view">${ep.photo ? `<img src="${ep.photo}" alt="이야기 사진">` : `<div class="ep-big">${U.esc(ep.tag)}</div>`}
      <p class="letter-text small">${U.esc(ep.text || '')}</p><p class="muted">${U.esc(ep.tag)} ${fmt(ep.at)} · ${BY[ep.by] ? BY[ep.by][0] + ' ' + BY[ep.by][1] : ''}</p></div>
      <div class="act"><button class="btn small danger" id="ev-del">지우기</button><span class="sp"></span><button class="btn" data-close>닫기</button><button class="btn primary" id="ev-share">🖼️ 사진 카드 보내기</button></div>`,
      (m, close) => {
        m.querySelector('#ev-share').onclick = () => sharePhoto(ep);
        m.querySelector('#ev-del').onclick = () => App.confirm('이 이야기를 지울까요?', () => { D().episodes = eps().filter((e) => e.id !== ep.id); Store.save(); close(); App.refresh(); });
      });
  }
  const tile = (ep) => `<button class="ep-tile" data-ep="${ep.id}">${ep.photo ? `<img src="${ep.photo}" alt="">` : `<span class="ep-emo">${U.esc(ep.tag)}</span>`}<small>${U.esc((ep.text || '').slice(0, 18))}</small></button>`;
  const bindTiles = (root) => {
    root.querySelectorAll('[data-ep]').forEach((b) => b.onclick = () => view(eps().find((e) => e.id === b.dataset.ep)));
    root.querySelectorAll('.ep-new').forEach((b) => b.onclick = composer);
  };

  // 홈: 오늘의 웃음 한 컷
  App.widget({
    order: 67,
    html() {
      const list = eps().slice(0, 4);
      return `<div class="card wide k-yellow ep-card"><h2><span class="emo">😆</span>우리집 웃음 앨범</h2>
        <p class="muted" style="margin:0 0 8px">오늘 웃겼던 일, 신났던 일을 사진이랑 남겨 봐!</p>
        <div class="ep-strip">${list.map(tile).join('')}<button class="ep-tile ep-new" aria-label="이야기 남기기"><span class="ep-emo">＋</span><small>이야기 남기기</small></button></div></div>`;
    },
    bind: bindTiles
  });
  // 재미 탭: 앨범 전체
  App.funCards.push({
    html() {
      const list = eps();
      return `<div class="card wide k-yellow ep-card"><h2><span class="emo">📸</span>웃음 앨범 <button class="more ep-new">+ 남기기</button></h2>
        ${list.length ? `<div class="ep-grid">${list.map(tile).join('')}</div>` : '<p class="muted">아직 비어 있어요. 첫 번째 이야기를 남겨 볼까? 😆</p>'}
        <p class="muted" style="margin-top:8px">📷 사진은 이 휴대폰에만 저장돼요 (최근 24장). 친구 얼굴이 나온 사진은 친구 허락을 받고 보내요.</p></div>`;
    },
    bind: bindTiles
  });
})();
