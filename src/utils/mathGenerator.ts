import { LevelInfo, MathMode, MathQuestion } from '../types/game';

export const LEVEL_METADATA: Record<MathMode, LevelInfo[]> = {
  addition: [
    {
      level: 1,
      title: 'Taman Permata Merak',
      gradeLabel: 'Kelas 1 • Dasar',
      description: 'Penjumlahan bilangan 1–20 dengan hasil maksimal 20.',
      snakeCount: 4,
      snakeSpeed: 55,
    },
    {
      level: 2,
      title: 'Jembatan Zamrud',
      gradeLabel: 'Kelas 1–2 • Mudah',
      description: 'Penjumlahan bilangan 1–50 dengan hasil maksimal 50.',
      snakeCount: 6,
      snakeSpeed: 68,
    },
    {
      level: 3,
      title: 'Menara Safir',
      gradeLabel: 'Kelas 2 • Menengah',
      description: 'Penjumlahan hingga 75 mulai mengenal teknik menyimpan.',
      snakeCount: 7,
      snakeSpeed: 80,
    },
    {
      level: 4,
      title: 'Gerbang Emas Robo',
      gradeLabel: 'Kelas 2–3 • Mahir',
      description: 'Penjumlahan campuran 1–95 untuk melatih ketelitian.',
      snakeCount: 9,
      snakeSpeed: 92,
    },
    {
      level: 5,
      title: 'Istana Kipas Seratus',
      gradeLabel: 'Kelas 3 • Juara',
      description: 'Tantangan penuh penjumlahan 1–100 hasil maksimal 100!',
      snakeCount: 10,
      snakeSpeed: 105,
    },
  ],
  subtraction: [
    {
      level: 1,
      title: 'Lembah Bulu Cyan',
      gradeLabel: 'Kelas 1 • Dasar',
      description: 'Pengurangan mudah bilangan 1–20 tanpa meminjam.',
      snakeCount: 4,
      snakeSpeed: 55,
    },
    {
      level: 2,
      title: 'Teras Kuil Giok',
      gradeLabel: 'Kelas 1–2 • Mudah',
      description: 'Pengurangan bilangan 1–50 melatih berhitung mundur.',
      snakeCount: 6,
      snakeSpeed: 68,
    },
    {
      level: 3,
      title: 'Benteng Kristal',
      gradeLabel: 'Kelas 2 • Menengah',
      description: 'Pengurangan 1–75 mulai berlatih teknik meminjam.',
      snakeCount: 7,
      snakeSpeed: 80,
    },
    {
      level: 4,
      title: 'Pilar Naga Emas',
      gradeLabel: 'Kelas 2–3 • Mahir',
      description: 'Pengurangan bilangan besar 1–90 dengan cepat & tepat.',
      snakeCount: 9,
      snakeSpeed: 92,
    },
    {
      level: 5,
      title: 'Mahkota Merak 100',
      gradeLabel: 'Kelas 3 • Juara',
      description: 'Tantangan puncak pengurangan bilangan 1–100!',
      snakeCount: 10,
      snakeSpeed: 105,
    },
  ],
};

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildOptions(answer: number, minVal: number, maxVal: number): number[] {
  const candidates = new Set<number>([answer]);
  const offsets = [-10, 10, -2, 2, -1, 1, -3, 3, -5, 5, -4, 4, -9, 9];

  // Try smart nearby distractors first
  const shuffledOffsets = shuffle(offsets);
  for (const offset of shuffledOffsets) {
    if (candidates.size >= 3) break;
    const candidate = answer + offset;
    if (candidate >= minVal && candidate <= maxVal && candidate !== answer) {
      candidates.add(candidate);
    }
  }

  // Fallback random within bounds
  let safety = 0;
  while (candidates.size < 3 && safety < 100) {
    safety++;
    const r = randInt(minVal, maxVal);
    if (r !== answer) candidates.add(r);
  }

  return shuffle(Array.from(candidates));
}

export function generateLevelQuestions(mode: MathMode, level: number): MathQuestion[] {
  const questions: MathQuestion[] = [];
  const usedKeys = new Set<string>();

  for (let i = 0; i < 10; i++) {
    let a = 1;
    let b = 1;
    let answer = 2;

    for (let attempt = 0; attempt < 40; attempt++) {
      if (mode === 'addition') {
        if (level === 1) {
          // Max sum 20, mostly no-carry or small numbers 1..15
          a = randInt(1, 12);
          b = randInt(1, Math.min(9, 20 - a));
          if (i >= 6) {
            // slightly bigger within 20
            a = randInt(5, 14);
            b = randInt(1, 20 - a);
          }
        } else if (level === 2) {
          // Max sum 50
          a = randInt(5, 38);
          b = randInt(2, Math.min(25, 50 - a));
          if (i < 5) {
            // keep units sum < 10 for half of level 2
            const uA = a % 10;
            const maxUB = Math.max(1, 9 - uA);
            const tensB = randInt(0, Math.floor((50 - a) / 10)) * 10;
            b = Math.max(1, Math.min(50 - a, tensB + randInt(1, maxUB)));
          }
        } else if (level === 3) {
          // Max sum 75
          a = randInt(12, 58);
          b = randInt(5, Math.min(35, 75 - a));
        } else if (level === 4) {
          // Max sum 95
          a = randInt(18, 72);
          b = randInt(8, Math.min(48, 95 - a));
        } else {
          // Level 5: 1-100 with result strictly <= 100
          a = randInt(22, 85);
          b = randInt(10, 100 - a);
        }

        // Strict guard: operands >= 1, sum <= 100
        a = Math.max(1, Math.min(99, a));
        b = Math.max(1, Math.min(100 - a, b));
        answer = a + b;
      } else {
        // Subtraction 1-100
        if (level === 1) {
          // 1..20 without borrowing
          a = randInt(5, 20);
          const unitsA = a % 10;
          const tensB = randInt(0, Math.floor(a / 10)) === 1 && a >= 11 ? (Math.random() < 0.4 ? 10 : 0) : 0;
          const maxUnitB = tensB === 0 && a >= 10 ? 9 : Math.max(1, unitsA);
          b = Math.min(a - 1, Math.max(1, tensB + randInt(1, Math.max(1, maxUnitB))));
          if (a < 10) b = randInt(1, a - 1);
        } else if (level === 2) {
          // 10..50
          a = randInt(14, 50);
          b = randInt(2, a - 1);
          if (i < 5 && a % 10 > 1) {
            // gentler no-borrow for first half
            const uB = randInt(1, a % 10);
            const tB = randInt(0, Math.floor(a / 10) - 1) * 10;
            b = Math.max(1, Math.min(a - 1, tB + uB));
          }
        } else if (level === 3) {
          // 15..75
          a = randInt(20, 75);
          b = randInt(6, a - 2);
        } else if (level === 4) {
          // 25..90
          a = randInt(30, 90);
          b = randInt(9, a - 3);
        } else {
          // Level 5: full 1..100
          a = randInt(35, 100);
          b = randInt(11, a - 2);
        }

        // Strict guard: 1 <= b <= a <= 100
        a = Math.max(2, Math.min(100, a));
        b = Math.max(1, Math.min(a - 1, b));
        answer = a - b;
      }

      const key = `${a}${mode === 'addition' ? '+' : '-'}${b}`;
      if (!usedKeys.has(key)) {
        usedKeys.add(key);
        break;
      }
    }

    const maxBound = mode === 'addition' ? (level === 1 ? 22 : level === 2 ? 52 : 100) : 100;
    const minBound = mode === 'addition' ? 2 : 1;
    const options = buildOptions(answer, minBound, Math.min(100, Math.max(maxBound, answer + 5)));

    questions.push({
      id: i + 1,
      a,
      b,
      operator: mode === 'addition' ? '+' : '-',
      answer,
      options,
    });
  }

  return questions;
}
