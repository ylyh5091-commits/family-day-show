// 🎪 보여주기(체험판) 전용 설정 — 학교·반·생일·연락처는 하나도 쓰지 않아요
// 이 컴퓨터에 개인 설정(my-profile.js)이 있으면 '이름'만 가져와요. 없으면(링크로 보낸 체험판) 가상의 아이 '봄이'
(function () {
  const mine = window.MY_PROFILE || {};
  const name = typeof mine.childName === 'string' && mine.childName.trim() ? mine.childName.trim().slice(0, 10) : '봄이';
  const title = '오늘도 행복한 우리가족';   // 체험판 앱 이름 (아이 이름은 인사말에만)
  const s0 = Array.isArray(mine.siblings) ? mine.siblings[0] : null;   // 동생은 이름만 (나이·성은 버려요)
  const sibs = s0 && typeof s0.name === 'string' && s0.name.trim() ? [{ name: s0.name.trim().slice(0, 10) }] : [];
  window.MY_PROFILE = undefined;   // 나머지 개인 정보는 체험판에서 버려요
  window.DEMO_MODE = true;
  window.DEMO_NAME = name;
  window.DEMO_VER = '·3';   // 예시 기록이 바뀌면 숫자를 올려요 (예전 체험 기록을 새 예시로)
  window.DEMO_PROFILE = {
    appTitle: title, childName: name, siblings: sibs, grade: 3, classNo: '', birthday: '',
    school: { name: '', region: '', atptCode: '', schoolCode: '', homepage: '', links: [], newsBoards: [] }
  };
})();
window.addEventListener('DOMContentLoaded', () => {
  const r = document.createElement('div');
  r.className = 'demo-ribbon';
  r.innerHTML = '<b class="demo-tag">체험판</b> 🎈 마음껏 눌러 봐! <button type="button" class="share" title="카톡으로 이 앱 자랑하기">💌 자랑하기</button> <button type="button" class="reset" title="처음 모습으로 돌아가기">🔄 처음부터</button>';
  // 카카오톡 등으로 체험판 링크 보내기: 휴대폰 공유 창 → 안 되면 복사 → 그것도 안 되면 링크를 보여 줘요
  // ?v= 숫자를 바꾸면 카톡이 미리보기(제목·그림)를 새로 읽어요
  const LINK = /\.github\.io$/.test(location.hostname) ? location.origin + location.pathname + '?v=1219' : 'https://claude.ai/artifact/BmWRGiyuvbvNPNqK6F58CD';
  const MSG = '🎀 [체험판] 오늘도 행복한 우리가족 — 아이와 엄마 아빠가 마음 카드·편지·오늘의 질문을 주고받는 가족 앱이에요. 한번 눌러 보세요! 💞';
  r.querySelector('.share').onclick = async () => {
    try { if (navigator.share) { await navigator.share({ title: '오늘도 행복한 우리가족 체험판', text: MSG, url: LINK }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(MSG + '\n' + LINK); App.toast('링크를 담았어! 카톡 대화창에 붙여 넣어 줘 💛'); return; } catch (e) { /* 복사 막힘 */ }
    App.modal(`<h3>💌 우리 가족 앱 자랑하기</h3><p>아래 글을 꾹 눌러 복사해서 카톡에 붙여 넣어 줘!</p>
      <textarea readonly rows="4" style="width:100%">${MSG}\n${LINK}</textarea>`);
  };
  r.querySelector('.reset').onclick = () => {
    try { localStorage.removeItem('kid-planner-demo'); } catch (e) { /* 저장소를 못 쓰는 곳이면 그냥 새로 채워요 */ }
    Store.data = null; Store.load();
    document.body.dataset.theme = Store.data.family.theme || 'strawberry';
    App.go('home'); App.toast('짠! 처음 모습으로 돌아왔어 🎈 마음껏 다시 눌러 봐!');
  };
  document.body.appendChild(r);
});
window.DEMO_SEED = function (d, uid) {
  const t = new Date(); t.setHours(0, 0, 0, 0);
  const iso = n => { const x = new Date(t); x.setDate(x.getDate() + n); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); };
  const at = n => { const x = new Date(); x.setHours(x.getHours() - n); return x.toISOString(); };
  const n = window.DEMO_NAME || '봄이';
  d.demoName = n + (window.DEMO_VER || '');   // 이름이 바뀌면 예시 기록을 새로 채우려고 기억해 둬요
  d.family.theme = 'unicorn';
  d.family.mascot = '🐰';
  d.family.warmth = 42;
  d.family.favFoods = ['돈가스', '딸기', '미역국'];
  ['sun', 'sun', 'cloud', 'sun', 'rain', 'sun', 'sun', 'cloud', 'sun', 'sun'].forEach((m, i) => d.moods[iso(-10 + i)] = m);
  d.letters = [
    { id: uid(), from: 'mom', text: `${U.call(n)}, 오늘도 씩씩하게 웃어 줘서 고마워. 저녁에 꼭 안아 줄게 🌷`, date: iso(0), openedAt: '' },
    { id: uid(), from: 'dad', text: `아빠는 언제나 ${n} 편이야. 오늘 하루도 신나게! ⭐`, date: '', openedAt: '' }
  ];
  d.hearts = [
    { id: uid(), at: at(2), to: 'both', msg: '엄마 아빠 사랑해요 💖', seen: false, theme: 'unicorn', stickers: ['💖', '🦄', '🌈', '🎀'] },
    { id: uid(), at: at(26), to: 'mom', msg: '맛있는 거 고마워요 😋', seen: true, theme: 'berry', stickers: ['🍓', '🍰'],
      reply: { from: 'mom', sticker: '🤗', text: '꼭 안아 줄게!', at: at(25), seen: false } }
  ];
  d.todos = [
    { id: uid(), title: '색연필 챙기기', kind: 'prep', date: iso(1), who: 'kid', done: false, src: 'notice' },
    { id: uid(), title: '수학익힘책 54~55쪽', kind: 'homework', date: iso(1), who: 'kid', done: false, src: 'notice' },
    { id: uid(), title: '체험학습 신청서 제출', kind: 'submit', date: iso(3), who: 'mom', done: false, src: 'notice' }
  ];
  d.promises = [{ id: uid(), title: '주말에 같이 쿠키 굽기 🍪', date: iso(2), who: 'both', done: false }];
  d.good[iso(-1)] = ['친구랑 줄넘기 100개 했어', '급식에 돈가스 나왔어', '미술 시간에 칭찬받았어'];
  d.episodes = [
    { id: uid(), at: at(5), tag: '😆', by: 'kid', text: '아빠가 줄넘기 2단 뛰기 하다가 줄에 걸렸어 ㅋㅋㅋ', photo: '' },
    { id: uid(), at: at(30), tag: '🥰', by: 'mom', text: '간식을 동생이랑 반씩 나눠 먹었어요. 마음이 쑥쑥 자라요', photo: '' },
    { id: uid(), at: at(54), tag: '💪', by: 'kid', text: '수학 익힘책 혼자 다 풀었다!', photo: '' }
  ];
  const md = (k) => iso(k).slice(5);
  d.bdays = [
    { id: uid(), kind: 'friend', name: '서연이', md: md(3), memo: '리본 머리핀' },
    { id: uid(), kind: 'grand', name: '외할머니', md: md(9), memo: '꽃 좋아하심' },
    { id: uid(), kind: 'teacher', name: '담임 선생님', md: md(40), memo: '' }
  ];
  d.stars.count = 7;
  d.stars.reward = '주말에 좋아하는 간식 고르기';
  d.vacations = [{ id: uid(), name: '겨울방학', start: iso(12), end: iso(70), src: 'demo' }];
};
