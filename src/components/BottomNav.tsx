import { NavLink } from 'react-router-dom';
import { Home, LineChart, Wheat, Bot, Store, Headset, Wrench } from 'lucide-react';
import { cn } from '../lib/utils';

export function BottomNav() {
  const navItems = [
    { to: '/', icon: Home, label: '홈' },
    { to: '/market', icon: LineChart, label: '종합정보' },
    { to: '/farm-manager', icon: Wheat, label: '농장통합관리' },
    { to: '/ai-assistant', icon: Wrench, label: '장비 관리' },
    { to: '/additive', icon: Store, label: '스토어' },
    { to: '/customer-center', icon: Headset, label: '고객센터' },
  ];

  return (
    <nav className="flex min-h-[4.5rem] md:min-h-[5rem] h-auto items-stretch border-t border-gray-100 dark:border-slate-700/50 dark:border-slate-800/50 bg-white dark:bg-slate-800/95 dark:bg-slate-900/95 backdrop-blur-lg pb-safe z-50 transition-colors w-full relative">
      <div className="flex w-full px-1 md:px-4 justify-between items-stretch h-full">
      {navItems.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          className={({ isActive }) =>
            cn(
              'flex flex-col items-center justify-start flex-1 min-w-0 group transition-colors py-2 px-0.5',
              isActive ? 'text-main-deep dark:text-[#4ADE80]' : 'text-gray-400 dark:text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:text-white dark:hover:text-gray-300'
            )
          }
        >
          {({ isActive }) => (
            <>
              <div className={cn("p-1 rounded-2xl transition-all flex items-center justify-center mb-1 shrink-0", isActive ? "bg-main-deep/10 dark:bg-main-deep/30" : "group-hover:bg-slate-50 dark:bg-slate-900 dark:group-hover:bg-slate-800")}>
                <item.icon className={cn('h-[22px] w-[22px] md:h-6 md:w-6 shrink-0', isActive && 'stroke-[2.5px] text-main-deep dark:text-[#4ADE80]')} />
              </div>
              <span className={cn("text-[10px] min-[360px]:text-[11px] md:text-[13px] whitespace-normal text-center leading-[1.2] break-keep w-full", isActive ? "font-extrabold text-main-deep dark:text-[#4ADE80]" : "font-bold")}>{item.label}</span>
            </>
          )}
        </NavLink>
      ))}
      </div>
    </nav>
  );
}
