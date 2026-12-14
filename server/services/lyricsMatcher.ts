import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  CatalogTrack,
  LyricIdentifyResponse,
  LyricMatchCandidate,
  SongRecord,
} from '../types.ts';
import {
  LrclibCandidate,
  searchItunesCatalog,
  searchLrclibCandidates,
  searchMusicBrainzRecordings,
} from './musicExternalApi.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SONGS_DB_PATH = path.resolve(__dirname, '../datasets/songsDatabase.json');

export function loadSongsDatabase(): SongRecord[] {
  const raw = fs.readFileSync(SONGS_DB_PATH, 'utf-8');
  return JSON.parse(raw) as SongRecord[];
}

export function addSongToDatabase(song: SongRecord): SongRecord[] {
  const current = loadSongsDatabase();
  const updated = [song, ...current.filter((s) => s.id !== song.id)];
  fs.writeFileSync(SONGS_DB_PATH, JSON.stringify(updated, null, 2), 'utf-8');
  return updated;
}

const DEVANAGARI_VOWELS: Record<string, string> = {
  अ: 'a', आ: 'aa', इ: 'i', ई: 'ee', उ: 'u', ऊ: 'oo', ए: 'e', ऐ: 'ai', ओ: 'o', औ: 'au', ऋ: 'ri',
};
const DEVANAGARI_MATRAS: Record<string, string> = {
  'ा': 'aa', 'ि': 'i', 'ी': 'ee', 'ु': 'u', 'ू': 'oo', 'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au',
  'ृ': 'ri', '्': '', 'ं': 'n', 'ँ': 'n', 'ः': 'h',
};
const DEVANAGARI_CONSONANTS: Record<string, string> = {
  क: 'k', ख: 'kh', ग: 'g', घ: 'gh', च: 'ch', छ: 'chh', ज: 'j', ज़: 'z', झ: 'jh',
  ट: 't', ठ: 'th', ड: 'd', ड़: 'r', ढ: 'dh', ण: 'n', त: 't', थ: 'th', द: 'd', ध: 'dh',
  न: 'n', प: 'p', फ: 'ph', फ़: 'f', ब: 'b', भ: 'bh', म: 'm', य: 'y', र: 'r', ल: 'l',
  व: 'v', श: 'sh', ष: 'sh', स: 's', ह: 'h', ळ: 'l',
};

const GURMUKHI_VOWELS: Record<string, string> = {
  ਅ: 'a', ਆ: 'aa', ਇ: 'i', ਈ: 'ee', ਉ: 'u', ਊ: 'oo', ਏ: 'e', ਐ: 'ai', ਓ: 'o', ਔ: 'au', ੲ: 'i', ੳ: 'u',
};
const GURMUKHI_MATRAS: Record<string, string> = {
  'ਾ': 'aa', 'ਿ': 'i', 'ੀ': 'ee', 'ੁ': 'u', 'ੂ': 'oo', 'ੇ': 'e', 'ੈ': 'ai', 'ੋ': 'o', 'ੌ': 'au',
  '੍': '', 'ੰ': 'n', 'ਂ': 'n', 'ੱ': '',
};
const GURMUKHI_CONSONANTS: Record<string, string> = {
  ਕ: 'k', ਖ: 'kh', ਗ: 'g', ਘ: 'gh', ਚ: 'ch', ਛ: 'chh', ਜ: 'j', ਜ਼: 'z', ਝ: 'jh',
  ਟ: 't', ਠ: 'th', ਡ: 'd', ੜ: 'r', ਢ: 'dh', ਣ: 'n', ਤ: 't', ਥ: 'th', ਦ: 'd', ਧ: 'dh',
  ਨ: 'n', ਪ: 'p', ਫ: 'ph', ਫ਼: 'f', ਬ: 'b', ਭ: 'bh', ਮ: 'm', ਯ: 'y', ਰ: 'r', ਲ: 'l',
  ਲ਼: 'l', ਵ: 'v', ਸ: 's', ਸ਼: 'sh', ਹ: 'h', ਖ਼: 'kh', ਗ਼: 'gh',
};

const GUJARATI_VOWELS: Record<string, string> = {
  અ: 'a', આ: 'aa', ઇ: 'i', ઈ: 'ee', ઉ: 'u', ઊ: 'oo', એ: 'e', ઐ: 'ai', ઓ: 'o', ઔ: 'au', ઋ: 'ri',
};
const GUJARATI_MATRAS: Record<string, string> = {
  'ા': 'aa', 'િ': 'i', 'ી': 'ee', 'ુ': 'u', 'ૂ': 'oo', 'ે': 'e', 'ૈ': 'ai', 'ો': 'o', 'ૌ': 'au',
  'ૃ': 'ri', '્': '', 'ં': 'n', 'ઁ': 'n', 'ઃ': 'h',
};
const GUJARATI_CONSONANTS: Record<string, string> = {
  ક: 'k', ખ: 'kh', ગ: 'g', ઘ: 'gh', ચ: 'ch', છ: 'chh', જ: 'j', ઝ: 'jh',
  ટ: 't', ઠ: 'th', ડ: 'd', ઢ: 'dh', ણ: 'n', ત: 't', થ: 'th', દ: 'd', ધ: 'dh',
  ન: 'n', પ: 'p', ફ: 'ph', બ: 'b', ભ: 'bh', મ: 'm', ય: 'y', ર: 'r', લ: 'l',
  ળ: 'l', વ: 'v', શ: 'sh', ષ: 'sh', સ: 's', હ: 'h',
};

const BENGALI_VOWELS: Record<string, string> = {
  অ: 'a', আ: 'aa', ই: 'i', ঈ: 'ee', উ: 'u', ঊ: 'oo', এ: 'e', ঐ: 'ai', ও: 'o', ঔ: 'au', ঋ: 'ri',
};
const BENGALI_MATRAS: Record<string, string> = {
  'া': 'aa', 'ি': 'i', 'ী': 'ee', 'ু': 'u', 'ূ': 'oo', 'ে': 'e', 'ৈ': 'ai', 'ো': 'o', 'ৌ': 'au',
  'ৃ': 'ri', '্': '', 'ং': 'n', 'ঁ': 'n', 'ঃ': 'h',
};
const BENGALI_CONSONANTS: Record<string, string> = {
  ক: 'k', খ: 'kh', গ: 'g', ঘ: 'gh', চ: 'ch', ছ: 'chh', জ: 'j', ঝ: 'jh',
  ট: 't', ঠ: 'th', ড: 'd', ঢ: 'dh', ণ: 'n', ত: 't', থ: 'th', দ: 'd', ধ: 'dh',
  ন: 'n', প: 'p', ফ: 'ph', ব: 'b', ভ: 'bh', ম: 'm', য: 'j', য়: 'y', র: 'r', ল: 'l',
  শ: 'sh', ষ: 'sh', স: 's', হ: 'h', ড়: 'r', ঢ়: 'rh',
};

export function transliterateDevanagari(input: string): string {
  const hasSupportedIndic = /[\u0900-\u097F\u0980-\u09FF\u0A00-\u0A7F\u0A80-\u0AFF]/.test(
    input
  );
  if (!hasSupportedIndic) return input;

  let out = '';
  const chars = Array.from(input);
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    const next = chars[i + 1];

    const pair = next === '़' || next === '়' ? ch + next : ch;
    if (pair.length === 2) i++;

    const vowel =
      DEVANAGARI_VOWELS[pair] ??
      GURMUKHI_VOWELS[pair] ??
      GUJARATI_VOWELS[pair] ??
      BENGALI_VOWELS[pair];

    if (vowel) {
      out += vowel;
      continue;
    }

    const consonantInfo: [string, Record<string, string>] | null =
      DEVANAGARI_CONSONANTS[pair]
        ? [DEVANAGARI_CONSONANTS[pair], DEVANAGARI_MATRAS]
        : GURMUKHI_CONSONANTS[pair]
          ? [GURMUKHI_CONSONANTS[pair], GURMUKHI_MATRAS]
          : GUJARATI_CONSONANTS[pair]
            ? [GUJARATI_CONSONANTS[pair], GUJARATI_MATRAS]
            : BENGALI_CONSONANTS[pair]
              ? [BENGALI_CONSONANTS[pair], BENGALI_MATRAS]
              : null;

    if (consonantInfo) {
      const [base, matraMap] = consonantInfo;
      const after = chars[i + 1];
      if (after && matraMap[after] !== undefined) {
        out += base + matraMap[after];
        i++;
      } else {
        out += base + 'a';
      }
      continue;
    }

    const strayMatra =
      DEVANAGARI_MATRAS[pair] ??
      GURMUKHI_MATRAS[pair] ??
      GUJARATI_MATRAS[pair] ??
      BENGALI_MATRAS[pair];
    if (strayMatra !== undefined) {
      out += strayMatra;
    } else {
      out += pair;
    }
  }
  return out;
}

const STOPWORDS = new Set([
  'i', 'me', 'my', 'myself', 'we', 'our', 'you', 'your', 'ya', 'he', 'she', 'it', 'its',
  'they', 'them', 'their', 'this', 'that', 'these', 'those', 'am', 'is', 'are', 'was',
  'were', 'be', 'been', 'being', 'have', 'has', 'had', 'do', 'does', 'did', 'not', 'no',
  'a', 'an', 'the', 'and', 'but', 'if', 'or', 'because', 'as', 'until', 'while', 'of',
  'at', 'by', 'for', 'with', 'about', 'into', 'through', 'to', 'from', 'up', 'down',
  'in', 'out', 'on', 'off', 'over', 'under', 'again', 'then', 'once', 'here', 'there',
  'when', 'where', 'why', 'how', 'all', 'any', 'both', 'each', 'more', 'most', 'other',
  'some', 'such', 'only', 'own', 'same', 'so', 'than', 'too', 'very', 'can', 'will',
  'just', 'should', 'now', 'could', 'would', 'oh', 'ooh', 'ah', 'yeah', 'hey', 'uh',
  'way', 'like', 'know', 'want', 'got', 'get', 'let', 'make', 'see', 'say', 'go',
  'hai', 'hain', 'ho', 'hu', 'hoon', 'hun', 'mein', 'main', 'me', 'ko', 'ka', 'ki',
  'ke', 'se', 'ne', 'par', 'pe', 'ye', 'yeh', 'wo', 'woh', 'bhi', 'toh', 'na', 'nahi',
  'nahin', 'ab', 'jab', 'hum', 'tum', 'tu', 'tera', 'meri', 'mera', 'tere', 'mere',
  'aur', 'kya', 'kyun', 'dil', 'pyaar', 'pyar', 'love', 'need', 'wish', 'call',
  'nu', 'te', 'da', 'di', 'de', 'ni', 've', 're', 'o',
]);

function expandCommonContractions(text: string): string {
  return text
    .replace(/\b(can't|cant)\b/g, 'cannot')
    .replace(/\b(won't|wont)\b/g, 'will not')
    .replace(/\b(don't|dont)\b/g, 'do not')
    .replace(/\b(didn't|didnt)\b/g, 'did not')
    .replace(/\b(doesn't|doesnt)\b/g, 'does not')
    .replace(/\b(isn't|isnt)\b/g, 'is not')
    .replace(/\b(aren't|arent)\b/g, 'are not')
    .replace(/\b(wasn't|wasnt)\b/g, 'was not')
    .replace(/\b(weren't|werent)\b/g, 'were not')
    .replace(/\b(couldn't|couldnt)\b/g, 'could not')
    .replace(/\b(wouldn't|wouldnt)\b/g, 'would not')
    .replace(/\b(shouldn't|shouldnt)\b/g, 'should not')
    .replace(/\b(i'm|im)\b/g, 'i am')
    .replace(/\b(you're|youre)\b/g, 'you are')
    .replace(/\b(we're|were)\b/g, 'we are')
    .replace(/\b(they're|theyre)\b/g, 'they are')
    .replace(/\b(it's)\b/g, 'it is')
    .replace(/\b(that's|thats)\b/g, 'that is')
    .replace(/\b(what's|whats)\b/g, 'what is')
    .replace(/\b(i've|ive)\b/g, 'i have')
    .replace(/\b(you've|youve)\b/g, 'you have')
    .replace(/\b(i'll|ill)\b/g, 'i will')
    .replace(/\b(you'll|youll)\b/g, 'you will')
    .replace(/\b(i'd)\b/g, 'i would')
    .replace(/\bwanna\b/g, 'want to')
    .replace(/\bgonna\b/g, 'going to')
    .replace(/\bgotta\b/g, 'got to')
    .replace(/\bain't\b/g, 'am not');
}

/**
 * Clean, readable normalization across ALL world scripts:
 * 1. Strip Latin diacritics while keeping Hangul/Indic/CJK/Arabic composed intact
 * 2. Transliterate Devanagari (Hindi/Marathi/Sanskrit/Haryanvi), Gurmukhi (Punjabi), Gujarati, Bengali
 * 3. Expand English contractions
 * 4. Preserve Unicode letters & numbers (\p{L}\p{N}) across Tamil, Telugu, Malayalam, Kannada, Korean, Japanese, Chinese, Arabic, etc.
 */
export function normalizeLyricText(input: string): string {
  const latinNormalized = input.replace(
    /[\u00C0-\u024F\u1E00-\u1EFF]/g,
    (ch) => ch.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  );
  // Normalize Arabic/Urdu script variants & remove optional vowel marks (tashkeel / zer-zabar)
  const urduArabicClean = latinNormalized
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/[يىئ]/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/[ۀھ]/g, 'ہ')
    .replace(/ة/g, 'ہ');

  const roman = transliterateDevanagari(urduArabicClean.normalize('NFC')).toLowerCase();
  const expanded = expandCommonContractions(roman);

  return expanded
    .replace(/['’`]/g, '')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Secondary phonetic & transliteration normalization (Hinglish, Haryanvi, Punjabi, Gujarati, Bengali, Urdu)
 */
export function normalizePhoneticHinglish(input: string): string {
  let text = normalizeLyricText(input);

  // Collapse repeated Latin letters conservatively ("pyaaaar" -> "pyar")
  text = text.replace(/([a-z])\1+/g, '$1');

  text = text
    .replace(/\bya\b/g, 'you')
    .replace(/\bmain\b/g, 'me')
    .replace(/\bmein\b/g, 'me')
    .replace(/\bmanne\b/g, 'mane')
    .replace(/\btainu\b/g, 'tenu')
    .replace(/\bsaanu\b/g, 'sanu')
    .replace(/\bhun\b/g, 'hu')
    .replace(/\bhoon\b/g, 'hu')
    .replace(/\bnahin\b/g, 'nahi')
    .replace(/\btujhko\b/g, 'tujko')
    .replace(/\bmujhko\b/g, 'mujko')
    .replace(/\byeh\b/g, 'ye')
    .replace(/\bwoh\b/g, 'wo')
    .replace(/ph/g, 'f')
    .replace(/kh/g, 'k')
    .replace(/gh/g, 'g')
    .replace(/bh/g, 'b')
    .replace(/dh/g, 'd')
    .replace(/th/g, 't')
    .replace(/sh/g, 's')
    .replace(/z/g, 'j')
    .replace(/w/g, 'v');

  return text.replace(/\s+/g, ' ').trim();
}

function tokenizeMixedScripts(norm: string): string[] {
  const baseTokens = norm.split(' ').filter((t) => t.length > 0);
  const out: string[] = [];

  for (const tok of baseTokens) {
    // If token is CJK/Japanese without whitespace, emit 2-char shingles so partial matches work
    if (/[\u3040-\u30FF\u4E00-\u9FFF]/.test(tok) && tok.length >= 4) {
      for (let i = 0; i < tok.length - 1; i++) {
        out.push(tok.slice(i, i + 2));
      }
    } else {
      out.push(tok);
    }
  }
  return out;
}

function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;

  const dp: number[] = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = i - 1;
    dp[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const temp = dp[j];
      if (a[i - 1] === b[j - 1]) {
        dp[j] = prev;
      } else {
        dp[j] = 1 + Math.min(prev, dp[j], dp[j - 1]);
      }
      prev = temp;
    }
  }
  return dp[b.length];
}

function wordSimilarity(a: string, b: string): number {
  if (a === b) return 1;
  if ((a === 'ya' && b === 'you') || (a === 'you' && b === 'ya')) return 0.92;
  const maxLen = Math.max(a.length, b.length);
  if (maxLen === 0) return 0;
  const dist = levenshtein(a, b);
  return Math.max(0, 1 - dist / maxLen);
}

function scoreNormalizedPair(
  queryNorm: string,
  snippetNorm: string
): { score: number; isExact: boolean; strongMatches: number; contentMatches: number } {
  if (!queryNorm || !snippetNorm) {
    return { score: 0, isExact: false, strongMatches: 0, contentMatches: 0 };
  }

  const qTokens = tokenizeMixedScripts(queryNorm);
  const sTokens = tokenizeMixedScripts(snippetNorm);
  if (qTokens.length === 0 || sTokens.length === 0) {
    return { score: 0, isExact: false, strongMatches: 0, contentMatches: 0 };
  }

  if (snippetNorm === queryNorm) {
    const contentHits = qTokens.filter((t) => !STOPWORDS.has(t) && t.length >= 2).length;
    return { score: 100, isExact: true, strongMatches: qTokens.length, contentMatches: contentHits };
  }
  if (snippetNorm.includes(queryNorm) && queryNorm.length >= 7) {
    const coverage = Math.min(1, queryNorm.length / snippetNorm.length);
    const contentHits = qTokens.filter((t) => !STOPWORDS.has(t) && t.length >= 2).length;
    return {
      score: Math.round(88 + coverage * 11),
      isExact: true,
      strongMatches: qTokens.length,
      contentMatches: contentHits,
    };
  }
  if (queryNorm.includes(snippetNorm) && snippetNorm.length >= 7) {
    const contentHits = sTokens.filter((t) => !STOPWORDS.has(t) && t.length >= 2).length;
    return {
      score: 94,
      isExact: true,
      strongMatches: sTokens.length,
      contentMatches: contentHits,
    };
  }

  let totalSim = 0;
  let strongMatches = 0;
  let contentMatches = 0;

  for (const qt of qTokens) {
    let best = 0;
    for (const st of sTokens) {
      const sim = wordSimilarity(qt, st);
      if (sim > best) best = sim;
    }
    totalSim += best;
    if (best >= 0.78) {
      strongMatches++;
      if (!STOPWORDS.has(qt) && qt.length >= 2) {
        contentMatches++;
      }
    }
  }

  const queryCoverage = totalSim / qTokens.length;
  const matchedFraction = strongMatches / qTokens.length;

  let orderedBonus = 0;
  if (qTokens.length >= 2) {
    let bigramHits = 0;
    for (let i = 0; i < qTokens.length - 1; i++) {
      const pair = `${qTokens[i]} ${qTokens[i + 1]}`;
      if (snippetNorm.includes(pair)) bigramHits++;
    }
    orderedBonus = (bigramHits / (qTokens.length - 1)) * 22;
  }

  if (qTokens.length >= 2 && strongMatches < 2) {
    return {
      score: Math.round(queryCoverage * 35),
      isExact: false,
      strongMatches,
      contentMatches,
    };
  }
  if (qTokens.length === 1 && queryNorm.length < 4) {
    return { score: 0, isExact: false, strongMatches: 0, contentMatches: 0 };
  }

  const combined = Math.round(queryCoverage * 54 + matchedFraction * 26 + orderedBonus);
  return {
    score: Math.min(96, combined),
    isExact: combined >= 90 && orderedBonus >= 12,
    strongMatches,
    contentMatches,
  };
}

export function scoreSnippetAgainstQuery(
  queryClean: string,
  queryPhonetic: string,
  snippetRaw: string
): { score: number; isExact: boolean; strongMatches: number; contentMatches: number } {
  const cleanRes = scoreNormalizedPair(queryClean, normalizeLyricText(snippetRaw));
  const phoneticRes = scoreNormalizedPair(
    queryPhonetic,
    normalizePhoneticHinglish(snippetRaw)
  );

  if (cleanRes.score >= phoneticRes.score) {
    return cleanRes;
  }
  return {
    ...phoneticRes,
    isExact: cleanRes.isExact || phoneticRes.score >= 95,
  };
}

/**
 * Breaks multi-line / paragraph lyric input into individual lines, 2-line windows,
 * and long punctuation clauses so ANY line inside a full verse/paragraph matches cleanly.
 */
function splitQueryIntoSegments(rawLyrics: string): string[] {
  const lines = rawLyrics
    .split(/\r?\n|[;|/]+/)
    .map((l) => l.trim())
    .filter((l) => l.length >= 5);

  const segments: string[] = [];
  const seen = new Set<string>();

  const pushUnique = (s: string) => {
    const trimmed = s.trim();
    const key = trimmed.toLowerCase();
    if (trimmed.length >= 6 && !seen.has(key)) {
      seen.add(key);
      segments.push(trimmed);
    }
  };

  pushUnique(rawLyrics.replace(/\s+/g, ' '));
  for (let i = 0; i < lines.length; i++) {
    pushUnique(lines[i]);
    if (i + 1 < lines.length) {
      pushUnique(`${lines[i]} ${lines[i + 1]}`);
    }
    // Also split comma-separated long clauses inside a single pasted paragraph
    if (lines[i].includes(',')) {
      for (const clause of lines[i].split(',')) {
        if (clause.trim().split(/\s+/).length >= 3) {
          pushUnique(clause);
        }
      }
    }
  }

  return segments.slice(0, 14);
}

function extractDistinctiveKeywords(queryClean: string): string[] {
  const tokens = queryClean.split(' ').filter((w) => w.length >= 2);
  const content = tokens.filter((w) => !STOPWORDS.has(w));
  const uniqueContent = Array.from(new Set(content));
  return [...uniqueContent].sort((a, b) => b.length - a.length);
}

function scorePlainLyricsCandidate(
  querySegments: Array<{ clean: string; phonetic: string }>,
  plainLyrics: string
): { score: number; isExact: boolean; preview: string; contentMatches: number; strongMatches: number; matchedLineCount: number } {
  const rawLines = plainLyrics
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length >= 4);

  const windows: string[] = [];
  for (let i = 0; i < rawLines.length; i++) {
    windows.push(rawLines[i]);
    if (i + 1 < rawLines.length) {
      windows.push(`${rawLines[i]} ${rawLines[i + 1]}`);
    }
  }

  let bestScore = 0;
  let bestExact = false;
  let bestLine = '';
  let bestContentMatches = 0;
  let bestStrongMatches = 0;
  const matchedQuerySegmentIndices = new Set<number>();

  for (let sIdx = 0; sIdx < querySegments.length; sIdx++) {
    const seg = querySegments[sIdx];
    for (const w of windows) {
      const res = scoreSnippetAgainstQuery(seg.clean, seg.phonetic, w);
      if (res.score >= 70) {
        matchedQuerySegmentIndices.add(sIdx);
      }
      if (res.score > bestScore) {
        bestScore = res.score;
        bestExact = res.isExact;
        bestLine = w;
        bestContentMatches = res.contentMatches;
        bestStrongMatches = res.strongMatches;
      }
    }
  }

  const lineBonus =
    matchedQuerySegmentIndices.size >= 2
      ? Math.min(8, (matchedQuerySegmentIndices.size - 1) * 3)
      : 0;

  const trimmedPreview =
    bestLine.length > 65 ? `${bestLine.slice(0, 62).trim()}...` : bestLine;

  return {
    score: Math.min(100, bestScore + lineBonus),
    isExact: bestExact,
    preview: trimmedPreview,
    contentMatches: bestContentMatches,
    strongMatches: bestStrongMatches,
    matchedLineCount: matchedQuerySegmentIndices.size,
  };
}

export async function identifySongByLyrics(
  rawLyrics: string,
  options?: { disableExternal?: boolean; languageHint?: string }
): Promise<LyricIdentifyResponse> {
  const cleanedRaw = rawLyrics.trim();
  const queryClean = normalizeLyricText(cleanedRaw);
  const queryPhonetic = normalizePhoneticHinglish(cleanedRaw);
  const queryTokens = tokenizeMixedScripts(queryClean);

  const rawSegments = splitQueryIntoSegments(cleanedRaw);
  const normalizedSegments = rawSegments.map((seg) => ({
    clean: normalizeLyricText(seg),
    phonetic: normalizePhoneticHinglish(seg),
  }));

  // Handle genuinely insufficient inputs (e.g., 1 short generic word like "love" or "dil")
  const distinctiveWords = extractDistinctiveKeywords(queryClean);
  if (
    queryTokens.length <= 1 ||
    (queryTokens.length === 2 && distinctiveWords.length === 0) ||
    queryClean.length < 5
  ) {
    return {
      matched: false,
      queryNormalized: queryClean,
      matches: [],
      catalogTitleHints: [],
      message:
        'Those lyrics are a bit too brief or common to narrow down reliably. Please share a longer phrase (at least 4–6 words) or another line from the chorus or verse.',
      externalWarnings: [],
      limitationNote:
        'Lyrics matching checks TuneBee’s expandable local song index alongside the free LRCLIB public index, then enriches official track metadata via iTunes & MusicBrainz. Full copyrighted lyrics are never displayed.',
    };
  }

  const songs = loadSongsDatabase();
  const localScored: Array<{
    song: SongRecord;
    score: number;
    isExact: boolean;
    snippet: string;
    matchedLineCount: number;
  }> = [];

  for (const song of songs) {
    let bestScore = 0;
    let bestExact = false;
    let bestSnippet = '';
    const matchedSegments = new Set<number>();

    for (let sIdx = 0; sIdx < normalizedSegments.length; sIdx++) {
      const seg = normalizedSegments[sIdx];
      for (const snippet of song.lyricSnippets) {
        const res = scoreSnippetAgainstQuery(seg.clean, seg.phonetic, snippet);
        if (res.score >= 70) matchedSegments.add(sIdx);
        if (res.score > bestScore) {
          bestScore = res.score;
          bestExact = res.isExact;
          bestSnippet = snippet;
        }
      }
    }

    // Multi-line paragraph consensus boost
    if (matchedSegments.size >= 2 && bestScore >= 65) {
      bestScore = Math.min(100, bestScore + Math.min(8, (matchedSegments.size - 1) * 3));
    }

    // Also allow title match if user entered a distinctive song title directly
    const titleRes = scoreSnippetAgainstQuery(queryClean, queryPhonetic, song.title);
    if (titleRes.score > bestScore && titleRes.score >= 78) {
      bestScore = Math.min(89, titleRes.score);
      bestExact = false;
      bestSnippet = `Title match: ${song.title}`;
    }

    if (bestScore >= 58) {
      localScored.push({
        song,
        score: bestScore,
        isExact: bestExact,
        snippet: bestSnippet,
        matchedLineCount: Math.max(1, matchedSegments.size),
      });
    }
  }

  localScored.sort((a, b) => b.score - a.score);
  const externalWarnings: string[] = [];

  interface LrclibMatchedEntry {
    candidate: LrclibCandidate;
    score: number;
    isExact: boolean;
    preview: string;
    matchedLineCount: number;
  }
  const lrclibMatches: LrclibMatchedEntry[] = [];

  const topLocalScore = localScored[0]?.score ?? 0;

  if (topLocalScore < 88 && !options?.disableExternal && queryTokens.length >= 2) {
    const lrclibQueries: string[] = [];
    if (distinctiveWords.length >= 2) {
      lrclibQueries.push(`${distinctiveWords[0]} ${distinctiveWords[1]}`);
    }
    if (distinctiveWords.length >= 1) {
      lrclibQueries.push(distinctiveWords[0]);
    }
    const orderedContent = queryTokens.filter((w) => !STOPWORDS.has(w)).slice(0, 3);
    if (orderedContent.length >= 2) {
      const phrase = orderedContent.join(' ');
      if (!lrclibQueries.includes(phrase)) lrclibQueries.push(phrase);
    }

    // Build concise iTunes seed phrases: whole line + 3–4 word sliding sub-phrases
    // so random verse lines (that don't match full 10-word iTunes queries) still locate the song
    const lineSearchTerms: string[] = [];
    const pushSearchTerm = (term: string) => {
      const cleaned = term.trim().slice(0, 95);
      if (cleaned.length >= 6 && !lineSearchTerms.includes(cleaned)) {
        lineSearchTerms.push(cleaned);
      }
    };

    const candidateLines = rawSegments.slice(1).length > 0 ? rawSegments.slice(1) : [cleanedRaw];
    const longestDistinctiveLine = [...candidateLines]
      .filter((l) => l.split(/\s+/).length >= 3)
      .sort((a, b) => b.length - a.length)[0];
    if (longestDistinctiveLine) {
      pushSearchTerm(longestDistinctiveLine);
    }

    const firstLine = candidateLines[0] || cleanedRaw;
    const firstWords = firstLine.replace(/[^\p{L}\p{N}\s]/gu, ' ').trim().split(/\s+/).filter(Boolean);
    if (firstWords.length >= 6) {
      pushSearchTerm(firstWords.slice(0, 5).join(' '));
      pushSearchTerm(firstWords.slice(0, 3).join(' '));
      pushSearchTerm(firstWords.slice(-4).join(' '));
      const midStart = Math.floor(firstWords.length / 2) - 2;
      pushSearchTerm(firstWords.slice(midStart, midStart + 4).join(' '));
    } else if (firstWords.length >= 4) {
      pushSearchTerm(firstWords.slice(0, 4).join(' '));
      pushSearchTerm(firstWords.slice(0, 3).join(' '));
    }
    pushSearchTerm(firstLine);

    const fetchedCandidates = new Map<number, LrclibCandidate>();

    const [lrclibResponses, itunesSeedResponses] = await Promise.all([
      Promise.all(
        lrclibQueries.slice(0, 3).map((q) =>
          searchLrclibCandidates(q, { disableExternal: options?.disableExternal })
        )
      ),
      Promise.all(
        lineSearchTerms.slice(0, 5).map((term) =>
          searchItunesCatalog(term, 5, { disableExternal: options?.disableExternal })
        )
      ),
    ]);

    for (const r of lrclibResponses) {
      if (r.warning && !externalWarnings.includes(r.warning)) {
        externalWarnings.push(r.warning);
      }
      for (const item of r.items) {
        fetchedCandidates.set(item.id, item);
      }
    }

    const uniqueSeedQueries: string[] = [];
    const seenSeedKeys = new Set<string>();
    const addSeedQuery = (title: string, artist: string) => {
      const cleanTitle = title
        .replace(/\s*\((?:feat|ft|with|from|remix|acoustic|live|unplugged|version)[^)]*\)/gi, '')
        .replace(/\s*\[[^\]]*\]/g, '')
        .trim();
      const primaryArtist = artist.split('&')[0].split(',')[0].split('/')[0].trim();
      const seedKey = `${cleanTitle.toLowerCase()}::${primaryArtist.toLowerCase()}`;
      if (!seenSeedKeys.has(seedKey) && cleanTitle.length >= 2 && uniqueSeedQueries.length < 10) {
        seenSeedKeys.add(seedKey);
        uniqueSeedQueries.push(`${cleanTitle} ${primaryArtist}`.trim());
      }
    };

    // Seed any partial local matches first so random lines from songs in our local DB verify via LRCLIB
    for (const partialLocal of localScored.slice(0, 2)) {
      addSeedQuery(partialLocal.song.title, partialLocal.song.artist);
    }

    for (const itRes of itunesSeedResponses) {
      if (itRes.warning && !externalWarnings.includes(itRes.warning)) {
        externalWarnings.push(itRes.warning);
      }
    }

    // Round-robin across iTunes seed responses so each sub-phrase contributes its top hits
    const maxTracksPerRes = Math.max(
      0,
      ...itunesSeedResponses.map((r) => r.tracks.length)
    );
    for (let idx = 0; idx < maxTracksPerRes && uniqueSeedQueries.length < 10; idx++) {
      for (const itRes of itunesSeedResponses) {
        const track = itRes.tracks[idx];
        if (track) {
          addSeedQuery(track.title, track.artist);
        }
        if (uniqueSeedQueries.length >= 10) break;
      }
    }

    if (uniqueSeedQueries.length > 0) {
      const seedLrclibResults = await Promise.all(
        uniqueSeedQueries.map((q) =>
          searchLrclibCandidates(q, { disableExternal: options?.disableExternal })
        )
      );
      for (const r of seedLrclibResults) {
        for (const item of r.items) {
          fetchedCandidates.set(item.id, item);
        }
      }
    }

    for (const cand of fetchedCandidates.values()) {
      const evalRes = scorePlainLyricsCandidate(normalizedSegments, cand.plainLyrics);
      const minRequiredScore = queryTokens.length >= 4 ? 64 : 74;
      const minRequiredStrong = queryTokens.length >= 4 ? 3 : 2;
      if (
        evalRes.score >= minRequiredScore &&
        evalRes.strongMatches >= minRequiredStrong &&
        (distinctiveWords.length === 0 || evalRes.contentMatches >= 1)
      ) {
        lrclibMatches.push({
          candidate: cand,
          score: evalRes.score,
          isExact: evalRes.isExact,
          preview: evalRes.preview,
          matchedLineCount: evalRes.matchedLineCount,
        });
      }
    }

    lrclibMatches.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return a.candidate.trackName.length - b.candidate.trackName.length;
    });
  }

  const matches: LyricMatchCandidate[] = [];
  const seenKeys = new Set<string>();

  for (const item of localScored.slice(0, 4)) {
    const key = `${normalizeLyricText(item.song.title)}::${normalizeLyricText(
      item.song.artist.split('&')[0].split('/')[0]
    )}`;
    if (seenKeys.has(key)) continue;
    seenKeys.add(key);

    const primaryArtist = item.song.artist.split('&')[0].split('/')[0].trim();
    const lookupQuery = `${item.song.title} ${primaryArtist}`;

    const [itunesRes, mbRes] = await Promise.all([
      searchItunesCatalog(lookupQuery, 2, {
        disableExternal: options?.disableExternal,
      }),
      searchMusicBrainzRecordings(lookupQuery, 1, {
        disableExternal: options?.disableExternal,
      }),
    ]);

    if (itunesRes.warning && !externalWarnings.includes(itunesRes.warning)) {
      externalWarnings.push(itunesRes.warning);
    }
    if (mbRes.warning && !externalWarnings.includes(mbRes.warning)) {
      externalWarnings.push(mbRes.warning);
    }

    const itTrack = itunesRes.tracks[0];
    let metadataSource = 'Local Expandable Lyrics Index';
    if (itTrack) metadataSource = 'Local Lyrics Index + iTunes Search API';
    if (mbRes.tracks[0]?.musicBrainzId) metadataSource += ' + MusicBrainz API';

    const shortPreview =
      item.snippet.length > 65 ? `${item.snippet.slice(0, 62).trim()}...` : item.snippet;

    const lineNote =
      item.matchedLineCount > 1 ? ` across ${item.matchedLineCount} lines` : '';

    matches.push({
      id: item.song.id,
      title: item.song.title,
      artist: item.song.artist,
      album: item.song.album,
      year: item.song.year,
      language: item.song.language,
      confidence: item.score,
      matchType: item.isExact ? 'exact' : 'approximate',
      matchedSnippetPreview: shortPreview,
      explanation: item.isExact
        ? `Exact normalized phrase match${lineNote} (${item.score}% confidence) against TuneBee's lyrics index.`
        : `Approximate transliteration/phonetic match${lineNote} (${item.score}% confidence) accounting for partial lyrics or spelling variations.`,
      artworkUrl: itTrack?.artworkUrl,
      trackViewUrl: itTrack?.trackViewUrl,
      previewUrl: itTrack?.previewUrl,
      musicBrainzId: mbRes.tracks[0]?.musicBrainzId,
      metadataSource,
    });
  }

  for (const lm of lrclibMatches) {
    if (matches.length >= 4) break;

    const titleWordCount = lm.candidate.trackName.trim().split(/\s+/).length;
    if (matches.length > 0 && titleWordCount >= 7) continue;

    const lookup = `${lm.candidate.trackName} ${lm.candidate.artistName
      .split('&')[0]
      .split(',')[0]
      .trim()}`;
    const itunesRes = await searchItunesCatalog(lookup, 2, {
      disableExternal: options?.disableExternal,
    });
    const itTrack = itunesRes.tracks[0];
    const finalTitle = itTrack?.title || lm.candidate.trackName;
    const finalArtist = itTrack?.artist || lm.candidate.artistName;

    const cleanBaseTitle = finalTitle
      .replace(/\s*\([^)]*\)/g, '')
      .replace(/\s*\[[^\]]*\]/g, '')
      .trim();
    const trackNorm = normalizeLyricText(cleanBaseTitle || finalTitle);
    const artistNorm = normalizeLyricText(
      finalArtist.split('&')[0].split(',')[0].split('/')[0]
    );
    const key = `${trackNorm}::${artistNorm}`;
    if (seenKeys.has(key)) continue;

    const lyricsSample = lm.candidate.plainLyrics;

    let detectedLang = 'Detected via LRCLIB';
    if (/[\u0A00-\u0A7F]/.test(lyricsSample)) detectedLang = 'Punjabi';
    else if (/[\u0A80-\u0AFF]/.test(lyricsSample)) detectedLang = 'Gujarati';
    else if (/[\u0980-\u09FF]/.test(lyricsSample)) detectedLang = 'Bengali';
    else if (/[\u0B80-\u0BFF]/.test(lyricsSample)) detectedLang = 'Tamil';
    else if (/[\u0C00-\u0C7F]/.test(lyricsSample)) detectedLang = 'Telugu';
    else if (/[\u0D00-\u0D7F]/.test(lyricsSample)) detectedLang = 'Malayalam';
    else if (/[\u0C80-\u0CFF]/.test(lyricsSample)) detectedLang = 'Kannada';
    else if (/[\uAC00-\uD7AF]/.test(lyricsSample)) detectedLang = 'Korean (K-Pop)';
    else if (/[\u3040-\u30FF]/.test(lyricsSample)) detectedLang = 'Japanese';
    else if (/[\u4E00-\u9FFF]/.test(lyricsSample)) detectedLang = 'Chinese';
    else if (/[\u0600-\u06FF]/.test(lyricsSample)) detectedLang = 'Arabic / Urdu';
    else if (/[\u0900-\u097F]/.test(lyricsSample)) detectedLang = 'Hindi / Indic';
    else if (
      options?.languageHint &&
      !options.languageHint.startsWith('Auto')
    ) {
      detectedLang = options.languageHint;
    }

    const lineNote =
      lm.matchedLineCount > 1 ? ` across ${lm.matchedLineCount} lines` : '';

    seenKeys.add(key);
    matches.push({
      id: `lrclib-${lm.candidate.id}`,
      title: finalTitle,
      artist: finalArtist,
      album: itTrack?.album || lm.candidate.albumName || 'Single',
      year: Number(itTrack?.year) || 2020,
      language: detectedLang,
      confidence: lm.score,
      matchType: lm.isExact ? 'exact' : 'approximate',
      matchedSnippetPreview: lm.preview,
      explanation: lm.isExact
        ? `Exact phrase match${lineNote} (${lm.score}% confidence) verified via LRCLIB public lyrics index & iTunes catalog.`
        : `Approximate match${lineNote} (${lm.score}% confidence) verified via LRCLIB public lyrics index.`,
      artworkUrl: itTrack?.artworkUrl,
      trackViewUrl: itTrack?.trackViewUrl,
      previewUrl: itTrack?.previewUrl,
      metadataSource: itTrack
        ? 'LRCLIB Public Index + iTunes Search API'
        : 'LRCLIB Public Index',
    });
  }

  matches.sort((a, b) => b.confidence - a.confidence);

  let catalogTitleHints: CatalogTrack[] = [];
  if (matches.length === 0 && distinctiveWords.length > 0) {
    const hintQuery = distinctiveWords.slice(0, 4).join(' ');
    const itunesTitleRes = await searchItunesCatalog(hintQuery, 4, {
      disableExternal: options?.disableExternal,
    });
    if (itunesTitleRes.warning && !externalWarnings.includes(itunesTitleRes.warning)) {
      externalWarnings.push(itunesTitleRes.warning);
    }

    const qDistinctiveSet = new Set(distinctiveWords);
    catalogTitleHints = itunesTitleRes.tracks.filter((track) => {
      const tWords = normalizeLyricText(track.title)
        .split(' ')
        .filter((w) => w.length > 2 && !STOPWORDS.has(w));
      if (tWords.length === 0) return false;
      const overlap = tWords.filter((w) => qDistinctiveSet.has(w)).length;
      return overlap >= Math.min(2, tWords.length) && overlap >= 1;
    });
  }

  const matched = matches.length > 0;
  const message = matched
    ? matches.length > 1
      ? `Found ${matches.length} possible matching songs.`
      : `Found a ${matches[0].matchType} match (${matches[0].confidence}% confidence).`
    : 'No reliable match was found for these lyrics yet. Please share another distinctive line from the chorus or verse (or add a few more words) so TuneBee can narrow it down without guessing.';

  return {
    matched,
    queryNormalized: queryClean,
    matches: matches.slice(0, 4),
    catalogTitleHints,
    message,
    externalWarnings,
    limitationNote:
      'Lyrics matching supports multi-line paragraphs and transliterated/native scripts across TuneBee’s expandable local song index and the free LRCLIB public index, enriched via iTunes & MusicBrainz. Full copyrighted lyrics are never displayed.',
  };
}
