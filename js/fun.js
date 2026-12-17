// 재미 탭: 칭찬 스티커, 오늘의 퀴즈, 놀거리 뽑기, 오늘의 그림 미션
(function () {
  const D = () => Store.data;

  // 초등 3학년 눈높이 퀴즈 [문제, 보기, 정답 번호, 한마디]
  const QUIZ = [
    ['펭귄은 하늘을 날 수 있을까요?', ['날 수 있어요', '날 수 없어요'], 1, '펭귄은 날개로 물속을 쌩쌩 헤엄쳐요!'],
    ['거미의 다리는 몇 개일까요?', ['6개', '8개', '10개'], 1, '거미는 곤충이 아니라서 다리가 8개예요.'],
    ['곤충의 다리는 몇 개일까요?', ['4개', '6개', '8개'], 1, '개미, 나비, 무당벌레 모두 다리가 6개!'],
    ['무지개는 몇 가지 색일까요?', ['5가지', '7가지', '9가지'], 1, '빨주노초파남보, 7가지 색이에요.'],
    ['물이 꽁꽁 얼면 무엇이 될까요?', ['수증기', '얼음', '구름'], 1, '0도보다 차가워지면 물이 얼음이 돼요.'],
    ['지구에서 가장 큰 동물은?', ['코끼리', '흰긴수염고래', '기린'], 1, '흰긴수염고래는 버스 몇 대를 이은 것만큼 길어요.'],
    ['우리나라 나라꽃은 무엇일까요?', ['무궁화', '장미', '해바라기'], 0, '무궁화는 "끝없이 피는 꽃"이라는 뜻이에요.'],
    ['한글을 만든 임금님은?', ['세종대왕', '이순신', '광개토대왕'], 0, '세종대왕님 덕분에 우리가 글을 쉽게 써요.'],
    ['해는 어느 쪽에서 떠오를까요?', ['동쪽', '서쪽', '북쪽'], 0, '해는 동쪽에서 떠서 서쪽으로 져요.'],
    ['9 × 7 = ?', ['56', '63', '72'], 1, '구칠 육십삼!'],
    ['6 × 8 = ?', ['42', '48', '54'], 1, '육팔 사십팔!'],
    ['4 × 9 = ?', ['32', '36', '40'], 1, '사구 삼십육!'],
    ['100 - 37 = ?', ['63', '73', '67'], 0, '100에서 37을 빼면 63이에요.'],
    ['25 + 48 = ?', ['63', '73', '83'], 1, '25 + 48 = 73'],
    ['1시간은 몇 분일까요?', ['30분', '60분', '100분'], 1, '긴바늘이 한 바퀴 돌면 1시간, 60분!'],
    ['1분은 몇 초일까요?', ['30초', '60초', '100초'], 1, '하나, 둘, 셋… 예순까지 세면 1분!'],
    ['1m는 몇 cm일까요?', ['10cm', '100cm', '1000cm'], 1, '1m = 100cm 예요.'],
    ['1kg은 몇 g일까요?', ['100g', '1000g', '10g'], 1, '1kg = 1000g 예요.'],
    ['개구리의 어릴 때 이름은?', ['올챙이', '애벌레', '병아리'], 0, '올챙이 → 뒷다리 → 앞다리 → 개구리!'],
    ['나비가 되기 전 모습은?', ['올챙이', '애벌레', '달팽이'], 1, '애벌레 → 번데기 → 나비로 변해요.'],
    ['식물이 자라려면 꼭 필요한 것은?', ['햇빛과 물', '사탕', '장난감'], 0, '식물은 햇빛과 물로 양분을 만들어요.'],
    ['북극에 사는 하얀 곰은?', ['반달가슴곰', '북극곰', '판다'], 1, '북극곰의 털은 추위를 막아 줘요.'],
    ['세 개의 변으로 된 도형은?', ['사각형', '삼각형', '원'], 1, '삼각형은 변 3개, 꼭짓점 3개!'],
    ['원에는 꼭짓점이 몇 개일까요?', ['0개', '1개', '4개'], 0, '원은 동글동글, 뾰족한 곳이 없어요.'],
    ['빨강 + 노랑 물감을 섞으면?', ['주황', '초록', '보라'], 0, '미술 시간에 직접 섞어 볼까요?'],
    ['파랑 + 노랑 물감을 섞으면?', ['초록', '주황', '분홍'], 0, '나뭇잎 색 초록이 돼요.'],
    ['빨강 + 파랑 물감을 섞으면?', ['보라', '초록', '갈색'], 0, '포도 같은 보라색!'],
    ['우리가 숨을 쉬게 해 주는 몸속 기관은?', ['폐', '위', '뼈'], 0, '폐는 공기를 들이마시고 내보내요.'],
    ['달은 스스로 빛을 낼까요?', ['스스로 빛나요', '햇빛을 받아 빛나요'], 1, '달은 햇빛을 반사해서 밝게 보여요.'],
    ['겨울잠을 자는 동물은?', ['곰', '고양이', '강아지'], 0, '곰, 다람쥐, 개구리는 겨울잠을 자요.'],
    ['"고맙습니다"를 영어로 하면?', ['Sorry', 'Thank you', 'Hello'], 1, 'Thank you! 오늘 누구에게 말해 볼까요?'],
    ['영어 "apple"은 무엇일까요?', ['사과', '바나나', '포도'], 0, 'A is for apple 🍎'],
    ['우리나라의 수도는?', ['서울', '부산', '대전'], 0, '서울은 우리나라의 수도예요.'],
    ['사계절 중 가장 추운 계절은?', ['봄', '여름', '겨울'], 2, '겨울엔 눈사람을 만들 수 있어요!'],
    ['눈송이(눈 결정)는 보통 몇 갈래 모양일까요?', ['4갈래', '6갈래', '8갈래'], 1, '눈 결정은 대부분 육각형 모양이에요.'],
    ['꿀벌이 꽃에서 모으는 것은?', ['꿀과 꽃가루', '소금', '모래'], 0, '꿀벌은 꽃가루를 옮겨 열매를 맺게 도와요.'],
    ['목이 아주 긴 초식 공룡은?', ['브라키오사우루스', '티라노사우루스', '벨로키랍토르'], 0, '높은 나뭇잎도 냠냠 먹었대요.'],
    ['해가 지는 쪽은?', ['동쪽', '서쪽', '남쪽'], 1, '저녁 노을은 서쪽 하늘에서 볼 수 있어요.'],
    ['일주일은 며칠일까요?', ['5일', '6일', '7일'], 2, '월화수목금토일, 7일!'],
    ['1년은 몇 달일까요?', ['10달', '12달', '13달'], 1, '1월부터 12월까지 12달이에요.'],
    ['줄넘기 2단 뛰기는 한 번 뛸 때 줄이 몇 번 돌까요?', ['1번', '2번', '3번'], 1, '한 번 뛰는 동안 줄이 두 바퀴! 도전해 볼까요?'],
    ['3 × 3 = ?', ['6', '9', '12'], 1, '삼삼은 구!']
  ];

  const IDEAS = {
    home: { label: '🏠 집에서', list: ['이불로 텐트 만들어 거실 캠핑', '가족 보드게임 대회', '쿠키·주먹밥 같이 만들기', '종이접기 대회 (가장 멋진 작품에 별!)', '가족 사진첩 꾸미기', '손전등 그림자 연극', '집 안 보물찾기 (아빠가 숨기기)', '동화책 역할극 하기', '가족 노래자랑', '블록으로 우리 집 짓기', '엄마 아빠 어릴 적 이야기 듣기', '가족 신문 만들기'] },
    out: { label: '🌳 밖에서', list: ['동네 공원 산책하며 예쁜 돌·나뭇잎 모으기', '도서관 가서 책 3권 빌리기', '놀이터에서 줄넘기 기록 도전', '자전거·킥보드 타기', '밤하늘 별자리 찾기', '시장 구경하고 간식 하나 고르기', '사진 찍기 산책 (주제: 동그라미 찾기)'] },
    trip: { label: '🚗 나들이', list: ['가까운 박물관 구경', '동물원 동물 친구 만나기', '미술관에서 그림 감상', '도서관에서 그림책 고르기', '공원 산책길 걷기'] },
    winter: { label: '☃️ 겨울 특별', list: ['눈사람 만들기', '눈썰매 타기', '따뜻한 코코아 파티', '크리스마스 카드 만들어 선생님·친구에게', '귤 까서 귤 탑 쌓기', '털장갑 끼고 눈 위에 그림 그리기'] },
    summer: { label: '🍉 여름 특별', list: ['물총 놀이', '수박 화채 만들기', '계곡·물놀이장 가기', '아이스크림 만들기', '반딧불이·곤충 관찰'] }
  };
  const ART = ['내가 꿈꾸는 우리 집', '우리 가족 얼굴', '상상 속 동물 만들기', '10년 뒤의 나', '겨울 풍경', '내가 제일 좋아하는 음식', '하늘을 나는 학교', '바닷속 세상', '엄마 아빠에게 주는 상장', '내가 만든 캐릭터', '비 오는 날', '꿈에서 본 장면', '나만의 놀이공원', '미래의 자동차', '우리 동네 지도'];

  function seasonal() {
    const m = new Date().getMonth() + 1;
    return [IDEAS.home, IDEAS.out, IDEAS.trip].concat((m === 12 || m <= 2) ? [IDEAS.winter] : (m >= 6 && m <= 8) ? [IDEAS.summer] : []);
  }
  function todaysQuiz(i) { const n = (U.hash(U.todayIso()) + i * 7) % QUIZ.length; return { n, q: QUIZ[n] }; }

  // 홈: 오늘의 퀴즈 맛보기
  App.widget({
    order: 80,
    html() {
      const a = D().quiz.answered[U.todayIso() + '#0'];
      const { q } = todaysQuiz(0);
      return `<div class="card k-purple"><h2><span class="emo">🧩</span>오늘의 퀴즈<button class="more" data-go="fun">재미 ›</button></h2>
        <p style="margin:0 0 8px;font-size:17px">${U.esc(q[0])}</p>
        ${a ? `<p class="muted" style="margin:0">${a.ok ? '정답! 🎉' : '아쉬워요, 내일 또 도전!'} · 퀴즈 도장 ${D().quiz.stamps}개</p>` : '<button class="btn primary small" data-go="fun">풀러 가기 ✏️</button>'}</div>`;
    }
  });

  App.register('fun', {
    tab: 4, icon: '🎈', label: '재미',
    render(root) {
      const s = D().stars;
      const goal = s.goal || 10;
      const inRound = s.count % goal;
      const rounds = Math.floor(s.count / goal);
      const qs = [0, 1, 2].map(i => ({ i, ...todaysQuiz(i), a: D().quiz.answered[U.todayIso() + '#' + i] }));
      const art = ART[U.hash(U.todayIso() + 'art') % ART.length];
      root.innerHTML = `
        <div class="top"><div><div class="date">${U.korDate(U.today())}</div><h1>🎈 재미 놀이터</h1></div></div>
        <div class="grid">
          <div class="card wide k-yellow"><h2><span class="emo">⭐</span>칭찬 스티커판<span class="more" style="cursor:default">${rounds ? `🏆 ${rounds}번 완성!` : ''}</span></h2>
            <div class="stars">${[...Array(goal)].map((_, i) => `<span class="${i < inRound ? '' : 'star-off'}">⭐</span>`).join('')}</div>
            <p style="margin:8px 0 0">별 <b class="big">${inRound}</b> / ${goal} · ${goal - inRound}개 더 모으면 <b>${U.esc(s.reward)}</b> 🎁</p>
            <div class="toolbar" style="margin:12px 0 0"><button class="btn primary small" id="st-add">칭찬 별 주기 ⭐</button><button class="btn small ghost" id="st-sub">하나 빼기</button><span class="sp"></span><button class="btn small" id="st-log">별 받은 이유 보기</button></div>
          </div>
          <div class="card wide k-purple"><h2><span class="emo">🧩</span>오늘의 퀴즈 3문제<span class="more" style="cursor:default">퀴즈 도장 ${D().quiz.stamps}개 · 5개마다 별!</span></h2>
            ${qs.map(x => `<div class="quiz" data-q="${x.i}"><p class="fun-font" style="font-size:19px;margin:10px 0 4px">Q${x.i + 1}. ${U.esc(x.q[0])}</p>
              ${x.q[1].map((o, oi) => `<button class="btn quiz-opt ${x.a ? (oi === x.q[2] ? 'ok' : (oi === x.a.pick ? 'no' : '')) : ''}" data-opt="${oi}" ${x.a ? 'aria-disabled="true"' : ''}>${'①②③'[oi]} ${U.esc(o)}</button>`).join('')}
              ${x.a ? `<p class="muted" style="margin:4px 0 0">${x.a.ok ? '딩동댕! 🎉 ' : '아쉬워요! '}${U.esc(x.q[3])}</p>` : ''}</div>`).join('')}
          </div>
          <div class="card k-mint"><h2><span class="emo">🎲</span>오늘 뭐 하고 놀까?</h2>
            <div class="seg" id="idea-cat">${seasonal().map((c, i) => `<button data-c="${i}" class="${i === 0 ? 'on' : ''}">${c.label}</button>`).join('')}</div>
            <div class="idea-box" id="idea-out">🎁 뽑기 버튼을 눌러 봐!</div>
            <button class="btn primary" id="idea-go" style="width:100%">놀거리 뽑기 🎰</button>
            <p class="muted" style="margin:8px 0 0">나들이 장소는 방문 전에 운영 시간을 꼭 확인해요.</p>
          </div>
          <div class="card k-pink"><h2><span class="emo">🎨</span>오늘의 그림 미션</h2>
            <p class="fun-font" style="font-size:24px;margin:6px 0;color:var(--pink-ink)">"${U.esc(art)}"</p>
            <p class="muted">다 그리면 엄마 아빠에게 보여 주고 별 받기! 그림은 사진으로 남겨 두세요.</p>
            <button class="btn small" id="art-done">다 그렸어요! 🖍️</button>
          </div>
          ${App.funCards.map(c => c.html()).join('')}
        </div>`;
      App.funCards.forEach(c => c.bind && c.bind(root));

      root.querySelector('#st-add').onclick = () => {
        App.modal(`<h3>⭐ 무엇을 칭찬할까요?</h3>
          <div class="hearts">${['스스로 일어났어요', '숙제를 다 했어요', '동생·친구를 도왔어요', '골고루 먹었어요', '정리 정돈 최고', '용기를 냈어요', '고운 말을 썼어요'].map(r => `<button class="heart-btn" data-r="${r}">${r}</button>`).join('')}</div>
          <label class="f">직접 적기</label><input type="text" id="st-reason" maxlength="40" placeholder="줄넘기 2단 뛰기 성공!">
          <p class="err" id="st-err"></p>
          <div class="act"><button class="btn" data-close>취소</button><button class="btn primary" id="st-ok">별 주기</button></div>`,
          (m, close) => {
            const inp = m.querySelector('#st-reason');
            inp.oninput = () => m.querySelector('#st-err').textContent = '';
            m.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { inp.value = b.dataset.r; });
            m.querySelector('#st-ok').onclick = () => {
              if (!inp.value.trim()) { m.querySelector('#st-err').textContent = '칭찬할 이유를 골라 주세요.'; return; }
              close(); App.star(inp.value.trim()); App.refresh();
            };
          });
      };
      root.querySelector('#st-sub').onclick = () => { if (s.count > 0) App.confirm('별을 하나 뺄까요?', () => { s.count--; Store.save(); App.refresh(); }); };
      root.querySelector('#st-log').onclick = () => App.modal(`<h3>⭐ 별 받은 이유</h3>${s.log.length ? s.log.slice(0, 50).map(l => `<div class="row"><span class="time">${U.mdDow(new Date(l.at))}</span><div class="grow">${U.esc(l.reason)}</div></div>`).join('') : '<div class="empty">아직 받은 별이 없어요. 첫 별을 모아 봐요!</div>'}<div class="act"><button class="btn primary" data-close>닫기</button></div>`);

      root.querySelectorAll('.quiz').forEach(box => {
        const i = +box.dataset.q;
        box.querySelectorAll('[data-opt]').forEach(b => b.onclick = () => {
          const key = U.todayIso() + '#' + i;
          if (D().quiz.answered[key]) return;
          const { q } = todaysQuiz(i);
          const pick = +b.dataset.opt, ok = pick === q[2];
          D().quiz.answered[key] = { pick, ok };
          if (ok) {
            D().quiz.stamps++;
            Store.save();
            if (D().quiz.stamps % 5 === 0) App.star('퀴즈 도장 5개'); else App.confetti(['🎉', '✅', '✨']);
          } else Store.save();
          App.refresh();
        });
      });

      let cat = 0;
      root.querySelectorAll('#idea-cat [data-c]').forEach(b => b.onclick = () => { cat = +b.dataset.c; root.querySelectorAll('#idea-cat [data-c]').forEach(x => x.classList.toggle('on', x === b)); });
      root.querySelector('#idea-go').onclick = () => {
        const list = seasonal()[cat].list;
        const out = root.querySelector('#idea-out');
        let n = 0;
        out.classList.add('spin');
        const tick = setInterval(() => {
          out.textContent = list[Math.floor(Math.random() * list.length)];
          if (++n > 14) {
            clearInterval(tick);
            out.classList.remove('spin');
            out.textContent = '✨ ' + list[Math.floor(Math.random() * list.length)] + ' ✨';
            out.classList.remove('pop'); void out.offsetWidth; out.classList.add('pop');
          }
        }, 70);
      };
      root.querySelector('#art-done').onclick = () => {
        const key = 'art-' + U.todayIso();
        if (D().quiz.answered[key]) { App.toast('오늘 그림 별은 이미 받았어요 🎨'); return; }
        D().quiz.answered[key] = { ok: true };
        App.star('그림 미션: ' + art);
        App.refresh();
      };
    }
  });
})();
