/**
 * 내 인생의 나침반 — 정밀 만세력 계산 엔진 (오프라인 순수 JS)
 * - 1900~2050년 한국천문연구원 기준 음양력·윤달 변환
 * - Meeus 태양 황경 기반 24절기(입춘 및 12절입 시각) 계산
 * - 출생 지역 경도 기반 진태양시 보정
 * - 사주팔자(년·월·일·시주), 십성, 음양오행, 지장간, 대운, 세운(2027 정미년) 산출
 */

const STEMS = ['갑', '을', '병', '정', '무', '기', '경', '신', '임', '계'];
const STEMS_HANJA = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
const STEMS_ELEMENT = ['목', '목', '화', '화', '토', '토', '금', '금', '수', '수'];
const STEMS_YINYANG = ['양', '음', '양', '음', '양', '음', '양', '음', '양', '음'];

const BRANCHES = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'];
const BRANCHES_HANJA = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
const BRANCHES_ELEMENT = ['수', '토', '목', '목', '토', '화', '화', '토', '금', '금', '토', '수'];
// 지지 본기(음양오행 체용 기준, 사주 정통: 자=양수, 축=음토, 인=양목, 묘=음목, 진=양토, 사=음화, 오=양화, 미=음토, 신=양금, 유=음금, 술=양토, 해=음수 — 또는 체 기준 자오양/사해음)
const BRANCHES_YINYANG = ['양', '음', '양', '음', '양', '음', '양', '음', '양', '음', '양', '음'];
const BRANCHES_ANIMAL = ['쥐', '소', '호랑이', '토끼', '용', '뱀', '말', '양', '원숭이', '닭', '개', '돼지'];

// 지장간 (여기, 중기, 정기)
const HIDDEN_STEMS = [
  ['임', '계'],             // 자
  ['계', '신', '기'],       // 축
  ['무', '병', '갑'],       // 인
  ['갑', '을'],             // 묘
  ['을', '계', '무'],       // 진
  ['무', '경', '병'],       // 사
  ['병', '기', '정'],       // 오
  ['정', '을', '기'],       // 미
  ['무', '임', '경'],       // 신
  ['경', '신'],             // 유
  ['신', '정', '무'],       // 술
  ['무', '갑', '임']        // 해
];

const ELEMENT_HANJA = { '목': '木', '화': '火', '토': '土', '금': '金', '수': '水' };
const ELEMENT_COLOR = {
  '목': '#4CAF7D',
  '화': '#E05A47',
  '토': '#D4A843',
  '금': '#D8DCE3',
  '수': '#4B89DC'
};

// 출생 지역별 표준시(동경 135도) 대비 진태양시 보정(분)
const BIRTH_REGIONS = {
  'seoul':   { name: '서울 · 인천 · 경기', offsetMin: -32 },
  'gangwon': { name: '강원도', offsetMin: -26 },
  'chungcheong': { name: '대전 · 세종 · 충청', offsetMin: -30 },
  'jeolla':  { name: '광주 · 전라', offsetMin: -33 },
  'daegu':   { name: '대구 · 경북', offsetMin: -26 },
  'busan':   { name: '부산 · 울산 · 경남', offsetMin: -24 },
  'jeju':    { name: '제주도', offsetMin: -34 },
  'unknown': { name: '출생 지역 모름 (한국 표준시)', offsetMin: -30 }
};

// 12절기 (월의 시작: 인월=입춘315, 묘월=경칩345, ..., 축월=소한285)
const SOLAR_TERMS_12 = [
  { name: '소한', deg: 285, monthApprox: 1, dayApprox: 6, branchIdx: 1 },  // 축월 (12월)
  { name: '입춘', deg: 315, monthApprox: 2, dayApprox: 4, branchIdx: 2 },  // 인월 (1월)
  { name: '경칩', deg: 345, monthApprox: 3, dayApprox: 6, branchIdx: 3 },  // 묘월 (2월)
  { name: '청명', deg: 15,  monthApprox: 4, dayApprox: 5, branchIdx: 4 },  // 진월 (3월)
  { name: '입하', deg: 45,  monthApprox: 5, dayApprox: 6, branchIdx: 5 },  // 사월 (4월)
  { name: '망종', deg: 75,  monthApprox: 6, dayApprox: 6, branchIdx: 6 },  // 오월 (5월)
  { name: '소서', deg: 105, monthApprox: 7, dayApprox: 7, branchIdx: 7 },  // 미월 (6월)
  { name: '입추', deg: 135, monthApprox: 8, dayApprox: 8, branchIdx: 8 },  // 신월 (7월)
  { name: '백로', deg: 165, monthApprox: 9, dayApprox: 8, branchIdx: 9 },  // 유월 (8월)
  { name: '한로', deg: 195, monthApprox: 10, dayApprox: 8, branchIdx: 10 }, // 술월 (9월)
  { name: '입동', deg: 225, monthApprox: 11, dayApprox: 7, branchIdx: 11 }, // 해월 (10월)
  { name: '대설', deg: 255, monthApprox: 12, dayApprox: 7, branchIdx: 0 }   // 자월 (11월)
];

// ─── 1. 음력 ↔ 양력 변환 (1900~2050) ──────────────────────────
const SOLAR_DAYS_IN_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

function isSolarLeapYear(y) {
  return (y % 4 === 0 && y % 100 !== 0) || (y % 400 === 0);
}

function getSolarMonthDays(y, m) {
  if (m === 2 && isSolarLeapYear(y)) return 29;
  return SOLAR_DAYS_IN_MONTH[m - 1];
}

// 1900-01-01 기준 누적 일수 (1900-01-01 = 0)
function solarToAbsDays(y, m, d) {
  let days = 0;
  for (let yr = 1900; yr < y; yr++) {
    days += isSolarLeapYear(yr) ? 366 : 365;
  }
  for (let mo = 1; mo < m; mo++) {
    days += getSolarMonthDays(y, mo);
  }
  return days + (d - 1);
}

function absDaysToSolar(absDays) {
  let rem = absDays;
  let y = 1900;
  while (true) {
    const yd = isSolarLeapYear(y) ? 366 : 365;
    if (rem < yd) break;
    rem -= yd;
    y++;
  }
  let m = 1;
  while (true) {
    const md = getSolarMonthDays(y, m);
    if (rem < md) break;
    rem -= md;
    m++;
  }
  return { year: y, month: m, day: rem + 1 };
}

function getLunarYearData(y) {
  if (y < 1900 || y > 2050) return null;
  return LUNAR_DATA[y - 1900];
}

function getLunarIntercalationMonth(lunarData) {
  return (lunarData >> 12) & 0x000F;
}

function getLunarMonthDays(y, m, isLeap) {
  const d = getLunarYearData(y);
  if (isLeap && getLunarIntercalationMonth(d) === m) {
    return ((d >> 16) & 0x01) > 0 ? 30 : 29;
  }
  return ((d >> (12 - m)) & 0x01) > 0 ? 30 : 29;
}

function getLunarYearDays(y) {
  const d = getLunarYearData(y);
  return (d >> 17) & 0x01FF;
}

// 1900-01-31 (양력 absDays=30) = 음력 1900-01-01
const LUNAR_BASE_ABS_DAYS = 30;

function solarToLunar(sy, sm, sd) {
  if (sy < 1900 || sy > 2050) return null;
  const targetAbs = solarToAbsDays(sy, sm, sd);
  if (targetAbs < LUNAR_BASE_ABS_DAYS) return null;

  let rem = targetAbs - LUNAR_BASE_ABS_DAYS;
  let ly = 1900;
  while (ly <= 2050) {
    const yd = getLunarYearDays(ly);
    if (rem < yd) break;
    rem -= yd;
    ly++;
  }
  if (ly > 2050) return null;

  const leapMonth = getLunarIntercalationMonth(getLunarYearData(ly));
  let lm = 1;
  let isLeap = false;
  while (lm <= 12) {
    const md = getLunarMonthDays(ly, lm, false);
    if (rem < md) {
      isLeap = false;
      break;
    }
    rem -= md;

    if (leapMonth === lm) {
      const lmd = getLunarMonthDays(ly, lm, true);
      if (rem < lmd) {
        isLeap = true;
        break;
      }
      rem -= lmd;
    }
    lm++;
  }
  return { year: ly, month: lm, day: rem + 1, isLeap };
}

function lunarToSolar(ly, lm, ld, isLeap = false) {
  if (ly < 1900 || ly > 2050 || lm < 1 || lm > 12) return null;
  const leapMonth = getLunarIntercalationMonth(getLunarYearData(ly));
  if (isLeap && leapMonth !== lm) return null; // 해당 월에 윤달 없음

  const maxDay = getLunarMonthDays(ly, lm, isLeap);
  if (ld < 1 || ld > maxDay) return null;

  let absDays = LUNAR_BASE_ABS_DAYS;
  for (let yr = 1900; yr < ly; yr++) {
    absDays += getLunarYearDays(yr);
  }
  for (let mo = 1; mo < lm; mo++) {
    absDays += getLunarMonthDays(ly, mo, false);
    if (leapMonth === mo) absDays += getLunarMonthDays(ly, mo, true);
  }
  if (isLeap) {
    absDays += getLunarMonthDays(ly, lm, false);
  }
  absDays += (ld - 1);
  return absDaysToSolar(absDays);
}

// ─── 2. 24절기 정밀 계산 (Meeus 태양 황경) ─────────────────────
function toJulianDay(y, m, d, hourUtc = 0) {
  if (m <= 2) { y -= 1; m += 12; }
  const A = Math.floor(y / 100);
  const B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + hourUtc / 24.0 + B - 1524.5;
}

function sunApparentLongitude(jde) {
  const T = (jde - 2451545.0) / 36525.0;
  const L0 = ((280.46646 + 36000.76983 * T + 0.0003032 * T * T) % 360 + 360) % 360;
  const M = ((357.52911 + 35999.05029 * T - 0.0001537 * T * T) % 360 + 360) % 360;
  const Mrad = M * Math.PI / 180;
  const C = (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(Mrad)
          + (0.019993 - 0.000101 * T) * Math.sin(2 * Mrad)
          + 0.000289 * Math.sin(3 * Mrad);
  const omega = (125.04 - 1934.136 * T) * Math.PI / 180;
  const appLong = L0 + C - 0.00569 - 0.00478 * Math.sin(omega);
  return ((appLong % 360) + 360) % 360;
}

// 특정 양력 연도의 12절기 시각을 KST 분 단위(1900-01-01 00:00 기준)와 Date 객체로 반환
function getSolarTermMomentKST(year, termObj) {
  let jd = toJulianDay(year, termObj.monthApprox, termObj.dayApprox, 0.0);
  for (let i = 0; i < 15; i++) {
    const lon = sunApparentLongitude(jd);
    let diff = ((termObj.deg - lon + 180) % 360 + 360) % 360 - 180;
    jd += diff / 0.98564736;
  }
  const deltaTDays = (64.0 + 0.3 * (year - 2000)) / 86400.0;
  const jdUt = jd - deltaTDays;
  const jdKst = jdUt + 9.0 / 24.0 + 0.5;
  const Z = Math.floor(jdKst);
  const F = jdKst - Z;
  let A = Z;
  if (Z >= 2299161) {
    const alpha = Math.floor((Z - 1867216.25) / 36524.25);
    A = Z + 1 + alpha - Math.floor(alpha / 4);
  }
  const B = A + 1524;
  const C = Math.floor((B - 122.1) / 365.25);
  const D = Math.floor(365.25 * C);
  const E = Math.floor((B - D) / 30.6001);
  const day = B - D - Math.floor(30.6001 * E);
  const month = E < 14 ? E - 1 : E - 13;
  const yr = month > 2 ? C - 4716 : C - 4715;
  const totalHours = F * 24.0;
  let hh = Math.floor(totalHours);
  let mm = Math.round((totalHours - hh) * 60.0);
  if (mm === 60) { mm = 0; hh += 1; }
  const absMins = solarToAbsDays(yr, month, day) * 1440 + hh * 60 + mm;
  return {
    name: termObj.name,
    branchIdx: termObj.branchIdx,
    year: yr, month, day, hour: hh, minute: mm,
    absMins
  };
}

function getYearSolarTerms(year) {
  return SOLAR_TERMS_12.map(t => getSolarTermMomentKST(year, t));
}

// ─── 3. 사주팔자, 십성, 오행, 대운, 세운 계산 ───────────────────
function calcTenGod(dayStemIdx, targetStemIdx) {
  const dayElem = Math.floor(dayStemIdx / 2);     // 0:목,1:화,2:토,3:금,4:수
  const targetElem = Math.floor(targetStemIdx / 2);
  const sameYY = (dayStemIdx % 2) === (targetStemIdx % 2);
  const diff = (targetElem - dayElem + 5) % 5;
  if (diff === 0) return sameYY ? '비견' : '겁재';
  if (diff === 1) return sameYY ? '식신' : '상관';
  if (diff === 2) return sameYY ? '편재' : '정재';
  if (diff === 3) return sameYY ? '편관' : '정관';
  return sameYY ? '편인' : '정인';
}

function getBranchMainStemIdx(branchIdx) {
  const mainStem = HIDDEN_STEMS[branchIdx][HIDDEN_STEMS[branchIdx].length - 1];
  return STEMS.indexOf(mainStem);
}

function makePillar(stemIdx, branchIdx, dayStemIdx) {
  const s = ((stemIdx % 10) + 10) % 10;
  const b = ((branchIdx % 12) + 12) % 12;
  const bMainStem = getBranchMainStemIdx(b);
  return {
    stemIdx: s,
    branchIdx: b,
    stem: STEMS[s],
    branch: BRANCHES[b],
    stemHanja: STEMS_HANJA[s],
    branchHanja: BRANCHES_HANJA[b],
    korean: STEMS[s] + BRANCHES[b],
    hanja: STEMS_HANJA[s] + BRANCHES_HANJA[b],
    stemElement: STEMS_ELEMENT[s],
    branchElement: BRANCHES_ELEMENT[b],
    stemTenGod: dayStemIdx !== null ? calcTenGod(dayStemIdx, s) : '일간',
    branchTenGod: dayStemIdx !== null ? calcTenGod(dayStemIdx, bMainStem) : '',
    hiddenStems: HIDDEN_STEMS[b]
  };
}

/**
 * 사주 계산 메인 함수
 * input: {
 *   name, calendarType: 'solar'|'lunar', year, month, day, isLeap: false,
 *   birthHour: null | 0..23, birthMinute: 0, timeUnknown: false,
 *   region: 'seoul', gender: 'M'|'F'
 * }
 */
function calculateSaju(input) {
  let solar, lunar;
  if (input.calendarType === 'lunar') {
    solar = lunarToSolar(input.year, input.month, input.day, !!input.isLeap);
    if (!solar) throw new Error('입력하신 음력 날짜(또는 윤달)가 유효하지 않습니다.');
    lunar = { year: input.year, month: input.month, day: input.day, isLeap: !!input.isLeap };
  } else {
    solar = { year: input.year, month: input.month, day: input.day };
    lunar = solarToLunar(input.year, input.month, input.day);
    if (!lunar) throw new Error('1900년~2050년 사이의 유효한 날짜를 입력해 주세요.');
  }

  const regionInfo = BIRTH_REGIONS[input.region || 'seoul'] || BIRTH_REGIONS.seoul;
  const timeUnknown = !!input.timeUnknown || input.birthHour === null || input.birthHour === '' || input.birthHour === undefined;
  const rawHour = timeUnknown ? 12 : Number(input.birthHour);
  const rawMin = timeUnknown ? 0 : Number(input.birthMinute || 0);

  // 표준시 기준 절대 분 & 진태양시 보정 분
  const stdAbsMins = solarToAbsDays(solar.year, solar.month, solar.day) * 1440 + rawHour * 60 + rawMin;
  const trueAbsMins = timeUnknown ? stdAbsMins : (stdAbsMins + regionInfo.offsetMin);

  // 진태양시 기준 날짜 (자시 23:00~01:00 경계 처리)
  const trueDayIndex = Math.floor(trueAbsMins / 1440);
  const trueTimeInDay = ((trueAbsMins % 1440) + 1440) % 1440;
  const trueHour = Math.floor(trueTimeInDay / 60);
  const trueMin = trueTimeInDay % 60;

  // 1) 절기 조회 (전년도 대설, 금년 12절기, 내년도 소한·입춘)
  const termsThisYear = getYearSolarTerms(solar.year);
  const termsPrevYear = getYearSolarTerms(solar.year - 1);
  const termsNextYear = getYearSolarTerms(solar.year + 1);
  const allTerms = [
    ...termsPrevYear.slice(-2),
    ...termsThisYear,
    ...termsNextYear.slice(0, 2)
  ];

  // 입춘 시각 (년주 경계)
  const ipchun = termsThisYear[1]; // index 1 = 입춘
  const sajuYear = stdAbsMins >= ipchun.absMins ? solar.year : solar.year - 1;
  const yearStemIdx = ((sajuYear - 4) % 10 + 10) % 10;
  const yearBranchIdx = ((sajuYear - 4) % 12 + 12) % 12;

  // 2) 월주 (절기 기준)
  let currentTermIdx = 0;
  for (let i = 0; i < allTerms.length; i++) {
    if (stdAbsMins >= allTerms[i].absMins) {
      currentTermIdx = i;
    }
  }
  const currentTerm = allTerms[currentTermIdx];
  const nextTerm = allTerms[currentTermIdx + 1];
  const monthBranchIdx = currentTerm.branchIdx; // 인=2, 묘=3, ... 축=1
  // 인월(branchIdx 2) 기준 오호둔법: 년간에 따라 인월 천간 결정
  const monthOrderFromIn = (monthBranchIdx - 2 + 12) % 12; // 0(인)~11(축)
  const inMonthStemBase = (yearStemIdx % 5) * 2 + 2; // 갑기->병(2), 을경->무(4), 병신->경(6), 정임->임(8), 무계->갑(0)
  const monthStemIdx = (inMonthStemBase + monthOrderFromIn) % 10;

  // 3) 일주 (1900-01-01 = 갑술(10), 23:00~23:59 야자시 여부도 안내)
  // 정통 사주: 자시(23:00~01:00)에서 23시 이후는 다음날 일주를 쓰거나(야자시/조자시) 진태양시 보정 후 23:00 기준
  // 진태양시 기준으로 23:00 이후면 다음날 시진(자시) 적용
  const isLateNight = !timeUnknown && trueHour === 23;
  const dayGapjaIdx = ((solarToAbsDays(solar.year, solar.month, solar.day) + 10) % 60 + 60) % 60;
  const effectiveDayAbs = timeUnknown
    ? solarToAbsDays(solar.year, solar.month, solar.day)
    : (trueTimeInDay >= 23 * 60 ? trueDayIndex + 1 : trueDayIndex);
  const effDayGapjaIdx = ((effectiveDayGapjaIdx(effectiveDayAbs)) % 60 + 60) % 60;
  function effectiveDayGapjaIdx(absD) { return absD + 10; }

  const dayStemIdx = effDayGapjaIdx % 10;
  const dayBranchIdx = effDayGapjaIdx % 12;

  // 4) 시주 (오자둔법)
  let hourPillar = null;
  let hourBranchIdx = null;
  if (!timeUnknown) {
    hourBranchIdx = Math.floor(((trueHour + 1) % 24) / 2); // 23~1:자(0), 1~3:축(1), ...
    const jaHourStemBase = (dayStemIdx % 5) * 2; // 갑기->갑(0), 을경->병(2), 병신->무(4), 정임->경(6), 무계->임(8)
    const hourStemIdx = (jaHourStemBase + hourBranchIdx) % 10;
    hourPillar = makePillar(hourStemIdx, hourBranchIdx, dayStemIdx);
  }

  const yearPillar = makePillar(yearStemIdx, yearBranchIdx, dayStemIdx);
  const monthPillar = makePillar(monthStemIdx, monthBranchIdx, dayStemIdx);
  const dayPillar = makePillar(dayStemIdx, dayBranchIdx, null);

  // 5) 음양오행 분포 (시간 모름이면 6글자, 알면 8글자)
  const elementsCount = { '목': 0, '화': 0, '토': 0, '금': 0, '수': 0 };
  const pillars = [yearPillar, monthPillar, dayPillar];
  if (hourPillar) pillars.push(hourPillar);

  pillars.forEach(p => {
    elementsCount[p.stemElement]++;
    elementsCount[p.branchElement]++;
  });
  const totalChars = pillars.length * 2;

  // 6) 대운 계산 (양남음녀 순행, 음남양녀 역행)
  const isYearYang = (yearStemIdx % 2) === 0;
  const isMale = (input.gender || 'M') === 'M';
  const isForward = (isYearYang && isMale) || (!isYearYang && !isMale);

  const diffMins = isForward
    ? Math.max(1, nextTerm.absMins - stdAbsMins)
    : Math.max(1, stdAbsMins - currentTerm.absMins);
  const daeunStartAge = Math.max(1, Math.round(diffMins / (1440 * 3)));

  const daeunList = [];
  for (let i = 1; i <= 8; i++) {
    const step = isForward ? i : -i;
    const dStem = ((monthStemIdx + step) % 10 + 10) % 10;
    const dBranch = ((monthBranchIdx + step) % 12 + 12) % 12;
    const p = makePillar(dStem, dBranch, dayStemIdx);
    p.startAge = daeunStartAge + (i - 1) * 10;
    p.endAge = p.startAge + 9;
    daeunList.push(p);
  }

  // 7) 2027년 정미(丁未)년 세운 (년간 정=3, 년지 미=7)
  const seun2027 = makePillar(3, 7, dayStemIdx);

  return {
    input: {
      name: (input.name || '').trim() || '나',
      gender: isMale ? '남성' : '여성',
      regionName: regionInfo.name,
      regionOffsetMin: regionInfo.offsetMin,
      timeUnknown,
      rawHour,
      rawMin,
      trueHour,
      trueMin,
      isLateNight
    },
    solar,
    lunar,
    sajuYear,
    currentTerm,
    ipchun,
    yearPillar,
    monthPillar,
    dayPillar,
    hourPillar,
    elementsCount,
    totalChars,
    isForward,
    daeunStartAge,
    daeunList,
    seun2027,
    dayAnimal: BRANCHES_ANIMAL[yearBranchIdx]
  };
}

// 특정 양력 날짜의 일진(오늘의 운세용) 계산
function getTodayGanji(dateObj = new Date()) {
  const y = dateObj.getFullYear();
  const m = dateObj.getMonth() + 1;
  const d = dateObj.getDate();
  const abs = solarToAbsDays(y, m, d);
  const idx = ((abs + 10) % 60 + 60) % 60;
  return {
    year: y, month: m, day: d,
    stemIdx: idx % 10,
    branchIdx: idx % 12,
    korean: STEMS[idx % 10] + BRANCHES[idx % 12],
    hanja: STEMS_HANJA[idx % 10] + BRANCHES_HANJA[idx % 12],
    element: STEMS_ELEMENT[idx % 10]
  };
}
