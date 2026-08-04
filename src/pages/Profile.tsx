import { useUser, UserButton } from '@clerk/react';
import { User, Mail, Calendar, ShieldCheck } from 'lucide-react';

export default function Profile() {
  const { user, isLoaded } = useUser();

  const formatDate = (dateValue: string | Date) => {
    return new Date(dateValue).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  };

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-slate-300 border-t-slate-800 dark:border-slate-700 dark:border-t-slate-200 rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-slate-900 text-white text-3xl font-semibold shadow-sm mb-4 dark:bg-slate-100 dark:text-slate-900">
          {user.firstName?.charAt(0)?.toUpperCase() || user.primaryEmailAddress?.emailAddress?.charAt(0).toUpperCase() || 'U'}
        </div>
        <h2 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
          {user.fullName || user.firstName || 'Account'}
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          {user.primaryEmailAddress?.emailAddress}
        </p>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="p-5 border-b border-slate-200 dark:border-slate-700">
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">Profile Information</h3>
        </div>
        <div className="p-5 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">
                Full Name
              </label>
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-slate-400" />
                <span className="text-sm text-slate-900 dark:text-white">{user.fullName || 'Not set'}</span>
              </div>
            </div>
            <UserButton />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">
              Email Address
            </label>
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-slate-400" />
              <span className="text-sm text-slate-900 dark:text-white">
                {user.primaryEmailAddress?.emailAddress}
              </span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">
              Member Since
            </label>
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-slate-400" />
              <span className="text-sm text-slate-900 dark:text-white">
                {user.createdAt ? formatDate(user.createdAt) : 'Recently'}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="p-5 border-b border-slate-200 dark:border-slate-700">
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">Security</h3>
        </div>
        <div className="p-5">
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 mt-0.5 text-slate-500" />
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-6">
              Clerk manages sign-in, sign-up, password changes, and profile updates. Use the user button to open account settings.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
