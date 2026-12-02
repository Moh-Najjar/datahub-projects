import Typography from '@mui/material/Typography';
import { useT } from '@/i18n/useT';
import type { MaterialDto } from '../types/content';
import { FileList } from './FileList';
import { LinkResources } from './LinkResources';
import { RichText } from './RichText';

/** The body of one lesson, by kind: formatted reading text, link/video resources, or downloadable files. */
export function LessonBody({ material }: { material: MaterialDto }) {
  const t = useT();
  if (material.type === 'text') {
    return material.textContent?.trim() ? <RichText source={material.textContent} /> : <Typography color="text.secondary">{t.learn.emptyLesson}</Typography>;
  }
  if (material.type === 'link') return <LinkResources links={material.links} label={material.title} />;
  return <FileList files={material.files} kind="material" label={material.title} />;
}
