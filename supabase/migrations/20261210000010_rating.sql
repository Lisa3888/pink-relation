-- The rating after each question now depends on the question's depth (docs/feedback.md):
-- one number 1-5 per question, its meaning given by questions.depth. Rename keeps existing values.
alter table public.user_questions rename column clarity to rating;
