/*
 * Lesson progress — THE one business rule for a trainee's progress through a training's content.
 *
 * Every material (text, links, files) of a training is a lesson. A trainee's progress is the share of lessons marked
 * complete, rounded to a whole percent: 0 ⇒ Assigned · 1–99 ⇒ In Progress · 100 ⇒ Completed (see enrollmentRules.ts).
 * Completions of lessons that no longer exist are ignored. With no lessons there is nothing to derive (null).
 */

/** The completed ids that still belong to the training's lessons (order of the lessons). */
export function completedLessonIds(lessonIds: readonly string[], completedIds: readonly string[]): string[] {
  const done = new Set(completedIds);
  return lessonIds.filter((id) => done.has(id));
}

/** 0–100, or `null` when the training has no lessons. */
export function lessonProgressPercent(lessonIds: readonly string[], completedIds: readonly string[]): number | null {
  if (lessonIds.length === 0) return null;
  return Math.round((completedLessonIds(lessonIds, completedIds).length / lessonIds.length) * 100);
}

/** Where "Continue learning" goes: the last lesson visited while unfinished, else the first incomplete one, else the first. */
export function continueLessonId(lessonIds: readonly string[], completedIds: readonly string[], lastId: string | null): string | null {
  if (lessonIds.length === 0) return null;
  const done = new Set(completedIds);
  if (lastId && lessonIds.includes(lastId) && !done.has(lastId)) return lastId;
  return lessonIds.find((id) => !done.has(id)) ?? lessonIds[0]!;
}
