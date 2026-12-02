/** A trainee's progress through a training's lessons (its materials). */
export interface LessonProgressDto {
  trainingId: string;
  /** The caller's enrollment in the training; null when they are not enrolled (nothing is tracked then). */
  enrollmentId: string | null;
  /** Lessons (material ids) marked complete — only lessons that still exist. */
  completedIds: string[];
  /** The lesson studied last, for "Continue learning". */
  lastLessonId: string | null;
}

/** What is read: the enrollment and the lessons come from the training the page already loaded. */
export interface LessonProgressQuery {
  trainingId: string;
  enrollmentId: string | null;
  lessonIds: string[];
}

export interface SetLessonCompletedInput {
  trainingId: string;
  enrollmentId: string;
  lessonId: string;
  completed: boolean;
  /** The training's lessons, in order — the real backend has no lesson endpoints, so progress is derived here. */
  lessonIds: string[];
}

export interface VisitLessonInput {
  trainingId: string;
  enrollmentId: string;
  lessonId: string;
  lessonIds: string[];
}
