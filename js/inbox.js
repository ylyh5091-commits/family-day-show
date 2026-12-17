// 💌 마음 배달: 가족 휴대폰끼리 카드·편지·답장·이야기를 주고받아요 (잠긴 가족판에서만)
// - 보낼 내용은 '가족 열쇠'로 만든 열쇠로 잠근 뒤(AES-GCM) 링크 끝(#m=…)에 붙여 카톡 가족방으로 보내요.
// - 카톡에는 알아볼 수 없는 글자만 남고, 링크를 누르면 가족 열쇠가 있는 휴대폰의 앱 안에서만 열려요.
// - 링크 끝(# 뒤)은 인터넷으로 전송되지 않아요. 사진·손그림은 링크에 넣지 않아요(너무 커요).
(function () {
  if (!window.FAMILY_LOCKED) { U.offerSend = null; return; }
  const D = () => Store.data;
  const isoToday = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };

  function msgKey() {
    return new Promise((ok) => {
      const o = indexedDB.open('family-day-lock', 1);
      o.onupgradeneeded = () => o.result.createObjectStore('keys');
      o.onerror = () => ok(null);
      o.onsuccess = () => {
        try {
          const t = o.result.transaction('keys', 'readonly'), q = t.objectStore('keys').get('mine');
          t.oncomplete = () => { o.result.close(); ok(q.result && q.result.msg || null); };
          t.onerror = () => ok(null);
        } catch (e) { ok(null); }
      };
    });
  }
  const b64u = (u8) => { let s = ''; u8.forEach((c) => { s += String.fromCharCode(c); }); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const unb64u = (s) => { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return Uint8Array.from(atob(s), (c) => c.charCodeAt(0)); };
  async function seal(obj) {
    const key = await msgKey(); if (!key) return null;
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(JSON.stringify(obj))));
    const all = new Uint8Array(12 + ct.length); all.set(iv); all.set(ct, 12);
    return b64u(all);
  }
  async function unseal(str) {
    const key = await msgKey(); if (!key) return { nokey: true };
    const all = unb64u(str);
    const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: all.slice(0, 12) }, key, all.slice(12));
    return JSON.parse(new TextDecoder().decode(pt));
  }

  const TEXT = '💌 우리 가족 마음 배달이 도착했어요! 눌러서 열어 보세요 💖';
  async function share(url) {
    try { if (navigator.share) { await navigator.share({ title: '마음 배달', text: TEXT, url }); return 'shared'; } } catch (e) { if (e && e.name === 'AbortError') return 'cancel'; }
    try { await navigator.clipboard.writeText(TEXT + '\n' + url); App.toast('복사했어요! 카톡 가족방에 붙여 넣어 주세요 💛'); return 'copied'; } catch (e) { /* 복사 막힘 */ }
    App.modal(`<h3>💛 카톡 가족방에 보내기</h3><p class="muted">아래 글을 길게 눌러 복사해서 가족방에 붙여 넣어 주세요.</p><textarea readonly rows="5" style="width:100%">${U.esc(TEXT + '\n' + url)}</textarea><div class="act"><button class="btn primary" data-close>다 했어요</button></div>`);
    return 'shown';
  }
  async function send(payload) {
    payload.id = payload.id || Store.uid();
    payload.sent = new Date().toISOString();
    const s = await seal(payload);
    if (!s) { App.toast('이 휴대폰은 아빠의 가족 열쇠 QR을 한 번 더 찍어야 보낼 수 있어요 🔑'); return; }
    return share(location.origin + location.pathname + '#m=' + s);
  }

  // 보낼지 물어보는 예쁜 창 (아이도 엄마도 한 번에 알아보게)
  const LABEL = { heart: ['📱💌', '엄마 아빠 폰으로도 날려 보낼까?', '카톡 가족방으로 보내면 엄마 아빠 폰에 쏙 도착해요!'],
    letter: ['📱💌', '아이 폰으로도 보낼까요?', '카톡 가족방에 보내면 아이 폰의 편지함에 도착해요.'],
    reply: ['📱💝', '아이 폰으로 답장도 보낼까요?', '아이 폰의 마음 우체통에 답장이 도착해요.'],
    episode: ['📱😆', '가족 폰에도 이야기를 보낼까?', '글은 가족 앱 앨범에 쏙! (사진은 이 폰에만 있어요. 사진도 보내려면 앨범의 \'사진 카드 보내기\')'] };
  U.offerSend = function (payload, note) {
    const [emo, title, sub] = LABEL[payload.k] || LABEL.heart;
    setTimeout(() => App.modal(`<div style="text-align:center"><div style="font-size:54px">${emo}</div>
      <h3 class="fun-font" style="font-size:22px">${title}</h3><p class="muted">${sub}</p>${note ? `<p class="muted">${U.esc(note)}</p>` : ''}</div>
      <div class="act" style="justify-content:center"><button class="btn" data-close>괜찮아요</button><button class="btn primary" id="ob-go">💛 카톡으로 보내기</button></div>`,
      (m, close) => { m.querySelector('#ob-go').onclick = () => { close(); send(payload); }; }), 900);
  };

  // 아이 카드: 우체통에서 보낼 때마다
  const orig = App.sendHeart;
  App.sendHeart = function (to, msg, extra) {
    orig(to, msg, extra);
    const h = D().hearts[0]; if (!h) return;
    U.offerSend({ k: 'heart', hid: h.id, at: h.at, to: h.to, msg: h.msg, theme: h.theme || 'berry', stickers: (h.stickers || []).slice(0, 8) }, h.drawing ? '손그림은 이 폰에만 남아요 🎨' : '');
  };

  // 받기: 링크(#m=…)로 열리면 열어서 앱에 넣어요
  function shown(html, go) {
    App.modal(`<div style="text-align:center">${html}</div><div class="act" style="justify-content:center"><button class="btn primary" id="ib-ok">${go ? go[0] : '고마워요 💖'}</button></div>`,
      (m, close) => { m.querySelector('#ib-ok').onclick = () => { close(); if (go) App.go(go[1]); else App.refresh(); }; });
    App.confetti(['💌', '💖', '💗', '✨', '🌷']);
  }
  function apply(p) {
    const d = D();
    d.inbox = d.inbox || [];
    if (d.inbox.indexOf(p.id) >= 0) { App.toast('이미 받은 마음이에요 💕'); return; }
    d.inbox.push(p.id); d.inbox = d.inbox.slice(-300);
    const who = (U.WHO[p.from] || U.WHO[p.to] || U.WHO.both);
    if (p.k === 'heart') {
      if (!d.hearts.find((h) => h.id === p.hid)) d.hearts.unshift({ id: p.hid, at: p.at, to: p.to, msg: p.msg, seen: false, theme: p.theme, stickers: p.stickers || [], via: 'mail' });
      Store.save();
      shown(`<div style="font-size:50px">💌</div><h3 class="fun-font">마음 카드가 도착했어요!</h3>${U.mailCard(d.hearts.find((h) => h.id === p.hid), { small: true })}`, ['답장하러 가기 💝', 'parents']);
    } else if (p.k === 'letter') {
      if (!d.letters.find((l) => l.id === p.lid)) d.letters.push({ id: p.lid, from: p.from, date: isoToday(), text: p.text, openedAt: '' });
      Store.save();
      shown(`<div style="font-size:50px">✉️</div><h3 class="fun-font">${U.esc(who.label)} 편지가 도착했어요!</h3><p class="muted">홈 화면에서 편지를 열어 봐요 💖</p>`, ['편지 열러 가기 💌', 'home']);
    } else if (p.k === 'reply') {
      let h = d.hearts.find((x) => x.id === p.hid);
      if (!h) { h = { id: p.hid, at: p.at || p.sent, to: p.reply.from, msg: p.msg || '마음 카드', seen: true, theme: p.theme || 'berry', stickers: p.stickers || ['💖'] }; d.hearts.unshift(h); }
      h.reply = Object.assign({}, p.reply, { seen: false });
      Store.save();
      shown(`<div style="font-size:64px">${U.esc(p.reply.sticker || '💝')}</div><h3 class="fun-font">${U.esc((U.WHO[p.reply.from] || U.WHO.both).label)}의 답장이 왔어요!</h3>${p.reply.text ? `<p class="letter-text small">${U.esc(p.reply.text)}</p>` : ''}`, ['우체통 보러 가기 📮', 'home']);
    } else if (p.k === 'episode') {
      d.episodes = d.episodes || [];
      if (!d.episodes.find((e) => e.id === p.eid)) d.episodes.unshift({ id: p.eid, at: p.at, tag: p.tag, text: p.text, by: p.by, photo: '' });
      Store.save();
      shown(`<div style="font-size:50px">${U.esc(p.tag || '😆')}</div><h3 class="fun-font">우리집 이야기가 도착했어요!</h3><p class="letter-text small">${U.esc(p.text)}</p>`, ['웃음 앨범 보기 📸', 'fun']);
    }
    if (U.addWarmth) U.addWarmth(0.3);
  }
  async function check() {
    if (location.hash.indexOf('#m=') !== 0) return;
    const s = location.hash.slice(3);
    history.replaceState(null, '', location.pathname);
    try {
      const p = await unseal(s);
      if (p.nokey) { App.toast('아빠의 가족 열쇠 QR을 한 번 더 찍으면 마음 배달을 받을 수 있어요 🔑'); return; }
      apply(p);
    } catch (e) { App.toast('이 마음 배달은 열 수 없어요. 새 열쇠로 바뀌었으면 다시 보내 달라고 해요 💌'); }
  }
  App.onReady.push(() => setTimeout(check, 400));
  addEventListener('hashchange', check);
})();
