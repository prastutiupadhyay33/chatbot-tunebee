import React, { useState } from 'react';
import {
  Sparkles,
  Loader2,
  AlertCircle,
  MessageSquare,
  RotateCcw,
  Disc3,
} from 'lucide-react';
import {
  CatalogTrack,
  DEFAULT_SONG_LANGUAGE,
  SONG_LANGUAGES,
} from '../types';
import { TrackCard } from './TrackCard';

const QUICK_LANGUAGE_OPTIONS = [
  DEFAULT_SONG_LANGUAGE,
  'Hindi',
  'Punjabi',
  'Urdu',
  'Hindi & Urdu',
  'Urdu & English',
  'Haryanvi',
  'Gujarati',
  'English',
  'Korean (K-Pop)',
  'Other Languages',
  'Hinglish / Multilingual Fusion',
] as const;

const SONG_TYPE_OPTIONS = [
  'All Types',
  'Mashup Songs',
  'Romantic',
  'Sad / Heartbreak',
  'Party / Dance',
  'Workout / Energetic',
  'Sufi / Qawwali',
  'Bhangra',
  'Garba',
  'Hip-Hop / Rap',
  'Indie / Acoustic',
  'Rock',
  'Ghazal',
  'Lo-Fi / Study',
  'Pop',
  'Rainy / Monsoon',
  'Devotional',
  'Underrated Gems',
  'Instrumental / Jazz',
] as const;

const ERA_OPTIONS = [
  { label: 'Any Era', value: 'Any Era' },
  { label: '2020s (New)', value: '2020s' },
  { label: '2010s', value: '2010s' },
  { label: '2000s', value: '2000s' },
  { label: '90s', value: '90s' },
  { label: 'Classic (60s–80s)', value: 'classic' },
] as const;

const PRESET_REC_PROMPTS = [
  'Recommend Hindi & Urdu songs',
  'Recommend Urdu & English fusion songs',
  'Recommend Bollywood & Punjabi mashup songs',
  'Recommend Haryanvi songs',
  'Recommend Gujarati Garba & folk songs',
  'Recommend Punjabi party & romantic songs',
  'Recommend romantic Hindi songs',
  'Suggest songs by Diljit Dosanjh',
  'Recommend Tamil & Telugu hit songs',
  'Recommend Korean (K-Pop) songs',
  'Recommend Sufi & Qawwali songs',
  'Recommend world & other language hits',
];

interface RecommendationsViewProps {
  useExternalApis: boolean;
  onAskChat: (prompt: string) => void;
}

export const RecommendationsView: React.FC<RecommendationsViewProps> = ({
  useExternalApis,
  onAskChat,
}) => {
  const [query, setQuery] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState<string>(
    DEFAULT_SONG_LANGUAGE
  );
  const [selectedSongType, setSelectedSongType] = useState<string>('All Types');
  const [selectedEra, setSelectedEra] = useState<string>('Any Era');
  const [isLoading, setIsLoading] = useState(false);
  const [summary, setSummary] = useState<string | null>(null);
  const [tracks, setTracks] = useState<CatalogTrack[]>([]);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  const normalizeSongTypeParam = (rawType: string): string => {
    if (rawType === 'Mashup Songs') return 'Mashup';
    if (rawType === 'Sad / Heartbreak') return 'Sad';
    if (rawType === 'Party / Dance') return 'Party';
    if (rawType === 'Workout / Energetic') return 'Workout';
    if (rawType === 'Sufi / Qawwali') return 'Sufi';
    if (rawType === 'Hip-Hop / Rap') return 'Hip-Hop';
    if (rawType === 'Indie / Acoustic') return 'Indie';
    if (rawType === 'Lo-Fi / Study') return 'Study';
    if (rawType === 'Rainy / Monsoon') return 'Rainy';
    if (rawType === 'Underrated Gems') return 'Underrated';
    if (rawType === 'Instrumental / Jazz') return 'Instrumental';
    return rawType;
  };

  const fetchRecs = async (
    qText: string,
    opts?: { language?: string; songType?: string; era?: string }
  ) => {
    const trimmed = qText.trim();
    const langVal = opts?.language ?? selectedLanguage;
    const typeVal = opts?.songType ?? selectedSongType;
    const eraVal = opts?.era ?? selectedEra;

    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: trimmed,
          language: langVal,
          songType: normalizeSongTypeParam(typeVal),
          era: eraVal,
          disableExternal: !useExternalApis,
        }),
      });
      const data = (await res.json()) as {
        summary?: string;
        recommendations?: CatalogTrack[];
        externalWarnings?: string[];
        error?: string;
      };
      if (!res.ok || data.error) {
        throw new Error(data.error || 'Unable to load recommendations.');
      }
      setSummary(data.summary || null);
      setTracks(Array.isArray(data.recommendations) ? data.recommendations : []);
      setWarnings(
        Array.isArray(data.externalWarnings) ? data.externalWarnings : []
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Recommendation request failed.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetFilters = () => {
    setQuery('');
    setSelectedLanguage(DEFAULT_SONG_LANGUAGE);
    setSelectedSongType('All Types');
    setSelectedEra('Any Era');
    setSummary(null);
    setTracks([]);
    setWarnings([]);
    setError(null);
  };

  return (
    <div className="h-full overflow-y-auto bg-[#252B38] px-4 sm:px-8 py-6 sm:py-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#B9C1CE]/12 pb-5">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-medium text-[#75C9C0]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>24 Language Options &amp; Mashups · Regional Indian &amp; Global</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#F1F2F6] tracking-tight">
              Song Recommendations
            </h1>
            <p className="text-sm text-[#B9C1CE] max-w-2xl">
              Filter by language, mashup style, mood, era, or type any natural-language
              request on the left and listen directly in the discovery stage.
            </p>
          </div>

          <button
            type="button"
            onClick={handleResetFilters}
            disabled={
              isLoading ||
              (!query &&
                selectedLanguage === DEFAULT_SONG_LANGUAGE &&
                selectedSongType === 'All Types' &&
                selectedEra === 'Any Era' &&
                !summary)
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#303849] hover:bg-[#3B475A] border border-[#B9C1CE]/14 text-xs font-medium text-[#B9C1CE] hover:text-[#F1F2F6] disabled:opacity-45 transition-colors self-start shrink-0 whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Filters</span>
          </button>
        </header>

        {/* 2-Column Split Studio on Desktop */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Panel: Controls & Prompt Rail */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void fetchRecs(query);
            }}
            className="lg:col-span-5 bg-[#303849] border border-[#B9C1CE]/14 rounded-2xl p-5 space-y-5"
          >
            {/* Prompt Input */}
            <div className="space-y-2">
              <label
                htmlFor="rec-query-input"
                className="block text-xs font-semibold text-[#F1F2F6]"
              >
                Describe Artist, Mood, or Similar Song
              </label>
              <div className="flex gap-2">
                <input
                  id="rec-query-input"
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="e.g., Diljit Dosanjh, Kesariya, rainy ghazals..."
                  className="flex-1 min-w-0 rounded-xl bg-[#252B38] border border-[#B9C1CE]/18 focus:border-[#9B8AE8] px-3.5 py-2.5 text-sm text-[#F1F2F6] placeholder-[#B9C1CE]/55 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={isLoading}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#9B8AE8] hover:bg-[#AA9BEE] disabled:bg-[#343F50] disabled:text-[#B9C1CE]/50 text-[#1D222D] text-xs font-semibold transition-colors shrink-0 whitespace-nowrap cursor-pointer disabled:cursor-not-allowed"
                >
                  {isLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Sparkles className="w-4 h-4" />
                  )}
                  <span>Get Songs</span>
                </button>
              </div>
            </div>

            {/* Language & All-24 Selector */}
            <div className="space-y-2.5 pt-3 border-t border-[#B9C1CE]/10">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="rec-language-select"
                  className="text-xs font-semibold text-[#F1F2F6]"
                >
                  1. Song Language
                </label>
                <span className="font-mono text-[11px] text-[#75C9C0]">
                  24 options
                </span>
              </div>
              <select
                id="rec-language-select"
                value={selectedLanguage}
                onChange={(e) => {
                  const langVal = e.target.value;
                  setSelectedLanguage(langVal);
                  void fetchRecs(query, { language: langVal });
                }}
                className="w-full rounded-lg bg-[#252B38] border border-[#B9C1CE]/18 px-3 py-2 text-xs text-[#F1F2F6] focus:outline-none focus:border-[#75C9C0]"
              >
                {SONG_LANGUAGES.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>

              <div className="flex flex-wrap gap-1.5">
                {QUICK_LANGUAGE_OPTIONS.map((lang) => {
                  const active = selectedLanguage === lang;
                  return (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => {
                        setSelectedLanguage(lang);
                        void fetchRecs(query, { language: lang });
                      }}
                      className={`px-2.5 py-1 rounded-md text-[11.5px] font-medium transition-colors ${
                        active
                          ? 'bg-[#75C9C0] text-[#1D222D] font-semibold'
                          : 'bg-[#252B38] hover:bg-[#343F50] border border-[#B9C1CE]/14 text-[#B9C1CE] hover:text-[#F1F2F6]'
                      }`}
                    >
                      {lang}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Song Type / Genre & Era Filter */}
            <div className="space-y-2.5 pt-3 border-t border-[#B9C1CE]/10">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#F1F2F6]">
                  2. Song Type / Mood &amp; Era
                </span>
                <select
                  value={selectedEra}
                  onChange={(e) => {
                    const eraVal = e.target.value;
                    setSelectedEra(eraVal);
                    void fetchRecs(query, { era: eraVal });
                  }}
                  aria-label="Filter by song era"
                  className="rounded-lg bg-[#252B38] border border-[#B9C1CE]/18 px-2.5 py-1 text-xs text-[#F1F2F6] focus:outline-none focus:border-[#9B8AE8]"
                >
                  {ERA_OPTIONS.map((era) => (
                    <option key={era.value} value={era.value}>
                      Era: {era.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {SONG_TYPE_OPTIONS.map((songType) => {
                  const active = selectedSongType === songType;
                  return (
                    <button
                      key={songType}
                      type="button"
                      onClick={() => {
                        setSelectedSongType(songType);
                        void fetchRecs(query, { songType });
                      }}
                      className={`px-2.5 py-1 rounded-md text-[11.5px] font-medium transition-colors ${
                        active
                          ? 'bg-[#9B8AE8] text-[#1D222D] font-semibold'
                          : 'bg-[#252B38] hover:bg-[#343F50] border border-[#B9C1CE]/14 text-[#B9C1CE] hover:text-[#F1F2F6]'
                      }`}
                    >
                      {songType}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quick Presets */}
            <div className="space-y-2 pt-3 border-t border-[#B9C1CE]/10">
              <p className="text-[11px] font-medium text-[#B9C1CE]">Quick Song Presets</p>
              <div className="flex flex-wrap gap-1.5">
                {PRESET_REC_PROMPTS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      setQuery(preset);
                      setSelectedLanguage(DEFAULT_SONG_LANGUAGE);
                      setSelectedSongType('All Types');
                      setSelectedEra('Any Era');
                      void fetchRecs(preset, {
                        language: DEFAULT_SONG_LANGUAGE,
                        songType: 'All Types',
                        era: 'Any Era',
                      });
                    }}
                    className="px-2.5 py-1 rounded-md bg-[#252B38] hover:bg-[#343F50] border border-[#B9C1CE]/14 text-[11.5px] text-[#B9C1CE] hover:text-[#F1F2F6] transition-colors text-left"
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>
          </form>

          {/* Right Panel: Dedicated Discovery Results Stage */}
          <section
            aria-live="polite"
            className="lg:col-span-7 space-y-4 min-h-[340px]"
          >
            {error && (
              <div className="p-4 rounded-xl bg-[#303849] border border-[#E8C46A]/50 text-sm text-[#E8C46A] flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {isLoading && (
              <div className="bg-[#303849] border border-[#B9C1CE]/14 rounded-2xl p-10 flex flex-col items-center justify-center text-center space-y-3">
                <Loader2 className="w-6 h-6 animate-spin text-[#9B8AE8]" />
                <p className="text-sm text-[#B9C1CE]">
                  Curating tracks across TuneBee&apos;s local catalog &amp; public APIs...
                </p>
              </div>
            )}

            {!isLoading && !summary && !error && (
              <div className="bg-[#303849] border border-[#B9C1CE]/14 rounded-2xl p-8 text-center space-y-3">
                <div className="w-11 h-11 rounded-xl bg-[#252B38] border border-[#B9C1CE]/14 flex items-center justify-center mx-auto">
                  <Disc3 className="w-5 h-5 text-[#75C9C0]" />
                </div>
                <h2 className="font-display text-lg font-semibold text-[#F1F2F6]">
                  Ready to Discover Music
                </h2>
                <p className="text-sm text-[#B9C1CE] max-w-md mx-auto leading-relaxed">
                  Click any language, mood, mashup style, or preset on the left—or enter
                  an artist or vibe—to view matched songs with artwork, reasoning, and audio
                  previews here.
                </p>
              </div>
            )}

            {!isLoading && summary && (
              <div className="space-y-4">
                <div className="bg-[#303849] border border-[#B9C1CE]/14 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-0.5 min-w-0">
                    <p className="text-sm font-medium text-[#F1F2F6]">{summary}</p>
                    <p className="font-mono text-xs text-[#75C9C0]">
                      {tracks.length} recommendation{tracks.length === 1 ? '' : 's'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onAskChat(
                        query.trim() ||
                          `Recommend ${[
                            selectedEra !== 'Any Era' ? selectedEra : '',
                            selectedSongType !== 'All Types' ? selectedSongType : '',
                            selectedLanguage !== DEFAULT_SONG_LANGUAGE
                              ? selectedLanguage
                              : 'diverse',
                          ]
                            .filter(Boolean)
                            .join(' ')} songs`
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#252B38] hover:bg-[#343F50] border border-[#B9C1CE]/14 text-xs font-semibold text-[#9B8AE8] hover:text-[#E8C46A] transition-colors whitespace-nowrap shrink-0"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Continue in Chat</span>
                  </button>
                </div>

                {warnings.length > 0 && (
                  <div className="p-3 rounded-xl bg-[#303849] border border-[#E8C46A]/40 text-xs text-[#E8C46A] flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{warnings.join(' ')}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {tracks.map((track) => (
                    <TrackCard key={track.id} track={track} linkLabel="iTunes Link" />
                  ))}
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
