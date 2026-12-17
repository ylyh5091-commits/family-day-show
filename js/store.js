// 데이터 저장소 — 모든 데이터는 이 기기의 브라우저(localStorage)에만 저장됩니다.
(function () {
  // 보여주기(체험판)는 따로 저장 → 진짜 가족 기록과 절대 섞이지 않아요
  const DEMO = !!window.DEMO_MODE;
  const KEY = DEMO ? 'kid-planner-demo' : 'kid-planner-v1';
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  // 처음 열었을 때 보이는 예시 일정 (일정 탭에서 자유롭게 수정)
  function defaults() {
    return {
      version: 2,
      profile: {},            // 앱 안에서 바꾼 개인 설정 (my-profile.js 위에 덮어씀)
      activities: [
        { id: uid(), kind: 'school',  name: '학교',   emoji: '🏫', color: 'blue',   days: [1,2,3,4,5], start: '08:40', end: '13:40', place: '', prep: '', memo: '예시 시간이에요. 실제 하교 시간으로 바꿔 주세요.', fee: '', feeDay: '', pickup: '' },
        { id: uid(), kind: 'study',   name: '공부방', emoji: '📚', color: 'purple', days: [1,2,3,4,5], start: '14:00', end: '15:30', place: '', prep: '숙제 공책', memo: '', fee: '', feeDay: '', pickup: '' },
        { id: uid(), kind: 'academy', name: '줄넘기', emoji: '🤸', color: 'mint',   days: [1,3],       start: '16:00', end: '16:50', place: '', prep: '줄넘기 줄, 물병', memo: '', fee: '', feeDay: '', pickup: 'dad' },
        { id: uid(), kind: 'academy', name: '미술',   emoji: '🎨', color: 'pink',   days: [2,4],       start: '16:00', end: '17:00', place: '', prep: '앞치마', memo: '', fee: '', feeDay: '', pickup: 'mom' }
      ],
      // 할 일 하나로 통합: kind = prep(준비물) | homework(숙제) | submit(제출·납부) | event(행사) | todo(그 밖)
      // who = mom | dad | kid | ''   date = 'YYYY-MM-DD' (준비물·행사는 그날, 제출은 마감일)
      todos: [],
      letters: [],            // 엄마 아빠 편지 {id, from:'mom'|'dad', text, date(보여줄 날, 비우면 대기열), openedAt}
      moods: {},              // {'YYYY-MM-DD': 'sun'|'cloud'|'rain'|'storm'}
      hearts: [],             // 아이가 보낸 마음 {id, at, to:'mom'|'dad'|'both', msg, seen}
      promises: [],           // 약속 {id, title, date, who, done}
      good: {},               // 좋았던 일 {'YYYY-MM-DD': ['', '', '']}
      bag: { checked: {}, rewarded: {} },
      notebook: [],           // 알림장 원문 보관 {id, date, text}
      newsSeen: {},           // 학교 홈페이지 소식 읽음 표시
      vacations: [],          // 방학 {id, name, start, end, src}
      stars: { count: 0, goal: 10, reward: '주말에 좋아하는 간식 고르기', log: [] },
      quiz: { answered: {}, stamps: 0 },
      family: { pin: '', favFoods: [], allergies: [], warmth: 0, parties: 0, momBirthday: '', dadBirthday: '', anniversary: '' },
      changes: [],            // 이번만 바뀐 일정 {id, actId, date, type:'cancel'|'move'|'extra', start, end, note, src}
      answers: {},            // 오늘의 질문 답 {'YYYY-MM-DD': {q, kind, text}}
      wishes: [],             // 소원·먹고 싶은 것·갖고 싶은 것 {id, at, kind, text, src, status}
      surprises: [],          // 엄마 아빠 서프라이즈 {id, date, secret, kind, message, hints[], teaser, opened, hintIdx, wishId}
      coupons: [],            // 쿠폰함 {id, text, from, at, used}
      advent: {},             // 크리스마스 달력 {'YYYY-12-DD': true}
      bingo: {},              // 방학 빙고 {key: {cells:[], done:[]}}
      safety: { home: {} },   // '집에 왔어요' {'YYYY-MM-DD': 'HH:MM'}
      cache: { meals: {}, schedule: { at: 0, rows: [] } }
    };
  }

  const Store = {
    uid,
    demo: DEMO,
    data: null,
    load() {
      const d = defaults();
      try {
        let raw = null;
        try { raw = localStorage.getItem(KEY); } catch (e) { raw = null; }   // 저장소를 못 쓰는 브라우저에서도 열리게
        // 체험판: 처음이거나 보여 줄 이름이 바뀌었으면 예시 기록을 새로 채워요
        if (DEMO && raw) { try { if (JSON.parse(raw).demoName !== window.DEMO_NAME + (window.DEMO_VER || '')) raw = null; } catch (e) { raw = null; } }
        if (!raw && DEMO && window.DEMO_SEED) { window.DEMO_SEED(d, uid); this.data = d; this.save(); return d; }
        if (raw) {
          const saved = JSON.parse(raw);
          for (const k of Object.keys(saved)) {
            // 하위 객체는 새로 생긴 칸이 빠지지 않게 합칩니다
            if (d[k] && typeof d[k] === 'object' && !Array.isArray(d[k]) && saved[k] && typeof saved[k] === 'object' && !Array.isArray(saved[k])) d[k] = Object.assign(d[k], saved[k]);
            else d[k] = saved[k];
          }
        }
      } catch (e) { console.warn('불러오기 실패', e); }
      this.data = d;
      return d;
    },
    save() {
      try { localStorage.setItem(KEY, JSON.stringify(this.data)); }
      catch (e) { console.warn('저장 실패', e); }
    },
    reset() { localStorage.removeItem(KEY); this.load(); },
    // my-profile.js(git 제외 파일) + 앱 안에서 바꾼 값
    profile() {
      const base = (DEMO ? window.DEMO_PROFILE : window.MY_PROFILE) || {};
      const o = this.data.profile || {};
      return {
        appTitle: o.appTitle || base.appTitle || '우리 아이',
        childName: o.childName || base.childName || '아이',
        grade: +(o.grade || base.grade || 0),
        classNo: o.classNo || base.classNo || '',
        birthday: o.birthday || base.birthday || '',   // 'MM-DD'
        siblings: (Array.isArray(o.siblings) ? o.siblings : Array.isArray(base.siblings) ? base.siblings : []).filter(s => s && typeof s.name === 'string' && s.name.trim()).slice(0, 3),   // 동생 이름은 my-profile.js에만
        neisApiKey: o.neisApiKey || base.neisApiKey || '',
        school: Object.assign({ name: '', region: '', atptCode: '', schoolCode: '', homepage: '', links: [], newsBoards: [] }, base.school || {}, o.school || {})
      };
    },
    setProfile(patch) {
      const cur = this.data.profile || {};
      if (patch.school) patch.school = Object.assign({}, cur.school || {}, patch.school);
      this.data.profile = Object.assign({}, cur, patch);
      this.save();
    },
    addStar(reason) {
      const s = this.data.stars;
      s.count++;
      s.log.unshift({ at: new Date().toISOString(), reason });
      s.log = s.log.slice(0, 200);
      this.save();
      return s.count;
    },
    exportJSON() { return JSON.stringify(this.data, null, 2); },
    importJSON(text) {
      const obj = JSON.parse(text);
      if (!obj || typeof obj !== 'object' || !Array.isArray(obj.activities)) throw new Error('형식이 올바르지 않아요');
      localStorage.setItem(KEY, JSON.stringify(obj));
      this.load();
    }
  };
  window.Store = Store;
})();
