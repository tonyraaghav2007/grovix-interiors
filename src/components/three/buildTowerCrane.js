import * as THREE from "three";

/**
 * Builds an animated 3D tower crane positioned alongside the residential site
 * with a rotating jib, sliding trolley, hoist cable, suspended steel beam, and warning beacon.
 */
export function buildTowerCrane() {
  const group = new THREE.Group();

  const craneSteelMat = new THREE.MeshStandardMaterial({
    color: "#d49a45",
    roughness: 0.45,
    metalness: 0.55,
  });
  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: "#1e2228",
    roughness: 0.5,
    metalness: 0.65,
  });
  const counterweightMat = new THREE.MeshStandardMaterial({
    color: "#4d5259",
    roughness: 0.85,
  });
  const cabGlowMat = new THREE.MeshStandardMaterial({
    color: "#ffe4b5",
    emissive: "#ffb347",
    emissiveIntensity: 1.2,
  });
  const beaconMat = new THREE.MeshStandardMaterial({
    color: "#ff5722",
    emissive: "#ff4500",
    emissiveIntensity: 2.0,
  });

  // Base pad
  const pad = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.25, 0.95),
    counterweightMat,
  );
  pad.position.y = 0.125;
  pad.castShadow = true;
  group.add(pad);

  // Lattice vertical mast (4 corner posts + cross braces)
  const mastHeight = 7.4;
  const mastHalf = 0.22;
  for (const cx of [-mastHalf, mastHalf]) {
    for (const cz of [-mastHalf, mastHalf]) {
      const post = new THREE.Mesh(
        new THREE.BoxGeometry(0.06, mastHeight, 0.06),
        craneSteelMat,
      );
      post.position.set(cx, mastHeight / 2, cz);
      post.castShadow = true;
      group.add(post);
    }
  }

  for (let y = 0.6; y < mastHeight; y += 0.65) {
    const ring = new THREE.Mesh(
      new THREE.BoxGeometry(mastHalf * 2 + 0.05, 0.04, mastHalf * 2 + 0.05),
      craneSteelMat,
    );
    ring.position.y = y;
    group.add(ring);
  }

  // Rotating jib assembly at mast top
  const jibPivot = new THREE.Group();
  jibPivot.position.y = mastHeight;

  // Slewing collar + mast peak
  const collar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.28, 0.25, 12),
    darkMetalMat,
  );
  jibPivot.add(collar);

  const spire = new THREE.Mesh(
    new THREE.ConeGeometry(0.22, 0.95, 4),
    craneSteelMat,
  );
  spire.position.y = 0.72;
  spire.rotation.y = Math.PI / 4;
  jibPivot.add(spire);

  // Pulsing aviation warning beacon
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), beaconMat);
  beacon.position.y = 1.24;
  jibPivot.add(beacon);

  // Operator cab
  const cab = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.44, 0.46),
    darkMetalMat,
  );
  cab.position.set(-0.34, 0.24, 0.26);
  jibPivot.add(cab);

  const cabWindow = new THREE.Mesh(
    new THREE.BoxGeometry(0.26, 0.22, 0.03),
    cabGlowMat,
  );
  cabWindow.position.set(-0.34, 0.26, 0.49);
  jibPivot.add(cabWindow);

  // Main horizontal jib extending left toward the residential block
  const jibLength = 4.6;
  const mainJib = new THREE.Mesh(
    new THREE.BoxGeometry(jibLength, 0.22, 0.28),
    craneSteelMat,
  );
  mainJib.position.set(-jibLength / 2 + 0.2, 0.22, 0);
  mainJib.castShadow = true;
  jibPivot.add(mainJib);

  // Counter-jib & counterweight blocks
  const counterJib = new THREE.Mesh(
    new THREE.BoxGeometry(1.7, 0.2, 0.28),
    craneSteelMat,
  );
  counterJib.position.set(0.95, 0.22, 0);
  jibPivot.add(counterJib);

  const counterweight = new THREE.Mesh(
    new THREE.BoxGeometry(0.65, 0.55, 0.45),
    counterweightMat,
  );
  counterweight.position.set(1.45, 0.1, 0);
  counterweight.castShadow = true;
  jibPivot.add(counterweight);

  // Trolley + hoist cable + suspended steel beam payload
  const trolleyGroup = new THREE.Group();
  trolleyGroup.position.set(-2.4, 0.08, 0);

  const trolleyCarriage = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.12, 0.34),
    darkMetalMat,
  );
  trolleyGroup.add(trolleyCarriage);

  const cable = new THREE.Mesh(
    new THREE.CylinderGeometry(0.014, 0.014, 1.5, 6),
    darkMetalMat,
  );
  cable.position.y = -0.75;
  trolleyGroup.add(cable);

  const hookLoad = new THREE.Group();
  hookLoad.position.y = -1.5;

  const hookBlock = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.14, 0.14),
    craneSteelMat,
  );
  hookLoad.add(hookBlock);

  const hoistedBeam = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 0.14, 0.26),
    counterweightMat,
  );
  hoistedBeam.position.y = -0.2;
  hoistedBeam.castShadow = true;
  hookLoad.add(hoistedBeam);

  trolleyGroup.add(hookLoad);
  jibPivot.add(trolleyGroup);
  group.add(jibPivot);

  return { group, jibPivot, trolleyGroup, cable, hookLoad, beaconMat };
}
