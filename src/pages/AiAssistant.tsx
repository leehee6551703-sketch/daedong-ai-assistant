import { useState } from 'react';
import { Settings, Plus, Trash2, PhoneCall, AlertCircle, CheckCircle2, ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '../lib/utils';
import { useSettings } from '../context/SettingsContext';
import { format, differenceInDays, addMonths } from 'date-fns';

export function AiAssistant() {
  const { maintenanceTasks, addOrUpdateMaintenanceRecord, deleteMaintenanceTask } = useSettings();
  
  const [showAddForm, setShowAddForm] = useState(false);
  const [showCallConfirm, setShowCallConfirm] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState<string | null>(null);
  const [formName, setFormName] = useState('');
  const [formDate, setFormDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [formInterval, setFormInterval] = useState<number | string>(6);
  const [isSummaryExpanded, setIsSummaryExpanded] = useState(false);
  const [expandedHistoryId, setExpandedHistoryId] = useState<string | null>(null);
  const [taskToUpdate, setTaskToUpdate] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string>('');

  const getStatus = (lastMaintained: Date, intervalMonths: number) => {
    const nextDate = addMonths(lastMaintained, intervalMonths);
    const dDays = differenceInDays(nextDate, new Date());
    
    if (dDays < 0) {
      return { 
        status: 'danger', 
        dDay: `D+${Math.abs(dDays)}`,
        badgeText: '교체 지연',
        color: 'text-red-600 dark:text-red-400',
        badgeBg: 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400',
        icon: AlertCircle 
      };
    }
    if (dDays <= 14) {
      return { 
        status: 'warning', 
        dDay: `D-${dDays}`,
        badgeText: '교체 임박',
        color: 'text-red-600 dark:text-red-400',
        badgeBg: 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400',
        icon: AlertCircle 
      };
    }
    return { 
      status: 'safe', 
      dDay: `D-${dDays}`,
      badgeText: '정상',
      color: 'text-green-600 dark:text-[#4ADE80]',
      badgeBg: 'bg-green-100 text-green-700 dark:text-[#4ADE80] dark:bg-green-900/30 dark:text-[#4ADE80]',
      icon: CheckCircle2 
    };
  };

  return (
    <div className="flex flex-col h-[100vh] w-full bg-[#f1f3f5] dark:bg-slate-900 pb-[env(safe-area-inset-bottom)] relative overflow-hidden">
      
      {/* Main Content (Scrollable) */}
      <div className="flex-1 overflow-y-auto w-full p-4 md:p-6 space-y-4 flex flex-col min-h-0 z-0 pb-[120px]">
        
        {/* 1. Compact Summary Card (Accordion) */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden shrink-0">
          <button 
            onClick={() => setIsSummaryExpanded(!isSummaryExpanded)}
            className="w-full px-5 py-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-slate-700/50 transition-colors focus:outline-none min-h-[64px]"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-main-deep/10 flex items-center justify-center shrink-0">
                <Settings className="w-6 h-6 text-main-deep dark:text-[#4ADE80]" />
              </div>
              <h2 className="text-[18px] md:text-[20px] font-extrabold text-gray-900 dark:text-white break-keep text-left">
                장비 정비 요약
              </h2>
            </div>
            <div className="p-2 text-gray-400 shrink-0">
              {isSummaryExpanded ? <ChevronUp className="w-6 h-6" /> : <ChevronDown className="w-6 h-6" />}
            </div>
          </button>
          
          {isSummaryExpanded && (
            <div className="px-5 pb-5 pt-1 animate-in fade-in slide-in-from-top-2 duration-200">
              <p className="font-bold text-gray-600 dark:text-gray-300 text-[15px] md:text-[16px] break-keep leading-relaxed bg-gray-50 dark:bg-slate-700/30 p-4 rounded-xl">
                농장 내 모든 장비의 정비 현황을 한눈에 파악하고, 각 장비별 권장 점검 주기를 초과하지 않도록 꼼꼼하게 관리할 수 있습니다. 
              </p>
            </div>
          )}
        </div>

        {/* 2. Middle section: List */}
        <div className="flex items-center justify-between gap-4 flex-wrap pt-2 pb-1">
          <h3 className="text-[20px] md:text-[22px] font-extrabold text-gray-900 dark:text-white break-keep">정비 리스트</h3>
          <button
            onClick={() => {
              setShowAddForm(true);
              setFormName('');
              setFormDate(format(new Date(), 'yyyy-MM-dd'));
              setFormInterval(6);
            }}
            className="flex items-center gap-2 bg-slate-800 dark:bg-slate-700 text-white font-extrabold text-[15px] md:text-[16px] px-4 py-2.5 min-h-[48px] rounded-xl shadow-sm hover:bg-slate-700 active:scale-95 transition-all justify-center shrink-0 break-keep"
          >
            <Plus className="w-5 h-5 shrink-0" />
            새 장비
          </button>
        </div>

        <div className="flex flex-col gap-4 flex-1 pb-24">
          {maintenanceTasks.length === 0 ? (
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 md:p-8 text-center text-gray-500 dark:text-gray-400 font-bold border border-gray-200 dark:border-slate-700 text-[16px] md:text-[18px]">
              저장된 정비 기록이 없습니다.
            </div>
          ) : (
            maintenanceTasks.map(task => {
              const { dDay, badgeText, badgeBg, color, icon: StatusIcon } = getStatus(task.lastMaintained, task.intervalMonths);
              return (
                <div key={task.id} className="bg-white dark:bg-slate-800 rounded-[1.5rem] p-5 shadow-sm border border-gray-200 dark:border-slate-700 flex flex-col relative group gap-1">
                  
                  {/* Top Section: Name & Info */}
                  <div className="flex justify-between items-start gap-4 pr-10">
                    <div className="flex flex-col flex-1 pl-1">
                      <h4 className="text-[22px] md:text-[24px] font-extrabold text-gray-900 dark:text-white break-keep leading-tight">{task.name}</h4>
                      <div className="mt-2 text-[15px] md:text-[16px] text-gray-500 dark:text-gray-400 font-bold space-y-1">
                        <p>권장 주기: {task.intervalMonths}개월</p>
                        <p>최근 정비: {format(new Date(task.lastMaintained), 'yyyy. MM. dd')}</p>
                      </div>
                    </div>
                  </div>
                  
                  <button
                    onClick={() => setTaskToDelete(task.id)}
                    className="absolute top-2 right-2 p-2 text-gray-400 hover:text-red-500 hover:bg-gray-100 dark:hover:bg-slate-700/50 rounded-full transition-colors active:scale-95 shrink-0 min-h-[48px] min-w-[48px] flex items-center justify-center focus:outline-none"
                    aria-label="삭제"
                  >
                    <Trash2 className="w-6 h-6 shrink-0" />
                  </button>
                  
                  {/* Status & D-Day prominently placed */}
                  <div className="mt-3 mb-3 flex items-center gap-3 bg-gray-50 dark:bg-slate-700/30 p-4 rounded-2xl border border-gray-100 dark:border-slate-700/50">
                    <div className={cn("text-[32px] md:text-[36px] font-black tracking-tighter leading-none shrink-0", color)}>
                      {dDay}
                    </div>
                    <div className={cn("inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[14px] md:text-[15px] font-bold shrink-0", badgeBg)}>
                      <StatusIcon className="w-5 h-5 shrink-0" />
                      <span className="break-keep">{badgeText}</span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-2 w-full mt-1">
                    <button 
                      onClick={() => setTaskToUpdate(task.id)}
                      className="flex-[1.5] bg-main-deep text-white font-extrabold text-[16px] md:text-[17px] rounded-xl min-h-[52px] shadow-sm active:scale-95 transition-transform break-keep"
                    >
                      완료 기록 갱신
                    </button>
                    <button 
                      onClick={() => setExpandedHistoryId(expandedHistoryId === task.id ? null : task.id)}
                      className="flex-1 bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-200 font-extrabold text-[16px] md:text-[17px] rounded-xl min-h-[52px] shadow-sm active:scale-95 transition-transform break-keep border border-gray-200 dark:border-slate-600 flex items-center justify-center gap-1"
                    >
                      이력 보기
                      {expandedHistoryId === task.id ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                    </button>
                  </div>

                  {/* History Accordion */}
                  {expandedHistoryId === task.id && (
                    <div className="mt-4 pt-4 border-t border-gray-100 dark:border-slate-700 animate-in fade-in slide-in-from-top-2 duration-200">
                      <h5 className="text-[16px] font-bold text-gray-900 dark:text-white mb-3 break-keep">과거 정비 이력</h5>
                      {task.history && task.history.length > 0 ? (
                        <ul className="space-y-2">
                          {task.history.map((date, idx) => (
                            <li key={idx} className="flex items-center gap-3 bg-gray-50 dark:bg-slate-700/50 p-3 rounded-xl">
                              <CheckCircle2 className="w-5 h-5 text-gray-400 shrink-0" />
                              <span className="text-[15px] font-bold text-gray-700 dark:text-gray-300">
                                {format(new Date(date), 'yyyy년 MM월 dd일')} 완료
                              </span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <div className="p-4 bg-gray-50 dark:bg-slate-700/50 rounded-xl text-center text-gray-500 font-bold text-[14px]">
                          기록된 이력이 없습니다.
                        </div>
                      )}
                    </div>
                  )}
                  
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* 3. Emergency Action (FAB) */}
      <button 
        onClick={() => setShowCallConfirm(true)}
        className="fixed bottom-24 md:bottom-12 right-4 md:right-8 z-30 bg-red-600 hover:bg-red-700 active:bg-red-800 text-white shadow-[0_8px_30px_rgb(220,38,38,0.4)] rounded-full flex items-center justify-center w-[64px] h-[64px] sm:w-[72px] sm:h-[72px] active:scale-95 transition-all border-4 border-white dark:border-slate-800 focus:outline-none"
        aria-label="긴급 전화 연결"
      >
        <PhoneCall className="w-8 h-8 sm:w-9 sm:h-9 shrink-0 animate-pulse" />
      </button>

      {/* Manual Input Form Modal */}
      {showAddForm && (
        <div className="fixed inset-0 z-[110] bg-black/50 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-800 w-full max-w-md rounded-[2rem] shadow-2xl overflow-hidden flex flex-col border border-gray-100 dark:border-slate-700 max-h-[90vh]">
            <div className="p-5 border-b border-gray-100 dark:border-slate-700 flex items-center justify-between shrink-0">
              <h2 className="text-[20px] font-extrabold text-gray-900 dark:text-white break-keep">장비 수동 등록</h2>
              <button 
                onClick={() => setShowAddForm(false)}
                className="p-2 text-gray-400 hover:text-gray-900 dark:hover:text-white bg-gray-50 dark:bg-slate-700 rounded-full transition-colors min-h-[48px] min-w-[48px] flex items-center justify-center active:scale-95"
              >
                <div className="w-6 h-6 flex items-center justify-center leading-none text-2xl font-bold">&times;</div>
              </button>
            </div>
            
            <div className="p-5 space-y-6 overflow-y-auto">
              <div className="flex flex-col gap-2">
                <label className="text-[16px] font-bold text-gray-700 dark:text-gray-300 break-keep">① 장비명 / 내용</label>
                <input 
                  type="text" 
                  value={formName}
                  onChange={e => setFormName(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-2xl px-4 py-3 font-bold text-[18px] text-gray-900 dark:text-white min-h-[56px] focus:outline-none focus:border-main-deep focus:ring-1 focus:ring-main-deep transition-shadow"
                  placeholder="예: 트랙터 엔진오일"
                />
              </div>
              
              <div className="flex flex-col gap-2">
                <label className="text-[16px] font-bold text-gray-700 dark:text-gray-300 break-keep">② 정비 날짜 선택</label>
                <input 
                  type="date" 
                  value={formDate}
                  onChange={e => setFormDate(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-2xl px-4 py-3 font-bold text-[18px] text-gray-900 dark:text-white min-h-[56px] focus:outline-none focus:border-main-deep focus:ring-1 focus:ring-main-deep transition-shadow"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-[16px] font-bold text-gray-700 dark:text-gray-300 break-keep">③ 권장 주기 (알림 설정용)</label>
                <div className="relative w-full">
                  <input 
                    type="number" 
                    value={formInterval}
                    onChange={e => setFormInterval(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-2xl px-4 py-3 pr-16 font-bold text-[18px] text-gray-900 dark:text-white min-h-[56px] focus:outline-none focus:border-main-deep focus:ring-1 focus:ring-main-deep transition-shadow w-full"
                    placeholder="예: 6"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 font-bold text-[18px] pointer-events-none">개월</span>
                </div>
              </div>
            </div>
            
            <div className="p-5 pt-2 shrink-0 bg-white dark:bg-slate-800 border-t border-gray-100 dark:border-slate-700 mt-auto">
              <button 
                onClick={() => {
                  if (formName && formDate && formInterval) {
                    const months = parseInt(formInterval as string, 10);
                    addOrUpdateMaintenanceRecord(formName, new Date(formDate), isNaN(months) ? 6 : months);
                    setShowAddForm(false);
                  }
                }}
                className="w-full bg-main-deep hover:bg-main-deep/90 text-white font-extrabold text-[18px] md:text-[20px] py-4 rounded-2xl min-h-[60px] transition-colors shadow-md active:scale-[0.98] break-keep"
              >
                저장하기
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {taskToDelete && (
        <div className="fixed inset-0 z-[120] bg-black/50 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-800 w-full max-w-sm rounded-[2rem] shadow-2xl p-6 flex flex-col gap-6 border border-gray-100 dark:border-slate-700">
            <h3 className="text-[20px] md:text-[22px] font-extrabold text-gray-900 dark:text-white break-keep text-center mt-2">정말 삭제하시겠습니까?</h3>
            <p className="text-gray-600 dark:text-gray-400 font-bold leading-relaxed text-[16px] break-keep text-center">
              이 장비의 모든 정비 이력과 예정된 일정 알림이 완전히 삭제되며 복구할 수 없습니다.
            </p>
            <div className="flex gap-3 mt-2 flex-wrap sm:flex-nowrap">
              <button 
                onClick={() => setTaskToDelete(null)}
                className="flex-1 min-w-[120px] min-h-[56px] bg-gray-100 hover:bg-gray-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-gray-700 dark:text-gray-200 rounded-2xl font-extrabold text-[18px] active:scale-95 transition-all"
              >
                취소
              </button>
              <button 
                onClick={() => {
                  deleteMaintenanceTask(taskToDelete);
                  setTaskToDelete(null);
                }}
                className="flex-1 min-w-[120px] min-h-[56px] bg-red-500 hover:bg-red-600 text-white rounded-2xl font-extrabold text-[18px] shadow-[0_4px_14px_rgb(239,68,68,0.3)] active:scale-95 transition-all break-keep"
              >
                삭제하기
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Update Confirmation Modal */}
      {taskToUpdate && (() => {
        const t = maintenanceTasks.find(x => x.id === taskToUpdate);
        if (!t) return null;
        return (
          <div className="fixed inset-0 z-[120] bg-black/50 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white dark:bg-slate-800 w-full max-w-sm rounded-[2rem] shadow-2xl p-6 flex flex-col gap-6 border border-gray-100 dark:border-slate-700">
              <h3 className="text-[20px] md:text-[22px] font-extrabold text-gray-900 dark:text-white break-keep text-center mt-2">정비 완료 확인</h3>
              <p className="text-gray-600 dark:text-gray-400 font-bold leading-relaxed text-[16px] break-keep text-center">
                [{t.name}] 해당 장비의 정비를 완료하셨습니까?<br/>최근 정비 날짜가 오늘로 갱신됩니다.
              </p>
              <div className="flex gap-3 mt-2 flex-wrap sm:flex-nowrap">
                <button 
                  onClick={() => setTaskToUpdate(null)}
                  className="flex-1 min-w-[120px] min-h-[56px] bg-gray-100 hover:bg-gray-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-gray-700 dark:text-gray-200 rounded-2xl font-extrabold text-[18px] active:scale-95 transition-all"
                >
                  취소
                </button>
                <button 
                  onClick={() => {
                    addOrUpdateMaintenanceRecord(t.name, new Date(), t.intervalMonths);
                    setTaskToUpdate(null);
                    setToastMessage('정비 기록이 성공적으로 갱신되었습니다');
                    setTimeout(() => setToastMessage(''), 2000);
                  }}
                  className="flex-1 min-w-[120px] min-h-[56px] bg-main-deep hover:bg-main-deep/90 text-white rounded-2xl font-extrabold text-[18px] shadow-sm active:scale-95 transition-all break-keep"
                >
                  확인
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Call Confirm Modal */}
      {showCallConfirm && (
        <div className="fixed inset-0 z-[120] bg-black/40 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-800 w-full max-w-sm rounded-[2rem] shadow-xl p-6 flex flex-col items-center text-center border border-gray-100 dark:border-slate-700 relative">
            <div className="w-16 h-16 bg-blue-50 dark:bg-slate-700/50 rounded-full flex items-center justify-center mb-4">
              <PhoneCall className="w-8 h-8 text-blue-500" />
            </div>
            <h3 className="text-[20px] font-extrabold text-gray-900 dark:text-white mb-2 break-keep">고객센터 통화 연결</h3>
            <p className="text-gray-600 dark:text-gray-400 font-bold mb-8 leading-relaxed text-[16px] break-keep">
              고객센터(053-852-2603)로<br/>전화를 연결하시겠습니까?
            </p>
            <div className="flex gap-3 w-full mt-auto flex-wrap sm:flex-nowrap">
              <button 
                onClick={() => setShowCallConfirm(false)}
                className="flex-1 py-4 bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-300 rounded-2xl font-extrabold text-[17px] active:scale-95 transition-transform min-h-[56px]"
              >
                취소
              </button>
              <a 
                href="tel:053-852-2603"
                onClick={() => setShowCallConfirm(false)}
                className="flex-1 py-4 bg-blue-500 text-white rounded-2xl font-extrabold text-[17px] shadow-md hover:bg-blue-600 active:scale-95 transition-transform flex items-center justify-center min-h-[56px]"
              >
                전화걸기
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Global Toast */}
      {toastMessage && (
        <div className="fixed bottom-[100px] left-1/2 -translate-x-1/2 z-[200] bg-gray-900/90 dark:bg-slate-800 backdrop-blur-sm text-white px-6 py-3.5 rounded-2xl shadow-xl flex items-center justify-center animate-in fade-in slide-in-from-bottom-5 duration-300 pointer-events-none w-[90%] max-w-[340px]">
          <span className="font-bold text-[15px] tracking-tight">{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
