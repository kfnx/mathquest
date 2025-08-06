"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CheckCircle, Trophy, TrendingUp } from "lucide-react";
import { use } from "react";
import { motion, AnimatePresence } from "framer-motion";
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

  // Scroll to top when lesson is complete
  useEffect(() => {
    if (showResults) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [showResults]);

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
      <motion.div 
        className="min-h-screen bg-[#f8f6f0] relative"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <Confetti
          ref={confettiRef}
          className="fixed top-0 left-0 w-full h-full pointer-events-none z-50"
          manualstart={true}
        />
        <div className="max-w-2xl mx-auto px-4 py-8">
          <motion.div 
            className="bg-white/80 backdrop-blur-sm border border-stone-200 rounded-lg shadow-lg p-8 text-center"
            initial={{ scale: 0.8, opacity: 0, y: 50 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            transition={{ 
              duration: 0.6, 
              ease: "easeOut",
              delay: 0.2 
            }}
          >
            <motion.div 
              className="mb-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
            >
              <motion.div 
                className="w-16 h-16 bg-gradient-to-r from-stone-400 to-stone-500 rounded-full flex items-center justify-center mx-auto mb-4"
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ 
                  delay: 0.6, 
                  duration: 0.6,
                  type: "spring",
                  stiffness: 200,
                  damping: 15
                }}
              >
                <CheckCircle className="w-8 h-8 text-white" />
              </motion.div>
              <motion.h2 
                className="text-2xl font-bold text-stone-800 mb-2"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8, duration: 0.4 }}
              >
                Lesson Complete!
              </motion.h2>
              <motion.p 
                className="text-stone-600"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1, duration: 0.4 }}
              >
                Great job completing {lesson.title}
              </motion.p>
            </motion.div>

            <motion.div 
              className="grid grid-cols-2 gap-4 mb-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.2 }}
            >
              <motion.div 
                className="bg-stone-50 border border-stone-200 rounded-lg p-4"
                initial={{ opacity: 0, x: -30, scale: 0.9 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                transition={{ 
                  delay: 1.3, 
                  duration: 0.5,
                  type: "spring",
                  stiffness: 150,
                  damping: 12
                }}
                whileHover={{ scale: 1.05, y: -5 }}
              >
                <motion.div 
                  className="flex items-center justify-center space-x-2 mb-2"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1.5 }}
                >
                  <Trophy className="w-5 h-5 text-stone-600" />
                  <span className="text-sm text-stone-600">XP Earned</span>
                </motion.div>
                <motion.p 
                  className="text-2xl font-bold text-stone-800"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ 
                    delay: 1.7, 
                    duration: 0.6,
                    type: "spring",
                    stiffness: 200,
                    damping: 10
                  }}
                >
                  +{results.earned_xp}
                </motion.p>
              </motion.div>
              <motion.div 
                className="bg-stone-50 border border-stone-200 rounded-lg p-4"
                initial={{ opacity: 0, x: 30, scale: 0.9 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                transition={{ 
                  delay: 1.4, 
                  duration: 0.5,
                  type: "spring",
                  stiffness: 150,
                  damping: 12
                }}
                whileHover={{ scale: 1.05, y: -5 }}
              >
                <motion.div 
                  className="flex items-center justify-center space-x-2 mb-2"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1.6 }}
                >
                  <TrendingUp className="w-5 h-5 text-stone-600" />
                  <span className="text-sm text-stone-600">Correct</span>
                </motion.div>
                <motion.p 
                  className="text-2xl font-bold text-stone-800"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ 
                    delay: 1.8, 
                    duration: 0.6,
                    type: "spring",
                    stiffness: 200,
                    damping: 10
                  }}
                >
                  {results.correct_count}/{lesson.problems.length}
                </motion.p>
              </motion.div>
            </motion.div>

            <motion.div 
              className="bg-stone-50 border border-stone-200 rounded-lg p-4 mb-6"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.9, duration: 0.5 }}
            >
              <motion.h3 
                className="font-semibold text-stone-800 mb-2"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 2.1 }}
              >
                Your Streak
              </motion.h3>
              <div className="flex items-center justify-center space-x-4">
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 2.2, duration: 0.4 }}
                >
                  <p className="text-sm text-stone-600">Current</p>
                  <p className="text-xl font-bold text-stone-800">
                    {results.streak.current} days
                  </p>
                </motion.div>
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 2.3, duration: 0.4 }}
                >
                  <p className="text-sm text-stone-600">Best</p>
                  <p className="text-xl font-bold text-stone-800">
                    {results.streak.best} days
                  </p>
                </motion.div>
              </div>
            </motion.div>

            <motion.button
              onClick={handleBackToHome}
              className="w-full bg-stone-700 hover:bg-stone-800 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 2.4, duration: 0.4 }}
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
            >
              Continue Learning
            </motion.button>
          </motion.div>
        </div>
      </motion.div>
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
        <div className="w-full bg-stone-200 rounded-full h-3 overflow-hidden">
          <motion.div
            className="bg-gradient-to-r from-stone-400 to-stone-500 h-full rounded-full shadow-sm"
            initial={{ width: 0 }}
            animate={{ 
              width: `${(currentProblemIndex / lesson.problems.length) * 100}%` 
            }}
            transition={{ 
              duration: 0.8, 
              ease: "easeOut",
              type: "spring",
              stiffness: 100,
              damping: 15
            }}
          />
        </div>
        <motion.div 
          className="flex justify-between mt-2 text-xs text-stone-600"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <span>Progress</span>
          <span>{Math.round((currentProblemIndex / lesson.problems.length) * 100)}%</span>
        </motion.div>
      </div>

      {/* Problem */}
      <div className="max-w-2xl mx-auto px-4 py-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentProblemIndex}
            className="bg-white/80 backdrop-blur-sm border border-stone-200 rounded-lg shadow-lg p-8"
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ 
              duration: 0.4,
              ease: "easeInOut"
            }}
          >
            <motion.div 
              className="mb-8"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              <h2 className="text-2xl font-bold text-stone-800 mb-4">
                {currentProblem?.question}
              </h2>
            </motion.div>

          {currentProblem?.type === "multiple_choice" &&
            currentProblem.options && (
              <motion.div 
                className="space-y-3"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
              >
                {currentProblem.options.map((option, index) => (
                  <motion.button
                    key={option.id}
                    onClick={() => handleOptionSelect(option.id)}
                    className={`w-full p-4 text-left rounded-lg border-2 transition-all duration-200 ${
                      selectedOption === option.id
                        ? "border-stone-400 bg-stone-50 shadow-md"
                        : "border-stone-200 hover:border-stone-300 hover:shadow-sm"
                    }`}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ 
                      delay: 0.4 + index * 0.1,
                      duration: 0.3,
                      ease: "easeOut"
                    }}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <span className="text-lg font-medium text-stone-800">
                      {option.text}
                    </span>
                  </motion.button>
                ))}
              </motion.div>
            )}

          {currentProblem?.type === "input" && (
            <motion.div 
              className="space-y-4"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3, duration: 0.4 }}
            >
              <motion.input
                type="number"
                value={inputValue}
                onChange={(e) => handleInputChange(e.target.value)}
                placeholder="Enter your answer..."
                className="w-full p-4 text-lg border-2 border-stone-200 rounded-lg focus:border-stone-400 focus:outline-none transition-colors focus:shadow-lg"
                autoFocus
                whileFocus={{ scale: 1.02 }}
                transition={{ duration: 0.2 }}
              />
            </motion.div>
          )}

          <motion.div 
            className="mt-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.3 }}
          >
            <motion.button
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
                  : "bg-stone-700 hover:bg-stone-800 text-white shadow-lg hover:shadow-xl"
              }`}
              whileHover={
                !(submitting ||
                hasSubmitted ||
                (currentProblem?.type === "multiple_choice" &&
                  selectedOption === null) ||
                (currentProblem?.type === "input" && !inputValue.trim()))
                  ? { scale: 1.02, y: -2 }
                  : {}
              }
              whileTap={
                !(submitting ||
                hasSubmitted ||
                (currentProblem?.type === "multiple_choice" &&
                  selectedOption === null) ||
                (currentProblem?.type === "input" && !inputValue.trim()))
                  ? { scale: 0.98 }
                  : {}
              }
              transition={{ duration: 0.2 }}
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
            </motion.button>
          </motion.div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
