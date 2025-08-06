"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Trophy,
  TrendingUp,
  Target,
  BookOpen,
  Award,
  Star,
} from "lucide-react";

interface Profile {
  total_xp: number;
  current_streak: number;
  best_streak: number;
  progress_percentage: number;
  lessons_completed: number;
  total_lessons: number;
}

export default function ProfilePage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await fetch("/api/profile");
        if (response.ok) {
          const profileData = await response.json();
          setProfile(profileData);
        } else {
          console.error("Failed to fetch profile");
        }
      } catch (error) {
        console.error("Error fetching profile:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f8f6f0] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-stone-400 mx-auto"></div>
          <p className="mt-4 text-stone-600">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-[#f8f6f0] flex items-center justify-center">
        <div className="text-center">
          <p className="text-stone-600">Failed to load profile</p>
          <Link
            href="/"
            className="text-stone-600 hover:underline mt-2 inline-block"
          >
            Back to lessons
          </Link>
        </div>
      </div>
    );
  }

  const getLevel = (xp: number) => {
    if (xp < 50) return { level: 1, title: "Beginner", nextXp: 50 };
    if (xp < 150) return { level: 2, title: "Student", nextXp: 150 };
    if (xp < 300) return { level: 3, title: "Scholar", nextXp: 300 };
    if (xp < 500) return { level: 4, title: "Expert", nextXp: 500 };
    return { level: 5, title: "Master", nextXp: xp };
  };

  const levelInfo = getLevel(profile.total_xp);
  const progressToNextLevel =
    levelInfo.nextXp > profile.total_xp
      ? (profile.total_xp / levelInfo.nextXp) * 100
      : 100;

  return (
    <div className="min-h-screen bg-[#f8f6f0]">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm shadow-sm border-b border-stone-200">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <Link
              href="/"
              className="flex items-center space-x-2 text-stone-600 hover:text-stone-800 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Back to Lessons</span>
            </Link>
            <div className="text-center">
              <h1 className="text-2xl font-bold text-stone-800">
                Your Profile
              </h1>
              <p className="text-sm text-stone-600">
                Track your learning progress
              </p>
            </div>
            <div className="w-20"></div> {/* Spacer for centering */}
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Level Card */}
        <div className="bg-white/80 backdrop-blur-sm border border-stone-200 rounded-lg shadow-lg p-8 mb-8">
          <div className="text-center mb-6">
            <div className="w-20 h-20 bg-stone-100 border border-stone-300 rounded-full flex items-center justify-center mx-auto mb-4">
              <Award className="w-10 h-10 text-stone-700" />
            </div>
            <h2 className="text-2xl font-bold text-stone-800 mb-2">
              {levelInfo.title}
            </h2>
            <p className="text-stone-600">Level {levelInfo.level}</p>
          </div>

          <div className="mb-4">
            <div className="flex justify-between text-sm text-stone-600 mb-2">
              <span>Progress to next level</span>
              <span>
                {profile.total_xp} / {levelInfo.nextXp} XP
              </span>
            </div>
            <div className="w-full bg-stone-200 rounded-full h-3">
              <div
                className="bg-stone-400 h-3 rounded-full transition-all duration-300"
                style={{ width: `${progressToNextLevel}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white/80 backdrop-blur-sm border border-stone-200 rounded-lg p-6 shadow-sm">
            <div className="flex items-center space-x-3 mb-3">
              <Trophy className="w-6 h-6 text-stone-600" />
              <span className="text-sm text-stone-600">Total XP</span>
            </div>
            <p className="text-3xl font-bold text-stone-800">
              {profile.total_xp}
            </p>
          </div>

          <div className="bg-white/80 backdrop-blur-sm border border-stone-200 rounded-lg p-6 shadow-sm">
            <div className="flex items-center space-x-3 mb-3">
              <TrendingUp className="w-6 h-6 text-stone-600" />
              <span className="text-sm text-stone-600">Current Streak</span>
            </div>
            <p className="text-3xl font-bold text-stone-800">
              {profile.current_streak}
            </p>
            <p className="text-sm text-stone-500">days</p>
          </div>

          <div className="bg-white/80 backdrop-blur-sm border border-stone-200 rounded-lg p-6 shadow-sm">
            <div className="flex items-center space-x-3 mb-3">
              <Target className="w-6 h-6 text-stone-600" />
              <span className="text-sm text-stone-600">Best Streak</span>
            </div>
            <p className="text-3xl font-bold text-stone-800">
              {profile.best_streak}
            </p>
            <p className="text-sm text-stone-500">days</p>
          </div>

          <div className="bg-white/80 backdrop-blur-sm border border-stone-200 rounded-lg p-6 shadow-sm">
            <div className="flex items-center space-x-3 mb-3">
              <BookOpen className="w-6 h-6 text-stone-600" />
              <span className="text-sm text-stone-600">Progress</span>
            </div>
            <p className="text-3xl font-bold text-stone-800">
              {profile.progress_percentage}%
            </p>
            <p className="text-sm text-stone-500">complete</p>
          </div>
        </div>

        {/* Detailed Stats */}
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white/80 backdrop-blur-sm border border-stone-200 rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-semibold text-stone-800 mb-4 flex items-center space-x-2">
              <Star className="w-5 h-5 text-stone-600" />
              <span>Learning Progress</span>
            </h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-stone-600">Lessons Completed</span>
                <span className="font-semibold text-stone-800">
                  {profile.lessons_completed} / {profile.total_lessons}
                </span>
              </div>
              <div className="w-full bg-stone-200 rounded-full h-2">
                <div
                  className="bg-stone-400 h-2 rounded-full"
                  style={{ width: `${profile.progress_percentage}%` }}
                ></div>
              </div>
            </div>
          </div>

          <div className="bg-white/80 backdrop-blur-sm border border-stone-200 rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-semibold text-stone-800 mb-4 flex items-center space-x-2">
              <TrendingUp className="w-5 h-5 text-stone-600" />
              <span>Streak Status</span>
            </h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-stone-600">Current Streak</span>
                <span className="font-semibold text-stone-800">
                  {profile.current_streak} days
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-stone-600">Best Streak</span>
                <span className="font-semibold text-stone-800">
                  {profile.best_streak} days
                </span>
              </div>
              {profile.current_streak > 0 && (
                <div className="bg-stone-50 border border-stone-200 rounded-lg p-3">
                  <p className="text-sm text-stone-700">
                    🔥 Keep up the great work! You&apos;re on a{" "}
                    {profile.current_streak}-day streak!
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Call to Action */}
        <div className="mt-8 text-center">
          <Link
            href="/"
            className="inline-flex items-center space-x-2 bg-stone-700 hover:bg-stone-800 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200"
          >
            <BookOpen className="w-5 h-5" />
            <span>Continue Learning</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
