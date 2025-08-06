ALTER TABLE "submissions" DROP CONSTRAINT "submissions_attempt_id_unique";--> statement-breakpoint
ALTER TABLE "user_stats" DROP CONSTRAINT "user_stats_user_id_unique";--> statement-breakpoint
ALTER TABLE "problem_options" DROP CONSTRAINT "problem_options_problem_id_problems_id_fk";
--> statement-breakpoint
ALTER TABLE "problems" DROP CONSTRAINT "problems_lesson_id_lessons_id_fk";
--> statement-breakpoint
ALTER TABLE "submissions" DROP CONSTRAINT "submissions_user_id_users_id_fk";
--> statement-breakpoint
ALTER TABLE "submissions" DROP CONSTRAINT "submissions_lesson_id_lessons_id_fk";
--> statement-breakpoint
ALTER TABLE "user_progress" DROP CONSTRAINT "user_progress_user_id_users_id_fk";
--> statement-breakpoint
ALTER TABLE "user_progress" DROP CONSTRAINT "user_progress_lesson_id_lessons_id_fk";
--> statement-breakpoint
ALTER TABLE "user_stats" DROP CONSTRAINT "user_stats_user_id_users_id_fk";
--> statement-breakpoint
ALTER TABLE "problem_options" ADD CONSTRAINT "problem_options_problem_id_problems_id_fk" FOREIGN KEY ("problem_id") REFERENCES "public"."problems"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "problems" ADD CONSTRAINT "problems_lesson_id_lessons_id_fk" FOREIGN KEY ("lesson_id") REFERENCES "public"."lessons"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "submissions" ADD CONSTRAINT "submissions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "submissions" ADD CONSTRAINT "submissions_lesson_id_lessons_id_fk" FOREIGN KEY ("lesson_id") REFERENCES "public"."lessons"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_progress" ADD CONSTRAINT "user_progress_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_progress" ADD CONSTRAINT "user_progress_lesson_id_lessons_id_fk" FOREIGN KEY ("lesson_id") REFERENCES "public"."lessons"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_stats" ADD CONSTRAINT "user_stats_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "lessons_order_idx" ON "lessons" USING btree ("order");--> statement-breakpoint
CREATE INDEX "lessons_created_at_idx" ON "lessons" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "problem_options_problem_id_idx" ON "problem_options" USING btree ("problem_id");--> statement-breakpoint
CREATE INDEX "problem_options_problem_order_idx" ON "problem_options" USING btree ("problem_id","order");--> statement-breakpoint
CREATE INDEX "problems_lesson_id_idx" ON "problems" USING btree ("lesson_id");--> statement-breakpoint
CREATE INDEX "problems_lesson_order_idx" ON "problems" USING btree ("lesson_id","order");--> statement-breakpoint
CREATE INDEX "problems_type_idx" ON "problems" USING btree ("type");--> statement-breakpoint
CREATE INDEX "sessions_userId_idx" ON "session" USING btree ("userId");--> statement-breakpoint
CREATE INDEX "sessions_expires_idx" ON "session" USING btree ("expires");--> statement-breakpoint
CREATE UNIQUE INDEX "submissions_attempt_id_idx" ON "submissions" USING btree ("attempt_id");--> statement-breakpoint
CREATE INDEX "submissions_user_id_idx" ON "submissions" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "submissions_lesson_id_idx" ON "submissions" USING btree ("lesson_id");--> statement-breakpoint
CREATE INDEX "submissions_submitted_at_idx" ON "submissions" USING btree ("submitted_at");--> statement-breakpoint
CREATE INDEX "submissions_user_lesson_idx" ON "submissions" USING btree ("user_id","lesson_id");--> statement-breakpoint
CREATE UNIQUE INDEX "user_progress_user_lesson_idx" ON "user_progress" USING btree ("user_id","lesson_id");--> statement-breakpoint
CREATE INDEX "user_progress_user_id_idx" ON "user_progress" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "user_progress_lesson_id_idx" ON "user_progress" USING btree ("lesson_id");--> statement-breakpoint
CREATE INDEX "user_progress_completed_idx" ON "user_progress" USING btree ("is_completed");--> statement-breakpoint
CREATE INDEX "user_progress_activity_idx" ON "user_progress" USING btree ("last_activity_at");--> statement-breakpoint
CREATE UNIQUE INDEX "user_stats_user_id_idx" ON "user_stats" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "user_stats_total_xp_idx" ON "user_stats" USING btree ("total_xp");--> statement-breakpoint
CREATE INDEX "user_stats_current_streak_idx" ON "user_stats" USING btree ("current_streak");--> statement-breakpoint
CREATE INDEX "user_stats_activity_date_idx" ON "user_stats" USING btree ("last_activity_date");--> statement-breakpoint
CREATE UNIQUE INDEX "users_email_idx" ON "users" USING btree ("email");