import * as THREE from "three";
import {
  buildResidentialBedroomInterior,
  buildResidentialLivingInterior,
} from "./buildInteriors.js";

const GARMENT_COLORS = [
  "#e8dfd3",
  "#c47d5a",
  "#6b8ba4",
  "#8fa382",
  "#d9b26f",
  "#d6cfc7",
];

/**
 * Adds a clothesline and gently swaying 3D garments along a balcony span.
 */
function addClothesline(parent, { startX, endX, y, z, phaseOffset, swayingClothes }) {
  const span = Math.abs(endX - startX);
  const centerX = (startX + endX) / 2;

  const poleMat = new THREE.MeshStandardMaterial({
    color: "#2a2d33",
    metalness: 0.6,
    roughness: 0.4,
  });
  const lineMat = new THREE.MeshBasicMaterial({ color: "#b8b4ad" });

  // Vertical clothesline end posts
  for (const px of [startX, endX]) {
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.014, 0.014, 0.34, 6),
      poleMat,
    );
    post.position.set(px, y + 0.17, z);
    parent.add(post);
  }

  // Horizontal wire
  const wire = new THREE.Mesh(
    new THREE.CylinderGeometry(0.008, 0.008, span, 6),
    lineMat,
  );
  wire.rotation.z = Math.PI / 2;
  wire.position.set(centerX, y + 0.3, z);
  parent.add(wire);

  // Hanging clothes along the line
  const count = 4;
  for (let i = 0; i < count; i += 1) {
    const t = (i + 0.7) / (count + 0.4);
    const gx = startX + (endX - startX) * t;
    const color = GARMENT_COLORS[(i + Math.round(phaseOffset * 10)) % GARMENT_COLORS.length];
    const garmentMat = new THREE.MeshStandardMaterial({
      color,
      roughness: 0.85,
      metalness: 0.05,
    });

    const garmentPivot = new THREE.Group();
    garmentPivot.position.set(gx, y + 0.295, z);

    // Shirt / towel shape
    const isLong = i % 2 === 0;
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(isLong ? 0.14 : 0.11, isLong ? 0.18 : 0.14, 0.02),
      garmentMat,
    );
    body.position.y = isLong ? -0.095 : -0.075;
    body.castShadow = true;
    garmentPivot.add(body);

    if (isLong) {
      const sleeves = new THREE.Mesh(
        new THREE.BoxGeometry(0.22, 0.055, 0.02),
        garmentMat,
      );
      sleeves.position.y = -0.035;
      garmentPivot.add(sleeves);
    }

    parent.add(garmentPivot);
    swayingClothes.push({
      pivot: garmentPivot,
      phase: phaseOffset + i * 1.15,
    });
  }
}

/**
 * Adds balcony plants, furniture/lanterns, AC units, and warm soffit lights.
 */
function populateBalconyDetails(parent, { x, y, z, width, depth, index, swayingClothes }) {
  const railMat = new THREE.MeshStandardMaterial({
    color: "#1b1e23",
    metalness: 0.65,
    roughness: 0.35,
  });
  const glassRailMat = new THREE.MeshStandardMaterial({
    color: "#8fa8bc",
    transparent: true,
    opacity: 0.28,
    roughness: 0.12,
    metalness: 0.25,
  });
  const potMat = new THREE.MeshStandardMaterial({
    color: "#9a5b3c",
    roughness: 0.75,
  });
  const plantMat = new THREE.MeshStandardMaterial({
    color: "#3f6a45",
    roughness: 0.8,
  });
  const furnitureMat = new THREE.MeshStandardMaterial({
    color: "#8c6d4e",
    roughness: 0.6,
  });
  const lightGlowMat = new THREE.MeshStandardMaterial({
    color: "#ffe3b8",
    emissive: "#ffac4d",
    emissiveIntensity: 1.6,
    roughness: 0.2,
  });
  const acMat = new THREE.MeshStandardMaterial({
    color: "#b7bcc2",
    roughness: 0.55,
    metalness: 0.25,
  });

  // Balcony slab
  const slab = new THREE.Mesh(
    new THREE.BoxGeometry(width, 0.09, depth),
    new THREE.MeshStandardMaterial({ color: "#4a4742", roughness: 0.75 }),
  );
  slab.position.set(x, y, z);
  slab.castShadow = true;
  slab.receiveShadow = true;
  parent.add(slab);

  // Railing (front + sides)
  const frontGlass = new THREE.Mesh(
    new THREE.BoxGeometry(width - 0.04, 0.28, 0.025),
    glassRailMat,
  );
  frontGlass.position.set(x, y + 0.18, z + depth / 2 - 0.02);
  parent.add(frontGlass);

  const topRail = new THREE.Mesh(
    new THREE.BoxGeometry(width, 0.03, 0.04),
    railMat,
  );
  topRail.position.set(x, y + 0.33, z + depth / 2 - 0.02);
  parent.add(topRail);

  for (const sx of [-width / 2 + 0.02, width / 2 - 0.02]) {
    const sideRail = new THREE.Mesh(
      new THREE.BoxGeometry(0.03, 0.03, depth),
      railMat,
    );
    sideRail.position.set(x + sx, y + 0.33, z);
    parent.add(sideRail);
    const post = new THREE.Mesh(
      new THREE.BoxGeometry(0.03, 0.33, 0.03),
      railMat,
    );
    post.position.set(x + sx, y + 0.17, z + depth / 2 - 0.02);
    parent.add(post);
  }

  // Warm balcony light fixture against the wall
  const sconce = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.08, 0.06),
    lightGlowMat,
  );
  sconce.position.set(x, y + 0.56, z - depth / 2 + 0.04);
  parent.add(sconce);

  // Subtle warm railing bulbs on lived-in balconies
  for (const bx of [-0.42, -0.14, 0.14, 0.42]) {
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.02, 6, 6),
      lightGlowMat,
    );
    bulb.position.set(x + bx, y + 0.31, z + depth / 2 - 0.01);
    parent.add(bulb);
  }

  // Potted plants on balcony corner
  const potX = x + (index % 2 === 0 ? -width * 0.34 : width * 0.32);
  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.075, 0.055, 0.13, 8),
    potMat,
  );
  pot.position.set(potX, y + 0.11, z + depth * 0.12);
  parent.add(pot);

  const foliage = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.11, 0),
    plantMat,
  );
  foliage.position.set(potX, y + 0.24, z + depth * 0.12);
  parent.add(foliage);

  // Small balcony chair & table with warm tabletop lamp on alternating balconies
  if (index % 2 === 0) {
    const table = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.08, 0.14, 10),
      furnitureMat,
    );
    table.position.set(x + width * 0.25, y + 0.11, z + 0.02);
    parent.add(table);

    const lantern = new THREE.Mesh(
      new THREE.CylinderGeometry(0.028, 0.032, 0.06, 8),
      lightGlowMat,
    );
    lantern.position.set(x + width * 0.25, y + 0.21, z + 0.02);
    parent.add(lantern);

    const chair = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.16, 0.14),
      furnitureMat,
    );
    chair.position.set(x + width * 0.08, y + 0.12, z + 0.04);
    parent.add(chair);
  } else {
    // Outdoor AC condenser box tucked on side wall
    const acBox = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.16, 0.11),
      acMat,
    );
    acBox.position.set(x - width * 0.34, y + 0.13, z - depth * 0.28);
    parent.add(acBox);
  }

  // Clotheslines with hanging garments across most balconies
  if (index % 3 !== 2) {
    addClothesline(parent, {
      startX: x - width * 0.32,
      endX: x + width * 0.26,
      y: y + 0.06,
      z: z + depth * 0.2,
      phaseOffset: index * 0.85,
      swayingClothes,
    });
  }
}

/**
 * Builds the right-hand residential building: lower/mid levels inhabited with
 * balconies, laundry lines, plants, furniture, and warm lights; upper levels
 * actively under construction with concrete columns, scaffolding, and safety net.
 */
export function buildResidentialBlock() {
  const group = new THREE.Group();
  const tiers = [];
  const swayingClothes = [];

  const width = 3.3;
  const depth = 2.6;
  const floorHeight = 0.92;
  const finishedFloors = 4;
  const constructionFloors = 2;

  const stuccoMat = new THREE.MeshStandardMaterial({
    color: "#36332f",
    roughness: 0.82,
    metalness: 0.08,
  });
  const concreteMat = new THREE.MeshStandardMaterial({
    color: "#5f646b",
    roughness: 0.88,
    metalness: 0.1,
  });
  const rebarMat = new THREE.MeshStandardMaterial({
    color: "#8a5a3c",
    roughness: 0.65,
    metalness: 0.5,
  });
  const scaffoldMat = new THREE.MeshStandardMaterial({
    color: "#9aa2ab",
    roughness: 0.4,
    metalness: 0.7,
  });
  const netMat = new THREE.MeshStandardMaterial({
    color: "#d97724",
    transparent: true,
    opacity: 0.42,
    roughness: 0.9,
    side: THREE.DoubleSide,
  });
  const darkFrameMat = new THREE.MeshStandardMaterial({
    color: "#1a1c20",
    roughness: 0.5,
  });

  // Base podium
  const podium = new THREE.Group();
  const slab = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.45, 0.24, depth + 0.45),
    concreteMat,
  );
  slab.position.y = 0.12;
  slab.receiveShadow = true;
  slab.castShadow = true;
  podium.add(slab);
  group.add(podium);
  tiers.push({ object: podium, targetY: 0, start: 0.04, end: 0.2 });

  // Warm ambient point light illuminating the balconies
  const balconyAmbient = new THREE.PointLight("#ffad5c", 3.2, 8);
  balconyAmbient.position.set(0, 2.5, depth * 0.85);
  group.add(balconyAmbient);

  // Finished residential floors (Floors 2 & 3 hold full cutaway furnished apartment interiors)
  const baseStartY = 0.24;
  const interiorGlassMats = {};

  for (let f = 0; f < finishedFloors; f += 1) {
    const floorGroup = new THREE.Group();
    const floorY = baseStartY + f * floorHeight;
    const isInteriorFloor = f === 1 || f === 2;

    if (isInteriorFloor) {
      if (f === 1) {
        buildResidentialLivingInterior(floorGroup, {
          width,
          height: floorHeight,
          depth,
        });
      } else {
        buildResidentialBedroomInterior(floorGroup, {
          width,
          height: floorHeight,
          depth,
        });
      }
    } else {
      // Main residential massing
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(width, floorHeight, depth),
        stuccoMat,
      );
      body.position.y = floorHeight / 2;
      body.castShadow = true;
      body.receiveShadow = true;
      floorGroup.add(body);
    }

    // Horizontal slab band
    const band = new THREE.Mesh(
      new THREE.BoxGeometry(width + 0.08, 0.08, depth + 0.08),
      concreteMat,
    );
    band.position.y = floorHeight - 0.04;
    floorGroup.add(band);

    // Warm lit apartment windows (cutaway floors use semi-transparent front glazing that fades open when zoomed)
    if (isInteriorFloor) {
      const roomGlassMat = new THREE.MeshStandardMaterial({
        color: "#ffd9a8",
        emissive: "#ff9f43",
        emissiveIntensity: 0.35,
        transparent: true,
        opacity: 0.34,
        roughness: 0.12,
        metalness: 0.2,
      });
      interiorGlassMats[f] = roomGlassMat;

      const frontPane = new THREE.Mesh(
        new THREE.BoxGeometry(width - 0.22, floorHeight - 0.16, 0.04),
        roomGlassMat,
      );
      frontPane.position.set(0, floorHeight / 2, depth / 2 + 0.01);
      floorGroup.add(frontPane);

      // Center mullion divider
      const centerPost = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, floorHeight - 0.12, 0.07),
        darkFrameMat,
      );
      centerPost.position.set(0, floorHeight / 2, depth / 2 + 0.01);
      floorGroup.add(centerPost);
    }

    for (let bay = 0; bay < 2; bay += 1) {
      const wx = bay === 0 ? -0.78 : 0.78;
      const isWarmBright = (f + bay) % 2 === 0;
      const winMat = new THREE.MeshStandardMaterial({
        color: isWarmBright ? "#ffe0b2" : "#ffca85",
        emissive: isWarmBright ? "#ff9f43" : "#e08734",
        emissiveIntensity: isWarmBright ? 1.45 : 0.85,
        roughness: 0.2,
      });

      if (!isInteriorFloor) {
        const frontWindow = new THREE.Mesh(
          new THREE.BoxGeometry(1.05, 0.56, 0.06),
          winMat,
        );
        frontWindow.position.set(wx, 0.44, depth / 2 + 0.01);
        floorGroup.add(frontWindow);

        const frame = new THREE.Mesh(
          new THREE.BoxGeometry(1.12, 0.62, 0.03),
          darkFrameMat,
        );
        frame.position.set(wx, 0.44, depth / 2 - 0.01);
        floorGroup.add(frame);

        const backWindow = new THREE.Mesh(
          new THREE.BoxGeometry(1.05, 0.52, 0.06),
          winMat,
        );
        backWindow.position.set(wx, 0.44, -depth / 2 - 0.01);
        floorGroup.add(backWindow);
      }

      // Front projecting balcony with clothes, plants, furniture & lights
      populateBalconyDetails(floorGroup, {
        x: wx,
        y: 0.08,
        z: depth / 2 + 0.34,
        width: 1.32,
        depth: 0.68,
        index: f * 2 + bay,
        swayingClothes,
      });
    }

    // Side windows & side balcony accent
    const sideWinMat = new THREE.MeshStandardMaterial({
      color: "#ffd8a6",
      emissive: "#ff9f43",
      emissiveIntensity: 1.0,
    });
    const sideWindow = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 0.5, 1.15),
      sideWinMat,
    );
    sideWindow.position.set(-width / 2 - 0.01, 0.45, 0);
    floorGroup.add(sideWindow);

    floorGroup.position.y = floorY;
    group.add(floorGroup);

    const tStart = 0.16 + (f / (finishedFloors + constructionFloors)) * 0.56;
    tiers.push({
      object: floorGroup,
      targetY: floorY,
      start: tStart,
      end: tStart + 0.15,
    });
  }

  // Active upper construction levels (exposed concrete columns, slabs, scaffolding)
  for (let c = 0; c < constructionFloors; c += 1) {
    const floorIdx = finishedFloors + c;
    const floorY = baseStartY + floorIdx * floorHeight;
    const conGroup = new THREE.Group();

    // Unfinished concrete floor slab
    const rawSlab = new THREE.Mesh(
      new THREE.BoxGeometry(width + 0.04, 0.11, depth + 0.04),
      concreteMat,
    );
    rawSlab.position.y = 0.055;
    rawSlab.castShadow = true;
    rawSlab.receiveShadow = true;
    conGroup.add(rawSlab);

    // Partial concrete core wall
    const coreWall = new THREE.Mesh(
      new THREE.BoxGeometry(width * 0.42, floorHeight * (c === 0 ? 0.92 : 0.55), depth * 0.44),
      concreteMat,
    );
    coreWall.position.set(-0.2, (floorHeight * (c === 0 ? 0.92 : 0.55)) / 2, -0.1);
    coreWall.castShadow = true;
    conGroup.add(coreWall);

    // Exposed corner & perimeter structural concrete columns + top rebar spikes
    const colOffsets = [
      [-width / 2 + 0.15, depth / 2 - 0.15],
      [0, depth / 2 - 0.15],
      [width / 2 - 0.15, depth / 2 - 0.15],
      [-width / 2 + 0.15, -depth / 2 + 0.15],
      [0, -depth / 2 + 0.15],
      [width / 2 - 0.15, -depth / 2 + 0.15],
    ];
    for (const [cx, cz] of colOffsets) {
      const colH = c === 0 ? floorHeight : floorHeight * 0.72;
      const col = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, colH, 0.18),
        concreteMat,
      );
      col.position.set(cx, colH / 2, cz);
      col.castShadow = true;
      conGroup.add(col);

      if (c === constructionFloors - 1) {
        const rebar = new THREE.Mesh(
          new THREE.CylinderGeometry(0.025, 0.025, 0.34, 6),
          rebarMat,
        );
        rebar.position.set(cx, colH + 0.15, cz);
        conGroup.add(rebar);
      }
    }

    // Perimeter scaffolding poles & safety bars
    for (let sx = -width / 2 - 0.22; sx <= width / 2 + 0.25; sx += 0.78) {
      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.022, 0.022, floorHeight + 0.18, 6),
        scaffoldMat,
      );
      pole.position.set(sx, floorHeight / 2, depth / 2 + 0.25);
      conGroup.add(pole);
    }
    const rail = new THREE.Mesh(
      new THREE.BoxGeometry(width + 0.52, 0.03, 0.03),
      scaffoldMat,
    );
    rail.position.set(0, floorHeight * 0.55, depth / 2 + 0.25);
    conGroup.add(rail);

    const railTop = new THREE.Mesh(
      new THREE.BoxGeometry(width + 0.52, 0.03, 0.03),
      scaffoldMat,
    );
    railTop.position.set(0, floorHeight * 0.92, depth / 2 + 0.25);
    conGroup.add(railTop);

    // Translucent orange safety mesh along construction deck
    const safetyNet = new THREE.Mesh(
      new THREE.PlaneGeometry(width + 0.44, floorHeight * 0.5),
      netMat,
    );
    safetyNet.position.set(0, floorHeight * 0.36, depth / 2 + 0.24);
    conGroup.add(safetyNet);

    // Temporary work light illuminating the construction deck
    if (c === 0) {
      const workLight = new THREE.PointLight("#fff0d4", 2.8, 6);
      workLight.position.set(0.5, 0.72, 0.4);
      conGroup.add(workLight);
    }

    conGroup.position.y = floorY;
    group.add(conGroup);

    const tStart = 0.54 + c * 0.14;
    tiers.push({
      object: conGroup,
      targetY: floorY,
      start: tStart,
      end: tStart + 0.16,
    });
  }

  const rooms = [
    {
      id: "bedroom",
      label: "Floor 03 · Bedroom Suite",
      triggerMinY: 2.05,
      cameraPos: [-0.85, 2.62, 3.35],
      target: [-0.45, 2.5, 0.15],
      glassMat: interiorGlassMats[2],
      baseOpacity: 0.34,
      openOpacity: 0.06,
    },
    {
      id: "living",
      label: "Floor 02 · Living Suite",
      triggerMinY: -1,
      cameraPos: [-0.05, 1.7, 3.35],
      target: [-0.45, 1.58, 0.15],
      glassMat: interiorGlassMats[1],
      baseOpacity: 0.34,
      openOpacity: 0.06,
    },
  ];

  return { group, tiers, swayingClothes, rooms };
}
