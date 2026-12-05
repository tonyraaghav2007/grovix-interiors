import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {
  createArtworkTexture,
  createConcreteTextures,
  createFabricTextures,
  createMarbleTexture,
  createTravertineTextures,
  createWaterBumpTexture,
  createWoodTextures,
} from "./proceduralTextures.js";

const BOX_W = 2.68;
const BOX_H = 1.82;
const BOX_D = 2.24;
const WALL_T = 0.09;

function enableShadows(object, cast = true, receive = true) {
  object.traverse((node) => {
    if (node.isMesh) {
      node.castShadow = cast;
      node.receiveShadow = receive;
    }
  });
  return object;
}

/**
 * Shared architectural room shell with PBR floor/wall textures, shadow-gap
 * baseboard trim, recessed ceiling light cove, and shadow-casting key light.
 */
function createRoomBoxScene({
  shellColor = "#252930",
  floorMat,
  wallMat,
  lightColor = "#ffcf91",
  lightIntensity = 3.2,
  glassBack = false,
}) {
  const scene = new THREE.Scene();

  const hemi = new THREE.HemisphereLight("#c4d6f2", "#2b2119", 1.1);
  scene.add(hemi);

  const key = new THREE.DirectionalLight("#f2f6ff", 1.75);
  key.position.set(2.8, 4.8, 4.2);
  key.castShadow = true;
  key.shadow.mapSize.set(512, 512);
  key.shadow.bias = -0.0015;
  key.shadow.camera.near = 0.5;
  key.shadow.camera.far = 14;
  key.shadow.camera.left = -2.2;
  key.shadow.camera.right = 2.2;
  key.shadow.camera.top = 2.2;
  key.shadow.camera.bottom = -2.2;
  scene.add(key);

  const rim = new THREE.DirectionalLight("#c4a484", 0.95);
  rim.position.set(-3.8, 2.8, -2.5);
  scene.add(rim);

  const pivot = new THREE.Group();

  const shellMat = new THREE.MeshStandardMaterial({
    color: shellColor,
    roughness: 0.65,
    metalness: 0.22,
  });
  const coveMat = new THREE.MeshStandardMaterial({
    color: "#fff4e2",
    emissive: lightColor,
    emissiveIntensity: 2.1,
  });

  // Floor slab + outer base chamfer trim
  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(BOX_W, WALL_T, BOX_D),
    floorMat,
  );
  floor.position.y = WALL_T / 2;
  floor.receiveShadow = true;
  pivot.add(floor);

  const baseTrim = new THREE.Mesh(
    new RoundedBoxGeometry(BOX_W + 0.08, 0.05, BOX_D + 0.08, 2, 0.015),
    shellMat,
  );
  baseTrim.position.y = -0.025;
  pivot.add(baseTrim);

  // Ceiling slab
  const ceiling = new THREE.Mesh(
    new RoundedBoxGeometry(BOX_W + 0.04, WALL_T, BOX_D + 0.04, 2, 0.015),
    shellMat,
  );
  ceiling.position.y = BOX_H - WALL_T / 2;
  ceiling.castShadow = true;
  pivot.add(ceiling);

  // Perimeter ceiling shadow cove light
  const cove = new THREE.Mesh(
    new THREE.BoxGeometry(BOX_W * 0.72, 0.024, 0.12),
    coveMat,
  );
  cove.position.set(0, BOX_H - WALL_T - 0.012, -0.2);
  pivot.add(cove);

  // Back wall (solid or twilight steel-framed glazing)
  const backMat = glassBack
    ? new THREE.MeshPhysicalMaterial({
        color: "#224a68",
        emissive: "#0c253c",
        emissiveIntensity: 0.75,
        transparent: true,
        opacity: 0.56,
        roughness: 0.08,
        metalness: 0.1,
        reflectivity: 0.95,
      })
    : wallMat;
  const backWall = new THREE.Mesh(
    new THREE.BoxGeometry(BOX_W, BOX_H, WALL_T),
    backMat,
  );
  backWall.position.set(0, BOX_H / 2, -BOX_D / 2 + WALL_T / 2);
  backWall.receiveShadow = true;
  backWall.castShadow = !glassBack;
  pivot.add(backWall);

  // Cutaway side walls + subtle interior baseboard
  for (const side of [-1, 1]) {
    const sideWall = new THREE.Mesh(
      new THREE.BoxGeometry(WALL_T, BOX_H, BOX_D),
      wallMat,
    );
    sideWall.position.set(side * (BOX_W / 2 - WALL_T / 2), BOX_H / 2, 0);
    sideWall.receiveShadow = true;
    sideWall.castShadow = true;
    pivot.add(sideWall);

    const baseboard = new THREE.Mesh(
      new THREE.BoxGeometry(0.018, 0.045, BOX_D - WALL_T * 2),
      shellMat,
    );
    baseboard.position.set(
      side * (BOX_W / 2 - WALL_T - 0.009),
      WALL_T + 0.022,
      WALL_T / 2,
    );
    pivot.add(baseboard);
  }

  if (!glassBack) {
    const backBoard = new THREE.Mesh(
      new THREE.BoxGeometry(BOX_W - WALL_T * 2, 0.045, 0.018),
      shellMat,
    );
    backBoard.position.set(0, WALL_T + 0.022, -BOX_D / 2 + WALL_T + 0.009);
    pivot.add(backBoard);
  }

  // Interior warm point light
  const interiorLight = new THREE.PointLight(lightColor, lightIntensity, 6.2);
  interiorLight.position.set(0, BOX_H - 0.3, 0.28);
  pivot.add(interiorLight);

  pivot.position.y = -BOX_H / 2;

  const root = new THREE.Group();
  root.add(pivot);
  scene.add(root);

  const camera = new THREE.PerspectiveCamera(35, 1.25, 0.1, 30);
  camera.position.set(0, 0.84, 4.45);
  camera.lookAt(0, -0.04, 0);

  return { scene, pivot: root, content: pivot, camera };
}

/**
 * Adds a realistic turned ceramic pot with dark soil and curving multi-leaf botanical foliage.
 */
function addBotanicalPlant(parent, x, y, z, scale = 1) {
  const plantGroup = new THREE.Group();
  plantGroup.position.set(x, y, z);

  // Turned ceramic planter via LatheGeometry
  const potProfile = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.08 * scale, 0),
    new THREE.Vector2(0.115 * scale, 0.1 * scale),
    new THREE.Vector2(0.105 * scale, 0.2 * scale),
    new THREE.Vector2(0.088 * scale, 0.2 * scale),
    new THREE.Vector2(0.088 * scale, 0.16 * scale),
  ];
  const pot = new THREE.Mesh(
    new THREE.LatheGeometry(potProfile, 24),
    new THREE.MeshStandardMaterial({ color: "#3b3834", roughness: 0.65 }),
  );
  pot.castShadow = true;
  pot.receiveShadow = true;
  plantGroup.add(pot);

  const soil = new THREE.Mesh(
    new THREE.CylinderGeometry(0.088 * scale, 0.088 * scale, 0.02 * scale, 18),
    new THREE.MeshStandardMaterial({ color: "#211913", roughness: 0.95 }),
  );
  soil.position.y = 0.17 * scale;
  plantGroup.add(soil);

  const stemMat = new THREE.MeshStandardMaterial({ color: "#4d3e2e", roughness: 0.85 });
  const leafMat = new THREE.MeshStandardMaterial({
    color: "#355e3c",
    roughness: 0.48,
    metalness: 0.04,
  });

  // 7 curving stems with multi-blade leaves
  const stemCount = 7;
  for (let s = 0; s < stemCount; s += 1) {
    const angle = (s / stemCount) * Math.PI * 2 + 0.3;
    const spread = (0.09 + (s % 3) * 0.045) * scale;
    const height = (0.34 + (s % 3) * 0.09) * scale;

    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.17 * scale, 0),
      new THREE.Vector3(
        Math.cos(angle) * spread * 0.5,
        0.17 * scale + height * 0.55,
        Math.sin(angle) * spread * 0.5,
      ),
      new THREE.Vector3(
        Math.cos(angle) * spread,
        0.17 * scale + height,
        Math.sin(angle) * spread,
      ),
    ]);
    const stem = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 8, 0.008 * scale, 6, false),
      stemMat,
    );
    stem.castShadow = true;
    plantGroup.add(stem);

    // 2 smooth arched oval leaf blades per stem
    for (let l = 0; l < 2; l += 1) {
      const leafGeom = new THREE.SphereGeometry(0.068 * scale, 12, 8);
      leafGeom.scale(0.62, 0.18, 1.65);
      const leaf = new THREE.Mesh(leafGeom, leafMat);
      const tipFrac = l === 0 ? 0.96 : 0.68;
      const pt = curve.getPoint(tipFrac);
      leaf.position.copy(pt);
      leaf.rotation.y = -angle + Math.PI / 2 + (l === 1 ? 0.6 : 0);
      leaf.rotation.x = 0.35 + l * 0.2;
      leaf.castShadow = true;
      plantGroup.add(leaf);
    }
  }

  parent.add(plantGroup);
}

/**
 * Adds a turned sculptural ceramic vase via LatheGeometry.
 */
function addCeramicVase(parent, x, y, z, color = "#ddd4c8", scale = 1) {
  const pts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.04 * scale, 0),
    new THREE.Vector2(0.068 * scale, 0.07 * scale),
    new THREE.Vector2(0.058 * scale, 0.14 * scale),
    new THREE.Vector2(0.025 * scale, 0.19 * scale),
    new THREE.Vector2(0.03 * scale, 0.22 * scale),
  ];
  const vase = new THREE.Mesh(
    new THREE.LatheGeometry(pts, 24),
    new THREE.MeshStandardMaterial({ color, roughness: 0.42, metalness: 0.06 }),
  );
  vase.position.set(x, y, z);
  vase.castShadow = true;
  parent.add(vase);
}

/**
 * Adds a framed art canvas with beveled oak or bronze frame to a wall.
 */
function addFramedArt(parent, { x, y, z, w, h, variant = 0, frameColor = "#3d2c1e" }) {
  const frameGroup = new THREE.Group();
  frameGroup.position.set(x, y, z);

  const frame = new THREE.Mesh(
    new RoundedBoxGeometry(w + 0.05, h + 0.05, 0.03, 2, 0.008),
    new THREE.MeshStandardMaterial({ color: frameColor, roughness: 0.45 }),
  );
  frame.castShadow = true;
  frameGroup.add(frame);

  const artTex = createArtworkTexture(variant);
  const canvas = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, 0.036),
    new THREE.MeshStandardMaterial({
      map: artTex,
      roughness: 0.78,
    }),
  );
  frameGroup.add(canvas);

  parent.add(frameGroup);
}

/**
 * Builds a plush rounded sofa with frame, independent seat cushions, back
 * cushions, throw pillows, and tapered legs.
 */
function addPlushSofa(parent, { x, y, z, width = 1.4, fabricMat, accentMat, legMat }) {
  const sofa = new THREE.Group();
  sofa.position.set(x, y, z);

  // Tapered legs
  for (const lx of [-width / 2 + 0.08, width / 2 - 0.08]) {
    for (const lz of [-0.2, 0.2]) {
      const leg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.016, 0.01, 0.09, 10),
        legMat,
      );
      leg.position.set(lx, 0.045, lz);
      sofa.add(leg);
    }
  }

  // Upholstered base platform
  const base = new THREE.Mesh(
    new RoundedBoxGeometry(width, 0.1, 0.58, 3, 0.025),
    fabricMat,
  );
  base.position.y = 0.13;
  sofa.add(base);

  // Individual seat cushions
  const cushionW = (width - 0.18) / 2;
  for (const cx of [-cushionW / 2 - 0.01, cushionW / 2 + 0.01]) {
    const seat = new THREE.Mesh(
      new RoundedBoxGeometry(cushionW, 0.1, 0.48, 3, 0.035),
      fabricMat,
    );
    seat.position.set(cx, 0.21, -0.02);
    sofa.add(seat);

    const back = new THREE.Mesh(
      new RoundedBoxGeometry(cushionW, 0.24, 0.12, 3, 0.04),
      fabricMat,
    );
    back.position.set(cx, 0.34, 0.19);
    back.rotation.x = -0.14;
    sofa.add(back);
  }

  // Armrests
  for (const ax of [-width / 2 + 0.055, width / 2 - 0.055]) {
    const arm = new THREE.Mesh(
      new RoundedBoxGeometry(0.11, 0.24, 0.56, 3, 0.035),
      fabricMat,
    );
    arm.position.set(ax, 0.25, 0);
    sofa.add(arm);
  }

  // Accent throw pillow
  const pillow = new THREE.Mesh(
    new RoundedBoxGeometry(0.2, 0.18, 0.08, 3, 0.03),
    accentMat,
  );
  pillow.position.set(width / 2 - 0.2, 0.32, 0.08);
  pillow.rotation.set(-0.2, -0.35, 0.18);
  sofa.add(pillow);

  enableShadows(sofa, true, true);
  parent.add(sofa);
}

function buildBrutalistBox() {
  const concreteWall = createConcreteTextures({ base: "#4f545c", seam: "#2d3036" });
  const concreteFloor = createConcreteTextures({ base: "#32353b", seam: "#222428", repeat: [2, 2] });
  const boucle = createFabricTextures({ base: "#e5ddd2", weave: "#ccc2b4", repeat: [4, 4] });
  const rugTex = createFabricTextures({ base: "#756e66", weave: "#5c564f", repeat: [6, 6] });

  const box = createRoomBoxScene({
    shellColor: "#282c33",
    floorMat: new THREE.MeshStandardMaterial({
      map: concreteFloor.map,
      bumpMap: concreteFloor.bumpMap,
      bumpScale: 0.012,
      roughness: 0.58,
      metalness: 0.1,
    }),
    wallMat: new THREE.MeshStandardMaterial({
      map: concreteWall.map,
      bumpMap: concreteWall.bumpMap,
      bumpScale: 0.015,
      roughness: 0.78,
    }),
    lightColor: "#ffba70",
  });
  const g = box.content;

  const fabricMat = new THREE.MeshStandardMaterial({
    map: boucle.map,
    bumpMap: boucle.bumpMap,
    bumpScale: 0.008,
    roughness: 0.92,
  });
  const bronzeMat = new THREE.MeshStandardMaterial({
    color: "#c4a484",
    metalness: 0.75,
    roughness: 0.28,
  });
  const darkSteel = new THREE.MeshStandardMaterial({
    color: "#1b1e24",
    metalness: 0.8,
    roughness: 0.25,
  });

  // Textured woven area rug
  const rug = new THREE.Mesh(
    new RoundedBoxGeometry(1.72, 0.022, 1.24, 2, 0.008),
    new THREE.MeshStandardMaterial({
      map: rugTex.map,
      bumpMap: rugTex.bumpMap,
      bumpScale: 0.015,
      roughness: 0.96,
    }),
  );
  rug.position.set(-0.18, WALL_T + 0.011, 0.06);
  rug.receiveShadow = true;
  g.add(rug);

  addPlushSofa(g, {
    x: -0.18,
    y: WALL_T + 0.02,
    z: 0.38,
    width: 1.42,
    fabricMat,
    accentMat: bronzeMat,
    legMat: darkSteel,
  });

  // Sculptural rounded travertine-and-steel coffee table + vase + art book
  const tableTop = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.32, 0.04, 32),
    new THREE.MeshStandardMaterial({ color: "#cbbba7", roughness: 0.45 }),
  );
  tableTop.position.set(-0.2, WALL_T + 0.2, -0.18);
  tableTop.castShadow = true;
  tableTop.receiveShadow = true;
  g.add(tableTop);

  const tablePedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.14, 0.16, 24),
    darkSteel,
  );
  tablePedestal.position.set(-0.2, WALL_T + 0.1, -0.18);
  tablePedestal.castShadow = true;
  g.add(tablePedestal);

  addCeramicVase(g, -0.26, WALL_T + 0.22, -0.2, "#e8dfd5", 0.75);

  // Monolithic concrete hearth chimney + recessed firebox + flame glow
  const chimney = new THREE.Mesh(
    new RoundedBoxGeometry(0.95, 1.56, 0.26, 2, 0.018),
    new THREE.MeshStandardMaterial({
      map: concreteWall.map,
      bumpMap: concreteWall.bumpMap,
      bumpScale: 0.015,
      color: "#8b8f96",
      roughness: 0.72,
    }),
  );
  chimney.position.set(-0.18, 0.88, -0.84);
  chimney.castShadow = true;
  chimney.receiveShadow = true;
  g.add(chimney);

  const fireRecess = new THREE.Mesh(
    new RoundedBoxGeometry(0.56, 0.2, 0.08, 2, 0.015),
    darkSteel,
  );
  fireRecess.position.set(-0.18, 0.32, -0.71);
  g.add(fireRecess);

  const fireGlow = new THREE.Mesh(
    new RoundedBoxGeometry(0.46, 0.1, 0.03, 2, 0.01),
    new THREE.MeshStandardMaterial({
      color: "#ffb454",
      emissive: "#ff5e14",
      emissiveIntensity: 2.5,
    }),
  );
  fireGlow.position.set(-0.18, 0.29, -0.68);
  g.add(fireGlow);

  addFramedArt(g, { x: -0.18, y: 0.98, z: -0.69, w: 0.52, h: 0.42, variant: 0 });
  addBotanicalPlant(g, 0.88, WALL_T, -0.62, 1.18);
  return box;
}

function buildJapandiBox() {
  const oak = createWoodTextures({ base: "#8a6847", grain: "#5d4229", highlight: "#a8835e", planks: 8, repeat: [2, 2] });
  const plaster = createTravertineTextures({ base: "#5e4e3d", band: "#483a2c" });
  const tatamiTex = createFabricTextures({ base: "#aca388", weave: "#8e856c", repeat: [6, 6] });
  const linen = createFabricTextures({ base: "#ede6da", weave: "#d8cfc2", repeat: [3, 3] });

  const box = createRoomBoxScene({
    shellColor: "#2b221a",
    floorMat: new THREE.MeshStandardMaterial({
      map: oak.map,
      bumpMap: oak.bumpMap,
      bumpScale: 0.01,
      roughness: 0.55,
    }),
    wallMat: new THREE.MeshStandardMaterial({
      map: plaster.map,
      bumpMap: plaster.bumpMap,
      bumpScale: 0.012,
      roughness: 0.84,
    }),
    lightColor: "#ffdca8",
  });
  const g = box.content;

  const cedarMat = new THREE.MeshStandardMaterial({
    map: oak.map,
    color: "#b88d62",
    roughness: 0.58,
  });
  const shojiMat = new THREE.MeshStandardMaterial({
    color: "#fff5e4",
    emissive: "#ffcb82",
    emissiveIntensity: 1.5,
    roughness: 0.4,
  });

  // Back wall shoji frame with delicate wooden grid + cedar battens
  const screen = new THREE.Mesh(new THREE.BoxGeometry(0.96, 1.32, 0.03), shojiMat);
  screen.position.set(-0.56, 0.84, -0.96);
  g.add(screen);

  for (let gx = -0.92; gx <= -0.18; gx += 0.24) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.022, 1.34, 0.045), cedarMat);
    bar.position.set(gx, 0.84, -0.95);
    g.add(bar);
  }
  for (let gy = 0.35; gy <= 1.32; gy += 0.32) {
    const hbar = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.022, 0.045), cedarMat);
    hbar.position.set(-0.56, gy, -0.95);
    g.add(hbar);
  }

  for (let i = 0; i < 8; i += 1) {
    const slat = new THREE.Mesh(
      new RoundedBoxGeometry(0.055, 1.58, 0.055, 2, 0.01),
      cedarMat,
    );
    slat.position.set(0.08 + i * 0.145, 0.88, -0.96);
    slat.castShadow = true;
    g.add(slat);
  }

  // Woven tatami platform mat
  const tatami = new THREE.Mesh(
    new RoundedBoxGeometry(1.76, 0.035, 1.24, 2, 0.01),
    new THREE.MeshStandardMaterial({
      map: tatamiTex.map,
      bumpMap: tatamiTex.bumpMap,
      bumpScale: 0.014,
      roughness: 0.92,
    }),
  );
  tatami.position.set(0, WALL_T + 0.018, 0.08);
  tatami.receiveShadow = true;
  g.add(tatami);

  // Low timber daybed with rounded linen mattress & bolster
  const daybed = new THREE.Mesh(
    new RoundedBoxGeometry(1.32, 0.12, 0.66, 3, 0.025),
    cedarMat,
  );
  daybed.position.set(-0.32, WALL_T + 0.1, -0.2);
  daybed.castShadow = true;
  g.add(daybed);

  const mattress = new THREE.Mesh(
    new RoundedBoxGeometry(1.22, 0.11, 0.58, 3, 0.04),
    new THREE.MeshStandardMaterial({
      map: linen.map,
      bumpMap: linen.bumpMap,
      bumpScale: 0.008,
      roughness: 0.9,
    }),
  );
  mattress.position.set(-0.32, WALL_T + 0.21, -0.2);
  mattress.castShadow = true;
  g.add(mattress);

  const bolster = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.06, 0.44, 20),
    new THREE.MeshStandardMaterial({ color: "#b89674", roughness: 0.85 }),
  );
  bolster.rotation.x = Math.PI / 2;
  bolster.position.set(-0.78, WALL_T + 0.3, -0.2);
  g.add(bolster);

  // Rounded low tea table + turned teapot/vessel
  const teaTable = new THREE.Mesh(
    new RoundedBoxGeometry(0.56, 0.04, 0.38, 3, 0.015),
    cedarMat,
  );
  teaTable.position.set(0.42, WALL_T + 0.18, 0.42);
  teaTable.castShadow = true;
  g.add(teaTable);

  for (const lx of [0.2, 0.64]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.14, 0.3), cedarMat);
    leg.position.set(lx, WALL_T + 0.1, 0.42);
    g.add(leg);
  }
  addCeramicVase(g, 0.42, WALL_T + 0.2, 0.42, "#2f2c28", 0.58);

  // Turned Noguchi-style rice paper floor lantern
  const lanternPts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.07, 0.02),
    new THREE.Vector2(0.13, 0.16),
    new THREE.Vector2(0.11, 0.3),
    new THREE.Vector2(0.04, 0.36),
    new THREE.Vector2(0, 0.36),
  ];
  const lantern = new THREE.Mesh(new THREE.LatheGeometry(lanternPts, 24), shojiMat);
  lantern.position.set(0.92, WALL_T + 0.04, -0.58);
  g.add(lantern);

  addBotanicalPlant(g, -0.94, WALL_T, 0.56, 0.85);
  return box;
}

function buildKitchenAtelierBox() {
  const darkSlate = createConcreteTextures({ base: "#2d3036", seam: "#1d1f24", repeat: [2, 2] });
  const walnut = createWoodTextures({ base: "#47301f", grain: "#2e1d11", highlight: "#63452f", planks: 10 });
  const marbleTex = createMarbleTexture({ base: "#e6e2da", vein: "#827c73", gold: "#c4a484" });

  const box = createRoomBoxScene({
    shellColor: "#22242a",
    floorMat: new THREE.MeshStandardMaterial({
      map: darkSlate.map,
      bumpMap: darkSlate.bumpMap,
      bumpScale: 0.008,
      roughness: 0.42,
      metalness: 0.15,
    }),
    wallMat: new THREE.MeshStandardMaterial({
      color: "#2c2e34",
      roughness: 0.72,
    }),
    lightColor: "#ffd49e",
  });
  const g = box.content;

  const marbleMat = new THREE.MeshPhysicalMaterial({
    map: marbleTex,
    roughness: 0.14,
    metalness: 0.05,
    clearcoat: 0.85,
    clearcoatRoughness: 0.12,
  });
  const walnutMat = new THREE.MeshStandardMaterial({
    map: walnut.map,
    bumpMap: walnut.bumpMap,
    bumpScale: 0.008,
    roughness: 0.48,
  });
  const bronzeMat = new THREE.MeshStandardMaterial({
    color: "#c4a484",
    metalness: 0.82,
    roughness: 0.22,
  });
  const glowMat = new THREE.MeshStandardMaterial({
    color: "#ffebd0",
    emissive: "#ffba66",
    emissiveIntensity: 2.1,
  });

  // Back cabinetry with vertical fluted panels & marble backsplash niche
  const cabinets = new THREE.Mesh(
    new RoundedBoxGeometry(2.2, 1.5, 0.36, 2, 0.015),
    walnutMat,
  );
  cabinets.position.set(0, WALL_T + 0.75, -0.78);
  cabinets.castShadow = true;
  cabinets.receiveShadow = true;
  g.add(cabinets);

  const backsplash = new THREE.Mesh(
    new RoundedBoxGeometry(1.36, 0.48, 0.06, 2, 0.01),
    marbleMat,
  );
  backsplash.position.set(0, 0.82, -0.61);
  g.add(backsplash);

  const nicheLed = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.03, 0.04), glowMat);
  nicheLed.position.set(0, 1.03, -0.59);
  g.add(nicheLed);

  // Rounded monolithic Calacatta marble island + recessed kick plinth
  const islandKick = new THREE.Mesh(
    new THREE.BoxGeometry(1.42, 0.08, 0.46),
    new THREE.MeshStandardMaterial({ color: "#15171b", roughness: 0.5 }),
  );
  islandKick.position.set(0, WALL_T + 0.04, 0.22);
  g.add(islandKick);

  const island = new THREE.Mesh(
    new RoundedBoxGeometry(1.56, 0.42, 0.58, 3, 0.025),
    marbleMat,
  );
  island.position.set(0, WALL_T + 0.28, 0.22);
  island.castShadow = true;
  island.receiveShadow = true;
  g.add(island);

  // Curved brushed-bronze gooseneck faucet on island
  const faucetCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.42, WALL_T + 0.49, 0.14),
    new THREE.Vector3(0.42, WALL_T + 0.64, 0.14),
    new THREE.Vector3(0.42, WALL_T + 0.66, 0.22),
    new THREE.Vector3(0.42, WALL_T + 0.59, 0.24),
  ]);
  const faucet = new THREE.Mesh(
    new THREE.TubeGeometry(faucetCurve, 12, 0.012, 8, false),
    bronzeMat,
  );
  g.add(faucet);

  addCeramicVase(g, -0.38, WALL_T + 0.49, 0.22, "#d8cfc2", 0.72);

  // Suspended bronze linear architectural pendant
  const pendantFrame = new THREE.Mesh(
    new RoundedBoxGeometry(1.32, 0.045, 0.08, 2, 0.015),
    bronzeMat,
  );
  pendantFrame.position.set(0, 1.28, 0.22);
  pendantFrame.castShadow = true;
  g.add(pendantFrame);

  const lightBar = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.02, 0.05), glowMat);
  lightBar.position.set(0, 1.255, 0.22);
  g.add(lightBar);

  for (const rx of [-0.48, 0.48]) {
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.42, 8), bronzeMat);
    rod.position.set(rx, 1.5, 0.22);
    g.add(rod);
  }

  // 3 sculpted barstools with rounded saddle seats & footrest rings
  for (const sx of [-0.48, 0, 0.48]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.036, 0.34, 16), bronzeMat);
    leg.position.set(sx, WALL_T + 0.17, 0.68);
    leg.castShadow = true;
    g.add(leg);

    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.009, 8, 20), bronzeMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(sx, WALL_T + 0.11, 0.68);
    g.add(ring);

    const seat = new THREE.Mesh(
      new RoundedBoxGeometry(0.24, 0.055, 0.22, 3, 0.022),
      walnutMat,
    );
    seat.position.set(sx, WALL_T + 0.35, 0.68);
    seat.castShadow = true;
    g.add(seat);
  }

  return box;
}

function buildTravertineSpaBox() {
  const trav = createTravertineTextures({ base: "#cbbba7", band: "#ad9c87" });
  const cedar = createWoodTextures({ base: "#8f623c", grain: "#694222", highlight: "#ab7a50", planks: 8 });
  const waterBump = createWaterBumpTexture();

  const travMat = new THREE.MeshStandardMaterial({
    map: trav.map,
    bumpMap: trav.bumpMap,
    bumpScale: 0.014,
    roughness: 0.62,
  });

  const box = createRoomBoxScene({
    shellColor: "#312b25",
    floorMat: travMat,
    wallMat: travMat,
    lightColor: "#ffe0b8",
  });
  const g = box.content;

  const cedarMat = new THREE.MeshStandardMaterial({
    map: cedar.map,
    bumpMap: cedar.bumpMap,
    bumpScale: 0.01,
    roughness: 0.58,
  });

  const waterMat = new THREE.MeshPhysicalMaterial({
    color: "#3c94a3",
    emissive: "#1a5661",
    emissiveIntensity: 0.72,
    bumpMap: waterBump,
    bumpScale: 0.025,
    roughness: 0.06,
    metalness: 0.05,
    transmission: 0.35,
    transparent: true,
    opacity: 0.86,
    reflectivity: 0.95,
  });

  // Beveled limestone soaking basin
  const basinRim = new THREE.Mesh(
    new RoundedBoxGeometry(1.32, 0.26, 1.32, 3, 0.03),
    travMat,
  );
  basinRim.position.set(-0.42, WALL_T + 0.13, 0.08);
  basinRim.castShadow = true;
  basinRim.receiveShadow = true;
  g.add(basinRim);

  const poolWater = new THREE.Mesh(
    new RoundedBoxGeometry(1.12, 0.27, 1.12, 2, 0.015),
    waterMat,
  );
  poolWater.position.set(-0.42, WALL_T + 0.145, 0.08);
  g.add(poolWater);

  // Slatted cedar sauna bench + curved headrest
  const bench = new THREE.Mesh(
    new RoundedBoxGeometry(0.68, 0.24, 1.48, 3, 0.025),
    cedarMat,
  );
  bench.position.set(0.74, WALL_T + 0.12, -0.04);
  bench.castShadow = true;
  bench.receiveShadow = true;
  g.add(bench);

  const headrest = new THREE.Mesh(
    new THREE.CylinderGeometry(0.065, 0.065, 0.44, 18),
    new THREE.MeshStandardMaterial({ color: "#e8dfd2", roughness: 0.9 }),
  );
  headrest.rotation.z = Math.PI / 2;
  headrest.position.set(0.74, WALL_T + 0.27, -0.52);
  g.add(headrest);

  // Vertical backlit warm architectural stone slot
  const wallLight = new THREE.Mesh(
    new RoundedBoxGeometry(0.11, 1.38, 0.04, 2, 0.015),
    new THREE.MeshStandardMaterial({
      color: "#fff3df",
      emissive: "#ffbe73",
      emissiveIntensity: 2.1,
    }),
  );
  wallLight.position.set(-0.42, 0.89, -0.96);
  g.add(wallLight);

  addCeramicVase(g, 0.74, WALL_T + 0.24, 0.48, "#dcd3c7", 0.65);
  addBotanicalPlant(g, 0.84, WALL_T, -0.78, 1.05);
  return box;
}

function buildAtriumLibraryBox() {
  const walnutFloor = createWoodTextures({ base: "#5e432d", grain: "#3d2919", highlight: "#7a593e", planks: 7, repeat: [2, 2] });
  const wallPlaster = createTravertineTextures({ base: "#383029", band: "#2c251f" });
  const leatherTex = createFabricTextures({ base: "#915330", weave: "#733e20", repeat: [3, 3] });

  const box = createRoomBoxScene({
    shellColor: "#26201c",
    floorMat: new THREE.MeshStandardMaterial({
      map: walnutFloor.map,
      bumpMap: walnutFloor.bumpMap,
      bumpScale: 0.01,
      roughness: 0.5,
    }),
    wallMat: new THREE.MeshStandardMaterial({
      map: wallPlaster.map,
      bumpMap: wallPlaster.bumpMap,
      bumpScale: 0.008,
      roughness: 0.8,
    }),
    lightColor: "#ffc880",
  });
  const g = box.content;

  const walnutMat = new THREE.MeshStandardMaterial({
    map: walnutFloor.map,
    color: "#6b4c35",
    roughness: 0.52,
  });
  const leatherMat = new THREE.MeshStandardMaterial({
    map: leatherTex.map,
    bumpMap: leatherTex.bumpMap,
    bumpScale: 0.008,
    roughness: 0.46,
    metalness: 0.08,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: "#c4a484",
    metalness: 0.84,
    roughness: 0.22,
  });
  const bookColors = ["#d6cfc4", "#c4a484", "#63768a", "#8f5138", "#4d6152", "#b39674"];

  // Architectural recessed bookshelf unit with individual shelves & LED wash
  const cabinet = new THREE.Mesh(
    new RoundedBoxGeometry(2.14, 1.5, 0.28, 2, 0.012),
    walnutMat,
  );
  cabinet.position.set(0, WALL_T + 0.75, -0.84);
  cabinet.castShadow = true;
  cabinet.receiveShadow = true;
  g.add(cabinet);

  for (let row = 0; row < 3; row += 1) {
    const sy = WALL_T + 0.24 + row * 0.42;
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.03, 0.3), walnutMat);
    shelf.position.set(0, sy - 0.13, -0.8);
    g.add(shelf);

    for (let col = 0; col < 10; col += 1) {
      const h = 0.2 + ((row + col) % 3) * 0.035;
      const book = new THREE.Mesh(
        new RoundedBoxGeometry(0.11, h, 0.18, 2, 0.008),
        new THREE.MeshStandardMaterial({
          color: bookColors[(row * 3 + col) % bookColors.length],
          roughness: 0.65,
        }),
      );
      book.position.set(-0.82 + col * 0.18, sy - 0.115 + h / 2, -0.75);
      book.castShadow = true;
      g.add(book);
    }
  }

  // Sculpted cognac leather lounge armchair
  const chairGroup = new THREE.Group();
  chairGroup.position.set(-0.46, WALL_T, 0.22);
  chairGroup.rotation.y = 0.28;

  const chairSeat = new THREE.Mesh(
    new RoundedBoxGeometry(0.62, 0.14, 0.56, 3, 0.04),
    leatherMat,
  );
  chairSeat.position.y = 0.22;
  chairGroup.add(chairSeat);

  const chairBack = new THREE.Mesh(
    new RoundedBoxGeometry(0.62, 0.36, 0.13, 3, 0.045),
    leatherMat,
  );
  chairBack.position.set(0, 0.42, -0.22);
  chairBack.rotation.x = -0.18;
  chairGroup.add(chairBack);

  for (const ax of [-0.27, 0.27]) {
    const arm = new THREE.Mesh(
      new RoundedBoxGeometry(0.1, 0.22, 0.52, 3, 0.035),
      leatherMat,
    );
    arm.position.set(ax, 0.3, -0.01);
    chairGroup.add(arm);
  }
  const swivelBase = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.15, 20), brassMat);
  swivelBase.position.y = 0.075;
  chairGroup.add(swivelBase);
  enableShadows(chairGroup, true, true);
  g.add(chairGroup);

  // Round walnut side table + stacked books
  const sideTable = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.22, 0.04, 28),
    walnutMat,
  );
  sideTable.position.set(0.32, WALL_T + 0.28, 0.26);
  sideTable.castShadow = true;
  g.add(sideTable);

  const sideLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.09, 0.26, 20), brassMat);
  sideLeg.position.set(0.32, WALL_T + 0.13, 0.26);
  g.add(sideLeg);

  // Curved arched brass floor reading lamp via TubeGeometry + Lathe shade
  const lampCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.84, WALL_T, -0.25),
    new THREE.Vector3(0.84, WALL_T + 0.72, -0.25),
    new THREE.Vector3(0.76, WALL_T + 1.08, -0.1),
    new THREE.Vector3(0.56, WALL_T + 1.12, 0.1),
  ]);
  const lampArch = new THREE.Mesh(
    new THREE.TubeGeometry(lampCurve, 20, 0.018, 10, false),
    brassMat,
  );
  lampArch.castShadow = true;
  g.add(lampArch);

  const lampShade = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.15, 0.16, 24),
    new THREE.MeshStandardMaterial({
      color: "#ffecd1",
      emissive: "#ffb357",
      emissiveIntensity: 2.2,
      roughness: 0.3,
    }),
  );
  lampShade.position.set(0.54, WALL_T + 1.04, 0.12);
  g.add(lampShade);

  return box;
}

function buildGlassConservatoryBox() {
  const ash = createWoodTextures({ base: "#a89682", grain: "#857461", highlight: "#c4b39f", planks: 8, repeat: [2, 2] });
  const wallTone = createConcreteTextures({ base: "#323842", seam: "#242830" });

  const box = createRoomBoxScene({
    shellColor: "#20262f",
    floorMat: new THREE.MeshStandardMaterial({
      map: ash.map,
      bumpMap: ash.bumpMap,
      bumpScale: 0.008,
      roughness: 0.5,
    }),
    wallMat: new THREE.MeshStandardMaterial({
      map: wallTone.map,
      bumpMap: wallTone.bumpMap,
      bumpScale: 0.01,
      roughness: 0.72,
    }),
    lightColor: "#ffe1ba",
    glassBack: true,
  });
  const g = box.content;

  const ashMat = new THREE.MeshStandardMaterial({
    map: ash.map,
    color: "#cbbca9",
    roughness: 0.45,
  });
  const steelMat = new THREE.MeshStandardMaterial({
    color: "#161a21",
    metalness: 0.82,
    roughness: 0.25,
  });
  const globeMat = new THREE.MeshStandardMaterial({
    color: "#fff5e3",
    emissive: "#ffc478",
    emissiveIntensity: 2.2,
    roughness: 0.15,
  });

  // Steel twilight curtain-wall mullions
  for (const mx of [-0.75, 0, 0.75]) {
    const mullion = new THREE.Mesh(
      new RoundedBoxGeometry(0.045, 1.62, 0.08, 2, 0.008),
      steelMat,
    );
    mullion.position.set(mx, 0.9, -0.98);
    g.add(mullion);
  }
  const transom = new THREE.Mesh(
    new THREE.BoxGeometry(BOX_W - WALL_T * 2, 0.04, 0.08),
    steelMat,
  );
  transom.position.set(0, 1.05, -0.98);
  g.add(transom);

  // Rounded architectural ash dining/studio table + sculptural pedestal legs
  const tableTop = new THREE.Mesh(
    new RoundedBoxGeometry(1.22, 0.05, 0.68, 3, 0.022),
    ashMat,
  );
  tableTop.position.set(-0.14, WALL_T + 0.36, 0.12);
  tableTop.castShadow = true;
  tableTop.receiveShadow = true;
  g.add(tableTop);

  for (const px of [-0.46, 0.18]) {
    const pillar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.1, 0.34, 24),
      steelMat,
    );
    pillar.position.set(px, WALL_T + 0.17, 0.12);
    pillar.castShadow = true;
    g.add(pillar);
  }

  addCeramicVase(g, -0.14, WALL_T + 0.385, 0.12, "#f0e8dc", 0.65);

  // Rounded wishbone-inspired dining chairs
  for (const cx of [-0.46, 0.18]) {
    for (const cz of [-0.36, 0.6]) {
      const seat = new THREE.Mesh(
        new RoundedBoxGeometry(0.24, 0.045, 0.24, 3, 0.02),
        ashMat,
      );
      seat.position.set(cx, WALL_T + 0.22, cz);
      seat.castShadow = true;
      g.add(seat);

      const back = new THREE.Mesh(
        new RoundedBoxGeometry(0.24, 0.22, 0.04, 3, 0.018),
        ashMat,
      );
      back.position.set(cx, WALL_T + 0.34, cz + (cz < 0 ? -0.1 : 0.1));
      back.castShadow = true;
      g.add(back);

      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, 0.2, 12), steelMat);
      leg.position.set(cx, WALL_T + 0.1, cz);
      g.add(leg);
    }
  }

  // Suspended warm opal glass globe pendants on slender cords
  for (const gx of [-0.36, -0.14, 0.08]) {
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.48, 8), steelMat);
    cord.position.set(gx, 1.46, 0.12);
    g.add(cord);

    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.075, 20, 16), globeMat);
    globe.position.set(gx, 1.2, 0.12);
    g.add(globe);
  }

  addBotanicalPlant(g, 0.86, WALL_T, -0.44, 1.28);
  addBotanicalPlant(g, 0.78, WALL_T, 0.48, 0.92);
  return box;
}

export const INTERIOR_SHOWCASE_SPECS = [
  {
    id: "brutalist",
    number: "01",
    title: "Brutalist Monolith Living",
    subtitle: "Board-formed concrete, sunken hearth & bouclé",
    phase: 0,
    build: buildBrutalistBox,
  },
  {
    id: "japandi",
    number: "02",
    title: "Japandi Timber Pavilion",
    subtitle: "Cedar slats, shoji light screen & tatami court",
    phase: 1.05,
    build: buildJapandiBox,
  },
  {
    id: "kitchen",
    number: "03",
    title: "Bronze & Marble Atelier",
    subtitle: "Fluted walnut, Calacatta stone island & brass",
    phase: 2.1,
    build: buildKitchenAtelierBox,
  },
  {
    id: "spa",
    number: "04",
    title: "Travertine Thermal Spa",
    subtitle: "Limestone basin, warm sauna cedar & water light",
    phase: 3.15,
    build: buildTravertineSpaBox,
  },
  {
    id: "library",
    number: "05",
    title: "Atrium Study & Library",
    subtitle: "Full-height walnut shelving, cognac leather & brass",
    phase: 4.2,
    build: buildAtriumLibraryBox,
  },
  {
    id: "conservatory",
    number: "06",
    title: "Nordic Glass Conservatory",
    subtitle: "Twilight steel curtain wall, ash table & greenery",
    phase: 5.25,
    build: buildGlassConservatoryBox,
  },
];
