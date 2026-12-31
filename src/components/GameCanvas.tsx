import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Heart,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  Home,
  Zap,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Swords,
  Sparkles,
} from 'lucide-react';
import {
  FloatingText,
  LevelInfo,
  LevelStats,
  MathMode,
  MathQuestion,
  Particle,
  PlayerState,
} from '../types/game';
import { buildLevelCourse } from '../game/levelBuilder';
import {
  drawFinishGate,
  drawIsometricPlatform,
  drawIsometricSkyAndBg,
  drawParticlesAndTexts,
  drawPeacockCoin,
  drawQuestionBlock,
  drawRoboticPeacock,
  drawSnake,
} from '../game/peacockRenderer';
import { soundFX } from '../utils/sound';
import { QuestionModal } from './QuestionModal';

interface GameCanvasProps {
  mode: MathMode;
  levelInfo: LevelInfo;
  questions: MathQuestion[];
  muted: boolean;
  onToggleMute: () => void;
  onLevelComplete: (stats: LevelStats) => void;
  onGameOver: (stats: LevelStats) => void;
  onExitToLevels: () => void;
}

const CANVAS_W = 960;
const CANVAS_H = 500;
const GRAVITY = 1380;
const WALK_SPEED = 220;
const RUN_SPEED = 345;
const JUMP_VELOCITY = -575;

export const GameCanvas: React.FC<GameCanvasProps> = ({
  mode,
  levelInfo,
  questions,
  muted,
  onToggleMute,
  onLevelComplete,
  onGameOver,
  onExitToLevels,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const course = useMemo(() => buildLevelCourse(levelInfo), [levelInfo]);

  // Mutable simulation state in refs for 60fps loop
  const courseRef = useRef(course);
  courseRef.current = course;

  const playerRef = useRef<PlayerState>({
    x: 64,
    y: course.groundY - 48,
    w: 40,
    h: 48,
    vx: 0,
    vy: 0,
    facing: 1,
    onGround: false,
    isRunning: false,
    peckTimer: 0,
    peckCooldown: 0,
    invincibleTimer: 0,
    coyoteTimer: 0,
    jumpBufferTimer: 0,
    animTime: 0,
    tailFlare: 0,
  });

  const particlesRef = useRef<Particle[]>([]);
  const textsRef = useRef<FloatingText[]>([]);
  const camXRef = useRef(0);
  const timeRef = useRef(0);
  const finishedTriggeredRef = useRef(false);

  const keysRef = useRef({
    left: false,
    right: false,
    run: false,
    jumpHeld: false,
  });

  // React UI state synced cleanly when events occur
  const [hearts, setHearts] = useState(3);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [snakesDefeated, setSnakesDefeated] = useState(0);
  const [coinsCollected, setCoinsCollected] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [activeQuestionIdx, setActiveQuestionIdx] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const [runToggleMobile, setRunToggleMobile] = useState(false);

  const statsRef = useRef<LevelStats>({
    correctCount: 0,
    totalQuestions: questions.length,
    snakesDefeated: 0,
    coinsCollected: 0,
    score: 0,
    heartsRemaining: 3,
    answersLog: [],
  });

  const heartsRef = useRef(3);
  const pausedRef = useRef(false);
  const modalOpenRef = useRef(false);

  pausedRef.current = paused;
  modalOpenRef.current = activeQuestionIdx !== null;

  const spawnParticles = useCallback((x: number, y: number, color: string, count = 12) => {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 70 + Math.random() * 170;
      particlesRef.current.push({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 60,
        life: 0.45 + Math.random() * 0.25,
        maxLife: 0.7,
        color,
        size: 3 + Math.random() * 3,
      });
    }
  }, []);

  const spawnFloatingText = useCallback((x: number, y: number, text: string, color: string) => {
    textsRef.current.push({
      x,
      y,
      vy: -48,
      text,
      color,
      life: 1.0,
    });
  }, []);

  const triggerJump = useCallback(() => {
    if (pausedRef.current || modalOpenRef.current) return;
    playerRef.current.jumpBufferTimer = 0.14;
    keysRef.current.jumpHeld = true;
  }, []);

  const releaseJump = useCallback(() => {
    keysRef.current.jumpHeld = false;
    if (playerRef.current.vy < -220) {
      playerRef.current.vy *= 0.55;
    }
  }, []);

  const triggerPeck = useCallback(() => {
    if (pausedRef.current || modalOpenRef.current) return;
    const p = playerRef.current;
    if (p.peckCooldown <= 0) {
      p.peckTimer = 0.22;
      p.peckCooldown = 0.34;
      // Small forward micro-dash on peck
      p.vx = p.facing * Math.max(Math.abs(p.vx), 240);
      soundFX.playPeck();
      spawnParticles(
        p.x + p.w / 2 + p.facing * 32,
        p.y + 14,
        '#67e8f9',
        6
      );
    }
  }, [spawnParticles]);

  // Keyboard listeners
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (modalOpenRef.current) return;

      if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
        setPaused((prev) => !prev);
        return;
      }

      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        keysRef.current.left = true;
      }
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        keysRef.current.right = true;
      }
      if (e.key === 'Shift') {
        keysRef.current.run = true;
      }
      if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        if (!e.repeat) triggerJump();
      }
      if (e.key === 'f' || e.key === 'F' || e.key === 'x' || e.key === 'X' || e.key === 'j' || e.key === 'J') {
        e.preventDefault();
        if (!e.repeat) triggerPeck();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        keysRef.current.left = false;
      }
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        keysRef.current.right = false;
      }
      if (e.key === 'Shift') {
        keysRef.current.run = false;
      }
      if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        releaseJump();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [releaseJump, triggerJump, triggerPeck]);

  // Handle Question Answer submission
  const handleQuestionAnswer = useCallback(
    (chosenOption: number, isCorrect: boolean) => {
      if (activeQuestionIdx === null) return;
      const qb = courseRef.current.questionBlocks[activeQuestionIdx];
      const q = questions[activeQuestionIdx];
      if (!qb || !q) return;

      qb.answered = true;
      qb.wasCorrect = isCorrect;

      statsRef.current.answersLog.push({
        question: q,
        chosen: chosenOption,
        isCorrect,
      });

      if (isCorrect) {
        soundFX.playCorrect();
        statsRef.current.correctCount += 1;
        setCorrectCount(statsRef.current.correctCount);
        setCombo((c) => {
          const next = c + 1;
          const pts = 100 + Math.min(50, c * 15);
          statsRef.current.score += pts;
          setScore(statsRef.current.score);
          spawnFloatingText(qb.x + qb.w / 2, qb.y - 12, `+${pts} BENAR!`, '#34d399');
          return next;
        });
        spawnParticles(qb.x + qb.w / 2, qb.y + qb.h / 2, '#34d399', 18);
        spawnParticles(qb.x + qb.w / 2, qb.y + qb.h / 2, '#fbbf24', 12);
      } else {
        soundFX.playWrong();
        setCombo(0);
        spawnFloatingText(qb.x + qb.w / 2, qb.y - 12, `Jawab: ${q.answer}`, '#fbbf24');
      }

      const done = courseRef.current.questionBlocks.filter((b) => b.answered).length;
      setAnsweredCount(done);
      setActiveQuestionIdx(null);
      // Clear held keys so player doesn't run blindly after modal closes
      keysRef.current.left = false;
      keysRef.current.right = false;
    },
    [activeQuestionIdx, questions, spawnFloatingText, spawnParticles]
  );

  // Main 60fps Game Loop
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const rawDt = (now - lastTime) / 1000;
      lastTime = now;
      const dt = Math.min(0.035, Math.max(0.001, rawDt));

      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');

      if (!pausedRef.current && !modalOpenRef.current) {
        timeRef.current += dt;
        const p = playerRef.current;
        const c = courseRef.current;

        // Timers
        if (p.peckTimer > 0) p.peckTimer = Math.max(0, p.peckTimer - dt);
        if (p.peckCooldown > 0) p.peckCooldown = Math.max(0, p.peckCooldown - dt);
        if (p.invincibleTimer > 0) p.invincibleTimer = Math.max(0, p.invincibleTimer - dt);
        if (p.coyoteTimer > 0) p.coyoteTimer = Math.max(0, p.coyoteTimer - dt);
        if (p.jumpBufferTimer > 0) p.jumpBufferTimer = Math.max(0, p.jumpBufferTimer - dt);

        // Horizontal movement (Walk vs Run)
        p.isRunning = keysRef.current.run || runToggleMobile;
        const targetSpeed = p.isRunning ? RUN_SPEED : WALK_SPEED;
        let moveDir = 0;
        if (keysRef.current.left) moveDir -= 1;
        if (keysRef.current.right) moveDir += 1;

        if (moveDir !== 0) {
          p.facing = moveDir > 0 ? 1 : -1;
          const accel = p.onGround ? 1800 : 1200;
          const targetVx = moveDir * targetSpeed;
          if (p.vx < targetVx) p.vx = Math.min(targetVx, p.vx + accel * dt);
          else if (p.vx > targetVx) p.vx = Math.max(targetVx, p.vx - accel * dt);
        } else {
          const friction = p.onGround ? 1900 : 600;
          if (p.vx > 0) p.vx = Math.max(0, p.vx - friction * dt);
          else if (p.vx < 0) p.vx = Math.min(0, p.vx + friction * dt);
        }

        // Tail flare smoothly reacts to speed / airborne / peck
        const desiredFlare =
          !p.onGround || p.isRunning || p.peckTimer > 0 ? 1 : Math.abs(p.vx) > 20 ? 0.45 : 0.15;
        p.tailFlare += (desiredFlare - p.tailFlare) * Math.min(1, dt * 10);
        p.animTime += dt;

        // Jump execution with coyote time & jump buffer
        if (p.jumpBufferTimer > 0 && (p.onGround || p.coyoteTimer > 0)) {
          p.vy = JUMP_VELOCITY;
          p.onGround = false;
          p.coyoteTimer = 0;
          p.jumpBufferTimer = 0;
          soundFX.playJump();
          spawnParticles(p.x + p.w / 2, p.y + p.h, '#22d3ee', 6);
        }

        // Gravity
        p.vy = Math.min(780, p.vy + GRAVITY * dt);

        // Horizontal Move & Platform Collision
        p.x += p.vx * dt;
        p.x = Math.max(8, Math.min(c.worldWidth - p.w - 8, p.x));

        for (const plat of c.platforms) {
          if (
            p.x < plat.x + plat.w &&
            p.x + p.w > plat.x &&
            p.y + 4 < plat.y + plat.h &&
            p.y + p.h - 4 > plat.y
          ) {
            if (p.vx > 0) p.x = plat.x - p.w;
            else if (p.vx < 0) p.x = plat.x + plat.w;
            p.vx = 0;
          }
        }

        // Vertical Move & Platform Collision
        const prevBottom = p.y + p.h;
        p.y += p.vy * dt;
        const wasOnGround = p.onGround;
        p.onGround = false;

        for (const plat of c.platforms) {
          if (p.x + 4 < plat.x + plat.w && p.x + p.w - 4 > plat.x) {
            // Landing on top
            if (p.vy >= 0 && prevBottom <= plat.y + 12 && p.y + p.h >= plat.y) {
              p.y = plat.y - p.h;
              p.vy = 0;
              p.onGround = true;
              p.coyoteTimer = 0.11;
            } else if (
              plat.kind === 'floating' &&
              p.vy < 0 &&
              p.y <= plat.y + plat.h &&
              p.y + p.h > plat.y + plat.h
            ) {
              // Bonk floating platform underside
              p.y = plat.y + plat.h;
              p.vy = 20;
            }
          }
        }

        if (wasOnGround && !p.onGround && p.vy >= 0) {
          p.coyoteTimer = 0.11;
        }

        // Fall into gap rescue
        if (p.y > CANVAS_H + 60) {
          soundFX.playHurt();
          const nextHearts = heartsRef.current - 1;
          heartsRef.current = nextHearts;
          setHearts(nextHearts);
          statsRef.current.heartsRemaining = nextHearts;

          if (nextHearts <= 0) {
            onGameOver({ ...statsRef.current });
            return;
          }

          // Respawn on nearest safe ground behind player
          const safePlat =
            [...c.platforms]
              .reverse()
              .find((pl) => pl.kind === 'ground' && pl.x <= p.x) || c.platforms[0];
          p.x = Math.max(safePlat.x + 24, Math.min(safePlat.x + safePlat.w - 60, p.x - 110));
          p.y = safePlat.y - p.h - 20;
          p.vx = 0;
          p.vy = 0;
          p.invincibleTimer = 1.4;
          spawnFloatingText(p.x + p.w / 2, p.y, 'Hati-hati!', '#fb7185');
        }

        // Question Block bump animation & collision trigger
        for (const qb of c.questionBlocks) {
          if (qb.bumpOffset < 0) {
            qb.bumpOffset = Math.min(0, qb.bumpOffset + dt * 75);
          }
          if (qb.answered) continue;

          // Mario-style hit from below OR touching the block
          const overlaps =
            p.x < qb.x + qb.w + 4 &&
            p.x + p.w > qb.x - 4 &&
            p.y < qb.y + qb.h + 6 &&
            p.y + p.h > qb.y - 4;

          if (overlaps) {
            qb.bumpOffset = -12;
            if (p.vy < 0 && p.y < qb.y + qb.h) {
              p.vy = 40;
            }
            soundFX.playBlockOpen();
            setActiveQuestionIdx(qb.index);
            break;
          }
        }

        // Peacock Coins collection
        for (const coin of c.coins) {
          if (coin.collected) continue;
          const dx = p.x + p.w / 2 - coin.x;
          const dy = p.y + p.h / 2 - coin.y;
          if (dx * dx + dy * dy < 32 * 32) {
            coin.collected = true;
            soundFX.playCoin();
            statsRef.current.coinsCollected += 1;
            statsRef.current.score += 20;
            setCoinsCollected(statsRef.current.coinsCollected);
            setScore(statsRef.current.score);
            spawnParticles(coin.x, coin.y, '#fbbf24', 8);
            spawnFloatingText(coin.x, coin.y - 10, '+20', '#fde047');
          }
        }

        // Snakes AI, Peck Hitbox, Stomp & Damage
        const peckBox =
          p.peckTimer > 0
            ? {
                x: p.facing === 1 ? p.x + p.w - 4 : p.x - 38,
                y: p.y - 2,
                w: 42,
                h: p.h + 4,
              }
            : null;

        for (const snake of c.snakes) {
          if (!snake.alive) {
            if (snake.defeatTimer > 0) {
              snake.defeatTimer = Math.max(0, snake.defeatTimer - dt);
            }
            continue;
          }

          // Patrol movement
          snake.x += snake.vx * dt;
          if (snake.x <= snake.minX) {
            snake.x = snake.minX;
            snake.vx = Math.abs(snake.vx);
            snake.facing = 1;
          } else if (snake.x >= snake.maxX) {
            snake.x = snake.maxX;
            snake.vx = -Math.abs(snake.vx);
            snake.facing = -1;
          }

          // 1. Check Peck Defeat
          if (
            peckBox &&
            peckBox.x < snake.x + snake.w &&
            peckBox.x + peckBox.w > snake.x &&
            peckBox.y < snake.y + snake.h &&
            peckBox.y + peckBox.h > snake.y
          ) {
            snake.alive = false;
            snake.defeatType = 'peck';
            snake.defeatTimer = 0.55;
            soundFX.playStomp();
            statsRef.current.snakesDefeated += 1;
            statsRef.current.score += 50;
            setSnakesDefeated(statsRef.current.snakesDefeated);
            setScore(statsRef.current.score);
            spawnParticles(snake.x + snake.w / 2, snake.y + 10, '#fbbf24', 14);
            spawnFloatingText(snake.x + snake.w / 2, snake.y - 8, 'PATUK! +50', '#67e8f9');
            continue;
          }

          // 2. Check Player Body Overlap (Stomp vs Hurt)
          const hitSnake =
            p.x + 6 < snake.x + snake.w - 4 &&
            p.x + p.w - 6 > snake.x + 4 &&
            p.y + 4 < snake.y + snake.h &&
            p.y + p.h > snake.y + 2;

          if (hitSnake) {
            const isStomp = p.vy > 0 && prevBottom <= snake.y + 20;
            if (isStomp) {
              snake.alive = false;
              snake.defeatType = 'stomp';
              snake.defeatTimer = 0.55;
              p.vy = -395; // Mario bounce!
              p.onGround = false;
              soundFX.playStomp();
              statsRef.current.snakesDefeated += 1;
              statsRef.current.score += 50;
              setSnakesDefeated(statsRef.current.snakesDefeated);
              setScore(statsRef.current.score);
              spawnParticles(snake.x + snake.w / 2, snake.y + 12, '#34d399', 14);
              spawnFloatingText(snake.x + snake.w / 2, snake.y - 10, 'INJAK! +50', '#34d399');
            } else if (p.invincibleTimer <= 0) {
              // Hurt peacock
              soundFX.playHurt();
              p.invincibleTimer = 1.4;
              p.vy = -260;
              p.vx = (p.x < snake.x ? -1 : 1) * 200;
              const nextHearts = heartsRef.current - 1;
              heartsRef.current = nextHearts;
              setHearts(nextHearts);
              statsRef.current.heartsRemaining = nextHearts;
              spawnParticles(p.x + p.w / 2, p.y + p.h / 2, '#fb7185', 10);
              spawnFloatingText(p.x + p.w / 2, p.y - 10, '-1 Hati!', '#fb7185');

              if (nextHearts <= 0) {
                onGameOver({ ...statsRef.current });
                return;
              }
            }
          }
        }

        // Update particles & floating texts
        particlesRef.current = particlesRef.current.filter((pt) => {
          pt.life -= dt;
          pt.x += pt.vx * dt;
          pt.y += pt.vy * dt;
          pt.vy += 380 * dt;
          return pt.life > 0;
        });

        textsRef.current = textsRef.current.filter((ft) => {
          ft.life -= dt;
          ft.y += ft.vy * dt;
          return ft.life > 0;
        });

        // Camera smooth follow
        const targetCamX = Math.max(
          0,
          Math.min(c.worldWidth - CANVAS_W, p.x - CANVAS_W * 0.34)
        );
        camXRef.current += (targetCamX - camXRef.current) * Math.min(1, dt * 8);

        // Check Finish Gate
        const answeredNow = c.questionBlocks.filter((b) => b.answered).length;
        if (!finishedTriggeredRef.current && Math.abs(p.x + p.w / 2 - c.finishX) < 38) {
          if (answeredNow >= questions.length) {
            finishedTriggeredRef.current = true;
            soundFX.playLevelComplete();
            // Bonus for remaining hearts
            statsRef.current.score += heartsRef.current * 50;
            onLevelComplete({ ...statsRef.current });
            return;
          } else if (Math.floor(timeRef.current * 2) % 3 === 0 && textsRef.current.length < 3) {
            spawnFloatingText(
              c.finishX,
              c.groundY - 120,
              `Jawab ${questions.length - answeredNow} soal lagi!`,
              '#fde047'
            );
          }
        }
      }

      // RENDER FRAME
      if (ctx) {
        const c = courseRef.current;
        const camX = camXRef.current;
        const t = timeRef.current;

        drawIsometricSkyAndBg(ctx, CANVAS_W, CANVAS_H, camX, t);

        for (const plat of c.platforms) {
          drawIsometricPlatform(ctx, plat, camX);
        }

        const answeredNow = c.questionBlocks.filter((b) => b.answered).length;
        drawFinishGate(
          ctx,
          c.finishX,
          c.groundY,
          camX,
          answeredNow >= questions.length,
          questions.length - answeredNow,
          t
        );

        for (const coin of c.coins) {
          drawPeacockCoin(ctx, coin, camX, t);
        }

        for (const qb of c.questionBlocks) {
          drawQuestionBlock(ctx, qb, camX, t);
        }

        for (const snake of c.snakes) {
          drawSnake(ctx, snake, camX, t);
        }

        drawRoboticPeacock(ctx, playerRef.current, camX, t);
        drawParticlesAndTexts(ctx, particlesRef.current, textsRef.current, camX);
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [onGameOver, onLevelComplete, questions.length, runToggleMobile, spawnFloatingText, spawnParticles]);

  const jumpToNextUnanswered = () => {
    const nextBlock = courseRef.current.questionBlocks.find((b) => !b.answered);
    if (nextBlock) {
      playerRef.current.x = Math.max(20, nextBlock.x - 110);
      playerRef.current.y = courseRef.current.groundY - playerRef.current.h - 10;
      playerRef.current.vx = 0;
      playerRef.current.vy = 0;
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-3 px-2 py-2 sm:px-4 sm:py-4">
      {/* Top HUD Bar */}
      <div className="iso-card flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-cyan-400/35 bg-[#072236]/95 px-3 py-2.5 sm:px-5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onExitToLevels}
            className="rounded-xl border border-slate-600 bg-slate-800/80 p-2 text-slate-200 transition hover:bg-slate-700"
            title="Kembali ke Pilih Level"
          >
            <Home className="h-4 w-4" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-amber-400/20 px-2 py-0.5 text-[11px] font-black text-amber-300 uppercase">
                {mode === 'addition' ? 'Penjumlahan' : 'Pengurangan'} • Lv.{levelInfo.level}
              </span>
              <span className="hidden text-xs font-bold text-cyan-200 sm:inline">
                {levelInfo.title}
              </span>
            </div>
            {/* Mini 10-question progress dots */}
            <div className="mt-1.5 flex items-center gap-1">
              {course.questionBlocks.map((qb) => (
                <div
                  key={qb.index}
                  title={`Soal ${qb.index + 1}`}
                  className={`h-2.5 w-4 rounded-full transition-all sm:w-5 ${
                    qb.answered
                      ? qb.wasCorrect
                        ? 'bg-emerald-400 shadow-[0_0_6px_#34d399]'
                        : 'bg-orange-400'
                      : 'bg-slate-700'
                  }`}
                />
              ))}
              <span className="ml-1.5 text-xs font-extrabold text-cyan-200">
                {answeredCount}/10 Soal
              </span>
            </div>
          </div>
        </div>

        {/* Center/Right Stats */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          {/* Hearts */}
          <div className="flex items-center gap-1 rounded-xl border border-rose-400/30 bg-rose-950/50 px-2.5 py-1.5">
            {[0, 1, 2].map((i) => (
              <Heart
                key={i}
                className={`h-4 w-4 transition ${
                  i < hearts ? 'fill-rose-500 text-rose-400' : 'text-slate-600'
                }`}
              />
            ))}
          </div>

          {/* Score & Combo */}
          <div className="flex items-center gap-2 rounded-xl border border-amber-400/30 bg-amber-950/40 px-3 py-1.5 text-xs font-extrabold text-amber-200">
            <Sparkles className="h-3.5 w-3.5 text-amber-300" />
            <span>{score} Poin</span>
            {combo >= 2 && (
              <span className="rounded bg-emerald-500 px-1.5 py-0.5 text-[10px] text-slate-950">
                {combo}x!
              </span>
            )}
          </div>

          {/* Snakes & Coins */}
          <div className="hidden items-center gap-2 rounded-xl border border-emerald-400/30 bg-emerald-950/40 px-2.5 py-1.5 text-xs font-bold text-emerald-200 md:flex">
            <span>🐍 {snakesDefeated}</span>
            <span className="text-slate-500">|</span>
            <span>💎 {coinsCollected}</span>
          </div>

          {/* Audio & Pause */}
          <button
            type="button"
            onClick={onToggleMute}
            className="rounded-xl border border-cyan-500/30 bg-cyan-950/60 p-2 text-cyan-200 hover:bg-cyan-900/70"
            title={muted ? 'Nyalakan Suara' : 'Matikan Suara'}
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={() => setPaused((v) => !v)}
            className="rounded-xl border border-cyan-500/30 bg-cyan-950/60 p-2 text-cyan-200 hover:bg-cyan-900/70"
            title="Jeda Game"
          >
            {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Main Isometric Game Canvas */}
      <div className="relative overflow-hidden rounded-3xl border-2 border-amber-400/60 bg-[#051526] shadow-[0_12px_36px_rgba(0,0,0,0.6)]">
        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          className="block h-auto w-full select-none"
        />

        {/* Quick helper button if near end with skipped question */}
        {answeredCount < 10 && (
          <button
            type="button"
            onClick={jumpToNextUnanswered}
            className="absolute top-3 right-3 rounded-full border border-cyan-400/40 bg-slate-900/75 px-3 py-1 text-[11px] font-bold text-cyan-200 backdrop-blur transition hover:bg-cyan-900/80"
          >
            Ke Soal Berikutnya →
          </button>
        )}

        {/* Pause Overlay */}
        {paused && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm">
            <div className="iso-card w-full max-w-xs rounded-3xl border-2 border-cyan-400/60 bg-[#08273e] p-6 text-center">
              <h3 className="font-display mb-2 text-2xl font-bold text-amber-300">Game Dijeda</h3>
              <p className="mb-5 text-xs text-cyan-100/80">
                Sudah menjawab {answeredCount} dari 10 soal ({correctCount} benar).
              </p>
              <div className="flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => setPaused(false)}
                  className="iso-btn-emerald flex items-center justify-center gap-2 rounded-xl bg-emerald-500 py-2.5 font-extrabold text-slate-950"
                >
                  <Play className="h-4 w-4" /> Lanjut Main
                </button>
                <button
                  type="button"
                  onClick={onExitToLevels}
                  className="flex items-center justify-center gap-2 rounded-xl border border-slate-600 bg-slate-800 py-2.5 text-sm font-bold text-slate-200 hover:bg-slate-700"
                >
                  <RotateCcw className="h-4 w-4" /> Pilih Level Lain
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Controls Bar: Touch buttons for Tablets/Phones + Keyboard Legend for Desktop */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-cyan-500/25 bg-[#071f33]/90 px-3 py-2.5 sm:px-4">
        {/* Left/Right & Run */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onPointerDown={() => { keysRef.current.left = true; }}
            onPointerUp={() => { keysRef.current.left = false; }}
            onPointerLeave={() => { keysRef.current.left = false; }}
            className="iso-btn-cyan flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-600 text-white active:bg-cyan-500"
            aria-label="Jalan Kiri"
          >
            <ArrowLeft className="h-6 w-6" />
          </button>
          <button
            type="button"
            onPointerDown={() => { keysRef.current.right = true; }}
            onPointerUp={() => { keysRef.current.right = false; }}
            onPointerLeave={() => { keysRef.current.right = false; }}
            className="iso-btn-cyan flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-600 text-white active:bg-cyan-500"
            aria-label="Jalan Kanan"
          >
            <ArrowRight className="h-6 w-6" />
          </button>
          <button
            type="button"
            onClick={() => setRunToggleMobile((r) => !r)}
            className={`flex h-12 items-center gap-1.5 rounded-2xl border-2 px-3.5 text-xs font-black transition ${
              runToggleMobile
                ? 'border-amber-300 bg-amber-400 text-slate-950 shadow-[0_4px_0_#b45309]'
                : 'border-cyan-500/40 bg-slate-800 text-cyan-200'
            }`}
          >
            <Zap className="h-4 w-4" />
            Lari {runToggleMobile ? 'ON' : 'OFF'}
          </button>
        </div>

        {/* Desktop Keyboard Hint */}
        <div className="hidden text-center text-xs font-semibold text-cyan-200/80 lg:block">
          <span className="mr-3"><strong>← → / A D</strong>: Jalan</span>
          <span className="mr-3"><strong>Shift</strong>: Lari</span>
          <span className="mr-3"><strong>Spasi / W</strong>: Lompat (Injak Ular)</span>
          <span><strong>F / X</strong>: Patuk Ular</span>
        </div>

        {/* Action Buttons: Peck & Jump */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onPointerDown={triggerPeck}
            className="iso-btn-gold flex h-12 items-center gap-1.5 rounded-2xl bg-gradient-to-b from-amber-400 to-amber-500 px-4 text-sm font-black text-slate-950"
          >
            <Swords className="h-5 w-5" />
            Patuk
          </button>
          <button
            type="button"
            onPointerDown={triggerJump}
            onPointerUp={releaseJump}
            onPointerLeave={releaseJump}
            className="iso-btn-emerald flex h-12 items-center gap-1.5 rounded-2xl bg-gradient-to-b from-emerald-400 to-emerald-600 px-4 text-sm font-black text-slate-950"
          >
            <ArrowUp className="h-5 w-5" />
            Lompat
          </button>
        </div>
      </div>

      {/* Interactive Math Question Modal */}
      {activeQuestionIdx !== null && questions[activeQuestionIdx] && (
        <QuestionModal
          question={questions[activeQuestionIdx]}
          questionIndex={activeQuestionIdx}
          totalQuestions={questions.length}
          onAnswer={handleQuestionAnswer}
        />
      )}
    </div>
  );
};
