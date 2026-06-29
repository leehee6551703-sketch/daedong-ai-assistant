import { Outlet } from 'react-router-dom';
import { TopBar } from './TopBar';
import { BottomNav } from './BottomNav';
import { Sidebar } from './Sidebar';

export function Layout() {
  return (
    <div className="mx-auto flex h-[100dvh] w-full max-w-[1600px] flex-col md:flex-row bg-gray-50 dark:bg-slate-900 overflow-hidden shadow-2xl ring-1 ring-gray-900/5 dark:ring-white/10 sm:rounded-2xl sm:my-4 sm:h-[calc(100dvh-2rem)] transition-colors">
      <Sidebar />
      <div className="flex flex-col flex-1 min-w-0 h-full relative">
        <TopBar />
        <main className="flex-1 min-h-0 overflow-y-auto no-scrollbar relative flex flex-col pb-[120px]">
          <Outlet />
        </main>
        <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 mt-auto">
          <BottomNav />
        </div>
      </div>
    </div>
  );
}
