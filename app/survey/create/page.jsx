'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createSurvey } from '../../../services/surveyService';

export default function CreateSurveyPage() {
  const router = useRouter();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [questions, setQuestions] = useState([
    {
      questionText: '',
      type: 'text',
      options: [''],
      required: false,
    },
  ]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Guard page for auth
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
    }
  }, [router]);

  const addQuestion = () => {
    setQuestions([
      ...questions,
      {
        questionText: '',
        type: 'text',
        options: [''],
        required: false,
      },
    ]);
  };

  const removeQuestion = (qIndex) => {
    if (questions.length === 1) {
      setError('A survey must have at least one question.');
      return;
    }
    setError('');
    const updated = questions.filter((_, idx) => idx !== qIndex);
    setQuestions(updated);
  };

  const handleQuestionChange = (qIndex, field, value) => {
    const updated = [...questions];
    updated[qIndex][field] = value;
    setQuestions(updated);
  };

  const addOption = (qIndex) => {
    const updated = [...questions];
    updated[qIndex].options.push('');
    setQuestions(updated);
  };

  const removeOption = (qIndex, oIndex) => {
    const updated = [...questions];
    if (updated[qIndex].options.length === 1) return;
    updated[qIndex].options = updated[qIndex].options.filter((_, idx) => idx !== oIndex);
    setQuestions(updated);
  };

  const handleOptionChange = (qIndex, oIndex, value) => {
    const updated = [...questions];
    updated[qIndex].options[oIndex] = value;
    setQuestions(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!title.trim()) {
      setError('Survey title is required.');
      return;
    }

    // Validate questions
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      if (!q.questionText.trim()) {
        setError(`Question #${i + 1} text cannot be empty.`);
        return;
      }
      if (['multiple-choice', 'checkbox'].includes(q.type)) {
        const activeOptions = q.options.filter((opt) => opt.trim() !== '');
        if (activeOptions.length < 2) {
          setError(`Question #${i + 1} (${q.type}) must have at least 2 non-empty options.`);
          return;
        }
      }
    }

    setLoading(true);
    try {
      // Clean options for questions that don't need them
      const cleanedQuestions = questions.map((q) => {
        const isChoice = ['multiple-choice', 'checkbox'].includes(q.type);
        return {
          questionText: q.questionText.trim(),
          type: q.type,
          required: q.required,
          options: isChoice ? q.options.filter((opt) => opt.trim() !== '') : [],
        };
      });

      const response = await createSurvey({
        title: title.trim(),
        description: description.trim(),
        questions: cleanedQuestions,
      });

      if (response.success) {
        router.push('/dashboard');
      } else {
        setError(response.message || 'Failed to create survey.');
      }
    } catch (err) {
      setError(
        err.response?.data?.message || 'Error occurred while creating the survey.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-radial from-alabaster via-white to-gold-100/30 dark:from-charcoal dark:to-obsidian text-foreground px-4 py-10 sm:px-6 transition-colors duration-300">
      <div className="mx-auto max-w-3xl animate-fade-in">
        
        {/* Navigation & Header */}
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
          <h1 className="text-xl font-bold text-foreground">
            New Survey
          </h1>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-950/20 dark:bg-red-950/25 dark:text-red-400">
            <p className="font-semibold">Unable to save survey:</p>
            <p className="mt-0.5">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Survey info card */}
          <div className="rounded-2xl border border-luxury-border bg-luxury-card p-6 shadow-md backdrop-blur-md transition-colors hover:border-luxury-border-hover">
            <h2 className="text-base font-bold text-foreground mb-4">
              Survey Details
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-zinc-300">
                  Survey Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Customer Feedback Survey"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-300 dark:border-slate-800 bg-white/70 dark:bg-charcoal/70 px-4 py-2.5 text-sm text-foreground placeholder-slate-400 dark:placeholder-zinc-500 transition focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-500/10"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-zinc-300">
                  Description (Optional)
                </label>
                <textarea
                  placeholder="Tell respondents what this survey is about..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows="3"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 dark:border-slate-800 bg-white/70 dark:bg-charcoal/70 px-4 py-2.5 text-sm text-foreground placeholder-slate-400 dark:placeholder-zinc-500 transition focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-500/10"
                />
              </div>
            </div>
          </div>

          {/* Questions list */}
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-foreground">
                Questions
              </h3>
              <button
                type="button"
                onClick={addQuestion}
                className="flex items-center gap-1.5 rounded-xl border border-luxury-border bg-luxury-card px-3.5 py-2 text-xs font-bold text-gold-650 dark:text-gold-400 shadow-sm hover:border-gold-500 cursor-pointer transition-all duration-200"
              >
                + Add Question
              </button>
            </div>

            {questions.map((q, qIndex) => (
              <div
                key={qIndex}
                className="relative rounded-2xl border border-luxury-border bg-luxury-card p-6 shadow-md backdrop-blur-md transition-colors hover:border-luxury-border-hover animate-fade-in"
              >
                {/* Delete button (top right) */}
                <button
                  type="button"
                  onClick={() => removeQuestion(qIndex)}
                  className="absolute top-4 right-4 text-slate-400 hover:text-red-500 dark:text-zinc-500 dark:hover:text-red-400 cursor-pointer"
                >
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                      Question #{qIndex + 1}
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="What is your question?"
                      value={q.questionText}
                      onChange={(e) => handleQuestionChange(qIndex, 'questionText', e.target.value)}
                      className="mt-2 w-full rounded-xl border border-slate-300 dark:border-slate-800 bg-white/70 dark:bg-charcoal/70 px-3.5 py-2 text-sm text-foreground placeholder-slate-400 focus:border-gold-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                      Response Type
                    </label>
                    <select
                      value={q.type}
                      onChange={(e) => handleQuestionChange(qIndex, 'type', e.target.value)}
                      className="mt-2 w-full rounded-xl border border-slate-300 dark:border-slate-800 bg-white/70 dark:bg-charcoal/70 px-3 py-2 text-sm text-foreground focus:border-gold-500 focus:outline-none"
                    >
                      <option value="text">Text Response</option>
                      <option value="multiple-choice">Multiple Choice</option>
                      <option value="checkbox">Checkboxes</option>
                      <option value="rating">Rating (1-5)</option>
                    </select>
                  </div>
                </div>

                {/* Options section for Multiple Choice / Checkbox */}
                {['multiple-choice', 'checkbox'].includes(q.type) && (
                  <div className="mt-4 border-t border-slate-200 dark:border-slate-800 pt-4">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400 mb-2">
                      Options
                    </label>
                    <div className="space-y-2">
                      {q.options.map((option, oIndex) => (
                        <div key={oIndex} className="flex items-center gap-2">
                          <div className="h-2 w-2 rounded-full bg-gold-500" />
                          <input
                            type="text"
                            required
                            placeholder={`Option ${oIndex + 1}`}
                            value={option}
                            onChange={(e) => handleOptionChange(qIndex, oIndex, e.target.value)}
                            className="flex-1 rounded-lg border border-slate-300 dark:border-slate-800 bg-white/70 dark:bg-charcoal/70 px-3 py-1.5 text-sm text-foreground placeholder-slate-400 focus:border-gold-500 focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => removeOption(qIndex, oIndex)}
                            className="text-slate-400 hover:text-red-500 dark:text-zinc-500 dark:hover:text-red-400 cursor-pointer"
                          >
                            <svg className="h-4.5 w-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>
                        </div>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => addOption(qIndex)}
                      className="mt-3 text-xs font-bold text-gold-650 hover:underline dark:text-gold-400 cursor-pointer"
                    >
                      + Add Option
                    </button>
                  </div>
                )}

                {/* Required toggle */}
                <div className="mt-4 flex items-center justify-between border-t border-slate-200 dark:border-slate-800 pt-4">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id={`req-${qIndex}`}
                      checked={q.required}
                      onChange={(e) => handleQuestionChange(qIndex, 'required', e.target.checked)}
                      className="h-4 w-4 rounded-sm border-slate-300 dark:border-slate-700 text-gold-500 focus:ring-gold-500/30 dark:bg-charcoal accent-gold-500"
                    />
                    <label htmlFor={`req-${qIndex}`} className="text-sm text-slate-600 dark:text-zinc-400">
                      Required question
                    </label>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end gap-3 border-t border-slate-200 dark:border-slate-800 pt-6">
            <Link
              href="/dashboard"
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-charcoal/60 px-5 py-2.5 text-sm font-semibold text-slate-600 dark:text-slate-300 shadow-sm hover:bg-slate-50 dark:hover:bg-slate-850"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="flex items-center justify-center rounded-xl bg-gold-gradient px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-gold-500/20 border border-gold-400/20 hover:bg-gold-gradient-hover hover:shadow-gold-500/40 focus:outline-none focus:ring-4 focus:ring-gold-500/20 active:scale-[0.98] disabled:opacity-50 cursor-pointer transition-all duration-200"
            >
              {loading ? 'Creating...' : 'Create Survey'}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
