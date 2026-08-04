import { useState, useEffect } from 'react';
import { reportService } from '@/services/reportService';
import { useToast } from '@/context/ToastContext';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Filler,
} from 'chart.js';
import { Pie, Bar, Line } from 'react-chartjs-2';
import {
  TrendingDown,
  TrendingUp,
  BarChart3,
  Calendar,
} from 'lucide-react';
import type { MonthlyData, CategoryBreakdown, Statistics } from '@/types';

// Register Chart.js components
ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Filler
);

export default function Reports() {
  const { addToast } = useToast();
  const [period, setPeriod] = useState('thisMonth');
  const [monthlyData, setMonthlyData] = useState<MonthlyData[]>([]);
  const [categoryData, setCategoryData] = useState<{ categories: CategoryBreakdown[]; total: number } | null>(null);
  const [statistics, setStatistics] = useState<Statistics | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadReports();
  }, [period]);

  const loadReports = async () => {
    try {
      setIsLoading(true);
      const [monthly, category, stats] = await Promise.all([
        reportService.getMonthly(6),
        reportService.getCategoryBreakdown(period),
        reportService.getStatistics(period),
      ]);
      setMonthlyData(monthly);
      setCategoryData(category);
      setStatistics(stats);
    } catch (error) {
      addToast('Failed to load reports', 'error');
    } finally {
      setIsLoading(false);
    }
  };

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

  // Category Pie Chart data
  const categoryChartData = {
    labels: categoryData?.categories.map((c) => c.name) || [],
    datasets: [
      {
        data: categoryData?.categories.map((c) => c.amount) || [],
        backgroundColor: [
          '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6',
          '#ec4899', '#06b6d4', '#84cc16', '#f97316', '#6366f1',
        ],
        borderWidth: 2,
        borderColor: '#ffffff',
        hoverOffset: 8,
      },
    ],
  };

  // Monthly Bar Chart data
  const monthlyChartData = {
    labels: monthlyData.map((d) => {
      const [year, month] = d.month.split('-');
      return `${month}/${year}`;
    }),
    datasets: [
      {
        label: 'Income',
        data: monthlyData.map((d) => d.income),
        backgroundColor: '#10b981',
        borderRadius: 4,
      },
      {
        label: 'Expenses',
        data: monthlyData.map((d) => d.expense),
        backgroundColor: '#ef4444',
        borderRadius: 4,
      },
    ],
  };

  // Expense Trend Line Chart data
  const trendData = {
    labels: monthlyData.map((d) => {
      const [year, month] = d.month.split('-');
      return `${month}/${year}`;
    }),
    datasets: [
      {
        label: 'Expenses',
        data: monthlyData.map((d) => d.expense),
        borderColor: '#ef4444',
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#ef4444',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
      },
      {
        label: 'Income',
        data: monthlyData.map((d) => d.income),
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#10b981',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: {
          padding: 16,
          usePointStyle: true,
          color: '#64748b',
        },
      },
      tooltip: {
        backgroundColor: 'rgba(15, 23, 42, 0.9)',
        padding: 12,
        cornerRadius: 8,
        titleFont: { size: 13 },
        bodyFont: { size: 12 },
        callbacks: {
          label: (context: any) => {
            const label = context.dataset.label || '';
            const value = context.parsed.y || context.parsed;
            return `${label}: ${formatCurrency(value)}`;
          },
        },
      },
    },
  };

  const pieOptions = {
    ...chartOptions,
    plugins: {
      ...chartOptions.plugins,
      legend: {
        ...chartOptions.plugins.legend,
        position: 'right' as const,
      },
      tooltip: {
        ...chartOptions.plugins.tooltip,
        callbacks: {
          label: (context: any) => {
            const label = context.label || '';
            const value = context.parsed;
            const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0);
            const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : 0;
            return `${label}: ${formatCurrency(value)} (${percentage}%)`;
          },
        },
      },
    },
  };

  const lineOptions = {
    ...chartOptions,
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: '#64748b' },
      },
      y: {
        grid: { color: '#e2e8f0' },
        ticks: {
          color: '#64748b',
          callback: (value: any) => `$${value}`,
        },
      },
    },
    plugins: {
      ...chartOptions.plugins,
      tooltip: {
        ...chartOptions.plugins.tooltip,
        mode: 'index' as const,
        intersect: false,
      },
    },
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        {/* Stats skeleton */}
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
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Financial Reports</h2>
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-slate-400" />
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
      </div>

      {/* Statistics Cards */}
      {statistics && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Highest Expense */}
          <div className="p-5 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
            <div className="flex items-center gap-3 mb-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-red-50 dark:bg-red-900/20">
                <TrendingDown className="w-5 h-5 text-red-600 dark:text-red-400" />
              </div>
              <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Highest Expense</span>
            </div>
            {statistics.highestExpense ? (
              <div>
                <p className="text-xl font-bold text-slate-900 dark:text-white">
                  {formatCurrency(statistics.highestExpense.amount)}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {statistics.highestExpense.title} · {formatDate(statistics.highestExpense.date)}
                </p>
              </div>
            ) : (
              <p className="text-sm text-slate-400 dark:text-slate-500">No expense data</p>
            )}
          </div>

          {/* Highest Income */}
          <div className="p-5 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
            <div className="flex items-center gap-3 mb-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-emerald-50 dark:bg-emerald-900/20">
                <TrendingUp className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              </div>
              <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Highest Income</span>
            </div>
            {statistics.highestIncome ? (
              <div>
                <p className="text-xl font-bold text-slate-900 dark:text-white">
                  {formatCurrency(statistics.highestIncome.amount)}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {statistics.highestIncome.title} · {formatDate(statistics.highestIncome.date)}
                </p>
              </div>
            ) : (
              <p className="text-sm text-slate-400 dark:text-slate-500">No income data</p>
            )}
          </div>

          {/* Average Monthly Spending */}
          <div className="p-5 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
            <div className="flex items-center gap-3 mb-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-amber-50 dark:bg-amber-900/20">
                <BarChart3 className="w-5 h-5 text-amber-600 dark:text-amber-400" />
              </div>
              <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Avg. Monthly Spending</span>
            </div>
            <p className="text-xl font-bold text-slate-900 dark:text-white">
              {formatCurrency(statistics.averageMonthlySpending)}
            </p>
          </div>

          {/* Average Monthly Income */}
          <div className="p-5 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
            <div className="flex items-center gap-3 mb-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-blue-50 dark:bg-blue-900/20">
                <TrendingUp className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Avg. Monthly Income</span>
            </div>
            <p className="text-xl font-bold text-slate-900 dark:text-white">
              {formatCurrency(statistics.averageMonthlyIncome)}
            </p>
          </div>
        </div>
      )}

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Spending by Category (Pie) */}
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-5 shadow-sm">
          <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-4">
            Spending by Category
          </h3>
          {categoryData && categoryData.categories.length > 0 ? (
            <div className="h-72">
              <Pie data={categoryChartData} options={pieOptions} />
            </div>
          ) : (
            <div className="h-72 flex items-center justify-center">
              <p className="text-sm text-slate-400 dark:text-slate-500">No expense data for this period</p>
            </div>
          )}
        </div>

        {/* Monthly Income vs Expenses (Bar) */}
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-5 shadow-sm">
          <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-4">
            Monthly Comparison
          </h3>
          <div className="h-72">
            <Bar data={monthlyChartData} options={chartOptions} />
          </div>
        </div>
      </div>

      {/* Expense Trend (Line) */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-5 shadow-sm">
        <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-4">
          Income & Expense Trend
        </h3>
        <div className="h-72">
          <Line data={trendData} options={lineOptions} />
        </div>
      </div>

      {/* Category Breakdown Table */}
      {categoryData && categoryData.categories.length > 0 && (
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-200 dark:border-slate-700">
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
              Category Details
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-700">
                  <th className="px-4 py-3 text-left font-medium text-slate-500 dark:text-slate-400">Category</th>
                  <th className="px-4 py-3 text-right font-medium text-slate-500 dark:text-slate-400">Amount</th>
                  <th className="px-4 py-3 text-right font-medium text-slate-500 dark:text-slate-400">Percentage</th>
                  <th className="px-4 py-3 text-right font-medium text-slate-500 dark:text-slate-400">Progress</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                {categoryData.categories.map((cat) => (
                  <tr key={cat.name} className="hover:bg-slate-50 dark:hover:bg-slate-700/50">
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">{cat.name}</td>
                    <td className="px-4 py-3 text-right text-slate-600 dark:text-slate-300">
                      {formatCurrency(cat.amount)}
                    </td>
                    <td className="px-4 py-3 text-right text-slate-600 dark:text-slate-300">
                      {cat.percentage}%
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end">
                        <div className="w-24 h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-blue-500 rounded-full transition-all"
                            style={{ width: `${Math.min(parseFloat(cat.percentage || '0'), 100)}%` }}
                          />
                        </div>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
