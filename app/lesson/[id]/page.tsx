"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CheckCircle, Trophy, TrendingUp } from "lucide-react";
import { use } from "react";
import { Confetti, ConfettiRef } from "@/components/magicui/confetti";
import { v4 as uuidv4 } from "uuid";

interface Problem {
  id: number;
  question: string;
  type: "multiple_choice" | "input";
  order: number;
  options?: { id: number; text: string }[];
}

interface Lesson {
  id: number;
  title: string;
  description: string;
  problems: Problem[];
}

interface Answer {
  problem_id: number;
  option_id?: number;
  value?: string;
}

interface SubmitResponse {
  correct_count: number;
  earned_xp: number;
  new_total_xp: number;
  streak: {
    current: number;
    best: number;
  };
  lesson_progress: number;
}

export default function LessonPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);
  const router = useRouter();
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [currentProblemIndex, setCurrentProblemIndex] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [results, setResults] = useState<SubmitResponse | null>(null);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [inputValue, setInputValue] = useState("");
  const [attemptId, setAttemptId] = useState<string | null>(null);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const confettiRef = useRef<ConfettiRef>(null);

  useEffect(() => {
    const fetchLesson = async () => {
      try {
        const response = await fetch(`/api/lessons/${resolvedParams.id}`);
        if (response.ok) {
          const lessonData = await response.json();
          setLesson(lessonData);
          // Generate a unique attempt ID for this lesson session
          setAttemptId(uuidv4());
        } else {
          console.error("Failed to fetch lesson");
        }
      } catch (error) {
        console.error("Error fetching lesson:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchLesson();
  }, [resolvedParams.id]);

  const currentProblem = lesson?.problems[currentProblemIndex];

  const handleOptionSelect = (optionId: number) => {
    setSelectedOption(optionId);
  };

  const handleInputChange = (value: string) => {
    setInputValue(value);
  };

  const handleNext = () => {
    if (!currentProblem) return;

    // Save current answer
    const currentAnswer: Answer = {
      problem_id: currentProblem.id,
    };

    if (currentProblem.type === "multiple_choice" && selectedOption !== null) {
      currentAnswer.option_id = selectedOption;
    } else if (currentProblem.type === "input" && inputValue.trim()) {
      currentAnswer.value = inputValue.trim();
    }

    // Update answers array
    const updatedAnswers = [...answers];
    const existingIndex = updatedAnswers.findIndex(
      (a) => a.problem_id === currentProblem.id,
    );
    if (existingIndex >= 0) {
      updatedAnswers[existingIndex] = currentAnswer;
    } else {
      updatedAnswers.push(currentAnswer);
    }
    setAnswers(updatedAnswers);

    // Move to next problem or submit
    if (currentProblemIndex < lesson.problems.length - 1) {
      setCurrentProblemIndex(currentProblemIndex + 1);
      setSelectedOption(null);
      setInputValue("");
    } else {
      handleSubmit(updatedAnswers);
    }
  };

  const handleSubmit = async (finalAnswers: Answer[]) => {
    // Prevent multiple submissions
    if (hasSubmitted || !attemptId) {
      return;
    }

    setSubmitting(true);
    setHasSubmitted(true); // Mark as submitted immediately to prevent double-clicks

    try {
      console.log("Submitting to lesson ID:", resolvedParams.id);
      const response = await fetch(`/api/lessons/${resolvedParams.id}/submit`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          attempt_id: attemptId,
          answers: finalAnswers,
        }),
      });

      if (response.ok) {
        const result = await response.json();
        setResults(result);
        setShowResults(true);

        // Trigger confetti animation with multiple bursts after a short delay
        setTimeout(() => {
          // First burst
          confettiRef.current?.fire({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 },
          });

          // Second burst from left
          setTimeout(() => {
            confettiRef.current?.fire({
              particleCount: 50,
              angle: 60,
              spread: 55,
              origin: { x: 0 },
            });
          }, 200);

          // Third burst from right
          setTimeout(() => {
            confettiRef.current?.fire({
              particleCount: 50,
              angle: 120,
              spread: 55,
              origin: { x: 1 },
            });
          }, 400);
        }, 300);
      } else {
        const error = await response.json();
        console.error("Submit error:", error);
        
        // Handle duplicate attempt error specifically
        if (error.error === "DuplicateAttempt") {
          alert("This lesson has already been submitted. You cannot submit multiple times.");
        } else {
          alert("Failed to submit answers. Please try again.");
        }
        
        // Reset submission state if there was an error
        setHasSubmitted(false);
      }
    } catch (error) {
      console.error("Error submitting answers:", error);
      alert("Failed to submit answers. Please try again.");
      // Reset submission state if there was an error
      setHasSubmitted(false);
    } finally {
      setSubmitting(false);
    }
  };

  const handleBackToHome = () => {
    router.push("/");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f8f6f0] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-stone-400 mx-auto"></div>
          <p className="mt-4 text-stone-600">Loading lesson...</p>
        </div>
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="min-h-screen bg-[#f8f6f0] flex items-center justify-center">
        <div className="text-center">
          <p className="text-stone-600">Lesson not found</p>
          <Link
            href="/"
            className="text-stone-600 hover:underline mt-2 inline-block"
          >
            Back
          </Link>
        </div>
      </div>
    );
  }

  if (showResults && results) {
    return (
      <div className="min-h-screen bg-[#f8f6f0] relative">
        <Confetti
          ref={confettiRef}
          className="fixed top-0 left-0 w-full h-full pointer-events-none z-50"
          manualstart={true}
        />
        <div className="max-w-2xl mx-auto px-4 py-8">
          <div className="bg-white/80 backdrop-blur-sm border border-stone-200 rounded-lg shadow-lg p-8 text-center">
            <div className="mb-6">
              <div className="w-16 h-16 bg-stone-400 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-stone-800 mb-2">
                Lesson Complete!
              </h2>
              <p className="text-stone-600">
                Great job completing {lesson.title}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="bg-stone-50 border border-stone-200 rounded-lg p-4">
                <div className="flex items-center justify-center space-x-2 mb-2">
                  <Trophy className="w-5 h-5 text-stone-600" />
                  <span className="text-sm text-stone-600">XP Earned</span>
                </div>
                <p className="text-2xl font-bold text-stone-800">
                  +{results.earned_xp}
                </p>
              </div>
              <div className="bg-stone-50 border border-stone-200 rounded-lg p-4">
                <div className="flex items-center justify-center space-x-2 mb-2">
                  <TrendingUp className="w-5 h-5 text-stone-600" />
                  <span className="text-sm text-stone-600">Correct</span>
                </div>
                <p className="text-2xl font-bold text-stone-800">
                  {results.correct_count}/{lesson.problems.length}
                </p>
              </div>
            </div>

            <div className="bg-stone-50 border border-stone-200 rounded-lg p-4 mb-6">
              <h3 className="font-semibold text-stone-800 mb-2">Your Streak</h3>
              <div className="flex items-center justify-center space-x-4">
                <div>
                  <p className="text-sm text-stone-600">Current</p>
                  <p className="text-xl font-bold text-stone-800">
                    {results.streak.current} days
                  </p>
                </div>
                <div>
                  <p className="text-sm text-stone-600">Best</p>
                  <p className="text-xl font-bold text-stone-800">
                    {results.streak.best} days
                  </p>
                </div>
              </div>
            </div>

            <button
              onClick={handleBackToHome}
              className="w-full bg-stone-700 hover:bg-stone-800 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200"
            >
              Continue Learning
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8f6f0]">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm shadow-sm border-b border-stone-200">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link
              href="/"
              className="flex items-center space-x-2 text-stone-600 hover:text-stone-800 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Back</span>
            </Link>
            <div className="text-right pr-4">
              <h1 className="text-lg font-semibold text-stone-800">
                {lesson.title}
              </h1>
              <p className="text-sm text-stone-600">
                Problem {currentProblemIndex + 1} of {lesson.problems.length}
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Progress Bar */}
      <div className="max-w-4xl mx-auto px-4 py-4">
        <div className="w-full bg-stone-200 rounded-full h-2">
          <div
            className="bg-stone-400 h-2 rounded-full transition-all duration-300"
            style={{
              width: `${((currentProblemIndex + 1) / lesson.problems.length) * 100}%`,
            }}
          ></div>
        </div>
      </div>

      {/* Problem */}
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="bg-white/80 backdrop-blur-sm border border-stone-200 rounded-lg shadow-lg p-8">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-stone-800 mb-4">
              {currentProblem?.question}
            </h2>
          </div>

          {currentProblem?.type === "multiple_choice" &&
            currentProblem.options && (
              <div className="space-y-3">
                {currentProblem.options.map((option) => (
                  <button
                    key={option.id}
                    onClick={() => handleOptionSelect(option.id)}
                    className={`w-full p-4 text-left rounded-lg border-2 transition-all duration-200 ${
                      selectedOption === option.id
                        ? "border-stone-400 bg-stone-50"
                        : "border-stone-200 hover:border-stone-300"
                    }`}
                  >
                    <span className="text-lg font-medium text-stone-800">
                      {option.text}
                    </span>
                  </button>
                ))}
              </div>
            )}

          {currentProblem?.type === "input" && (
            <div className="space-y-4">
              <input
                type="number"
                value={inputValue}
                onChange={(e) => handleInputChange(e.target.value)}
                placeholder="Enter your answer..."
                className="w-full p-4 text-lg border-2 border-stone-200 rounded-lg focus:border-stone-400 focus:outline-none transition-colors"
                autoFocus
              />
            </div>
          )}

          <div className="mt-8">
            <button
              onClick={handleNext}
              disabled={
                submitting ||
                hasSubmitted ||
                (currentProblem?.type === "multiple_choice" &&
                  selectedOption === null) ||
                (currentProblem?.type === "input" && !inputValue.trim())
              }
              className={`w-full py-4 px-6 rounded-lg font-semibold text-lg transition-all duration-200 ${
                submitting ||
                hasSubmitted ||
                (currentProblem?.type === "multiple_choice" &&
                  selectedOption === null) ||
                (currentProblem?.type === "input" && !inputValue.trim())
                  ? "bg-stone-300 text-stone-500 cursor-not-allowed"
                  : "bg-stone-700 hover:bg-stone-800 text-white"
              }`}
            >
              {submitting ? (
                <div className="flex items-center justify-center space-x-2">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  <span>Submitting...</span>
                </div>
              ) : hasSubmitted ? (
                "Already Submitted"
              ) : currentProblemIndex < lesson.problems.length - 1 ? (
                "Next Problem"
              ) : (
                "Complete Lesson"
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
