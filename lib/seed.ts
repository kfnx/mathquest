import { db } from "./db";
import { lessons, problems, problemOptions, users, userStats } from "./schema";
import { eq } from "drizzle-orm";

async function seed() {
  console.log("🌱 Seeding database...");

  // Create demo user (ignore if already exists)
  let demoUser;
  try {
    console.log("📝 Creating demo user...");
    demoUser = await db
      .insert(users)
      .values({
        id: "00000000-0000-0000-0000-000000000001",
        name: "Demo User",
        email: "demo@mathquest.com",
      })
      .returning();
    console.log("✅ Demo user created successfully");
  } catch (error) {
    console.log("ℹ️ Demo user already exists, fetching existing user...");
    // User already exists, get the existing user
    try {
      demoUser = await db
        .select()
        .from(users)
        .where(eq(users.id, "00000000-0000-0000-0000-000000000001"))
        .limit(1);
      console.log("✅ Demo user retrieved successfully");
    } catch (fetchError) {
      console.error("❌ Failed to fetch existing demo user:", fetchError);
      throw fetchError;
    }
  }

  // Create user stats for demo user (ignore if already exists)
  try {
    console.log("📊 Creating user stats for demo user...");
    await db.insert(userStats).values({
      userId: demoUser[0].id,
      totalXp: 0,
      currentStreak: 0,
      bestStreak: 0,
    });
    console.log("✅ User stats created successfully");
  } catch (error) {
    console.log("ℹ️ User stats already exist, skipping...");
    console.log("Error details:", error);
  }

  // Create lessons
  const lessonData = [
    {
      id: "00000000-0000-0000-0000-000000000001",
      title: "Basic Arithmetic",
      description: "Master addition and subtraction with fun problems",
      order: 1,
    },
    {
      id: "00000000-0000-0000-0000-000000000002",
      title: "Multiplication Mastery",
      description: "Learn your times tables through interactive practice",
      order: 2,
    },
    {
      id: "00000000-0000-0000-0000-000000000003",
      title: "Division Basics",
      description: "Understand division with simple problems",
      order: 3,
    },
  ];

  try {
    console.log("📚 Creating lessons...");
    await db.insert(lessons).values(lessonData);
    console.log("✅ Lessons created successfully");
  } catch (error) {
    console.log("ℹ️ Lessons already exist, skipping...");
    console.log("Error details:", error);
  }

  // Create problems for Basic Arithmetic
  const arithmeticProblems = [
    {
      id: "00000000-0000-0000-0000-000000000101",
      lessonId: "00000000-0000-0000-0000-000000000001",
      question: "What is 15 + 7?",
      type: "multiple_choice" as const,
      correctAnswer: "22",
      xpReward: 10,
      order: 1,
    },
    {
      id: "00000000-0000-0000-0000-000000000102",
      lessonId: "00000000-0000-0000-0000-000000000001",
      question: "What is 25 - 8?",
      type: "input" as const,
      correctAnswer: "17",
      xpReward: 10,
      order: 2,
    },
    {
      id: "00000000-0000-0000-0000-000000000103",
      lessonId: "00000000-0000-0000-0000-000000000001",
      question: "What is 12 + 19?",
      type: "multiple_choice" as const,
      correctAnswer: "31",
      xpReward: 10,
      order: 3,
    },
    {
      id: "00000000-0000-0000-0000-000000000104",
      lessonId: "00000000-0000-0000-0000-000000000001",
      question: "What is 40 - 15?",
      type: "input" as const,
      correctAnswer: "25",
      xpReward: 10,
      order: 4,
    },
  ];

  try {
    console.log("🔢 Creating arithmetic problems...");
    await db.insert(problems).values(arithmeticProblems);
    console.log("✅ Arithmetic problems created successfully");
  } catch (error) {
    console.log("ℹ️ Arithmetic problems already exist, skipping...");
    console.log("Error details:", error);
  }

  // Create multiple choice options for arithmetic problems
  const arithmeticOptions = [
    {
      id: "00000000-0000-0000-0000-000000000001",
      problemId: "00000000-0000-0000-0000-000000000101",
      text: "20",
      order: 1,
    },
    {
      id: "00000000-0000-0000-0000-000000000002",
      problemId: "00000000-0000-0000-0000-000000000101",
      text: "21",
      order: 2,
    },
    {
      id: "00000000-0000-0000-0000-000000000003",
      problemId: "00000000-0000-0000-0000-000000000101",
      text: "22",
      order: 3,
    },
    {
      id: "00000000-0000-0000-0000-000000000004",
      problemId: "00000000-0000-0000-0000-000000000101",
      text: "23",
      order: 4,
    },
    {
      id: "00000000-0000-0000-0000-000000000005",
      problemId: "00000000-0000-0000-0000-000000000103",
      text: "29",
      order: 1,
    },
    {
      id: "00000000-0000-0000-0000-000000000006",
      problemId: "00000000-0000-0000-0000-000000000103",
      text: "30",
      order: 2,
    },
    {
      id: "00000000-0000-0000-0000-000000000007",
      problemId: "00000000-0000-0000-0000-000000000103",
      text: "31",
      order: 3,
    },
    {
      id: "00000000-0000-0000-0000-000000000008",
      problemId: "00000000-0000-0000-0000-000000000103",
      text: "32",
      order: 4,
    },
  ];

  try {
    console.log("📝 Creating arithmetic problem options...");
    await db.insert(problemOptions).values(arithmeticOptions);
    console.log("✅ Arithmetic problem options created successfully");
  } catch (error) {
    console.log("ℹ️ Arithmetic problem options already exist, skipping...");
    console.log("Error details:", error);
  }

  // Create problems for Multiplication Mastery
  const multiplicationProblems = [
    {
      id: "00000000-0000-0000-0000-000000000201",
      lessonId: "00000000-0000-0000-0000-000000000002",
      question: "What is 6 × 7?",
      type: "multiple_choice" as const,
      correctAnswer: "42",
      xpReward: 15,
      order: 1,
    },
    {
      id: "00000000-0000-0000-0000-000000000202",
      lessonId: "00000000-0000-0000-0000-000000000002",
      question: "What is 8 × 9?",
      type: "input" as const,
      correctAnswer: "72",
      xpReward: 15,
      order: 2,
    },
    {
      id: "00000000-0000-0000-0000-000000000203",
      lessonId: "00000000-0000-0000-0000-000000000002",
      question: "What is 5 × 6?",
      type: "multiple_choice" as const,
      correctAnswer: "30",
      xpReward: 15,
      order: 3,
    },
    {
      id: "00000000-0000-0000-0000-000000000204",
      lessonId: "00000000-0000-0000-0000-000000000002",
      question: "What is 4 × 8?",
      type: "input" as const,
      correctAnswer: "32",
      xpReward: 15,
      order: 4,
    },
  ];

  try {
    console.log("✖️ Creating multiplication problems...");
    await db.insert(problems).values(multiplicationProblems);
    console.log("✅ Multiplication problems created successfully");
  } catch (error) {
    console.log("ℹ️ Multiplication problems already exist, skipping...");
    console.log("Error details:", error);
  }

  // Create multiple choice options for multiplication problems
  const multiplicationOptions = [
    {
      id: "00000000-0000-0000-0000-000000000009",
      problemId: "00000000-0000-0000-0000-000000000201",
      text: "40",
      order: 1,
    },
    {
      id: "00000000-0000-0000-0000-000000000010",
      problemId: "00000000-0000-0000-0000-000000000201",
      text: "41",
      order: 2,
    },
    {
      id: "00000000-0000-0000-0000-000000000011",
      problemId: "00000000-0000-0000-0000-000000000201",
      text: "42",
      order: 3,
    },
    {
      id: "00000000-0000-0000-0000-000000000012",
      problemId: "00000000-0000-0000-0000-000000000201",
      text: "43",
      order: 4,
    },
    {
      id: "00000000-0000-0000-0000-000000000013",
      problemId: "00000000-0000-0000-0000-000000000203",
      text: "28",
      order: 1,
    },
    {
      id: "00000000-0000-0000-0000-000000000014",
      problemId: "00000000-0000-0000-0000-000000000203",
      text: "29",
      order: 2,
    },
    {
      id: "00000000-0000-0000-0000-000000000015",
      problemId: "00000000-0000-0000-0000-000000000203",
      text: "30",
      order: 3,
    },
    {
      id: "00000000-0000-0000-0000-000000000016",
      problemId: "00000000-0000-0000-0000-000000000203",
      text: "31",
      order: 4,
    },
  ];

  try {
    console.log("📝 Creating multiplication problem options...");
    await db.insert(problemOptions).values(multiplicationOptions);
    console.log("✅ Multiplication problem options created successfully");
  } catch (error) {
    console.log("ℹ️ Multiplication problem options already exist, skipping...");
    console.log("Error details:", error);
  }

  // Create problems for Division Basics
  const divisionProblems = [
    {
      id: "00000000-0000-0000-0000-000000000301",
      lessonId: "00000000-0000-0000-0000-000000000003",
      question: "What is 24 ÷ 6?",
      type: "multiple_choice" as const,
      correctAnswer: "4",
      xpReward: 20,
      order: 1,
    },
    {
      id: "00000000-0000-0000-0000-000000000302",
      lessonId: "00000000-0000-0000-0000-000000000003",
      question: "What is 35 ÷ 7?",
      type: "input" as const,
      correctAnswer: "5",
      xpReward: 20,
      order: 2,
    },
    {
      id: "00000000-0000-0000-0000-000000000303",
      lessonId: "00000000-0000-0000-0000-000000000003",
      question: "What is 18 ÷ 3?",
      type: "multiple_choice" as const,
      correctAnswer: "6",
      xpReward: 20,
      order: 3,
    },
    {
      id: "00000000-0000-0000-0000-000000000304",
      lessonId: "00000000-0000-0000-0000-000000000003",
      question: "What is 28 ÷ 4?",
      type: "input" as const,
      correctAnswer: "7",
      xpReward: 20,
      order: 4,
    },
  ];

  try {
    console.log("➗ Creating division problems...");
    await db.insert(problems).values(divisionProblems);
    console.log("✅ Division problems created successfully");
  } catch (error) {
    console.log("ℹ️ Division problems already exist, skipping...");
    console.log("Error details:", error);
  }

  // Create multiple choice options for division problems
  const divisionOptions = [
    {
      id: "00000000-0000-0000-0000-000000000017",
      problemId: "00000000-0000-0000-0000-000000000301",
      text: "3",
      order: 1,
    },
    {
      id: "00000000-0000-0000-0000-000000000018",
      problemId: "00000000-0000-0000-0000-000000000301",
      text: "4",
      order: 2,
    },
    {
      id: "00000000-0000-0000-0000-000000000019",
      problemId: "00000000-0000-0000-0000-000000000301",
      text: "5",
      order: 3,
    },
    {
      id: "00000000-0000-0000-0000-000000000020",
      problemId: "00000000-0000-0000-0000-000000000301",
      text: "6",
      order: 4,
    },
    {
      id: "00000000-0000-0000-0000-000000000021",
      problemId: "00000000-0000-0000-0000-000000000303",
      text: "5",
      order: 1,
    },
    {
      id: "00000000-0000-0000-0000-000000000022",
      problemId: "00000000-0000-0000-0000-000000000303",
      text: "6",
      order: 2,
    },
    {
      id: "00000000-0000-0000-0000-000000000023",
      problemId: "00000000-0000-0000-0000-000000000303",
      text: "7",
      order: 3,
    },
    {
      id: "00000000-0000-0000-0000-000000000024",
      problemId: "00000000-0000-0000-0000-000000000303",
      text: "8",
      order: 4,
    },
  ];

  try {
    console.log("📝 Creating division problem options...");
    await db.insert(problemOptions).values(divisionOptions);
    console.log("✅ Division problem options created successfully");
  } catch (error) {
    console.log("ℹ️ Division problem options already exist, skipping...");
    console.log("Error details:", error);
  }

  // Verify data was inserted
  console.log("🔍 Verifying seeded data...");
  try {
    const lessonCount = await db.select().from(lessons);
    const problemCount = await db.select().from(problems);
    const optionCount = await db.select().from(problemOptions);
    const userCount = await db.select().from(users);
    const statsCount = await db.select().from(userStats);

    console.log(`📊 Database summary:`);
    console.log(`   - Lessons: ${lessonCount.length}`);
    console.log(`   - Problems: ${problemCount.length}`);
    console.log(`   - Problem Options: ${optionCount.length}`);
    console.log(`   - Users: ${userCount.length}`);
    console.log(`   - User Stats: ${statsCount.length}`);
  } catch (error) {
    console.error("❌ Failed to verify seeded data:", error);
  }

  console.log("✅ Database seeded successfully!");
}

seed()
  .catch((error) => {
    console.error("❌ Seeding failed:", error);
    process.exit(1);
  })
  .finally(() => {
    process.exit(0);
  });
