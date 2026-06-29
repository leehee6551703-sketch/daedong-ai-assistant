export interface MarketPrice {
  type: string;
  price: string;
  change: string;
}

export interface Market {
  id: string;
  region: string;
  name: string;
  address: string;
  phone: string;
  marketDays: number[];
  time: string;
  note: string;
  prices: MarketPrice[];
}

const generateMockPrices = (): MarketPrice[] => {
  const steerPrice = 17000 + Math.floor(Math.random() * 2000);
  const cowPrice = 14000 + Math.floor(Math.random() * 2000);
  const calfPrice = 320 + Math.floor(Math.random() * 60);
  const femaleCalfPrice = 200 + Math.floor(Math.random() * 50);

  return [
    {
      type: "거세우 1+",
      price: `${steerPrice.toLocaleString()}원/kg`,
      change:
        Math.random() > 0.5
          ? `+${Math.floor(Math.random() * 200)}원`
          : `-${Math.floor(Math.random() * 200)}원`,
    },
    {
      type: "암소 1+",
      price: `${cowPrice.toLocaleString()}원/kg`,
      change:
        Math.random() > 0.5
          ? `+${Math.floor(Math.random() * 200)}원`
          : `-${Math.floor(Math.random() * 200)}원`,
    },
    {
      type: "수송아지",
      price: `${calfPrice}만원/두`,
      change:
        Math.random() > 0.5
          ? `+${Math.floor(Math.random() * 30)}만원`
          : `-${Math.floor(Math.random() * 30)}만원`,
    },
    {
      type: "암송아지",
      price: `${femaleCalfPrice}만원/두`,
      change:
        Math.random() > 0.5
          ? `+${Math.floor(Math.random() * 30)}만원`
          : `-${Math.floor(Math.random() * 30)}만원`,
    },
  ];
};

const regionsData = [
  {
    region: "경기",
    prefixes: [
      "양평",
      "안성",
      "여주",
      "이천",
      "포천",
      "가평",
      "용인",
      "평택",
      "화성",
      "남양주",
    ],
  },
  {
    region: "강원",
    prefixes: [
      "횡성",
      "홍천",
      "원주",
      "춘천",
      "철원",
      "평창",
      "정선",
      "영월",
      "양양",
      "인제",
    ],
  },
  {
    region: "충북",
    prefixes: [
      "청주",
      "충주",
      "제천",
      "보은",
      "옥천",
      "영동",
      "증평",
      "진천",
      "괴산",
      "음성",
    ],
  },
  {
    region: "충남",
    prefixes: [
      "천안",
      "공주",
      "보령",
      "아산",
      "서산",
      "논산",
      "계룡",
      "당진",
      "금산",
      "부여",
      "서천",
      "청양",
      "홍성",
      "예산",
      "태안",
    ],
  },
  {
    region: "전북",
    prefixes: [
      "전주",
      "군산",
      "익산",
      "정읍",
      "남원",
      "김제",
      "완주",
      "진안",
      "무주",
      "장수",
      "임실",
      "순창",
      "고창",
      "부안",
    ],
  },
  {
    region: "전남",
    prefixes: [
      "목포",
      "여수",
      "순천",
      "나주",
      "광양",
      "담양",
      "곡성",
      "구례",
      "고흥",
      "보성",
      "화순",
      "장흥",
      "강진",
      "해남",
      "영암",
      "무안",
      "함평",
      "영광",
      "장성",
      "완도",
    ],
  },
  {
    region: "경북",
    prefixes: [
      "포항",
      "경주",
      "김천",
      "안동",
      "구미",
      "영주",
      "영천",
      "상주",
      "문경",
      "경산",
      "군위",
      "의성",
      "청송",
      "영양",
      "영덕",
      "청도",
      "고령",
      "성주",
      "칠곡",
      "예천",
      "봉화",
      "울진",
    ],
  },
  {
    region: "경남",
    prefixes: [
      "창원",
      "진주",
      "통영",
      "사천",
      "김해",
      "밀양",
      "거제",
      "양산",
      "의령",
      "함안",
      "창녕",
      "고성",
      "남해",
      "하동",
      "산청",
      "함양",
      "거창",
      "합천",
    ],
  },
  { region: "제주", prefixes: ["제주", "서귀포"] },
];

export const mockMarkets: Market[] = [];

regionsData.forEach((regionData) => {
  regionData.prefixes.forEach((prefix, index) => {
    const baseDay = index % 10 === 0 ? 1 : index % 10;
    const marketDays = [baseDay, baseDay + 10, baseDay + 20].filter(
      (d) => d <= 31,
    );

    let phonePrefix = "02";
    switch (regionData.region) {
      case "경기":
        phonePrefix = "031";
        break;
      case "강원":
        phonePrefix = "033";
        break;
      case "충북":
        phonePrefix = "043";
        break;
      case "충남":
        phonePrefix = "041";
        break;
      case "전북":
        phonePrefix = "063";
        break;
      case "전남":
        phonePrefix = "061";
        break;
      case "경북":
        phonePrefix = "054";
        break;
      case "경남":
        phonePrefix = "055";
        break;
      case "제주":
        phonePrefix = "064";
        break;
    }

    const randomPhone = `${phonePrefix}-${Math.floor(Math.random() * 800 + 200)
      .toString()
      .padStart(3, "0")}-${Math.floor(Math.random() * 9000 + 1000)
      .toString()
      .padStart(4, "0")}`;

    mockMarkets.push({
      id: `${regionData.region}_${prefix}`,
      region: regionData.region,
      name: `${prefix}축협 우시장`,
      address: `${regionData.region} ${prefix}시/군 상세주소`,
      phone: randomPhone,
      marketDays,
      time: "오전 06:00 ~ 11:00",
      note: ["송아지 경매", "비육우 번식우", "큰소 특화", "혼합 경매"][
        index % 4
      ],
      prices: generateMockPrices(),
    });
  });
});

// Override specific requested data
const uiseongIndex = mockMarkets.findIndex((m) => m.id === "경북_의성");
if (uiseongIndex !== -1) {
  mockMarkets[uiseongIndex].name = "경북 의성 우시장";
  mockMarkets[uiseongIndex].address = "경상북도 의성군 금성면 탑리길 20";
  mockMarkets[uiseongIndex].phone = "054-832-2615";
}

const changnyeongIndex = mockMarkets.findIndex((m) => m.id === "경남_창녕");
if (changnyeongIndex !== -1) {
  mockMarkets[changnyeongIndex].name = "창녕축협 우시장";
  mockMarkets[changnyeongIndex].address = "경상남도 창녕군 창녕읍";
  mockMarkets[changnyeongIndex].phone = "055-532-1000";
}

const hapcheonIndex = mockMarkets.findIndex((m) => m.id === "경남_합천");
if (hapcheonIndex !== -1) {
  mockMarkets[hapcheonIndex].name = "합천축협 우시장";
  mockMarkets[hapcheonIndex].address = "경상남도 합천군 율곡면 영전리";
  mockMarkets[hapcheonIndex].phone = "055-931-1004";
}

const jinjuIndex = mockMarkets.findIndex((m) => m.id === "경남_진주");
if (jinjuIndex !== -1) {
  mockMarkets[jinjuIndex].name = "진주축협 우시장";
  mockMarkets[jinjuIndex].address = "경상남도 진주시 진성면";
  mockMarkets[jinjuIndex].phone = "055-752-1234";
}
