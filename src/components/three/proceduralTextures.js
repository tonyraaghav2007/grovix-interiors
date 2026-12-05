import * as THREE from "three";

function makeCanvas(size = 512) {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  return canvas;
}

function toTexture(canvas, { repeatX = 1, repeatY = 1, srgb = true } = {}) {
  if (!canvas) return null;
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Generates an architectural wood-grain albedo + bump texture pair.
 */
export function createWoodTextures({
  base = "#6b4d35",
  grain = "#4d3522",
  highlight = "#856244",
  planks = 6,
  repeat = [1, 1],
} = {}) {
  const colorCanvas = makeCanvas(512);
  const bumpCanvas = makeCanvas(512);
  if (!colorCanvas || !bumpCanvas) return { map: null, bumpMap: null };

  const cCtx = colorCanvas.getContext("2d");
  const bCtx = bumpCanvas.getContext("2d");

  cCtx.fillStyle = base;
  cCtx.fillRect(0, 0, 512, 512);
  bCtx.fillStyle = "#888";
  bCtx.fillRect(0, 0, 512, 512);

  // Subtle plank bands & longitudinal fibers
  const plankH = 512 / planks;
  for (let p = 0; p < planks; p += 1) {
    const y0 = p * plankH;
    cCtx.fillStyle = p % 2 === 0 ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.04)";
    cCtx.fillRect(0, y0, 512, plankH);

    // Fine wood grain lines
    for (let i = 0; i < 45; i += 1) {
      const y = y0 + Math.random() * plankH;
      cCtx.strokeStyle = i % 3 === 0 ? highlight : grain;
      cCtx.globalAlpha = 0.14 + Math.random() * 0.14;
      cCtx.lineWidth = 0.8 + Math.random() * 1.6;
      cCtx.beginPath();
      cCtx.moveTo(0, y);
      cCtx.bezierCurveTo(
        170,
        y + (Math.random() - 0.5) * 6,
        340,
        y + (Math.random() - 0.5) * 6,
        512,
        y + (Math.random() - 0.5) * 3,
      );
      cCtx.stroke();

      bCtx.strokeStyle = i % 2 === 0 ? "#aaa" : "#666";
      bCtx.globalAlpha = 0.18;
      bCtx.lineWidth = 1;
      bCtx.beginPath();
      bCtx.moveTo(0, y);
      bCtx.lineTo(512, y);
      bCtx.stroke();
    }

    // Plank seam
    cCtx.globalAlpha = 0.32;
    cCtx.fillStyle = "#1d130c";
    cCtx.fillRect(0, y0, 512, 1.5);
    bCtx.globalAlpha = 0.6;
    bCtx.fillStyle = "#222";
    bCtx.fillRect(0, y0, 512, 2);
  }
  cCtx.globalAlpha = 1;
  bCtx.globalAlpha = 1;

  return {
    map: toTexture(colorCanvas, { repeatX: repeat[0], repeatY: repeat[1], srgb: true }),
    bumpMap: toTexture(bumpCanvas, { repeatX: repeat[0], repeatY: repeat[1], srgb: false }),
  };
}

/**
 * Generates board-formed architectural concrete albedo + bump textures.
 */
export function createConcreteTextures({
  base = "#4c5057",
  seam = "#32353b",
  repeat = [1, 1],
} = {}) {
  const colorCanvas = makeCanvas(512);
  const bumpCanvas = makeCanvas(512);
  if (!colorCanvas || !bumpCanvas) return { map: null, bumpMap: null };

  const cCtx = colorCanvas.getContext("2d");
  const bCtx = bumpCanvas.getContext("2d");

  cCtx.fillStyle = base;
  cCtx.fillRect(0, 0, 512, 512);
  bCtx.fillStyle = "#808080";
  bCtx.fillRect(0, 0, 512, 512);

  // Subtle aggregate speckle
  for (let i = 0; i < 3200; i += 1) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const shade = Math.random() > 0.5 ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.08)";
    cCtx.fillStyle = shade;
    cCtx.fillRect(x, y, 2, 2);
    bCtx.fillStyle = Math.random() > 0.5 ? "rgba(255,255,255,0.09)" : "rgba(0,0,0,0.09)";
    bCtx.fillRect(x, y, 2, 2);
  }

  // Horizontal board-form shuttering lines + form tie holes
  const boards = 8;
  const bh = 512 / boards;
  for (let b = 0; b < boards; b += 1) {
    const y = b * bh;
    cCtx.fillStyle = seam;
    cCtx.globalAlpha = 0.35;
    cCtx.fillRect(0, y, 512, 2);
    bCtx.fillStyle = "#333";
    bCtx.globalAlpha = 0.6;
    bCtx.fillRect(0, y, 512, 2.5);

    if (b % 2 === 1) {
      for (const tx of [128, 384]) {
        cCtx.fillStyle = seam;
        cCtx.globalAlpha = 0.45;
        cCtx.beginPath();
        cCtx.arc(tx, y + bh / 2, 4, 0, Math.PI * 2);
        cCtx.fill();
      }
    }
  }
  cCtx.globalAlpha = 1;
  bCtx.globalAlpha = 1;

  return {
    map: toTexture(colorCanvas, { repeatX: repeat[0], repeatY: repeat[1], srgb: true }),
    bumpMap: toTexture(bumpCanvas, { repeatX: repeat[0], repeatY: repeat[1], srgb: false }),
  };
}

/**
 * Generates veined Calacatta / architectural marble textures.
 */
export function createMarbleTexture({
  base = "#e5e1d8",
  vein = "#8a837a",
  gold = "#c4a484",
} = {}) {
  const canvas = makeCanvas(512);
  if (!canvas) return null;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 512, 512);

  // Soft cloudy mineral patches
  for (let i = 0; i < 18; i += 1) {
    const grad = ctx.createRadialGradient(
      Math.random() * 512,
      Math.random() * 512,
      10,
      Math.random() * 512,
      Math.random() * 512,
      140,
    );
    grad.addColorStop(0, "rgba(160,152,142,0.12)");
    grad.addColorStop(1, "rgba(229,225,216,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);
  }

  // Flowing diagonal veins
  for (let v = 0; v < 14; v += 1) {
    ctx.strokeStyle = v % 4 === 0 ? gold : vein;
    ctx.globalAlpha = v % 4 === 0 ? 0.28 : 0.22 + Math.random() * 0.2;
    ctx.lineWidth = 0.8 + Math.random() * 2.4;
    ctx.beginPath();
    let x = 0;
    let y = Math.random() * 512;
    ctx.moveTo(x, y);
    for (let step = 1; step <= 6; step += 1) {
      x = (step / 6) * 512;
      y += (Math.random() - 0.45) * 65;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  return toTexture(canvas, { srgb: true });
}

/**
 * Generates porous sedimentary travertine stone textures.
 */
export function createTravertineTextures({
  base = "#cbbba7",
  band = "#ad9c87",
} = {}) {
  const colorCanvas = makeCanvas(512);
  const bumpCanvas = makeCanvas(512);
  if (!colorCanvas || !bumpCanvas) return { map: null, bumpMap: null };

  const cCtx = colorCanvas.getContext("2d");
  const bCtx = bumpCanvas.getContext("2d");

  cCtx.fillStyle = base;
  cCtx.fillRect(0, 0, 512, 512);
  bCtx.fillStyle = "#909090";
  bCtx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 160; i += 1) {
    const y = Math.random() * 512;
    const h = 1 + Math.random() * 4;
    cCtx.fillStyle = band;
    cCtx.globalAlpha = 0.1 + Math.random() * 0.16;
    cCtx.fillRect(0, y, 512, h);

    bCtx.fillStyle = Math.random() > 0.4 ? "#606060" : "#b0b0b0";
    bCtx.globalAlpha = 0.22;
    bCtx.fillRect(Math.random() * 240, y, 80 + Math.random() * 220, h);
  }
  cCtx.globalAlpha = 1;
  bCtx.globalAlpha = 1;

  return {
    map: toTexture(colorCanvas, { srgb: true }),
    bumpMap: toTexture(bumpCanvas, { srgb: false }),
  };
}

/**
 * Generates woven bouclé / linen fabric bump + subtle color map.
 */
export function createFabricTextures({
  base = "#e4dcd1",
  weave = "#cfc6b8",
  repeat = [3, 3],
} = {}) {
  const colorCanvas = makeCanvas(256);
  const bumpCanvas = makeCanvas(256);
  if (!colorCanvas || !bumpCanvas) return { map: null, bumpMap: null };

  const cCtx = colorCanvas.getContext("2d");
  const bCtx = bumpCanvas.getContext("2d");

  cCtx.fillStyle = base;
  cCtx.fillRect(0, 0, 256, 256);
  bCtx.fillStyle = "#808080";
  bCtx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 256; i += 4) {
    cCtx.fillStyle = weave;
    cCtx.globalAlpha = 0.25;
    cCtx.fillRect(i, 0, 1.5, 256);
    cCtx.fillRect(0, i, 256, 1.5);

    bCtx.fillStyle = "#aaa";
    bCtx.globalAlpha = 0.35;
    bCtx.fillRect(i, 0, 2, 256);
    bCtx.fillStyle = "#555";
    bCtx.fillRect(0, i, 256, 2);
  }
  cCtx.globalAlpha = 1;
  bCtx.globalAlpha = 1;

  return {
    map: toTexture(colorCanvas, { repeatX: repeat[0], repeatY: repeat[1], srgb: true }),
    bumpMap: toTexture(bumpCanvas, { repeatX: repeat[0], repeatY: repeat[1], srgb: false }),
  };
}

/**
 * Generates subtle ripple bump map for water surfaces.
 */
export function createWaterBumpTexture() {
  const canvas = makeCanvas(256);
  if (!canvas) return null;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 42; i += 1) {
    const cx = Math.random() * 256;
    const cy = Math.random() * 256;
    const r = 12 + Math.random() * 26;
    const grad = ctx.createRadialGradient(cx, cy, 1, cx, cy, r);
    grad.addColorStop(0, "rgba(255,255,255,0.28)");
    grad.addColorStop(0.6, "rgba(40,40,40,0.2)");
    grad.addColorStop(1, "rgba(128,128,128,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  }

  return toTexture(canvas, { repeatX: 2, repeatY: 2, srgb: false });
}

/**
 * Generates gallery wall artwork canvas texture.
 */
export function createArtworkTexture(variant = 0) {
  const canvas = makeCanvas(256);
  if (!canvas) return null;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#e8e1d5";
  ctx.fillRect(0, 0, 256, 256);

  if (variant % 2 === 0) {
    ctx.fillStyle = "#1d2229";
    ctx.beginPath();
    ctx.arc(128, 138, 72, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#c4a484";
    ctx.fillRect(46, 52, 164, 34);
  } else {
    ctx.fillStyle = "#2b2a28";
    ctx.fillRect(36, 40, 88, 176);
    ctx.fillStyle = "#a67c52";
    ctx.fillRect(136, 86, 84, 130);
  }

  return toTexture(canvas, { srgb: true });
}
