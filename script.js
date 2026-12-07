(() => {
  'use strict';

  // -----------------------------
  // DOM & Media Query References
  // -----------------------------
  const canvas = document.getElementById('sceneCanvas');
  const ctx = canvas.getContext('2d', { alpha: false });

  const introWrapper = document.getElementById('introWrapper');
  const introHint = document.getElementById('introHint');
  const startFlowerBtn = document.getElementById('startFlowerBtn');
  const startFlowerImg = document.getElementById('startFlowerImg');

  const loveMessage = document.querySelector('.love-message');
  const celebrationMessage = document.querySelector('.celebration-message');
  const sceneControls = document.getElementById('sceneControls');
  const replayBtn = document.getElementById('replayBtn');
  const playPauseBtn = document.getElementById('playPauseBtn');
  const playPauseLabel = document.getElementById('playPauseLabel');
  const iconPause = playPauseBtn?.querySelector('.icon-pause');
  const iconPlay = playPauseBtn?.querySelector('.icon-play');
  const speedBtn = document.getElementById('speedBtn');
  const speedLabel = document.getElementById('speedLabel');
  const soundBtn = document.getElementById('soundBtn');
  const iconSoundOff = soundBtn?.querySelector('.icon-sound-off');
  const iconSoundOn = soundBtn?.querySelector('.icon-sound-on');
  const sceneStatus = document.getElementById('sceneStatus');
  const themeMeta = document.querySelector('meta[name="theme-color"]');

  const secretDialog = document.getElementById('secretDialog');
  const modalCloseBtn = document.getElementById('modalCloseBtn');
  const passwordForm = document.getElementById('passwordForm');
  const passwordInput = document.getElementById('secret-password');
  const modalTitle = document.getElementById('modal-title');
  const modalText = document.getElementById('modal-text');
  const modalError = document.getElementById('modalError');

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let prefersReducedMotion = reducedMotionQuery.matches;

  // -----------------------------
  // Timing & Phase Constants (s)
  // -----------------------------
  const PHASE = {
    SEED_FALL_END: 1.15,
    SEED_SETTLE_END: 1.65,
    COTYLEDON_START: 1.68,
    COTYLEDON_END: 2.55,
    STEM_START: 1.55,
    STEM_END: 3.80,
    BRANCH_START: 2.65,
    BRANCH_END: 4.05,
    BACK_LEAVES_START: 3.55,
    BACK_LEAVES_END: 4.65,
    BLOOM_START: 3.90,
    BLOOM_END: 7.25,
    SUNBEAM_START: 6.95,
    SUNBEAM_END: 8.05,
    HUD_REVEAL: 7.60,
    COMPLETE: 8.20,
  };

  const SPEED_STEPS = [0.75, 1, 1.5, 2];

  // -----------------------------
  // Color Palettes (Golden & Purple)
  // -----------------------------
  const PALETTES = {
    gold: {
      skyTop: [253, 246, 228],
      skyMid: [250, 234, 198],
      skyBottom: [244, 220, 174],
      sunCore: [255, 246, 206],
      sunHalo: [252, 212, 110],
      hillFar: [222, 211, 185],
      hillMid: [189, 197, 158],
      hillNear: [139, 166, 116],
      grassTop: [112, 148, 88],
      grassEdge: [78, 114, 64],
      soilRim: [122, 92, 64],
      soilTop: [96, 70, 48],
      soilDeep: [62, 43, 29],
      soilFleck: [148, 112, 78],
      rootTone: [126, 98, 68],
      stemDark: [45, 78, 51],
      stemMid: [73, 118, 75],
      stemTip: [114, 158, 102],
      leafDeep: [56, 94, 62],
      leafOlive: [77, 119, 77],
      leafSage: [106, 150, 99],
      leafLight: [144, 190, 125],
      cotyledon: [132, 182, 108],
      canopyCushion: [58, 92, 58],
      canopyGlow: [255, 222, 118],
      seedDark: [68, 42, 27],
      seedLight: [136, 94, 60],
      petalStops: ['#fff7ce', '#f8d557', '#df9b16'],
      flowerColors: [
        // 0: Golden sunflower
        { outer: '#df9d10', mid: '#f8d752', inner: '#fff3a8', core: '#6e3407', coreDark: '#3f1b02', pollen: 'rgba(255, 224, 122, 0.88)' },
        // 1: Warm amber / marigold
        { outer: '#c96f08', mid: '#f0a726', inner: '#ffd978', core: '#7a2f05', coreDark: '#471802', pollen: 'rgba(255, 212, 104, 0.9)' },
        // 2: Soft ivory-cream blossom
        { outer: '#e2c572', mid: '#fff3c4', inner: '#fffdf2', core: '#cc8312', coreDark: '#874c05', pollen: 'rgba(255, 248, 210, 0.92)' },
        // 3: Honey rosette gold
        { outer: '#d68b0a', mid: '#f5c438', inner: '#ffea8e', core: '#783804', coreDark: '#471e01', pollen: 'rgba(255, 232, 140, 0.88)' },
        // 4: Pale buttercream daisy
        { outer: '#dfbd5a', mid: '#faea9e', inner: '#fffbe6', core: '#d4860f', coreDark: '#8a4d04', pollen: 'rgba(255, 245, 195, 0.92)' },
        // 5: Rich saffron marigold
        { outer: '#cf7c0a', mid: '#f4b930', inner: '#ffe382', core: '#692a04', coreDark: '#3d1601', pollen: 'rgba(255, 220, 125, 0.9)' },
      ],
      moteColor: '255, 236, 158',
    },
    purple: {
      skyTop: [241, 233, 252],
      skyMid: [231, 216, 248],
      skyBottom: [219, 198, 242],
      sunCore: [255, 242, 252],
      sunHalo: [212, 174, 248],
      hillFar: [208, 195, 228],
      hillMid: [181, 166, 208],
      hillNear: [137, 132, 174],
      grassTop: [98, 126, 112],
      grassEdge: [70, 96, 86],
      soilRim: [106, 84, 96],
      soilTop: [84, 64, 74],
      soilDeep: [54, 40, 49],
      soilFleck: [134, 106, 120],
      rootTone: [118, 92, 106],
      stemDark: [46, 74, 62],
      stemMid: [72, 110, 88],
      stemTip: [110, 150, 118],
      leafDeep: [52, 84, 74],
      leafOlive: [72, 108, 94],
      leafSage: [98, 138, 116],
      leafLight: [132, 172, 142],
      cotyledon: [122, 168, 124],
      canopyCushion: [58, 72, 92],
      canopyGlow: [212, 168, 255],
      seedDark: [61, 41, 55],
      seedLight: [118, 84, 106],
      petalStops: ['#f6e6ff', '#c79df6', '#8d5ad4'],
      flowerColors: [
        { outer: '#7646bf', mid: '#b284f4', inner: '#ebd7ff', core: '#e6b13c', coreDark: '#96640d', pollen: 'rgba(255, 240, 185, 0.9)' },
        { outer: '#6333a8', mid: '#9c67e6', inner: '#dfbfff', core: '#efbe52', coreDark: '#9c6b12', pollen: 'rgba(255, 236, 175, 0.9)' },
        { outer: '#b89ad8', mid: '#f3e8ff', inner: '#fffbff', core: '#dfb046', coreDark: '#996a14', pollen: 'rgba(255, 246, 210, 0.92)' },
        { outer: '#703fb8', mid: '#ab78f0', inner: '#e6ceff', core: '#e2a634', coreDark: '#8c5a0a', pollen: 'rgba(255, 235, 175, 0.88)' },
        { outer: '#a380ce', mid: '#e9d6ff', inner: '#fdf8ff', core: '#e6b348', coreDark: '#966612', pollen: 'rgba(255, 244, 200, 0.9)' },
        { outer: '#5b2e9c', mid: '#915ad9', inner: '#d5b2ff', core: '#f0c056', coreDark: '#9a6810', pollen: 'rgba(255, 238, 180, 0.9)' },
      ],
      moteColor: '234, 204, 255',
    },
  };

  // -----------------------------
  // Simulation & Interaction State
  // -----------------------------
  const state = {
    mode: 'intro', // 'intro' | 'playing' | 'grown'
    paused: false,
    speedIndex: 1, // 1x
    speed: 1,
    soundEnabled: false,
    isPurple: false,
    themeBlend: 0,
    targetThemeBlend: 0,
    timeline: 0,
    windTime: 0,
    impactTriggered: false,
    hudShown: false,
    flowerStartPoint: null,
    pointer: { gust: 0 },
    lastFrameTime: 0,
    rafId: null,
  };

  const metrics = {
    width: window.innerWidth,
    height: window.innerHeight,
    dpr: Math.min(window.devicePixelRatio || 1, 2),
    centerX: window.innerWidth * 0.5,
    groundY: window.innerHeight * 0.84,
    plantScale: 1,
    heartCenterX: window.innerWidth * 0.5,
    heartCenterY: window.innerHeight * 0.35,
    heartRadius: 120,
    stemPoints: [],
    cotyledonAnchor: null,
    sideClusters: [],
    cradleTendrils: [],
    roots: [],
    grassBlades: [],
    baseTufts: [],
    soilFlecks: [],
    clouds: [],
    sunbeams: [],
    bokehOrbs: [],
    backLeaves: [],
    heartFlowers: [],
  };

  const particles = {
    soil: [],
    sparkles: [],
    petals: [],
    motes: [],
  };

  const spriteBanks = {
    gold: [],
    purple: [],
    petalGold: [],
    petalPurple: [],
  };

  // -----------------------------
  // Deterministic PRNG & Math Helpers
  // -----------------------------
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function rand() {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function lerpRgb(c1, c2, t) {
    const r = Math.round(lerp(c1[0], c2[0], t));
    const g = Math.round(lerp(c1[1], c2[1], t));
    const b = Math.round(lerp(c1[2], c2[2], t));
    return `rgb(${r}, ${g}, ${b})`;
  }

  function lerpRgba(c1, c2, t, alpha) {
    const r = Math.round(lerp(c1[0], c2[0], t));
    const g = Math.round(lerp(c1[1], c2[1], t));
    const b = Math.round(lerp(c1[2], c2[2], t));
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  function easeOutCubic(t) {
    const u = 1 - clamp(t, 0, 1);
    return 1 - u * u * u;
  }

  function easeInOutCubic(t) {
    const x = clamp(t, 0, 1);
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  }

  function easeOutBack(t, overshoot = 1.65) {
    const x = clamp(t, 0, 1) - 1;
    return 1 + (overshoot + 1) * x * x * x + overshoot * x * x;
  }

  function springPop(t) {
    const x = clamp(t, 0, 1);
    if (x === 0 || x === 1) return x;
    return 1 - Math.exp(-7.0 * x) * Math.cos(11.0 * x);
  }

  function phaseProgress(time, start, end) {
    return clamp((time - start) / (end - start), 0, 1);
  }

  function cubicBezierPoint(p0, p1, p2, p3, t) {
    const u = 1 - t;
    const tt = t * t;
    const uu = u * u;
    const uuu = uu * u;
    const ttt = tt * t;
    return {
      x: uuu * p0.x + 3 * uu * t * p1.x + 3 * u * tt * p2.x + ttt * p3.x,
      y: uuu * p0.y + 3 * uu * t * p1.y + 3 * u * tt * p2.y + ttt * p3.y,
    };
  }

  function cubicBezierTangent(p0, p1, p2, p3, t) {
    const u = 1 - t;
    return {
      x: 3 * u * u * (p1.x - p0.x) + 6 * u * t * (p2.x - p1.x) + 3 * t * t * (p3.x - p2.x),
      y: 3 * u * u * (p1.y - p0.y) + 6 * u * t * (p2.y - p1.y) + 3 * t * t * (p3.y - p2.y),
    };
  }

  // -----------------------------
  // Gentle Web Audio Soundscape
  // -----------------------------
  let audioCtx = null;
  const CHIME_NOTES = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];

  function ensureAudio() {
    if (!state.soundEnabled) return null;
    if (!audioCtx) {
      const AudioClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioClass) return null;
      audioCtx = new AudioClass();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playSoftThud() {
    const ac = ensureAudio();
    if (!ac) return;
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.15);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.08, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  function playBloomChime(index = 0) {
    const ac = ensureAudio();
    if (!ac) return;
    const now = ac.currentTime;
    const freq = CHIME_NOTES[index % CHIME_NOTES.length];
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.024, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + 0.44);
  }

  // -----------------------------
  // Offscreen Flower & Petal Sprites
  // -----------------------------
  function paintFlowerVariant(variant, scheme) {
    const size = 104;
    const off = document.createElement('canvas');
    off.width = size;
    off.height = size;
    const g = off.getContext('2d');
    const cx = size / 2;
    const cy = size / 2;

    const petalCount =
      variant === 0 ? 11 :
      variant === 1 ? 9 :
      variant === 2 ? 6 :
      variant === 3 ? 8 :
      variant === 4 ? 7 : 10;

    const outerRadius = variant === 2 || variant === 4 ? 34 : 39;
    const petalWidth =
      variant === 0 ? 8.2 :
      variant === 1 ? 10.6 :
      variant === 2 ? 12.2 :
      variant === 3 ? 11.4 :
      variant === 4 ? 9.6 : 9.4;

    g.save();
    g.translate(cx, cy);

    // Soft ambient contact shadow under whole blossom so overlapping flowers look 3D
    const ambientGrad = g.createRadialGradient(0, 3, outerRadius * 0.22, 0, 3, outerRadius * 1.15);
    ambientGrad.addColorStop(0, 'rgba(34, 24, 6, 0.28)');
    ambientGrad.addColorStop(0.65, 'rgba(34, 24, 6, 0.12)');
    ambientGrad.addColorStop(1, 'rgba(34, 24, 6, 0)');
    g.fillStyle = ambientGrad;
    g.beginPath();
    g.arc(0, 3, outerRadius * 1.15, 0, Math.PI * 2);
    g.fill();

    const drawRing = (count, radius, width, angleOffset) => {
      for (let i = 0; i < count; i += 1) {
        const angle = (i / count) * Math.PI * 2 + angleOffset;
        g.save();
        g.rotate(angle);

        g.shadowColor = 'rgba(42, 26, 6, 0.22)';
        g.shadowBlur = 4.5;
        g.shadowOffsetY = 1.8;

        const grad = g.createRadialGradient(0, -radius * 0.18, 2, 0, -radius * 0.62, radius * 0.9);
        grad.addColorStop(0, scheme.inner);
        grad.addColorStop(0.58, scheme.mid);
        grad.addColorStop(1, scheme.outer);

        g.fillStyle = grad;
        g.beginPath();
        g.moveTo(0, -3.5);
        g.bezierCurveTo(-width, -radius * 0.38, -width * 0.88, -radius * 0.95, 0, -radius);
        g.bezierCurveTo(width * 0.88, -radius * 0.95, width, -radius * 0.38, 0, -3.5);
        g.closePath();
        g.fill();

        // Delicate petal midrib highlight
        g.shadowColor = 'transparent';
        g.strokeStyle = 'rgba(255, 255, 255, 0.36)';
        g.lineWidth = 0.95;
        g.beginPath();
        g.moveTo(0, -7);
        g.lineTo(0, -radius * 0.72);
        g.stroke();

        g.restore();
      }
    };

    drawRing(petalCount, outerRadius, petalWidth, 0);

    // Double rosette variants for rich plush layering
    if (variant === 0 || variant === 3 || variant === 5) {
      drawRing(petalCount, outerRadius * 0.69, petalWidth * 0.8, Math.PI / petalCount);
    }

    // Recessed center disc with radial depth & pollen ring
    const coreRadius = variant === 2 || variant === 4 ? 9.5 : 11.8;
    const coreGrad = g.createRadialGradient(-2.8, -2.8, 1, 0, 0, coreRadius);
    coreGrad.addColorStop(0, scheme.core);
    coreGrad.addColorStop(0.75, scheme.coreDark);
    coreGrad.addColorStop(1, scheme.coreDark);

    g.shadowColor = 'rgba(28, 16, 4, 0.3)';
    g.shadowBlur = 4;
    g.fillStyle = coreGrad;
    g.beginPath();
    g.arc(0, 0, coreRadius, 0, Math.PI * 2);
    g.fill();

    // Inner stamen pollen dots
    g.shadowColor = 'transparent';
    g.fillStyle = scheme.pollen;
    const dotCount = 10;
    for (let d = 0; d < dotCount; d += 1) {
      const a = (d / dotCount) * Math.PI * 2;
      const dr = coreRadius * 0.64;
      g.beginPath();
      g.arc(Math.cos(a) * dr, Math.sin(a) * dr, 1.15, 0, Math.PI * 2);
      g.fill();
    }

    g.restore();
    return off;
  }

  function paintPetalSprite(stops, blurPx) {
    const size = 44;
    const off = document.createElement('canvas');
    off.width = size;
    off.height = size;
    const g = off.getContext('2d');

    g.save();
    g.translate(size / 2, size / 2);
    if (blurPx > 0) {
      g.filter = `blur(${blurPx}px)`;
    }

    const r = 11;
    const grad = g.createLinearGradient(-r, -r, r, r);
    grad.addColorStop(0, stops[0]);
    grad.addColorStop(0.55, stops[1]);
    grad.addColorStop(1, stops[2]);

    g.fillStyle = grad;
    g.beginPath();
    g.moveTo(0, -r);
    g.bezierCurveTo(r * 0.9, -r * 0.35, r * 0.85, r * 0.55, 0, r * 0.9);
    g.bezierCurveTo(-r * 0.85, r * 0.55, -r * 0.9, -r * 0.35, 0, -r);
    g.closePath();
    g.fill();
    g.restore();
    return off;
  }

  function buildSpriteBanks() {
    spriteBanks.gold = [];
    spriteBanks.purple = [];
    for (let v = 0; v < 6; v += 1) {
      spriteBanks.gold.push(paintFlowerVariant(v, PALETTES.gold.flowerColors[v]));
      spriteBanks.purple.push(paintFlowerVariant(v, PALETTES.purple.flowerColors[v]));
    }

    // 3 depth-of-field petal sprites: 0 = far sharp, 1 = mid, 2 = near soft-blurred
    spriteBanks.petalGold = [
      paintPetalSprite(PALETTES.gold.petalStops, 0),
      paintPetalSprite(PALETTES.gold.petalStops, 0.4),
      paintPetalSprite(PALETTES.gold.petalStops, 1.8),
    ];
    spriteBanks.petalPurple = [
      paintPetalSprite(PALETTES.purple.petalStops, 0),
      paintPetalSprite(PALETTES.purple.petalStops, 0.4),
      paintPetalSprite(PALETTES.purple.petalStops, 1.8),
    ];
  }

  // -----------------------------
  // Heart Shape & Botanical Layout
  // -----------------------------
  function heartParametric(theta) {
    const s = Math.sin(theta);
    const x = 16 * s * s * s;
    const y = -(
      13 * Math.cos(theta) -
      5 * Math.cos(2 * theta) -
      2 * Math.cos(3 * theta) -
      Math.cos(4 * theta)
    );
    return { x: x / 16.2, y: (y - 2.5) / 15.0 };
  }

  function buildHeartPolygon(samples = 96) {
    const poly = [];
    for (let i = 0; i < samples; i += 1) {
      poly.push(heartParametric((i / samples) * Math.PI * 2));
    }
    return poly;
  }

  function isPointInPolygon(px, py, poly) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i, i += 1) {
      const xi = poly[i].x;
      const yi = poly[i].y;
      const xj = poly[j].x;
      const yj = poly[j].y;
      const intersect = (yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi + 1e-9) + xi;
      if (intersect) inside = !inside;
    }
    return inside;
  }

  function minDistToPolygon(px, py, poly) {
    let minSq = Infinity;
    for (let i = 0; i < poly.length; i += 1) {
      const dx = poly[i].x - px;
      const dy = poly[i].y - py;
      const dSq = dx * dx + dy * dy;
      if (dSq < minSq) minSq = dSq;
    }
    return Math.sqrt(minSq);
  }

  function buildPlantAndHeartLayout() {
    const rand = mulberry32(160826);
    const w = metrics.width;
    const h = metrics.height;
    const isNarrow = w < 720;

    metrics.centerX = w * 0.5;
    metrics.groundY = Math.min(h - (isNarrow ? 88 : 94), h * 0.85);

    const topPadding = isNarrow ? 142 : 94;
    const availableHeight = Math.max(260, metrics.groundY - topPadding);
    const maxRadiusByWidth = w * (isNarrow ? 0.41 : 0.33);
    const maxRadiusByHeight = availableHeight * 0.325;
    metrics.heartRadius = clamp(Math.min(maxRadiusByWidth, maxRadiusByHeight), 92, 212);
    metrics.plantScale = metrics.heartRadius / 155;

    metrics.heartCenterX = metrics.centerX;
    metrics.heartCenterY = metrics.groundY - availableHeight * 0.63;

    // 1. Main Stem S-Curve (from soil up into heart base)
    const base = { x: metrics.centerX, y: metrics.groundY + 3 };
    const crownBase = {
      x: metrics.centerX,
      y: metrics.heartCenterY + metrics.heartRadius * 0.44,
    };
    const spanY = base.y - crownBase.y;
    const swayOffset = metrics.heartRadius * 0.28;

    const p0 = base;
    const p1 = { x: base.x - swayOffset * 0.9, y: base.y - spanY * 0.35 };
    const p2 = { x: base.x + swayOffset * 0.82, y: base.y - spanY * 0.70 };
    const p3 = crownBase;

    metrics.stemPoints = [];
    const steps = 64;
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const pt = cubicBezierPoint(p0, p1, p2, p3, t);
      const tan = cubicBezierTangent(p0, p1, p2, p3, t);
      const len = Math.hypot(tan.x, tan.y) || 1;
      metrics.stemPoints.push({
        t,
        x: pt.x,
        y: pt.y,
        nx: -tan.y / len,
        ny: tan.x / len,
        angle: Math.atan2(tan.y, tan.x),
      });
    }

    metrics.cotyledonAnchor = cubicBezierPoint(p0, p1, p2, p3, 0.21);

    // 2. Soft Curved Side Stem Clusters with Leaves & Tiny Buds (no bare straight sticks)
    const clusterConfigs = [
      { stemT: 0.42, dir: -1, reach: 0.25, lift: 0.14, delay: 0.0 },
      { stemT: 0.59, dir: 1, reach: 0.24, lift: 0.15, delay: 0.16 },
      { stemT: 0.74, dir: -1, reach: 0.22, lift: 0.13, delay: 0.28 },
    ];

    metrics.sideClusters = clusterConfigs.map((cfg) => {
      const start = cubicBezierPoint(p0, p1, p2, p3, cfg.stemT);
      const s = metrics.heartRadius;
      const c1 = { x: start.x + cfg.dir * 0.08 * s, y: start.y - 0.04 * s };
      const c2 = { x: start.x + cfg.dir * 0.18 * s, y: start.y - cfg.lift * 0.7 * s };
      const end = { x: start.x + cfg.dir * cfg.reach * s, y: start.y - cfg.lift * s };
      const pts = [];
      for (let i = 0; i <= 18; i += 1) {
        pts.push(cubicBezierPoint(start, c1, c2, end, i / 18));
      }
      const mid = cubicBezierPoint(start, c1, c2, end, 0.56);
      const tipAngle = Math.atan2(end.y - c2.y, end.x - c2.x);
      return {
        stemT: cfg.stemT,
        dir: cfg.dir,
        delay: cfg.delay,
        pts,
        mid,
        end,
        tipAngle,
      };
    });

    // 3. Delicate Calyx / Cradle Tendrils hugging the underside of the heart
    metrics.cradleTendrils = [
      { stemT: 0.88, side: -1, reachX: -0.44, reachY: -0.09, curl: 0.14, delay: 0.05 },
      { stemT: 0.92, side: 1, reachX: 0.42, reachY: -0.10, curl: 0.14, delay: 0.12 },
      { stemT: 0.96, side: -1, reachX: -0.24, reachY: -0.16, curl: 0.09, delay: 0.18 },
      { stemT: 0.97, side: 1, reachX: 0.23, reachY: -0.16, curl: 0.09, delay: 0.22 },
    ].map((cfg) => {
      const start = cubicBezierPoint(p0, p1, p2, p3, cfg.stemT);
      const s = metrics.heartRadius;
      const c1 = { x: start.x + cfg.reachX * 0.35 * s, y: start.y + 0.03 * s };
      const c2 = { x: start.x + cfg.reachX * 0.78 * s, y: start.y + cfg.reachY * 0.65 * s };
      const end = { x: start.x + cfg.reachX * s, y: start.y + cfg.reachY * s };
      const pts = [];
      for (let i = 0; i <= 16; i += 1) {
        pts.push(cubicBezierPoint(start, c1, c2, end, i / 16));
      }
      return {
        stemT: cfg.stemT,
        delay: cfg.delay,
        pts,
        end,
        angle: Math.atan2(end.y - c2.y, end.x - c2.x),
        side: cfg.side,
      };
    });

    // 4. Layered Deep Sage & Olive Backing Foliage behind Heart Canopy
    metrics.backLeaves = [];
    const perimeterLeafCount = 38;
    for (let i = 0; i < perimeterLeafCount; i += 1) {
      const theta = (i / perimeterLeafCount) * Math.PI * 2 + (rand() - 0.5) * 0.08;
      const hp = heartParametric(theta);
      const outAngle = Math.atan2(hp.y, hp.x) + (rand() - 0.5) * 0.42;
      const rScale = 0.93 + rand() * 0.11;
      metrics.backLeaves.push({
        nx: hp.x * rScale,
        ny: hp.y * rScale,
        angle: outAngle,
        size: (24 + rand() * 14) * metrics.plantScale,
        tone: rand() < 0.45 ? 0 : rand() < 0.8 ? 1 : 2, // 0=deep, 1=olive, 2=sage
        delay: (i % 8) * 0.06,
      });
    }

    const innerLeafCount = 26;
    const heartPoly = buildHeartPolygon(96);
    for (let i = 0; i < innerLeafCount; i += 1) {
      let lx = 0;
      let ly = 0;
      for (let t = 0; t < 40; t += 1) {
        const cx = (rand() * 2 - 1) * 0.86;
        const cy = (rand() * 2 - 1) * 0.86;
        if (isPointInPolygon(cx, cy, heartPoly)) {
          lx = cx;
          ly = cy;
          break;
        }
      }
      metrics.backLeaves.push({
        nx: lx,
        ny: ly,
        angle: rand() * Math.PI * 2,
        size: (26 + rand() * 14) * metrics.plantScale,
        tone: rand() < 0.55 ? 0 : 1,
        delay: 0.12 + (i % 6) * 0.06,
      });
    }

    // 5. Heart Flower Cluster: 3 Warm Shades + Size/3D Tilt Variation
    const flowers = [];
    const contourCount = 48;
    for (let i = 0; i < contourCount; i += 1) {
      const theta = (i / contourCount) * Math.PI * 2;
      const hp = heartParametric(theta);
      const tipDist = Math.abs(theta - Math.PI) / Math.PI; // 0 bottom tip -> 1 top cleft
      const sizeMod = 0.82 + Math.sin(tipDist * Math.PI) * 0.24 + (rand() - 0.5) * 0.14;
      const normalAngle = Math.atan2(hp.y, hp.x);

      flowers.push({
        nx: hp.x * (0.97 + (rand() - 0.5) * 0.04),
        ny: hp.y * (0.97 + (rand() - 0.5) * 0.04),
        size: (25 + rand() * 8) * sizeMod * metrics.plantScale,
        rotation: rand() * Math.PI * 2,
        tiltAngle: normalAngle,
        tiltCompress: 0.84 + rand() * 0.14,
        variant: Math.floor(rand() * 6),
        layer: rand() < 0.35 ? 0 : 1,
        isContour: true,
        bloomOrder: tipDist * 0.60 + rand() * 0.05,
        swayPhase: rand() * Math.PI * 2,
        swayAmp: 0.7 + rand() * 0.6,
      });
    }

    const innerTarget = 165;
    const minDist = 0.115;
    let attempts = 0;
    const innerPoints = [];

    while (innerPoints.length < innerTarget && attempts < 7200) {
      attempts += 1;
      const nx = (rand() * 2 - 1) * 0.96;
      const ny = (rand() * 2 - 1) * 0.96;
      if (!isPointInPolygon(nx, ny, heartPoly)) continue;
      if (minDistToPolygon(nx, ny, heartPoly) < 0.068) continue;

      let tooClose = false;
      for (let j = 0; j < innerPoints.length; j += 1) {
        const dx = innerPoints[j].nx - nx;
        const dy = innerPoints[j].ny - ny;
        if (dx * dx + dy * dy < minDist * minDist) {
          tooClose = true;
          break;
        }
      }
      if (tooClose) continue;

      const radial = Math.hypot(nx, ny);
      const verticalOrder = 1 - (ny + 1) / 2;
      innerPoints.push({
        nx,
        ny,
        size: (22 + rand() * 16) * metrics.plantScale,
        rotation: rand() * Math.PI * 2,
        tiltAngle: Math.atan2(ny, nx),
        tiltCompress: clamp(0.98 - radial * 0.14 + (rand() - 0.5) * 0.06, 0.78, 1.0),
        variant: Math.floor(rand() * 6),
        layer: rand() < 0.34 ? 0 : rand() < 0.74 ? 1 : 2,
        isContour: false,
        bloomOrder: clamp(0.16 + verticalOrder * 0.52 + radial * 0.22 + (rand() - 0.5) * 0.08, 0.12, 0.98),
        swayPhase: rand() * Math.PI * 2,
        swayAmp: 0.4 + radial * 0.7,
      });
    }

    metrics.heartFlowers = [...flowers, ...innerPoints].sort((a, b) => a.layer - b.layer);

    // 6. Subtle Roots in Topsoil & Grass Tufts around Stem Base
    metrics.roots = [
      { dx: -24, dy: 24, cx: -10, cy: 14, width: 2.6 },
      { dx: -11, dy: 30, cx: -6, cy: 18, width: 2.1 },
      { dx: 12, dy: 29, cx: 7, cy: 17, width: 2.2 },
      { dx: 26, dy: 22, cx: 12, cy: 13, width: 2.5 },
    ].map((r) => ({
      dx: r.dx * metrics.plantScale,
      dy: r.dy * metrics.plantScale,
      cx: r.cx * metrics.plantScale,
      cy: r.cy * metrics.plantScale,
      width: r.width * metrics.plantScale,
    }));

    metrics.baseTufts = [];
    for (let i = 0; i < 16; i += 1) {
      const side = i < 8 ? -1 : 1;
      const offset = (4 + rand() * 34) * side * metrics.plantScale;
      metrics.baseTufts.push({
        x: metrics.centerX + offset,
        height: (14 + rand() * 18) * metrics.plantScale,
        lean: side * (5 + rand() * 12) * metrics.plantScale,
        width: (1.5 + rand() * 1.4) * metrics.plantScale,
        phase: rand() * Math.PI * 2,
        tone: rand(),
      });
    }

    metrics.grassBlades = [];
    const bladeCount = Math.floor(w / 9);
    for (let i = 0; i < bladeCount; i += 1) {
      const gx = (i / bladeCount) * w + (rand() - 0.5) * 12;
      metrics.grassBlades.push({
        x: gx,
        height: 10 + rand() * 19,
        lean: (rand() - 0.5) * 11,
        width: 1.4 + rand() * 1.6,
        phase: rand() * Math.PI * 2,
        tone: rand(),
      });
    }

    metrics.soilFlecks = [];
    const fleckCount = Math.floor(w / 6);
    for (let i = 0; i < fleckCount; i += 1) {
      metrics.soilFlecks.push({
        x: rand() * w,
        yOffset: 4 + rand() * (h - metrics.groundY - 4),
        radius: 1 + rand() * 2.6,
        alpha: 0.14 + rand() * 0.34,
        isStone: rand() < 0.16,
      });
    }

    // 7. Soft Drifting Clouds, Sunbeams & Bokeh Orbs
    metrics.clouds = [
      { x: w * 0.18, y: h * 0.16, rx: w * 0.19, ry: 34, speed: 4.0 },
      { x: w * 0.72, y: h * 0.22, rx: w * 0.22, ry: 40, speed: 2.9 },
      { x: w * 0.45, y: h * 0.10, rx: w * 0.15, ry: 26, speed: 2.3 },
    ];

    metrics.sunbeams = [
      { angle: -0.58, width: 0.34, alpha: 0.14 },
      { angle: -0.24, width: 0.28, alpha: 0.18 },
      { angle: 0.08, width: 0.36, alpha: 0.16 },
      { angle: 0.42, width: 0.26, alpha: 0.13 },
      { angle: 0.72, width: 0.30, alpha: 0.11 },
    ];

    metrics.bokehOrbs = [];
    for (let i = 0; i < 16; i += 1) {
      const a = rand() * Math.PI * 2;
      const dist = (0.7 + rand() * 1.15) * metrics.heartRadius;
      metrics.bokehOrbs.push({
        offsetX: Math.cos(a) * dist,
        offsetY: Math.sin(a) * dist * 0.85,
        radius: (8 + rand() * 22) * metrics.plantScale,
        alpha: 0.08 + rand() * 0.14,
        phase: rand() * Math.PI * 2,
      });
    }
  }

  function seedAmbientParticles() {
    const rand = mulberry32(4242);
    const petalCount = metrics.width < 640 ? 14 : 24;
    particles.petals = [];
    for (let i = 0; i < petalCount; i += 1) {
      const depth = rand() < 0.38 ? 0 : rand() < 0.78 ? 1 : 2;
      const scaleByDepth = depth === 0 ? 0.55 + rand() * 0.25 : depth === 1 ? 0.85 + rand() * 0.3 : 1.35 + rand() * 0.45;
      particles.petals.push({
        x: rand() * metrics.width,
        y: rand() * metrics.height,
        vx: (rand() - 0.3) * (14 + depth * 9),
        vy: (12 + rand() * 18) * (0.75 + depth * 0.38),
        size: 15 * scaleByDepth,
        depth,
        rot: rand() * Math.PI * 2,
        rotSpeed: (rand() - 0.5) * 1.4,
        tumblePhase: rand() * Math.PI * 2,
        tumbleSpeed: 1.4 + rand() * 1.8,
        swayPhase: rand() * Math.PI * 2,
        alpha: depth === 0 ? 0.42 + rand() * 0.25 : depth === 1 ? 0.58 + rand() * 0.25 : 0.44 + rand() * 0.22,
      });
    }

    const moteCount = metrics.width < 640 ? 18 : 30;
    particles.motes = [];
    for (let i = 0; i < moteCount; i += 1) {
      particles.motes.push({
        x: rand() * metrics.width,
        y: rand() * metrics.groundY,
        radius: 1.2 + rand() * 2.2,
        speedY: -5 - rand() * 10,
        driftPhase: rand() * Math.PI * 2,
        alpha: 0.24 + rand() * 0.48,
      });
    }
  }

  function spawnImpactBurst() {
    const rand = mulberry32(Math.floor(performance.now()));
    particles.soil = [];
    for (let i = 0; i < 18; i += 1) {
      const angle = -Math.PI * (0.14 + rand() * 0.72);
      const speed = 55 + rand() * 115;
      particles.soil.push({
        x: metrics.centerX + (rand() - 0.5) * 12,
        y: metrics.groundY - 1,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: 1.6 + rand() * 2.8,
        life: 0,
        maxLife: 0.45 + rand() * 0.35,
      });
    }
  }

  function spawnBloomSparkle(x, y, count = 2) {
    if (prefersReducedMotion || particles.sparkles.length > 90) return;
    for (let i = 0; i < count; i += 1) {
      const a = Math.random() * Math.PI * 2;
      const spd = 12 + Math.random() * 26;
      particles.sparkles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 10,
        radius: 1.4 + Math.random() * 2.1,
        life: 0,
        maxLife: 0.55 + Math.random() * 0.4,
      });
    }
  }

  function spawnGustPetals(x, y, count = 2) {
    if (prefersReducedMotion) return;
    for (let i = 0; i < count; i += 1) {
      if (particles.petals.length > 36) {
        particles.petals.shift();
      }
      const depth = Math.random() < 0.3 ? 2 : 1;
      particles.petals.push({
        x: x + (Math.random() - 0.5) * 32,
        y: y + (Math.random() - 0.5) * 24,
        vx: 20 + (Math.random() - 0.5) * 35,
        vy: 18 + Math.random() * 24,
        size: depth === 2 ? 22 : 15,
        depth,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 2.4,
        tumblePhase: Math.random() * Math.PI * 2,
        tumbleSpeed: 1.8 + Math.random() * 1.5,
        swayPhase: Math.random() * Math.PI * 2,
        alpha: depth === 2 ? 0.55 : 0.78,
      });
    }
  }

  // -----------------------------
  // Canvas Sizing & Resize
  // -----------------------------
  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    metrics.width = Math.max(320, rect.width || window.innerWidth);
    metrics.height = Math.max(420, rect.height || window.innerHeight);
    metrics.dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.round(metrics.width * metrics.dpr);
    canvas.height = Math.round(metrics.height * metrics.dpr);

    buildPlantAndHeartLayout();
    if (particles.petals.length === 0) {
      seedAmbientParticles();
    }
  }

  // -----------------------------
  // Rendering Layers
  // -----------------------------
  function getWindOffset(yNorm, time) {
    if (prefersReducedMotion) return 0;
    const ramp = phaseProgress(state.timeline, PHASE.STEM_START + 0.8, PHASE.BLOOM_END);
    const gustBoost = 1 + state.pointer.gust * 0.9;
    const primary = Math.sin(time * 1.15 - yNorm * 1.1) * 8.5;
    const secondary = Math.sin(time * 2.35 + yNorm * 1.8) * 2.8;
    return (primary + secondary) * yNorm * yNorm * ramp * gustBoost * metrics.plantScale;
  }

  function drawSkyAndAtmosphere(b) {
    const gGold = PALETTES.gold;
    const gPurp = PALETTES.purple;
    const w = metrics.width;
    const h = metrics.height;

    const skyGrad = ctx.createLinearGradient(0, 0, 0, metrics.groundY);
    skyGrad.addColorStop(0, lerpRgb(gGold.skyTop, gPurp.skyTop, b));
    skyGrad.addColorStop(0.58, lerpRgb(gGold.skyMid, gPurp.skyMid, b));
    skyGrad.addColorStop(1, lerpRgb(gGold.skyBottom, gPurp.skyBottom, b));
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, h);

    // Warm sun / twilight radiance behind heart canopy
    const bloomGlow = state.mode === 'intro' ? 0.34 : 0.34 + 0.66 * easeOutCubic(phaseProgress(state.timeline, PHASE.BLOOM_START, PHASE.COMPLETE));
    const pulse = prefersReducedMotion ? 1 : 0.95 + Math.sin(state.windTime * 1.1) * 0.05;
    const glowRadius = metrics.heartRadius * 2.45 * pulse;
    const sunGrad = ctx.createRadialGradient(
      metrics.heartCenterX,
      metrics.heartCenterY,
      8,
      metrics.heartCenterX,
      metrics.heartCenterY,
      glowRadius
    );
    sunGrad.addColorStop(0, lerpRgba(gGold.sunCore, gPurp.sunCore, b, 0.78 * bloomGlow));
    sunGrad.addColorStop(0.42, lerpRgba(gGold.sunHalo, gPurp.sunHalo, b, 0.30 * bloomGlow));
    sunGrad.addColorStop(1, lerpRgba(gGold.sunHalo, gPurp.sunHalo, b, 0));
    ctx.fillStyle = sunGrad;
    ctx.fillRect(0, 0, w, metrics.groundY);

    // Sunbeams & soft bokeh orbs radiating behind the heart once it blooms
    const beamStrength = state.mode === 'intro' ? 0 : easeOutCubic(phaseProgress(state.timeline, PHASE.SUNBEAM_START, PHASE.SUNBEAM_END));
    if (beamStrength > 0.01) {
      const canopyWindX = getWindOffset(1.0, state.windTime);
      const bx = metrics.heartCenterX + canopyWindX * 0.4;
      const by = metrics.heartCenterY;
      const rayLen = Math.max(w, h) * 0.85;

      ctx.save();
      for (let i = 0; i < metrics.sunbeams.length; i += 1) {
        const beam = metrics.sunbeams[i];
        const drift = prefersReducedMotion ? 0 : Math.sin(state.windTime * 0.35 + i) * 0.04;
        const a = beam.angle + drift - Math.PI * 0.5;
        const halfW = beam.width * 0.5;
        const grad = ctx.createRadialGradient(bx, by, metrics.heartRadius * 0.25, bx, by, rayLen);
        grad.addColorStop(0, lerpRgba(gGold.sunCore, gPurp.sunCore, b, beam.alpha * beamStrength));
        grad.addColorStop(0.6, lerpRgba(gGold.sunHalo, gPurp.sunHalo, b, beam.alpha * 0.42 * beamStrength));
        grad.addColorStop(1, lerpRgba(gGold.sunHalo, gPurp.sunHalo, b, 0));

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + Math.cos(a - halfW) * rayLen, by + Math.sin(a - halfW) * rayLen);
        ctx.lineTo(bx + Math.cos(a + halfW) * rayLen, by + Math.sin(a + halfW) * rayLen);
        ctx.closePath();
        ctx.fill();
      }

      // Soft golden/lavender bokeh circles
      for (let i = 0; i < metrics.bokehOrbs.length; i += 1) {
        const orb = metrics.bokehOrbs[i];
        const floatY = prefersReducedMotion ? 0 : Math.sin(state.windTime * 0.9 + orb.phase) * 7;
        const floatX = prefersReducedMotion ? 0 : Math.cos(state.windTime * 0.7 + orb.phase) * 5;
        const ox = bx + orb.offsetX + floatX;
        const oy = by + orb.offsetY + floatY;
        const og = ctx.createRadialGradient(ox, oy, 1, ox, oy, orb.radius);
        og.addColorStop(0, lerpRgba(gGold.sunCore, gPurp.sunCore, b, orb.alpha * beamStrength));
        og.addColorStop(0.7, lerpRgba(gGold.sunHalo, gPurp.sunHalo, b, orb.alpha * 0.5 * beamStrength));
        og.addColorStop(1, lerpRgba(gGold.sunHalo, gPurp.sunHalo, b, 0));
        ctx.fillStyle = og;
        ctx.beginPath();
        ctx.arc(ox, oy, orb.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Subtle soft atmospheric clouds
    ctx.save();
    for (let i = 0; i < metrics.clouds.length; i += 1) {
      const c = metrics.clouds[i];
      const cx = prefersReducedMotion ? c.x : ((c.x + state.windTime * c.speed) % (w + c.rx * 2)) - c.rx;
      const cg = ctx.createRadialGradient(cx, c.y, 4, cx, c.y, c.rx);
      cg.addColorStop(0, 'rgba(255, 255, 255, 0.38)');
      cg.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.ellipse(cx, c.y, c.rx, c.ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawDistantHills(b) {
    const gGold = PALETTES.gold;
    const gPurp = PALETTES.purple;
    const w = metrics.width;
    const gy = metrics.groundY;

    const layers = [
      {
        color: lerpRgba(gGold.hillFar, gPurp.hillFar, b, 0.56),
        baseY: gy - 54 * metrics.plantScale,
        amp1: 28,
        amp2: 14,
        phase: 0.4,
      },
      {
        color: lerpRgba(gGold.hillMid, gPurp.hillMid, b, 0.68),
        baseY: gy - 32 * metrics.plantScale,
        amp1: 22,
        amp2: 11,
        phase: 2.1,
      },
      {
        color: lerpRgba(gGold.hillNear, gPurp.hillNear, b, 0.74),
        baseY: gy - 14 * metrics.plantScale,
        amp1: 14,
        amp2: 8,
        phase: 4.0,
      },
    ];

    for (let l = 0; l < layers.length; l += 1) {
      const layer = layers[l];
      ctx.fillStyle = layer.color;
      ctx.beginPath();
      ctx.moveTo(0, gy + 10);
      const step = Math.max(24, w / 28);
      for (let x = 0; x <= w + step; x += step) {
        const nx = x / w;
        const y =
          layer.baseY -
          Math.sin(nx * Math.PI * 1.9 + layer.phase) * layer.amp1 * metrics.plantScale -
          Math.cos(nx * Math.PI * 3.7 + layer.phase) * layer.amp2 * metrics.plantScale;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w, gy + 10);
      ctx.closePath();
      ctx.fill();
    }
  }

  function drawTerrainAndGrass(b) {
    const gGold = PALETTES.gold;
    const gPurp = PALETTES.purple;
    const w = metrics.width;
    const h = metrics.height;
    const gy = metrics.groundY;

    // Meadow turf lip
    const turfGrad = ctx.createLinearGradient(0, gy - 6, 0, gy + 18);
    turfGrad.addColorStop(0, lerpRgb(gGold.grassTop, gPurp.grassTop, b));
    turfGrad.addColorStop(1, lerpRgb(gGold.grassEdge, gPurp.grassEdge, b));

    ctx.fillStyle = turfGrad;
    ctx.beginPath();
    ctx.moveTo(0, gy + 20);
    ctx.lineTo(0, gy);
    ctx.quadraticCurveTo(w * 0.25, gy - 5, w * 0.5, gy);
    ctx.quadraticCurveTo(w * 0.75, gy + 5, w, gy);
    ctx.lineTo(w, gy + 20);
    ctx.closePath();
    ctx.fill();

    // Rich layered earth strata: warm topsoil rim -> mid loam -> deep subsoil
    const soilGrad = ctx.createLinearGradient(0, gy + 6, 0, h);
    soilGrad.addColorStop(0, lerpRgb(gGold.soilRim, gPurp.soilRim, b));
    soilGrad.addColorStop(0.28, lerpRgb(gGold.soilTop, gPurp.soilTop, b));
    soilGrad.addColorStop(1, lerpRgb(gGold.soilDeep, gPurp.soilDeep, b));
    ctx.fillStyle = soilGrad;
    ctx.fillRect(0, gy + 7, w, h - gy);

    // Curved subsoil stratum contour for earthy geological depth
    ctx.fillStyle = lerpRgba(gGold.soilDeep, gPurp.soilDeep, b, 0.48);
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, gy + 26);
    ctx.bezierCurveTo(w * 0.3, gy + 18, w * 0.68, gy + 36, w, gy + 24);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    // Organic soil flecks & pebbles
    for (let i = 0; i < metrics.soilFlecks.length; i += 1) {
      const f = metrics.soilFlecks[i];
      ctx.fillStyle = lerpRgba(gGold.soilFleck, gPurp.soilFleck, b, f.alpha);
      ctx.beginPath();
      ctx.ellipse(
        f.x,
        gy + 8 + f.yOffset,
        f.radius * (f.isStone ? 1.55 : 1.15),
        f.radius * (f.isStone ? 0.95 : 0.65),
        0.2,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }

    // Small soil mound at center where seed lands & stem roots
    const moundSpread = 34 * metrics.plantScale;
    const moundHeight = 10 * metrics.plantScale;
    ctx.fillStyle = lerpRgb(gGold.soilRim, gPurp.soilRim, b);
    ctx.beginPath();
    ctx.ellipse(metrics.centerX, gy + 7, moundSpread, moundHeight, 0, Math.PI, 0);
    ctx.fill();

    // Subtle botanical roots fanning softly into topsoil as plant grows
    const rootGrow = state.mode === 'intro' ? 0 : easeOutCubic(phaseProgress(state.timeline, PHASE.SEED_FALL_END, PHASE.COTYLEDON_END));
    if (rootGrow > 0.02) {
      ctx.save();
      ctx.strokeStyle = lerpRgba(gGold.rootTone, gPurp.rootTone, b, 0.42 * rootGrow);
      ctx.lineCap = 'round';
      for (let i = 0; i < metrics.roots.length; i += 1) {
        const rt = metrics.roots[i];
        ctx.lineWidth = rt.width;
        ctx.beginPath();
        ctx.moveTo(metrics.centerX, gy + 9);
        ctx.quadraticCurveTo(
          metrics.centerX + rt.cx * rootGrow,
          gy + 9 + rt.cy * rootGrow,
          metrics.centerX + rt.dx * rootGrow,
          gy + 9 + rt.dy * rootGrow
        );
        ctx.stroke();
      }
      ctx.restore();
    }

    // Grounded ambient shadow under the plant
    const plantPresence = state.mode === 'intro' ? 0 : easeOutCubic(phaseProgress(state.timeline, PHASE.SEED_FALL_END, PHASE.STEM_END));
    if (plantPresence > 0.01) {
      ctx.fillStyle = `rgba(28, 18, 10, ${0.26 * plantPresence})`;
      ctx.beginPath();
      ctx.ellipse(metrics.centerX, gy + 4, 36 * metrics.plantScale * plantPresence, 6 * metrics.plantScale, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Wind-animated grass blades along terrain edge
    const impactRipple =
      state.mode !== 'intro'
        ? Math.exp(-Math.pow((state.timeline - PHASE.SEED_FALL_END) * 4.2, 2))
        : 0;

    const drawBlade = (bx, height, lean, width, phase, tone) => {
      const sway = prefersReducedMotion ? 0 : Math.sin(state.windTime * 1.9 + phase + bx * 0.012) * 4.2;
      const dist = bx - metrics.centerX;
      const ripplePush = Math.abs(dist) < 95 ? Math.sign(dist || 1) * impactRipple * 8 * (1 - Math.abs(dist) / 95) : 0;

      ctx.strokeStyle = tone > 0.5 ? lerpRgb(gGold.grassTop, gPurp.grassTop, b) : lerpRgb(gGold.grassEdge, gPurp.grassEdge, b);
      ctx.lineWidth = width;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(bx, gy + 5);
      ctx.quadraticCurveTo(
        bx + (lean + sway + ripplePush) * 0.45,
        gy + 5 - height * 0.55,
        bx + lean + sway + ripplePush,
        gy + 5 - height
      );
      ctx.stroke();
    };

    for (let i = 0; i < metrics.grassBlades.length; i += 1) {
      const bl = metrics.grassBlades[i];
      drawBlade(bl.x, bl.height, bl.lean, bl.width, bl.phase, bl.tone);
    }

    // Extra lush sprouting tufts right around the stem base
    const tuftGrow = state.mode === 'intro' ? 0.4 : 0.4 + 0.6 * easeOutCubic(phaseProgress(state.timeline, PHASE.SEED_SETTLE_END, PHASE.STEM_END));
    for (let i = 0; i < metrics.baseTufts.length; i += 1) {
      const tf = metrics.baseTufts[i];
      drawBlade(tf.x, tf.height * tuftGrow, tf.lean, tf.width, tf.phase, tf.tone);
    }
  }

  function drawSeedAndImpact(b) {
    if (state.mode === 'intro') return;
    const t = state.timeline;
    const gGold = PALETTES.gold;
    const gPurp = PALETTES.purple;

    if (t >= PHASE.SEED_FALL_END && t <= PHASE.SEED_FALL_END + 0.85) {
      const rp = phaseProgress(t, PHASE.SEED_FALL_END, PHASE.SEED_FALL_END + 0.85);
      const easeRp = easeOutCubic(rp);
      ctx.save();
      ctx.strokeStyle = lerpRgba(gGold.canopyGlow, gPurp.canopyGlow, b, (1 - easeRp) * 0.65);
      ctx.lineWidth = 2.2 * (1 - easeRp * 0.6);
      ctx.beginPath();
      ctx.ellipse(metrics.centerX, metrics.groundY + 2, 6 + easeRp * 48 * metrics.plantScale, 3 + easeRp * 12 * metrics.plantScale, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    for (let i = 0; i < particles.soil.length; i += 1) {
      const p = particles.soil[i];
      const alpha = clamp(1 - p.life / p.maxLife, 0, 1);
      ctx.fillStyle = lerpRgba(gGold.soilTop, gPurp.soilTop, b, alpha * 0.92);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    if (t > PHASE.SEED_SETTLE_END + 0.55) return;

    const startPt = state.flowerStartPoint || { x: metrics.centerX, y: metrics.height * 0.44 };
    const endPt = { x: metrics.centerX, y: metrics.groundY + 1 };

    let sx = endPt.x;
    let sy = endPt.y;
    let scaleX = 1;
    let scaleY = 1;
    let rot = 0;
    let seedAlpha = 1;

    if (t < PHASE.SEED_FALL_END) {
      const p = clamp(t / PHASE.SEED_FALL_END, 0, 1);
      const fallY = Math.pow(p, 2.05);
      const flutter = Math.sin(p * Math.PI * 3.5) * (1 - p) * 20;
      sx = lerp(startPt.x, endPt.x, easeOutCubic(p)) + flutter;
      sy = lerp(startPt.y, endPt.y, fallY);
      rot = Math.cos(p * Math.PI * 3.5) * (1 - p) * 0.35;
      scaleY = 1 + p * 0.22;
      scaleX = 1 - p * 0.1;

      if (!prefersReducedMotion && Math.random() < 0.55) {
        spawnBloomSparkle(sx, sy - 4, 1);
      }
    } else {
      const sp = phaseProgress(t, PHASE.SEED_FALL_END, PHASE.SEED_SETTLE_END);
      const damp = Math.exp(-7 * sp) * Math.cos(14 * sp);
      scaleX = 1 + 0.34 * damp;
      scaleY = 1 - 0.32 * damp;
      sy = endPt.y + Math.max(0, damp * 2);
      if (t > PHASE.SEED_SETTLE_END) {
        seedAlpha = 1 - phaseProgress(t, PHASE.SEED_SETTLE_END, PHASE.SEED_SETTLE_END + 0.55);
      }
    }

    ctx.save();
    ctx.globalAlpha = seedAlpha;
    ctx.translate(sx, sy);
    ctx.rotate(rot);
    ctx.scale(scaleX, scaleY);

    const seedGrad = ctx.createRadialGradient(-2, -6, 1, 0, -4, 11);
    seedGrad.addColorStop(0, lerpRgb(gGold.seedLight, gPurp.seedLight, b));
    seedGrad.addColorStop(1, lerpRgb(gGold.seedDark, gPurp.seedDark, b));
    ctx.fillStyle = seedGrad;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.bezierCurveTo(7.5, -6, 6.5, 2.5, 0, 4);
    ctx.bezierCurveTo(-6.5, 2.5, -7.5, -6, 0, -14);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 244, 214, 0.35)';
    ctx.beginPath();
    ctx.ellipse(-2, -6, 1.4, 3.6, -0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawLeafShape(x, y, angle, length, width, fillColor, veinColor) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    ctx.fillStyle = fillColor;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(width, -length * 0.30, width * 0.9, -length * 0.78, 0, -length);
    ctx.bezierCurveTo(-width * 0.9, -length * 0.78, -width, -length * 0.30, 0, 0);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = veinColor;
    ctx.lineWidth = Math.max(0.9, width * 0.08);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -2);
    ctx.lineTo(0, -length * 0.78);
    ctx.stroke();
    ctx.restore();
  }

  function drawTinyBud(x, y, angle, size, b) {
    const gGold = PALETTES.gold;
    const gPurp = PALETTES.purple;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    // Green sepal cup
    ctx.fillStyle = lerpRgb(gGold.leafOlive, gPurp.leafOlive, b);
    ctx.beginPath();
    ctx.moveTo(0, 2);
    ctx.quadraticCurveTo(size * 0.55, -size * 0.35, 0, -size * 0.7);
    ctx.quadraticCurveTo(-size * 0.55, -size * 0.35, 0, 2);
    ctx.fill();

    // Warm golden/lavender bud tip peeking out
    const budColor = b < 0.5 ? '#f7cf48' : '#c796f8';
    ctx.fillStyle = budColor;
    ctx.beginPath();
    ctx.ellipse(0, -size * 0.68, size * 0.34, size * 0.48, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawStemCotyledonsAndBranches(b) {
    if (state.mode === 'intro') return;
    const t = state.timeline;
    const gGold = PALETTES.gold;
    const gPurp = PALETTES.purple;

    const stemProgress = easeInOutCubic(phaseProgress(t, PHASE.STEM_START, PHASE.STEM_END));
    if (stemProgress <= 0.005) return;

    const pts = metrics.stemPoints;
    const maxIdx = Math.max(1, Math.floor(stemProgress * (pts.length - 1)));

    const swayedStem = [];
    for (let i = 0; i <= maxIdx; i += 1) {
      const p = pts[i];
      const windX = getWindOffset(p.t, state.windTime);
      swayedStem.push({ x: p.x + windX, y: p.y, t: p.t, nx: p.nx, ny: p.ny });
    }

    // 1. Soft stem shadow pass for dimensional relief
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(28, 42, 26, 0.16)';
    for (let i = 1; i < swayedStem.length; i += 1) {
      const prev = swayedStem[i - 1];
      const curr = swayedStem[i];
      ctx.lineWidth = lerp(11.0, 3.8, curr.t) * metrics.plantScale;
      ctx.beginPath();
      ctx.moveTo(prev.x + 1.8, prev.y + 1.6);
      ctx.lineTo(curr.x + 1.8, curr.y + 1.6);
      ctx.stroke();
    }

    // 2. Main tapered botanical stem
    const stemGrad = ctx.createLinearGradient(0, metrics.groundY, 0, metrics.heartCenterY);
    stemGrad.addColorStop(0, lerpRgb(gGold.stemDark, gPurp.stemDark, b));
    stemGrad.addColorStop(0.55, lerpRgb(gGold.stemMid, gPurp.stemMid, b));
    stemGrad.addColorStop(1, lerpRgb(gGold.stemTip, gPurp.stemTip, b));
    ctx.strokeStyle = stemGrad;

    for (let i = 1; i < swayedStem.length; i += 1) {
      const prev = swayedStem[i - 1];
      const curr = swayedStem[i];
      ctx.lineWidth = lerp(10.4, 3.6, curr.t) * metrics.plantScale;
      ctx.beginPath();
      ctx.moveTo(prev.x, prev.y);
      ctx.lineTo(curr.x, curr.y);
      ctx.stroke();
    }

    // 3. Subtle sunlit bark highlight ridge along stem
    ctx.strokeStyle = 'rgba(232, 245, 200, 0.24)';
    for (let i = 1; i < swayedStem.length; i += 1) {
      const prev = swayedStem[i - 1];
      const curr = swayedStem[i];
      ctx.lineWidth = lerp(2.2, 0.9, curr.t) * metrics.plantScale;
      ctx.beginPath();
      ctx.moveTo(prev.x - 1.5 * metrics.plantScale, prev.y);
      ctx.lineTo(curr.x - 1.5 * metrics.plantScale, curr.y);
      ctx.stroke();
    }
    ctx.restore();

    // 4. Two Seed Leaves (Cotyledons) unfurling at lower stem
    const cotGrowth = phaseProgress(t, PHASE.COTYLEDON_START, PHASE.COTYLEDON_END);
    if (cotGrowth > 0.01 && metrics.cotyledonAnchor) {
      const cotWind = getWindOffset(0.21, state.windTime);
      const cx = metrics.cotyledonAnchor.x + cotWind;
      const cy = metrics.cotyledonAnchor.y;
      const sizeEase = easeOutBack(clamp(cotGrowth * 1.15, 0, 1), 1.45);
      const unfurl = easeOutCubic(clamp((cotGrowth - 0.12) / 0.88, 0, 1));

      const leafLen = 25 * metrics.plantScale * sizeEase;
      const leafWid = 11 * metrics.plantScale * sizeEase;
      const leafColor = lerpRgb(gGold.cotyledon, gPurp.cotyledon, b);
      const veinColor = 'rgba(255, 255, 240, 0.36)';

      const leftAngle = lerp(-0.14, -1.14, unfurl) + (prefersReducedMotion ? 0 : Math.sin(state.windTime * 1.8) * 0.03);
      const rightAngle = lerp(0.14, 1.14, unfurl) + (prefersReducedMotion ? 0 : Math.sin(state.windTime * 1.8 + 0.5) * 0.03);

      drawLeafShape(cx, cy, leftAngle, leafLen, leafWid, leafColor, veinColor);
      drawLeafShape(cx, cy, rightAngle, leafLen, leafWid, leafColor, veinColor);
    }

    // 5. Soft Curved Leafy Side Clusters & Tiny Flower Buds
    const stemMidColor = lerpRgb(gGold.stemMid, gPurp.stemMid, b);
    const leafDark = lerpRgb(gGold.leafOlive, gPurp.leafOlive, b);
    const leafBright = lerpRgb(gGold.leafLight, gPurp.leafLight, b);
    const leafVein = 'rgba(255, 255, 240, 0.3)';

    for (let i = 0; i < metrics.sideClusters.length; i += 1) {
      const cl = metrics.sideClusters[i];
      const clStart = PHASE.BRANCH_START + cl.delay;
      const clEnd = PHASE.BRANCH_END + cl.delay * 0.4;
      const cp = easeOutCubic(phaseProgress(t, clStart, clEnd));
      if (cp <= 0.01) continue;

      const windX = getWindOffset(cl.stemT, state.windTime);
      const tipWind = getWindOffset(clamp(cl.stemT + 0.08, 0, 1), state.windTime);
      const count = Math.max(1, Math.floor(cp * (cl.pts.length - 1)));

      ctx.save();
      ctx.strokeStyle = stemMidColor;
      ctx.lineCap = 'round';
      for (let j = 1; j <= count; j += 1) {
        const frac = j / (cl.pts.length - 1);
        const w1 = lerp(windX, tipWind, (j - 1) / (cl.pts.length - 1));
        const w2 = lerp(windX, tipWind, frac);
        ctx.lineWidth = lerp(3.8, 1.6, frac) * metrics.plantScale;
        ctx.beginPath();
        ctx.moveTo(cl.pts[j - 1].x + w1, cl.pts[j - 1].y);
        ctx.lineTo(cl.pts[j].x + w2, cl.pts[j].y);
        ctx.stroke();
      }
      ctx.restore();

      // Cluster of overlapping leaves + bud at tip
      const leafPop1 = easeOutBack(phaseProgress(t, clStart + 0.22, clStart + 0.72), 1.45);
      if (leafPop1 > 0.02) {
        const mw = lerp(windX, tipWind, 0.56);
        drawLeafShape(cl.mid.x + mw, cl.mid.y, cl.tipAngle + Math.PI * 0.5 + cl.dir * 0.45, 21 * metrics.plantScale * leafPop1, 8.8 * metrics.plantScale * leafPop1, leafDark, leafVein);
        drawLeafShape(cl.mid.x + mw, cl.mid.y, cl.tipAngle + Math.PI * 0.5 - cl.dir * 0.65, 18 * metrics.plantScale * leafPop1, 7.6 * metrics.plantScale * leafPop1, leafBright, leafVein);
      }

      const leafPop2 = easeOutBack(phaseProgress(t, clStart + 0.40, clEnd + 0.30), 1.45);
      if (leafPop2 > 0.02) {
        drawLeafShape(cl.end.x + tipWind, cl.end.y, cl.tipAngle + Math.PI * 0.5 + cl.dir * 0.22, 22 * metrics.plantScale * leafPop2, 9 * metrics.plantScale * leafPop2, leafBright, leafVein);
        drawTinyBud(cl.end.x + tipWind, cl.end.y, cl.tipAngle + Math.PI * 0.5 - cl.dir * 0.12, 10.5 * metrics.plantScale * leafPop2, b);
      }
    }

    // 6. Delicate Calyx Tendrils cradling the base of the heart
    const tendrilColor = lerpRgb(gGold.stemTip, gPurp.stemTip, b);
    for (let i = 0; i < metrics.cradleTendrils.length; i += 1) {
      const td = metrics.cradleTendrils[i];
      const tp = easeOutCubic(phaseProgress(t, PHASE.BACK_LEAVES_START - 0.15 + td.delay, PHASE.BACK_LEAVES_END + td.delay));
      if (tp <= 0.02) continue;

      const windX = getWindOffset(td.stemT, state.windTime);
      const tipWind = getWindOffset(1.0, state.windTime);
      const count = Math.max(1, Math.floor(tp * (td.pts.length - 1)));

      ctx.save();
      ctx.strokeStyle = tendrilColor;
      ctx.lineCap = 'round';
      for (let j = 1; j <= count; j += 1) {
        const frac = j / (td.pts.length - 1);
        const w1 = lerp(windX, tipWind, (j - 1) / (td.pts.length - 1));
        const w2 = lerp(windX, tipWind, frac);
        ctx.lineWidth = lerp(2.8, 1.2, frac) * metrics.plantScale;
        ctx.beginPath();
        ctx.moveTo(td.pts[j - 1].x + w1, td.pts[j - 1].y);
        ctx.lineTo(td.pts[j].x + w2, td.pts[j].y);
        ctx.stroke();
      }
      ctx.restore();

      const tipLeaf = easeOutBack(phaseProgress(t, PHASE.BACK_LEAVES_START + td.delay + 0.15, PHASE.BACK_LEAVES_END + td.delay + 0.2), 1.4);
      if (tipLeaf > 0.02) {
        drawLeafShape(td.end.x + tipWind, td.end.y, td.angle + Math.PI * 0.5, 19 * metrics.plantScale * tipLeaf, 7.8 * metrics.plantScale * tipLeaf, leafDark, leafVein);
      }
    }
  }

  function drawHeartCanopy(b) {
    if (state.mode === 'intro') return;
    const t = state.timeline;
    if (t < PHASE.BACK_LEAVES_START) return;

    const gGold = PALETTES.gold;
    const gPurp = PALETTES.purple;
    const canopyWindX = getWindOffset(1.0, state.windTime);
    const canopyTilt = prefersReducedMotion ? 0 : (canopyWindX / Math.max(80, metrics.heartRadius)) * 0.085;
    const pivotOffsetY = metrics.heartRadius * 0.44;

    ctx.save();
    ctx.translate(metrics.heartCenterX + canopyWindX, metrics.heartCenterY + pivotOffsetY);
    ctx.rotate(canopyTilt);
    ctx.translate(0, -pivotOffsetY);

    // 1. Rich Deep-Sage / Olive Foliage Cushion behind blooms for crisp silhouette contrast
    const cushionProgress = easeOutCubic(phaseProgress(t, PHASE.BACK_LEAVES_START, PHASE.BLOOM_START + 1.2));
    if (cushionProgress > 0.01) {
      ctx.save();
      ctx.globalAlpha = 0.62 * cushionProgress;
      ctx.shadowColor = 'rgba(30, 48, 28, 0.25)';
      ctx.shadowBlur = 16;
      ctx.shadowOffsetY = 5;
      ctx.fillStyle = lerpRgb(gGold.canopyCushion, gPurp.canopyCushion, b);
      ctx.beginPath();
      for (let i = 0; i <= 72; i += 1) {
        const hp = heartParametric((i / 72) * Math.PI * 2);
        const hx = hp.x * metrics.heartRadius * 0.94 * (0.85 + 0.15 * cushionProgress);
        const hy = hp.y * metrics.heartRadius * 0.94 * (0.85 + 0.15 * cushionProgress);
        if (i === 0) ctx.moveTo(hx, hy);
        else ctx.lineTo(hx, hy);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // 2. Layered Perimeter & Interior Foliage Leaves (deep forest, olive, sage)
    const leafColors = [
      lerpRgb(gGold.leafDeep, gPurp.leafDeep, b),
      lerpRgb(gGold.leafOlive, gPurp.leafOlive, b),
      lerpRgb(gGold.leafSage, gPurp.leafSage, b),
    ];
    const veinColor = 'rgba(245, 252, 232, 0.22)';
    for (let i = 0; i < metrics.backLeaves.length; i += 1) {
      const lf = metrics.backLeaves[i];
      const lp = easeOutBack(phaseProgress(t, PHASE.BACK_LEAVES_START + lf.delay, PHASE.BACK_LEAVES_END + lf.delay), 1.4);
      if (lp <= 0.02) continue;

      const lx = lf.nx * metrics.heartRadius;
      const ly = lf.ny * metrics.heartRadius;
      drawLeafShape(lx, ly, lf.angle + Math.PI * 0.5, lf.size * lp, lf.size * 0.48 * lp, leafColors[lf.tone], veinColor);
    }

    // 3. Plush Heart Flower Cluster (3 Warm Shades, 3D Tilt & Overlapping Shadows)
    const bloomDuration = PHASE.BLOOM_END - PHASE.BLOOM_START;
    const singleBloomTime = 0.62;

    for (let i = 0; i < metrics.heartFlowers.length; i += 1) {
      const fl = metrics.heartFlowers[i];
      const startAt = PHASE.BLOOM_START + fl.bloomOrder * (bloomDuration - singleBloomTime);
      const rawP = phaseProgress(t, startAt, startAt + singleBloomTime);
      if (rawP <= 0.005) continue;

      const pop = rawP >= 1 ? 1 : springPop(rawP);
      const fx = fl.nx * metrics.heartRadius;
      const fy = fl.ny * metrics.heartRadius;

      const flutter = prefersReducedMotion
        ? 0
        : Math.sin(state.windTime * 2.1 + fl.swayPhase) * 0.055 * fl.swayAmp;

      if (!fl.sparkled && rawP > 0.28 && rawP < 0.55) {
        fl.sparkled = true;
        spawnBloomSparkle(
          metrics.heartCenterX + canopyWindX + fx,
          metrics.heartCenterY + fy,
          fl.isContour ? 2 : 1
        );
        if (fl.isContour && i % 7 === 0) {
          playBloomChime(i);
        }
      }

      const drawSize = fl.size * pop;
      const rot = fl.rotation + (1 - clamp(rawP, 0, 1)) * -0.45 + flutter;

      ctx.save();
      ctx.translate(fx, fy);

      // Subtle 3D perspective tilt around flower's outward normal
      ctx.rotate(fl.tiltAngle);
      ctx.scale(fl.tiltCompress, 1);
      ctx.rotate(rot - fl.tiltAngle);

      // Luminous bloom glow for hero top-layer & contour flowers
      if (fl.layer === 2 || fl.isContour) {
        const haloAlpha = (fl.isContour ? 0.14 : 0.12) * clamp(rawP * 1.4, 0, 1);
        ctx.fillStyle = lerpRgba(gGold.canopyGlow, gPurp.canopyGlow, b, haloAlpha);
        ctx.beginPath();
        ctx.arc(0, 0, drawSize * 0.64, 0, Math.PI * 2);
        ctx.fill();
      }

      // Layer 0 recessed depth tint so foreground layers pop cleanly
      const depthDim = fl.layer === 0 ? 0.88 : 1.0;

      if (b < 0.995) {
        ctx.globalAlpha = (1 - b) * depthDim;
        ctx.drawImage(spriteBanks.gold[fl.variant], -drawSize * 0.5, -drawSize * 0.5, drawSize, drawSize);
      }
      if (b > 0.005) {
        ctx.globalAlpha = b * depthDim;
        ctx.drawImage(spriteBanks.purple[fl.variant], -drawSize * 0.5, -drawSize * 0.5, drawSize, drawSize);
      }

      ctx.restore();
    }

    ctx.restore();
  }

  function drawForegroundParticles(b) {
    const gGold = PALETTES.gold;
    const gPurp = PALETTES.purple;

    // Floating sunlit pollen motes
    for (let i = 0; i < particles.motes.length; i += 1) {
      const m = particles.motes[i];
      const sway = prefersReducedMotion ? 0 : Math.sin(state.windTime * 1.4 + m.driftPhase) * 6;
      ctx.fillStyle = `rgba(${b < 0.5 ? gGold.moteColor : gPurp.moteColor}, ${m.alpha})`;
      ctx.beginPath();
      ctx.arc(m.x + sway, m.y, m.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // Bloom sparkles
    for (let i = 0; i < particles.sparkles.length; i += 1) {
      const sp = particles.sparkles[i];
      const alpha = clamp(1 - sp.life / sp.maxLife, 0, 1);
      ctx.fillStyle = lerpRgba(gGold.canopyGlow, gPurp.canopyGlow, b, alpha * 0.85);
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.radius * (0.5 + alpha * 0.6), 0, Math.PI * 2);
      ctx.fill();
    }

    // 3D tumbling depth-of-field petals
    if (prefersReducedMotion) return;
    for (let i = 0; i < particles.petals.length; i += 1) {
      const pt = particles.petals[i];
      const tumbleScale = 0.3 + 0.7 * Math.abs(Math.cos(pt.tumblePhase));

      ctx.save();
      ctx.translate(pt.x, pt.y);
      ctx.rotate(pt.rot);
      ctx.scale(1, tumbleScale);

      if (b < 0.995) {
        ctx.globalAlpha = pt.alpha * (1 - b);
        ctx.drawImage(spriteBanks.petalGold[pt.depth], -pt.size * 0.5, -pt.size * 0.5, pt.size, pt.size);
      }
      if (b > 0.005) {
        ctx.globalAlpha = pt.alpha * b;
        ctx.drawImage(spriteBanks.petalPurple[pt.depth], -pt.size * 0.5, -pt.size * 0.5, pt.size, pt.size);
      }

      ctx.restore();
    }
  }

  function updateSimulation(dt) {
    const blendDiff = state.targetThemeBlend - state.themeBlend;
    if (Math.abs(blendDiff) > 0.002) {
      state.themeBlend += blendDiff * Math.min(1, dt * 5.2);
    } else {
      state.themeBlend = state.targetThemeBlend;
    }

    if (state.pointer.gust > 0.001) {
      state.pointer.gust *= Math.pow(0.18, dt);
    } else {
      state.pointer.gust = 0;
    }

    if (state.paused && state.mode === 'playing') {
      return;
    }

    if (!prefersReducedMotion) {
      state.windTime += dt * (state.paused ? 0 : 1);
    }

    if (state.mode === 'playing') {
      state.timeline += dt * state.speed;

      if (!state.impactTriggered && state.timeline >= PHASE.SEED_FALL_END) {
        state.impactTriggered = true;
        spawnImpactBurst();
        playSoftThud();
      }

      if (!state.hudShown && state.timeline >= PHASE.HUD_REVEAL) {
        state.hudShown = true;
        revealStoryHud();
      }

      if (state.timeline >= PHASE.COMPLETE) {
        state.mode = 'grown';
        updatePlayPauseUi();
        announceStatus('El árbol de flores en forma de corazón ha florecido por completo.');
      }
    }

    for (let i = particles.soil.length - 1; i >= 0; i -= 1) {
      const p = particles.soil[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        particles.soil.splice(i, 1);
        continue;
      }
      p.vy += 320 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }

    for (let i = particles.sparkles.length - 1; i >= 0; i -= 1) {
      const sp = particles.sparkles[i];
      sp.life += dt;
      if (sp.life >= sp.maxLife) {
        particles.sparkles.splice(i, 1);
        continue;
      }
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
    }

    if (!prefersReducedMotion && !state.paused) {
      for (let i = 0; i < particles.petals.length; i += 1) {
        const pt = particles.petals[i];
        pt.y += pt.vy * dt;
        pt.x += (pt.vx + Math.sin(state.windTime * 1.6 + pt.swayPhase) * (16 + pt.depth * 7)) * dt;
        pt.rot += pt.rotSpeed * dt;
        pt.tumblePhase += pt.tumbleSpeed * dt;
        if (pt.y > metrics.height + 28) {
          pt.y = -24;
          pt.x = Math.random() * metrics.width;
        }
        if (pt.x > metrics.width + 28) pt.x = -24;
        if (pt.x < -28) pt.x = metrics.width + 24;
      }

      for (let i = 0; i < particles.motes.length; i += 1) {
        const m = particles.motes[i];
        m.y += m.speedY * dt;
        if (m.y < -10) {
          m.y = metrics.groundY - 4;
          m.x = Math.random() * metrics.width;
        }
      }
    }
  }

  function renderScene(now) {
    if (!state.lastFrameTime) state.lastFrameTime = now;
    const rawDt = Math.min((now - state.lastFrameTime) / 1000, 0.05);
    state.lastFrameTime = now;

    updateSimulation(rawDt);

    ctx.save();
    ctx.setTransform(metrics.dpr, 0, 0, metrics.dpr, 0, 0);

    const b = state.themeBlend;
    drawSkyAndAtmosphere(b);
    drawDistantHills(b);
    drawTerrainAndGrass(b);
    drawStemCotyledonsAndBranches(b);
    drawHeartCanopy(b);
    drawSeedAndImpact(b);
    drawForegroundParticles(b);

    ctx.restore();

    state.rafId = window.requestAnimationFrame(renderScene);
  }

  // -----------------------------
  // UI Transitions & Controls
  // -----------------------------
  function announceStatus(text) {
    if (!sceneStatus) return;
    sceneStatus.textContent = text;
  }

  function revealStoryHud() {
    loveMessage?.classList.add('visible');
    celebrationMessage?.classList.add('visible');
  }

  function hideStoryHud() {
    loveMessage?.classList.remove('visible');
    celebrationMessage?.classList.remove('visible');
  }

  function resetFlowerSparkles() {
    for (let i = 0; i < metrics.heartFlowers.length; i += 1) {
      metrics.heartFlowers[i].sparkled = false;
    }
    particles.soil = [];
    particles.sparkles = [];
  }

  function startFromFlower() {
    if (state.mode !== 'intro') return;

    const btnRect = startFlowerBtn.getBoundingClientRect();
    state.flowerStartPoint = {
      x: btnRect.left + btnRect.width / 2,
      y: btnRect.top + btnRect.height / 2,
    };

    introHint?.classList.add('ocultar');
    startFlowerBtn.classList.add('encoger');
    introWrapper?.classList.add('is-departing');
    sceneControls.hidden = false;

    if (prefersReducedMotion) {
      introWrapper.hidden = true;
      state.mode = 'grown';
      state.timeline = PHASE.COMPLETE;
      state.impactTriggered = true;
      state.hudShown = true;
      revealStoryHud();
      updatePlayPauseUi();
      announceStatus('El árbol de flores en forma de corazón ha florecido.');
      return;
    }

    spawnBloomSparkle(state.flowerStartPoint.x, state.flowerStartPoint.y, 12);

    window.setTimeout(() => {
      introWrapper.hidden = true;
    }, 520);

    resetFlowerSparkles();
    state.mode = 'playing';
    state.paused = false;
    state.timeline = 0;
    state.impactTriggered = false;
    state.hudShown = false;
    updatePlayPauseUi();
    announceStatus('La semilla cae al suelo y comienza a germinar.');
  }

  function replayAnimation() {
    if (prefersReducedMotion) {
      state.mode = 'grown';
      state.timeline = PHASE.COMPLETE;
      state.hudShown = true;
      revealStoryHud();
      announceStatus('Vista completa restaurada.');
      return;
    }

    if (!state.flowerStartPoint) {
      state.flowerStartPoint = {
        x: metrics.centerX,
        y: metrics.height * 0.42,
      };
    }

    introWrapper.hidden = true;
    hideStoryHud();
    resetFlowerSparkles();
    state.mode = 'playing';
    state.paused = false;
    state.timeline = 0;
    state.impactTriggered = false;
    state.hudShown = false;
    updatePlayPauseUi();
    announceStatus('Repitiendo animación desde la caída de la semilla.');
  }

  function updatePlayPauseUi() {
    if (!playPauseBtn || !playPauseLabel) return;
    if (state.paused) {
      playPauseLabel.textContent = 'Reanudar';
      playPauseBtn.setAttribute('aria-label', 'Reanudar animación');
      iconPause?.setAttribute('hidden', '');
      iconPlay?.removeAttribute('hidden');
    } else {
      playPauseLabel.textContent = 'Pausar';
      playPauseBtn.setAttribute('aria-label', 'Pausar animación');
      iconPlay?.setAttribute('hidden', '');
      iconPause?.removeAttribute('hidden');
    }
  }

  function togglePlayPause() {
    state.paused = !state.paused;
    updatePlayPauseUi();
    announceStatus(state.paused ? 'Animación en pausa.' : 'Animación reanudada.');
  }

  function cycleSpeed() {
    state.speedIndex = (state.speedIndex + 1) % SPEED_STEPS.length;
    state.speed = SPEED_STEPS[state.speedIndex];
    const labelText = `${state.speed}×`;
    if (speedLabel) speedLabel.textContent = labelText;
    speedBtn?.setAttribute('aria-label', `Cambiar velocidad de animación, actual ${state.speed}x`);
  }

  function toggleSound() {
    state.soundEnabled = !state.soundEnabled;
    soundBtn?.setAttribute('aria-pressed', String(state.soundEnabled));
    soundBtn?.setAttribute('aria-label', state.soundEnabled ? 'Silenciar sonido ambiental' : 'Activar sonido ambiental');
    if (state.soundEnabled) {
      iconSoundOff?.setAttribute('hidden', '');
      iconSoundOn?.removeAttribute('hidden');
      playBloomChime(2);
    } else {
      iconSoundOn?.setAttribute('hidden', '');
      iconSoundOff?.removeAttribute('hidden');
    }
  }

  function toggleTheme() {
    state.isPurple = !state.isPurple;
    document.body.classList.toggle('theme-purple', state.isPurple);
    state.targetThemeBlend = state.isPurple ? 1 : 0;

    if (startFlowerImg) {
      startFlowerImg.src = state.isPurple ? 'flor-morada.svg' : 'flor.svg';
    }
    if (themeMeta) {
      themeMeta.setAttribute('content', state.isPurple ? '#f1e9fc' : '#fcf5e3');
    }

    loveMessage?.setAttribute('aria-pressed', String(state.isPurple));
    playBloomChime(state.isPurple ? 4 : 2);

    if (!prefersReducedMotion) {
      spawnGustPetals(metrics.heartCenterX, metrics.heartCenterY, 5);
    }
  }

  // -----------------------------
  // Native Secret Modal Dialog
  // -----------------------------
  function setupSecretDialog() {
    if (!secretDialog) return;

    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const isOutside = (e, dlg) => {
        const r = dlg.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      let pressedOutside = false;
      secretDialog.addEventListener('pointerdown', (e) => {
        pressedOutside = isOutside(e, secretDialog);
      });
      secretDialog.addEventListener('pointerup', (e) => {
        if (pressedOutside && isOutside(e, secretDialog)) {
          secretDialog.close();
        }
      });
    }

    secretDialog.addEventListener('close', () => {
      if (modalError) modalError.textContent = '';
      if (passwordInput) passwordInput.value = '';
      secretDialog.returnValue = '';
    });

    modalCloseBtn?.addEventListener('click', () => {
      secretDialog.close('dismiss');
    });

    celebrationMessage?.addEventListener('click', () => {
      if (typeof secretDialog.showModal === 'function') {
        secretDialog.showModal();
      }
    });

    passwordForm?.addEventListener('submit', (event) => {
      event.preventDefault();
      const value = (passwordInput?.value || '').trim();
      if (value === '160826') {
        if (modalTitle) modalTitle.textContent = 'Correcto! 💖';
        if (modalText) modalText.textContent = 'Enhorabuena, ahora tienes las llaves de mi corazón 🔑';
        passwordForm.remove();
        if (modalError) modalError.textContent = '';
        spawnGustPetals(metrics.heartCenterX, metrics.heartCenterY, 8);
        playBloomChime(5);
        return;
      }

      if (modalError) modalError.textContent = 'Contraseña incorrecta. Inténtalo otra vez.';
      if (passwordInput) {
        passwordInput.value = '';
        passwordInput.focus();
      }
    });
  }

  // -----------------------------
  // Event Listeners & Boot
  // -----------------------------
  startFlowerBtn?.addEventListener('click', startFromFlower);
  replayBtn?.addEventListener('click', replayAnimation);
  playPauseBtn?.addEventListener('click', togglePlayPause);
  speedBtn?.addEventListener('click', cycleSpeed);
  soundBtn?.addEventListener('click', toggleSound);
  loveMessage?.addEventListener('click', toggleTheme);

  canvas.addEventListener('pointermove', (e) => {
    if (state.mode !== 'grown' && state.timeline < PHASE.BLOOM_START) return;
    const dx = e.clientX - metrics.heartCenterX;
    const dy = e.clientY - metrics.heartCenterY;
    if (Math.hypot(dx, dy) < metrics.heartRadius * 1.35) {
      state.pointer.gust = Math.min(1, state.pointer.gust + 0.14);
      if (Math.random() < 0.08) {
        spawnGustPetals(e.clientX, e.clientY, 1);
      }
    }
  });

  canvas.addEventListener('pointerdown', (e) => {
    if (state.mode === 'intro') return;
    const dx = e.clientX - metrics.heartCenterX;
    const dy = e.clientY - metrics.heartCenterY;
    if (Math.hypot(dx, dy) < metrics.heartRadius * 1.4) {
      state.pointer.gust = 1;
      spawnGustPetals(e.clientX, e.clientY, 3);
      spawnBloomSparkle(e.clientX, e.clientY, 4);
    }
  });

  reducedMotionQuery.addEventListener('change', (e) => {
    prefersReducedMotion = e.matches;
    if (prefersReducedMotion && state.mode === 'playing') {
      state.mode = 'grown';
      state.timeline = PHASE.COMPLETE;
      state.impactTriggered = true;
      state.hudShown = true;
      revealStoryHud();
    }
  });

  window.addEventListener('resize', resizeCanvas);

  buildSpriteBanks();
  resizeCanvas();
  setupSecretDialog();
  state.rafId = window.requestAnimationFrame(renderScene);
})();
