/**
 * 내 인생의 나침반 — 명리학 기반 사주·운세·궁합 해석 엔진
 * - 모든 해석은 사주 구조(일간, 십성, 오행 분포, 세운, 일진)에 따라 결정론적으로 산출됨
 * - 질병, 수명, 사망, 투자 성패 단정 표현을 배제하고 참고용 조언으로 제공
 */

const DAY_MASTER_PROFILES = {
  '갑': {
    title: '큰 소나무 · 거목(巨木)의 기상',
    nature: '곧고 뻗어나가는 큰 나무처럼 추진력과 자존심이 뚜렷합니다. 새로운 일을 앞장서서 시작하는 힘이 좋고, 한번 마음을 정하면 쉽게 꺾이지 않습니다.',
    strength: '리더십과 기획력이 뛰어나며, 어려움 속에서도 꿋꿋하게 다시 일어서는 회복력이 강합니다.',
    weakness: '고집이 세 보일 수 있고, 남의 간섭을 받으면 답답해하며 혼자 짊어지려는 경향이 있습니다.',
    wealth: '단기적인 요행보다 자신의 이름과 실력을 쌓아 길게 모으는 재물 구조가 잘 맞습니다.',
    career: '사업·창업, 교육·지도, 기획·관리, 건축·자연 친화 분야처럼 앞을 내다보고 길을 여는 일이 어울립니다.',
    relation: '솔직하고 의리를 중시하지만, 가까운 사람에게도 표현이 투박할 수 있어 따뜻한 말 한마디가 큰 힘이 됩니다.',
    love: '든든한 버팀목 같은 배우자·동반자를 선호하며, 서로의 독립성을 존중할 때 관계가 오래갑니다.',
    lifeFlow: '초년·중년에 경험을 쌓고 부딪히며 단단해지다가, 중후반으로 갈수록 나만의 영역과 뿌리가 깊어지는 흐름입니다.'
  },
  '을': {
    title: '덩굴과 들꽃 · 유연한 생명력',
    nature: '부드럽지만 질긴 생명력을 지닌 화초처럼 환경 적응력이 뛰어납니다. 겉으로는 온화해 보여도 속에는 현실적인 판단력과 끈기가 단단히 자리 잡고 있습니다.',
    strength: '상황을 읽는 눈이 빠르고 사람들과 두루 어울리며, 작은 기회도 실속 있게 키워내는 능력이 있습니다.',
    weakness: '주변 눈치를 많이 보거나 결정을 내리기 전까지 망설임이 길어질 수 있습니다.',
    wealth: '작은 물줄기가 모여 큰 강이 되듯, 꾸준한 현금 흐름과 여러 갈래의 실속형 수입이 유리합니다.',
    career: '상담·중개, 디자인·콘텐츠, 무역·유통, 서비스·기획처럼 사람과 사람을 잇고 세심하게 가꾸는 일이 잘 맞습니다.',
    relation: '상대의 기분을 잘 헤아려 인기가 많지만, 속마음을 혼자 삼키다가 지칠 수 있어 솔직한 소통이 중요합니다.',
    love: '세심하게 챙겨주는 따뜻한 인연과 잘 맞으며, 서로의 마음을 자주 확인하는 다정한 관계에서 안정감을 느낍니다.',
    lifeFlow: '주변과의 협력과 인연 속에서 기회가 열리며, 나이가 들수록 노련함과 여유가 빛을 발하는 흐름입니다.'
  },
  '병': {
    title: '하늘의 태양 · 밝고 뜨거운 열정',
    nature: '어둠을 밝히는 태양처럼 솔직하고 에너지가 넘칩니다. 뒤끝이 없고 주변 분위기를 환하게 만드는 매력이 있으며, 옳다고 믿는 일에 열정을 아끼지 않습니다.',
    strength: '표현력과 친화력이 뛰어나 사람들의 시선을 자연스럽게 모으고, 긍정적인 추진력을 발휘합니다.',
    weakness: '감정이 얼굴에 바로 드러나거나, 시작은 화려한데 마무리가 성급해질 때가 있습니다.',
    wealth: '돈이 들어오는 기운도 크지만 베풀거나 쓰는 손도 큰 편이라, 일정한 저축·관리 기준을 세우는 것이 좋습니다.',
    career: '홍보·마케팅, 강의·방송, 외식·관광, 영업·브랜딩처럼 사람 앞에 서고 가치를 알리는 분야가 적합합니다.',
    relation: '먼저 다가가고 챙겨주는 큰형·큰언니 같은 면이 있어 따르는 사람이 많습니다.',
    love: '솔직하고 화끈한 애정 표현을 즐기며, 차분하게 중심을 잡아주는 상대와 만나면 시너지가 큽니다.',
    lifeFlow: '활동 반경이 넓을수록 운이 트이며, 열정을 한 방향으로 꾸준히 모을 때 큰 결실로 이어지는 흐름입니다.'
  },
  '정': {
    title: '밤을 비추는 촛불 · 섬세한 온기',
    nature: '은은한 촛불처럼 겉은 차분하지만 속에는 깊은 집중력과 따뜻한 정을 품고 있습니다. 한 가지 분야를 깊게 파고드는 힘과 감수성이 남다릅니다.',
    strength: '섬세한 관찰력과 통찰력이 뛰어나 남들이 놓치는 디테일과 사람의 진심을 잘 읽어냅니다.',
    weakness: '생각이 많아지면 혼자 걱정하거나 예민해질 수 있어, 마음의 환기가 필요합니다.',
    wealth: '전문 기술이나 저작권·콘텐츠처럼 공들인 노력이 꾸준히 값을 해주는 알짜 재물운이 어울립니다.',
    career: '글쓰기·출판, 연구·기술, 예술·공예, 교육·상담, 정밀한 실무 분야에 강점이 있습니다.',
    relation: '좁더라도 깊고 오래가는 인연을 소중히 여기며, 한 번 믿은 사람에게는 끝까지 정성을 다합니다.',
    love: '마음이 통하는 대화와 정서적 교감을 무엇보다 중시하며, 다정하고 사려 깊은 짝과 잘 어울립니다.',
    lifeFlow: '조급하게 서두르기보다 자신만의 전문성과 속도를 지켜갈수록 중년 이후 빛이 더욱 깊어지는 흐름입니다.'
  },
  '무': {
    title: '넓은 큰 산 · 묵직한 신뢰감',
    nature: '우직한 큰 산처럼 포용력이 넓고 믿음직스럽습니다. 쉽게 흔들리지 않는 중심을 가지고 있어, 주변 사람들이 자연스럽게 의지하고 모이는 편입니다.',
    strength: '책임감이 강하고 큰 틀에서 상황을 조율하는 능력이 뛰어나며, 신의를 지킵니다.',
    weakness: '변화를 받아들이는 속도가 다소 느릴 수 있고, 속마음을 표현하지 않아 답답하다는 말을 들을 수 있습니다.',
    wealth: '부동산·기반 자산이나 묵직하게 쌓이는 장기 자산과 인연이 깊으며, 급한 투기보다는 안정적인 축적이 맞습니다.',
    career: '관리·총괄, 부동산·건설, 중개·플랫폼, 농축산·식품, 공공·단체 운영 등 중심을 잡는 역할에 강합니다.',
    relation: '한 번 맺은 인연을 오래 지키며, 묵묵히 뒤에서 챙겨주는 든든한 존재입니다.',
    love: '변덕스럽지 않고 한결같은 사랑을 추구하며, 활력을 불어넣어 주는 밝은 상대와 균형이 잘 맞습니다.',
    lifeFlow: '초년의 기복이 있더라도 결국 제자리를 잡고 큰 울타리를 이루며, 나이가 들수록 무게감이 살아나는 흐름입니다.'
  },
  '기': {
    title: '비옥한 논밭 · 실속과 포용의 대지',
    nature: '만물을 길러내는 기름진 흙처럼 실용적이고 배려심이 깊습니다. 겉치레보다 실질적인 쓰임과 현실 감각을 중시하며, 묵묵히 성과를 만들어냅니다.',
    strength: '꼼꼼한 관리 능력과 인내심이 뛰어나며, 다양한 사람들의 입장을 부드럽게 조율합니다.',
    weakness: '이것저것 다 챙기려다 본인의 속을 태우거나, 결단 앞에서 지나치게 신중해질 수 있습니다.',
    wealth: '알뜰하게 모으고 가꾸는 힘이 좋아, 작은 수익원들을 차곡차곡 키워 안정적인 생활 기반을 만듭니다.',
    career: '재무·회계, 교육·돌봄, 요리·식품, 반려동물·생활서비스, 실무 기획 등 생활과 밀접한 분야가 잘 맞습니다.',
    relation: '상대의 이야기를 잘 들어주고 실속 있게 도와주어 주변에 신뢰받는 조력자로 자리합니다.',
    love: '화려한 이벤트보다 일상을 함께 꾸려가는 편안하고 성실한 인연과 오래 행복합니다.',
    lifeFlow: '성실함이 가장 큰 무기가 되어, 시간이 쌓일수록 생활의 안정과 주변의 인덕이 두터워지는 흐름입니다.'
  },
  '경': {
    title: '단단한 원석 · 결단과 의리의 기개',
    nature: '가공 전의 큰 쇠처럼 맺고 끊음이 분명하고 의리가 강합니다. 불의를 보면 참지 못하는 정의감과, 목표를 향해 밀어붙이는 실행력이 돋보입니다.',
    strength: '판단이 빠르고 추진력이 강하며, 위기 상황에서 물러서지 않는 담대함이 있습니다.',
    weakness: '말이 직설적으로 나가 오해를 사거나, 스스로에게 너무 엄격해 스트레스를 받을 수 있습니다.',
    wealth: '정당한 노력과 성과에 따른 보상이 분명할 때 재물이 잘 모이며, 명확한 계약과 규칙이 유리합니다.',
    career: '기계·기술·장비, 법률·행정, 무역·물류, 스포츠·현장 지휘, 구조개선 업무 등에 강합니다.',
    relation: '겉은 무뚝뚝해 보여도 내 사람이라고 여기면 아낌없이 챙기는 의리파입니다.',
    love: '솔직담백하고 믿을 수 있는 관계를 선호하며, 부드럽게 감싸주는 상대와 만나면 마음이 한결 편안해집니다.',
    lifeFlow: '크고 작은 담금질을 거치면서 원석이 명검이 되듯, 경험을 통해 다듬어질수록 값어치가 높아지는 흐름입니다.'
  },
  '신': {
    title: '다듬어진 보석 · 예리한 감각과 품격',
    nature: '세공된 보석이나 정밀한 칼날처럼 감각이 예리하고 깔끔합니다. 자존심과 미적 감각이 살아 있으며, 대충 넘기기보다 완성도를 중시합니다.',
    strength: '핵심을 짚어내는 분석력과 섬세한 감각이 뛰어나며, 어떤 자리에서도 자기 관리를 잘합니다.',
    weakness: '작은 실수나 타인의 무례함에 마음이 오래 머물 수 있고, 스스로에게 부담을 많이 주는 편입니다.',
    wealth: '규모는 작더라도 품격 있고 부가가치가 높은 일, 전문성·브랜드 가치가 붙는 수익 모델이 잘 맞습니다.',
    career: '디자인·미용, 정밀기술·IT, 금융·자산관리, 출판·콘텐츠, 전문 컨설팅 분야에 강점이 있습니다.',
    relation: '예의와 선을 지키는 깔끔한 교류를 선호하며, 진심을 알아주는 몇몇 사람과 깊은 우정을 나눕니다.',
    love: '배려와 매너를 갖춘 세련된 인연에게 끌리며, 서로의 취향을 존중할 때 애정이 깊어집니다.',
    lifeFlow: '자신만의 전문 영역을 정교하게 갈고닦을수록 귀인의 도움을 받고 이름이 알려지는 흐름입니다.'
  },
  '임': {
    title: '넓은 바다와 큰 강 · 지혜와 포용의 물결',
    nature: '깊고 넓은 바다처럼 생각이 크고 유연합니다. 두뇌 회전이 빠르고 새로운 정보나 트렌드를 흡수하는 속도가 남다르며, 막히면 돌아갈 줄 아는 지혜가 있습니다.',
    strength: '상황 변화에 유연하게 대처하고, 큰 그림을 보며 사람과 자원을 연결하는 능력이 뛰어납니다.',
    weakness: '생각이 너무 많아 실행이 분산되거나, 기분에 따라 추진력의 기복이 생길 수 있습니다.',
    wealth: '유통·무역·정보·온라인처럼 흐름이 있는 곳에서 재물이 돌며, 여러 채널을 연결할 때 수익이 커집니다.',
    career: '무역·해외교류, IT·AI 활용, 기획·컨설팅, 여행·물류, 교육·연구 분야와 인연이 깊습니다.',
    relation: '어느 자리에서도 스스럼없이 어울리며, 다양한 배경의 사람들과 인연을 맺는 폭이 넓습니다.',
    love: '지적인 대화와 자유로운 공감을 중시하며, 서로의 성장을 응원해 주는 동반자 같은 관계가 이상적입니다.',
    lifeFlow: '초기에는 여러 길을 탐색하다가 경험이 쌓이면서 큰 물줄기가 하나로 모여 힘차게 흐르는 형국입니다.'
  },
  '계': {
    title: '촉촉한 봄비 · 맑은 지혜와 감수성',
    nature: '만물을 적시는 단비처럼 조용하지만 스며드는 힘이 큽니다. 눈치가 빠르고 상상력이 풍부하며, 남들이 보지 못하는 이면의 의미를 잘 포착합니다.',
    strength: '아이디어가 샘솟고 공감 능력이 뛰어나며, 부드러운 설득력으로 사람의 마음을 움직입니다.',
    weakness: '걱정을 미리 끌어안거나, 마음의 변동이 생기면 추진력이 약해질 수 있습니다.',
    wealth: '작은 아이디어나 지식·서비스가 꾸준히 스며들어 수익이 되는 형태(콘텐츠, 구독, 자문 등)가 어울립니다.',
    career: '기획·창작, 교육·심리, AI·데이터, 서비스·마케팅, 연구·작가 활동 등에 재능이 있습니다.',
    relation: '부드럽고 세심한 배려로 상대의 마음을 편하게 해 주며, 속 깊은 대화를 나누는 인연이 많습니다.',
    love: '감정선이 섬세해 작은 관심에도 크게 감동하며, 따뜻하게 안아주는 안정적인 상대와 잘 맞습니다.',
    lifeFlow: '잔잔하게 스며들며 실력을 키우다 보면 어느새 주변을 적시는 큰 울림을 만들어내는 흐름입니다.'
  }
};

const ELEMENT_DESC = {
  '목': { name: '목(木 · 나무)', meaning: '성장, 시작, 기획력, 인자함', colorName: '초록 · 청록색' },
  '화': { name: '화(火 · 불)',   meaning: '열정, 표현, 확산, 예의', colorName: '붉은색 · 주황색' },
  '토': { name: '토(土 · 흙)',   meaning: '신뢰, 포용, 안정, 중재', colorName: '황금색 · 베이지' },
  '금': { name: '금(金 · 쇠)',   meaning: '결단, 원칙, 실행, 의리', colorName: '흰색 · 은색' },
  '수': { name: '수(水 · 물)',   meaning: '지혜, 유연함, 연결, 통찰', colorName: '짙은 남색 · 검정' }
};

function getElementBalanceInsight(elementsCount, totalChars) {
  const entries = Object.entries(elementsCount).sort((a, b) => b[1] - a[1]);
  const strongest = entries[0];
  const weakest = entries[entries.length - 1];
  const zeros = entries.filter(([, v]) => v === 0).map(([k]) => ELEMENT_DESC[k].name);

  let text = `가장 두드러진 기운은 ${ELEMENT_DESC[strongest[0]].name}(${strongest[1]}개)로, ${ELEMENT_DESC[strongest[0]].meaning}의 성향이 잘 나타납니다. `;
  if (zeros.length > 0) {
    text += `사주 원국에 드러나지 않은 오행은 ${zeros.join(', ')}이며, 대운·세운이나 생활 습관·색상·취미로 해당 기운을 보충하면 균형이 한결 좋아집니다.`;
  } else {
    text += `다섯 가지 오행이 고루 갖춰져 있어 극단으로 치우치지 않고 상황에 맞게 균형을 잡는 힘이 있습니다. 상대적으로 적은 ${ELEMENT_DESC[weakest[0]].name} 기운을 의식적으로 챙기면 더욱 좋습니다.`;
  }
  return { strongest: strongest[0], weakest: weakest[0], zeros, text };
}

function getTenGodSummary(saju) {
  const counts = { '비겁': 0, '식상': 0, '재성': 0, '관성': 0, '인성': 0 };
  const mapGroup = (tg) => {
    if (tg === '비견' || tg === '겁재') return '비겁';
    if (tg === '식신' || tg === '상관') return '식상';
    if (tg === '편재' || tg === '정재') return '재성';
    if (tg === '편관' || tg === '정관') return '관성';
    if (tg === '편인' || tg === '정인') return '인성';
    return null;
  };
  const ps = [saju.yearPillar, saju.monthPillar, saju.dayPillar];
  if (saju.hourPillar) ps.push(saju.hourPillar);
  ps.forEach(p => {
    const g1 = mapGroup(p.stemTenGod);
    const g2 = mapGroup(p.branchTenGod);
    if (g1) counts[g1]++;
    if (g2) counts[g2]++;
  });
  const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
  const groupMeaning = {
    '비겁': '주체성과 독립심, 동료·경쟁 속에서 스스로 길을 여는 기운(비견·겁재)',
    '식상': '표현력, 아이디어, 손재주, 새로운 것을 만들어내는 기운(식신·상관)',
    '재성': '현실 감각, 결과물, 재물과 목표를 성취하려는 기운(편재·정재)',
    '관성': '책임감, 명예, 규칙과 사회적 역할을 지키려는 기운(편관·정관)',
    '인성': '배움, 생각의 깊이, 문서·자격과 주변의 도움을 받는 기운(편인·정인)'
  };
  return { counts, topGroup: top[0], description: groupMeaning[top[0]] };
}

// 1. 평생 사주 풀이
function interpretLifetime(saju) {
  const dm = saju.dayPillar.stem;
  const profile = DAY_MASTER_PROFILES[dm];
  const balance = getElementBalanceInsight(saju.elementsCount, saju.totalChars);
  const tenGod = getTenGodSummary(saju);

  return {
    headline: `${saju.dayPillar.korean}(${saju.dayPillar.hanja}) 일주 · ${profile.title}`,
    summary: `${saju.input.name}님의 중심 기운(일간)은 '${dm}(${saju.dayPillar.stemHanja})'이며, 띠는 ${saju.dayAnimal}띠(${saju.yearPillar.korean}년)입니다. 특히 사주에서 ${tenGod.topGroup} 기운 — ${tenGod.description}이 두드러집니다.`,
    balanceText: balance.text,
    strongestElem: balance.strongest,
    weakestElem: balance.weakest,
    sections: [
      { title: '타고난 성격과 기질', body: profile.nature },
      { title: '나의 강점', body: profile.strength },
      { title: '주의할 점과 보완점', body: profile.weakness },
      { title: '재물운과 자산 흐름', body: profile.wealth },
      { title: '직업운과 사업운', body: profile.career },
      { title: '인간관계', body: profile.relation },
      { title: '연애운과 결혼운', body: profile.love },
      { title: '인생의 전반적인 흐름', body: `${profile.lifeFlow} (대운은 ${saju.daeunStartAge}세부터 ${saju.isForward ? '순행' : '역행'}하며 10년마다 환경의 결이 바뀝니다.)` }
    ]
  };
}

// 2. 오늘의 운세 (오늘 일진 기반 결정론적 산출)
function interpretTodayFortune(saju, dateObj = new Date()) {
  const today = getTodayGanji(dateObj);
  const dayStemIdx = saju.dayPillar.stemIdx;
  const todayTenGod = calcTenGod(dayStemIdx, today.stemIdx);

  // 지지 관계 (충 / 합)
  const dayB = saju.dayPillar.branchIdx;
  const todayB = today.branchIdx;
  const isChung = Math.abs(dayB - todayB) === 6;
  const yukhapPairs = [[0,1],[2,11],[3,10],[4,9],[5,8],[6,7]];
  const isHap = yukhapPairs.some(([a,b]) => (a===dayB && b===todayB) || (b===dayB && a===todayB));

  const tenGodAdvice = {
    '비견': {
      general: '나와 비슷한 결의 사람이나 동료를 만나기 좋은 날입니다. 혼자 고민하던 일도 내 중심을 잡고 밀고 나가면 힘이 붙습니다.',
      money: '공동 지출이나 모임 비용이 생길 수 있으니, 꼭 필요한 지출인지 한 번 더 살피면 좋습니다.',
      relation: '비슷한 관심사를 가진 친구·동료와 뜻이 잘 통합니다. 다만 자존심 대결은 피하세요.',
      advice: '남과 비교하기보다 오늘 내가 할 수 있는 한 가지에 집중하면 알찬 하루가 됩니다.'
    },
    '겁재': {
      general: '의욕이 넘치고 활동적인 기운이 들어옵니다. 다만 마음이 급해지면 실수가 나올 수 있으니 한 템포 쉬어 가는 여유가 필요합니다.',
      money: '충동구매나 부탁에 의한 지출을 조심하면 재물을 잘 지킬 수 있습니다.',
      relation: '경쟁심이 생기기 쉬운 날이지만, 상대의 장점을 인정하면 오히려 좋은 자극이 됩니다.',
      advice: '중요한 결정이나 결제 전에는 10분만 다시 생각해 보세요.'
    },
    '식신': {
      general: '마음이 한결 여유롭고 창의적인 아이디어가 잘 떠오르는 기분 좋은 날입니다. 맛있는 식사나 산책이 운을 더욱 열어줍니다.',
      money: '내가 공들여 온 일이나 소소한 재능에서 보람과 실속이 따라옵니다.',
      relation: '부드러운 말투 덕분에 주변 분위기가 화기애애해집니다.',
      advice: '떠오른 좋은 생각을 메모해 두고 가볍게 첫걸음을 떼어 보세요.'
    },
    '상관': {
      general: '표현력과 감각이 예리해지는 날입니다. 새로운 시도나 기획에는 좋지만, 말이 날카로워지지 않도록 부드러움을 더하면 완벽합니다.',
      money: '아이디어가 돈으로 이어질 힌트를 얻을 수 있으나, 계약 문구는 꼼꼼히 확인하세요.',
      relation: '솔직한 표현이 오해를 부를 수 있으니 한 번 걸러서 따뜻하게 전하세요.',
      advice: '옳은 말도 부드럽게 건네면 내 편이 훨씬 많아집니다.'
    },
    '편재': {
      general: '활동 반경이 넓어지고 바쁘게 움직일수록 기회가 보이는 날입니다. 새로운 소식이나 외부 연락에 귀를 기울여 보세요.',
      money: '크고 작은 재물의 흐름이 활발합니다. 들어오는 만큼 나가는 것도 관리하면 실속이 남습니다.',
      relation: '가벼운 안부 인사나 새로운 만남에서 반가운 정보를 얻기 좋습니다.',
      advice: '움직여야 복이 들어오는 날이니, 미뤄둔 연락이나 외출을 가볍게 실행해 보세요.'
    },
    '정재': {
      general: '차분하고 현실적인 감각이 빛나는 날입니다. 맡은 일을 꼼꼼히 정리하고 마무리 짓기에 더없이 좋습니다.',
      money: '계획한 예산 안에서 안정적으로 흐르며, 알뜰한 절약이나 정산에 유리합니다.',
      relation: '약속을 지키는 성실한 태도가 상대에게 깊은 신뢰를 줍니다.',
      advice: '작은 일이라도 끝까지 마무리를 지으면 마음이 아주 든든해집니다.'
    },
    '편관': {
      general: '책임감과 집중력이 강해지는 날입니다. 조금 벅차 보이는 과제도 정면으로 마주하면 돌파구를 찾을 수 있습니다.',
      money: '무리한 확장보다는 현재 가진 것을 지키고 점검하는 데 집중하세요.',
      relation: '윗사람이나 공적인 자리에서 예의를 지키면 좋은 평가를 받습니다.',
      advice: '어깨에 힘을 조금 빼고, 우선순위 1~2가지만 확실히 해결해 보세요.'
    },
    '정관': {
      general: '질서와 품격이 살아나는 반듯한 하루입니다. 공적인 일, 시험, 서류 처리, 약속 이행에 좋은 기운이 따릅니다.',
      money: '정직한 노력에 합당한 대가가 따르며, 불필요한 낭비가 줄어듭니다.',
      relation: '서로 예의를 지키며 편안하고 믿음직한 대화를 나눌 수 있습니다.',
      advice: '정해진 순서와 원칙대로 차근차근 진행하면 무리 없이 잘 풀립니다.'
    },
    '편인': {
      general: '직관력과 통찰이 깊어지는 날입니다. 조용히 책을 읽거나 계획을 세우고, 나만의 시간을 가지면 좋은 영감이 찾아옵니다.',
      money: '당장 큰 수익을 노리기보다 공부와 준비에 투자하는 시간이 값어치를 합니다.',
      relation: '혼자만의 생각이 깊어질 수 있으니, 가까운 사람에게 짧게라도 안부를 전하세요.',
      advice: '복잡한 일은 오늘 바로 결론 내리지 말고 한 발 물러서서 바라보세요.'
    },
    '정인': {
      general: '마음이 편안해지고 주변의 도움이나 반가운 소식을 기대해 볼 수 있는 따뜻한 날입니다. 배움과 휴식에 잘 맞습니다.',
      money: '안정적인 흐름이며, 가족이나 지인의 조언이 실속 있는 도움이 됩니다.',
      relation: '따뜻한 배려를 주고받으며 마음의 위로를 얻는 하루입니다.',
      advice: '감사한 마음을 표현하면 좋은 기운이 두 배로 돌아옵니다.'
    }
  };

  const base = tenGodAdvice[todayTenGod];
  let harmonyNote = '';
  if (isHap) harmonyNote = ' (오늘 일진과 내 일지가 조화롭게 합을 이루어 흐름이 한결 부드럽습니다.)';
  else if (isChung) harmonyNote = ' (오늘은 일지와 부딪히는 기운이 있어, 이동이나 일정에서 조금 더 여유를 두면 좋습니다.)';

  // 행운의 색상(부족한 오행 우선 보완) & 행운의 숫자(결정론적)
  const balance = getElementBalanceInsight(saju.elementsCount, saju.totalChars);
  const luckyColor = ELEMENT_DESC[balance.weakest].colorName;
  const seed = (saju.dayPillar.stemIdx * 13 + saju.dayPillar.branchIdx * 7 + today.stemIdx * 5 + today.branchIdx * 3) % 9;
  const luckyNumbers = [((seed % 9) + 1), (((seed + 4) % 9) + 1)].sort((a, b) => a - b);

  return {
    todayLabel: `${today.year}년 ${today.month}월 ${today.day}일 · ${today.korean}(${today.hanja})일`,
    todayTenGod,
    general: base.general + harmonyNote,
    money: base.money,
    relation: base.relation,
    luckyColor,
    luckyNumbers: luckyNumbers.join(', '),
    advice: base.advice
  };
}

// 3. 2027년 정미(丁未)년 신년 운세
function interpret2027(saju) {
  const dayStemIdx = saju.dayPillar.stemIdx;
  const seunStemTenGod = calcTenGod(dayStemIdx, 3); // 정(丁)
  const seunBranchTenGod = calcTenGod(dayStemIdx, 7); // 미(未)
  const dmElem = saju.dayPillar.stemElement;

  const yearHeadlineMap = {
    '비견': '내 뜻을 세우고 동반자와 함께 나아가는 해',
    '겁재': '새로운 경쟁과 도전 속에서 실력을 증명하는 해',
    '식신': '꾸준히 갈고닦은 재능이 결실과 여유로 피어나는 해',
    '상관': '틀을 깨는 아이디어와 표현력으로 주목받는 해',
    '편재': '활동 무대가 넓어지고 새로운 수익·교류 기회가 열리는 해',
    '정재': '성실한 준비가 안정적인 성과와 살림의 힘으로 돌아오는 해',
    '편관': '큰 책임과 과제를 돌파하며 한 단계 도약하는 해',
    '정관': '신뢰와 명예가 높아지고 공적인 성과가 반듯하게 서는 해',
    '편인': '깊은 통찰과 색다른 배움으로 나만의 무기를 완성하는 해',
    '정인': '귀인의 도움과 문서·자격의 복이 따르며 내실을 다지는 해'
  };

  const monthNames = [
    { m: 2,  term: '입춘(인월)', ganji: '임인(壬寅)' },
    { m: 3,  term: '경칩(묘월)', ganji: '계묘(癸卯)' },
    { m: 4,  term: '청명(진월)', ganji: '갑진(甲辰)' },
    { m: 5,  term: '입하(사월)', ganji: '을사(乙巳)' },
    { m: 6,  term: '망종(오월)', ganji: '병오(丙午)' },
    { m: 7,  term: '소서(미월)', ganji: '정미(丁未)' },
    { m: 8,  term: '입추(신월)', ganji: '무신(戊申)' },
    { m: 9,  term: '백로(유월)', ganji: '기유(己酉)' },
    { m: 10, term: '한로(술월)', ganji: '경술(庚戌)' },
    { m: 11, term: '입동(해월)', ganji: '신해(辛亥)' },
    { m: 12, term: '대설(자월)', ganji: '임자(壬子)' },
    { m: 1,  term: '소한(축월)', ganji: '계축(癸丑)' }
  ];

  // 월별 십성 기반 간결 조언 (2027년 1월은 아직 병오년 신축월, 2월부터 정미년 임인월~)
  const monthlyList = [
    { month: '1월 (신축월 · 절기상 2026 병오년 막바지)', focus: '한 해를 마무리하고 2027년 입춘 이후 새 계획을 다듬는 준비의 달입니다.' },
    ...monthNames.slice(0, 11).map((item, idx) => {
      const mStemIdx = (8 + idx) % 10; // 임(8)부터 시작
      const tg = calcTenGod(dayStemIdx, mStemIdx);
      const tgHint = {
        '비견': '주도적으로 목표를 세우고 동료와 힘을 합치기 좋은 달',
        '겁재': '과욕을 줄이고 지출·약속을 꼼꼼히 관리해야 실속이 남는 달',
        '식신': '콘텐츠·실무 생산성이 높아지고 마음의 여유가 생기는 달',
        '상관': '새로운 시도가 돋보이되 말과 문서의 표현을 부드럽게 다듬는 달',
        '편재': '외부 활동과 교류를 넓히면 뜻밖의 실마리가 보이는 달',
        '정재': '차분히 실속을 챙기고 계획한 재정 목표를 다지는 달',
        '편관': '중요한 과제를 책임감 있게 밀고 나가면 성과가 나는 달',
        '정관': '반듯한 절차와 약속 이행으로 신뢰와 평가를 얻는 달',
        '편인': '아이디어를 가다듬고 전문 지식을 공부하기에 알맞은 달',
        '정인': '주변의 도움이나 문서·승인 소식을 기대해 볼 만한 달'
      }[tg];
      return { month: `${item.m}월 · ${item.ganji}`, focus: `${tg}의 기운 — ${tgHint}입니다.` };
    })
  ];

  const careerAdvice = (dmElem === '목' || dmElem === '수')
    ? '2027년 정미년의 따뜻한 불과 흙의 기운이 활동의 무대와 결과물을 만들어 줍니다. 준비해 온 기획을 실제 서비스나 상품으로 선보이기에 좋습니다.'
    : '2027년 정미년에는 열정(화)과 결실의 토대(토)가 함께 들어오므로, 벌려 놓은 일 가운데 핵심 1~2가지를 선택해 집중하면 큰 힘이 실립니다.';

  const moneyAdvice = '상반기(2~6월)에는 기반을 닦고 시범 운영으로 반응을 살피며, 하반기(7~11월)에 안정적인 수익 구조를 굳히는 단계적 전략이 유리합니다.';
  const relationAdvice = '정미년은 따뜻한 소통과 신뢰가 복을 부르는 해입니다. 가까운 가족·동반자의 응원을 소중히 하고, 새로운 인연과는 천천히 믿음을 쌓아가세요.';

  return {
    headline: `2027년 정미(丁未)년 · ${yearHeadlineMap[seunStemTenGod]}`,
    overview: `${saju.input.name}님에게 2027년 정미년은 천간에 '${seunStemTenGod}', 지지에 '${seunBranchTenGod}'의 기운이 들어오는 해입니다. 열정을 뜻하는 붉은 불(丁)과 안정을 뜻하는 대지(未)가 만나, 생각을 현실적인 형태로 빚어내는 흐름이 강합니다.`,
    careerAdvice,
    moneyAdvice,
    relationAdvice,
    monthlyList
  };
}

// 4. 궁합 분석
function interpretCompatibility(sajuA, sajuB, relationType = '부부') {
  const aStem = sajuA.dayPillar.stemIdx;
  const bStem = sajuB.dayPillar.stemIdx;
  const aBranch = sajuA.dayPillar.branchIdx;
  const bBranch = sajuB.dayPillar.branchIdx;

  // 천간합: 갑기(0,5), 을경(1,6), 병신(2,7), 정임(3,8), 무계(4,9)
  const isStemHap = Math.abs(aStem - bStem) === 5;
  const aElem = Math.floor(aStem / 2);
  const bElem = Math.floor(bStem / 2);
  const isSangsaeng = ((aElem + 1) % 5 === bElem) || ((bElem + 1) % 5 === aElem);
  const isSameElem = aElem === bElem;

  // 지지합 / 지지충
  const yukhapPairs = [[0,1],[2,11],[3,10],[4,9],[5,8],[6,7]];
  const isBranchHap = yukhapPairs.some(([x,y]) => (x===aBranch && y===bBranch) || (y===aBranch && x===bBranch));
  const isBranchChung = Math.abs(aBranch - bBranch) === 6;

  // 오행 보완 (A에게 없는 오행을 B가 가지고 있는지 등)
  const aMissing = Object.entries(sajuA.elementsCount).filter(([,v]) => v === 0).map(([k]) => k);
  const bMissing = Object.entries(sajuB.elementsCount).filter(([,v]) => v === 0).map(([k]) => k);
  const bHelpsA = aMissing.filter(k => sajuB.elementsCount[k] > 0);
  const aHelpsB = bMissing.filter(k => sajuA.elementsCount[k] > 0);

  let harmonyTitle = '서로의 다름을 이해하며 맞춰가는 인연';
  let harmonySummary = '';
  if (isStemHap || isBranchHap) {
    harmonyTitle = '자석처럼 끌리고 뜻이 잘 통하는 천생 인연';
    harmonySummary = '두 분의 중심 기운이 서로 합(合)을 이루어, 함께 있을 때 편안함과 시너지가 자연스럽게 살아납니다.';
  } else if (isSangsaeng) {
    harmonyTitle = '서로를 살리고 북돋아 주는 상생의 인연';
    harmonySummary = '한 사람이 가진 기운이 다른 사람의 기운을 자연스럽게 생(生)해 주어, 함께할수록 에너지가 자라나는 관계입니다.';
  } else if (isSameElem) {
    harmonyTitle = '같은 결을 공유해 말이 잘 통하는 동반자';
    harmonySummary = '비슷한 가치관과 온도를 지니고 있어 별다른 설명 없이도 서로의 속마음을 잘 헤아립니다.';
  } else {
    harmonySummary = '서로 다른 성향을 지녔기에, 내가 보지 못하는 부분을 상대가 채워줄 수 있는 보완적 관계입니다.';
  }

  if (isBranchChung) {
    harmonySummary += ' 다만 속마음이나 생활 리듬이 부딪힐 때가 있을 수 있어, 서두르지 않고 한 번 더 귀 기울이는 태도가 큰 약이 됩니다.';
  }

  let supplementText = '';
  if (bHelpsA.length > 0 || aHelpsB.length > 0) {
    const parts = [];
    if (bHelpsA.length > 0) parts.push(`${sajuB.input.name}님이 ${sajuA.input.name}님에게 부족한 ${bHelpsA.map(k => ELEMENT_DESC[k].name).join(', ')} 기운을 채워주고`);
    if (aHelpsB.length > 0) parts.push(`${sajuA.input.name}님이 ${sajuB.input.name}님에게 필요한 ${aHelpsB.map(k => ELEMENT_DESC[k].name).join(', ')} 기운을 보태줍니다`);
    supplementText = parts.join(', ') + '. 서로에게 꼭 필요한 균형을 선물하는 좋은 구조입니다.';
  } else {
    supplementText = '두 분 모두 각자의 오행 균형이 뚜렷해, 억지로 맞추기보다 서로의 개성을 존중할 때 가장 안정적입니다.';
  }

  const roleAdviceMap = {
    '부부': '생활의 역할 분담을 분명히 하고, 하루에 한 번이라도 따뜻한 감사 인사를 건네면 집안의 복이 더욱 두터워집니다.',
    '연인': '서로의 표현 방식이 다를 수 있음을 인정하고, 서운한 점은 쌓아두기보다 다정한 말로 바로 풀어보세요.',
    '친구': '이해관계를 떠나 서로의 성장을 진심으로 응원할 수 있는 든든한 벗이 됩니다.',
    '사업 파트너': '기획·소통을 맡는 쪽과 실무·마무리를 맡는 쪽을 명확히 나누면 큰 시너지를 낼 수 있습니다.'
  };

  return {
    title: `${sajuA.input.name}(${sajuA.dayPillar.korean}) · ${sajuB.input.name}(${sajuB.dayPillar.korean}) ${relationType} 궁합`,
    harmonyTitle,
    harmonySummary,
    supplementText,
    personaA: `${sajuA.input.name}님(${sajuA.dayPillar.korean} 일주): ${DAY_MASTER_PROFILES[sajuA.dayPillar.stem].title}`,
    personaB: `${sajuB.input.name}님(${sajuB.dayPillar.korean} 일주): ${DAY_MASTER_PROFILES[sajuB.dayPillar.stem].title}`,
    advice: roleAdviceMap[relationType] || roleAdviceMap['부부']
  };
}
