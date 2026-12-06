// Returns 'file' | 'hls' | 'dash' | null for a network response.
export function classify(url, type = '') {
  if (!/^https?:/.test(url)) return null;
  const u = new URL(url);
  // Instagram/Facebook fetch video and audio as separate byte ranges; one range alone is a broken file.
  if (u.searchParams.has('bytestart')) return null;
  const path = u.pathname.toLowerCase();
  type = type.toLowerCase();
  // Stream segments are useless alone; the playlist (m3u8/mpd) is what you want.
  if (/\.(ts|m4s|m4a|aac|vtt)$/.test(path) || type.includes('mp2t')) return null;
  if (path.endsWith('.m3u8') || type.includes('mpegurl')) return 'hls';
  if (path.endsWith('.mpd') || type.includes('dash+xml')) return 'dash';
  if (/\.(mp4|webm|mov|mkv|m4v)$/.test(path) || type.startsWith('video/')) return 'file';
  return null;
}

// The canonical URL of an Instagram reel/post (what yt-dlp needs), or null.
export function instagramPost(url = '') {
  const m = url.match(/^https:\/\/(?:www\.)?instagram\.com\/(?:[\w.]+\/)?(p|reels?|tv)\/(?!audio\/)([\w-]+)/);
  return m ? `https://www.instagram.com/${m[1] === 'p' ? 'p' : 'reel'}/${m[2]}/` : null;
}

// Windows-safe file name from a page title.
export const safeName = (title) => (title || 'video').replace(/[\\/:*?"<>|\x00-\x1f]+/g, '_').trim().slice(0, 120) || 'video';

// Which captured media to save when the user clicks the button on a <video>.
export function pickBest(list, src = '') {
  if (classify(src) === 'file') return { url: src, kind: 'file', size: 0 };
  return list.find((m) => m.kind === 'hls')
    || list.filter((m) => m.kind === 'file').sort((a, b) => b.size - a.size)[0]
    || list[0] || null;
}
