// Kept identical across Studio, site and intake. Only legacy images omit kind.
export type Kind = 'image' | 'music' | 'video' | 'writing';

export function webUrl(value: string) {
  if (!/^https:\/\//i.test(value) || /[\s\\\p{Cc}]/u.test(value) || value.length > 2048) return;
  try {
    const url = new URL(value);
    const authority = value.slice(8).split(/[/?#]/)[0];
    if (!authority || /[@%]/.test(authority) || url.username || url.password || url.port) return;
    if (!/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(url.hostname)) return;
    return url;
  } catch {
    return;
  }
}

export function platform(kind: Kind, value: string) {
  const url = webUrl(value);
  if (!url || url.pathname === '/') return;
  const host = url.hostname.replace(/^www\./, '');
  if (['youtube.com', 'm.youtube.com', 'music.youtube.com', 'youtu.be'].includes(host)) return 'YouTube';
  if (kind === 'video' && ['vimeo.com', 'player.vimeo.com'].includes(host)) return 'Vimeo';
  if (kind !== 'music') return;
  if (/^([^.]+\.)?bandcamp\.com$/.test(host)) return 'Bandcamp';
  if (['open.spotify.com', 'spotify.link', 'spotify.com'].includes(host)) return 'Spotify';
  if (['soundcloud.com', 'on.soundcloud.com', 'm.soundcloud.com'].includes(host)) return 'SoundCloud';
}

export function checkWork(w: {
  kind?: Kind;
  title?: string;
  url?: string;
  excerpt?: string;
  image?: { asset?: { _ref?: string } };
}) {
  const kind = w.kind ?? 'image';
  if (!['image', 'music', 'video', 'writing'].includes(kind)) return 'Choose a work type.';
  if (kind !== 'image' && !w.title?.trim()) return 'Add a title.';
  if ((kind === 'image' || kind === 'video') && !w.image?.asset?._ref)
    return 'Add an image or video still.';
  if (kind === 'music' || kind === 'video') {
    if (!platform(kind, w.url ?? ''))
      return kind === 'music'
        ? 'Link to a piece on Bandcamp, Spotify, SoundCloud or YouTube using HTTPS.'
        : 'Link to a video on YouTube or Vimeo using HTTPS.';
  }
  if (kind === 'writing') {
    if (!w.excerpt?.trim() || w.excerpt.trim().split(/\s+/).length > 200 || w.excerpt.length > 4000)
      return 'Add a poem or excerpt of up to 200 words and 4,000 characters.';
    if (w.url && !webUrl(w.url)) return 'Use an HTTPS publication link.';
  }
  return true;
}
