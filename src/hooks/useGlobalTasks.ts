import { useState, useEffect } from "react";
import { addDays, addMonths, differenceInDays, format } from "date-fns";
import { useSettings } from "../context/SettingsContext";

export function toDateString(d: Date) {
  const pad = (n: number) => n.toString().padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function useGlobalTasks() {
  const { maintenanceTasks } = useSettings();
  const [tasks, setTasks] = useState<
    {
      id: number | string;
      title: string;
      completed: boolean;
      date: string;
      type: string;
      icon: string;
      color: string;
      actionTab?: string;
    }[]
  >([]);
  const todayDate = new Date();
  const todayStr = format(todayDate, "yyyy-MM-dd");

  useEffect(() => {
    const saved = localStorage.getItem("farm_tasks");
    if (saved) {
      try {
        setTasks(JSON.parse(saved));
      } catch (e) {}
    } else {
      setTasks([
        {
          id: 1,
          title: "구충 15두",
          type: "소관리",
          icon: "🐂",
          color: "bg-green-100 text-green-700 dark:text-[#4ADE80]",
          completed: false,
          date: todayStr,
        },
        {
          id: 2,
          title: "출하예정 2두",
          type: "소관리",
          icon: "🐂",
          color: "bg-green-100 text-green-700 dark:text-[#4ADE80]",
          completed: false,
          date: todayStr,
        },
        {
          id: 3,
          title: "FM3000 체인 점검",
          type: "장비관리",
          icon: "🔧",
          color: "bg-orange-100 text-orange-700",
          completed: false,
          date: todayStr,
        },
        {
          id: 4,
          title: "볏짚 입고 예정",
          type: "조사료",
          icon: "🌾",
          color: "bg-blue-100 text-blue-700",
          completed: false,
          date: todayStr,
        },
      ]);
    }
  }, [todayStr]);

  const setTasksWithStorage = (newTasks: any) => {
    setTasks(newTasks);
    localStorage.setItem("farm_tasks", JSON.stringify(newTasks));
  };

  const globalTasks = [...tasks];

  try {
    const forageInventory = JSON.parse(
      localStorage.getItem("forage_inventory") || "[]",
    );
    const forageCows = JSON.parse(
      localStorage.getItem("forage_cows_v3") || "[]",
    );
    const cows = JSON.parse(localStorage.getItem("cows") || "[]");
    const settlements = JSON.parse(
      localStorage.getItem("profit_settlements") || "[]",
    );

    const demandObj: Record<string, number> = {};
    forageCows.forEach((cow: any) => {
      if (cow.selectedForage) {
        const weight =
          cow.customWeight !== ""
            ? parseFloat(cow.customWeight) || 0
            : cow.defaultWeight;
        const count = parseInt(String(cow.count)) || 0;
        demandObj[cow.selectedForage] =
          (demandObj[cow.selectedForage] || 0) + count * weight;
      }
    });

    forageInventory.forEach((item: any) => {
      const demand = demandObj[item.id] || 0;
      const dDay =
        demand > 0 ? Math.floor((item.count * item.weight) / demand) : 0;

      if (item.count > 0 && demand > 0) {
        const shortageDateObj = addDays(todayDate, dDay);
        const shortageDateStr = format(shortageDateObj, "yyyy-MM-dd");

        globalTasks.push({
          id: `forage-short-${item.id}-${shortageDateStr}`,
          title: `${item.name} 재고 소진 당일! 긴급 발주 요망`,
          type: "조사료",
          icon: "🚨",
          color:
            "bg-red-50 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-400",
          completed: false,
          date: shortageDateStr,
          actionTab: "forage",
        });

        const orderDateObj = addDays(shortageDateObj, -7);
        const orderDateStr = format(orderDateObj, "yyyy-MM-dd");

        globalTasks.push({
          id: `forage-ord-${item.id}-${orderDateStr}`,
          title: `${item.name} 주문 완료 목표일 (재고 소진 7일 전)`,
          type: "조사료",
          icon: "🌾",
          color:
            "bg-orange-50 text-orange-700 border border-orange-200 dark:bg-orange-900/20 dark:text-orange-400",
          completed: false,
          date: orderDateStr,
          actionTab: "forage",
        });
      }
    });

    cows.forEach((cow: any) => {
      let targetDateObj;
      if (cow.inDate) {
        targetDateObj = addMonths(new Date(cow.inDate), cow.target || 30);
      } else {
        targetDateObj = addDays(todayDate, cow.dday || 30);
      }
      const targetDateStr = format(targetDateObj, "yyyy-MM-dd");

      globalTasks.push({
        id: `ship-${cow.id}-${targetDateStr}`,
        title: `${cow.id} 출하 목표 (오늘)`,
        type: "출하 관리",
        icon: "🚚",
        color:
          "bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400",
        completed: false,
        date: targetDateStr,
        actionTab: "shipping",
      });
    });

    settlements.forEach((s: any) => {
      if (s.outDate) {
        globalTasks.push({
          id: `profit-${s.id}`,
          title: `${s.cowId} 출하 정산 완료`,
          type: "수익 정산",
          icon: "💰",
          color:
            "bg-green-50 text-green-700 dark:text-[#4ADE80] dark:bg-green-900/20 dark:text-[#4ADE80]",
          completed: false,
          date: s.outDate,
          actionTab: "profit",
        });
      }
    });

    maintenanceTasks.forEach((m: any) => {
      let currentDate = addMonths(new Date(m.lastMaintained), m.intervalMonths);
      const limitDate = addMonths(todayDate, 60); // 앞으로 5년(60개월)치 생성

      let count = 0;
      while (currentDate <= limitDate && count < 100) {
        const nextDateStr = format(currentDate, "yyyy-MM-dd");
        globalTasks.push({
          id: `equip-${m.id}-${nextDateStr}`,
          title: `${m.name} 정비 필요`,
          type: "장비 관리",
          icon: "🔧",
          color:
            "bg-orange-50 text-orange-700 dark:bg-orange-900/20 dark:text-orange-400",
          completed: false,
          date: nextDateStr,
          actionTab: "equipment",
        });
        currentDate = addMonths(currentDate, m.intervalMonths);
        count++;
      }
    });
  } catch (e) {}

  return { tasks, setTasks: setTasksWithStorage, globalTasks, todayStr };
}
