export type PageId =
  | 'chat'
  | 'lyrics'
  | 'recommend'
  | 'quiz'
  | 'search'
  | 'explore'
  | 'history'
  | 'artists'
  | 'instruments'
  | 'theory'
  | 'genres'
  | 'production'
  | 'songs'
  | 'technology'
  | 'chat-history'
  | 'settings';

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
  turnCount: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: number;
  intent?: 'lyrics' | 'recommend' | 'search' | 'quiz' | 'knowledge';
  lyricsResult?: LyricIdentifyResponse;
  recommendations?: CatalogTrack[];
  searchResults?: CatalogTrack[];
  quizPrompt?: {
    suggestedCategory?: string;
    availableCategories: string[];
  };
  followUpSuggestions?: string[];
  externalWarnings?: string[];
  error?: boolean;
}

export interface Conversation {
  id: string;
  title: string;
  topicContext?: string;
  contextState: ConversationContextState;
  createdAt: number;
  updatedAt: number;
  messages: ChatMessage[];
}

export interface AppSettings {
  useExternalApis: boolean;
}

export const DEFAULT_SONG_LANGUAGE = 'Auto – All Languages (Recommended)' as const;

export const SONG_LANGUAGES = [
  'Auto – All Languages (Recommended)',
  'Hindi',
  'English',
  'Punjabi',
  'Haryanvi',
  'Bengali',
  'Tamil',
  'Telugu',
  'Malayalam',
  'Kannada',
  'Marathi',
  'Gujarati',
  'Urdu',
  'Hindi & Urdu',
  'Urdu & English',
  'Sanskrit',
  'Spanish',
  'French',
  'Korean (K-Pop)',
  'Japanese',
  'Chinese',
  'Arabic',
  'Other Languages',
  'Hinglish / Multilingual Fusion',
] as const;

export const ADDABLE_SONG_LANGUAGES = SONG_LANGUAGES.filter(
  (lang) => lang !== DEFAULT_SONG_LANGUAGE
);
