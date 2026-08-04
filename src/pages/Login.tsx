import { SignIn, SignUpButton } from '@clerk/react';
import { Wallet, ShieldCheck, ReceiptText } from 'lucide-react';

export default function Login() {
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
              Keep the accounting simple and the records exact.
            </h1>
            <p className="mt-4 text-sm leading-6 text-slate-600 dark:text-slate-400 max-w-lg">
              Sign in to manage transactions, review summaries, and keep your monthly cash flow organized.
            </p>

            <div className="mt-8 space-y-4 text-sm text-slate-600 dark:text-slate-400">
              <div className="flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 mt-0.5 text-slate-800 dark:text-slate-200" />
                <p>Secure sign-in managed by Clerk.</p>
              </div>
              <div className="flex items-start gap-3">
                <ReceiptText className="w-5 h-5 mt-0.5 text-slate-800 dark:text-slate-200" />
                <p>Access your saved expenses, categories, and reports after authentication.</p>
              </div>
            </div>

            <div className="mt-8 text-sm text-slate-600 dark:text-slate-400">
              New here?{' '}
              <SignUpButton mode="modal">
                <button className="font-medium text-slate-900 dark:text-slate-100 hover:underline">
                  Create an account
                </button>
              </SignUpButton>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 shadow-sm flex items-center justify-center">
            <div className="w-full max-w-md">
              <SignIn routing="path" path="/login" signUpUrl="/register" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
