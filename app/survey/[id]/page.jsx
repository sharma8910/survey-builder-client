'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { getSurveyById, deleteSurvey } from '../../../services/surveyService';

export default function SurveyDetailPage() {
  const router = useRouter();
  const params = useParams();
  const { id } = params;

  const [survey, setSurvey] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedEmbed, setCopiedEmbed] = useState(false);
  const [showEmbedCode, setShowEmbedCode] = useState(false);

  const handleCopyLink = () => {
    const shareUrl = `${window.location.origin}/p/${id}`;
    navigator.clipboard.writeText(shareUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleCopyEmbed = () => {
    const embedCode = `<iframe src="${window.location.origin}/p/${id}" width="100%" height="600px" frameborder="0"></iframe>`;
    navigator.clipboard.writeText(embedCode);
    setCopiedEmbed(true);
    setTimeout(() => setCopiedEmbed(false), 2000);
  };

  const handleNativeShare = async () => {
    const shareUrl = `${window.location.origin}/p/${id}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: survey.title,
          text: `Take this survey: ${survey.title}`,
          url: shareUrl,
        });
      } catch (err) {
        console.error('Sharing failed:', err);
      }
    } else {
      handleCopyLink();
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this survey?')) {
      return;
    }

    try {
      const response = await deleteSurvey(id);
      if (response.success) {
        router.push('/dashboard');
      } else {
        setError(response.message || 'Failed to delete survey.');
      }
    } catch (err) {
      setError(
        err.response?.data?.message || 'Error occurred while deleting the survey.'
      );
    }
  };

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }

    const loadSurvey = async () => {
      try {
        const response = await getSurveyById(id);
        if (response.success && response.survey) {
          setSurvey(response.survey);
        } else {
          setError(response.message || 'Survey not found.');
        }
      } catch (err) {
        setError(
          err.response?.data?.message || 'Failed to retrieve survey details.'
        );
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      loadSurvey();
    }
  }, [id, router]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-radial from-alabaster via-white to-gold-100/30 dark:from-charcoal dark:to-obsidian text-foreground transition-colors duration-300">
        <div className="text-center">
          <svg className="mx-auto h-8 w-8 animate-spin text-gold-500" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <p className="mt-4 text-sm text-slate-500 dark:text-zinc-400 font-medium">Loading survey details...</p>
        </div>
      </div>
    );
  }

  if (error || !survey) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-radial from-alabaster via-white to-gold-100/30 dark:from-charcoal dark:to-obsidian text-foreground px-4">
        <div className="w-full max-w-md rounded-2xl border border-red-500/20 bg-luxury-card p-6 text-center shadow-2xl backdrop-blur-md">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-650 dark:bg-red-950/30 dark:text-red-400">
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h2 className="mt-4 text-lg font-bold text-foreground">Error Loading Survey</h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-zinc-400">{error || 'An unexpected error occurred.'}</p>
          <Link
            href="/dashboard"
            className="mt-6 inline-flex w-full items-center justify-center rounded-xl bg-gold-gradient py-2.5 text-sm font-bold text-white shadow-md hover:bg-gold-gradient-hover"
          >
            Return to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-radial from-alabaster via-white to-gold-100/30 dark:from-charcoal dark:to-obsidian text-foreground px-4 py-10 sm:px-6 transition-colors duration-300">
      <div className="mx-auto max-w-3xl animate-fade-in">
        
        {/* Navigation & Actions */}
        <div className="mb-8 flex items-center justify-between">
          <Link
            href="/dashboard"
            className="flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-foreground dark:text-zinc-400 dark:hover:text-gold-400 transition-colors"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Dashboard
          </Link>
          
          <div className="flex items-center gap-3">
            <button
              onClick={handleDelete}
              className="rounded-lg border border-red-250/20 bg-white/60 dark:bg-charcoal/60 px-3 py-1.5 text-xs font-semibold text-red-500 hover:bg-red-500/10 hover:text-red-650 transition dark:border-red-950/30 dark:bg-zinc-900 dark:text-red-400 dark:hover:bg-red-950/20 cursor-pointer"
            >
              Delete Survey
            </button>
            <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium border ${survey.isPublished ? 'bg-gold-100/40 text-gold-700 dark:bg-gold-950/35 dark:text-gold-300 border-gold-500/20' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-350 border-slate-200 dark:border-slate-700'}`}>
              {survey.isPublished ? 'Published' : 'Draft'}
            </span>
          </div>
        </div>

        {/* Survey Info Card */}
        <div className="rounded-2xl border border-luxury-border bg-luxury-card p-6 shadow-md backdrop-blur-md transition-colors hover:border-luxury-border-hover">
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            {survey.title}
          </h1>
          {survey.description ? (
            <p className="mt-3 text-sm leading-relaxed text-slate-500 dark:text-zinc-400">
              {survey.description}
            </p>
          ) : (
            <p className="mt-3 text-sm italic text-slate-400 dark:text-zinc-500">
              No description provided.
            </p>
          )}
          <div className="mt-4 flex items-center gap-4 border-t border-slate-200 dark:border-slate-850 pt-4 text-xs text-slate-400 dark:text-zinc-500">
            <span>Created: {new Date(survey.createdAt).toLocaleDateString()}</span>
            <span>•</span>
            <span>{survey.questions?.length || 0} Questions</span>
          </div>
        </div>

        {/* Share Survey Card */}
        <div className="mt-6 rounded-2xl border border-luxury-border bg-luxury-card p-6 shadow-md backdrop-blur-md transition-colors hover:border-luxury-border-hover">
          <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
            <svg className="h-5 w-5 text-gold-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M8.684 10.742l-2.084 1.157m0 0a3 3 0 102.267 4.348l2.084-1.157m-2.267-3.191a3 3 0 114.534-2.528l2.084 1.157m-2.084-1.157a3 3 0 102.267 3.192l2.084-1.157m0 0a3 3 0 11-4.534-2.528" />
            </svg>
            Share Survey
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Distribute this survey link to collect public answers. Anyone with this link can submit responses.
          </p>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="flex-1 rounded-xl border border-luxury-border bg-white/40 dark:bg-charcoal/40 px-3.5 py-2.5 text-sm font-medium select-all text-foreground break-all">
              {typeof window !== 'undefined' ? `${window.location.origin}/p/${id}` : ''}
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                onClick={handleCopyLink}
                className="flex items-center gap-1.5 rounded-xl bg-gold-gradient px-4.5 py-2.5 text-xs font-bold text-white shadow-md hover:bg-gold-gradient-hover hover:shadow-gold-500/30 border border-gold-400/20 transition cursor-pointer"
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                </svg>
                {copiedLink ? 'Copied!' : 'Copy Link'}
              </button>

              {typeof window !== 'undefined' && navigator.share && (
                <button
                  onClick={handleNativeShare}
                  className="flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-charcoal/60 px-4.5 py-2.5 text-xs font-semibold text-slate-700 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                >
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M8.684 10.742l-2.084 1.157m0 0a3 3 0 102.267 4.348l2.084-1.157m-2.267-3.191a3 3 0 114.534-2.528l2.084 1.157m-2.084-1.157a3 3 0 102.267 3.192l2.084-1.157m0 0a3 3 0 11-4.534-2.528" />
                  </svg>
                  Share
                </button>
              )}
            </div>
          </div>

          {/* Social Quick-share Row */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mr-1">Quick Share:</span>
            
            {/* WhatsApp */}
            <a
              href={`https://api.whatsapp.com/send?text=${encodeURIComponent(`Please participate in this survey: ${typeof window !== 'undefined' ? `${window.location.origin}/p/${id}` : ''}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20 transition"
            >
              WhatsApp
            </a>

            {/* Twitter/X */}
            <a
              href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(`Please fill out my survey: `)}&url=${encodeURIComponent(typeof window !== 'undefined' ? `${window.location.origin}/p/${id}` : '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-200/50 dark:bg-zinc-800/50 px-3 py-1.5 text-xs font-semibold text-slate-800 dark:text-zinc-200 hover:bg-slate-200/80 dark:hover:bg-zinc-750 transition"
            >
              X / Twitter
            </a>

            {/* Facebook */}
            <a
              href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(typeof window !== 'undefined' ? `${window.location.origin}/p/${id}` : '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-500/10 px-3 py-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:bg-blue-500/20 transition"
            >
              Facebook
            </a>
          </div>

          {/* Expandable Embed block */}
          <div className="mt-5 border-t border-slate-200 dark:border-slate-800 pt-4">
            <button
              onClick={() => setShowEmbedCode(!showEmbedCode)}
              className="flex items-center gap-1 text-xs font-bold text-gold-650 hover:text-gold-700 dark:text-gold-400 dark:hover:text-gold-300 transition cursor-pointer"
            >
              <span>{showEmbedCode ? 'Hide Embed Code' : 'Embed in your Website (IFrame)'}</span>
              <svg className={`h-4 w-4 transition-transform duration-200 ${showEmbedCode ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {showEmbedCode && (
              <div className="mt-3 space-y-2.5">
                <textarea
                  readOnly
                  rows="2"
                  value={`<iframe src="${typeof window !== 'undefined' ? `${window.location.origin}/p/${id}` : ''}" width="100%" height="600px" frameborder="0"></iframe>`}
                  className="w-full rounded-xl border border-luxury-border bg-white/40 dark:bg-charcoal/40 px-3 py-2 text-xs font-mono text-foreground select-all focus:outline-none"
                />
                <button
                  onClick={handleCopyEmbed}
                  className="flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-charcoal/60 px-3.5 py-1.5 text-xs font-bold text-slate-700 dark:text-zinc-300 hover:bg-slate-105 dark:hover:bg-slate-800 cursor-pointer shadow-sm"
                >
                  {copiedEmbed ? 'Copied Embed Code!' : 'Copy Embed Code'}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Survey Questions Preview */}
        <div className="mt-8 space-y-6">
          <h2 className="text-lg font-bold text-foreground">
            Questions Preview
          </h2>

          {survey.questions?.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-luxury-border bg-luxury-card p-8 text-center">
              <p className="text-sm text-slate-500 dark:text-zinc-400">This survey has no questions.</p>
            </div>
          ) : (
            survey.questions.map((q, idx) => (
              <div
                key={q._id || idx}
                className="rounded-2xl border border-luxury-border bg-luxury-card p-6 shadow-md backdrop-blur-md transition-colors hover:border-luxury-border-hover"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500">
                      Question {idx + 1} • {q.type === 'multiple-choice' ? 'Multiple Choice' : q.type === 'checkbox' ? 'Checkboxes' : q.type === 'rating' ? 'Rating' : 'Text'}
                    </span>
                    <h3 className="mt-1 text-base font-semibold text-foreground">
                      {q.questionText}
                      {q.required && <span className="ml-1 text-red-500">*</span>}
                    </h3>
                  </div>
                </div>

                {/* Form fields rendering based on question type */}
                <div className="mt-4">
                  {q.type === 'text' && (
                    <input
                      type="text"
                      disabled
                      placeholder="Respondent will type their answer here..."
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-105/50 dark:bg-charcoal/50 px-4 py-2.5 text-sm text-slate-400 placeholder-slate-450 focus:outline-none"
                    />
                  )}

                  {q.type === 'rating' && (
                    <div className="flex items-center gap-2">
                      {[1, 2, 3, 4, 5].map((num) => (
                        <div
                          key={num}
                          className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 dark:border-slate-800 bg-slate-105/50 dark:bg-charcoal/50 text-sm font-semibold text-slate-400"
                        >
                          {num}
                        </div>
                      ))}
                    </div>
                  )}

                  {['multiple-choice', 'checkbox'].includes(q.type) && (
                    <div className="space-y-2">
                      {q.options?.map((option, oIdx) => (
                        <div key={oIdx} className="flex items-center gap-3">
                          <div className={`h-4 w-4 border border-slate-300 dark:border-slate-700 bg-slate-105/50 dark:bg-charcoal/50 ${q.type === 'multiple-choice' ? 'rounded-full' : 'rounded-sm'}`} />
                          <span className="text-sm text-slate-700 dark:text-zinc-300">{option}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

      </div>
    </div>
  );
}
