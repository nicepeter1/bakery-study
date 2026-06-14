// ===================================================
// 제과제빵기능사 합격 스터디 — UI 로직
// ===================================================

// ── 상태 ──────────────────────────────────────────
let state = {
  mode: 'written',       // 'written' | 'practical'
  catId: null,           // 선택된 필기 카테고리 id
  unitId: null,          // 선택된 필기 단원 id
  tab: 'summary',        // 'summary' | 'quiz'
  answers: {},           // { qIndex: optIndex }
  submitted: false,
  pCatId: null           // 실기 카테고리 id
};

// ── 초기화 ────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  renderCategoryTabs();
  renderPracticalCatNav();
});

// ── 모드 전환 (필기 / 실기) ──────────────────────
function switchMode(mode) {
  state.mode = mode;
  document.getElementById('written-app').style.display  = mode === 'written'   ? 'flex' : 'none';
  document.getElementById('practical-app').style.display = mode === 'practical' ? 'block' : 'none';

  document.querySelectorAll('.mnav').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('.mnav')[mode === 'written' ? 0 : 1].classList.add('active');

  if (mode === 'practical' && !state.pCatId) {
    selectPCat(APP_DATA.practical[0].id);
  }
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 필기 — 사이드바
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function renderCategoryTabs() {
  const el = document.getElementById('cat-tabs');
  el.innerHTML = APP_DATA.written.map(cat => `
    <button class="cat-btn" id="cat-${cat.id}" onclick="selectCategory('${cat.id}')">
      ${cat.icon} ${cat.name}
    </button>
  `).join('');
}

function selectCategory(catId) {
  state.catId = catId;
  state.unitId = null;
  state.tab = 'summary';
  state.answers = {};
  state.submitted = false;

  document.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('active'));
  document.getElementById('cat-' + catId)?.classList.add('active');

  renderUnitList(catId);
  showPlaceholder();
}

function renderUnitList(catId) {
  const cat = APP_DATA.written.find(c => c.id === catId);
  const el = document.getElementById('unit-list');
  if (!cat) { el.innerHTML = ''; return; }

  el.innerHTML = cat.units.map(u => `
    <div class="unit-item" id="unit-${u.id}" onclick="selectUnit('${catId}','${u.id}')">
      ${u.icon} ${u.name}
    </div>
  `).join('');
}

function selectUnit(catId, unitId) {
  state.catId = catId;
  state.unitId = unitId;
  state.tab = 'summary';
  state.answers = {};
  state.submitted = false;

  document.querySelectorAll('.unit-item').forEach(b => b.classList.remove('active'));
  document.getElementById('unit-' + unitId)?.classList.add('active');

  renderContent();
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 필기 — 콘텐츠 영역
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function showPlaceholder() {
  document.getElementById('content').innerHTML = `
    <div class="content-placeholder">
      <span>📖</span>
      <p>왼쪽에서 단원을 선택하세요</p>
    </div>`;
}

function renderContent() {
  const cat  = APP_DATA.written.find(c => c.id === state.catId);
  const unit = cat?.units.find(u => u.id === state.unitId);
  if (!unit) return;

  document.getElementById('content').innerHTML = `
    <div class="tab-bar">
      <button class="tab-btn ${state.tab==='summary'?'active':''}" onclick="switchTab('summary')">📋 요약보기</button>
      <button class="tab-btn ${state.tab==='quiz'?'active':''}"    onclick="switchTab('quiz')">✏️ 문제풀기 (${unit.questions.length}문제)</button>
    </div>
    <div id="tab-content"></div>
  `;
  renderTabContent(unit);
}

function switchTab(tab) {
  state.tab = tab;
  if (tab === 'quiz') {
    state.answers = {};
    state.submitted = false;
  }
  const cat  = APP_DATA.written.find(c => c.id === state.catId);
  const unit = cat?.units.find(u => u.id === state.unitId);
  if (!unit) return;

  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('.tab-btn')[tab==='summary'?0:1].classList.add('active');

  renderTabContent(unit);
}

function renderTabContent(unit) {
  const el = document.getElementById('tab-content');
  if (state.tab === 'summary') {
    el.innerHTML = `<div class="summary">${unit.summary}</div>`;
  } else {
    el.innerHTML = renderQuizHTML(unit.questions);
  }
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 필기 — 퀴즈
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function renderQuizHTML(questions) {
  const cards = questions.map((q, qi) => `
    <div class="q-card" id="qcard-${qi}">
      <div class="q-num">문제 ${qi + 1} / ${questions.length}</div>
      <div class="q-text">${q.q}</div>
      <div class="opts">
        ${q.opts.map((opt, oi) => `
          <button class="opt" id="opt-${qi}-${oi}"
            onclick="selectAnswer(${qi}, ${oi})"
            ${state.submitted ? 'disabled' : ''}>
            <span style="color:#c8601a;font-weight:700;margin-right:6px">${['①','②','③','④'][oi]}</span>${opt}
          </button>
        `).join('')}
      </div>
      <div class="expl" id="expl-${qi}">${q.ex}</div>
    </div>
  `).join('');

  return `
    <div class="quiz-header">
      <h2>✏️ 기출 유형 문제</h2>
      <span class="progress">총 ${questions.length}문제</span>
    </div>
    ${cards}
    <div class="submit-wrap">
      <button class="submit-btn" id="submit-btn" onclick="submitQuiz()">채점하기 →</button>
    </div>
  `;
}

function selectAnswer(qi, oi) {
  if (state.submitted) return;
  state.answers[qi] = oi;

  const cat  = APP_DATA.written.find(c => c.id === state.catId);
  const unit = cat?.units.find(u => u.id === state.unitId);
  if (!unit) return;

  const opts = document.querySelectorAll(`#qcard-${qi} .opt`);
  opts.forEach((b, i) => {
    b.classList.toggle('selected', i === oi);
  });
}

function submitQuiz() {
  const cat  = APP_DATA.written.find(c => c.id === state.catId);
  const unit = cat?.units.find(u => u.id === state.unitId);
  if (!unit) return;

  // 미선택 확인
  const unanswered = unit.questions.map((_, i) => i).filter(i => state.answers[i] === undefined);
  if (unanswered.length > 0) {
    if (!confirm(`${unanswered.length}문제를 아직 선택하지 않았습니다. 그래도 채점할까요?`)) return;
  }

  state.submitted = true;

  let correct = 0;
  unit.questions.forEach((q, qi) => {
    const chosen = state.answers[qi];
    const right  = q.a;

    // 옵션 스타일
    const opts = document.querySelectorAll(`#qcard-${qi} .opt`);
    opts.forEach((b, oi) => {
      b.disabled = true;
      b.classList.remove('selected');
      if (oi === right)  b.classList.add('correct');
      if (oi === chosen && chosen !== right) b.classList.add('wrong');
    });

    // 정답 여부 카드 표시
    const card = document.getElementById('qcard-${qi}');
    const qcard = document.getElementById(`qcard-${qi}`);
    const isCorrect = chosen === right;
    if (isCorrect) correct++;

    // 배지 추가
    const numEl = qcard.querySelector('.q-num');
    numEl.innerHTML += ` <span class="result-badge ${isCorrect ? 'correct' : 'wrong'}">${isCorrect ? '✓ 정답' : '✗ 오답'}</span>`;

    // 해설 표시
    document.getElementById(`expl-${qi}`).classList.add('show');

    qcard.classList.add('answered');
  });

  // 점수 카드
  const pct = Math.round((correct / unit.questions.length) * 100);
  const msg = pct >= 80 ? '🎉 훌륭해요! 합격 수준입니다!' :
              pct >= 60 ? '💪 조금 더 노력하면 합격할 수 있어요!' :
                          '📚 요약본을 다시 한번 복습해 보세요!';

  const wrap = document.getElementById('submit-btn').parentElement;
  wrap.innerHTML = `
    <div class="score-card">
      <div class="score-big">${correct} / ${unit.questions.length}</div>
      <div class="score-sub">정답률 ${pct}%</div>
      <div class="score-msg">${msg}</div>
    </div>
    <button class="reset-btn" onclick="resetQuiz()">🔄 다시 풀기</button>
  `;

  // 상단 스크롤
  document.getElementById('content').scrollTo({ top: 0, behavior: 'smooth' });
}

function resetQuiz() {
  state.answers   = {};
  state.submitted = false;
  const cat  = APP_DATA.written.find(c => c.id === state.catId);
  const unit = cat?.units.find(u => u.id === state.unitId);
  if (!unit) return;
  document.getElementById('tab-content').innerHTML = renderQuizHTML(unit.questions);
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 실기 — 카테고리 / 그리드
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function renderPracticalCatNav() {
  const el = document.getElementById('pcat-nav');
  el.innerHTML = APP_DATA.practical.map(cat => `
    <button class="pcat-btn" id="pcat-${cat.id}" onclick="selectPCat('${cat.id}')">
      ${cat.icon} ${cat.name}
    </button>
  `).join('');
}

function selectPCat(catId) {
  state.pCatId = catId;
  document.querySelectorAll('.pcat-btn').forEach(b => b.classList.remove('active'));
  document.getElementById('pcat-' + catId)?.classList.add('active');
  renderItemsGrid(catId);
}

function renderItemsGrid(catId) {
  const cat = APP_DATA.practical.find(c => c.id === catId);
  const el  = document.getElementById('items-grid');
  if (!cat) { el.innerHTML = ''; return; }

  const diffLabel = { easy: '⭐ 쉬움', medium: '⭐⭐ 보통', hard: '⭐⭐⭐ 어려움' };

  el.innerHTML = cat.items.map(item => `
    <div class="item-card" onclick="openModal('${catId}','${item.id}')">
      <div class="item-icon">${item.icon}</div>
      <div class="item-name">${item.name.replace(/\n/g,'<br>')}</div>
      <div class="diff ${item.diff}">${diffLabel[item.diff]}</div>
    </div>
  `).join('');
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 실기 — 단계별 YouTube 영상 매핑
// (영상 출처: 제빵기능사/제과기능사 실기 공식 강의)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
const STEP_YOUTUBE = [
  // 반죽 / 믹싱
  { w: ['반죽','믹싱','혼합'], id: 'i11ao3IIjnM', label: '반죽 원리 & 6단계 해설' },
  // 분할 / 둥글리기
  { w: ['둥글리기'], id: 'z91RU_YqqYI', label: '제빵기능사 실기 — 둥글리기' },
  { w: ['분할'], id: '7mqImVW-N6E', label: '분할 빨리 하는 법 (제빵기능사)' },
  // 성형
  { w: ['성형'], id: 'kRTONhYDR4c', label: '성형·분할 잘하는 팁 Q&A' },
  // 발효
  { w: ['발효','1차발효','2차발효','중간발효','최종발효'], id: 'm7KKGZxXgHQ', label: '발효 완성점 & 오븐 예열' },
  // 굽기
  { w: ['굽기','오븐'], id: 'm7KKGZxXgHQ', label: '발효 완성점 & 오븐 주의사항' },
  // 머랭 / 거품
  { w: ['거품','머랭','휘핑'], id: 'xaAW0Sbt-Qw', label: '달걀흰자 거품 빠르게 내는 법' },
  { w: ['공립법','별립법','전란','크림화'], id: 'dOTOYEILAkw', label: '공립법 vs 별립법 과학 이해' },
  // 크림 / 커스터드
  { w: ['크림','커스터드','필링'], id: 'a7kAFYKrmKE', label: '커스터드 크림 제대로 만들기' },
  // 소보로
  { w: ['소보로','스트류젤'], id: 'oQbY64tHUkc', label: '소보로빵 실기 전 과정' },
  // 도넛 / 튀기기
  { w: ['도넛','튀기기','튀김'], id: '-1Ve8cGB3RU', label: '빵도넛 튀기기 (제빵기능사 실기)' },
  // 롤케이크 말기
  { w: ['롤','말기','감기'], id: 'gcUt-xahxSo', label: '롤케이크 말기 전 과정 (제과기능사)' },
  // 파이핑 / 짜기
  { w: ['짜기','짤주머니','파이핑'], id: 'iM0Spscsjyw', label: '아이싱 파이핑 & 짜기 연습' },
  // 중탕 / 초콜릿
  { w: ['중탕','초콜릿','템퍼링'], id: 'tTZ_WCweV1M', label: '초콜릿 중탕 / 녹이기 완벽 가이드' },
  // 팬닝
  { w: ['팬닝','팬에','붓기'], id: 'EFNFQpr5syg', label: '팬닝부터 정형까지 이론 해설' },
];

// 단계 제목으로 YouTube 영상 ID & 레이블 반환 (없으면 null)
function getStepVideo(title) {
  for (const m of STEP_YOUTUBE) {
    if (m.w.some(w => title.includes(w))) return m;
  }
  return null;
}

// 단계 제목으로 YouTube 검색 URL 생성
function ytSearchUrl(stepTitle, itemName) {
  const q = encodeURIComponent(`제빵기능사 제과기능사 ${stepTitle} ${itemName}`);
  return `https://www.youtube.com/results?search_query=${q}`;
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 실기 — 모달
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function openModal(catId, itemId) {
  const cat  = APP_DATA.practical.find(c => c.id === catId);
  const item = cat?.items.find(i => i.id === itemId);
  if (!item) return;

  const diffLabel = { easy: '⭐ 쉬움', medium: '⭐⭐ 보통', hard: '⭐⭐⭐ 어려움' };

  // 헤더
  document.getElementById('modal-title').textContent = item.name.replace(/\n/g,' ');
  document.getElementById('modal-sub').innerHTML =
    `<span class="diff ${item.diff}" style="background:rgba(255,255,255,.25);color:#fff">${diffLabel[item.diff]}</span>
     &nbsp;⏱ ${item.time} &nbsp;🌡 ${item.temp}`;

  // 재료
  const ingrHTML = `
    <div class="m-section">
      <h3>🛒 재료</h3>
      <div class="ingr-grid">
        ${item.ingr.map(i => `
          <div class="ingr-item"><span>${i.n}</span><span>${i.a}</span></div>
        `).join('')}
      </div>
    </div>`;

  // 제조 공정
  const stepsHTML = `
    <div class="m-section">
      <h3>📋 제조 공정</h3>
      ${item.steps.map((s, i) => {
        const vid = getStepVideo(s.t);
        const videoBlock = vid
          ? `<div class="step-thumb" onclick="playStepVideo(this,'${vid.id}')">
               <img src="https://img.youtube.com/vi/${vid.id}/hqdefault.jpg" alt="${vid.label}" loading="lazy"
                    onerror="this.src='https://img.youtube.com/vi/${vid.id}/mqdefault.jpg'">
               <div class="step-thumb-play">
                 <div class="step-thumb-play-btn">
                   <svg viewBox="0 0 24 24"><polygon points="5,3 19,12 5,21"/></svg>
                 </div>
                 <span class="step-thumb-label">▶ 클릭하면 바로 재생 — ${vid.label}</span>
               </div>
             </div>`
          : '';
        return `
        <div class="step">
          <div class="step-n">${i + 1}</div>
          <div class="step-c">
            <h4>${s.t}</h4>
            <p>${s.d}</p>
            ${s.w ? `<div class="caution-box" style="margin-top:8px">⚠️ <strong>주의</strong> ${s.w}</div>` : ''}
            ${videoBlock}
            <div class="step-vid-row">
              ${vid ? `<a class="step-yt-btn" href="https://www.youtube.com/watch?v=${vid.id}" target="_blank" rel="noopener">🔗 새 창에서 보기</a>` : ''}
              <a class="step-yt-search" href="${ytSearchUrl(s.t, item.name.replace(/\n/g,' '))}" target="_blank" rel="noopener">🔍 관련 영상 더 보기</a>
            </div>
          </div>
        </div>`;
      }).join('')}
    </div>`;

  // 주의사항
  const cautHTML = item.cautions && item.cautions.length ? `
    <div class="m-section">
      <h3>⚠️ 핵심 주의사항</h3>
      ${item.cautions.map(c => `<div class="caution-box">⚠️ ${c}</div>`).join('')}
    </div>` : '';

  // 팁
  const tipHTML = item.tips && item.tips.length ? `
    <div class="m-section">
      <h3>💡 합격 팁</h3>
      ${item.tips.map(t => `<div class="tip-box">✅ ${t}</div>`).join('')}
    </div>` : '';

  document.getElementById('modal-body').innerHTML = ingrHTML + stepsHTML + cautHTML + tipHTML;

  const bg = document.getElementById('modal-bg');
  bg.classList.add('show');
  document.getElementById('modal').scrollTop = 0;
  document.body.style.overflow = 'hidden';
}

function closeModal(e) {
  if (e.target === document.getElementById('modal-bg')) closeModalDirect();
}

function closeModalDirect() {
  document.getElementById('modal-bg').classList.remove('show');
  document.body.style.overflow = '';
}

// ESC 키로 모달 닫기
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeModalDirect();
});

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 단계 영상 인라인 재생 (썸네일 → iframe)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function playStepVideo(el, videoId) {
  el.outerHTML = `
    <div class="step-video-wrap">
      <iframe
        src="https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1"
        title="제빵 기술 영상"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowfullscreen>
      </iframe>
    </div>`;
}
