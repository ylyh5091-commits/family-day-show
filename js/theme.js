// 🎨 앱 꾸미기: 엄마와 딸이 같이 고르는 색깔 테마 + 내 친구(마스코트)
(function () {
  const THEMES = [
    { k: 'strawberry', n: '딸기우유', e: '🍓', bg: 'linear-gradient(135deg,#FFE3EA,#FFF3D9)' },
    { k: 'unicorn', n: '유니콘', e: '🦄', bg: 'linear-gradient(135deg,#EFE7FF,#FFE3F1)' },
    { k: 'blossom', n: '벚꽃', e: '🌸', bg: 'linear-gradient(135deg,#FDE4EE,#FFF8FA)' },
    { k: 'mint', n: '민트소다', e: '🫧', bg: 'linear-gradient(135deg,#D9F5EC,#E3F0FF)' },
    { k: 'peach', n: '복숭아', e: '🍑', bg: 'linear-gradient(135deg,#FFE7DB,#FFF3C9)' },
    { k: 'night', n: '별빛 밤', e: '🌙', bg: 'linear-gradient(135deg,#E6E3FF,#FFF6CC)' }
  ];
  const MASCOTS = ['🐰', '🐻', '🐱', '🐶', '🦊', '🐼', '🐥', '🦄', '🐹', '🐨', '🐧', '🦋'];
  U.MASCOTS = MASCOTS;

  function apply() { document.body.dataset.theme = (Store.data.family && Store.data.family.theme) || 'strawberry'; }
  App.onReady.unshift(apply);

  // 처음 여는 기기(링크로 연 앱 등)에서 이름이 아직 없으면 살짝 안내해요
  App.widget({
    order: 1,
    when: () => !Store.demo && !(window.MY_PROFILE && window.MY_PROFILE.childName) && !(Store.data.profile && Store.data.profile.childName),
    html() {
      return `<div class="card wide k-pink"><h2><span class="emo">👋</span>처음 오셨군요!</h2>
        <p style="margin:0 0 10px">엄마 아빠가 <b>엄마아빠 탭 → 설정</b>에서 아이 이름을 넣어 주세요. 이름은 이 기기에만 저장돼요.</p>
        <button class="btn primary small" data-go="parents">설정하러 가기 ⚙️</button></div>`;
    }
  });

  App.themeModal = function () {
    const f = Store.data.family;
    App.modal(`<h3 class="fun-font" style="font-size:24px">🎨 우리 앱 꾸미기</h3>
      <p class="muted">엄마랑 같이 좋아하는 색을 골라 봐!</p>
      <div class="theme-grid">${THEMES.map(t => `<button class="theme-card ${(f.theme || 'strawberry') === t.k ? 'on' : ''}" data-t="${t.k}" style="background:${t.bg}"><span class="sw">${t.e}</span>${t.n}</button>`).join('')}</div>
      <label class="f" style="margin-top:16px">내 친구 고르기</label>
      <div class="mascot-grid"><button data-m="" class="${!f.mascot ? 'on' : ''}" title="매일 바뀌어요">🎲</button>${MASCOTS.map(x => `<button data-m="${x}" class="${f.mascot === x ? 'on' : ''}">${x}</button>`).join('')}</div>
      <p class="muted">🎲 를 고르면 매일 다른 친구가 인사해요.</p>
      <div class="act"><button class="btn primary" data-close>다 꾸몄어요 ✨</button></div>`,
      (m) => {
        m.querySelectorAll('[data-t]').forEach(b => b.onclick = () => {
          f.theme = b.dataset.t; Store.save(); apply();
          m.querySelectorAll('[data-t]').forEach(x => x.classList.toggle('on', x === b));
          App.confetti([THEMES.find(t => t.k === f.theme).e, '✨', '💖']);
        });
        m.querySelectorAll('[data-m]').forEach(b => b.onclick = () => {
          f.mascot = b.dataset.m; Store.save();
          m.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('on', x === b));
        });
        m.querySelector('[data-close]').addEventListener('click', () => App.refresh());
      });
  };
})();
