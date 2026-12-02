import type { ReactElement } from 'react';
import Box from '@mui/material/Box';
import LinearProgress from '@mui/material/LinearProgress';
import Typography from '@mui/material/Typography';
import ArticleOutlinedIcon from '@mui/icons-material/ArticleOutlined';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import LinkIcon from '@mui/icons-material/Link';
import PlayCircleOutlineIcon from '@mui/icons-material/PlayCircleOutlined';
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';
import { Link as RouterLink } from 'react-router-dom';
import { ROUTES } from '@/core/routes/paths';
import { status } from '@/core/theme/tokens';
import { safeHttpUrl } from '@/core/utils/safeUrl';
import { fill } from '@/i18n';
import { formatNumber } from '@/i18n/format';
import { useLocale } from '@/i18n/LocaleContext';
import { useT } from '@/i18n/useT';
import type { MaterialDto, MaterialType } from '../types/content';
import { videoSourceOf } from '../utils/video';

const TYPE_ICONS: Record<MaterialType, ReactElement> = { text: <ArticleOutlinedIcon />, link: <LinkIcon />, file: <AttachFileIcon /> };

/** A lesson that is a video (every link of it plays) shows a play icon instead of the generic link icon. */
function iconOf(material: MaterialDto): ReactElement {
  const video = material.type === 'link' && material.links.length > 0 && material.links.every((link) => {
    const href = safeHttpUrl(link.url);
    return !!href && !!videoSourceOf(href);
  });
  return video ? <PlayCircleOutlineIcon /> : TYPE_ICONS[material.type];
}

interface CurriculumProps {
  trainingId: string;
  lessons: MaterialDto[];
  completedIds: string[];
  currentId: string;
  /** Percent, or null when progress is not tracked (not enrolled). */
  progress: number | null;
  /** Called after a lesson is chosen (closes the mobile drawer). */
  onSelect?: () => void;
}

/** The course curriculum: every lesson in order, with its type, completion state and the current lesson highlighted. */
export function Curriculum({ trainingId, lessons, completedIds, currentId, progress, onSelect }: CurriculumProps) {
  const t = useT();
  const { locale } = useLocale();
  const done = new Set(completedIds);
  return (
    <nav aria-label={t.learn.curriculum}>
      <Box sx={{ px: 2, pt: 2, pb: 1.5, borderBottom: 1, borderColor: 'divider' }}>
        <Typography variant="subtitle1" component="h2" sx={{ fontWeight: 700 }}>
          {t.learn.curriculum}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
          {fill(t.learn.lessonsDone, { done: formatNumber(completedIds.length, locale), total: formatNumber(lessons.length, locale) })}
        </Typography>
        {progress !== null && <LinearProgress variant="determinate" value={progress} color={progress >= 100 ? 'success' : 'primary'} aria-label={t.common.progress} sx={{ mt: 1.25, height: 6 }} />}
      </Box>
      <Box component="ol" sx={{ listStyle: 'none', m: 0, p: 1 }}>
        {lessons.map((lesson, index) => {
          const current = lesson.id === currentId;
          const complete = done.has(lesson.id);
          return (
            <li key={lesson.id}>
              <Box
                component={RouterLink}
                to={ROUTES.lesson(trainingId, lesson.id)}
                onClick={onSelect}
                aria-current={current ? 'page' : undefined}
                sx={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 1.25,
                  p: 1.25,
                  borderRadius: 1.5,
                  textDecoration: 'none',
                  color: 'text.primary',
                  bgcolor: current ? 'primary.light' : 'transparent',
                  transition: 'background-color .15s',
                  '&:hover': { bgcolor: current ? 'primary.light' : 'action.hover' },
                  '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: -2 },
                }}
              >
                <Box aria-hidden sx={{ pt: 0.15, color: complete ? status.success : current ? 'primary.main' : 'text.disabled', display: 'grid' }}>
                  {complete ? <CheckCircleIcon fontSize="small" /> : <RadioButtonUncheckedIcon fontSize="small" />}
                </Box>
                <Box sx={{ minWidth: 0, flex: 1 }}>
                  <Typography variant="body2" sx={{ fontWeight: current ? 700 : 500, color: current ? 'primary.dark' : 'text.primary', overflowWrap: 'anywhere' }}>
                    {formatNumber(index + 1, locale)}. {lesson.title}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.25, color: 'text.secondary', '& svg': { fontSize: 14 } }}>
                    {iconOf(lesson)}
                    <Typography variant="caption">{t.enums.materialType[lesson.type]}</Typography>
                    {complete && (
                      <Typography variant="caption" sx={{ color: status.success, fontWeight: 600 }}>
                        · {t.learn.completed}
                      </Typography>
                    )}
                  </Box>
                </Box>
              </Box>
            </li>
          );
        })}
      </Box>
    </nav>
  );
}
