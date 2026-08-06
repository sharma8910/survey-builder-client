'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { registerUser, verifyRegistration } from '../../services/authService';

export default function RegisterPage() {
  const router = useRouter();
  
  // Step 1: Info Entry, Step 2: OTP Verification
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!name || !email || !password) {
      setError('Please fill in all fields.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    setLoading(true);
    try {
      const data = await registerUser({ name, email, password });
      if (data.success) {
        setSuccessMsg(data.message || 'OTP verification code has been sent to your email.');
        setStep(2);
      } else {
        setError(data.message || 'Registration failed. Please try again.');
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Failed to connect to the server. Make sure the backend is running.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleVerifySubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!otp || otp.length !== 6) {
      setError('Please enter a valid 6-digit OTP code.');
      return;
    }

    setLoading(true);
    try {
      const data = await verifyRegistration({ email, otp });
      if (data.success && data.token) {
        localStorage.setItem('token', data.token);
        router.push('/dashboard');
      } else {
        setError(data.message || 'OTP verification failed. Please try again.');
      }
    } catch (err) {
      setError(
        err.response?.data?.message || 'Verification failed. Please check the code and try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-radial from-alabaster via-white to-gold-100/30 dark:from-charcoal dark:to-obsidian px-4 py-12 text-foreground sm:px-6 transition-colors duration-300">
      
      {/* Background glow effects */}
      <div className="absolute top-1/4 left-1/4 h-[350px] w-[350px] rounded-full bg-gold-400/8 dark:bg-gold-500/4 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 h-[350px] w-[350px] rounded-full bg-gold-600/8 dark:bg-gold-600/4 blur-[100px] pointer-events-none" />

      <div className="w-full max-w-md rounded-3xl border border-luxury-border bg-luxury-card p-6 sm:p-8 shadow-2xl backdrop-blur-md transition-all duration-350 hover:border-luxury-border-hover z-10 animate-fade-in">
        
        {/* Title / Logo Header */}
        <div className="mb-6 text-center">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gold-gradient text-white shadow-lg shadow-gold-500/20 border border-gold-400/25">
            <svg
              className="h-6 w-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2.5"
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2"
              />
            </svg>
          </div>
          <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-foreground">
            {step === 1 ? 'Create an account' : 'Verify Email'}
          </h2>
          <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
            {step === 1 
              ? 'Get started by creating your survey dashboard' 
              : 'Enter verification OTP sent to your mailbox'}
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-5 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-500 dark:text-red-400">
            <div className="flex items-start">
              <svg
                className="mr-2.5 h-5 w-5 shrink-0 text-red-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
              <span>{error}</span>
            </div>
          </div>
        )}

        {/* Success Alert */}
        {successMsg && (
          <div className="mb-5 rounded-xl border border-gold-500/20 bg-gold-500/10 p-4 text-sm text-gold-700 dark:text-gold-400">
            <div className="flex items-start">
              <svg
                className="mr-2.5 h-5 w-5 shrink-0 text-gold-550 dark:text-gold-455"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <span>{successMsg}</span>
            </div>
          </div>
        )}

        {/* Step 1: Registration Form */}
        {step === 1 && (
          <form onSubmit={handleRegisterSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="name"
                className="block text-sm font-semibold text-slate-700 dark:text-slate-300"
              >
                Full Name
              </label>
              <input
                id="name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="John Doe"
                className="mt-1.5 w-full rounded-xl border border-slate-300 dark:border-slate-800 bg-white/50 dark:bg-charcoal/50 px-4 py-2.5 text-sm text-foreground placeholder-slate-400 dark:placeholder-slate-500 transition focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-500/15"
              />
            </div>

            <div>
              <label
                htmlFor="email"
                className="block text-sm font-semibold text-slate-700 dark:text-slate-300"
              >
                Email Address
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1.5 w-full rounded-xl border border-slate-300 dark:border-slate-800 bg-white/50 dark:bg-charcoal/50 px-4 py-2.5 text-sm text-foreground placeholder-slate-400 dark:placeholder-slate-500 transition focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-500/15"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-sm font-semibold text-slate-700 dark:text-slate-300"
              >
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="•••••••• (min 6 characters)"
                className="mt-1.5 w-full rounded-xl border border-slate-300 dark:border-slate-800 bg-white/50 dark:bg-charcoal/50 px-4 py-2.5 text-sm text-foreground placeholder-slate-400 dark:placeholder-slate-500 transition focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-500/15"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center rounded-xl bg-gold-gradient py-3 text-sm font-bold text-white shadow-lg shadow-gold-500/20 transition-all hover:scale-[1.01] hover:shadow-gold-500/40 focus:outline-none active:scale-[0.99] disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
            >
              {loading ? 'Sending code...' : 'Register & Verify Email'}
            </button>
          </form>
        )}

        {/* Step 2: OTP Verification Form */}
        {step === 2 && (
          <form onSubmit={handleVerifySubmit} className="space-y-5">
            <div>
              <label
                htmlFor="otp"
                className="block text-sm font-semibold text-slate-700 dark:text-slate-300 text-center mb-1"
              >
                6-Digit Verification Code
              </label>
              <input
                id="otp"
                type="text"
                required
                maxLength="6"
                placeholder="000000"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))} // Numeric only
                className="mt-2 w-full text-center tracking-widest text-lg font-bold rounded-xl border border-slate-300 dark:border-slate-800 bg-white/50 dark:bg-charcoal/50 px-4 py-3 text-foreground placeholder-slate-400 dark:placeholder-slate-655 focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-500/15"
              />
              <p className="mt-2 text-xs text-slate-500 text-center">
                OTP sent to <strong className="text-slate-750 dark:text-slate-350">{email}</strong>. Valid for 5 minutes.
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center rounded-xl bg-gold-gradient py-3 text-sm font-bold text-white shadow-lg shadow-gold-500/20 hover:shadow-gold-500/40 transition-all focus:outline-none disabled:opacity-50 cursor-pointer"
              >
                {loading ? 'Verifying OTP...' : 'Complete Sign Up'}
              </button>
              
              <button
                type="button"
                onClick={() => {
                  setStep(1);
                  setError('');
                  setSuccessMsg('');
                }}
                className="w-full text-center py-2 text-xs text-slate-555 dark:text-slate-400 hover:text-foreground transition-colors cursor-pointer"
              >
                Change registration details
              </button>
            </div>
          </form>
        )}

        {/* Footer */}
        {step === 1 && (
          <div className="mt-6 text-center text-sm">
            <p className="text-slate-500">
              Already have an account?{' '}
              <Link
                href="/login"
                className="font-medium text-gold-600 dark:text-gold-450 hover:underline"
              >
                Sign in instead
              </Link>
            </p>
          </div>
        )}

      </div>
    </div>
  );
}
