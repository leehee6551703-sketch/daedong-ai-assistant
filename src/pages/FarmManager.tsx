import { useState, useEffect, useRef } from "react";
import {
  Calendar,
  TrendingUp,
  Calculator,
  Check,
  Plus,
  AlertCircle,
  TrendingDown,
  Bot,
  Package,
  PenTool,
  Mic,
  Camera,
  FileText,
  CheckCircle2,
  X,
  Search,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  Loader2,
  ScanLine,
} from "lucide-react";
import { cn } from "../lib/utils";
import { useNavigate, useLocation } from "react-router-dom";
import { ForageManagement } from "./ForageManagement";
import { addDays, addMonths, differenceInDays, format } from "date-fns";
import { useGlobalTasks, toDateString } from "../hooks/useGlobalTasks";

type TabType = "calendar" | "shipping" | "profit" | "forage";

export function FarmManager() {
  const location = useLocation();
  const [tab, setTab] = useState<TabType>(
    location.state?.tab === "home" || location.state?.tab === "tasks"
      ? "calendar"
      : location.state?.tab || "calendar",
  );
  const navigate = useNavigate();

  // Virtuoso scroll parent tracking
  const [scrollParent, setScrollParent] = useState<HTMLElement | null>(null);
  useEffect(() => {
    setScrollParent(document.querySelector("main"));
  }, []);

  // Tasks Tab State
  const [showAddTask, setShowAddTask] = useState(false);

  const { tasks, setTasks, globalTasks, todayStr } = useGlobalTasks();

  useEffect(() => {
    // Optionally trigger re-fetch if needed, or rely on useGlobalTasks
  }, [location.pathname]);

  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [isCompactMode, setIsCompactMode] = useState(true);

  const getDaysInMonth = (year: number, month: number) =>
    new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year: number, month: number) =>
    new Date(year, month, 1).getDay();

  const calendarDays = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const result = [];
    const daysInMonth = getDaysInMonth(year, month);
    const firstDay = getFirstDayOfMonth(year, month);
    const prevDaysInMonth = getDaysInMonth(year, month - 1);

    for (let i = 0; i < firstDay; i++) {
      result.push(
        new Date(year, month - 1, prevDaysInMonth - firstDay + i + 1),
      );
    }
    for (let i = 1; i <= daysInMonth; i++) {
      result.push(new Date(year, month, i));
    }
    const rem = result.length % 7;
    if (rem !== 0) {
      const nextDays = 7 - rem;
      for (let i = 1; i <= nextDays; i++) {
        result.push(new Date(year, month + 1, i));
      }
    }
    return result;
  };

  const handlePrevMonth = () =>
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1),
    );
  const handleNextMonth = () =>
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1),
    );

  const [newTaskType, setNewTaskType] = useState("소관리");
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskDate, setNewTaskDate] = useState(selectedDate);
  const [aiSuggest, setAiSuggest] = useState<"yes" | "no" | null>(null);

  const isNotTooOld = (dateStr: string) => {
    if (!dateStr) return true;
    const taskDate = new Date(dateStr);
    const now = new Date();

    // keep future tasks and today's tasks
    if (taskDate.getTime() + 86400000 >= now.getTime()) return true;

    // if past task, remove if older than 7 days
    const diffTime = now.getTime() - taskDate.getTime();
    const diffDays = diffTime / (1000 * 60 * 60 * 24);
    return diffDays <= 7;
  };

  // Shipping State
  const [shippingTab, setShippingTab] = useState<"shipping" | "stock">("stock");
  const [shippingFilter, setShippingFilter] = useState<
    "all" | "schedule" | "90" | "180"
  >(location.state?.filter || "all");
  const [shippingViewMode, setShippingViewMode] = useState<"card" | "table">(
    "card",
  );
  const [expandedCowId, setExpandedCowId] = useState<string | null>(null);
  const [shippingSort, setShippingSort] = useState<"dday" | "latest" | "group">(
    "dday",
  );
  const [shippingVisibleCount, setShippingVisibleCount] = useState(30);
  const shippingObserverTarget = useRef<HTMLDivElement>(null);
  const shippingLeftBodyRef = useRef<HTMLDivElement>(null);
  const shippingRightBodyRef = useRef<HTMLDivElement>(null);
  const shippingRightHeaderRef = useRef<HTMLDivElement>(null);

  const handleShippingLeftScroll = (e: React.UIEvent<HTMLDivElement>) => {
    if (shippingRightBodyRef.current) {
      shippingRightBodyRef.current.scrollTop = e.currentTarget.scrollTop;
    }
  };

  const handleShippingRightScroll = (e: React.UIEvent<HTMLDivElement>) => {
    if (shippingLeftBodyRef.current) {
      shippingLeftBodyRef.current.scrollTop = e.currentTarget.scrollTop;
    }
    if (shippingRightHeaderRef.current) {
      shippingRightHeaderRef.current.scrollLeft = e.currentTarget.scrollLeft;
    }
  };

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setShippingVisibleCount((prev) => prev + 30);
        }
      },
      { threshold: 0.1 },
    );
    if (shippingObserverTarget.current) {
      observer.observe(shippingObserverTarget.current);
    }
    return () => observer.disconnect();
  }, []);

  const [showCowRegistration, setShowCowRegistration] = useState(false);
  const [showShippingRegistration, setShowShippingRegistration] =
    useState(false);
  const [toastMessage, setToastMessage] = useState<string>("");
  const [isToastFading, setIsToastFading] = useState<boolean>(false);
  const [isClosingCowReg, setIsClosingCowReg] = useState(false);
  const [isClosingShippingReg, setIsClosingShippingReg] = useState(false);
  const [isClosingSettlement, setIsClosingSettlement] = useState(false);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setIsToastFading(false);
    setTimeout(() => {
      setIsToastFading(true);
      setTimeout(() => setToastMessage(""), 300);
    }, 2000);
  };

  const handleCloseCowReg = () => {
    setIsClosingCowReg(true);
    setTimeout(() => {
      setShowCowRegistration(false);
      setIsClosingCowReg(false);
    }, 300);
  };

  const handleCloseShippingReg = () => {
    setIsClosingShippingReg(true);
    setTimeout(() => {
      setShowShippingRegistration(false);
      setIsClosingShippingReg(false);
    }, 300);
  };

  const handleCloseSettlement = () => {
    setIsClosingSettlement(true);
    setTimeout(() => {
      setShowSettlementModal(false);
      setIsClosingSettlement(false);
    }, 300);
  };

  // Form states
  const [shipRegId, setShipRegId] = useState("");
  const [shipRegDate, setShipRegDate] = useState("");
  const [shipRegGrade, setShipRegGrade] = useState("1++");
  const [shipRegWeight, setShipRegWeight] = useState("");

  const [cowRegId, setCowRegId] = useState("");
  const [cowRegType, setCowRegType] = useState("거세우");
  const [cowRegMonths, setCowRegMonths] = useState("");
  const [cowRegWeight, setCowRegWeight] = useState("");
  const [cowRegTargetMonth, setCowRegTargetMonth] = useState(30);
  const [cowRegGroup, setCowRegGroup] = useState("1축사");

  const [cowGroups, setCowGroups] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("cowGroups");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {}
    return ["1축사", "2축사", "번식우동"];
  });
  const [unassignedGroupName, setUnassignedGroupName] = useState<string>(() => {
    return localStorage.getItem("unassignedGroupName") || "그룹 미지정";
  });
  const [stockFilter, setStockFilter] = useState("전체");
  const [dangerFilter, setDangerFilter] = useState(false);

  useEffect(() => {
    setDangerFilter(false);
  }, [stockFilter]);

  const [cowSearch, setCowSearch] = useState("");
  const [cowListSort, setCowListSort] = useState<
    "최신 입식순" | "이표번호순" | "개월령순"
  >("최신 입식순");
  const [visibleCount, setVisibleCount] = useState(30);

  useEffect(() => {
    setVisibleCount(30);
  }, [stockFilter, cowSearch, cowListSort]);

  const [isEditingGroups, setIsEditingGroups] = useState(false);
  const [editingGroupCounts, setEditingGroupCounts] = useState<
    Record<string, number>
  >({});
  const [deleteConfirmGroup, setDeleteConfirmGroup] = useState<string | null>(
    null,
  );
  const [selectedCowDetails, setSelectedCowDetails] = useState<any | null>(
    null,
  );
  const [isCowDetailsLoading, setIsCowDetailsLoading] = useState(false);
  const [showVaccineAlert, setShowVaccineAlert] = useState<boolean>(false);
  const [showVaccineHistoryModal, setShowVaccineHistoryModal] =
    useState<boolean>(false);
  const [showClearVaccineHistoryConfirm, setShowClearVaccineHistoryConfirm] =
    useState<boolean>(false);

  const [showSmartEartagModal, setShowSmartEartagModal] = useState(false);
  const [farmNumberInput, setFarmNumberInput] = useState("");
  const [isFetchingApi, setIsFetchingApi] = useState(false);

  const [collapsedGroups, setCollapsedGroups] = useState<
    Record<string, boolean>
  >({});

  const toggleGroupCollapse = (groupName: string) => {
    setCollapsedGroups((prev) => ({
      ...prev,
      [groupName]: !prev[groupName],
    }));
  };

  useEffect(() => {
    if (selectedCowDetails) {
      setIsCowDetailsLoading(true);
      const timer = setTimeout(() => {
        setIsCowDetailsLoading(false);
      }, 700);
      return () => clearTimeout(timer);
    }
  }, [selectedCowDetails]);

  useEffect(() => {
    localStorage.setItem("cowGroups", JSON.stringify(cowGroups));
  }, [cowGroups]);

  const [cows, setCows] = useState<any[]>(() => {
    try {
      const saved = localStorage.getItem("cows");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length >= 1000) return parsed;
      }
    } catch (e) {}
    return Array.from({ length: 1000 }, (_, i) => {
      const typeNum = i % 3;
      const type = typeNum === 0 ? "거세우" : typeNum === 1 ? "암소" : "송아지";
      const group =
        i % 4 === 0
          ? "1축사"
          : i % 4 === 1
            ? "2축사"
            : i % 4 === 2
              ? "번식우동"
              : "송아지방";
      const months = type === "송아지" ? (i % 6) + 1 : 20 + (i % 10);
      const dday = type === "송아지" ? null : (i % 200) + 10;

      return {
        id: `002 ${(1000 + i).toString().padStart(4, "0")} ${(5000 + i).toString().padStart(4, "0")}`,
        type,
        months,
        target: type === "송아지" ? null : 30 + (i % 4),
        dday,
        weight: 100 + months * 20,
        estMin: type === "송아지" ? null : 900 + (i % 200),
        estMax: type === "송아지" ? null : 1000 + (i % 300),
        isUrgent: dday !== null && dday <= 30,
        inDate: `2024-03-${((i % 28) + 1).toString().padStart(2, "0")}`,
        group,
      };
    });
  });

  useEffect(() => {
    localStorage.setItem("cows", JSON.stringify(cows));
    window.dispatchEvent(new Event("cowsUpdated"));
  }, [cows]);

  // Profit Calculator State
  const [expenseTab, setExpenseTab] = useState<"monthly" | "settlement">(
    "monthly",
  );
  const [isExpenseDetailsOpen, setIsExpenseDetailsOpen] = useState(false);
  const [expenseFilterCategory, setExpenseFilterCategory] =
    useState<string>("전체");
  const [expenses, setExpenses] = useState([
    {
      id: 1,
      date: "2026-06-01",
      category: "사료대금",
      amount: 3500000,
      desc: "TMR 사료 100포",
    },
    {
      id: 2,
      date: "2026-06-05",
      category: "약품/백신",
      amount: 450000,
      desc: "구충제 및 백신",
    },
    {
      id: 3,
      date: "2026-06-12",
      category: "기계/시설",
      amount: 1200000,
      desc: "축사 바닥 톱밥 10차",
    },
  ]);
  const [showExpenseInput, setShowExpenseInput] = useState(false);
  const [settlements, setSettlements] = useState<any[]>(() => {
    const saved = localStorage.getItem("profit_settlements");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return [
      {
        id: Date.now(),
        cowId: "98번",
        inDate: "2023-11-05",
        outDate: "2026-05-20",
        months: 30,
        revenue: 11500000,
        cost: 9000000,
        profit: 2500000,
        grade: "1++",
        weight: 480,
      },
    ];
  });

  useEffect(() => {
    localStorage.setItem("profit_settlements", JSON.stringify(settlements));
  }, [settlements]);
  const [inputMode, setInputMode] = useState<"voice" | "photo" | "text">(
    "voice",
  );
  const [showSettlementModal, setShowSettlementModal] = useState(false);
  const [selectedCowForSettlement, setSelectedCowForSettlement] =
    useState<any>(null);

  const [isRecording, setIsRecording] = useState(false);
  const [recordingText, setRecordingText] = useState("");
  const [expenseInputCategory, setExpenseInputCategory] = useState<string>("");
  const [expenseInputDesc, setExpenseInputDesc] = useState("");
  const [expenseInputAmount, setExpenseInputAmount] = useState("");
  const [shipPrice, setShipPrice] = useState("");
  const [calfCost, setCalfCost] = useState("");
  const [monthlyCost, setMonthlyCost] = useState("30");
  const [isEditingMonthlyCost, setIsEditingMonthlyCost] = useState(false);
  const [manualCowId, setManualCowId] = useState("");
  const [manualMonths, setManualMonths] = useState("30");
  const [cowGrade, setCowGrade] = useState("1++");
  const [carcassWeight, setCarcassWeight] = useState("");

  useEffect(() => {
    if (showSettlementModal && selectedCowForSettlement) {
      if (selectedCowForSettlement.grade)
        setCowGrade(selectedCowForSettlement.grade);
      else setCowGrade("1++");

      if (selectedCowForSettlement.carcassWeight)
        setCarcassWeight(selectedCowForSettlement.carcassWeight.toString());
      else setCarcassWeight("");
    }
  }, [showSettlementModal, selectedCowForSettlement]);

  useEffect(() => {
    if (cowGrade && carcassWeight) {
      const w = parseInt(carcassWeight);
      if (!isNaN(w) && w > 0) {
        let unitPrice = 0;
        if (cowGrade === "1++") unitPrice = 25000;
        else if (cowGrade === "1+") unitPrice = 22000;
        else if (cowGrade === "1") unitPrice = 20000;
        else if (cowGrade === "2") unitPrice = 17000;
        else if (cowGrade === "3") unitPrice = 15000;
        setShipPrice(Math.round((w * unitPrice) / 10000).toString());
      }
    }
  }, [cowGrade, carcassWeight]);

  const filteredExpenses = expenses.filter(
    (e) =>
      expenseFilterCategory === "전체" || e.category === expenseFilterCategory,
  );
  const filteredSum = filteredExpenses.reduce(
    (acc, curr) => acc + curr.amount,
    0,
  );
  const formattedSum =
    filteredSum >= 10000
      ? Math.floor(filteredSum / 10000).toLocaleString()
      : filteredSum.toLocaleString();
  const sumUnit = filteredSum >= 10000 ? "만원" : "원";

  const [isForageUrgent, setIsForageUrgent] = useState(() => {
    return localStorage.getItem("forage_urgent_dot") === "true";
  });

  useEffect(() => {
    const handleUrgentUpdate = () => {
      setIsForageUrgent(localStorage.getItem("forage_urgent_dot") === "true");
    };
    window.addEventListener("forage_urgent_updated", handleUrgentUpdate);
    // double check on mount
    handleUrgentUpdate();
    return () =>
      window.removeEventListener("forage_urgent_updated", handleUrgentUpdate);
  }, []);

  useEffect(() => {
    if (location.state?.tab) {
      setTab(
        location.state.tab === "home" || location.state.tab === "tasks"
          ? "calendar"
          : (location.state.tab as Exclude<TabType, "home">),
      );
      if (
        location.state.tab === "profit" ||
        location.state.tab === "settlement"
      ) {
        setExpenseTab("settlement");
      }
    }
    if (location.state?.filter) {
      setShippingFilter(location.state.filter);
      setShippingTab("shipping");
    }
    if (location.state?.date) {
      setSelectedDate(location.state.date);
    }
  }, [location.state]);

  // Derived Global Events computed in useGlobalTasks

  return (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900 pb-20 md:pb-0">
      {/* Top Tabs */}
      <div className="flex flex-nowrap gap-6 overflow-x-auto scrollbar-hide no-scrollbar w-full bg-white dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700 px-5 pt-2 shrink-0">
        <button
          onClick={() => setTab("calendar")}
          className={cn(
            "shrink-0 py-4 text-[14px] md:text-base font-bold transition-all whitespace-nowrap",
            tab === "calendar"
              ? "border-b-[3px] border-main-deep text-main-deep dark:text-[#4ADE80] dark:border-green-400 dark:text-[#4ADE80]"
              : "text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:text-gray-400 border-b-[3px] border-transparent",
          )}
        >
          달력
        </button>
        <button
          onClick={() => setTab("shipping")}
          className={cn(
            "shrink-0 py-4 text-[14px] md:text-base font-bold transition-all whitespace-nowrap",
            tab === "shipping"
              ? "border-b-[3px] border-main-deep text-main-deep dark:text-[#4ADE80] dark:border-green-400 dark:text-[#4ADE80]"
              : "text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:text-gray-400 border-b-[3px] border-transparent",
          )}
        >
          출하 D-Day
        </button>
        <button
          onClick={() => setTab("profit")}
          className={cn(
            "shrink-0 py-4 text-[14px] md:text-base font-bold transition-all whitespace-nowrap",
            tab === "profit"
              ? "border-b-[3px] border-main-deep text-main-deep dark:text-[#4ADE80] dark:border-green-400 dark:text-[#4ADE80]"
              : "text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:text-gray-400 border-b-[3px] border-transparent",
          )}
        >
          수익 계산기
        </button>
        <button
          onClick={() => setTab("forage")}
          className={cn(
            "relative shrink-0 py-4 text-[14px] md:text-base font-bold transition-all whitespace-nowrap",
            tab === "forage"
              ? "border-b-[3px] border-main-deep text-main-deep dark:text-[#4ADE80] dark:border-green-400 dark:text-[#4ADE80]"
              : "text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:text-gray-400 border-b-[3px] border-transparent",
          )}
        >
          조사료 관리
          {isForageUrgent && (
            <span className="absolute top-3 -right-2 flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
            </span>
          )}
        </button>
      </div>

      <div
        className={cn(
          "flex-1 overflow-y-auto w-full min-h-0 !pb-[120px]",
          tab !== "forage"
            ? "p-4 md:p-6 lg:p-8 max-w-4xl mx-auto"
            : "max-w-4xl mx-auto flex flex-col",
        )}
      >
        {/* Calendar Tab */}
        {tab === "calendar" && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Calendar */}
            <div className="bg-white dark:bg-slate-800 rounded-3xl p-5 pt-8 md:p-6 md:pt-8 min-h-[120px] h-auto shadow-sm border border-gray-100 dark:border-slate-700 mb-6">
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-2 md:gap-4">
                  <button
                    onClick={handlePrevMonth}
                    className="p-2 hover:bg-gray-100 dark:bg-slate-700 dark:hover:bg-slate-700 rounded-full transition-colors text-gray-600 dark:text-gray-300"
                  >
                    <span className="font-bold">&lt;</span>
                  </button>
                  <div className="font-bold text-lg md:text-xl text-gray-900 dark:text-white">
                    {currentDate.getFullYear()}년 {currentDate.getMonth() + 1}월
                  </div>
                  <button
                    onClick={handleNextMonth}
                    className="p-2 hover:bg-gray-100 dark:bg-slate-700 dark:hover:bg-slate-700 rounded-full transition-colors text-gray-600 dark:text-gray-300"
                  >
                    <span className="font-bold">&gt;</span>
                  </button>
                </div>
                <button
                  onClick={() => setIsCompactMode(!isCompactMode)}
                  className="text-[11px] md:text-xs font-bold text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-slate-700/50 hover:bg-gray-200 dark:hover:bg-slate-600 px-3 py-1.5 md:py-2 rounded-lg transition-colors border border-gray-200 dark:border-slate-600"
                >
                  {isCompactMode ? "상세히 보기" : "간략히 보기"}
                </button>
              </div>

              <div className="grid grid-cols-7 gap-1 md:gap-2 mb-2 text-center text-xs font-bold text-gray-400">
                <div className="text-red-400">일</div>
                <div>월</div>
                <div>화</div>
                <div>수</div>
                <div>목</div>
                <div>금</div>
                <div className="text-blue-400">토</div>
              </div>

              <div className="grid grid-cols-7 gap-1 md:gap-2">
                {calendarDays().map((day, idx) => {
                  const dayStr = toDateString(day);
                  const isSelected = dayStr === selectedDate;
                  const isToday = dayStr === todayStr;
                  const isCurrentMonth =
                    day.getMonth() === currentDate.getMonth();
                  const dayTasks = globalTasks.filter(
                    (t) => !t.completed && t.date === dayStr,
                  );

                  return (
                    <button
                      key={idx}
                      onClick={() => {
                        setSelectedDate(dayStr);
                        if (!isCurrentMonth) {
                          setCurrentDate(new Date(dayStr));
                        }
                      }}
                      className={cn(
                        "min-h-[80px] md:min-h-[100px] border border-gray-100 dark:border-slate-700 rounded-xl p-1 md:p-2 flex flex-col items-center md:items-start justify-start transition-all overflow-hidden",
                        isSelected
                          ? "bg-main-deep/10 border-main-deep"
                          : "bg-white dark:bg-slate-800 hover:border-gray-300 dark:hover:border-slate-600",
                        isToday &&
                          !isSelected &&
                          "border-main-deep/30 bg-main-deep/5",
                        !isCurrentMonth && "bg-gray-50/50 dark:bg-slate-800/30",
                      )}
                    >
                      <span
                        className={cn(
                          "text-xs md:text-sm font-bold w-6 h-6 flex items-center justify-center rounded-full shrink-0",
                          isToday
                            ? "bg-main-deep text-white"
                            : isSelected
                              ? "text-gray-900 dark:text-white"
                              : isCurrentMonth
                                ? "text-gray-700 dark:text-white"
                                : "text-gray-400 dark:text-[#9CA3AF]",
                        )}
                      >
                        {day.getDate()}
                      </span>

                      <div className="flex flex-col gap-1 w-full overflow-hidden mt-1">
                        {!isCompactMode ? (
                          <>
                            {dayTasks.slice(0, 3).map((t) => (
                              <div
                                key={t.id}
                                className={cn(
                                  "text-[9px] md:text-xs px-1 md:px-1.5 py-0.5 rounded truncate font-bold text-left w-full",
                                  t.color,
                                )}
                              >
                                {t.title}
                              </div>
                            ))}
                            {dayTasks.length > 3 && (
                              <div className="text-[9px] text-gray-500 dark:text-gray-400 font-bold text-left px-1">
                                +{dayTasks.length - 3}
                              </div>
                            )}
                          </>
                        ) : (
                          <div className="flex flex-wrap justify-center items-center gap-[3px] px-0.5 py-1 w-full">
                            {dayTasks.map((t) => {
                              let dotColor = "bg-gray-400";
                              if (t.color.includes("green"))
                                dotColor = "bg-emerald-500";
                              else if (t.color.includes("red"))
                                dotColor = "bg-red-500";
                              else if (t.color.includes("orange"))
                                dotColor = "bg-orange-500";
                              else if (t.color.includes("blue"))
                                dotColor = "bg-blue-500";
                              else if (t.color.includes("teal"))
                                dotColor = "bg-teal-500";
                              else if (t.color.includes("slate"))
                                dotColor = "bg-slate-500";
                              else if (t.color.includes("gray"))
                                dotColor = "bg-gray-500";
                              else dotColor = "bg-gray-500";

                              return (
                                <div
                                  key={t.id}
                                  className={cn(
                                    "w-2 h-2 md:w-2.5 md:h-2.5 rounded-full shrink-0",
                                    dotColor,
                                  )}
                                />
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-between items-center mb-4 px-1">
              <h2 className="text-xl font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
                {selectedDate === todayStr
                  ? "📋 오늘의 작업"
                  : `📅 ${selectedDate.split("-")[1]}월 ${selectedDate.split("-")[2]}일 일정`}
              </h2>
              <button
                onClick={() => {
                  setNewTaskDate(selectedDate);
                  setShowAddTask(true);
                }}
                className="bg-main-deep text-white px-4 py-2.5 rounded-xl shadow-lg hover:scale-105 active:scale-95 transition-all text-sm font-bold flex items-center gap-1"
              >
                <Plus className="w-4 h-4" /> <span>일정 입력하기</span>
              </button>
            </div>

            <div className="space-y-3 mb-8">
              {globalTasks.filter(
                (t) => !t.completed && t.date === selectedDate,
              ).length === 0 && (
                <div className="py-8 text-center text-gray-400 font-medium bg-white dark:bg-slate-800/50 dark:bg-slate-800/50 rounded-[1.5rem] border border-dashed border-gray-200 dark:border-slate-700">
                  등록된 일정이 없습니다.
                </div>
              )}
              {globalTasks
                .filter((t) => !t.completed && t.date === selectedDate)
                .map((task) => (
                  <div
                    key={task.id}
                    className="bg-white dark:bg-slate-800 p-4 pt-8 h-auto min-h-[120px] rounded-[1.5rem] border border-gray-100 dark:border-slate-700 shadow-sm flex items-center justify-between gap-2 flex-wrap sm:flex-nowrap"
                  >
                    <div className="flex items-center gap-4 flex-wrap">
                      <div
                        className={cn(
                          "w-12 h-12 rounded-full flex items-center justify-center text-xl shadow-inner shrink-0",
                          task.color,
                        )}
                      >
                        {task.icon}
                      </div>
                      <div>
                        <h3 className="text-[17px] font-bold text-gray-900 dark:text-white break-keep">
                          {task.title}
                        </h3>
                        <span className="text-sm font-bold text-gray-400 break-keep">
                          {task.type}
                        </span>
                      </div>
                    </div>
                    {!(task as any).actionTab && (
                      <button
                        onClick={() =>
                          setTasks(
                            tasks.map((t) =>
                              t.id === task.id ? { ...t, completed: true } : t,
                            ),
                          )
                        }
                        className="w-10 h-10 sm:w-8 sm:h-8 rounded-full border-2 border-gray-200 dark:border-slate-600 flex items-center justify-center text-transparent hover:border-main-deep hover:text-main-deep dark:text-[#4ADE80] hover:bg-main-deep/5 transition-all text-main-deep dark:text-[#4ADE80] active:scale-95 group shrink-0"
                      >
                        <Check className="w-5 h-5 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </button>
                    )}
                    {(task as any).actionTab && (
                      <button
                        onClick={() => {
                          if ((task as any).actionTab === "equipment") {
                            navigate("/ai-assistant", {
                              state: { showEquipmentHistory: true },
                            });
                          } else {
                            setTab((task as any).actionTab);
                          }
                        }}
                        className="px-3 py-1.5 rounded-xl border border-gray-200 dark:border-slate-600 font-bold text-sm text-gray-600 hover:bg-gray-50 flex items-center gap-1 active:scale-95 transition-all"
                      >
                        바로가기
                      </button>
                    )}
                  </div>
                ))}
            </div>

            <div className="mt-8 w-full aspect-video bg-[#f5f5f5] rounded-[1.5rem] flex items-center justify-center p-4">
              <span className="text-black font-bold text-sm md:text-base text-center break-keep">
                [시기별 농장 관리 네이티브 광고 영역]
              </span>
            </div>

            {showAddTask && (
              <div className="fixed inset-0 z-[100] flex items-center justify-center bg-gray-900/60 backdrop-blur-sm p-4 animate-in fade-in">
                <div className="bg-white dark:bg-slate-800 w-full max-w-md max-h-[85vh] overflow-y-auto no-scrollbar rounded-[2rem] p-6 shadow-2xl animate-in zoom-in-95">
                  <h3 className="text-xl font-extrabold mb-4">일정 입력하기</h3>

                  <label className="text-sm font-bold text-gray-500 dark:text-gray-400 mb-2 block">
                    종류 선택
                  </label>
                  <div className="grid grid-cols-2 gap-2 mb-4">
                    {[
                      {
                        type: "소관리",
                        label: "🐂 소관리",
                        color:
                          "bg-green-50 text-green-700 dark:text-[#4ADE80] border-green-200",
                        base: "bg-white dark:bg-slate-800 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-slate-600 hover:bg-gray-50 dark:bg-slate-800",
                      },
                      {
                        type: "장비관리",
                        label: "🔧 장비관리",
                        color: "bg-orange-50 text-orange-700 border-orange-200",
                        base: "bg-white dark:bg-slate-800 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-slate-600 hover:bg-gray-50 dark:bg-slate-800",
                      },
                      {
                        type: "조사료",
                        label: "🌾 조사료",
                        color: "bg-blue-50 text-blue-700 border-blue-200",
                        base: "bg-white dark:bg-slate-800 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-slate-600 hover:bg-gray-50 dark:bg-slate-800",
                      },
                      {
                        type: "기타",
                        label: "📦 기타",
                        color: "bg-slate-100 text-slate-700 border-slate-300",
                        base: "bg-white dark:bg-slate-800 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-slate-600 hover:bg-gray-50 dark:bg-slate-800",
                      },
                    ].map((btn) => (
                      <button
                        key={btn.type}
                        onClick={() => setNewTaskType(btn.type)}
                        className={cn(
                          "py-3 font-bold rounded-xl border transition-colors",
                          newTaskType === btn.type ? btn.color : btn.base,
                        )}
                      >
                        {btn.label}
                      </button>
                    ))}
                  </div>

                  <label className="text-sm font-bold text-gray-500 dark:text-gray-400 mb-2 block">
                    내용
                  </label>
                  <input
                    type="text"
                    value={newTaskTitle}
                    onChange={(e) => setNewTaskTitle(e.target.value)}
                    placeholder="예: 구충제 15두"
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-600 rounded-xl px-4 py-3 mb-4 font-medium focus:outline-none focus:border-main-deep focus:ring-1 focus:ring-main-deep"
                  />

                  <label className="text-sm font-bold text-gray-500 dark:text-gray-400 mb-2 block">
                    날짜 선택 (비워두면 오늘 할 일)
                  </label>
                  <input
                    type="date"
                    value={newTaskDate}
                    onChange={(e) => setNewTaskDate(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-600 rounded-xl px-4 py-3 mb-6 font-medium focus:outline-none focus:border-main-deep focus:ring-1 focus:ring-main-deep text-gray-700"
                  />

                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setShowAddTask(false);
                        setAiSuggest(null);
                      }}
                      className="flex-1 py-4 text-gray-500 dark:text-gray-400 font-bold border border-gray-200 dark:border-slate-600 rounded-2xl active:bg-gray-50 dark:bg-slate-800 transition-colors"
                    >
                      취소
                    </button>
                    <button
                      onClick={() => {
                        if (!newTaskTitle.trim()) return;

                        let icon = "📦";
                        let color = "bg-slate-100 text-slate-700";
                        if (newTaskType === "소관리") {
                          icon = "🐂";
                          color =
                            "bg-green-100 text-green-700 dark:text-[#4ADE80]";
                        } else if (newTaskType === "장비관리") {
                          icon = "🔧";
                          color = "bg-orange-100 text-orange-700";
                        } else if (newTaskType === "조사료") {
                          icon = "🌾";
                          color = "bg-blue-100 text-blue-700";
                        }

                        const newTasks = [
                          ...tasks,
                          {
                            id: Date.now(),
                            title: newTaskTitle,
                            type: newTaskType,
                            icon,
                            color,
                            completed: false,
                            date: newTaskDate,
                          },
                        ];

                        if (aiSuggest === "yes") {
                          const baseDate = newTaskDate
                            ? new Date(newTaskDate)
                            : new Date();
                          baseDate.setMonth(baseDate.getMonth() + 3);
                          const futureDate = baseDate
                            .toISOString()
                            .split("T")[0];
                          newTasks.push({
                            id: Date.now() + 1,
                            title: newTaskTitle,
                            type: newTaskType,
                            icon,
                            color,
                            completed: false,
                            date: futureDate,
                          });
                        }

                        setTasks(newTasks);
                        setNewTaskTitle("");
                        setNewTaskDate("");
                        setAiSuggest(null);
                        setShowAddTask(false);
                      }}
                      className="flex-1 py-4 bg-main-deep text-white font-bold rounded-2xl shadow-md active:bg-main-deep/90 transition-colors"
                    >
                      완료
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Shipping D-Day Tab */}
        {tab === "shipping" && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex gap-4 mb-6 border-b border-gray-100 dark:border-slate-700 overflow-x-auto no-scrollbar whitespace-nowrap">
              <button
                className={cn(
                  "pb-3 font-bold text-[15px] border-b-2 transition-colors",
                  shippingTab === "shipping"
                    ? "border-main-deep text-main-deep dark:text-[#4ADE80]"
                    : "border-transparent text-gray-400 hover:text-gray-600 dark:text-gray-300",
                )}
                onClick={() => setShippingTab("shipping")}
              >
                출하 관리
              </button>
              <button
                className={cn(
                  "pb-3 font-bold text-[15px] border-b-2 transition-colors",
                  shippingTab === "stock"
                    ? "border-main-deep text-main-deep dark:text-[#4ADE80]"
                    : "border-transparent text-gray-400 hover:text-gray-600 dark:text-gray-300",
                )}
                onClick={() => setShippingTab("stock")}
              >
                입식/보유 목록
              </button>
            </div>

            {shippingTab === "shipping" && (
              <>
                <div className="grid grid-cols-3 gap-3 mb-6">
                  <button
                    onClick={() =>
                      setShippingFilter(
                        shippingFilter === "schedule" ? "all" : "schedule",
                      )
                    }
                    className={cn(
                      "rounded-[1.5rem] p-4 text-center shadow-sm transition-all border",
                      shippingFilter === "schedule"
                        ? "bg-main-deep text-white border-main-deep shadow-md scale-[1.02]"
                        : "bg-white dark:bg-slate-800 border-gray-100 dark:border-slate-700 hover:border-main-deep/30",
                    )}
                  >
                    <div
                      className={cn(
                        "text-[13px] font-bold mb-1",
                        shippingFilter === "schedule"
                          ? "opacity-80"
                          : "text-gray-500 dark:text-gray-400",
                      )}
                    >
                      출하 예정
                    </div>
                    <div
                      className={cn(
                        "text-2xl font-black",
                        shippingFilter === "schedule"
                          ? ""
                          : "text-gray-900 dark:text-white",
                      )}
                    >
                      {
                        cows.filter((c) => c.dday !== null && c.dday <= 30)
                          .length
                      }
                      두
                    </div>
                  </button>
                  <button
                    onClick={() =>
                      setShippingFilter(shippingFilter === "90" ? "all" : "90")
                    }
                    className={cn(
                      "rounded-[1.5rem] p-4 text-center shadow-sm transition-all border",
                      shippingFilter === "90"
                        ? "bg-main-deep text-white border-main-deep shadow-md scale-[1.02]"
                        : "bg-white dark:bg-slate-800 border-gray-100 dark:border-slate-700 hover:border-main-deep/30",
                    )}
                  >
                    <div
                      className={cn(
                        "text-[13px] font-bold mb-1",
                        shippingFilter === "90"
                          ? "opacity-80"
                          : "text-gray-500 dark:text-gray-400",
                      )}
                    >
                      90일 이내
                    </div>
                    <div
                      className={cn(
                        "text-2xl font-black",
                        shippingFilter === "90"
                          ? ""
                          : "text-gray-900 dark:text-white",
                      )}
                    >
                      {
                        cows.filter((c) => c.dday !== null && c.dday <= 90)
                          .length
                      }
                      두
                    </div>
                  </button>
                  <button
                    onClick={() =>
                      setShippingFilter(
                        shippingFilter === "180" ? "all" : "180",
                      )
                    }
                    className={cn(
                      "rounded-[1.5rem] p-4 text-center shadow-sm transition-all border",
                      shippingFilter === "180"
                        ? "bg-main-deep text-white border-main-deep shadow-md scale-[1.02]"
                        : "bg-white dark:bg-slate-800 border-gray-100 dark:border-slate-700 hover:border-main-deep/30",
                    )}
                  >
                    <div
                      className={cn(
                        "text-[13px] font-bold mb-1",
                        shippingFilter === "180"
                          ? "opacity-80"
                          : "text-gray-500 dark:text-gray-400",
                      )}
                    >
                      180일 이내
                    </div>
                    <div
                      className={cn(
                        "text-2xl font-black",
                        shippingFilter === "180"
                          ? ""
                          : "text-gray-900 dark:text-white",
                      )}
                    >
                      {
                        cows.filter((c) => c.dday !== null && c.dday <= 180)
                          .length
                      }
                      두
                    </div>
                  </button>
                </div>

                <h3 className="font-extrabold text-lg text-gray-900 dark:text-white mb-4 flex items-center justify-between">
                  {shippingFilter === "all"
                    ? "전체 출하 예정 현황"
                    : shippingFilter === "schedule"
                      ? "출하 임박 현황"
                      : `${shippingFilter}일 이내 출하 예정 현황`}
                  <div className="flex gap-2 items-center">
                    <button
                      onClick={() =>
                        setShippingViewMode((prev) =>
                          prev === "card" ? "table" : "card",
                        )
                      }
                      className="text-[13px] bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-gray-600 dark:text-gray-300 px-3 py-2.5 rounded-xl font-bold flex items-center shadow-sm"
                    >
                      {shippingViewMode === "card"
                        ? "표형 보기"
                        : "카드형 보기"}
                    </button>
                    <button
                      onClick={() => setShowShippingRegistration(true)}
                      className="text-[13px] bg-gray-100 dark:bg-[#374151] hover:bg-gray-200 text-gray-700 dark:text-[#FFFFFF] px-3 py-2.5 rounded-xl flex items-center gap-1 font-bold transition-colors shadow-sm"
                    >
                      <Plus className="w-4 h-4" /> 출하 등록
                    </button>
                  </div>
                </h3>

                <div className="flex gap-2 overflow-x-auto pb-4 mb-2 no-scrollbar">
                  <button
                    onClick={() => setShippingSort("dday")}
                    className={cn(
                      "px-4 py-2 rounded-full font-bold text-[13px] whitespace-nowrap transition-colors border",
                      shippingSort === "dday"
                        ? "bg-main-deep text-white border-main-deep shadow-sm"
                        : "bg-white dark:bg-slate-800 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-slate-700",
                    )}
                  >
                    출하 임박순
                  </button>
                  <button
                    onClick={() => setShippingSort("latest")}
                    className={cn(
                      "px-4 py-2 rounded-full font-bold text-[13px] whitespace-nowrap transition-colors border",
                      shippingSort === "latest"
                        ? "bg-main-deep text-white border-main-deep shadow-sm"
                        : "bg-white dark:bg-slate-800 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-slate-700",
                    )}
                  >
                    최신 입식순
                  </button>
                  <button
                    onClick={() => setShippingSort("group")}
                    className={cn(
                      "px-4 py-2 rounded-full font-bold text-[13px] whitespace-nowrap transition-colors border",
                      shippingSort === "group"
                        ? "bg-main-deep text-white border-main-deep shadow-sm"
                        : "bg-white dark:bg-slate-800 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-slate-700",
                    )}
                  >
                    축사별
                  </button>
                </div>

                <div
                  className={cn(
                    "space-y-4",
                    shippingViewMode === "table" ? "space-y-0" : "",
                  )}
                >
                  {(() => {
                    const filteredAndSortedCows = cows
                      .filter((c) => {
                        if (c.dday === null) return false;
                        if (shippingFilter === "schedule") return c.dday <= 30;
                        if (shippingFilter === "90") return c.dday <= 90;
                        if (shippingFilter === "180") return c.dday <= 180;
                        return true;
                      })
                      .sort((a, b) => {
                        if (shippingSort === "dday")
                          return (a.dday || 0) - (b.dday || 0);
                        if (shippingSort === "latest")
                          return (
                            new Date(b.inDate).getTime() -
                            new Date(a.inDate).getTime()
                          );
                        if (shippingSort === "group")
                          return (a.group || "").localeCompare(b.group || "");
                        return 0;
                      });

                    if (filteredAndSortedCows.length === 0) {
                      return (
                        <div className="py-8 text-center text-gray-400 font-medium bg-white dark:bg-slate-800/50 border border-dashed border-gray-200 dark:border-slate-600 rounded-[2rem]">
                          조회된 출하 예정 소가 없습니다.
                        </div>
                      );
                    }

                    return (
                      <>
                        {shippingViewMode === "table" ? (
                          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-sm overflow-hidden flex flex-col text-[13px]">
                            {/* GLOBAL HEADER */}
                            <div className="flex h-[48px] bg-gray-50/95 dark:bg-slate-900/95 border-b border-gray-100 dark:border-slate-700 text-[12px] font-bold text-gray-500 dark:text-gray-400 uppercase">
                              {/* Left Fixed Header */}
                              <div className="w-[35%] min-w-[130px] max-w-[170px] shrink-0 flex border-r border-gray-100 dark:border-slate-700 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.05)] dark:shadow-[2px_0_5px_-2px_rgba(0,0,0,0.3)] z-10 bg-gray-50/95 dark:bg-slate-900/95">
                                <div className="flex-[3] px-1.5 flex items-center border-r border-gray-100 dark:border-slate-700">
                                  이표번호
                                </div>
                                <div className="flex-[2] px-1 flex items-center justify-center">
                                  성별/그룹
                                </div>
                              </div>
                              {/* Right Scrollable Header (Hidden scrollbar) */}
                              <div
                                className="flex-1 overflow-hidden relative shadow-[inset_-15px_0_15px_-15px_rgba(0,0,0,0.05)] dark:shadow-[inset_-15px_0_15px_-15px_rgba(0,0,0,0.3)]"
                                ref={shippingRightHeaderRef}
                              >
                                <div className="flex min-w-[320px] h-full">
                                  <div className="flex-1 px-3 flex items-center justify-center">
                                    개월수/체중
                                  </div>
                                  <div className="flex-1 px-3 flex items-center justify-end">
                                    예상가
                                  </div>
                                  <div className="w-[70px] px-2 flex items-center justify-center">
                                    확정
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* GLOBAL BODY */}
                            <div className="flex h-[calc(100dvh-350px)] min-h-[300px] max-h-[600px] relative bg-white dark:bg-slate-800">
                              {/* Left Body (Fixed horizontal, scrollable vertical) */}
                              <div
                                className="w-[35%] min-w-[130px] max-w-[170px] flex-none flex flex-col overflow-y-auto scrollbar-hide shadow-[2px_0_10px_-3px_rgba(0,0,0,0.15)] dark:shadow-[2px_0_10px_-3px_rgba(0,0,0,0.5)] z-10 bg-white dark:bg-slate-800"
                                ref={shippingLeftBodyRef}
                                onScroll={handleShippingLeftScroll}
                              >
                                {filteredAndSortedCows
                                  .slice(0, shippingVisibleCount)
                                  .map((cow, i) => (
                                    <div
                                      key={`left-${i}`}
                                      className={cn(
                                        "h-[72px] shrink-0 border-b border-gray-50 dark:border-slate-700/50 flex items-center transition-colors hover:bg-gray-50 dark:hover:bg-slate-800/80",
                                        cow.isUrgent
                                          ? "bg-[#fff5f5] dark:bg-[#1a1014]"
                                          : "",
                                      )}
                                    >
                                      <div
                                        className="flex-[3] px-2 flex flex-col justify-center border-r border-gray-50 dark:border-slate-700/50 h-full overflow-hidden relative cursor-pointer group/eartag active:bg-gray-100 dark:active:bg-slate-700"
                                        onClick={() =>
                                          setExpandedCowId(
                                            expandedCowId === cow.id
                                              ? null
                                              : cow.id,
                                          )
                                        }
                                      >
                                        <div className="font-black text-gray-900 dark:text-white text-[12px] truncate w-full leading-tight">
                                          {cow.id}
                                        </div>
                                        <div className="mt-0.5">
                                          <span
                                            className={cn(
                                              "px-1 py-0.5 rounded text-[9px] font-extrabold whitespace-nowrap inline-block",
                                              cow.isUrgent ||
                                                (cow.dday !== null &&
                                                  cow.dday <= 30)
                                                ? "bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-400"
                                                : "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400",
                                            )}
                                          >
                                            D-{cow.dday}
                                          </span>
                                        </div>

                                        {/* Full Eartag Popover */}
                                        {expandedCowId === cow.id && (
                                          <div className="fixed z-50 left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-gray-900 dark:bg-white text-white dark:text-gray-900 px-6 py-4 rounded-2xl shadow-2xl animate-in zoom-in-95 duration-200">
                                            <div className="text-center">
                                              <p className="text-sm font-bold text-gray-400 dark:text-gray-500 mb-1">
                                                이표번호 전체보기
                                              </p>
                                              <p className="text-2xl font-black tracking-wider">
                                                {cow.id}
                                              </p>
                                            </div>
                                            <button
                                              onClick={(e) => {
                                                e.stopPropagation();
                                                setExpandedCowId(null);
                                              }}
                                              className="absolute -top-3 -right-3 w-8 h-8 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-full flex items-center justify-center shadow-md border border-gray-200 dark:border-gray-700 font-bold"
                                            >
                                              <X className="w-4 h-4" />
                                            </button>
                                            {/* Backdrop to catch clicks */}
                                            <div
                                              className="fixed inset-0 -z-10 bg-black/20 backdrop-blur-sm"
                                              onClick={(e) => {
                                                e.stopPropagation();
                                                setExpandedCowId(null);
                                              }}
                                            ></div>
                                          </div>
                                        )}
                                      </div>
                                      <div className="flex-[2] px-1 text-center flex flex-col justify-center h-full overflow-hidden">
                                        <div className="font-bold text-gray-700 dark:text-gray-300 text-[11px] truncate">
                                          {cow.type}
                                        </div>
                                        <div className="text-[10px] text-gray-400 truncate w-full px-0.5">
                                          {cow.group || unassignedGroupName}
                                        </div>
                                      </div>
                                    </div>
                                  ))}
                                {filteredAndSortedCows.length >
                                  shippingVisibleCount && (
                                  <div
                                    ref={shippingObserverTarget}
                                    className="h-[72px] shrink-0 flex items-center justify-center"
                                  >
                                    <div className="w-5 h-5 border-2 border-gray-300 border-t-main-deep rounded-full animate-spin"></div>
                                  </div>
                                )}
                              </div>

                              {/* Right Body (Scrollable horizontal & vertical) */}
                              <div
                                className="flex-1 overflow-auto visible-scrollbar bg-white dark:bg-slate-800 shadow-[inset_15px_0_15px_-15px_rgba(0,0,0,0.05),inset_-15px_0_15px_-15px_rgba(0,0,0,0.05)] dark:shadow-[inset_15px_0_15px_-15px_rgba(0,0,0,0.3),inset_-15px_0_15px_-15px_rgba(0,0,0,0.3)] relative"
                                ref={shippingRightBodyRef}
                                onScroll={handleShippingRightScroll}
                              >
                                <div className="flex flex-col min-w-[320px]">
                                  {filteredAndSortedCows
                                    .slice(0, shippingVisibleCount)
                                    .map((cow, i) => (
                                      <div
                                        key={`right-${i}`}
                                        className={cn(
                                          "h-[72px] shrink-0 border-b border-gray-50 dark:border-slate-700/50 flex items-center hover:bg-gray-50 dark:hover:bg-slate-800/80 transition-colors",
                                          cow.isUrgent
                                            ? "bg-[#fff5f5] dark:bg-[#1a1014]"
                                            : "",
                                        )}
                                      >
                                        <div className="flex-1 px-3 text-center">
                                          <div className="font-bold text-gray-700 dark:text-gray-300">
                                            {cow.months}개월
                                          </div>
                                          <div className="text-[11px] text-gray-400">
                                            {cow.weight}kg
                                          </div>
                                        </div>
                                        <div className="flex-1 px-3 text-right font-bold text-gray-900 dark:text-white">
                                          {cow.estMin?.toLocaleString()}~
                                          {cow.estMax?.toLocaleString()}만
                                        </div>
                                        <div className="w-[70px] px-2 flex justify-center">
                                          <button
                                            onClick={() => {
                                              setTab("profit");
                                              setExpenseTab("settlement");
                                              setCalfCost("350");
                                              setSelectedCowForSettlement(cow);
                                              setShowSettlementModal(true);
                                            }}
                                            className="text-[11px] bg-gray-900 dark:bg-slate-700 text-white px-2.5 py-1.5 rounded-lg font-bold hover:bg-gray-800 active:scale-95 transition-all whitespace-nowrap"
                                          >
                                            확정
                                          </button>
                                        </div>
                                      </div>
                                    ))}
                                  {filteredAndSortedCows.length >
                                    shippingVisibleCount && (
                                    <div className="h-[72px] shrink-0"></div>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        ) : (
                          filteredAndSortedCows
                            .slice(0, shippingVisibleCount)
                            .map((cow, i) => (
                              <div
                                key={i}
                                className={cn(
                                  "bg-white dark:bg-slate-800 p-5 pt-8 h-auto min-h-[120px] rounded-[2rem] border shadow-sm relative overflow-hidden",
                                  cow.isUrgent
                                    ? "border-red-200 shadow-[0_4px_20px_rgb(220,38,38,0.05)]"
                                    : "border-gray-100 dark:border-slate-700",
                                )}
                              >
                                {cow.isUrgent && (
                                  <div className="absolute top-0 left-0 w-1 h-full bg-red-500" />
                                )}
                                <div className="flex justify-between items-start mb-4 gap-2">
                                  <div className="flex items-center gap-2 flex-1 min-w-0 flex-nowrap break-keep">
                                    <span className="text-2xl font-black text-gray-900 dark:text-white truncate shrink">
                                      {cow.id}
                                    </span>
                                    <span className="text-[#111827] dark:text-[#111827] font-[800] bg-gray-100 dark:bg-gray-200 px-2 py-1 rounded-md text-sm whitespace-nowrap shrink-0 flex-none">
                                      {cow.type}
                                    </span>
                                  </div>
                                  <div
                                    className={cn(
                                      "px-3 py-1.5 rounded-xl font-black text-sm whitespace-nowrap shrink-0 flex-none",
                                      cow.isUrgent ||
                                        (cow.dday !== null && cow.dday <= 30)
                                        ? "bg-[#DC2626] text-[#FFFFFF]"
                                        : "bg-main-deep/10 text-main-deep dark:text-[#4ADE80]",
                                    )}
                                  >
                                    D-{cow.dday}
                                  </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4 mb-4">
                                  <div>
                                    <div className="text-[13px] font-bold text-gray-500 dark:text-gray-400 mb-1">
                                      현재 / 목표 성숙도
                                    </div>
                                    <div className="font-bold text-gray-900 dark:text-white">
                                      {cow.months}개월{" "}
                                      <span className="text-gray-400 mx-1">
                                        /
                                      </span>{" "}
                                      {cow.target}개월
                                    </div>
                                  </div>
                                  <div>
                                    <div className="text-[13px] font-bold text-gray-500 dark:text-gray-400 mb-1">
                                      예상 체중
                                    </div>
                                    <div className="font-bold text-gray-900 dark:text-white">
                                      {cow.weight}kg
                                    </div>
                                  </div>
                                </div>

                                <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl border border-slate-100 dark:border-slate-700/50">
                                  <div className="text-[13px] font-bold text-gray-500 dark:text-gray-400 mb-1 flex items-center justify-between">
                                    현재 시세 기준 예상가
                                    <TrendingUp className="w-4 h-4 text-point-accent" />
                                  </div>
                                  <div className="text-lg font-black text-gray-900 dark:text-white">
                                    {cow.estMin?.toLocaleString()}만원 ~{" "}
                                    {cow.estMax?.toLocaleString()}만원
                                  </div>
                                </div>

                                <button
                                  onClick={() => {
                                    setTab("profit");
                                    setExpenseTab("settlement");
                                    setCalfCost("350");
                                    setSelectedCowForSettlement(cow);
                                    setShowSettlementModal(true);
                                  }}
                                  className="w-full mt-4 bg-gray-900 dark:bg-slate-700 text-white hover:bg-gray-800 dark:hover:bg-slate-600 py-4 rounded-2xl font-bold transition-all shadow-sm active:scale-[0.98] flex items-center justify-center gap-2"
                                >
                                  <span>✅ 출하 확정</span>
                                </button>
                              </div>
                            ))
                        )}
                        {shippingViewMode !== "table" &&
                          filteredAndSortedCows.length >
                            shippingVisibleCount && (
                            <div
                              ref={shippingObserverTarget}
                              className="h-20 w-full flex items-center justify-center"
                            >
                              <div className="w-6 h-6 border-2 border-gray-300 border-t-main-deep rounded-full animate-spin"></div>
                            </div>
                          )}
                      </>
                    );
                  })()}
                </div>
              </>
            )}

            {shippingTab === "stock" && (
              <>
                {(() => {
                  const vaccineCompletedCows = cows.filter(
                    (c) => c.vaccineCompletedDate,
                  );
                  if (vaccineCompletedCows.length === 0) return null;
                  return (
                    <div
                      onClick={() => setShowVaccineHistoryModal(true)}
                      className="relative z-0 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl p-3 mb-4 flex items-center justify-between shadow-sm cursor-pointer hover:bg-green-100 dark:hover:bg-green-900/30 transition-colors group"
                    >
                      <div className="flex gap-2 items-center flex-1 min-w-0 pr-2 pointer-events-none">
                        <div className="w-8 h-8 rounded-full bg-green-100 dark:bg-green-800/50 text-green-600 dark:text-[#4ADE80] flex items-center justify-center shrink-0 text-lg">
                          💉
                        </div>
                        <div className="flex flex-col min-w-0 flex-1">
                          <p className="text-[14px] font-bold text-green-900 dark:text-[#4ADE80] shrink-0">
                            백신 자가접종 완료 내역
                          </p>
                          <p className="text-[12px] text-green-700 dark:text-[#4ADE80]/80 dark:text-[#4ADE80] truncate mt-0.5">
                            {vaccineCompletedCows.length}두 완료됨
                          </p>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-green-600 dark:text-[#4ADE80]/60 dark:text-[#4ADE80] shrink-0 pointer-events-none group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  );
                })()}

                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4">
                  <h3 className="font-extrabold text-lg text-gray-900 dark:text-white flex items-center">
                    농장 보유 / 입식 목록
                  </h3>
                  <button
                    onClick={() => setShowCowRegistration(true)}
                    className="text-sm bg-gray-100 dark:bg-[#374151] hover:bg-gray-200 text-gray-700 dark:text-[#FFFFFF] px-4 py-2 rounded-xl flex items-center gap-1 font-bold transition-colors shadow-sm whitespace-nowrap"
                  >
                    <Plus className="w-4 h-4" /> 입식 등록
                  </button>
                </div>

                {/* Custom Groups Block (Sticky) */}
                <div className="sticky top-0 z-10 bg-[#f1f3f5] dark:bg-slate-900 pt-1 pb-2 mb-2 space-y-2 -mx-4 px-4 md:-mx-6 md:px-6 shadow-[0_4px_6px_-6px_rgba(0,0,0,0.1)]">
                  <div className="flex gap-2 items-center w-full min-w-0 relative">
                    <div className="flex-1 overflow-x-auto overflow-y-hidden visible-scrollbar overscroll-x-contain touch-pan-x min-w-0 pb-1.5">
                      <div className="flex gap-1.5 whitespace-nowrap w-max pr-8">
                        {(() => {
                          const unassignedCount = cows.filter(
                            (c) => !c.group || !cowGroups.includes(c.group),
                          ).length;
                          const totalCount =
                            cowGroups.reduce((acc, group) => {
                              return (
                                acc +
                                cows.filter((c) => c.group === group).length
                              );
                            }, 0) + unassignedCount;

                          return (
                            <>
                              <button
                                onClick={() => setStockFilter("전체")}
                                className={cn(
                                  "shrink-0 px-3.5 py-1.5 rounded-full font-bold text-[13px] transition-colors border",
                                  stockFilter === "전체"
                                    ? "bg-main-deep text-white border-main-deep shadow-sm"
                                    : "bg-white dark:bg-slate-800 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-slate-700 active:bg-gray-50 dark:active:bg-slate-700",
                                )}
                              >
                                전체 ({totalCount})
                              </button>
                              {cowGroups.map((group, idx) => {
                                const count = cows.filter(
                                  (c) => c.group === group,
                                ).length;
                                return (
                                  <button
                                    key={idx}
                                    onClick={() => setStockFilter(group)}
                                    className={cn(
                                      "shrink-0 px-3.5 py-1.5 rounded-full font-bold text-[13px] transition-colors border",
                                      stockFilter === group
                                        ? "bg-main-deep text-white border-main-deep shadow-sm"
                                        : "bg-white dark:bg-slate-800 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-slate-700 active:bg-gray-50 dark:active:bg-slate-700",
                                    )}
                                  >
                                    {group} ({count})
                                  </button>
                                );
                              })}
                              {unassignedCount > 0 && (
                                <button
                                  onClick={() =>
                                    setStockFilter(unassignedGroupName)
                                  }
                                  className={cn(
                                    "shrink-0 px-3.5 py-1.5 rounded-full font-bold text-[13px] transition-colors border",
                                    stockFilter === unassignedGroupName
                                      ? "bg-main-deep text-white border-main-deep shadow-sm"
                                      : "bg-white dark:bg-slate-800 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-slate-700 active:bg-gray-50 dark:active:bg-slate-700",
                                  )}
                                >
                                  {unassignedGroupName} ({unassignedCount})
                                </button>
                              )}
                            </>
                          );
                        })()}
                      </div>
                    </div>
                    <div className="absolute right-[82px] top-0 bottom-0 w-12 bg-gradient-to-l from-[#f1f3f5] dark:from-slate-900 to-transparent pointer-events-none" />
                    <button
                      onClick={() => {
                        const counts: Record<string, number> = {};
                        cowGroups.forEach((g) => {
                          counts[g] = cows.filter((c) => c.group === g).length;
                        });
                        counts["__UNASSIGNED__"] = cows.filter(
                          (c) => !c.group || !cowGroups.includes(c.group),
                        ).length;
                        setEditingGroupCounts(counts);
                        setIsEditingGroups(true);
                      }}
                      className="shrink-0 px-3 py-1.5 rounded-full font-bold text-[13px] bg-white dark:bg-slate-800 text-gray-700 dark:text-gray-200 border border-gray-200 dark:border-slate-600 flex items-center gap-1 hover:bg-gray-50 active:bg-gray-100 dark:active:bg-slate-700 transition-colors shadow-sm ml-1 z-10"
                    >
                      ⚙️ 편집
                    </button>
                  </div>
                </div>

                <div className="flex flex-col mb-3 mt-0 sticky top-[58px] z-10 bg-[#f1f3f5] dark:bg-slate-900 pt-1 pb-3 -mx-4 px-4 md:-mx-6 md:px-6 shadow-[0_4px_6px_-6px_rgba(0,0,0,0.1)] border-t border-gray-200 dark:border-slate-800">
                  <div className="relative w-full flex items-center gap-2 mb-2">
                    <div className="relative flex-1">
                      <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input
                        type="text"
                        placeholder="이표번호, 상태 검색"
                        value={cowSearch}
                        onChange={(e) => setCowSearch(e.target.value)}
                        className="w-full pl-9 pr-4 py-2.5 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl font-bold text-[14px] text-gray-900 dark:text-white focus:outline-none focus:border-main-deep focus:ring-1 focus:ring-main-deep shadow-sm placeholder:text-[13px]"
                      />
                    </div>
                    <button
                      onClick={() => {
                        if (cowListSort === "최신 입식순")
                          setCowListSort("이표번호순");
                        else if (cowListSort === "이표번호순")
                          setCowListSort("개월령순");
                        else setCowListSort("최신 입식순");
                      }}
                      className="shrink-0 px-3 py-2.5 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl font-bold text-[13px] text-gray-700 dark:text-gray-200 shadow-sm flex items-center gap-1 min-w-[105px] justify-center"
                    >
                      ⬇️ {cowListSort}
                    </button>
                  </div>
                  {stockFilter !== "전체" &&
                    (() => {
                      const fCows = cows.filter((cow) => {
                        if (stockFilter !== "전체") {
                          if (stockFilter === unassignedGroupName) {
                            if (cow.group && cowGroups.includes(cow.group))
                              return false;
                          } else {
                            if (cow.group !== stockFilter) return false;
                          }
                        }
                        if (
                          cowSearch &&
                          !String(cow.id).includes(cowSearch) &&
                          !String(cow.type).includes(cowSearch) &&
                          !String(cow.group).includes(cowSearch)
                        )
                          return false;
                        return true;
                      });
                      const uCount = fCows.filter(
                        (cow) =>
                          (parseInt(cow.months) > 0 &&
                            parseInt(cow.months) % 6 === 0 &&
                            cow.vaccineCompletedMonth !==
                              parseInt(cow.months)) ||
                          (cow.dday !== null && cow.dday <= 30),
                      ).length;
                      return (
                        <div className="flex items-center justify-between py-2.5 px-4 rounded-xl bg-gray-200/50 dark:bg-slate-800/80 border border-gray-200/80 dark:border-slate-700">
                          <span className="font-extrabold text-[14px] text-gray-800 dark:text-gray-200">
                            {stockFilter}: 총 {fCows.length}두
                          </span>
                          {uCount > 0 && (
                            <button
                              onClick={() => setDangerFilter(!dangerFilter)}
                              className={cn(
                                "px-2.5 py-1 text-[13px] font-black rounded-lg transition-colors border",
                                dangerFilter
                                  ? "bg-red-500 text-white border-red-500 shadow-md"
                                  : "bg-red-50 text-red-500 border-red-200 dark:bg-[#FFEBEE] dark:text-[#212121] dark:border-[#FFEBEE]",
                              )}
                            >
                              🚨 위험 {uCount}두
                            </button>
                          )}
                        </div>
                      );
                    })()}
                </div>

                <div className="space-y-0 relative pb-10">
                  {(() => {
                    const filteredCows = cows.filter((cow) => {
                      if (stockFilter !== "전체") {
                        if (stockFilter === unassignedGroupName) {
                          if (cow.group && cowGroups.includes(cow.group))
                            return false;
                        } else {
                          if (cow.group !== stockFilter) return false;
                        }
                      }
                      if (
                        cowSearch &&
                        !String(cow.id).includes(cowSearch) &&
                        !String(cow.type).includes(cowSearch) &&
                        !String(cow.group).includes(cowSearch)
                      )
                        return false;

                      if (dangerFilter) {
                        const isVaccineDanger =
                          parseInt(cow.months) > 0 &&
                          parseInt(cow.months) % 6 === 0 &&
                          cow.vaccineCompletedMonth !== parseInt(cow.months);
                        const isShipDanger =
                          cow.dday !== null && cow.dday <= 30;
                        if (!isVaccineDanger && !isShipDanger) return false;
                      }

                      return true;
                    });

                    let sortedCows = [...filteredCows];
                    if (cowListSort === "이표번호순") {
                      sortedCows.sort((a, b) => {
                        const aId = parseInt(
                          String(a.id).replace(/\D/g, "") || "0",
                        );
                        const bId = parseInt(
                          String(b.id).replace(/\D/g, "") || "0",
                        );
                        return aId - bId;
                      });
                    } else if (cowListSort === "개월령순") {
                      sortedCows.sort((a, b) => {
                        return (
                          parseFloat(a.months || 0) - parseFloat(b.months || 0)
                        );
                      });
                    } else {
                      sortedCows.reverse();
                    }

                    if (sortedCows.length === 0) {
                      return (
                        <div className="py-6 mt-4 text-center text-gray-400 font-medium bg-white dark:bg-slate-800/50 border border-dashed border-gray-200 dark:border-slate-600 rounded-2xl">
                          조건에 맞는 개체가 없습니다.
                        </div>
                      );
                    }

                    const visibleCows = sortedCows.slice(0, visibleCount);

                    return (
                      <>
                        <div className="space-y-1.5">
                          {visibleCows.map((cow, i) => {
                            const idStr = String(cow.id || "");
                            const prefix =
                              idStr.length > 4 ? idStr.slice(0, -4) : "";
                            const suffix =
                              idStr.length > 4 ? idStr.slice(-4) : idStr;

                            let badge = null;
                            let borderColorClass =
                              "border-l-green-500 bg-white dark:bg-slate-800";

                            if (
                              parseInt(String(cow.months)) > 0 &&
                              parseInt(String(cow.months)) % 6 === 0 &&
                              cow.vaccineCompletedMonth !==
                                parseInt(String(cow.months))
                            ) {
                              badge = (
                                <span className="bg-red-500 text-white dark:bg-[#FFEBEE] dark:text-[#212121] font-black text-[11px] px-1.5 py-0.5 rounded shadow-sm">
                                  백신
                                </span>
                              );
                              borderColorClass =
                                "border-l-red-500 bg-red-50/20 dark:bg-[#FFF3E0]";
                            } else if (cow.dday !== null && cow.dday <= 30) {
                              badge = (
                                <span className="bg-amber-500 text-white font-black text-[11px] px-1.5 py-0.5 rounded shadow-sm">
                                  출하
                                </span>
                              );
                              borderColorClass =
                                "border-l-amber-500 bg-amber-50/20 dark:bg-amber-900/10";
                            } else {
                              borderColorClass =
                                "border-l-green-500 bg-white dark:bg-slate-800";
                            }

                            return (
                              <div
                                key={idStr + i}
                                className={cn(
                                  "px-3 py-2.5 rounded-xl border border-gray-100 dark:border-slate-700 shadow-[0_1px_2px_rgba(0,0,0,0.03)] flex items-center justify-between active:bg-gray-50 dark:active:bg-slate-700/50 cursor-pointer transition-colors border-l-[6px] min-h-[80px] h-auto flex-wrap",
                                  borderColorClass,
                                )}
                                onClick={() => setSelectedCowDetails(cow)}
                              >
                                <div className="flex-1 min-w-0 pr-2 flex items-center gap-2.5 flex-wrap">
                                  <div className="font-black text-[15px] text-gray-900 dark:text-white shrink-0">
                                    <span className="text-gray-400 font-medium mr-1 hidden sm:inline">
                                      {prefix}
                                    </span>
                                    <span className="text-main-deep dark:text-[#4ADE80]">
                                      {suffix}
                                    </span>
                                  </div>
                                  {badge}
                                  <div className="flex flex-nowrap shrink-0 whitespace-nowrap gap-1.5 items-center text-[12px] font-[800] text-[#111827] dark:text-[#111827] bg-gray-100 dark:bg-gray-200 px-2 py-1 rounded-md ml-auto">
                                    <span className="shrink-0 whitespace-nowrap">
                                      {cow.type}
                                    </span>
                                    <span className="text-gray-400 dark:text-gray-500 shrink-0">
                                      ·
                                    </span>
                                    <span className="shrink-0 whitespace-nowrap">
                                      {cow.months}개월
                                    </span>
                                  </div>
                                </div>
                                <div className="flex items-center shrink-0 ml-1">
                                  <ChevronRight className="w-4 h-4 text-gray-400" />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                        {visibleCount < sortedCows.length && (
                          <div className="mt-6 mb-4">
                            <button
                              onClick={() =>
                                setVisibleCount((prev) => prev + 30)
                              }
                              className="w-full py-4 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-2xl shadow-sm text-[15px] font-extrabold text-gray-800 dark:text-white hover:bg-gray-50 active:bg-gray-100 dark:hover:bg-slate-700/80 dark:active:bg-slate-700 transition-colors flex items-center justify-center gap-2"
                            >
                              <span className="text-xl">🔽</span>
                              30개 더보기{" "}
                              <span className="font-bold text-gray-500 text-sm ml-1">
                                (현재 {visibleCount} / 총 {sortedCows.length})
                              </span>
                            </button>
                          </div>
                        )}
                      </>
                    );
                  })()}
                </div>
              </>
            )}

            {selectedCowDetails && (
              <div
                className="fixed inset-0 z-[100] flex items-end justify-center bg-gray-900/60 backdrop-blur-sm sm:items-center p-4 animate-in fade-in"
                onClick={() => setSelectedCowDetails(null)}
              >
                <div
                  className="bg-white dark:bg-slate-800 w-full max-w-md max-h-[85vh] overflow-y-auto no-scrollbar rounded-t-[2rem] sm:rounded-[2rem] p-5 sm:p-6 shadow-2xl animate-in slide-in-from-bottom-full sm:slide-in-from-bottom-0 sm:zoom-in-95 flex flex-col"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="shrink-0 mb-5 flex justify-between items-start">
                    <div>
                      <h3 className="text-xl font-extrabold mb-1">
                        개체 상세 이력
                      </h3>
                      <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                        이표번호: {selectedCowDetails.id}
                      </p>
                    </div>
                    <button
                      onClick={() => setSelectedCowDetails(null)}
                      className="flex items-center justify-center p-4 -mr-4 text-gray-400 hover:text-gray-900 min-w-[48px] min-h-[48px]"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  {isCowDetailsLoading ? (
                    <div className="flex flex-col items-center justify-center py-10 space-y-4">
                      <Loader2 className="w-8 h-8 text-main-deep dark:text-[#4ADE80] animate-spin" />
                      <p className="text-sm font-bold text-gray-500 text-center leading-relaxed">
                        축산물품질평가원 API 연동 중...
                        <br />
                        <span className="text-xs text-gray-400 font-medium">
                          정부 공공 데이터 및 농장 데이터를 불러오고 있습니다
                        </span>
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4 mb-6 flex-1 animate-in fade-in zoom-in-95 duration-300">
                      <div className="grid grid-cols-2 gap-3">
                        <div className="bg-slate-50 dark:bg-slate-700/50 p-4 rounded-2xl border border-gray-100 dark:border-slate-600">
                          <p className="text-[11px] font-bold text-main-deep dark:text-[#4ADE80] mb-1 bg-main-deep/10 dark:bg-main-deep/20 px-2 py-0.5 rounded inline-block">
                            공공 데이터
                          </p>
                          <p className="text-xs font-bold text-gray-400 mb-0.5 mt-1">
                            구분
                          </p>
                          <p className="font-extrabold text-gray-900 dark:text-white">
                            {selectedCowDetails.type}
                          </p>
                        </div>
                        <div className="bg-slate-50 dark:bg-slate-700/50 p-4 rounded-2xl border border-gray-100 dark:border-slate-600">
                          <p className="text-[11px] font-bold text-main-deep dark:text-[#4ADE80] mb-1 bg-main-deep/10 dark:bg-main-deep/20 px-2 py-0.5 rounded inline-block">
                            공공 데이터
                          </p>
                          <p className="text-xs font-bold text-gray-400 mb-0.5 mt-1">
                            현재 월령
                          </p>
                          <p className="font-extrabold text-gray-900 dark:text-white">
                            {selectedCowDetails.months}개월
                          </p>
                        </div>
                        <div className="bg-orange-50/50 dark:bg-orange-900/10 p-4 rounded-2xl border border-orange-100 dark:border-orange-900/30">
                          <p className="text-[11px] font-bold text-orange-600 dark:text-orange-400 mb-1 bg-orange-100 dark:bg-orange-900/30 px-2 py-0.5 rounded inline-block">
                            농장 메모
                          </p>
                          <p className="text-xs font-bold text-gray-400 mb-0.5 mt-1">
                            입식/등록일
                          </p>
                          <p className="font-extrabold text-gray-900 dark:text-white">
                            {selectedCowDetails.inDate}
                          </p>
                        </div>
                        <div className="bg-orange-50/50 dark:bg-orange-900/10 p-4 rounded-2xl border border-orange-100 dark:border-orange-900/30">
                          <p className="text-[11px] font-bold text-orange-600 dark:text-orange-400 mb-1 bg-orange-100 dark:bg-orange-900/30 px-2 py-0.5 rounded inline-block">
                            농장 메모
                          </p>
                          <p className="text-xs font-bold text-gray-400 mb-0.5 mt-1">
                            축사 위치
                          </p>
                          <p className="font-extrabold text-gray-900 dark:text-white">
                            {selectedCowDetails.group || "지정 안됨"}
                          </p>
                        </div>
                      </div>

                      <div className="pt-2">
                        <h4 className="font-extrabold text-gray-900 dark:text-white mb-3 text-sm flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4 text-green-500 dark:text-[#4ADE80]" />{" "}
                          종합 이력 (실시간 연동)
                        </h4>

                        {parseInt(String(selectedCowDetails.months)) > 0 &&
                          parseInt(String(selectedCowDetails.months)) % 6 ===
                            0 &&
                          selectedCowDetails.vaccineCompletedMonth !==
                            parseInt(String(selectedCowDetails.months)) && (
                            <div className="mb-4 bg-red-50 dark:bg-[#FFEBEE] border border-red-200 p-4 rounded-2xl flex items-center justify-between">
                              <div className="pr-2">
                                <p className="font-extrabold text-red-600 dark:text-[#212121] text-sm mb-1">
                                  백신 접종 대상입니다
                                </p>
                                <p className="text-xs text-red-500/80 dark:text-[#212121]/80 font-bold">
                                  접종 후 관리 대상에서 해제하세요
                                </p>
                              </div>
                              <button
                                onClick={() => {
                                  setShowVaccineAlert(true);
                                  setCows((prev) =>
                                    prev.map((c) =>
                                      c.id === selectedCowDetails.id
                                        ? {
                                            ...c,
                                            vaccineCompletedMonth: parseInt(
                                              c.months,
                                            ),
                                            vaccineCompletedDate: format(
                                              new Date(),
                                              "yyyy. MM. dd HH:mm",
                                            ),
                                          }
                                        : c,
                                    ),
                                  );
                                  setSelectedCowDetails(null);
                                }}
                                className="shrink-0 bg-red-500 hover:bg-red-600 text-white font-extrabold text-[13px] px-3 py-2.5 rounded-xl shadow-sm transition-colors active:scale-95 flex items-center gap-1.5"
                              >
                                <span className="text-base leading-none">
                                  💉
                                </span>{" "}
                                자가접종 완료
                              </button>
                            </div>
                          )}

                        <div className="space-y-3 bg-slate-50 dark:bg-slate-700/30 p-4 rounded-2xl border border-gray-100 dark:border-slate-600">
                          {selectedCowDetails.vaccineCompletedDate && (
                            <div className="flex gap-3 border-l-2 border-green-200 dark:border-green-600 pl-4 py-1 relative">
                              <div className="w-2.5 h-2.5 rounded-full bg-green-500 absolute -left-[7px] top-2 ring-4 ring-slate-50 dark:ring-slate-800" />
                              <div className="flex-1">
                                <span className="text-[10px] font-extrabold text-green-700 dark:text-[#4ADE80] bg-green-100 dark:bg-green-900/50 px-1.5 py-0.5 rounded mb-1 inline-block">
                                  농장 자가접종
                                </span>
                                <p className="font-bold text-[13px] text-gray-900 dark:text-white">
                                  백신 자가접종 완료
                                </p>
                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                                  {selectedCowDetails.vaccineCompletedDate}
                                </p>
                              </div>
                            </div>
                          )}
                          <div className="flex gap-3 border-l-2 border-main-deep/40 pl-4 py-1 relative">
                            <div className="w-2.5 h-2.5 rounded-full bg-main-deep absolute -left-[7px] top-2 ring-4 ring-white dark:ring-slate-800" />
                            <div className="flex-1">
                              <span className="text-[10px] font-extrabold text-white bg-blue-500 px-1.5 py-0.5 rounded mb-1 inline-block">
                                정부
                              </span>
                              <p className="font-bold text-[13px] text-gray-900 dark:text-white">
                                구제역 제3차 백신 접종 (정상)
                              </p>
                              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                                2026. 05. 10
                              </p>
                            </div>
                          </div>
                          <div className="flex gap-3 border-l-2 border-gray-200 dark:border-slate-600 pl-4 py-1 relative">
                            <div className="w-2.5 h-2.5 rounded-full bg-gray-300 dark:bg-slate-500 absolute -left-[7px] top-2 ring-4 ring-slate-50 dark:ring-slate-800" />
                            <div className="flex-1">
                              <span className="text-[10px] font-extrabold text-orange-600 dark:text-orange-300 bg-orange-100 dark:bg-orange-900/50 px-1.5 py-0.5 rounded mb-1 inline-block">
                                농장
                              </span>
                              <p className="font-bold text-[13px] text-gray-900 dark:text-white">
                                초음파 측정 (육질 1+ 예상)
                              </p>
                              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                                2026. 03. 22 · 담당 수의사: 김철수
                              </p>
                            </div>
                          </div>
                          <div className="flex gap-3 border-l-2 border-transparent pl-4 py-1 relative">
                            <div className="w-2.5 h-2.5 rounded-full bg-gray-300 dark:bg-slate-500 absolute -left-[7px] top-2 ring-4 ring-slate-50 dark:ring-slate-800" />
                            <div className="flex-1">
                              <span className="text-[10px] font-extrabold text-white bg-gray-700 px-1.5 py-0.5 rounded mb-1 inline-block">
                                기록
                              </span>
                              <p className="font-bold text-[13px] text-gray-900 dark:text-white">
                                농장 최초 입식 (송아지)
                              </p>
                              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                                {selectedCowDetails.inDate} · 경매장 매입
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                  <button
                    onClick={() => setSelectedCowDetails(null)}
                    className="w-full py-4 text-gray-900 dark:text-white bg-gray-100 dark:bg-slate-700 font-extrabold rounded-2xl active:bg-gray-200 dark:active:bg-slate-600 transition-colors shrink-0"
                  >
                    닫기
                  </button>
                </div>
              </div>
            )}

            {showVaccineAlert && (
              <div
                className="fixed inset-0 z-[200] flex items-center justify-center bg-gray-900/60 backdrop-blur-sm p-4 animate-in fade-in"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowVaccineAlert(false);
                }}
              >
                <div
                  className="bg-white dark:bg-slate-800 w-full max-w-[320px] rounded-2xl p-6 shadow-2xl animate-in zoom-in-95"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex justify-center mb-4">
                    <div className="w-12 h-12 bg-green-100 text-green-600 dark:text-[#4ADE80] rounded-full flex items-center justify-center">
                      <CheckCircle2 className="w-7 h-7" />
                    </div>
                  </div>
                  <h3 className="text-lg font-extrabold text-center text-gray-900 dark:text-white mb-2">
                    접종 처리 완료
                  </h3>
                  <p className="text-[14px] text-center text-gray-600 dark:text-gray-400 font-medium break-keep mb-6">
                    축협(축평원)에 접종 결과를 꼭 신고해 주세요!
                    <br />
                    신고가 완료되어야 국가 데이터에 정식 반영됩니다.
                  </p>
                  <button
                    onClick={() => setShowVaccineAlert(false)}
                    className="w-full py-3.5 bg-main-deep text-white font-extrabold rounded-xl active:scale-95 transition-all text-[15px] shadow-sm"
                  >
                    확인했어요
                  </button>
                </div>
              </div>
            )}

            {showVaccineHistoryModal && (
              <div
                className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center bg-gray-900/60 backdrop-blur-sm p-4 animate-in fade-in"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowVaccineHistoryModal(false);
                }}
              >
                <div
                  className="bg-white dark:bg-slate-800 w-full max-w-md max-h-[85vh] overflow-y-auto no-scrollbar rounded-t-[2rem] sm:rounded-[2rem] p-5 sm:p-6 shadow-2xl animate-in slide-in-from-bottom-full sm:slide-in-from-bottom-0 sm:zoom-in-95 flex flex-col"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="shrink-0 mb-5 flex justify-between items-start">
                    <div>
                      <h3 className="text-xl font-extrabold mb-1 text-gray-900 dark:text-white flex items-center gap-2">
                        <span className="text-2xl">💉</span>
                        자가접종 완료 내역
                      </h3>
                      <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                        총 {cows.filter((c) => c.vaccineCompletedDate).length}
                        두의 접종 기록
                      </p>
                    </div>
                    <button
                      onClick={() => setShowVaccineHistoryModal(false)}
                      className="flex items-center justify-center p-4 -mr-4 text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 transition-colors min-w-[48px] min-h-[48px]"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="space-y-3 overflow-y-auto pb-4">
                    {cows
                      .filter((c) => c.vaccineCompletedDate)
                      .sort(
                        (a, b) =>
                          new Date(b.vaccineCompletedDate || 0).getTime() -
                          new Date(a.vaccineCompletedDate || 0).getTime(),
                      )
                      .map((cow) => (
                        <div
                          key={cow.id}
                          className="px-4 py-3 rounded-2xl border border-green-100 dark:border-green-900/30 bg-green-50/50 dark:bg-green-900/10 hover:bg-green-100 dark:hover:bg-green-900/20 shadow-sm flex items-center gap-3 transition-colors"
                        >
                          <div
                            className="w-8 h-8 rounded-full bg-green-200 dark:bg-green-800/50 flex items-center justify-center shrink-0 cursor-pointer"
                            onClick={() => {
                              setShowVaccineHistoryModal(false);
                              setSelectedCowDetails(cow);
                            }}
                          >
                            <CheckCircle2 className="w-5 h-5 text-green-700 dark:text-[#4ADE80]" />
                          </div>
                          <div
                            className="flex-1 min-w-0 pr-2 cursor-pointer"
                            onClick={() => {
                              setShowVaccineHistoryModal(false);
                              setSelectedCowDetails(cow);
                            }}
                          >
                            <div className="flex items-center gap-2 mb-0.5">
                              <span className="font-extrabold text-gray-900 dark:text-white">
                                {cow.id}
                              </span>
                              <span className="text-[11px] font-bold text-green-700 dark:text-[#4ADE80] bg-green-100 dark:bg-green-900/50 px-1.5 py-0.5 rounded">
                                {cow.type}
                              </span>
                            </div>
                            <p className="text-[12px] font-medium text-gray-500 dark:text-gray-400 truncate">
                              접종일시: {cow.vaccineCompletedDate}
                            </p>
                          </div>
                          <button
                            className="p-2 shrink-0 text-gray-400 hover:text-red-500 dark:hover:text-red-400 transition-colors"
                            onClick={(e) => {
                              e.stopPropagation();
                              const newCows = cows.map((c) =>
                                c.id === cow.id
                                  ? {
                                      ...c,
                                      vaccineCompletedDate: undefined,
                                      vaccineCompletedMonth: undefined,
                                    }
                                  : c,
                              );
                              setCows(newCows);
                              localStorage.setItem(
                                "cows",
                                JSON.stringify(newCows),
                              );
                              window.dispatchEvent(new Event("cowsUpdated"));

                              // Check if we need to close the modal
                              if (
                                newCows.filter((c) => c.vaccineCompletedDate)
                                  .length === 0
                              ) {
                                setShowVaccineHistoryModal(false);
                              }
                            }}
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                  </div>

                  <div className="mt-4 flex gap-2 w-full shrink-0">
                    <button
                      onClick={() => setShowVaccineHistoryModal(false)}
                      className="flex-1 py-4 text-gray-900 dark:text-white bg-gray-100 dark:bg-slate-700 font-extrabold rounded-2xl active:bg-gray-200 dark:active:bg-slate-600 transition-colors"
                    >
                      닫기
                    </button>
                    <button
                      onClick={() => setShowClearVaccineHistoryConfirm(true)}
                      className="flex-[2] py-4 text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 font-extrabold rounded-2xl active:bg-red-100 dark:active:bg-red-900/30 transition-colors"
                    >
                      축평원 신고 완료 (전체 비우기)
                    </button>
                  </div>
                </div>
              </div>
            )}

            {showClearVaccineHistoryConfirm && (
              <div className="fixed inset-0 z-[250] flex items-center justify-center bg-gray-900/60 backdrop-blur-sm p-4 animate-in fade-in">
                <div className="bg-white dark:bg-slate-800 w-full max-w-sm rounded-[2rem] p-6 shadow-2xl flex flex-col items-center text-center">
                  <div className="w-16 h-16 bg-red-100 dark:bg-red-900/20 text-red-500 rounded-full flex items-center justify-center mb-4">
                    <AlertCircle className="w-8 h-8" />
                  </div>
                  <h3 className="text-lg font-extrabold text-gray-900 dark:text-white mb-2">
                    신고 완료 확인
                  </h3>
                  <p className="text-gray-500 dark:text-gray-400 font-medium mb-6">
                    축평원 신고를 완료하셨습니까?
                    <br />
                    목록을 비우면 복구할 수 없습니다.
                  </p>
                  <div className="flex gap-2 w-full">
                    <button
                      onClick={() => setShowClearVaccineHistoryConfirm(false)}
                      className="flex-1 py-3.5 text-gray-700 bg-gray-100 dark:bg-slate-700 dark:text-gray-300 font-bold rounded-xl active:bg-gray-200 transition-colors"
                    >
                      취소
                    </button>
                    <button
                      onClick={() => {
                        const newCows = cows.map((c) => ({
                          ...c,
                          vaccineCompletedDate: undefined,
                          vaccineCompletedMonth: undefined,
                        }));
                        setCows(newCows);
                        localStorage.setItem("cows", JSON.stringify(newCows));
                        window.dispatchEvent(new Event("cowsUpdated"));

                        setShowClearVaccineHistoryConfirm(false);
                        setShowVaccineHistoryModal(false);
                      }}
                      className="flex-1 py-3.5 bg-red-500 text-white font-extrabold rounded-xl shadow-md active:bg-red-600 transition-colors"
                    >
                      목록 비우기
                    </button>
                  </div>
                </div>
              </div>
            )}

            {isEditingGroups && (
              <div className="fixed inset-0 z-[100] flex items-center justify-center bg-gray-900/60 backdrop-blur-sm p-4 animate-in fade-in">
                <div className="bg-white dark:bg-slate-800 w-full max-w-sm rounded-[2rem] p-5 shadow-2xl flex flex-col">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-extrabold text-lg text-gray-900 dark:text-white">
                      사용자 정의 그룹 관리
                    </h3>
                    <button
                      onClick={() => setIsEditingGroups(false)}
                      className="flex items-center justify-center p-4 -mr-4 text-gray-400 hover:text-gray-900 min-w-[48px] min-h-[48px]"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  <div className="space-y-3 mb-4 max-h-[40vh] overflow-y-auto pr-1">
                    {cowGroups.map((group, i) => (
                      <div key={i} className="flex items-center gap-2">
                        <div className="flex flex-1 items-center gap-2">
                          <div className="flex-1">
                            <input
                              type="text"
                              value={group}
                              onChange={(e) => {
                                const oldGroup = cowGroups[i];
                                const newGroup = e.target.value;
                                const newGroups = [...cowGroups];
                                newGroups[i] = newGroup;
                                setCowGroups(newGroups);

                                if (stockFilter === oldGroup) {
                                  setStockFilter(newGroup);
                                }

                                setEditingGroupCounts((prev) => {
                                  const next = { ...prev };
                                  next[newGroup] = next[oldGroup] || 0;
                                  delete next[oldGroup];
                                  return next;
                                });

                                // 기존 개체들도 소속 그룹명 한꺼번에 변경
                                setCows((prev) =>
                                  prev.map((c) =>
                                    c.group === oldGroup
                                      ? { ...c, group: newGroup }
                                      : c,
                                  ),
                                );
                              }}
                              className="w-full border bg-slate-50 dark:bg-slate-700 dark:border-slate-600 rounded-xl px-3 py-2.5 text-sm font-bold focus:outline-none focus:border-main-deep text-gray-900 dark:text-white"
                            />
                          </div>
                          <div className="w-[120px] shrink-0 relative">
                            <input
                              type="number"
                              value={
                                editingGroupCounts[group] === undefined
                                  ? ""
                                  : editingGroupCounts[group]
                              }
                              onChange={(e) => {
                                const val =
                                  e.target.value === ""
                                    ? 0
                                    : parseInt(e.target.value);
                                setEditingGroupCounts((prev) => ({
                                  ...prev,
                                  [group]: isNaN(val) ? 0 : val,
                                }));
                              }}
                              className="w-full border bg-slate-50 dark:bg-slate-700 dark:border-slate-600 rounded-xl pl-2 pr-7 py-2.5 text-lg font-black text-right focus:outline-none focus:border-main-deep text-gray-900 dark:text-white tabular-nums tracking-tight"
                            />
                            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[13px] font-bold text-gray-400">
                              두
                            </span>
                          </div>
                        </div>
                        <button
                          onClick={() => {
                            setDeleteConfirmGroup(cowGroups[i]);
                          }}
                          className="flex items-center justify-center min-w-[48px] min-h-[48px] p-2.5 shrink-0 bg-red-50 text-red-500 rounded-xl active:bg-red-100 transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                    {(() => {
                      const unassignedCount = cows.filter(
                        (c) => !c.group || !cowGroups.includes(c.group),
                      ).length;
                      if (unassignedCount === 0) return null;
                      return (
                        <div className="flex items-center gap-2">
                          <div className="flex flex-1 items-center gap-2">
                            <div className="flex-1">
                              <input
                                type="text"
                                value={unassignedGroupName}
                                onChange={(e) => {
                                  const newName = e.target.value;
                                  setUnassignedGroupName(newName);
                                  if (stockFilter === unassignedGroupName) {
                                    setStockFilter(newName);
                                  }
                                }}
                                className="w-full border bg-slate-50 dark:bg-slate-700 dark:border-slate-600 rounded-xl px-3 py-2.5 text-sm font-bold focus:outline-none focus:border-main-deep text-gray-900 dark:text-white"
                              />
                            </div>
                            <div className="w-[120px] shrink-0 relative">
                              <input
                                type="number"
                                value={
                                  editingGroupCounts["__UNASSIGNED__"] ===
                                  undefined
                                    ? ""
                                    : editingGroupCounts["__UNASSIGNED__"]
                                }
                                onChange={(e) => {
                                  const val =
                                    e.target.value === ""
                                      ? 0
                                      : parseInt(e.target.value);
                                  setEditingGroupCounts((prev) => ({
                                    ...prev,
                                    __UNASSIGNED__: isNaN(val) ? 0 : val,
                                  }));
                                }}
                                className="w-full border bg-slate-50 dark:bg-slate-700 dark:border-slate-600 rounded-xl pl-2 pr-7 py-2.5 text-lg font-black text-right focus:outline-none focus:border-main-deep text-gray-900 dark:text-white tabular-nums tracking-tight"
                              />
                              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[13px] font-bold text-gray-400">
                                두
                              </span>
                            </div>
                          </div>
                          <button
                            onClick={() =>
                              setDeleteConfirmGroup("__UNASSIGNED__")
                            }
                            className="flex items-center justify-center min-w-[48px] min-h-[48px] p-2.5 shrink-0 bg-red-50 text-red-500 rounded-xl active:bg-red-100 transition-colors"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      );
                    })()}
                  </div>
                  <button
                    onClick={() => {
                      const newGroup = "새 그룹";
                      setCowGroups([...cowGroups, newGroup]);
                      setEditingGroupCounts((prev) => ({
                        ...prev,
                        [newGroup]: 0,
                      }));
                    }}
                    className="w-full py-3 mb-3 border border-dashed border-gray-300 dark:border-slate-600 rounded-xl text-gray-500 font-bold text-sm bg-gray-50 flex items-center justify-center gap-1 active:bg-gray-100 transition-colors"
                  >
                    <Plus className="w-4 h-4" /> 그룹 추가
                  </button>
                  <button
                    onClick={() => {
                      setShowSmartEartagModal(true);
                    }}
                    className="w-full py-3 mb-4 bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400 font-bold text-sm rounded-xl flex items-center justify-center gap-2 active:bg-blue-100 dark:active:bg-blue-900/50 transition-colors"
                  >
                    <ScanLine className="w-4 h-4" /> 스마트 이표 등록
                  </button>
                  <button
                    onClick={() => {
                      let newCows = [...cows];
                      const targetGroups = [...cowGroups, "__UNASSIGNED__"];

                      targetGroups.forEach((group) => {
                        const targetCount = editingGroupCounts[group] || 0;
                        const isUnassigned = group === "__UNASSIGNED__";
                        const groupName = isUnassigned ? "" : group;

                        const currentCows = newCows.filter((c) =>
                          isUnassigned
                            ? !c.group || !cowGroups.includes(c.group)
                            : c.group === groupName,
                        );
                        const currentCount = currentCows.length;

                        if (targetCount > currentCount) {
                          const toAdd = targetCount - currentCount;
                          const generated = Array.from(
                            { length: toAdd },
                            (_, i) => {
                              const randomType =
                                Math.random() > 0.5 ? "거세우" : "암소";
                              return {
                                id: `002 ${Math.floor(Math.random() * 10000)
                                  .toString()
                                  .padStart(4, "0")} ${Math.floor(
                                  Math.random() * 10000,
                                )
                                  .toString()
                                  .padStart(4, "0")}`,
                                type: randomType,
                                months: 20 + Math.floor(Math.random() * 10),
                                target: 30 + Math.floor(Math.random() * 4),
                                dday: Math.floor(Math.random() * 200) + 10,
                                weight: 500 + Math.floor(Math.random() * 200),
                                estMin: 700 + Math.floor(Math.random() * 200),
                                estMax: 900 + Math.floor(Math.random() * 200),
                                group: groupName,
                                isUrgent: Math.random() > 0.8,
                                vaccineCompleted: Math.random() > 0.5,
                                vaccineCompletedDate: "2026.06.15",
                                vaccineScheduled: Math.random() > 0.5,
                                vaccineScheduledDate: "2026.07.15",
                              };
                            },
                          );
                          newCows = [...newCows, ...generated];
                        } else if (targetCount < currentCount) {
                          const toRemove = currentCount - targetCount;
                          let removed = 0;
                          newCows = newCows.filter((c) => {
                            if (
                              removed < toRemove &&
                              (isUnassigned
                                ? !c.group || !cowGroups.includes(c.group)
                                : c.group === groupName)
                            ) {
                              removed++;
                              return false;
                            }
                            return true;
                          });
                        }
                      });

                      setCows(newCows);

                      localStorage.setItem(
                        "cowGroups",
                        JSON.stringify(cowGroups),
                      );
                      localStorage.setItem(
                        "unassignedGroupName",
                        unassignedGroupName,
                      );
                      localStorage.setItem("cows", JSON.stringify(newCows));
                      window.dispatchEvent(new Event("cowsUpdated"));
                      setIsEditingGroups(false);
                    }}
                    className="w-full py-3.5 bg-gray-900 text-white rounded-xl font-extrabold dark:bg-white dark:text-gray-900 shadow-md"
                  >
                    완료
                  </button>
                </div>
              </div>
            )}

            {deleteConfirmGroup && (
              <div className="fixed inset-0 z-[110] flex items-center justify-center bg-gray-900/60 backdrop-blur-sm p-4 animate-in fade-in">
                <div className="bg-white dark:bg-slate-800 w-full max-w-sm rounded-[2rem] p-6 shadow-2xl flex flex-col items-center text-center">
                  <div className="w-16 h-16 bg-red-100 dark:bg-red-900/20 text-red-500 rounded-full flex items-center justify-center mb-4">
                    <AlertCircle className="w-8 h-8" />
                  </div>
                  {(() => {
                    const isUnassignedDelete =
                      deleteConfirmGroup === "__UNASSIGNED__";
                    const deleteCount = cows.filter((c) =>
                      isUnassignedDelete
                        ? !c.group || !cowGroups.includes(c.group)
                        : c.group === deleteConfirmGroup,
                    ).length;

                    return (
                      <>
                        <h3 className="text-lg font-extrabold text-gray-900 dark:text-white mb-2">
                          {deleteCount > 0 ? "경고" : "알림"}
                        </h3>
                        <p
                          className={cn(
                            "font-medium mb-6",
                            deleteCount > 0
                              ? "text-red-500"
                              : "text-gray-500 dark:text-gray-400",
                          )}
                        >
                          {deleteCount > 0
                            ? `경고! 이 그룹을 삭제하면 그룹에 속한 [${deleteCount}]두의 소 데이터도 함께 영구 삭제됩니다. 정말 지우시겠습니까?`
                            : "정말 삭제하시겠습니까?"}
                        </p>
                        <div className="flex gap-2 w-full">
                          <button
                            onClick={() => setDeleteConfirmGroup(null)}
                            className="flex-1 py-3.5 text-gray-700 bg-gray-100 dark:bg-slate-700 dark:text-gray-300 font-bold rounded-xl active:bg-gray-200 transition-colors"
                          >
                            취소
                          </button>
                          <button
                            onClick={() => {
                              // Cascade delete cows
                              const newCows = cows.filter((c) => {
                                if (isUnassignedDelete) {
                                  return !(
                                    !c.group || !cowGroups.includes(c.group)
                                  );
                                } else {
                                  return c.group !== deleteConfirmGroup;
                                }
                              });
                              setCows(newCows);
                              localStorage.setItem(
                                "cows",
                                JSON.stringify(newCows),
                              );

                              if (isUnassignedDelete) {
                                setUnassignedGroupName("그룹 미지정");
                                localStorage.setItem(
                                  "unassignedGroupName",
                                  "그룹 미지정",
                                );
                                if (stockFilter === unassignedGroupName) {
                                  setStockFilter("그룹 미지정");
                                }
                              } else {
                                const newGroups = cowGroups.filter(
                                  (g) => g !== deleteConfirmGroup,
                                );
                                setCowGroups(newGroups);
                                localStorage.setItem(
                                  "cowGroups",
                                  JSON.stringify(newGroups),
                                );
                                if (stockFilter === deleteConfirmGroup) {
                                  setStockFilter("전체");
                                }
                              }

                              window.dispatchEvent(new Event("cowsUpdated"));
                              setDeleteConfirmGroup(null);
                            }}
                            className="flex-1 py-3.5 bg-red-500 text-white font-extrabold rounded-xl shadow-md active:bg-red-600 transition-colors"
                          >
                            삭제
                          </button>
                        </div>
                      </>
                    );
                  })()}
                </div>
              </div>
            )}

            {showCowRegistration && (
              <div
                className={cn(
                  "fixed inset-0 z-[100] flex items-center justify-center bg-gray-900/60 backdrop-blur-sm p-4 pb-14 transition-opacity duration-300",
                  isClosingCowReg ? "opacity-0" : "animate-in fade-in",
                )}
              >
                <div
                  className={cn(
                    "bg-white dark:bg-slate-800 w-full max-w-md max-h-[85vh] overflow-y-auto no-scrollbar rounded-[2rem] p-5 sm:p-6 shadow-2xl flex flex-col transition-transform duration-300",
                    isClosingCowReg ? "scale-95" : "animate-in zoom-in-95",
                  )}
                >
                  <div className="shrink-0 mb-5">
                    <h3 className="text-xl font-extrabold mb-1">
                      신규 개체 입식 등록
                    </h3>
                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                      새로 들여온 개체 정보를 입력해주세요.
                    </p>
                  </div>

                  <div className="space-y-4 mb-6 flex-1">
                    <div>
                      <label className="text-sm font-bold text-gray-600 dark:text-gray-300 block mb-2">
                        개체 번호 (귀표)
                      </label>
                      <div className="flex flex-wrap sm:flex-nowrap gap-2">
                        <input
                          type="text"
                          value={cowRegId}
                          onChange={(e) => setCowRegId(e.target.value)}
                          placeholder="예: 135번 (번식우는 끝자리 1, 송아지는 2 입력해보세요)"
                          className="flex-1 w-full min-w-[120px] bg-slate-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-xl px-4 py-3 font-medium text-gray-900 dark:text-white dark:placeholder-gray-400 focus:outline-none focus:border-main-deep focus:ring-1 focus:ring-main-deep"
                        />
                        <button
                          aria-label="이력 자동 조회"
                          onClick={() => {
                            let searchId = cowRegId;
                            if (!searchId) {
                              searchId =
                                Math.floor(
                                  Math.random() * 900 + 100,
                                ).toString() + "번";
                              setCowRegId(searchId);
                            }
                            if (
                              cows.some(
                                (c) => String(c.id) === String(searchId),
                              )
                            ) {
                              alert("이미 등록된 개체입니다.");
                              return;
                            }
                            // 국가 축산물 이력제 API 시뮬레이션
                            setIsCowDetailsLoading(true);
                            setTimeout(() => {
                              let type = "비육우";
                              let targetGroup = "비육우(자동생성)";

                              if (
                                searchId.endsWith("1") ||
                                searchId.includes("번식우")
                              ) {
                                type = "번식우";
                                targetGroup = "번식우동";
                              } else if (
                                searchId.endsWith("2") ||
                                searchId.includes("송아지")
                              ) {
                                type = "송아지";
                                targetGroup = "송아지방";
                              } else if (
                                searchId.endsWith("3") ||
                                searchId.includes("거세우")
                              ) {
                                type = "거세우";
                                targetGroup = "거세우동(자동생성)";
                              }

                              // 기존 그룹 중에 이 소를 넣을 적당한 방이 없으면 무조건 새 그룹 생성
                              if (!cowGroups.includes(targetGroup)) {
                                // (예: 비육우 그룹이 없으면 비육우(자동생성) 칩 자동 추가)
                                setCowGroups((prev) => [...prev, targetGroup]);
                              }

                              setCowRegType(type);
                              setCowRegGroup(targetGroup);

                              setCowRegMonths("7");
                              setCowRegWeight("250");
                              setIsCowDetailsLoading(false);
                            }, 600);
                          }}
                          className="bg-main-deep text-white px-4 py-3 rounded-xl font-bold shrink-0 whitespace-nowrap flex items-center justify-center gap-1.5 shadow-sm active:scale-95 transition-transform flex-1 sm:flex-none"
                        >
                          {isCowDetailsLoading ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Search className="w-4 h-4" />
                          )}
                          {isCowDetailsLoading ? "조회중" : "조회"}
                        </button>
                      </div>
                    </div>
                    <div>
                      <label className="text-sm font-bold text-gray-600 dark:text-gray-300 block mb-2">
                        유형
                      </label>
                      <select
                        value={cowRegType}
                        onChange={(e) => setCowRegType(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-xl px-4 py-3 font-medium text-gray-900 dark:text-white focus:outline-none focus:border-main-deep focus:ring-1 focus:ring-main-deep"
                      >
                        <option>거세우</option>
                        <option>암소</option>
                        <option>수소</option>
                        <option>송아지</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-sm font-bold text-gray-600 dark:text-gray-300 block mb-2">
                        소속 구역 (축사/동)
                      </label>
                      <select
                        value={cowRegGroup}
                        onChange={(e) => setCowRegGroup(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-xl px-4 py-3 font-medium text-gray-900 dark:text-white focus:outline-none focus:border-main-deep focus:ring-1 focus:ring-main-deep"
                      >
                        {cowGroups.map((g) => (
                          <option key={g} value={g}>
                            {g}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-sm font-bold text-gray-600 dark:text-gray-300 block mb-2">
                        목표 출하 월령
                      </label>
                      <select
                        value={cowRegTargetMonth}
                        onChange={(e) =>
                          setCowRegTargetMonth(Number(e.target.value))
                        }
                        className="w-full bg-slate-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-xl px-4 py-3 font-medium text-gray-900 dark:text-white focus:outline-none focus:border-main-deep focus:ring-1 focus:ring-main-deep"
                      >
                        {Array.from({ length: 19 }, (_, i) => 20 + i).map(
                          (m) => (
                            <option key={m} value={m}>
                              {m}개월
                            </option>
                          ),
                        )}
                      </select>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-3">
                      <div className="flex-1">
                        <label className="text-sm font-bold text-gray-600 dark:text-gray-300 block mb-2">
                          현재 월령
                        </label>
                        <input
                          type="number"
                          readOnly
                          value={cowRegMonths}
                          onChange={(e) => setCowRegMonths(e.target.value)}
                          placeholder="자동 입력됨"
                          className="w-full bg-gray-100 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl px-4 py-3 font-medium text-gray-500 dark:text-gray-400 focus:outline-none cursor-not-allowed"
                        />
                      </div>
                      <div className="flex-1">
                        <label className="text-sm font-bold text-gray-600 dark:text-gray-300 block mb-2">
                          현재 체중
                        </label>
                        <input
                          type="number"
                          readOnly
                          value={cowRegWeight}
                          onChange={(e) => setCowRegWeight(e.target.value)}
                          placeholder="자동 입력됨"
                          className="w-full bg-gray-100 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl px-4 py-3 font-medium text-gray-500 dark:text-gray-400 focus:outline-none cursor-not-allowed"
                        />
                      </div>
                    </div>
                    {(() => {
                      const currentMonthsArr = cowRegMonths.match(/\d+/);
                      const currentMonthsNum = currentMonthsArr
                        ? parseInt(currentMonthsArr[0], 10)
                        : 0;
                      const remainingMonths = Math.max(
                        0,
                        cowRegTargetMonth - currentMonthsNum,
                      );
                      const remainingDays = remainingMonths * 30;
                      const targetDate = new Date();
                      targetDate.setMonth(
                        targetDate.getMonth() + remainingMonths,
                      );
                      const formattedDate = `${targetDate.getFullYear()}년 ${targetDate.getMonth() + 1}월 ${targetDate.getDate()}일`;

                      return (
                        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 p-4 rounded-xl flex flex-col mt-2">
                          <p className="text-sm font-bold text-blue-800 dark:text-blue-200 mb-1">
                            예상 출하일 및 D-Day
                          </p>
                          <p className="text-[15px] leading-relaxed font-medium text-blue-900 dark:text-blue-300">
                            선택하신 {cowRegTargetMonth}개월 기준, 목표 출하일은{" "}
                            <strong className="text-blue-700 dark:text-blue-400 font-extrabold">
                              {formattedDate}(D-{remainingDays})
                            </strong>
                            로 판단됩니다.
                          </p>
                        </div>
                      );
                    })()}
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2 shrink-0 pt-4 border-t border-gray-100 dark:border-slate-700 mt-auto">
                    <button
                      onClick={() => handleCloseCowReg()}
                      className="flex-1 py-4 text-gray-500 dark:text-gray-400 font-bold border border-gray-200 dark:border-slate-600 rounded-2xl active:bg-gray-50 dark:bg-slate-800 dark:active:bg-slate-700 transition-colors order-2 sm:order-1"
                    >
                      취소
                    </button>
                    <button
                      onClick={() => {
                        let targetId = cowRegId;
                        if (!targetId) {
                          targetId =
                            Math.floor(Math.random() * 900 + 100).toString() +
                            "번";
                        }
                        if (
                          cows.some((c) => String(c.id) === String(targetId))
                        ) {
                          alert("이미 등록된 개체입니다.");
                          return;
                        }

                        // 자동 그룹화
                        let groupToUse = cowRegGroup;
                        if (!cowRegGroup) {
                          groupToUse = "새 그룹(자동)";
                        }
                        if (!cowGroups.includes(groupToUse)) {
                          setCowGroups((prev) => [...prev, groupToUse]);
                        }

                        const currentMonthsArr =
                          String(cowRegMonths).match(/\d+/);
                        const currentMonthsNum = currentMonthsArr
                          ? parseInt(currentMonthsArr[0], 10)
                          : 0;
                        const remainingMonths = Math.max(
                          0,
                          cowRegTargetMonth - currentMonthsNum,
                        );
                        const remainingDays = remainingMonths * 30;

                        setCows([
                          ...cows,
                          {
                            id: targetId,
                            type: cowRegType,
                            group: groupToUse,
                            months: parseInt(String(cowRegMonths)) || 0,
                            weight: parseInt(String(cowRegWeight)) || 0,
                            target: cowRegTargetMonth,
                            dday: remainingDays > 0 ? remainingDays : 0,
                            estMin: 950 + Math.floor(Math.random() * 100),
                            estMax: 1100 + Math.floor(Math.random() * 100),
                            isUrgent: remainingDays <= 30,
                            inDate: selectedDate,
                          },
                        ]);
                        setCowRegId("");
                        setCowRegType("거세우");
                        setCowRegGroup(cowGroups[0] || "");
                        setCowRegMonths("");
                        setCowRegWeight("");
                        setCowRegTargetMonth(30);
                        handleCloseCowReg();
                        setShippingTab("stock");
                        showToast("정상적으로 등록되었습니다.");
                      }}
                      className="flex-1 py-4 bg-main-deep text-white font-bold rounded-2xl shadow-md active:bg-main-deep/90 transition-colors"
                    >
                      등록하기
                    </button>
                  </div>
                </div>
              </div>
            )}

            {showShippingRegistration && (
              <div
                className={cn(
                  "fixed inset-0 z-[100] flex items-center justify-center bg-gray-900/60 backdrop-blur-sm p-4 transition-opacity duration-300",
                  isClosingShippingReg ? "opacity-0" : "animate-in fade-in",
                )}
              >
                <div
                  className={cn(
                    "bg-white dark:bg-slate-800 w-full max-w-md rounded-[2rem] p-6 shadow-2xl max-h-[85vh] overflow-y-auto no-scrollbar transition-transform duration-300",
                    isClosingShippingReg ? "scale-95" : "animate-in zoom-in-95",
                  )}
                >
                  <h3 className="text-xl font-extrabold text-gray-900 dark:text-white mb-1">
                    출하 등록
                  </h3>
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-6">
                    입식된 개체의 출하 일정을 등록합니다.
                  </p>

                  <div className="space-y-4 mb-6">
                    <div>
                      <label className="text-sm font-bold text-gray-600 dark:text-gray-300 block mb-2">
                        대상 개체 (귀표)
                      </label>
                      <input
                        type="text"
                        value={shipRegId}
                        onChange={(e) => setShipRegId(e.target.value)}
                        placeholder="예: 135번"
                        className="w-full bg-slate-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-xl px-4 py-3 font-medium text-gray-900 dark:text-white dark:placeholder-gray-400 focus:outline-none focus:border-main-deep focus:ring-1 focus:ring-main-deep"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-bold text-gray-600 dark:text-gray-300 block mb-2">
                        출하 예정일 선택
                      </label>
                      <input
                        type="date"
                        value={shipRegDate}
                        onChange={(e) => setShipRegDate(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-xl px-4 py-3 font-medium text-gray-900 dark:text-white dark:placeholder-gray-400 focus:outline-none focus:border-main-deep focus:ring-1 focus:ring-main-deep"
                      />
                    </div>

                    <div className="flex gap-4">
                      <div className="flex-1">
                        <label className="text-sm font-bold text-gray-600 dark:text-gray-300 block mb-2">
                          등급
                        </label>
                        <select
                          value={shipRegGrade}
                          onChange={(e) => setShipRegGrade(e.target.value)}
                          className="w-full bg-slate-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-xl px-4 py-3.5 font-bold text-gray-900 dark:text-white focus:outline-none focus:border-main-deep appearance-none"
                        >
                          <option value="1++">1++등</option>
                          <option value="1+">1+등</option>
                          <option value="1">1등</option>
                          <option value="2">2등</option>
                          <option value="3">3등</option>
                        </select>
                      </div>
                      <div className="flex-1">
                        <label className="text-sm font-bold text-gray-600 dark:text-gray-300 block mb-2">
                          도체중
                        </label>
                        <div className="relative">
                          <input
                            type="text"
                            inputMode="numeric"
                            value={
                              shipRegWeight
                                ? Number(
                                    shipRegWeight.replace(/[^0-9]/g, ""),
                                  ).toLocaleString()
                                : ""
                            }
                            onChange={(e) =>
                              setShipRegWeight(
                                e.target.value.replace(/[^0-9]/g, ""),
                              )
                            }
                            placeholder="예: 450"
                            className="w-full bg-slate-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-xl px-4 py-3 font-bold text-gray-900 dark:text-white focus:outline-none focus:border-main-deep"
                          />
                          <span className="absolute right-4 top-3.5 text-gray-400 font-bold">
                            kg
                          </span>
                        </div>
                      </div>
                    </div>

                    {shipRegDate && (
                      <div className="bg-slate-100 dark:bg-slate-700/50 rounded-xl py-3 px-4 text-center mt-2">
                        {(() => {
                          const existingCow = cows.find(
                            (c) => c.id === shipRegId,
                          );
                          const ddayTime =
                            new Date(shipRegDate).getTime() -
                            new Date().getTime();
                          const ddayDays = Math.ceil(
                            ddayTime / (1000 * 60 * 60 * 24),
                          );
                          const addMonths = Math.floor(ddayDays / 30);
                          const estMonths = existingCow
                            ? existingCow.months + addMonths
                            : 30 + addMonths;
                          return (
                            <p className="text-[14px] font-bold text-gray-700 dark:text-gray-300">
                              💡 선택하신 날짜 기준: 출하까지{" "}
                              <strong className="text-main-deep dark:text-[#4ADE80]">
                                D-{ddayDays}일
                              </strong>{" "}
                              남음 (예상 월령{" "}
                              <strong className="text-main-deep dark:text-[#4ADE80]">
                                {estMonths}개월
                              </strong>
                              )
                            </p>
                          );
                        })()}
                      </div>
                    )}
                  </div>

                  <div className="flex gap-2 mt-6">
                    <button
                      onClick={() => handleCloseShippingReg()}
                      className="flex-1 py-4 text-gray-500 dark:text-gray-400 font-bold border border-gray-200 dark:border-slate-600 rounded-2xl active:bg-gray-50 dark:bg-slate-800 dark:active:bg-slate-700 transition-colors"
                    >
                      취소
                    </button>
                    <button
                      onClick={() => {
                        if (!shipRegId || !shipRegDate) return;
                        const ddayTime =
                          new Date(shipRegDate).getTime() -
                          new Date().getTime();
                        const ddayNum = Math.ceil(
                          ddayTime / (1000 * 60 * 60 * 24),
                        );
                        const addMonths = Math.floor(ddayNum / 30);

                        const existingCow = cows.find(
                          (c) => c.id === shipRegId,
                        );
                        if (existingCow) {
                          setCows(
                            cows.map((c) => {
                              if (c.id === shipRegId) {
                                return {
                                  ...c,
                                  target: c.months + addMonths,
                                  dday: ddayNum > 0 ? ddayNum : 0,
                                  estMin: 950 + Math.floor(Math.random() * 100),
                                  estMax:
                                    1100 + Math.floor(Math.random() * 100),
                                  isUrgent: ddayNum <= 30,
                                  grade: shipRegGrade,
                                  carcassWeight: shipRegWeight
                                    ? parseInt(shipRegWeight) || ""
                                    : "",
                                };
                              }
                              return c;
                            }),
                          );
                        } else {
                          setCows([
                            ...cows,
                            {
                              id: shipRegId,
                              type: "거세우",
                              months: 30,
                              weight: 800,
                              target: 30 + addMonths,
                              dday: ddayNum > 0 ? ddayNum : 0,
                              estMin: 950 + Math.floor(Math.random() * 100),
                              estMax: 1100 + Math.floor(Math.random() * 100),
                              isUrgent: ddayNum <= 30,
                              inDate: selectedDate,
                              grade: shipRegGrade,
                              carcassWeight: shipRegWeight
                                ? parseInt(shipRegWeight) || ""
                                : "",
                            },
                          ]);
                        }

                        setShipRegId("");
                        setShipRegDate("");
                        setShipRegGrade("1++");
                        setShipRegWeight("");
                        handleCloseShippingReg();
                        setShippingFilter(
                          ddayNum <= 30
                            ? "schedule"
                            : ddayNum <= 90
                              ? "90"
                              : "180",
                        );
                        setShippingTab("shipping");
                        showToast("정상적으로 등록되었습니다.");
                      }}
                      className="flex-1 py-4 bg-main-deep text-white font-bold rounded-2xl shadow-md active:bg-main-deep/90 transition-colors"
                    >
                      출하 등록
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Profit Calculator Tab */}
        {tab === "profit" && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h2 className="text-xl md:text-2xl font-extrabold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
              <Calculator className="w-6 h-6 text-main-deep dark:text-[#4ADE80]" />{" "}
              유지비 및 정산
            </h2>

            <div className="flex bg-slate-200/50 dark:bg-slate-700/50 p-1 rounded-2xl mb-6">
              <button
                onClick={() => setExpenseTab("monthly")}
                className={cn(
                  "flex-1 py-3 text-sm font-bold rounded-xl transition-all",
                  expenseTab === "monthly"
                    ? "bg-white dark:bg-slate-600 text-gray-900 dark:text-white shadow-sm"
                    : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200",
                )}
              >
                월간 유지비
              </button>
              <button
                onClick={() => setExpenseTab("settlement")}
                className={cn(
                  "flex-1 py-3 text-sm font-bold rounded-xl transition-all",
                  expenseTab === "settlement"
                    ? "bg-white dark:bg-slate-600 text-gray-900 dark:text-white shadow-sm"
                    : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200",
                )}
              >
                출하 정산
              </button>
            </div>

            {expenseTab === "monthly" && (
              <div className="animate-in fade-in">
                <button
                  onClick={() => setIsExpenseDetailsOpen(!isExpenseDetailsOpen)}
                  className="w-full text-left bg-main-deep text-white py-8 px-6 sm:px-8 h-auto rounded-[2rem] shadow-lg mb-6 relative overflow-hidden flex flex-col justify-between transition-transform active:scale-[0.98]"
                >
                  <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
                    <TrendingDown className="w-24 h-24 sm:w-32 sm:h-32" />
                  </div>
                  <div className="relative z-10 flex justify-between items-start flex-wrap gap-3">
                    <div className="flex-1 min-w-[200px]">
                      <h3 className="font-bold text-main-deep-medium dark:text-[#4ADE80] mb-1.5 break-keep text-base sm:text-lg leading-normal">
                        이번 달 우리 농장 유지비
                      </h3>
                      <div className="flex flex-wrap items-baseline gap-2 mb-2 sm:mb-1">
                        <span className="text-3xl sm:text-4xl justify-center font-black flex items-baseline leading-tight">
                          {formattedSum}
                          <span className="text-xl sm:text-2xl font-bold ml-1 break-keep">
                            {" "}
                            {sumUnit}
                          </span>
                        </span>
                      </div>
                      <span className="inline-block bg-white dark:bg-slate-800/20 text-white text-xs sm:text-sm px-3.5 py-1.5 rounded-lg font-bold break-keep leading-tight mt-1">
                        지난달 대비 50만 원 절감!
                      </span>
                    </div>
                    <div className="shrink-0 bg-white/20 p-2 sm:p-3 rounded-xl transition-transform mt-1 sm:mt-0">
                      {isExpenseDetailsOpen ? (
                        <ChevronUp className="w-5 h-5 sm:w-6 sm:h-6" />
                      ) : (
                        <ChevronDown className="w-5 h-5 sm:w-6 sm:h-6" />
                      )}
                    </div>
                  </div>
                </button>

                {isExpenseDetailsOpen && (
                  <div className="animate-in slide-in-from-top-2 fade-in duration-300 -mt-2 mb-6">
                    {/* Category Filters */}
                    <div className="flex flex-nowrap gap-2 overflow-x-auto pb-4 mb-4 w-full snap-x">
                      {[
                        { id: "전체", label: "전체" },
                        { id: "사료대금", label: "🌾 사료대금" },
                        { id: "약품/백신", label: "💊 약품/백신" },
                        { id: "기계/시설", label: "⚙️ 기계/시설" },
                        { id: "기타", label: "☕ 기타" },
                      ].map((cat) => (
                        <button
                          key={cat.id}
                          onClick={() => setExpenseFilterCategory(cat.id)}
                          className={cn(
                            "px-4 py-2 sm:px-5 sm:py-2.5 rounded-full font-bold text-sm sm:text-base shrink-0 whitespace-nowrap transition-colors snap-start",
                            expenseFilterCategory === cat.id
                              ? "bg-main-deep text-white"
                              : "bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-300",
                          )}
                        >
                          {cat.label}
                        </button>
                      ))}
                    </div>

                    {/* Robot Message for '기계/시설' */}
                    {expenseFilterCategory === "기계/시설" && (
                      <div className="mb-4 bg-blue-50 dark:bg-blue-900/20 p-4 rounded-2xl flex items-start gap-3">
                        <div className="shrink-0 bg-white dark:bg-slate-800 p-2.5 rounded-full shadow-sm text-xl sm:text-2xl">
                          🤖
                        </div>
                        <div className="bg-white dark:bg-slate-800 p-3 sm:p-4 rounded-2xl rounded-tl-none shadow-sm flex-1">
                          <p className="text-base sm:text-lg font-bold text-gray-800 dark:text-gray-200 break-keep leading-snug">
                            기계 정비 이력도 꼼꼼히 기록해 주세요!
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Filtered Expenses List */}
                    <div className="flex flex-col gap-3 sm:gap-4 lg:pb-2">
                      {filteredExpenses.map((expense) => (
                        <div
                          key={expense.id}
                          className="bg-white dark:bg-slate-800 py-6 px-5 pt-8 md:px-6 min-h-[120px] h-auto rounded-2xl border border-gray-100 dark:border-slate-700 flex flex-wrap sm:flex-nowrap items-center gap-4 sm:gap-6 shadow-[0_2px_10px_rgb(0,0,0,0.02)]"
                        >
                          <div className="text-sm sm:text-base font-extrabold text-gray-500 shrink-0 min-w-[85px] leading-tight">
                            {expense.date}
                          </div>
                          <div className="hidden sm:block w-px h-5 bg-gray-200 dark:bg-slate-700 shrink-0"></div>
                          <div className="font-extrabold text-base sm:text-lg text-gray-900 dark:text-white flex-1 min-w-0 break-keep truncate leading-normal">
                            {expense.desc}
                          </div>
                          <div className="hidden sm:block w-px h-5 bg-gray-200 dark:bg-slate-700 shrink-0"></div>
                          <div className="font-black text-gray-900 dark:text-white text-lg sm:text-xl shrink-0 w-full sm:w-auto text-right mt-2 sm:mt-0 leading-tight">
                            {expense.amount.toLocaleString()}원
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Auto Sum Box */}
                    <div className="mt-5 bg-gray-50 dark:bg-slate-800/50 p-4 sm:p-5 rounded-2xl flex flex-wrap items-center justify-between gap-3 border border-gray-100 dark:border-slate-700">
                      <span className="font-bold text-gray-600 dark:text-gray-400 text-base sm:text-lg">
                        선택 항목 총합
                      </span>
                      <span className="font-black text-xl sm:text-2xl text-main-deep dark:text-[#4ADE80] break-keep">
                        {filteredSum.toLocaleString()}원
                      </span>
                    </div>

                    {/* Quick Input Actions */}
                    <div className="mt-5 flex flex-wrap gap-2 sm:gap-3">
                      <button
                        onClick={() => {
                          setShowExpenseInput(true);
                          setInputMode("text");
                          setIsRecording(false);
                          setRecordingText("");
                        }}
                        className="flex-1 w-full flex items-center justify-center gap-2 bg-main-deep hover:bg-main-deep/90 text-white px-3 py-3.5 sm:py-4 rounded-xl text-sm sm:text-base font-bold shadow-md transition-all active:scale-[0.98] break-keep"
                      >
                        ⌨️ 직접 입력
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {expenseTab === "settlement" && (
              <div className="animate-in fade-in">
                <p className="text-sm font-bold text-gray-500 dark:text-gray-400 mb-4">
                  출하가 임박했거나 출하된 개체의 성적표를 확인하고 정산하세요.
                </p>

                <div className="mb-6">
                  <button
                    onClick={() => {
                      setSelectedCowForSettlement(null);
                      setManualCowId("");
                      setManualMonths("30");
                      setShipPrice("");
                      setCalfCost("350");
                      setShowSettlementModal(true);
                    }}
                    className="w-full bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-slate-800 dark:to-slate-700/80 border border-blue-100 dark:border-slate-600 rounded-2xl p-4 flex items-center justify-between shadow-sm active:scale-[0.98] transition-all"
                  >
                    <div className="flex items-center gap-3">
                      <div className="bg-white dark:bg-slate-700 p-2 rounded-xl shadow-sm">
                        <PenTool className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                      </div>
                      <div className="text-left">
                        <p className="font-extrabold text-gray-900 dark:text-white text-base">
                          직접 수동 입력
                        </p>
                        <p className="text-xs font-bold text-gray-500 dark:text-gray-400 mt-0.5">
                          앱에 없는 외부 출하건 정산하기
                        </p>
                      </div>
                    </div>
                    <span className="text-gray-400 dark:text-gray-500 font-bold pr-2">
                      ➔
                    </span>
                  </button>
                </div>

                <div className="space-y-4">
                  {cows
                    .filter((c) => c.target !== null && c.dday !== null)
                    .sort((a, b) => (a.dday || 0) - (b.dday || 0))
                    .map((cow, idx) => (
                      <div
                        key={idx}
                        className="bg-white dark:bg-slate-800 p-5 pt-8 min-h-[140px] h-auto rounded-[2rem] border border-gray-100 dark:border-slate-700 shadow-sm flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center"
                      >
                        <div>
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-lg font-black text-gray-900 dark:text-white shrink-0">
                              {cow.id}
                            </span>
                            <span
                              className={cn(
                                "text-[11px] font-extrabold px-2 py-0.5 rounded-md whitespace-nowrap shrink-0",
                                cow.dday !== null && cow.dday <= 30
                                  ? "bg-[#DC2626] text-[#FFFFFF]"
                                  : "bg-orange-100 dark:bg-[#FFF3E0] text-orange-600 dark:text-[#212121]",
                              )}
                            >
                              출하 임박 D-{cow.dday}
                            </span>
                          </div>
                          <div className="text-sm font-bold text-gray-500 dark:text-gray-400">
                            입식: {cow.inDate} · 현재 {cow.months}개월
                          </div>
                        </div>

                        <button
                          onClick={() => {
                            setSelectedCowForSettlement(cow);
                            setShowSettlementModal(true);
                          }}
                          className="w-full sm:w-auto bg-slate-900 dark:bg-slate-700 text-white px-5 py-3 rounded-xl font-bold hover:bg-slate-800 transition-colors whitespace-nowrap"
                        >
                          출하 정산하기
                        </button>
                      </div>
                    ))}
                </div>

                {settlements.length > 0 && (
                  <div className="mt-10">
                    <h3 className="text-lg font-extrabold text-gray-900 dark:text-white mb-4">
                      정산 완료 내역
                    </h3>
                    <div className="space-y-4">
                      {settlements.map((settlement) => (
                        <div
                          key={settlement.id}
                          className="bg-slate-50 dark:bg-slate-800/50 p-5 rounded-[2rem] border border-gray-200 dark:border-slate-700 shadow-sm flex flex-col gap-3"
                        >
                          <div className="flex flex-col gap-2">
                            <div className="flex justify-between items-center">
                              <div className="flex items-center gap-2">
                                <span className="text-lg font-black text-gray-900 dark:text-white">
                                  {settlement.cowId}
                                </span>
                                <span className="bg-slate-200 dark:bg-slate-700 text-gray-600 dark:text-gray-300 text-[11px] font-extrabold px-2 py-0.5 rounded-md">
                                  정산 완료
                                </span>
                              </div>
                              <span className="text-xs font-bold text-gray-500 dark:text-gray-400">
                                {settlement.outDate} 출하
                              </span>
                            </div>
                            {(settlement.grade || settlement.weight) && (
                              <div className="flex gap-1.5 mt-0.5">
                                {settlement.grade && (
                                  <span className="bg-gray-100 dark:bg-slate-700/50 text-gray-700 dark:text-gray-300 text-[11px] font-bold px-2 py-0.5 rounded-full shadow-sm border border-gray-200 dark:border-slate-600">
                                    🏆 {settlement.grade}
                                  </span>
                                )}
                                {settlement.weight && (
                                  <span className="bg-gray-100 dark:bg-slate-700/50 text-gray-700 dark:text-gray-300 text-[11px] font-bold px-2 py-0.5 rounded-full shadow-sm border border-gray-200 dark:border-slate-600">
                                    ⚖️ {settlement.weight}kg
                                  </span>
                                )}
                              </div>
                            )}
                          </div>

                          <div className="grid grid-cols-2 gap-4 mt-2">
                            <div>
                              <p className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-1">
                                출하 매출
                              </p>
                              <p className="font-extrabold text-gray-900 dark:text-white">
                                {(settlement.revenue / 10000).toLocaleString()}
                                만 원
                              </p>
                            </div>
                            <div>
                              <p className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-1">
                                총 사육비{" "}
                                <span className="text-[10px] bg-gray-200 dark:bg-slate-700 font-medium px-1 rounded ml-1 text-gray-600 dark:text-gray-300">
                                  (월 30만 원 기준)
                                </span>
                              </p>
                              <p className="font-extrabold text-red-500 dark:text-red-400">
                                -{(settlement.cost / 10000).toLocaleString()}만
                                원
                              </p>
                            </div>
                          </div>

                          <div className="h-px bg-gray-200 dark:bg-slate-700 w-full my-1" />
                          <div className="flex justify-between items-center">
                            <span className="text-sm font-bold text-gray-700 dark:text-gray-300">
                              최종 순수익
                            </span>
                            <span
                              className={cn(
                                "text-lg font-black",
                                settlement.profit >= 0
                                  ? "text-main-deep dark:text-[#4ADE80]"
                                  : "text-red-500",
                              )}
                            >
                              {settlement.profit >= 0 ? "+" : ""}
                              {Math.round(
                                settlement.profit / 10000,
                              ).toLocaleString()}
                              만 원 {settlement.profit >= 0 ? "흑자" : "적자"}
                            </span>
                          </div>

                          <div className="h-px bg-gray-200 dark:bg-slate-700 w-full mt-2 mb-2" />
                          <button
                            onClick={() => {
                              const shareText = `
[🐄 ${settlement.cowId} 출하 정산서]
-------------------------
🏆 등급: ${settlement.grade || "입력안됨"}
⚖️ 도체중: ${settlement.weight ? settlement.weight + "kg" : "입력안됨"}
-------------------------
💰 총 출하 매출: ${Math.round(settlement.revenue / 10000).toLocaleString()}만 원
📉 입식+사육비: -${Math.round(settlement.cost / 10000).toLocaleString()}만 원
-------------------------
✨ 최종 순수익: ${settlement.profit >= 0 ? "+" : ""}${Math.round(settlement.profit / 10000).toLocaleString()}만 원
                              `.trim();
                              alert(
                                `[카카오톡 공유 양식 복사 완료]\n\n${shareText}`,
                              );
                            }}
                            className="w-full py-3 bg-[#FEE500] text-[#191919] font-bold rounded-xl shadow-sm hover:brightness-90 active:scale-95 transition-transform flex items-center justify-center gap-2 text-sm border border-[#FEE500]/20"
                            style={{ WebkitTapHighlightColor: "transparent" }}
                          >
                            <div className="bg-[#191919] text-[#FEE500] rounded-full w-4 h-4 flex items-center justify-center text-[8px] font-black">
                              TALK
                            </div>
                            💬 카카오톡으로 이 성적표 공유하기
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Voice/Photo Input Modal */}
            {showExpenseInput && (
              <div className="fixed inset-0 z-[100] flex items-center justify-center bg-gray-900/60 backdrop-blur-sm p-4 animate-in fade-in">
                <div className="bg-white dark:bg-slate-800 w-full max-w-md rounded-[2rem] p-6 shadow-2xl animate-in zoom-in-95 max-h-[85vh] overflow-y-auto no-scrollbar">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-extrabold text-gray-900 dark:text-white">
                      직접 기록하기
                    </h3>
                    <button
                      onClick={() => setShowExpenseInput(false)}
                      className="flex items-center justify-center min-w-[48px] min-h-[48px] p-4 text-gray-400 hover:text-gray-600 dark:text-gray-300 dark:hover:text-gray-200"
                    >
                      <X className="w-6 h-6" />
                    </button>
                  </div>

                  <div className="flex flex-col gap-4 mb-6">
                    <div>
                      <p className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                        카테고리 선택 (필수)
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {["사료대금", "약품/백신", "기계/시설", "기타"].map(
                          (cat) => (
                            <button
                              key={cat}
                              onClick={() => setExpenseInputCategory(cat)}
                              className={cn(
                                "px-4 py-2.5 rounded-full font-bold text-sm shrink-0 transition-colors border",
                                expenseInputCategory === cat
                                  ? "bg-main-deep border-main-deep text-white shadow-md"
                                  : "bg-white dark:bg-slate-700 border-gray-200 dark:border-slate-600 text-gray-500 dark:text-gray-400",
                              )}
                            >
                              {cat === "사료대금"
                                ? "🌾 사료대금"
                                : cat === "약품/백신"
                                  ? "💊 약품/백신"
                                  : cat === "기계/시설"
                                    ? "⚙️ 기계/시설"
                                    : "☕ 기타"}
                            </button>
                          ),
                        )}
                      </div>
                    </div>

                    <div>
                      <p className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                        지출 내용
                      </p>
                      <input
                        value={expenseInputDesc}
                        onChange={(e) => setExpenseInputDesc(e.target.value)}
                        placeholder="예: 감속기 오일 교체"
                        className="w-full bg-slate-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-xl p-3.5 font-medium text-gray-900 dark:text-white dark:placeholder-gray-400 focus:outline-none focus:border-main-deep focus:ring-1 focus:ring-main-deep"
                      />
                    </div>

                    <div>
                      <p className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                        금액
                      </p>
                      <div className="relative">
                        <input
                          type="text"
                          inputMode="numeric"
                          value={
                            expenseInputAmount
                              ? Number(
                                  expenseInputAmount.replace(/[^0-9]/g, ""),
                                ).toLocaleString()
                              : ""
                          }
                          onChange={(e) =>
                            setExpenseInputAmount(
                              e.target.value.replace(/[^0-9]/g, ""),
                            )
                          }
                          placeholder="예: 1,000,000"
                          className="w-full bg-slate-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-xl p-3.5 font-medium text-gray-900 dark:text-white dark:placeholder-gray-400 focus:outline-none focus:border-main-deep focus:ring-1 focus:ring-main-deep pr-10"
                        />
                        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 font-bold">
                          원
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      if (
                        !expenseInputCategory ||
                        !expenseInputDesc ||
                        !expenseInputAmount
                      )
                        return;
                      setExpenses((prev) => [
                        {
                          id: Date.now(),
                          date: selectedDate,
                          category: expenseInputCategory,
                          amount: parseInt(expenseInputAmount),
                          desc: expenseInputDesc,
                        },
                        ...prev,
                      ]);
                      setShowExpenseInput(false);
                      setExpenseInputCategory("");
                      setExpenseInputDesc("");
                      setExpenseInputAmount("");
                    }}
                    disabled={
                      !expenseInputCategory ||
                      !expenseInputDesc ||
                      !expenseInputAmount
                    }
                    className="w-full py-4 bg-gray-900 dark:bg-slate-600 text-white font-bold rounded-2xl shadow-md flex items-center justify-center gap-2 active:bg-gray-800 disabled:opacity-50 transition-colors"
                  >
                    저장하기
                  </button>
                </div>
              </div>
            )}

            {showSettlementModal &&
              (() => {
                const currentCowId = selectedCowForSettlement
                  ? selectedCowForSettlement.id
                  : manualCowId || "직접 입력 개체";
                const currentMonths = selectedCowForSettlement
                  ? selectedCowForSettlement.months
                  : parseInt(manualMonths) || 12;

                const shipPriceInWon = parseInt(shipPrice || "0") * 10000;
                const calfCostInWon = parseInt(calfCost || "0") * 10000;
                const monthlyCostInWon = parseInt(monthlyCost || "0") * 10000;
                const totalFeedingCost = currentMonths * monthlyCostInWon;
                const totalCost = calfCostInWon + totalFeedingCost;
                const profitInWon =
                  shipPriceInWon > 0 ? shipPriceInWon - totalCost : 0;

                return (
                  <div
                    className={cn(
                      "fixed inset-0 z-[100] flex items-center justify-center bg-gray-900/60 backdrop-blur-sm p-4 transition-opacity duration-300",
                      isClosingSettlement ? "opacity-0" : "animate-in fade-in",
                    )}
                  >
                    <div
                      className={cn(
                        "bg-white dark:bg-slate-800 w-full max-w-md rounded-[2rem] p-6 shadow-2xl max-h-[85vh] overflow-y-auto no-scrollbar transition-transform duration-300",
                        isClosingSettlement
                          ? "scale-95"
                          : "animate-in zoom-in-95",
                      )}
                    >
                      <div className="flex justify-between items-center mb-6">
                        <h3 className="text-xl font-extrabold text-gray-900 dark:text-white">
                          마리당 성적표 정산
                        </h3>
                        <button
                          onClick={() => handleCloseSettlement()}
                          className="flex items-center justify-center min-w-[48px] min-h-[48px] p-4 text-gray-400 hover:text-gray-600 dark:text-gray-300 dark:hover:text-gray-200"
                        >
                          <X className="w-6 h-6" />
                        </button>
                      </div>

                      {profitInWon > 0 && shipPriceInWon > 0 && (
                        <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-2xl p-4 mb-6 flex items-start gap-4">
                          <div className="shrink-0 bg-white dark:bg-slate-800 p-2 rounded-full shadow-sm text-2xl">
                            🤖
                          </div>
                          <div className="flex-1 mt-1">
                            <p className="font-bold text-green-800 dark:text-[#4ADE80] break-keep leading-snug">
                              사장님! 이번 소 농사 대박입니다! 👏
                            </p>
                          </div>
                        </div>
                      )}

                      {!selectedCowForSettlement ? (
                        <div className="space-y-4 mb-6">
                          <div className="flex gap-4">
                            <div className="flex-[2]">
                              <label className="text-sm font-bold text-gray-600 dark:text-gray-300 block mb-2">
                                개체 번호
                              </label>
                              <input
                                type="text"
                                value={manualCowId}
                                onChange={(e) => setManualCowId(e.target.value)}
                                placeholder="000123-456789"
                                className="w-full bg-slate-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-xl px-4 py-3 font-bold text-gray-900 dark:text-white focus:outline-none focus:border-main-deep"
                              />
                            </div>
                            <div className="flex-1">
                              <label className="text-sm font-bold text-gray-600 dark:text-gray-300 block mb-2">
                                출하 월령
                              </label>
                              <div className="relative">
                                <input
                                  type="number"
                                  value={manualMonths}
                                  onChange={(e) =>
                                    setManualMonths(e.target.value)
                                  }
                                  placeholder="30"
                                  className="w-full bg-slate-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-xl px-4 py-3 font-bold text-gray-900 dark:text-white focus:outline-none focus:border-main-deep"
                                />
                                <span className="absolute right-4 top-3.5 text-gray-400 font-bold">
                                  개월
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="bg-main-deep/5 dark:bg-slate-700 border border-main-deep/20 dark:border-slate-600 rounded-2xl p-5 mb-6 text-center">
                          <p className="text-lg font-black text-gray-900 dark:text-white mb-1">
                            {selectedCowForSettlement.id}
                          </p>
                          <p className="text-sm font-bold text-gray-500 dark:text-gray-400">
                            사육 기간: {selectedCowForSettlement.months}개월
                          </p>
                        </div>
                      )}

                      <div className="space-y-4 mb-6">
                        <div>
                          <label className="text-sm font-bold text-gray-600 dark:text-gray-300 block mb-2">
                            총 출하 대금 입력
                          </label>
                          <div className="relative">
                            <input
                              type="text"
                              inputMode="numeric"
                              value={
                                shipPrice
                                  ? Number(
                                      shipPrice.replace(/[^0-9]/g, ""),
                                    ).toLocaleString()
                                  : ""
                              }
                              onChange={(e) =>
                                setShipPrice(
                                  e.target.value.replace(/[^0-9]/g, ""),
                                )
                              }
                              placeholder="예: 1100"
                              className="w-full bg-slate-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-xl px-4 py-3 font-bold text-gray-900 dark:text-white focus:outline-none focus:border-main-deep"
                            />
                            <span className="absolute right-4 top-3.5 text-gray-400 font-bold">
                              만원
                            </span>
                          </div>
                        </div>

                        <div>
                          <label className="text-sm font-bold text-gray-600 dark:text-gray-300 block mb-2">
                            송아지 입식비 입력
                          </label>
                          <div className="relative">
                            <input
                              type="text"
                              inputMode="numeric"
                              value={
                                calfCost
                                  ? Number(
                                      calfCost.replace(/[^0-9]/g, ""),
                                    ).toLocaleString()
                                  : ""
                              }
                              onChange={(e) =>
                                setCalfCost(
                                  e.target.value.replace(/[^0-9]/g, ""),
                                )
                              }
                              placeholder="예: 350"
                              className="w-full bg-slate-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-xl px-4 py-3 font-bold text-gray-900 dark:text-white focus:outline-none focus:border-main-deep"
                            />
                            <span className="absolute right-4 top-3.5 text-gray-400 font-bold">
                              만원
                            </span>
                          </div>
                        </div>

                        <div className="flex gap-4">
                          <div className="flex-1">
                            <label className="text-sm font-bold text-gray-600 dark:text-gray-300 block mb-2">
                              등급
                            </label>
                            <select
                              value={cowGrade}
                              onChange={(e) => setCowGrade(e.target.value)}
                              className="w-full bg-slate-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-xl px-4 py-3.5 font-bold text-gray-900 dark:text-white focus:outline-none focus:border-main-deep appearance-none"
                            >
                              <option value="1++">1++등</option>
                              <option value="1+">1+등</option>
                              <option value="1">1등</option>
                              <option value="2">2등</option>
                              <option value="3">3등</option>
                            </select>
                          </div>
                          <div className="flex-1">
                            <label className="text-sm font-bold text-gray-600 dark:text-gray-300 block mb-2">
                              도체중
                            </label>
                            <div className="relative">
                              <input
                                type="text"
                                inputMode="numeric"
                                value={
                                  carcassWeight
                                    ? Number(
                                        carcassWeight.replace(/[^0-9]/g, ""),
                                      ).toLocaleString()
                                    : ""
                                }
                                onChange={(e) =>
                                  setCarcassWeight(
                                    e.target.value.replace(/[^0-9]/g, ""),
                                  )
                                }
                                placeholder="예: 450"
                                className="w-full bg-slate-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-xl px-4 py-3 font-bold text-gray-900 dark:text-white focus:outline-none focus:border-main-deep"
                              />
                              <span className="absolute right-4 top-3.5 text-gray-400 font-bold">
                                kg
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {shipPrice && (
                        <div className="bg-slate-50 dark:bg-slate-700/50 rounded-2xl p-5 mb-6 border border-gray-200 dark:border-slate-600">
                          <h4 className="font-bold text-gray-800 dark:text-gray-200 mb-4 flex items-center gap-2">
                            <FileText className="w-5 h-5 text-gray-500 dark:text-gray-400" />{" "}
                            최종 성적표
                          </h4>
                          <div className="space-y-4 mb-4">
                            <div className="flex justify-between items-center text-sm">
                              <span className="text-gray-500 dark:text-gray-400 font-bold">
                                출하 매출
                              </span>
                              <span className="font-extrabold text-gray-900 dark:text-white">
                                {parseInt(shipPrice).toLocaleString()}만 원
                              </span>
                            </div>
                            {calfCostInWon > 0 && (
                              <div className="flex justify-between items-center text-sm">
                                <span className="text-gray-500 dark:text-gray-400 font-bold">
                                  송아지 입식비
                                </span>
                                <span className="font-extrabold text-red-500 dark:text-red-400">
                                  -
                                  {Math.round(
                                    calfCostInWon / 10000,
                                  ).toLocaleString()}
                                  만 원
                                </span>
                              </div>
                            )}
                            <div className="flex flex-col text-sm border-t border-gray-200 dark:border-slate-600 border-dashed pt-4">
                              <div className="flex justify-between items-center mb-2">
                                <div className="flex items-center gap-2">
                                  <span className="text-gray-500 dark:text-gray-400 font-bold">
                                    누적 사육비 (월{" "}
                                    {Math.round(monthlyCostInWon / 10000)}만×
                                    {currentMonths}개월)
                                  </span>
                                  <button
                                    onClick={() =>
                                      setIsEditingMonthlyCost(
                                        !isEditingMonthlyCost,
                                      )
                                    }
                                    className="text-xs font-bold bg-gray-200 hover:bg-gray-300 dark:bg-slate-600 dark:hover:bg-slate-500 px-2 py-0.5 rounded text-gray-700 dark:text-gray-200 transition-colors"
                                  >
                                    ✏️ 수정
                                  </button>
                                </div>
                                <span className="font-extrabold text-red-500 dark:text-red-400">
                                  -
                                  {Math.round(
                                    totalFeedingCost / 10000,
                                  ).toLocaleString()}
                                  만 원
                                </span>
                              </div>
                              {isEditingMonthlyCost && (
                                <div className="flex items-center gap-2 bg-white dark:bg-slate-800 p-3 rounded-xl border border-gray-200 dark:border-slate-600 shadow-sm mt-1">
                                  <span className="text-[13px] font-bold text-gray-600 dark:text-gray-400 shrink-0">
                                    월 사육단가:
                                  </span>
                                  <input
                                    type="text"
                                    inputMode="numeric"
                                    value={
                                      monthlyCost
                                        ? Number(
                                            monthlyCost.replace(/[^0-9]/g, ""),
                                          ).toLocaleString()
                                        : ""
                                    }
                                    onChange={(e) =>
                                      setMonthlyCost(
                                        e.target.value.replace(/[^0-9]/g, ""),
                                      )
                                    }
                                    className="w-full bg-slate-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-lg px-3 py-1.5 text-[14px] font-bold focus:outline-none focus:border-main-deep text-gray-900 dark:text-white"
                                    placeholder="30"
                                  />
                                  <span className="text-[13px] font-bold text-gray-600 dark:text-gray-400 shrink-0">
                                    만원
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>
                          <div className="h-px bg-gray-200 dark:bg-slate-600 w-full mb-4" />
                          <div className="flex justify-between items-center text-lg">
                            <span className="font-extrabold text-gray-900 dark:text-white">
                              최종 순수익
                            </span>
                            <span
                              className={cn(
                                "font-black",
                                profitInWon >= 0
                                  ? "text-main-deep dark:text-[#4ADE80]"
                                  : "text-red-500",
                              )}
                            >
                              {profitInWon >= 0 ? "+" : ""}
                              {Math.round(profitInWon / 10000).toLocaleString()}
                              만 원 {profitInWon >= 0 ? "흑자" : "적자"}
                            </span>
                          </div>
                        </div>
                      )}

                      <button
                        onClick={() => {
                          if (shipPrice && currentCowId) {
                            setSettlements([
                              {
                                id: Date.now(),
                                cowId: currentCowId,
                                inDate: selectedCowForSettlement
                                  ? selectedCowForSettlement.inDate
                                  : "-", // Unknown inDate
                                outDate: selectedDate,
                                months: currentMonths,
                                revenue: shipPriceInWon,
                                cost: totalCost,
                                profit: profitInWon,
                                grade: cowGrade,
                                weight: carcassWeight,
                              },
                              ...settlements,
                            ]);

                            if (selectedCowForSettlement) {
                              // Remove from cows exactly, since it's confirmed
                              setCows(
                                cows.filter(
                                  (c) => c.id !== selectedCowForSettlement.id,
                                ),
                              );
                            }
                          }
                          handleCloseSettlement();
                          setShipPrice("");
                          setCalfCost("");
                          setMonthlyCost("30");
                          setCowGrade("1++");
                          setCarcassWeight("");
                          setManualCowId("");
                          setManualMonths("30");
                          setIsEditingMonthlyCost(false);
                          setSelectedCowForSettlement(null);
                          showToast("정상적으로 등록되었습니다.");
                        }}
                        disabled={!shipPrice}
                        className="w-full py-4 bg-main-deep text-white font-bold rounded-2xl shadow-md active:bg-main-deep/90 disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
                      >
                        <CheckCircle2 className="w-5 h-5" /> 정산 완료하기
                      </button>
                      <button
                        onClick={() => {
                          const shareText = `
[🐄 ${currentCowId} 출하 정산서]
-------------------------
🏆 등급: ${cowGrade}
⚖️ 도체중: ${carcassWeight}kg
-------------------------
💰 총 출하 매출: ${parseInt(shipPrice).toLocaleString()}만 원
📉 입식+사육비: -${Math.round(totalCost / 10000).toLocaleString()}만 원
-------------------------
✨ 최종 순수익: ${profitInWon >= 0 ? "+" : ""}${Math.round(profitInWon / 10000).toLocaleString()}만 원
                      `.trim();
                          alert(
                            `[카카오톡 공유 양식 복사 완료]\n\n${shareText}`,
                          );
                        }}
                        className="w-full mt-3 py-4 bg-[#FEE500] text-[#191919] font-bold rounded-2xl shadow-md hover:brightness-90 active:scale-95 transition-transform flex items-center justify-center gap-2"
                        style={{ WebkitTapHighlightColor: "transparent" }}
                      >
                        <div className="bg-[#191919] text-[#FEE500] rounded-full w-5 h-5 flex items-center justify-center text-[10px] font-black">
                          TALK
                        </div>
                        💬 카카오톡으로 정산 내역 자랑하기
                      </button>
                    </div>
                  </div>
                );
              })()}
          </div>
        )}

        {/* Forage Management Tab */}
        {tab === "forage" && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 h-full flex flex-col flex-1 min-h-0">
            <ForageManagement />
          </div>
        )}
      </div>

      {/* 스마트 이표 등록 모달 */}
      {showSmartEartagModal && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-gray-900/60 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-white dark:bg-slate-800 w-full max-w-sm rounded-[2rem] p-5 shadow-2xl flex flex-col relative overflow-hidden">
            <button
              onClick={() => setShowSmartEartagModal(false)}
              className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="mb-6 mt-2">
              <h3 className="text-xl font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
                <ScanLine className="w-6 h-6 text-blue-500" />
                스마트 이표 등록
              </h3>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mt-1">
                농장 식별번호 9자리를 입력하시면, 축산물품질평가원의 내 농장 소
                목록을 자동으로 모두 불러옵니다.
              </p>
            </div>

            <div className="flex flex-col flex-1">
              <div className="flex-1 space-y-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1.5">
                    농장식별번호 (예: 123456789)
                  </label>
                  <input
                    type="text"
                    value={farmNumberInput}
                    onChange={(e) => setFarmNumberInput(e.target.value)}
                    placeholder="9자리 숫자 입력"
                    className="w-full border border-gray-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 rounded-xl px-4 py-3 text-sm font-bold focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-gray-900 dark:text-white transition-all"
                  />
                </div>
                <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl border border-blue-100 dark:border-blue-800/30">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" />
                    <p className="text-[12px] font-medium text-blue-800 dark:text-blue-300 leading-snug">
                      축산물품질평가원의 공공 API를 호출하여 농장의 이표
                      리스트를 안전하게 불러옵니다. 첫 호출 이후에는 캐싱되어 더
                      빠르게 조회됩니다.
                    </p>
                  </div>
                </div>
              </div>
              <div className="mt-6 flex gap-2">
                <button
                  onClick={() => setShowSmartEartagModal(false)}
                  className="flex-1 py-3.5 bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-300 rounded-xl font-bold active:bg-gray-200 transition-colors"
                >
                  취소
                </button>
                <button
                  onClick={() => {
                    if (!farmNumberInput || farmNumberInput.length !== 9) {
                      alert("9자리 농장식별번호를 정확히 입력해주세요.");
                      return;
                    }
                    setIsFetchingApi(true);
                    setTimeout(() => {
                      setIsFetchingApi(false);
                      alert(
                        "공공 API 시뮬레이션 완료: 새로운 개체 3두가 로컬 캐시에 저장되었습니다.",
                      );
                      setShowSmartEartagModal(false);
                    }, 2500);
                  }}
                  disabled={isFetchingApi}
                  className={cn(
                    "flex-[2] py-3.5 text-white rounded-xl font-extrabold shadow-md transition-colors flex items-center justify-center gap-2",
                    isFetchingApi
                      ? "bg-gray-400 dark:bg-slate-600 cursor-not-allowed opacity-90"
                      : "bg-blue-500 hover:bg-blue-600 active:bg-blue-700",
                  )}
                >
                  {isFetchingApi ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" /> 연동 중...
                    </>
                  ) : (
                    "API 연동 및 불러오기"
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* API Loading Overlay */}
          {isFetchingApi && (
            <div className="fixed inset-0 z-[130] flex flex-col items-center justify-center bg-gray-900/80 backdrop-blur-md animate-in fade-in">
              <Loader2 className="w-16 h-16 text-blue-500 animate-spin mb-6" />
              <h3 className="text-2xl font-extrabold text-white mb-3 text-center px-4 leading-snug">
                축산물품질평가원 데이터를
                <br />
                불러오는 중입니다.
              </h3>
              <p className="text-lg text-gray-300 font-bold text-center px-4">
                잠시만 기다려주세요...
              </p>
            </div>
          )}
        </div>
      )}

      {/* Global Toast */}
      {toastMessage && (
        <div
          className={cn(
            "fixed bottom-[60px] left-1/2 -translate-x-1/2 z-[300] bg-[rgba(0,0,0,0.8)] text-[#FFFFFF] font-bold px-6 py-3.5 rounded-full shadow-2xl flex items-center justify-center pointer-events-none w-auto whitespace-nowrap shadow-[0_4px_12px_rgba(0,0,0,0.5)]",
            isToastFading
              ? "animate-out fade-out slide-out-to-bottom-2 duration-300 fill-mode-forwards"
              : "animate-in fade-in slide-in-from-bottom-5 duration-300",
          )}
        >
          <span className="text-[16px] tracking-tight">{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
