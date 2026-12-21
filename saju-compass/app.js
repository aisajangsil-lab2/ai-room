/**
 * 내 인생의 나침반 — UI 제어, 결과 이미지 생성, 기기 내부 저장소 관리
 */

(function () {
  const HISTORY_KEY = 'saju_compass_history_v1';

  let currentTab = 'lifetime'; // 'lifetime' | 'today' | 'year2027' | 'compat'
  let selectedGender = 'M';
  let selectedCal = 'solar';
  let selectedRel = '부부';
  let currentSaju = null;
  let currentCompat = null;

  // DOM 요소
  const navTabs = document.querySelectorAll('.nav-tabs .nav-tab[data-tab]');
  const mainInputPanel = document.getElementById('mainInputPanel');
  const compatPanel = document.getElementById('compatPanel');
  const resultArea = document.getElementById('resultArea');
  const compatResultArea = document.getElementById('compatResultArea');

  const sajuForm = document.getElementById('sajuForm');
  const compatForm = document.getElementById('compatForm');
  const inpName = document.getElementById('inpName');
  const inpYear = document.getElementById('inpYear');
  const inpMonth = document.getElementById('inpMonth');
  const inpDay = document.getElementById('inpDay');
  const inpHour = document.getElementById('inpHour');
  const inpMin = document.getElementById('inpMin');
  const inpTimeUnknown = document.getElementById('inpTimeUnknown');
  const timeInputs = document.getElementById('timeInputs');
  const inpRegion = document.getElementById('inpRegion');
  const inpLeap = document.getElementById('inpLeap');
  const leapWrap = document.getElementById('leapWrap');
  const formError = document.getElementById('formError');
  const compatError = document.getElementById('compatError');

  function showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove('show'), 2600);
  }

  // 탭 전환
  navTabs.forEach(btn => {
    btn.addEventListener('click', () => {
      navTabs.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentTab = btn.dataset.tab;

      if (currentTab === 'compat') {
        mainInputPanel.classList.add('hidden');
        resultArea.classList.add('hidden');
        compatPanel.classList.remove('hidden');
        if (currentCompat) compatResultArea.classList.remove('hidden');
      } else {
        compatPanel.classList.add('hidden');
        compatResultArea.classList.add('hidden');
        mainInputPanel.classList.remove('hidden');
        if (currentSaju) {
          resultArea.classList.remove('hidden');
          renderTabDetail();
        }
      }
    });
  });

  // 성별 · 양음력 · 관계 버튼
  document.querySelectorAll('.seg-btn[data-gender]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.seg-btn[data-gender]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      selectedGender = btn.dataset.gender;
    });
  });

  document.querySelectorAll('.seg-btn[data-cal]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.seg-btn[data-cal]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      selectedCal = btn.dataset.cal;
      if (selectedCal === 'lunar') leapWrap.classList.remove('hidden');
      else {
        leapWrap.classList.add('hidden');
        inpLeap.checked = false;
      }
    });
  });

  document.querySelectorAll('#compatPanel .nav-tab[data-rel]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#compatPanel .nav-tab[data-rel]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      selectedRel = btn.dataset.rel;
    });
  });

  inpTimeUnknown.addEventListener('change', () => {
    timeInputs.style.opacity = inpTimeUnknown.checked ? '0.4' : '1';
    inpHour.disabled = inpTimeUnknown.checked;
    inpMin.disabled = inpTimeUnknown.checked;
  });

  // 예시 체험 버튼
  document.getElementById('btnSampleFill').addEventListener('click', () => {
    inpName.value = '김나침';
    inpYear.value = '1975';
    inpMonth.value = '5';
    inpDay.value = '15';
    inpHour.value = '9';
    inpMin.value = '30';
    inpTimeUnknown.checked = false;
    timeInputs.style.opacity = '1';
    inpHour.disabled = false;
    inpMin.disabled = false;
    inpRegion.value = 'seoul';
    showToast('예시 생년월일을 채웠습니다. 아래 버튼을 눌러 확인해 보세요.');
  });

  // 내 입력 -> 궁합 첫 번째 분 복사
  document.getElementById('btnCopyMyToA').addEventListener('click', () => {
    if (!inpYear.value || !inpMonth.value || !inpDay.value) {
      showToast('먼저 상단에서 생년월일을 입력해 주세요.');
      return;
    }
    document.getElementById('aName').value = inpName.value || '나';
    document.getElementById('aYear').value = inpYear.value;
    document.getElementById('aMonth').value = inpMonth.value;
    document.getElementById('aDay').value = inpDay.value;
    document.getElementById('aCal').value = selectedCal;
    document.getElementById('aGender').value = selectedGender;
    showToast('내 생년월일을 불러왔습니다.');
  });

  // 사주 계산 실행
  sajuForm.addEventListener('submit', (e) => {
    e.preventDefault();
    formError.classList.add('hidden');

    const y = parseInt(inpYear.value, 10);
    const m = parseInt(inpMonth.value, 10);
    const d = parseInt(inpDay.value, 10);
    if (!y || !m || !d || y < 1900 || y > 2050 || m < 1 || m > 12 || d < 1 || d > 31) {
      formError.textContent = '1900년~2050년 사이의 올바른 연·월·일을 입력해 주세요.';
      formError.classList.remove('hidden');
      return;
    }

    const inputObj = {
      name: inpName.value.trim() || '나',
      calendarType: selectedCal,
      year: y,
      month: m,
      day: d,
      isLeap: inpLeap.checked,
      birthHour: inpTimeUnknown.checked ? null : parseInt(inpHour.value, 10),
      birthMinute: inpTimeUnknown.checked ? 0 : parseInt(inpMin.value, 10),
      timeUnknown: inpTimeUnknown.checked,
      region: inpRegion.value,
      gender: selectedGender
    };

    try {
      currentSaju = calculateSaju(inputObj);
      saveToHistory(inputObj, currentSaju);
      renderSajuResult();
      renderTabDetail();
      resultArea.classList.remove('hidden');
      resultArea.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (err) {
      formError.textContent = err.message || '날짜를 계산할 수 없습니다.';
      formError.classList.remove('hidden');
    }
  });

  function renderSajuResult() {
    const s = currentSaju;
    document.getElementById('resultHeaderTitle').textContent = `${s.input.name}님의 만세력 사주팔자`;

    const leapTxt = s.lunar.isLeap ? '윤' : '';
    const timeTxt = s.input.timeUnknown
      ? '태어난 시간 미상(삼주 분석)'
      : `${String(s.input.rawHour).padStart(2, '0')}:${String(s.input.rawMin).padStart(2, '0')} (진태양시 ${String(s.input.trueHour).padStart(2, '0')}:${String(s.input.trueMin).padStart(2, '0')})`;
    document.getElementById('resultDateSummary').textContent =
      `양력 ${s.solar.year}.${s.solar.month}.${s.solar.day} · 음력 ${s.lunar.year}.${leapTxt}${s.lunar.month}.${s.lunar.day} · ${s.input.gender} · ${timeTxt} · ${s.dayAnimal}띠 (절기: ${s.currentTerm.name})`;

    // 사주 4주 렌더링 (시주 · 일주 · 월주 · 년주 순서 — 전통 표기)
    const pillarsGrid = document.getElementById('pillarsGrid');
    const cols = [
      { label: '시주(時)', p: s.hourPillar },
      { label: '일주(日)', p: s.dayPillar },
      { label: '월주(月)', p: s.monthPillar },
      { label: '년주(年)', p: s.yearPillar }
    ];

    pillarsGrid.innerHTML = cols.map(col => {
      if (!col.p) {
        return `
          <div class="pillar-col">
            <div class="pillar-label">${col.label}</div>
            <div class="pillar-tengod">시간 미상</div>
            <div class="char-box">
              <div class="char-hanja" style="color:var(--text-muted)">?</div>
              <div class="char-hangul">미상</div>
            </div>
            <div class="char-box">
              <div class="char-hanja" style="color:var(--text-muted)">?</div>
              <div class="char-hangul">미상</div>
            </div>
            <div class="pillar-tengod">-</div>
          </div>`;
      }
      return `
        <div class="pillar-col">
          <div class="pillar-label">${col.label}</div>
          <div class="pillar-tengod">${col.p.stemTenGod}</div>
          <div class="char-box">
            <div class="char-hanja elem-${col.p.stemElement}">${col.p.stemHanja}</div>
            <div class="char-hangul">${col.p.stem} (${col.p.stemElement})</div>
          </div>
          <div class="char-box">
            <div class="char-hanja elem-${col.p.branchElement}">${col.p.branchHanja}</div>
            <div class="char-hangul">${col.p.branch} (${col.p.branchElement})</div>
          </div>
          <div class="pillar-tengod">${col.p.branchTenGod || '본원'}</div>
        </div>`;
    }).join('');

    // 음양오행 막대 차트
    const elemOrder = ['목', '화', '토', '금', '수'];
    const elemBars = document.getElementById('elemBars');
    elemBars.innerHTML = elemOrder.map(k => {
      const cnt = s.elementsCount[k];
      const pct = Math.round((cnt / s.totalChars) * 100);
      return `
        <div class="elem-row">
          <span class="elem-${k}" style="font-weight:700;">${k}(${ELEMENT_HANJA[k]})</span>
          <div class="elem-track">
            <div class="elem-fill" style="width:${pct}%;background:${ELEMENT_COLOR[k]};"></div>
          </div>
          <span style="text-align:right;color:var(--text-sub);">${cnt}개</span>
        </div>`;
    }).join('');

    const insight = getElementBalanceInsight(s.elementsCount, s.totalChars);
    document.getElementById('elemInsight').textContent = insight.text;

    // 대운 흐름
    document.getElementById('daeunDirLabel').textContent = `${s.daeunStartAge}세 시작 · ${s.isForward ? '순행' : '역행'}`;
    document.getElementById('daeunStrip').innerHTML = s.daeunList.map(d => `
      <div class="daeun-item">
        <div class="daeun-age">${d.startAge}세~</div>
        <div class="daeun-hanja">${d.hanja}</div>
        <div class="daeun-hangul">${d.korean}</div>
        <div class="daeun-age">${d.stemTenGod}</div>
      </div>`).join('');
  }

  function renderTabDetail() {
    if (!currentSaju) return;
    const titleEl = document.getElementById('detailTitle');
    const contentEl = document.getElementById('detailContent');

    if (currentTab === 'lifetime') {
      const res = interpretLifetime(currentSaju);
      titleEl.textContent = '나의 평생 사주 풀이';
      contentEl.innerHTML = `
        <div class="reading-card" style="margin-bottom:12px;">
          <h3>${res.headline}</h3>
          <p>${res.summary}</p>
        </div>
        <div class="reading-list">
          ${res.sections.map(sec => `
            <div class="reading-card">
              <h3>${sec.title}</h3>
              <p>${sec.body}</p>
            </div>`).join('')}
        </div>`;
    } else if (currentTab === 'today') {
      const res = interpretTodayFortune(currentSaju);
      titleEl.textContent = `오늘의 운세 (${res.todayLabel})`;
      contentEl.innerHTML = `
        <div class="reading-list">
          <div class="reading-card">
            <h3>오늘의 종합운 (일진: ${res.todayTenGod})</h3>
            <p>${res.general}</p>
          </div>
          <div class="reading-card">
            <h3>오늘의 금전운</h3>
            <p>${res.money}</p>
          </div>
          <div class="reading-card">
            <h3>인간관계운</h3>
            <p>${res.relation}</p>
          </div>
          <div class="reading-card">
            <h3>행운의 색상 · 숫자 · 조언</h3>
            <p><strong>행운의 색상:</strong> ${res.luckyColor}<br>
            <strong>행운의 숫자:</strong> ${res.luckyNumbers}<br>
            <strong>오늘의 조언:</strong> ${res.advice}</p>
          </div>
        </div>`;
    } else if (currentTab === 'year2027') {
      const res = interpret2027(currentSaju);
      titleEl.textContent = '2027년 정미(丁未)년 신년 운세';
      contentEl.innerHTML = `
        <div class="reading-card" style="margin-bottom:12px;">
          <h3>${res.headline}</h3>
          <p>${res.overview}</p>
        </div>
        <div class="reading-list" style="margin-bottom:14px;">
          <div class="reading-card">
            <h3>2027년 사업 · 직업 조언</h3>
            <p>${res.careerAdvice}</p>
          </div>
          <div class="reading-card">
            <h3>2027년 재물 조언</h3>
            <p>${res.moneyAdvice}</p>
          </div>
          <div class="reading-card">
            <h3>2027년 인간관계 조언</h3>
            <p>${res.relationAdvice}</p>
          </div>
        </div>
        <div class="field-label" style="margin-bottom:8px;">2027년 월별 흐름</div>
        <div class="reading-list">
          ${res.monthlyList.map(m => `
            <div class="reading-card">
              <h3>${m.month}</h3>
              <p>${m.focus}</p>
            </div>`).join('')}
        </div>`;
    }
  }

  // 궁합 계산 실행
  compatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    compatError.classList.add('hidden');

    const aY = parseInt(document.getElementById('aYear').value, 10);
    const aM = parseInt(document.getElementById('aMonth').value, 10);
    const aD = parseInt(document.getElementById('aDay').value, 10);
    const bY = parseInt(document.getElementById('bYear').value, 10);
    const bM = parseInt(document.getElementById('bMonth').value, 10);
    const bD = parseInt(document.getElementById('bDay').value, 10);

    if (!aY || !aM || !aD || !bY || !bM || !bD) {
      compatError.textContent = '두 분의 생년월일을 모두 입력해 주세요.';
      compatError.classList.remove('hidden');
      return;
    }

    try {
      const sajuA = calculateSaju({
        name: document.getElementById('aName').value.trim() || '첫 번째 분',
        calendarType: document.getElementById('aCal').value,
        year: aY, month: aM, day: aD, timeUnknown: true,
        gender: document.getElementById('aGender').value
      });
      const sajuB = calculateSaju({
        name: document.getElementById('bName').value.trim() || '두 번째 분',
        calendarType: document.getElementById('bCal').value,
        year: bY, month: bM, day: bD, timeUnknown: true,
        gender: document.getElementById('bGender').value
      });

      currentCompat = interpretCompatibility(sajuA, sajuB, selectedRel);
      document.getElementById('compatResultTitle').textContent = currentCompat.title;
      document.getElementById('compatResultContent').innerHTML = `
        <div class="reading-list">
          <div class="reading-card">
            <h3>${currentCompat.harmonyTitle}</h3>
            <p>${currentCompat.harmonySummary}</p>
          </div>
          <div class="reading-card">
            <h3>오행의 조화와 보완</h3>
            <p>${currentCompat.supplementText}</p>
          </div>
          <div class="reading-card">
            <h3>서로의 기질</h3>
            <p>${currentCompat.personaA}<br>${currentCompat.personaB}</p>
          </div>
          <div class="reading-card">
            <h3>관계 개선 조언</h3>
            <p>${currentCompat.advice}</p>
          </div>
        </div>`;
      compatResultArea.classList.remove('hidden');
      compatResultArea.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (err) {
      compatError.textContent = err.message || '궁합 날짜를 계산할 수 없습니다.';
      compatError.classList.remove('hidden');
    }
  });

  // 결과 텍스트 만들기
  function buildShareText() {
    if (!currentSaju) return '';
    const s = currentSaju;
    const pillars = `${s.yearPillar.korean}년 · ${s.monthPillar.korean}월 · ${s.dayPillar.korean}일${s.hourPillar ? ' · ' + s.hourPillar.korean + '시' : ''}`;
    const life = interpretLifetime(s);
    const today = interpretTodayFortune(s);
    return [
      `[내 인생의 나침반] ${s.input.name}님의 사주 요약`,
      `사주: ${pillars}`,
      `일주: ${life.headline}`,
      `오늘의 운세(${today.todayLabel}): ${today.general}`,
      `오늘의 조언: ${today.advice}`,
      `※ 본 풀이는 전통 명리학에 기반한 참고용 콘텐츠입니다.`
    ].join('\n');
  }

  function showCopySheet(text) {
    let box = document.getElementById('copyFallbackBox');
    if (!box) {
      box = document.createElement('div');
      box.id = 'copyFallbackBox';
      box.className = 'panel';
      box.innerHTML = `
        <div class="panel-title">
          <span>복사 · 공유용 요약</span>
          <button type="button" class="btn-secondary" id="btnCloseCopyBox" style="min-height:36px;font-size:14px;padding:4px 10px;">닫기</button>
        </div>
        <p style="margin:0 0 8px;font-size:15px;color:var(--text-sub);">아래 상자를 길게 눌러 전체 선택 후 복사해 카카오톡 등에 붙여넣으세요.</p>
        <textarea id="copyFallbackText" class="input-box" rows="6" readonly style="width:100%;font-size:15px;line-height:1.5;user-select:text;-webkit-user-select:text;"></textarea>
      `;
      document.querySelector('main.container').insertBefore(box, document.getElementById('historyPanel'));
      document.getElementById('btnCloseCopyBox').addEventListener('click', () => box.classList.add('hidden'));
    }
    const ta = document.getElementById('copyFallbackText');
    ta.value = text;
    box.classList.remove('hidden');
    ta.focus();
    ta.select();
    try { document.execCommand('copy'); } catch {}
    box.scrollIntoView({ behavior: 'smooth', block: 'center' });
    showToast('요약 텍스트를 열었습니다. 길게 눌러 복사할 수 있어요.');
  }

  function copyTextSafe(text) {
    showCopySheet(text);
  }

  document.getElementById('btnCopyText').addEventListener('click', () => {
    if (currentSaju) copyTextSafe(buildShareText());
  });

  document.getElementById('btnShareResult').addEventListener('click', async () => {
    const text = buildShareText();
    if (!text) return;
    if (navigator.share) {
      try {
        await navigator.share({ title: '내 인생의 나침반 — 사주 결과', text });
        return;
      } catch { /* fallback to copy */ }
    }
    copyTextSafe(text);
  });

  document.getElementById('btnCopyCompat').addEventListener('click', () => {
    if (!currentCompat) return;
    const txt = `[${currentCompat.title}]\n${currentCompat.harmonyTitle}\n${currentCompat.harmonySummary}\n${currentCompat.supplementText}\n조언: ${currentCompat.advice}`;
    copyTextSafe(txt);
  });

  document.getElementById('btnShareCompat').addEventListener('click', async () => {
    if (!currentCompat) return;
    const txt = `[${currentCompat.title}]\n${currentCompat.harmonyTitle}\n${currentCompat.harmonySummary}\n조언: ${currentCompat.advice}`;
    if (navigator.share) {
      try { await navigator.share({ title: currentCompat.title, text: txt }); return; } catch {}
    }
    copyTextSafe(txt);
  });

  // 결과 이미지 저장 (Canvas PNG 생성)
  document.getElementById('btnSaveImg').addEventListener('click', () => {
    if (!currentSaju) return;
    const s = currentSaju;
    const life = interpretLifetime(s);
    const canvas = document.createElement('canvas');
    canvas.width = 900;
    canvas.height = 1080;
    const ctx = canvas.getContext('2d');

    // 밤하늘 그라데이션
    const grad = ctx.createLinearGradient(0, 0, 0, 1080);
    grad.addColorStop(0, '#070D19');
    grad.addColorStop(1, '#121E38');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 900, 1080);

    // 금색 테두리
    ctx.strokeStyle = '#D9B44A';
    ctx.lineWidth = 4;
    ctx.strokeRect(28, 28, 844, 1024);
    ctx.lineWidth = 1;
    ctx.strokeRect(38, 38, 824, 1004);

    // 제목
    ctx.fillStyle = '#F4DC88';
    ctx.textAlign = 'center';
    ctx.font = 'bold 38px serif';
    ctx.fillText('내 인생의 나침반', 450, 105);

    ctx.fillStyle = '#D4CBB8';
    ctx.font = '22px sans-serif';
    ctx.fillText(`${s.input.name}님의 만세력 사주팔자 (${s.solar.year}.${s.solar.month}.${s.solar.day})`, 450, 150);

    // 사주 4주 박스
    const cols = [
      { label: '시주(時)', p: s.hourPillar },
      { label: '일주(日)', p: s.dayPillar },
      { label: '월주(月)', p: s.monthPillar },
      { label: '년주(年)', p: s.yearPillar }
    ];
    cols.forEach((col, i) => {
      const x = 90 + i * 185;
      const y = 200;
      ctx.fillStyle = '#0E172B';
      ctx.strokeStyle = 'rgba(217, 180, 74, 0.5)';
      ctx.lineWidth = 2;
      ctx.fillRect(x, y, 165, 250);
      ctx.strokeRect(x, y, 165, 250);

      ctx.fillStyle = '#A9A08E';
      ctx.font = '20px sans-serif';
      ctx.fillText(col.label, x + 82, y + 36);

      if (col.p) {
        ctx.fillStyle = '#F4DC88';
        ctx.font = 'bold 54px serif';
        ctx.fillText(col.p.stemHanja, x + 82, y + 115);
        ctx.fillText(col.p.branchHanja, x + 82, y + 195);
        ctx.fillStyle = '#F5F0E6';
        ctx.font = '20px sans-serif';
        ctx.fillText(`${col.p.stem}${col.p.branch}`, x + 82, y + 232);
      } else {
        ctx.fillStyle = '#A9A08E';
        ctx.font = '26px sans-serif';
        ctx.fillText('시간 미상', x + 82, y + 145);
      }
    });

    // 일주 타이틀 & 요약
    ctx.fillStyle = '#F4DC88';
    ctx.font = 'bold 28px serif';
    ctx.fillText(life.headline, 450, 520);

    // 본문 줄바꿈 출력
    ctx.textAlign = 'left';
    ctx.fillStyle = '#F5F0E6';
    ctx.font = '24px sans-serif';
    function drawWrapped(text, startX, startY, maxW, lineH) {
      let line = '';
      let y = startY;
      for (const ch of text) {
        const test = line + ch;
        if (ctx.measureText(test).width > maxW) {
          ctx.fillText(line, startX, y);
          line = ch;
          y += lineH;
        } else {
          line = test;
        }
      }
      if (line) ctx.fillText(line, startX, y);
      return y + lineH;
    }

    let nextY = drawWrapped(life.summary, 80, 580, 740, 38);
    nextY += 16;
    ctx.fillStyle = '#D4CBB8';
    nextY = drawWrapped(life.sections[0].body, 80, nextY, 740, 38);
    nextY += 16;
    ctx.fillStyle = '#F4DC88';
    drawWrapped(`“당신이 걸어온 길과 앞으로 걸어갈 길, 나를 이해하는 특별한 시간.”`, 80, 920, 740, 34);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#A9A08E';
    ctx.font = '18px sans-serif';
    ctx.fillText('※ 전통 명리학 기반 참고용 콘텐츠 · 개인정보는 기기 내부에만 저장됩니다.', 450, 1015);

    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = `내인생의나침반_${s.input.name}_${s.dayPillar.korean}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showToast('사주 결과 이미지를 저장했습니다.');
  });

  // localStorage 기기 내부 저장/불러오기
  function loadHistory() {
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch { return []; }
  }

  function saveToHistory(inputObj, saju) {
    const list = loadHistory();
    const id = `${inputObj.year}-${inputObj.month}-${inputObj.day}-${inputObj.calendarType}-${inputObj.isLeap}-${inputObj.birthHour}-${inputObj.gender}-${inputObj.name}`;
    const filtered = list.filter(item => item.id !== id);
    filtered.unshift({
      id,
      name: saju.input.name,
      dateLabel: `${saju.solar.year}.${saju.solar.month}.${saju.solar.day} (${saju.dayPillar.korean}일주 · ${saju.dayAnimal}띠)`,
      inputObj,
      savedAt: new Date().toLocaleDateString('ko-KR')
    });
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(filtered.slice(0, 15)));
    } catch {}
    renderHistoryList();
  }

  function renderHistoryList() {
    const container = document.getElementById('savedList');
    const list = loadHistory();
    if (list.length === 0) {
      container.innerHTML = `<p style="margin:0;color:var(--text-muted);font-size:15px;">아직 저장된 기록이 없습니다. 위에서 사주를 풀어보시면 이곳에 자동으로 기록됩니다.</p>`;
      return;
    }
    container.innerHTML = list.map((item, idx) => `
      <div class="saved-item">
        <div class="saved-info" data-idx="${idx}">
          <div class="saved-title">${item.name}</div>
          <div class="saved-meta">${item.dateLabel}</div>
        </div>
        <button type="button" class="btn-del" data-del="${idx}">삭제</button>
      </div>`).join('');

    container.querySelectorAll('.saved-info').forEach(el => {
      el.addEventListener('click', () => {
        const item = loadHistory()[Number(el.dataset.idx)];
        if (!item) return;
        const inp = item.inputObj;
        inpName.value = inp.name === '나' ? '' : inp.name;
        inpYear.value = inp.year;
        inpMonth.value = inp.month;
        inpDay.value = inp.day;
        selectedGender = inp.gender;
        document.querySelectorAll('.seg-btn[data-gender]').forEach(b => b.classList.toggle('active', b.dataset.gender === selectedGender));
        selectedCal = inp.calendarType;
        document.querySelectorAll('.seg-btn[data-cal]').forEach(b => b.classList.toggle('active', b.dataset.cal === selectedCal));
        leapWrap.classList.toggle('hidden', selectedCal !== 'lunar');
        inpLeap.checked = !!inp.isLeap;
        inpTimeUnknown.checked = !!inp.timeUnknown;
        timeInputs.style.opacity = inpTimeUnknown.checked ? '0.4' : '1';
        inpHour.disabled = inpTimeUnknown.checked;
        inpMin.disabled = inpTimeUnknown.checked;
        if (!inp.timeUnknown) {
          inpHour.value = String(inp.birthHour);
          inpMin.value = String(inp.birthMinute || 0);
        }
        inpRegion.value = inp.region || 'seoul';

        currentSaju = calculateSaju(inp);
        renderSajuResult();
        renderTabDetail();
        resultArea.classList.remove('hidden');
        resultArea.scrollIntoView({ behavior: 'smooth', block: 'start' });
        showToast(`${item.name}님의 사주를 불러왔습니다.`);
      });
    });

    container.querySelectorAll('.btn-del').forEach(btn => {
      btn.addEventListener('click', () => {
        const list = loadHistory();
        list.splice(Number(btn.dataset.del), 1);
        try { localStorage.setItem(HISTORY_KEY, JSON.stringify(list)); } catch {}
        renderHistoryList();
        showToast('기록을 삭제했습니다.');
      });
    });
  }

  renderHistoryList();
})();
