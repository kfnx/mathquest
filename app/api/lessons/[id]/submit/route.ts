import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import {
  problems,
  problemOptions,
  submissions,
  userProgress,
  userStats,
} from "@/lib/schema";
import { eq, and } from "drizzle-orm";

function isValidUUID(uuid: string): boolean {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return uuidRegex.test(uuid);
}

const DEMO_USER_ID = "00000000-0000-0000-0000-000000000001";

interface Answer {
  problem_id: string | number;
  option_id?: string | number;
  value?: string;
}

interface SubmitRequest {
  attempt_id: string;
  answers: Answer[];
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id: lessonId } = await params;

    if (!lessonId || !isValidUUID(lessonId)) {
      return NextResponse.json(
        { error: "Validation", message: "Invalid lesson ID" },
        { status: 400 },
      );
    }

    let body: SubmitRequest;
    try {
      body = await request.json();
    } catch (error) {
      return NextResponse.json(
        { error: "Validation", message: "Invalid JSON in request body" },
        { status: 400 },
      );
    }

    // Validation
    if (!body || !body.attempt_id) {
      return NextResponse.json(
        { error: "Validation", message: "attempt_id is required" },
        { status: 400 },
      );
    }

    if (!body.answers || body.answers.length === 0) {
      return NextResponse.json(
        { error: "Validation", message: "answers must be non-empty" },
        { status: 400 },
      );
    }

    // Get lesson problems with correct answers (outside transaction for validation)
    const lessonProblems = await db
      .select()
      .from(problems)
      .where(eq(problems.lessonId, lessonId))
      .orderBy(problems.order);

    if (lessonProblems.length === 0) {
      return NextResponse.json(
        { error: "LessonNotFound", message: "Lesson not found" },
        { status: 404 },
      );
    }

    // Validate that all submitted problems exist
    const submittedProblemIds = body.answers.map((a) => String(a.problem_id));
    const validProblemIds = lessonProblems.map((p) => p.id);

    for (const problemId of submittedProblemIds) {
      if (!validProblemIds.includes(problemId)) {
        return NextResponse.json(
          {
            error: "InvalidProblem",
            message: `Problem ${problemId} not found`,
          },
          { status: 422 },
        );
      }
    }

    // Calculate correct answers and XP
    let correctCount = 0;
    let earnedXp = 0;

    for (const answer of body.answers) {
      const problem = lessonProblems.find((p) => p.id === String(answer.problem_id));
      if (!problem) continue;

      let isCorrect = false;
      if (problem.type === "multiple_choice" && answer.option_id) {
        // For multiple choice, we need to get the option text and compare with correct answer
        const options = await db
          .select()
          .from(problemOptions)
          .where(eq(problemOptions.problemId, problem.id))
          .orderBy(problemOptions.order);

        const selectedOption = options.find(
          (opt: { id: string }) => opt.id === String(answer.option_id),
        );
        isCorrect = selectedOption?.text === problem.correctAnswer;
      } else if (problem.type === "input" && answer.value) {
        isCorrect = answer.value.trim() === problem.correctAnswer;
      }

      if (isCorrect) {
        correctCount++;
        earnedXp += problem.xpReward;
      }
    }

    // Execute all database operations in a transaction
    const result = await db.transaction(async (tx) => {
      // Check if this attempt was already processed (idempotency) - now in transaction
      const existingSubmission = await tx
        .select()
        .from(submissions)
        .where(eq(submissions.attemptId, body.attempt_id))
        .limit(1);

      if (existingSubmission.length > 0) {
        throw new Error("DUPLICATE_ATTEMPT");
      }

      // Get current user stats
      const userStatsData = await tx
        .select()
        .from(userStats)
        .where(eq(userStats.userId, DEMO_USER_ID))
        .limit(1);

      let currentStats = userStatsData[0];
      if (!currentStats) {
        // Create user stats if they don't exist
        currentStats = await tx
          .insert(userStats)
          .values({
            userId: DEMO_USER_ID,
            totalXp: 0,
            currentStreak: 0,
            bestStreak: 0,
          })
          .returning()
          .then((res) => res[0]);
      }

      // Calculate streak
      const today = new Date();
      today.setUTCHours(0, 0, 0, 0);

      let newStreak = currentStats.currentStreak;

      if (currentStats.lastActivityDate) {
        const lastActivity = new Date(currentStats.lastActivityDate);
        lastActivity.setUTCHours(0, 0, 0, 0);

        const daysDiff = Math.floor(
          (today.getTime() - lastActivity.getTime()) / (1000 * 60 * 60 * 24),
        );

        if (daysDiff === 1) {
          // Consecutive day
          newStreak = currentStats.currentStreak + 1;
        } else if (daysDiff > 1) {
          // Missed a day, reset streak
          newStreak = 1;
        }
        // If daysDiff === 0, same day, don't increment streak
      } else {
        // First time activity
        newStreak = 1;
      }

      const newTotalXp = currentStats.totalXp + earnedXp;
      const newBestStreak = Math.max(currentStats.bestStreak, newStreak);

      // Update user stats
      await tx
        .update(userStats)
        .set({
          totalXp: newTotalXp,
          currentStreak: newStreak,
          bestStreak: newBestStreak,
          lastActivityDate: today,
          updatedAt: new Date(),
        })
        .where(eq(userStats.userId, DEMO_USER_ID));

      // Save submission for idempotency
      await tx.insert(submissions).values({
        attemptId: body.attempt_id,
        userId: DEMO_USER_ID,
        lessonId,
        answers: body.answers,
        correctCount,
        earnedXp,
      });

      // Update lesson progress
      const progressData = await tx
        .select()
        .from(userProgress)
        .where(
          and(
            eq(userProgress.userId, DEMO_USER_ID),
            eq(userProgress.lessonId, lessonId),
          ),
        )
        .limit(1);

      const totalProblems = lessonProblems.length;
      const isCompleted = correctCount === totalProblems;

      if (progressData.length === 0) {
        // Create new progress record
        await tx.insert(userProgress).values({
          userId: DEMO_USER_ID,
          lessonId,
          completedProblems: correctCount,
          totalProblems,
          isCompleted,
          lastActivityAt: new Date(),
        });
      } else {
        // Update existing progress
        await tx
          .update(userProgress)
          .set({
            completedProblems: correctCount,
            totalProblems,
            isCompleted,
            lastActivityAt: new Date(),
            updatedAt: new Date(),
          })
          .where(
            and(
              eq(userProgress.userId, DEMO_USER_ID),
              eq(userProgress.lessonId, lessonId),
            ),
          );
      }

      return {
        correctCount,
        earnedXp,
        newTotalXp,
        newStreak,
        newBestStreak,
        totalProblems,
      };
    });

    const lessonProgress = result.correctCount / result.totalProblems;

    return NextResponse.json({
      correct_count: result.correctCount,
      earned_xp: result.earnedXp,
      new_total_xp: result.newTotalXp,
      streak: {
        current: result.newStreak,
        best: result.newBestStreak,
      },
      lesson_progress: lessonProgress,
    });
  } catch (error) {
    console.error("Error submitting answers:", error);
    
    // Handle specific transaction errors
    if (error instanceof Error && error.message === "DUPLICATE_ATTEMPT") {
      return NextResponse.json(
        { error: "DuplicateAttempt", message: "This attempt_id was already processed" },
        { status: 409 },
      );
    }

    return NextResponse.json(
      { error: "InternalServerError", message: "Failed to submit answers" },
      { status: 500 },
    );
  }
}
