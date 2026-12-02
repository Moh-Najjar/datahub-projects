import { http } from '@/core/api/http';
import { backendEnrollmentStatus } from '@/core/api/academyStatus';
import { completedLessonIds, lessonProgressPercent } from '@/core/utils/lessonProgress';
import type { LessonProgressDto, LessonProgressQuery, SetLessonCompletedInput, VisitLessonInput } from '../types/lessonProgress';

/*
 * Lesson progress on the real backend. The Academy API has no per-lesson endpoints (2026-12-02), so which lessons a
 * trainee finished is kept in this browser (`localStorage`, per enrollment — ids only, never tokens), and the overall
 * percentage is pushed to the enrollment (`PUT /academy/enrollments/{id}/progress`) so managers, rankings and
 * certificates see it. Completing the last lesson also completes the enrollment and asks for the certificate, like a
 * manager would. Those pushes are best-effort: if the backend refuses a learner, the lessons are still tracked here.
 */

const STORAGE_PREFIX = 'datahub-trainee.lessons.';
const ENROLLMENTS = '/api/v1/academy/enrollments';

interface Stored {
  completed: string[];
  last: string | null;
}

function read(enrollmentId: string): Stored {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_PREFIX + enrollmentId) ?? 'null') as Partial<Stored> | null;
    return { completed: Array.isArray(parsed?.completed) ? parsed.completed.filter((id): id is string => typeof id === 'string') : [], last: typeof parsed?.last === 'string' ? parsed.last : null };
  } catch {
    return { completed: [], last: null };
  }
}

function write(enrollmentId: string, value: Stored): void {
  try {
    localStorage.setItem(STORAGE_PREFIX + enrollmentId, JSON.stringify(value));
  } catch {
    // Storage unavailable: progress then lasts for this page visit only.
  }
}

export const lessonProgressHttpApi = {
  async get({ trainingId, enrollmentId, lessonIds }: LessonProgressQuery): Promise<LessonProgressDto> {
    if (!enrollmentId) return { trainingId, enrollmentId: null, completedIds: [], lastLessonId: null };
    const stored = read(enrollmentId);
    return { trainingId, enrollmentId, completedIds: completedLessonIds(lessonIds, stored.completed), lastLessonId: stored.last && lessonIds.includes(stored.last) ? stored.last : null };
  },

  async setCompleted(input: SetLessonCompletedInput): Promise<LessonProgressDto> {
    const stored = read(input.enrollmentId);
    const done = new Set(stored.completed);
    if (input.completed) done.add(input.lessonId);
    else done.delete(input.lessonId);
    const next: Stored = { completed: [...done], last: input.lessonId };
    write(input.enrollmentId, next);

    const percent = lessonProgressPercent(input.lessonIds, next.completed);
    if (percent !== null) {
      try {
        await http.put(`${ENROLLMENTS}/${input.enrollmentId}/progress`, { progressPercentage: percent });
        if (percent === 100) {
          await http.put(`${ENROLLMENTS}/${input.enrollmentId}`, { status: backendEnrollmentStatus.completed, completedAtUtc: new Date().toISOString() });
          await http.post(`${ENROLLMENTS}/${input.enrollmentId}/certificate`).catch(() => undefined);
        }
      } catch {
        // The learner may not be allowed to change an enrollment; the lessons stay tracked in this browser.
      }
    }
    return { trainingId: input.trainingId, enrollmentId: input.enrollmentId, completedIds: completedLessonIds(input.lessonIds, next.completed), lastLessonId: input.lessonId };
  },

  async visit(input: VisitLessonInput): Promise<LessonProgressDto> {
    const stored = read(input.enrollmentId);
    write(input.enrollmentId, { ...stored, last: input.lessonId });
    return { trainingId: input.trainingId, enrollmentId: input.enrollmentId, completedIds: completedLessonIds(input.lessonIds, stored.completed), lastLessonId: input.lessonId };
  },
};
