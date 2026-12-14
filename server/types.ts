export interface SongRecord {
  id: string;
  title: string;
  artist: string;
  album: string;
  year: number;
  language: string;
  decade: string;
  genres: string[];
  moods: string[];
  underrated: boolean;
  lyricSnippets: string[];
  similarTags: string[];
}

export interface CatalogTrack {
  id: string;
  title: string;
  artist: string;
  album: string;
  year?: number | string;
  genre?: string;
  artworkUrl?: string;
  trackViewUrl?: string;
  previewUrl?: string;
  musicBrainzId?: string;
  source: 'iTunes Search API' | 'MusicBrainz API' | 'Local Song Catalog';
  matchReason?: string;
}

export interface LyricMatchCandidate {
  id: string;
  title: string;
  artist: string;
  album: string;
  year: number;
  language: string;
  confidence: number;
  matchType: 'exact' | 'approximate';
  matchedSnippetPreview: string;
  explanation: string;
  artworkUrl?: string;
  trackViewUrl?: string;
  previewUrl?: string;
  musicBrainzId?: string;
  metadataSource?: string;
}

export interface LyricIdentifyResponse {
  matched: boolean;
  queryNormalized: string;
  matches: LyricMatchCandidate[];
  catalogTitleHints: CatalogTrack[];
  message: string;
  externalWarnings: string[];
  limitationNote: string;
}

export interface KnowledgeTopic {
  id: string;
  title: string;
  keywords: string[];
  summary: string;
  explanation: string;
  examples: string[];
  followUpSuggestions: string[];
}

export interface QuizQuestion {
  id: string;
  category: string;
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export interface RecommendationPreferences {
  artist?: string;
  mood?: string;
  language?: string;
  genre?: string;
  decade?: string;
  underrated?: boolean;
  similarToSong?: string;
}

export interface ConversationContextState {
  activeIntent?: 'lyrics' | 'recommend' | 'search' | 'quiz' | 'knowledge';
  recommendationPrefs?: RecommendationPreferences;
  lastKnowledgeTopicId?: string;
  lastSearchedQuery?: string;
  lastIdentifiedSong?: {
    title: string;
    artist: string;
    album: string;
    year: number;
  };
  turnCount: number;
}
