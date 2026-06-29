import { NavLink } from 'react-router-dom';
import { Home, LineChart, Wheat, Bot, Store, Headset, Leaf, Wrench } from 'lucide-react';
import { cn } from '../lib/utils';

export function Sidebar() {
  const navItems = [
    { to: '/', icon: Home, label: '홈' },
    { to: '/market', icon: LineChart, label: '종합정보' },
    { to: '/farm-manager', icon: Wheat, label: '농장통합관리' },
    { to: '/ai-assistant', icon: Wrench, label: '장비 관리' },
    { to: '/additive', icon: Store, label: '스토어' },
    { to: '/customer-center', icon: Headset, label: '고객센터' },
  ];

  return (
    <aside className="w-64 border-r border-gray-100 dark:border-slate-700/60 dark:border-slate-800/60 bg-white dark:bg-slate-800/60 dark:bg-slate-900/80 backdrop-blur-3xl h-full flex flex-col hidden md:flex shrink-0 transition-colors">
      <div className="h-16 flex items-center px-6 border-b border-gray-100 dark:border-slate-700/50 dark:border-slate-800/50 shrink-0">
        <div className="w-8 h-8 rounded-lg bg-main-deep/10 dark:bg-main-deep/20 flex flex-col justify-center items-center mr-3">
          <Leaf className="w-5 h-5 text-main-deep dark:text-[#4ADE80]" />
        </div>
        <span className="text-xl font-black text-main-deep dark:text-white tracking-tight">대동테크</span>
      </div>
      <nav className="flex-1 overflow-y-auto p-4 space-y-1.5 no-scrollbar">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-200 group',
                isActive 
                  ? 'bg-main-deep text-white shadow-[0_4px_20px_rgb(21,71,38,0.2)] font-bold' 
                  : 'text-gray-500 dark:text-gray-400 font-medium hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-gray-900 dark:text-white dark:hover:text-white'
              )
            }
          >
            {({ isActive }) => (
              <>
                <item.icon className={cn('h-[18px] w-[18px] transition-transform group-hover:scale-110', isActive ? 'text-white/90' : 'text-gray-400 dark:text-gray-500 dark:text-gray-400 group-hover:text-main-deep dark:text-[#4ADE80] dark:group-hover:text-white')} />
                <span className="text-[15px]">{item.label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>
      <div className="p-5 border-t border-gray-100 dark:border-slate-700/50 dark:border-slate-800/50 bg-white dark:bg-slate-800/50 dark:bg-slate-900/50 transition-colors">
        <div className="bg-slate-50 dark:bg-slate-900/80 dark:bg-slate-800/80 p-4 rounded-2xl border border-slate-100 dark:border-slate-700 text-center">
          <p className="text-xs text-slate-400 dark:text-slate-500 font-bold tracking-wider">ⓒ 2026 DAEDONG TECH</p>
        </div>
      </div>
    </aside>
  );
}
