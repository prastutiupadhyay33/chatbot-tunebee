import React, { useEffect, useState } from 'react';
import {
  SearchCheck,
  Loader2,
  ExternalLink,
  MessageSquare,
  RotateCcw,
  AlertCircle,
  Music,
  Plus,
  Check,
  Info,
  Disc3,
} from 'lucide-react';
import {
  ADDABLE_SONG_LANGUAGES,
  DEFAULT_SONG_LANGUAGE,
  LyricIdentifyResponse,
  SONG_LANGUAGES,
} from '../types';

interface IdentifyLyricsViewProps {
  useExternalApis: boolean;
  onAskFollowUp: (prompt: string, topicContext: string) => void;
}

const LANGUAGE_HINTS = SONG_LANGUAGES;

const QUICK_TESTS = [
  'tajdar e haram ho nigaah e karam',
  're kabira maan ja naina jo saanjhe khwab dekhte the',
  '52 gaj ka daman pehen matak chalungi',
  'khalasi aavyo chhe maro chhora',
  'लग जा गले कि फिर ये हसीं रात हो ना हो',
  'i love the way you call me senorita\noh wish i could pretend i did not need ya\nevery touch is ooh la la la',
];

export const IdentifyLyricsView: React.FC<IdentifyLyricsViewProps> = ({
  useExternalApis,
  onAskFollowUp,
}) => {
  const [lyrics, setLyrics] = useState('');
  const [languageHint, setLanguageHint] = useState<string>(DEFAULT_SONG_LANGUAGE);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<LyricIdentifyResponse | null>(null);
  const [songCount, setSongCount] = useState<number | null>(null);

  // Expandable local database form
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newArtist, setNewArtist] = useState('');
  const [newAlbum, setNewAlbum] = useState('');
  const [newYear, setNewYear] = useState('2024');
  const [newLanguage, setNewLanguage] = useState('Hindi');
  const [newSnippet, setNewSnippet] = useState('');
  const [addStatus, setAddStatus] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/songs')
      .then((r) => r.json())
      .then((d: { count?: number }) => {
        if (typeof d.count === 'number') setSongCount(d.count);
      })
      .catch(() => {
        // Ignore count fetch error
      });
  }, []);

  const runSearch = async (queryText: string) => {
    const trimmed = queryText.trim();
    if (!trimmed) {
      setError('Please enter song lyrics, a partial line, or a paragraph.');
      return;
    }

    setIsSearching(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch('/api/identify-lyrics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lyrics: trimmed,
          languageHint,
          disableExternal: !useExternalApis,
        }),
      });

      const data = (await response.json()) as Partial<LyricIdentifyResponse> & {
        error?: string;
      };

      if (!response.ok || data.error) {
        throw new Error(data.error || 'Unable to complete lyrics search.');
      }

      setResult(data as LyricIdentifyResponse);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong while checking lyrics.'
      );
    } finally {
      setIsSearching(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void runSearch(lyrics);
  };

  const handleReset = () => {
    setLyrics('');
    setLanguageHint(DEFAULT_SONG_LANGUAGE);
    setResult(null);
    setError(null);
  };

  const handleAddSong = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddStatus(null);
    try {
      const res = await fetch('/api/songs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newTitle,
          artist: newArtist,
          album: newAlbum,
          year: Number(newYear) || new Date().getFullYear(),
          language: newLanguage,
          lyricSnippet: newSnippet,
        }),
      });
      const data = (await res.json()) as {
        totalCount?: number;
        error?: string;
      };
      if (!res.ok || data.error) {
        throw new Error(data.error || 'Failed to add song entry.');
      }
      if (typeof data.totalCount === 'number') setSongCount(data.totalCount);
      setAddStatus(`Added "${newTitle}" to TuneBee’s expandable local database.`);
      setNewTitle('');
      setNewArtist('');
      setNewAlbum('');
      setNewSnippet('');
    } catch (err) {
      setAddStatus(
        err instanceof Error ? err.message : 'Unable to save song entry.'
      );
    }
  };

  return (
    <div className="h-full overflow-y-auto bg-[#252B38] px-4 sm:px-8 py-6 sm:py-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#B9C1CE]/12 pb-5">
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-[#75C9C0]">
              Normalized Phonetic, Fuzzy &amp; LRCLIB Matcher
              {songCount !== null ? ` · ${songCount} Indexed Songs` : ''}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#F1F2F6] tracking-tight">
              Identify Song by Lyrics
            </h1>
            <p className="text-sm sm:text-[15px] text-[#B9C1CE] leading-relaxed max-w-2xl">
              Paste any single line, partial phrase, mashup hook, or full multi-line
              paragraph across 24 language &amp; script options with honest confidence
              scoring.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowAddForm((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#303849] hover:bg-[#3B475A] border border-[#B9C1CE]/16 text-xs font-semibold text-[#F1F2F6] transition-colors self-start shrink-0 whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5 text-[#9B8AE8]" />
            <span>{showAddForm ? 'Close Add Song Form' : 'Expand Song Index'}</span>
          </button>
        </header>

        {/* Expandable Local Database Form */}
        {showAddForm && (
          <form
            onSubmit={handleAddSong}
            className="bg-[#303849] border border-[#9B8AE8]/35 rounded-2xl p-5 space-y-4"
          >
            <div className="space-y-1">
              <h2 className="font-display text-base font-semibold text-[#F1F2F6]">
                Add Song Hook to Expandable Local Database
              </h2>
              <p className="text-xs text-[#B9C1CE]">
                Add a short 1–2 line recognizable hook (no full copyrighted lyrics) so
                TuneBee can recognize it immediately in future searches.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Song Title (required)"
                className="rounded-lg bg-[#252B38] border border-[#B9C1CE]/18 px-3.5 py-2 text-sm text-[#F1F2F6] placeholder-[#B9C1CE]/55 focus:outline-none focus:border-[#9B8AE8]"
              />
              <input
                type="text"
                required
                value={newArtist}
                onChange={(e) => setNewArtist(e.target.value)}
                placeholder="Artist / Singer (required)"
                className="rounded-lg bg-[#252B38] border border-[#B9C1CE]/18 px-3.5 py-2 text-sm text-[#F1F2F6] placeholder-[#B9C1CE]/55 focus:outline-none focus:border-[#9B8AE8]"
              />
              <input
                type="text"
                value={newAlbum}
                onChange={(e) => setNewAlbum(e.target.value)}
                placeholder="Album / Film"
                className="rounded-lg bg-[#252B38] border border-[#B9C1CE]/18 px-3.5 py-2 text-sm text-[#F1F2F6] placeholder-[#B9C1CE]/55 focus:outline-none focus:border-[#9B8AE8]"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  value={newYear}
                  onChange={(e) => setNewYear(e.target.value)}
                  placeholder="Year"
                  className="rounded-lg bg-[#252B38] border border-[#B9C1CE]/18 px-3 py-2 text-sm font-mono text-[#F1F2F6] focus:outline-none focus:border-[#9B8AE8]"
                />
                <select
                  value={newLanguage}
                  onChange={(e) => setNewLanguage(e.target.value)}
                  className="rounded-lg bg-[#252B38] border border-[#B9C1CE]/18 px-2.5 py-2 text-sm text-[#F1F2F6] focus:outline-none"
                >
                  {ADDABLE_SONG_LANGUAGES.map((lang) => (
                    <option key={lang} value={lang}>
                      {lang}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <input
              type="text"
              required
              value={newSnippet}
              onChange={(e) => setNewSnippet(e.target.value)}
              placeholder="Short recognizable lyric line / hook (required)"
              className="w-full rounded-lg bg-[#252B38] border border-[#B9C1CE]/18 px-3.5 py-2 text-sm text-[#F1F2F6] placeholder-[#B9C1CE]/55 focus:outline-none focus:border-[#9B8AE8]"
            />

            <div className="flex items-center justify-between gap-3">
              {addStatus ? (
                <span className="text-xs text-[#75C9C0] flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5" />
                  {addStatus}
                </span>
              ) : (
                <span />
              )}
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#75C9C0] hover:bg-[#86D5CC] text-[#1D222D] text-xs font-semibold transition-colors whitespace-nowrap"
              >
                Save to Local Index
              </button>
            </div>
          </form>
        )}

        {/* 2-Column Split Studio */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Panel: Lyrics Input & Quick Samples */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-5 bg-[#303849] border border-[#B9C1CE]/14 rounded-2xl p-5 space-y-5"
          >
            <div className="space-y-2">
              <label
                htmlFor="lyric-fragment-input"
                className="block text-sm font-semibold text-[#F1F2F6]"
              >
                Song Lyrics or Multi-Line Paragraph
              </label>
              <textarea
                id="lyric-fragment-input"
                rows={6}
                value={lyrics}
                onChange={(e) => setLyrics(e.target.value)}
                placeholder="Paste any line or multi-line paragraph in Hindi, Urdu, English, Punjabi, Haryanvi, Gujarati, Tamil, Korean, Arabic, or Hinglish..."
                className="w-full rounded-xl bg-[#252B38] border border-[#B9C1CE]/18 focus:border-[#9B8AE8] px-4 py-3 text-sm text-[#F1F2F6] placeholder-[#B9C1CE]/55 focus:outline-none resize-y leading-relaxed"
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="lyric-language-select"
                className="block text-xs font-semibold text-[#B9C1CE]"
              >
                Script / Language Focus
              </label>
              <select
                id="lyric-language-select"
                value={languageHint}
                onChange={(e) => setLanguageHint(e.target.value)}
                className="w-full rounded-lg bg-[#252B38] border border-[#B9C1CE]/18 focus:border-[#9B8AE8] px-3.5 py-2.5 text-sm text-[#F1F2F6] focus:outline-none"
              >
                {LANGUAGE_HINTS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={handleReset}
                disabled={isSearching || (!lyrics && !result)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg text-xs font-medium text-[#B9C1CE] hover:text-[#F1F2F6] bg-[#343F50] hover:bg-[#3B475A] disabled:opacity-45 transition-colors whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>

              <button
                type="submit"
                disabled={isSearching || lyrics.trim().length < 1}
                className="inline-flex items-center justify-center gap-2 flex-1 sm:flex-none px-5 py-2.5 rounded-lg bg-[#9B8AE8] hover:bg-[#AA9BEE] disabled:bg-[#343F50] disabled:text-[#B9C1CE]/50 text-[#1D222D] font-semibold text-sm transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
              >
                {isSearching ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Matching...</span>
                  </>
                ) : (
                  <>
                    <SearchCheck className="w-4 h-4" />
                    <span>Identify Song</span>
                  </>
                )}
              </button>
            </div>

            <div className="space-y-2 pt-3 border-t border-[#B9C1CE]/10">
              <p className="text-xs font-medium text-[#B9C1CE]">Quick Sample Queries</p>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_TESTS.map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => {
                      setLyrics(sample);
                      void runSearch(sample);
                    }}
                    className="text-left px-2.5 py-1 rounded-md bg-[#252B38] hover:bg-[#343F50] border border-[#B9C1CE]/14 text-xs text-[#B9C1CE] hover:text-[#F1F2F6] transition-colors truncate max-w-full"
                  >
                    {sample}
                  </button>
                ))}
              </div>
            </div>

            {error && (
              <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#252B38] border border-[#E8C46A]/50 text-sm text-[#F1F2F6]">
                <AlertCircle className="w-4 h-4 text-[#E8C46A] shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}
          </form>

          {/* Right Panel: Identification Results Stage */}
          <section
            aria-live="polite"
            className="lg:col-span-7 min-h-[340px]"
          >
            {isSearching && (
              <div className="bg-[#343F50] border border-[#B9C1CE]/16 rounded-2xl p-10 flex flex-col items-center justify-center text-center space-y-3">
                <Loader2 className="w-6 h-6 animate-spin text-[#9B8AE8]" />
                <p className="text-sm text-[#B9C1CE]">
                  Normalizing script variations &amp; checking TuneBee index + LRCLIB...
                </p>
              </div>
            )}

            {!isSearching && !result && (
              <div className="bg-[#303849] border border-[#B9C1CE]/14 rounded-2xl p-8 text-center space-y-3">
                <div className="w-11 h-11 rounded-xl bg-[#252B38] border border-[#B9C1CE]/14 flex items-center justify-center mx-auto">
                  <SearchCheck className="w-5 h-5 text-[#9B8AE8]" />
                </div>
                <h2 className="font-display text-lg font-semibold text-[#F1F2F6]">
                  Lyrics Match Stage
                </h2>
                <p className="text-sm text-[#B9C1CE] max-w-md mx-auto leading-relaxed">
                  Enter any line or paragraph on the left. TuneBee normalizes punctuation,
                  repeated letters, and transliterations across Hindi, Urdu, Punjabi,
                  Haryanvi, Gujarati, and global languages—returning exact or approximate
                  matches without ever inventing answers.
                </p>
              </div>
            )}

            {!isSearching && result && (
              <div className="bg-[#343F50] border border-[#B9C1CE]/16 rounded-2xl p-5 sm:p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#B9C1CE]/12 pb-3.5">
                  <div className="space-y-0.5">
                    <h2 className="font-display text-lg font-semibold text-[#F1F2F6]">
                      {result.matched ? 'Identification Results' : 'No Reliable Match Found'}
                    </h2>
                    <p className="text-xs text-[#B9C1CE]">
                      Normalized input:{' '}
                      <code className="font-mono text-[#75C9C0] break-all">
                        {result.queryNormalized || '(empty)'}
                      </code>
                    </p>
                  </div>
                </div>

                <p className="text-sm text-[#F1F2F6]/90 leading-relaxed">{result.message}</p>

                {result.matches.length > 0 && (
                  <div className="space-y-3">
                    {result.matches.map((match) => (
                      <article
                        key={match.id}
                        className="p-4 rounded-xl bg-[#252B38]/90 border border-[#B9C1CE]/14 space-y-3"
                      >
                        <div className="flex items-start gap-3.5">
                          {match.artworkUrl ? (
                            <img
                              src={match.artworkUrl}
                              alt={`${match.title} artwork`}
                              referrerPolicy="no-referrer"
                              className="w-16 h-16 rounded-lg object-cover shrink-0 bg-[#303849]"
                            />
                          ) : (
                            <div className="w-16 h-16 rounded-lg bg-[#303849] flex items-center justify-center shrink-0">
                              <Music className="w-6 h-6 text-[#9B8AE8]" />
                            </div>
                          )}

                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <h3 className="font-display text-lg font-semibold text-[#F1F2F6]">
                                {match.title}
                              </h3>
                              <span className="font-mono text-xs font-semibold text-[#75C9C0]">
                                {match.confidence}% ·{' '}
                                {match.matchType === 'exact'
                                  ? 'Exact Match'
                                  : 'Approximate Match'}
                              </span>
                            </div>
                            <p className="text-sm text-[#B9C1CE]">
                              {match.artist} · {match.album} ({match.year}) · {match.language}
                            </p>
                            <p className="text-xs text-[#E8C46A]">{match.explanation}</p>
                            <p className="text-xs text-[#B9C1CE]/75">
                              Matched hook preview: &ldquo;{match.matchedSnippetPreview}&rdquo;
                            </p>
                          </div>
                        </div>

                        {match.previewUrl && (
                          <audio
                            controls
                            preload="none"
                            src={match.previewUrl}
                            className="w-full h-9"
                          />
                        )}

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#B9C1CE]/10 text-xs">
                          <span className="text-[#B9C1CE]/75">{match.metadataSource}</span>
                          <div className="flex items-center gap-3">
                            {match.trackViewUrl && (
                              <a
                                href={match.trackViewUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[#75C9C0] hover:text-[#E8C46A]"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                                <span>View in iTunes</span>
                              </a>
                            )}
                            <button
                              type="button"
                              onClick={() =>
                                onAskFollowUp(
                                  `Recommend songs similar to ${match.title}`,
                                  'Similar Song Recommendations'
                                )
                              }
                              className="inline-flex items-center gap-1 text-[#9B8AE8] hover:text-[#E8C46A] font-medium"
                            >
                              <MessageSquare className="w-3.5 h-3.5" />
                              <span>Similar Songs</span>
                            </button>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                )}

                {/* Catalog Title Hints when lyrics weren't found */}
                {!result.matched && result.catalogTitleHints.length > 0 && (
                  <div className="space-y-2.5 pt-2">
                    <p className="text-xs font-semibold text-[#E8C46A]">
                      Possible Song Title Matches in Public Catalog (Title Check Only — Not Full Lyrics Search):
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {result.catalogTitleHints.map((hint) => (
                        <div
                          key={hint.id}
                          className="flex items-center gap-3 p-3 rounded-xl bg-[#252B38]/80 border border-[#B9C1CE]/12"
                        >
                          <Disc3 className="w-5 h-5 text-[#75C9C0] shrink-0" />
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold text-[#F1F2F6] truncate">
                              {hint.title}
                            </p>
                            <p className="text-xs text-[#B9C1CE] truncate">
                              {hint.artist} · {hint.album}
                            </p>
                          </div>
                          {hint.trackViewUrl && (
                            <a
                              href={hint.trackViewUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs text-[#75C9C0] hover:underline shrink-0"
                            >
                              Open
                            </a>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {result.externalWarnings.length > 0 && (
                  <div className="p-3 rounded-xl bg-[#252B38] border border-[#E8C46A]/40 text-xs text-[#E8C46A] flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{result.externalWarnings.join(' ')}</span>
                  </div>
                )}

                <p className="text-xs text-[#B9C1CE]/80 flex items-start gap-2 pt-2 border-t border-[#B9C1CE]/12">
                  <Info className="w-4 h-4 text-[#75C9C0] shrink-0 mt-0.5" />
                  <span>{result.limitationNote}</span>
                </p>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
