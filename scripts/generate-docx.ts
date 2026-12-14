import fs from 'node:fs';
import path from 'node:path';
import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  Header,
  HeadingLevel,
  Packer,
  PageNumber,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from 'docx';

const PURPLE = '5B4BC4';
const TEAL = '1F7A72';
const SLATE_DARK = '1F2937';
const MUTED = '4B5563';
const LIGHT_BG = 'F4F5FA';
const BORDER_COLOR = 'D1D5DB';

function heading1(text: string): Paragraph {
  return new Paragraph({
    text,
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 320, after: 120 },
    border: {
      bottom: {
        color: PURPLE,
        space: 4,
        style: BorderStyle.SINGLE,
        size: 8,
      },
    },
  });
}

function heading2(text: string): Paragraph {
  return new Paragraph({
    text,
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 220, after: 80 },
  });
}

function bodyPara(text: string, boldPrefix?: string): Paragraph {
  const children: TextRun[] = [];
  if (boldPrefix) {
    children.push(
      new TextRun({
        text: boldPrefix,
        bold: true,
        color: SLATE_DARK,
      })
    );
  }
  children.push(
    new TextRun({
      text,
      color: SLATE_DARK,
    })
  );
  return new Paragraph({
    children,
    spacing: { after: 100, line: 276 },
  });
}

function bullet(text: string, boldPrefix?: string): Paragraph {
  const children: TextRun[] = [];
  if (boldPrefix) {
    children.push(
      new TextRun({
        text: boldPrefix,
        bold: true,
        color: SLATE_DARK,
      })
    );
  }
  children.push(
    new TextRun({
      text,
      color: SLATE_DARK,
    })
  );
  return new Paragraph({
    children,
    bullet: { level: 0 },
    spacing: { after: 70, line: 264 },
  });
}

function codeBlock(lines: string[]): Paragraph[] {
  return lines.map(
    (line, idx) =>
      new Paragraph({
        children: [
          new TextRun({
            text: line || ' ',
            font: 'Courier New',
            size: 19,
            color: SLATE_DARK,
          }),
        ],
        shading: {
          type: ShadingType.CLEAR,
          color: 'auto',
          fill: LIGHT_BG,
        },
        indent: { left: 240, right: 240 },
        spacing: {
          before: idx === 0 ? 80 : 0,
          after: idx === lines.length - 1 ? 140 : 20,
          line: 240,
        },
      })
  );
}

function makeTable(headers: string[], rows: string[][]): Table {
  const headerRow = new TableRow({
    tableHeader: true,
    children: headers.map(
      (h) =>
        new TableCell({
          shading: {
            type: ShadingType.CLEAR,
            color: 'auto',
            fill: PURPLE,
          },
          margins: { top: 100, bottom: 100, left: 140, right: 140 },
          children: [
            new Paragraph({
              children: [
                new TextRun({
                  text: h,
                  bold: true,
                  color: 'FFFFFF',
                  size: 20,
                }),
              ],
            }),
          ],
        })
    ),
  });

  const bodyRows = rows.map(
    (row, rowIdx) =>
      new TableRow({
        children: row.map(
          (cell) =>
            new TableCell({
              shading:
                rowIdx % 2 === 1
                  ? {
                      type: ShadingType.CLEAR,
                      color: 'auto',
                      fill: LIGHT_BG,
                    }
                  : undefined,
              margins: { top: 80, bottom: 80, left: 140, right: 140 },
              children: [
                new Paragraph({
                  children: [
                    new TextRun({
                      text: cell,
                      size: 19,
                      color: SLATE_DARK,
                    }),
                  ],
                }),
              ],
            })
        ),
      })
  );

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: {
      top: { style: BorderStyle.SINGLE, size: 4, color: BORDER_COLOR },
      bottom: { style: BorderStyle.SINGLE, size: 4, color: BORDER_COLOR },
      left: { style: BorderStyle.SINGLE, size: 4, color: BORDER_COLOR },
      right: { style: BorderStyle.SINGLE, size: 4, color: BORDER_COLOR },
      insideHorizontal: { style: BorderStyle.SINGLE, size: 4, color: BORDER_COLOR },
      insideVertical: { style: BorderStyle.SINGLE, size: 4, color: BORDER_COLOR },
    },
    rows: [headerRow, ...bodyRows],
  });
}

async function generate() {
  const doc = new Document({
    creator: 'TuneBee Project',
    title: 'TuneBee — Music Knowledge Assistant Documentation',
    description:
      'Complete technical and user documentation for the TuneBee Music Knowledge Assistant chatbot.',
    styles: {
      default: {
        document: {
          run: {
            font: 'Calibri',
            size: 22,
            color: SLATE_DARK,
          },
        },
        heading1: {
          run: {
            font: 'Calibri',
            size: 30,
            bold: true,
            color: PURPLE,
          },
        },
        heading2: {
          run: {
            font: 'Calibri',
            size: 24,
            bold: true,
            color: TEAL,
          },
        },
      },
    },
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: 1080,
              right: 1080,
              bottom: 1080,
              left: 1080,
            },
          },
        },
        headers: {
          default: new Header({
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [
                  new TextRun({
                    text: 'TuneBee — Music Knowledge Assistant · Technical Documentation',
                    size: 17,
                    color: MUTED,
                  }),
                ],
              }),
            ],
          }),
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: 'TuneBee Documentation  ·  Page ',
                    size: 17,
                    color: MUTED,
                  }),
                  new TextRun({
                    children: [PageNumber.CURRENT],
                    size: 17,
                    color: MUTED,
                  }),
                  new TextRun({
                    text: ' of ',
                    size: 17,
                    color: MUTED,
                  }),
                  new TextRun({
                    children: [PageNumber.TOTAL_PAGES],
                    size: 17,
                    color: MUTED,
                  }),
                ],
              }),
            ],
          }),
        },
        children: [
          // Title Banner
          new Paragraph({
            spacing: { before: 120, after: 80 },
            children: [
              new TextRun({
                text: 'TuneBee',
                bold: true,
                size: 52,
                color: PURPLE,
              }),
              new TextRun({
                text: ' — Music Knowledge Assistant',
                bold: true,
                size: 40,
                color: SLATE_DARK,
              }),
            ],
          }),
          new Paragraph({
            spacing: { after: 140 },
            children: [
              new TextRun({
                text: 'Complete Project & Architecture Documentation (Zero Paid AI API Edition)',
                italics: true,
                size: 24,
                color: TEAL,
              }),
            ],
          }),
          makeTable(
            ['Project Metric', 'Current Value'],
            [
              ['Application Stack', 'React 19, TypeScript, Vite, Tailwind CSS, Node.js & Express'],
              ['AI / Paid Key Dependency', 'None (0 paid API keys; 100% free local + public APIs)'],
              ['Indexed Songs (Local DB)', '164 songs across 23 language tags (expandable via UI/API)'],
              ['Language & Script Options', '24 choices (Default: Auto – All Languages (Recommended))'],
              ['Music Quiz Bank', '64 randomized questions across 8 categories + All Categories'],
              ['Knowledge & Library Guides', '11 Q&A topics + 9 interactive Music Library chapters'],
              ['Public Metadata Sources', 'iTunes Search API, MusicBrainz API, LRCLIB Public Index'],
            ]
          ),

          // Section 1
          heading1('1. Executive Overview'),
          bodyPara(
            'TuneBee is a full-stack music knowledge assistant, lyrics-based song identifier, recommendation engine, catalog search tool, and interactive music learning platform built with React, TypeScript, Vite, Tailwind CSS, and Node.js/Express.'
          ),
          bodyPara(
            'Unlike chatbots that depend on paid generative AI APIs (such as Gemini or OpenAI), TuneBee operates 100% free with zero API keys or billing subscriptions. All intent detection, multi-script lyric normalization, phonetic matching, music recommendations, quiz generation, and music theory Q&A run locally on TuneBee’s backend and are optionally enriched with free public music APIs (iTunes Search API, MusicBrainz API, and LRCLIB).'
          ),

          // Section 2
          heading1('2. Core Design Principles'),
          bullet(
            'No GEMINI_API_KEY, no LLM API calls, and no paid-tier quota or permission errors (403/429).',
            'Zero Paid AI Dependencies: '
          ),
          bullet(
            'When submitted lyrics cannot be verified against TuneBee’s local song index or LRCLIB, TuneBee states so honestly and asks for another line or title hint instead of inventing a song or singer.',
            'No Hallucinated Songs: '
          ),
          bullet(
            'Full copyrighted song lyrics are never displayed. TuneBee shows only short matched hook previews along with verified metadata, artwork, 30-second audio previews, and official catalog links.',
            'Copyright-Safe Output: '
          ),
          bullet(
            'Lyrics identification, recommendations, catalog search, quizzes, and general music knowledge are handled as separate intents so switching topics mid-conversation never traps the assistant on an earlier artist or language.',
            'Isolated Conversational Intents: '
          ),
          bullet(
            'Users can turn external APIs off in Settings to run strictly offline using local JSON datasets, local matching, the 64-question quiz, and the 9-chapter educational library.',
            'Offline-Resilient Mode: '
          ),

          // Section 3
          heading1('3. System Architecture & Tech Stack'),
          makeTable(
            ['Layer', 'Technologies & Components', 'Responsibility'],
            [
              [
                'Frontend UI',
                'React 19, TypeScript, Vite, Tailwind CSS, Lucide Icons, React Markdown',
                'Responsive workspace shell, 2-column Lyrics & Recommendations studios, Chat UI, Quiz, Library, History & Settings',
              ],
              [
                'Audio & Storage',
                'Web Audio API (audioEngine.ts), browser localStorage',
                'Real-time scale/Thaat/chord playback, acoustic timbre synthesis, saved chat history & user preferences',
              ],
              [
                'Backend Server',
                'Node.js, Express (server.ts), tsx',
                'REST API routes (/api/*), 90 req/60s rate limiter, 6s external timeouts, 10-min cache, SPA hosting on port 3000',
              ],
              [
                'Local Datasets',
                'songsDatabase.json, quizBank.json, knowledgeBase.json',
                '164-song expandable hook index, 64 quiz questions, 11 structured music theory & history topics',
              ],
              [
                'Public APIs',
                'iTunes Search API, MusicBrainz API, LRCLIB API',
                'Artwork, 30s audio previews, MBIDs, sub-phrase track seeding, and public plain-lyrics verification',
              ],
            ]
          ),

          // Section 4
          heading1('4. Core Features & Workflows'),

          heading2('4.1 Conversational Assistant & Context Management'),
          bodyPara(
            'Implemented across ChatView.tsx and server/services/conversationManager.ts, the conversational engine classifies every user message into one of five distinct intents: lyrics, recommend, search, quiz, or knowledge.'
          ),
          bullet(
            'Tracks active singer, mood, language, genre, decade, and similar-song preferences, updating them cleanly when the user switches requests (e.g., changing from Arijit Singh to Shreya Ghoshal or switching to Urdu & English).',
            'Dynamic Context Updates: '
          ),
          bullet(
            'Supports Clear Chat (deletes active thread and resets context), New Chat (starts a blank session), Copy Response, and Regenerate (uses variationOffset to surface fresh recommendations).',
            'Session Controls: '
          ),

          heading2('4.2 Multi-Script Lyrics Identification'),
          bodyPara(
            'Implemented in IdentifyLyricsView.tsx and server/services/lyricsMatcher.ts using a 2-column studio layout (input controls on the left, live results stage on the right):'
          ),
          bullet(
            'Strips Latin diacritics and Arabic/Urdu vowel marks (tashkeel), transliterates Devanagari (Hindi, Marathi, Sanskrit, Haryanvi), Gurmukhi (Punjabi), Gujarati, and Bengali into normalized Roman text, expands English contractions, and collapses repeated letters and Hinglish phonetic variants (ph/f, kh/k, sh/s, z/j, w/v).',
            'Multi-Script Normalization: '
          ),
          bullet(
            'Splits pasted verses or multi-line paragraphs into individual lines, 2-line sliding windows, and comma clauses with multi-line consensus scoring.',
            'Paragraph & Partial-Line Matching: '
          ),
          bullet(
            'When local hook scores fall below 88%, TuneBee runs 3-to-5 word sliding sub-phrase queries across the iTunes Search API (round-robin merged) and seeds LRCLIB to verify random non-chorus verse lines against full plainLyrics.',
            'Sub-Phrase Discovery + LRCLIB Verification: '
          ),
          bullet(
            'Includes an "Expand Song Index" drawer (POST /api/songs) to save new 1–2 line song hooks directly into songsDatabase.json.',
            'Expandable Local Database: '
          ),

          heading2('4.3 Supported Song Languages & Scripts (24 Options)'),
          bodyPara(
            'Default selection: Auto – All Languages (Recommended). All 24 options are available in both Lyrics Identification and Recommendations:'
          ),
          makeTable(
            ['Group 1', 'Group 2', 'Group 3'],
            [
              ['Auto – All Languages (Recommended)', 'Kannada', 'Spanish'],
              ['Hindi', 'Marathi', 'French'],
              ['English', 'Gujarati', 'Korean (K-Pop)'],
              ['Punjabi', 'Urdu', 'Japanese'],
              ['Haryanvi', 'Hindi & Urdu', 'Chinese'],
              ['Bengali', 'Urdu & English', 'Arabic'],
              ['Tamil', 'Sanskrit', 'Other Languages'],
              ['Telugu', 'Malayalam', 'Hinglish / Multilingual Fusion'],
            ]
          ),

          heading2('4.4 Music Recommendation System'),
          bodyPara(
            'RecommendationsView.tsx provides a 2-column discovery workspace paired with recommendationEngine.ts:'
          ),
          bullet(
            '24 language options, 19 song types/moods (All Types, Mashup Songs, Romantic, Sad / Heartbreak, Party / Dance, Workout / Energetic, Sufi / Qawwali, Bhangra, Garba, Hip-Hop / Rap, Indie / Acoustic, Rock, Ghazal, Lo-Fi / Study, Pop, Rainy / Monsoon, Devotional, Underrated Gems, Instrumental / Jazz), and 6 era filters (Any Era, 2020s, 2010s, 2000s, 90s, Classic 60s–80s).',
            'Filters & Natural Language: '
          ),
          bullet(
            'Exact language matches are weighted above sibling languages, with brief reasoning for every recommended track, artwork, 30-second audio previews, and a "Continue in Chat" handoff.',
            'Precision Ranking: '
          ),

          heading2('4.5 Unified Catalog Search & Independent Music Quiz'),
          bullet(
            'CatalogSearchView.tsx queries TuneBee’s local catalog alongside iTunes Search API and MusicBrainz API, deduplicating records and enriching results with MusicBrainz IDs (MBIDs) and audio previews.',
            'Catalog Search: '
          ),
          bullet(
            'MusicQuizView.tsx runs offline against 64 curated questions across 8 categories plus All Categories. Both question order and 4-option positions are randomized per round (5 or 8 questions), showing immediate explanations, live score, progress bar, final result, and restart controls.',
            'Music Quiz: '
          ),

          heading2('4.6 Interactive Music Library (9 Chapters)'),
          bodyPara(
            'Accessible via the collapsible Music Library accordion in the sidebar and a persistent horizontal chapter bar at the top of every guide:'
          ),
          bullet('Explore Hub (searchable topic directory with deep links)', 'Chapter 1: '),
          bullet('Music History (Indian & International chronological timeline)', 'Chapter 2: '),
          bullet('Artists & Musicians (searchable directory across traditions)', 'Chapter 3: '),
          bullet('Instruments (Hornbostel–Sachs & Natya Shastra + Web Audio timbre previews)', 'Chapter 4: '),
          bullet('Music Theory (interactive Scale & Hindustani Thaat soundboard + clickable chords)', 'Chapter 5: '),
          bullet('Genres & Styles (rhythm, harmony & instrumentation comparisons)', 'Chapter 6: '),
          bullet('Music Production (5-stage recording, mixing & mastering guide)', 'Chapter 7: '),
          bullet('Songs & Albums (composition & studio landmarks)', 'Chapter 8: '),
          bullet('Music Technology (interactive PCM calculator for Nyquist frequency, dynamic range dB, bitrate & WAV size)', 'Chapter 9: '),

          // Section 5
          heading1('5. Backend REST API Reference'),
          makeTable(
            ['Endpoint', 'Method', 'Purpose', 'Parameters / Payload'],
            [
              ['/api/health', 'GET', 'Health check & metadata source status', 'None'],
              ['/api/chat', 'POST', 'Conversational turn & intent routing', '{ message, context, disableExternal, variationOffset }'],
              ['/api/identify-lyrics', 'POST', 'Lyrics normalization & song matching', '{ lyrics, languageHint, disableExternal }'],
              ['/api/songs', 'GET', 'Fetch local song count & entries', 'None'],
              ['/api/songs', 'POST', 'Add song hook to local index', '{ title, artist, album?, year?, language?, lyricSnippet }'],
              ['/api/recommend', 'POST', 'Filtered or natural-language curation', '{ query, language, songType, era, disableExternal }'],
              ['/api/search', 'GET', 'Unified Local + iTunes + MusicBrainz search', '?q=<term>&disableExternal=<bool>'],
              ['/api/quiz/categories', 'GET', 'List available quiz categories & counts', 'None'],
              ['/api/quiz/start', 'GET', 'Generate randomized quiz session', '?category=<name>&count=<5|8>'],
              ['/api/knowledge', 'GET', 'Return structured knowledge base topics', 'None'],
            ]
          ),

          // Section 6
          heading1('6. Project Directory Structure'),
          ...codeBlock([
            '/',
            '├── server.ts                         # Express API server, rate limiter, Vite/dist host',
            '├── server/',
            '│   ├── types.ts                      # Server TypeScript models',
            '│   ├── datasets/                     # songsDatabase.json, quizBank.json, knowledgeBase.json',
            '│   └── services/                     # conversationManager, lyricsMatcher, recommendationEngine,',
            '│                                     # knowledgeEngine, quizEngine, musicExternalApi',
            '└── src/',
            '    ├── App.tsx                       # Root state, localStorage persistence & router',
            '    ├── types.ts                      # Client types & 24 language constants',
            '    ├── utils/audioEngine.ts          # Web Audio API scale, chord & timbre synthesizer',
            '    ├── data/musicKnowledge.ts        # Interactive curriculum data',
            '    └── components/                   # WorkspaceHeader, Sidebar, ChatView, IdentifyLyricsView,',
            '                                      # RecommendationsView, CatalogSearchView, MusicQuizView,',
            '                                      # KnowledgePages, LibraryChapterNav, HistoryAndSettings,',
            '                                      # TrackCard, TuneBeeLogo',
          ]),

          // Section 7
          heading1('7. Honest Technical Limitations'),
          bullet(
            'Because TuneBee uses zero paid AI or commercial lyric-licensing APIs, random non-chorus verse lines can only be matched if present in TuneBee’s expandable local hook index or if iTunes sub-phrase discovery locates the track and LRCLIB contains its plainLyrics. Obscure or brand-new regional tracks absent from LRCLIB can be added manually via "Expand Song Index".',
            'Universal Lyrics Coverage: '
          ),
          bullet(
            'iTunes Search API and MusicBrainz index song titles, artists, and release metadata—they do not perform full-text copyrighted lyrics searches.',
            'Metadata API Scope: '
          ),
          bullet(
            'Chat conversations and settings persist in browser localStorage and can be exported anytime via Settings → Export History (JSON).',
            'Browser Persistence: '
          ),

          // Section 8
          heading1('8. Setup & Running Locally'),
          ...codeBlock([
            '# 1. Install dependencies',
            'npm install',
            '',
            '# 2. Start development server (Express + Vite on port 3000)',
            'npm run dev',
            '',
            '# 3. Type-check and build production bundle',
            'npm run lint',
            'npm run build',
            '',
            '# 4. Start production server',
            'npm start',
          ]),
        ],
      },
    ],
  });

  const buffer = await Packer.toBuffer(doc);
  const rootOut = path.resolve(process.cwd(), 'TuneBee_Documentation.docx');
  const publicOut = path.resolve(process.cwd(), 'public', 'TuneBee_Documentation.docx');
  fs.mkdirSync(path.dirname(publicOut), { recursive: true });
  fs.writeFileSync(rootOut, buffer);
  fs.writeFileSync(publicOut, buffer);
  console.log(`Generated ${rootOut} (${buffer.length} bytes) and ${publicOut}`);
}

generate().catch((err) => {
  console.error('Failed to generate DOCX:', err);
  process.exit(1);
});
