import React, { useEffect, useState } from 'react';
import { Lightbulb, Sparkles, CheckCircle2, AlertCircle, ArrowRight } from 'lucide-react';
import { MathQuestion } from '../types/game';

interface QuestionModalProps {
  question: MathQuestion;
  questionIndex: number;
  totalQuestions: number;
  onAnswer: (chosenOption: number, isCorrect: boolean) => void;
}

export const QuestionModal: React.FC<QuestionModalProps> = ({
  question,
  questionIndex,
  totalQuestions,
  onAnswer,
}) => {
  const [selected, setSelected] = useState<number | null>(null);
  const [showHelper, setShowHelper] = useState(false);

  const isAnswered = selected !== null;
  const isCorrect = selected === question.answer;

  const handleChoose = (opt: number) => {
    if (isAnswered) return;
    setSelected(opt);
  };

  // Auto-advance slightly after correct answer, or let user tap Lanjut anytime
  useEffect(() => {
    if (selected === null) return;
    if (selected === question.answer) {
      const t = setTimeout(() => {
        onAnswer(selected, true);
      }, 950);
      return () => clearTimeout(t);
    }
  }, [selected, question.answer, onAnswer]);

  // Keyboard shortcuts: 1, 2, 3 to pick option; Enter/Space to continue after answering
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!isAnswered) {
        if (e.key === '1' && question.options[0] !== undefined) handleChoose(question.options[0]);
        if (e.key === '2' && question.options[1] !== undefined) handleChoose(question.options[1]);
        if (e.key === '3' && question.options[2] !== undefined) handleChoose(question.options[2]);
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (selected !== null) {
          onAnswer(selected, selected === question.answer);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isAnswered, question, selected, onAnswer]);

  const renderTensOnes = (num: number, colorClass: string) => {
    const tens = Math.floor(num / 10);
    const ones = num % 10;
    return (
      <div className="flex flex-wrap items-center gap-1.5">
        {Array.from({ length: tens }).map((_, idx) => (
          <div
            key={`t-${idx}`}
            title="10"
            className={`h-5 w-2.5 rounded-sm ${colorClass} border border-white/30 shadow-sm`}
          />
        ))}
        {Array.from({ length: ones }).map((_, idx) => (
          <div
            key={`o-${idx}`}
            title="1"
            className={`h-2.5 w-2.5 rounded-full ${colorClass} border border-white/40`}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm">
      <div className="animate-pop-in iso-card relative w-full max-w-lg overflow-hidden rounded-3xl border-2 border-amber-400/80 bg-gradient-to-b from-[#0b3553] to-[#061c2e] p-5 sm:p-7">
        {/* Top Peacock Header */}
        <div className="mb-4 flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/40 bg-cyan-950/70 px-3.5 py-1 text-xs font-extrabold tracking-wide text-cyan-300 uppercase">
            <Sparkles className="h-3.5 w-3.5 text-amber-300" />
            Blok Soal {questionIndex + 1} / {totalQuestions}
          </span>

          <button
            type="button"
            onClick={() => setShowHelper((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-500/15 px-3 py-1 text-xs font-bold text-amber-200 transition hover:bg-amber-500/25"
          >
            <Lightbulb className="h-3.5 w-3.5 text-amber-300" />
            {showHelper ? 'Tutup Bantuan' : 'Bantuan Hitung'}
          </button>
        </div>

        {/* Question Equation Box */}
        <div className="mb-5 rounded-2xl border border-cyan-400/30 bg-[#051525]/90 px-4 py-6 text-center shadow-inner">
          <p className="mb-1 text-xs font-bold tracking-wider text-emerald-300/90 uppercase">
            {question.operator === '+' ? 'Hitung Penjumlahan' : 'Hitung Pengurangan'}
          </p>
          <div className="font-display flex items-center justify-center gap-3 text-4xl font-bold tracking-tight text-white sm:text-5xl">
            <span className="text-cyan-300">{question.a}</span>
            <span className="text-amber-400">{question.operator}</span>
            <span className="text-emerald-300">{question.b}</span>
            <span className="text-slate-400">=</span>
            <span className="inline-flex min-w-[68px] items-center justify-center rounded-xl border-2 border-dashed border-amber-400/70 bg-amber-400/10 px-3 py-1 text-amber-300">
              {isAnswered ? question.answer : '?'}
            </span>
          </div>

          {showHelper && (
            <div className="mt-4 space-y-2 rounded-xl border border-cyan-500/20 bg-slate-900/70 p-3 text-left text-xs">
              <p className="font-bold text-cyan-200">
                Balok panjang = 10 (puluhan), Titik = 1 (satuan):
              </p>
              <div className="flex items-center gap-2">
                <span className="w-8 font-extrabold text-cyan-300">{question.a}:</span>
                {renderTensOnes(question.a, 'bg-cyan-400')}
              </div>
              <div className="flex items-center gap-2">
                <span className="w-8 font-extrabold text-emerald-300">{question.b}:</span>
                {renderTensOnes(question.b, 'bg-emerald-400')}
              </div>
            </div>
          )}
        </div>

        {/* 3 Answer Options */}
        <div className="grid grid-cols-3 gap-3 sm:gap-4">
          {question.options.map((opt, idx) => {
            const isThisSelected = selected === opt;
            const isThisRight = opt === question.answer;

            let btnStyle =
              'iso-btn-cyan border-2 border-cyan-300/60 bg-gradient-to-b from-cyan-500 to-teal-700 text-white hover:brightness-110';

            if (isAnswered) {
              if (isThisRight) {
                btnStyle =
                  'border-2 border-emerald-300 bg-gradient-to-b from-emerald-500 to-emerald-700 text-white shadow-[0_5px_0_#065f46]';
              } else if (isThisSelected && !isThisRight) {
                btnStyle =
                  'border-2 border-rose-300 bg-gradient-to-b from-rose-500 to-rose-700 text-white shadow-[0_5px_0_#881337]';
              } else {
                btnStyle = 'border-2 border-slate-700 bg-slate-800/60 text-slate-400 opacity-60';
              }
            }

            return (
              <button
                key={`${opt}-${idx}`}
                type="button"
                disabled={isAnswered}
                onClick={() => handleChoose(opt)}
                className={`font-display relative flex flex-col items-center justify-center rounded-2xl py-4 text-3xl font-bold transition sm:py-5 sm:text-4xl ${btnStyle}`}
              >
                <span className="mb-0.5 text-[10px] font-extrabold tracking-widest text-white/75 uppercase">
                  Opsi {idx + 1}
                </span>
                <span>{opt}</span>
              </button>
            );
          })}
        </div>

        {/* Feedback Banner */}
        {isAnswered && (
          <div
            className={`mt-5 flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 ${
              isCorrect
                ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-100'
                : 'border-amber-400/50 bg-amber-500/20 text-amber-100'
            }`}
          >
            <div className="flex items-center gap-2.5">
              {isCorrect ? (
                <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-300" />
              ) : (
                <AlertCircle className="h-6 w-6 shrink-0 text-amber-300" />
              )}
              <div className="text-sm leading-tight">
                <p className="font-extrabold">
                  {isCorrect ? 'Hebat! Jawaban Benar! (+100 Poin)' : 'Hampir benar! Tetap semangat!'}
                </p>
                <p className="text-xs opacity-90">
                  {question.a} {question.operator} {question.b} = <strong>{question.answer}</strong>
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => selected !== null && onAnswer(selected, isCorrect)}
              className="iso-btn-gold inline-flex shrink-0 items-center gap-1 rounded-xl bg-amber-400 px-3.5 py-2 text-xs font-black text-slate-950 hover:bg-amber-300"
            >
              Lanjut
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {!isAnswered && (
          <p className="mt-4 text-center text-xs font-semibold text-cyan-200/75">
            Klik salah satu jawaban atau tekan tombol angka <strong>1</strong>, <strong>2</strong>, atau <strong>3</strong>!
          </p>
        )}
      </div>
    </div>
  );
};
