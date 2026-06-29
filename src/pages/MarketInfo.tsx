import React, { useState, useEffect } from "react";
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
} from "recharts";
import {
  Sparkles,
  MapPin,
  Calendar,
  Search,
  Newspaper,
  Activity,
  AlertTriangle,
  Bot,
  Map,
  BookOpen,
  Navigation,
  GraduationCap,
  Clock,
  Phone,
  X,
  ChevronRight,
} from "lucide-react";
import { cn } from "../lib/utils";
import {
  format,
  addDays,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
} from "date-fns";
import { useSettings } from "../context/SettingsContext";

type TabType = "market" | "kpn" | "news" | "map" | "education";

const mockNews = [
  {
    id: 1,
    title: "홍성한우와 맥주의 특별한 만남…‘특이하누&비어위크’ 대전서 개막",
    date: "2026-06-04",
    image: "https://upload.wikimedia.org/wikipedia/commons/2/29/Hanu_4.jpg",
    url: "https://news.google.com/rss/articles/CBMiWkFVX3lxTE1fYzVXeVptRkVMdUJGVjZRRGpCSVM1aFJVSHV6Und6SjNGQ2dkd2liNVctVHEwOWhydFVySVRRVnp6REdVeW1oeVpfRXZoeXI3bEFMa3pQTEVvdw?oc=5",
  },
  {
    id: 2,
    title:
      "\"단순한 미식 넘어 가치 소비로\".. 한우자조금, '한우' 다원적 매력 알린다",
    date: "2026-06-03",
    image:
      "https://upload.wikimedia.org/wikipedia/commons/6/60/Standing-rib-roast.jpg",
    url: "https://news.google.com/rss/articles/CBMiT0FVX3lxTE9VcGtmcC1IcnNkNEVSQnV0U1dPamtZRHNSVjBFTnFHV3FPTk5nWXVrTzBxZ1hWQ0FpLTBtblFlTGlQbzZLVTB5aHRpQWNTNEE?oc=5",
  },
  {
    id: 3,
    title: "정선군, 한우 수정란이식 지원…사업비 9150만원",
    date: "2026-06-04",
    image:
      "https://upload.wikimedia.org/wikipedia/commons/8/8c/Cow_%28Fleckvieh_breed%29_Oeschinensee_Slaunger_2009-07-07.jpg",
    url: "https://news.google.com/rss/articles/CBMiYEFVX3lxTE0tenptVEVWZml3eEM4blJPaUlwLVNLWXAwbzFpWDVqTGlHdlRaY1J1d2MxbDVvNWdDeGh4T2FBaG5POW1IeTJFU2JhRnBkeVBZTndFVFJTS3ZGVEVLSWpRVtIBeEFVX3lxTFBleUlKd0JKVElTdUVkblBBeEpVUnBDOWZLRWtpM092Z3VKNmVPbWlXTTlBOVV4WmtUcEx1dW1uUGRyRGlnaXhReEJldXhKcXh0Zl9nZUk0RFNsZ3NReENLZXYtZ2pkNS1ReHZPazJNa2hhZzNWb01MVw?oc=5",
  },
];

import { mockMarkets } from "../data/markets";

const allEducationData = [
  {
    icon: "🐂",
    title: "2026 하반기 스마트축산 한우 개량 실무",
    org: "경북농업기술원",
    date: "2026-06-15 ~ 2026-06-16",
    time: "14:00 ~ 17:00 (총 6시간)",
    loc: "경북 의성군",
    distance: 25,
    address: "경북 의성군 단북면 도안로 7",
    phone: "054-830-6114",
    status: "접수중",
  },
  {
    icon: "🚜",
    title: "어린 송아지 면역력 강화 및 하절기 사양관리",
    org: "대동테크 & 지자체 합동",
    date: "2026-06-20",
    time: "13:30 ~ 15:30 (2시간)",
    loc: "경북 경산시",
    distance: 5,
    address: "경상북도 경산시 자인면 계림리 277-2",
    phone: "053-812-6130",
    status: "접수중",
  },
  {
    icon: "💡",
    title: "축산환경 개선 및 악취 저감 필수 교육",
    org: "한국농업기술진흥원",
    date: "2026-07-02",
    time: "10:00 ~ 12:00 (2시간)",
    loc: "경북 영천시",
    distance: 18,
    address: "경상북도 영천시 청통면 청통로 2",
    phone: "054-339-7114",
    status: "모집예정",
  },
  {
    icon: "🌾",
    title: "동계 조사료 수확 및 저장 기술",
    org: "전남농업기술원",
    date: "2026-06-10",
    time: "10:00 ~ 15:00 (4시간)",
    loc: "전남 나주시",
    distance: 280,
    address: "전라남도 나주시 산포면 산포로 2",
    phone: "061-330-2600",
    status: "접수마감",
  },
  {
    icon: "🧬",
    title: "번식우 임신 진단 및 초음파 활용 실습",
    org: "강원도농업기술원",
    date: "2026-07-15",
    time: "13:00 ~ 17:00 (4시간)",
    loc: "강원 춘천시",
    distance: 310,
    address: "강원특별자치도 춘천시 신북읍 율문길 2",
    phone: "033-248-6114",
    status: "모집예정",
  },
  {
    icon: "📉",
    title: "축산물 직거래 활성화 방안 및 세무",
    org: "농협중앙회",
    date: "2026-06-28",
    time: "14:00 ~ 16:00 (2시간)",
    loc: "경북 포항시",
    distance: 45,
    address: "경상북도 포항시 북구 흥해읍",
    phone: "054-240-6114",
    status: "접수중",
  },
  {
    icon: "📊",
    title: "한우 등급 상향을 위한 TMR 배합비 작성 실무",
    org: "충북농업기술원",
    date: "2026-07-10",
    time: "10:00 ~ 15:00 (4시간)",
    loc: "충북 청주시",
    distance: 140,
    address: "충청북도 청주시 청원구 오창읍",
    phone: "043-220-5555",
    status: "모집예정",
  },
];

export function MarketInfo() {
  const { largeText } = useSettings();
  const [tab, setTab] = useState<TabType>("market");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Education State
  const [eduRadius, setEduRadius] = useState<number>(30); // Infinity for national

  // Market State
  const [selectedProvince, setSelectedProvince] = useState("경북");
  const [selectedRegion, setSelectedRegion] = useState("경북_의성");
  const [selectedMarketDate, setSelectedMarketDate] = useState<any>(null);
  const [showMarketModal, setShowMarketModal] = useState(false);

  const provinces = Array.from(new Set(mockMarkets.map((m) => m.region)));
  const marketsInProvince = mockMarkets.filter(
    (m) => m.region === selectedProvince,
  );
  const currentMarket =
    mockMarkets.find((m) => m.id === selectedRegion) || mockMarkets[0];

  // KPN State
  const [kpnSearch, setKpnSearch] = useState("");
  const [kpnData, setKpnData] = useState<any>(null);
  const [showInbreedingAlert, setShowInbreedingAlert] = useState(false);

  // News & Gemini State
  const [newsList, setNewsList] = useState<any[]>([]);
  const [isLoadingNews, setIsLoadingNews] = useState(false);
  const [aiSummary, setAiSummary] = useState<string>("");
  const [isSummarizing, setIsSummarizing] = useState(false);

  // Disease Map State
  const [selectedDisease, setSelectedDisease] = useState<any>(null);

  const diseaseData = {
    kimcheon: {
      id: "kimcheon",
      location: "경북 김천시",
      disease: "럼피스킨",
      date: "2026년 6월 현재 (실시간 데이터 방영중)",
      animalType: "한우 거세우 45두",
      action: "반경 10km 이동제한 명령 발령 및 긴급 백신 접종 중",
      guide:
        "김천 지역에 럼피스킨이 발생했소! 해당 지역 반경 10km 내 농가는 절대 출입하지 말고 축사 소독을 매일 실시하소.",
    },
    cheongju: {
      id: "cheongju",
      location: "충북 청주시",
      disease: "구제역 (Type O)",
      date: "2026년 6월 현재 (실시간 데이터 방영중)",
      animalType: "한우 번식우 12두",
      action: "반경 3km 살처분 및 10km 내 이동제한 조치, 거점소독시설 강화",
      guide:
        "청주에 구제역 경보가 발령되었소! 전파력이 매우 강하니 사람과 차량 이동을 최소화하고 생석회를 필히 도포하소.",
    },
  };

  // Fetch AI Summary when News tab is active
  useEffect(() => {
    if (tab === "news" && newsList.length === 0 && !isLoadingNews) {
      loadNewsAndSummarize();
    }
  }, [tab]);

  const loadNewsAndSummarize = async () => {
    setIsLoadingNews(true);
    try {
      const newsRes = await fetch("/api/news");
      const newsData = await newsRes.json();
      if (newsData.news && newsData.news.length > 0) {
        setNewsList(newsData.news);
        handleSummarizeNews(newsData.news);
      } else {
        setNewsList(mockNews);
        handleSummarizeNews(mockNews);
      }
    } catch {
      setNewsList(mockNews);
      handleSummarizeNews(mockNews);
    } finally {
      setIsLoadingNews(false);
    }
  };

  const handleSummarizeNews = async (targetNews: any[]) => {
    setIsSummarizing(true);
    try {
      const response = await fetch("/api/summarize-news", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ texts: targetNews.map((n: any) => n.title) }),
      });
      const data = await response.json();
      if (data.result) {
        setAiSummary(data.result);
      } else {
        setAiSummary("현재 통신이 원활하지 않아 브리핑을 가져올 수 없소.");
      }
    } catch (e) {
      setAiSummary("앗, 티차장 시스템에 일시적인 오류가 발생했소.");
    } finally {
      setIsSummarizing(false);
    }
  };

  const handleKpnSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!kpnSearch.trim()) return;

    // Mock Data based on KPN number
    setKpnData([
      { subject: "도체중", A: 120, fullMark: 150 },
      { subject: "등심단면적", A: 98, fullMark: 150 },
      { subject: "등지방두께", A: 86, fullMark: 150 },
      { subject: "근내지방도", A: 99, fullMark: 150 },
      { subject: "지육율", A: 85, fullMark: 150 },
    ]);

    // Randomize alert for demo
    if (kpnSearch.includes("8") || kpnSearch.includes("4")) {
      setShowInbreedingAlert(true);
    } else {
      setShowInbreedingAlert(false);
    }
  };

  // Calendar logic for market
  const today = new Date();
  const daysInMonth = eachDayOfInterval({
    start: startOfMonth(today),
    end: endOfMonth(today),
  });

  return (
    <div className="flex flex-col flex-1 bg-white dark:bg-slate-900 transition-colors">
      {/* Tabs */}
      <div className="flex border-b border-gray-200 dark:border-slate-800 shrink-0 bg-white dark:bg-slate-900">
        <button
          onClick={() => setTab("market")}
          className={cn(
            "flex-1 py-4 text-[13px] md:text-base font-bold transition-all whitespace-nowrap",
            tab === "market"
              ? "border-b-[3px] border-main-deep dark:border-green-400 text-main-deep dark:text-[#4ADE80]"
              : "text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white border-b-[3px] border-transparent",
          )}
        >
          우시장
        </button>
        <button
          onClick={() => setTab("kpn")}
          className={cn(
            "flex-1 py-4 text-[13px] md:text-base font-bold transition-all whitespace-nowrap",
            tab === "kpn"
              ? "border-b-[3px] border-main-deep dark:border-green-400 text-main-deep dark:text-[#4ADE80]"
              : "text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white border-b-[3px] border-transparent",
          )}
        >
          KPN정보
        </button>
        <button
          onClick={() => setTab("news")}
          className={cn(
            "flex-1 py-4 text-[13px] md:text-base font-bold transition-all whitespace-nowrap",
            tab === "news"
              ? "border-b-[3px] border-main-deep dark:border-green-400 text-main-deep dark:text-[#4ADE80]"
              : "text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white border-b-[3px] border-transparent",
          )}
        >
          뉴스
        </button>
        <button
          onClick={() => setTab("map")}
          className={cn(
            "flex-1 py-4 text-[13px] md:text-base font-bold transition-all whitespace-nowrap",
            tab === "map"
              ? "border-b-[3px] border-main-deep dark:border-green-400 text-main-deep dark:text-[#4ADE80]"
              : "text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white border-b-[3px] border-transparent",
          )}
        >
          방역지도
        </button>
        <button
          onClick={() => setTab("education")}
          className={cn(
            "flex-1 py-4 text-[13px] md:text-base font-bold transition-all whitespace-nowrap",
            tab === "education"
              ? "border-b-[3px] border-main-deep dark:border-green-400 text-main-deep dark:text-[#4ADE80]"
              : "text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white border-b-[3px] border-transparent",
          )}
        >
          주변교육
        </button>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar p-5 md:p-8 space-y-8 max-w-6xl mx-auto w-full !pb-[120px]">
        {/* Market Tab */}
        {tab === "market" && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="mb-6">
              <h2 className="text-xl md:text-2xl font-extrabold text-gray-900 dark:text-white tracking-tight flex items-center gap-2 mb-4">
                <MapPin className="h-6 w-6 text-main-deep dark:text-[#4ADE80]" />{" "}
                전국 가축시장 현황판
              </h2>

              {/* Province Selector Dropdown / Banner */}
              <div className="flex flex-wrap gap-2 pb-3 mb-2 border-b border-gray-100 dark:border-slate-800">
                {provinces.map((prov) => (
                  <button
                    key={prov}
                    onClick={() => {
                      setSelectedProvince(prov);
                      const firstMarketInProv = mockMarkets.find(
                        (m) => m.region === prov,
                      );
                      if (firstMarketInProv)
                        setSelectedRegion(firstMarketInProv.id);
                    }}
                    className={cn(
                      "px-5 py-2.5 rounded-full text-base font-extrabold transition-colors border",
                      selectedProvince === prov
                        ? "bg-gray-900 border-gray-900 text-white dark:bg-white dark:border-white dark:text-gray-900 shadow-md"
                        : "bg-transparent border-gray-200 dark:border-slate-600 text-gray-500 dark:text-gray-400 hover:border-gray-900 hover:text-gray-900 dark:text-white dark:border-slate-700 dark:text-gray-400 dark:hover:border-white dark:hover:text-white",
                    )}
                  >
                    {prov}
                  </button>
                ))}
              </div>

              {/* Market Selector within Province */}
              <div className="flex flex-wrap gap-2 pb-2">
                {marketsInProvince.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setSelectedRegion(m.id)}
                    className={cn(
                      "px-4 py-2 rounded-xl text-[14px] font-bold transition-colors",
                      selectedRegion === m.id
                        ? "bg-main-deep text-white dark:bg-green-600 shadow-sm"
                        : "bg-slate-50 dark:bg-slate-900 text-gray-600 dark:text-gray-300 hover:bg-slate-100 border border-slate-100 dark:bg-slate-800/50 dark:border-slate-700 dark:text-gray-300 pointer-cursor",
                    )}
                  >
                    {m.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
              {/* Calendar */}
              <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-[2rem] border border-gray-100 dark:border-slate-800 shadow-[0_8px_30px_rgb(0,0,0,0.03)] flex flex-col h-full">
                <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white break-keep">
                    이번 달 {currentMarket.name} 우시장 개장일
                  </h3>
                  <Calendar className="h-5 w-5 text-gray-400 shrink-0" />
                </div>
                <div className="grid grid-cols-7 gap-2 text-center text-sm mb-2">
                  {["일", "월", "화", "수", "목", "금", "토"].map((d) => (
                    <div
                      key={d}
                      className="font-bold text-gray-400 dark:text-gray-500 dark:text-gray-400 py-1"
                    >
                      {d}
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-7 gap-2">
                  {daysInMonth.map((date, i) => {
                    const dayNum = parseInt(format(date, "d"));
                    const isMarketDay =
                      currentMarket.marketDays.includes(dayNum);
                    const isToday =
                      format(date, "yyyy-MM-dd") ===
                      format(today, "yyyy-MM-dd");

                    return (
                      <div
                        key={i}
                        onClick={() => {
                          if (isMarketDay) {
                            setSelectedMarketDate(date);
                            setShowMarketModal(true);
                          }
                        }}
                        className={cn(
                          "flex flex-col items-center rounded-2xl font-semibold transition-all relative overflow-hidden",
                          largeText
                            ? "min-h-[85px] aspect-auto justify-start pt-2 px-1"
                            : "aspect-square justify-center text-sm",
                          isToday &&
                            "ring-2 ring-main-deep dark:ring-green-400",
                          isMarketDay
                            ? "bg-main-deep dark:bg-green-600 text-white shadow-md cursor-pointer hover:scale-105"
                            : "text-gray-700 dark:text-gray-300",
                        )}
                      >
                        <span
                          className={cn(
                            largeText ? "text-[20px] leading-tight mb-2" : "",
                          )}
                        >
                          {dayNum}
                        </span>
                        {isMarketDay &&
                          (largeText ? (
                            <div className="w-full border-t border-white/30 pt-1.5 flex justify-center mt-auto mb-1">
                              <span className="w-2 h-2 rounded-full bg-white dark:bg-slate-800/80" />
                            </div>
                          ) : (
                            <span className="absolute bottom-1 w-1.5 h-1.5 rounded-full bg-white dark:bg-slate-800/80" />
                          ))}
                      </div>
                    );
                  })}
                </div>
                <div className="mt-4 flex gap-3 text-xs md:text-sm text-gray-600 dark:text-gray-400 font-medium">
                  <span className="flex items-center gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-main-deep dark:bg-green-600" />{" "}
                    {currentMarket.name} 우시장 개장
                  </span>
                  <span className="text-xs text-gray-400 mt-0.5 ml-auto">
                    ※ 날짜를 클릭하면 상세정보를 볼 수 있습니다.
                  </span>
                </div>
              </div>

              {/* Realtime Prices */}
              <div className="bg-white dark:bg-slate-800 p-6 pt-8 h-auto min-h-[120px] rounded-[2rem] border border-gray-100 dark:border-slate-700 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)]">
                <div className="flex items-center justify-between mb-5 flex-wrap gap-2">
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2 break-keep">
                    <Activity className="h-5 w-5 text-point-accent shrink-0" />{" "}
                    [경락 가격]
                  </h3>
                  <span className="text-xs font-bold bg-point-accent/10 dark:bg-point-accent/20 text-point-accent px-2 py-1 rounded-lg break-keep shrink-0">
                    {currentMarket.name} 6.4 상황
                  </span>
                </div>
                <div className="space-y-4">
                  {currentMarket.prices.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex flex-wrap justify-between items-center gap-2 p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/50"
                    >
                      <span className="font-bold text-gray-700 dark:text-gray-300 shrink-0">
                        {item.type}
                      </span>
                      <div className="text-right shrink-0 ml-auto">
                        <div className="font-black text-gray-900 dark:text-white text-lg tracking-tight">
                          {item.price}
                        </div>
                        <div
                          className={cn(
                            "text-sm font-bold mt-0.5",
                            item.change.startsWith("+")
                              ? "text-red-600"
                              : item.change.startsWith("-")
                                ? "text-blue-600"
                                : "text-gray-500",
                          )}
                        >
                          {item.change.startsWith("+") ? (
                            <span>▲ {item.change.replace("+", "")}</span>
                          ) : item.change.startsWith("-") ? (
                            <span>▼ {item.change.replace("-", "")}</span>
                          ) : (
                            <span>— 변동없음</span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="mt-8 w-full aspect-[320/50] bg-[#f5f5f5] rounded-xl flex items-center justify-center p-2 mb-6">
              <span className="text-black font-bold text-xs sm:text-sm md:text-base text-center break-keep">
                [시즌성 첨가제 타겟 광고 배너 영역]
              </span>
            </div>
          </div>
        )}

        {/* KPN Tab */}
        {tab === "kpn" && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h2 className="text-xl md:text-2xl font-extrabold text-gray-900 dark:text-white mb-2 tracking-tight">
              KPN 씨수소 정밀 검색기
            </h2>
            <p className="text-sm md:text-base text-gray-500 dark:text-gray-400 mb-6 font-medium">
              유전 능력(EPD)을 확인하고 내 암소와의 근친도를 점검하세요.
            </p>

            <form onSubmit={handleKpnSearch} className="mb-8">
              <div className="relative">
                <input
                  type="text"
                  value={kpnSearch}
                  onChange={(e) => setKpnSearch(e.target.value)}
                  placeholder="KPN 번호를 입력하세요 (예: 1416)"
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-[2rem] pl-14 pr-6 py-5 text-lg outline-none focus:bg-white dark:bg-slate-800 dark:focus:bg-slate-900 focus:ring-2 focus:ring-main-deep/30 focus:border-main-deep transition-all shadow-inner font-bold dark:text-white"
                />
                <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-6 w-6 text-gray-400" />
                <button
                  type="submit"
                  className="absolute right-3 top-1/2 -translate-y-1/2 bg-main-deep dark:bg-green-600 text-white rounded-2xl px-6 py-3 font-bold shadow-md hover:bg-main-deep/90 transition-all active:scale-95"
                >
                  검색
                </button>
              </div>
            </form>

            {kpnData && (
              <div className="bg-white dark:bg-slate-800 p-6 md:p-8 rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)] border border-gray-100 dark:border-slate-700">
                <div className="flex flex-col md:flex-row items-center gap-8">
                  {/* Radar Chart */}
                  <div className="w-full md:w-1/2 h-64 md:h-80">
                    <h3 className="text-center font-bold text-gray-900 dark:text-white text-lg mb-2">
                      EPD 유전 능력 검정 방사형 차트
                    </h3>
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart
                        cx="50%"
                        cy="50%"
                        outerRadius="70%"
                        data={kpnData}
                      >
                        <PolarGrid stroke="#e5e7eb" />
                        <PolarAngleAxis
                          dataKey="subject"
                          tick={{
                            fill: "#64748b",
                            fontSize: 13,
                            fontWeight: "bold",
                          }}
                        />
                        <PolarRadiusAxis
                          angle={30}
                          domain={[0, 150]}
                          tick={false}
                          axisLine={false}
                        />
                        <Radar
                          name="KPN"
                          dataKey="A"
                          stroke="#154726"
                          strokeWidth={3}
                          fill="#154726"
                          fillOpacity={0.4}
                        />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Summary & Alerts */}
                  <div className="w-full md:w-1/2 flex flex-col gap-4">
                    <div className="bg-slate-50 dark:bg-slate-900/50 p-5 rounded-2xl border border-slate-100 dark:border-slate-800">
                      <h4 className="text-gray-900 dark:text-white font-bold text-lg mb-1">
                        상당히 우수한 씨수소입니다.
                      </h4>
                      <p className="text-gray-600 dark:text-gray-400 text-sm md:text-base font-medium leading-relaxed">
                        근내지방도와 도체중 특성이 전국 상위 5% 이내에 속하는
                        프리미엄 KPN 객체입니다. 장기 비육을 목적으로 하는
                        교배에 최적화되어 있습니다.
                      </p>
                    </div>

                    {showInbreedingAlert ? (
                      <div className="bg-red-50 dark:bg-red-500/10 p-5 rounded-2xl border border-red-200 dark:border-red-500/20 flex gap-4 animate-in slide-in-from-right-4">
                        <AlertTriangle className="h-6 w-6 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
                        <div>
                          <h4 className="text-red-800 dark:text-red-400 font-bold text-lg mb-1">
                            근친 교배 주의
                          </h4>
                          <p className="text-red-700 dark:text-red-300 text-sm md:text-[15px] font-semibold leading-relaxed">
                            나의 우군 목록 중 암소(이력번호 481-***)와 혈통이
                            일부 겹칩니다. 치사 유전 등의 부작용이 우려되니 다른
                            KPN 번호를 다시 찾아보시길 적극 권장합니다.
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="bg-green-50 dark:bg-green-500/10 p-5 rounded-2xl border border-green-200 dark:border-green-500/20 flex gap-4">
                        <Sparkles className="h-6 w-6 text-green-600 dark:text-[#4ADE80] shrink-0 mt-0.5" />
                        <div>
                          <h4 className="text-green-800 dark:text-[#4ADE80] font-bold text-lg mb-1">
                            안전한 교배 추천
                          </h4>
                          <p className="text-green-700 dark:text-[#4ADE80] text-sm md:text-[15px] font-semibold leading-relaxed">
                            기존 사육 중인 암소들과 근친 위험도가 적습니다.
                            안전하게 교배를 진행하셔도 좋습니다.
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* News Tab */}
        {tab === "news" && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 flex flex-col gap-6">
            {/* AI Summary Briefing */}
            <div className="bg-gradient-to-br from-main-deep to-gray-900 rounded-[2rem] p-6 md:p-8 text-white shadow-[0_12px_40px_rgb(21,71,36,0.3)] relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
                <Bot className="w-40 h-40" />
              </div>
              <div className="flex items-center gap-3 mb-5 relative z-10">
                <div className="bg-white dark:bg-slate-800/20 p-2.5 rounded-xl backdrop-blur-md">
                  <Bot className="h-7 w-7 text-green-400 dark:text-[#4ADE80]" />
                </div>
                <div>
                  <h3 className="text-xl font-bold tracking-tight">
                    티차장의 3줄 요약 브리핑
                  </h3>
                  <p className="text-white/60 text-sm font-semibold mt-0.5">
                    Gemini AI 기반 실시간 뉴스 요약
                  </p>
                </div>
              </div>

              <div className="bg-black/20 backdrop-blur-sm rounded-2xl p-5 border border-white/10 relative z-10 min-h-[100px]">
                {isSummarizing ? (
                  <div className="flex items-center gap-3 text-white/80 font-medium h-full">
                    <div className="w-5 h-5 border-2 border-green-400 border-t-transparent rounded-full animate-spin" />
                    기사들을 읽고 요약 중이소... 잠시만 기다리소.
                  </div>
                ) : (
                  <div className="text-[15px] md:text-base leading-loose font-medium text-white/95 whitespace-pre-wrap">
                    {aiSummary || "기사를 불러오지 못했소."}
                  </div>
                )}
              </div>
            </div>

            {/* News List */}
            <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2 px-1 mt-2">
              <Newspaper className="h-6 w-6 text-main-deep dark:text-[#4ADE80]" />{" "}
              일간 축산 전문지 헤드라인
            </h2>
            <div className="flex flex-col gap-4">
              {isLoadingNews ? (
                <div className="flex justify-center p-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-main-deep"></div>
                </div>
              ) : (
                newsList.map((news) => (
                  <a
                    key={news.id}
                    href={news.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group bg-white dark:bg-slate-800 p-4 pt-8 h-auto min-h-[120px] rounded-2xl border border-gray-100 dark:border-slate-700 shadow-[0_4px_20px_rgb(0,0,0,0.02)] dark:shadow-none flex gap-4 cursor-pointer hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] dark:hover:shadow-[0_8px_30px_rgb(0,0,0,0.2)] transition-all"
                  >
                    <div className="w-24 h-24 md:w-32 md:h-32 shrink-0 rounded-xl overflow-hidden bg-slate-100">
                      <img
                        src={news.image}
                        alt=""
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                      />
                    </div>
                    <div className="flex flex-col justify-center gap-2">
                      <h3 className="text-base md:text-lg font-bold text-gray-900 dark:text-white line-clamp-2 group-hover:text-main-deep dark:text-[#4ADE80] dark:group-hover:text-green-400 dark:text-[#4ADE80] transition-colors leading-relaxed">
                        {news.title}
                      </h3>
                      <p className="text-sm font-semibold text-gray-400 dark:text-gray-500 dark:text-gray-400">
                        {news.date}
                      </p>
                    </div>
                  </a>
                ))
              )}
            </div>
          </div>
        )}

        {/* Map Tab */}
        {tab === "map" && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 flex flex-col gap-6">
            <div>
              <h2 className="text-xl md:text-2xl font-extrabold text-gray-900 dark:text-white tracking-tight flex items-center gap-2">
                <Map className="h-6 w-6 text-red-500" /> 전국 질병 발생 현황
              </h2>
              <p className="text-sm md:text-base text-gray-500 dark:text-gray-400 mt-1 font-medium">
                구제역 및 럼피스킨 발생 농가 반경 10km 통제 구역
              </p>
            </div>

            <div className="bg-slate-100 dark:bg-slate-800 rounded-[2rem] w-full min-h-[400px] md:min-h-[500px] border border-gray-200 dark:border-slate-700 relative overflow-hidden shadow-inner flex items-center justify-center pointer-events-none">
              {/* Aesthetic Map Background Mock */}
              <div className="absolute inset-0 opacity-10 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-gray-900 via-transparent to-transparent" />
              <MapPin
                className="absolute top-[40%] text-slate-300 dark:text-slate-600/50 w-full h-[80%]"
                strokeWidth={0.5}
              />

              {/* Map Pins */}
              {/* Pin 1 (Kimcheon) */}
              <div className="absolute top-[45%] left-[60%] flex flex-col items-center">
                <div className="relative">
                  <div className="w-6 h-6 bg-red-500/20 rounded-full animate-ping absolute" />
                  <div className="w-6 h-6 bg-red-500 rounded-full border-2 border-white shadow-md relative z-10" />
                </div>
                <span className="text-sm font-bold text-gray-800 dark:text-gray-200 mt-1 bg-white dark:bg-slate-900/70 px-2 py-0.5 rounded-md backdrop-blur-md">
                  김천 (10km 통제)
                </span>
              </div>

              {/* Pin 2 (Cheongju) */}
              <div className="absolute top-[35%] left-[45%] flex flex-col items-center">
                <div className="relative">
                  <div className="w-6 h-6 bg-red-500/20 rounded-full animate-ping absolute" />
                  <div className="w-6 h-6 bg-red-500 rounded-full border-2 border-white shadow-md relative z-10" />
                </div>
                <span className="text-sm font-bold text-gray-800 dark:text-gray-200 mt-1 bg-white dark:bg-slate-900/70 px-2 py-0.5 rounded-md backdrop-blur-md">
                  청주 (10km 통제)
                </span>
              </div>

              {/* Pin 3 (Home Farm) */}
              <div className="absolute top-[48%] left-[65%] flex flex-col items-center">
                <div className="relative">
                  <div className="w-6 h-6 bg-green-500 rounded-full border-2 border-white shadow-md relative z-10 flex items-center justify-center">
                    <span className="text-white text-[10px]">🏠</span>
                  </div>
                </div>
                <span className="text-[12px] font-bold text-green-700 dark:text-[#4ADE80] mt-1 bg-white dark:bg-slate-900/70 px-2 py-0.5 rounded-md backdrop-blur-md border border-green-200 dark:border-green-800/50">
                  우리 농장 (경산)
                </span>
              </div>
            </div>

            {/* Clickable List */}
            <div className="flex flex-col gap-3">
              <button
                onClick={() => setSelectedDisease(diseaseData["kimcheon"])}
                className="w-full bg-white dark:bg-slate-800 p-5 pt-8 h-auto min-h-[120px] rounded-[2rem] border border-gray-200 dark:border-slate-700 shadow-sm flex items-center justify-between active:scale-[0.98] transition-transform text-left"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-900/40 flex items-center justify-center shrink-0">
                    <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
                  </div>
                  <span className="text-lg md:text-xl font-bold text-gray-900 dark:text-white leading-tight flex flex-col gap-1">
                    🚨 경북 김천시 럼피스킨 발생
                    <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
                      발생일자: 2024년 10월 12일
                    </span>
                  </span>
                </div>
                <ChevronRight className="w-6 h-6 text-gray-400" />
              </button>

              <button
                onClick={() => setSelectedDisease(diseaseData["cheongju"])}
                className="w-full bg-white dark:bg-slate-800 p-5 pt-8 min-h-[120px] h-auto rounded-[2rem] border border-gray-200 dark:border-slate-700 shadow-sm flex items-center justify-between active:scale-[0.98] transition-transform text-left"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-900/40 flex items-center justify-center shrink-0">
                    <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
                  </div>
                  <span className="text-lg md:text-xl font-bold text-gray-900 dark:text-white leading-tight flex flex-col gap-1">
                    🚨 충북 청주시 구제역 발생
                    <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
                      발생일자: 2024년 10월 05일
                    </span>
                  </span>
                </div>
                <ChevronRight className="w-6 h-6 text-gray-400" />
              </button>
            </div>

            {/* Teacher Guide */}
            <div className="bg-slate-50 dark:bg-slate-800/50 p-5 rounded-2xl border border-gray-200 dark:border-slate-700 shadow-sm">
              <h4 className="font-bold text-gray-700 dark:text-gray-300 text-sm mb-2">
                티차장 가이드
              </h4>
              <p className="text-[14px] font-medium leading-relaxed text-gray-600 dark:text-gray-400 break-keep">
                타 지역 입식이나 가축시장 방문 전 방역 지대를 반드시 확인하소!
                겹치는 동선이 있다면 일정을 미루는 것이 좋습니다.
              </p>
            </div>

            {/* Detailed Disease Modal */}
            {selectedDisease && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-in fade-in zoom-in duration-200">
                <div className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-sm overflow-y-auto no-scrollbar max-h-[85vh] shadow-2xl relative border-2 border-red-500/30 flex flex-col pointer-events-auto">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedDisease(null);
                    }}
                    className="absolute top-2 right-2 bg-red-100 hover:bg-red-200 dark:bg-red-900/50 dark:hover:bg-red-900 text-red-600 dark:text-red-400 rounded-full w-12 h-12 flex items-center justify-center transition-colors z-10"
                  >
                    <X className="h-5 w-5" />
                  </button>
                  <div className="bg-red-50 dark:bg-red-900/20 p-5 border-b border-red-100 dark:border-red-900/50">
                    <h3 className="text-xl font-extrabold text-red-700 dark:text-red-400 pr-8">
                      {selectedDisease.location} 방역 발생 상세
                    </h3>
                  </div>
                  <div className="p-6 space-y-5">
                    <div>
                      <span className="text-sm font-bold text-gray-500 dark:text-gray-400 mb-1 block">
                        질병명
                      </span>
                      <span className="text-xl font-extrabold text-gray-900 dark:text-white leading-tight">
                        {selectedDisease.disease}
                      </span>
                    </div>
                    <div>
                      <span className="text-sm font-bold text-gray-500 dark:text-gray-400 mb-1 block">
                        발생 일시
                      </span>
                      <span className="text-lg font-bold text-gray-900 dark:text-white">
                        {selectedDisease.date}
                      </span>
                    </div>
                    <div>
                      <span className="text-sm font-bold text-gray-500 dark:text-gray-400 mb-1 block">
                        발생 축종
                      </span>
                      <span className="text-lg font-bold text-gray-900 dark:text-white">
                        {selectedDisease.animalType}
                      </span>
                    </div>
                    <div>
                      <span className="text-sm font-bold text-gray-500 dark:text-gray-400 mb-1 block">
                        조치 상황
                      </span>
                      <span className="text-lg font-bold text-red-600 dark:text-red-400 leading-tight">
                        {selectedDisease.action}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Education Tab */}
        {tab === "education" && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl md:text-2xl font-extrabold text-gray-900 dark:text-white tracking-tight flex items-center gap-2">
                  <GraduationCap className="h-7 w-7 text-main-deep dark:text-[#4ADE80]" />{" "}
                  내 주변 교육/행사 리스트
                </h2>
                <p className="text-sm md:text-base text-gray-500 dark:text-gray-400 mt-1 font-medium">
                  GPS 기반 농사로/지자체 맞춤 교육 일정
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 mb-6 p-4 bg-gray-50 dark:bg-slate-800/50 rounded-2xl border border-gray-100 dark:border-slate-700">
              <span className="text-sm font-bold text-gray-500 dark:text-gray-400 mr-2 flex items-center gap-1">
                <Navigation className="w-4 h-4" /> 현재 위치: 경산시
              </span>
              {[
                { label: "30km", value: 30 },
                { label: "50km", value: 50 },
                { label: "100km", value: 100 },
                { label: "전국", value: Infinity },
              ].map((opt) => (
                <button
                  key={opt.label}
                  onClick={() => setEduRadius(opt.value)}
                  className={cn(
                    "px-4 py-2 rounded-xl text-[15px] font-bold transition-all",
                    eduRadius === opt.value
                      ? "bg-main-deep text-white shadow-md"
                      : "bg-white dark:bg-slate-700 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-600 border border-gray-200 dark:border-slate-600",
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="space-y-6">
              {allEducationData
                .filter((edu) => edu.distance <= eduRadius)
                .sort((a, b) => a.distance - b.distance)
                .map((edu, idx) => (
                  <div
                    key={idx}
                    className="bg-white dark:bg-slate-800 p-6 md:p-8 rounded-[2rem] border border-gray-100 dark:border-slate-700 shadow-[0_4px_20px_rgb(0,0,0,0.02)] transition-all hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] dark:hover:shadow-[0_8px_30px_rgb(0,0,0,0.3)]"
                  >
                    <div className="flex flex-col md:flex-row md:justify-between items-start md:items-center gap-4 mb-4 flex-wrap">
                      <div className="flex items-center gap-3 flex-wrap">
                        <span className="text-3xl shrink-0 leading-none">
                          {edu.icon}
                        </span>
                        <h3 className="text-[17px] md:text-xl font-extrabold text-gray-900 dark:text-white leading-tight break-keep">
                          {edu.title}
                        </h3>
                      </div>
                      <div
                        className={cn(
                          "px-4 py-1.5 text-[15px] font-bold rounded-xl whitespace-nowrap w-full md:w-auto text-center shrink-0",
                          edu.status === "접수중"
                            ? "bg-main-deep/10 text-main-deep dark:text-[#4ADE80] dark:bg-green-500/20 dark:text-[#4ADE80]"
                            : "bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-300",
                        )}
                      >
                        {edu.status}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-y-3 gap-x-4 mt-5 pb-6 border-b border-gray-100 dark:border-slate-700">
                      <div className="flex items-start md:items-center gap-2 text-gray-600 dark:text-gray-400 font-bold text-[15px]">
                        <BookOpen className="h-5 w-5 shrink-0 text-gray-400 mt-0.5 md:mt-0" />{" "}
                        <span className="break-keep">{edu.org}</span>
                      </div>
                      <div className="flex items-start md:items-center gap-2 text-gray-600 dark:text-gray-400 font-bold text-[15px]">
                        <Phone className="h-5 w-5 shrink-0 text-gray-400 mt-0.5 md:mt-0" />{" "}
                        <span>{edu.phone}</span>
                      </div>
                      <div className="flex items-start md:items-center gap-2 text-gray-600 dark:text-gray-400 font-bold text-[15px]">
                        <Calendar className="h-5 w-5 shrink-0 text-gray-400 mt-0.5 md:mt-0" />{" "}
                        <span>{edu.date}</span>
                      </div>
                      <div className="flex items-start md:items-center gap-2 text-gray-600 dark:text-gray-400 font-bold text-[15px]">
                        <Clock className="h-5 w-5 shrink-0 text-gray-400 mt-0.5 md:mt-0" />{" "}
                        <span>{edu.time}</span>
                      </div>
                      <div className="flex items-start md:items-center gap-2 text-gray-600 dark:text-gray-400 font-bold text-[15px] col-span-1 md:col-span-2">
                        <MapPin className="h-5 w-5 shrink-0 text-gray-400 mt-0.5 md:mt-0" />{" "}
                        <span className="break-keep">
                          {edu.address}{" "}
                          <span className="text-main-deep dark:text-[#4ADE80] font-bold ml-1">
                            ({edu.distance}km 거리)
                          </span>
                        </span>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-col sm:flex-row gap-3 mt-6">
                      <a
                        href={`tel:${edu.phone}`}
                        className="flex-1 flex items-center justify-center gap-2 bg-slate-50 dark:bg-slate-700/50 hover:bg-slate-100 dark:hover:bg-slate-700 text-gray-800 dark:text-white px-5 py-4 rounded-2xl text-[16px] font-extrabold transition-colors border border-slate-200 dark:border-slate-600 min-h-[56px] h-auto text-center break-keep"
                      >
                        ☎️ 전화 문의하기
                      </a>
                      <button
                        onClick={() => {
                          try {
                            const savedTasks =
                              localStorage.getItem("farm_tasks");
                            const tasks = savedTasks
                              ? JSON.parse(savedTasks)
                              : [];

                            // Extract just the start date if it's a range
                            const startDate = edu.date.substring(0, 10);

                            tasks.push({
                              id: Date.now(),
                              title: edu.title,
                              type: "교육",
                              icon: "📚",
                              color: "bg-purple-100 text-purple-700",
                              completed: false,
                              date: startDate,
                            });

                            localStorage.setItem(
                              "farm_tasks",
                              JSON.stringify(tasks),
                            );
                            setToastMessage(
                              "✅ 스마트 장부에 교육 일정이 성공적으로 추가되었습니다.",
                            );
                            setTimeout(() => setToastMessage(null), 3000);
                          } catch (e) {
                            console.error("Failed to add task", e);
                          }
                        }}
                        className="flex-1 flex items-center justify-center gap-2 bg-main-deep text-white hover:bg-main-deep/90 px-5 py-4 rounded-2xl text-[16px] font-extrabold shadow-md transition-all active:scale-[0.98]"
                      >
                        📅 내 장부에 일정 추가
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}
      </div>

      {showMarketModal && selectedMarketDate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/60 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-white dark:bg-slate-800 w-full max-w-md rounded-[2rem] p-6 shadow-2xl animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-xl font-extrabold text-gray-900 dark:text-white mb-1">
                  {currentMarket.name} 우시장 상세정보
                </h3>
                <p className="text-main-deep dark:text-[#4ADE80] font-bold text-sm">
                  {format(selectedMarketDate, "yyyy년 MM월 dd일")} 개장
                </p>
              </div>
              <button
                onClick={() => setShowMarketModal(false)}
                className="flex items-center justify-center min-w-[48px] min-h-[48px] p-4 -mr-4 -mt-4 text-gray-400 hover:text-gray-600 dark:text-gray-300 dark:hover:text-gray-200 mt-1"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </div>

            <div className="space-y-4 mt-6">
              <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl border border-gray-100 dark:border-slate-800">
                <div className="flex items-center gap-3 mb-2">
                  <Clock className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                  <span className="font-bold text-gray-700 dark:text-gray-300">
                    운영 시간
                  </span>
                </div>
                <p className="text-[15px] text-gray-900 dark:text-white font-medium pl-8">
                  {currentMarket.time}
                </p>
              </div>

              <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl border border-gray-100 dark:border-slate-800">
                <div className="flex items-center gap-3 mb-2">
                  <BookOpen className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                  <span className="font-bold text-gray-700 dark:text-gray-300">
                    경매 특징
                  </span>
                </div>
                <p className="text-[15px] text-gray-900 dark:text-white font-medium pl-8">
                  {currentMarket.note}
                </p>
              </div>

              <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl border border-gray-100 dark:border-slate-800">
                <div className="flex items-center gap-3 mb-2">
                  <MapPin className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                  <span className="font-bold text-gray-700 dark:text-gray-300">
                    우시장 위치
                  </span>
                </div>
                <p className="text-[15px] text-gray-900 dark:text-white font-medium pl-8 mb-3">
                  {currentMarket.address}
                </p>
                <a
                  href={`tel:${currentMarket.phone}`}
                  className="w-full bg-main-deep text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-main-deep/90 transition-colors"
                >
                  <Phone className="w-4 h-4" /> 우시장 전화걸기{" "}
                  {currentMarket.phone}
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {toastMessage && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[100] bg-gray-900 text-white px-6 py-4 rounded-full shadow-lg font-bold flex items-center gap-3 animate-in fade-in slide-in-from-bottom-5">
          {toastMessage}
        </div>
      )}
    </div>
  );
}
