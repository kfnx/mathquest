import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { userStats, userProgress, lessons } from "@/lib/schema";
import { eq } from "drizzle-orm";

const DEMO_USER_ID = "00000000-0000-0000-0000-000000000001";

export async function GET() {
  try {
    // Get user stats
    const userStatsData = await db
      .select()
      .from(userStats)
      .where(eq(userStats.userId, DEMO_USER_ID))
      .limit(1);

    if (userStatsData.length === 0) {
      return NextResponse.json({
        total_xp: 0,
        current_streak: 0,
        best_streak: 0,
        progress_percentage: 0,
        lessons_completed: 0,
        total_lessons: 0,
      });
    }

    const stats = userStatsData[0];

    // Get all lessons
    const allLessons = await db.select().from(lessons);

    // Get user progress for all lessons
    const userProgressData = await db
      .select()
      .from(userProgress)
      .where(eq(userProgress.userId, DEMO_USER_ID));

    // Calculate overall progress
    const completedLessons = userProgressData.filter(
      (p) => p.isCompleted,
    ).length;
    const totalLessons = allLessons.length;
    const progressPercentage =
      totalLessons > 0 ? (completedLessons / totalLessons) * 100 : 0;

    return NextResponse.json({
      total_xp: stats.totalXp,
      current_streak: stats.currentStreak,
      best_streak: stats.bestStreak,
      progress_percentage: Math.round(progressPercentage),
      lessons_completed: completedLessons,
      total_lessons: totalLessons,
    });
  } catch (error) {
    console.error("Error fetching profile:", error);
    return NextResponse.json(
      { error: "InternalServerError", message: "Failed to fetch profile" },
      { status: 500 },
    );
  }
}
