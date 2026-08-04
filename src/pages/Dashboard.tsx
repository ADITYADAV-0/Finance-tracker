import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router';
import { reportService } from '@/services/reportService';
import { useToast } from '@/context/ToastContext';
import SummaryCard from '@/components/SummaryCard';
import EmptyState from '@/components/EmptyState';
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  Receipt,
  ArrowUpRight,
  ArrowDownRight,
  ChevronRight,
  Receipt as ReceiptIcon,
} from 'lucide-react';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
} from 'chart.js';
import { Doughnut, Bar } from 'react-chartjs-2';
import type { DashboardData, MonthlyData } from '@/types';

// Register Chart.js components
ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

export default function Dashboard() {
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [data, setData] = useState<DashboardData | null>(null);
  const [monthlyData, setMonthlyData] = useState<MonthlyData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [period, setPeriod] = useState('thisMonth');

  const loadDashboard = useCallback(async () => {
    try {
      setIsLoading(true);
      const [dashboardResponse, monthlyResponse] = await Promise.all([
        reportService.getDashboard(period),
        reportService.getMonthly(6),
      ]);
      setData(dashboardResponse);
      setMonthlyData(monthlyResponse);
    } catch {
      addToast('Failed to load dashboard data', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [addToast, period]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  // Category breakdown chart data
  const categoryChartData = {
    labels: data?.categoryBreakdown.map((c) => c.name) || [],
    datasets: [
      {
        data: data?.categoryBreakdown.map((c) => c.amount) || [],
        backgroundColor: [
          '#1d4ed8', '#0f766e', '#a16207', '#b91c1c', '#3730a3',
          '#7c2d12', '#155e75', '#3f6212', '#9a3412', '#4c1d95',
        ],
        borderWidth: 0,
        hoverOffset: 4,
      },
    ],
  };

  // Monthly trend chart data from the backend
  const monthlyChartData = {
    labels: monthlyData.map((entry) => {
      const [year, month] = entry.month.split('-');
      return new Date(Number(year), Number(month) - 1, 1).toLocaleDateString('en-US', {
        month: 'short',
        year: '2-digit',
      });
    }),
    datasets: [
      {
        label: 'Income',
        data: monthlyData.map((entry) => entry.income),
        backgroundColor: '#1f4e79',
        borderRadius: 4,
      },
      {
        label: 'Expenses',
        data: monthlyData.map((entry) => entry.expense),
        backgroundColor: '#8c4a2f',
        borderRadius: 4,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'bottom' as const,
        labels: {
          padding: 16,
          usePointStyle: true,
          color: '#475569',
        },
      },
    },
  };

  const doughnutOptions = {
    ...chartOptions,
    cutout: '70%',
    plugins: {
      ...chartOptions.plugins,
      legend: {
        ...chartOptions.plugins.legend,
        position: 'right' as const,
      },
    },
  };

  const barOptions = {
    ...chartOptions,
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: '#475569' },
      },
      y: {
        grid: { color: '#e5e7eb' },
        ticks: {
          color: '#475569',
          callback: (value: string | number) => `$${value}`,
        },
      },
    },
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        {/* Summary skeletons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-24 rounded-xl bg-slate-200 dark:bg-slate-700 animate-pulse" />
          ))}
        </div>
        {/* Charts skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-80 rounded-xl bg-slate-200 dark:bg-slate-700 animate-pulse" />
          <div className="h-80 rounded-xl bg-slate-200 dark:bg-slate-700 animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Period Selector */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Overview</h2>
        <select
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
          className="px-3 py-1.5 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="thisMonth">This Month</option>
          <option value="lastMonth">Last Month</option>
          <option value="last3Months">Last 3 Months</option>
          <option value="thisYear">This Year</option>
        </select>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <SummaryCard
          title="Current Balance"
          value={formatCurrency(data?.summary.currentBalance || 0)}
          icon={<Wallet className="w-5 h-5" />}
          color="blue"
        />
        <SummaryCard
          title="Total Income"
          value={formatCurrency(data?.summary.totalIncome || 0)}
          icon={<TrendingUp className="w-5 h-5" />}
          color="green"
        />
        <SummaryCard
          title="Total Expenses"
          value={formatCurrency(data?.summary.totalExpenses || 0)}
          icon={<TrendingDown className="w-5 h-5" />}
          color="red"
        />
        <SummaryCard
          title="Transactions"
          value={(data?.summary.transactionCount || 0).toString()}
          icon={<Receipt className="w-5 h-5" />}
          color="purple"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Breakdown */}
        <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-5 shadow-sm">
          <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-4 tracking-tight">
            Spending by Category
          </h3>
          {data?.categoryBreakdown && data.categoryBreakdown.length > 0 ? (
            <div className="h-64">
              <Doughnut data={categoryChartData} options={doughnutOptions} />
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center">
              <p className="text-sm text-slate-400 dark:text-slate-500">No expense data</p>
            </div>
          )}
        </div>

        {/* Monthly Trend */}
          <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-5 shadow-sm">
            <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-4 tracking-tight">
            Income vs Expenses
          </h3>
          <div className="h-64">
              {monthlyData.length > 0 ? (
                <Bar data={monthlyChartData} options={barOptions} />
              ) : (
                <div className="h-full flex items-center justify-center rounded-lg border border-dashed border-slate-200 dark:border-slate-700">
                  <p className="text-sm text-slate-400 dark:text-slate-500">No monthly data available</p>
                </div>
              )}
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center justify-between p-5 border-b border-slate-200 dark:border-slate-700">
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">
            Recent Transactions
          </h3>
          <button
            onClick={() => navigate('/transactions')}
            className="flex items-center gap-1 text-sm font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors"
          >
            View All
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {data?.recentTransactions && data.recentTransactions.length > 0 ? (
          <div className="divide-y divide-slate-200 dark:divide-slate-700">
            {data.recentTransactions.slice(0, 10).map((transaction) => (
              <div
                key={transaction._id}
                onClick={() => navigate(`/transactions?edit=${transaction._id}`)}
                className="flex items-center gap-4 p-4 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors cursor-pointer"
              >
                {/* Type indicator */}
                <div
                  className={`flex items-center justify-center w-10 h-10 rounded-full flex-shrink-0 ${
                    transaction.transactionType === 'Income'
                      ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400'
                      : 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400'
                  }`}
                >
                  {transaction.transactionType === 'Income' ? (
                    <ArrowUpRight className="w-5 h-5" />
                  ) : (
                    <ArrowDownRight className="w-5 h-5" />
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                    {transaction.title}
                  </p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {transaction.category}
                    </span>
                    <span className="text-slate-300 dark:text-slate-600">·</span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {formatDate(transaction.date)}
                    </span>
                  </div>
                </div>

                {/* Amount */}
                <div
                  className={`text-sm font-semibold ${
                    transaction.transactionType === 'Income'
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-red-600 dark:text-red-400'
                  }`}
                >
                  {transaction.transactionType === 'Income' ? '+' : '-'}
                  {formatCurrency(transaction.amount)}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<ReceiptIcon className="w-8 h-8" />}
            title="No transactions yet"
            description="Add your first transaction to see it here."
          />
        )}
      </div>
    </div>
  );
}
