import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CatalogTrack, KnowledgeTopic } from '../types.ts';
import { loadSongsDatabase, transliterateDevanagari } from './lyricsMatcher.ts';
import { searchCombinedMetadata } from './musicExternalApi.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const KNOWLEDGE_PATH = path.resolve(__dirname, '../datasets/knowledgeBase.json');

export function loadKnowledgeBase(): KnowledgeTopic[] {
  const raw = fs.readFileSync(KNOWLEDGE_PATH, 'utf-8');
  return JSON.parse(raw) as KnowledgeTopic[];
}

export interface KnowledgeAnswer {
  found: boolean;
  topicId?: string;
  title: string;
  markdown: string;
  followUpSuggestions: string[];
}

interface SpecificAnswerRule {
  id: string;
  topicId: string;
  title: string;
  test: (q: string) => boolean;
  markdown: string;
  followUps: string[];
}

const SPECIFIC_RULES: SpecificAnswerRule[] = [
  {
    id: 'spec-scale-mode-raga',
    topicId: 'music-theory',
    title: 'Scale vs Mode vs Raga',
    test: (q) =>
      (q.includes('scale') && (q.includes('mode') || q.includes('raga'))) ||
      (q.includes('raag') && q.includes('scale')),
    markdown: `### Scale vs. Mode vs. Raga

- **Scale**: An ordered collection of pitches rising or falling in pitch (for example, C Major: \`C–D–E–F–G–A–B\`). It tells you *which notes* are available.
- **Mode**: A rotation of a parent scale starting from a different home note (tonic). For example, playing the white-key notes of C Major starting on D gives **D Dorian** (\`D–E–F–G–A–B–C\`), shifting the mood without changing the key signature.
- **Raga (Indian Classical)**: Goes far beyond a scale. Along with ascending/descending notes (*Aroha* and *Avaroha*), a Raga defines key resting notes (*Vadi* and *Samvadi*), characteristic melodic phrases (*Pakad*), specific glides (*Meend*), and time/aesthetic associations (*Rasa*).

**Quick Analogy**: A scale is an alphabet, a mode is shifting which letter starts the sentence, and a raga is a complete grammar with idioms and expressive delivery.`,
    followUps: [
      'Compare Raag Yaman and Raag Bhairav',
      'What are Western modes like Dorian and Lydian?',
      'Explain intervals and triads',
    ],
  },
  {
    id: 'spec-yaman-bhairav',
    topicId: 'indian-classical-music',
    title: 'Raag Yaman vs Raag Bhairav',
    test: (q) =>
      (q.includes('yaman') && q.includes('bhairav')) ||
      q.includes('raag yaman') ||
      q.includes('raag bhairav'),
    markdown: `### Raag Yaman vs. Raag Bhairav

- **Raag Yaman** (Kalyan Thaat):
  - **Notes**: Uses *Tivra Madhyam* (sharp \`Ma#\`) with all other notes natural (*Shuddha*).
  - **Time & Mood**: Evening raga (*Pratham Prahar*); feels serene, bright, romantic, and devotional.
  - **Signature Phrase (Pakad)**: \`Ni Re Ga Ma# Pa, Ga Re Sa\`.
  - **Film / Popular Touchstones**: *"Chandan Sa Badan"*, *"Lag Jaa Gale"* (touches of Yaman/Kalyan shades), *"Aap Ki Nazron Ne Samjha"*.

- **Raag Bhairav** (Bhairav Thaat):
  - **Notes**: Uses flat *Re* (\`komal Re\`) and flat *Dha* (\`komal Dha\`), with natural *Ga*, *Ma*, and *Ni*.
  - **Time & Mood**: Early morning (dawn) raga; feels solemn, meditative, and deeply contemplative.
  - **Signature Phrase**: \`Ga Ma dha~ Pa, Ga Ma re~ Sa\` (with gentle *andolan* oscillation on komal Re and komal Dha).

**Key Difference**: Yaman lifts the melody upward with a bright sharp 4th (\`Ma#\`), whereas Bhairav grounds it with solemn flat 2nd and 6th intervals (\`komal Re, komal Dha\`).`,
    followUps: [
      'What are the 10 Hindustani Thaats?',
      'How do Hindustani and Carnatic music differ?',
      'Explain Teental in 16 beats',
    ],
  },
  {
    id: 'spec-tabla-mridangam',
    topicId: 'musical-instruments',
    title: 'Tabla vs Mridangam',
    test: (q) => q.includes('tabla') && q.includes('mridangam'),
    markdown: `### Tabla vs. Mridangam: Structure & Sound

- **Tabla (North Indian / Hindustani)**:
  - **Structure**: A **pair** of upright single-headed drums—the smaller wooden *Dayan* (treble, pitched to the tonic *Sa*) and the larger metal/clay *Bayan* (bass, played with the heel of the palm for pitch bends).
  - **Sound**: Crisp, resonant treble strokes (*Na, Tin, Tun*) paired with deep, modulating bass slides (*Ge, Ghe*).

- **Mridangam (South Indian / Carnatic)**:
  - **Structure**: A **single double-headed barrel drum** carved from hollowed jackfruit wood, played horizontally across the lap.
  - **Sound**: Slightly drier, punchier acoustic projection suited to fast Carnatic *korvais* and rhythmic phrasing, with a treble right head (*Valanthalai*) and a flour-water-weighted bass left head (*Thoppi*).

**Shared Feature**: Both use a dark circular tuning paste (*Syahi* / *Karanai*) on the treble head to turn chaotic drum vibrations into clear, pitched harmonic overtones.`,
    followUps: [
      'How does the black patch (syahi) tune a tabla?',
      'Explain Teental vs Adi Tala',
      'What are the 4 classical instrument families?',
    ],
  },
  {
    id: 'spec-mixing-mastering',
    topicId: 'recording-and-mixing-basics',
    title: 'Mixing vs Mastering',
    test: (q) => q.includes('mixing') && q.includes('mastering'),
    markdown: `### Mixing vs. Mastering

- **Mixing** works across **individual tracks** (vocals, kick, bass, guitars, synths):
  - Balancing relative volumes and stereo panning (left/right width).
  - Using **EQ** so instruments don't clash in the same frequency range.
  - Using **Compression** to keep dynamics steady, plus **Reverb/Delay** for front-to-back space.

- **Mastering** works on the **final stereo mixdown** as a whole:
  - Applying subtle overall EQ and gentle bus compression so the song sounds cohesive across speakers, earbuds, and car stereos.
  - Setting final loudness (around **-14 LUFS** integrated for streaming platforms) and sequencing gaps/fades across an album.

**Why Dynamic Range Matters**: Over-compressing a mix until every moment is equally loud fatigues the ear and flattens drum punch. Preserving contrast lets choruses and drops feel genuinely impactful.`,
    followUps: [
      'How do Threshold, Ratio, Attack, and Release work on a compressor?',
      'Condenser vs Dynamic microphones',
      'What is LUFS loudness normalization?',
    ],
  },
  {
    id: 'spec-circle-of-fifths',
    topicId: 'music-theory',
    title: 'Circle of Fifths',
    test: (q) => q.includes('circle of fifths'),
    markdown: `### The Circle of Fifths Explained Simply

The **Circle of Fifths** arranges all 12 musical keys in a clock-like ring where each clockwise step moves up by a **Perfect 5th** (7 semitones): \`C → G → D → A → E → B...\`.

- **Key Signatures**: Moving clockwise adds one sharp (\`#\`) per step (C has 0, G has 1, D has 2). Moving counter-clockwise moves in fourths and adds one flat (\`b\`) per step (F has 1, Bb has 2).
- **Relative Minors**: Each major key shares its exact notes with the minor key sitting inside it (e.g., **C Major** and **A Minor** both use zero sharps or flats).
- **Songwriting Utility**: Adjacent keys on the circle share 6 out of 7 notes, so chords like \`C, F, G, Am, Dm, Em\` sit clustered right next to each other and naturally sound harmonious together.`,
    followUps: [
      'Explain Major vs Minor triads',
      'What is a chord progression?',
      'Compare scales and modes',
    ],
  },
  {
    id: 'spec-syncopation',
    topicId: 'rhythm-and-tempo',
    title: 'Syncopation',
    test: (q) => q.includes('syncopation') || q.includes('syncopated'),
    markdown: `### What Is Syncopation?

In standard 4/4 time, listeners expect strong accents on beats **1** and **3** (or the backbeat **2** and **4**). **Syncopation** deliberately places accents *between* the main beats (on the "ands" — \`1 & 2 & 3 & 4 &\`) or holds a note across a strong beat.

- **Why It Works**: By briefly delaying or anticipating the expected pulse, syncopation creates forward momentum and groove.
- **Examples**: Funk basslines, jazz swing melodies, reggaeton/dembow patterns, and Indian *tihai* cadences that weave across *matras* before landing squarely back on *Sam* (beat 1).`,
    followUps: [
      'What is Teental vs Adi Tala?',
      'How do time signatures like 3/4 and 6/8 work?',
      'What is a polyrhythm?',
    ],
  },
  {
    id: 'spec-chords-progressions',
    topicId: 'music-theory',
    title: 'Chords & Chord Progressions',
    test: (q) =>
      /\b(chord|chords|triad|triads|chord progression)\b/.test(q) &&
      !q.includes('circle of fifths'),
    markdown: `### Chords & Chord Progressions Explained

- **Chord**: Playing **three or more notes simultaneously** to build harmony behind a melody.
- **Triad**: The most fundamental 3-note chord built from a **Root**, **3rd**, and **5th**:
  - **Major Triad** (Root + Major 3rd + Perfect 5th, e.g. \`C–E–G\`): Sounds bright, resolved, and uplifting.
  - **Minor Triad** (Root + Minor 3rd + Perfect 5th, e.g. \`A–C–E\`): Sounds warm, introspective, or melancholic.
- **Chord Progression**: A sequence of chords moving through tension and release—for example, the famous **I–V–vi–IV** progression (\`C → G → Am → F\`), heard across hundreds of pop, rock, and modern Bollywood ballads.`,
    followUps: [
      'Explain the Circle of Fifths',
      'What is the difference between a scale, a mode, and a raga?',
      'What is syncopation in rhythm?',
    ],
  },
  {
    id: 'spec-bpm-tempo',
    topicId: 'rhythm-and-tempo',
    title: 'Beat, Tempo & BPM',
    test: (q) =>
      /\b(bpm|tempo|time signature|3\/4|4\/4|6\/8|taal|tala|matra)\b/.test(q),
    markdown: `### Beat, Tempo (BPM), and Tala

- **Beat**: The steady, underlying pulse you tap your foot to in a song.
- **Tempo & BPM**: Tempo is the speed of that pulse, measured in **Beats Per Minute (BPM)**.
  - *60–80 BPM*: Slow ballads, ambient, romantic acoustic songs.
  - *90–115 BPM*: Hip-hop, mid-tempo pop, chill groove.
  - *120–135 BPM*: Dance, house, energetic workout pop.
- **Time Signatures vs. Indian Tala**: Western music groups beats into bars like **4/4** (four quarter-note beats per bar) or **3/4** (waltz feel). Indian classical music organizes rhythm into cyclic **Talas**, such as **Teental** (16 *matras* divided \`4+4+4+4\`) or **Adi Tala** (8 *aksharams* in Carnatic music), always returning home to **Sam** (beat 1).`,
    followUps: [
      'What is syncopation?',
      'Compare Tabla and Mridangam',
      'What is a chord progression?',
    ],
  },
  {
    id: 'spec-hindustani-carnatic',
    topicId: 'indian-classical-music',
    title: 'Hindustani vs Carnatic Classical Music',
    test: (q) =>
      (q.includes('hindustani') && q.includes('carnatic')) ||
      q.includes('carnatic') ||
      q.includes('swar') ||
      q.includes('shruti'),
    markdown: `### Hindustani vs. Carnatic Classical Music

Both share roots in ancient *Sangeet* traditions (**Swara**, **Raga**, **Tala**, and **Shruti** microtones), yet evolved distinct styles:

- **Hindustani (North India)**:
  - Strong Persian/Sufi historical exchange alongside temple & court traditions.
  - Emphasizes slow, expansive **Alap** exploration before rhythm enters, extended improvisation (*Khayal*, *Dhrupad*), and instruments like **Sitar, Sarod, Bansuri, Santoor, Tabla**.
- **Carnatic (South India)**:
  - Primarily composition-centric (*Kriti* form by composers like Tyagaraja, Muthuswami Dikshitar, Syama Sastri) with structured **Pallavi, Anupallavi, Charanam** sections.
  - Features crisp rhythmic *korvais*, fast *gamakas* (ornaments), and instruments like **Veena, Violin, Carnatic Flute, Mridangam, Ghatam**.`,
    followUps: [
      'Compare Raag Yaman and Raag Bhairav',
      'Compare Tabla and Mridangam',
      'What is the difference between a scale, a mode, and a raga?',
    ],
  },
  {
    id: 'spec-singing-technique',
    topicId: 'singing-and-vocals',
    title: 'Vocal Technique & Breath Support',
    test: (q) =>
      /\b(singing|sing|vocal|vocals|breath support|vibrato|falsetto|meend|murki|harkat|riwaz|riyaaz)\b/.test(
        q
      ),
    markdown: `### Vocal Technique: Breath Support, Registers & Ornamentation

- **Diaphragmatic Breath Support**: Controlled exhalation regulates steady air pressure beneath the vocal folds—preventing throat strain on sustained notes and high phrases.
- **Vocal Registers**:
  - **Chest Voice**: Rich, resonant lower/middle register used for speech-level power.
  - **Head Voice / Falsetto**: Lighter, higher-register coordination without pushing excess weight up high.
  - **Mixed Voice**: Smoothly blending chest resonance with head freedom across the vocal bridge (*passaggio*).
- **Indian Vocal Ornamentation**: Techniques like **Meend** (smooth continuous pitch glides), **Murki** (quick, delicate turns), and **Gamak** give Hindustani, Carnatic, and Bollywood singing its unmistakable emotional phrasing.`,
    followUps: [
      'Compare Hindustani and Carnatic classical music',
      'How do condenser and dynamic microphones differ for vocals?',
      'What is mixing versus mastering?',
    ],
  },
  {
    id: 'spec-reverb-delay-fx',
    topicId: 'recording-and-mixing-basics',
    title: 'Reverb, Delay, EQ & Compression',
    test: (q) =>
      /\b(reverb|delay|echo|eq|equalizer|compression|compressor|autotune|auto-tune|condenser|dynamic mic|lufs)\b/.test(
        q
      ),
    markdown: `### Core Studio Effects & Tools

- **EQ (Equalization)**: Boosts or cuts specific frequency bands (sub-bass, lows, mids, presence, air) so instruments stop masking each other.
- **Compression**: Automatically reduces loud peaks above a **Threshold** by a **Ratio** (e.g., \`4:1\`), shaped by **Attack** and **Release** speed so vocals stay consistently upfront.
- **Reverb vs. Delay**:
  - **Reverb** simulates thousands of acoustic reflections inside a room, hall, or plate—creating *depth and space*.
  - **Delay** creates distinct rhythmic *echoes* of the signal, often synced to the song's **BPM**.
- **Pitch Correction / Auto-Tune**: Gently nudges off-pitch vocal notes toward the nearest scale pitch (transparent tuning) or creates the crisp quantized robotic effect when set to near-zero retune speed.`,
    followUps: [
      'Explain mixing versus mastering',
      'What is BPM and tempo?',
      'Explain Lo-Fi music production',
    ],
  },
];

export function answerMusicKnowledgeQuestion(
  rawQuery: string,
  options?: {
    lastTopicId?: string;
    variationOffset?: number;
  }
): KnowledgeAnswer {
  const transliterated = transliterateDevanagari(rawQuery).toLowerCase();
  const q = `${rawQuery.toLowerCase()} ${transliterated}`.trim();
  const knowledge = loadKnowledgeBase();
  const offset = options?.variationOffset ?? 0;

  // 1. Check specific detailed rules first
  for (const rule of SPECIFIC_RULES) {
    if (rule.test(q)) {
      return {
        found: true,
        topicId: rule.topicId,
        title: rule.title,
        markdown: rule.markdown,
        followUpSuggestions: rule.followUps,
      };
    }
  }

  // 2. Check if this is a follow-up request on the previous knowledge topic
  const isFollowUp =
    Boolean(options?.lastTopicId) &&
    /\b(more|example|examples|simpler|explain again|elaborate|another|tell me more|detail|what else)\b/i.test(
      q
    );

  if (isFollowUp && options?.lastTopicId) {
    const prevTopic = knowledge.find((t) => t.id === options.lastTopicId);
    if (prevTopic) {
      const examplesList = prevTopic.examples.map((e) => `- ${e}`).join('\n');
      return {
        found: true,
        topicId: prevTopic.id,
        title: `${prevTopic.title} — Deeper Dive & Examples`,
        markdown: `### ${prevTopic.title}: Closer Look\n\n${prevTopic.explanation}\n\n**Concrete Examples:**\n${examplesList}`,
        followUpSuggestions: prevTopic.followUpSuggestions,
      };
    }
  }

  // 3. Score against structured knowledge base topics (ignoring generic conversational/lyric stopwords)
  const KNOWLEDGE_STOPWORDS = new Set([
    'the', 'and', 'for', 'are', 'but', 'not', 'you', 'your', 'all', 'can', 'had', 'her',
    'was', 'one', 'our', 'out', 'day', 'get', 'has', 'him', 'his', 'how', 'man', 'new',
    'now', 'old', 'see', 'two', 'way', 'who', 'boy', 'did', 'its', 'let', 'put', 'say',
    'she', 'too', 'use', 'love', 'call', 'wish', 'need', 'could', 'would', 'should',
    'from', 'have', 'this', 'that', 'with', 'they', 'will', 'what', 'when', 'make',
    'like', 'time', 'just', 'know', 'take', 'into', 'year', 'some', 'them', 'than',
    'then', 'look', 'only', 'come', 'over', 'think', 'also', 'back', 'after', 'work',
    'first', 'well', 'even', 'want', 'because', 'these', 'give', 'most', 'very',
  ]);

  const tokens = q
    .replace(/[^a-z0-9\s/-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !KNOWLEDGE_STOPWORDS.has(w));

  const scored = knowledge
    .map((topic) => {
      let score = 0;
      const titleLower = topic.title.toLowerCase();
      for (const kw of topic.keywords) {
        if (q.includes(kw.toLowerCase())) {
          score += kw.includes(' ') ? 25 : 15;
        }
      }
      for (const tok of tokens) {
        if (titleLower.includes(tok)) score += 10;
        if (topic.summary.toLowerCase().includes(tok)) score += 5;
        if (topic.explanation.toLowerCase().includes(tok)) score += 3;
      }
      return { topic, score };
    })
    .filter((item) => item.score >= 15)
    .sort((a, b) => b.score - a.score);

  if (scored.length > 0) {
    const picked =
      scored.length > 1 && offset > 0
        ? scored[offset % Math.min(2, scored.length)].topic
        : scored[0].topic;
    const examplesMd = picked.examples.map((e) => `- ${e}`).join('\n');
    return {
      found: true,
      topicId: picked.id,
      title: picked.title,
      markdown: `### ${picked.title}\n\n${picked.summary}\n\n${picked.explanation}\n\n**Examples:**\n${examplesMd}`,
      followUpSuggestions: picked.followUpSuggestions,
    };
  }

  return {
    found: false,
    title: 'Music Knowledge Topic',
    markdown: '',
    followUpSuggestions: [
      'What is the difference between a scale, a mode, and a raga?',
      'Explain mixing versus mastering',
      'Compare Indian classical and Western music history',
    ],
  };
}

export async function searchCatalogUnified(
  query: string,
  options?: { disableExternal?: boolean; limit?: number }
): Promise<{
  tracks: CatalogTrack[];
  warnings: string[];
  externalAvailable: boolean;
}> {
  const trimmed = query.trim();
  const limit = options?.limit ?? 6;
  const localSongs = loadSongsDatabase();
  const qLower = trimmed.toLowerCase();

  // 1. Local catalog matches by title, artist, or album
  const localMatches: CatalogTrack[] = localSongs
    .filter(
      (s) =>
        s.title.toLowerCase().includes(qLower) ||
        s.artist.toLowerCase().includes(qLower) ||
        s.album.toLowerCase().includes(qLower)
    )
    .slice(0, limit)
    .map((s) => ({
      id: `local-${s.id}`,
      title: s.title,
      artist: s.artist,
      album: s.album,
      year: s.year,
      genre: s.genres.join(' · '),
      source: 'Local Song Catalog',
      matchReason: `Matched in TuneBee local catalog (${s.language}, ${s.year})`,
    }));

  // 2. Live iTunes Search API + MusicBrainz API lookup
  const external = await searchCombinedMetadata(trimmed, limit, {
    disableExternal: options?.disableExternal,
  });

  // Merge external tracks first (they include album artwork and links), then append unique local matches
  const merged: CatalogTrack[] = [...external.tracks];
  const seen = new Set(
    merged.map(
      (t) =>
        `${t.title.toLowerCase()}::${t.artist
          .split('&')[0]
          .split(',')[0]
          .trim()
          .toLowerCase()}`
    )
  );

  for (const lm of localMatches) {
    const key = `${lm.title.toLowerCase()}::${lm.artist
      .split('&')[0]
      .split(',')[0]
      .trim()
      .toLowerCase()}`;
    if (!seen.has(key)) {
      seen.add(key);
      merged.push(lm);
    }
  }

  return {
    tracks: merged.slice(0, limit + 2),
    warnings: external.warnings,
    externalAvailable: external.externalAvailable,
  };
}
