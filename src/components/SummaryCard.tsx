import type { ReactNode } from 'react';

interface SummaryCardProps {
  title: string;
  value: string;
  icon: ReactNode;
  color: 'blue' | 'green' | 'red' | 'purple';
}

const colorMap = {
  blue: {
    bg: 'bg-white dark:bg-slate-800',
    iconBg: 'bg-slate-100 dark:bg-slate-700',
    iconColor: 'text-slate-700 dark:text-slate-200',
    border: 'border-slate-200 dark:border-slate-700',
  },
  green: {
    bg: 'bg-white dark:bg-slate-800',
    iconBg: 'bg-slate-100 dark:bg-slate-700',
    iconColor: 'text-slate-700 dark:text-slate-200',
    border: 'border-slate-200 dark:border-slate-700',
  },
  red: {
    bg: 'bg-white dark:bg-slate-800',
    iconBg: 'bg-slate-100 dark:bg-slate-700',
    iconColor: 'text-slate-700 dark:text-slate-200',
    border: 'border-slate-200 dark:border-slate-700',
  },
  purple: {
    bg: 'bg-white dark:bg-slate-800',
    iconBg: 'bg-slate-100 dark:bg-slate-700',
    iconColor: 'text-slate-700 dark:text-slate-200',
    border: 'border-slate-200 dark:border-slate-700',
  },
};

export default function SummaryCard({ title, value, icon, color }: SummaryCardProps) {
  const colors = colorMap[color];

  return (
    <div className={`p-5 rounded-lg border ${colors.bg} ${colors.border} shadow-sm transition-colors`}>
      <div className="flex items-center gap-3">
        <div className={`flex items-center justify-center w-10 h-10 rounded-md ${colors.iconBg} ${colors.iconColor}`}>
          {icon}
        </div>
        <div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{title}</p>
          <p className="text-xl font-semibold text-slate-900 dark:text-white tracking-tight">{value}</p>
        </div>
      </div>
    </div>
  );
}
