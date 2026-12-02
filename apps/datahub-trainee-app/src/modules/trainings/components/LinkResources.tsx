import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import LinkIcon from '@mui/icons-material/Link';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import { safeHttpUrl } from '@/core/utils/safeUrl';
import { useT } from '@/i18n/useT';
import type { LinkItemDto } from '../types/content';
import { videoSourceOf } from '../utils/video';

export function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

function VideoPlayer({ link, href }: { link: LinkItemDto; href: string }) {
  const t = useT();
  const video = videoSourceOf(href);
  if (!video) return null;
  const name = link.title || hostOf(href);
  return (
    <Box>
      <Box sx={{ position: 'relative', width: '100%', aspectRatio: '16 / 9', borderRadius: 2, overflow: 'hidden', bgcolor: 'common.black', border: 1, borderColor: 'divider' }}>
        {video.kind === 'embed' ? (
          <Box
            component="iframe"
            src={video.src}
            title={`${t.learn.video}: ${name}`}
            loading="lazy"
            allow="fullscreen; picture-in-picture"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            sandbox="allow-scripts allow-same-origin allow-presentation allow-popups"
            sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }}
          />
        ) : (
          <Box component="video" src={video.src} controls preload="metadata" aria-label={`${t.learn.video}: ${name}`} sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />
        )}
      </Box>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, mt: 0.75, flexWrap: 'wrap' }}>
        <Typography variant="body2" sx={{ fontWeight: 600, overflowWrap: 'anywhere' }}>
          {name}
        </Typography>
        <Button component="a" href={href} target="_blank" rel="noopener noreferrer" size="small" endIcon={<OpenInNewIcon fontSize="small" />}>
          {t.learn.openOnSite}
        </Button>
      </Box>
    </Box>
  );
}

function ResourceCard({ link, href }: { link: LinkItemDto; href: string | null }) {
  const t = useT();
  const name = link.title || (href ? hostOf(href) : link.url) || t.content.linkUnavailable;
  const rowSx = { display: 'flex', alignItems: 'center', gap: 1.75, p: 1.75, border: 1, borderColor: 'divider', borderRadius: 2, color: 'text.primary', textDecoration: 'none', bgcolor: 'background.paper' } as const;
  const body = (
    <>
      <Box aria-hidden sx={{ width: 44, height: 44, flexShrink: 0, borderRadius: 1.5, display: 'grid', placeItems: 'center', bgcolor: 'primary.light', color: 'primary.main' }}>
        <LinkIcon />
      </Box>
      <Box sx={{ minWidth: 0, flex: 1 }}>
        <Typography sx={{ fontWeight: 600, overflowWrap: 'anywhere' }}>{name}</Typography>
        {href && (
          <Typography variant="caption" color="text.secondary" dir="ltr" noWrap sx={{ display: 'block', textAlign: 'start' }}>
            {hostOf(href)}
          </Typography>
        )}
      </Box>
      {href && (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'primary.main', fontWeight: 600, fontSize: 13, flexShrink: 0 }}>
          <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>
            {t.learn.openResource}
          </Box>
          <OpenInNewIcon fontSize="small" aria-hidden />
        </Box>
      )}
    </>
  );
  // No usable address: plain text, never a link that would reopen this app.
  if (!href) return <Box sx={rowSx}>{body}</Box>;
  return (
    <Box component="a" href={href} target="_blank" rel="noopener noreferrer" sx={{ ...rowSx, transition: 'border-color .15s, background-color .15s', '&:hover': { borderColor: 'primary.main', bgcolor: 'primary.light' } }}>
      {body}
    </Box>
  );
}

/** A links lesson: supported videos play in place; every other address is a clear external resource card. */
export function LinkResources({ links, label }: { links: LinkItemDto[]; label: string }) {
  return (
    <Box component="ul" aria-label={label} sx={{ listStyle: 'none', p: 0, m: 0, display: 'grid', gap: 2 }}>
      {links.map((link) => {
        const href = safeHttpUrl(link.url);
        const playable = href && videoSourceOf(href);
        return (
          <li key={link.id}>
            {playable ? <VideoPlayer link={link} href={href} /> : <ResourceCard link={link} href={href} />}
          </li>
        );
      })}
    </Box>
  );
}
