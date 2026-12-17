// 🤝 남매 우애: 누나와 동생이 하루 한 번 함께 웃는 미션 · 우애 꽃밭 · 엄마 아빠 팁
// - 동생 이름은 my-profile.js(siblings)에만 있어요. 없으면 '동생'으로 불러요.
(function () {
  const D = () => Store.data;
  const bro = () => {
    const s = (Store.profile().siblings || [])[0];
    const n = s ? s.name.trim() : '';
    if (!n) return { call: '동생', at: '동생' };
    const c = n.charCodeAt(n.length - 1) - 0xAC00;
    const call = (c >= 0 && c <= 11171 && c % 28) ? n + '이' : n;   // 받침 있으면 이름 뒤에 '이'를 붙여 불러요
    return { call, at: call };
  };
  const on = () => (Store.profile().siblings || []).length > 0 || Store.demo;
  const MISSIONS = [
    ['📖', '{b}에게 그림책 한 권 읽어 주기'],
    ['🙈', '{b}랑 숨바꼭질 한 판!'],
    ['🎶', '{b}에게 내가 아는 노래 가르쳐 주기'],
    ['🧱', '{b}랑 블록으로 우리 집 만들기'],
    ['🌟', '{b}가 잘한 점 1가지 찾아서 칭찬해 주기'],
    ['🍪', '간식을 {b}랑 사이좋게 반씩 나누기'],
    ['🧸', '{b}랑 장난감 정리 시합하기'],
    ['💗', '{b} 손 잡고 "사랑해" 말해 주기'],
    ['🖐️', '{b}랑 가위바위보 10판!'],
    ['🐸', '{b}에게 종이접기 하나 접어 주기'],
    ['🎨', '{b}랑 서로 얼굴 그려 주기'],
    ['😜', '{b}랑 웃긴 표정 대결'],
    ['🪥', '{b} 양치할 때 응원단 되어 주기'],
    ['🌙', '자기 전에 {b}에게 "잘 자" 꼭 안아 주기'],
    ['🎁', '{b}에게 내 장난감 하나 빌려주기'],
    ['🏃', '{b}랑 거실에서 동물 흉내 놀이']
  ];
  // 받침에 맞춰 조사 붙이기: 동생이랑 / 누나랑, 동생이 / 누나가
  const bat = (w) => { const c = w.charCodeAt(w.length - 1) - 0xAC00; return c >= 0 && c <= 11171 && c % 28 > 0; };
  const josa = (w, a, b) => w + (bat(w) ? a : b);
  const fill = (s) => s.replace(/\{b\}(랑|가)?/g, (m, j) => {
    const b = bro().call;
    return j === '랑' ? josa(b, '이랑', '랑') : j === '가' ? josa(b, '이', '가') : b;
  });
  const st = () => (D().sib = D().sib || { done: {}, flowers: 0, parties: 0 });
  const FLOWERS = ['🌷', '🌼', '🌸', '🌻', '🌺', '💐'];

  App.widget({
    order: 5,
    when: on,
    html() {
      const s = st(), iso = U.todayIso();
      const m = MISSIONS[U.hash(iso + 'sib') % MISSIONS.length];
      const done = !!s.done[iso];
      const n = s.flowers % 10;
      const garden = [...Array(10)].map((_, i) => `<span class="${i < n ? 'on' : ''}">${i < n ? FLOWERS[i % FLOWERS.length] : '·'}</span>`).join('');
      return `<div class="card wide k-mint sib-card"><h2><span class="emo">🤝</span>오늘의 남매 미션</h2>
        <div class="sib-mission"><span class="sib-emo">${m[0]}</span><b>${U.esc(fill(m[1]))}</b></div>
        <div class="sib-garden" title="우애 꽃밭">${garden}</div>
        <p class="muted" style="margin:4px 0 10px">🌱 우애 꽃밭: 꽃 10송이가 피면 <b>남매 파티</b>를 열어요! ${s.parties ? `(지금까지 ${s.parties}번 🎉)` : ''}</p>
        <div class="act" style="justify-content:flex-start;gap:8px;flex-wrap:wrap">
          <button class="btn ${done ? '' : 'primary'} small" id="sib-done">${done ? '오늘 미션 성공! 꽃이 피었어 🌷' : '같이 했어요! 🤝'}</button>
          ${U.openStory ? '<button class="btn small" id="sib-story">📸 둘이 웃긴 순간 남기기</button>' : ''}
        </div></div>`;
    },
    bind(box) {
      const st0 = box.querySelector('#sib-story'); if (st0) st0.onclick = () => U.openStory();
      box.querySelector('#sib-done').onclick = () => {
        const s = st(), iso = U.todayIso();
        if (s.done[iso]) return;
        s.done[iso] = 1; s.flowers++;
        Object.keys(s.done).sort().slice(0, -120).forEach((k) => delete s.done[k]);
        if (U.addWarmth) U.addWarmth(1);
        if (s.flowers % 10 === 0) {
          s.parties++; Store.save();
          App.confetti(['🎉', '🌷', '🌼', '💖', '🎈', '🍰']);
          App.modal(`<div style="text-align:center"><div style="font-size:64px">🎉</div>
            <h3 class="fun-font" style="font-size:24px">우애 꽃밭이 가득 피었어!</h3>
            <p>${U.esc(josa(bro().call, '이랑', '랑'))} 함께한 10번의 미션, 정말 멋진 누나야! 💖</p>
            <p class="fun-font">엄마 아빠에게 <b>남매 파티</b>를 신청해 봐! 🍰<br><small class="muted">(좋아하는 간식 · 같이 보는 영화 · 거실 캠핑 중에 골라요)</small></p>
            <div class="act" style="justify-content:center"><button class="btn primary" data-close>신난다! 🎈</button></div></div>`);
        } else {
          Store.save();
          App.confetti(['🌷', '🤝', '💗']); App.toast(`꽃 한 송이가 피었어요! 🌷 ${10 - (s.flowers % 10)}송이만 더 피우면 남매 파티!`);
        }
        App.refresh();
      };
    }
  });

  // 🫶 똘똘 뭉친 우리 가족: 일주일에 한 번, 넷이 다 함께하는 팀 미션
  const TEAM = [
    ['🚶', '다 같이 동네 한 바퀴 가족 산책'],
    ['🎲', '넷이 함께 보드게임 한 판'],
    ['🍳', '온 가족 요리사! 같이 만들어 먹기'],
    ['📸', '넷이 꼭 붙어서 가족 사진 찍기'],
    ['💆', '안마 기차! 줄 서서 서로 어깨 주물러 주기'],
    ['🎤', '거실 가족 노래자랑'],
    ['🏕️', '거실에 이불 텐트 치고 다 같이 누워 이야기'],
    ['🧹', '가족 대청소 작전! 끝나면 다 같이 간식'],
    ['📞', '다 같이 할머니 할아버지께 영상통화'],
    ['🙏', '저녁에 둘러앉아 서로 고마운 점 한 가지씩'],
    ['🎬', '이불 덮고 다 같이 가족 영화 보기'],
    ['🌙', '다 같이 손잡고 "우리 가족 사랑해!" 외치기']
  ];
  const week = () => { const d = U.today(), m = U.addDays(d, -((d.getDay() + 6) % 7)); return U.iso(m); };
  const members = () => [['dad', '👨', '아빠'], ['mom', '👩', '엄마'], ['kid', '👧', Store.profile().childName || '나'], ['sib', '👦', (((Store.profile().siblings || [])[0] || {}).name || '동생').trim()]];
  App.widget({
    order: 5,
    when: on,
    html() {
      const s = st(), wk = week(); s.team = s.team || { wk: '', who: {}, count: 0 };
      if (s.team.wk !== wk) { s.team.wk = wk; s.team.who = {}; }
      const m = TEAM[U.hash(wk + 'team') % TEAM.length];
      const ms = members(), all = ms.every(([k]) => s.team.who[k]);
      return `<div class="card wide k-orange team-card"><h2><span class="emo">🫶</span>이번 주 우리 가족 팀 미션</h2>
        <p class="team-motto">"우리는 한 팀! 똘똘 뭉친 우리 가족" 👨‍👩‍👧‍👦</p>
        <div class="sib-mission team-m"><span class="sib-emo">${m[0]}</span><b>${m[1]}</b></div>
        <p class="muted" style="margin:8px 0 6px">함께한 사람을 눌러 줘! 넷이 모이면 성공 🎉</p>
        <div class="team-row">${ms.map(([k, e, n]) => `<button type="button" class="team-p${s.team.who[k] ? ' on' : ''}" data-tm="${k}"><span>${e}</span><small>${U.esc(n)}</small></button>`).join('')}</div>
        ${all ? '<p class="fun-font team-done">🎉 이번 주 미션 성공! 똘똘 뭉친 우리 가족 최고! 💖</p>' : ''}
        ${s.team.count ? `<p class="muted" style="margin:6px 0 0">지금까지 함께 해낸 팀 미션 <b>${s.team.count}번</b> 🏅</p>` : ''}</div>`;
    },
    bind(box) {
      box.querySelectorAll('[data-tm]').forEach((b) => b.onclick = () => {
        const t = st().team, k = b.dataset.tm, was = members().every(([x]) => t.who[x]);
        if (was) return;
        t.who[k] = !t.who[k];
        if (members().every(([x]) => t.who[x])) {
          t.count++; if (U.addWarmth) U.addWarmth(2);
          App.confetti(['🫶', '👨‍👩‍👧‍👦', '💖', '🎉', '🌈']); App.toast('똘똘 뭉친 우리 가족! 이번 주 팀 미션 성공 🫶');
        }
        Store.save(); App.refresh();
      });
    }
  });

  // 엄마 아빠: 남매 우애를 키우는 작은 팁
  const TIPS = [
    '누나가 동생을 도와줬을 때, <b>동생 앞에서</b> 구체적으로 칭찬해 주세요. "동생한테 책 읽어 준 거 정말 다정했어."',
    '"누나니까 양보해"보다 <b>"고마워, 덕분에 동생이 웃었네"</b>가 마음을 키워요.',
    '하루 10분, <b>누나만의 시간</b>을 따로 주세요. 사랑을 충분히 받으면 동생에게도 너그러워져요.',
    '다툼이 나면 편 들기보다 <b>각자 마음을 말하게</b> 해 주세요. "너는 어떤 마음이었어?"',
    '둘을 <b>비교하는 말</b>은 피해 주세요. 남매는 경쟁자가 아니라 한 팀이에요.',
    '함께 이룬 일(블록 집, 정리 시합)을 <b>"남매 팀"</b>으로 칭찬해 주세요.',
    '누나에게 작은 <b>"선생님 역할"</b>을 맡겨 보세요. 동생에게 알려 주며 자신감도 자라요.',
    '잠자리에서 <b>"오늘 동생이랑 제일 재밌었던 일"</b>을 물어보세요.'
  ];
  App.parentCards.push({
    html() {
      if (!on()) return '';
      const s = st(), tip = TIPS[U.hash(U.todayIso() + 'sibtip') % TIPS.length];
      const wk = [...Array(7)].map((_, i) => U.iso(U.addDays(U.today(), i - 6))).filter((d) => s.done[d]).length;
      return `<div class="card k-mint"><h2><span class="emo">🤝</span>남매 우애 키우기</h2>
        <p>이번 주 남매 미션 <b>${wk}번</b> · 우애 꽃 <b>${s.flowers}송이</b> · 남매 파티 <b>${s.parties}번</b></p>
        <p class="sib-tip">💡 ${tip}</p></div>`;
    }
  });
})();
