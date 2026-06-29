import { useState, useMemo, useEffect } from "react";
import {
  MapPin,
  Calendar as CalendarIcon,
  TrendingUp,
  Search,
  Info,
  Phone,
  Navigation,
  Bell,
  ChevronRight,
  X,
  ChevronLeft,
  ChevronRight as RightIcon,
  CheckCircle2,
  TrendingDown,
  Activity,
  Star,
} from "lucide-react";
import { cn } from "../lib/utils";
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  addMonths,
  subMonths,
  getDay,
  isSameMonth,
} from "date-fns";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend,
  LineChart,
  Line,
} from "recharts";
import { useSettings } from "../context/SettingsContext";

type TabType = "map" | "calendar" | "prices";

// Mock Data
const DUMMY_MARKETS = [
  {
    id: "gyeongbuk_yeongcheon",
    region: "경북",
    name: "영천축협 우시장",
    location: { x: 75, y: 65 },
    status: "today",
    marketDays: [5, 12, 19, 26],
    address: "경상북도 영천시 금호읍",
    phone: "054-331-5000",
    prices: { maleCalf: 345, femaleCalf: 210, steer: 18200, cow: 16500 },
    priceChanges: { maleCalf: 5, femaleCalf: -3, steer: 100, cow: 50 },
    trendData: [
      { name: "5/1", price: 17500 },
      { name: "5/10", price: 17800 },
      { name: "5/20", price: 18100 },
      { name: "오늘", price: 18200 },
    ],
  },
  {
    id: "gyeongbuk_andong",
    region: "경북",
    name: "안동축협 우시장",
    location: { x: 72, y: 55 },
    status: "other",
    marketDays: [2, 12, 22],
    address: "경상북도 안동시",
    phone: "054-850-0000",
    prices: { maleCalf: 340, femaleCalf: 205, steer: 18000, cow: 16200 },
    priceChanges: { maleCalf: 12, femaleCalf: 5, steer: -50, cow: -20 },
    trendData: [
      { name: "5/1", price: 17800 },
      { name: "5/10", price: 18000 },
      { name: "5/20", price: 18300 },
      { name: "오늘", price: 18000 },
    ],
  },
  {
    id: "gyeongbuk_uiseong",
    region: "경북",
    name: "의성축협 우시장",
    location: { x: 70, y: 60 },
    status: "soon",
    marketDays: [1, 11, 21],
    address: "경상북도 의성군",
    phone: "054-830-0000",
    prices: { maleCalf: 355, femaleCalf: 215, steer: 18500, cow: 16800 },
    priceChanges: { maleCalf: -10, femaleCalf: -8, steer: 200, cow: 100 },
    trendData: [
      { name: "5/1", price: 17500 },
      { name: "5/10", price: 17800 },
      { name: "5/20", price: 18100 },
      { name: "오늘", price: 18500 },
    ],
  },
  {
    id: "gyeongnam_changnyeong",
    region: "경남",
    name: "창녕축협 우시장",
    location: { x: 70, y: 80 },
    status: "soon",
    marketDays: [4, 11, 18, 25],
    address: "경상남도 창녕군 창녕읍",
    phone: "055-532-1000",
    prices: { maleCalf: 350, femaleCalf: 220, steer: 18500, cow: 17000 },
    priceChanges: { maleCalf: 15, femaleCalf: 10, steer: -100, cow: 80 },
    trendData: [
      { name: "5/1", price: 17800 },
      { name: "5/10", price: 18000 },
      { name: "5/20", price: 18300 },
      { name: "오늘", price: 18500 },
    ],
  },
  {
    id: "gyeonggi_anseong",
    region: "경기",
    name: "안성축협 우시장",
    location: { x: 45, y: 35 },
    status: "other",
    marketDays: [2, 9, 16, 23],
    address: "경기도 안성시 보개면",
    phone: "031-670-0000",
    prices: { maleCalf: 360, femaleCalf: 230, steer: 19100, cow: 17500 },
    priceChanges: { maleCalf: 2, femaleCalf: 1, steer: 50, cow: -10 },
    trendData: [
      { name: "5/1", price: 18000 },
      { name: "5/10", price: 18500 },
      { name: "5/20", price: 18900 },
      { name: "오늘", price: 19100 },
    ],
  },
  {
    id: "jeonnam_naju",
    region: "전남",
    name: "나주축협 우시장",
    location: { x: 30, y: 85 },
    status: "other",
    marketDays: [7, 14, 21, 28],
    address: "전라남도 나주시 영산포",
    phone: "061-330-0000",
    prices: { maleCalf: 340, femaleCalf: 200, steer: 18400, cow: 16400 },
    priceChanges: { maleCalf: -5, femaleCalf: -2, steer: -150, cow: -50 },
    trendData: [
      { name: "5/1", price: 17400 },
      { name: "5/10", price: 17500 },
      { name: "5/20", price: 18000 },
      { name: "오늘", price: 18400 },
    ],
  },
  {
    id: "jeonbuk_jeongeup",
    region: "전북",
    name: "정읍축협 우시장",
    location: { x: 35, y: 70 },
    status: "today",
    marketDays: [6, 13, 20, 27],
    address: "전북특별자치도 정읍시",
    phone: "063-530-0000",
    prices: { maleCalf: 342, femaleCalf: 205, steer: 18300, cow: 16700 },
    priceChanges: { maleCalf: 8, femaleCalf: 4, steer: 80, cow: 30 },
    trendData: [
      { name: "5/1", price: 17300 },
      { name: "5/10", price: 17600 },
      { name: "5/20", price: 18100 },
      { name: "오늘", price: 18300 },
    ],
  },
  {
    id: "chungnam_hongseong",
    region: "충남",
    name: "홍성축협 우시장",
    location: { x: 25, y: 50 },
    status: "soon",
    marketDays: [3, 8, 13, 18, 23, 28],
    address: "충청남도 홍성군",
    phone: "041-630-0000",
    prices: { maleCalf: 348, femaleCalf: 212, steer: 18600, cow: 16900 },
    priceChanges: { maleCalf: 18, femaleCalf: 12, steer: 300, cow: 150 },
    trendData: [
      { name: "5/1", price: 17900 },
      { name: "5/10", price: 18200 },
      { name: "5/20", price: 18400 },
      { name: "오늘", price: 18600 },
    ],
  },
];

const REGIONS = [
  "전체",
  "경북",
  "경남",
  "전북",
  "전남",
  "경기",
  "충북",
  "충남",
  "강원",
  "제주",
];

const mockPriceTrendCalf = [
  { name: "1주차", male: 335, female: 195 },
  { name: "2주차", male: 340, female: 200 },
  { name: "3주차", male: 342, female: 205 },
  { name: "이번주", male: 350, female: 215 },
];

const mockPriceTrendBeef = [
  { name: "1주차", steer: 17800, cow: 15400, bull: 14500 },
  { name: "2주차", steer: 18000, cow: 15450, bull: 14600 },
  { name: "3주차", steer: 18150, cow: 15500, bull: 14650 },
  { name: "이번주", steer: 18400, cow: 15600, bull: 14800 },
];

export function NationalMarket() {
  const { largeText } = useSettings();
  const [tab, setTab] = useState<TabType>("map");
  const [markets, setMarkets] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedRegion, setSelectedRegion] = useState<string>("전체");

  const [selectedMarket, setSelectedMarket] = useState<any>(null);
  const [showDetail, setShowDetail] = useState(false);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [showAlertModal, setShowAlertModal] = useState(false);

  // Calendar state
  const [currentDate, setCurrentDate] = useState(new Date(2026, 5, 1)); // 6월
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  // Load cached mock data
  useEffect(() => {
    const loadFirebaseCache = async () => {
      setIsLoading(true);
      await new Promise((resolve) => setTimeout(resolve, 100)); // 0.1s render simulation for 1,000 cows engine
      setMarkets(DUMMY_MARKETS);
      setIsLoading(false);
    };
    loadFirebaseCache();
  }, []);

  // Helpers
  const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(monthStart);
  const startDate = monthStart;
  const days = eachDayOfInterval({ start: startDate, end: monthEnd });
  const startDayOfWeek = getDay(monthStart);

  const toggleFavorite = (marketId: string, marketName: string) => {
    if (favorites.includes(marketId)) {
      setFavorites(favorites.filter((id) => id !== marketId));
    } else {
      setFavorites([...favorites, marketId]);
      setShowAlertModal(true);
      // Just a mock, we can set timeout or just show alert modal
    }
  };

  const getMarketsForDate = (date: Date) => {
    const day = parseInt(format(date, "d"));
    return markets.filter((m) => m.marketDays.includes(day));
  };

  const selectedDateMarkets = selectedDate
    ? getMarketsForDate(selectedDate)
    : [];

  // Render Detail
  if (showDetail && selectedMarket) {
    return (
      <div className="flex flex-col gap-4 p-4 !pb-[120px] max-w-2xl mx-auto w-full animate-in fade-in slide-in-from-bottom-4">
        <button
          onClick={() => setShowDetail(false)}
          className="flex items-center gap-1 text-gray-500 dark:text-gray-400 font-bold mb-2 w-max px-3 py-1.5 bg-gray-100 dark:bg-slate-700 rounded-xl hover:bg-gray-200 transition-colors"
        >
          <ChevronLeft className="w-5 h-5" /> 목록으로
        </button>

        <div className="bg-white dark:bg-slate-800 rounded-[2rem] p-6 shadow-sm border border-gray-100 dark:border-slate-700">
          <div className="flex justify-between items-start mb-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <h2 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">
                  {selectedMarket.name}
                </h2>
                {favorites.includes(selectedMarket.id) && (
                  <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                )}
              </div>
              <p className="text-gray-500 dark:text-gray-400 font-medium flex items-center gap-1.5 text-sm md:text-base">
                <MapPin className="w-4 h-4" /> {selectedMarket.address}
              </p>
              <p className="text-gray-500 dark:text-gray-400 font-medium flex items-center gap-1.5 mt-1 text-sm md:text-base">
                <Phone className="w-4 h-4" /> {selectedMarket.phone}
              </p>
            </div>
            <button
              onClick={() =>
                toggleFavorite(selectedMarket.id, selectedMarket.name)
              }
              className={cn(
                "p-3 rounded-full transition-colors",
                favorites.includes(selectedMarket.id)
                  ? "bg-yellow-50 text-yellow-600 dark:bg-yellow-500/20 dark:text-yellow-400"
                  : "bg-gray-100 dark:bg-slate-700 text-gray-400 dark:bg-slate-700 dark:text-gray-500 dark:text-gray-400",
              )}
            >
              <Bell
                className={cn(
                  "w-6 h-6",
                  favorites.includes(selectedMarket.id)
                    ? "fill-yellow-500/20"
                    : "",
                )}
              />
            </button>
          </div>

          <div className="bg-slate-50 dark:bg-slate-900 rounded-2xl p-5 mb-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-gray-800 dark:text-gray-200 flex items-center gap-2">
                <CalendarIcon className="w-5 h-5 text-main-deep dark:text-[#4ADE80]" />{" "}
                장날 정보
              </h3>
              <span className="text-sm font-bold text-gray-500 dark:text-gray-400">
                {selectedMarket.marketDays
                  .map((d: number) => `매월 ${d}일`)
                  .join(", ")}
              </span>
            </div>

            <div className="grid grid-cols-7 gap-1.5">
              {Array.from({ length: 31 }, (_, i) => i + 1).map((day) => {
                const isMarketDay = selectedMarket.marketDays.includes(day);
                return (
                  <div
                    key={day}
                    className={cn(
                      "aspect-square flex items-center justify-center rounded-lg text-[13px] font-bold transition-colors",
                      isMarketDay
                        ? "bg-main-deep text-white shadow-sm ring-2 ring-main-deep/20"
                        : "bg-white dark:bg-slate-800 text-gray-400 dark:text-gray-500 border border-t border-gray-100 dark:border-slate-700",
                    )}
                  >
                    {day}
                  </div>
                );
              })}
            </div>
          </div>

          <a
            href={`tel:${selectedMarket.phone}`}
            className="flex w-full bg-blue-600 text-white py-4 rounded-xl font-black shadow-md flex justify-center items-center gap-2 hover:bg-blue-700 transition-colors mb-6 text-[15px] sm:text-base"
          >
            <Phone className="w-5 h-5" /> 우시장 담당자 전화 연결
          </a>

          <h3 className="font-bold text-gray-800 dark:text-gray-200 mb-4 text-[15px]">
            [경락 가격]
          </h3>
          <div className="grid grid-cols-2 gap-3 mb-8">
            <div className="bg-red-50 dark:bg-[#FFEBEE] p-4 rounded-2xl flex flex-col items-center">
              <div className="text-[13px] font-bold text-red-700 dark:text-[#212121] mb-1">
                거세우 1+/kg
              </div>
              <div className="text-xl font-black text-red-900 dark:text-[#212121] flex items-center gap-1">
                {(selectedMarket.prices.steer / 10000).toFixed(1)}만
              </div>
              {selectedMarket.priceChanges.steer > 0 ? (
                <div className="mt-1.5 font-black text-red-600 dark:text-[#212121] text-sm flex items-center bg-red-100 dark:bg-[#FFF3E0] px-2 py-0.5 rounded-md gap-1">
                  <span>▲</span>
                  <span>{selectedMarket.priceChanges.steer}원</span>
                </div>
              ) : selectedMarket.priceChanges.steer < 0 ? (
                <div className="mt-1.5 font-black text-blue-600 dark:text-[#212121] text-sm flex items-center bg-blue-100 dark:bg-[#FFF3E0] px-2 py-0.5 rounded-md gap-1">
                  <span>▼</span>
                  <span>{Math.abs(selectedMarket.priceChanges.steer)}원</span>
                </div>
              ) : (
                <div className="mt-1.5 font-bold text-gray-400 dark:text-[#212121]/60 text-[13px] flex items-center">
                  — 변동없음
                </div>
              )}
            </div>
            <div className="bg-orange-50 dark:bg-[#FFF3E0] p-4 rounded-2xl flex flex-col items-center">
              <div className="text-[13px] font-bold text-orange-700 dark:text-[#212121] mb-1">
                암소 1+/kg
              </div>
              <div className="text-xl font-black text-orange-900 dark:text-[#212121] flex items-center gap-1">
                {(selectedMarket.prices.cow / 10000).toFixed(1)}만
              </div>
              {selectedMarket.priceChanges.cow > 0 ? (
                <div className="mt-1.5 font-black text-red-600 dark:text-[#212121] text-sm flex items-center bg-red-100 dark:bg-[#FFEBEE] px-2 py-0.5 rounded-md gap-1">
                  <span>▲</span>
                  <span>{selectedMarket.priceChanges.cow}원</span>
                </div>
              ) : selectedMarket.priceChanges.cow < 0 ? (
                <div className="mt-1.5 font-black text-blue-600 dark:text-[#212121] text-sm flex items-center bg-blue-100 dark:bg-[#E3F2FD] px-2 py-0.5 rounded-md gap-1">
                  <span>▼</span>
                  <span>{Math.abs(selectedMarket.priceChanges.cow)}원</span>
                </div>
              ) : (
                <div className="mt-1.5 font-bold text-gray-400 dark:text-[#212121]/60 text-[13px] flex items-center">
                  — 변동없음
                </div>
              )}
            </div>
            <div className="bg-blue-50 dark:bg-[#E3F2FD] p-4 rounded-2xl flex flex-col items-center">
              <div className="text-[13px] font-bold text-blue-700 dark:text-[#212121] mb-1">
                수송아지
              </div>
              <div className="text-xl font-black text-blue-900 dark:text-[#212121] flex items-center gap-1">
                {selectedMarket.prices.maleCalf}만
              </div>
              {selectedMarket.priceChanges.maleCalf > 0 ? (
                <div className="mt-1.5 font-black text-red-600 dark:text-[#212121] text-sm flex items-center bg-red-100 dark:bg-[#FFEBEE] px-2 py-0.5 rounded-md gap-1">
                  <span>▲</span>
                  <span>{selectedMarket.priceChanges.maleCalf}만</span>
                </div>
              ) : selectedMarket.priceChanges.maleCalf < 0 ? (
                <div className="mt-1.5 font-black text-blue-600 dark:text-[#212121] text-sm flex items-center bg-blue-100 dark:bg-[#E3F2FD] px-2 py-0.5 rounded-md gap-1">
                  <span>▼</span>
                  <span>
                    {Math.abs(selectedMarket.priceChanges.maleCalf)}만
                  </span>
                </div>
              ) : (
                <div className="mt-1.5 font-bold text-gray-400 dark:text-[#212121]/60 text-[13px] flex items-center">
                  — 변동없음
                </div>
              )}
            </div>
            <div className="bg-pink-50 dark:bg-[#FCE4EC] p-4 rounded-2xl flex flex-col items-center">
              <div className="text-[13px] font-bold text-pink-700 dark:text-[#212121] mb-1">
                암송아지
              </div>
              <div className="text-xl font-black text-pink-900 dark:text-[#212121] flex items-center gap-1">
                {selectedMarket.prices.femaleCalf}만
              </div>
              {selectedMarket.priceChanges.femaleCalf > 0 ? (
                <div className="mt-1.5 font-black text-red-600 dark:text-[#212121] text-sm flex items-center bg-red-100 dark:bg-[#FFEBEE] px-2 py-0.5 rounded-md gap-1">
                  <span>▲</span>
                  <span>{selectedMarket.priceChanges.femaleCalf}만</span>
                </div>
              ) : selectedMarket.priceChanges.femaleCalf < 0 ? (
                <div className="mt-1.5 font-black text-blue-600 dark:text-[#212121] text-sm flex items-center bg-blue-100 dark:bg-[#E3F2FD] px-2 py-0.5 rounded-md gap-1">
                  <span>▼</span>
                  <span>
                    {Math.abs(selectedMarket.priceChanges.femaleCalf)}만
                  </span>
                </div>
              ) : (
                <div className="mt-1.5 font-bold text-gray-400 dark:text-[#212121]/60 text-[13px] flex items-center">
                  — 변동없음
                </div>
              )}
            </div>
          </div>

          <h3 className="font-bold text-gray-800 dark:text-gray-200 mb-4 text-lg">
            거래 추이 (거세우 1+등급 기준)
          </h3>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={selectedMarket.trendData}>
                <defs>
                  <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#15803d" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#15803d" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#e5e7eb"
                />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: "#6b7280" }}
                  dy={10}
                />
                <YAxis
                  domain={["auto", "auto"]}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: "#6b7280" }}
                  dx={-10}
                  tickFormatter={(val) => `${val / 10000}만`}
                />
                <Tooltip
                  formatter={(value: number) => [
                    `${value.toLocaleString()}원`,
                    "평균가",
                  ]}
                  contentStyle={{
                    borderRadius: "1rem",
                    border: "none",
                    boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
                    fontWeight: "bold",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="price"
                  stroke="#15803d"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorPrice)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Floating Actions */}
        <div className="fixed bottom-6 left-0 right-0 px-4 md:px-8 max-w-2xl mx-auto flex gap-3 z-40">
          <button className="flex-1 bg-white dark:bg-slate-800 text-gray-900 dark:text-white py-4 rounded-2xl font-black shadow-lg border border-gray-100 dark:border-slate-700 flex justify-center items-center gap-2 hover:bg-gray-50 dark:bg-slate-800 transition-colors">
            <Navigation className="w-5 h-5" /> 길찾기
          </button>
          <a
            href={`tel:${selectedMarket.phone}`}
            className="flex-1 bg-main-deep text-white py-4 rounded-2xl font-black shadow-lg shadow-main-deep/30 flex justify-center items-center gap-2 hover:bg-main-deep/90 transition-colors block text-center"
          >
            <Phone className="w-5 h-5" /> 전화하기
          </a>
        </div>

        {showAlertModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/60 backdrop-blur-sm p-4 animate-in fade-in">
            <div className="bg-white dark:bg-slate-800 w-full max-w-sm rounded-[2rem] p-6 shadow-2xl animate-in zoom-in-95">
              <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-8 h-8 text-green-600 dark:text-[#4ADE80]" />
              </div>
              <h3 className="text-xl font-extrabold text-center text-gray-900 dark:text-white mb-2">
                알림 설정 완료
              </h3>
              <p className="text-center text-gray-600 dark:text-gray-300 font-medium mb-6 leading-relaxed">
                관심 우시장으로 등록되었습니다.
                <br />
                <span className="font-bold text-main-deep dark:text-[#4ADE80]">
                  장날 하루 전
                </span>
                에 알림을 보내드릴게요!
                <br />
                <br />
                <span className="text-sm bg-gray-100 dark:bg-slate-700 px-3 py-2 rounded-xl block">
                  "내일 {selectedMarket.name}이(가) 개장합니다."
                </span>
              </p>
              <button
                onClick={() => setShowAlertModal(false)}
                className="w-full bg-gray-900 dark:bg-slate-700 text-white py-4 rounded-2xl font-bold shadow-md"
              >
                확인
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900 overflow-x-hidden relative">
      <div className="p-4 md:p-8 max-w-4xl mx-auto w-full flex-1 flex flex-col">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="bg-white dark:bg-slate-800 p-2 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700">
              <div className="text-xl">🐂</div>
            </div>
            <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white tracking-tight">
              전국 우시장 현황
            </h1>
          </div>
          <p className="text-gray-500 dark:text-gray-400 font-medium text-[15px]">
            전국의 가축시장 장날과 시세 동향을 한눈에 살펴보세요.
          </p>
        </div>

        {/* Tabs */}
        <div className="bg-white dark:bg-slate-800 p-1.5 rounded-2xl flex items-center gap-1 mb-6 shadow-sm border border-gray-100 dark:border-slate-700 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setTab("map")}
            className={cn(
              "flex-1 px-4 py-3 text-[14px] font-bold rounded-xl whitespace-nowrap transition-all duration-300",
              tab === "map"
                ? "bg-main-deep text-white shadow-md"
                : "text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white",
            )}
          >
            목록/지도
          </button>
          <button
            onClick={() => setTab("calendar")}
            className={cn(
              "flex-1 px-4 py-3 text-[14px] font-bold rounded-xl whitespace-nowrap transition-all duration-300",
              tab === "calendar"
                ? "bg-main-deep text-white shadow-md"
                : "text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white",
            )}
          >
            장날 달력
          </button>
          <button
            onClick={() => setTab("prices")}
            className={cn(
              "flex-1 px-4 py-3 text-[14px] font-bold rounded-xl whitespace-nowrap transition-all duration-300",
              tab === "prices"
                ? "bg-main-deep text-white shadow-md"
                : "text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white",
            )}
          >
            시세 현황
          </button>
        </div>

        {/* Tab 1: Map/List */}
        {tab === "map" && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 w-full mb-8">
            {/* Region Chips */}
            <div className="flex gap-2 overflow-x-auto pb-3 no-scrollbar mb-4 -mx-4 px-4 md:mx-0 md:px-0">
              {REGIONS.map((r) => (
                <button
                  key={r}
                  onClick={() => setSelectedRegion(r)}
                  className={cn(
                    "px-5 py-2.5 rounded-full font-bold text-[14px] whitespace-nowrap transition-all flex border",
                    selectedRegion === r
                      ? "bg-gray-900 border-gray-900 text-white dark:bg-white dark:border-white dark:text-gray-900 shadow-sm"
                      : "bg-white border-gray-200 text-gray-600 dark:bg-slate-800 dark:border-slate-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-700",
                  )}
                >
                  {r}
                </button>
              ))}
            </div>

            {isLoading ? (
              <div className="py-20 flex flex-col items-center justify-center space-y-4">
                <div className="w-10 h-10 border-4 border-gray-200 border-t-main-deep rounded-full animate-spin"></div>
                <p className="text-gray-500 font-bold animate-pulse">
                  전국 데이터를 불러오는 중...
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {markets
                  .filter(
                    (m) =>
                      selectedRegion === "전체" || m.region === selectedRegion,
                  )
                  .map((m) => (
                    <div
                      key={m.id}
                      onClick={() => {
                        setSelectedMarket(m);
                        setShowDetail(true);
                      }}
                      className="bg-white dark:bg-slate-800 p-5 pt-8 h-auto min-h-[120px] rounded-[2rem] border border-gray-100 dark:border-slate-700 shadow-sm hover:shadow-md transition-shadow cursor-pointer flex flex-col justify-between"
                    >
                      <div className="mb-4">
                        <div className="flex items-center gap-2 mb-1.5">
                          <span className="text-[12px] font-bold bg-gray-100 text-gray-600 dark:bg-slate-700 dark:text-gray-300 px-2 py-0.5 rounded-md">
                            {m.region}
                          </span>
                          <h4 className="font-extrabold text-lg text-gray-900 dark:text-white truncate">
                            {m.name}
                          </h4>
                        </div>
                        <p className="text-[14px] font-bold text-gray-500 dark:text-gray-400">
                          이번 달 장날: {m.marketDays.join(", ")}일
                        </p>
                      </div>

                      <div className="bg-slate-50 dark:bg-slate-900 p-3 rounded-xl border border-gray-100 dark:border-slate-700">
                        <p className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-2">
                          [경락 가격]
                        </p>
                        <div className="flex flex-col gap-2">
                          <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                            <div className="flex justify-between items-center bg-white dark:bg-slate-800 p-2 rounded-lg border border-gray-100 dark:border-slate-700">
                              <span className="text-[12px] font-bold text-gray-500 dark:text-gray-400">
                                거세우 1+
                              </span>
                              <div className="flex items-center gap-1.5">
                                <span className="font-black text-[13px]">
                                  {(m.prices.steer / 10000).toFixed(1)}만
                                </span>
                                {m.priceChanges.steer > 0 ? (
                                  <span className="text-[11px] font-black text-red-600 flex items-center gap-1">
                                    <span>▲</span>
                                    <span>{m.priceChanges.steer}</span>
                                  </span>
                                ) : m.priceChanges.steer < 0 ? (
                                  <span className="text-[11px] font-black text-blue-600 flex items-center gap-1">
                                    <span>▼</span>
                                    <span>
                                      {Math.abs(m.priceChanges.steer)}
                                    </span>
                                  </span>
                                ) : null}
                              </div>
                            </div>
                            <div className="flex justify-between items-center bg-white dark:bg-slate-800 p-2 rounded-lg border border-gray-100 dark:border-slate-700">
                              <span className="text-[12px] font-bold text-gray-500 dark:text-gray-400">
                                암소 1+
                              </span>
                              <div className="flex items-center gap-1.5">
                                <span className="font-black text-[13px]">
                                  {(m.prices.cow / 10000).toFixed(1)}만
                                </span>
                                {m.priceChanges.cow > 0 ? (
                                  <span className="text-[11px] font-black text-red-600 flex items-center gap-1">
                                    <span>▲</span>
                                    <span>{m.priceChanges.cow}</span>
                                  </span>
                                ) : m.priceChanges.cow < 0 ? (
                                  <span className="text-[11px] font-black text-blue-600 flex items-center gap-1">
                                    <span>▼</span>
                                    <span>{Math.abs(m.priceChanges.cow)}</span>
                                  </span>
                                ) : null}
                              </div>
                            </div>
                            <div className="flex justify-between items-center bg-white dark:bg-slate-800 p-2 rounded-lg border border-gray-100 dark:border-slate-700">
                              <span className="text-[12px] font-bold text-gray-500 dark:text-gray-400">
                                수송아지
                              </span>
                              <div className="flex items-center gap-1.5">
                                <span className="font-black text-[13px]">
                                  {m.prices.maleCalf}만
                                </span>
                                {m.priceChanges.maleCalf > 0 ? (
                                  <span className="text-[11px] font-black text-red-600 flex items-center gap-1">
                                    <span>▲</span>
                                    <span>{m.priceChanges.maleCalf}</span>
                                  </span>
                                ) : m.priceChanges.maleCalf < 0 ? (
                                  <span className="text-[11px] font-black text-blue-600 flex items-center gap-1">
                                    <span>▼</span>
                                    <span>
                                      {Math.abs(m.priceChanges.maleCalf)}
                                    </span>
                                  </span>
                                ) : null}
                              </div>
                            </div>
                            <div className="flex justify-between items-center bg-white dark:bg-slate-800 p-2 rounded-lg border border-gray-100 dark:border-slate-700">
                              <span className="text-[12px] font-bold text-gray-500 dark:text-gray-400">
                                암송아지
                              </span>
                              <div className="flex items-center gap-1.5">
                                <span className="font-black text-[13px]">
                                  {m.prices.femaleCalf}만
                                </span>
                                {m.priceChanges.femaleCalf > 0 ? (
                                  <span className="text-[11px] font-black text-red-600 flex items-center gap-1">
                                    <span>▲</span>
                                    <span>{m.priceChanges.femaleCalf}</span>
                                  </span>
                                ) : m.priceChanges.femaleCalf < 0 ? (
                                  <span className="text-[11px] font-black text-blue-600 flex items-center gap-1">
                                    <span>▼</span>
                                    <span>
                                      {Math.abs(m.priceChanges.femaleCalf)}
                                    </span>
                                  </span>
                                ) : null}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Calendar */}
        {tab === "calendar" && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 flex justify-center w-full">
            <div className="w-full max-w-md">
              <div className="bg-white dark:bg-slate-800 rounded-[2rem] p-6 shadow-sm border border-gray-100 dark:border-slate-700 mb-6">
                <div className="flex items-center justify-between mb-6">
                  <button
                    onClick={prevMonth}
                    className="p-2 hover:bg-gray-100 dark:bg-slate-700 dark:hover:bg-slate-700 rounded-full"
                  >
                    <ChevronLeft className="w-6 h-6" />
                  </button>
                  <h3 className="text-xl font-extrabold">
                    {format(currentDate, "yyyy년 M월")}
                  </h3>
                  <button
                    onClick={nextMonth}
                    className="p-2 hover:bg-gray-100 dark:bg-slate-700 dark:hover:bg-slate-700 rounded-full"
                  >
                    <RightIcon className="w-6 h-6" />
                  </button>
                </div>

                <div className="grid grid-cols-7 gap-1 text-center mb-2">
                  {["일", "월", "화", "수", "목", "금", "토"].map((d) => (
                    <div
                      key={d}
                      className="text-sm font-bold text-gray-400 mb-2"
                    >
                      {d}
                    </div>
                  ))}
                  {Array.from({ length: startDayOfWeek }).map((_, i) => (
                    <div key={`empty-${i}`} className="p-2" />
                  ))}
                  {days.map((day, i) => {
                    const isSelected =
                      selectedDate &&
                      format(day, "yyyy-MM-dd") ===
                        format(selectedDate, "yyyy-MM-dd");
                    const markets = getMarketsForDate(day);
                    const hasMarket = markets.length > 0;

                    return (
                      <button
                        key={i}
                        onClick={() => setSelectedDate(day)}
                        className={cn(
                          "rounded-2xl flex flex-col items-center relative font-bold text-sm transition-all overflow-hidden",
                          largeText
                            ? "min-h-[85px] aspect-auto justify-start pt-2 px-1"
                            : "aspect-square justify-center",
                          isSelected
                            ? "bg-main-deep text-white shadow-md transform scale-110 z-10"
                            : "hover:bg-gray-50 dark:bg-slate-800 dark:hover:bg-slate-700",
                          !isSameMonth(day, currentDate)
                            ? "text-gray-300 opacity-0 pointer-events-none"
                            : "text-gray-700 dark:text-gray-200",
                        )}
                      >
                        <span
                          className={cn(
                            largeText ? "text-[20px] leading-tight mb-2" : "",
                          )}
                        >
                          {format(day, "d")}
                        </span>
                        {hasMarket &&
                          !isSelected &&
                          (largeText ? (
                            <div className="w-full border-t border-red-500/30 pt-1.5 flex justify-center mt-auto mb-1">
                              <span className="w-2 h-2 bg-red-500 rounded-full" />
                            </div>
                          ) : (
                            <div className="w-1.5 h-1.5 bg-red-500 rounded-full absolute bottom-1.5" />
                          ))}
                      </button>
                    );
                  })}
                </div>
              </div>

              {selectedDate && (
                <div className="animate-in slide-in-from-bottom-4">
                  <h4 className="font-extrabold text-gray-900 dark:text-white mb-4 pl-2 flex items-center justify-between">
                    <span>{format(selectedDate, "M월 d일")} 개장 우시장</span>
                    <span className="text-sm font-bold text-main-deep dark:text-[#4ADE80] bg-main-deep/10 px-3 py-1 rounded-full">
                      {selectedDateMarkets.length}곳
                    </span>
                  </h4>

                  {selectedDateMarkets.length === 0 ? (
                    <div className="bg-slate-50 dark:bg-slate-800/50 p-8 rounded-[2rem] text-center border border-dashed border-gray-200 dark:border-slate-600">
                      <p className="text-gray-500 dark:text-gray-400 font-bold">
                        이 날은 개장하는 주요 우시장이 없습니다.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {selectedDateMarkets.map((m) => (
                        <div
                          key={m.id}
                          onClick={() => {
                            setSelectedMarket(m);
                            setShowDetail(true);
                          }}
                          className="bg-white dark:bg-slate-800 p-5 rounded-[2rem] shadow-sm border border-gray-100 dark:border-slate-700 hover:shadow-md transition-shadow cursor-pointer group flex items-center justify-between"
                        >
                          <div>
                            <h5 className="font-extrabold text-lg flex items-center gap-2 mb-1 group-hover:text-main-deep dark:text-[#4ADE80] transition-colors">
                              {m.name}
                            </h5>
                            <div className="flex gap-2">
                              <span className="text-xs font-bold bg-green-50 text-green-700 dark:text-[#4ADE80] px-2 py-0.5 rounded-lg">
                                거세우 {(m.prices.steer / 10000).toFixed(1)}만
                              </span>
                              <span className="text-xs font-bold bg-blue-50 text-blue-700 px-2 py-0.5 rounded-lg">
                                수송아지 {m.prices.maleCalf}만
                              </span>
                            </div>
                          </div>
                          <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-main-deep dark:text-[#4ADE80] group-hover:translate-x-1 transition-all" />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 3: Prices */}
        {tab === "prices" && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 w-full max-w-2xl mx-auto">
            {/* AI Briefing */}
            <div className="bg-gradient-to-br from-indigo-50 to-blue-50 dark:from-slate-800 dark:to-slate-800 border border-indigo-100 dark:border-slate-700 rounded-[2rem] p-6 mb-6 shadow-sm">
              <div className="flex items-center gap-2 mb-3">
                <div className="bg-indigo-100 dark:bg-indigo-900/50 p-2 rounded-xl">
                  <Activity className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                </div>
                <h3 className="font-extrabold text-indigo-900 dark:text-indigo-100">
                  티차장 AI 브리핑
                </h3>
              </div>
              <p className="text-indigo-800 dark:text-indigo-200 font-medium leading-relaxed bg-white dark:bg-slate-800/50 dark:bg-slate-900/50 p-4 rounded-xl">
                이번 주 수송아지 전국 평균가는 전주 대비{" "}
                <span className="font-bold text-red-600">상승세</span>입니다.
                <br />
                특히 경북권 우시장(영천, 의성)을 중심으로 거래량이 증가하며
                활기를 띠고 있습니다. 비육우 출하를 앞두신 농가에서는 다음 주
                화요일 안성 장날 가격을 주시하시기 바랍니다.
              </p>
            </div>

            <div className="animate-in fade-in space-y-6">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-red-50 dark:bg-[#FFEBEE] p-5 rounded-[2rem] border border-gray-100 dark:border-slate-700 shadow-sm flex flex-col items-center">
                  <span className="text-red-600 dark:text-[#212121] font-bold mb-1 text-[11px]">
                    [경락 가격]
                  </span>
                  <span className="text-gray-900 dark:text-[#212121] font-bold mb-2 text-[15px]">
                    거세우 1+/kg
                  </span>
                  <div className="flex items-baseline gap-1 mb-2">
                    <span className="text-2xl font-black text-red-900 dark:text-[#212121]">
                      18,400
                    </span>
                    <span className="text-sm font-bold text-gray-500 dark:text-[#212121]/60">
                      원
                    </span>
                  </div>
                  <span className="bg-red-100 dark:bg-[#FFF3E0] text-red-600 dark:text-[#212121] font-black px-2.5 py-1 rounded-lg text-sm flex items-center gap-1">
                    <span>▲</span>
                    <span>250원</span>
                  </span>
                </div>

                <div className="bg-orange-50 dark:bg-[#FFF3E0] p-5 rounded-[2rem] border border-gray-100 dark:border-slate-700 shadow-sm flex flex-col items-center">
                  <span className="text-orange-600 dark:text-[#212121] font-bold mb-1 text-[11px]">
                    [경락 가격]
                  </span>
                  <span className="text-gray-900 dark:text-[#212121] font-bold mb-2 text-[15px]">
                    암소 1+/kg
                  </span>
                  <div className="flex items-baseline gap-1 mb-2">
                    <span className="text-2xl font-black text-orange-900 dark:text-[#212121]">
                      15,600
                    </span>
                    <span className="text-sm font-bold text-gray-500 dark:text-[#212121]/60">
                      원
                    </span>
                  </div>
                  <span className="bg-red-100 dark:bg-[#FFEBEE] text-red-600 dark:text-[#212121] font-black px-2.5 py-1 rounded-lg text-sm flex items-center gap-1">
                    <span>▲</span>
                    <span>100원</span>
                  </span>
                </div>

                <div className="bg-blue-50 dark:bg-[#E3F2FD] p-5 rounded-[2rem] border border-gray-100 dark:border-slate-700 shadow-sm flex flex-col items-center">
                  <span className="text-blue-600 dark:text-[#212121] font-bold mb-1 text-[11px]">
                    [경락 가격]
                  </span>
                  <span className="text-gray-900 dark:text-[#212121] font-bold mb-2 text-[15px]">
                    수송아지
                  </span>
                  <div className="flex items-baseline gap-1 mb-2">
                    <span className="text-2xl font-black text-blue-900 dark:text-[#212121]">
                      350
                    </span>
                    <span className="text-sm font-bold text-gray-500 dark:text-[#212121]/60">
                      만
                    </span>
                  </div>
                  <span className="bg-red-100 dark:bg-[#FFEBEE] text-red-600 dark:text-[#212121] font-black px-2.5 py-1 rounded-lg text-sm flex items-center gap-1">
                    <span>▲</span>
                    <span>10만</span>
                  </span>
                </div>

                <div className="bg-pink-50 dark:bg-[#FCE4EC] p-5 rounded-[2rem] border border-gray-100 dark:border-slate-700 shadow-sm flex flex-col items-center">
                  <span className="text-pink-600 dark:text-[#212121] font-bold mb-1 text-[11px]">
                    [경락 가격]
                  </span>
                  <span className="text-gray-900 dark:text-[#212121] font-bold mb-2 text-[15px]">
                    암송아지
                  </span>
                  <div className="flex items-baseline gap-1 mb-2">
                    <span className="text-2xl font-black text-pink-900 dark:text-[#212121]">
                      215
                    </span>
                    <span className="text-sm font-bold text-gray-500 dark:text-[#212121]/60">
                      만
                    </span>
                  </div>
                  <span className="bg-red-100 dark:bg-[#FFEBEE] text-red-600 dark:text-[#212121] font-black px-2.5 py-1 rounded-lg text-sm flex items-center gap-1">
                    <span>▲</span>
                    <span>5만</span>
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white dark:bg-slate-800 p-6 pt-8 h-auto min-h-[120px] rounded-[2rem] border border-gray-100 dark:border-slate-700 shadow-sm">
                  <h4 className="font-extrabold mb-6">
                    송아지 주간 가격 추이 (만원)
                  </h4>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={mockPriceTrendCalf}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis
                          dataKey="name"
                          axisLine={false}
                          tickLine={false}
                          tick={{ fontSize: 12 }}
                        />
                        <YAxis
                          domain={["auto", "auto"]}
                          axisLine={false}
                          tickLine={false}
                          tick={{ fontSize: 12 }}
                        />
                        <Tooltip
                          contentStyle={{
                            borderRadius: "1rem",
                            border: "none",
                            boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
                          }}
                        />
                        <Legend
                          wrapperStyle={{
                            paddingTop: "20px",
                            fontWeight: "bold",
                          }}
                        />
                        <Line
                          type="monotone"
                          dataKey="male"
                          name="수송아지"
                          stroke="#3b82f6"
                          strokeWidth={3}
                          dot={{ r: 4 }}
                          activeDot={{ r: 6 }}
                        />
                        <Line
                          type="monotone"
                          dataKey="female"
                          name="암송아지"
                          stroke="#ef4444"
                          strokeWidth={3}
                          dot={{ r: 4 }}
                          activeDot={{ r: 6 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="bg-white dark:bg-slate-800 p-6 rounded-[2rem] border border-gray-100 dark:border-slate-700 shadow-sm">
                  <h4 className="font-extrabold mb-6">
                    비육우 주간 평균가 추이 (원/kg)
                  </h4>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={mockPriceTrendBeef}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis
                          dataKey="name"
                          axisLine={false}
                          tickLine={false}
                          tick={{ fontSize: 12 }}
                        />
                        <YAxis
                          domain={["auto", "auto"]}
                          axisLine={false}
                          tickLine={false}
                          tick={{ fontSize: 12 }}
                          dx={-10}
                        />
                        <Tooltip
                          contentStyle={{
                            borderRadius: "1rem",
                            border: "none",
                            boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
                          }}
                        />
                        <Legend
                          wrapperStyle={{
                            paddingTop: "20px",
                            fontWeight: "bold",
                          }}
                        />
                        <Line
                          type="monotone"
                          dataKey="steer"
                          name="거세우 1+"
                          stroke="#f59e0b"
                          strokeWidth={3}
                          dot={{ r: 4 }}
                          activeDot={{ r: 6 }}
                        />
                        <Line
                          type="monotone"
                          dataKey="cow"
                          name="암소 1"
                          stroke="#ec4899"
                          strokeWidth={3}
                          dot={{ r: 4 }}
                          activeDot={{ r: 6 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
