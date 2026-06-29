import { CloudLightning, TrendingUp, AlertTriangle, PenTool, Phone, Bot, X, MapPin, Wind, Droplets, Sun, CloudRain, Truck, Wheat, Settings, CalendarCheck, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { cn } from '../lib/utils';
import { useState, useEffect, useMemo } from 'react';
import { useSettings } from '../context/SettingsContext';
import { addMonths, differenceInDays, addDays, format, startOfDay } from 'date-fns';
import { useGlobalTasks } from '../hooks/useGlobalTasks';

export function Home() {
  const { globalTasks, todayStr, tasks, setTasks } = useGlobalTasks();
  const location = useLocation();
  const navigate = useNavigate();
  
  const [currentPriceIndex, setCurrentPriceIndex] = useState(0);
  const marketPrices = useMemo(() => [
    { label: '거세우 1+', unit: '원/kg', price: '18,200', change: 150, changeText: '어제보다 150원 상승', type: 'up' },
    { label: '암소 1+', unit: '원/kg', price: '16,500', change: 50, changeText: '어제보다 50원 상승', type: 'up' },
    { label: '수송아지', unit: '만', price: '345', change: -10, changeText: '어제보다 10만 하락', type: 'down' },
    { label: '암송아지', unit: '만', price: '210', change: 0, changeText: '어제와 동일', type: 'same' }
  ], []);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentPriceIndex((prev) => (prev + 1) % marketPrices.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  // We still have the global today's task, but we will merge them into standard banners if appropriate, 
  // or keep manual tasks as a separate banner.
  const todaysTasks = globalTasks.filter(t => !t.completed && t.date === todayStr && !t.id.toString().startsWith('ship') && !t.id.toString().startsWith('forage'));

  const [dismissedAlerts, setDismissedAlerts] = useState<string[]>(() => {
    const saved = localStorage.getItem('dismissed_alerts');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return [];
  });

  const dismissAlert = (e: any, id: string) => {
    e.preventDefault();
    e.stopPropagation();
    const next = [...dismissedAlerts, id];
    setDismissedAlerts(next);
    localStorage.setItem('dismissed_alerts', JSON.stringify(next));
  };

  const [blink, setBlink] = useState(false);
  const { maintenanceTasks } = useSettings();

  const [showAddTask, setShowAddTask] = useState(false);
  const [newTaskType, setNewTaskType] = useState('소관리');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDate, setNewTaskDate] = useState('');
  const [aiSuggest, setAiSuggest] = useState<'yes' | 'no' | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isToastFading, setIsToastFading] = useState(false);

  const [showCallConfirm, setShowCallConfirm] = useState(false);

  useEffect(() => {
    if (location.state?.toast) {
      setToastMessage(location.state.toast);
      setIsToastFading(false);
      
      const fadeTimer = setTimeout(() => {
        setIsToastFading(true);
      }, 2000);

      const hideTimer = setTimeout(() => {
        setToastMessage(null);
        setIsToastFading(false);
        // Clean up location state so toast doesn't reappear on refresh
        navigate(location.pathname, { replace: true, state: {} });
      }, 2300);

      return () => {
        clearTimeout(fadeTimer);
        clearTimeout(hideTimer);
      };
    }
  }, [location.state?.toast, navigate, location.pathname]);

  useEffect(() => {
    const interval = setInterval(() => setBlink((b) => !b), 1000);
    return () => clearInterval(interval);
  }, []);

  // alertBanners from globalTasks matching todayStr
  const alertBanners = globalTasks
    .filter(t => !t.completed && t.date === todayStr && !dismissedAlerts.includes(t.id.toString()))
    .map(task => {
      // Map task colors to banner colors
      let colorClass = "bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-900/50 text-blue-800 dark:text-blue-300";
      let iconBoxClass = "bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400";
      let iconElement = <CalendarCheck className="w-8 h-8" />;
      
      if (task.type.includes('조사료') || task.title.includes('재고') || task.title.includes('주문')) {
        colorClass = "bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-900/50 text-red-800 dark:text-red-300";
        iconBoxClass = "bg-red-100 dark:bg-red-900/50 text-red-600 dark:text-red-400";
        iconElement = <Wheat className="w-8 h-8" />;
      } else if (task.type.includes('출하 초과')) {
        colorClass = "bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-900/50 text-red-800 dark:text-red-300";
        iconBoxClass = "bg-red-100 dark:bg-red-900/50 text-red-600 dark:text-red-400";
        iconElement = <Truck className="w-8 h-8" />;
      } else if (task.type.includes('출하')) {
        colorClass = "bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-900/50 text-orange-800 dark:text-orange-300";
        iconBoxClass = "bg-orange-100 dark:bg-orange-900/50 text-orange-600 dark:text-orange-400";
        iconElement = <Truck className="w-8 h-8" />;
      } else if (task.type.includes('정산') || task.title.includes('정산')) {
        colorClass = "bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-900/50 text-green-800 dark:text-[#4ADE80]";
        iconBoxClass = "bg-green-100 dark:bg-green-900/50 text-green-600 dark:text-[#4ADE80]";
        iconElement = <CalendarCheck className="w-8 h-8" />;
      } else if (task.type.includes('장비') || task.title.includes('정비')) {
        colorClass = "bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-900/50 text-orange-800 dark:text-orange-300";
        iconBoxClass = "bg-orange-100 dark:bg-orange-900/50 text-orange-600 dark:text-orange-400";
        iconElement = <Settings className="w-8 h-8" />;
      } else if (task.color.includes('bg-green')) {
        colorClass = "bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-900/50 text-green-800 dark:text-[#4ADE80]";
        iconBoxClass = "bg-green-100 dark:bg-green-900/50 text-green-600 dark:text-[#4ADE80]";
      }

      return {
        id: task.id.toString(),
        type: task.type,
        title: task.type,
        content: task.title,
        icon: iconElement,
        colorClass,
        iconBoxClass,
        actionTab: task.actionTab || 'calendar'
      };
    });

  const [cowsUpdateTick, setCowsUpdateTick] = useState(0);
  useEffect(() => {
    const handler = () => setCowsUpdateTick(t => t + 1);
    window.addEventListener('cowsUpdated', handler);
    return () => window.removeEventListener('cowsUpdated', handler);
  }, []);

  // Compact Shipping Summary
  const shippingSummary = useMemo(() => {
    let cows: any[] = [];
    try { cows = JSON.parse(localStorage.getItem('cows') || '[]'); } catch(e) {}
    
    let closestDays = 9999;
    const todayDate = new Date();
    
    cows.forEach(cow => {
      let targetDateObj;
      if (cow.inDate) {
        targetDateObj = addMonths(new Date(cow.inDate), cow.target || 30);
      } else {
        targetDateObj = addDays(todayDate, cow.dday || 30);
      }
      const daysToShip = differenceInDays(targetDateObj, todayDate);
      if (daysToShip > 0 && daysToShip < closestDays) {
        closestDays = daysToShip;
      }
    });

    return {
      total: cows.length,
      nextDDay: closestDays !== 9999 ? closestDays : null
    };
  }, [cowsUpdateTick, globalTasks]);

  // Mock state to toggle emergency banner occasionally or show by default for demo
  const [showEmergency, setShowEmergency] = useState(true);

  const [showWeatherModal, setShowWeatherModal] = useState(false);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [locationObj, setLocationObj] = useState<{lat: number, lon: number} | null>(null);
  const [locationName, setLocationName] = useState('경북 경산시');

  const fetchLocation = () => {
    setShowWeatherModal(true);
    if (!locationObj) {
      setWeatherLoading(true);
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            setLocationObj({ lat: position.coords.latitude, lon: position.coords.longitude });
            setLocationName('현재 접속 위치 (GPS)');
            setWeatherLoading(false);
          },
          (error) => {
            console.error("Geolocation error:", error);
            setWeatherLoading(false);
          }
        );
      } else {
        setWeatherLoading(false);
      }
    }
  };

  return (
    <div className="flex flex-col gap-4 p-4 !pb-[120px] max-w-6xl mx-auto w-full">
      {/* Emergency Alert Banner */}
      {showEmergency && (
        <div className={cn(
          "animate-in fade-in slide-in-from-top-4 relative overflow-hidden rounded-[2rem] border-2 shadow-[0_12px_40px_rgb(220,38,38,0.2)] p-6 transition-all mt-2",
          blink ? "bg-red-50 border-red-500/50 dark:bg-red-900/20 dark:border-red-500/30" : "bg-white dark:bg-slate-800 border-red-200 dark:bg-slate-800 dark:border-red-500/20"
        )}>
          {/* Background Sirens Opacity */}
          <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none transform -rotate-12 translate-x-4">
             <AlertTriangle className="w-40 h-40 text-red-500" />
          </div>
          
          <div className="flex items-start md:items-center gap-4 relative z-10">
            <div className={cn(
              "flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl shadow-inner transition-colors",
              blink ? "bg-red-500 text-white" : "bg-red-100 text-red-600 dark:bg-red-500/20 dark:text-red-400"
            )}>
              <span className="text-3xl text-center pb-1">🚨</span>
            </div>
            
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="px-2.5 py-1 rounded-lg bg-red-100 dark:bg-red-500/20 text-red-700 dark:text-red-400 text-[13px] font-black tracking-widest uppercase shrink-0">
                  긴급 특보
                </span>
                <h3 className="text-lg md:text-xl font-extrabold text-red-700 dark:text-red-400 tracking-tight break-keep">티차장의 긴급 브리핑</h3>
              </div>
              <p className={cn(
                "text-[15px] md:text-base font-bold leading-relaxed transition-colors",
                blink ? "text-red-900 dark:text-red-200" : "text-gray-700 dark:text-gray-300"
              )}>
                "사장님! 인근 지역(경산시 반경 10km 내)에 <span className="text-red-600 dark:text-red-400 font-black px-1">럼피스킨</span>이 발생했습니다. 외부 차량 출입을 통제하고 축사 소독을 강화해 주세요!"
              </p>
            </div>
            
            <button 
              onClick={() => setShowEmergency(false)}
              className="absolute top-2 right-2 md:relative md:top-0 md:right-0 p-2 text-gray-400 hover:text-gray-600 dark:text-gray-300 dark:hover:text-gray-300"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>
        </div>
      )}

      {/* Weather & Prices Wrap */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-2">
        {/* Weather Widget */}
        <button 
          onClick={fetchLocation}
          className="group flex flex-col justify-between text-left rounded-3xl bg-gradient-to-br from-blue-500 to-indigo-600 p-4 text-white shadow-[0_8px_30px_rgb(59,130,246,0.3)] min-h-[100px] transition-all hover:-translate-y-1 hover:shadow-[0_12px_40px_rgb(59,130,246,0.4)] w-full relative overflow-hidden focus:outline-none focus:ring-4 focus:ring-blue-500/30"
        >
          <div className="flex items-start justify-between w-full relative z-10 flex-wrap gap-2">
            <div>
              <p className="text-[13px] font-semibold opacity-90 tracking-wide flex items-center gap-1.5 flex-wrap mb-0.5">
                <MapPin className="w-4 h-4 shrink-0" /> <span className="truncate max-w-[150px]">{locationName}</span>
              </p>
              <p className="text-3xl font-extrabold tracking-tighter">17°C</p>
            </div>
            <CloudLightning className="h-10 w-10 shrink-0 opacity-90 group-hover:scale-110 group-hover:-rotate-3 transition-transform duration-300" />
          </div>
          <div className="mt-2 flex items-center justify-between w-full relative z-10 flex-wrap gap-2">
            <p className="text-[14px] font-bold opacity-90 bg-white/20 px-3 py-1.5 rounded-xl backdrop-blur-md break-keep flex-1 sm:flex-none">오후에 소나기 예정</p>
            <span className="text-xs font-bold opacity-90 bg-black/20 px-2.5 py-1.5 rounded-full flex items-center justify-center shrink-0 gap-1 group-hover:bg-white text-white group-hover:text-blue-600 transition-colors w-full sm:w-auto mt-2 sm:mt-0">
              상세 날씨 <svg className="w-3.5 h-3.5 block shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 5l7 7-7 7" /></svg>
            </span>
          </div>
        </button>

        {/* Market Price Widget */}
        <Link to="/market" className="group flex flex-col justify-between rounded-3xl bg-white dark:bg-slate-800 p-4 pt-8 h-auto min-h-[120px] shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)] border border-gray-100 dark:border-slate-700 min-h-[100px] transition-all hover:shadow-[0_12px_40px_rgb(0,0,0,0.08)] hover:-translate-y-1 relative overflow-hidden">
          <div className="flex flex-col h-full justify-between relative z-10 transition-opacity duration-500 ease-in-out" key={currentPriceIndex}>
            <div className="mb-2">
              <p className="text-[13px] font-bold text-gray-500 dark:text-gray-400 break-keep mb-0.5">{marketPrices[currentPriceIndex].label} <span className="text-[11px] text-gray-400 dark:text-gray-500">[경락 가격]</span></p>
              <p className="text-2xl font-extrabold text-gray-900 dark:text-white tracking-tight flex items-baseline gap-1 flex-wrap">
                {marketPrices[currentPriceIndex].price}<span className="text-sm font-semibold text-gray-400 dark:text-gray-500 break-keep">{marketPrices[currentPriceIndex].unit}</span>
              </p>
            </div>
            <div className="flex items-center gap-1.5 text-[14px] max-w-full">
              {marketPrices[currentPriceIndex].type === 'up' ? (
                <div className="flex items-center gap-1 text-red-600 font-bold bg-red-50 dark:bg-red-500/10 px-3 py-1.5 rounded-xl group-hover:bg-red-100 dark:group-hover:bg-red-500/20 transition-colors w-max">
                  <TrendingUp className="h-4 w-4 shrink-0" />
                  <span className="truncate break-keep">▲ {marketPrices[currentPriceIndex].changeText.replace('상승', '').replace('어제보다', '').trim()} 상승</span>
                </div>
              ) : marketPrices[currentPriceIndex].type === 'down' ? (
                <div className="flex items-center gap-1 text-blue-600 font-bold bg-blue-50 dark:bg-blue-500/10 px-3 py-1.5 rounded-xl group-hover:bg-blue-100 dark:group-hover:bg-blue-500/20 transition-colors w-max">
                  <TrendingUp className="h-4 w-4 shrink-0 rotate-180" />
                  <span className="truncate break-keep">▼ {marketPrices[currentPriceIndex].changeText.replace('하락', '').replace('어제보다', '').trim()} 하락</span>
                </div>
              ) : (
                <div className="flex items-center gap-1 text-gray-600 font-bold bg-gray-100 dark:bg-gray-800 px-3 py-1.5 rounded-xl transition-colors w-max">
                  <span className="truncate break-keep">— {marketPrices[currentPriceIndex].changeText}</span>
                </div>
              )}
            </div>
          </div>
          
          <div className="absolute bottom-3 right-4 flex gap-1 z-10">
            {marketPrices.map((_, i) => (
              <div key={i} className={cn("h-1.5 rounded-full transition-all duration-300", i === currentPriceIndex ? "bg-main-deep w-3" : "bg-gray-200 dark:bg-gray-700 w-1.5")} />
            ))}
          </div>
        </Link>
      </div>

      {/* Equipment Maintenance & Stoppage Management Widget */}
      <div className="mt-4 bg-white dark:bg-slate-800 rounded-[2rem] border border-gray-100 dark:border-slate-700 shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden flex flex-col group min-h-[300px]">
        {/* Large Image Holder */}
        <div className="relative w-full aspect-video bg-[#f5f5f5] overflow-hidden shrink-0">
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-black font-bold text-sm md:text-base text-center break-keep">[TMR 배합기 로봇 실사 배경 영역]</span>
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"></div>
          <div className="absolute bottom-4 left-5 right-5 flex justify-between items-end z-10">
            <div className="flex items-center gap-2">
              <div className="bg-orange-500 text-white p-2.5 rounded-xl shadow-lg backdrop-blur-md bg-opacity-90">
                <Settings className="w-5 h-5" />
              </div>
              <h3 className="font-extrabold text-xl text-white drop-shadow-md tracking-tight">장비 정비 이력 및 관리</h3>
            </div>
            <Link to="/ai-assistant" state={{ showEquipmentHistory: true }} className="text-[13px] font-bold text-white bg-black/30 hover:bg-black/50 backdrop-blur-md px-3 py-1.5 rounded-full transition-colors hidden sm:block border border-white/10">
              상세보기
            </Link>
          </div>
        </div>

        <div className="p-4 sm:p-5 flex-1 flex flex-col justify-center">
          {maintenanceTasks.length === 0 ? (
            <div className="py-8 text-center text-[15px] font-bold text-gray-400">기록된 장비 내역이 없습니다.</div>
          ) : (
            <div className="flex flex-col gap-3">
              {maintenanceTasks.slice(0, 3).map((task) => {
                const lastDate = task.history.length > 0 ? new Date(task.history[0]) : new Date(task.lastMaintained);
                const nextDate = addMonths(lastDate, task.intervalMonths);
                const today = startOfDay(new Date());
                const taskDDay = differenceInDays(nextDate, today);
                
                const isUrgent = taskDDay <= 5;
                
                return (
                  <div key={task.id} className={cn(
                    "flex justify-between items-center p-4 rounded-2xl transition-all border shrink-0",
                    isUrgent 
                      ? "bg-red-50 dark:bg-red-500/10 border-red-200 dark:border-red-500/30" 
                      : "bg-gray-50 dark:bg-slate-700/30 border-transparent hover:border-gray-200 dark:hover:border-slate-600"
                  )}>
                    <div className="flex flex-col min-w-0 pr-3">
                      <div className="flex items-center gap-2">
                        <span className={cn(
                          "font-extrabold text-[16px] truncate tracking-tight break-keep",
                          isUrgent ? "text-red-700 dark:text-red-400" : "text-gray-900 dark:text-white"
                        )}>{task.name}</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 mt-2">
                        <span className="text-[12px] font-bold text-gray-500 dark:text-gray-400 bg-white dark:bg-slate-800 px-2.5 py-1 rounded-md border border-gray-100 dark:border-slate-700">교체주기: {task.intervalMonths}개월</span>
                        {task.history.length > 0 && (
                          <span className="text-[12px] font-medium text-gray-400 dark:text-gray-500 hidden sm:inline-block">최근: {format(new Date(task.history[0]), 'yy.MM.dd')}</span>
                        )}
                      </div>
                    </div>
                    <div className="shrink-0 flex items-center justify-end min-w-[70px]">
                      {isUrgent ? (
                        <div className="flex flex-col items-end">
                          <span className="text-sm font-black text-red-600 dark:text-red-400 flex items-center gap-1 bg-red-100 dark:bg-red-500/20 px-2.5 py-1 rounded-lg">
                            <AlertTriangle className="w-4 h-4" />
                            D{taskDDay < 0 ? `+${Math.abs(taskDDay)}` : `-${taskDDay}`}
                          </span>
                          <span className="text-[11px] font-bold text-red-500 dark:text-red-400 mt-1.5 px-1">교체 임박</span>
                        </div>
                      ) : (
                        <div className="flex flex-col items-end px-1">
                           <span className="text-sm font-black text-gray-600 dark:text-gray-300">
                             D-{taskDDay}
                           </span>
                           <span className="text-[11px] font-bold text-gray-400 dark:text-gray-500 mt-1.5">여유</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          
          <Link to="/ai-assistant" state={{ showEquipmentHistory: true }} className="mt-4 w-full text-center py-3 bg-gray-50 hover:bg-gray-100 dark:bg-slate-700/50 dark:hover:bg-slate-700 text-[14px] font-bold text-gray-600 dark:text-gray-300 rounded-xl transition-colors sm:hidden border border-gray-100 dark:border-slate-700 shadow-sm">
            전체 장비 목록 보기
          </Link>
        </div>
      </div>

      {/* Compact Shipping Status */}
      <Link to="/farm-manager" state={{ tab: 'shipping' }} className="mt-2 block w-full rounded-[1.5rem] bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-900/50 p-4 shadow-sm hover:shadow-md transition-all active:scale-[0.99] group">
        <div className="flex items-center justify-between text-indigo-900 dark:text-indigo-200">
          <div className="flex items-center gap-3">
             <div className="bg-indigo-100 dark:bg-indigo-800/50 p-2.5 rounded-xl text-indigo-600 dark:text-indigo-300">
               <Truck className="w-6 h-6" />
             </div>
             <p className="text-[16px] md:text-lg font-extrabold tracking-tight">
               현재 <span className="text-indigo-600 dark:text-indigo-400">{shippingSummary.total}두</span> 사육 중 <span className="mx-1 opacity-50">·</span> 다음 출하 <span className="text-indigo-600 dark:text-indigo-400">{shippingSummary.nextDDay !== null ? `D-${shippingSummary.nextDDay}` : '없음'}</span>
             </p>
          </div>
          <ArrowRight className="w-5 h-5 opacity-40 group-hover:opacity-100 transition-opacity" />
        </div>
      </Link>

      {/* Dynamic Alert System (Alert Banners) */}
      {alertBanners.length > 0 ? (
        <div className="mt-5 flex flex-col gap-3">
          <div className="flex items-center mb-1 px-2">
            <h3 className="font-extrabold text-red-600 dark:text-red-400 text-lg md:text-xl tracking-tight flex items-center gap-2">
              🚨 오늘의 긴급 알림
            </h3>
          </div>
          {alertBanners.map(banner => (
            <div key={banner.id} className="relative group/banner">
              <Link
                to={banner.actionTab === 'equipment' ? '/ai-assistant' : '/farm-manager'}
                state={banner.actionTab === 'equipment' ? { showEquipmentHistory: true } : { tab: banner.actionTab }}
                className={cn(
                  "flex flex-wrap md:flex-nowrap items-center justify-between gap-4 rounded-[1.5rem] p-5 md:p-6 transition-all border shadow-sm active:scale-[0.98] group relative overflow-hidden w-full",
                  banner.colorClass
                )}
              >
                <div className="flex items-center gap-4 flex-1 min-w-0 z-10 w-full pr-10">
                  <div className={cn("w-14 h-14 rounded-full flex items-center justify-center shadow-inner shrink-0", banner.iconBoxClass)}>
                    {banner.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-bold opacity-80 mb-0.5">{banner.title}</h3>
                    <p className="text-[17px] md:text-xl font-extrabold tracking-tight break-keep leading-tight">{banner.content}</p>
                  </div>
                </div>
                <div className="flex items-center text-current opacity-60 group-hover:opacity-100 transition-opacity z-10 w-full md:w-auto justify-end">
                  <span className="text-[15px] font-bold mr-2 opacity-0 group-hover:opacity-100 transition-opacity hidden md:inline">관리하기</span>
                  <ArrowRight className="w-5 h-5 bg-white/20 dark:bg-black/20 rounded-full p-0.5" />
                </div>
              </Link>
              <button
                onClick={(e) => dismissAlert(e, banner.id)}
                className="absolute top-2 right-2 p-3 text-current opacity-40 hover:opacity-100 transition-opacity z-20 hover:bg-black/5 dark:hover:bg-white/10 rounded-full min-h-[48px] min-w-[48px] flex items-center justify-center"
                aria-label="알림 숨기기"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-8 flex flex-col items-center justify-center text-center p-8 border border-dashed border-gray-200 dark:border-slate-700 rounded-[2rem] bg-gray-50/50 dark:bg-slate-800/20">
          <div className="bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-[#4ADE80] p-4 rounded-full mb-4">
             <CheckCircle2 className="w-10 h-10" />
          </div>
          <h3 className="text-xl font-extrabold text-gray-900 dark:text-white mb-2 tracking-tight flex items-center gap-2">
            ✨ 오늘의 농장 상태 양호
          </h3>
          <p className="text-[15px] md:text-base font-bold text-gray-500 dark:text-gray-400 break-keep leading-relaxed">
            모든 것이 안정적으로 관리되고 있습니다.
          </p>
        </div>
      )}


      
      {/* Direct Call Floating button */}
      <button 
        onClick={() => setShowCallConfirm(true)}
        className="fixed bottom-24 md:bottom-8 right-6 z-50 flex items-center justify-center p-3 h-12 w-12 rounded-full bg-point-accent text-white shadow-lg shadow-point-accent/30 hover:scale-105 active:scale-95 transition-transform"
        aria-label="고객센터 연결"
      >
        <Phone className="h-6 w-6" />
      </button>

      {/* Call Confirm Modal */}
      {showCallConfirm && (
        <div className="fixed inset-0 z-[120] bg-black/40 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-800 w-full max-w-sm rounded-[2rem] shadow-xl p-6 flex flex-col items-center text-center">
            <div className="w-16 h-16 bg-blue-50 dark:bg-slate-700/50 rounded-full flex items-center justify-center mb-4">
              <Phone className="w-8 h-8 text-blue-500" />
            </div>
            <h3 className="text-xl font-extrabold text-gray-900 dark:text-white mb-2">고객센터 통화 연결</h3>
            <p className="text-gray-600 dark:text-gray-400 font-medium mb-8 leading-relaxed">
              고객센터(053-852-2603)로<br/>전화를 연결하시겠습니까?
            </p>
            <div className="flex gap-3 w-full mt-auto">
              <button 
                onClick={() => setShowCallConfirm(false)}
                className="flex-1 py-4 bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-300 rounded-2xl font-extrabold text-[17px] active:scale-95 transition-transform"
              >
                취소
              </button>
              <a 
                href="tel:053-852-2603"
                onClick={() => setShowCallConfirm(false)}
                className="flex-1 py-4 bg-blue-500 text-white rounded-2xl font-extrabold text-[17px] shadow-md hover:bg-blue-600 active:scale-95 transition-transform flex items-center justify-center"
              >
                전화걸기
              </a>
            </div>
          </div>
        </div>
      )}

      {showAddTask && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-gray-900/60 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-white dark:bg-slate-800 w-full max-w-md max-h-[85vh] overflow-y-auto no-scrollbar rounded-[2rem] p-6 shadow-2xl animate-in zoom-in-95">
            <h3 className="text-xl font-extrabold mb-4 text-gray-900 dark:text-white">일정 퀵 등록</h3>
            
            <label className="text-sm font-bold text-gray-500 dark:text-gray-400 mb-2 block">종류 선택</label>
            <div className="grid grid-cols-2 gap-2 mb-4">
              {[
                { type: '소관리', label: '🐂 소관리', color: 'bg-green-50 text-green-700 dark:text-[#4ADE80] border-green-200', base: 'bg-white dark:bg-slate-800 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-slate-600 hover:bg-gray-50 dark:bg-slate-800' },
                { type: '장비관리', label: '🔧 장비관리', color: 'bg-orange-50 text-orange-700 border-orange-200', base: 'bg-white dark:bg-slate-800 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-slate-600 hover:bg-gray-50 dark:bg-slate-800' },
                { type: '조사료', label: '🌾 조사료', color: 'bg-blue-50 text-blue-700 border-blue-200', base: 'bg-white dark:bg-slate-800 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-slate-600 hover:bg-gray-50 dark:bg-slate-800' },
                { type: '기타', label: '📦 기타', color: 'bg-slate-100 text-slate-700 border-slate-300', base: 'bg-white dark:bg-slate-800 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-slate-600 hover:bg-gray-50 dark:bg-slate-800' },
              ].map(btn => (
                <button 
                  key={btn.type}
                  onClick={() => setNewTaskType(btn.type)}
                  className={cn("py-3 font-bold rounded-xl border transition-colors", newTaskType === btn.type ? btn.color : btn.base)}
                >
                  {btn.label}
                </button>
              ))}
            </div>

            <label className="text-sm font-bold text-gray-500 dark:text-gray-400 mb-2 block">내용</label>
            <input type="text" value={newTaskTitle} onChange={e => setNewTaskTitle(e.target.value)} placeholder="예: 구충제 15두" className="w-full bg-slate-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-600 rounded-xl px-4 py-3 mb-4 font-medium text-gray-900 dark:text-white focus:outline-none focus:border-main-deep focus:ring-1 focus:ring-main-deep" />

            <label className="text-sm font-bold text-gray-500 dark:text-gray-400 mb-2 block">날짜 선택 (비워두면 오늘 할 일)</label>
            <input type="date" value={newTaskDate} onChange={e => setNewTaskDate(e.target.value)} className="w-full bg-slate-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-600 rounded-xl px-4 py-3 mb-6 font-medium text-gray-900 dark:text-white focus:outline-none focus:border-main-deep focus:ring-1 focus:ring-main-deep" />

            <div className="flex gap-2 mt-6">
              <button onClick={() => { setShowAddTask(false); setAiSuggest(null); }} className="flex-1 py-4 text-gray-500 dark:text-gray-400 font-bold border border-gray-200 dark:border-slate-600 rounded-2xl active:bg-gray-50 dark:bg-slate-800 transition-colors">취소</button>
              <button 
                onClick={() => {
                  if (!newTaskTitle.trim()) return;
                  
                  setToastMessage('✅ 일정 등록이 완료되었습니다.');
                  setTimeout(() => setToastMessage(null), 3000);
                  
                  const targetDate = newTaskDate || todayStr;
                  const newTask = {
                    id: Date.now(),
                    title: newTaskTitle,
                    type: newTaskType,
                    icon: newTaskType === '소관리' ? '🐂' : newTaskType === '장비관리' ? '🔧' : newTaskType === '조사료' ? '🌾' : '📦',
                    color: newTaskType === '소관리' ? 'bg-green-100 text-green-700 dark:text-[#4ADE80]' : newTaskType === '장비관리' ? 'bg-orange-100 text-orange-700' : newTaskType === '조사료' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-700',
                    completed: false,
                    date: targetDate
                  };
                  
                  setTasks([...tasks, newTask]);
                  
                  setNewTaskTitle('');
                  setNewTaskDate('');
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

      {toastMessage && (
        <div className={cn("fixed bottom-[60px] left-1/2 -translate-x-1/2 z-[300] bg-[rgba(0,0,0,0.8)] text-[#FFFFFF] font-bold px-6 py-3.5 rounded-full shadow-2xl flex items-center justify-center pointer-events-none w-auto whitespace-nowrap shadow-[0_4px_12px_rgba(0,0,0,0.5)]", isToastFading ? "animate-out fade-out slide-out-to-bottom-2 duration-300 fill-mode-forwards" : "animate-in fade-in slide-in-from-bottom-5 duration-300")}>
          <span className="text-[16px] tracking-tight">{toastMessage}</span>
        </div>
      )}

      {showWeatherModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-gray-900/60 backdrop-blur-sm p-4 animate-in fade-in pb-safe">
          <div className="bg-white dark:bg-slate-800 w-full max-w-md max-h-[85vh] overflow-y-auto no-scrollbar rounded-[2rem] p-6 shadow-2xl animate-in zoom-in-95 flex flex-col relative text-gray-900 dark:text-white">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h3 className="text-xl font-extrabold mb-1">상세 날씨 정보</h3>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  {weatherLoading ? "GPS 위치 정보를 불러오는 중입니다..." : "현재 위치 기반 기상 정보입니다."}
                </p>
              </div>
              <button onClick={() => setShowWeatherModal(false)} className="bg-gray-100 dark:bg-slate-700 p-3 -mr-2 min-h-[48px] min-w-[48px] flex items-center justify-center rounded-full hover:bg-gray-200 dark:hover:bg-slate-600 transition-colors">
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            {weatherLoading ? (
              <div className="py-12 flex flex-col items-center justify-center gap-3">
                <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                <p className="font-bold text-gray-600 dark:text-gray-300">위치 파악 중...</p>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="bg-gradient-to-br from-blue-500 to-indigo-600 rounded-3xl p-6 text-white text-center shadow-lg">
                  <p className="text-sm font-bold opacity-80 flex items-center justify-center gap-1.5 mb-3 flex-wrap">
                    <MapPin className="w-4 h-4 shrink-0" /> 
                    {locationObj ? `현재 접속 위치 (${locationObj.lat.toFixed(2)}°, ${locationObj.lon.toFixed(2)}°)` : locationName}
                  </p>
                  <div className="flex justify-center items-center gap-4 mb-2 flex-wrap">
                    <CloudLightning className="w-20 h-20 drop-shadow-md shrink-0" />
                    <span className="text-7xl font-black tracking-tighter">17°</span>
                  </div>
                  <p className="text-lg font-bold break-keep">오후에 소나기 예정</p>
                  
                  <div className="mt-8 flex justify-center sm:justify-around flex-wrap gap-4 bg-black/10 rounded-2xl p-4">
                    <div className="flex flex-col items-center gap-1.5 shrink-0">
                      <Wind className="w-6 h-6 opacity-80" />
                      <span className="text-[13px] font-bold opacity-80">풍속</span>
                      <span className="font-extrabold text-lg">3m/s</span>
                    </div>
                    <div className="flex flex-col items-center gap-1.5 ">
                      <Droplets className="w-6 h-6 opacity-80" />
                      <span className="text-[13px] font-bold opacity-80">습도</span>
                      <span className="font-extrabold text-lg">65%</span>
                    </div>
                    <div className="flex flex-col items-center gap-1.5">
                      <CloudRain className="w-6 h-6 opacity-80" />
                      <span className="text-[13px] font-bold opacity-80">강수확률</span>
                      <span className="font-extrabold text-lg">60%</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-extrabold text-gray-900 dark:text-gray-100 mb-4 flex items-center gap-2 text-lg">
                    <Sun className="w-6 h-6 text-orange-500 drop-shadow-sm" /> 이번 주 날씨
                  </h4>
                  <div className="bg-slate-50 dark:bg-slate-700/30 rounded-2xl p-5 space-y-4 shadow-inner">
                    {['내일', '모레', '글피'].map((day, i) => (
                      <div key={i} className="flex justify-between items-center text-[15px] font-bold pb-4 border-b border-gray-100 dark:border-slate-600/50 last:border-0 last:pb-0">
                        <span className="text-gray-600 dark:text-gray-300 w-12 text-lg">{day}</span>
                        <div className="flex gap-2 text-gray-500 flex-1 justify-center">
                          {i === 0 ? <Sun className="w-6 h-6 text-orange-500" /> : <CloudRain className="w-6 h-6 text-blue-500" />}
                        </div>
                        <div className="flex items-center gap-1 w-24 justify-end">
                          <span className="text-blue-500">{i === 0 ? '15°' : i === 1 ? '16°' : '17°'}</span>
                          <span className="text-gray-300 dark:text-gray-600">/</span>
                          <span className="text-red-500">{i === 0 ? '22°' : i === 1 ? '19°' : '20°'}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div className="bg-yellow-50 dark:bg-yellow-500/10 border border-yellow-200 dark:border-yellow-500/20 p-4 rounded-xl flex gap-3 text-yellow-800 dark:text-yellow-200 shadow-sm">
                  <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 opacity-90" />
                  <p className="text-sm font-bold leading-relaxed opacity-90">
                    실제 환경에서는 기상청 API와 연동되어 사장님의 현재 위치 기반으로 정확한 실시간 날씨 데이터가 반영됩니다.
                  </p>
                </div>
              </div>
            )}
            
            <button 
              onClick={() => setShowWeatherModal(false)}
              className="mt-6 w-full py-4 bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-white font-bold rounded-2xl hover:bg-gray-200 dark:hover:bg-slate-600 active:scale-95 transition-all outline-none"
            >
              닫기
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
