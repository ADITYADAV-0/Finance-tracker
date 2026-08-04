import { Link } from 'react-router';
import { Home, AlertTriangle } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center">
      <div className="text-center">
        {/* Icon */}
        <div className="flex items-center justify-center mb-6">
          <div className="flex items-center justify-center w-20 h-20 rounded-full bg-amber-50 dark:bg-amber-900/20">
            <AlertTriangle className="w-10 h-10 text-amber-500 dark:text-amber-400" />
          </div>
        </div>

        {/* Status Code */}
        <h1 className="text-6xl font-bold text-slate-900 dark:text-white mb-2">404</h1>

        {/* Message */}
        <h2 className="text-xl font-semibold text-slate-700 dark:text-slate-300 mb-2">
          Page not found
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto mb-8">
          The page you're looking for doesn't exist or has been moved.
        </p>

        {/* Back to Dashboard */}
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-700 rounded-lg transition-colors"
        >
          <Home className="w-4 h-4" />
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
}
