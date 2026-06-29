import { useSettings } from '../context/SettingsContext';
import { Settings, User, Moon, Sun, LogOut } from 'lucide-react';
import { cn } from '../lib/utils';
import { useLocation, Link } from 'react-router-dom';
import { useState, useRef, useEffect } from 'react';

export function TopBar() {
  const { largeText, toggleLargeText, isDarkMode, toggleDarkMode } = useSettings();
  const location = useLocation();
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowProfileMenu(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [menuRef]);

  const getTitle = () => {
    switch (location.pathname) {
      case '/': return '대동테크 AI 농장비서';
      case '/market': return '시장정보';
      case '/forage': return '조사료 관리';
      case '/calculator': return '계산기';
      case '/cow-calculator': return '재미로 보는 내 소 계산기';
      case '/farm-manager': return '농장 통합 관리';
      case '/ai-assistant': return '장비 관리';
      case '/additive': return '첨가제 스토어';
      case '/customer-center': return '고객센터';
      case '/auth': return '로그인/회원가입';
      default: return '대동테크 AI 농장비서';
    }
  };

  return (
    <header className="flex min-h-[3.5rem] md:min-h-[4rem] h-auto px-4 md:px-6 items-center justify-between bg-white dark:bg-slate-900/90 backdrop-blur-md shadow-sm border-b border-gray-100 dark:border-slate-800/50 sticky top-0 transition-colors z-50 shrink-0">
      <div className="flex items-center w-full justify-between min-w-0">
        <h1 className="text-lg md:text-2xl font-extrabold text-gray-900 dark:text-white tracking-tight truncate pr-2">{getTitle()}</h1>
        <div className="relative" ref={menuRef}>
          <button 
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="text-gray-500 hover:text-main-deep dark:text-gray-400 transition-colors p-2 shrink-0 rounded-full hover:bg-gray-100 dark:hover:bg-slate-800 focus:outline-none"
            aria-label="프로필 메뉴 열기"
          >
            <User className="h-6 w-6 md:h-7 md:w-7" />
          </button>
          
          {showProfileMenu && (
            <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-gray-100 dark:border-slate-700 py-2 z-50 animate-in fade-in zoom-in-95 duration-200 origin-top-right">
              <div className="px-4 py-3 border-b border-gray-100 dark:border-slate-700">
                <p className="text-sm font-semibold text-gray-500 dark:text-gray-400">설정</p>
              </div>
              <div className="px-2 py-2 flex flex-col gap-1">
                <button 
                  onClick={() => { toggleDarkMode(); setShowProfileMenu(false); }}
                  className="w-full text-left px-3 py-3 text-base font-bold text-gray-800 dark:text-gray-100 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-xl transition-colors min-h-[48px] break-keep"
                >
                  {isDarkMode ? '밝게 보기 화면으로 변경' : '어둡게 보기 화면으로 변경'}
                </button>
                <button 
                  onClick={() => { toggleLargeText(); setShowProfileMenu(false); }}
                  className="w-full text-left px-3 py-3 text-base font-bold text-gray-800 dark:text-gray-100 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-xl transition-colors min-h-[48px] break-keep"
                >
                  {largeText ? '작은글씨 모드로 전환' : '큰글씨 모드로 전환'}
                </button>
                <Link 
                  to="/auth" 
                  onClick={() => setShowProfileMenu(false)}
                  className="flex items-center text-left px-3 py-3 text-base font-bold text-main-deep dark:text-[#4ADE80] hover:bg-main-light/20 dark:hover:bg-main-deep/10 rounded-xl transition-colors min-h-[48px] break-keep"
                >
                  <LogOut className="w-5 h-5 mr-3" />
                  로그인/회원가입
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
