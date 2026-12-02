import type { ReactElement } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import PersonOutlineIcon from '@mui/icons-material/PersonOutlineOutlined';
import ScheduleOutlinedIcon from '@mui/icons-material/ScheduleOutlined';
import WorkspacePremiumOutlinedIcon from '@mui/icons-material/WorkspacePremiumOutlined';
import { Link as RouterLink } from 'react-router-dom';
import { ROUTES } from '@/core/routes/paths';
import { fill } from '@/i18n';
import { formatDate, formatNumber } from '@/i18n/format';
import { useLocale } from '@/i18n/LocaleContext';
import { useT } from '@/i18n/useT';
import { ProgressIndicator } from '@/modules/shared/ProgressIndicator';
import { StatusChip } from '@/modules/shared/StatusChip';
import type { TrainingDto } from '../types/training';

function Meta({ icon, children }: { icon: ReactElement; children: string }) {
  return (
    <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center', color: 'text.secondary', minWidth: 0 }}>
      <Box aria-hidden sx={{ display: 'grid', placeItems: 'center', '& svg': { fontSize: 18 } }}>
        {icon}
      </Box>
      <Typography variant="body2" sx={{ overflowWrap: 'anywhere' }}>
        {children}
      </Typography>
    </Stack>
  );
}

/** The learner's page header: what the training is, who runs it, when, and how far along they are. */
export function LearnerHero({ training, compact = false }: { training: TrainingDto | undefined; /** While studying: a slim header that leaves the room to the lesson. */ compact?: boolean }) {
  const t = useT();
  const { locale } = useLocale();
  const rtl = typeof document !== 'undefined' && document.documentElement.dir === 'rtl';
  const mine = training?.myEnrollment;

  const facts: { icon: ReactElement; text: string }[] = [];
  if (training?.trainerName) facts.push({ icon: <PersonOutlineIcon />, text: fill(t.trainings.trainerBy, { name: training.trainerName }) });
  if (training?.durationHours) facts.push({ icon: <ScheduleOutlinedIcon />, text: fill(t.trainings.hours, { count: formatNumber(training.durationHours, locale) }) });
  if (training?.startDate) facts.push({ icon: <CalendarMonthOutlinedIcon />, text: [formatDate(training.startDate, locale), training.endDate ? formatDate(training.endDate, locale) : null].filter(Boolean).join(' – ') });

  return (
    <Card sx={{ mb: 3, p: compact ? { xs: 2, md: 2.5 } : { xs: 2.5, md: 4 }, background: (theme) => `linear-gradient(135deg, ${theme.palette.primary.light} 0%, ${theme.palette.background.paper} 70%)` }}>
      <Button component={RouterLink} to={ROUTES.trainings} size="small" startIcon={rtl ? <ArrowForwardIcon /> : <ArrowBackIcon />} sx={{ mb: compact ? 0.5 : 1.5 }}>
        {t.trainings.back}
      </Button>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3, alignItems: 'flex-end', justifyContent: 'space-between' }}>
        <Box sx={{ flex: '1 1 320px', minWidth: 0 }}>
          <Box sx={{ mb: 1 }}>{!training ? <Skeleton width={80} height={26} /> : mine ? <StatusChip kind="enrollment" value={mine.status} /> : <StatusChip kind="training" value={training.status} />}</Box>
          <Typography variant={compact ? 'h5' : 'h3'} component="h1" sx={{ overflowWrap: 'anywhere', fontWeight: 700 }}>
            {training?.title ?? '…'}
          </Typography>
          {!compact && training?.departmentName && (
            <Typography color="text.secondary" sx={{ mt: 0.5 }}>
              {training.departmentName}
            </Typography>
          )}
          {!compact && facts.length > 0 && (
            <Stack direction="row" useFlexGap sx={{ mt: 2, columnGap: 2.5, rowGap: 1, flexWrap: 'wrap' }}>
              {facts.map((fact) => (
                <Meta key={fact.text} icon={fact.icon}>
                  {fact.text}
                </Meta>
              ))}
            </Stack>
          )}
        </Box>
        {mine && !compact && (
          <Box sx={{ flex: '1 1 240px', maxWidth: { md: 320 }, p: 2, borderRadius: 2, bgcolor: 'background.paper', border: 1, borderColor: 'divider' }}>
            <Typography variant="subtitle2" sx={{ mb: 1 }}>
              {t.trainings.overview.yourProgress}
            </Typography>
            <ProgressIndicator value={mine.progress} />
            {mine.completedAt && (
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.75 }}>
                {fill(t.trainings.overview.completedOn, { date: formatDate(mine.completedAt, locale) })}
              </Typography>
            )}
            {mine.status === 'completed' && (
              <Button component={RouterLink} to={ROUTES.certificate(mine.id)} variant="contained" size="small" startIcon={<WorkspacePremiumOutlinedIcon />} fullWidth sx={{ mt: 1.5 }}>
                {t.certificates.view}
              </Button>
            )}
          </Box>
        )}
      </Box>
    </Card>
  );
}
