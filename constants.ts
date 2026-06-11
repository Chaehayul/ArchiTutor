import { Question, TodoItem, ChartData, WeeklyData } from './types';

export const QUESTIONS: Question[] = [
  {
    id: 1,
    year: 2023,
    subject: '계획',
    difficulty: '중',
    title: '주차장법 시행규칙상 주차구획 너비',
    options: ['2.3m 이상', '2.5m 이상', '2.6m 이상', '2.0m 이상'],
    correctAnswer: 1, // 2.5m 이상
    explanation: '2019년 개정된 주차장법 시행규칙에 따라 일반형 주차구획의 최소 너비는 2.5m 이상(확장형 2.6m)으로 확대되었습니다.'
  },
  {
    id: 2,
    year: 2022,
    subject: '구조',
    difficulty: '상',
    title: '철근콘크리트 휨 부재의 최소 철근비',
    options: ['0.0012', '0.0020', '0.0033', '1.4/fy'],
    correctAnswer: 3,
    explanation: '휨 부재의 최소 철근비는 0.25*sqrt(fck)/fy 와 1.4/fy 중 큰 값을 사용합니다.'
  },
  {
    id: 3,
    year: 2023,
    subject: '환경',
    difficulty: '하',
    title: '패시브 하우스의 필수 요소가 아닌 것은?',
    options: ['고단열', '고기밀', '열교환 환기장치', '태양광 발전 패널'],
    correctAnswer: 3,
    explanation: '태양광 발전 패널은 액티브 요소입니다. 패시브 하우스는 에너지 요구량을 최소화하는 건축적 기법(단열, 기밀 등)에 집중합니다.'
  },
  {
    id: 4,
    year: 2021,
    subject: '법규',
    difficulty: '중',
    title: '건축물의 피난계단 설치 기준',
    options: ['유효너비 0.9m 이상', '계단실 내화구조', '직통계단', '모두 정답'],
    correctAnswer: 3,
    explanation: '피난계단은 내화구조여야 하며, 유효너비 및 직통계단 요건을 모두 충족해야 합니다.'
  }
];

// Mock Exam Data (15 Questions) - Strictly following the requested structure
export const MOCK_EXAM_QUESTIONS: Question[] = [
  // --- 1. 건축계획 (5문항) ---
  // 면적 산정 (2문항)
  {
    id: 101,
    year: 2024,
    subject: '계획',
    difficulty: '상',
    title: '[계획-면적산정] 건축면적 산정 시 처마의 돌출 길이에 따른 공제 기준이 틀린 것은?',
    options: ['한옥: 2m 이하', '전통사찰: 4m 이하', '축사: 3m 이하', '전기자동차 충전시설: 1m 이하'],
    correctAnswer: 3,
    explanation: '전기자동차 충전시설을 설치하기 위한 처마 등의 경우 2m까지 건축면적 산정에서 제외됩니다 (건축법 시행령 제119조).'
  },
  {
    id: 102,
    year: 2024,
    subject: '계획',
    difficulty: '중',
    title: '[계획-면적산정] 용적률 산정용 연면적에서 제외되지 않는 것은?',
    options: ['지하층의 면적', '지상층의 주차용 면적', '피난안전구역의 면적', '1층 로비 및 홀 면적'],
    correctAnswer: 3,
    explanation: '용적률 산정 시 지하층, 지상층 주차장, 피난안전구역, 대피공간은 제외되지만, 일반적인 로비나 홀은 연면적에 포함됩니다.'
  },
  // 동선/대지 분석 (2문항)
  {
    id: 103,
    year: 2024,
    subject: '계획',
    difficulty: '중',
    title: '[계획-대지분석] 경사지 대지 활용 계획으로 가장 적절하지 않은 것은?',
    options: ['성토와 절토를 최소화하여 자연 지형을 보존한다.', '경사면을 이용하여 지하층의 채광 및 환기를 유도한다.', '남북으로 긴 대지에서 건물을 동서로 배치하여 일조를 차단한다.', '스킵플로어(Skip Floor) 형식을 도입하여 경사에 순응한다.'],
    correctAnswer: 2,
    explanation: '남북으로 긴 대지 등에서 일조를 최대한 확보하기 위해서는 건물의 배치와 향을 신중히 고려해야 하며, 무조건 일조를 차단하는 배치는 부적절합니다.'
  },
  {
    id: 104,
    year: 2024,
    subject: '계획',
    difficulty: '하',
    title: '[계획-동선] 병원 건축의 동선 계획 원칙으로 틀린 것은?',
    options: ['환자 동선과 의료진 동선은 분리한다.', '외래 진료부는 접근성이 좋은 저층부에 배치한다.', '수술실은 통과 교통이 많은 곳에 배치한다.', '물품 공급 동선과 폐기물 처리 동선은 교차하지 않도록 한다.'],
    correctAnswer: 2,
    explanation: '수술실은 감염 방지와 집중력을 위해 통과 동선이 없고 외부와 격리된 막다른 곳(Cul-de-sac)에 배치해야 합니다.'
  },
  // 법규 기초 (1문항)
  {
    id: 105,
    year: 2024,
    subject: '계획',
    difficulty: '중',
    title: '[계획-법규기초] 주거지역의 일조확보를 위한 높이제한 기준선은?',
    options: ['정남방향 인접대지경계선', '정북방향 인접대지경계선', '도로중심선', '대지중심선'],
    correctAnswer: 1,
    explanation: '전용주거지역과 일반주거지역 안에서 건축하는 건축물은 일조 등의 확보를 위해 정북방향의 인접 대지 경계선으로부터 일정 거리를 띄워야 합니다.'
  },

  // --- 2. 건축설계 개념형 (5문항) ---
  // 배치 개념 선택 (1)
  {
    id: 201,
    year: 2024,
    subject: '계획',
    difficulty: '상',
    title: "[설계-배치] 도시 맥락(Context)을 고려한 배치 개념으로 '투과성(Permeability)'을 가장 잘 설명한 것은?",
    options: ['건물을 높게 지어 랜드마크화 한다.', '대지 내 보행 동선을 막아 보안을 강화한다.', '건물 저층부를 개방하여 시각적, 물리적 연결을 유도한다.', '외벽을 불투명 재료로 마감하여 프라이버시를 높인다.'],
    correctAnswer: 2,
    explanation: '투과성(Permeability)은 도시 공간에서 시선과 동선이 자연스럽게 흐르도록 하여 공공성과 개방감을 높이는 개념입니다.'
  },
  // 층별 프로그램 구성 (1)
  {
    id: 202,
    year: 2024,
    subject: '계획',
    difficulty: '중',
    title: '[설계-프로그램] 도서관의 층별 프로그램 조닝 시 가장 바람직하지 않은 배치는?',
    options: ['1층: 어린이 열람실, 안내데스크', '2층: 정기간행물실, 멀티미디어실', '최상층: 보존서고 및 기계실', '기준층: 일반열람실'],
    correctAnswer: 2,
    explanation: '보존서고는 하중이 크고 직사광선을 피해야 하므로 주로 지하층이나 저층부 북측에 배치합니다. 기계실 또한 소음/진동 및 하중 고려 시 최상층보다는 지하가 일반적입니다(단, 시스템에 따라 다름).'
  },
  // 법규 적용 (1)
  {
    id: 203,
    year: 2024,
    subject: '법규',
    difficulty: '상',
    title: '[설계-법규적용] 2개의 도로(너비 10m, 6m)에 접한 대지에서 가로구역별 높이 제한 적용 시 도로는?',
    options: ['좁은 도로(6m)를 기준으로 한다.', '넓은 도로(10m)를 기준으로 한다.', '두 도로 너비의 평균을 기준으로 한다.', '가중평균한 너비를 기준으로 한다.'],
    correctAnswer: 1,
    explanation: '대지가 2 이상의 도로에 접하는 경우, 가장 넓은 도로의 너비를 기준으로 가로구역별 높이 제한 등을 적용하는 것이 일반적 원칙입니다.'
  },
  // 공간 관계 판단 (1)
  {
    id: 204,
    year: 2024,
    subject: '계획',
    difficulty: '중',
    title: '[설계-공간관계] 다음 중 공간의 위계(Hierarchy)를 형성하는 수법이 아닌 것은?',
    options: ['크기에 의한 강조', '형태의 독특함', '중심축에 의한 배치', '균질한 그리드 패턴의 반복'],
    correctAnswer: 3,
    explanation: '균질한 그리드 패턴의 단순 반복은 공간의 위계나 중심성을 약화시키고 균질한 공간을 만듭니다. 위계는 차이와 강조를 통해 형성됩니다.'
  },
  // 도면 오류 찾기 (1)
  {
    id: 205,
    year: 2024,
    subject: '구조',
    difficulty: '상',
    title: "[설계-도면오류] 평면도에서 계단의 'UP' 방향 화살표와 램프의 화살표 표기법 설명 중 틀린 것은?",
    options: ['계단은 올라가는 방향으로 화살표를 그린다.', '램프는 내려가는 방향으로 화살표를 그린다.', '화살표 끝에 층수를 표기하기도 한다.', '단면 절단선은 1층 평면도에서는 보이지 않게 처리한다.'],
    correctAnswer: 1,
    explanation: '건축 제도 통칙상 램프(경사로) 또한 일반적으로 올라가는 방향(진행 방향)으로 화살표를 표기하거나, 낮은 곳에서 높은 곳으로 향하게 그리며 시작점과 끝점에 레벨을 명기합니다.'
  },

  // --- 3. 건축시공 (5문항) ---
  // 시공 핵심 이론 (2문항)
  {
    id: 301,
    year: 2024,
    subject: '시공',
    difficulty: '중',
    title: '[시공-이론] 콘크리트 타설 시 재료분리를 방지하기 위한 대책으로 틀린 것은?',
    options: ['물-결합재비를 낮춘다.', '타설 높이를 최대한 높게 하여 자유낙하 시킨다.', '적절한 진동 다짐을 실시한다.', '골재의 입도를 적절히 조절한다.'],
    correctAnswer: 1,
    explanation: '콘크리트 타설 시 자유낙하 높이가 높을수록 재료분리가 발생하기 쉽습니다. 일반적으로 타설 높이는 1.5m 이하로 유지해야 합니다.'
  },
  {
    id: 302,
    year: 2024,
    subject: '시공',
    difficulty: '중',
    title: '[시공-이론] 철근의 이음 방법 중 기계적 이음에 해당하지 않는 것은?',
    options: ['나사 이음', '슬리브 압착 이음', '겹침 이음', '커플러 이음'],
    correctAnswer: 2,
    explanation: '겹침 이음은 철근을 일정 길이만큼 겹쳐서 결속선으로 묶거나 용접하는 방식으로, 별도의 연결 부품을 사용하는 기계적 이음과는 구별됩니다.'
  },
  // 공정관리(CPM) (1문항)
  {
    id: 303,
    year: 2024,
    subject: '시공',
    difficulty: '상',
    title: '[시공-CPM] 공기단축 기법(MCX)에서 비용구배(Cost Slope)가 의미하는 것은?',
    options: ['전체 공사비의 증가율', '하루 공기를 단축하는 데 드는 추가 비용', '정상 공기 대비 급속 공기의 비율', '자원 투입량의 변화량'],
    correctAnswer: 1,
    explanation: '비용구배(Cost Slope)는 작업을 1일 단축할 때 증가하는 직접비의 비용을 의미하며, 이를 기준으로 가장 경제적인 단축 대상을 선정합니다.'
  },
  // 구조/재료 (1문항)
  {
    id: 304,
    year: 2024,
    subject: '시공',
    difficulty: '하',
    title: '[시공-구조재료] 목재의 함수율 변동에 따른 변형이 가장 적은 방향은?',
    options: ['접선 방향 (나이테 접선)', '방사 방향 (수심 방향)', '섬유 방향 (길이 방향)', '모든 방향이 동일하다.'],
    correctAnswer: 2,
    explanation: '목재는 섬유 방향(길이 방향)의 수축/팽창률이 가장 작고(약 0.1~0.3%), 접선 방향의 변형이 가장 큽니다.'
  },
  // 디테일 이미지 문제 (1문항) - 텍스트 묘사 대체
  {
    id: 305,
    year: 2024,
    subject: '시공',
    difficulty: '상',
    title: '[시공-디테일] 벽돌벽 공간쌓기 상세에서 "긴결철물(Wall Tie)"의 주된 설치 목적은?',
    options: ['단열 성능 향상', '내벽과 외벽의 일체화 및 구조적 안정', '습기 배출 유도', '줄눈의 백화 방지'],
    correctAnswer: 1,
    explanation: '공간쌓기에서 긴결철물은 안쪽 벽과 바깥쪽 벽을 연결하여 일체화함으로써 횡력 등에 저항하고 구조적 안정을 확보하기 위해 설치합니다.'
  }
];

export const INITIAL_TODOS: TodoItem[] = [
  {
    id: 1,
    type: 'CONCEPT',
    title: '구조 역학 기초',
    subtitle: 'Concept',
    time: 45,
    completed: false
  },
  {
    id: 2,
    type: 'PRACTICE',
    title: '2022 기출 (구조)',
    subtitle: 'Practice',
    time: 60,
    completed: false
  },
  {
    id: 3,
    type: 'REVIEW',
    title: '복습: 하중 계산',
    subtitle: 'Review',
    time: 30,
    completed: false
  }
];

export const RADAR_DATA: ChartData[] = [
  { subject: '계획', score: 80, fullMark: 100 },
  { subject: '구조', score: 45, fullMark: 100 },
  { subject: '시공', score: 65, fullMark: 100 },
  { subject: '법규', score: 70, fullMark: 100 },
  { subject: '환경', score: 60, fullMark: 100 },
  { subject: '윤리', score: 90, fullMark: 100 },
];

export const WEEKLY_DATA: WeeklyData[] = [
  { day: '월', hours: 2.5 },
  { day: '화', hours: 3.0 },
  { day: '수', hours: 1.5 },
  { day: '목', hours: 4.0 },
  { day: '금', hours: 2.0 },
  { day: '토', hours: 5.5 },
  { day: '일', hours: 4.5 },
];