"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Trophy, Target, BookOpen, TrendingUp, FileText, UserRound, CircleUserRound } from "lucide-react";

interface Lesson {
  id: number;
  title: string;
  description: string;
  order: number;
  progress: number;
  isCompleted: boolean;
  completedProblems: number;
  totalProblems: number;
}

interface Profile {
  total_xp: number;
  current_streak: number;
  best_streak: number;
  progress_percentage: number;
  lessons_completed: number;
  total_lessons: number;
}

export default function Home() {
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [lessonsRes, profileRes] = await Promise.all([
          fetch("/api/lessons"),
          fetch("/api/profile"),
        ]);

        if (lessonsRes.ok) {
          const lessonsData = await lessonsRes.json();
          setLessons(lessonsData);
        }

        if (profileRes.ok) {
          const profileData = await profileRes.json();
          setProfile(profileData);
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f8f6f0] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-stone-400 mx-auto"></div>
          <p className="mt-4 text-stone-600">Loading MathQuest...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8f6f0]">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm shadow-sm border-b border-stone-200">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-stone-100 border border-stone-300 rounded-lg flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-stone-700" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-stone-800">MathQuest</h1>
                <p className="text-sm text-stone-600">
                  Master math through interactive lessons
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <Link
                href="/profile"
                className="flex items-center space-x-2 bg-white/80 backdrop-blur-sm border border-stone-300 rounded-lg px-4 py-2 hover:bg-stone-50 transition-colors"
              >
                <CircleUserRound className="w-5 h-5 text-stone-600" />
                <span className="font-medium">Profile</span>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Stats Section */}
      {profile && (
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white/80 backdrop-blur-sm border border-stone-200 rounded-lg p-4 shadow-sm">
              <div className="flex items-center space-x-2">
                <Trophy className="w-5 h-5 text-stone-600" />
                <span className="text-sm text-stone-600">Total XP</span>
              </div>
              <p className="text-2xl font-bold text-stone-800">
                {profile.total_xp}
              </p>
            </div>
            <div className="bg-white/80 backdrop-blur-sm border border-stone-200 rounded-lg p-4 shadow-sm">
              <div className="flex items-center space-x-2">
                <TrendingUp className="w-5 h-5 text-stone-600" />
                <span className="text-sm text-stone-600">Current Streak</span>
              </div>
              <p className="text-2xl font-bold text-stone-800">
                {profile.current_streak} days
              </p>
            </div>
            <div className="bg-white/80 backdrop-blur-sm border border-stone-200 rounded-lg p-4 shadow-sm">
              <div className="flex items-center space-x-2">
                <Target className="w-5 h-5 text-stone-600" />
                <span className="text-sm text-stone-600">Best Streak</span>
              </div>
              <p className="text-2xl font-bold text-stone-800">
                {profile.best_streak} days
              </p>
            </div>
            <div className="bg-white/80 backdrop-blur-sm border border-stone-200 rounded-lg p-4 shadow-sm">
              <div className="flex items-center space-x-2">
                <BookOpen className="w-5 h-5 text-stone-600" />
                <span className="text-sm text-stone-600">Progress</span>
              </div>
              <p className="text-2xl font-bold text-stone-800">
                {profile.progress_percentage}%
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Lessons Section */}
      <div className="max-w-4xl mx-auto px-4 pb-8">
        <h2 className="text-xl font-semibold text-stone-800 mb-6">
          Available Lessons
        </h2>
        <div className="grid gap-4">
          {lessons.map((lesson) => (
            <Link
              key={lesson.id}
              href={`/lesson/${lesson.id}`}
              className="bg-white/80 backdrop-blur-sm border border-stone-200 rounded-lg p-6 shadow-sm hover:shadow-md transition-all duration-200 hover:bg-white/90"
            >
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <div className="w-8 h-8 bg-stone-100 border border-stone-300 rounded-lg flex items-center justify-center">
                      <span className="text-stone-700 font-semibold text-sm">
                        {lesson.order}
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold text-stone-800">
                      {lesson.title}
                    </h3>
                    {lesson.isCompleted && (
                      <div className="w-6 h-6 bg-stone-400 rounded-full flex items-center justify-center">
                        <svg
                          className="w-4 h-4 text-white"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path
                            fillRule="evenodd"
                            d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                            clipRule="evenodd"
                          />
                        </svg>
                      </div>
                    )}
                  </div>
                  <p className="text-stone-600 mb-3">{lesson.description}</p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="w-24 bg-stone-200 rounded-full h-2">
                        <div
                          className="bg-stone-400 h-2 rounded-full transition-all duration-300"
                          style={{
                            width: `${Math.round(lesson.progress * 100)}%`,
                          }}
                        ></div>
                      </div>
                      <span className="text-sm text-stone-500">
                        {lesson.completedProblems}/{lesson.totalProblems}{" "}
                        problems
                      </span>
                    </div>
                    <div className="text-sm text-stone-500">
                      {Math.round(lesson.progress * 100)}% complete
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
