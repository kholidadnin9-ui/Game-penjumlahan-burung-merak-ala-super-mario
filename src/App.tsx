import { useEffect, useState } from 'react';
import {
  Award,
  CheckCircle2,
  ChevronLeft,
  Lock,
  Minus,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Star,
  Swords,
  Trophy,
  Unlock,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import { GameCanvas } from './components/GameCanvas';
import {
  LevelStats,
  MathMode,
  MathQuestion,
  ProgressMap,
  ScreenState,
} from './types/game';
import { generateLevelQuestions, LEVEL_METADATA } from './utils/mathGenerator';
import { soundFX } from './utils/sound';

const STORAGE_KEY = 'merak_robo_math_progress_v1';

function createInitialProgress(): ProgressMap {
  const makeMode = () => ({
    1: { unlocked: true, stars: 0, bestScore: 0, bestCorrect: 0 },
    2: { unlocked: false, stars: 0, bestScore: 0, bestCorrect: 0 },
    3: { unlocked: false, stars: 0, bestScore: 0, bestCorrect: 0 },
    4: { unlocked: false, stars: 0, bestScore: 0, bestCorrect: 0 },
    5: { unlocked: false, stars: 0, bestScore: 0, bestCorrect: 0 },
  });
  return {
    addition: makeMode(),
    subtraction: makeMode(),
  };
}

export function App() {
  const [screen, setScreen] = useState<ScreenState>('menu');
  const [mode, setMode] = useState<MathMode>('addition');
  const [selectedLevel, setSelectedLevel] = useState<number>(1);
  const [questions, setQuestions] = useState<MathQuestion[]>([]);
  const [runId, setRunId] = useState<number>(1);
  const [lastStats, setLastStats] = useState<LevelStats | null>(null);
  const [muted, setMuted] = useState<boolean>(false);
  const [teacherUnlockAll, setTeacherUnlockAll] = useState<boolean>(false);

  const [progress, setProgress] = useState<ProgressMap>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved) as ProgressMap;
    } catch {
      // ignore storage errors
    }
    return createInitialProgress();
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // ignore
    }
  }, [progress]);

  const handleToggleMute = () => {
    const next = !muted;
    soundFX.muted = next;
    setMuted(next);
  };

  const startLevel = (targetMode: MathMode, levelNum: number) => {
    const generated = generateLevelQuestions(targetMode, levelNum);
    setMode(targetMode);
    setSelectedLevel(levelNum);
    setQuestions(generated);
    setRunId((r) => r + 1);
    setLastStats(null);
    setScreen('playing');
  };

  const computeStars = (correct: number): number => {
    if (correct >= 9) return 3;
    if (correct >= 6) return 2;
    return 1;
  };

  const handleLevelComplete = (stats: LevelStats) => {
    const earnedStars = computeStars(stats.correctCount);
    setProgress((prev) => {
      const modeProg = { ...prev[mode] };
      const cur = modeProg[selectedLevel];
      modeProg[selectedLevel] = {
        unlocked: true,
        stars: Math.max(cur.stars, earnedStars),
        bestScore: Math.max(cur.bestScore, stats.score),
        bestCorrect: Math.max(cur.bestCorrect, stats.correctCount),
      };
      if (selectedLevel < 5) {
        modeProg[selectedLevel + 1] = {
          ...modeProg[selectedLevel + 1],
          unlocked: true,
        };
      }
      return {
        ...prev,
        [mode]: modeProg,
      };
    });
    setLastStats(stats);
    setScreen('levelComplete');
  };

  const handleGameOver = (stats: LevelStats) => {
    setLastStats(stats);
    setScreen('gameOver');
  };

  const totalStars =
    Object.values(progress.addition).reduce((acc, l) => acc + l.stars, 0) +
    Object.values(progress.subtraction).reduce((acc, l) => acc + l.stars, 0);

  const currentLevelInfo =
    LEVEL_METADATA[mode].find((l) => l.level === selectedLevel) || LEVEL_METADATA[mode][0];

  return (
    <div className="peacock-grid-bg min-h-screen w-full text-white">
      {/* MAIN MENU */}
      {screen === 'menu' && (
        <div className="mx-auto flex min-h-screen max-w-5xl flex-col justify-center px-4 py-8">
          {/* Top Bar */}
          <div className="mb-6 flex items-center justify-between">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/40 bg-amber-500/15 px-4 py-1.5 text-xs font-extrabold text-amber-300">
              <Trophy className="h-4 w-4 text-amber-400" />
              <span>Total Bintang: {totalStars} / 30</span>
            </div>

            <button
              type="button"
              onClick={handleToggleMute}
              className="inline-flex items-center gap-2 rounded-full border border-cyan-400/35 bg-cyan-950/70 px-3.5 py-1.5 text-xs font-bold text-cyan-200 hover:bg-cyan-900/80"
            >
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              {muted ? 'Suara Mati' : 'Suara Aktif'}
            </button>
          </div>

          {/* Hero Banner Card */}
          <div className="iso-card mb-7 grid items-center gap-6 overflow-hidden rounded-3xl border-2 border-amber-400/60 bg-gradient-to-br from-[#0a314c] via-[#08243a] to-[#061829] p-6 md:grid-cols-[1.15fr_0.85fr] md:p-8">
            <div>
              <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-cyan-400/40 bg-cyan-500/15 px-3 py-1 text-xs font-extrabold tracking-wide text-cyan-300 uppercase">
                <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                Game Edukasi SD Kelas 1 – 3
              </span>
              <h1 className="font-display mb-3 text-3xl leading-tight font-bold text-white sm:text-5xl">
                Petualangan{' '}
                <span className="bg-gradient-to-r from-cyan-300 via-emerald-300 to-amber-300 bg-clip-text text-transparent">
                  Merak Robo
                </span>
              </h1>
              <p className="mb-5 text-sm leading-relaxed text-cyan-100/85 sm:text-base">
                Bantu <strong>Robot Burung Merak</strong> berlari, melompat, dan menaklukkan
                rintangan <strong>Ular</strong> di dunia isometrik sambil menjawab soal
                Matematika 1–100!
              </p>

              {/* Gameplay tips pills */}
              <div className="grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-2">
                <div className="flex items-center gap-2.5 rounded-2xl border border-emerald-400/30 bg-emerald-950/45 p-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-500/25 text-base">
                    🦚
                  </span>
                  <div>
                    <p className="font-extrabold text-emerald-300">Jalan, Lari & Lompat</p>
                    <p className="text-cyan-100/75">Sundul Blok (?) untuk buka soal</p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5 rounded-2xl border border-amber-400/30 bg-amber-950/40 p-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-500/25 text-amber-300">
                    <Swords className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="font-extrabold text-amber-300">Kalahkan Ular!</p>
                    <p className="text-cyan-100/75">Patuk (F/X) atau Lompat Injak!</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Mascot Emblem */}
            <div className="flex justify-center">
              <div className="animate-float-slow relative overflow-hidden rounded-3xl border-2 border-cyan-400/50 bg-[#051626] p-2 shadow-[0_0_40px_rgba(34,211,238,0.22)]">
                <img
                  src={`${import.meta.env.BASE_URL}images/merak-hero.png`}
                  alt="Robot Burung Merak Isometrik"
                  className="h-56 w-56 rounded-2xl object-cover sm:h-64 sm:w-64"
                />
              </div>
            </div>
          </div>

          {/* 2 Mode Selection Cards */}
          <div className="grid gap-5 md:grid-cols-2">
            {/* Addition Mode */}
            <button
              type="button"
              onClick={() => {
                setMode('addition');
                setScreen('levels');
              }}
              className="iso-card group flex flex-col justify-between rounded-3xl border-2 border-emerald-400/60 bg-gradient-to-br from-[#0b3d46] to-[#06222c] p-6 text-left transition hover:-translate-y-1 hover:border-emerald-300"
            >
              <div>
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-300/50 bg-emerald-500/20 text-emerald-300">
                    <Plus className="h-8 w-8 stroke-[3]" />
                  </div>
                  <span className="rounded-full bg-emerald-400/20 px-3 py-1 text-xs font-black text-emerald-300">
                    5 Level • 50 Soal
                  </span>
                </div>
                <h2 className="font-display mb-1.5 text-2xl font-bold text-white group-hover:text-emerald-300">
                  Penjumlahan 1–100
                </h2>
                <p className="mb-4 text-sm text-cyan-100/80">
                  Hasil maksimal 100. Setiap level berisi 10 soal seru dengan 3 pilihan jawaban.
                </p>
              </div>
              <div className="flex items-center justify-between border-t border-white/10 pt-3">
                <span className="text-xs font-bold text-amber-300">
                  ★ {Object.values(progress.addition).reduce((a, b) => a + b.stars, 0)} / 15 Bintang
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-black text-slate-950">
                  <Play className="h-3.5 w-3.5 fill-current" /> Pilih Level
                </span>
              </div>
            </button>

            {/* Subtraction Mode */}
            <button
              type="button"
              onClick={() => {
                setMode('subtraction');
                setScreen('levels');
              }}
              className="iso-card group flex flex-col justify-between rounded-3xl border-2 border-cyan-400/60 bg-gradient-to-br from-[#0b3556] to-[#061c33] p-6 text-left transition hover:-translate-y-1 hover:border-cyan-300"
            >
              <div>
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-300/50 bg-cyan-500/20 text-cyan-300">
                    <Minus className="h-8 w-8 stroke-[3]" />
                  </div>
                  <span className="rounded-full bg-cyan-400/20 px-3 py-1 text-xs font-black text-cyan-300">
                    5 Level • 50 Soal
                  </span>
                </div>
                <h2 className="font-display mb-1.5 text-2xl font-bold text-white group-hover:text-cyan-300">
                  Pengurangan 1–100
                </h2>
                <p className="mb-4 text-sm text-cyan-100/80">
                  Berhitung mundur & meminjam 1–100. Setiap level berisi 10 soal dengan 3 pilihan jawaban.
                </p>
              </div>
              <div className="flex items-center justify-between border-t border-white/10 pt-3">
                <span className="text-xs font-bold text-amber-300">
                  ★ {Object.values(progress.subtraction).reduce((a, b) => a + b.stars, 0)} / 15 Bintang
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-400 px-4 py-2 text-xs font-black text-slate-950">
                  <Play className="h-3.5 w-3.5 fill-current" /> Pilih Level
                </span>
              </div>
            </button>
          </div>
        </div>
      )}

      {/* LEVEL SELECT SCREEN */}
      {screen === 'levels' && (
        <div className="mx-auto min-h-screen max-w-5xl px-4 py-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setScreen('menu')}
              className="inline-flex items-center gap-1.5 rounded-2xl border border-cyan-400/40 bg-cyan-950/70 px-4 py-2 text-sm font-bold text-cyan-200 hover:bg-cyan-900/80"
            >
              <ChevronLeft className="h-4 w-4" /> Menu Utama
            </button>

            <button
              type="button"
              onClick={() => setTeacherUnlockAll((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
                teacherUnlockAll
                  ? 'border-amber-400 bg-amber-400/20 text-amber-200'
                  : 'border-slate-600 bg-slate-800/70 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {teacherUnlockAll ? <Unlock className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
              {teacherUnlockAll ? 'Semua Level Terbuka' : 'Buka Semua Level (Guru)'}
            </button>
          </div>

          <div className="mb-6 rounded-3xl border border-amber-400/40 bg-[#08243a]/90 p-5 sm:p-6">
            <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
              {mode === 'addition' ? 'Mode Penjumlahan 1–100 (Hasil Maks. 100)' : 'Mode Pengurangan 1–100'}
            </h2>
            <p className="mt-1 text-sm text-cyan-200/80">
              Pilih level petualangan! Setiap level memiliki <strong>10 soal</strong> (3 opsi jawaban) dan rintangan Ular.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {LEVEL_METADATA[mode].map((lvl) => {
              const p = progress[mode][lvl.level];
              const isUnlocked = p.unlocked || teacherUnlockAll;

              return (
                <div
                  key={lvl.level}
                  className={`iso-card flex flex-col justify-between rounded-3xl border-2 p-5 transition ${
                    isUnlocked
                      ? 'border-cyan-400/50 bg-gradient-to-b from-[#0b3553] to-[#061c2f]'
                      : 'border-slate-700/70 bg-slate-900/60 opacity-75'
                  }`}
                >
                  <div>
                    <div className="mb-3 flex items-center justify-between">
                      <span className="font-display inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-400 text-lg font-bold text-slate-950">
                        {lvl.level}
                      </span>
                      <span className="rounded-full border border-cyan-400/30 bg-cyan-950/70 px-2.5 py-1 text-[11px] font-extrabold text-cyan-200">
                        {lvl.gradeLabel}
                      </span>
                    </div>

                    <h3 className="font-display mb-1 text-xl font-bold text-white">{lvl.title}</h3>
                    <p className="mb-4 text-xs leading-relaxed text-cyan-100/75">
                      {lvl.description}
                    </p>
                  </div>

                  <div>
                    <div className="mb-3 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1">
                        {[1, 2, 3].map((s) => (
                          <Star
                            key={s}
                            className={`h-5 w-5 ${
                              s <= p.stars
                                ? 'fill-amber-400 text-amber-300'
                                : 'text-slate-600'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="font-bold text-emerald-300">
                        {p.bestScore > 0 ? `Skor Terbaik: ${p.bestScore}` : `🐍 ${lvl.snakeCount} Ular`}
                      </span>
                    </div>

                    <button
                      type="button"
                      disabled={!isUnlocked}
                      onClick={() => startLevel(mode, lvl.level)}
                      className={`flex w-full items-center justify-center gap-2 rounded-2xl py-3 text-sm font-black transition ${
                        isUnlocked
                          ? 'iso-btn-emerald bg-gradient-to-b from-emerald-400 to-emerald-600 text-slate-950 hover:brightness-105'
                          : 'cursor-not-allowed bg-slate-800 text-slate-500'
                      }`}
                    >
                      {isUnlocked ? (
                        <>
                          <Play className="h-4 w-4 fill-current" /> Mulai Level {lvl.level}
                        </>
                      ) : (
                        <>
                          <Lock className="h-4 w-4" /> Selesaikan Level {lvl.level - 1}
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ACTIVE GAMEPLAY */}
      {screen === 'playing' && (
        <GameCanvas
          key={runId}
          mode={mode}
          levelInfo={currentLevelInfo}
          questions={questions}
          muted={muted}
          onToggleMute={handleToggleMute}
          onLevelComplete={handleLevelComplete}
          onGameOver={handleGameOver}
          onExitToLevels={() => setScreen('levels')}
        />
      )}

      {/* LEVEL COMPLETE CELEBRATION */}
      {screen === 'levelComplete' && lastStats && (
        <div className="mx-auto flex min-h-screen max-w-2xl items-center justify-center px-4 py-8">
          <div className="animate-pop-in iso-card w-full rounded-3xl border-2 border-amber-400 bg-gradient-to-b from-[#0b3957] to-[#061c2e] p-6 text-center sm:p-8">
            <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-400/20 text-amber-300">
              <Award className="h-10 w-10" />
            </div>

            <h2 className="font-display text-3xl font-bold text-amber-300">
              Level {selectedLevel} Selesai!
            </h2>
            <p className="mt-1 text-sm text-cyan-100/80">{currentLevelInfo.title}</p>

            {/* Stars Display */}
            <div className="my-5 flex items-center justify-center gap-3">
              {[1, 2, 3].map((s) => {
                const earned = s <= computeStars(lastStats.correctCount);
                return (
                  <Star
                    key={s}
                    className={`h-11 w-11 transition-transform ${
                      earned
                        ? 'scale-110 fill-amber-400 text-amber-300 drop-shadow-[0_0_12px_rgba(251,191,36,0.65)]'
                        : 'text-slate-700'
                    }`}
                  />
                );
              })}
            </div>

            {/* Stats Grid */}
            <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-2xl border border-emerald-400/30 bg-emerald-950/45 p-3">
                <p className="text-[11px] font-bold text-emerald-300 uppercase">Benar</p>
                <p className="font-display text-2xl font-bold text-white">
                  {lastStats.correctCount}/10
                </p>
              </div>
              <div className="rounded-2xl border border-amber-400/30 bg-amber-950/40 p-3">
                <p className="text-[11px] font-bold text-amber-300 uppercase">Total Skor</p>
                <p className="font-display text-2xl font-bold text-white">{lastStats.score}</p>
              </div>
              <div className="rounded-2xl border border-cyan-400/30 bg-cyan-950/45 p-3">
                <p className="text-[11px] font-bold text-cyan-300 uppercase">Ular Kalah</p>
                <p className="font-display text-2xl font-bold text-white">
                  {lastStats.snakesDefeated}
                </p>
              </div>
              <div className="rounded-2xl border border-purple-400/30 bg-purple-950/40 p-3">
                <p className="text-[11px] font-bold text-purple-300 uppercase">Permata</p>
                <p className="font-display text-2xl font-bold text-white">
                  {lastStats.coinsCollected}
                </p>
              </div>
            </div>

            {/* 10 Questions Mini Review */}
            <div className="mb-6 max-h-48 overflow-y-auto rounded-2xl border border-cyan-500/25 bg-[#051525]/85 p-3 text-left">
              <p className="mb-2 text-xs font-extrabold tracking-wide text-cyan-300 uppercase">
                Ringkasan 10 Soal:
              </p>
              <div className="grid gap-1.5 sm:grid-cols-2">
                {lastStats.answersLog.map((item, idx) => (
                  <div
                    key={idx}
                    className={`flex items-center justify-between rounded-xl px-3 py-1.5 text-xs font-bold ${
                      item.isCorrect
                        ? 'bg-emerald-500/15 text-emerald-200'
                        : 'bg-rose-500/15 text-rose-200'
                    }`}
                  >
                    <span>
                      {idx + 1}. {item.question.a} {item.question.operator} {item.question.b} ={' '}
                      {item.question.answer}
                    </span>
                    {item.isCorrect ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px]">
                        ({item.chosen}) <XCircle className="h-3.5 w-3.5 text-rose-400" />
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setScreen('levels')}
                className="rounded-2xl border border-cyan-400/40 bg-slate-800 px-5 py-3 text-sm font-bold text-cyan-100 hover:bg-slate-700"
              >
                Pilih Level
              </button>
              <button
                type="button"
                onClick={() => startLevel(mode, selectedLevel)}
                className="iso-btn-cyan inline-flex items-center gap-2 rounded-2xl bg-cyan-500 px-5 py-3 text-sm font-black text-slate-950"
              >
                <RotateCcw className="h-4 w-4" /> Ulangi Level
              </button>
              {selectedLevel < 5 && (
                <button
                  type="button"
                  onClick={() => startLevel(mode, selectedLevel + 1)}
                  className="iso-btn-gold inline-flex items-center gap-2 rounded-2xl bg-amber-400 px-6 py-3 text-sm font-black text-slate-950"
                >
                  <Play className="h-4 w-4 fill-current" /> Level {selectedLevel + 1}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* GAME OVER SCREEN */}
      {screen === 'gameOver' && lastStats && (
        <div className="mx-auto flex min-h-screen max-w-md items-center justify-center px-4 py-8">
          <div className="animate-pop-in iso-card w-full rounded-3xl border-2 border-rose-400/70 bg-gradient-to-b from-[#2b1830] to-[#091829] p-7 text-center">
            <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-500/20 text-3xl">
              🐍
            </div>
            <h2 className="font-display text-3xl font-bold text-rose-300">Energi Habis!</h2>
            <p className="mt-2 text-sm text-slate-200">
              Jangan menyerah! Ingat kamu bisa <strong>Mematuk (F/X)</strong> atau{' '}
              <strong>Lompat Menimpa</strong> ular!
            </p>
            <p className="mt-3 text-xs font-bold text-cyan-300">
              Soal terjawab benar: {lastStats.correctCount} • Skor: {lastStats.score}
            </p>

            <div className="mt-6 flex flex-col gap-3">
              <button
                type="button"
                onClick={() => startLevel(mode, selectedLevel)}
                className="iso-btn-emerald flex items-center justify-center gap-2 rounded-2xl bg-emerald-500 py-3 text-sm font-black text-slate-950"
              >
                <RotateCcw className="h-4 w-4" /> Coba Lagi Level {selectedLevel}
              </button>
              <button
                type="button"
                onClick={() => setScreen('levels')}
                className="rounded-2xl border border-slate-600 bg-slate-800 py-3 text-sm font-bold text-slate-200 hover:bg-slate-700"
              >
                Kembali ke Pilih Level
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Creator credit — visible on every screen */}
      <div
        className="pointer-events-none fixed bottom-3 right-3 z-50 rounded-full border border-cyan-300/70 bg-[#03111f]/95 px-3 py-1.5 text-[11px] font-extrabold tracking-wide text-white shadow-[0_2px_14px_rgba(34,211,238,0.28)]"
        aria-label="Created by Widodo Guru SD"
      >
        <span className="text-cyan-200">Created by:</span>{' '}
        <span className="text-amber-300">widodo guru sd</span>
      </div>
    </div>
  );
}

export default App;
