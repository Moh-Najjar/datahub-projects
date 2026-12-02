import { describe, expect, it } from 'vitest';
import { commit, db, reloadMockDatabase } from '@/core/api/mock/mockDatabase';
import { SEED_USERS as U } from '@/core/api/mock/seedData';
import { ApiError } from '@/core/api/types';
import { isCertificateEligible } from '@/core/utils/enrollmentRules';
import { actAs } from '@/test/actors';
import { lessonProgressMock } from './lessonProgressMock';
import { materialsMock } from './materialsMock';

const TRAINING = 'trn-0001'; // 3 lessons: mat-0001 text · mat-0002 links · mat-0003 files
const LESSONS = ['mat-0001', 'mat-0002', 'mat-0003'];

const errorOf = (fn: () => unknown): ApiError => {
  try {
    fn();
  } catch (e) {
    return e as ApiError;
  }
  throw new Error('expected an ApiError');
};
const enrollmentOf = (userId: string, trainingId = TRAINING) => db().enrollments.find((e) => e.userId === userId && e.trainingId === trainingId)!;
const input = (userId: string, lessonId: string, completed: boolean) => ({ trainingId: TRAINING, enrollmentId: enrollmentOf(userId).id, lessonId, completed, lessonIds: LESSONS });

describe('lesson progress (simulated backend)', () => {
  it('starts from the seeded enrollment: the first lessons are done', () => {
    actAs(U.yousef); // 60 % → 2 of 3 lessons
    const progress = lessonProgressMock.get({ trainingId: TRAINING, enrollmentId: enrollmentOf(U.yousef).id, lessonIds: LESSONS });
    expect(progress.completedIds).toEqual(['mat-0001', 'mat-0002']);
    expect(progress.enrollmentId).toBe(enrollmentOf(U.yousef).id);
  });

  it('recalculates the enrollment progress and status from the completed lessons — one rule', () => {
    actAs(U.ziad); // enrolled, 0 %, nothing done
    expect(enrollmentOf(U.ziad)).toMatchObject({ progress: 0, status: 'assigned' });

    lessonProgressMock.setCompleted(input(U.ziad, 'mat-0001', true));
    expect(enrollmentOf(U.ziad)).toMatchObject({ progress: 33, status: 'in-progress', completedAt: null });

    lessonProgressMock.setCompleted(input(U.ziad, 'mat-0002', true));
    expect(enrollmentOf(U.ziad).progress).toBe(67);

    lessonProgressMock.setCompleted(input(U.ziad, 'mat-0003', true));
    expect(enrollmentOf(U.ziad)).toMatchObject({ progress: 100, status: 'completed' });
    expect(enrollmentOf(U.ziad).completedAt).not.toBeNull();
    expect(isCertificateEligible(enrollmentOf(U.ziad))).toBe(true);

    lessonProgressMock.setCompleted(input(U.ziad, 'mat-0003', false));
    expect(enrollmentOf(U.ziad)).toMatchObject({ progress: 67, status: 'in-progress', completedAt: null });
    lessonProgressMock.setCompleted(input(U.ziad, 'mat-0002', false));
    lessonProgressMock.setCompleted(input(U.ziad, 'mat-0001', false));
    expect(enrollmentOf(U.ziad)).toMatchObject({ progress: 0, status: 'assigned' });
  });

  it('is idempotent and records activity for progress and completion', () => {
    actAs(U.ziad);
    lessonProgressMock.setCompleted(input(U.ziad, 'mat-0001', true));
    const first = lessonProgressMock.setCompleted(input(U.ziad, 'mat-0001', true));
    expect(first.completedIds).toEqual(['mat-0001']);
    lessonProgressMock.setCompleted(input(U.ziad, 'mat-0002', true));
    lessonProgressMock.setCompleted(input(U.ziad, 'mat-0003', true));
    const types = db().activities.filter((a) => a.userId === U.ziad).map((a) => a.type);
    expect(types).toContain('progress-updated');
    expect(types).toContain('enrollment-completed');
  });

  it('persists across a reload of the stored database', () => {
    actAs(U.ziad);
    lessonProgressMock.setCompleted(input(U.ziad, 'mat-0002', true));
    commit();
    reloadMockDatabase();
    expect(lessonProgressMock.get({ trainingId: TRAINING, enrollmentId: null, lessonIds: [] })).toMatchObject({ completedIds: ['mat-0002'], lastLessonId: 'mat-0002' });
    expect(enrollmentOf(U.ziad).progress).toBe(33);
  });

  it('remembers the last visited lesson without changing progress', () => {
    actAs(U.ziad);
    const progress = lessonProgressMock.visit({ trainingId: TRAINING, enrollmentId: enrollmentOf(U.ziad).id, lessonId: 'mat-0002', lessonIds: LESSONS });
    expect(progress).toMatchObject({ lastLessonId: 'mat-0002', completedIds: [] });
    expect(enrollmentOf(U.ziad).progress).toBe(0);
  });

  it('ignores completions of deleted lessons', () => {
    actAs(U.ziad);
    lessonProgressMock.setCompleted(input(U.ziad, 'mat-0003', true));
    actAs(U.adminDataEngineering);
    materialsMock.remove('mat-0003');
    actAs(U.ziad);
    expect(lessonProgressMock.get({ trainingId: TRAINING, enrollmentId: null, lessonIds: [] }).completedIds).toEqual([]);
  });

  it('only the enrolled learner tracks progress — never staff, never someone else’s enrollment, never an unknown lesson', () => {
    actAs(U.adminDataEngineering);
    expect(lessonProgressMock.get({ trainingId: TRAINING, enrollmentId: null, lessonIds: [] }).enrollmentId).toBeNull();
    expect(errorOf(() => lessonProgressMock.setCompleted(input(U.ziad, 'mat-0001', true))).code).toBe('FORBIDDEN');

    actAs(U.ziad);
    expect(errorOf(() => lessonProgressMock.setCompleted(input(U.yousef, 'mat-0001', true))).code).toBe('FORBIDDEN');
    expect(errorOf(() => lessonProgressMock.setCompleted({ ...input(U.ziad, 'mat-0001', true), lessonId: 'mat-9999' })).code).toBe('NOT_FOUND');

    actAs(U.noor); // not enrolled in trn-0004
    expect(errorOf(() => lessonProgressMock.get({ trainingId: 'trn-0004', enrollmentId: null, lessonIds: [] })).code).toBe('FORBIDDEN');
  });
});
