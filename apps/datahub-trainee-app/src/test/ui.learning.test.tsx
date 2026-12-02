import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { db } from '@/core/api/mock/mockDatabase';
import { SEED_USERS as U } from '@/core/api/mock/seedData';
import { renderApp } from './renderApp';

// Yousef is enrolled in trn-0001 (3 lessons: mat-0001 text · mat-0002 links · mat-0003 files), 2 of 3 done.
const enrollment = (userId: string) => db().enrollments.find((e) => e.userId === userId && e.trainingId === 'trn-0001')!;
const path = (view: ReturnType<typeof renderApp>) => view.router.state.location.pathname;
// jsdom applies no media queries, so the desktop curriculum counts as hidden for role queries.
const curriculumLink = (name: string | RegExp) => screen.findByRole('link', { name, hidden: true });

describe('learning view (trainee)', () => {
  it('"Content" opens where the trainee left off, one lesson at a time, with the curriculum', async () => {
    const view = renderApp('/trainings/trn-0001/content', { as: U.yousef });
    expect(await screen.findByRole('heading', { level: 2, name: 'Lab files' })).toBeTruthy();
    expect(path(view)).toBe('/trainings/trn-0001/content/mat-0003');
    expect(screen.getByText('Lesson 3 of 3')).toBeTruthy();
    // The other lessons are in the curriculum, not on the page.
    expect(await curriculumLink(/Course overview/)).toBeTruthy();
    expect(screen.queryByText(/This course runs for six weeks/)).toBeNull();
    expect(screen.getAllByText('2 of 3 lessons completed').length).toBeGreaterThan(0);
  });

  it('Previous / Next move between lessons and are disabled at the ends', async () => {
    const user = userEvent.setup();
    const view = renderApp('/trainings/trn-0001/content/mat-0001', { as: U.yousef });
    expect(await screen.findByRole('heading', { level: 2, name: 'Course overview' })).toBeTruthy();
    expect(screen.getByText(/Welcome! This course runs for six weeks/)).toBeTruthy();
    expect((screen.getByRole('button', { name: 'Previous' }) as HTMLButtonElement).disabled).toBe(true);

    await user.click(screen.getByRole('link', { name: 'Next' }));
    expect(await screen.findByRole('heading', { level: 2, name: 'Reading list' })).toBeTruthy();
    expect(path(view)).toBe('/trainings/trn-0001/content/mat-0002');
    await user.click(screen.getByRole('link', { name: 'Next' }));
    expect(await screen.findByRole('heading', { level: 2, name: 'Lab files' })).toBeTruthy();
    expect((screen.getByRole('button', { name: 'Next' }) as HTMLButtonElement).disabled).toBe(true);
    await user.click(screen.getByRole('link', { name: 'Previous' }));
    expect(await screen.findByRole('heading', { level: 2, name: 'Reading list' })).toBeTruthy();
  });

  it('selecting a lesson in the curriculum opens it and marks it as the current one', async () => {
    const user = userEvent.setup();
    renderApp('/trainings/trn-0001/content/mat-0003', { as: U.yousef });
    await user.click(await curriculumLink(/Course overview/));
    expect(await screen.findByRole('heading', { level: 2, name: 'Course overview' })).toBeTruthy();
    expect((await curriculumLink(/Course overview/)).getAttribute('aria-current')).toBe('page');
    expect((await curriculumLink(/Lab files/)).getAttribute('aria-current')).toBeNull();
  });

  it('marking a lesson complete updates the progress, the enrollment and survives a refresh', async () => {
    const user = userEvent.setup();
    const first = renderApp('/trainings/trn-0001/content/mat-0003', { as: U.yousef });
    await user.click(await screen.findByRole('button', { name: 'Mark as complete' }));
    expect(await screen.findByRole('button', { name: 'Completed' })).toBeTruthy();
    await waitFor(() => expect(enrollment(U.yousef)).toMatchObject({ progress: 100, status: 'completed' }));
    expect(screen.getAllByText('3 of 3 lessons completed').length).toBeGreaterThan(0);

    // "Refresh": a brand-new app on the same stored data.
    first.unmount();
    renderApp('/trainings/trn-0001/content/mat-0003', { as: U.yousef });
    const done = await screen.findByRole('button', { name: 'Completed' });
    expect(done.getAttribute('aria-pressed')).toBe('true');

    await user.click(done);
    expect(await screen.findByRole('button', { name: 'Mark as complete' })).toBeTruthy();
    await waitFor(() => expect(enrollment(U.yousef)).toMatchObject({ progress: 67, status: 'in-progress' }));
  });

  it('the overview continues where the trainee stopped and lists the assignments', async () => {
    const user = userEvent.setup();
    const view = renderApp('/trainings/trn-0001', { as: U.yousef });
    const cta = await screen.findByRole('link', { name: 'Continue learning' });
    expect(screen.getByText('Pick up where you left off')).toBeTruthy();
    expect(await screen.findByText('Design a star schema')).toBeTruthy();
    await user.click(cta);
    expect(await screen.findByRole('heading', { level: 2, name: 'Lab files' })).toBeTruthy();
    expect(path(view)).toBe('/trainings/trn-0001/content/mat-0003');
  });

  it('visiting a lesson remembers it for "Continue learning"', async () => {
    renderApp('/trainings/trn-0001/content/mat-0001', { as: U.yousef });
    await screen.findByRole('heading', { level: 2, name: 'Course overview' });
    await waitFor(() => expect(db().lessonProgress.find((p) => p.enrollmentId === enrollment(U.yousef).id)?.lastMaterialId).toBe('mat-0001'));
  });

  it('the curriculum can be hidden and shown again', async () => {
    const user = userEvent.setup();
    renderApp('/trainings/trn-0001/content/mat-0003', { as: U.yousef });
    await screen.findByRole('heading', { level: 2, name: 'Lab files' });
    expect(screen.getAllByText('Course content', { selector: 'h2' }).length).toBe(1);
    await user.click(screen.getByRole('button', { name: 'Hide lessons' }));
    expect(screen.queryByText('Course content', { selector: 'h2' })).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Show lessons' }));
    expect(screen.getAllByText('Course content', { selector: 'h2' }).length).toBe(1);
  });

  it('an unknown lesson falls back to where the trainee should continue', async () => {
    const view = renderApp('/trainings/trn-0001/content/mat-9999', { as: U.yousef });
    await screen.findByRole('heading', { level: 2, name: 'Lab files' });
    expect(path(view)).toBe('/trainings/trn-0001/content/mat-0003');
  });
});

describe('lesson content rendering', () => {
  const lesson = (textContent: string) => {
    db().materials.find((m) => m.id === 'mat-0001')!.textContent = textContent;
  };

  it('renders structure, code with a language label and a copy button, and callouts', async () => {
    lesson(['# Setup', '', 'Install the tools:', '', '- Node 24', '- npm', '', '```js', 'const a = 1;', '```', '', '> [!WARNING]', '> Back up your work.'].join('\n'));
    const user = userEvent.setup();
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined);
    renderApp('/trainings/trn-0001/content/mat-0001', { as: U.yousef });
    expect(await screen.findByRole('heading', { level: 3, name: 'Setup' })).toBeTruthy();
    expect(screen.getAllByRole('listitem').map((li) => li.textContent)).toEqual(expect.arrayContaining(['Node 24', 'npm']));
    const code = document.querySelector('pre')!;
    expect(code.textContent).toBe('const a = 1;');
    expect(code.closest('[dir="ltr"]')).toBeTruthy();
    expect(screen.getByText('js')).toBeTruthy();
    expect(within(screen.getByRole('note')).getByText('Warning')).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Copy' }));
    expect(writeText).toHaveBeenCalledWith('const a = 1;');
    expect(await screen.findByRole('button', { name: 'Copied' })).toBeTruthy();
  });

  it('never renders author HTML, and only http(s) links are clickable', async () => {
    lesson('<img src=x onerror=alert(1)> [bad](javascript:alert(1)) [good](https://example.test/doc)');
    renderApp('/trainings/trn-0001/content/mat-0001', { as: U.yousef });
    await screen.findByRole('heading', { level: 2, name: 'Course overview' });
    expect(document.querySelector('img')).toBeNull();
    expect(screen.getByText(/<img src=x onerror=alert\(1\)>/)).toBeTruthy();
    expect(screen.queryByRole('link', { name: 'bad' })).toBeNull();
    const good = screen.getByRole('link', { name: 'good' });
    expect(good.getAttribute('href')).toBe('https://example.test/doc');
    expect(good.getAttribute('target')).toBe('_blank');
    expect(good.getAttribute('rel')).toContain('noopener');
  });

  it('shows links as resource cards and supported videos as a sandboxed player', async () => {
    const links = db().materials.find((m) => m.id === 'mat-0002')!.links;
    links.push({ id: 'lnk-v', title: 'Intro talk', url: 'https://youtu.be/dQw4w9WgXcQ' }, { id: 'lnk-x', title: 'Odd address', url: 'ftp://files.example.test/a' });
    renderApp('/trainings/trn-0001/content/mat-0002', { as: U.yousef });
    const card = await screen.findByRole('link', { name: /SQL style guide/ });
    expect(card.getAttribute('href')).toBe('https://example.test/sql-style-guide');
    expect(card.getAttribute('target')).toBe('_blank');
    expect(within(card).getByText('example.test')).toBeTruthy();
    const frame = screen.getByTitle('Video: Intro talk') as HTMLIFrameElement;
    expect(frame.src).toBe('https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ');
    expect(frame.getAttribute('sandbox')).toContain('allow-scripts');
    // An address that is not http(s) is plain text, never a link that could reopen this app.
    expect(screen.getByText('Odd address')).toBeTruthy();
    expect(screen.queryByRole('link', { name: /Odd address/ })).toBeNull();
  });

  it('file lessons keep the file list (preview-only with the simulated backend)', async () => {
    renderApp('/trainings/trn-0001/content/mat-0003', { as: U.yousef });
    expect(await screen.findByText('Sample sales dataset')).toBeTruthy();
    expect(screen.getByRole('button', { name: /Download: Sample sales dataset/ })).toBeTruthy();
  });
});

describe('learning view in Arabic (RTL)', () => {
  it('translates the controls and keeps code left-to-right', async () => {
    db().materials.find((m) => m.id === 'mat-0001')!.textContent = 'مرحبًا\n\n```sql\nSELECT 1;\n```';
    renderApp('/trainings/trn-0001/content/mat-0001', { as: U.yousef, locale: 'ar' });
    expect(await screen.findByText('الدرس 1 من 3')).toBeTruthy();
    expect(document.documentElement.dir).toBe('rtl');
    expect(screen.getByRole('button', { name: 'السابق' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'التالي' })).toBeTruthy();
    // mat-0001 is already complete for Yousef.
    expect(screen.getByRole('button', { name: 'مكتمل' }).getAttribute('aria-pressed')).toBe('true');
    expect(document.querySelector('pre')!.closest('[dir="ltr"]')).toBeTruthy();
    expect(document.body.textContent).not.toMatch(/[٠-٩]/);
  });
});

describe('authors keep content management', () => {
  it('an administrator sees the management list — no learning controls', async () => {
    renderApp('/trainings/trn-0001/content', { as: U.adminDataEngineering });
    expect(await screen.findByRole('button', { name: 'Add content' })).toBeTruthy();
    expect(screen.getByText('Course overview')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Mark as complete' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Previous' })).toBeNull();
  });

  it('a lesson address is not available to authors', async () => {
    const view = renderApp('/trainings/trn-0001/content/mat-0001', { as: U.adminDataEngineering });
    await waitFor(() => expect(view.router.state.location.pathname).toBe('/trainings/trn-0001'));
    expect(await screen.findByRole('heading', { level: 1, name: 'SQL & Data Modeling Foundations' })).toBeTruthy();
  });
});
