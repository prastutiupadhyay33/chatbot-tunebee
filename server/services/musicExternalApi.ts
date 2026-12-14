import { CatalogTrack } from '../types.ts';

const REQUEST_TIMEOUT_MS = 6000;
const CACHE_TTL_MS = 10 * 60 * 1000;

interface CacheEntry<T> {
  expiresAt: number;
  value: T;
}

const cache = new Map<string, CacheEntry<unknown>>();
let lastMusicBrainzRequestAt = 0;

function getCached<T>(key: string): T | null {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    cache.delete(key);
    return null;
  }
  return entry.value as T;
}

function setCached<T>(key: string, value: T): void {
  if (cache.size > 250) {
    const oldestKey = cache.keys().next().value;
    if (oldestKey) cache.delete(oldestKey);
  }
  cache.set(key, {
    expiresAt: Date.now() + CACHE_TTL_MS,
    value,
  });
}

async function fetchWithTimeout(
  url: string,
  headers: Record<string, string> = {}
): Promise<Response> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await fetch(url, {
      headers,
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timeout);
  }
}

export interface ExternalSearchResult {
  tracks: CatalogTrack[];
  warning?: string;
  available: boolean;
}

export function isExternalApiDisabled(overrideFlag?: boolean): boolean {
  if (overrideFlag === true) return true;
  return process.env.TUNEBEE_DISABLE_EXTERNAL_APIS === 'true';
}

export async function searchItunesCatalog(
  query: string,
  limit = 6,
  options?: { entity?: 'song' | 'musicArtist' | 'album'; disableExternal?: boolean }
): Promise<ExternalSearchResult> {
  const trimmed = query.trim();
  if (!trimmed) {
    return { tracks: [], available: true };
  }

  if (isExternalApiDisabled(options?.disableExternal)) {
    return {
      tracks: [],
      available: false,
      warning:
        'External music metadata APIs are currently disabled/offline; showing local TuneBee catalog results only.',
    };
  }

  const entity = options?.entity ?? 'song';
  const cacheKey = `itunes:${entity}:${limit}:${trimmed.toLowerCase()}`;
  const cached = getCached<CatalogTrack[]>(cacheKey);
  if (cached) {
    return { tracks: cached, available: true };
  }

  const url = `https://itunes.apple.com/search?term=${encodeURIComponent(
    trimmed
  )}&media=music&entity=${entity}&limit=${Math.min(Math.max(limit, 1), 15)}`;

  try {
    const res = await fetchWithTimeout(url, {
      Accept: 'application/json',
    });
    if (!res.ok) {
      return {
        tracks: [],
        available: false,
        warning: `iTunes Search API returned status ${res.status}.`,
      };
    }

    const data = (await res.json()) as {
      results?: Array<{
        trackId?: number;
        collectionId?: number;
        trackName?: string;
        collectionName?: string;
        artistName?: string;
        releaseDate?: string;
        primaryGenreName?: string;
        artworkUrl100?: string;
        trackViewUrl?: string;
        collectionViewUrl?: string;
        previewUrl?: string;
      }>;
    };

    const items = Array.isArray(data.results) ? data.results : [];
    const tracks: CatalogTrack[] = items
      .filter((r) => Boolean(r.trackName || r.collectionName))
      .map((r, idx) => ({
        id: `itunes-${r.trackId ?? r.collectionId ?? idx}`,
        title: r.trackName || r.collectionName || 'Unknown Title',
        artist: r.artistName || 'Unknown Artist',
        album: r.collectionName || 'Single',
        year: r.releaseDate ? r.releaseDate.slice(0, 4) : undefined,
        genre: r.primaryGenreName,
        artworkUrl: r.artworkUrl100,
        trackViewUrl: r.trackViewUrl || r.collectionViewUrl,
        previewUrl: r.previewUrl,
        source: 'iTunes Search API',
      }));

    setCached(cacheKey, tracks);
    return { tracks, available: true };
  } catch (err) {
    const reason =
      err instanceof Error && err.name === 'AbortError'
        ? 'timed out'
        : 'could not be reached';
    return {
      tracks: [],
      available: false,
      warning: `iTunes Search API ${reason}. Showing available local catalog results instead.`,
    };
  }
}

export async function searchMusicBrainzRecordings(
  query: string,
  limit = 5,
  options?: { disableExternal?: boolean }
): Promise<ExternalSearchResult> {
  const trimmed = query.trim();
  if (!trimmed) {
    return { tracks: [], available: true };
  }

  if (isExternalApiDisabled(options?.disableExternal)) {
    return {
      tracks: [],
      available: false,
      warning:
        'MusicBrainz API is currently disabled/offline; showing local TuneBee data only.',
    };
  }

  const cacheKey = `mb:rec:${limit}:${trimmed.toLowerCase()}`;
  const cached = getCached<CatalogTrack[]>(cacheKey);
  if (cached) {
    return { tracks: cached, available: true };
  }

  // Respect MusicBrainz 1 request/second rate limit
  const now = Date.now();
  const waitMs = Math.max(0, 1100 - (now - lastMusicBrainzRequestAt));
  if (waitMs > 0) {
    await new Promise((resolve) => setTimeout(resolve, waitMs));
  }
  lastMusicBrainzRequestAt = Date.now();

  const url = `https://musicbrainz.org/ws/2/recording/?query=${encodeURIComponent(
    trimmed
  )}&fmt=json&limit=${Math.min(Math.max(limit, 1), 10)}`;

  try {
    const res = await fetchWithTimeout(url, {
      Accept: 'application/json',
      'User-Agent': 'TuneBee/2.0 (https://tunebee.app; music-knowledge-assistant)',
    });
    if (!res.ok) {
      return {
        tracks: [],
        available: false,
        warning: `MusicBrainz API returned status ${res.status}.`,
      };
    }

    const data = (await res.json()) as {
      recordings?: Array<{
        id?: string;
        title?: string;
        'first-release-date'?: string;
        'artist-credit'?: Array<{ name?: string; artist?: { name?: string } }>;
        releases?: Array<{ title?: string; date?: string }>;
      }>;
    };

    const recordings = Array.isArray(data.recordings) ? data.recordings : [];
    const tracks: CatalogTrack[] = recordings
      .filter((r) => Boolean(r.title && r.id))
      .map((r) => {
        const artistNames =
          r['artist-credit']
            ?.map((ac) => ac.name || ac.artist?.name)
            .filter(Boolean)
            .join(', ') || 'Unknown Artist';
        const firstRelease = r.releases?.[0];
        const yearStr = (
          r['first-release-date'] ||
          firstRelease?.date ||
          ''
        ).slice(0, 4);

        return {
          id: `mb-${r.id}`,
          title: r.title || 'Unknown Title',
          artist: artistNames,
          album: firstRelease?.title || 'Recording Release',
          year: yearStr || undefined,
          musicBrainzId: r.id,
          trackViewUrl: r.id
            ? `https://musicbrainz.org/recording/${r.id}`
            : undefined,
          source: 'MusicBrainz API',
        };
      });

    setCached(cacheKey, tracks);
    return { tracks, available: true };
  } catch (err) {
    const reason =
      err instanceof Error && err.name === 'AbortError'
        ? 'timed out'
        : 'could not be reached';
    return {
      tracks: [],
      available: false,
      warning: `MusicBrainz API ${reason}.`,
    };
  }
}

export async function searchCombinedMetadata(
  query: string,
  limit = 6,
  options?: { disableExternal?: boolean }
): Promise<{
  tracks: CatalogTrack[];
  warnings: string[];
  externalAvailable: boolean;
}> {
  const [itunesRes, mbRes] = await Promise.all([
    searchItunesCatalog(query, limit, {
      entity: 'song',
      disableExternal: options?.disableExternal,
    }),
    searchMusicBrainzRecordings(query, Math.min(limit, 4), {
      disableExternal: options?.disableExternal,
    }),
  ]);

  const warnings: string[] = [];
  if (itunesRes.warning) warnings.push(itunesRes.warning);
  if (mbRes.warning) warnings.push(mbRes.warning);

  // Deduplicate by lowercase title + primary artist while enriching iTunes entries with MusicBrainz IDs if matched
  const merged: CatalogTrack[] = [...itunesRes.tracks];
  for (const mbTrack of mbRes.tracks) {
    const mbKey = `${mbTrack.title.toLowerCase()}::${mbTrack.artist
      .split(',')[0]
      .trim()
      .toLowerCase()}`;
    const existing = merged.find(
      (t) =>
        `${t.title.toLowerCase()}::${t.artist
          .split(',')[0]
          .split('&')[0]
          .trim()
          .toLowerCase()}` === mbKey
    );
    if (existing) {
      existing.musicBrainzId = mbTrack.musicBrainzId;
    } else {
      merged.push(mbTrack);
    }
  }

  return {
    tracks: merged.slice(0, limit + 2),
    warnings,
    externalAvailable: itunesRes.available || mbRes.available,
  };
}

export interface LrclibCandidate {
  id: number;
  trackName: string;
  artistName: string;
  albumName: string;
  plainLyrics: string;
}

export async function searchLrclibCandidates(
  query: string,
  options?: { disableExternal?: boolean }
): Promise<{
  items: LrclibCandidate[];
  warning?: string;
  available: boolean;
}> {
  const trimmed = query.trim();
  if (!trimmed) return { items: [], available: true };

  if (isExternalApiDisabled(options?.disableExternal)) {
    return {
      items: [],
      available: false,
      warning: 'External LRCLIB metadata lookup disabled in offline mode.',
    };
  }

  const cacheKey = `lrclib:${trimmed.toLowerCase()}`;
  const cached = getCached<LrclibCandidate[]>(cacheKey);
  if (cached) {
    return { items: cached, available: true };
  }

  const url = `https://lrclib.net/api/search?q=${encodeURIComponent(trimmed)}`;
  try {
    const res = await fetchWithTimeout(url, {
      Accept: 'application/json',
      'User-Agent': 'TuneBee/2.0 (https://tunebee.app; music-knowledge-assistant)',
    });
    if (!res.ok) {
      return {
        items: [],
        available: false,
        warning: `LRCLIB API returned status ${res.status}.`,
      };
    }

    const raw = (await res.json()) as Array<{
      id?: number;
      trackName?: string;
      artistName?: string;
      albumName?: string;
      plainLyrics?: string;
    }>;

    const items: LrclibCandidate[] = (Array.isArray(raw) ? raw : [])
      .filter((x) => Boolean(x.trackName && x.artistName && x.plainLyrics))
      .slice(0, 14)
      .map((x) => ({
        id: x.id ?? 0,
        trackName: x.trackName || '',
        artistName: x.artistName || '',
        albumName: x.albumName || 'Single',
        plainLyrics: x.plainLyrics || '',
      }));

    setCached(cacheKey, items);
    return { items, available: true };
  } catch {
    return {
      items: [],
      available: false,
      warning: 'LRCLIB public metadata service could not be reached.',
    };
  }
}

