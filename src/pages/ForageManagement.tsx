import { useState, useEffect } from "react";
import { Calculator, Edit2, Check, Trash2 } from "lucide-react";
import { cn } from "../lib/utils";
import { format, addDays } from "date-fns";

const INITIAL_INVENTORY = [
  {
    id: "irg",
    name: "IRG",
    count: 0,
    unit: "롤",
    color: "bg-green-100 text-green-800 dark:text-[#4ADE80]",
    weight: 400,
  },
  {
    id: "straw",
    name: "볏짚",
    count: 0,
    unit: "롤",
    color: "bg-yellow-100 text-yellow-800",
    weight: 300,
  },
  {
    id: "silage",
    name: "옥수수",
    count: 0,
    unit: "롤",
    color: "bg-blue-100 text-blue-800",
    weight: 500,
  },
  {
    id: "other",
    name: "기타",
    count: 0,
    unit: "롤",
    color: "bg-gray-100 dark:bg-slate-700 text-gray-800 dark:text-gray-100",
    weight: 400,
  },
];

export function ForageManagement() {
  const [tab, setTab] = useState<"ledger" | "calc">("ledger");
  const [inventory, setInventory] = useState(() => {
    const saved = localStorage.getItem("forage_inventory");
    if (saved) return JSON.parse(saved);
    return INITIAL_INVENTORY;
  });

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState<string>("");
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem("forage_inventory", JSON.stringify(inventory));
  }, [inventory]);

  const [formItem, setFormItem] = useState("irg");
  const [formType, setFormType] = useState<"in" | "out">("in");
  const [formAmount, setFormAmount] = useState("");

  const [recentEntry, setRecentEntry] = useState<{
    date: string;
    amount: number;
    type: "in" | "out";
  } | null>({ date: "2026-06-08", amount: 30, type: "in" });

  const [cows, setCows] = useState(() => {
    const saved = localStorage.getItem("forage_cows_v3");
    if (saved) return JSON.parse(saved);
    return [
      {
        id: "calf_nursing",
        label: "포유기 송아지",
        count: "",
        defaultWeight: 0.5,
        customWeight: "",
        advice: "입질 사료와 함께 부드러운 조사료를 조금씩 맛보게 해주세요!",
        selectedForage: "",
      },
      {
        id: "calf_weaning",
        label: "이유기 송아지",
        count: "",
        defaultWeight: 1.5,
        customWeight: "",
        advice:
          "젖을 뗀 후 반추위가 본격적으로 발달하는 시기입니다. 양질의 조사료를 듬뿍 주세요!",
        selectedForage: "",
      },
      {
        id: "growing",
        label: "육성우 (큰송아지)",
        count: "",
        defaultWeight: 4.0,
        customWeight: "",
        advice:
          "위장을 키우는 가장 중요한 시기입니다. 양질의 조사료를 듬뿍 채워주세요.",
        selectedForage: "",
      },
      {
        id: "castrated_early",
        label: "거세 비육 전기",
        count: "",
        defaultWeight: 3.0,
        customWeight: "",
        advice:
          "농후사료 양을 늘리되 조사료도 꾸준히 받쳐줘야 과산증을 예방해요.",
        selectedForage: "",
      },
      {
        id: "castrated_late",
        label: "거세 비육 후기",
        count: "",
        defaultWeight: 1.5,
        customWeight: "",
        advice:
          "마블링을 올리기 위해 배합사료 위주로 가고, 조사료는 최소한만 급여해 주세요.",
        selectedForage: "",
      },
      {
        id: "cow_fattening",
        label: "암소 비육우",
        count: "",
        defaultWeight: 4.5,
        customWeight: "",
        advice:
          "번식 종료 후 살을 찌우는 시기이므로 체형에 맞춰 서서히 조절해 주세요.",
        selectedForage: "",
      },
      {
        id: "breeding",
        label: "번식우 / 임신우",
        count: "",
        defaultWeight: 7.0,
        customWeight: "",
        advice:
          "어미소의 체력 유지와 건강한 송아지 출산을 위해 조사료 위주의 식단이 필수입니다!",
        selectedForage: "",
      },
    ];
  });

  useEffect(() => {
    localStorage.setItem("forage_cows_v3", JSON.stringify(cows));
  }, [cows]);
  const [appliedCows, setAppliedCows] = useState(cows);
  const [toastMessage, setToastMessage] = useState("");

  // Auto-bind cows count
  useEffect(() => {
    if (cows.some((c: any) => c.count === "")) {
      let sysCows: any[] = [];
      try {
        sysCows = JSON.parse(localStorage.getItem("cows") || "[]");
      } catch (e) {}

      const nursing = sysCows.filter(
        (c) => c.type === "송아지" && c.months <= 3,
      ).length;
      const weaning = sysCows.filter(
        (c) => c.type === "송아지" && c.months > 3,
      ).length;
      const growing = sysCows.filter(
        (c) => c.type !== "송아지" && c.months < 15,
      ).length;
      const breeding = sysCows.filter(
        (c) => c.type === "암소" && c.months >= 15,
      ).length;
      const castE = sysCows.filter(
        (c) => c.type === "거세우" && c.months < 24,
      ).length;
      const castL = sysCows.filter(
        (c) => c.type === "거세우" && c.months >= 24,
      ).length;

      setCows((prev: any[]) =>
        prev.map((cow) => {
          if (cow.count !== "") return cow;
          switch (cow.id) {
            case "calf_nursing":
              return { ...cow, count: nursing };
            case "calf_weaning":
              return { ...cow, count: weaning };
            case "growing":
              return { ...cow, count: growing };
            case "breeding":
              return { ...cow, count: breeding };
            case "castrated_early":
              return { ...cow, count: castE };
            case "castrated_late":
              return { ...cow, count: castL };
            default:
              return cow;
          }
        }),
      );
    }
  }, []);

  // Smart defaults for forage selection
  useEffect(() => {
    setCows((prev: any[]) =>
      prev.map((cow) => {
        if (cow.selectedForage) return cow;
        const irg = inventory.find(
          (i: any) => i.name === "IRG" || i.name === "알팔파",
        );
        const straw = inventory.find((i: any) => i.name === "볏짚");

        if (
          ["calf_nursing", "calf_weaning", "growing"].includes(cow.id) &&
          irg
        ) {
          return { ...cow, selectedForage: irg.id };
        }
        if (["castrated_late"].includes(cow.id) && straw) {
          return { ...cow, selectedForage: straw.id };
        }
        return cow;
      }),
    );
  }, [inventory]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage("");
    }, 3000);
  };

  const handleRegister = () => {
    const amount = parseInt(formAmount, 10);
    if (isNaN(amount) || amount <= 0) return;
    setInventory((prev) =>
      prev.map((item) => {
        if (item.id === formItem) {
          const newCount =
            formType === "in"
              ? item.count + amount
              : Math.max(0, item.count - amount);
          return { ...item, count: newCount };
        }
        return item;
      }),
    );
    setRecentEntry({
      date: format(new Date(), "yyyy-MM-dd"),
      amount,
      type: formType,
    });
    setFormAmount("");
  };

  const updateCowCount = (id: string, newCount: number) => {
    setCows((prev: any[]) =>
      prev.map((cow) =>
        cow.id === id ? { ...cow, count: Math.max(0, newCount) } : cow,
      ),
    );
  };

  const updateCowWeight = (id: string, val: string) => {
    setCows((prev: any[]) =>
      prev.map((cow) => (cow.id === id ? { ...cow, customWeight: val } : cow)),
    );
  };

  const updateCowForage = (id: string, forageId: string) => {
    setCows((prev: any[]) =>
      prev.map((cow) =>
        cow.id === id ? { ...cow, selectedForage: forageId } : cow,
      ),
    );
  };

  const updateInventoryWeight = (id: string, newWeight: number) => {
    setInventory((prev: any[]) =>
      prev.map((item) =>
        item.id === id ? { ...item, weight: Math.max(1, newWeight) } : item,
      ),
    );
  };

  const [dailyConsumptionByForage, setDailyConsumptionByForage] = useState<
    Record<string, number>
  >({});
  const [totalDailyConsumption, setTotalDailyConsumption] = useState(0);

  const applyCowSettings = () => {
    const demandObj: Record<string, number> = {};
    let total = 0;
    cows.forEach((cow: any) => {
      if (cow.selectedForage) {
        const weight =
          cow.customWeight !== ""
            ? parseFloat(cow.customWeight) || 0
            : cow.defaultWeight;
        const count = parseInt(String(cow.count)) || 0;
        const consumption = count * weight;
        demandObj[cow.selectedForage] =
          (demandObj[cow.selectedForage] || 0) + consumption;
        total += consumption;
      }
    });

    setDailyConsumptionByForage(demandObj);
    setTotalDailyConsumption(total);
    showToast("입력된 정보로 차과장 분석 결과가 재계산되었습니다.");
  };

  useEffect(() => {
    // Initial auto-calc on mount or when cows auto-populate
    const demandObj: Record<string, number> = {};
    let total = 0;
    cows.forEach((cow: any) => {
      if (cow.selectedForage) {
        const weight =
          cow.customWeight !== ""
            ? parseFloat(cow.customWeight) || 0
            : cow.defaultWeight;
        const count = parseInt(String(cow.count)) || 0;
        const consumption = count * weight;
        demandObj[cow.selectedForage] =
          (demandObj[cow.selectedForage] || 0) + consumption;
        total += consumption;
      }
    });
    setDailyConsumptionByForage(demandObj);
    setTotalDailyConsumption(total);
  }, [cows]);

  const [estimatedDDay, setEstimatedDDay] = useState(0);

  useEffect(() => {
    const selectedItem = inventory.find((i: any) => i.id === formItem);
    if (!selectedItem) {
      setEstimatedDDay(0);
      return;
    }
    const demand = dailyConsumptionByForage[selectedItem.id] || 0;
    const dDay =
      demand > 0
        ? Math.floor((selectedItem.count * selectedItem.weight) / demand)
        : 0;
    setEstimatedDDay(dDay);
  }, [inventory, formItem, dailyConsumptionByForage]);

  useEffect(() => {
    let anyUrgent = false;

    inventory.forEach((item: any) => {
      const demand = dailyConsumptionByForage[item.id] || 0;
      if (demand > 0) {
        const dDay = Math.floor((item.count * item.weight) / demand);
        if (dDay <= 7) anyUrgent = true;
      } else if (item.count <= 10) {
        // Fallback for urgent flag if no demand mapped but count low
        anyUrgent = true;
      }
    });
    localStorage.setItem("forage_urgent_dot", JSON.stringify(anyUrgent));
    window.dispatchEvent(new Event("forage_urgent_updated"));
  }, [inventory, dailyConsumptionByForage]);

  const irgDays = 999;
  const strawDays = 999;
  // Fallbacks removed

  return (
    <div className="flex flex-col flex-1 bg-white dark:bg-slate-900 pb-20">
      <div className="flex bg-white dark:bg-slate-800 px-5 pt-3 shadow-sm border-b border-gray-100 dark:border-slate-700 shrink-0">
        <button
          onClick={() => setTab("ledger")}
          className={cn(
            "pb-4 text-base font-bold mr-8 transition-colors relative",
            tab === "ledger"
              ? "text-main-deep dark:text-[#4ADE80]"
              : "text-gray-400 hover:text-gray-900 dark:text-white",
          )}
        >
          장부 관리
          {tab === "ledger" && (
            <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-main-deep rounded-t-full" />
          )}
        </button>
        <button
          onClick={() => setTab("calc")}
          className={cn(
            "pb-4 text-base font-bold transition-colors relative flex items-center gap-2",
            tab === "calc"
              ? "text-main-deep dark:text-[#4ADE80]"
              : "text-gray-400 hover:text-gray-900 dark:text-white",
          )}
        >
          <Calculator className="h-5 w-5" /> AI 계산기
          {tab === "calc" && (
            <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-main-deep rounded-t-full" />
          )}
        </button>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar p-5 space-y-8 !pb-[120px]">
        {tab === "ledger" ? (
          <>
            {/* Inventory Grid Board */}
            <section className="mb-8">
              <div className="bg-main-deep/10 dark:bg-green-900/20 border border-main-deep/20 dark:border-green-500/20 rounded-xl p-4 mb-6">
                <p className="text-main-deep dark:text-[#4ADE80] font-bold text-center text-[15px] sm:text-base break-keep leading-snug">
                  <span className="text-gray-700 dark:text-gray-300 mr-1">
                    [{inventory.find((i) => i.id === formItem)?.name} 기준]
                  </span>{" "}
                  하루에 총{" "}
                  <span className="text-xl mx-1 text-main-deep dark:text-[#4ADE80] font-black">
                    {totalDailyConsumption.toLocaleString(undefined, {
                      maximumFractionDigits: 2,
                    })}
                  </span>{" "}
                  kg이 소모되며, 남은 재고는{" "}
                  <span className="text-xl mx-1 text-main-deep dark:text-[#4ADE80] font-black">
                    {estimatedDDay}
                  </span>
                  일 치입니다.
                </p>
              </div>
              <div className="flex flex-col mb-4 gap-1">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white break-keep">
                  현재 재고 보드
                </h2>
                <span className="text-sm font-bold text-gray-500 dark:text-gray-400 break-keep">
                  명칭 변경은 ✏️ 버튼을 눌러주세요.
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                {inventory.map((item) => {
                  const MAX_ROLLS = 100;
                  const percent = Math.min((item.count / MAX_ROLLS) * 100, 100);
                  let barColor = "bg-green-500";
                  if (item.count <= 10) barColor = "bg-red-500";
                  else if (percent <= 40) barColor = "bg-yellow-400";

                  return (
                    <div
                      key={item.id}
                      className="bg-white dark:bg-slate-800 rounded-2xl p-4 text-center shadow-sm border border-gray-200 dark:border-slate-600 flex flex-col justify-between relative group gap-2"
                    >
                      <div className="flex flex-col flex-1 justify-center">
                        <div className="flex items-center justify-center gap-[15px] pointer-events-auto w-full">
                          <button
                            type="button"
                            className="force-delete-btn text-gray-400 hover:text-red-500 dark:hover:text-red-400 rounded-full hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors focus:outline-none shrink-0"
                            style={{
                              width: "48px",
                              height: "48px",
                              display: "flex",
                              justifyContent: "center",
                              alignItems: "center",
                              cursor: "pointer",
                              pointerEvents: "auto",
                              zIndex: 99999,
                            }}
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              setDeleteConfirmId(item.id);
                            }}
                            title="삭제"
                          >
                            <Trash2 className="w-5 h-5 pointer-events-none" />
                          </button>

                          <div className="flex-1 min-w-0 flex items-center justify-center">
                            {editingId === item.id ? (
                              <input
                                type="text"
                                value={editingName}
                                onChange={(e) => setEditingName(e.target.value)}
                                className={cn(
                                  "text-center text-[13px] font-bold rounded-lg py-1.5 w-full px-2 mx-auto focus:outline-main-deep border min-w-[80px]",
                                  item.color,
                                )}
                                autoFocus
                                onBlur={() => {
                                  setInventory((prev) =>
                                    prev.map((inv) =>
                                      inv.id === item.id
                                        ? {
                                            ...inv,
                                            name: editingName || inv.name,
                                          }
                                        : inv,
                                    ),
                                  );
                                  setEditingId(null);
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") {
                                    setInventory((prev) =>
                                      prev.map((inv) =>
                                        inv.id === item.id
                                          ? {
                                              ...inv,
                                              name: editingName || inv.name,
                                            }
                                          : inv,
                                      ),
                                    );
                                    setEditingId(null);
                                  }
                                }}
                              />
                            ) : (
                              <div
                                className={cn(
                                  "text-xs sm:text-sm font-bold rounded-lg py-1.5 px-3 mx-auto text-center whitespace-nowrap shrink-0 min-w-max",
                                  item.color,
                                )}
                                style={{
                                  flexShrink: 0,
                                  minWidth: "max-content",
                                  whiteSpace: "nowrap",
                                }}
                              >
                                {item.name}
                              </div>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              if (editingId === item.id) {
                                setInventory((prev) =>
                                  prev.map((inv) =>
                                    inv.id === item.id
                                      ? {
                                          ...inv,
                                          name: editingName || inv.name,
                                        }
                                      : inv,
                                  ),
                                );
                                setEditingId(null);
                              } else {
                                setEditingId(item.id);
                                setEditingName(item.name);
                              }
                            }}
                            className="relative z-[9999] pointer-events-auto cursor-pointer text-gray-400 hover:text-gray-900 dark:hover:text-white p-2 rounded-full hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors focus:outline-none shrink-0"
                            style={{
                              padding: "8px",
                              zIndex: 9999,
                              cursor: "pointer",
                              pointerEvents: "auto",
                            }}
                            title="명칭 변경"
                          >
                            {editingId === item.id ? (
                              <Check className="w-5 h-5 text-green-600 dark:text-[#4ADE80] pointer-events-none" />
                            ) : (
                              <Edit2 className="w-5 h-5 pointer-events-none" />
                            )}
                          </button>
                        </div>
                        <div className="mt-3 mb-1 flex items-baseline justify-center gap-1.5 flex-wrap">
                          <span className="text-3xl sm:text-4xl font-black text-gray-900 dark:text-white tracking-tight">
                            {item.count}
                          </span>
                          <span className="text-sm font-bold text-gray-500 dark:text-gray-400">
                            {item.unit}
                          </span>
                        </div>
                      </div>
                      <div className="h-2 w-full bg-gray-100 dark:bg-slate-700 rounded-full overflow-hidden shadow-inner shrink-0 relative mt-1">
                        <div
                          className={cn(
                            "absolute left-0 top-0 bottom-0 rounded-full transition-all duration-500",
                            barColor,
                          )}
                          style={{ width: `${Math.max(percent, 0)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}

                <button
                  onClick={() => {
                    const newId = "new_" + Date.now();
                    const newColor =
                      "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/50 dark:text-indigo-300";
                    setInventory((prev) => [
                      ...prev,
                      {
                        id: newId,
                        name: "새 조사료",
                        count: 0,
                        unit: "롤",
                        color: newColor,
                        weight: 400,
                      },
                    ]);
                    setEditingId(newId);
                    setEditingName("새 조사료");
                  }}
                  className="bg-gray-50 border border-dashed border-gray-300 dark:border-slate-600 dark:bg-slate-800/50 rounded-2xl p-4 text-center min-h-[160px] flex flex-col justify-center items-center text-gray-500 hover:text-gray-900 dark:hover:text-white transition-colors group active:scale-95"
                >
                  <span className="text-3xl mb-2 group-hover:scale-110 transition-transform">
                    +
                  </span>
                  <span className="font-bold text-sm">새 조사료 추가</span>
                </button>
              </div>
            </section>

            {/* Manual Form (Simplified & Senior-Friendly) */}
            <section className="bg-white dark:bg-slate-800 rounded-[24px] p-6 shadow-sm border border-gray-200 dark:border-slate-600 flex flex-col mb-4">
              <div className="flex items-center justify-between mb-5 flex-wrap gap-2">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white break-keep">
                  수동 등록
                </h2>
                <span className="text-sm font-medium text-gray-500 dark:text-gray-400 break-keep">
                  {format(new Date(), "yyyy.MM.dd")}
                </span>
              </div>
              <div className="space-y-6">
                <div className="flex flex-col gap-2">
                  <span className="text-sm font-bold text-gray-700 dark:text-gray-300 break-keep">
                    사료 선택
                  </span>
                  <div className="flex bg-gray-100 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 p-2 rounded-2xl overflow-x-auto w-full gap-2 snap-x scroll-smooth">
                    {inventory.map((item) => (
                      <button
                        key={item.id}
                        onClick={() => setFormItem(item.id)}
                        className={cn(
                          "flex-1 shrink-0 snap-center min-h-[56px] min-w-[70px] sm:min-w-[80px] px-4 py-3 rounded-xl font-bold text-[15px] sm:text-base whitespace-nowrap transition-all active:scale-95",
                          formItem === item.id
                            ? "bg-white dark:bg-slate-700 shadow-sm text-main-deep dark:text-[#4ADE80] border-[2px] border-main-deep/20"
                            : "text-gray-500 hover:text-gray-700 dark:text-gray-400",
                        )}
                      >
                        {item.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-4">
                  {formItem === "other" && (
                    <div className="flex flex-col gap-2 bg-gray-50 dark:bg-slate-800/50 p-4 sm:p-5 border border-gray-200 dark:border-slate-600 rounded-2xl">
                      <span className="text-sm font-bold text-gray-700 dark:text-gray-300 break-keep">
                        기타 사료 이름 직접 입력
                      </span>
                      <input
                        type="text"
                        value={
                          inventory.find((i) => i.id === "other")?.name ===
                          "기타"
                            ? ""
                            : inventory.find((i) => i.id === "other")?.name
                        }
                        onChange={(e) => {
                          const val = e.target.value || "기타";
                          setInventory((prev) =>
                            prev.map((item) =>
                              item.id === "other"
                                ? { ...item, name: val }
                                : item,
                            ),
                          );
                        }}
                        className="w-full min-h-[56px] bg-white dark:bg-slate-900 border border-gray-300 dark:border-slate-500 rounded-xl py-4 px-4 font-bold text-[16px] text-gray-900 dark:text-white focus:outline-main-deep shadow-sm"
                        placeholder="예) 호밀, 청보리 등"
                      />
                    </div>
                  )}

                  <div className="flex flex-col gap-2 bg-gray-50 dark:bg-slate-800/50 py-4 px-2 sm:px-3 sm:py-5 border border-gray-200 dark:border-slate-600 rounded-2xl flex-wrap w-full box-border">
                    <span className="text-sm font-bold text-gray-700 dark:text-gray-300 break-keep">
                      이 사료의 1롤당 평균 무게
                    </span>
                    <div
                      className="w-full flex justify-center items-center gap-[10px] flex-nowrap"
                      style={{
                        boxSizing: "border-box",
                        overflow: "visible",
                        padding: "8px 12px",
                      }}
                    >
                      <button
                        onClick={() => {
                          const current =
                            inventory.find((i) => i.id === formItem)?.weight ||
                            0;
                          updateInventoryWeight(
                            formItem,
                            Math.max(0, current - 10),
                          );
                        }}
                        className="w-12 h-12 sm:w-14 sm:h-14 shrink-0 flex items-center justify-center bg-white dark:bg-slate-700 border border-gray-300 dark:border-slate-500 rounded-xl active:bg-gray-100 dark:active:bg-slate-600 active:scale-95 transition-all text-2xl font-black text-gray-700 dark:text-gray-200 select-none shadow-sm"
                        style={{ flexShrink: 0 }}
                      >
                        -
                      </button>
                      <div
                        className="relative shrink-0"
                        style={{ width: "90px" }}
                      >
                        <input
                          type="text"
                          inputMode="numeric"
                          value={
                            inventory.find((i) => i.id === formItem)?.weight
                              ? Number(
                                  inventory.find((i) => i.id === formItem)
                                    ?.weight,
                                ).toLocaleString()
                              : ""
                          }
                          onChange={(e) => {
                            const val = parseInt(
                              e.target.value.replace(/[^0-9]/g, ""),
                            );
                            if (!isNaN(val))
                              updateInventoryWeight(formItem, val);
                            else updateInventoryWeight(formItem, 0);
                          }}
                          className="w-full min-w-0 min-h-[48px] sm:min-h-[56px] bg-white dark:bg-slate-900 border border-gray-300 dark:border-slate-500 rounded-xl py-2 sm:py-4 px-2 sm:px-4 text-center font-black text-[16px] sm:text-[18px] text-gray-900 dark:text-white focus:outline-main-deep shadow-sm [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                          style={{
                            appearance: "textfield",
                            paddingRight: "2rem",
                          }}
                          placeholder="400"
                        />
                        <span className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 text-gray-400 font-bold text-sm sm:text-base pointer-events-none">
                          kg
                        </span>
                      </div>
                      <button
                        onClick={() => {
                          const current =
                            inventory.find((i) => i.id === formItem)?.weight ||
                            0;
                          updateInventoryWeight(formItem, current + 10);
                        }}
                        className="w-12 h-12 sm:w-14 sm:h-14 shrink-0 flex items-center justify-center bg-white dark:bg-slate-700 border border-gray-300 dark:border-slate-500 rounded-xl active:bg-gray-100 dark:active:bg-slate-600 active:scale-95 transition-all text-2xl font-black text-gray-700 dark:text-gray-200 select-none shadow-sm"
                        style={{ flexShrink: 0 }}
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 bg-gray-50 dark:bg-slate-800/50 p-4 sm:p-5 border border-gray-200 dark:border-slate-600 rounded-2xl">
                    <span className="text-sm font-bold text-gray-700 dark:text-gray-300 break-keep">
                      입고/소모 수량 (롤)
                    </span>
                    <div
                      className="w-full flex justify-center items-center gap-[10px] mb-4 flex-nowrap"
                      style={{
                        boxSizing: "border-box",
                        overflow: "visible",
                        padding: "8px 12px",
                      }}
                    >
                      <button
                        onClick={() => {
                          const current = parseInt(formAmount) || 0;
                          setFormAmount(Math.max(0, current - 1).toString());
                        }}
                        className="w-12 h-12 sm:w-14 sm:h-14 shrink-0 flex items-center justify-center bg-white dark:bg-slate-700 border border-gray-300 dark:border-slate-500 rounded-xl active:bg-gray-100 dark:active:bg-slate-600 active:scale-95 transition-all text-2xl font-black text-gray-700 dark:text-gray-200 select-none shadow-sm"
                        style={{ flexShrink: 0 }}
                      >
                        -
                      </button>
                      <div
                        className="relative shrink-0"
                        style={{ width: "90px" }}
                      >
                        <input
                          type="text"
                          inputMode="numeric"
                          value={
                            formAmount
                              ? Number(
                                  formAmount.replace(/[^0-9]/g, ""),
                                ).toLocaleString()
                              : ""
                          }
                          onChange={(e) =>
                            setFormAmount(e.target.value.replace(/[^0-9]/g, ""))
                          }
                          placeholder="0"
                          className="w-full min-w-0 min-h-[48px] sm:min-h-[56px] bg-white dark:bg-slate-900 border border-gray-300 dark:border-slate-600 rounded-xl px-2 sm:px-4 py-2 sm:py-4 text-[16px] sm:text-[18px] font-black text-center focus:outline-main-deep text-gray-900 dark:text-white shadow-inner [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                          style={{
                            appearance: "textfield",
                            paddingRight: "2rem",
                          }}
                        />
                        <span className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 text-gray-400 font-bold text-sm sm:text-base pointer-events-none">
                          롤
                        </span>
                      </div>
                      <button
                        onClick={() => {
                          const current = parseInt(formAmount) || 0;
                          setFormAmount((current + 1).toString());
                        }}
                        className="w-12 h-12 sm:w-14 sm:h-14 shrink-0 flex items-center justify-center bg-white dark:bg-slate-700 border border-gray-300 dark:border-slate-500 rounded-xl active:bg-gray-100 dark:active:bg-slate-600 active:scale-95 transition-all text-2xl font-black text-gray-700 dark:text-gray-200 select-none shadow-sm"
                        style={{ flexShrink: 0 }}
                      >
                        +
                      </button>
                    </div>

                    <div className="flex flex-wrap sm:flex-nowrap gap-3">
                      <button
                        onClick={() => setFormType("in")}
                        className={cn(
                          "flex-1 min-h-[60px] text-[16px] font-bold rounded-xl transition-all active:scale-95",
                          formType === "in"
                            ? "border-[2.5px] border-main-deep text-main-deep dark:text-[#4ADE80] bg-green-50 shadow-sm"
                            : "border border-gray-300 text-gray-500 dark:text-gray-400 bg-white dark:bg-slate-800 hover:bg-gray-50",
                        )}
                      >
                        입고
                      </button>
                      <button
                        onClick={() => setFormType("out")}
                        className={cn(
                          "flex-1 min-h-[60px] text-[16px] font-bold rounded-xl transition-all active:scale-95",
                          formType === "out"
                            ? "border-[2.5px] border-red-500 text-red-600 bg-red-50 shadow-sm dark:bg-red-500/10"
                            : "border border-gray-300 text-gray-500 dark:text-gray-400 bg-white dark:bg-slate-800 hover:bg-gray-50",
                        )}
                      >
                        소모
                      </button>
                    </div>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    onClick={handleRegister}
                    className="w-full min-h-[60px] shrink-0 bg-gray-900 text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-gray-800 active:scale-95 transition-all whitespace-nowrap shadow-md break-keep"
                  >
                    등록하기
                  </button>
                </div>

                {recentEntry && (
                  <p className="text-sm text-gray-400 font-bold break-keep text-center">
                    ✓ 최근 등록 내역: {recentEntry.date} (
                    {recentEntry.type === "in" ? "+" : "-"}
                    {recentEntry.amount}롤)
                  </p>
                )}
              </div>
            </section>

            <div className="w-full min-h-[80px] bg-gray-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center p-4 border border-gray-200 dark:border-slate-700 shadow-sm mb-4">
              <span className="text-gray-500 dark:text-gray-400 font-bold text-sm md:text-base text-center break-keep">
                [시기별 농장 관리 네이티브 광고 영역]
              </span>
            </div>
          </>
        ) : (
          // Calculator Tab (SCR-004)
          <div className="space-y-8">
            <div className="bg-white dark:bg-slate-800 rounded-[24px] p-6 shadow-sm border border-gray-200 dark:border-slate-600">
              <h2 className="text-xl font-bold mb-2 text-gray-900 dark:text-white">
                사육 두수 및 섭취량 세팅
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 font-medium mb-5">
                구간별 두수와 하루 섭취량을 입력하면, 차과장이 맞춤 잔여일을
                분석합니다.
              </p>

              <div className="space-y-4">
                {cows.map((cow) => (
                  <div
                    key={cow.id}
                    className="p-5 bg-gray-50 dark:bg-slate-800 rounded-2xl border border-gray-200 dark:border-slate-600 space-y-4"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-base font-bold text-gray-900 dark:text-white">
                        {cow.label}
                      </span>
                    </div>

                    <div className="flex flex-wrap sm:flex-nowrap items-end gap-3">
                      <div className="flex-1 min-w-[100px]">
                        <div className="text-[13px] font-bold text-gray-500 mb-1">
                          두수
                        </div>
                        <div className="relative">
                          <input
                            type="text"
                            inputMode="numeric"
                            value={
                              cow.count === 0
                                ? ""
                                : Number(cow.count).toLocaleString()
                            }
                            onChange={(e) =>
                              updateCowCount(
                                cow.id,
                                parseInt(
                                  e.target.value.replace(/[^0-9]/g, ""),
                                ) || 0,
                              )
                            }
                            placeholder="0"
                            className="w-full bg-white dark:bg-slate-800 border border-gray-300 rounded-xl p-3 pr-10 text-right text-base font-bold focus:outline-main-deep text-gray-900 dark:text-white placeholder:text-gray-400 focus:border-main-deep shadow-sm"
                          />
                          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 font-medium text-sm">
                            두
                          </span>
                        </div>
                      </div>

                      <div className="flex-1 min-w-[100px]">
                        <div className="text-[13px] font-bold text-gray-500 mb-1">
                          두당 하루 섭취량
                        </div>
                        <div className="relative">
                          <input
                            type="number"
                            step="any"
                            placeholder={`${cow.defaultWeight}`}
                            value={cow.customWeight}
                            onChange={(e) =>
                              updateCowWeight(
                                cow.id,
                                e.target.value.replace(/[^0-9.]/g, ""),
                              )
                            }
                            className="w-full bg-white dark:bg-slate-800 border border-gray-300 rounded-xl p-3 pr-8 text-right text-base font-bold focus:outline-main-deep text-gray-900 dark:text-white placeholder:text-gray-400 focus:border-main-deep shadow-sm"
                          />
                          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 font-medium text-sm">
                            kg
                          </span>
                        </div>
                      </div>

                      <div className="flex-1 min-w-[120px] w-full sm:w-auto">
                        <div className="text-[13px] font-bold text-gray-500 mb-1">
                          급여 조사료
                        </div>
                        <div className="relative">
                          <select
                            value={cow.selectedForage || ""}
                            onChange={(e) =>
                              updateCowForage(cow.id, e.target.value)
                            }
                            className="w-full bg-white dark:bg-slate-800 border border-gray-300 rounded-xl p-3 text-[15px] font-bold focus:outline-main-deep text-gray-900 dark:text-white focus:border-main-deep shadow-sm appearance-none"
                          >
                            <option value="">(선택 안함)</option>
                            {inventory
                              .filter((inv: any) => inv.id !== "other")
                              .map((inv: any) => (
                                <option key={inv.id} value={inv.id}>
                                  {inv.name}
                                </option>
                              ))}
                            {inventory.find(
                              (inv: any) => inv.id === "other",
                            ) && (
                              <option value="other">
                                {
                                  inventory.find(
                                    (inv: any) => inv.id === "other",
                                  )?.name
                                }
                              </option>
                            )}
                          </select>
                          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-500">
                            <svg
                              className="h-4 w-4"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M19 9l-7 7-7-7"
                              ></path>
                            </svg>
                          </div>
                        </div>
                      </div>

                      <div className="shrink-0 w-full sm:w-auto mt-2 sm:mt-0">
                        <button
                          type="button"
                          onClick={applyCowSettings}
                          className="h-[50px] w-full sm:w-auto bg-main-deep text-white px-5 rounded-xl font-bold text-[15px] active:bg-main-deep/90 transition-colors whitespace-nowrap shrink-0 shadow-md"
                          style={{ WebkitTapHighlightColor: "transparent" }}
                        >
                          입력/재계산
                        </button>
                      </div>
                    </div>

                    <div className="bg-main-deep/5 rounded-xl p-3 flex gap-2 items-start border border-main-deep/10">
                      <span className="text-lg">🤖</span>
                      <p className="text-sm text-gray-700 dark:text-[#E5E7EB] font-medium leading-relaxed">
                        <strong className="text-main-deep dark:text-[#4ADE80] mr-1">
                          차과장:
                        </strong>
                        {cow.advice}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-800 rounded-[24px] p-6 shadow-sm border border-gray-200 dark:border-slate-600">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-5 flex items-center gap-2">
                <Calculator className="h-6 w-6 text-point-accent" /> 차과장 정밀
                분석 결과
              </h2>

              <div className="text-[15px] font-medium text-gray-800 dark:text-gray-300 mb-4 bg-gray-50 dark:bg-slate-800/50 p-4 rounded-xl border border-gray-200 dark:border-slate-700">
                현재 산출된 전체 사육군의 하루 총 조사료 소비량은{" "}
                <strong className="text-main-deep dark:text-[#4ADE80] text-[17px] mr-1">
                  {totalDailyConsumption.toLocaleString(undefined, {
                    maximumFractionDigits: 2,
                  })}
                  kg
                </strong>
                입니다.
              </div>

              <ul className="space-y-3">
                {[...inventory]
                  .filter(
                    (item) =>
                      item.count > 0 ||
                      (dailyConsumptionByForage[item.id] &&
                        dailyConsumptionByForage[item.id] > 0),
                  )
                  .map((item) => {
                    const demand = dailyConsumptionByForage[item.id] || 0;
                    const dDay =
                      demand > 0
                        ? Math.floor((item.count * item.weight) / demand)
                        : 999;
                    return { ...item, dDay, demand };
                  })
                  .sort((a, b) => a.dDay - b.dDay)
                  .map((item) => {
                    const isUrgent = item.dDay <= 7 && item.demand > 0;
                    const shortageDate = addDays(
                      new Date(),
                      item.dDay === 999 ? 0 : item.dDay,
                    );

                    return (
                      <li
                        key={item.id}
                        className={cn(
                          "p-4 rounded-2xl border flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 shadow-sm",
                          isUrgent
                            ? "bg-red-50 border-red-200 text-red-800 dark:bg-red-900/30 dark:border-red-800 dark:text-red-300"
                            : "bg-white border-gray-200 text-gray-800 dark:bg-slate-800 dark:border-slate-600 dark:text-gray-200",
                        )}
                      >
                        <div className="flex flex-col gap-1 w-full sm:w-auto">
                          <span className="font-bold text-[16px]">
                            {item.name}{" "}
                            <span className="text-sm font-medium opacity-60 ml-1">
                              ({item.count}롤)
                            </span>
                          </span>
                          <span className="text-[13px] font-medium opacity-80">
                            {item.demand > 0
                              ? `${format(shortageDate, "yyyy.MM.dd")} 소진 예상 (일 ${item.demand.toLocaleString(undefined, { maximumFractionDigits: 2 })}kg)`
                              : `급여 안함`}
                          </span>
                        </div>
                        <span className="font-extrabold text-[15px] shrink-0 w-full sm:w-auto flex items-center sm:justify-end">
                          {isUrgent && (
                            <span className="mr-1 text-[17px]">🚨</span>
                          )}{" "}
                          {item.demand > 0
                            ? `재고 D-${item.dDay}일 치 남음`
                            : "소모량 없음"}
                        </span>
                      </li>
                    );
                  })}
              </ul>
            </div>

            {/* Removed tip */}
          </div>
        )}

        {(() => {
          let hasUrgent = false;
          inventory.forEach((item) => {
            const demand = dailyConsumptionByForage[item.id] || 0;
            if (
              demand > 0 &&
              Math.floor((item.count * item.weight) / demand) <= 7
            )
              hasUrgent = true;
          });
          if (hasUrgent) {
            return (
              <div
                onClick={() =>
                  showToast(
                    "조사료 고갈 위험! 거래처에 연락하여 미리 구매해 주세요.",
                  )
                }
                className="bg-red-500 hover:bg-red-600 active:bg-red-700 dark:bg-[#FFEBEE] dark:text-[#212121] dark:hover:bg-[#FFEBEE] dark:active:bg-[#FFEBEE] dark:border-[#FFEBEE] active:scale-[0.99] transition-all cursor-pointer text-white p-4 sm:p-5 rounded-2xl shadow-xl border border-red-400 mx-auto max-w-4xl"
                style={{ WebkitTapHighlightColor: "transparent" }}
              >
                <div className="font-bold flex items-center gap-3">
                  <span className="text-2xl shrink-0">🚨</span>
                  <span className="text-[14px] sm:text-base leading-snug break-keep">
                    차과장 긴급 알림: 조사료 재고가 부족합니다! 서둘러
                    구매하셔야 합니다!!
                  </span>
                </div>
              </div>
            );
          }
          return null;
        })()}
      </div>

      {deleteConfirmId && (
        <div className="fixed inset-0 bg-black/60 z-[99999] flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-2xl w-full max-w-sm border border-gray-200 dark:border-slate-700 animate-in zoom-in-95 duration-200">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2 text-center break-keep">
              정말 삭제 하시겠습니까?
            </h3>
            <p className="text-gray-500 dark:text-gray-400 text-sm text-center mb-6 break-keep">
              삭제하시면 해당 조사료의 재고 데이터가 지워집니다.
            </p>
            <div className="flex gap-3">
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setDeleteConfirmId(null);
                }}
                className="flex-1 py-3 px-4 bg-gray-100 hover:bg-gray-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-gray-700 dark:text-white font-bold rounded-xl transition-colors min-h-[48px]"
              >
                취소
              </button>
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setInventory((prev) => {
                    const nextInv = prev.filter(
                      (inv) => inv.id !== deleteConfirmId,
                    );
                    if (formItem === deleteConfirmId) {
                      setFormItem(nextInv.length > 0 ? nextInv[0].id : "");
                    }
                    return nextInv;
                  });
                  setCows((prev: any[]) =>
                    prev.map((cow) =>
                      cow.selectedForage === deleteConfirmId
                        ? { ...cow, selectedForage: "" }
                        : cow,
                    ),
                  );
                  setDeleteConfirmId(null);
                }}
                className="flex-1 py-3 px-4 bg-red-500 hover:bg-red-600 active:bg-red-700 text-white font-bold rounded-xl transition-colors min-h-[48px]"
              >
                삭제
              </button>
            </div>
          </div>
        </div>
      )}

      {toastMessage && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[150] shadow-2xl animate-in slide-in-from-bottom-4 slide-in-from-top-0 fade-in w-[90%] max-w-md">
          <div className="bg-slate-900 text-white font-bold text-sm text-center px-6 py-4 rounded-full border border-slate-700 break-keep leading-snug">
            {toastMessage}
          </div>
        </div>
      )}
    </div>
  );
}
