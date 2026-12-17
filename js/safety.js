// 🦺 안전 약속 · 🏠 집에 왔어요 · 🫶 엄마아빠 마음 읽기 팁 · 행복 체크
// 전화번호·주소·위치 같은 정보는 저장하지 않아요
(function () {
  const D = () => Store.data;
  const name = () => Store.profile().childName;

  const SAFE = [
    ['🚸', '횡단보도에서는 멈추고, 좌우를 살피고, 손을 들고 건너요'],
    ['🙅', '모르는 사람이 "같이 가자", "도와줘" 하면 "싫어요!" 하고 어른에게 알려요'],
    ['🛗', '엘리베이터에 모르는 어른과 단둘이면 다음 걸 타도 괜찮아요'],
    ['🚌', '학원 차는 완전히 멈춘 뒤에 내리고, 차 앞뒤로 지나가지 않아요'],
    ['🧊', '겨울엔 빙판길! 주머니에서 손을 빼고 천천히 걸어요'],
    ['📞', '길을 잃으면 그 자리에 멈추고, 가게 직원이나 경찰 아저씨에게 도움을 청해요'],
    ['🚨', '위험할 땐 112 (경찰), 불이 나거나 아프면 119! 꼭 기억해요'],
    ['🔐', '집 비밀번호와 우리 집 주소는 친구에게도 말하지 않아요'],
    ['📱', '인터넷에서 모르는 사람이 사진이나 이름을 물어보면 엄마 아빠에게 먼저 보여 줘요'],
    ['🤐', '"엄마한테 비밀이야" 하는 어른의 말은 꼭 엄마 아빠에게 말해야 하는 거예요'],
    ['🏃', '놀이터에선 미끄럼틀 거꾸로 오르지 않기, 그네 뒤로 지나가지 않기'],
    ['🧯', '불이 나면 "불이야!" 외치고, 몸을 낮춰 계단으로 나가요 (엘리베이터 X)'],
    ['🙋', '몸이 아프거나 누가 나를 아프게 하면 참지 말고 선생님이나 엄마 아빠에게 말해요'],
    ['🎒', '학교 끝나면 곧장 학원이나 집으로! 다른 곳에 갈 땐 먼저 엄마 아빠에게 말해요']
  ];

  App.widget({
    order: 42,
    html() {
      const s = SAFE[U.hash(U.todayIso() + 'safe') % SAFE.length];
      const home = D().safety.home[U.todayIso()];
      const showHome = U.hour() >= 11;
      return `<div class="card k-yellow safe-card"><h2><span class="emo">🦺</span>오늘의 안전 약속</h2>
        <div class="safe-tip"><span>${s[0]}</span><div>${U.esc(s[1])}</div></div>
        ${showHome ? (home ? `<div class="home-done">🏠 ${U.esc(home)}에 집에 왔어요. 오늘도 무사히 와 줘서 고마워 💛</div>`
          : '<button class="btn primary home-btn" id="home-in">🏠 집에 왔어요!</button>') : ''}</div>`;
    },
    bind(box) {
      const b = box.querySelector('#home-in');
      if (b) b.onclick = () => {
        const n = new Date();
        D().safety.home[U.todayIso()] = U.pad(n.getHours()) + ':' + U.pad(n.getMinutes());
        const keys = Object.keys(D().safety.home).sort();
        keys.slice(0, Math.max(0, keys.length - 60)).forEach(k => delete D().safety.home[k]);
        Store.save();
        App.confetti(['🏠', '💛', '✨']);
        App.modal(`<div class="reply-open"><div class="reply-big">🏠</div>
          <div class="fun-font" style="font-size:24px;color:var(--pink-ink)">어서 와, ${U.esc(U.call(name()))}!</div>
          <p class="letter-text small">손 씻고, 물 한 잔 마시고, 간식 먹으며 쉬자 🍪<br>오늘도 씩씩하게 와 줘서 정말 고마워.</p></div>
          <div class="act" style="justify-content:center"><button class="btn primary" data-close>다녀왔습니다! 🙌</button></div>`,
          m => m.querySelector('[data-close]').addEventListener('click', () => App.refresh()));
      };
    }
  });

  // ---------- 엄마아빠: 마음 읽기 ----------
  const TIPS = [
    ['질문을 바꿔 보세요', '"학교 어땠어?" 대신 "오늘 제일 웃겼던 일은 뭐야?" 처럼 구체적으로 물으면 이야기가 길어져요.'],
    ['감정에 이름 붙여 주기', '"속상했구나", "서운했겠다" 하고 마음을 먼저 말로 짚어 주면 아이는 이해받았다고 느껴요.'],
    ['공감 먼저, 해결은 나중에', '바로 해결책을 주기보다 "그랬구나" 하고 끝까지 들어 주세요. 해결은 아이가 물어볼 때.'],
    ['나란히 앉아 이야기하기', '마주 보는 것보다 차 안, 산책, 그림 그리기처럼 나란히 있을 때 속마음이 더 잘 나와요.'],
    ['잠들기 전 5분', '불 끄고 누운 뒤의 5분은 아이가 하루 중 마음을 제일 잘 여는 시간이에요.'],
    ['몸이 보내는 신호', '배가 아프다, 머리가 아프다는 말이 잦으면 마음이 힘든 신호일 수 있어요. 다그치지 말고 살펴 주세요.'],
    ['과정을 칭찬하기', '"잘했어"보다 "끝까지 해 낸 게 멋지다"처럼 노력을 칭찬하면 자신감이 쑥쑥 자라요.'],
    ['나도 실수해', '엄마 아빠의 실수담을 들려주면 아이도 자기 실수를 편하게 말할 수 있어요.'],
    ['친구 이야기에 귀 기울이기', '3학년은 친구 관계가 중요해지는 때예요. 친구 이름을 기억해 두었다가 물어봐 주세요.'],
    ['쉬는 것도 일정이에요', '학원이 많은 날엔 아무것도 안 하는 시간을 꼭 남겨 주세요. 심심함이 창의력을 키워요.']
  ];
  const STARTERS = [
    '오늘 누구 덕분에 웃었어?', '학교에서 제일 맛있던 반찬은?', '오늘 하루를 날씨로 말하면?', '친구에게 고마웠던 일 있어?',
    '오늘 용기 낸 순간이 있었어?', '선생님이 해 주신 말 중에 기억나는 거 있어?', '내일 기대되는 건 뭐야?', '오늘 조금 아쉬웠던 건?',
    '쉬는 시간에 뭐 하고 놀았어?', '요즘 제일 좋아하는 노래는?', '엄마 아빠가 해 줬으면 하는 거 있어?', '오늘 배운 것 중에 신기했던 건?',
    '네가 선생님이라면 뭘 가르치고 싶어?', '오늘 그림으로 그린다면 뭘 그릴래?', '요즘 친해지고 싶은 친구 있어?'
  ];
  const MOOD_SCORE = { sun: 3, cloud: 2, rain: 1, storm: 0 };

  function happiness() {
    const t = U.today(), acts = D().activities.filter(a => a.kind !== 'school');
    // 이번 주 학원·공부방 시간과 쉬는 오후
    let busy = 0, free = 0;
    const mon = U.addDays(t, -((t.getDay() + 6) % 7));
    for (let i = 0; i < 5; i++) {
      const d = U.addDays(mon, i), list = U.activitiesOn(d).filter(a => a.kind !== 'school');
      const m = list.reduce((s, a) => s + Math.max(0, (U.toMin(a.end) || 0) - (U.toMin(a.start) || 0)), 0);
      busy += m; if (m <= 60) free++;
    }
    // 활동 있는 날 기분 (최근 8주)
    const corr = acts.map(a => {
      const sc = [];
      for (let i = 1; i <= 56; i++) { const d = U.addDays(t, -i), m = D().moods[U.iso(d)]; if (m != null && (a.days || []).includes(d.getDay())) sc.push(MOOD_SCORE[m]); }
      return { a, n: sc.length, avg: sc.length ? sc.reduce((x, y) => x + y, 0) / sc.length : null };
    }).filter(x => x.n >= 3);
    const all = Object.values(D().moods).map(m => MOOD_SCORE[m]).filter(x => x != null);
    const base = all.length ? all.reduce((x, y) => x + y, 0) / all.length : null;
    const home = [...Array(7)].map((_, i) => { const d = U.addDays(t, -i); return { d, at: D().safety.home[U.iso(d)] }; }).reverse();
    return { busy, free, corr, base, home };
  }

  // ---------- 💐 엄마 아빠를 위한 마음 (엄마 입장도 따뜻하게) ----------
  const HELPS = [
    ['💆', '엄마 어깨 10번 주물러 드리기'], ['🥄', '저녁 먹을 때 수저 놓기'], ['🧦', '빨래 개는 것 도와드리기'], ['🌷', '"오늘 수고했어요" 말해 드리기'],
    ['🧸', '내 방 장난감 스스로 정리'], ['🍽️', '다 먹은 그릇 싱크대에 갖다 놓기'], ['🤗', '퇴근한 아빠 현관에서 안아 드리기'], ['☕', '엄마 아빠에게 물 한 잔 가져다 드리기'],
    ['🎨', '엄마 아빠 얼굴 그려서 선물하기'], ['🛏️', '아침에 이불 스스로 개기'], ['🎵', '엄마 아빠에게 노래 한 곡 불러 드리기'], ['👟', '신발 가지런히 정리하기']
  ];
  const MOM = [
    '오늘도 아이를 위해 마음 쓴 하루, 정말 수고 많으셨어요. 엄마의 웃음이 아이의 가장 큰 안심이에요. 💐',
    '완벽한 부모보다 함께 웃는 부모가 아이에게 더 큰 선물이에요. 오늘은 조금 대충해도 괜찮아요. ☕',
    '아이가 커서 기억하는 건 깨끗한 집보다 같이 웃던 저녁이래요. 오늘 저녁엔 엄마도 쉬어요. 🌙',
    '"고마워", "사랑해"는 엄마 아빠에게도 필요해요. 서로에게도 한마디 건네 보세요. 💞',
    '엄마가 쉬어야 가족이 웃어요. 오늘 30분, 엄마만을 위한 시간을 꼭 챙기세요. 🛁',
    '화를 낸 날도 괜찮아요. "아까는 미안해"라는 말이 아이에게 더 큰 배움이 돼요. 🌷'
  ];
  App.widget({
    order: 68,
    html() {
      D().helps = D().helps || {};
      const iso = U.todayIso(), h = HELPS[U.hash(iso + 'help') % HELPS.length], done = D().helps[iso];
      return `<div class="card k-blue"><h2><span class="emo">🧚</span>엄마 아빠 기쁘게 하기</h2>
        <div class="safe-tip"><span>${h[0]}</span><div class="fun-font" style="font-size:19px">${U.esc(h[1])}</div></div>
        ${done ? '<div class="home-done">💖 했어요! 엄마 아빠가 정말 행복해할 거야</div>' : '<button class="btn primary small" id="help-done" style="margin-top:10px">했어요! 🙌</button>'}</div>`;
    },
    bind(box) {
      const b = box.querySelector('#help-done');
      if (b) b.onclick = () => { D().helps[U.todayIso()] = HELPS[U.hash(U.todayIso() + 'help') % HELPS.length][1]; U.addWarmth && U.addWarmth(1); Store.save(); App.star('엄마 아빠 기쁘게 하기'); App.confetti(['💖', '🧚', '✨']); App.refresh(); };
    }
  });
  App.parentCards.push({
    top: true,
    html() {
      const iso = U.todayIso(), wk = U.addDays(U.today(), -6);
      const cards = D().hearts.filter(h => new Date(h.at) >= wk).length;
      const helps = Object.entries(D().helps || {}).filter(([d]) => d >= U.iso(wk));
      return `<div class="card wide k-pink"><h2><span class="emo">💐</span>엄마 아빠에게 보내는 한마디</h2>
        <p class="fun-font" style="font-size:20px;margin:4px 0 10px;line-height:1.5">${U.esc(MOM[U.hash(iso + 'mom') % MOM.length])}</p>
        <div class="row"><div class="grow">이번 주 ${U.esc(U.iga(name()))} 보낸 마음 카드 <b>${cards}장</b> 💌</div></div>
        ${helps.length ? helps.map(([d, t]) => `<div class="row"><span class="time">${U.mdDow(U.parse(d))}</span><div class="grow">🧚 ${U.esc(t)}</div></div>`).join('') : `<div class="row"><div class="grow">🧚 홈의 '엄마 아빠 기쁘게 하기'를 ${U.esc(U.iga(name()))} 하면 여기에 모여요.</div></div>`}</div>`;
    }
  });

  App.parentCards.push({
    html() {
      const iso = U.todayIso(), tip = TIPS[U.hash(iso + 'tip') % TIPS.length];
      const st = [0, 1, 2].map(k => STARTERS[(U.hash(iso + 'st') + k * 5) % STARTERS.length]);
      const h = happiness();
      const notes = [];
      if (h.busy >= 600) notes.push(`이번 주 학원·공부방이 ${U.dur(h.busy)}예요. 쉬는 오후가 ${h.free}일뿐이라, 하루쯤 '아무것도 안 하는 날'을 선물해 주세요 🌿`);
      else notes.push(`이번 주 학원·공부방 ${U.dur(h.busy)} · 여유 있는 오후 ${h.free}일. 균형이 좋아요 👍`);
      if (h.base != null) h.corr.forEach(c => {
        if (c.avg <= h.base - 0.5) notes.push(`${c.a.emoji} ${c.a.name} 있는 날은 기분이 조금 흐린 편이에요. 힘든 점이 없는지 살짝 물어봐 주세요.`);
        else if (c.avg >= h.base + 0.4) notes.push(`${c.a.emoji} ${c.a.name} 있는 날은 기분이 맑은 편이에요! 좋아하는 활동인가 봐요 ☀️`);
      });
      return `<div class="card wide k-mint"><h2><span class="emo">🫶</span>마음 읽기</h2>
        <div class="tip-box"><b>오늘의 팁 · ${U.esc(tip[0])}</b><p>${U.esc(tip[1])}</p></div>
        <h3 class="sub">💬 오늘 저녁 대화 시작하기</h3>
        ${st.map(s => `<div class="row"><div class="grow">"${U.esc(s)}"</div></div>`).join('')}
        <h3 class="sub">🌈 행복 체크</h3>
        ${notes.map(n => `<div class="row"><div class="grow">${U.esc(n)}</div></div>`).join('')}
        <h3 class="sub">🏠 집에 온 시간 (최근 7일)</h3>
        <div class="home-strip">${h.home.map(x => `<div><small>${U.mdDow(x.d).replace(/^\d+\//, '')}</small><b>${x.at ? U.esc(x.at) : '·'}</b></div>`).join('')}</div>
        <p class="muted" style="margin:8px 0 0">${U.esc(U.iga(name()))} '🏠 집에 왔어요'를 누른 시간이에요. 위치 추적이 아니라 '잘 왔다'는 작은 인사예요.</p></div>`;
    }
  });
})();
