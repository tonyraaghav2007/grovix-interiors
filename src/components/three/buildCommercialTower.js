import * as THREE from "three";
import { createGrovixSignTexture } from "./sceneHelpers.js";
import {
  buildCommercialLobbyInterior,
  buildCommercialStudioInterior,
} from "./buildInteriors.js";

/**
 * Builds the left-hand commercial glass tower topped with illuminated "GROVIX" signage.
 * Returns the group, construction reveal tiers, and sign material for runtime updates.
 */
export function buildCommercialTower() {
  const group = new THREE.Group();
  const tiers = [];

  const width = 3.2;
  const depth = 2.6;
  const floorHeight = 0.88;
  const floorCount = 8;

  // Materials
  const podiumMat = new THREE.MeshStandardMaterial({
    color: "#1e2229",
    roughness: 0.6,
    metalness: 0.25,
  });
  const coreMat = new THREE.MeshStandardMaterial({
    color: "#18202c",
    roughness: 0.5,
    metalness: 0.3,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: "#224663",
    emissive: "#0d2338",
    emissiveIntensity: 0.55,
    metalness: 0.28,
    roughness: 0.1,
    transmission: 0.25,
    transparent: true,
    opacity: 0.52,
    reflectivity: 0.9,
  });
  const mullionMat = new THREE.MeshStandardMaterial({
    color: "#12161c",
    roughness: 0.35,
    metalness: 0.75,
  });
  const officeGlowMat = new THREE.MeshStandardMaterial({
    color: "#e6f2ff",
    emissive: "#a8d2ff",
    emissiveIntensity: 1.85,
    roughness: 0.25,
  });
  const warmOfficeMat = new THREE.MeshStandardMaterial({
    color: "#ffe7c7",
    emissive: "#ffc27a",
    emissiveIntensity: 1.75,
    roughness: 0.25,
  });
  const lobbyGlowMat = new THREE.MeshStandardMaterial({
    color: "#ffe6c4",
    emissive: "#f5be7d",
    emissiveIntensity: 2.0,
    roughness: 0.25,
  });
  const ledTrimMat = new THREE.MeshStandardMaterial({
    color: "#f5ede2",
    emissive: "#c4a484",
    emissiveIntensity: 1.9,
    roughness: 0.2,
  });
  const beaconMat = new THREE.MeshStandardMaterial({
    color: "#ff6b35",
    emissive: "#ff5520",
    emissiveIntensity: 2.2,
  });

  // Ground podium & warm glowing double-height glass lobby
  const lobbyGroup = new THREE.Group();
  const baseSlab = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.5, 0.26, depth + 0.5),
    podiumMat,
  );
  baseSlab.position.y = 0.13;
  baseSlab.receiveShadow = true;
  baseSlab.castShadow = true;
  lobbyGroup.add(baseSlab);

  const lobbyInteriorGroup = new THREE.Group();
  lobbyInteriorGroup.position.y = 0.26;
  buildCommercialLobbyInterior(lobbyInteriorGroup, {
    width,
    height: 1.14,
    depth,
  });
  lobbyGroup.add(lobbyInteriorGroup);

  const lobbyGlassMat = glassMat.clone();
  lobbyGlassMat.opacity = 0.38;

  const lobbyGlass = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.08, 1.15, depth + 0.08),
    lobbyGlassMat,
  );
  lobbyGlass.position.y = 0.82;
  lobbyGlass.castShadow = true;
  lobbyGroup.add(lobbyGlass);

  // Warm lobby entrance canopy + point light
  const lobbyCanopy = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 0.07, 0.55),
    mullionMat,
  );
  lobbyCanopy.position.set(0, 1.28, depth / 2 + 0.24);
  lobbyGroup.add(lobbyCanopy);

  const canopyStrip = new THREE.Mesh(
    new THREE.BoxGeometry(1.6, 0.025, 0.14),
    lobbyGlowMat,
  );
  canopyStrip.position.set(0, 1.235, depth / 2 + 0.26);
  lobbyGroup.add(canopyStrip);

  const lobbyLight = new THREE.PointLight("#ffd6a1", 3.4, 7);
  lobbyLight.position.set(0, 0.95, depth / 2 + 0.45);
  lobbyGroup.add(lobbyLight);

  // Exterior perimeter lobby mullions (keep interior open)
  for (let i = -2; i <= 2; i += 1) {
    for (const sideZ of [-1, 1]) {
      const post = new THREE.Mesh(
        new THREE.BoxGeometry(0.055, 1.18, 0.06),
        mullionMat,
      );
      post.position.set(i * 0.72, 0.82, sideZ * (depth / 2 + 0.02));
      lobbyGroup.add(post);
    }
  }

  group.add(lobbyGroup);
  tiers.push({ object: lobbyGroup, targetY: 0, start: 0.02, end: 0.18 });

  // Commercial glass floors (Floor 5 / index 4 holds a full cutaway studio interior)
  const startY = 1.4;
  let studioGlassMat = glassMat;

  for (let f = 0; f < floorCount; f += 1) {
    const floorGroup = new THREE.Group();
    const floorY = startY + f * floorHeight;
    const isStudioFloor = f === 4;

    if (isStudioFloor) {
      studioGlassMat = glassMat.clone();
      studioGlassMat.opacity = 0.42;
      buildCommercialStudioInterior(floorGroup, {
        width,
        height: floorHeight,
        depth,
      });
    } else {
      // Illuminated interior office bay panes visible right behind the glass curtain wall
      const officeBand = new THREE.Mesh(
        new THREE.BoxGeometry(width - 0.22, floorHeight * 0.56, depth - 0.22),
        f % 2 === 0 ? officeGlowMat : warmOfficeMat,
      );
      officeBand.position.y = floorHeight * 0.5;
      floorGroup.add(officeBand);

      // Structural inner core
      const innerCore = new THREE.Mesh(
        new THREE.BoxGeometry(width * 0.48, floorHeight, depth * 0.48),
        coreMat,
      );
      innerCore.position.y = floorHeight / 2;
      floorGroup.add(innerCore);
    }

    // Outer glass curtain wall
    const facade = new THREE.Mesh(
      new THREE.BoxGeometry(width, floorHeight - 0.03, depth),
      isStudioFloor ? studioGlassMat : glassMat,
    );
    facade.position.y = floorHeight / 2;
    facade.castShadow = true;
    facade.receiveShadow = true;
    floorGroup.add(facade);

    // Architectural LED light strip every 2nd floor along the spandrel
    if (f % 2 === 1) {
      const facadeLed = new THREE.Mesh(
        new THREE.BoxGeometry(width + 0.07, 0.03, depth + 0.07),
        ledTrimMat,
      );
      facadeLed.position.y = floorHeight - 0.02;
      floorGroup.add(facadeLed);
    }

    // Mid-tower ambient point lights casting light onto the plaza and glass
    if (f === 3 || f === 6) {
      const floorPointLight = new THREE.PointLight(
        f === 3 ? "#ffd59e" : "#a8d2ff",
        2.2,
        6,
      );
      floorPointLight.position.set(0, floorHeight * 0.5, depth / 2 + 0.45);
      floorGroup.add(floorPointLight);
    }

    // Horizontal aluminum spandrel band
    const spandrel = new THREE.Mesh(
      new THREE.BoxGeometry(width + 0.05, 0.1, depth + 0.05),
      mullionMat,
    );
    spandrel.position.y = floorHeight - 0.04;
    floorGroup.add(spandrel);

    // Exterior vertical facade fins/mullions on front, back, and sides (keep interior open)
    for (let m = -2; m <= 2; m += 1) {
      for (const sideZ of [-1, 1]) {
        const fin = new THREE.Mesh(
          new THREE.BoxGeometry(0.055, floorHeight, 0.06),
          mullionMat,
        );
        fin.position.set(m * 0.74, floorHeight / 2, sideZ * (depth / 2 + 0.02));
        floorGroup.add(fin);
      }
    }
    for (let s = -1; s <= 1; s += 1) {
      for (const sideX of [-1, 1]) {
        const sideFin = new THREE.Mesh(
          new THREE.BoxGeometry(0.06, floorHeight, 0.055),
          mullionMat,
        );
        sideFin.position.set(sideX * (width / 2 + 0.02), floorHeight / 2, s * 0.8);
        floorGroup.add(sideFin);
      }
    }

    floorGroup.position.y = floorY;
    group.add(floorGroup);

    const tStart = 0.14 + (f / floorCount) * 0.58;
    tiers.push({
      object: floorGroup,
      targetY: floorY,
      start: tStart,
      end: tStart + 0.14,
    });
  }

  // Crown parapet + glowing "GROVIX" rooftop firm signage
  const crownY = startY + floorCount * floorHeight;
  const crownGroup = new THREE.Group();

  const roofDeck = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.12, 0.22, depth + 0.12),
    mullionMat,
  );
  roofDeck.position.y = 0.11;
  roofDeck.castShadow = true;
  crownGroup.add(roofDeck);

  const mechCore = new THREE.Mesh(
    new THREE.BoxGeometry(width * 0.56, 0.55, depth * 0.54),
    coreMat,
  );
  mechCore.position.set(0, 0.48, -0.2);
  mechCore.castShadow = true;
  crownGroup.add(mechCore);

  // Rooftop support struts for the GROVIX sign
  for (const offsetX of [-1.0, 0, 1.0]) {
    const strut = new THREE.Mesh(
      new THREE.BoxGeometry(0.07, 0.52, 0.07),
      mullionMat,
    );
    strut.position.set(offsetX, 0.44, depth * 0.34);
    crownGroup.add(strut);
  }

  const signTexture = createGrovixSignTexture();
  const signFaceMat = new THREE.MeshStandardMaterial({
    map: signTexture,
    emissiveMap: signTexture,
    emissive: new THREE.Color("#f5e3ce"),
    emissiveIntensity: 1.35,
    roughness: 0.25,
    metalness: 0.2,
  });
  const signHousingMat = new THREE.MeshStandardMaterial({
    color: "#151921",
    roughness: 0.4,
    metalness: 0.7,
  });

  // Double-sided signage box (front & back face) so GROVIX reads cleanly when orbiting
  const signBox = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.68, 0.18), [
    signHousingMat,
    signHousingMat,
    signHousingMat,
    signHousingMat,
    signFaceMat,
    signFaceMat,
  ]);
  signBox.position.set(0, 0.88, depth * 0.34);
  signBox.castShadow = true;
  crownGroup.add(signBox);

  // Crown perimeter architectural LED halo + corner beacons
  const crownHalo = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.14, 0.04, depth + 0.14),
    ledTrimMat,
  );
  crownHalo.position.y = 0.22;
  crownGroup.add(crownHalo);

  for (const [bx, bz] of [
    [-width / 2, depth / 2],
    [width / 2, depth / 2],
    [-width / 2, -depth / 2],
    [width / 2, -depth / 2],
  ]) {
    const cornerBeacon = new THREE.Mesh(
      new THREE.SphereGeometry(0.05, 8, 8),
      beaconMat,
    );
    cornerBeacon.position.set(bx, 0.27, bz);
    crownGroup.add(cornerBeacon);
  }

  // Subtle architectural light bar washing the sign & crown
  const signLight = new THREE.PointLight("#f2d5b2", 3.2, 7);
  signLight.position.set(0, 1.35, depth * 0.55);
  crownGroup.add(signLight);

  crownGroup.position.y = crownY;
  group.add(crownGroup);
  tiers.push({ object: crownGroup, targetY: crownY, start: 0.74, end: 0.94 });

  const rooms = [
    {
      id: "studio",
      label: "Floor 05 · Design Studio",
      triggerMinY: 2.0,
      cameraPos: [0.55, 5.42, 3.0],
      target: [0, 5.32, 0.1],
      glassMat: studioGlassMat,
      baseOpacity: 0.42,
      openOpacity: 0.07,
    },
    {
      id: "lobby",
      label: "Ground · Lobby & Gallery",
      triggerMinY: -1,
      cameraPos: [0.6, 0.96, 3.2],
      target: [0, 0.8, 0.1],
      glassMat: lobbyGlassMat,
      baseOpacity: 0.38,
      openOpacity: 0.07,
    },
  ];

  return { group, tiers, signFaceMat, rooms };
}
