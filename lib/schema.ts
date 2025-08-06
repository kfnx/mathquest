import {
  timestamp,
  pgTable,
  text,
  primaryKey,
  integer,
  uuid,
  boolean,
  json,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import type { AdapterAccount } from "next-auth/adapters";

export const users = pgTable(
  "users",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    name: text("name"),
    email: text("email").notNull(),
    emailVerified: timestamp("emailVerified", { mode: "date" }),
    image: text("image"),
  },
  (table) => [uniqueIndex("users_email_idx").on(table.email)],
);

export const accounts = pgTable(
  "account",
  {
    userId: uuid("userId")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: text("type").$type<AdapterAccount["type"]>().notNull(),
    provider: text("provider").notNull(),
    providerAccountId: text("providerAccountId").notNull(),
    refresh_token: text("refresh_token"),
    access_token: text("access_token"),
    expires_at: integer("expires_at"),
    token_type: text("token_type"),
    scope: text("scope"),
    id_token: text("id_token"),
    session_state: text("session_state"),
  },
  (account) => [
    primaryKey({
      columns: [account.provider, account.providerAccountId],
    }),
  ],
);

export const sessions = pgTable(
  "session",
  {
    sessionToken: text("sessionToken").primaryKey(),
    userId: uuid("userId")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expires: timestamp("expires", { mode: "date" }).notNull(),
  },
  (table) => [
    index("sessions_userId_idx").on(table.userId),
    index("sessions_expires_idx").on(table.expires),
  ],
);

export const verificationTokens = pgTable(
  "verificationToken",
  {
    identifier: text("identifier").notNull(),
    token: text("token").notNull(),
    expires: timestamp("expires", { mode: "date" }).notNull(),
  },
  (vt) => [primaryKey({ columns: [vt.identifier, vt.token] })],
);

// MathQuest specific tables
export const lessons = pgTable(
  "lessons",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    title: text("title").notNull(),
    description: text("description").notNull(),
    order: integer("order").notNull(),
    createdAt: timestamp("created_at", { mode: "date" }).defaultNow(),
  },
  (table) => [
    uniqueIndex("lessons_order_idx").on(table.order),
    index("lessons_created_at_idx").on(table.createdAt),
  ],
);

export const problems = pgTable(
  "problems",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    lessonId: uuid("lesson_id")
      .notNull()
      .references(() => lessons.id, { onDelete: "cascade" }),
    question: text("question").notNull(),
    type: text("type", { enum: ["multiple_choice", "input"] }).notNull(),
    correctAnswer: text("correct_answer").notNull(),
    xpReward: integer("xp_reward").notNull().default(10),
    order: integer("order").notNull(),
    createdAt: timestamp("created_at", { mode: "date" }).defaultNow(),
  },
  (table) => [
    index("problems_lesson_id_idx").on(table.lessonId),
    index("problems_lesson_order_idx").on(table.lessonId, table.order),
    index("problems_type_idx").on(table.type),
  ],
);

export const problemOptions = pgTable(
  "problem_options",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    problemId: uuid("problem_id")
      .notNull()
      .references(() => problems.id, { onDelete: "cascade" }),
    text: text("text").notNull(),
    order: integer("order").notNull(),
    createdAt: timestamp("created_at", { mode: "date" }).defaultNow(),
  },
  (table) => [
    index("problem_options_problem_id_idx").on(table.problemId),
    index("problem_options_problem_order_idx").on(table.problemId, table.order),
  ],
);

export const userProgress = pgTable(
  "user_progress",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    lessonId: uuid("lesson_id")
      .notNull()
      .references(() => lessons.id, { onDelete: "cascade" }),
    completedProblems: integer("completed_problems").notNull().default(0),
    totalProblems: integer("total_problems").notNull(),
    isCompleted: boolean("is_completed").notNull().default(false),
    lastActivityAt: timestamp("last_activity_at", {
      mode: "date",
    }).defaultNow(),
    createdAt: timestamp("created_at", { mode: "date" }).defaultNow(),
    updatedAt: timestamp("updated_at", { mode: "date" }).defaultNow(),
  },
  (table) => [
    uniqueIndex("user_progress_user_lesson_idx").on(
      table.userId,
      table.lessonId,
    ),
    index("user_progress_user_id_idx").on(table.userId),
    index("user_progress_lesson_id_idx").on(table.lessonId),
    index("user_progress_completed_idx").on(table.isCompleted),
    index("user_progress_activity_idx").on(table.lastActivityAt),
  ],
);

export const submissions = pgTable(
  "submissions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    attemptId: text("attempt_id").notNull(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    lessonId: uuid("lesson_id")
      .notNull()
      .references(() => lessons.id, { onDelete: "cascade" }),
    answers: json("answers").notNull(),
    correctCount: integer("correct_count").notNull(),
    earnedXp: integer("earned_xp").notNull(),
    submittedAt: timestamp("submitted_at", { mode: "date" }).defaultNow(),
  },
  (table) => [
    uniqueIndex("submissions_attempt_id_idx").on(table.attemptId),
    index("submissions_user_id_idx").on(table.userId),
    index("submissions_lesson_id_idx").on(table.lessonId),
    index("submissions_submitted_at_idx").on(table.submittedAt),
    index("submissions_user_lesson_idx").on(table.userId, table.lessonId),
  ],
);

export const userStats = pgTable(
  "user_stats",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    totalXp: integer("total_xp").notNull().default(0),
    currentStreak: integer("current_streak").notNull().default(0),
    bestStreak: integer("best_streak").notNull().default(0),
    lastActivityDate: timestamp("last_activity_date", { mode: "date" }),
    createdAt: timestamp("created_at", { mode: "date" }).defaultNow(),
    updatedAt: timestamp("updated_at", { mode: "date" }).defaultNow(),
  },
  (table) => [
    uniqueIndex("user_stats_user_id_idx").on(table.userId),
    index("user_stats_total_xp_idx").on(table.totalXp),
    index("user_stats_current_streak_idx").on(table.currentStreak),
    index("user_stats_activity_date_idx").on(table.lastActivityDate),
  ],
);
