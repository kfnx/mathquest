import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { lessons, problems, problemOptions } from "@/lib/schema";
import { eq, inArray } from "drizzle-orm";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id: lessonId } = await params;
    if (!lessonId) {
      return NextResponse.json(
        { error: "Validation", message: "Invalid lesson ID" },
        { status: 400 },
      );
    }

    // Get lesson
    const lesson = await db
      .select()
      .from(lessons)
      .where(eq(lessons.id, lessonId))
      .limit(1);

    if (lesson.length === 0) {
      return NextResponse.json(
        { error: "LessonNotFound", message: "Lesson not found" },
        { status: 404 },
      );
    }

    // Get problems for this lesson
    const lessonProblems = await db
      .select()
      .from(problems)
      .where(eq(problems.lessonId, lessonId))
      .orderBy(problems.order);

    // Get options for multiple choice problems
    const problemIds = lessonProblems.map((p) => p.id);
    const options = await db
      .select()
      .from(problemOptions)
      .where(inArray(problemOptions.problemId, problemIds))
      .orderBy(problemOptions.order);

    // Group options by problem ID
    const optionsMap = new Map();
    for (const option of options) {
      if (!optionsMap.has(option.problemId)) {
        optionsMap.set(option.problemId, []);
      }
      optionsMap.get(option.problemId).push(option);
    }

    // Combine problems with their options (without correct answers)
    const problemsWithOptions = lessonProblems.map((problem) => {
      const problemOptions = optionsMap.get(problem.id) || [];
      return {
        id: problem.id,
        question: problem.question,
        type: problem.type,
        order: problem.order,
        options: problemOptions.map((opt: { id: number; text: string }) => ({
          id: opt.id,
          text: opt.text,
        })),
      };
    });

    return NextResponse.json({
      id: lesson[0].id,
      title: lesson[0].title,
      description: lesson[0].description,
      problems: problemsWithOptions,
    });
  } catch (error) {
    console.error("Error fetching lesson:", error);
    return NextResponse.json(
      { error: "InternalServerError", message: "Failed to fetch lesson" },
      { status: 500 },
    );
  }
}
