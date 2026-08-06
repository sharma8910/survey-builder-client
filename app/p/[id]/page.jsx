'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { getPublicSurveyById, submitSurveyResponse } from '../../../services/surveyService';

export default function PublicSurveyPage() {
  const params = useParams();
  const { id } = params;

  const [survey, setSurvey] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Store answers as: { [questionId]: answerValue }
  const [answers, setAnswers] = useState({});
  const [validationErrors, setValidationErrors] = useState({});

  useEffect(() => {
    const loadSurvey = async () => {
      try {
        const response = await getPublicSurveyById(id);
        if (response.success && response.survey) {
          setSurvey(response.survey);
          // Initialize empty answers
          const initialAnswers = {};
          response.survey.questions.forEach((q) => {
            if (q.type === 'checkbox') {
              initialAnswers[q._id] = [];
            } else {
              initialAnswers[q._id] = '';
            }
          });
          setAnswers(initialAnswers);
        } else {
          setError(response.message || 'Survey not found or is not published.');
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load the survey. Please check the link.');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      loadSurvey();
    }
  }, [id]);

  const handleTextChange = (qId, val) => {
    setAnswers((prev) => ({ ...prev, [qId]: val }));
    // Clear validation error when user types
    if (validationErrors[qId]) {
      setValidationErrors((prev) => ({ ...prev, [qId]: '' }));
    }
  };

  const handleMultipleChoiceChange = (qId, option) => {
    setAnswers((prev) => ({ ...prev, [qId]: option }));
    if (validationErrors[qId]) {
      setValidationErrors((prev) => ({ ...prev, [qId]: '' }));
    }
  };

  const handleCheckboxChange = (qId, option, isChecked) => {
    setAnswers((prev) => {
      const currentList = prev[qId] || [];
      const updatedList = isChecked
        ? [...currentList, option]
        : currentList.filter((item) => item !== option);
      return { ...prev, [qId]: updatedList };
    });
    if (validationErrors[qId]) {
      setValidationErrors((prev) => ({ ...prev, [qId]: '' }));
    }
  };

  const handleRatingChange = (qId, ratingValue) => {
    setAnswers((prev) => ({ ...prev, [qId]: ratingValue }));
    if (validationErrors[qId]) {
      setValidationErrors((prev) => ({ ...prev, [qId]: '' }));
    }
  };

  const validateForm = () => {
    const errors = {};
    let isValid = true;

    survey.questions.forEach((q) => {
      const ans = answers[q._id];
      if (q.required) {
        if (q.type === 'checkbox') {
          if (!ans || ans.length === 0) {
            errors[q._id] = 'Please select at least one option.';
            isValid = false;
          }
        } else {
          if (!ans || String(ans).trim() === '') {
            errors[q._id] = 'This question is required.';
            isValid = false;
          }
        }
      }
    });

    setValidationErrors(errors);
    return isValid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      // Scroll to the first error
      const firstErrorKey = Object.keys(validationErrors)[0];
      if (firstErrorKey) {
        document.getElementById(`question-${firstErrorKey}`)?.scrollIntoView({ behavior: 'smooth' });
      }
      return;
    }

    setSubmitting(true);
    setError('');

    // Reformat answers for the backend model: [{ questionId, answer }]
    const formattedAnswers = Object.entries(answers).map(([questionId, answer]) => ({
      questionId,
      answer,
    }));

    try {
      const res = await submitSurveyResponse(id, formattedAnswers);
      if (res.success) {
        setSubmitted(true);
      } else {
        setError(res.message || 'Submission failed. Please try again.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'An error occurred during submission.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="relative flex min-h-screen items-center justify-center bg-radial from-alabaster via-white to-gold-100/30 dark:from-charcoal dark:to-obsidian text-foreground overflow-hidden transition-colors duration-300">
        <div className="absolute top-1/4 left-1/4 h-[300px] w-[300px] rounded-full bg-gold-500/10 blur-[80px]" />
        <div className="absolute bottom-1/4 right-1/4 h-[300px] w-[300px] rounded-full bg-gold-600/10 blur-[80px]" />
        
        <div className="text-center z-10">
          <div className="relative flex items-center justify-center mb-4">
            <div className="h-12 w-12 rounded-full border-4 border-t-gold-500 border-r-transparent border-b-transparent border-l-transparent animate-spin" />
            <div className="absolute h-8 w-8 rounded-full border-4 border-b-gold-300 border-t-transparent border-r-transparent border-l-transparent animate-spin-reverse" />
          </div>
          <p className="text-slate-550 dark:text-slate-400 font-medium tracking-wide animate-pulse">Loading Survey...</p>
        </div>
      </div>
    );
  }

  if (error && !survey) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-radial from-alabaster via-white to-gold-100/30 dark:from-charcoal dark:to-obsidian text-foreground px-6 transition-colors duration-300">
        <div className="text-center p-8 backdrop-blur-md bg-luxury-card border border-red-500/20 rounded-2xl max-w-md shadow-2xl">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-red-500/10 text-red-650 dark:text-red-400 mb-4 border border-red-500/25">
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <p className="text-red-500 dark:text-red-400 font-semibold">{error}</p>
        </div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="relative flex min-h-screen items-center justify-center bg-radial from-alabaster via-white to-gold-100/30 dark:from-charcoal dark:to-obsidian text-foreground overflow-hidden px-6 transition-colors duration-300">
        <div className="absolute top-1/4 left-1/4 h-[300px] w-[300px] rounded-full bg-gold-500/10 blur-[80px]" />
        <div className="absolute bottom-1/4 right-1/4 h-[300px] w-[300px] rounded-full bg-gold-600/10 blur-[80px]" />
        
        <div className="text-center z-10 max-w-md p-8 sm:p-12 backdrop-blur-md bg-luxury-card border border-luxury-border rounded-3xl shadow-2xl animate-fade-in animate-fade-in">
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-gold-500/10 text-gold-655 dark:text-gold-400 border border-gold-500/20 mb-6 shadow-lg shadow-gold-500/10">
            <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight">Response Submitted!</h2>
          <p className="mt-3.5 text-slate-500 dark:text-slate-400 leading-relaxed">
            Thank you for participating. Your response has been securely recorded.
          </p>
          <div className="mt-8 border-t border-slate-200 dark:border-slate-800 pt-6">
            <p className="text-xs text-slate-400 dark:text-slate-500">Powered by Survey Builder</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-radial from-alabaster via-white to-gold-100/30 dark:from-charcoal dark:to-obsidian text-foreground px-4 py-12 overflow-hidden sm:px-6 transition-colors duration-300">
      {/* Decorative gradients */}
      <div className="absolute top-[-10%] left-[-10%] h-[500px] w-[500px] rounded-full bg-gold-400/8 dark:bg-gold-500/4 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] h-[500px] w-[500px] rounded-full bg-gold-600/8 dark:bg-gold-650/4 blur-[120px] pointer-events-none" />

      <div className="relative mx-auto max-w-2xl z-10 animate-fade-in">
        
        {/* Survey Banner / Info */}
        <div className="mb-8 backdrop-blur-md bg-luxury-card border border-luxury-border rounded-3xl p-6 sm:p-8 shadow-2xl transition-all duration-300">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            {survey.title}
          </h1>
          {survey.description && (
            <p className="mt-3.5 text-sm sm:text-base leading-relaxed text-slate-500 dark:text-slate-400">
              {survey.description}
            </p>
          )}
          <div className="mt-5 border-t border-slate-200 dark:border-slate-800/50 pt-4 flex justify-between items-center text-xs text-slate-500">
            <span>{survey.questions?.length || 0} Questions</span>
            <span className="text-red-500/80 font-semibold">* Required</span>
          </div>
        </div>

        {/* Global Error Banner */}
        {error && (
          <div className="mb-6 rounded-2xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-550 dark:text-red-400">
            <div className="flex items-start">
              <svg className="mr-2.5 h-5 w-5 shrink-0 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <span>{error}</span>
            </div>
          </div>
        )}

        {/* Survey Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {survey.questions.map((q, idx) => {
            const hasError = !!validationErrors[q._id];
            return (
              <div
                key={q._id}
                id={`question-${q._id}`}
                className={`backdrop-blur-md bg-luxury-card border rounded-2xl p-6 shadow-md transition-all duration-300 ${
                  hasError ? 'border-red-500/40 bg-red-500/[0.02]' : 'border-luxury-border hover:border-luxury-border-hover'
                }`}
              >
                {/* Header */}
                <div className="mb-4">
                  <div className="flex items-center justify-between text-xs text-slate-400 dark:text-slate-455 font-semibold tracking-wider uppercase">
                    <span>Question {idx + 1}</span>
                    {q.required && <span className="text-red-500 font-bold">* Required</span>}
                  </div>
                  <h3 className="mt-1.5 text-base font-bold text-foreground">
                    {q.questionText}
                  </h3>
                </div>

                {/* Input Fields */}
                <div className="mt-3.5">
                  {/* TEXT QUESTION */}
                  {q.type === 'text' && (
                    <div>
                      <textarea
                        rows="3"
                        value={answers[q._id] || ''}
                        onChange={(e) => handleTextChange(q._id, e.target.value)}
                        placeholder="Type your answer here..."
                        className="w-full rounded-xl border border-slate-300 dark:border-slate-800 bg-white/50 dark:bg-charcoal/50 px-4 py-3 text-sm text-foreground placeholder-slate-400 dark:placeholder-slate-500 transition focus:border-gold-500 focus:outline-none focus:ring-2 focus:ring-gold-500/15"
                      />
                    </div>
                  )}

                  {/* RATING QUESTION */}
                  {q.type === 'rating' && (
                    <div className="flex items-center gap-3">
                      {[1, 2, 3, 4, 5].map((num) => {
                        const isSelected = answers[q._id] === num;
                        return (
                          <button
                            type="button"
                            key={num}
                            onClick={() => handleRatingChange(q._id, num)}
                            className={`flex h-11 w-11 items-center justify-center rounded-full border text-sm font-bold transition-all duration-200 cursor-pointer ${
                              isSelected
                                ? 'bg-gold-gradient text-white border-transparent shadow-lg shadow-gold-500/20 scale-[1.15]'
                                : 'border-slate-300 dark:border-slate-800 bg-white/40 dark:bg-charcoal/40 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-foreground hover:border-gold-500'
                            }`}
                          >
                            {num}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* MULTIPLE CHOICE QUESTION */}
                  {q.type === 'multiple-choice' && (
                    <div className="space-y-3">
                      {q.options?.map((option, oIdx) => {
                        const isSelected = answers[q._id] === option;
                        return (
                          <label
                            key={oIdx}
                            onClick={() => handleMultipleChoiceChange(q._id, option)}
                            className={`flex items-center gap-3 p-3.5 rounded-xl border transition-all duration-200 cursor-pointer ${
                              isSelected
                                ? 'bg-gold-500/5 dark:bg-gold-950/15 border-gold-500/40 text-foreground'
                                : 'border-slate-300 dark:border-slate-800/50 bg-white/10 dark:bg-charcoal/10 text-slate-500 dark:text-slate-400 hover:bg-white/30 dark:hover:bg-charcoal/30 hover:border-gold-500/25'
                            }`}
                          >
                            <span
                              className={`flex h-5.5 w-5.5 shrink-0 items-center justify-center rounded-full border transition-all ${
                                isSelected
                                  ? 'border-gold-500 bg-gold-500 text-white'
                                  : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-charcoal'
                              }`}
                            >
                              {isSelected && <span className="h-2 w-2 rounded-full bg-white" />}
                            </span>
                            <span className="text-sm font-medium">{option}</span>
                          </label>
                        );
                      })}
                    </div>
                  )}

                  {/* CHECKBOX QUESTION */}
                  {q.type === 'checkbox' && (
                    <div className="space-y-3">
                      {q.options?.map((option, oIdx) => {
                        const currentSelections = answers[q._id] || [];
                        const isSelected = currentSelections.includes(option);
                        return (
                          <label
                            key={oIdx}
                            className={`flex items-center gap-3 p-3.5 rounded-xl border transition-all duration-200 cursor-pointer ${
                              isSelected
                                ? 'bg-gold-500/5 dark:bg-gold-950/15 border-gold-500/40 text-foreground'
                                : 'border-slate-300 dark:border-slate-800/50 bg-white/10 dark:bg-charcoal/10 text-slate-500 dark:text-slate-400 hover:bg-white/30 dark:hover:bg-charcoal/30 hover:border-gold-500/25'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={(e) => handleCheckboxChange(q._id, option, e.target.checked)}
                              className="hidden"
                            />
                            <span
                              className={`flex h-5.5 w-5.5 shrink-0 items-center justify-center rounded-md border transition-all ${
                                isSelected
                                  ? 'border-gold-500 bg-gold-500 text-white'
                                  : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-charcoal'
                              }`}
                            >
                              {isSelected && (
                                <svg className="h-3.5 w-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="3">
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                </svg>
                              )}
                            </span>
                            <span className="text-sm font-medium">{option}</span>
                          </label>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Question-level Error Msg */}
                {hasError && (
                  <p className="mt-3.5 text-xs font-semibold text-red-500 dark:text-red-400 flex items-center gap-1.5 animate-pulse">
                    <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                    {validationErrors[q._id]}
                  </p>
                )}
              </div>
            );
          })}

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center rounded-2xl bg-gold-gradient py-4 text-base font-bold text-white shadow-lg shadow-gold-500/20 border border-gold-400/20 hover:scale-[1.01] hover:shadow-gold-500/40 active:scale-[0.99] focus:outline-none transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:pointer-events-none"
          >
            {submitting ? 'Submitting Answers...' : 'Submit Answers'}
          </button>
        </form>

        <footer className="mt-12 text-center text-xs text-slate-500 dark:text-slate-650">
          <p>© {new Date().getFullYear()} Survey Builder. All rights reserved.</p>
        </footer>
      </div>
      
      <style jsx global>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fadeIn 0.4s ease-out forwards;
        }
        .animate-spin-reverse {
          animation: spin-reverse 1.2s linear infinite;
        }
        @keyframes spin-reverse {
          from { transform: rotate(360deg); }
          to { transform: rotate(0deg); }
        }
      `}</style>
    </div>
  );
}
