import React, { useEffect, useState } from 'react';
import {
  HelpCircle,
  Loader2,
  ArrowRight,
  CheckCircle2,
  XCircle,
  RotateCcw,
} from 'lucide-react';
import { QuizQuestion } from '../types';

interface MusicQuizViewProps {
  initialCategory?: string;
}

export const MusicQuizView: React.FC<MusicQuizViewProps> = ({
  initialCategory,
}) => {
  const [categories, setCategories] = useState<Array<{ name: string; count: number }>>([]);
  const [selectedCategory, setSelectedCategory] = useState(
    initialCategory || 'All Categories'
  );
  const [questionCount, setQuestionCount] = useState<5 | 8>(5);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/quiz/categories')
      .then((r) => r.json())
      .then((d: { categories?: Array<{ name: string; count: number }> }) => {
        if (Array.isArray(d.categories)) {
          setCategories(d.categories);
        }
      })
      .catch(() => {
        setError('Unable to load quiz categories.');
      });
  }, []);

  useEffect(() => {
    if (initialCategory) {
      setSelectedCategory(initialCategory);
    }
  }, [initialCategory]);

  const startQuiz = async (categoryToRun = selectedCategory) => {
    setIsLoading(true);
    setError(null);
    setIsFinished(false);
    setSelectedOption(null);
    setScore(0);
    setCurrentIndex(0);

    try {
      const res = await fetch(
        `/api/quiz/start?category=${encodeURIComponent(
          categoryToRun
        )}&count=${questionCount}`
      );
      const data = (await res.json()) as {
        questions?: QuizQuestion[];
        error?: string;
      };
      if (!res.ok || !Array.isArray(data.questions) || data.questions.length === 0) {
        throw new Error(data.error || 'No questions available for this category.');
      }
      setQuestions(data.questions);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start quiz.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectOption = (opt: string) => {
    if (selectedOption !== null) return;
    setSelectedOption(opt);
    const currentQ = questions[currentIndex];
    if (currentQ && opt === currentQ.correctAnswer) {
      setScore((s) => s + 1);
    }
  };

  const handleNext = () => {
    if (currentIndex + 1 >= questions.length) {
      setIsFinished(true);
    } else {
      setCurrentIndex((i) => i + 1);
      setSelectedOption(null);
    }
  };

  const currentQuestion = questions[currentIndex];
  const progressPercent =
    questions.length > 0 ? Math.round(((currentIndex + 1) / questions.length) * 100) : 0;

  return (
    <div className="h-full overflow-y-auto bg-[#252B38] px-4 sm:px-8 py-6 sm:py-8">
      <div className="max-w-3xl mx-auto space-y-6">
        <header className="space-y-1.5 border-b border-[#B9C1CE]/12 pb-5">
          <div className="flex items-center gap-2 text-xs font-medium text-[#75C9C0]">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Local Question Bank · No API Key Required</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#F1F2F6] tracking-tight">
            Interactive Music Quiz
          </h1>
          <p className="text-sm text-[#B9C1CE]">
            Test your knowledge across Bollywood, Punjabi music, English music, Old &amp;
            New Hindi songs, artists, music theory, and music history with randomized
            questions and choices.
          </p>
        </header>

        {/* Category & Start Panel */}
        {questions.length === 0 && (
          <section className="bg-[#303849] border border-[#B9C1CE]/14 rounded-2xl p-5 sm:p-6 space-y-5">
            <div className="space-y-2.5">
              <p className="text-sm font-semibold text-[#F1F2F6]">
                1. Choose a Quiz Category
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {categories.map((cat) => {
                  const active = selectedCategory === cat.name;
                  return (
                    <button
                      key={cat.name}
                      type="button"
                      onClick={() => setSelectedCategory(cat.name)}
                      className={`flex items-center justify-between px-4 py-3 rounded-xl border text-left transition-colors ${
                        active
                          ? 'bg-[#9B8AE8] border-[#9B8AE8] text-[#1D222D]'
                          : 'bg-[#252B38]/80 border-[#B9C1CE]/14 text-[#F1F2F6] hover:border-[#9B8AE8]/55'
                      }`}
                    >
                      <span className="text-sm font-semibold">{cat.name}</span>
                      <span
                        className={`font-mono text-xs ${
                          active ? 'text-[#1D222D]/80' : 'text-[#B9C1CE]'
                        }`}
                      >
                        {cat.count} Qs
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[#B9C1CE]/12">
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-[#B9C1CE]">
                  Questions per round:
                </span>
                {([5, 8] as const).map((cnt) => (
                  <button
                    key={cnt}
                    type="button"
                    onClick={() => setQuestionCount(cnt)}
                    className={`px-3 py-1 rounded-md text-xs font-mono transition-colors ${
                      questionCount === cnt
                        ? 'bg-[#75C9C0] text-[#1D222D] font-semibold'
                        : 'bg-[#252B38] text-[#B9C1CE] hover:text-[#F1F2F6]'
                    }`}
                  >
                    {cnt}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => void startQuiz(selectedCategory)}
                disabled={isLoading}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#9B8AE8] hover:bg-[#AA9BEE] text-[#1D222D] text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                {isLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <ArrowRight className="w-4 h-4" />
                )}
                <span>Start Quiz</span>
              </button>
            </div>

            {error && (
              <div className="p-3 rounded-lg bg-[#252B38] border border-[#E8C46A]/50 text-xs text-[#E8C46A]">
                {error}
              </div>
            )}
          </section>
        )}

        {/* Active Question */}
        {questions.length > 0 && !isFinished && currentQuestion && (
          <section className="bg-[#343F50] border border-[#B9C1CE]/14 rounded-2xl p-5 sm:p-6 space-y-5">
            <div className="space-y-3 border-b border-[#B9C1CE]/12 pb-3.5">
              <div className="flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2">
                  <span className="text-[#75C9C0] font-semibold">
                    {currentQuestion.category}
                  </span>
                  <span aria-hidden="true" className="text-[#B9C1CE]/45">
                    ·
                  </span>
                  <span className="font-mono text-[#B9C1CE]">
                    Question {currentIndex + 1} of {questions.length}
                  </span>
                </div>
                <span className="font-mono text-[#E8C46A] font-semibold">
                  Score: {score} / {questions.length}
                </span>
              </div>

              <div className="h-1.5 w-full rounded-full bg-[#252B38] overflow-hidden">
                <div
                  className="h-full bg-[#9B8AE8] transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            <h2 className="font-display text-lg sm:text-xl font-semibold text-[#F1F2F6] leading-snug">
              {currentQuestion.question}
            </h2>

            <div className="space-y-2.5">
              {currentQuestion.options.map((opt) => {
                const isSelected = selectedOption === opt;
                const isCorrect = opt === currentQuestion.correctAnswer;
                const answered = selectedOption !== null;

                let cardStyle =
                  'bg-[#252B38]/85 border-[#B9C1CE]/16 hover:border-[#9B8AE8] text-[#F1F2F6]';
                if (answered) {
                  if (isCorrect) {
                    cardStyle =
                      'bg-[#75C9C0]/20 border-[#75C9C0] text-[#F1F2F6]';
                  } else if (isSelected && !isCorrect) {
                    cardStyle =
                      'bg-[#E8C46A]/18 border-[#E8C46A] text-[#F1F2F6]';
                  } else {
                    cardStyle =
                      'bg-[#252B38]/45 border-[#B9C1CE]/10 text-[#B9C1CE]/65';
                  }
                }

                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={answered}
                    onClick={() => handleSelectOption(opt)}
                    className={`w-full text-left px-4 py-3 rounded-xl border transition-colors flex items-center justify-between gap-3 ${cardStyle}`}
                  >
                    <span className="text-sm font-medium">{opt}</span>
                    {answered && isCorrect && (
                      <CheckCircle2 className="w-4 h-4 text-[#75C9C0] shrink-0" />
                    )}
                    {answered && isSelected && !isCorrect && (
                      <XCircle className="w-4 h-4 text-[#E8C46A] shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {selectedOption !== null && (
              <div className="p-4 rounded-xl bg-[#252B38] border border-[#B9C1CE]/14 space-y-3">
                <p className="text-xs font-semibold text-[#75C9C0]">
                  {selectedOption === currentQuestion.correctAnswer
                    ? 'Correct!'
                    : `Incorrect — Correct Answer: ${currentQuestion.correctAnswer}`}
                </p>
                <p className="text-sm text-[#B9C1CE] leading-relaxed">
                  {currentQuestion.explanation}
                </p>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#9B8AE8] hover:bg-[#AA9BEE] text-[#1D222D] text-xs font-semibold transition-colors whitespace-nowrap"
                  >
                    <span>
                      {currentIndex + 1 >= questions.length
                        ? 'See Final Score'
                        : 'Next Question'}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </section>
        )}

        {/* Final Score Summary */}
        {isFinished && questions.length > 0 && (
          <section className="bg-[#343F50] border border-[#9B8AE8]/40 rounded-2xl p-6 sm:p-8 text-center space-y-5">
            <p className="text-xs font-semibold text-[#75C9C0]">Quiz Completed</p>
            <h2 className="font-display text-3xl font-semibold text-[#F1F2F6]">
              Final Score:{' '}
              <span className="font-mono text-[#E8C46A]">{score}</span> /{' '}
              <span className="font-mono">{questions.length}</span>
            </h2>
            <p className="text-sm text-[#B9C1CE] max-w-md mx-auto">
              {score === questions.length
                ? 'Perfect round! Every answer matched.'
                : score >= Math.ceil(questions.length * 0.6)
                  ? 'Strong performance across this music category.'
                  : 'Good warm-up! Try another randomized round or explore the Music Library.'}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => void startQuiz(selectedCategory)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#9B8AE8] hover:bg-[#AA9BEE] text-[#1D222D] text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Restart Quiz</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setQuestions([]);
                  setIsFinished(false);
                }}
                className="px-4 py-2.5 rounded-lg bg-[#252B38] hover:bg-[#303849] border border-[#B9C1CE]/16 text-sm font-medium text-[#F1F2F6] transition-colors whitespace-nowrap"
              >
                Choose Another Category
              </button>
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
