import { useLocation } from 'react-router';
import { Menu, Wallet } from 'lucide-react';

interface TopNavbarProps {
  onMenuClick: () => void;
}

const pageTitles: Record<string, string> = {
  '/': 'Dashboard',
  '/transactions': 'Transactions',
  '/categories': 'Categories',
  '/reports': 'Reports',
  '/profile': 'Profile',
};

export default function TopNavbar({ onMenuClick }: TopNavbarProps) {
  const location = useLocation();
  const title = pageTitles[location.pathname] || 'Finance Tracker';

  return (
    <header className="sticky top-0 z-30 h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 shadow-sm">
      <div className="flex items-center h-full px-4">
        <button
          onClick={onMenuClick}
          className="p-2 -ml-2 mr-3 rounded-md text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2">
          <Wallet className="w-5 h-5 text-slate-700 dark:text-slate-300" />
          <h1 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white">{title}</h1>
        </div>
      </div>
    </header>
  );
}
