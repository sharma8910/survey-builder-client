'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { getMe } from '../../services/authService';
import { getMySurveys, deleteSurvey } from '../../services/surveyService';

export default function DashboardPage() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [surveys, setSurveys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [animateCards, setAnimateCards] = useState(false);

  useEffect(() => {
    // Guard: no token at all means don't even bother calling the API
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }

    const loadDashboard = async () => {
      try {
        const [meRes, surveysRes] = await Promise.all([
          getMe(),
          getMySurveys(),
        ]);
        setUser(meRes.user);
        setSurveys(surveysRes.surveys);
        // Trigger card animations after load
        setTimeout(() => setAnimateCards(true), 100);
      } catch (err) {
        setError('Failed to load dashboard. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    router.push('/login');
  };

  const handleDelete = async (e, surveyId) => {
    e.preventDefault(); // Prevents link navigation
    e.stopPropagation(); // Prevents event bubbling

    if (!confirm('Are you sure you want to delete this survey?')) {
      return;
    }

    try {
      const res = await deleteSurvey(surveyId);
      if (res.success) {
        setSurveys(surveys.filter((s) => s._id !== surveyId));
      } else {
        alert(res.message || 'Failed to delete survey.');
      }
    } catch (err) {
      alert(
        err.response?.data?.message || 'Error occurred while deleting the survey.'
      );
    }
  };

  
  const totalSurveys = surveys.length;
  const totalQuestions = surveys.reduce((acc, curr) => acc + (curr.questions?.length || 0), 0);

  if (loading) {
    return (
      <div className="relative flex min-h-screen items-center justify-center bg-radial from-alabaster via-white to-gold-100/30 dark:from-charcoal dark:to-obsidian text-foreground overflow-hidden">
        {/* Glow Effects */}
        <div className="absolute top-1/4 left-1/4 h-[300px] w-[300px] rounded-full bg-gold-500/10 blur-[80px]" />
        <div className="absolute bottom-1/4 right-1/4 h-[300px] w-[300px] rounded-full bg-gold-600/10 blur-[80px]" />
        
        <div className="text-center z-10">
          <div className="relative flex items-center justify-center mb-4">
            <div className="h-12 w-12 rounded-full border-4 border-t-gold-500 border-r-transparent border-b-transparent border-l-transparent animate-spin" />
            <div className="absolute h-8 w-8 rounded-full border-4 border-b-gold-300 border-t-transparent border-r-transparent border-l-transparent animate-spin-reverse" />
          </div>
          <p className="text-slate-550 dark:text-slate-400 font-medium tracking-wide animate-pulse">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-radial from-alabaster via-white to-gold-100/30 dark:from-charcoal dark:to-obsidian text-foreground px-6">
        <div className="text-center p-8 backdrop-blur-md bg-luxury-card border border-red-500/20 rounded-2xl max-w-md shadow-2xl">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-red-500/10 text-red-500 mb-4 border border-red-500/25">
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <p className="text-red-500 dark:text-red-400 font-semibold">{error}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="mt-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-charcoal/60 px-5 py-2.5 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition cursor-pointer"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-radial from-alabaster via-white to-gold-100/30 dark:from-charcoal dark:to-obsidian text-foreground px-6 py-12 overflow-hidden transition-colors duration-300">
      {/* Dynamic Glow background elements */}
      <div className="absolute top-[-10%] left-[-10%] h-[500px] w-[500px] rounded-full bg-gold-400/8 dark:bg-gold-500/4 blur-[120px] pointer-events-none animate-pulse-slow" />
      <div className="absolute bottom-[-10%] right-[-10%] h-[500px] w-[500px] rounded-full bg-gold-600/8 dark:bg-gold-650/4 blur-[120px] pointer-events-none animate-pulse-slow" />
      <div className="absolute top-[40%] left-[50%] -translate-x-1/2 -translate-y-1/2 h-[600px] w-[600px] rounded-full bg-gold-500/4 dark:bg-gold-500/2 blur-[150px] pointer-events-none" />

      <div className="relative mx-auto max-w-5xl z-10 animate-fade-in">
        
        {/* Welcome Header Area */}
        <div className="mb-10 backdrop-blur-md bg-luxury-card border border-luxury-border rounded-3xl p-6 sm:p-8 shadow-2xl flex flex-col md:flex-row md:items-center md:justify-between gap-6 transition-all duration-500 hover:border-luxury-border-hover">
          <div className="flex items-center gap-4.5">
            <div className="relative h-14 w-14 rounded-2xl bg-gold-gradient flex items-center justify-center text-white text-xl font-bold shadow-lg shadow-gold-500/20 border border-gold-400/20">
              {user?.name ? user.name[0].toUpperCase() : 'U'}
              <div className="absolute -bottom-1 -right-1 h-3.5 w-3.5 rounded-full border-2 border-white dark:border-obsidian bg-green-500" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
                Hey, {user?.name || 'there'}! <span className="animate-wiggle">👋</span>
              </h1>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Manage your active forms, view replies and track analytics.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/survey/create"
              className="group relative flex items-center gap-1.5 rounded-xl bg-gold-gradient px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-gold-500/25 border border-gold-400/20 transition-all hover:scale-[1.03] hover:shadow-gold-500/40 focus:outline-none focus:ring-2 focus:ring-gold-500/20 cursor-pointer"
            >
              <svg className="h-4.5 w-4.5 transition-transform group-hover:rotate-90 duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" />
              </svg>
              Create Survey
            </Link>
            <button
              onClick={handleLogout}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-charcoal/60 px-5 py-3 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-foreground transition-colors duration-200 cursor-pointer"
            >
              Logout
            </button>
          </div>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-10">
          <div className="backdrop-blur-md bg-luxury-card border border-luxury-border rounded-2xl p-5 flex items-center gap-4 transition-all duration-300 hover:bg-luxury-card/50 hover:border-luxury-border-hover shadow-md">
            <div className="h-10 w-10 rounded-xl bg-gold-500/10 text-gold-600 dark:text-gold-400 flex items-center justify-center">
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2" />
              </svg>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold">Total Surveys</p>
              <h3 className="text-xl font-bold text-foreground mt-0.5">{totalSurveys}</h3>
            </div>
          </div>

          <div className="backdrop-blur-md bg-luxury-card border border-luxury-border rounded-2xl p-5 flex items-center gap-4 transition-all duration-300 hover:bg-luxury-card/50 hover:border-luxury-border-hover shadow-md">
            <div className="h-10 w-10 rounded-xl bg-gold-500/10 text-gold-600 dark:text-gold-400 flex items-center justify-center">
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold">Questions Created</p>
              <h3 className="text-xl font-bold text-foreground mt-0.5">{totalQuestions}</h3>
            </div>
          </div>

          <div className="backdrop-blur-md bg-luxury-card border border-luxury-border rounded-2xl p-5 flex items-center gap-4 transition-all duration-300 hover:bg-luxury-card/50 hover:border-luxury-border-hover shadow-md">
            <div className="h-10 w-10 rounded-xl bg-gold-500/10 text-gold-600 dark:text-gold-400 flex items-center justify-center">
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold">Status</p>
              <h3 className="text-xl font-bold text-foreground mt-0.5">Active</h3>
            </div>
          </div>
        </div>

        {/* Survey list */}
        <h2 className="text-lg font-bold text-foreground tracking-wide mb-6 flex items-center gap-2">
          Your Surveys
          <span className="h-2 w-2 rounded-full bg-gold-500 animate-pulse" />
        </h2>

        {surveys.length === 0 ? (
          <div className="relative overflow-hidden rounded-3xl border border-dashed border-luxury-border bg-luxury-card/35 p-12 text-center backdrop-blur-xs shadow-md">
            <div className="absolute inset-0 bg-radial from-gold-500/5 via-transparent to-transparent pointer-events-none" />
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white dark:bg-charcoal text-slate-500 dark:text-slate-400 border border-luxury-border mb-5 animate-pulse">
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 13h6m-3-3v6m-9 1V4a2 2 0 012-2h6l2 2h6a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
              </svg>
            </div>
            <p className="text-foreground font-semibold text-lg">No surveys created yet</p>
            <p className="mt-1.5 text-sm text-slate-500 max-w-sm mx-auto">Create your first custom question form and start gathering answers.</p>
            <Link
              href="/survey/create"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white dark:bg-charcoal px-5 py-2.5 text-sm font-semibold text-gold-650 dark:text-gold-400 border border-luxury-border hover:bg-slate-55 dark:hover:bg-slate-800 hover:border-gold-500 transition duration-200 cursor-pointer"
            >
              Create your first survey →
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2">
            {surveys.map((survey, index) => (
              <Link
                key={survey._id}
                href={`/survey/${survey._id}`}
                style={{
                  animationDelay: `${index * 80}ms`,
                  opacity: animateCards ? 1 : 0,
                  transform: animateCards ? 'translateY(0)' : 'translateY(15px)',
                }}
                className="relative group rounded-2xl border border-luxury-border bg-luxury-card p-6 shadow-md transition-all duration-350 hover:bg-luxury-card/90 hover:border-gold-500/45 hover:-translate-y-1 flex flex-col justify-between min-h-[180px] overflow-hidden"
              >
                {/* Visual hover border glow accent */}
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-gold-gradient opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                <div>
                  <div className="flex items-start justify-between pr-8">
                    <h3 className="font-bold text-lg text-foreground group-hover:text-gold-600 dark:group-hover:text-gold-400 transition-colors line-clamp-1">
                      {survey.title}
                    </h3>
                  </div>
                  {survey.description ? (
                    <p className="mt-2 line-clamp-2 text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                      {survey.description}
                    </p>
                  ) : (
                    <p className="mt-2 text-sm italic text-slate-450 dark:text-slate-600">
                      No description provided.
                    </p>
                  )}
                </div>

                {/* Card footer details */}
                <div className="mt-6 flex items-center justify-between border-t border-slate-200 dark:border-slate-800/60 pt-4 text-xs text-slate-500">
                  <div className="flex items-center gap-1.5">
                    <svg className="h-4 w-4 text-gold-500/80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907" />
                    </svg>
                    <span>{survey.questions?.length || 0} questions</span>
                  </div>
                  
                  <div className="flex items-center gap-1.5">
                    <svg className="h-4 w-4 text-gold-500/80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span>{new Date(survey.createdAt).toLocaleDateString(undefined, {month: 'short', day: 'numeric'})}</span>
                  </div>
                </div>

                {/* Floating Delete Button */}
                <button
                  onClick={(e) => handleDelete(e, survey._id)}
                  title="Delete Survey"
                  className="absolute top-5 right-5 text-slate-400 hover:text-red-500 hover:bg-red-500/10 p-2 rounded-xl transition-all duration-200 opacity-65 hover:opacity-100 border border-transparent hover:border-red-500/25 cursor-pointer"
                >
                  <svg className="h-4.5 w-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Global CSS animations injected locally */}
      <style jsx global>{`
        @keyframes wiggle {
          0%, 100% { transform: rotate(0deg); }
          50% { transform: rotate(15deg); }
        }
        .animate-wiggle {
          display: inline-block;
          animation: wiggle 1.5s ease-in-out infinite;
        }
        @keyframes spin-reverse {
          from { transform: rotate(360deg); }
          to { transform: rotate(0deg); }
        }
        .animate-spin-reverse {
          animation: spin-reverse 1.2s linear infinite;
        }
        .animate-pulse-slow {
          animation: pulse 8s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }
        @keyframes pulse {
          0%, 100% { opacity: 0.15; }
          50% { opacity: 0.25; }
        }
      `}</style>
    </div>
  );
}
