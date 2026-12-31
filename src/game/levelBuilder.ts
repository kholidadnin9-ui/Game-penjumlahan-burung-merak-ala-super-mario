import { LevelInfo, PeacockCoin, Platform, QuestionBlock, SnakeEnemy } from '../types/game';

export interface BuiltLevel {
  worldWidth: number;
  groundY: number;
  platforms: Platform[];
  questionBlocks: QuestionBlock[];
  snakes: SnakeEnemy[];
  coins: PeacockCoin[];
  finishX: number;
}

export function buildLevelCourse(levelInfo: LevelInfo): BuiltLevel {
  const groundY = 420;
  const platforms: Platform[] = [];
  const questionBlocks: QuestionBlock[] = [];
  const snakes: SnakeEnemy[] = [];
  const coins: PeacockCoin[] = [];

  const level = levelInfo.level;
  const zoneWidth = 460;
  const startOffset = 320;
  const totalZones = 10;
  const finishX = startOffset + totalZones * zoneWidth + 240;
  const worldWidth = finishX + 360;

  // Build ground segments with safe Mario-style gaps on higher levels
  // Keep zone 0 safe, and keep gaps easy for kids (85-115px)
  let cursorX = 0;
  for (let z = 0; z < totalZones; z++) {
    const segEnd = startOffset + (z + 1) * zoneWidth;
    // Place occasional short gaps after zone 1 in levels >= 2
    const hasGap = level >= 2 && z % 3 === 2 && z < 9;
    if (hasGap) {
      const gapWidth = level >= 4 ? 105 : 85;
      const midX = segEnd - 150;
      platforms.push({
        x: cursorX,
        y: groundY,
        w: midX - cursorX,
        h: 120,
        kind: 'ground',
      });
      // Add an isometric floating bridge helper above the gap on level 2-3
      if (level <= 3) {
        platforms.push({
          x: midX - 10,
          y: groundY - 75,
          w: gapWidth + 20,
          h: 22,
          kind: 'floating',
        });
      }
      // Coins in an arc over the gap
      for (let c = 0; c < 3; c++) {
        coins.push({
          id: coins.length + 1,
          x: midX + (c * gapWidth) / 2,
          y: groundY - 125 - (c === 1 ? 26 : 0),
          collected: false,
          bobOffset: c * 0.7,
        });
      }
      cursorX = midX + gapWidth;
    }
  }
  // Final ground stretch to end of world
  platforms.push({
    x: cursorX,
    y: groundY,
    w: worldWidth - cursorX,
    h: 120,
    kind: 'ground',
  });

  // Add 10 Question Blocks (1 per zone) + Mario-style platforms, pillars, and coins
  for (let i = 0; i < totalZones; i++) {
    const zoneCenter = startOffset + i * zoneWidth + 170;
    const isElevated = i % 2 === 1;
    const blockY = isElevated ? groundY - 175 : groundY - 125;

    // Platform under/near elevated block so kids can jump or climb easily
    if (isElevated) {
      platforms.push({
        x: zoneCenter - 115,
        y: groundY - 82,
        w: 170,
        h: 24,
        kind: 'floating',
      });
      // Extra coin on the elevated platform
      coins.push({
        id: coins.length + 1,
        x: zoneCenter - 80,
        y: groundY - 124,
        collected: false,
        bobOffset: i * 0.5,
      });
    } else {
      // Optional high bonus platform with coins
      platforms.push({
        x: zoneCenter + 95,
        y: groundY - 110,
        w: 120,
        h: 22,
        kind: 'floating',
      });
      coins.push({
        id: coins.length + 1,
        x: zoneCenter + 130,
        y: groundY - 150,
        collected: false,
        bobOffset: i * 0.9,
      });
      coins.push({
        id: coins.length + 1,
        x: zoneCenter + 175,
        y: groundY - 150,
        collected: false,
        bobOffset: i * 0.9 + 0.5,
      });
    }

    // Isometric temple pillar between some zones
    if (i % 3 === 1) {
      platforms.push({
        x: zoneCenter + 145,
        y: groundY - 62,
        w: 58,
        h: 62,
        kind: 'pillar',
      });
    }

    questionBlocks.push({
      index: i,
      x: zoneCenter,
      y: blockY,
      w: 52,
      h: 52,
      answered: false,
      bumpOffset: 0,
    });

    // Place welcoming coins leading toward the block
    coins.push({
      id: coins.length + 1,
      x: zoneCenter - 150,
      y: groundY - 46,
      collected: false,
      bobOffset: i * 0.4,
    });
  }

  // Place Snakes patrolling along safe ground stretches between question blocks
  const desiredSnakes = levelInfo.snakeCount;
  const baseSpeed = levelInfo.snakeSpeed;
  const candidateZones = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

  for (let s = 0; s < desiredSnakes; s++) {
    const z = candidateZones[Math.floor((s * candidateZones.length) / desiredSnakes)];
    const patrolCenter = startOffset + z * zoneWidth + 60;

    // Ensure snake sits on an actual ground segment
    const groundSeg = platforms.find(
      (p) => p.kind === 'ground' && patrolCenter > p.x + 70 && patrolCenter < p.x + p.w - 70
    );

    if (groundSeg) {
      const minX = Math.max(groundSeg.x + 28, patrolCenter - 105);
      const maxX = Math.min(groundSeg.x + groundSeg.w - 78, patrolCenter + 105);
      if (maxX - minX >= 60) {
        snakes.push({
          id: s + 1,
          x: (minX + maxX) / 2,
          y: groundY - 34,
          w: 56,
          h: 34,
          vx: (s % 2 === 0 ? 1 : -1) * baseSpeed,
          minX,
          maxX,
          facing: s % 2 === 0 ? 1 : -1,
          alive: true,
          defeatTimer: 0,
          variant: s % 3 === 0 ? 'crimson' : 'emerald',
          slitherPhase: s * 1.3,
        });
      }
    }
  }

  // Staircase steps near the Finish Peacock Gate (classic Mario end!)
  for (let step = 0; step < 3; step++) {
    platforms.push({
      x: finishX - 210 + step * 44,
      y: groundY - (step + 1) * 34,
      w: 44,
      h: (step + 1) * 34,
      kind: 'step',
    });
  }

  return {
    worldWidth,
    groundY,
    platforms,
    questionBlocks,
    snakes,
    coins,
    finishX,
  };
}
