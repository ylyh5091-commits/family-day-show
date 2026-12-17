// 🌟 오늘은 어떤 날? — 뜻깊은 날을 알려 주고, 특별한 날이 아니어도 '오늘을 뜻깊게 만드는 작은 미션'을 줘요
(function () {
  const DAYS = {
    '01-01': ['🎍', '새해 첫날', '올해 꼭 해 보고 싶은 일 한 가지를 가족에게 말해 봐요'],
    '03-01': ['🇰🇷', '삼일절', '나라를 위해 용기 낸 분들께 고마운 마음을 가져요'],
    '03-22': ['💧', '세계 물의 날', '양치할 때 컵 쓰기! 물을 아껴 봐요'],
    '04-05': ['🌳', '식목일', '화분에 물 주기, 나무 한 그루 안아 보기'],
    '04-22': ['🌍', '지구의 날', '안 쓰는 전등 끄기 대장 해 보기'],
    '05-05': ['🎈', '어린이날', '오늘의 주인공은 바로 너! 하고 싶은 놀이 1개 고르기'],
    '05-08': ['🌹', '어버이날', '엄마 아빠, 할머니 할아버지께 "사랑해요" 꼭 말하기'],
    '05-15': ['🍎', '스승의 날', '선생님께 손편지나 그림으로 "감사합니다" 전하기'],
    '05-20': ['🏠', '부부의 날', '엄마 아빠에게 둘이 처음 만난 이야기 들어 보기'],
    '06-05': ['🌱', '환경의 날', '분리수거 도와 드리기'],
    '06-06': ['🕊️', '현충일', '나라를 지켜 주신 분들을 생각하며 잠깐 묵념해요'],
    '07-17': ['📜', '제헌절', '우리 집 약속 하나 같이 정해 보기'],
    '08-15': ['🇰🇷', '광복절', '태극기 그려 보기'],
    '10-01': ['🎖️', '국군의 날', '우리를 지켜 주는 분들께 고마워요'],
    '10-03': ['☀️', '개천절', '우리나라의 생일! 하늘 한 번 올려다보기'],
    '10-09': ['✍️', '한글날', '세종대왕님께 감사! 예쁜 우리말로 가족에게 한 줄 편지'],
    '11-11': ['🌾', '농업인의 날', '밥 한 숟가락에도 고마운 마음 담아 먹기'],
    '12-25': ['🎄', '크리스마스', '가족을 꼭 안아 주며 "메리 크리스마스!"'],
    '12-31': ['🔔', '한 해의 마지막 날', '올해 가장 고마웠던 일 1가지씩 말하기']
  };
  const MISSIONS = [
    '가족 한 명에게 "고마워"라고 이유와 함께 말해 보기 🙏',
    '엄마 아빠를 10초 동안 꼭 안아 주기 🤗',
    '오늘 가장 웃겼던 일을 웃음 앨범에 남기기 😆',
    '친구의 좋은 점 한 가지 찾아서 말해 주기 🌟',
    '내 방 정리 5분 도전! ⏱️',
    '저녁 먹을 때 "오늘 제일 좋았던 일" 이야기하기 🍚',
    '할머니 할아버지께 안부 전화나 영상통화 하기 📞',
    '"괜찮아, 잘했어" 나에게 칭찬 한마디 💖',
    '가족 중 한 명 일을 몰래 도와주기 🧚',
    '오늘 고마웠던 일 3가지 떠올려 보기 ✨'
  ];
  const md = () => { const d = new Date(); return String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const dayNo = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000);
  App.widget({
    order: 4,
    html() {
      const today = DAYS[md()];
      const fam = (Store.data.bdays || []).filter((b) => b.md === md());
      const p = Store.profile();
      const mine = p.birthday && p.birthday === md();
      const [emo, name, todo] = today || ['🌟', '', MISSIONS[dayNo() % MISSIONS.length]];
      const done = (Store.data.meaning || {})[md() + new Date().getFullYear()];
      return `<div class="card wide k-purple mean-card"><h2><span class="emo">${emo}</span>${mine ? '오늘은 너의 생일이야! 🎂' : name ? `오늘은 ${name}` : '오늘을 뜻깊게 만드는 작은 미션'}</h2>
        ${fam.length ? `<p class="fun-font" style="margin:0 0 6px">🎉 오늘은 ${fam.map((b) => U.esc(b.name)).join(', ')}의 특별한 날이에요!</p>` : ''}
        <p class="mean-todo">${todo}</p>
        <button class="btn ${done ? '' : 'primary'} small" id="mean-done">${done ? '했어요! 오늘도 뜻깊은 하루 💖' : '해냈어요! ✨'}</button></div>`;
    },
    bind(box) {
      box.querySelector('#mean-done').onclick = () => {
        const k = md() + new Date().getFullYear(); Store.data.meaning = Store.data.meaning || {};
        if (Store.data.meaning[k]) return;
        Store.data.meaning[k] = 1; if (U.addWarmth) U.addWarmth(0.3); Store.save();
        App.confetti(['🌟', '💖', '✨', '🌷']); App.toast('뜻깊은 하루 완성! 가족 행복 온도가 올라갔어요 🌡️'); App.refresh();
      };
    }
  });
})();
