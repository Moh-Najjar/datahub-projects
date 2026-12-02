import { useMemo } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import LinearProgress from '@mui/material/LinearProgress';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import PlayArrowRoundedIcon from '@mui/icons-material/PlayArrowRounded';
import { Link as RouterLink } from 'react-router-dom';
import { ROUTES } from '@/core/routes/paths';
import { continueLessonId } from '@/core/utils/lessonProgress';
import { fill } from '@/i18n';
import { formatDateTime, formatNumber } from '@/i18n/format';
import { useLocale } from '@/i18n/LocaleContext';
import { useT } from '@/i18n/useT';
import { StatusChip } from '@/modules/shared/StatusChip';
import { useAssignments, useLessonProgress, useMaterials } from '../hooks/useTrainings';
import type { TrainingDto } from '../types/training';
import { RichText } from './RichText';

/** Learner overview: where to continue, what the training is about, and the assignments that matter next. */
export function LearnerOverview({ training }: { training: TrainingDto | undefined }) {
  const t = useT();
  const theme = useTheme();
  const { locale } = useLocale();
  const materials = useMaterials(training?.id);
  const lessonIds = useMemo(() => materials.data?.map((m) => m.id), [materials.data]);
  const enrollmentId = training?.myEnrollment?.id ?? null;
  const progress = useLessonProgress(training?.id, enrollmentId, lessonIds);
  const assignments = useAssignments(training?.id);

  if (!training) {
    return (
      <Card sx={{ p: 3, maxWidth: 900 }}>
        <Skeleton variant="text" width="40%" />
        <Skeleton variant="rounded" height={90} sx={{ mt: 1 }} />
      </Card>
    );
  }

  const total = lessonIds?.length ?? training.materialCount;
  const completedIds = progress.data?.completedIds ?? [];
  const target = lessonIds ? continueLessonId(lessonIds, completedIds, progress.data?.lastLessonId ?? null) : null;
  const percent = training.myEnrollment?.progress ?? 0;
  const started = completedIds.length > 0 || !!progress.data?.lastLessonId;
  const finished = total > 0 && completedIds.length >= total;
  const ArrowIcon = theme.direction === 'rtl' ? ArrowBackIcon : ArrowForwardIcon;
  const upcoming = (assignments.data ?? [])
    .filter((a) => a.status !== 'closed' || a.mySubmission)
    .sort((a, b) => Date.parse(a.closesAt) - Date.parse(b.closesAt))
    .slice(0, 3);

  return (
    <Box sx={{ maxWidth: 900, display: 'grid', gap: 2.5 }}>
      {total > 0 && (
        <Card sx={{ p: { xs: 2.5, md: 3 }, display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 2, borderColor: 'primary.main' }}>
          <Box sx={{ flex: '1 1 260px', minWidth: 0 }}>
            <Typography variant="h6" component="h2" sx={{ fontWeight: 700 }}>
              {finished ? t.learn.allDone : started ? t.learn.continueTitle : t.learn.startTitle}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
              {fill(t.learn.lessonsDone, { done: formatNumber(completedIds.length, locale), total: formatNumber(total, locale) })}
            </Typography>
            {training.myEnrollment && <LinearProgress variant="determinate" value={percent} color={percent >= 100 ? 'success' : 'primary'} aria-label={t.common.progress} sx={{ mt: 1.5, height: 8 }} />}
          </Box>
          {target && (
            <Button component={RouterLink} to={ROUTES.lesson(training.id, target)} variant="contained" size="large" startIcon={<PlayArrowRoundedIcon />}>
              {finished ? t.learn.reviewLessons : started ? t.learn.continue : t.learn.start}
            </Button>
          )}
        </Card>
      )}

      <Card sx={{ p: { xs: 2.5, md: 4 } }}>
        <Typography variant="h5" component="h2" sx={{ mb: 2, fontWeight: 700 }}>
          {t.trainings.overview.about}
        </Typography>
        <RichText source={training.description} />
      </Card>

      {upcoming.length > 0 && (
        <Card sx={{ p: { xs: 2.5, md: 3 } }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
            <Typography variant="h6" component="h2" sx={{ fontWeight: 700 }}>
              {t.assignments.title}
            </Typography>
            <Button component={RouterLink} to={ROUTES.training(training.id, 'assignments')} size="small" endIcon={<ArrowIcon />}>
              {t.learn.viewAssignments}
            </Button>
          </Box>
          <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0 }}>
            {upcoming.map((assignment) => (
              <Box component="li" key={assignment.id} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, py: 1.25, borderTop: 1, borderColor: 'divider' }}>
                <Box sx={{ minWidth: 0 }}>
                  <Typography sx={{ fontWeight: 600, overflowWrap: 'anywhere' }}>{assignment.title}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    {t.assignments.closes}: {formatDateTime(assignment.closesAt, locale)}
                  </Typography>
                </Box>
                <StatusChip kind="assignment" value={assignment.status} />
              </Box>
            ))}
          </Box>
        </Card>
      )}
    </Box>
  );
}
