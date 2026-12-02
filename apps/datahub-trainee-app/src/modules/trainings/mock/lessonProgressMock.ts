import { forbidden, notFound } from '@/core/api/mock/access';
import { recordActivity } from '@/core/api/mock/activityLog';
import type { DbEnrollment, DbLessonProgress } from '@/core/api/mock/dbTypes';
import { commit, db, newId } from '@/core/api/mock/mockDatabase';
import { completedLessonIds, lessonProgressPercent } from '@/core/utils/lessonProgress';
import { withProgress } from '@/core/utils/enrollmentRules';
import type { LessonProgressDto, LessonProgressQuery, SetLessonCompletedInput, VisitLessonInput } from '../types/lessonProgress';
import { viewTraining } from './contentAccess';

/*
 * Simulated lesson-progress backend. A trainee marks the lessons (materials) of a training they are enrolled in as
 * complete; their enrollment's progress is then recalculated by the ONE rule in core/utils/lessonProgress.ts and the
 * enrollment status follows (core/utils/enrollmentRules.ts: 0 Assigned · 1–99 In Progress · 100 Completed, which also
 * makes the certificate available). Only the caller's OWN enrollment is ever touched; staff track nothing.
 */

function lessonIdsOf(trainingId: string): string[] {
  return db()
    .materials.filter((m) => m.trainingId === trainingId)
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((m) => m.id);
}

function ownEnrollment(userId: string, trainingId: string): DbEnrollment | undefined {
  return db().enrollments.find((e) => e.userId === userId && e.trainingId === trainingId);
}

function recordOf(enrollment: DbEnrollment): DbLessonProgress {
  const database = db();
  let record = database.lessonProgress.find((p) => p.enrollmentId === enrollment.id);
  if (!record) {
    record = { id: newId('lpr'), enrollmentId: enrollment.id, trainingId: enrollment.trainingId, userId: enrollment.userId, completedMaterialIds: [], lastMaterialId: null };
    database.lessonProgress.push(record);
  }
  return record;
}

function toDto(trainingId: string, enrollment: DbEnrollment | undefined): LessonProgressDto {
  const record = enrollment ? db().lessonProgress.find((p) => p.enrollmentId === enrollment.id) : undefined;
  const lessons = lessonIdsOf(trainingId);
  return {
    trainingId,
    enrollmentId: enrollment?.id ?? null,
    completedIds: completedLessonIds(lessons, record?.completedMaterialIds ?? []),
    lastLessonId: record?.lastMaterialId && lessons.includes(record.lastMaterialId) ? record.lastMaterialId : null,
  };
}

/** The caller's own enrollment in a training they may view (a learner who is not enrolled cannot get this far). */
function ownTracked(trainingId: string, enrollmentId: string): { enrollment: DbEnrollment; actorId: string } {
  const { actor } = viewTraining(trainingId);
  const enrollment = ownEnrollment(actor.userId, trainingId);
  if (!enrollment || enrollment.id !== enrollmentId) forbidden('training.notEnrolled');
  return { enrollment, actorId: actor.userId };
}

export const lessonProgressMock = {
  get({ trainingId }: LessonProgressQuery): LessonProgressDto {
    const { actor } = viewTraining(trainingId);
    return toDto(trainingId, ownEnrollment(actor.userId, trainingId));
  },

  setCompleted(input: SetLessonCompletedInput): LessonProgressDto {
    const { enrollment } = ownTracked(input.trainingId, input.enrollmentId);
    const lessons = lessonIdsOf(input.trainingId);
    if (!lessons.includes(input.lessonId)) notFound('material.notFound');

    const record = recordOf(enrollment);
    const done = new Set(record.completedMaterialIds);
    if (input.completed) done.add(input.lessonId);
    else done.delete(input.lessonId);
    record.completedMaterialIds = [...done];
    record.lastMaterialId = input.lessonId;

    const percent = lessonProgressPercent(lessons, record.completedMaterialIds);
    if (percent !== null && percent !== enrollment.progress) {
      const before = enrollment.status;
      Object.assign(enrollment, withProgress(enrollment, percent, new Date().toISOString()));
      const actor = viewTraining(input.trainingId).actor;
      if (before !== 'completed' && enrollment.status === 'completed') recordActivity(actor, 'enrollment-completed', { trainingId: enrollment.trainingId, userId: enrollment.userId, progress: 100 });
      else recordActivity(actor, 'progress-updated', { trainingId: enrollment.trainingId, userId: enrollment.userId, progress: enrollment.progress });
    }
    commit();
    return toDto(input.trainingId, enrollment);
  },

  /** Remembers where the trainee stopped. */
  visit(input: VisitLessonInput): LessonProgressDto {
    const { enrollment } = ownTracked(input.trainingId, input.enrollmentId);
    if (!lessonIdsOf(input.trainingId).includes(input.lessonId)) notFound('material.notFound');
    recordOf(enrollment).lastMaterialId = input.lessonId;
    commit();
    return toDto(input.trainingId, enrollment);
  },
};
