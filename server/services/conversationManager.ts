import {
  CatalogTrack,
  ConversationContextState,
  LyricIdentifyResponse,
} from '../types.ts';
import { identifySongByLyrics } from './lyricsMatcher.ts';
import { getRecommendations } from './recommendationEngine.ts';
import {
  answerMusicKnowledgeQuestion,
  searchCatalogUnified,
} from './knowledgeEngine.ts';
import { getQuizCategories } from './quizEngine.ts';

export interface ChatTurnResponse {
  intent: 'lyrics' | 'recommend' | 'search' | 'quiz' | 'knowledge';
  markdown: string;
  updatedContext: ConversationContextState;
  lyricsResult?: LyricIdentifyResponse;
  recommendations?: CatalogTrack[];
  searchResults?: CatalogTrack[];
  quizPrompt?: {
    suggestedCategory?: string;
    availableCategories: string[];
  };
  followUpSuggestions?: string[];
  externalWarnings?: string[];
}

function extractQuotedOrAfterColon(message: string): string {
  const quoted = message.match(/["“'`]([^"”'`]{5,})["”'`]/);
  if (quoted?.[1]) return quoted[1].trim();

  const afterColon = message.match(
    /(?:identify(?:\s+this)?\s+song|lyrics?|song\s+with\s+lyrics?)\s*[:\-]\s*(.+)/i
  );
  if (afterColon?.[1]) return afterColon[1].trim();

  return message
    .replace(
      /^(please\s+)?(identify|find|what\s+is|which\s+song\s+(has|is\s+this|are\s+these)?)\s*(the\s+)?(song\s*(from|by|with)?\s*(these\s+)?(lyrics?)?)?\s*/i,
      ''
    )
    .trim();
}

function extractSearchQuery(message: string): string {
  return message
    .replace(
      /^(please\s+)?(search|find|look\s*up|tell\s+me\s+about|info\s+on|details\s+(for|of|about)|who\s+sang|who\s+composed)\s+(the\s+)?(song|track|album|artist|band|singer)?\s*/i,
      ''
    )
    .replace(/[?"'“”]/g, '')
    .trim();
}

function looksLikeKnowledgeQuestion(lower: string): boolean {
  return /\b(what\s+is|what\s+are|explain|how\s+does|how\s+do|how\s+to|difference\s+between|compare|why\s+does|why\s+is|history\s+of|theory|meaning\s+of|kya\s+hota|kaise\s+kaam|antar)\b/i.test(
    lower
  );
}

function detectIntent(
  message: string,
  prevContext?: ConversationContextState
): 'lyrics' | 'recommend' | 'search' | 'quiz' | 'knowledge' {
  const lower = message.toLowerCase().trim();

  // 1. Explicit Lyrics Intent (always isolated from previous recommendation/quiz context)
  if (
    /\b(identify(\s+this)?\s+song|which\s+song\s+(has|is|goes)|what\s+song\s+(has|is|goes)|guess\s+(this|the)\s+song|find\s+song\s+by\s+lyrics?|lyrics?\s*:|identify\s+lyrics?|kaun\s*sa\s+gaana)\b/i.test(
      lower
    ) ||
    (/["“'][^"”']{10,}["”']/.test(message) &&
      /\b(song|lyrics?|identify|which|who)\b/i.test(lower))
  ) {
    return 'lyrics';
  }

  // 2. Explicit Quiz Intent
  if (
    /\b(quiz|trivia|test\s+my\s+music|music\s+test|start\s+a?\s*quiz)\b/i.test(
      lower
    )
  ) {
    return 'quiz';
  }

  // 3. Explicit Recommendation Intent (including follow-ups switching artist/mood/language)
  const lineCount = message
    .split(/\r?\n/)
    .filter((l) => l.trim().length > 0).length;
  const hasExplicitRecommendVerb =
    /\b(recommend|recommendation|recommendations|suggest|suggestion|playlist|similar\s+to|songs?\s+like|similar\s+songs|songs?\s+by|tracks?\s+for|songs?\s+for)\b/i.test(
      lower
    );

  if (
    hasExplicitRecommendVerb ||
    (lineCount <= 1 &&
      /\b(underrated\s+(bollywood|hindi|punjabi|haryanvi|gujarati|urdu|english)?\s*songs?|sad\s+songs?|romantic\s+songs?|workout\s+songs?|study\s+songs?|energetic\s+songs?|party\s+songs?|mash[\s-]?ups?\s*(songs?)?|mixtapes?|punjabi\s+songs?|hindi\s+songs?|hindi\s*(?:and|&)\s*urdu\s+songs?|urdu\s*(?:and|&)?\s*english\s+songs?|haryanvi\s+songs?|gujarati\s+songs?|bengali\s+songs?|tamil\s+songs?|telugu\s+songs?|malayalam\s+songs?|kannada\s+songs?|marathi\s+songs?|urdu\s+songs?|sanskrit\s+songs?|spanish\s+songs?|french\s+songs?|korean\s+songs?|k[\s-]?pop\s+songs?|japanese\s+songs?|chinese\s+songs?|arabic\s+songs?|bhangra\s+songs?|sufi\s+songs?|ghazal\s+songs?|hip[\s-]?hop\s+songs?|devotional\s+songs?|old\s+songs?|new\s+songs?)\b/i.test(
        lower
      ))
  ) {
    return 'recommend';
  }

  // Follow-up refinement inside active recommendation mode
  if (
    prevContext?.activeIntent === 'recommend' &&
    /\b(now\s+suggest|what\s+about|how\s+about|more\s+songs|different\s+ones|another\s+artist|by\s+[a-z]+)\b/i.test(
      lower
    ) &&
    !looksLikeKnowledgeQuestion(lower)
  ) {
    return 'recommend';
  }

  // 4. Explicit Song / Artist / Album Catalog Search
  if (
    /\b(search\s+(for\s+)?(song|track|artist|album)|who\s+sang|which\s+album|release\s+year\s+of|find\s+artist|find\s+album)\b/i.test(
      lower
    )
  ) {
    return 'search';
  }

  // 5. Default to Music Knowledge Assistant (unprefixed pasted lyrics are checked seamlessly inside turn handling)
  return 'knowledge';
}

function buildLyricsTurnResponse(
  lyricsResult: LyricIdentifyResponse,
  prevCtx: ConversationContextState
): ChatTurnResponse {
  const mdLines: string[] = [];
  let identified: ConversationContextState['lastIdentifiedSong'] =
    prevCtx.lastIdentifiedSong;

  if (lyricsResult.matched) {
    const top = lyricsResult.matches[0];
    identified = {
      title: top.title,
      artist: top.artist,
      album: top.album,
      year: top.year,
    };
    mdLines.push(`### ${lyricsResult.message}`);
    mdLines.push(
      `Top match: **${top.title}** by **${top.artist}** (*${top.album}*, ${top.year}) — **${top.confidence}% (${top.matchType})**.`
    );
    if (lyricsResult.matches.length > 1) {
      mdLines.push(
        `Multiple possible matches were found; all candidates are shown below so you can verify the exact track.`
      );
    }
  } else {
    mdLines.push(`### No Reliable Lyrics Match Found`);
    mdLines.push(lyricsResult.message);
  }

  return {
    intent: 'lyrics',
    markdown: mdLines.join('\n\n'),
    updatedContext: {
      ...prevCtx,
      activeIntent: 'lyrics',
      lastIdentifiedSong: identified,
      turnCount: prevCtx.turnCount + 1,
    },
    lyricsResult,
    externalWarnings: lyricsResult.externalWarnings,
    followUpSuggestions: lyricsResult.matched
      ? [
          `Recommend songs similar to ${lyricsResult.matches[0].title}`,
          `Suggest songs by ${lyricsResult.matches[0].artist.split('&')[0].split(',')[0].trim()}`,
        ]
      : ['Search by song title or artist instead', 'Recommend romantic Hindi songs'],
  };
}

export async function processConversationTurn(params: {
  message: string;
  context?: ConversationContextState;
  disableExternal?: boolean;
  variationOffset?: number;
}): Promise<ChatTurnResponse> {
  const { message, context, disableExternal, variationOffset } = params;
  const trimmed = message.trim();
  const prevCtx: ConversationContextState = context ?? { turnCount: 0 };
  const intent = detectIntent(trimmed, prevCtx);

  // --- INTENT 1: LYRICS IDENTIFICATION (independent of prior context) ---
  if (intent === 'lyrics') {
    const extractedLyrics = extractQuotedOrAfterColon(trimmed);
    const lyricsResult = await identifySongByLyrics(
      extractedLyrics.length >= 1 ? extractedLyrics : trimmed,
      { disableExternal }
    );
    return buildLyricsTurnResponse(lyricsResult, prevCtx);
  }

  // --- INTENT 2: MUSIC RECOMMENDATIONS ---
  if (intent === 'recommend') {
    let effectiveQuery = trimmed;
    if (
      /\b(similar\s+songs|songs?\s+like\s+(this|that|it))\b/i.test(trimmed) &&
      prevCtx.lastIdentifiedSong
    ) {
      effectiveQuery = `Recommend songs similar to ${prevCtx.lastIdentifiedSong.title}`;
    }

    const recOutput = await getRecommendations(
      effectiveQuery,
      prevCtx.recommendationPrefs,
      {
        disableExternal,
        variationOffset,
      }
    );

    const mdIntro =
      recOutput.recommendations.length > 0
        ? `### Song Recommendations\n\n${recOutput.summary}`
        : `### Recommendations\n\n${recOutput.summary}`;

    return {
      intent: 'recommend',
      markdown: mdIntro,
      updatedContext: {
        ...prevCtx,
        activeIntent: 'recommend',
        recommendationPrefs: recOutput.preferencesUsed,
        turnCount: prevCtx.turnCount + 1,
      },
      recommendations: recOutput.recommendations,
      externalWarnings: recOutput.externalWarnings,
      followUpSuggestions: [
        'Now suggest songs by Shreya Ghoshal',
        'Recommend underrated Bollywood songs',
        'Suggest English songs for studying',
      ],
    };
  }

  // --- INTENT 3: CATALOG SEARCH (Title / Artist / Album) ---
  if (intent === 'search') {
    let query = extractSearchQuery(trimmed) || trimmed;
    if (
      /\b(this song|that song|tell me more about it)\b/i.test(trimmed) &&
      prevCtx.lastIdentifiedSong
    ) {
      query = `${prevCtx.lastIdentifiedSong.title} ${prevCtx.lastIdentifiedSong.artist}`;
    }

    const searchOut = await searchCatalogUnified(query, {
      disableExternal,
      limit: 6,
    });

    const md =
      searchOut.tracks.length > 0
        ? `### Music Catalog Results for "${query}"\n\nFound ${searchOut.tracks.length} matching recordings from TuneBee’s local catalog and public metadata APIs.`
        : `### No Catalog Matches for "${query}"\n\nNo matching songs or artists were returned. Check the spelling or try searching just the artist or song title.`;

    return {
      intent: 'search',
      markdown: md,
      updatedContext: {
        ...prevCtx,
        activeIntent: 'search',
        lastSearchedQuery: query,
        turnCount: prevCtx.turnCount + 1,
      },
      searchResults: searchOut.tracks,
      externalWarnings: searchOut.warnings,
      followUpSuggestions: [
        `Recommend songs by ${searchOut.tracks[0]?.artist || 'this artist'}`,
        'Explain music theory basics',
      ],
    };
  }

  // --- INTENT 4: INDEPENDENT MUSIC QUIZ ---
  if (intent === 'quiz') {
    const categories = getQuizCategories()
      .map((c) => c.name)
      .filter((n) => n !== 'All Categories');
    const matchedCategory = categories.find((c) =>
      trimmed.toLowerCase().includes(c.toLowerCase())
    );

    return {
      intent: 'quiz',
      markdown: matchedCategory
        ? `### Ready for the **${matchedCategory}** Quiz!\n\nLaunch the interactive **Music Quiz** below to answer randomized 4-option questions with instant explanations and score tracking.`
        : `### TuneBee Interactive Music Quiz\n\nChoose a category in the **Music Quiz** panel—covering Bollywood music, English music, Old & New Hindi songs, Artists, Music Theory, and Music History.`,
      updatedContext: {
        ...prevCtx,
        activeIntent: 'quiz',
        turnCount: prevCtx.turnCount + 1,
      },
      quizPrompt: {
        suggestedCategory: matchedCategory,
        availableCategories: categories,
      },
      followUpSuggestions: [
        'What is a chord progression?',
        'Recommend romantic Hindi songs',
      ],
    };
  }

  // --- INTENT 5: STRUCTURED MUSIC KNOWLEDGE ASSISTANT + AUTO LYRIC DETECTION ---
  const lower = trimmed.toLowerCase();
  if (/^(hi|hello|hey|namaste|namaskar|hola)\b/.test(lower) && lower.length < 30) {
    return {
      intent: 'knowledge',
      markdown: `### Welcome to TuneBee\n\nI can help you without any paid API key across four core tools:\n- **Music Knowledge**: Ask about music theory, rhythm & talas, instruments, singing techniques, Bollywood/Western history, or recording & mixing.\n- **Multi-Language Lyrics Identification**: Paste single lines or full multi-line paragraphs in **Hindi, Punjabi, Haryanvi, Gujarati, Bengali, Tamil, Telugu, Malayalam, Kannada, Marathi, Urdu, Sanskrit, English, Spanish, French, Korean, Japanese, Chinese, Arabic, or Hinglish**.\n- **Recommendations**: Ask for songs across any language, artist, mood, genre, or similar tracks.\n- **Music Quiz & Catalog Search**: Test your knowledge or look up song, artist, and album metadata via iTunes & MusicBrainz.`,
      updatedContext: {
        ...prevCtx,
        activeIntent: 'knowledge',
        turnCount: prevCtx.turnCount + 1,
      },
      followUpSuggestions: [
        'What is the difference between a scale, a mode, and a raga?',
        'Recommend Haryanvi & Gujarati songs',
        'i love the way you call me senorita, oh wish i could pretend i did not need ya',
      ],
    };
  }

  // Auto-detect unprefixed pasted lyrics (single lines, non-Latin scripts, or multi-line paragraphs)
  const wordCount = trimmed.split(/\s+/).filter(Boolean).length;
  const lineCount = trimmed
    .split(/\r?\n/)
    .filter((l) => l.trim().length > 0).length;
  const hasNonLatinScript =
    /[\u0900-\u0DFF\u0600-\u06FF\uAC00-\uD7AF\u3040-\u30FF\u4E00-\u9FFF]/.test(
      trimmed
    );
  const hasLyricsShape =
    !looksLikeKnowledgeQuestion(lower) &&
    !trimmed.endsWith('?') &&
    (wordCount >= 4 || hasNonLatinScript || lineCount >= 2);

  if (hasLyricsShape) {
    const autoLyricCheck = await identifySongByLyrics(trimmed, { disableExternal });
    if (
      (autoLyricCheck.matched && (autoLyricCheck.matches[0]?.confidence ?? 0) >= 60) ||
      lineCount >= 2
    ) {
      return buildLyricsTurnResponse(autoLyricCheck, prevCtx);
    }
  }

  const knowledgeReply = answerMusicKnowledgeQuestion(trimmed, {
    lastTopicId:
      prevCtx.activeIntent === 'knowledge'
        ? prevCtx.lastKnowledgeTopicId
        : undefined,
    variationOffset,
  });

  if (knowledgeReply.found) {
    return {
      intent: 'knowledge',
      markdown: knowledgeReply.markdown,
      updatedContext: {
        ...prevCtx,
        activeIntent: 'knowledge',
        lastKnowledgeTopicId: knowledgeReply.topicId,
        turnCount: prevCtx.turnCount + 1,
      },
      followUpSuggestions: knowledgeReply.followUpSuggestions,
    };
  }

  // Fallback: check if the user typed a short song title or artist name directly
  if (wordCount <= 6) {
    const catalogFallback = await searchCatalogUnified(trimmed, {
      disableExternal,
      limit: 4,
    });
    if (catalogFallback.tracks.length > 0) {
      return {
        intent: 'search',
        markdown: `### Music Catalog Lookup for "${trimmed}"\n\nI checked TuneBee's music catalog and public metadata APIs for **"${trimmed}"**:`,
        updatedContext: {
          ...prevCtx,
          activeIntent: 'search',
          lastSearchedQuery: trimmed,
          turnCount: prevCtx.turnCount + 1,
        },
        searchResults: catalogFallback.tracks,
        externalWarnings: catalogFallback.warnings,
        followUpSuggestions: [
          'Explain music theory basics',
          'Recommend energetic songs for workouts',
        ],
      };
    }
  }

  return {
    intent: 'knowledge',
    markdown: `### Let's Focus on Music\n\nI didn't find a direct match for **"${trimmed}"** in TuneBee's music knowledge base or lyrics index.\n\nTry asking about:\n- **Music Theory & Rhythm**: scales, chords, Circle of Fifths, syncopation, ragas, talas\n- **Production & Singing**: EQ, compression, reverb/delay, mixing vs mastering, breath support, meend & murki\n- **Lyrics & Discovery**: paste a distinctive chorus line, **recommend songs**, **search a song/artist**, or **start a music quiz**.`,
    updatedContext: {
      ...prevCtx,
      activeIntent: 'knowledge',
      turnCount: prevCtx.turnCount + 1,
    },
    followUpSuggestions: [
      'What is the difference between a scale, a mode, and a raga?',
      'Explain mixing versus mastering',
      'Recommend underrated Bollywood songs',
    ],
  };
}
