import {
  FloatingText,
  Particle,
  PeacockCoin,
  Platform,
  PlayerState,
  QuestionBlock,
  SnakeEnemy,
} from '../types/game';

const ISO_DX = 14;
const ISO_DY = -10;

export function drawIsometricSkyAndBg(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  camX: number,
  time: number
) {
  // Deep peacock sapphire-emerald twilight gradient
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, '#051526');
  grad.addColorStop(0.5, '#092b42');
  grad.addColorStop(1, '#0c4352');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Subtle isometric grid lines in sky
  ctx.save();
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.05)';
  ctx.lineWidth = 1;
  const gridStep = 64;
  const offset = (camX * 0.15) % gridStep;
  for (let x = -height; x < width + height; x += gridStep) {
    ctx.beginPath();
    ctx.moveTo(x - offset, 0);
    ctx.lineTo(x - offset + height * 0.85, height);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x - offset, height);
    ctx.lineTo(x - offset + height * 0.85, 0);
    ctx.stroke();
  }
  ctx.restore();

  // Giant glowing peacock mandala sun/orb in far background
  const orbX = width * 0.78 - (camX * 0.03) % 200;
  const orbY = 96;
  const orbGrad = ctx.createRadialGradient(orbX, orbY, 8, orbX, orbY, 110);
  orbGrad.addColorStop(0, 'rgba(34, 211, 238, 0.35)');
  orbGrad.addColorStop(0.5, 'rgba(16, 185, 129, 0.12)');
  orbGrad.addColorStop(1, 'rgba(16, 185, 129, 0)');
  ctx.fillStyle = orbGrad;
  ctx.beginPath();
  ctx.arc(orbX, orbY, 110, 0, Math.PI * 2);
  ctx.fill();

  // Concentric golden mandala rings
  ctx.save();
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.22)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(orbX, orbY, 44, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 + time * 0.08;
    ctx.beginPath();
    ctx.moveTo(orbX + Math.cos(a) * 46, orbY + Math.sin(a) * 46);
    ctx.lineTo(orbX + Math.cos(a) * 62, orbY + Math.sin(a) * 62);
    ctx.stroke();
  }
  ctx.restore();

  // Parallax far isometric temple silhouettes
  const farSpan = 260;
  const farStart = -((camX * 0.18) % farSpan) - farSpan;
  for (let x = farStart; x < width + farSpan; x += farSpan) {
    const h = 110 + ((Math.abs(Math.round(x + camX * 0.18)) * 13) % 65);
    const baseY = height - 80;
    // Left face
    ctx.fillStyle = 'rgba(8, 36, 56, 0.75)';
    ctx.fillRect(x, baseY - h, 86, h);
    // Isometric right face
    ctx.fillStyle = 'rgba(5, 24, 40, 0.85)';
    ctx.beginPath();
    ctx.moveTo(x + 86, baseY - h);
    ctx.lineTo(x + 114, baseY - h - 18);
    ctx.lineTo(x + 114, baseY - 18);
    ctx.lineTo(x + 86, baseY);
    ctx.closePath();
    ctx.fill();
    // Top face
    ctx.fillStyle = 'rgba(16, 185, 129, 0.18)';
    ctx.beginPath();
    ctx.moveTo(x, baseY - h);
    ctx.lineTo(x + 28, baseY - h - 18);
    ctx.lineTo(x + 114, baseY - h - 18);
    ctx.lineTo(x + 86, baseY - h);
    ctx.closePath();
    ctx.fill();

    // Glowing cyan window slots
    ctx.fillStyle = 'rgba(34, 211, 238, 0.25)';
    ctx.fillRect(x + 20, baseY - h + 22, 12, 22);
    ctx.fillRect(x + 48, baseY - h + 22, 12, 22);
  }

  // Stylized geometric peacock clouds
  const cloudSpan = 340;
  const cloudStart = -((camX * 0.28) % cloudSpan) - cloudSpan;
  for (let i = 0; i < 6; i++) {
    const cx = cloudStart + i * cloudSpan + 80;
    const cy = 62 + (i % 3) * 38;
    ctx.save();
    ctx.fillStyle = 'rgba(186, 230, 253, 0.11)';
    ctx.beginPath();
    ctx.roundRect(cx, cy, 88, 22, 11);
    ctx.roundRect(cx + 18, cy - 12, 48, 22, 11);
    ctx.fill();
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.18)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  }
}

export function drawIsometricPlatform(
  ctx: CanvasRenderingContext2D,
  p: Platform,
  camX: number
) {
  const x = p.x - camX;
  const y = p.y;
  const w = p.w;
  const h = p.h;

  if (x + w + ISO_DX < -40 || x > ctx.canvas.width + 40) return;

  ctx.save();

  // 1. Isometric Top Face (parallelogram)
  const topGrad = ctx.createLinearGradient(x, y + ISO_DY, x, y);
  if (p.kind === 'pillar') {
    topGrad.addColorStop(0, '#fbbf24');
    topGrad.addColorStop(1, '#d97706');
  } else {
    topGrad.addColorStop(0, '#34d399');
    topGrad.addColorStop(1, '#059669');
  }
  ctx.fillStyle = topGrad;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + ISO_DX, y + ISO_DY);
  ctx.lineTo(x + w + ISO_DX, y + ISO_DY);
  ctx.lineTo(x + w, y);
  ctx.closePath();
  ctx.fill();

  // Top face golden rim
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // 2. Isometric Right Side Extrusion
  ctx.fillStyle = p.kind === 'pillar' ? '#082f49' : '#062c3d';
  ctx.beginPath();
  ctx.moveTo(x + w, y);
  ctx.lineTo(x + w + ISO_DX, y + ISO_DY);
  ctx.lineTo(x + w + ISO_DX, y + h + ISO_DY);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fill();

  // 3. Front Face
  const frontGrad = ctx.createLinearGradient(x, y, x, y + h);
  if (p.kind === 'pillar') {
    frontGrad.addColorStop(0, '#0e7490');
    frontGrad.addColorStop(1, '#082f49');
  } else if (p.kind === 'floating') {
    frontGrad.addColorStop(0, '#0f766e');
    frontGrad.addColorStop(1, '#0a2e38');
  } else {
    frontGrad.addColorStop(0, '#0e4d64');
    frontGrad.addColorStop(0.3, '#0a364a');
    frontGrad.addColorStop(1, '#061f2e');
  }
  ctx.fillStyle = frontGrad;
  ctx.fillRect(x, y, w, h);

  // Golden top lip on front face
  ctx.fillStyle = p.kind === 'pillar' ? '#f59e0b' : '#10b981';
  ctx.fillRect(x, y, w, 6);
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(x, y + 6, w, 2);

  // Peacock ocelli (eye-spot) decorative tiles along ground / platforms
  const tileStep = 48;
  for (let tx = x + 22; tx < x + w - 16; tx += tileStep) {
    if (h >= 24) {
      const cy = y + Math.min(20, h * 0.55);
      // Diamond peacock motif
      ctx.fillStyle = 'rgba(34, 211, 238, 0.22)';
      ctx.beginPath();
      ctx.moveTo(tx, cy - 6);
      ctx.lineTo(tx + 8, cy);
      ctx.lineTo(tx, cy + 6);
      ctx.lineTo(tx - 8, cy);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = 'rgba(251, 191, 36, 0.55)';
      ctx.beginPath();
      ctx.arc(tx, cy, 2.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Front border
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.35)';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(x, y, w, h);

  ctx.restore();
}

export function drawQuestionBlock(
  ctx: CanvasRenderingContext2D,
  qb: QuestionBlock,
  camX: number,
  time: number
) {
  const x = qb.x - camX;
  const bob = qb.answered ? 0 : Math.sin(time * 3.5 + qb.index) * 3.5;
  const y = qb.y + bob + qb.bumpOffset;
  const w = qb.w;
  const h = qb.h;
  const d = 10;

  if (x + w + d < -20 || x > ctx.canvas.width + 20) return;

  ctx.save();

  // Glow aura if unanswered
  if (!qb.answered) {
    const aura = ctx.createRadialGradient(x + w / 2, y + h / 2, 6, x + w / 2, y + h / 2, 46);
    aura.addColorStop(0, 'rgba(251, 191, 36, 0.38)');
    aura.addColorStop(1, 'rgba(34, 211, 238, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(x + w / 2, y + h / 2, 46, 0, Math.PI * 2);
    ctx.fill();
  }

  // Top isometric face
  ctx.fillStyle = qb.answered
    ? qb.wasCorrect
      ? '#34d399'
      : '#fb923c'
    : '#fde047';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + d, y - d * 0.7);
  ctx.lineTo(x + w + d, y - d * 0.7);
  ctx.lineTo(x + w, y);
  ctx.closePath();
  ctx.fill();

  // Right isometric side
  ctx.fillStyle = qb.answered
    ? qb.wasCorrect
      ? '#047857'
      : '#c2410c'
    : '#b45309';
  ctx.beginPath();
  ctx.moveTo(x + w, y);
  ctx.lineTo(x + w + d, y - d * 0.7);
  ctx.lineTo(x + w + d, y + h - d * 0.7);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fill();

  // Front face
  const faceGrad = ctx.createLinearGradient(x, y, x, y + h);
  if (qb.answered) {
    if (qb.wasCorrect) {
      faceGrad.addColorStop(0, '#10b981');
      faceGrad.addColorStop(1, '#065f46');
    } else {
      faceGrad.addColorStop(0, '#f97316');
      faceGrad.addColorStop(1, '#9a3412');
    }
  } else {
    faceGrad.addColorStop(0, '#fbbf24');
    faceGrad.addColorStop(1, '#d97706');
  }
  ctx.fillStyle = faceGrad;
  ctx.fillRect(x, y, w, h);

  // Inner sapphire medallion
  ctx.fillStyle = qb.answered ? 'rgba(6, 40, 58, 0.45)' : '#0b3553';
  ctx.beginPath();
  ctx.roundRect(x + 6, y + 6, w - 12, h - 12, 8);
  ctx.fill();

  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);

  // Text: "?" or checkmark
  ctx.fillStyle = qb.answered ? '#ecfdf5' : '#fde047';
  ctx.font = 'bold 24px Fredoka, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(qb.answered ? (qb.wasCorrect ? '✓' : '!') : '?', x + w / 2, y + h / 2 + 1);

  // Question index pill above block
  ctx.fillStyle = '#061a2b';
  ctx.beginPath();
  ctx.roundRect(x + w / 2 - 19, y - 24, 38, 17, 8);
  ctx.fill();
  ctx.strokeStyle = qb.answered ? '#34d399' : '#22d3ee';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  ctx.fillStyle = '#e0f2fe';
  ctx.font = 'bold 11px Nunito, sans-serif';
  ctx.fillText(`No.${qb.index + 1}`, x + w / 2, y - 15);

  ctx.restore();
}

export function drawPeacockCoin(
  ctx: CanvasRenderingContext2D,
  coin: PeacockCoin,
  camX: number,
  time: number
) {
  if (coin.collected) return;
  const cx = coin.x - camX;
  const cy = coin.y + Math.sin(time * 4 + coin.bobOffset) * 4;
  if (cx < -30 || cx > ctx.canvas.width + 30) return;

  ctx.save();
  ctx.translate(cx, cy);
  const spinScale = 0.65 + 0.35 * Math.abs(Math.cos(time * 3.2 + coin.bobOffset));
  ctx.scale(spinScale, 1);

  // Outer golden diamond
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.moveTo(0, -13);
  ctx.lineTo(11, 0);
  ctx.lineTo(0, 13);
  ctx.lineTo(-11, 0);
  ctx.closePath();
  ctx.fill();

  // Inner cyan peacock ocellus gem
  ctx.fillStyle = '#06b6d4';
  ctx.beginPath();
  ctx.arc(0, 0, 6, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(0, 0, 2.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#cffafe';
  ctx.beginPath();
  ctx.arc(-1.5, -1.5, 1.3, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function drawSnake(
  ctx: CanvasRenderingContext2D,
  snake: SnakeEnemy,
  camX: number,
  time: number
) {
  const sx = snake.x - camX;
  const sy = snake.y;
  if (sx + snake.w < -40 || sx > ctx.canvas.width + 40) return;

  ctx.save();

  if (!snake.alive) {
    if (snake.defeatTimer <= 0) {
      ctx.restore();
      return;
    }
    ctx.globalAlpha = Math.min(1, snake.defeatTimer * 2);
    if (snake.defeatType === 'stomp') {
      // Squashed flat on the ground
      ctx.translate(sx + snake.w / 2, sy + snake.h - 4);
      ctx.scale(1.25, 0.3);
      ctx.translate(-(sx + snake.w / 2), -(sy + snake.h - 4));
    } else {
      // Knocked spinning upward from peck
      const progress = 1 - snake.defeatTimer / 0.55;
      ctx.translate(sx + snake.w / 2, sy + snake.h / 2 - progress * 65);
      ctx.rotate(progress * 6 * snake.facing);
      ctx.translate(-(sx + snake.w / 2), -(sy + snake.h / 2));
    }
  }

  const cx = sx + snake.w / 2;
  const baseY = sy + snake.h;
  const dir = snake.facing;

  const bodyMain = snake.variant === 'crimson' ? '#e11d48' : '#10b981';
  const bodyDark = snake.variant === 'crimson' ? '#881337' : '#065f46';
  const bellyCol = '#fde047';

  // Undulating coils behind head
  const segments = 5;
  for (let i = segments - 1; i >= 0; i--) {
    const segX = cx - dir * (i * 9.5 + 4);
    const wave = snake.alive ? Math.sin(time * 8 + snake.slitherPhase + i * 0.9) * 3 : 0;
    const segY = baseY - 10 + wave - (i === 0 ? 4 : 0);
    const radius = 10 - i * 1.1;

    ctx.fillStyle = i % 2 === 0 ? bodyMain : bodyDark;
    ctx.beginPath();
    ctx.arc(segX, segY, radius, 0, Math.PI * 2);
    ctx.fill();

    // Mechanical/scale highlight
    ctx.fillStyle = bellyCol;
    ctx.beginPath();
    ctx.arc(segX, segY + radius * 0.45, radius * 0.42, 0, Math.PI);
    ctx.fill();
  }

  // Raised cobra-like head
  const headX = cx + dir * 13;
  const headBob = snake.alive ? Math.sin(time * 7 + snake.slitherPhase) * 2.5 : 0;
  const headY = baseY - 21 + headBob;

  // Flicking forked tongue
  if (snake.alive && Math.sin(time * 10 + snake.id) > 0.2) {
    ctx.strokeStyle = '#fb7185';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(headX + dir * 10, headY + 2);
    ctx.lineTo(headX + dir * 19, headY + 2);
    ctx.lineTo(headX + dir * 23, headY - 2);
    ctx.moveTo(headX + dir * 19, headY + 2);
    ctx.lineTo(headX + dir * 23, headY + 6);
    ctx.stroke();
  }

  // Head shape
  ctx.fillStyle = bodyMain;
  ctx.beginPath();
  ctx.ellipse(headX, headY, 13, 10, dir * -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Angry glowing eyes
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(headX + dir * 4, headY - 3, 3.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(headX + dir * 5, headY - 3, 1.7, 0, Math.PI * 2);
  ctx.fill();

  // Angry eyebrow
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(headX + dir * 1, headY - 7);
  ctx.lineTo(headX + dir * 8, headY - 5);
  ctx.stroke();

  ctx.restore();
}

export function drawRoboticPeacock(
  ctx: CanvasRenderingContext2D,
  player: PlayerState,
  camX: number,
  time: number
) {
  const px = player.x - camX;
  const py = player.y;

  // Blink while invincible after hit
  if (player.invincibleTimer > 0 && Math.floor(player.invincibleTimer * 16) % 2 === 0) {
    return;
  }

  ctx.save();

  // Ground shadow
  if (player.onGround) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.beginPath();
    ctx.ellipse(px + player.w / 2, py + player.h + 1, 20, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const centerX = px + player.w / 2;
  const centerY = py + player.h / 2;

  ctx.translate(centerX, centerY);
  ctx.scale(player.facing, 1);

  const speedNorm = Math.min(1, Math.abs(player.vx) / 280);
  const walkCycle = player.onGround && speedNorm > 0.05 ? Math.sin(player.animTime * (player.isRunning ? 18 : 12)) : 0;
  const bodyBob = player.onGround && speedNorm > 0.05 ? Math.abs(walkCycle) * -3 : 0;
  const peckActive = player.peckTimer > 0;
  const peckLunge = peckActive ? Math.sin((player.peckTimer / 0.22) * Math.PI) * 14 : 0;

  // 1. FANNED MECHANICAL PEACOCK TAIL (behind body, inspired by reference image!)
  const fanSpread = 0.55 + player.tailFlare * 0.45 + (peckActive ? 0.25 : 0);
  const featherCount = 7;
  ctx.save();
  ctx.translate(-10, 4 + bodyBob);
  for (let i = 0; i < featherCount; i++) {
    const t = i / (featherCount - 1); // 0..1
    const angle = -Math.PI * 0.92 + (t - 0.5) * Math.PI * 0.85 * fanSpread - 0.15;
    const len = 34 + (1 - Math.abs(t - 0.5) * 1.4) * 12;

    const fx = Math.cos(angle) * len;
    const fy = Math.sin(angle) * len;

    // Golden mechanical strut
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(fx, fy);
    ctx.stroke();

    // Feather teardrop blade (teal/emerald)
    ctx.save();
    ctx.translate(fx, fy);
    ctx.rotate(angle + Math.PI / 2);

    ctx.fillStyle = i % 2 === 0 ? '#0d9488' : '#0284c7';
    ctx.beginPath();
    ctx.ellipse(0, 0, 6.2, 9.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fcd34d';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Glowing cyan ocellus eye-spot
    ctx.fillStyle = '#22d3ee';
    ctx.beginPath();
    ctx.arc(0, -1, 3.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(0, -1, 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  // 2. ARTICULATED SILVER ROBOT LEGS & CLAWS
  const drawLeg = (hipOffset: number, phase: number, back: boolean) => {
    ctx.save();
    ctx.translate(hipOffset, 12 + bodyBob);
    const swing = player.onGround ? phase * (player.isRunning ? 0.55 : 0.4) : -0.35;
    ctx.rotate(swing);

    // Thigh
    ctx.strokeStyle = back ? '#64748b' : '#cbd5e1';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-2, 9);
    ctx.lineTo(2, 17);
    ctx.stroke();

    // Mechanical knee joint
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(-2, 9, 2.7, 0, Math.PI * 2);
    ctx.fill();

    // Robot claw foot
    ctx.strokeStyle = back ? '#94a3b8' : '#e2e8f0';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(2, 17);
    ctx.lineTo(8, 18);
    ctx.moveTo(2, 17);
    ctx.lineTo(-3, 18);
    ctx.stroke();

    ctx.restore();
  };

  drawLeg(-2, -walkCycle, true);
  drawLeg(4, walkCycle, false);

  // 3. SEGMENTED TEAL & GOLD ROBOTIC TORSO
  ctx.save();
  ctx.translate(0, bodyBob);

  // Main chest armor
  const bodyGrad = ctx.createLinearGradient(-12, -10, 14, 14);
  bodyGrad.addColorStop(0, '#06b6d4');
  bodyGrad.addColorStop(0.55, '#0284c7');
  bodyGrad.addColorStop(1, '#0f766e');
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.ellipse(0, 4, 14, 11, -0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // Wing shoulder armor plate (silver + blue feathers)
  ctx.fillStyle = '#e2e8f0';
  ctx.beginPath();
  ctx.arc(-2, 3, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0f766e';
  ctx.beginPath();
  ctx.ellipse(-6, 6, 9, 4.5, -0.2, 0, Math.PI * 2);
  ctx.fill();

  // Glowing cyan chest core line
  ctx.strokeStyle = '#67e8f9';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(5, -1);
  ctx.lineTo(11, 5);
  ctx.stroke();

  // 4. NECK, HEAD, CREST & GOLDEN BEAK (lunges forward on PECK!)
  ctx.save();
  ctx.translate(peckLunge, peckActive ? 3 : 0);

  // Segmented neck
  ctx.fillStyle = '#0891b2';
  ctx.beginPath();
  ctx.roundRect(4, -15, 9, 16, 4);
  ctx.fill();
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Head
  ctx.fillStyle = '#0284c7';
  ctx.beginPath();
  ctx.arc(10, -17, 8.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#67e8f9';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // 3-feather royal crest crown
  for (let c = -1; c <= 1; c++) {
    const cx = 6 + c * 3.5;
    const cy = -28 - (c === 0 ? 3 : 0);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(8, -24);
    ctx.lineTo(cx, cy);
    ctx.stroke();

    ctx.fillStyle = '#22d3ee';
    ctx.beginPath();
    ctx.arc(cx, cy, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Glowing Cyan Robotic Eye
  ctx.fillStyle = '#67e8f9';
  ctx.beginPath();
  ctx.arc(12.5, -18, 3.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(13.2, -18.6, 1.1, 0, Math.PI * 2);
  ctx.fill();

  // Golden Mechanical Beak
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.moveTo(17, -19);
  ctx.lineTo(29, -15);
  ctx.lineTo(17, -12);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#b45309';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Peck energy shockwave arc when pecking!
  if (peckActive) {
    ctx.strokeStyle = '#67e8f9';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(28, -14, 14, -0.7, 0.7);
    ctx.stroke();

    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(33, -14, 10, -0.6, 0.6);
    ctx.stroke();
  }

  ctx.restore(); // end head
  ctx.restore(); // end torso bob

  // Running speed booster aura
  if (player.isRunning && Math.abs(player.vx) > 200) {
    ctx.strokeStyle = `rgba(34, 211, 238, ${0.35 + 0.25 * Math.sin(time * 20)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-28, -4);
    ctx.lineTo(-42, -4);
    ctx.moveTo(-25, 8);
    ctx.lineTo(-38, 8);
    ctx.stroke();
  }

  ctx.restore();
}

export function drawFinishGate(
  ctx: CanvasRenderingContext2D,
  finishX: number,
  groundY: number,
  camX: number,
  allAnswered: boolean,
  remaining: number,
  time: number
) {
  const gx = finishX - camX;
  if (gx < -140 || gx > ctx.canvas.width + 140) return;

  ctx.save();

  // Glowing golden peacock fan arch behind gate
  const fanRadius = 68;
  const fanCenterY = groundY - 82;
  for (let i = 0; i < 9; i++) {
    const angle = -Math.PI + (i / 8) * Math.PI;
    const fx = gx + Math.cos(angle) * fanRadius;
    const fy = fanCenterY + Math.sin(angle) * fanRadius;

    ctx.strokeStyle = allAnswered ? '#fbbf24' : 'rgba(251, 191, 36, 0.35)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(gx, fanCenterY);
    ctx.lineTo(fx, fy);
    ctx.stroke();

    ctx.fillStyle = allAnswered ? (i % 2 === 0 ? '#10b981' : '#22d3ee') : '#334155';
    ctx.beginPath();
    ctx.arc(fx, fy, 9, 0, Math.PI * 2);
    ctx.fill();
  }

  // Twin Isometric Pillars
  for (const offset of [-42, 26]) {
    ctx.fillStyle = '#0e7490';
    ctx.fillRect(gx + offset, groundY - 96, 18, 96);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(gx + offset - 2, groundY - 102, 22, 8);
  }

  // Portal energy curtain when unlocked
  if (allAnswered) {
    const pulse = 0.45 + 0.25 * Math.sin(time * 5);
    const pGrad = ctx.createLinearGradient(gx - 24, groundY - 90, gx + 24, groundY);
    pGrad.addColorStop(0, `rgba(34, 211, 238, ${pulse})`);
    pGrad.addColorStop(1, `rgba(16, 185, 129, ${pulse})`);
    ctx.fillStyle = pGrad;
    ctx.fillRect(gx - 24, groundY - 90, 48, 90);
  }

  // Floating sign above gate
  ctx.fillStyle = '#061a2b';
  ctx.beginPath();
  ctx.roundRect(gx - 56, groundY - 178, 112, 28, 10);
  ctx.fill();
  ctx.strokeStyle = allAnswered ? '#34d399' : '#fbbf24';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = allAnswered ? '#6ee7b7' : '#fde047';
  ctx.font = 'bold 12px Fredoka, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(
    allAnswered ? 'GERBANG FINISH!' : `Sisa ${remaining} Soal`,
    gx,
    groundY - 164
  );

  ctx.restore();
}

export function drawParticlesAndTexts(
  ctx: CanvasRenderingContext2D,
  particles: Particle[],
  texts: FloatingText[],
  camX: number
) {
  for (const pt of particles) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(pt.x - camX, pt.y, pt.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  for (const ft of texts) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, ft.life * 1.4);
    ctx.font = 'bold 16px Fredoka, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#041421';
    ctx.fillText(ft.text, ft.x - camX + 1.5, ft.y + 1.5);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x - camX, ft.y);
    ctx.restore();
  }
}
