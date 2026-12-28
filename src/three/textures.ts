import * as THREE from 'three';

export interface PBRTextureSet {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  dispose: () => void;
}

// Deterministic pseudo-random helper so textures look crisp & organic with zero flicker
function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function getEffectiveAnisotropy(renderer: THREE.WebGLRenderer): number {
  const max = renderer.capabilities.getMaxAnisotropy();
  return window.innerWidth <= 1024 ? Math.min(max, 4) : Math.min(max, 8);
}

function configureTexture(
  canvas: HTMLCanvasElement,
  renderer: THREE.WebGLRenderer,
  repeatX: number,
  repeatY: number,
  isColor: boolean
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = getEffectiveAnisotropy(renderer);
  tex.needsUpdate = true;
  return tex;
}

function makeCanvas(width = 512, height = width): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

/**
 * Generates a tileable tangent-space normal map from a grayscale height canvas.
 * Tangent-space normals catch grazing sunlight far more crisply than bump maps alone.
 */
function bumpCanvasToNormalTexture(
  bumpCanvas: HTMLCanvasElement,
  renderer: THREE.WebGLRenderer,
  repeatX: number,
  repeatY: number,
  strength = 2.6
): THREE.CanvasTexture {
  const w = bumpCanvas.width;
  const h = bumpCanvas.height;
  const srcCtx = bumpCanvas.getContext('2d')!;
  const src = srcCtx.getImageData(0, 0, w, h).data;

  const [outCanvas, outCtx] = makeCanvas(w, h);
  const outImg = outCtx.createImageData(w, h);
  const dst = outImg.data;

  const sample = (x: number, y: number): number => {
    const wx = ((x % w) + w) % w;
    const wy = ((y % h) + h) % h;
    return src[(wy * w + wx) * 4] / 255;
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      // Sobel derivative for clean smooth gradients
      const tl = sample(x - 1, y - 1);
      const t = sample(x, y - 1);
      const tr = sample(x + 1, y - 1);
      const l = sample(x - 1, y);
      const r = sample(x + 1, y);
      const bl = sample(x - 1, y + 1);
      const b = sample(x, y + 1);
      const br = sample(x + 1, y + 1);

      const dX = (tr + 2 * r + br - (tl + 2 * l + bl)) * strength;
      const dY = (bl + 2 * b + br - (tl + 2 * t + tr)) * strength;
      const dZ = 1.0;

      const invLen = 1 / Math.sqrt(dX * dX + dY * dY + dZ * dZ);
      const idx = (y * w + x) * 4;
      dst[idx] = Math.round((-dX * invLen * 0.5 + 0.5) * 255);
      dst[idx + 1] = Math.round((-dY * invLen * 0.5 + 0.5) * 255);
      dst[idx + 2] = Math.round((dZ * invLen * 0.5 + 0.5) * 255);
      dst[idx + 3] = 255;
    }
  }

  outCtx.putImageData(outImg, 0, 0);
  return configureTexture(outCanvas, renderer, repeatX, repeatY, false);
}

/**
 * Rich Architectural Equirectangular Environment Map (1024x512).
 * Built specifically so glass panes facing the camera reflect blue sky, sunlit clouds,
 * warm golden sun glow, neighboring architectural villas, garden trees, and ground bounce.
 */
export function createArchitecturalEnvTexture(
  renderer: THREE.WebGLRenderer,
  sunAzimuthDeg = 42,
  sunElevationDeg = 27
): THREE.CanvasTexture {
  const W = 1024;
  const H = 512;
  const rand = seededRandom(909);
  const [c, ctx] = makeCanvas(W, H);
  const horizonY = Math.round(H * 0.5);

  // 1. Sky dome vertical atmospheric gradient
  const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
  skyGrad.addColorStop(0.0, '#1C4E86'); // Deep crisp azure zenith
  skyGrad.addColorStop(0.38, '#3B78B5'); // Rich clear daytime blue
  skyGrad.addColorStop(0.72, '#86B6DC'); // Bright sky blue
  skyGrad.addColorStop(0.92, '#D8E3EC'); // Crisp atmospheric horizon haze
  skyGrad.addColorStop(1.0, '#EFE0C9'); // Subtle warm golden horizon rim
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, W, horizonY + 4);

  // 2. Lower ground bounce hemisphere (warm stone courtyard + dark shadows + garden edge)
  const gndGrad = ctx.createLinearGradient(0, horizonY, 0, H);
  gndGrad.addColorStop(0.0, '#6E665B'); // Distant warm earth/stone horizon
  gndGrad.addColorStop(0.16, '#4B5056'); // Courtyard shaded slate
  gndGrad.addColorStop(0.42, '#343A42'); // Deep basalt terrace reflection
  gndGrad.addColorStop(1.0, '#1D2126'); // Ground shadow core
  ctx.fillStyle = gndGrad;
  ctx.fillRect(0, horizonY, W, H - horizonY);

  // Subtle turquoise swimming pool reflection patch in foreground ground zone
  const poolGrad = ctx.createRadialGradient(W * 0.72, horizonY + H * 0.16, 6, W * 0.72, horizonY + H * 0.16, 120);
  poolGrad.addColorStop(0, 'rgba(65, 165, 205, 0.58)');
  poolGrad.addColorStop(0.6, 'rgba(42, 118, 152, 0.25)');
  poolGrad.addColorStop(1, 'rgba(42, 118, 152, 0)');
  ctx.fillStyle = poolGrad;
  ctx.fillRect(W * 0.55, horizonY + 8, W * 0.35, H * 0.32);

  // 3. Soft sunlit cumulus cloud banks across the entire sky hemisphere
  const drawCloudCluster = (cx: number, cy: number, spreadX: number, spreadY: number, puffs: number, alpha: number) => {
    for (let i = 0; i < puffs; i++) {
      const px = cx + (rand() - 0.5) * spreadX;
      const py = cy + (rand() - 0.5) * spreadY;
      const rx = (22 + rand() * 44) * (spreadX / 150);
      const ry = (10 + rand() * 20) * (spreadY / 45);
      // Shaded cool underside
      ctx.save();
      ctx.translate(px, py + ry * 0.25);
      ctx.scale(1, ry / rx);
      const sg = ctx.createRadialGradient(0, 0, rx * 0.08, 0, 0, rx);
      sg.addColorStop(0, `rgba(175, 192, 210, ${alpha * 0.55})`);
      sg.addColorStop(1, 'rgba(175, 192, 210, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      // Warm sunlit cloud top
      ctx.save();
      ctx.translate(px, py - ry * 0.1);
      ctx.scale(1, ry / rx);
      const lg = ctx.createRadialGradient(-rx * 0.1, -rx * 0.1, rx * 0.06, 0, 0, rx);
      lg.addColorStop(0, `rgba(255, 251, 244, ${alpha})`);
      lg.addColorStop(0.55, `rgba(244, 246, 250, ${alpha * 0.62})`);
      lg.addColorStop(1, 'rgba(244, 246, 250, 0)');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  };

  for (let i = 0; i < 16; i++) {
    const cx = rand() * W;
    const cy = 44 + rand() * (horizonY - 95);
    const s = 0.75 + rand() * 1.1;
    drawCloudCluster(cx, cy, 120 * s, 32 * s, 7 + Math.floor(rand() * 5), 0.36 + rand() * 0.28);
    // Wrap horizontally so equirectangular seam stays invisible
    if (cx < 140) drawCloudCluster(cx + W, cy, 120 * s, 32 * s, 6, 0.38);
    if (cx > W - 140) drawCloudCluster(cx - W, cy, 120 * s, 32 * s, 6, 0.38);
  }

  // 4. Warm golden directional Sun glow & disc matching scene sun position
  const sunU = (((sunAzimuthDeg / 360) + 0.5) % 1) * W;
  const sunV = (0.5 - sunElevationDeg / 180) * H;
  const halo = ctx.createRadialGradient(sunU, sunV, 6, sunU, sunV, 190);
  halo.addColorStop(0.0, 'rgba(255, 248, 224, 1.0)');
  halo.addColorStop(0.09, 'rgba(255, 232, 180, 0.85)');
  halo.addColorStop(0.28, 'rgba(255, 210, 145, 0.32)');
  halo.addColorStop(1.0, 'rgba(255, 200, 130, 0.0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(sunU, sunV, 190, 0, Math.PI * 2);
  ctx.fill();

  // Also add a warm secondary sky-reflection hotspot facing the front glass (+Z = ~0.75*W in Three equirect)
  const frontHighlight = ctx.createRadialGradient(W * 0.72, horizonY - 98, 12, W * 0.72, horizonY - 98, 145);
  frontHighlight.addColorStop(0.0, 'rgba(255, 244, 218, 0.58)');
  frontHighlight.addColorStop(0.45, 'rgba(255, 225, 180, 0.22)');
  frontHighlight.addColorStop(1.0, 'rgba(255, 225, 180, 0.0)');
  ctx.fillStyle = frontHighlight;
  ctx.fillRect(W * 0.5, 0, W * 0.45, horizonY);

  // 5. Distant warm hills / city horizon band
  ctx.fillStyle = 'rgba(130, 138, 150, 0.42)';
  ctx.beginPath();
  ctx.moveTo(0, horizonY + 8);
  for (let x = 0; x <= W; x += 24) {
    const h = 8 + Math.sin(x * 0.015) * 6 + Math.cos(x * 0.033) * 4;
    ctx.lineTo(x, horizonY - h);
  }
  ctx.lineTo(W, horizonY + 8);
  ctx.closePath();
  ctx.fill();

  // 6. Neighboring architectural villa silhouettes (so front glass reflects real buildings!)
  const drawVillaBlock = (bx: number, bw: number, bh: number, wallColor: string, roofColor: string, litSide: 'left' | 'right') => {
    const by = horizonY - bh;
    // Main stucco mass
    ctx.fillStyle = wallColor;
    ctx.fillRect(bx, by, bw, bh + 18);
    // Shaded side plane for 3D depth
    const sideW = Math.round(bw * 0.22);
    ctx.fillStyle = 'rgba(32, 38, 46, 0.28)';
    ctx.fillRect(litSide === 'right' ? bx : bx + bw - sideW, by, sideW, bh + 18);
    // Crisp dark architectural roof parapet
    ctx.fillStyle = roofColor;
    ctx.fillRect(bx - 3, by - 5, bw + 6, 7);
    // Second floor dark ribbon windows
    const winRows = bh > 62 ? 2 : 1;
    for (let r = 0; r < winRows; r++) {
      const wy = by + 12 + r * 28;
      ctx.fillStyle = 'rgba(38, 52, 66, 0.72)';
      const winCount = Math.max(2, Math.floor(bw / 26));
      for (let wIdx = 0; wIdx < winCount; wIdx++) {
        const wx = bx + 8 + wIdx * ((bw - 16) / winCount);
        const ww = Math.max(10, (bw - 24) / winCount - 4);
        ctx.fillRect(wx, wy, ww, 14);
        // Subtle warm glint inside window
        ctx.fillStyle = 'rgba(255, 224, 175, 0.16)';
        ctx.fillRect(wx + 1, wy + 1, ww * 0.38, 12);
        ctx.fillStyle = 'rgba(38, 52, 66, 0.72)';
      }
    }
    // Garden boundary wall below villa
    ctx.fillStyle = '#B8AD9E';
    ctx.fillRect(bx - 10, horizonY - 12, bw + 20, 26);
    ctx.fillStyle = '#4A4640';
    ctx.fillRect(bx - 10, horizonY - 14, bw + 20, 3);
  };

  // Spread modern neighboring homes all around 360°, concentrated in the glass reflection band
  const buildings = [
    { x: 42, w: 86, h: 72, wc: '#D6CBB8', rc: '#393E45', lit: 'right' as const },
    { x: 168, w: 108, h: 58, wc: '#C6B9A6', rc: '#2D3238', lit: 'left' as const },
    { x: 318, w: 72, h: 66, wc: '#B9AF9F', rc: '#3A4048', lit: 'right' as const },
    { x: 460, w: 95, h: 52, wc: '#D4C8B4', rc: '#2E343B', lit: 'left' as const },
    { x: 605, w: 112, h: 78, wc: '#DDD2C1', rc: '#2E3339', lit: 'right' as const },
    { x: 745, w: 92, h: 64, wc: '#C4B6A1', rc: '#353A42', lit: 'left' as const },
    { x: 878, w: 102, h: 70, wc: '#CEC2B0', rc: '#333840', lit: 'right' as const },
  ];
  for (const b of buildings) {
    drawVillaBlock(b.x, b.w, b.h, b.wc, b.rc, b.lit);
  }

  // 7. Layered olive & courtyard tree silhouettes along horizon (creates organic reflection contrast!)
  const drawTreeSilhouette = (tx: number, baseY: number, scale: number) => {
    // Trunk
    ctx.fillStyle = '#3B3025';
    ctx.fillRect(tx - 3 * scale, baseY - 26 * scale, 6 * scale, 32 * scale);
    // Shaded foliage clusters
    const clusters = [
      [0, -34, 22, '#314229'],
      [-16, -24, 16, '#273621'],
      [17, -25, 16, '#394E31'],
      [-8, -42, 15, '#465D3B'],
      [10, -40, 14, '#506A43'],
    ] as const;
    for (const [ox, oy, rad, col] of clusters) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(tx + ox * scale, baseY + oy * scale, rad * scale, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  for (let i = 0; i < 20; i++) {
    const tx = i * 52 + (rand() - 0.5) * 28;
    const sc = 0.65 + rand() * 0.75;
    drawTreeSilhouette(tx, horizonY + 8, sc);
  }

  // Subtle horizon atmospheric mist unifying sky, buildings & trees
  const mistGrad = ctx.createLinearGradient(0, horizonY - 22, 0, horizonY + 18);
  mistGrad.addColorStop(0, 'rgba(225, 220, 212, 0)');
  mistGrad.addColorStop(0.5, 'rgba(225, 218, 206, 0.24)');
  mistGrad.addColorStop(1, 'rgba(110, 102, 92, 0)');
  ctx.fillStyle = mistGrad;
  ctx.fillRect(0, horizonY - 22, W, 40);

  const envTex = new THREE.CanvasTexture(c);
  envTex.colorSpace = THREE.SRGBColorSpace;
  envTex.mapping = THREE.EquirectangularReflectionMapping;
  envTex.anisotropy = getEffectiveAnisotropy(renderer);
  envTex.needsUpdate = true;
  return envTex;
}

/**
 * Architectural Stucco / Smooth Plaster walls with fine sand grain relief & normal map
 */
export function createStuccoPBR(
  renderer: THREE.WebGLRenderer,
  repeatX = 3,
  repeatY = 2
): PBRTextureSet {
  const size = 512;
  const rand = seededRandom(101);
  const [albedoC, aCtx] = makeCanvas(size);
  const [bumpC, bCtx] = makeCanvas(size);
  const [roughC, rCtx] = makeCanvas(size);

  // Rich warm greige-white architectural stucco (holds highlight detail cleanly in sunlight)
  aCtx.fillStyle = '#CFC7BA';
  aCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#E0E0E0';
  rCtx.fillRect(0, 0, size, size);

  // Broad trowel movement clouds
  for (let i = 0; i < 64; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 38 + rand() * 82;
    const tone = rand() > 0.5 ? 'rgba(248,242,232,0.09)' : 'rgba(132,122,108,0.11)';
    const g = aCtx.createRadialGradient(x, y, 4, x, y, r);
    g.addColorStop(0, tone);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    aCtx.fillStyle = g;
    aCtx.fillRect(x - r, y - r, r * 2, r * 2);

    const bTone = rand() > 0.5 ? 'rgba(210,210,210,0.11)' : 'rgba(60,60,60,0.11)';
    const bg = bCtx.createRadialGradient(x, y, 4, x, y, r);
    bg.addColorStop(0, bTone);
    bg.addColorStop(1, 'rgba(128,128,128,0)');
    bCtx.fillStyle = bg;
    bCtx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // Fine mineral sand grain
  for (let i = 0; i < 11000; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const s = 1 + rand() * 2;
    const dark = rand() > 0.45;
    aCtx.fillStyle = dark ? 'rgba(102,94,82,0.12)' : 'rgba(255,250,242,0.13)';
    aCtx.fillRect(x, y, s, s);
    bCtx.fillStyle = dark ? 'rgba(45,45,45,0.28)' : 'rgba(220,220,220,0.24)';
    bCtx.fillRect(x, y, s, s);
    rCtx.fillStyle = dark ? 'rgba(250,250,250,0.25)' : 'rgba(178,178,178,0.25)';
    rCtx.fillRect(x, y, s, s);
  }

  const map = configureTexture(albedoC, renderer, repeatX, repeatY, true);
  const bumpMap = configureTexture(bumpC, renderer, repeatX, repeatY, false);
  const normalMap = bumpCanvasToNormalTexture(bumpC, renderer, repeatX, repeatY, 1.8);
  const roughnessMap = configureTexture(roughC, renderer, repeatX, repeatY, false);

  return {
    map,
    bumpMap,
    normalMap,
    roughnessMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
      normalMap.dispose();
      roughnessMap.dispose();
    },
  };
}

/**
 * Rich Warm Stacked Travertine / Natural Sandstone Cladding with deep mortar joints,
 * subtle edge AO, mineral veins, pitting & crisp tangent-space Normal Map.
 */
export function createTravertineCladdingPBR(
  renderer: THREE.WebGLRenderer,
  repeatX = 2,
  repeatY = 1.5
): PBRTextureSet {
  const size = 512;
  const rand = seededRandom(202);
  const [albedoC, aCtx] = makeCanvas(size);
  const [bumpC, bCtx] = makeCanvas(size);
  const [roughC, rCtx] = makeCanvas(size);

  // Deep recessed shadow mortar bed
  aCtx.fillStyle = '#5E5345';
  aCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#121212';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#FAFAFA';
  rCtx.fillRect(0, 0, size, size);

  const rows = 8;
  const rowH = size / rows;
  const gap = 5;

  for (let row = 0; row < rows; row++) {
    const cols = row % 2 === 0 ? 3 : 4;
    const offset = row % 2 === 0 ? 0 : -46;
    let x = offset;
    for (let col = 0; col <= cols + 1; col++) {
      const w = size / cols + (rand() - 0.5) * 28;
      const bx = x + gap * 0.5;
      const by = row * rowH + gap * 0.5;
      const bw = w - gap;
      const bh = rowH - gap;

      // Calibrated warm limestone/travertine range (dramatic relief under warm sun!)
      const baseL = 148 + Math.floor((rand() - 0.5) * 38);
      const rCol = Math.min(212, baseL + 22);
      const gCol = Math.min(198, baseL + 9);
      const bCol = Math.max(82, baseL - 16);

      aCtx.fillStyle = `rgb(${rCol},${gCol},${bCol})`;
      aCtx.fillRect(bx, by, bw, bh);

      // Subtle inner ambient shading gradient along block edges (gives real physical thickness!)
      const edgeGrad = aCtx.createLinearGradient(bx, by, bx, by + bh);
      edgeGrad.addColorStop(0.0, 'rgba(255, 248, 234, 0.2)');
      edgeGrad.addColorStop(0.14, 'rgba(255, 248, 234, 0)');
      edgeGrad.addColorStop(0.84, 'rgba(55, 44, 32, 0)');
      edgeGrad.addColorStop(1.0, 'rgba(55, 44, 32, 0.28)');
      aCtx.fillStyle = edgeGrad;
      aCtx.fillRect(bx, by, bw, bh);

      // Sedimentary horizontal mineral striations
      for (let v = 0; v < 9; v++) {
        const vy = by + rand() * bh;
        const vh = 1.2 + rand() * 4.5;
        const darker = rand() > 0.34;
        aCtx.fillStyle = darker
          ? `rgba(88,73,56,${0.12 + rand() * 0.16})`
          : `rgba(232,220,198,${0.1 + rand() * 0.13})`;
        aCtx.fillRect(bx, vy, bw, vh);

        bCtx.fillStyle = darker ? 'rgba(85,85,85,0.52)' : 'rgba(225,225,225,0.45)';
        bCtx.fillRect(bx, vy, bw, vh);
      }

      // Elevated block height in bump/normal map with beveled edges
      const bVal = 178 + Math.floor((rand() - 0.5) * 62);
      bCtx.fillStyle = `rgb(${Math.round(bVal * 0.65)},${Math.round(bVal * 0.65)},${Math.round(bVal * 0.65)})`;
      bCtx.fillRect(bx + 1, by + 1, Math.max(0, bw - 2), Math.max(0, bh - 2));
      bCtx.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
      bCtx.fillRect(bx + 3, by + 3, Math.max(0, bw - 6), Math.max(0, bh - 6));

      // Natural stone roughness variation (honed vs matte stone pores)
      const rVal = 178 + Math.floor(rand() * 58);
      rCtx.fillStyle = `rgb(${rVal},${rVal},${rVal})`;
      rCtx.fillRect(bx, by, bw, bh);

      // Subtle bevel edge catchlight at top + shadow lip at bottom
      aCtx.fillStyle = 'rgba(255,248,236,0.22)';
      aCtx.fillRect(bx, by, bw, 1.5);
      aCtx.fillStyle = 'rgba(42,33,22,0.34)';
      aCtx.fillRect(bx, by + bh - 2, bw, 2);

      x += w;
    }
  }

  // Fine travertine natural pitting
  for (let i = 0; i < 6200; i++) {
    const px = rand() * size;
    const py = rand() * size;
    const ps = 1 + rand() * 2.8;
    aCtx.fillStyle = 'rgba(68,54,40,0.18)';
    aCtx.fillRect(px, py, ps, ps * 0.65);
    bCtx.fillStyle = 'rgba(25,25,25,0.42)';
    bCtx.fillRect(px, py, ps, ps * 0.65);
  }

  const map = configureTexture(albedoC, renderer, repeatX, repeatY, true);
  const bumpMap = configureTexture(bumpC, renderer, repeatX, repeatY, false);
  const normalMap = bumpCanvasToNormalTexture(bumpC, renderer, repeatX, repeatY, 3.8);
  const roughnessMap = configureTexture(roughC, renderer, repeatX, repeatY, false);

  return {
    map,
    bumpMap,
    normalMap,
    roughnessMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
      normalMap.dispose();
      roughnessMap.dispose();
    },
  };
}

/**
 * Coarse Rough Sand-Textured Matte Powder-Coated Aluminum PBR (Sabla / Fine-Texture Matte).
 * Produces crisp isotropic mineral grain across albedo, bump, tangent-space normal, and high-roughness maps.
 */
export function createSandTexturedAluminumPBR(
  renderer: THREE.WebGLRenderer,
  repeatX = 3.5,
  repeatY = 3.5
): PBRTextureSet {
  const size = 512;
  const rand = seededRandom(747);
  const [albedoC, aCtx] = makeCanvas(size);
  const [bumpC, bCtx] = makeCanvas(size);
  const [roughC, rCtx] = makeCanvas(size);

  // Neutral near-white albedo so profileMat.color renders exact powder-coat hex hues accurately
  aCtx.fillStyle = '#F6F6F6';
  aCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);
  // Subtle matte roughness map modulation near 1.0 (multiplied by material.roughness = 0.85)
  rCtx.fillStyle = '#F2F2F2';
  rCtx.fillRect(0, 0, size, size);

  // Soft underlying orange-peel powder-coat micro-undulation
  for (let i = 0; i < 420; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 6 + rand() * 14;
    const high = rand() > 0.5;
    const g = bCtx.createRadialGradient(x, y, 0.5, x, y, r);
    g.addColorStop(0, high ? 'rgba(195,195,195,0.22)' : 'rgba(65,65,65,0.22)');
    g.addColorStop(1, 'rgba(128,128,128,0)');
    bCtx.fillStyle = g;
    bCtx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // Dense uniform rough sand grain speckles (gives authentic tactile powder-coated matte appearance!)
  const aImg = aCtx.getImageData(0, 0, size, size);
  const bImg = bCtx.getImageData(0, 0, size, size);
  const rImg = rCtx.getImageData(0, 0, size, size);
  const ad = aImg.data;
  const bd = bImg.data;
  const rd = rImg.data;

  for (let i = 0; i < size * size; i++) {
    const idx = i * 4;
    const n1 = rand();
    const n2 = rand();
    // Crisp high-frequency sand grit height variance
    const grit = (n1 - 0.5) * 140 + (n2 - 0.5) * 60;
    const bv = Math.max(0, Math.min(255, Math.round(bd[idx] + grit)));
    bd[idx] = bv;
    bd[idx + 1] = bv;
    bd[idx + 2] = bv;

    // Very subtle tonal speckle so dark colors (charcoal/sumaqi/slate) read authentically textured
    const toneDelta = Math.round((n1 - 0.5) * 26);
    const av = Math.max(205, Math.min(255, ad[idx] + toneDelta));
    ad[idx] = av;
    ad[idx + 1] = av;
    ad[idx + 2] = av;

    // Keep effective roughness strictly matte (0.90..1.0 * 0.85 ≈ 0.77..0.85) with occasional micro-mica glint
    const isMica = n1 > 0.992;
    const rv = isMica ? 178 : Math.max(225, Math.min(255, 240 + Math.round((n2 - 0.5) * 26)));
    rd[idx] = rv;
    rd[idx + 1] = rv;
    rd[idx + 2] = rv;
  }

  aCtx.putImageData(aImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  const map = configureTexture(albedoC, renderer, repeatX, repeatY, true);
  const bumpMap = configureTexture(bumpC, renderer, repeatX, repeatY, false);
  const normalMap = bumpCanvasToNormalTexture(bumpC, renderer, repeatX, repeatY, 1.45);
  const roughnessMap = configureTexture(roughC, renderer, repeatX, repeatY, false);

  return {
    map,
    bumpMap,
    normalMap,
    roughnessMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
      normalMap.dispose();
      roughnessMap.dispose();
    },
  };
}

/**
 * Brushed / Anodized Architectural Aluminum micro-grain texture (for chrome/steel handles & hardware).
 */
export function createBrushedAluminumPBR(
  renderer: THREE.WebGLRenderer,
  repeatX = 1.5,
  repeatY = 4
): PBRTextureSet {
  const size = 256;
  const rand = seededRandom(424);
  const [albedoC, aCtx] = makeCanvas(size);
  const [bumpC, bCtx] = makeCanvas(size);
  const [roughC, rCtx] = makeCanvas(size);

  // Neutral near-white albedo so material.color tints accurately for all powder-coat/anodized options!
  aCtx.fillStyle = '#ECEEEF';
  aCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#525252'; // ~0.32 satin brushed metallic sheen
  rCtx.fillRect(0, 0, size, size);

  // Fine longitudinal brushed streaks
  for (let i = 0; i < 620; i++) {
    const x = rand() * size;
    const len = 30 + rand() * size;
    const y = rand() * size;
    const bright = rand() > 0.48;
    aCtx.strokeStyle = bright ? 'rgba(255,255,255,0.08)' : 'rgba(180,188,196,0.09)';
    aCtx.lineWidth = 0.8 + rand() * 1.1;
    aCtx.beginPath();
    aCtx.moveTo(x, y);
    aCtx.lineTo(x, y + len);
    aCtx.stroke();

    bCtx.strokeStyle = bright ? 'rgba(165,165,165,0.16)' : 'rgba(95,95,95,0.16)';
    bCtx.lineWidth = 0.9;
    bCtx.beginPath();
    bCtx.moveTo(x, y);
    bCtx.lineTo(x, y + len);
    bCtx.stroke();

    rCtx.strokeStyle = bright ? 'rgba(42,42,42,0.35)' : 'rgba(115,115,115,0.32)';
    rCtx.lineWidth = 1.0;
    rCtx.beginPath();
    rCtx.moveTo(x, y);
    rCtx.lineTo(x, y + len);
    rCtx.stroke();
  }

  const map = configureTexture(albedoC, renderer, repeatX, repeatY, true);
  const bumpMap = configureTexture(bumpC, renderer, repeatX, repeatY, false);
  const normalMap = bumpCanvasToNormalTexture(bumpC, renderer, repeatX, repeatY, 0.7);
  const roughnessMap = configureTexture(roughC, renderer, repeatX, repeatY, false);

  return {
    map,
    bumpMap,
    normalMap,
    roughnessMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
      normalMap.dispose();
      roughnessMap.dispose();
    },
  };
}

/**
 * Extremely subtle tempered architectural glass roller-wave normal map
 * so reflected clouds, buildings & frames look optically realistic instead of CG-flat mirrors.
 */
export function createGlassWaveNormalTexture(renderer: THREE.WebGLRenderer): THREE.CanvasTexture {
  const size = 256;
  const [c, ctx] = makeCanvas(size);
  const img = ctx.createImageData(size, size);
  const d = img.data;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = (x / size) * Math.PI * 2;
      const v = (y / size) * Math.PI * 2;
      const val =
        128 +
        Math.sin(u * 2 + Math.cos(v) * 0.4) * 32 +
        Math.sin(v * 3 + Math.sin(u * 2) * 0.35) * 20;
      const idx = (y * size + x) * 4;
      d[idx] = val;
      d[idx + 1] = val;
      d[idx + 2] = val;
      d[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return bumpCanvasToNormalTexture(c, renderer, 1.4, 2.2, 0.45);
}

/**
 * Exterior Basalt / Charcoal Slate Paving Tiles for terrace & courtyard walkway
 */
export function createBasaltPaverPBR(
  renderer: THREE.WebGLRenderer,
  repeatX = 5,
  repeatY = 4
): PBRTextureSet {
  const size = 512;
  const rand = seededRandom(303);
  const [albedoC, aCtx] = makeCanvas(size);
  const [bumpC, bCtx] = makeCanvas(size);
  const [roughC, rCtx] = makeCanvas(size);

  aCtx.fillStyle = '#1D2024';
  aCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#181818';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#F5F5F5';
  rCtx.fillRect(0, 0, size, size);

  const tiles = 4;
  const tileS = size / tiles;
  const grout = 5;

  for (let row = 0; row < tiles; row++) {
    for (let col = 0; col < tiles; col++) {
      const tx = col * tileS + grout * 0.5;
      const ty = row * tileS + grout * 0.5;
      const tw = tileS - grout;
      const th = tileS - grout;

      const shade = 62 + Math.floor((rand() - 0.5) * 20);
      aCtx.fillStyle = `rgb(${shade},${shade + 4},${shade + 8})`;
      aCtx.fillRect(tx, ty, tw, th);

      for (let v = 0; v < 11; v++) {
        aCtx.strokeStyle =
          rand() > 0.5 ? 'rgba(130,140,152,0.14)' : 'rgba(20,24,28,0.22)';
        aCtx.lineWidth = 1 + rand() * 2.2;
        aCtx.beginPath();
        aCtx.moveTo(tx + rand() * tw, ty + rand() * th);
        aCtx.lineTo(tx + rand() * tw, ty + rand() * th);
        aCtx.stroke();
      }

      const bVal = 178 + Math.floor((rand() - 0.5) * 32);
      bCtx.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
      bCtx.fillRect(tx + 2, ty + 2, tw - 4, th - 4);

      const rVal = 148 + Math.floor(rand() * 55);
      rCtx.fillStyle = `rgb(${rVal},${rVal},${rVal})`;
      rCtx.fillRect(tx, ty, tw, th);
    }
  }

  for (let i = 0; i < 7200; i++) {
    const px = rand() * size;
    const py = rand() * size;
    const dark = rand() > 0.5;
    aCtx.fillStyle = dark ? 'rgba(18,22,26,0.16)' : 'rgba(155,165,175,0.1)';
    aCtx.fillRect(px, py, 2, 2);
    bCtx.fillStyle = dark ? 'rgba(85,85,85,0.25)' : 'rgba(218,218,218,0.2)';
    bCtx.fillRect(px, py, 2, 2);
  }

  const map = configureTexture(albedoC, renderer, repeatX, repeatY, true);
  const bumpMap = configureTexture(bumpC, renderer, repeatX, repeatY, false);
  const normalMap = bumpCanvasToNormalTexture(bumpC, renderer, repeatX, repeatY, 2.8);
  const roughnessMap = configureTexture(roughC, renderer, repeatX, repeatY, false);

  return {
    map,
    bumpMap,
    normalMap,
    roughnessMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
      normalMap.dispose();
      roughnessMap.dispose();
    },
  };
}

/**
 * Rich Architectural Walnut / Teak Wood Planks for balcony deck, soffits & interior flooring
 */
export function createTimberPBR(
  renderer: THREE.WebGLRenderer,
  repeatX = 3,
  repeatY = 2,
  warmDark = false
): PBRTextureSet {
  const size = 512;
  const rand = seededRandom(warmDark ? 404 : 505);
  const [albedoC, aCtx] = makeCanvas(size);
  const [bumpC, bCtx] = makeCanvas(size);
  const [roughC, rCtx] = makeCanvas(size);

  const planks = 8;
  const plankH = size / planks;

  for (let p = 0; p < planks; p++) {
    const y = p * plankH;
    const baseR = (warmDark ? 108 : 148) + Math.floor((rand() - 0.5) * 28);
    const baseG = (warmDark ? 68 : 104) + Math.floor((rand() - 0.5) * 22);
    const baseB = (warmDark ? 39 : 66) + Math.floor((rand() - 0.5) * 14);

    aCtx.fillStyle = `rgb(${baseR},${baseG},${baseB})`;
    aCtx.fillRect(0, y, size, plankH);

    for (let g = 0; g < 22; g++) {
      const gy = y + (g / 22) * plankH + (rand() - 0.5) * 2;
      aCtx.strokeStyle =
        rand() > 0.35 ? 'rgba(46,24,10,0.2)' : 'rgba(225,192,150,0.14)';
      aCtx.lineWidth = 1 + rand() * 1.9;
      aCtx.beginPath();
      aCtx.moveTo(0, gy);
      aCtx.bezierCurveTo(
        size * 0.33,
        gy + (rand() - 0.5) * 6,
        size * 0.66,
        gy + (rand() - 0.5) * 6,
        size,
        gy
      );
      aCtx.stroke();

      bCtx.strokeStyle = rand() > 0.5 ? 'rgba(202,202,202,0.34)' : 'rgba(90,90,90,0.34)';
      bCtx.lineWidth = 1.5;
      bCtx.beginPath();
      bCtx.moveTo(0, gy);
      bCtx.lineTo(size, gy);
      bCtx.stroke();
    }

    aCtx.fillStyle = 'rgba(24,12,5,0.78)';
    aCtx.fillRect(0, y, size, 3.5);
    bCtx.fillStyle = '#121212';
    bCtx.fillRect(0, y, size, 4.5);

    const rVal = 118 + Math.floor(rand() * 48);
    rCtx.fillStyle = `rgb(${rVal},${rVal},${rVal})`;
    rCtx.fillRect(0, y + 3, size, plankH - 3);
    rCtx.fillStyle = '#F2F2F2';
    rCtx.fillRect(0, y, size, 3);
  }

  const map = configureTexture(albedoC, renderer, repeatX, repeatY, true);
  const bumpMap = configureTexture(bumpC, renderer, repeatX, repeatY, false);
  const normalMap = bumpCanvasToNormalTexture(bumpC, renderer, repeatX, repeatY, 2.2);
  const roughnessMap = configureTexture(roughC, renderer, repeatX, repeatY, false);

  return {
    map,
    bumpMap,
    normalMap,
    roughnessMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
      normalMap.dispose();
      roughnessMap.dispose();
    },
  };
}

/**
 * Pool Ceramic Mosaic Tiles & Water Ripple Bump Map
 */
export function createPoolMosaicTexture(renderer: THREE.WebGLRenderer): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256);
  const rand = seededRandom(606);
  ctx.fillStyle = '#E5F2F8';
  ctx.fillRect(0, 0, 256, 256);

  const cells = 12;
  const s = 256 / cells;
  for (let r = 0; r < cells; r++) {
    for (let col = 0; col < cells; col++) {
      const shade = rand();
      ctx.fillStyle =
        shade > 0.65 ? '#26789C' : shade > 0.3 ? '#2F8FB6' : '#1E6485';
      ctx.fillRect(col * s + 1, r * s + 1, s - 2, s - 2);
    }
  }
  return configureTexture(c, renderer, 5, 2.5, true);
}

export function createWaterRippleBumpTexture(renderer: THREE.WebGLRenderer): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256);
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);
  const rand = seededRandom(707);
  for (let i = 0; i < 95; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const rx = 18 + rand() * 34;
    const ry = 6 + rand() * 12;
    const g = ctx.createRadialGradient(x, y, 2, x, y, rx);
    g.addColorStop(0, rand() > 0.5 ? 'rgba(220,220,220,0.22)' : 'rgba(40,40,40,0.22)');
    g.addColorStop(1, 'rgba(128,128,128,0)');
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, ry / rx);
    ctx.translate(-x, -y);
    ctx.fillStyle = g;
    ctx.fillRect(x - rx, y - rx, rx * 2, rx * 2);
    ctx.restore();
  }
  return configureTexture(c, renderer, 3, 2, false);
}

/**
 * Natural Courtyard Lawn Grass Texture
 */
export function createGrassPBR(renderer: THREE.WebGLRenderer): PBRTextureSet {
  const size = 512;
  const rand = seededRandom(808);
  const [albedoC, aCtx] = makeCanvas(size);
  const [bumpC, bCtx] = makeCanvas(size);
  const [roughC, rCtx] = makeCanvas(size);

  aCtx.fillStyle = '#475F3E';
  aCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#EDEDED';
  rCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 16000; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const h = 3 + rand() * 7;
    const pick = rand();
    aCtx.fillStyle =
      pick > 0.66 ? '#5A754C' : pick > 0.33 ? '#3A5032' : '#688255';
    aCtx.fillRect(x, y, 2, h);
    bCtx.fillStyle = pick > 0.5 ? '#B8B8B8' : '#4D4D4D';
    bCtx.fillRect(x, y, 2, h * 0.6);
  }

  const map = configureTexture(albedoC, renderer, 14, 14, true);
  const bumpMap = configureTexture(bumpC, renderer, 14, 14, false);
  const normalMap = bumpCanvasToNormalTexture(bumpC, renderer, 14, 14, 2.0);
  const roughnessMap = configureTexture(roughC, renderer, 14, 14, false);

  return {
    map,
    bumpMap,
    normalMap,
    roughnessMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
      normalMap.dispose();
      roughnessMap.dispose();
    },
  };
}

/**
 * Architectural warm parabolic light-wash decal cast by exterior up/down wall sconces onto stone.
 */
export function createSconceWashTexture(renderer: THREE.WebGLRenderer): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 512);
  ctx.clearRect(0, 0, 256, 512);

  // Upper cone
  const drawCone = (yOrigin: number, dir: -1 | 1) => {
    const cy = yOrigin + dir * 95;
    const g = ctx.createRadialGradient(128, yOrigin, 6, 128, cy, 130);
    g.addColorStop(0.0, 'rgba(255, 224, 162, 0.92)');
    g.addColorStop(0.28, 'rgba(255, 198, 120, 0.45)');
    g.addColorStop(0.68, 'rgba(255, 180, 96, 0.12)');
    g.addColorStop(1.0, 'rgba(255, 170, 88, 0.0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(110, yOrigin);
    ctx.lineTo(146, yOrigin);
    ctx.lineTo(250, yOrigin + dir * 210);
    ctx.lineTo(6, yOrigin + dir * 210);
    ctx.closePath();
    ctx.fill();
  };

  drawCone(222, -1);
  drawCone(290, 1);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = getEffectiveAnisotropy(renderer);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Soft contact AO strip gradient for recessed door jambs, header lintel & threshold grounding.
 */
export function createContactAOTexture(renderer: THREE.WebGLRenderer): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(128, 128);
  const g = ctx.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0.0, 'rgba(18, 16, 14, 0.62)');
  g.addColorStop(0.35, 'rgba(18, 16, 14, 0.24)');
  g.addColorStop(1.0, 'rgba(18, 16, 14, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = getEffectiveAnisotropy(renderer);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Framed contemporary warm abstract painting visible inside the foyer & living room.
 */
export function createAbstractArtTexture(renderer: THREE.WebGLRenderer, warm = true): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 320);
  ctx.fillStyle = warm ? '#E8E0D4' : '#DDE4E9';
  ctx.fillRect(0, 0, 256, 320);
  ctx.fillStyle = warm ? '#2B3540' : '#2C4D66';
  ctx.fillRect(28, 42, 130, 170);
  ctx.fillStyle = warm ? '#B98E62' : '#6A8BA1';
  ctx.beginPath();
  ctx.arc(152, 175, 68, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = warm ? '#3A6B8C' : '#C4A57B';
  ctx.fillRect(58, 198, 152, 62);
  ctx.strokeStyle = 'rgba(255,250,242,0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(42, 260);
  ctx.bezierCurveTo(100, 120, 160, 220, 218, 72);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = getEffectiveAnisotropy(renderer);
  tex.needsUpdate = true;
  return tex;
}
