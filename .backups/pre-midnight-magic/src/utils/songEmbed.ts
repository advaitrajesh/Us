import { sanitizeExternalUrl } from './storage';

export type SongProvider = 'spotify' | 'youtube' | 'apple-music';

export interface ParsedSongEmbed {
  provider: SongProvider;
  embedUrl: string;
  externalUrl: string;
  height: number;
  label: string;
}

export interface ParsedSongLink {
  provider: 'link';
  embedUrl: null;
  externalUrl: string;
  label: string;
}

export type ParsedSong = ParsedSongEmbed | ParsedSongLink;

const SPOTIFY_PATH_RE = /^\/(?:intl-[a-z]{2}\/)?(track|album|playlist)\/([A-Za-z0-9]{10,40})(?:\/|$)/i;
const YOUTUBE_ID_RE = /^[A-Za-z0-9_-]{11}$/;
const APPLE_PATH_RE = /^\/([a-z]{2})\/(album|song|playlist)\/[^/]+\/((?:pl\.[A-Za-z0-9-]+)|(?:\d+))(?:\/|$)/i;
const APPLE_ID_RE = /^\d+$/;

export interface ParseSongOptions {
  autoplay?: boolean;
}

const IFRAME_SRC_RE = /<iframe[^>]+src=["'](https:\/\/[^"']+)["']/i;

export function extractYouTubeVideoId(rawInput: string): string | null {
  let candidate = rawInput.trim();
  const iframeMatch = IFRAME_SRC_RE.exec(candidate);
  if (iframeMatch) {
    candidate = iframeMatch[1];
  }
  const safeUrl = sanitizeExternalUrl(candidate);
  if (!safeUrl) return null;

  let parsed: URL;
  try {
    parsed = new URL(safeUrl);
  } catch {
    return null;
  }

  const host = parsed.hostname.toLowerCase();
  if (
    host === 'www.youtube.com' ||
    host === 'youtube.com' ||
    host === 'm.youtube.com' ||
    host === 'music.youtube.com' ||
    host === 'www.youtube-nocookie.com'
  ) {
    const vParam = parsed.searchParams.get('v') ?? '';
    if (YOUTUBE_ID_RE.test(vParam)) return vParam;
    const pathParts = parsed.pathname.split('/').filter(Boolean);
    if (
      pathParts.length >= 2 &&
      (pathParts[0] === 'embed' || pathParts[0] === 'shorts' || pathParts[0] === 'live') &&
      YOUTUBE_ID_RE.test(pathParts[1])
    ) {
      return pathParts[1];
    }
    return null;
  }

  if (host === 'youtu.be') {
    const id = parsed.pathname.split('/').filter(Boolean)[0] ?? '';
    return YOUTUBE_ID_RE.test(id) ? id : null;
  }

  return null;
}

function buildYouTubeEmbedUrl(id: string, autoplay: boolean): string {
  const params = new URLSearchParams();
  if (autoplay) params.set('autoplay', '1');
  params.set('playsinline', '1');
  params.set('rel', '0');
  params.set('modestbranding', '1');
  params.set('loop', '1');
  params.set('playlist', id);
  return `https://www.youtube.com/embed/${id}?${params.toString()}`;
}

export function parseSongEmbed(rawUrl: string, options: ParseSongOptions = {}): ParsedSong | null {
  const autoplay = Boolean(options.autoplay);
  const ytId = extractYouTubeVideoId(rawUrl);
  if (ytId) {
    return {
      provider: 'youtube',
      embedUrl: buildYouTubeEmbedUrl(ytId, autoplay),
      externalUrl: `https://www.youtube.com/watch?v=${ytId}`,
      height: 180,
      label: 'Open on YouTube',
    };
  }

  const safeUrl = sanitizeExternalUrl(rawUrl);
  if (!safeUrl) return null;

  let parsed: URL;
  try {
    parsed = new URL(safeUrl);
  } catch {
    return null;
  }

  const host = parsed.hostname.toLowerCase();

  // Spotify (track, album, playlist)
  if (host === 'open.spotify.com') {
    const match = SPOTIFY_PATH_RE.exec(parsed.pathname);
    if (match) {
      const kind = match[1].toLowerCase();
      const id = match[2];
      return {
        provider: 'spotify',
        embedUrl: `https://open.spotify.com/embed/${kind}/${id}?utm_source=generator&theme=0`,
        externalUrl: safeUrl,
        height: 152,
        label: 'Open on Spotify',
      };
    }
  }

  // YouTube / YouTube Music / Shorts / youtu.be
  if (
    host === 'www.youtube.com' ||
    host === 'youtube.com' ||
    host === 'm.youtube.com' ||
    host === 'music.youtube.com' ||
    host === 'www.youtube-nocookie.com'
  ) {
    let id = '';
    const vParam = parsed.searchParams.get('v') ?? '';
    if (YOUTUBE_ID_RE.test(vParam)) {
      id = vParam;
    } else {
      const pathParts = parsed.pathname.split('/').filter(Boolean);
      if (
        pathParts.length >= 2 &&
        (pathParts[0] === 'embed' || pathParts[0] === 'shorts' || pathParts[0] === 'live') &&
        YOUTUBE_ID_RE.test(pathParts[1])
      ) {
        id = pathParts[1];
      }
    }
    if (id) {
      return {
        provider: 'youtube',
        embedUrl: buildYouTubeEmbedUrl(id, autoplay),
        externalUrl: safeUrl,
        height: 180,
        label: 'Open on YouTube',
      };
    }
  }

  if (host === 'youtu.be') {
    const id = parsed.pathname.split('/').filter(Boolean)[0] ?? '';
    if (YOUTUBE_ID_RE.test(id)) {
      return {
        provider: 'youtube',
        embedUrl: buildYouTubeEmbedUrl(id, autoplay),
        externalUrl: safeUrl,
        height: 180,
        label: 'Open on YouTube',
      };
    }
  }

  // Apple Music
  if (host === 'music.apple.com') {
    const match = APPLE_PATH_RE.exec(parsed.pathname);
    if (match) {
      const country = match[1].toLowerCase();
      const kind = match[2].toLowerCase();
      const rawId = match[3];
      const trackParam = parsed.searchParams.get('i') ?? '';
      const querySuffix = kind === 'album' && APPLE_ID_RE.test(trackParam) ? `?i=${trackParam}` : '';
      return {
        provider: 'apple-music',
        embedUrl: `https://embed.music.apple.com/${country}/${kind}/${rawId}${querySuffix}`,
        externalUrl: safeUrl,
        height: 175,
        label: 'Open in Apple Music',
      };
    }
  }

  // Safe external link fallback for other music services
  return {
    provider: 'link',
    embedUrl: null,
    externalUrl: safeUrl,
    label: 'Listen',
  };
}
