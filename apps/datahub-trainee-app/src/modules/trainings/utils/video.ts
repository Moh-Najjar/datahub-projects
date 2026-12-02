/*
 * Video links. Only well-known providers and direct video files become a player; everything else stays an ordinary
 * external resource. Embeds are built from a validated video id on a fixed host — a lesson author's URL is never put
 * into a frame as-is.
 */

export type VideoSource =
  | { kind: 'embed'; provider: 'youtube' | 'vimeo'; src: string }
  | { kind: 'file'; src: string };

const YOUTUBE_ID = /^[\w-]{11}$/;
const VIMEO_ID = /^\d{6,12}$/;
const VIDEO_FILE = /\.(mp4|webm|ogv|ogg|mov|m4v)$/i;

/** `url` must already be a safe http(s) address (`safeHttpUrl`). */
export function videoSourceOf(url: string): VideoSource | null {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }
  const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
  const segments = parsed.pathname.split('/').filter(Boolean);

  if (host === 'youtu.be') {
    const id = segments[0];
    return id && YOUTUBE_ID.test(id) ? { kind: 'embed', provider: 'youtube', src: `https://www.youtube-nocookie.com/embed/${id}` } : null;
  }
  if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
    const id = segments[0] === 'watch' ? parsed.searchParams.get('v') : segments[0] === 'embed' || segments[0] === 'shorts' || segments[0] === 'live' ? segments[1] : null;
    return id && YOUTUBE_ID.test(id) ? { kind: 'embed', provider: 'youtube', src: `https://www.youtube-nocookie.com/embed/${id}` } : null;
  }
  if (host === 'vimeo.com' || host === 'player.vimeo.com') {
    const id = segments.find((s) => VIMEO_ID.test(s));
    return id ? { kind: 'embed', provider: 'vimeo', src: `https://player.vimeo.com/video/${id}` } : null;
  }
  if (VIDEO_FILE.test(parsed.pathname)) return { kind: 'file', src: parsed.href };
  return null;
}
