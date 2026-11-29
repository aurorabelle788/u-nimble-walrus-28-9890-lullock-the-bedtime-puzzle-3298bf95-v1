// The painting: a night sky, a sleepy moon, and the dial with its petals.
// Everything is drawn on one canvas with soft shapes and a low-contrast
// palette, and a dark veil settles over the scene as the dial nears its rest.
import { PALETTE, TAU } from './config.js';
import { alignmentError, overlayDarkness, petalAngles, targetAngles } from './puzzle.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_BREATHE = 'breathe';

/** A four-point sparkle, the shape the target stars take. */
function sparklePath(ctx, x, y, r) {
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x + r * 0.18, y - r * 0.18, x + r, y);
  ctx.quadraticCurveTo(x + r * 0.18, y + r * 0.18, x, y + r);
  ctx.quadraticCurveTo(x - r * 0.18, y + r * 0.18, x - r, y);
  ctx.quadraticCurveTo(x - r * 0.18, y - r * 0.18, x, y - r);
  ctx.closePath();
}

/** A soft leaf petal, pointed outward, drawn at the origin pointing up. */
function petalPath(ctx, length, width) {
  ctx.beginPath();
  ctx.moveTo(0, -length / 2);
  ctx.quadraticCurveTo(width, -length * 0.15, 0, length / 2);
  ctx.quadraticCurveTo(-width, -length * 0.15, 0, -length / 2);
  ctx.closePath();
}

/** Build the renderer and its one seeded star field. */
export function createRenderer(canvas, random) {
  const ctx = canvas.getContext('2d');
  const stars = [];
  for (let i = 0; i < 90; i += 1) {
    stars.push({
      x: random(),
      y: random() * 0.85,
      r: 0.6 + random() * 1.6,
      phase: random() * TAU,
      speed: 0.25 + random() * 0.5,
    });
  }

  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.floor(canvas.clientWidth * dpr);
    canvas.height = Math.floor(canvas.clientHeight * dpr);
  }

  function text(lines, cx, top, size, color, weight) {
    ctx.fillStyle = color;
    ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    lines.forEach((line, i) => {
      ctx.fillText(line, cx, top + i * size * 1.35);
    });
  }

  function drawSky(w, h, dim, time) {
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, PALETTE.skyTop);
    sky.addColorStop(1, PALETTE.skyBottom);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);
    for (const star of stars) {
      const twinkle = 0.55 + 0.45 * Math.sin(time * star.speed + star.phase);
      ctx.globalAlpha = Math.max(0.08, twinkle * (1 - dim * 0.55));
      ctx.fillStyle = PALETTE.star;
      ctx.beginPath();
      ctx.arc(star.x * w, star.y * h, star.r, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawMoonFace(cx, cy, r, dim) {
    const glow = ctx.createRadialGradient(cx, cy, r * 0.2, cx, cy, r * 2.1);
    glow.addColorStop(0, 'rgba(242, 231, 201, 0.28)');
    glow.addColorStop(1, 'rgba(242, 231, 201, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 2.1, 0, TAU);
    ctx.fill();

    const face = ctx.createRadialGradient(cx - r * 0.25, cy - r * 0.3, r * 0.1, cx, cy, r);
    face.addColorStop(0, PALETTE.moon);
    face.addColorStop(1, PALETTE.moonShade);
    ctx.fillStyle = face;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, TAU);
    ctx.fill();

    // Closed eyes and a small resting mouth: a moon already half asleep.
    ctx.strokeStyle = 'rgba(90, 74, 52, 0.75)';
    ctx.lineWidth = Math.max(2, r * 0.045);
    ctx.lineCap = 'round';
    const eyeY = cy - r * 0.08;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(cx + side * r * 0.34, eyeY + r * 0.12, r * 0.16, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(cx, cy + r * 0.42, r * 0.14, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
    void dim;
  }

  function drawDial(cx, cy, radius, puzzle, time) {
    // The fixed track and its waiting stars.
    ctx.strokeStyle = PALETTE.ring;
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = Math.max(2, radius * 0.012);
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, TAU);
    ctx.stroke();
    ctx.globalAlpha = 1;

    const error = alignmentError(puzzle.angle);
    const nearness = 1 - Math.min(1, error / 0.85);
    const targets = targetAngles();
    targets.forEach((angle, i) => {
      const x = cx + Math.cos(angle) * radius;
      const y = cy + Math.sin(angle) * radius;
      const pulse = 0.6 + 0.4 * Math.sin(time * 0.8 + i * 2.1);
      ctx.globalAlpha = 0.45 + 0.55 * nearness * pulse;
      ctx.fillStyle = PALETTE.target;
      sparklePath(ctx, x, y, radius * 0.075);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    // The turning ring, carrying its petals.
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(puzzle.angle);
    ctx.strokeStyle = 'rgba(233, 228, 210, 0.5)';
    ctx.lineWidth = Math.max(2, radius * 0.01);
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.82, 0, TAU);
    ctx.stroke();
    const petals = petalAngles();
    petals.forEach((angle, i) => {
      ctx.save();
      ctx.rotate(angle);
      ctx.translate(0, -radius * 0.82);
      ctx.rotate(Math.PI);
      const glow = puzzle.settled ? 0.9 : 0.35 + 0.65 * nearness;
      ctx.shadowColor = PALETTE.petalGlow;
      ctx.shadowBlur = radius * 0.12 * glow + (puzzle.settleGlow || 0) * radius * 0.25;
      ctx.fillStyle = PALETTE.petal;
      petalPath(ctx, radius * 0.34, radius * 0.11);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = 'rgba(247, 236, 194, 0.8)';
      ctx.lineWidth = Math.max(1, radius * 0.008);
      ctx.beginPath();
      ctx.moveTo(0, -radius * 0.13);
      ctx.lineTo(0, radius * 0.13);
      ctx.stroke();
      ctx.restore();
      void i;
    });
    ctx.restore();

    // A small handle dot on the ring, so the turning is easy to follow.
    const handleAngle = puzzle.angle;
    ctx.fillStyle = PALETTE.moon;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(handleAngle) * radius * 0.82, cy + Math.sin(handleAngle) * radius * 0.82, radius * 0.035, 0, TAU);
    ctx.fill();
  }

  function drawBreathing(w, h, cx, cy, breath, dim) {
    const base = Math.min(w, h) * 0.16;
    const spread = Math.min(w, h) * 0.09;
    const radius = base + spread * breath.size;
    ctx.globalAlpha = 0.9 - dim * 0.25;
    const halo = ctx.createRadialGradient(cx, cy, radius * 0.4, cx, cy, radius * 1.9);
    halo.addColorStop(0, 'rgba(205, 214, 242, 0.3)');
    halo.addColorStop(1, 'rgba(205, 214, 242, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 1.9, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(205, 214, 242, 0.24)';
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = PALETTE.breathe;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, TAU);
    ctx.stroke();
    ctx.globalAlpha = 1;

    const label = breath.done
      ? 'Good night.'
      : breath.phase === 'in'
        ? 'Breathe in…'
        : 'Breathe out…';
    text([label], cx, cy - radius - 76, Math.round(Math.min(w, h) * 0.052), PALETTE.text, 400);
    if (breath.done) {
      text(['The dial is still. The night is yours.'], cx, cy + radius + 36, Math.round(Math.min(w, h) * 0.024), PALETTE.textSoft, 400);
      text(['Press Space or click to begin again, whenever you like.'], cx, cy + radius + 76, Math.round(Math.min(w, h) * 0.02), PALETTE.textSoft, 400);
    } else {
      text([`breath ${breath.count} of ${breath.total} — slow, all the way down`], cx, cy + radius + 36, Math.round(Math.min(w, h) * 0.022), PALETTE.textSoft, 400);
    }
  }

  return {
    resize,
    /** Paint the whole scene for `screen` at the current puzzle state. */
    draw(puzzle, screen, breath, time) {
      const w = canvas.width;
      const h = canvas.height;
      if (w === 0 || h === 0) return;
      const dim = puzzle.dim;
      const cx = w / 2;
      const cy = h * 0.48;
      const radius = Math.min(w, h) * 0.29;

      drawSky(w, h, dim, time);
      if (screen === SCREEN_BREATHE) {
        // The closing cue is dark by design, so its circle and words are
        // painted on top of the dark, never veiled by it.
        ctx.fillStyle = 'rgba(4, 6, 16, 0.45)';
        ctx.fillRect(0, 0, w, h);
        drawBreathing(w, h, cx, h * 0.48, breath, dim);
      } else {
        drawMoonFace(cx, cy, radius * 0.52, dim);
        drawDial(cx, cy, radius, puzzle, time);
        // The veil: the scene darkens smoothly as the dial nears its rest.
        // The words are painted after it, so they stay readable in the dark.
        const darkness = overlayDarkness(puzzle);
        if (darkness > 0) {
          ctx.fillStyle = `rgba(4, 6, 16, ${darkness.toFixed(3)})`;
          ctx.fillRect(0, 0, w, h);
        }
        if (screen === SCREEN_TITLE) {
          text(['Lullock'], cx, h * 0.06, Math.round(Math.min(w, h) * 0.085), PALETTE.text, 500);
          text(['a bedtime puzzle that dims you to sleep'], cx, h * 0.06 + Math.round(Math.min(w, h) * 0.105), Math.round(Math.min(w, h) * 0.026), PALETTE.textSoft, 400);
          text(['Drag the dial, slowly — or hold an arrow key.'], cx, h * 0.86, Math.round(Math.min(w, h) * 0.024), PALETTE.text, 400);
          text(['Turn until each petal meets its star. No score. No timer. Just the turning, and then sleep.'], cx, h * 0.86 + Math.round(Math.min(w, h) * 0.034), Math.round(Math.min(w, h) * 0.02), PALETTE.textSoft, 400);
        } else {
          const error = alignmentError(puzzle.angle);
          const hint = puzzle.settled
            ? 'Settled. Rest now — breathe with the circle.'
            : error < 0.25
              ? 'Nearly there… keep turning, slowly.'
              : 'Turn the dial until each petal meets its star.';
          text([hint], cx, h * 0.86, Math.round(Math.min(w, h) * 0.024), PALETTE.text, 400);
          text(['the light dims and the hum quiets as you near'], cx, h * 0.86 + Math.round(Math.min(w, h) * 0.034), Math.round(Math.min(w, h) * 0.02), PALETTE.textSoft, 400);
        }
      }
      ctx.fillStyle = PALETTE.textSoft;
      ctx.font = `${Math.round(Math.min(w, h) * 0.018)}px Georgia, serif`;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'bottom';
      ctx.fillText('M — sound on / off', w - 18, h - 14);
      ctx.textAlign = 'left';
      ctx.fillText('Lullock', 18, h - 14);
    },
  };
}
