import * as THREE from "three";

/**
 * Shared dark walnut & warm plaster material palette for interior furnishings.
 */
function createInteriorPalette() {
  return {
    oakFloor: new THREE.MeshStandardMaterial({
      color: "#6e5038",
      roughness: 0.7,
      metalness: 0.05,
    }),
    stoneFloor: new THREE.MeshStandardMaterial({
      color: "#2b2d32",
      roughness: 0.55,
      metalness: 0.15,
    }),
    plasterWall: new THREE.MeshStandardMaterial({
      color: "#292623",
      roughness: 0.85,
    }),
    warmWall: new THREE.MeshStandardMaterial({
      color: "#3d3730",
      roughness: 0.82,
    }),
    walnut: new THREE.MeshStandardMaterial({
      color: "#4a3322",
      roughness: 0.55,
    }),
    travertine: new THREE.MeshStandardMaterial({
      color: "#cbbba7",
      roughness: 0.65,
    }),
    boucle: new THREE.MeshStandardMaterial({
      color: "#e6dfd5",
      roughness: 0.9,
    }),
    bronze: new THREE.MeshStandardMaterial({
      color: "#c4a484",
      roughness: 0.35,
      metalness: 0.65,
    }),
    darkMetal: new THREE.MeshStandardMaterial({
      color: "#1b1d22",
      roughness: 0.4,
      metalness: 0.7,
    }),
    screenGlow: new THREE.MeshStandardMaterial({
      color: "#d9ecff",
      emissive: "#8ec5ff",
      emissiveIntensity: 1.4,
    }),
    warmLamp: new THREE.MeshStandardMaterial({
      color: "#ffecd1",
      emissive: "#ffb357",
      emissiveIntensity: 2.1,
    }),
    hearthGlow: new THREE.MeshStandardMaterial({
      color: "#ffae52",
      emissive: "#ff6b1a",
      emissiveIntensity: 2.3,
    }),
    foliage: new THREE.MeshStandardMaterial({
      color: "#3c6642",
      roughness: 0.8,
    }),
    rug: new THREE.MeshStandardMaterial({
      color: "#8b8175",
      roughness: 0.95,
    }),
    modelWhite: new THREE.MeshStandardMaterial({
      color: "#f2eee8",
      roughness: 0.5,
    }),
  };
}

/**
 * Adds a potted indoor architectural tree/plant at (x, y, z).
 */
function addIndoorPlant(parent, mat, x, y, z, scale = 1) {
  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09 * scale, 0.07 * scale, 0.16 * scale, 10),
    mat.stoneFloor,
  );
  pot.position.set(x, y + 0.08 * scale, z);
  parent.add(pot);

  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.015 * scale, 0.02 * scale, 0.25 * scale, 6),
    mat.walnut,
  );
  stem.position.set(x, y + 0.24 * scale, z);
  parent.add(stem);

  const canopy = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.16 * scale, 0),
    mat.foliage,
  );
  canopy.position.set(x, y + 0.4 * scale, z);
  parent.add(canopy);
}

/**
 * Builds a hollow 3-sided architectural shell (floor, ceiling, rear & side walls)
 * so the front glass can turn transparent to reveal the furnished room.
 */
function createCutawayRoomShell(parent, { width, height, depth, floorMat, wallMat, ceilingGlowMat }) {
  const wallT = 0.08;

  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(width - 0.06, 0.06, depth - 0.06),
    floorMat,
  );
  floor.position.y = 0.03;
  floor.receiveShadow = true;
  parent.add(floor);

  const ceiling = new THREE.Mesh(
    new THREE.BoxGeometry(width - 0.06, 0.06, depth - 0.06),
    wallMat,
  );
  ceiling.position.y = height - 0.03;
  parent.add(ceiling);

  // Recessed ceiling light strip
  const lightStrip = new THREE.Mesh(
    new THREE.BoxGeometry(width * 0.68, 0.025, 0.14),
    ceilingGlowMat,
  );
  lightStrip.position.set(0, height - 0.065, 0.15);
  parent.add(lightStrip);

  const backWall = new THREE.Mesh(
    new THREE.BoxGeometry(width - 0.06, height, wallT),
    wallMat,
  );
  backWall.position.set(0, height / 2, -depth / 2 + wallT / 2 + 0.03);
  backWall.receiveShadow = true;
  parent.add(backWall);

  for (const sx of [-1, 1]) {
    const sideWall = new THREE.Mesh(
      new THREE.BoxGeometry(wallT, height, depth - 0.06),
      wallMat,
    );
    sideWall.position.set(sx * (width / 2 - wallT / 2 - 0.03), height / 2, 0);
    parent.add(sideWall);
  }
}

/**
 * Builds the Commercial Tower ground-floor lobby & exhibition gallery.
 */
export function buildCommercialLobbyInterior(parent, { width, height, depth }) {
  const m = createInteriorPalette();

  createCutawayRoomShell(parent, {
    width,
    height,
    depth,
    floorMat: m.stoneFloor,
    wallMat: m.plasterWall,
    ceilingGlowMat: m.warmLamp,
  });

  // Back travertine reception feature wall
  const featureWall = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, height * 0.72, 0.06),
    m.travertine,
  );
  featureWall.position.set(0, height * 0.42, -depth / 2 + 0.14);
  parent.add(featureWall);

  // Reception desk
  const desk = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 0.34, 0.34),
    m.walnut,
  );
  desk.position.set(-0.35, 0.22, -0.25);
  parent.add(desk);

  const deskTop = new THREE.Mesh(
    new THREE.BoxGeometry(1.18, 0.04, 0.36),
    m.travertine,
  );
  deskTop.position.set(-0.35, 0.4, -0.25);
  parent.add(deskTop);

  // Architectural scale model display plinth on the right
  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(0.65, 0.32, 0.55),
    m.darkMetal,
  );
  plinth.position.set(0.75, 0.2, 0.25);
  parent.add(plinth);

  const miniTowerA = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.28, 0.14),
    m.modelWhite,
  );
  miniTowerA.position.set(0.66, 0.5, 0.25);
  parent.add(miniTowerA);

  const miniTowerB = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.19, 0.14),
    m.bronze,
  );
  miniTowerB.position.set(0.86, 0.45, 0.25);
  parent.add(miniTowerB);

  // Waiting lounge bench
  const bench = new THREE.Mesh(
    new THREE.BoxGeometry(0.82, 0.14, 0.34),
    m.boucle,
  );
  bench.position.set(-0.65, 0.14, 0.52);
  parent.add(bench);

  addIndoorPlant(parent, m, 1.15, 0.05, -0.55, 1.25);

  const interiorLight = new THREE.PointLight("#ffd9a8", 2.4, 4.5);
  interiorLight.position.set(0, height * 0.76, 0.25);
  parent.add(interiorLight);
}

/**
 * Builds the Commercial Tower Floor 5 Design Studio & Conference Room interior.
 */
export function buildCommercialStudioInterior(parent, { width, height, depth }) {
  const m = createInteriorPalette();

  createCutawayRoomShell(parent, {
    width,
    height,
    depth,
    floorMat: m.oakFloor,
    wallMat: m.plasterWall,
    ceilingGlowMat: m.warmLamp,
  });

  // Conference table + architectural model on left side
  const confTable = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 0.05, 0.56),
    m.walnut,
  );
  confTable.position.set(-0.62, 0.28, 0.12);
  parent.add(confTable);

  const tableBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.6, 0.24, 0.22),
    m.darkMetal,
  );
  tableBase.position.set(-0.62, 0.15, 0.12);
  parent.add(tableBase);

  const tableModel = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.12, 0.2),
    m.modelWhite,
  );
  tableModel.position.set(-0.62, 0.36, 0.12);
  parent.add(tableModel);

  // Studio chairs around conference table
  for (const cx of [-0.95, -0.62, -0.28]) {
    for (const cz of [-0.26, 0.5]) {
      const chair = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 0.22, 0.14),
        m.boucle,
      );
      chair.position.set(cx, 0.17, cz);
      parent.add(chair);
    }
  }

  // Drafting desks & glowing monitors on right side
  const desk = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.04, 0.44),
    m.travertine,
  );
  desk.position.set(0.68, 0.27, 0.08);
  parent.add(desk);

  for (const mx of [0.46, 0.86]) {
    const monitor = new THREE.Mesh(
      new THREE.BoxGeometry(0.26, 0.16, 0.025),
      m.screenGlow,
    );
    monitor.position.set(mx, 0.39, -0.04);
    parent.add(monitor);
  }

  // Pin-up presentation board on rear wall
  const pinBoard = new THREE.Mesh(
    new THREE.BoxGeometry(1.4, 0.42, 0.04),
    m.modelWhite,
  );
  pinBoard.position.set(0, 0.5, -depth / 2 + 0.13);
  parent.add(pinBoard);

  addIndoorPlant(parent, m, 1.22, 0.05, 0.62, 0.95);

  const studioLight = new THREE.PointLight("#ffe3be", 2.4, 4.5);
  studioLight.position.set(0, height * 0.78, 0.25);
  parent.add(studioLight);
}

/**
 * Builds the Residential Living & Kitchen Suite interior (Floor 2).
 */
export function buildResidentialLivingInterior(parent, { width, height, depth }) {
  const m = createInteriorPalette();

  createCutawayRoomShell(parent, {
    width,
    height,
    depth,
    floorMat: m.oakFloor,
    wallMat: m.warmWall,
    ceilingGlowMat: m.warmLamp,
  });

  // Woven area rug on left living zone
  const rug = new THREE.Mesh(
    new THREE.BoxGeometry(1.38, 0.02, 0.96),
    m.rug,
  );
  rug.position.set(-0.62, 0.065, 0.16);
  parent.add(rug);

  // Boucle sofa facing the rear fireplace wall
  const sofaSeat = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.16, 0.38),
    m.boucle,
  );
  sofaSeat.position.set(-0.62, 0.15, 0.36);
  parent.add(sofaSeat);

  const sofaBack = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.22, 0.1),
    m.boucle,
  );
  sofaBack.position.set(-0.62, 0.26, 0.52);
  parent.add(sofaBack);

  // Travertine coffee table
  const coffeeTable = new THREE.Mesh(
    new THREE.BoxGeometry(0.54, 0.09, 0.28),
    m.travertine,
  );
  coffeeTable.position.set(-0.62, 0.12, -0.02);
  parent.add(coffeeTable);

  // Rear hearth / fireplace wall & framed artwork
  const hearthBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 0.42, 0.16),
    m.stoneFloor,
  );
  hearthBox.position.set(-0.62, 0.26, -depth / 2 + 0.18);
  parent.add(hearthBox);

  const fireGlow = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.14, 0.04),
    m.hearthGlow,
  );
  fireGlow.position.set(-0.62, 0.18, -depth / 2 + 0.26);
  parent.add(fireGlow);

  const artFrame = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.26, 0.03),
    m.bronze,
  );
  artFrame.position.set(-0.62, 0.62, -depth / 2 + 0.14);
  parent.add(artFrame);

  // Kitchen island & pendant lights on right bay
  const island = new THREE.Mesh(
    new THREE.BoxGeometry(0.92, 0.3, 0.38),
    m.walnut,
  );
  island.position.set(0.68, 0.2, -0.1);
  parent.add(island);

  const counterTop = new THREE.Mesh(
    new THREE.BoxGeometry(0.96, 0.04, 0.42),
    m.travertine,
  );
  counterTop.position.set(0.68, 0.36, -0.1);
  parent.add(counterTop);

  for (const sx of [0.46, 0.88]) {
    const stool = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.07, 0.24, 10),
      m.darkMetal,
    );
    stool.position.set(sx, 0.17, 0.22);
    parent.add(stool);

    const pendant = new THREE.Mesh(
      new THREE.SphereGeometry(0.045, 8, 8),
      m.warmLamp,
    );
    pendant.position.set(sx, height - 0.22, -0.1);
    parent.add(pendant);
  }

  addIndoorPlant(parent, m, 1.24, 0.05, 0.68, 0.95);

  const livingLight = new THREE.PointLight("#ffbd6e", 2.8, 4.8);
  livingLight.position.set(-0.1, height * 0.76, 0.2);
  parent.add(livingLight);
}

/**
 * Builds the Residential Primary Bedroom & Study Suite interior (Floor 3).
 */
export function buildResidentialBedroomInterior(parent, { width, height, depth }) {
  const m = createInteriorPalette();

  createCutawayRoomShell(parent, {
    width,
    height,
    depth,
    floorMat: m.oakFloor,
    wallMat: m.warmWall,
    ceilingGlowMat: m.warmLamp,
  });

  // Rug & platform bed on left bay
  const bedRug = new THREE.Mesh(
    new THREE.BoxGeometry(1.25, 0.02, 1.05),
    m.rug,
  );
  bedRug.position.set(-0.62, 0.065, 0.05);
  parent.add(bedRug);

  const bedFrame = new THREE.Mesh(
    new THREE.BoxGeometry(0.88, 0.12, 0.96),
    m.walnut,
  );
  bedFrame.position.set(-0.62, 0.12, -0.12);
  parent.add(bedFrame);

  const mattress = new THREE.Mesh(
    new THREE.BoxGeometry(0.8, 0.11, 0.88),
    m.boucle,
  );
  mattress.position.set(-0.62, 0.21, -0.12);
  parent.add(mattress);

  const blanket = new THREE.Mesh(
    new THREE.BoxGeometry(0.82, 0.06, 0.45),
    m.bronze,
  );
  blanket.position.set(-0.62, 0.245, 0.08);
  parent.add(blanket);

  // Two glowing bedside table lamps
  for (const lx of [-1.14, -0.1]) {
    const stand = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.18, 0.18),
      m.walnut,
    );
    stand.position.set(lx, 0.14, -0.45);
    parent.add(stand);

    const lamp = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.055, 0.1, 8),
      m.warmLamp,
    );
    lamp.position.set(lx, 0.28, -0.45);
    parent.add(lamp);
  }

  // Wardrobe & reading lounge on right bay
  const wardrobe = new THREE.Mesh(
    new THREE.BoxGeometry(0.85, height * 0.78, 0.28),
    m.walnut,
  );
  wardrobe.position.set(0.75, height * 0.42, -depth / 2 + 0.26);
  parent.add(wardrobe);

  const armchair = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.22, 0.28),
    m.boucle,
  );
  armchair.position.set(0.64, 0.17, 0.36);
  parent.add(armchair);

  const sideTable = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.11, 0.18, 10),
    m.travertine,
  );
  sideTable.position.set(0.95, 0.14, 0.36);
  parent.add(sideTable);

  addIndoorPlant(parent, m, 1.18, 0.05, -0.35, 1.0);

  const bedLight = new THREE.PointLight("#ffbe73", 2.7, 4.8);
  bedLight.position.set(-0.1, height * 0.75, 0.2);
  parent.add(bedLight);
}
