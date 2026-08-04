import { SignUp, SignInButton } from '@clerk/react';
import { Wallet, ChartColumnIncreasing, ShieldCheck } from 'lucide-react';

export default function Register() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-stone-50 dark:bg-slate-950">
      <div className="w-full max-w-6xl mx-auto px-4 py-8 lg:py-12">
        <div className="grid lg:grid-cols-[1.1fr_0.9fr] gap-8 items-stretch">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 lg:p-10 shadow-sm">
            <div className="flex items-center gap-3 mb-8">
              <div className="flex items-center justify-center w-12 h-12 rounded-md bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 shadow-sm">
                <Wallet className="w-6 h-6" />
              </div>
              <span className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
                Finance Tracker
              </span>
            </div>

            <h1 className="text-4xl font-semibold tracking-tight text-slate-900 dark:text-white max-w-md">
              Build a clean ledger for income, spending, and savings.
            </h1>
            <p className="mt-4 text-sm leading-6 text-slate-600 dark:text-slate-400 max-w-lg">
              Create your Clerk account and start tracking transactions with a proper dashboard, reports, and category breakdowns.
            </p>

            <div className="mt-8 space-y-4 text-sm text-slate-600 dark:text-slate-400">
              <div className="flex items-start gap-3">
                <ChartColumnIncreasing className="w-5 h-5 mt-0.5 text-slate-800 dark:text-slate-200" />
                <p>Track trends with the monthly income versus expense graph.</p>
              </div>
              <div className="flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 mt-0.5 text-slate-800 dark:text-slate-200" />
                <p>Your account and session are managed by Clerk.</p>
              </div>
            </div>

            <div className="mt-8 text-sm text-slate-600 dark:text-slate-400">
              Already have an account?{' '}
              <SignInButton mode="modal">
                <button className="font-medium text-slate-900 dark:text-slate-100 hover:underline">
                  Sign in
                </button>
              </SignInButton>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 shadow-sm flex items-center justify-center">
            <div className="w-full max-w-md">
              <SignUp routing="path" path="/register" signInUrl="/login" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
