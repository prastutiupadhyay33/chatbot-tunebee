import { PageId } from '../types';

export const ASSET_IMAGES = {
  history: '/src/assets/images/tunebee_music_history_1796271318822.jpg',
  instruments: '/src/assets/images/tunebee_instruments_acoustic_1796271318545.jpg',
  production: '/src/assets/images/tunebee_music_production_1796271318627.jpg',
  theory: '/src/assets/images/tunebee_music_theory_1796271319098.jpg',
};

export interface SuggestedQuestion {
  id: string;
  label: string;
  question: string;
  language: string;
}

export const SUGGESTED_QUESTIONS: SuggestedQuestion[] = [
  {
    id: 'q1',
    label: 'Music Theory',
    language: 'English',
    question: 'What is the difference between a scale, a mode, and a raga in simple terms?',
  },
  {
    id: 'q2',
    label: 'Hindustani Classical',
    language: 'Hinglish',
    question: 'Raag Yaman aur Raag Bhairav mein kya antar hota hai? Simple examples ke saath samjhao.',
  },
  {
    id: 'q3',
    label: 'Music Production',
    language: 'English',
    question: 'What happens during mixing versus mastering, and why does dynamic range matter?',
  },
  {
    id: 'q4',
    label: 'Hindi Music',
    language: 'Hindi',
    question: 'तबला और मृदंगम की बनावट और आवाज़ में मुख्य अंतर क्या है?',
  },
  {
    id: 'q5',
    label: 'Music History',
    language: 'English',
    question: 'How did blues and West African rhythmic traditions shape modern jazz and rock?',
  },
  {
    id: 'q6',
    label: 'Audio Tech',
    language: 'English',
    question: 'Why do lossless formats like FLAC preserve more detail than MP3 or AAC?',
  },
];

export interface ExploreTopicCard {
  id: string;
  title: string;
  pageId: PageId;
  summary: string;
  highlights: string[];
  askPrompt: string;
}

export const EXPLORE_TOPICS: ExploreTopicCard[] = [
  {
    id: 'exp-history',
    title: 'Music History',
    pageId: 'history',
    summary:
      'Trace the evolution of Indian classical, folk, and film traditions alongside Western Baroque, Classical, Jazz, and modern eras.',
    highlights: ['Natya Shastra & Samaveda', 'Baroque to Romantic', '20th-Century Jazz & Recording'],
    askPrompt: 'Give me an overview of how Indian classical music split into Hindustani and Carnatic traditions.',
  },
  {
    id: 'exp-theory',
    title: 'Music Theory',
    pageId: 'theory',
    summary:
      'Understand melody, harmony, intervals, chords, time signatures, Western modes, and Hindustani Thaats with live audio.',
    highlights: ['Major, Minor & Dorian Modes', '10 Hindustani Thaats', 'Triads, 7ths & Polyrhythm'],
    askPrompt: 'Explain how circle of fifths helps musicians understand key signatures and chord progressions.',
  },
  {
    id: 'exp-instruments',
    title: 'Instruments & Acoustics',
    pageId: 'instruments',
    summary:
      'Explore how vibrating strings, air columns, membranes, and electronic oscillators produce distinct harmonic timbres.',
    highlights: ['Chordophones (Sitar, Violin)', 'Aerophones (Bansuri, Saxophone)', 'Harmonic Overtones'],
    askPrompt: 'Why does a sitar sound so resonant compared to an acoustic guitar? Explain sympathetic strings and jawari.',
  },
  {
    id: 'exp-artists',
    title: 'Artists & Musicians',
    pageId: 'artists',
    summary:
      'Study influential singers, composers, instrumentalists, and innovators across Indian and international music.',
    highlights: ['Pt. Ravi Shankar & M.S. Subbulakshmi', 'Miles Davis & J.S. Bach', 'A.R. Rahman & Lata Mangeshkar'],
    askPrompt: 'What made R.D. Burman’s orchestration and studio experimentation groundbreaking in Hindi film music?',
  },
  {
    id: 'exp-genres',
    title: 'Genres & Traditions',
    pageId: 'genres',
    summary:
      'Compare rhythmic grooves, harmonic languages, and cultural roots across Classical, Jazz, Rock, Pop, Hip-Hop, and Folk.',
    highlights: ['Hindustani & Carnatic', 'Jazz, Blues & Funk', 'Hip-Hop, Rock & Folk'],
    askPrompt: 'How did the 12-bar blues chord progression influence early rock and roll and rhythm & blues?',
  },
  {
    id: 'exp-production',
    title: 'Music Production',
    pageId: 'production',
    summary:
      'Follow the studio workflow from microphone placement and DAW tracking to EQ, compression, mixing, and mastering.',
    highlights: ['Condenser vs Dynamic Mics', 'EQ, Compression & Reverb', 'LUFS & Mastering Chain'],
    askPrompt: 'Explain how a compressor works using threshold, ratio, attack, and release in beginner-friendly terms.',
  },
  {
    id: 'exp-songs',
    title: 'Songs & Albums',
    pageId: 'songs',
    summary:
      'Discover songwriting craft, arrangement breakthroughs, and historical context behind landmark recordings.',
    highlights: ['Songwriting & Form', 'Concept Albums', 'Landmark Soundtracks'],
    askPrompt: 'What recording techniques made The Beatles’ Abbey Road sound so warm and cohesive?',
  },
  {
    id: 'exp-tech',
    title: 'Music Technology',
    pageId: 'technology',
    summary:
      'Learn how sound becomes digital data—Nyquist sampling, psychoacoustic codecs, spatial audio, and AI stem separation.',
    highlights: ['44.1 kHz / 24-bit PCM', 'Lossy vs Lossless Codecs', 'AI Source Separation & DSP'],
    askPrompt: 'Explain the Nyquist-Shannon sampling theorem and why 44.1 kHz became the CD audio standard.',
  },
];

export interface HistoryMilestone {
  id: string;
  era: string;
  period: string;
  tradition: 'Indian' | 'International';
  title: string;
  summary: string;
  keyFigures: string;
  askPrompt: string;
}

export const HISTORY_MILESTONES: HistoryMilestone[] = [
  {
    id: 'hist-samaveda',
    era: 'Ancient Foundations',
    period: 'c. 1200 BCE – 200 CE',
    tradition: 'Indian',
    title: 'Samaveda Chants & Bharata’s Natya Shastra',
    summary:
      'Early Indian musical theory evolved from Vedic chanting traditions into systematic treatises. Bharata Muni’s Natya Shastra codified 22 microtonal shrutis, gramas, and the Rasa aesthetic framework.',
    keyFigures: 'Bharata Muni, Dattila',
    askPrompt: 'Explain the concept of 22 Shrutis in Bharata Muni’s Natya Shastra and how it relates to Indian classical music.',
  },
  {
    id: 'hist-medieval-india',
    era: 'Classical Synthesis',
    period: '12th – 16th Century',
    tradition: 'Indian',
    title: 'Sangita Ratnakara & Divergence of North and South',
    summary:
      'Sarngadeva’s Sangita Ratnakara served as a bridge before Hindustani (North Indian) and Carnatic (South Indian) styles crystallized into distinct systems with different ornamentation and repertoire.',
    keyFigures: 'Sarngadeva, Amir Khusrau, Purandara Dasa, Tansen',
    askPrompt: 'How did Purandara Dasa shape Carnatic music pedagogy and Amir Khusrau influence Hindustani music?',
  },
  {
    id: 'hist-baroque',
    era: 'Baroque & Polyphony',
    period: '1600 – 1750',
    tradition: 'International',
    title: 'Counterpoint, Equal Temperament & Orchestral Forms',
    summary:
      'Western music embraced tonal harmony, basso continuo, and intricate polyphony. Keyboard tuning systems evolved toward well-tempered and equal-tempered scales, enabling modulation across all keys.',
    keyFigures: 'Johann Sebastian Bach, Antonio Vivaldi, George Frideric Handel',
    askPrompt: 'What is counterpoint in Baroque music, and why is J.S. Bach’s Well-Tempered Clavier so important?',
  },
  {
    id: 'hist-trinity-classical',
    era: 'Classical & Romantic',
    period: '1750 – 1900',
    tradition: 'International',
    title: 'Sonata Form, Symphonic Expansion & Expressive Harmony',
    summary:
      'The Classical era championed structural clarity and the modern symphony orchestra; the Romantic era expanded chromatic harmony, dynamic range, and national folk idioms.',
    keyFigures: 'W.A. Mozart, Ludwig van Beethoven, Clara Schumann, Frédéric Chopin',
    askPrompt: 'How did Beethoven bridge the Classical era and the Romantic era in his symphonies and piano sonatas?',
  },
  {
    id: 'hist-carnatic-trinity',
    era: 'Golden Era of Kriti & Khayal',
    period: '18th – 19th Century',
    tradition: 'Indian',
    title: 'The Carnatic Trinity & Rise of Hindustani Khayal',
    summary:
      'In South India, Tyagaraja, Muthuswami Dikshitar, and Syama Sastri composed thousands of Kritis that anchor Carnatic concerts today. In the North, Khayal and Thumri flourished across royal courts and Gharanas.',
    keyFigures: 'Tyagaraja, Muthuswami Dikshitar, Syama Sastri, Sadarang',
    askPrompt: 'What is the difference between Dhrupad and Khayal singing styles in Hindustani classical music?',
  },
  {
    id: 'hist-20th-recorded',
    era: 'Recorded & Global Era',
    period: '1900 – Present',
    tradition: 'International',
    title: 'Jazz Improvisation, Magnetic Tape & Digital Audio',
    summary:
      'The invention of acoustic and electrical recording transformed music from a purely live art into a global medium—giving rise to Jazz, Blues, Rock, Hip-Hop, Electronic synthesis, and digital DAWs.',
    keyFigures: 'Louis Armstrong, Duke Ellington, Miles Davis, Les Paul, Kraftwerk',
    askPrompt: 'How did multitrack magnetic tape recording invented by Les Paul change modern music production?',
  },
  {
    id: 'hist-indian-modern',
    era: 'Modern & Film Era',
    period: '1930 – Present',
    tradition: 'Indian',
    title: 'Pt. Bhatkhande’s Thaat System, Film Orchestras & Global Fusion',
    summary:
      'Vishnu Narayan Bhatkhande standardized Hindustani music notation and the 10-Thaat system. Meanwhile, Indian cinema blended ragas, folk rhythms, and Western orchestral/electronic arrangements for mass audiences.',
    keyFigures: 'V.N. Bhatkhande, Pt. Ravi Shankar, S.D. Burman, Ilaiyaraaja, A.R. Rahman',
    askPrompt: 'How did Vishnu Narayan Bhatkhande organize Hindustani ragas into the 10 Thaat system?',
  },
];

export interface ArtistProfile {
  id: string;
  name: string;
  tradition: 'Indian' | 'International';
  role: string;
  era: string;
  signatureContribution: string;
  notableWorks: string;
  askPrompt: string;
}

export const ARTISTS_DIRECTORY: ArtistProfile[] = [
  {
    id: 'art-ravi-shankar',
    name: 'Pt. Ravi Shankar',
    tradition: 'Indian',
    role: 'Sitar Maestro & Composer',
    era: '1920 – 2012',
    signatureContribution:
      'Brought Hindustani classical music and the sitar to global concert halls, collaborating with Yehudi Menuhin and inspiring cross-cultural modal composition.',
    notableWorks: 'Three Ragas, West Meets East, Pather Panchali Score',
    askPrompt: 'How did Pandit Ravi Shankar introduce Indian classical music to international audiences and influence Western musicians?',
  },
  {
    id: 'art-ms-subbulakshmi',
    name: 'M.S. Subbulakshmi',
    tradition: 'Indian',
    role: 'Carnatic Vocalist',
    era: '1916 – 2004',
    signatureContribution:
      'Renowned for extraordinary breath control, clarity of diction, and bhakti expression; became the first musician awarded the Bharat Ratna.',
    notableWorks: 'Venkatesa Suprabhatam, Kurai Ondrum Illai, UN Concert (1966)',
    askPrompt: 'Tell me about M.S. Subbulakshmi’s musical legacy and her role in Carnatic vocal tradition.',
  },
  {
    id: 'art-lata',
    name: 'Lata Mangeshkar',
    tradition: 'Indian',
    role: 'Playback Singer',
    era: '1929 – 2022',
    signatureContribution:
      'Defined Indian playback singing for over seven decades with crystalline pitch accuracy, classical ornamentation (murki, khatka), and emotional nuance across dozens of languages.',
    notableWorks: 'Aayega Aanewala, Lag Jaa Gale, Aye Mere Watan Ke Logon',
    askPrompt: 'What vocal techniques made Lata Mangeshkar’s voice so distinctive in Indian film music?',
  },
  {
    id: 'art-ar-rahman',
    name: 'A.R. Rahman',
    tradition: 'Indian',
    role: 'Composer, Producer & Multi-Instrumentalist',
    era: '1967 – Present',
    signatureContribution:
      'Revolutionized Indian film sound design in the 1990s using digital synthesis, layered acoustic percussion, Carnatic/Hindustani melodies, and spatial studio mixing.',
    notableWorks: 'Roja, Bombay, Dil Se.., Slumdog Millionaire',
    askPrompt: 'How did A.R. Rahman’s Panchathan Record Inn studio approach change Indian music production in the 1990s?',
  },
  {
    id: 'art-zakir',
    name: 'Ustad Zakir Hussain',
    tradition: 'Indian',
    role: 'Tabla Virtuoso & Composer',
    era: '1951 – 2024',
    signatureContribution:
      'Elevated the tabla from accompaniment to solo concert prominence and bridged Indian tala systems with jazz and world percussion in ensembles like Shakti.',
    notableWorks: 'Shakti, Planet Drum, Making Music',
    askPrompt: 'What made Ustad Zakir Hussain’s tabla playing and rhythmic phrasing revolutionary?',
  },
  {
    id: 'art-bach',
    name: 'Johann Sebastian Bach',
    tradition: 'International',
    role: 'Baroque Composer & Organist',
    era: '1685 – 1750',
    signatureContribution:
      'Master of fugue, counterpoint, and harmonic architecture whose works form the foundation of Western music theory pedagogy.',
    notableWorks: 'Brandenburg Concertos, The Well-Tempered Clavier, Cello Suites',
    askPrompt: 'How does a Bach fugue work musically? Explain subject, answer, and counterpoint simply.',
  },
  {
    id: 'art-miles',
    name: 'Miles Davis',
    tradition: 'International',
    role: 'Jazz Trumpeter & Bandleader',
    era: '1926 – 1991',
    signatureContribution:
      'Continuously reinvented jazz across multiple eras—from Bebop and Cool Jazz to Modal Jazz and Electric Jazz Fusion.',
    notableWorks: 'Birth of the Cool, Kind of Blue, Bitches Brew',
    askPrompt: 'Why is Miles Davis’s Kind of Blue considered the landmark album of Modal Jazz?',
  },
  {
    id: 'art-aretha',
    name: 'Aretha Franklin',
    tradition: 'International',
    role: 'Soul Vocalist & Pianist',
    era: '1942 – 2018',
    signatureContribution:
      'Fused gospel phrasing, blues grit, and orchestral soul arrangements into one of the most influential vocal styles in modern popular music.',
    notableWorks: 'Respect, I Never Loved a Man the Way I Love You, (You Make Me Feel Like) A Natural Woman',
    askPrompt: 'How did gospel music training shape Aretha Franklin’s vocal phrasing and piano accompaniment?',
  },
  {
    id: 'art-dilla',
    name: 'J Dilla',
    tradition: 'International',
    role: 'Hip-Hop Producer & Beatmaker',
    era: '1974 – 2006',
    signatureContribution:
      'Pioneered unquantized "drunk" micro-timing on the Akai MPC, reshaping rhythmic feel in hip-hop, neo-soul, and contemporary jazz.',
    notableWorks: 'Donuts, Welcome 2 Detroit, Fantastic Vol. 2 (with Slum Village)',
    askPrompt: 'What is "Dilla time" or unquantized swing in hip-hop beatmaking, and why do live drummers study it?',
  },
];

export interface InstrumentFamily {
  id: string;
  hornbostelName: string;
  indianClassName: string;
  title: string;
  physicsPrinciple: string;
  timbre: 'plucked' | 'sine' | 'reed' | 'triangle';
  demoFreqs: number[];
  examples: Array<{
    name: string;
    origin: string;
    soundMechanism: string;
  }>;
  askPrompt: string;
}

export const INSTRUMENT_FAMILIES: InstrumentFamily[] = [
  {
    id: 'inst-strings',
    hornbostelName: 'Chordophones',
    indianClassName: 'Tat Vadya',
    title: 'Stringed Instruments',
    physicsPrinciple:
      'Stretched strings vibrate transversely when plucked, bowed, or struck. Pitch rises with higher tension and shorter vibrating length, while a hollow body (soundboard or gourd) amplifies the overtones.',
    timbre: 'plucked',
    demoFreqs: [261.63, 329.63, 392.0, 523.25],
    examples: [
      {
        name: 'Sitar',
        origin: 'India',
        soundMechanism: 'Plucked main strings over curved frets plus 11–13 sympathetic strings (tarab) that resonate freely via a curved jawari bridge.',
      },
      {
        name: 'Violin',
        origin: 'Italy / Global',
        soundMechanism: 'Rosin-coated horsehair bow causes stick-slip vibration on four strings tuned in fifths, projected through spruce and maple.',
      },
      {
        name: 'Acoustic Guitar',
        origin: 'Spain / Global',
        soundMechanism: 'Plucked steel or nylon strings transfer energy via the saddle into a braced wooden soundboard.',
      },
      {
        name: 'Santoor',
        origin: 'Kashmir / Persia',
        soundMechanism: 'Trapezoidal box zither with dozens of stretched metal strings struck delicately by light wooden mallets (mezrab).',
      },
    ],
    askPrompt: 'Explain the acoustic physics of how a bowed violin string produces continuous sustain compared to a plucked guitar string.',
  },
  {
    id: 'inst-wind',
    hornbostelName: 'Aerophones',
    indianClassName: 'Sushira Vadya',
    title: 'Wind Instruments',
    physicsPrinciple:
      'A vibrating air column inside a tube creates standing pressure waves. Opening tone holes effectively shortens the tube to raise pitch, while reed or lip buzz shapes the harmonic spectrum.',
    timbre: 'reed',
    demoFreqs: [293.66, 349.23, 440.0, 587.33],
    examples: [
      {
        name: 'Bansuri',
        origin: 'India',
        soundMechanism: 'Side-blown bamboo flute with no mechanical keys; microtonal glides (meend) are produced by half-covering fingerholes.',
      },
      {
        name: 'Shehnai',
        origin: 'India',
        soundMechanism: 'Double-reed conical bore instrument requiring circular breathing for continuous melodic phrasing.',
      },
      {
        name: 'Saxophone',
        origin: 'Belgium (Adolphe Sax)',
        soundMechanism: 'Single-reed cane mouthpiece paired with a conical brass body, blending woodwind agility with brass projection.',
      },
      {
        name: 'Trumpet',
        origin: 'Global',
        soundMechanism: 'Player’s vibrating lips excite harmonics inside cylindrical-conical brass tubing; three piston valves lengthen the air path.',
      },
    ],
    askPrompt: 'How do brass instruments play a full scale using only three valves? Explain the harmonic series.',
  },
  {
    id: 'inst-membranes',
    hornbostelName: 'Membranophones',
    indianClassName: 'Avanaddha Vadya',
    title: 'Membrane Percussion',
    physicsPrinciple:
      'A tensioned skin or synthetic membrane vibrates in complex two-dimensional modes. Circular symmetry creates inharmonic overtones unless weighted or tuned carefully (like the black syahi paste on a tabla).',
    timbre: 'triangle',
    demoFreqs: [146.83, 196.0, 220.0, 293.66],
    examples: [
      {
        name: 'Tabla',
        origin: 'North India',
        soundMechanism: 'Treble dayan and bass bayan; the central syahi iron-paste loading turns drumhead vibrations into clear, pitch-centered harmonic tones.',
      },
      {
        name: 'Mridangam',
        origin: 'South India',
        soundMechanism: 'Double-headed barrel drum carved from jackfruit wood with distinct treble and bass membranes tuned for Carnatic rhythm.',
      },
      {
        name: 'Timpani',
        origin: 'Europe',
        soundMechanism: 'Copper bowl kettle drum with a foot pedal that changes head tension dynamically to play definite orchestral pitches.',
      },
      {
        name: 'Djembe',
        origin: 'West Africa',
        soundMechanism: 'Goblet-shaped carved hardwood shell producing crisp slap, open tone, and deep bass from hand placement.',
      },
    ],
    askPrompt: 'How does the black circular patch (syahi) on a tabla or mridangam give it a pitched harmonic ring?',
  },
  {
    id: 'inst-idiophones',
    hornbostelName: 'Idiophones',
    indianClassName: 'Ghana Vadya',
    title: 'Solid Resonators',
    physicsPrinciple:
      'The entire solid body of the instrument vibrates without needing stretched strings or drumheads. Material stiffness, alloy composition, and mounting points govern sustain.',
    timbre: 'sine',
    demoFreqs: [523.25, 659.25, 783.99, 1046.5],
    examples: [
      {
        name: 'Ghatam',
        origin: 'South India',
        soundMechanism: 'Fired clay pot reinforced with brass filings; played with palms and fingers while pressing the mouth against the belly for bass pitch bends.',
      },
      {
        name: 'Marimba & Vibraphone',
        origin: 'Mesoamerica / Africa / US',
        soundMechanism: 'Tuned rosewood or aluminum bars suspended over vertical resonator tubes tuned to each bar’s fundamental frequency.',
      },
      {
        name: 'Manjira / Cymbals',
        origin: 'India / Global',
        soundMechanism: 'Bronze alloy discs producing shimmering high-frequency metallic partials for rhythmic punctuation.',
      },
    ],
    askPrompt: 'Why is the clay Ghatam considered an idiophone rather than a drum, and how do players change its bass pitch?',
  },
];

export interface ScaleDefinition {
  id: string;
  name: string;
  tradition: 'Western' | 'Hindustani';
  intervals: number[]; // Semitones from root (C4 = MIDI 60)
  labels: string[];
  character: string;
  usage: string;
}

export const THEORY_SCALES: ScaleDefinition[] = [
  {
    id: 'scale-major',
    name: 'Major Scale (Ionian) / Bilawal Thaat',
    tradition: 'Western',
    intervals: [0, 2, 4, 5, 7, 9, 11, 12],
    labels: ['C (Sa)', 'D (Re)', 'E (Ga)', 'F (Ma)', 'G (Pa)', 'A (Dha)', 'B (Ni)', 'C5 (Sa)'],
    character: 'Bright, stable, resolved (W–W–H–W–W–W–H)',
    usage: 'Foundation of Western diatonic harmony and Hindustani Bilawal Thaat.',
  },
  {
    id: 'scale-minor',
    name: 'Natural Minor (Aeolian) / Asavari Thaat',
    tradition: 'Western',
    intervals: [0, 2, 3, 5, 7, 8, 10, 12],
    labels: ['C (Sa)', 'D (Re)', 'Eb (ga)', 'F (Ma)', 'G (Pa)', 'Ab (dha)', 'Bb (ni)', 'C5 (Sa)'],
    character: 'Reflective, lyrical, melancholic (flatted 3rd, 6th, and 7th)',
    usage: 'Widely used across classical, rock, film ballads, and Asavari-family ragas.',
  },
  {
    id: 'scale-dorian',
    name: 'Dorian Mode / Kafi Thaat',
    tradition: 'Western',
    intervals: [0, 2, 3, 5, 7, 9, 10, 12],
    labels: ['C (Sa)', 'D (Re)', 'Eb (ga)', 'F (Ma)', 'G (Pa)', 'A (Dha)', 'Bb (ni)', 'C5 (Sa)'],
    character: 'Minor feel with a raised natural 6th—balanced and groovy',
    usage: 'Signature sound of modal jazz (So What), folk ballads, and Hindustani Kafi Thaat.',
  },
  {
    id: 'scale-kalyan',
    name: 'Kalyan Thaat (Lydian Mode)',
    tradition: 'Hindustani',
    intervals: [0, 2, 4, 6, 7, 9, 11, 12],
    labels: ['Sa', 'Re', 'Ga', 'Ma# (Tivra)', 'Pa', 'Dha', 'Ni', 'Sa’'],
    character: 'Radiant, expansive, elevated—defined by Tivra Madhyam (sharp 4th)',
    usage: 'Parent scale of Raag Yaman, Bhupali-Kalyan nuances, and cinematic wonder themes.',
  },
  {
    id: 'scale-bhairav',
    name: 'Bhairav Thaat (Double Harmonic)',
    tradition: 'Hindustani',
    intervals: [0, 1, 4, 5, 7, 8, 11, 12],
    labels: ['Sa', 're (Komal)', 'Ga', 'Ma', 'Pa', 'dha (Komal)', 'Ni', 'Sa’'],
    character: 'Solemn, dawn-like, contemplative with symmetrical komal Re and komal Dha',
    usage: 'Parent scale of early-morning Raag Bhairav and Middle Eastern Maqam Hijaz Kar.',
  },
  {
    id: 'scale-pentatonic',
    name: 'Major Pentatonic (Raag Bhupali / Mohanam)',
    tradition: 'Hindustani',
    intervals: [0, 2, 4, 7, 9, 12],
    labels: ['Sa (C)', 'Re (D)', 'Ga (E)', 'Pa (G)', 'Dha (A)', 'Sa’ (C5)'],
    character: 'Open, consonant, zero half-step tension',
    usage: 'Universal five-note scale appearing in Raag Bhupali, Carnatic Mohanam, folk, and blues.',
  },
];

export interface ChordInfo {
  id: string;
  name: string;
  formula: string;
  intervals: number[];
  notes: string;
  quality: string;
}

export const THEORY_CHORDS: ChordInfo[] = [
  {
    id: 'ch-maj',
    name: 'C Major Triad',
    formula: '1 – 3 – 5',
    intervals: [0, 4, 7],
    notes: 'C – E – G',
    quality: 'Stable, open, bright consonance',
  },
  {
    id: 'ch-min',
    name: 'C Minor Triad',
    formula: '1 – b3 – 5',
    intervals: [0, 3, 7],
    notes: 'C – Eb – G',
    quality: 'Inward, warm, tender tension',
  },
  {
    id: 'ch-maj7',
    name: 'C Major 7th',
    formula: '1 – 3 – 5 – 7',
    intervals: [0, 4, 7, 11],
    notes: 'C – E – G – B',
    quality: 'Lush, jazz-inflected warmth',
  },
  {
    id: 'ch-dom7',
    name: 'C Dominant 7th',
    formula: '1 – 3 – 5 – b7',
    intervals: [0, 4, 7, 10],
    notes: 'C – E – G – Bb',
    quality: 'Bluesy tritone pull wanting resolution',
  },
  {
    id: 'ch-sus4',
    name: 'C Suspended 4th',
    formula: '1 – 4 – 5',
    intervals: [0, 5, 7],
    notes: 'C – F – G',
    quality: 'Neutral anticipation—neither major nor minor',
  },
];

export interface GenreItem {
  id: string;
  name: string;
  origin: string;
  rhythmFeel: string;
  harmonicCharacter: string;
  coreInstruments: string;
  description: string;
  askPrompt: string;
}

export const GENRES_LIST: GenreItem[] = [
  {
    id: 'gen-classical-west',
    name: 'Western Classical',
    origin: 'Europe (Medieval to Contemporary)',
    rhythmFeel: 'Written meter (3/4, 4/4, 6/8) with expressive rubato',
    harmonicCharacter: 'Functional tonal counterpoint, sonata architecture, chromatic modulation',
    coreInstruments: 'Strings, woodwinds, brass, piano, pipe organ, timpani',
    description:
      'Spanning liturgical polyphony to modern orchestral works, Western classical music emphasizes large-scale formal development and notated ensemble interplay.',
    askPrompt: 'What is sonata-allegro form in classical music, and how do exposition, development, and recapitulation work?',
  },
  {
    id: 'gen-hindustani-carnatic',
    name: 'Hindustani & Carnatic Classical',
    origin: 'Indian Subcontinent',
    rhythmFeel: 'Cyclic Talas (Teental 16-beat, Adi Tala 8-beat, Jhaptal 10-beat)',
    harmonicCharacter: 'Melodic modality built over a continuous drone (Sa–Pa) rather than chord changes',
    coreInstruments: 'Voice, sitar, sarod, tabla, bansuri, violin, veena, mridangam',
    description:
      'Improvisation-driven art music governed by Raga (melodic framework and microtonal ornaments) and Tala (cyclic rhythmic structures).',
    askPrompt: 'Compare Teental (16 beats) and Adi Tala (8 beats) and explain what "Sam" means in Indian classical rhythm.',
  },
  {
    id: 'gen-jazz',
    name: 'Jazz',
    origin: 'New Orleans, USA (Early 20th Century)',
    rhythmFeel: 'Swung eighth notes, syncopation, walking bass, ride-cymbal drive',
    harmonicCharacter: 'Extended 7th, 9th, 11th, 13th chords, ii–V–I cadences, modal vamps',
    coreInstruments: 'Trumpet, saxophone, upright bass, piano, drum kit',
    description:
      'Born from African American blues, ragtime, and brass band traditions, jazz places real-time group improvisation at the center of performance.',
    askPrompt: 'Why is the ii–V–I chord progression so central to jazz harmony?',
  },
  {
    id: 'gen-rock',
    name: 'Rock',
    origin: 'USA & UK (1950s onward)',
    rhythmFeel: 'Strong backbeat on beats 2 and 4 in driving 4/4',
    harmonicCharacter: 'Pentatonic/blues riffs, power chords (root + fifth), modal progressions',
    coreInstruments: 'Electric guitar, bass guitar, drum kit, vocals, keyboards',
    description:
      'Evolving out of rhythm & blues and country, rock centers on amplified guitar timbre, backbeat energy, and subgenres from progressive to indie.',
    askPrompt: 'What is a power chord in rock guitar, and why does it sound clean even with heavy distortion?',
  },
  {
    id: 'gen-pop',
    name: 'Pop',
    origin: 'Global Commercial Music (Mid-20th Century onward)',
    rhythmFeel: 'Danceable, hook-focused grooves with crisp Verse–Chorus symmetry',
    harmonicCharacter: 'Memorable diatonic progressions (I–V–vi–IV), vocal-forward arrangement',
    coreInstruments: 'Vocals, synthesizers, drum machines, guitars, studio production layers',
    description:
      'Pop prioritizes concise song structure, immediate melodic hooks, and contemporary studio production polish.',
    askPrompt: 'Why is the I–V–vi–IV chord progression used in so many memorable pop songs?',
  },
  {
    id: 'gen-hiphop',
    name: 'Hip-Hop',
    origin: 'The Bronx, New York (1970s)',
    rhythmFeel: 'Breakbeats, boom-bap pocket, trap hi-hat subdivisions, rhythmic vocal flow',
    harmonicCharacter: 'Sampled loops, bassline weight (808s), minimal atmospheric chords',
    coreInstruments: 'Turntables, samplers (MPC), drum machines, synthesizers, microphone',
    description:
      'Built on DJing, MCing, sampling, and beatmaking, hip-hop treats rhythm, cadence, and sonic collage as primary compositional tools.',
    askPrompt: 'How did the Roland TR-808 and Akai MPC shape the sound of hip-hop music?',
  },
  {
    id: 'gen-folk',
    name: 'Folk & Regional Traditions',
    origin: 'Global Oral & Community Traditions',
    rhythmFeel: 'Dance-driven or storytelling meters (6/8 jigs, Dadra, Kaharwa, waltzes)',
    harmonicCharacter: 'Modal melodies, open tunings, call-and-response refrains',
    coreInstruments: 'Acoustic guitar, fiddle, dholak, ektara, harmonium, banjo, accordion',
    description:
      'Passed across generations by communities—from Baul and Rajasthani Manganiyar traditions in India to Appalachian and Celtic folk.',
    askPrompt: 'Tell me about the musical traditions of Baul folk musicians in Bengal and Rajasthani folk instruments like the Kamaycha.',
  },
];

export interface ProductionStage {
  id: string;
  stepNumber: string;
  title: string;
  purpose: string;
  keyTools: string[];
  concepts: Array<{ name: string; detail: string }>;
  askPrompt: string;
}

export const PRODUCTION_STAGES: ProductionStage[] = [
  {
    id: 'prod-pre',
    stepNumber: '01',
    title: 'Arrangement & Pre-Production',
    purpose: 'Establish tempo, key, song structure, and instrumentation before pressing record.',
    keyTools: ['Metronome / Click Track', 'DAW Sketching', 'Chord Charts'],
    concepts: [
      {
        name: 'Frequency Allocation',
        detail: 'Arranging parts in complementary octaves prevents instruments from masking one another later.',
      },
      {
        name: 'Tempo & Groove Map',
        detail: 'Choosing whether the track locks to a grid or breathes organically with live tempo variations.',
      },
    ],
    askPrompt: 'How does smart arrangement in pre-production solve most mixing problems before recording even starts?',
  },
  {
    id: 'prod-tracking',
    stepNumber: '02',
    title: 'Recording & Tracking',
    purpose: 'Capture clean acoustic and electronic performances with optimal microphone choice and gain staging.',
    keyTools: ['Condenser, Dynamic & Ribbon Mics', 'Audio Interface / Preamps', 'MIDI Controllers'],
    concepts: [
      {
        name: 'Gain Staging',
        detail: 'Setting preamp levels so peaks average around -12 dBFS to -6 dBFS, avoiding digital clipping while preserving signal-to-noise ratio.',
      },
      {
        name: 'Polar Patterns',
        detail: 'Cardioid rejects rear room noise; figure-8 captures front/back; omnidirectional yields natural room ambience.',
      },
    ],
    askPrompt: 'When should a recording engineer choose a dynamic microphone versus a large-diaphragm condenser microphone?',
  },
  {
    id: 'prod-editing',
    stepNumber: '03',
    title: 'Editing & Comping',
    purpose: 'Assemble the strongest performance takes, clean up breaths/noise, and align phase relationships.',
    keyTools: ['Take Comping', 'Crossfades', 'Phase Alignment'],
    concepts: [
      {
        name: 'Phase Coherence',
        detail: 'When recording drums or acoustic guitars with multiple mics, aligning waveforms prevents thin, hollow cancellation.',
      },
      {
        name: 'Vocal Comping',
        detail: 'Blending the most expressive phrases across multiple takes into one seamless lead performance.',
      },
    ],
    askPrompt: 'What is phase cancellation in multi-mic recording, and how do engineers check and fix it?',
  },
  {
    id: 'prod-mixing',
    stepNumber: '04',
    title: 'Mixing',
    purpose: 'Balance volume, stereo width, tonal clarity, dynamics, and spatial depth across every track.',
    keyTools: ['Parametric EQ', 'Compressors', 'Reverb & Delay', 'Panning & Automation'],
    concepts: [
      {
        name: 'Subtractive & Additive EQ',
        detail: 'Carving out muddy low-mid frequencies (200–400 Hz) so vocals, bass, and guitars sit clearly together.',
      },
      {
        name: 'Compression & Sidechaining',
        detail: 'Controlling dynamic peaks with threshold, ratio, attack, and release to keep performances consistent and punchy.',
      },
    ],
    askPrompt: 'Explain how to use EQ, panning, and reverb together to create front-to-back depth in a mix.',
  },
  {
    id: 'prod-mastering',
    stepNumber: '05',
    title: 'Mastering',
    purpose: 'Polish overall tonal balance, loudness compliance, and sequencing across an album for all playback systems.',
    keyTools: ['Linear-Phase EQ', 'Bus Compressor', 'True-Peak Limiter', 'LUFS Metering'],
    concepts: [
      {
        name: 'LUFS Loudness Targets',
        detail: 'Streaming platforms normalize playback around -14 LUFS integrated; mastering balances impact without squashing transients.',
      },
      {
        name: 'Translation Check',
        detail: 'Verifying that a master sounds balanced on studio monitors, earbuds, car speakers, and mono phones.',
      },
    ],
    askPrompt: 'What is LUFS loudness normalization on streaming platforms, and why did the "loudness war" change because of it?',
  },
];

export interface SongAlbumEntry {
  id: string;
  title: string;
  artist: string;
  year: string;
  tradition: 'Indian' | 'International';
  format: 'Album' | 'Song / Composition';
  musicalFact: string;
  askPrompt: string;
}

export const SONGS_AND_ALBUMS: SongAlbumEntry[] = [
  {
    id: 'sa-kind-of-blue',
    title: 'Kind of Blue',
    artist: 'Miles Davis',
    year: '1959',
    tradition: 'International',
    format: 'Album',
    musicalFact:
      'Instead of dense chord changes, the band improvised on modal scales (such as D Dorian and G Mixolydian on "So What"), giving soloists unprecedented melodic freedom.',
    askPrompt: 'Tell me the story behind Miles Davis’s Kind of Blue and how Bill Evans contributed to its modal sound.',
  },
  {
    id: 'sa-dil-se',
    title: 'Dil Se.. (Soundtrack)',
    artist: 'A.R. Rahman & Gulzar',
    year: '1998',
    tradition: 'Indian',
    format: 'Album',
    musicalFact:
      'Blends Sufi poetry ("Chaiyya Chaiyya", rooted in Baba Bulleh Shah’s verses) with folk percussion, electronic textures, and layered ambient vocal production.',
    askPrompt: 'Analyze the musical arrangement and Sufi lyrical inspiration behind "Chaiyya Chaiyya" from Dil Se..',
  },
  {
    id: 'sa-abbey-road',
    title: 'Abbey Road',
    artist: 'The Beatles',
    year: '1969',
    tradition: 'International',
    format: 'Album',
    musicalFact:
      'Featured the solid-state EMI TG12345 mixing console and early Moog synthesizer textures ("Here Comes the Sun", "Because"), giving the album a notably smoother low-end than earlier tube-desk records.',
    askPrompt: 'How did the Moog synthesizer and the EMI TG12345 console shape the sound of Abbey Road?',
  },
  {
    id: 'sa-guide',
    title: 'Guide (Soundtrack)',
    artist: 'S.D. Burman & Shailendra',
    year: '1965',
    tradition: 'Indian',
    format: 'Album',
    musicalFact:
      'Draws deeply on Hindustani ragas and regional Rajasthani/Eastern folk motifs ("Aaj Phir Jeene Ki Tamanna Hai", "Piya Tose Naina Laage Re") seamlessly woven into narrative film scenes.',
    askPrompt: 'Which ragas and folk elements did S.D. Burman use in the soundtrack of the 1965 film Guide?',
  },
  {
    id: 'sa-bohemian',
    title: 'Bohemian Rhapsody',
    artist: 'Queen',
    year: '1975',
    tradition: 'International',
    format: 'Song / Composition',
    musicalFact:
      'Avoids a traditional verse-chorus structure entirely, moving through a cappella intro, piano ballad, guitar solo, operatic suite (with ~180 vocal overdubs), and hard-rock coda.',
    askPrompt: 'Break down the song structure and multi-track vocal layering techniques used in Queen’s "Bohemian Rhapsody".',
  },
  {
    id: 'sa-kun-faya-kun',
    title: 'Kun Faya Kun (Rockstar)',
    artist: 'A.R. Rahman, Javed Ali & Mohit Chauhan',
    year: '2011',
    tradition: 'Indian',
    format: 'Song / Composition',
    musicalFact:
      'Built like a traditional Qawwali spiritual gathering—opening with serene acoustic guitar and harmonium before gradually building handclaps, tabla, and layered chorus harmonies.',
    askPrompt: 'How does "Kun Faya Kun" combine traditional Qawwali structure with modern acoustic instrumentation?',
  },
];

export interface TechConcept {
  id: string;
  category: 'Digital Audio' | 'Streaming & Codecs' | 'Spatial & DSP' | 'AI in Music';
  title: string;
  summary: string;
  technicalDetails: string;
  askPrompt: string;
}

export const MUSIC_TECH_CONCEPTS: TechConcept[] = [
  {
    id: 'tech-sampling',
    category: 'Digital Audio',
    title: 'Sample Rate & Bit Depth (PCM)',
    summary:
      'Digital audio snapshots continuous air-pressure waves thousands of times per second (sample rate) and measures each snapshot’s amplitude precision (bit depth).',
    technicalDetails:
      '44.1 kHz captures frequencies up to ~22.05 kHz (above human hearing’s 20 kHz limit, per Nyquist). 16-bit gives ~96 dB dynamic range; 24-bit gives ~144 dB headroom for studio recording.',
    askPrompt: 'What is the practical difference between 16-bit/44.1 kHz and 24-bit/96 kHz audio for listeners versus mixing engineers?',
  },
  {
    id: 'tech-codecs',
    category: 'Streaming & Codecs',
    title: 'Psychoacoustic Compression (MP3, AAC, Opus vs FLAC)',
    summary:
      'Lossy codecs shrink files by discarding frequencies masked by louder sounds nearby, while lossless formats like FLAC compress mathematically without throwing away a single sample.',
    technicalDetails:
      'FLAC typically compresses WAV sizes by ~40–50% bit-identically. Modern streaming codecs like AAC (256 kbps) and Opus (160+ kbps) achieve high transparency at low bandwidth.',
    askPrompt: 'How does psychoacoustic masking allow codecs like AAC and MP3 to reduce file size dramatically?',
  },
  {
    id: 'tech-spatial',
    category: 'Spatial & DSP',
    title: 'Object-Based Spatial Audio & Binaural Rendering',
    summary:
      'Instead of locking sounds to fixed left/right stereo channels, spatial formats track audio objects in 3D space and render them for headphones using Head-Related Transfer Functions (HRTF).',
    technicalDetails:
      'HRTFs model subtle timing delays (ITD), level differences (ILD), and outer-ear frequency notches so headphones create a sense of height and surround.',
    askPrompt: 'How does binaural audio create a 3D soundstage over standard two-driver headphones?',
  },
  {
    id: 'tech-ai-stems',
    category: 'AI in Music',
    title: 'Neural Stem Separation & Music Information Retrieval',
    summary:
      'Deep learning models trained on spectrograms can separate a finished stereo mix into isolated vocals, drums, bass, and harmonic instruments, or transcribe pitch and chords automatically.',
    technicalDetails:
      'Modern time-frequency neural networks analyze harmonic vs. percussive transients, powering remixing, archival remastering, and practice tools—while raising important copyright and attribution debates.',
    askPrompt: 'How does AI stem separation isolate vocals from instruments in a mixed stereo audio file?',
  },
];
