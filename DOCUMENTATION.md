# TuneBee — Music Knowledge Assistant & Lyrics Discovery Platform

**Project Documentation**  
*Version 2.0 · Zero Paid AI Keys Required*

---

## 1. Executive Overview

**TuneBee** is a full-stack music knowledge assistant, lyrics-based song identifier, recommendation engine, catalog explorer, and interactive music education platform built with **React, TypeScript, Vite, Tailwind CSS, and Node.js/Express**.

Unlike chatbots that rely on paid generative AI APIs (such as Gemini or OpenAI), TuneBee operates **100% free with zero API keys or subscriptions**. All conversational intent routing, multi-script lyric normalization, phonetic matching, music recommendations, quiz generation, and music theory Q&A run locally on TuneBee's Express backend, enriched optionally with free public music APIs (**iTunes Search API**, **MusicBrainz API**, and **LRCLIB**).

---

## 2. Core Design Principles

1. **Zero Paid AI Dependencies**: No `GEMINI_API_KEY`, no external LLM calls, and no paid tier errors (`403` / `429`).
2. **No Hallucinated Songs**: When lyrics cannot be verified against TuneBee's local database or LRCLIB's public lyrics index, TuneBee states so honestly and asks for another line or title hint instead of inventing a song.
3. **Copyright-Safe Behavior**: Full copyrighted song lyrics are never displayed; only short matched hook previews and verified track metadata (title, artist, album, release year, artwork, 30-second audio previews, and catalog links) are shown.
4. **Separated Conversational Intents**: Lyrics identification, song recommendations, catalog lookups, music quizzes, and music knowledge questions are isolated cleanly so switching topics mid-chat never traps the user on a previous singer, mood, or language.
5. **Offline-Resilient Operation**: An offline toggle in **Settings** (`useExternalApis`) lets users switch off external API requests cleanly while keeping local lyrics matching, local song curation, the 64-question Music Quiz, and the 11-topic Music Knowledge Base working.

---

## 3. System Architecture & Tech Stack

### Frontend (`/src`)
- **Framework**: React 19 + TypeScript + Vite
- **Styling**: Tailwind CSS (`#252B38` slate background, `#303849` sidebar, `#343F50` surface, `#9B8AE8` purple accent, `#75C9C0` teal accent, `#E8C46A` gold highlight)
- **Typography**: `Outfit` (headings), `Plus Jakarta Sans` (body), `JetBrains Mono` (`tabular-nums` metrics & frequencies)
- **Audio Synthesis**: Custom Web Audio API engine (`src/utils/audioEngine.ts`) for interactive Western scales, Hindustani Thaats, chord harmonies, and acoustic instrument timbre previews.
- **Persistence**: `localStorage` for saved chat threads (`tunebee_conversations_v2`) and API settings (`tunebee_settings_v2`), with JSON export and rename/delete controls.

### Backend (`/server.ts` & `/server`)
- **Runtime**: Node.js + Express (`tsx server.ts` in dev, `node server.ts` in production) serving both API routes (`/api/*`) and the React SPA on port `3000`.
- **Rate Limiting & Timeouts**: Built-in per-IP rate limiter (`90 requests / 60s`), `6,000 ms` fetch timeouts on external requests, 10-minute in-memory response caching, and a `1.1s` throttle respecting MusicBrainz's 1 req/sec policy.

### Local JSON Datasets (`/server/datasets`)
- `songsDatabase.json`: **164 indexed songs** across **23 language tags** (expandable at runtime via the UI or `POST /api/songs`), storing title, artist, album, year, language, decade, genres, moods, and short recognizable hooks (`lyricSnippets`).
- `quizBank.json`: **64 curated multiple-choice questions** across **8 categories** (`Bollywood music`, `English music`, `Old Hindi songs`, `New Hindi songs`, `Music artists`, `Music theory`, `Music history`, `Punjabi music`) plus `All Categories`.
- `knowledgeBase.json`: **11 structured music knowledge guides** covering Music Theory, Rhythm & Tempo, Melody & Harmony, Musical Instruments, Music Production, Singing Techniques, Music Genres, Indian Classical Music, Bollywood Music History, Western Music History, and Recording & Mixing Basics.

### External Free Public Data Sources (`server/services/musicExternalApi.ts`)
- **iTunes Search API**: Track metadata, album artwork, release years, 30-second audio preview streams, and sub-phrase candidate discovery.
- **MusicBrainz API**: Canonical recording MBIDs and release metadata.
- **LRCLIB Public Index**: Public plain-lyrics verification for candidate songs found locally or via iTunes sub-phrase queries.

---

## 4. Core Features & Modules

### 4.1 Conversational Assistant (`ChatView.tsx` + `conversationManager.ts`)
- Detects five independent intents:
  1. `lyrics` — Song identification from quoted, labeled, or raw single/multi-line lyrics.
  2. `recommend` — Natural-language recommendations by artist, mood, language, genre, decade, mashup style, or similar song.
  3. `search` — Direct lookup by track title, artist, or album.
  4. `quiz` — Quiz launcher with automatic category detection.
  5. `knowledge` — Structured music education Q&A (scales, ragas, mixing, history, instruments).
- Tracks conversation preferences (`RecommendationPreferences`) dynamically: switching from one singer, mood, or language to another replaces or updates only the changed attributes without locking onto the first entity.
- Supports **Clear Chat**, **New Chat**, **Copy Response**, and **Regenerate** (using `variationOffset` to cycle alternative recommendations).

### 4.2 Lyrics-Based Song Identification (`IdentifyLyricsView.tsx` + `lyricsMatcher.ts`)
- **2-Column Studio UI**: Input/script selector on the left; dedicated identification results stage on the right.
- **Multi-Script Normalization**:
  - Strips Latin diacritics and Arabic/Urdu vowel marks (*tashkeel*) while unifying script variants.
  - Transliterates **Devanagari** (Hindi, Marathi, Sanskrit, Haryanvi), **Gurmukhi** (Punjabi), **Gujarati**, and **Bengali** into normalized Roman phonetics.
  - Preserves Unicode letters across Tamil, Telugu, Malayalam, Kannada, Korean, Japanese, Chinese, Arabic, and European scripts (including 2-character CJK shingling).
  - Expands English contractions (`didn't` → `did not`, `wanna` → `want to`) and normalizes repeated letters (`pyaaaar` → `pyar`) and Hinglish phonetic variants (`ph/f`, `kh/k`, `sh/s`, `z/j`, `w/v`).
- **Multi-Line & Sub-Phrase Matching**:
  - Splits pasted paragraphs into individual lines, 2-line sliding windows, and comma clauses, awarding multi-line consensus bonuses.
  - When local index scores `< 88%`, runs parallel **3–5 word sliding sub-phrase queries** against iTunes Search API (using round-robin candidate merging so noisy long queries do not crowd out exact matches) and verifies full candidate lyrics via LRCLIB.
- **Honest Output**: Displays percentage confidence, `Exact Match` vs `Approximate Match` classification, matched hook preview, artwork, audio preview, iTunes link, or catalog title hints / clarification prompt when no reliable match exists.
- **Expandable Local Index**: Built-in form (`POST /api/songs`) allows users to save short 1–2 line hooks directly to `songsDatabase.json`.

### 4.3 Supported Language & Script Options (24 Choices)
Default: **`Auto – All Languages (Recommended)`**

1. `Auto – All Languages (Recommended)`
2. `Hindi`
3. `English`
4. `Punjabi`
5. `Haryanvi`
6. `Bengali`
7. `Tamil`
8. `Telugu`
9. `Malayalam`
10. `Kannada`
11. `Marathi`
12. `Gujarati`
13. `Urdu`
14. `Hindi & Urdu`
15. `Urdu & English`
16. `Sanskrit`
17. `Spanish`
18. `French`
19. `Korean (K-Pop)`
20. `Japanese`
21. `Chinese`
22. `Arabic`
23. `Other Languages`
24. `Hinglish / Multilingual Fusion`

### 4.4 Music Recommendations (`RecommendationsView.tsx` + `recommendationEngine.ts`)
- **2-Column Discovery Workspace**:
  - Language quick-picks + full 24-language dropdown.
  - **19 Song Types & Moods**: `All Types`, `Mashup Songs`, `Romantic`, `Sad / Heartbreak`, `Party / Dance`, `Workout / Energetic`, `Sufi / Qawwali`, `Bhangra`, `Garba`, `Hip-Hop / Rap`, `Indie / Acoustic`, `Rock`, `Ghazal`, `Lo-Fi / Study`, `Pop`, `Rainy / Monsoon`, `Devotional`, `Underrated Gems`, `Instrumental / Jazz`.
  - **Era Filter**: `Any Era`, `2020s (New)`, `2010s`, `2000s`, `90s`, `Classic (60s–80s)`.
  - Natural-language input and quick presets, plus `"Continue in Chat"` handoff.
- Ranks exact language/artist/mood matches higher than sibling genres and supplies brief match explanations, artwork, and 30-second audio previews.

### 4.5 Catalog Search (`CatalogSearchView.tsx`)
- Searches across iTunes Search API, MusicBrainz API, and TuneBee's local catalog in a responsive 2-column grid with deduplication and MBID enrichment.

### 4.6 Independent Music Quiz (`MusicQuizView.tsx` + `quizEngine.ts`)
- Works completely offline using `quizBank.json`.
- Supports `5` or `8` randomized questions per round with randomized 4-option placement, live progress bar, immediate answer feedback with explanations, score tracking, final score summary, and restart/category switching.

### 4.7 Interactive Music Library (`KnowledgePages.tsx` + `LibraryChapterNav.tsx`)
All 9 educational sections share a persistent horizontal chapter bar:
1. **Explore Hub** — Searchable index of topics with deep links and `"Ask TuneBee"` prompts.
2. **Music History** — Indian & International chronological milestones.
3. **Artists & Musicians** — Profiles across classical, playback, indie, and global legends.
4. **Instruments** — Hornbostel–Sachs & Natya Shastra classifications with live Web Audio timbre synthesis.
5. **Music Theory** — Interactive Scale & Hindustani Thaat soundboard (`Play Scale`, clickable Hz frequency notes) + clickable Chord harmony studio.
6. **Genres** — Rhythm, harmony, and instrumentation comparisons.
7. **Music Production** — 5-stage pipeline from composition to mastering.
8. **Songs & Albums** — Studio history and arrangement notes.
9. **Music Technology** — Interactive PCM Digital Audio Calculator (`44.1 / 48 / 96 kHz` × `16 / 24-bit` calculating Nyquist limit, dynamic range dB, stereo bitrate kbps, and WAV MB/min) + DSP/codec guides.

### 4.8 Chat History & Settings (`HistoryAndSettings.tsx`)
- **Chat History**: Full-text search across conversation titles and messages, inline rename, delete individual chats, and clear all history with confirmation.
- **Settings**: Toggle external public APIs (`iTunes & MusicBrainz`), view saved conversation count, export full chat history as `.json`, or clear local storage.

---

## 5. Backend REST API Reference

| Endpoint | Method | Purpose | Key Payload / Query Params |
| --- | --- | --- | --- |
| `/api/health` | `GET` | Service status & active metadata sources | — |
| `/api/chat` | `POST` | Conversational turn with intent detection & context state | `{ message, context, disableExternal, variationOffset }` |
| `/api/identify-lyrics` | `POST` | Lyrics normalization, local fuzzy match, sub-phrase iTunes + LRCLIB verify | `{ lyrics, languageHint, disableExternal }` |
| `/api/songs` | `GET` | Retrieve local expandable song index count & entries | — |
| `/api/songs` | `POST` | Add a new song hook to `songsDatabase.json` | `{ title, artist, album?, year?, language?, lyricSnippet }` |
| `/api/recommend` | `POST` | Natural-language & filtered music recommendations | `{ query, language, songType, era, disableExternal, variationOffset }` |
| `/api/search` | `GET` | Unified search (Local + iTunes + MusicBrainz) | `?q=<term>&disableExternal=<bool>` |
| `/api/quiz/categories` | `GET` | List quiz categories and question counts | — |
| `/api/quiz/start` | `GET` | Generate randomized quiz session | `?category=<name>&count=<5\|8>` |
| `/api/knowledge` | `GET` | Retrieve structured music knowledge base topics | — |

---

## 6. Project Structure

```text
/
├── index.html                        # SPA entry point & Google Fonts (Outfit, Plus Jakarta Sans, JetBrains Mono)
├── metadata.json                     # App manifest metadata
├── package.json                      # Dependencies & scripts (dev, start, build, lint)
├── server.ts                         # Express server, API routes, rate limiter, Vite/dist serving
├── server/
│   ├── types.ts                      # Shared server domain types
│   ├── datasets/
│   │   ├── songsDatabase.json        # Expandable 164-song multi-language hook & metadata index
│   │   ├── quizBank.json             # 64-question, 8-category music quiz bank
│   │   └── knowledgeBase.json        # 11-topic structured music knowledge base
│   └── services/
│       ├── conversationManager.ts    # Intent router & context tracker
│       ├── lyricsMatcher.ts          # Multi-script normalizer, phonetic matcher & sub-phrase pipeline
│       ├── recommendationEngine.ts   # Preference parser & multi-source curator
│       ├── knowledgeEngine.ts        # Music Q&A engine & unified catalog search
│       ├── quizEngine.ts             # Randomized quiz generator
│       └── musicExternalApi.ts       # iTunes, MusicBrainz, and LRCLIB wrappers with timeout & cache
└── src/
    ├── App.tsx                       # Root application state & page router
    ├── types.ts                      # Client TypeScript interfaces & 24 language definitions
    ├── index.css                     # Tailwind CSS theme & markdown prose styles
    ├── data/musicKnowledge.ts        # Interactive curriculum data for Music Library pages
    ├── utils/audioEngine.ts          # Web Audio API synthesizer for scales, chords & timbres
    └── components/
        ├── WorkspaceHeader.tsx       # Persistent top bar (breadcrumb, 5-tab switcher, New Chat CTA)
        ├── Sidebar.tsx               # Collapsible Music Library accordion, workspace nav & recent chats
        ├── ChatView.tsx              # Conversational UI with markdown & inline cards
        ├── IdentifyLyricsView.tsx    # 2-column lyrics identification studio & expandable index form
        ├── RecommendationsView.tsx   # 2-column music discovery studio (24 languages, 19 types, eras)
        ├── CatalogSearchView.tsx     # Unified catalog search grid
        ├── MusicQuizView.tsx         # Interactive 4-option quiz UI
        ├── KnowledgePages.tsx        # 9 educational music views + interactive tools
        ├── LibraryChapterNav.tsx     # Horizontal chapter bar for Music Library
        ├── HistoryAndSettings.tsx    # Searchable history manager & offline/export settings
        ├── TrackCard.tsx             # Shared track card with artwork & 30s audio preview
        └── TuneBeeLogo.tsx           # Brand SVG mark & wordmark
```

---

## 7. Honest Technical Limitations

1. **Universal Lyrics Coverage**: Because TuneBee uses zero paid AI or proprietary lyrics licensing APIs, random non-chorus lines can only be matched if they appear in TuneBee's expandable local hook index or if **iTunes sub-phrase discovery + LRCLIB** finds the track with matching `plainLyrics`. Rare, brand-new, or regional songs not yet indexed on LRCLIB may require adding a short hook via **Expand Song Index** or providing the song title/singer.
2. **iTunes & MusicBrainz Scope**: iTunes Search API and MusicBrainz API index song titles, artists, albums, and metadata—they are **not** full-text lyric search engines.
3. **Browser Persistence**: Chat history and user settings are saved locally in the browser (`localStorage`), meaning clearing browser data removes saved threads unless exported via **Settings → Export History (JSON)**.

---

## 8. Setup & Running Locally

```bash
# 1. Install dependencies
npm install

# 2. Start development server (Express API + Vite middleware on port 3000)
npm run dev

# 3. Type-check & production build
npm run lint
npm run build

# 4. Run production server
npm start
```

No environment variables or paid API keys are required to run TuneBee.
