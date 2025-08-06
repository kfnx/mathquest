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

const DEMO_USER_ID = "00000000-0000-0000-0000-000000000001";

interface Answer {
  problem_id: string;
  option_id?: string;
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
    if (!lessonId) {
      return NextResponse.json(
        { error: "Validation", message: "Invalid lesson ID" },
        { status: 400 },
      );
    }

    const body: SubmitRequest = await request.json();

    // Validation
    if (!body.attempt_id || !body.answers || body.answers.length === 0) {
      return NextResponse.json(
        { error: "Validation", message: "attempt_id and answers are required" },
        { status: 400 },
      );
    }

    // Check if this attempt was already processed (idempotency)
    const existingSubmission = await db
      .select()
      .from(submissions)
      .where(eq(submissions.attemptId, body.attempt_id))
      .limit(1);

    if (existingSubmission.length > 0) {
      // Return the same result without processing again
      const submission = existingSubmission[0];
      const userStatsData = await db
        .select()
        .from(userStats)
        .where(eq(userStats.userId, DEMO_USER_ID))
        .limit(1);

      return NextResponse.json({
        correct_count: submission.correctCount,
        earned_xp: submission.earnedXp,
        new_total_xp: userStatsData[0]?.totalXp || 0,
        streak: {
          current: userStatsData[0]?.currentStreak || 0,
          best: userStatsData[0]?.bestStreak || 0,
        },
        lesson_progress: 0, // Will be calculated below
      });
    }

    // Get lesson problems with correct answers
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
    const submittedProblemIds = body.answers.map((a) => a.problem_id);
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
      const problem = lessonProblems.find((p) => p.id === answer.problem_id);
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
          (opt: { id: string }) => opt.id === answer.option_id,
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

    // Get current user stats
    const userStatsData = await db
      .select()
      .from(userStats)
      .where(eq(userStats.userId, DEMO_USER_ID))
      .limit(1);

    let currentStats = userStatsData[0];
    if (!currentStats) {
      // Create user stats if they don't exist
      currentStats = await db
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
    // let shouldIncrementStreak = false;

    if (currentStats.lastActivityDate) {
      const lastActivity = new Date(currentStats.lastActivityDate);
      lastActivity.setUTCHours(0, 0, 0, 0);

      const daysDiff = Math.floor(
        (today.getTime() - lastActivity.getTime()) / (1000 * 60 * 60 * 24),
      );

      if (daysDiff === 1) {
        // Consecutive day
        newStreak = currentStats.currentStreak + 1;
        // shouldIncrementStreak = true;
      } else if (daysDiff > 1) {
        // Missed a day, reset streak
        newStreak = 1;
        // shouldIncrementStreak = true;
      }
      // If daysDiff === 0, same day, don't increment streak
    } else {
      // First time activity
      newStreak = 1;
      // shouldIncrementStreak = true;
    }

    const newTotalXp = currentStats.totalXp + earnedXp;
    const newBestStreak = Math.max(currentStats.bestStreak, newStreak);

    // Update user stats
    await db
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
    await db.insert(submissions).values({
      attemptId: body.attempt_id,
      userId: DEMO_USER_ID,
      lessonId,
      answers: body.answers,
      correctCount,
      earnedXp,
    });

    // Update lesson progress
    const progressData = await db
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
      await db.insert(userProgress).values({
        userId: DEMO_USER_ID,
        lessonId,
        completedProblems: correctCount,
        totalProblems,
        isCompleted,
        lastActivityAt: new Date(),
      });
    } else {
      // Update existing progress
      await db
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

    const lessonProgress = correctCount / totalProblems;

    return NextResponse.json({
      correct_count: correctCount,
      earned_xp: earnedXp,
      new_total_xp: newTotalXp,
      streak: {
        current: newStreak,
        best: newBestStreak,
      },
      lesson_progress: lessonProgress,
    });
  } catch (error) {
    console.error("Error submitting answers:", error);
    return NextResponse.json(
      { error: "InternalServerError", message: "Failed to submit answers" },
      { status: 500 },
    );
  }
}
