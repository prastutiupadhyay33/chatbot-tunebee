import React, { useState } from 'react';
import { Search, Loader2, AlertCircle } from 'lucide-react';
import { CatalogTrack } from '../types';
import { TrackCard } from './TrackCard';

interface CatalogSearchViewProps {
  useExternalApis: boolean;
}

const SAMPLE_SEARCHES = [
  'T-Series Mixtape',
  'Tajdar-e-Haram',
  'Afsanay',
  '52 Gaj Ka Daman',
  'Khalasi',
  'Kesariya',
  'Diljit Dosanjh',
  'Bella Ciao',
];

export const CatalogSearchView: React.FC<CatalogSearchViewProps> = ({
  useExternalApis,
}) => {
  const [query, setQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [tracks, setTracks] = useState<CatalogTrack[]>([]);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [searchedTerm, setSearchedTerm] = useState<string | null>(null);

  const runCatalogSearch = async (term: string) => {
    const trimmed = term.trim();
    if (trimmed.length < 2) {
      setError('Please enter at least 2 characters to search.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setSearchedTerm(trimmed);

    try {
      const res = await fetch(
        `/api/search?q=${encodeURIComponent(trimmed)}&disableExternal=${
          !useExternalApis ? 'true' : 'false'
        }`
      );
      const data = (await res.json()) as {
        tracks?: CatalogTrack[];
        warnings?: string[];
        error?: string;
      };
      if (!res.ok || data.error) {
        throw new Error(data.error || 'Music search failed.');
      }
      setTracks(Array.isArray(data.tracks) ? data.tracks : []);
      setWarnings(Array.isArray(data.warnings) ? data.warnings : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to search music catalog.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-full overflow-y-auto bg-[#252B38] px-4 sm:px-8 py-6 sm:py-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <header className="space-y-1.5 border-b border-[#B9C1CE]/12 pb-5">
          <p className="text-xs font-medium text-[#75C9C0]">
            iTunes Search API · MusicBrainz API · Local Catalog
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#F1F2F6] tracking-tight">
            Music Catalog Search
          </h1>
          <p className="text-sm text-[#B9C1CE] max-w-2xl">
            Search Hindi, Urdu, Punjabi, Haryanvi, Gujarati, South Indian, and
            international songs by title, artist, or album across free public music
            metadata APIs and TuneBee&apos;s local catalog.
          </p>
        </header>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void runCatalogSearch(query);
          }}
          className="bg-[#303849] border border-[#B9C1CE]/14 rounded-2xl p-5 space-y-3"
        >
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#B9C1CE]/65 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by song title or artist (e.g., 52 Gaj Ka Daman, Khalasi, Kesariya, Diljit Dosanjh, BTS)..."
                aria-label="Search music catalog"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#252B38] border border-[#B9C1CE]/18 focus:border-[#9B8AE8] text-sm text-[#F1F2F6] placeholder-[#B9C1CE]/55 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={isLoading || query.trim().length < 2}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#9B8AE8] hover:bg-[#AA9BEE] disabled:bg-[#343F50] text-[#1D222D] text-sm font-semibold transition-colors shrink-0 whitespace-nowrap"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Search className="w-4 h-4" />
              )}
              <span>Search</span>
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {SAMPLE_SEARCHES.map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => {
                  setQuery(sample);
                  void runCatalogSearch(sample);
                }}
                className="px-2.5 py-1 rounded-md bg-[#252B38] hover:bg-[#343F50] border border-[#B9C1CE]/14 text-xs text-[#B9C1CE] hover:text-[#F1F2F6] transition-colors"
              >
                {sample}
              </button>
            ))}
          </div>
        </form>

        {error && (
          <div className="p-4 rounded-xl bg-[#303849] border border-[#E8C46A]/50 text-sm text-[#E8C46A] flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {warnings.length > 0 && (
          <div className="p-3.5 rounded-xl bg-[#303849] border border-[#E8C46A]/40 text-xs text-[#E8C46A] flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{warnings.join(' ')}</span>
          </div>
        )}

        {searchedTerm && !isLoading && (
          <section className="space-y-3">
            <p className="text-xs font-mono text-[#B9C1CE]">
              {tracks.length} result{tracks.length === 1 ? '' : 's'} for &ldquo;
              {searchedTerm}&rdquo;
            </p>

            {tracks.length === 0 ? (
              <div className="bg-[#343F50] border border-[#B9C1CE]/14 rounded-2xl p-6 text-center text-sm text-[#B9C1CE]">
                No matching tracks or artists found. Try checking the spelling or testing a
                shorter title.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {tracks.map((track) => (
                  <TrackCard key={track.id} track={track} linkLabel="View Metadata" />
                ))}
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
};
