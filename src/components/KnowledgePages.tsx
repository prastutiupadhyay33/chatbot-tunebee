import React, { useState } from 'react';
import {
  ArrowRight,
  MessageSquare,
  Volume2,
  Square,
  Search,
  ChevronRight,
} from 'lucide-react';
import { PageId } from '../types';
import {
  ASSET_IMAGES,
  EXPLORE_TOPICS,
  HISTORY_MILESTONES,
  ARTISTS_DIRECTORY,
  INSTRUMENT_FAMILIES,
  THEORY_SCALES,
  THEORY_CHORDS,
  GENRES_LIST,
  PRODUCTION_STAGES,
  SONGS_AND_ALBUMS,
  MUSIC_TECH_CONCEPTS,
} from '../data/musicKnowledge';
import { midiToHz, playChord, playSequence, playTone, stopAllAudio } from '../utils/audioEngine';
import { LibraryChapterNav } from './LibraryChapterNav';

interface KnowledgePagesProps {
  pageId: PageId;
  onNavigate: (page: PageId) => void;
  onAskTuneBee: (prompt: string, topicContext: string) => void;
}

interface EditorialBannerProps {
  imageSrc: string;
  imageAlt: string;
  kicker: string;
  title: string;
  subtitle: string;
}

const EditorialBanner: React.FC<EditorialBannerProps> = ({
  imageSrc,
  imageAlt,
  kicker,
  title,
  subtitle,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="relative rounded-2xl overflow-hidden border border-[#B9C1CE]/14 bg-[#303849] min-h-[190px] sm:min-h-[220px] flex items-end">
      {!imgFailed ? (
        <img
          src={imageSrc}
          alt={imageAlt}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="absolute inset-0 w-full h-full object-cover"
        />
      ) : (
        <div
          className="absolute inset-0 bg-gradient-to-br from-[#303849] via-[#343F50] to-[#252B38]"
          aria-hidden="true"
        />
      )}
      <div
        className="absolute inset-0 bg-gradient-to-t from-[#252B38] via-[#252B38]/75 to-[#252B38]/25"
        aria-hidden="true"
      />
      <div className="relative z-10 p-5 sm:p-7 max-w-3xl space-y-1.5">
        <p className="text-xs font-medium text-[#E8C46A]">{kicker}</p>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#F1F2F6] tracking-tight text-balance">
          {title}
        </h1>
        <p className="text-sm sm:text-[15px] text-[#B9C1CE] leading-relaxed">
          {subtitle}
        </p>
      </div>
    </div>
  );
};

export const KnowledgePages: React.FC<KnowledgePagesProps> = ({
  pageId,
  onNavigate,
  onAskTuneBee,
}) => {
  // Explore search
  const [exploreFilter, setExploreFilter] = useState('');

  // History filter
  const [historyTradition, setHistoryTradition] = useState<'All' | 'Indian' | 'International'>('All');

  // Artists filter
  const [artistTradition, setArtistTradition] = useState<'All' | 'Indian' | 'International'>('All');
  const [artistQuery, setArtistQuery] = useState('');

  // Instruments active family
  const [activeInstrumentFamily, setActiveInstrumentFamily] = useState(INSTRUMENT_FAMILIES[0].id);

  // Music Theory active scale & active note highlight
  const [selectedScaleId, setSelectedScaleId] = useState(THEORY_SCALES[0].id);
  const [activeNoteIdx, setActiveNoteIdx] = useState<number | null>(null);

  // Production active stage
  const [activeStageId, setActiveStageId] = useState(PRODUCTION_STAGES[0].id);

  // Songs & Albums filter
  const [songTradition, setSongTradition] = useState<'All' | 'Indian' | 'International'>('All');
  const [songSearch, setSongSearch] = useState('');

  // Music Tech filter & sample rate demo
  const [techCategory, setTechCategory] = useState<string>('All');
  const [sampleRateKhz, setSampleRateKhz] = useState<44.1 | 48 | 96>(44.1);
  const [bitDepth, setBitDepth] = useState<16 | 24>(24);

  const renderChapterContent = () => {
    if (pageId === 'explore') {
      const q = exploreFilter.trim().toLowerCase();
      const filteredTopics = EXPLORE_TOPICS.filter(
        (t) =>
          !q ||
          t.title.toLowerCase().includes(q) ||
          t.summary.toLowerCase().includes(q) ||
          t.highlights.some((h) => h.toLowerCase().includes(q))
      );

      return (
        <div className="max-w-5xl mx-auto space-y-6">
          <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#B9C1CE]/12 pb-5">
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-[#75C9C0]">Discovery Hub</p>
              <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#F1F2F6] tracking-tight">
                Explore Music Knowledge
              </h1>
              <p className="text-sm sm:text-[15px] text-[#B9C1CE] max-w-2xl">
                Jump into structured guides across Indian and international music, or ask
                TuneBee directly about any subject.
              </p>
            </div>

            <div className="relative w-full sm:w-64 shrink-0">
              <Search className="w-4 h-4 text-[#B9C1CE]/65 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={exploreFilter}
                onChange={(e) => setExploreFilter(e.target.value)}
                placeholder="Filter music topics..."
                aria-label="Filter music topics"
                className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#303849] border border-[#B9C1CE]/16 text-sm text-[#F1F2F6] placeholder-[#B9C1CE]/55 focus:outline-none focus:border-[#9B8AE8]"
              />
            </div>
          </header>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredTopics.map((topic) => (
              <article
                key={topic.id}
                className="bg-[#343F50] border border-[#B9C1CE]/14 rounded-2xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="font-display text-lg font-semibold text-[#F1F2F6]">
                      {topic.title}
                    </h2>
                    <button
                      type="button"
                      onClick={() => onNavigate(topic.pageId)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#75C9C0] hover:text-[#E8C46A] transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>Open Guide</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-sm text-[#B9C1CE] leading-relaxed">{topic.summary}</p>
                  <p className="text-xs text-[#E8C46A]/90">
                    {topic.highlights.join(' · ')}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#B9C1CE]/12 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onNavigate(topic.pageId)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F1F2F6] hover:text-[#9B8AE8] transition-colors"
                  >
                    <span>Browse {topic.title}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onAskTuneBee(topic.askPrompt, topic.title)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#9B8AE8]/18 hover:bg-[#9B8AE8]/30 text-xs font-semibold text-[#9B8AE8] transition-colors whitespace-nowrap"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Ask TuneBee</span>
                  </button>
                </div>
              </article>
            ))}
          </div>

          {filteredTopics.length === 0 && (
            <div className="bg-[#303849] border border-[#B9C1CE]/14 rounded-xl p-8 text-center space-y-2">
              <p className="text-sm text-[#F1F2F6]">No matching topics found.</p>
              <button
                type="button"
                onClick={() => setExploreFilter('')}
                className="text-xs font-medium text-[#9B8AE8] hover:underline"
              >
                Show all topics
              </button>
            </div>
          )}
        </div>
      );
    }

    if (pageId === 'history') {
      const filtered = HISTORY_MILESTONES.filter(
        (item) => historyTradition === 'All' || item.tradition === historyTradition
      );

      return (
        <div className="max-w-5xl mx-auto space-y-6">
          <EditorialBanner
            imageSrc={ASSET_IMAGES.history}
            imageAlt="Indian sitar beside vintage vinyl records and handwritten music notation"
            kicker="Indian & International Traditions"
            title="Music History Timeline"
            subtitle="Explore how sacred chants, classical treatises, polyphonic harmony, and studio recording evolved across centuries."
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#303849] border border-[#B9C1CE]/14">
              {(['All', 'Indian', 'International'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setHistoryTradition(tab)}
                  className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                    historyTradition === tab
                      ? 'bg-[#9B8AE8] text-[#1D222D] font-semibold'
                      : 'text-[#B9C1CE] hover:text-[#F1F2F6]'
                  }`}
                >
                  {tab === 'All' ? 'All Traditions' : `${tab} Music`}
                </button>
              ))}
            </div>
            <span className="text-xs font-mono text-[#B9C1CE]">
              {filtered.length} historical milestones
            </span>
          </div>

          <div className="space-y-4">
            {filtered.map((item) => (
              <article
                key={item.id}
                className="bg-[#343F50] border border-[#B9C1CE]/14 rounded-2xl p-5 sm:p-6 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-mono text-[#E8C46A]">{item.period}</span>
                    <span aria-hidden="true" className="text-[#B9C1CE]/45">
                      ·
                    </span>
                    <span className="text-[#75C9C0] font-medium">{item.tradition}</span>
                    <span aria-hidden="true" className="text-[#B9C1CE]/45">
                      ·
                    </span>
                    <span className="text-[#B9C1CE]">{item.era}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onAskTuneBee(item.askPrompt, 'Music History')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#252B38]/80 hover:bg-[#9B8AE8] text-[#9B8AE8] hover:text-[#1D222D] text-xs font-semibold transition-colors whitespace-nowrap"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Ask TuneBee</span>
                  </button>
                </div>

                <h2 className="font-display text-lg sm:text-xl font-semibold text-[#F1F2F6]">
                  {item.title}
                </h2>
                <p className="text-sm text-[#B9C1CE] leading-relaxed">{item.summary}</p>
                <p className="text-xs text-[#F1F2F6]/85">
                  <span className="text-[#B9C1CE]">Key Figures: </span>
                  {item.keyFigures}
                </p>
              </article>
            ))}
          </div>
        </div>
      );
    }

    if (pageId === 'artists') {
      const q = artistQuery.trim().toLowerCase();
      const filtered = ARTISTS_DIRECTORY.filter((a) => {
        const matchesTradition =
          artistTradition === 'All' || a.tradition === artistTradition;
        const matchesQuery =
          !q ||
          a.name.toLowerCase().includes(q) ||
          a.role.toLowerCase().includes(q) ||
          a.notableWorks.toLowerCase().includes(q);
        return matchesTradition && matchesQuery;
      });

      return (
        <div className="max-w-5xl mx-auto space-y-6">
          <header className="space-y-2 border-b border-[#B9C1CE]/12 pb-5">
            <p className="text-xs font-medium text-[#75C9C0]">Profiles & Musical Craft</p>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#F1F2F6] tracking-tight">
              Artists & Musicians
            </h1>
            <p className="text-sm sm:text-[15px] text-[#B9C1CE] max-w-2xl">
              Learn about iconic vocalists, instrumentalists, composers, and producers across
              Indian and international traditions.
            </p>
          </header>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#303849] border border-[#B9C1CE]/14 self-start">
              {(['All', 'Indian', 'International'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setArtistTradition(tab)}
                  className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                    artistTradition === tab
                      ? 'bg-[#9B8AE8] text-[#1D222D] font-semibold'
                      : 'text-[#B9C1CE] hover:text-[#F1F2F6]'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-[#B9C1CE]/65 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={artistQuery}
                onChange={(e) => setArtistQuery(e.target.value)}
                placeholder="Search artist or role..."
                aria-label="Search artists and musicians"
                className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#303849] border border-[#B9C1CE]/16 text-sm text-[#F1F2F6] placeholder-[#B9C1CE]/55 focus:outline-none focus:border-[#9B8AE8]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtered.map((artist) => (
              <article
                key={artist.id}
                className="bg-[#343F50] border border-[#B9C1CE]/14 rounded-2xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2 text-xs text-[#B9C1CE]">
                    <span className="text-[#75C9C0] font-medium">{artist.tradition}</span>
                    <span aria-hidden="true">·</span>
                    <span>{artist.role}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono text-[#E8C46A]">{artist.era}</span>
                  </div>
                  <h2 className="font-display text-xl font-semibold text-[#F1F2F6]">
                    {artist.name}
                  </h2>
                  <p className="text-sm text-[#B9C1CE] leading-relaxed">
                    {artist.signatureContribution}
                  </p>
                  <p className="text-xs text-[#F1F2F6]/85">
                    <span className="text-[#B9C1CE]">Notable Works: </span>
                    {artist.notableWorks}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#B9C1CE]/12 flex justify-end">
                  <button
                    type="button"
                    onClick={() => onAskTuneBee(artist.askPrompt, 'Artists & Musicians')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#9B8AE8]/18 hover:bg-[#9B8AE8] text-[#9B8AE8] hover:text-[#1D222D] text-xs font-semibold transition-colors"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Explore Biography & Style</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      );
    }

    if (pageId === 'instruments') {
      const activeFamily =
        INSTRUMENT_FAMILIES.find((f) => f.id === activeInstrumentFamily) ||
        INSTRUMENT_FAMILIES[0];

      return (
        <div className="max-w-5xl mx-auto space-y-6">
          <EditorialBanner
            imageSrc={ASSET_IMAGES.instruments}
            imageAlt="Acoustic violin scroll, tabla drum head, and brass flute keys"
            kicker="Acoustics & Organology"
            title="Musical Instruments"
            subtitle="Discover how strings, air columns, membranes, and solid resonators create distinct harmonic colors across cultures."
          />

          {/* Family Selector Tabs */}
          <div className="flex flex-wrap gap-2">
            {INSTRUMENT_FAMILIES.map((fam) => {
              const isSelected = fam.id === activeFamily.id;
              return (
                <button
                  key={fam.id}
                  type="button"
                  onClick={() => {
                    stopAllAudio();
                    setActiveInstrumentFamily(fam.id);
                  }}
                  className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
                    isSelected
                      ? 'bg-[#9B8AE8] text-[#1D222D] font-semibold'
                      : 'bg-[#303849] text-[#B9C1CE] hover:text-[#F1F2F6] border border-[#B9C1CE]/14'
                  }`}
                >
                  {fam.title} ({fam.hornbostelName})
                </button>
              );
            })}
          </div>

          {/* Active Family Detail */}
          <section className="bg-[#343F50] border border-[#B9C1CE]/14 rounded-2xl p-5 sm:p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#B9C1CE]/12 pb-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs text-[#75C9C0]">
                  <span>Hornbostel–Sachs: {activeFamily.hornbostelName}</span>
                  <span aria-hidden="true" className="text-[#B9C1CE]/45">
                    ·
                  </span>
                  <span className="text-[#E8C46A]">
                    Natya Shastra: {activeFamily.indianClassName}
                  </span>
                </div>
                <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#F1F2F6]">
                  {activeFamily.title}
                </h2>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => playSequence(activeFamily.demoFreqs, 0.36, activeFamily.timbre)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#75C9C0] hover:bg-[#86D5CC] text-[#1D222D] text-xs font-semibold transition-colors whitespace-nowrap"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>Preview Acoustic Timbre</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onAskTuneBee(activeFamily.askPrompt, 'Instruments & Acoustics')
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#252B38] hover:bg-[#303849] text-[#9B8AE8] border border-[#9B8AE8]/35 text-xs font-semibold transition-colors whitespace-nowrap"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Ask TuneBee</span>
                </button>
              </div>
            </div>

            <p className="text-sm sm:text-[15px] text-[#F1F2F6]/90 leading-relaxed">
              {activeFamily.physicsPrinciple}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {activeFamily.examples.map((inst) => (
                <div
                  key={inst.name}
                  className="bg-[#252B38]/75 border border-[#B9C1CE]/12 rounded-xl p-4 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-base font-semibold text-[#F1F2F6]">
                      {inst.name}
                    </h3>
                    <span className="text-xs text-[#E8C46A]">{inst.origin}</span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#B9C1CE] leading-relaxed">
                    {inst.soundMechanism}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      );
    }

    if (pageId === 'theory') {
      const activeScale =
        THEORY_SCALES.find((s) => s.id === selectedScaleId) || THEORY_SCALES[0];
      const scaleFreqs = activeScale.intervals.map((semi) => midiToHz(60 + semi));

      const playScaleWithHighlight = () => {
        stopAllAudio();
        scaleFreqs.forEach((freq, idx) => {
          setTimeout(() => {
            setActiveNoteIdx(idx);
            playTone(freq, 0.42, 'triangle', 0);
          }, idx * 320);
        });
        setTimeout(() => setActiveNoteIdx(null), scaleFreqs.length * 320 + 250);
      };

      return (
        <div className="max-w-5xl mx-auto space-y-6">
          <EditorialBanner
            imageSrc={ASSET_IMAGES.theory}
            imageAlt="Piano keys beside a brass tuning fork and engraved musical notation"
            kicker="Melody · Harmony · Rhythm"
            title="Interactive Music Theory"
            subtitle="Hear scales, Hindustani Thaats, intervals, and chords directly in your browser while learning how musical structure works."
          />

          {/* Interactive Scale & Thaat Studio */}
          <section className="bg-[#343F50] border border-[#B9C1CE]/14 rounded-2xl p-5 sm:p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-semibold text-[#F1F2F6]">
                  Scale & Thaat Soundboard
                </h2>
                <p className="text-xs sm:text-sm text-[#B9C1CE]">
                  Select a Western scale or Hindustani Thaat, click individual notes, or play the full ascending pattern.
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={playScaleWithHighlight}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#9B8AE8] hover:bg-[#AA9BEE] text-[#1D222D] text-xs font-semibold transition-colors whitespace-nowrap"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>Play Scale</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    stopAllAudio();
                    setActiveNoteIdx(null);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#252B38] hover:bg-[#303849] text-[#B9C1CE] text-xs font-medium transition-colors"
                  aria-label="Stop sound"
                >
                  <Square className="w-3.5 h-3.5" />
                  <span>Stop</span>
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {THEORY_SCALES.map((scale) => (
                <button
                  key={scale.id}
                  type="button"
                  onClick={() => setSelectedScaleId(scale.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    scale.id === activeScale.id
                      ? 'bg-[#75C9C0] text-[#1D222D] font-semibold'
                      : 'bg-[#252B38]/80 text-[#B9C1CE] hover:text-[#F1F2F6] border border-[#B9C1CE]/12'
                  }`}
                >
                  {scale.name}
                </button>
              ))}
            </div>

            <div className="bg-[#252B38]/80 border border-[#B9C1CE]/12 rounded-xl p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-[#E8C46A] font-medium">{activeScale.character}</span>
                <span className="text-[#B9C1CE]">{activeScale.tradition} Framework</span>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-6 md:grid-cols-8 gap-2">
                {activeScale.labels.map((label, idx) => {
                  const freq = scaleFreqs[idx];
                  const isHighlighted = activeNoteIdx === idx;
                  return (
                    <button
                      key={`${activeScale.id}-${idx}`}
                      type="button"
                      onClick={() => {
                        setActiveNoteIdx(idx);
                        playTone(freq, 0.55, 'triangle');
                        setTimeout(() => setActiveNoteIdx(null), 400);
                      }}
                      className={`p-3 rounded-xl border text-center transition-colors ${
                        isHighlighted
                          ? 'bg-[#9B8AE8] border-[#9B8AE8] text-[#1D222D]'
                          : 'bg-[#303849] hover:bg-[#3B475A] border-[#B9C1CE]/16 text-[#F1F2F6]'
                      }`}
                    >
                      <div className="font-display text-sm font-semibold">{label}</div>
                      <div
                        className={`font-mono text-[11px] mt-1 ${
                          isHighlighted ? 'text-[#1D222D]/80' : 'text-[#B9C1CE]'
                        }`}
                      >
                        {Math.round(freq)} Hz
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <p className="text-xs sm:text-sm text-[#B9C1CE]">{activeScale.usage}</p>
                <button
                  type="button"
                  onClick={() =>
                    onAskTuneBee(
                      `Explain "${activeScale.name}" in simple terms: what notes it uses, its emotional character, and famous melodies or ragas built on it.`,
                      'Music Theory'
                    )
                  }
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9B8AE8] hover:text-[#E8C46A] transition-colors whitespace-nowrap"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Ask TuneBee about this scale</span>
                </button>
              </div>
            </div>
          </section>

          {/* Chord Harmonies */}
          <section className="bg-[#343F50] border border-[#B9C1CE]/14 rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-semibold text-[#F1F2F6]">
                  Harmony & Chord Qualities
                </h2>
                <p className="text-xs sm:text-sm text-[#B9C1CE]">
                  Click any chord below to hear how intervals stack simultaneously to create consonance or tension.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {THEORY_CHORDS.map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() =>
                    playChord(
                      ch.intervals.map((semi) => midiToHz(60 + semi)),
                      1.1,
                      'triangle'
                    )
                  }
                  className="text-left p-4 rounded-xl bg-[#252B38]/80 hover:bg-[#252B38] border border-[#B9C1CE]/14 hover:border-[#75C9C0]/55 transition-colors space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-base font-semibold text-[#F1F2F6]">
                      {ch.name}
                    </span>
                    <Volume2 className="w-4 h-4 text-[#75C9C0]" />
                  </div>
                  <div className="font-mono text-xs text-[#E8C46A]">
                    {ch.formula} · {ch.notes}
                  </div>
                  <p className="text-xs text-[#B9C1CE]">{ch.quality}</p>
                </button>
              ))}
            </div>
          </section>
        </div>
      );
    }

    if (pageId === 'genres') {
      return (
        <div className="max-w-5xl mx-auto space-y-6">
          <header className="space-y-2 border-b border-[#B9C1CE]/12 pb-5">
            <p className="text-xs font-medium text-[#75C9C0]">Global Musical Traditions</p>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#F1F2F6] tracking-tight">
              Music Genres & Styles
            </h1>
            <p className="text-sm sm:text-[15px] text-[#B9C1CE] max-w-2xl">
              Compare how classical, jazz, rock, pop, hip-hop, folk, and Indian traditions
              approach rhythm, harmony, and instrumentation.
            </p>
          </header>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {GENRES_LIST.map((genre) => (
              <article
                key={genre.id}
                className="bg-[#343F50] border border-[#B9C1CE]/14 rounded-2xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <p className="text-xs text-[#E8C46A]">{genre.origin}</p>
                  <h2 className="font-display text-xl font-semibold text-[#F1F2F6]">
                    {genre.name}
                  </h2>
                  <p className="text-sm text-[#B9C1CE] leading-relaxed">
                    {genre.description}
                  </p>
                  <dl className="space-y-1.5 pt-2 text-xs">
                    <div>
                      <dt className="inline font-semibold text-[#75C9C0]">Rhythm: </dt>
                      <dd className="inline text-[#F1F2F6]/85">{genre.rhythmFeel}</dd>
                    </div>
                    <div>
                      <dt className="inline font-semibold text-[#75C9C0]">Harmony: </dt>
                      <dd className="inline text-[#F1F2F6]/85">{genre.harmonicCharacter}</dd>
                    </div>
                    <div>
                      <dt className="inline font-semibold text-[#75C9C0]">Instruments: </dt>
                      <dd className="inline text-[#F1F2F6]/85">{genre.coreInstruments}</dd>
                    </div>
                  </dl>
                </div>

                <div className="pt-3 border-t border-[#B9C1CE]/12 flex justify-end">
                  <button
                    type="button"
                    onClick={() => onAskTuneBee(genre.askPrompt, 'Genres')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#9B8AE8]/18 hover:bg-[#9B8AE8] text-[#9B8AE8] hover:text-[#1D222D] text-xs font-semibold transition-colors"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Ask TuneBee</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      );
    }

    if (pageId === 'production') {
      const activeStage =
        PRODUCTION_STAGES.find((s) => s.id === activeStageId) || PRODUCTION_STAGES[0];

      return (
        <div className="max-w-5xl mx-auto space-y-6">
          <EditorialBanner
            imageSrc={ASSET_IMAGES.production}
            imageAlt="Recording studio mixing desk and condenser microphone"
            kicker="Recording · Mixing · Mastering · DAWs"
            title="Music Production Studio Guide"
            subtitle="Step through the five stages of turning raw musical ideas into a balanced, release-ready recording."
          />

          {/* 5-Stage Pipeline Selector */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {PRODUCTION_STAGES.map((stage) => {
              const isSelected = stage.id === activeStage.id;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => setActiveStageId(stage.id)}
                  className={`p-3 rounded-xl text-left border transition-colors ${
                    isSelected
                      ? 'bg-[#9B8AE8] border-[#9B8AE8] text-[#1D222D]'
                      : 'bg-[#303849] border-[#B9C1CE]/14 text-[#B9C1CE] hover:text-[#F1F2F6]'
                  }`}
                >
                  <div
                    className={`font-mono text-xs ${
                      isSelected ? 'text-[#1D222D]/80 font-bold' : 'text-[#E8C46A]'
                    }`}
                  >
                    {stage.stepNumber}
                  </div>
                  <div className="font-display text-xs sm:text-sm font-semibold mt-0.5 leading-snug">
                    {stage.title}
                  </div>
                </button>
              );
            })}
          </div>

          <section className="bg-[#343F50] border border-[#B9C1CE]/14 rounded-2xl p-5 sm:p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#B9C1CE]/12 pb-4">
              <div className="space-y-1">
                <span className="font-mono text-xs text-[#E8C46A]">
                  Stage {activeStage.stepNumber}
                </span>
                <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#F1F2F6]">
                  {activeStage.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onAskTuneBee(activeStage.askPrompt, 'Music Production')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#9B8AE8] hover:bg-[#AA9BEE] text-[#1D222D] text-xs font-semibold transition-colors self-start sm:self-auto whitespace-nowrap"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Ask TuneBee about {activeStage.title}</span>
              </button>
            </div>

            <p className="text-[15px] text-[#F1F2F6]/90 leading-relaxed">
              {activeStage.purpose}
            </p>

            <div className="text-xs text-[#75C9C0]">
              <span className="text-[#B9C1CE]">Core Tools: </span>
              {activeStage.keyTools.join(' · ')}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {activeStage.concepts.map((c) => (
                <div
                  key={c.name}
                  className="bg-[#252B38]/80 border border-[#B9C1CE]/12 rounded-xl p-4 space-y-1.5"
                >
                  <h3 className="font-display text-base font-semibold text-[#F1F2F6]">
                    {c.name}
                  </h3>
                  <p className="text-sm text-[#B9C1CE] leading-relaxed">{c.detail}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      );
    }

    if (pageId === 'songs') {
      const q = songSearch.trim().toLowerCase();
      const filtered = SONGS_AND_ALBUMS.filter((item) => {
        const matchesTrad =
          songTradition === 'All' || item.tradition === songTradition;
        const matchesQ =
          !q ||
          item.title.toLowerCase().includes(q) ||
          item.artist.toLowerCase().includes(q) ||
          item.musicalFact.toLowerCase().includes(q);
        return matchesTrad && matchesQ;
      });

      return (
        <div className="max-w-5xl mx-auto space-y-6">
          <header className="space-y-2 border-b border-[#B9C1CE]/12 pb-5">
            <p className="text-xs font-medium text-[#75C9C0]">
              Songwriting & Studio Landmarks
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#F1F2F6] tracking-tight">
              Songs & Albums
            </h1>
            <p className="text-sm sm:text-[15px] text-[#B9C1CE] max-w-2xl">
              Explore composition craft, arrangement stories, and verified recording
              history behind notable songs and albums.
            </p>
          </header>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#303849] border border-[#B9C1CE]/14 self-start">
              {(['All', 'Indian', 'International'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setSongTradition(tab)}
                  className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                    songTradition === tab
                      ? 'bg-[#9B8AE8] text-[#1D222D] font-semibold'
                      : 'text-[#B9C1CE] hover:text-[#F1F2F6]'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-[#B9C1CE]/65 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={songSearch}
                onChange={(e) => setSongSearch(e.target.value)}
                placeholder="Search song, album, artist..."
                aria-label="Search songs and albums"
                className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#303849] border border-[#B9C1CE]/16 text-sm text-[#F1F2F6] placeholder-[#B9C1CE]/55 focus:outline-none focus:border-[#9B8AE8]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtered.map((entry) => (
              <article
                key={entry.id}
                className="bg-[#343F50] border border-[#B9C1CE]/14 rounded-2xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2 text-xs text-[#B9C1CE]">
                    <span className="text-[#75C9C0] font-medium">{entry.format}</span>
                    <span aria-hidden="true">·</span>
                    <span>{entry.tradition}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono text-[#E8C46A]">{entry.year}</span>
                  </div>
                  <h2 className="font-display text-xl font-semibold text-[#F1F2F6]">
                    {entry.title}
                  </h2>
                  <p className="text-xs font-medium text-[#B9C1CE]">{entry.artist}</p>
                  <p className="text-sm text-[#F1F2F6]/85 leading-relaxed">
                    {entry.musicalFact}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#B9C1CE]/12 flex justify-end">
                  <button
                    type="button"
                    onClick={() => onAskTuneBee(entry.askPrompt, 'Songs & Albums')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#9B8AE8]/18 hover:bg-[#9B8AE8] text-[#9B8AE8] hover:text-[#1D222D] text-xs font-semibold transition-colors"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Explore Background</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      );
    }

    // Page: technology
    const categories = ['All', 'Digital Audio', 'Streaming & Codecs', 'Spatial & DSP', 'AI in Music'];
    const filteredTech = MUSIC_TECH_CONCEPTS.filter(
      (c) => techCategory === 'All' || c.category === techCategory
    );

    // Real audio engineering calculations for PCM specs
    const stereoBitrateKbps = Math.round(sampleRateKhz * bitDepth * 2);
    const dynamicRangeDb = bitDepth === 16 ? 96.3 : 144.5;
    const nyquistKhz = (sampleRateKhz / 2).toFixed(2);
    const mbPerMinute = ((stereoBitrateKbps * 1000 * 60) / 8 / (1024 * 1024)).toFixed(1);

    return (
      <div className="max-w-5xl mx-auto space-y-6">
        <header className="space-y-2 border-b border-[#B9C1CE]/12 pb-5">
          <p className="text-xs font-medium text-[#75C9C0]">
            Audio Signal Processing, Streaming & AI
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#F1F2F6] tracking-tight">
            Music Technology
          </h1>
          <p className="text-sm sm:text-[15px] text-[#B9C1CE] max-w-2xl">
            Understand how acoustic waves become digital audio, how streaming codecs
            deliver sound efficiently, and how neural networks analyze music.
          </p>
        </header>

        {/* Interactive PCM Digital Audio Calculator */}
        <section className="bg-[#343F50] border border-[#B9C1CE]/14 rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#F1F2F6]">
                Digital Audio Specification Explorer
              </h2>
              <p className="text-xs text-[#B9C1CE]">
                Compare uncompressed stereo PCM specifications used in CDs, studio DAWs, and hi-res masters.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex p-1 rounded-lg bg-[#252B38] border border-[#B9C1CE]/14">
                {([44.1, 48, 96] as const).map((sr) => (
                  <button
                    key={sr}
                    type="button"
                    onClick={() => setSampleRateKhz(sr)}
                    className={`px-2.5 py-1 rounded text-xs font-mono transition-colors ${
                      sampleRateKhz === sr
                        ? 'bg-[#9B8AE8] text-[#1D222D] font-semibold'
                        : 'text-[#B9C1CE] hover:text-[#F1F2F6]'
                    }`}
                  >
                    {sr} kHz
                  </button>
                ))}
              </div>
              <div className="inline-flex p-1 rounded-lg bg-[#252B38] border border-[#B9C1CE]/14">
                {([16, 24] as const).map((bd) => (
                  <button
                    key={bd}
                    type="button"
                    onClick={() => setBitDepth(bd)}
                    className={`px-2.5 py-1 rounded text-xs font-mono transition-colors ${
                      bitDepth === bd
                        ? 'bg-[#75C9C0] text-[#1D222D] font-semibold'
                        : 'text-[#B9C1CE] hover:text-[#F1F2F6]'
                    }`}
                  >
                    {bd}-bit
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-[#252B38]/80 rounded-xl p-3.5 border border-[#B9C1CE]/12">
              <p className="text-[11px] text-[#B9C1CE]">Nyquist Frequency Limit</p>
              <p className="font-mono text-lg font-semibold text-[#E8C46A] mt-1">
                {nyquistKhz} kHz
              </p>
            </div>
            <div className="bg-[#252B38]/80 rounded-xl p-3.5 border border-[#B9C1CE]/12">
              <p className="text-[11px] text-[#B9C1CE]">Theoretical Dynamic Range</p>
              <p className="font-mono text-lg font-semibold text-[#75C9C0] mt-1">
                {dynamicRangeDb} dB
              </p>
            </div>
            <div className="bg-[#252B38]/80 rounded-xl p-3.5 border border-[#B9C1CE]/12">
              <p className="text-[11px] text-[#B9C1CE]">Uncompressed Stereo Bitrate</p>
              <p className="font-mono text-lg font-semibold text-[#F1F2F6] mt-1">
                {stereoBitrateKbps} kbps
              </p>
            </div>
            <div className="bg-[#252B38]/80 rounded-xl p-3.5 border border-[#B9C1CE]/12">
              <p className="text-[11px] text-[#B9C1CE]">WAV Storage / Minute</p>
              <p className="font-mono text-lg font-semibold text-[#9B8AE8] mt-1">
                {mbPerMinute} MB
              </p>
            </div>
          </div>
        </section>

        {/* Concept Filter */}
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setTechCategory(cat)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                techCategory === cat
                  ? 'bg-[#9B8AE8] text-[#1D222D] font-semibold'
                  : 'bg-[#303849] text-[#B9C1CE] hover:text-[#F1F2F6] border border-[#B9C1CE]/14'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredTech.map((item) => (
            <article
              key={item.id}
              className="bg-[#343F50] border border-[#B9C1CE]/14 rounded-2xl p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <p className="text-xs font-medium text-[#75C9C0]">{item.category}</p>
                <h2 className="font-display text-lg font-semibold text-[#F1F2F6]">
                  {item.title}
                </h2>
                <p className="text-sm text-[#F1F2F6]/90 leading-relaxed">{item.summary}</p>
                <p className="text-xs text-[#B9C1CE] leading-relaxed">
                  {item.technicalDetails}
                </p>
              </div>
              <div className="pt-3 border-t border-[#B9C1CE]/12 flex justify-end">
                <button
                  type="button"
                  onClick={() => onAskTuneBee(item.askPrompt, 'Music Technology')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#9B8AE8]/18 hover:bg-[#9B8AE8] text-[#9B8AE8] hover:text-[#1D222D] text-xs font-semibold transition-colors"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Ask TuneBee</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full bg-[#252B38]">
      <LibraryChapterNav activePage={pageId} onNavigate={onNavigate} />
      <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-6 sm:py-8">
        {renderChapterContent()}
      </div>
    </div>
  );
};
