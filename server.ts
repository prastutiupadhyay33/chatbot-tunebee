import 'dotenv/config';
import express, { NextFunction, Request, Response } from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ConversationContextState, SongRecord } from './server/types.ts';
import {
  addSongToDatabase,
  identifySongByLyrics,
  loadSongsDatabase,
} from './server/services/lyricsMatcher.ts';
import { getRecommendations } from './server/services/recommendationEngine.ts';
import {
  loadKnowledgeBase,
  searchCatalogUnified,
} from './server/services/knowledgeEngine.ts';
import {
  generateQuizSession,
  getQuizCategories,
} from './server/services/quizEngine.ts';
import { processConversationTurn } from './server/services/conversationManager.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 3000);

// Gentle per-IP API rate limiter (90 requests per 60s window)
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function rateLimitMiddleware(req: Request, res: Response, next: NextFunction) {
  const key = req.ip || 'local';
  const now = Date.now();
  const bucket = rateBuckets.get(key);
  if (!bucket || now > bucket.resetAt) {
    rateBuckets.set(key, { count: 1, resetAt: now + 60_000 });
    next();
    return;
  }
  if (bucket.count >= 90) {
    res.status(429).json({
      error: 'Too many requests in a short window. Please wait a few seconds and try again.',
    });
    return;
  }
  bucket.count += 1;
  next();
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));
  app.use('/api', rateLimitMiddleware);

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      service: 'tunebee-api',
      apiKeyRequired: false,
      externalMetadataSources: [
        'iTunes Search API',
        'MusicBrainz API',
        'LRCLIB Public Lyrics Index',
      ],
    });
  });

  // Conversational Assistant endpoint (No Gemini API, zero paid keys)
  app.post('/api/chat', async (req: Request, res: Response) => {
    try {
      const body = req.body as {
        message?: string;
        context?: ConversationContextState;
        disableExternal?: boolean;
        variationOffset?: number;
      };

      const message =
        typeof body?.message === 'string' ? body.message.trim() : '';
      if (!message) {
        res.status(400).json({ error: 'Please enter a message for TuneBee.' });
        return;
      }

      const result = await processConversationTurn({
        message,
        context: body?.context,
        disableExternal: body?.disableExternal === true,
        variationOffset:
          typeof body?.variationOffset === 'number' ? body.variationOffset : 0,
      });

      res.json(result);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Unable to process chat request.';
      res.status(500).json({ error: msg });
    }
  });

  // Lyrics-based Song Identification endpoint
  app.post('/api/identify-lyrics', async (req: Request, res: Response) => {
    try {
      const body = req.body as {
        lyrics?: string;
        languageHint?: string;
        disableExternal?: boolean;
      };
      const lyrics =
        typeof body?.lyrics === 'string' ? body.lyrics.trim() : '';

      if (lyrics.length < 1) {
        res.status(400).json({
          error: 'Please enter some song lyrics to identify.',
        });
        return;
      }

      const result = await identifySongByLyrics(lyrics, {
        languageHint: body?.languageHint,
        disableExternal: body?.disableExternal === true,
      });

      res.json(result);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Unable to run lyrics identification.';
      res.status(500).json({ error: msg });
    }
  });

  // Expandable local song database routes
  app.get('/api/songs', (_req: Request, res: Response) => {
    const songs = loadSongsDatabase();
    res.json({ count: songs.length, songs });
  });

  app.post('/api/songs', (req: Request, res: Response) => {
    const body = req.body as Partial<SongRecord> & { lyricSnippet?: string };
    const title = body?.title?.trim();
    const artist = body?.artist?.trim();
    const snippet = body?.lyricSnippet?.trim();

    if (!title || !artist || !snippet) {
      res.status(400).json({
        error: 'Song title, artist, and a short recognizable lyric line are required.',
      });
      return;
    }

    const newEntry: SongRecord = {
      id: `custom-${Date.now()}`,
      title,
      artist,
      album: body?.album?.trim() || 'Single',
      year: Number(body?.year) || new Date().getFullYear(),
      language: body?.language?.trim() || 'Hindi',
      decade: body?.decade?.trim() || '2020s',
      genres:
        Array.isArray(body?.genres) && body.genres.length > 0
          ? body.genres
          : ['Custom'],
      moods:
        Array.isArray(body?.moods) && body.moods.length > 0
          ? body.moods
          : ['melodic'],
      underrated: Boolean(body?.underrated),
      lyricSnippets: [snippet],
      similarTags: ['custom-entry'],
    };

    const updated = addSongToDatabase(newEntry);
    res.status(201).json({ added: newEntry, totalCount: updated.length });
  });

  // Music Recommendation endpoint (supports natural-language query AND structured language/type/era filters)
  app.post('/api/recommend', async (req: Request, res: Response) => {
    try {
      const body = req.body as {
        query?: string;
        language?: string;
        songType?: string;
        era?: string;
        disableExternal?: boolean;
        variationOffset?: number;
      };
      const rawQuery = typeof body?.query === 'string' ? body.query.trim() : '';
      const lang = typeof body?.language === 'string' ? body.language.trim() : '';
      const isAutoLang =
        !lang ||
        lang === 'All' ||
        lang === 'All Languages' ||
        lang.startsWith('Auto');

      const filterBits: string[] = [];
      if (body?.era && body.era !== 'All' && body.era !== 'Any Era') {
        filterBits.push(body.era);
      }
      if (body?.songType && body.songType !== 'All' && body.songType !== 'All Types') {
        filterBits.push(body.songType);
      }
      if (!isAutoLang) {
        filterBits.push(lang);
      }

      const combinedQuery =
        [
          rawQuery,
          filterBits.length > 0 ? `Recommend ${filterBits.join(' ')} songs` : '',
        ]
          .filter(Boolean)
          .join(' ')
          .trim() ||
        (isAutoLang ? 'Recommend diverse songs across all languages' : '');

      if (!combinedQuery) {
        res.status(400).json({ error: 'Please select a language/song type or describe the music you want.' });
        return;
      }

      const result = await getRecommendations(combinedQuery, undefined, {
        disableExternal: body?.disableExternal === true,
        variationOffset:
          typeof body?.variationOffset === 'number' ? body.variationOffset : 0,
      });

      res.json(result);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Unable to generate recommendations.';
      res.status(500).json({ error: msg });
    }
  });

  // Unified Music Search (Local + iTunes Search API + MusicBrainz API)
  app.get('/api/search', async (req: Request, res: Response) => {
    try {
      const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
      const disableExternal = req.query.disableExternal === 'true';

      if (q.length < 2) {
        res.status(400).json({ error: 'Please enter at least 2 characters to search.' });
        return;
      }

      const result = await searchCatalogUnified(q, {
        disableExternal,
        limit: 8,
      });

      res.json(result);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Music search failed.';
      res.status(500).json({ error: msg });
    }
  });

  // Independent Music Quiz endpoints
  app.get('/api/quiz/categories', (_req: Request, res: Response) => {
    res.json({ categories: getQuizCategories() });
  });

  app.get('/api/quiz/start', (req: Request, res: Response) => {
    const category =
      typeof req.query.category === 'string' ? req.query.category : 'All Categories';
    const count = Number(req.query.count || 5);
    const questions = generateQuizSession(category, Number.isFinite(count) ? count : 5);
    res.json({ category, questions });
  });

  // Local Structured Knowledge Base endpoint
  app.get('/api/knowledge', (_req: Request, res: Response) => {
    res.json({ topics: loadKnowledgeBase() });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TuneBee server listening on http://localhost:${PORT} (No API key required)`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start TuneBee server:', err);
  process.exit(1);
});
