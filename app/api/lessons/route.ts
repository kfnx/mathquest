import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { lessons, userProgress } from "@/lib/schema";
import { eq } from "drizzle-orm";

const DEMO_USER_ID = "00000000-0000-0000-0000-000000000001";

export async function GET() {
  try {
    // Get all lessons
    const allLessons = await db.select().from(lessons).orderBy(lessons.order);

    // Get user progress for demo user
    const userProgressData = await db
      .select()
      .from(userProgress)
      .where(eq(userProgress.userId, DEMO_USER_ID));

    // Create a map of lesson progress
    const progressMap = new Map(
      userProgressData.map((progress) => [progress.lessonId, progress]),
    );

    // Combine lessons with progress data
    const lessonsWithProgress = allLessons.map((lesson) => {
      const progress = progressMap.get(lesson.id);
      return {
        id: lesson.id,
        title: lesson.title,
        description: lesson.description,
        order: lesson.order,
        progress: progress
          ? progress.completedProblems / progress.totalProblems
          : 0,
        isCompleted: progress?.isCompleted || false,
        completedProblems: progress?.completedProblems || 0,
        totalProblems: progress?.totalProblems || 0,
      };
    });

    return NextResponse.json(lessonsWithProgress);
  } catch (error) {
    console.error("Error fetching lessons:", error);
    return NextResponse.json(
      { error: "InternalServerError", message: "Failed to fetch lessons" },
      { status: 500 },
    );
  }
}
