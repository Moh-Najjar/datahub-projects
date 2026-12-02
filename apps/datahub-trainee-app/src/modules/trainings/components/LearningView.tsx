import { useEffect, useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutlined';
import CloseIcon from '@mui/icons-material/Close';
import FolderOpenOutlinedIcon from '@mui/icons-material/FolderOpenOutlined';
import MenuOpenIcon from '@mui/icons-material/MenuOpen';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import { Link as RouterLink, Navigate } from 'react-router-dom';
import { ROUTES } from '@/core/routes/paths';
import { layout } from '@/core/theme/tokens';
import { continueLessonId } from '@/core/utils/lessonProgress';
import { fill } from '@/i18n';
import { formatNumber } from '@/i18n/format';
import { useLocale } from '@/i18n/LocaleContext';
import { useT } from '@/i18n/useT';
import { useFeedback } from '@/modules/shared/hooks/feedbackContext';
import { EmptyState, ErrorState, SkeletonBlock } from '@/modules/shared/states';
import { useLessonProgress, useMaterials, useSetLessonCompleted, useVisitLesson } from '../hooks/useTrainings';
import type { TrainingDto } from '../types/training';
import { Curriculum } from './Curriculum';
import { LessonBody } from './LessonBody';

const SIDEBAR = 320;

interface LearningViewProps {
  training: TrainingDto;
  /** The lesson in the URL; without one (or an unknown one) the page opens where the trainee should continue. */
  lessonId: string | undefined;
}

/**
 * The trainee's learning experience: a curriculum (collapsible; a drawer on small screens), ONE lesson at a time in a
 * comfortable reading column, and a footer with Previous · Mark as complete · Next. Progress comes from the single rule
 * in core/utils/lessonProgress.ts (the backend applies it to the enrollment when a lesson is completed).
 */
export function LearningView({ training, lessonId }: LearningViewProps) {
  const t = useT();
  const theme = useTheme();
  const { locale } = useLocale();
  const feedback = useFeedback();
  const materials = useMaterials(training.id);
  const lessons = useMemo(() => materials.data ?? [], [materials.data]);
  const lessonIds = useMemo(() => (materials.data ? lessons.map((l) => l.id) : undefined), [materials.data, lessons]);
  const enrollmentId = training.myEnrollment?.id ?? null;
  const tracked = enrollmentId !== null;
  const progressQuery = useLessonProgress(training.id, enrollmentId, lessonIds);
  const setCompleted = useSetLessonCompleted();
  const visit = useVisitLesson();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const completedIds = progressQuery.data?.completedIds ?? [];
  const index = lessons.findIndex((l) => l.id === lessonId);
  const lesson = index >= 0 ? lessons[index] : undefined;
  const lastLessonId = progressQuery.data?.lastLessonId ?? null;

  // Remember where the trainee is (once per lesson), so "Continue learning" resumes there.
  const visited = progressQuery.data?.lastLessonId;
  const { mutate: rememberLesson } = visit;
  useEffect(() => {
    if (tracked && lesson && progressQuery.isSuccess && visited !== lesson.id && lessonIds) rememberLesson({ trainingId: training.id, enrollmentId: enrollmentId!, lessonId: lesson.id, lessonIds });
  }, [tracked, lesson, progressQuery.isSuccess, visited, lessonIds, rememberLesson, training.id, enrollmentId]);

  if (materials.isLoading || (lessons.length > 0 && tracked && progressQuery.isLoading)) return <SkeletonBlock lines={6} height={28} />;
  if (materials.isError) return <ErrorState error={materials.error} onRetry={() => materials.refetch()} dense />;
  if (lessons.length === 0) {
    return (
      <Card>
        <EmptyState icon={<FolderOpenOutlinedIcon />} title={t.content.empty.title} description={t.content.empty.bodyLearner} />
      </Card>
    );
  }
  if (!lesson) {
    const target = continueLessonId(lessonIds ?? [], completedIds, lastLessonId) ?? lessons[0]!.id;
    return <Navigate to={ROUTES.lesson(training.id, target)} replace />;
  }

  const previous = lessons[index - 1];
  const next = lessons[index + 1];
  const complete = completedIds.includes(lesson.id);
  const rtl = theme.direction === 'rtl';
  const PreviousIcon = rtl ? ArrowForwardIcon : ArrowBackIcon;
  const NextIcon = rtl ? ArrowBackIcon : ArrowForwardIcon;

  const toggleComplete = async () => {
    if (!enrollmentId || !lessonIds) return;
    try {
      await setCompleted.mutateAsync({ trainingId: training.id, enrollmentId, lessonId: lesson.id, completed: !complete, lessonIds });
      feedback.success(complete ? t.learn.markedIncomplete : t.learn.markedComplete);
    } catch {
      feedback.error(t.errors.generic);
    }
  };

  const curriculum = (onSelect?: () => void) => (
    <Curriculum trainingId={training.id} lessons={lessons} completedIds={completedIds} currentId={lesson.id} progress={tracked ? (training.myEnrollment?.progress ?? 0) : null} onSelect={onSelect} />
  );

  return (
    <Box sx={{ display: 'grid', gap: 3, alignItems: 'start', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: sidebarOpen ? `${SIDEBAR}px minmax(0, 1fr)` : 'minmax(0, 1fr)' } }}>
      {sidebarOpen && (
        <Card component="aside" sx={{ display: { xs: 'none', md: 'block' }, position: 'sticky', top: layout.header + 16, maxHeight: `calc(100vh - ${layout.header + 32}px)`, overflowY: 'auto' }}>
          {curriculum()}
        </Card>
      )}

      <Box component="section" aria-label={lesson.title} sx={{ minWidth: 0 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
          <Button size="small" variant="outlined" startIcon={<MenuBookOutlinedIcon />} onClick={() => setDrawerOpen(true)} sx={{ display: { md: 'none' } }}>
            {t.learn.lessons} ({formatNumber(completedIds.length, locale)}/{formatNumber(lessons.length, locale)})
          </Button>
          <Tooltip title={sidebarOpen ? t.learn.hideCurriculum : t.learn.showCurriculum}>
            <IconButton size="small" onClick={() => setSidebarOpen((open) => !open)} aria-label={sidebarOpen ? t.learn.hideCurriculum : t.learn.showCurriculum} aria-expanded={sidebarOpen} sx={{ display: { xs: 'none', md: 'inline-flex' }, transform: sidebarOpen === rtl ? 'scaleX(-1)' : undefined }}>
              <MenuOpenIcon />
            </IconButton>
          </Tooltip>
        </Box>

        <Card sx={{ maxWidth: 900, mx: 'auto', p: { xs: 2.5, md: 5 } }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', mb: 1 }}>
            <Typography variant="overline" color="primary" sx={{ fontWeight: 700, letterSpacing: 0.8 }}>
              {fill(t.learn.lessonOf, { n: formatNumber(index + 1, locale), total: formatNumber(lessons.length, locale) })}
            </Typography>
            <Chip size="small" variant="outlined" label={t.enums.materialType[lesson.type]} />
            {complete && <Chip size="small" color="success" icon={<CheckCircleIcon />} label={t.learn.completed} />}
          </Box>
          <Typography variant="h4" component="h2" sx={{ fontWeight: 700, overflowWrap: 'anywhere', mb: 3 }}>
            {lesson.title}
          </Typography>
          <LessonBody material={lesson} />
        </Card>

        <Box
          component="nav"
          aria-label={t.learn.lessonNavigation}
          sx={{ position: 'sticky', bottom: 0, zIndex: 2, maxWidth: 900, mx: 'auto', mt: 2, mb: -1, py: 1.5, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, flexWrap: 'wrap', bgcolor: 'background.default' }}
        >
          <Button component={previous ? RouterLink : 'button'} {...(previous ? { to: ROUTES.lesson(training.id, previous.id) } : { disabled: true })} variant="outlined" startIcon={<PreviousIcon />}>
            {t.learn.previous}
          </Button>
          {tracked && (
            <Button
              variant={complete ? 'outlined' : 'contained'}
              color={complete ? 'success' : 'primary'}
              startIcon={complete ? <CheckCircleIcon /> : <CheckCircleOutlineIcon />}
              onClick={toggleComplete}
              disabled={setCompleted.isPending}
              aria-pressed={complete}
              title={complete ? t.learn.markIncomplete : undefined}
            >
              {complete ? t.learn.completed : t.learn.markComplete}
            </Button>
          )}
          <Button component={next ? RouterLink : 'button'} {...(next ? { to: ROUTES.lesson(training.id, next.id) } : { disabled: true })} variant={next && complete ? 'contained' : 'outlined'} endIcon={<NextIcon />}>
            {t.learn.next}
          </Button>
        </Box>
      </Box>

      <Drawer anchor="bottom" open={drawerOpen} onClose={() => setDrawerOpen(false)} sx={{ display: { md: 'none' } }} slotProps={{ paper: { sx: { maxHeight: '85vh', borderTopLeftRadius: 16, borderTopRightRadius: 16 } } }}>
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', px: 1, pt: 1 }}>
          <IconButton onClick={() => setDrawerOpen(false)} aria-label={t.common.close}>
            <CloseIcon />
          </IconButton>
        </Box>
        {curriculum(() => setDrawerOpen(false))}
      </Drawer>
    </Box>
  );
}
