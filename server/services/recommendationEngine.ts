import {
  CatalogTrack,
  RecommendationPreferences,
  SongRecord,
} from '../types.ts';
import { loadSongsDatabase } from './lyricsMatcher.ts';
import { searchItunesCatalog } from './musicExternalApi.ts';

export interface RecommendationOutput {
  preferencesUsed: RecommendationPreferences;
  recommendations: CatalogTrack[];
  summary: string;
  externalWarnings: string[];
}

const KNOWN_ARTISTS = [
  'Arijit Singh',
  'Shreya Ghoshal',
  'A.R. Rahman',
  'AR Rahman',
  'Kishore Kumar',
  'Lata Mangeshkar',
  'Mohammed Rafi',
  'Sonu Nigam',
  'Atif Aslam',
  'KK',
  'Mohit Chauhan',
  'Pritam',
  'Amit Trivedi',
  'Anuv Jain',
  'Prateek Kuhad',
  'The Local Train',
  'Jubin Nautiyal',
  'Ali Sethi',
  'Shae Gill',
  'Diljit Dosanjh',
  'Karan Aujla',
  'AP Dhillon',
  'Shubh',
  'Sidhu Moose Wala',
  'Harrdy Sandhu',
  'Guru Randhawa',
  'Satinder Sartaaj',
  'Amrinder Gill',
  'Gurdas Maan',
  'B Praak',
  'Jasleen Royal',
  'Vishal Mishra',
  'Darshan Raval',
  'Sunidhi Chauhan',
  'Alka Yagnik',
  'Udit Narayan',
  'Kumar Sanu',
  'Shankar Mahadevan',
  'Shilpa Rao',
  'Sukhwinder Singh',
  'Papon',
  'Lucky Ali',
  'Jagjit Singh',
  'Nusrat Fateh Ali Khan',
  'Rahat Fateh Ali Khan',
  'Abida Parveen',
  'DIVINE',
  'King',
  'Badshah',
  'Yo Yo Honey Singh',
  'Renuka Panwar',
  'Raju Punjabi',
  'Sapna Choudhary',
  'DC Madana',
  'Masoom Sharma',
  'Aditya Gadhvi',
  'Manhar Udhas',
  'Kinjal Dave',
  'Anupam Roy',
  'Rabindranath Tagore',
  'Dhanush',
  'Anirudh Ravichander',
  'Sid Sriram',
  'Ilaiyaraaja',
  'M.M. Keeravani',
  'Devi Sri Prasad',
  'Vineeth Sreenivasan',
  'Vijay Yesudas',
  'Vijay Prakash',
  'B. Ajaneesh Loknath',
  'Ajay-Atul',
  'Uma Mohan',
  'Ed Sheeran',
  'Taylor Swift',
  'Coldplay',
  'The Weeknd',
  'Adele',
  'Queen',
  'The Beatles',
  'Eminem',
  'Imagine Dragons',
  'Billie Eilish',
  'John Legend',
  'Miles Davis',
  'Eagles',
  'Yiruma',
  'Shawn Mendes',
  'Camila Cabello',
  'Dua Lipa',
  'Harry Styles',
  'Bruno Mars',
  'Lady Gaga',
  'Miley Cyrus',
  'Glass Animals',
  'One Direction',
  'Charlie Puth',
  'Justin Bieber',
  'Linkin Park',
  'Pink Floyd',
  'BTS',
  'BLACKPINK',
  'PSY',
  'YOASOBI',
  'Kenshi Yonezu',
  'Indila',
  'Stromae',
  'Enrique Iglesias',
  'Luis Fonsi',
  'Shakira',
  'Bad Bunny',
  'Amr Diab',
  'Balti',
  'Fairuz',
  'Teresa Teng',
  'Jay Chou',
  'Talha Anjum',
  'Talhah Yunus',
  'Young Stunners',
  'Kaifi Khalil',
  'Abdul Hannan',
  'Maanu',
  'Annural Khalid',
  'Mehdi Hassan',
  'Naseebo Lal',
  'Armaan Malik',
  'Tulsi Kumar',
  'Neha Kakkar',
  'Neeti Mohan',
  'DJ Chetas',
  'DJ Kiran Kamath',
  'Vidya Vox',
  'Michel Teló',
  'Nena',
];

const MOOD_KEYWORDS: Array<{ mood: string; patterns: RegExp[] }> = [
  { mood: 'romantic', patterns: [/\bromantic\b/i, /\blove\b/i, /\bpyaar\b/i, /\bishq\b/i] },
  { mood: 'sad', patterns: [/\bsad\b/i, /\bheartbreak\b/i, /\bbreakup\b/i, /\bcry\b/i, /\budaas\b/i, /\bdukh\b/i, /\bemotional\b/i] },
  { mood: 'rainy', patterns: [/\brainy\b/i, /\brain\b/i, /\bmonsoon\b/i, /\bbaarish\b/i] },
  { mood: 'party', patterns: [/\bparty\b/i, /\bdance\b/i, /\bclub\b/i, /\bbhangra\b/i, /\bgarba\b/i, /\bwedding\b/i] },
  { mood: 'study', patterns: [/\bstudy\b/i, /\bstudying\b/i, /\bfocus\b/i, /\bconcentration\b/i, /\bwork\b/i, /\blofi\b/i, /\blo-fi\b/i] },
  { mood: 'workout', patterns: [/\bworkout\b/i, /\bgym\b/i, /\bexercise\b/i, /\brunning\b/i, /\benergetic\b/i, /\benergy\b/i, /\bpump\b/i] },
  { mood: 'motivational', patterns: [/\bmotivational\b/i, /\bmotivation\b/i, /\binspiring\b/i, /\bhustle\b/i] },
  { mood: 'chill', patterns: [/\bchill\b/i, /\brelax\b/i, /\bcalm\b/i, /\bpeaceful\b/i, /\bsoothing\b/i, /\bacoustic\b/i] },
  { mood: 'happy', patterns: [/\bhappy\b/i, /\bupbeat\b/i, /\bcheerful\b/i, /\bjoy\b/i, /\bfeel good\b/i] },
  { mood: 'nostalgic', patterns: [/\bnostalgic\b/i, /\bretro\b/i, /\bold\b/i, /\bclassic\b/i, /\bevergreen\b/i] },
  { mood: 'sufi', patterns: [/\bsufi\b/i, /\bdevotional\b/i, /\bspiritual\b/i, /\bqawwali\b/i, /\bchant\b/i] },
];

const GENRE_KEYWORDS: Array<{ genre: string; patterns: RegExp[] }> = [
  { genre: 'Mashup', patterns: [/\bmash[\s-]?ups?\b/i, /\bmixtape\b/i, /\bmedley\b/i, /\bremix(?:es)?\b/i] },
  { genre: 'Hip-Hop', patterns: [/\bhip[\s-]?hop\b/i, /\brap\b/i, /\btrap\b/i, /\bdesi\s+rap\b/i] },
  { genre: 'Sufi', patterns: [/\bsufi\b/i, /\bqawwali\b/i] },
  { genre: 'Devotional', patterns: [/\bdevotional\b/i, /\bbhajan\b/i, /\bspiritual\b/i, /\bstotram\b/i, /\bmantra\b/i] },
  { genre: 'Ghazal', patterns: [/\bghazal\b/i] },
  { genre: 'Bhangra', patterns: [/\bbhangra\b/i] },
  { genre: 'Garba', patterns: [/\bgarba\b/i, /\bdandiya\b/i] },
  { genre: 'Rock', patterns: [/\brock\b/i, /\bhindi\s+rock\b/i, /\bclassic\s+rock\b/i] },
  { genre: 'Indie', patterns: [/\bindie\b/i] },
  { genre: 'Acoustic', patterns: [/\bacoustic\b/i, /\bunplugged\b/i] },
  { genre: 'Folk', patterns: [/\bfolk\b/i] },
  { genre: 'Instrumental', patterns: [/\binstrumental\b/i, /\bpiano\b/i, /\blo[\s-]?fi\b/i] },
  { genre: 'Jazz', patterns: [/\bjazz\b/i] },
  { genre: 'Classical', patterns: [/\bclassical\b/i] },
  { genre: 'R&B', patterns: [/\br&b\b/i, /\bsoul\b/i, /\bsoulful\b/i] },
  { genre: 'Dance Pop', patterns: [/\bdance\b/i, /\bparty\b/i, /\bdisco\b/i, /\bsynth[\s-]?pop\b/i] },
  { genre: 'Pop', patterns: [/\bpop\b/i, /\bk[\s-]?pop\b/i, /\bj[\s-]?pop\b/i] },
  { genre: 'Bollywood', patterns: [/\bbollywood\b/i, /\bfilmi\b/i] },
];

export function extractRecommendationPreferences(
  message: string,
  priorPrefs?: RecommendationPreferences
): RecommendationPreferences {
  const lower = message.toLowerCase();
  const next: RecommendationPreferences = {};

  // 1. Check explicit "similar to <song>"
  const similarMatch = message.match(
    /(?:similar to|like the song|songs like)\s+["']?([a-zA-Z0-9\s'/-]{2,40})["']?/i
  );
  if (similarMatch?.[1]) {
    next.similarToSong = similarMatch[1].trim();
  }

  // 2. Check explicit artist mention from known list OR "songs by <Artist>" pattern
  for (const artist of KNOWN_ARTISTS) {
    const escaped = artist.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (new RegExp(`\\b${escaped}\\b`, 'i').test(message)) {
      next.artist = artist === 'AR Rahman' ? 'A.R. Rahman' : artist;
      break;
    }
  }
  if (!next.artist && !next.similarToSong) {
    const byMatch = message.match(
      /(?:songs?\s+by|tracks?\s+by|music\s+by|by)\s+([A-Z][a-zA-Z.\s&-]{2,32})/i
    );
    if (byMatch?.[1]) {
      const candidate = byMatch[1]
        .replace(/\b(for|songs|music|please|now)\b/gi, '')
        .trim();
      if (candidate.length >= 2) {
        next.artist = candidate;
      }
    }
  }

  // 3. Check language across all supported languages (Auto leaves language open)
  const isExplicitAuto = /\bauto\s*[–-]\s*all\s*languages\b/i.test(lower);
  const wantsHindi = /\bhindi\b|\bbollywood\b|\bhindustani\b/i.test(lower);
  const wantsPunjabi = /\bpunjabi\b|\bbhangra\b/i.test(lower);
  const wantsHaryanvi = /\bharyanvi\b|\bharayana\b|\bharyana\b/i.test(lower);
  const wantsGujarati = /\bgujarati\b|\bgarba\b/i.test(lower);
  const wantsBengali = /\bbengali\b|\bbangla\b|\brabindra\b/i.test(lower);
  const wantsTamil = /\btamil\b|\bkollywood\b/i.test(lower);
  const wantsTelugu = /\btelugu\b|\btollywood\b/i.test(lower);
  const wantsMalayalam = /\bmalayalam\b|\bmollywood\b/i.test(lower);
  const wantsKannada = /\bkannada\b|\bsandalwood\b/i.test(lower);
  const wantsMarathi = /\bmarathi\b/i.test(lower);
  const wantsUrdu = /\burdu\b/i.test(lower);
  const wantsSanskrit = /\bsanskrit\b|\bstotram\b|\bstotra\b/i.test(lower);
  const wantsSpanish = /\bspanish\b|\blatin\b|\breggaeton\b/i.test(lower);
  const wantsFrench = /\bfrench\b|\bchanson\b/i.test(lower);
  const wantsKorean = /\bkorean\b|\bk[\s-]?pop\b/i.test(lower);
  const wantsJapanese = /\bjapanese\b|\bj[\s-]?pop\b|\banime\b/i.test(lower);
  const wantsChinese = /\bchinese\b|\bmandopop\b|\bcantopop\b|\bmandarin\b/i.test(lower);
  const wantsArabic = /\barabic\b/i.test(lower);
  const wantsEnglish = /\benglish\b|\bwestern\b|\bhollywood\b/i.test(lower);
  const wantsHinglish = /\bhinglish\b|\bmultilingual\b|\bfusion\b/i.test(lower);
  const wantsOther = /\bother\s+languages\b|\bworld\s+music\b/i.test(lower);

  if (!isExplicitAuto) {
    if (wantsHindi && wantsPunjabi) {
      next.language = 'Hindi & Punjabi';
    } else if (wantsHindi && wantsUrdu) {
      next.language = 'Hindi & Urdu';
    } else if (wantsUrdu && wantsEnglish) {
      next.language = 'Urdu & English';
    } else if (wantsHaryanvi) {
      next.language = 'Haryanvi';
    } else if (wantsGujarati) {
      next.language = 'Gujarati';
    } else if (wantsBengali) {
      next.language = 'Bengali';
    } else if (wantsTamil) {
      next.language = 'Tamil';
    } else if (wantsTelugu) {
      next.language = 'Telugu';
    } else if (wantsMalayalam) {
      next.language = 'Malayalam';
    } else if (wantsKannada) {
      next.language = 'Kannada';
    } else if (wantsMarathi) {
      next.language = 'Marathi';
    } else if (wantsUrdu) {
      next.language = 'Urdu';
    } else if (wantsSanskrit) {
      next.language = 'Sanskrit';
    } else if (wantsSpanish) {
      next.language = 'Spanish';
    } else if (wantsFrench) {
      next.language = 'French';
    } else if (wantsKorean) {
      next.language = 'Korean (K-Pop)';
    } else if (wantsJapanese) {
      next.language = 'Japanese';
    } else if (wantsChinese) {
      next.language = 'Chinese';
    } else if (wantsArabic) {
      next.language = 'Arabic';
    } else if (wantsHinglish) {
      next.language = 'Hinglish / Multilingual Fusion';
    } else if (wantsOther) {
      next.language = 'Other Languages';
    } else if (wantsPunjabi) {
      next.language = 'Punjabi';
    } else if (wantsHindi) {
      next.language = 'Hindi';
    } else if (wantsEnglish) {
      next.language = 'English';
    }
  }

  // 4. Check mood
  for (const item of MOOD_KEYWORDS) {
    if (item.patterns.some((p) => p.test(lower))) {
      next.mood = item.mood;
      break;
    }
  }

  // 5. Check genre / song type
  for (const item of GENRE_KEYWORDS) {
    if (item.patterns.some((p) => p.test(lower))) {
      next.genre = item.genre;
      break;
    }
  }

  // 6. Check underrated / indie modifier
  if (/\bunderrated\b|\bhidden gem\b|\bless known\b/i.test(lower)) {
    next.underrated = true;
  }

  // 7. Check decade / era
  const decadeMatch = lower.match(/\b(19[5-9]0s|20[0-2]0s|90s|80s|70s|60s)\b/);
  if (decadeMatch) {
    next.decade = decadeMatch[1];
  } else if (/\bold\b|\bclassic\b|\bretro\b/i.test(lower)) {
    next.decade = 'classic';
  } else if (/\bnew\b|\blatest\b|\brecent\b|\bmodern\b/i.test(lower)) {
    next.decade = 'modern';
  }

  // 8. Follow-up refinement logic (only keep prior prefs when refining without resetting language/artist)
  const isFollowUpRefinement =
    /\b(more|another|different|instead|also|what about|how about|now)\b/i.test(
      lower
    );

  if (isFollowUpRefinement && priorPrefs) {
    if (!next.artist && !next.mood && !next.similarToSong && !next.language && priorPrefs.artist) {
      next.artist = priorPrefs.artist;
    }
    if (!next.language && !next.artist && !isExplicitAuto && priorPrefs.language) {
      next.language = priorPrefs.language;
    }
    if (!next.mood && !next.artist && priorPrefs.mood) {
      next.mood = priorPrefs.mood;
    }
    if (!next.genre && !next.artist && priorPrefs.genre) {
      next.genre = priorPrefs.genre;
    }
  }

  return next;
}

function matchesLanguagePreference(songLang: string, prefLang: string): boolean {
  const sl = songLang.toLowerCase();
  const pl = prefLang.toLowerCase();

  if (pl.startsWith('auto') || pl === 'all' || pl === 'all languages') {
    return true;
  }
  if (pl === 'hindi & punjabi') {
    return sl === 'hindi' || sl === 'punjabi' || sl === 'hinglish';
  }
  if (pl === 'hindi & urdu') {
    return sl === 'hindi & urdu' || sl === 'urdu' || sl === 'hindi';
  }
  if (pl === 'urdu & english') {
    return (
      sl === 'urdu & english' ||
      sl === 'urdu' ||
      sl === 'hinglish / multilingual fusion'
    );
  }
  if (pl === 'urdu') {
    return sl === 'urdu' || sl === 'hindi & urdu' || sl === 'urdu & english';
  }
  if (pl.includes('hinglish') || pl.includes('multilingual fusion')) {
    return (
      sl === 'hinglish' ||
      sl === 'hinglish / multilingual fusion' ||
      sl === 'hindi' ||
      sl === 'punjabi' ||
      sl === 'urdu & english' ||
      sl.includes('fusion')
    );
  }
  if (pl.includes('korean')) {
    return sl.includes('korean') || sl.includes('k-pop');
  }
  if (pl === 'other languages') {
    return [
      'other languages',
      'spanish',
      'french',
      'japanese',
      'chinese',
      'arabic',
      'sanskrit',
      'bengali',
      'marathi',
      'kannada',
      'malayalam',
      'tamil',
      'telugu',
      'urdu',
      'hindi & urdu',
      'urdu & english',
      'gujarati',
      'haryanvi',
      'italian',
      'portuguese',
      'german',
    ].some((x) => sl.includes(x));
  }
  if (pl === 'hindi') {
    return sl === 'hindi' || sl === 'hinglish' || sl === 'hindi & urdu';
  }
  return sl === pl || sl.includes(pl) || pl.includes(sl);
}

function scoreLocalSongForPrefs(
  song: SongRecord,
  prefs: RecommendationPreferences
): { score: number; reasons: string[] } {
  let score = 0;
  const reasons: string[] = [];

  if (prefs.artist) {
    const artistLower = prefs.artist.toLowerCase();
    if (song.artist.toLowerCase().includes(artistLower)) {
      score += 55;
      reasons.push(`Performed by ${song.artist}`);
    } else {
      score -= 60;
    }
  }

  if (prefs.similarToSong) {
    const targetLower = prefs.similarToSong.toLowerCase();
    const songs = loadSongsDatabase();
    const refSong = songs.find((s) =>
      s.title.toLowerCase().includes(targetLower)
    );
    if (refSong) {
      if (song.id === refSong.id) {
        score -= 100;
      } else {
        const sharedMoods = song.moods.filter((m) =>
          refSong.moods.includes(m)
        );
        const sharedTags = song.similarTags.filter((t) =>
          refSong.similarTags.includes(t)
        );
        if (song.language === refSong.language) score += 15;
        if (sharedMoods.length > 0) {
          score += sharedMoods.length * 14;
          reasons.push(
            `Shares a ${sharedMoods[0]} mood with ${refSong.title}`
          );
        }
        if (sharedTags.length > 0) {
          score += sharedTags.length * 16;
          reasons.push(
            `Similar musical style and arrangement to ${refSong.title}`
          );
        }
      }
    }
  }

  if (prefs.language) {
    if (matchesLanguagePreference(song.language, prefs.language)) {
      const sl = song.language.toLowerCase();
      const pl = prefs.language.toLowerCase();
      if (sl === pl) {
        score += 36;
      } else if (pl === 'hindi & urdu' && sl === 'urdu') {
        score += 28;
      } else {
        score += 18;
      }
      reasons.push(`${song.language} track`);
    } else if (!prefs.artist) {
      score -= 40;
    }
  }

  if (prefs.mood) {
    if (song.moods.includes(prefs.mood)) {
      score += 32;
      reasons.push(`Fits a ${prefs.mood} vibe`);
    } else if (!prefs.artist) {
      score -= 14;
    }
  }

  if (prefs.genre) {
    const gLower = prefs.genre.toLowerCase();
    const genreMatch = song.genres.some(
      (g) => g.toLowerCase().includes(gLower) || gLower.includes(g.toLowerCase())
    );
    if (genreMatch) {
      score += 30;
      reasons.push(`${song.genres[0]} style`);
    } else if (!prefs.artist && !prefs.mood) {
      score -= 14;
    }
  }

  if (prefs.underrated) {
    if (song.underrated) {
      score += 28;
      reasons.push('Underrated / indie-leaning gem');
    } else {
      score -= 15;
    }
  }

  if (prefs.decade) {
    if (prefs.decade === 'classic' && song.year < 1995) {
      score += 22;
      reasons.push(`Classic ${song.decade} era`);
    } else if (prefs.decade === 'modern' && song.year >= 2018) {
      score += 20;
      reasons.push(`Modern ${song.decade} release`);
    } else if (song.decade.toLowerCase().includes(prefs.decade.toLowerCase())) {
      score += 24;
      reasons.push(`From the ${song.decade}`);
    } else if (!prefs.artist) {
      score -= 12;
    }
  }

  // When user asks broadly (e.g. "All Types" / general Hindi & Punjabi), give a gentle base score
  if (
    !prefs.artist &&
    !prefs.similarToSong &&
    !prefs.mood &&
    !prefs.genre &&
    !prefs.decade &&
    !prefs.underrated &&
    !prefs.language
  ) {
    score += 18;
    reasons.push(`${song.language} · ${song.genres[0]}`);
  }

  return { score, reasons };
}

export async function getRecommendations(
  message: string,
  priorPrefs?: RecommendationPreferences,
  options?: { disableExternal?: boolean; variationOffset?: number }
): Promise<RecommendationOutput> {
  const prefs = extractRecommendationPreferences(message, priorPrefs);
  const songs = loadSongsDatabase();
  const offset = options?.variationOffset ?? 0;

  // 1. Score local catalog
  const rankedLocal = songs
    .map((song) => {
      const { score, reasons } = scoreLocalSongForPrefs(song, prefs);
      return { song, score, reasons };
    })
    .filter((entry) => entry.score > 10)
    .sort((a, b) => b.score - a.score);

  const rotatedLocal =
    rankedLocal.length > 3 && offset > 0
      ? [
          ...rankedLocal.slice(offset % rankedLocal.length),
          ...rankedLocal.slice(0, offset % rankedLocal.length),
        ]
      : rankedLocal;

  const externalWarnings: string[] = [];
  const results: CatalogTrack[] = [];
  const seenKeys = new Set<string>();

  // When user asks broadly (Auto – All Languages), ensure a diverse multi-language mix rather than clustering only the first entries
  const isBroadOpenRequest =
    !prefs.artist &&
    !prefs.similarToSong &&
    !prefs.mood &&
    !prefs.genre &&
    !prefs.decade &&
    !prefs.underrated &&
    !prefs.language;

  let orderedLocal = rotatedLocal;
  if (isBroadOpenRequest && rotatedLocal.length > 8) {
    const picked: typeof rotatedLocal = [];
    const usedLangs = new Set<string>();
    for (const item of rotatedLocal) {
      if (!usedLangs.has(item.song.language)) {
        picked.push(item);
        usedLangs.add(item.song.language);
      }
    }
    for (const item of rotatedLocal) {
      if (!picked.includes(item)) picked.push(item);
    }
    orderedLocal = picked;
  }

  // 2. Build live iTunes Search query tailored to the active request
  const searchTerms: string[] = [];
  if (prefs.artist) searchTerms.push(prefs.artist);
  if (prefs.mood && !prefs.artist) searchTerms.push(prefs.mood);
  if (prefs.genre && !prefs.artist) searchTerms.push(prefs.genre);
  if (prefs.language && !prefs.artist) {
    if (prefs.language === 'Hindi & Punjabi') {
      searchTerms.push('Hindi Punjabi');
    } else if (prefs.language === 'Hindi & Urdu') {
      searchTerms.push('Hindi Urdu ghazal sufi');
    } else if (prefs.language === 'Urdu & English') {
      searchTerms.push('Urdu English coke studio');
    } else if (prefs.language === 'Korean (K-Pop)') {
      searchTerms.push('K-Pop Korean hits');
    } else if (prefs.language === 'Hinglish / Multilingual Fusion') {
      searchTerms.push('Hindi English fusion');
    } else if (prefs.language === 'Other Languages') {
      searchTerms.push('world music acoustic hits');
    } else {
      searchTerms.push(`${prefs.language} songs`);
    }
  }
  if (prefs.decade && prefs.decade !== 'modern' && !prefs.artist) {
    searchTerms.push(prefs.decade);
  }
  if (prefs.underrated && !prefs.artist) searchTerms.push('indie acoustic');
  if (prefs.similarToSong && !prefs.artist) {
    const ref = songs.find((s) =>
      s.title.toLowerCase().includes(prefs.similarToSong!.toLowerCase())
    );
    if (ref) {
      searchTerms.push(ref.artist.split('&')[0].trim());
    } else {
      searchTerms.push(prefs.similarToSong);
    }
  }
  if (searchTerms.length === 0) {
    const cleanedMsg = message
      .replace(/auto\s*[–-]\s*all\s*languages\s*\(recommended\)/gi, '')
      .replace(/recommend|suggest|songs?|music|please|diverse|across|all|languages/gi, '')
      .trim();
    searchTerms.push(cleanedMsg || 'global hits Indian pop acoustic');
  }

  const itunesQuery = searchTerms.join(' ').trim();
  const itunesRes = await searchItunesCatalog(itunesQuery, 10, {
    disableExternal: options?.disableExternal,
  });
  if (itunesRes.warning) {
    externalWarnings.push(itunesRes.warning);
  }

  // Add top local curated matches first (up to 6, enriched with iTunes art/links/previews)
  for (const item of orderedLocal.slice(0, 6)) {
    const key = `${item.song.title.toLowerCase()}::${item.song.artist
      .split('&')[0]
      .split(',')[0]
      .trim()
      .toLowerCase()}`;
    if (seenKeys.has(key)) continue;
    seenKeys.add(key);

    const matchingItunes = itunesRes.tracks.find((t) =>
      t.title.toLowerCase().includes(item.song.title.toLowerCase())
    );

    results.push({
      id: item.song.id,
      title: item.song.title,
      artist: item.song.artist,
      album: item.song.album,
      year: item.song.year,
      genre: item.song.genres.join(' · '),
      artworkUrl: matchingItunes?.artworkUrl,
      trackViewUrl: matchingItunes?.trackViewUrl,
      previewUrl: matchingItunes?.previewUrl,
      source: matchingItunes ? 'iTunes Search API' : 'Local Song Catalog',
      matchReason: `${item.reasons.join(' · ')} (${item.song.genres[0]}, ${item.song.year})`,
    });
  }

  // Supplement up to 8 results with live iTunes tracks when helpful
  if (results.length < 6 && itunesRes.tracks.length > 0) {
    for (const track of itunesRes.tracks) {
      if (results.length >= 8) break;
      if (
        prefs.artist &&
        !track.artist.toLowerCase().includes(prefs.artist.toLowerCase())
      ) {
        continue;
      }
      if (
        prefs.similarToSong &&
        track.title.toLowerCase().includes(prefs.similarToSong.toLowerCase())
      ) {
        continue;
      }
      const key = `${track.title.toLowerCase()}::${track.artist
        .split('&')[0]
        .split(',')[0]
        .trim()
        .toLowerCase()}`;
      if (seenKeys.has(key)) continue;
      seenKeys.add(key);

      const reasonParts: string[] = [];
      if (prefs.artist) reasonParts.push(`By ${track.artist}`);
      if (prefs.mood) reasonParts.push(`Matches ${prefs.mood} vibe`);
      if (prefs.genre) reasonParts.push(`${prefs.genre} style`);
      if (prefs.language) reasonParts.push(`${prefs.language} catalog`);
      if (track.genre) reasonParts.push(track.genre);
      if (track.year) reasonParts.push(String(track.year));

      results.push({
        ...track,
        matchReason:
          reasonParts.join(' · ') || 'Matched via iTunes Search catalog',
      });
    }
  }

  const descriptorBits: string[] = [];
  if (prefs.underrated) descriptorBits.push('underrated');
  if (prefs.mood) descriptorBits.push(prefs.mood);
  if (prefs.genre) descriptorBits.push(prefs.genre);
  if (prefs.decade) descriptorBits.push(prefs.decade);
  if (prefs.language) descriptorBits.push(prefs.language);
  if (prefs.artist) descriptorBits.push(`by ${prefs.artist}`);
  if (prefs.similarToSong)
    descriptorBits.push(`similar to "${prefs.similarToSong}"`);

  const descLabel = descriptorBits.length
    ? descriptorBits.join(' ')
    : 'all languages & styles';

  const summary =
    results.length > 0
      ? `Here are ${results.length} music recommendations for ${descLabel}:`
      : `I could not find reliable matches for ${descLabel} right now. Try selecting another language (Hindi, Punjabi, Haryanvi, Gujarati, Tamil, English, Korean, etc.), mood, or artist name.`;

  return {
    preferencesUsed: prefs,
    recommendations: results,
    summary,
    externalWarnings,
  };
}
