import * as THREE from "three";

const textureCache = new Map();

function makeCanvas(size = 256) {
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
  tex.userData.cached = true;
  return tex;
}

function cached(key, factory) {
  if (typeof document === "undefined") return factory();
  if (textureCache.has(key)) return textureCache.get(key);
  const value = factory();
  textureCache.set(key, value);
  return value;
}

/**
 * Generates and caches an architectural wood-grain albedo + bump texture pair.
 */
export function createWoodTextures(options = {}) {
  const {
    base = "#6b4d35",
    grain = "#4d3522",
    highlight = "#856244",
    planks = 6,
    repeat = [1, 1],
  } = options;
  const key = `wood:${base}:${grain}:${highlight}:${planks}:${repeat.join("x")}`;

  return cached(key, () => {
    const colorCanvas = makeCanvas(256);
    const bumpCanvas = makeCanvas(256);
    if (!colorCanvas || !bumpCanvas) return { map: null, bumpMap: null };

    const cCtx = colorCanvas.getContext("2d");
    const bCtx = bumpCanvas.getContext("2d");

    cCtx.fillStyle = base;
    cCtx.fillRect(0, 0, 256, 256);
    bCtx.fillStyle = "#888";
    bCtx.fillRect(0, 0, 256, 256);

    const plankH = 256 / planks;
    for (let p = 0; p < planks; p += 1) {
      const y0 = p * plankH;
      cCtx.fillStyle =
        p % 2 === 0 ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.04)";
      cCtx.fillRect(0, y0, 256, plankH);

      for (let i = 0; i < 18; i += 1) {
        const y = y0 + Math.random() * plankH;
        cCtx.strokeStyle = i % 3 === 0 ? highlight : grain;
        cCtx.globalAlpha = 0.16 + Math.random() * 0.14;
        cCtx.lineWidth = 0.8 + Math.random() * 1.2;
        cCtx.beginPath();
        cCtx.moveTo(0, y);
        cCtx.bezierCurveTo(
          85,
          y + (Math.random() - 0.5) * 4,
          170,
          y + (Math.random() - 0.5) * 4,
          256,
          y + (Math.random() - 0.5) * 2,
        );
        cCtx.stroke();

        bCtx.strokeStyle = i % 2 === 0 ? "#aaa" : "#666";
        bCtx.globalAlpha = 0.18;
        bCtx.lineWidth = 1;
        bCtx.beginPath();
        bCtx.moveTo(0, y);
        bCtx.lineTo(256, y);
        bCtx.stroke();
      }

      cCtx.globalAlpha = 0.32;
      cCtx.fillStyle = "#1d130c";
      cCtx.fillRect(0, y0, 256, 1.2);
      bCtx.globalAlpha = 0.55;
      bCtx.fillStyle = "#222";
      bCtx.fillRect(0, y0, 256, 1.5);
    }
    cCtx.globalAlpha = 1;
    bCtx.globalAlpha = 1;

    return {
      map: toTexture(colorCanvas, {
        repeatX: repeat[0],
        repeatY: repeat[1],
        srgb: true,
      }),
      bumpMap: toTexture(bumpCanvas, {
        repeatX: repeat[0],
        repeatY: repeat[1],
        srgb: false,
      }),
    };
  });
}

/**
 * Generates and caches board-formed architectural concrete albedo + bump textures.
 */
export function createConcreteTextures(options = {}) {
  const { base = "#4c5057", seam = "#32353b", repeat = [1, 1] } = options;
  const key = `concrete:${base}:${seam}:${repeat.join("x")}`;

  return cached(key, () => {
    const colorCanvas = makeCanvas(256);
    const bumpCanvas = makeCanvas(256);
    if (!colorCanvas || !bumpCanvas) return { map: null, bumpMap: null };

    const cCtx = colorCanvas.getContext("2d");
    const bCtx = bumpCanvas.getContext("2d");

    cCtx.fillStyle = base;
    cCtx.fillRect(0, 0, 256, 256);
    bCtx.fillStyle = "#808080";
    bCtx.fillRect(0, 0, 256, 256);

    for (let i = 0; i < 480; i += 1) {
      const x = Math.random() * 256;
      const y = Math.random() * 256;
      const light = Math.random() > 0.5;
      cCtx.fillStyle = light ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.08)";
      cCtx.fillRect(x, y, 2, 2);
      bCtx.fillStyle = light ? "rgba(255,255,255,0.09)" : "rgba(0,0,0,0.09)";
      bCtx.fillRect(x, y, 2, 2);
    }

    const boards = 6;
    const bh = 256 / boards;
    for (let b = 0; b < boards; b += 1) {
      const y = b * bh;
      cCtx.fillStyle = seam;
      cCtx.globalAlpha = 0.35;
      cCtx.fillRect(0, y, 256, 1.5);
      bCtx.fillStyle = "#333";
      bCtx.globalAlpha = 0.6;
      bCtx.fillRect(0, y, 256, 2);

      if (b % 2 === 1) {
        for (const tx of [64, 192]) {
          cCtx.fillStyle = seam;
          cCtx.globalAlpha = 0.45;
          cCtx.beginPath();
          cCtx.arc(tx, y + bh / 2, 2.5, 0, Math.PI * 2);
          cCtx.fill();
        }
      }
    }
    cCtx.globalAlpha = 1;
    bCtx.globalAlpha = 1;

    return {
      map: toTexture(colorCanvas, {
        repeatX: repeat[0],
        repeatY: repeat[1],
        srgb: true,
      }),
      bumpMap: toTexture(bumpCanvas, {
        repeatX: repeat[0],
        repeatY: repeat[1],
        srgb: false,
      }),
    };
  });
}

/**
 * Generates and caches veined Calacatta marble textures.
 */
export function createMarbleTexture(options = {}) {
  const { base = "#e5e1d8", vein = "#8a837a", gold = "#c4a484" } = options;
  const key = `marble:${base}:${vein}:${gold}`;

  return cached(key, () => {
    const canvas = makeCanvas(256);
    if (!canvas) return null;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = base;
    ctx.fillRect(0, 0, 256, 256);

    for (let v = 0; v < 10; v += 1) {
      ctx.strokeStyle = v % 3 === 0 ? gold : vein;
      ctx.globalAlpha = v % 3 === 0 ? 0.3 : 0.22 + Math.random() * 0.18;
      ctx.lineWidth = 0.8 + Math.random() * 1.8;
      ctx.beginPath();
      let x = 0;
      let y = Math.random() * 256;
      ctx.moveTo(x, y);
      for (let step = 1; step <= 5; step += 1) {
        x = (step / 5) * 256;
        y += (Math.random() - 0.45) * 34;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    return toTexture(canvas, { srgb: true });
  });
}

/**
 * Generates and caches porous sedimentary travertine stone textures.
 */
export function createTravertineTextures(options = {}) {
  const { base = "#cbbba7", band = "#ad9c87" } = options;
  const key = `trav:${base}:${band}`;

  return cached(key, () => {
    const colorCanvas = makeCanvas(256);
    const bumpCanvas = makeCanvas(256);
    if (!colorCanvas || !bumpCanvas) return { map: null, bumpMap: null };

    const cCtx = colorCanvas.getContext("2d");
    const bCtx = bumpCanvas.getContext("2d");

    cCtx.fillStyle = base;
    cCtx.fillRect(0, 0, 256, 256);
    bCtx.fillStyle = "#909090";
    bCtx.fillRect(0, 0, 256, 256);

    for (let i = 0; i < 70; i += 1) {
      const y = Math.random() * 256;
      const h = 1 + Math.random() * 2.5;
      cCtx.fillStyle = band;
      cCtx.globalAlpha = 0.12 + Math.random() * 0.16;
      cCtx.fillRect(0, y, 256, h);

      bCtx.fillStyle = Math.random() > 0.4 ? "#606060" : "#b0b0b0";
      bCtx.globalAlpha = 0.22;
      bCtx.fillRect(Math.random() * 120, y, 40 + Math.random() * 120, h);
    }
    cCtx.globalAlpha = 1;
    bCtx.globalAlpha = 1;

    return {
      map: toTexture(colorCanvas, { srgb: true }),
      bumpMap: toTexture(bumpCanvas, { srgb: false }),
    };
  });
}

/**
 * Generates and caches woven bouclé / linen fabric textures.
 */
export function createFabricTextures(options = {}) {
  const { base = "#e4dcd1", weave = "#cfc6b8", repeat = [3, 3] } = options;
  const key = `fabric:${base}:${weave}:${repeat.join("x")}`;

  return cached(key, () => {
    const colorCanvas = makeCanvas(128);
    const bumpCanvas = makeCanvas(128);
    if (!colorCanvas || !bumpCanvas) return { map: null, bumpMap: null };

    const cCtx = colorCanvas.getContext("2d");
    const bCtx = bumpCanvas.getContext("2d");

    cCtx.fillStyle = base;
    cCtx.fillRect(0, 0, 128, 128);
    bCtx.fillStyle = "#808080";
    bCtx.fillRect(0, 0, 128, 128);

    for (let i = 0; i < 128; i += 4) {
      cCtx.fillStyle = weave;
      cCtx.globalAlpha = 0.25;
      cCtx.fillRect(i, 0, 1.5, 128);
      cCtx.fillRect(0, i, 128, 1.5);

      bCtx.fillStyle = "#aaa";
      bCtx.globalAlpha = 0.35;
      bCtx.fillRect(i, 0, 1.5, 128);
      bCtx.fillStyle = "#555";
      bCtx.fillRect(0, i, 128, 1.5);
    }
    cCtx.globalAlpha = 1;
    bCtx.globalAlpha = 1;

    return {
      map: toTexture(colorCanvas, {
        repeatX: repeat[0],
        repeatY: repeat[1],
        srgb: true,
      }),
      bumpMap: toTexture(bumpCanvas, {
        repeatX: repeat[0],
        repeatY: repeat[1],
        srgb: false,
      }),
    };
  });
}

/**
 * Generates and caches ripple bump map for water surfaces.
 */
export function createWaterBumpTexture() {
  return cached("water-bump", () => {
    const canvas = makeCanvas(128);
    if (!canvas) return null;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, 128, 128);

    for (let i = 0; i < 24; i += 1) {
      const cx = Math.random() * 128;
      const cy = Math.random() * 128;
      const r = 8 + Math.random() * 16;
      const grad = ctx.createRadialGradient(cx, cy, 1, cx, cy, r);
      grad.addColorStop(0, "rgba(255,255,255,0.28)");
      grad.addColorStop(0.6, "rgba(40,40,40,0.2)");
      grad.addColorStop(1, "rgba(128,128,128,0)");
      ctx.fillStyle = grad;
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    }

    return toTexture(canvas, { repeatX: 2, repeatY: 2, srgb: false });
  });
}

/**
 * Generates and caches gallery wall artwork canvas textures.
 */
export function createArtworkTexture(variant = 0) {
  return cached(`art:${variant}`, () => {
    const canvas = makeCanvas(128);
    if (!canvas) return null;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#e8e1d5";
    ctx.fillRect(0, 0, 128, 128);

    if (variant % 2 === 0) {
      ctx.fillStyle = "#1d2229";
      ctx.beginPath();
      ctx.arc(64, 69, 36, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#c4a484";
      ctx.fillRect(23, 26, 82, 17);
    } else {
      ctx.fillStyle = "#2b2a28";
      ctx.fillRect(18, 20, 44, 88);
      ctx.fillStyle = "#a67c52";
      ctx.fillRect(68, 43, 42, 65);
    }

    return toTexture(canvas, { srgb: true });
  });
}

/**
 * Pre-generates all PBR textures used by the 3D interior showcase boxes.
 */
export function warmShowcaseTextures() {
  createConcreteTextures({ base: "#4f545c", seam: "#2d3036" });
  createConcreteTextures({ base: "#32353b", seam: "#222428", repeat: [2, 2] });
  createConcreteTextures({ base: "#2d3036", seam: "#1d1f24", repeat: [2, 2] });
  createConcreteTextures({ base: "#323842", seam: "#242830" });
  createWoodTextures({ base: "#8a6847", grain: "#5d4229", highlight: "#a8835e", planks: 8, repeat: [2, 2] });
  createWoodTextures({ base: "#47301f", grain: "#2e1d11", highlight: "#63452f", planks: 10 });
  createWoodTextures({ base: "#8f623c", grain: "#694222", highlight: "#ab7a50", planks: 8 });
  createWoodTextures({ base: "#5e432d", grain: "#3d2919", highlight: "#7a593e", planks: 7, repeat: [2, 2] });
  createWoodTextures({ base: "#a89682", grain: "#857461", highlight: "#c4b39f", planks: 8, repeat: [2, 2] });
  createMarbleTexture({ base: "#e6e2da", vein: "#827c73", gold: "#c4a484" });
  createTravertineTextures({ base: "#5e4e3d", band: "#483a2c" });
  createTravertineTextures({ base: "#cbbba7", band: "#ad9c87" });
  createTravertineTextures({ base: "#383029", band: "#2c251f" });
  createFabricTextures({ base: "#e5ddd2", weave: "#ccc2b4", repeat: [4, 4] });
  createFabricTextures({ base: "#756e66", weave: "#5c564f", repeat: [6, 6] });
  createFabricTextures({ base: "#aca388", weave: "#8e856c", repeat: [6, 6] });
  createFabricTextures({ base: "#ede6da", weave: "#d8cfc2", repeat: [3, 3] });
  createFabricTextures({ base: "#915330", weave: "#733e20", repeat: [3, 3] });
  createWaterBumpTexture();
  createArtworkTexture(0);
}
