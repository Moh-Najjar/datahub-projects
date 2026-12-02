import { describe, expect, it } from 'vitest';
import { completedLessonIds, continueLessonId, lessonProgressPercent } from './lessonProgress';

const lessons = ['a', 'b', 'c', 'd'];

describe('lessonProgressPercent', () => {
  it('is the rounded share of completed lessons', () => {
    expect(lessonProgressPercent(lessons, [])).toBe(0);
    expect(lessonProgressPercent(lessons, ['a'])).toBe(25);
    expect(lessonProgressPercent(['a', 'b', 'c'], ['a'])).toBe(33);
    expect(lessonProgressPercent(lessons, lessons)).toBe(100);
  });
  it('ignores completions of lessons that no longer exist and duplicates', () => {
    expect(lessonProgressPercent(lessons, ['a', 'a', 'gone'])).toBe(25);
    expect(completedLessonIds(lessons, ['c', 'a', 'gone'])).toEqual(['a', 'c']);
  });
  it('is null without lessons', () => {
    expect(lessonProgressPercent([], ['a'])).toBeNull();
  });
});

describe('continueLessonId', () => {
  it('prefers the last visited lesson while it is unfinished', () => {
    expect(continueLessonId(lessons, ['a'], 'c')).toBe('c');
  });
  it('otherwise opens the first incomplete lesson', () => {
    expect(continueLessonId(lessons, ['a', 'b'], 'a')).toBe('c');
    expect(continueLessonId(lessons, ['a'], null)).toBe('b');
    expect(continueLessonId(lessons, ['a'], 'gone')).toBe('b');
  });
  it('falls back to the first lesson when everything is done, and to null without lessons', () => {
    expect(continueLessonId(lessons, lessons, 'd')).toBe('a');
    expect(continueLessonId([], [], null)).toBeNull();
  });
});
