import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { QuizQuestion } from '../types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const QUIZ_PATH = path.resolve(__dirname, '../datasets/quizBank.json');

export function loadQuizBank(): QuizQuestion[] {
  const raw = fs.readFileSync(QUIZ_PATH, 'utf-8');
  return JSON.parse(raw) as QuizQuestion[];
}

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = arr[i];
    arr[i] = arr[j];
    arr[j] = temp;
  }
  return arr;
}

export function getQuizCategories(): Array<{ name: string; count: number }> {
  const bank = loadQuizBank();
  const counts = new Map<string, number>();
  for (const q of bank) {
    counts.set(q.category, (counts.get(q.category) ?? 0) + 1);
  }
  return [
    { name: 'All Categories', count: bank.length },
    ...Array.from(counts.entries()).map(([name, count]) => ({ name, count })),
  ];
}

export function generateQuizSession(
  category?: string,
  count = 5
): QuizQuestion[] {
  const bank = loadQuizBank();
  const normalizedCat = category?.trim().toLowerCase();

  const pool =
    normalizedCat && normalizedCat !== 'all categories' && normalizedCat !== 'all'
      ? bank.filter((q) => q.category.toLowerCase() === normalizedCat)
      : bank;

  const selected = shuffleArray(pool).slice(
    0,
    Math.min(Math.max(count, 1), pool.length)
  );

  // Randomize both question order and answer option positions
  return selected.map((q) => ({
    ...q,
    options: shuffleArray(q.options),
  }));
}
