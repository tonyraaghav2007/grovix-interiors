import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { buildCommercialTower } from "./three/buildCommercialTower.js";
import { buildResidentialBlock } from "./three/buildResidentialBlock.js";
import { buildTowerCrane } from "./three/buildTowerCrane.js";
import {
  applyTierReveal,
  clamp01,
  disposeSceneGraph,
  stageProgress,
} from "./three/sceneHelpers.js";
import { registerPendingModel } from "../utils/preloadAssets.js";

const FOV_TAN = Math.tan((40 * Math.PI) / 360);

const SCENE_CONFIG = {
  commercial: {
    minVerticalUnits: 11.8,
    minHorizontalUnits: 5.4,
    cameraOffset: [2.6, 5.2, 16.4],
    target: [0, 4.7, 0],
    caption: "Commercial · Grovix Tower",
    ariaLabel:
      "Interactive 3D commercial glass building with the Grovix firm name on top. Click a floor to inspect its interior.",
  },
  residential: {
    minVerticalUnits: 10.6,
    minHorizontalUnits: 7.2,
    cameraOffset: [-2.0, 4.6, 14.8],
    target: [0.6, 4.1, 0],
    caption: "Residential · Under Construction",
    ariaLabel:
      "Interactive 3D residential building under construction with balconies, hanging clothes, lights, and crane. Click a floor to inspect its interior.",
  },
};

/**
 * Adds a transparent shadow-receiving ground plane so buildings cast soft
 * shadows directly onto the page background without a visible bounding box.
 */
function addGroundShadowCatcher(scene) {
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 24),
    new THREE.ShadowMaterial({ opacity: 0.45 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = 0;
  ground.receiveShadow = true;
  scene.add(ground);
}

/**
 * Borderless interactive 3D architectural model rendered directly onto the page.
 * Clicking a building smoothly zooms into its furnished interior rooms.
 */
export default function ArchitecturalShowcase3D({ variant = "commercial" }) {
  const config = SCENE_CONFIG[variant] || SCENE_CONFIG.commercial;
  const containerRef = useRef(null);
  const actionsRef = useRef(null);
  const [isDone, setIsDone] = useState(false);
  const [rooms, setRooms] = useState([]);
  const [activeRoomId, setActiveRoomId] = useState(null);
  const [webglUnsupported, setWebglUnsupported] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const markModelReady = registerPendingModel();

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      markModelReady();
      setWebglUnsupported(true);
      return undefined;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 80);
    camera.position.set(...config.cameraOffset);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...config.target);
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;

    function applyExteriorOrbitLimits() {
      controls.minPolarAngle = Math.PI * 0.18;
      controls.maxPolarAngle = Math.PI * 0.49;
      controls.minAzimuthAngle = -Math.PI * 0.48;
      controls.maxAzimuthAngle = Math.PI * 0.48;
    }

    function applyInteriorOrbitLimits() {
      controls.minPolarAngle = Math.PI * 0.3;
      controls.maxPolarAngle = Math.PI * 0.56;
      controls.minAzimuthAngle = -Math.PI * 0.25;
      controls.maxAzimuthAngle = Math.PI * 0.25;
    }

    applyExteriorOrbitLimits();
    controls.update();

    const hemiLight = new THREE.HemisphereLight("#8faad4", "#1d1813", 1.15);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight("#c5d9f5", 2.2);
    keyLight.position.set(-7, 14, 11);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 36;
    keyLight.shadow.camera.left = -6;
    keyLight.shadow.camera.right = 6;
    keyLight.shadow.camera.top = 12;
    keyLight.shadow.camera.bottom = -4;
    scene.add(keyLight);

    const warmRimLight = new THREE.DirectionalLight("#c4a484", 1.45);
    warmRimLight.position.set(9, 7, -8);
    scene.add(warmRimLight);

    addGroundShadowCatcher(scene);

    const commercial =
      variant === "commercial" ? buildCommercialTower() : null;
    const residential =
      variant === "residential" ? buildResidentialBlock() : null;
    const crane = variant === "residential" ? buildTowerCrane() : null;

    if (commercial) {
      commercial.group.position.set(0, 0, 0);
      scene.add(commercial.group);
    }
    if (residential && crane) {
      residential.group.position.set(-0.45, 0, 0);
      scene.add(residential.group);
      crane.group.position.set(1.75, 0, -0.45);
      scene.add(crane.group);
    }

    const building = commercial || residential;
    const buildingRooms = building?.rooms || [];
    setRooms(buildingRooms);

    const exteriorTarget = new THREE.Vector3(...config.target);
    const exteriorCameraPos = new THREE.Vector3(...config.cameraOffset);
    const desiredTarget = exteriorTarget.clone();
    const desiredCameraPos = exteriorCameraPos.clone();

    let activeRoom = null;
    let isTransitioning = false;
    let buildProgress = 0;
    let isBuilding = false;
    let hasTriggered = false;
    let notifiedDone = false;

    function finishBuildImmediate() {
      buildProgress = 1;
      isBuilding = false;
      if (!notifiedDone) {
        notifiedDone = true;
        setIsDone(true);
      }
    }

    function enterRoom(room) {
      if (!room) return;
      finishBuildImmediate();
      activeRoom = room;
      setActiveRoomId(room.id);
      desiredCameraPos.set(...room.cameraPos);
      desiredTarget.set(...room.target);
      isTransitioning = true;
      applyInteriorOrbitLimits();
    }

    function exitRoom() {
      activeRoom = null;
      setActiveRoomId(null);
      desiredCameraPos.copy(exteriorCameraPos);
      desiredTarget.copy(exteriorTarget);
      isTransitioning = true;
      applyExteriorOrbitLimits();
    }

    function syncSize() {
      const width = container.clientWidth || 1;
      const height = container.clientHeight || 1;
      const aspect = width / height;
      renderer.setSize(width, height, false);
      camera.aspect = aspect;

      const distV = config.minVerticalUnits / (2 * FOV_TAN);
      const distH = config.minHorizontalUnits / (2 * FOV_TAN * aspect);
      const distance = Math.max(distV, distH);
      const offsetDir = new THREE.Vector3(...config.cameraOffset)
        .sub(exteriorTarget)
        .normalize();
      exteriorCameraPos
        .copy(exteriorTarget)
        .addScaledVector(offsetDir, distance);

      if (!activeRoom && !isTransitioning) {
        camera.position.copy(exteriorCameraPos);
        controls.target.copy(exteriorTarget);
      }
      camera.updateProjectionMatrix();
      controls.update();
    }

    syncSize();
    const resizeObserver = new ResizeObserver(syncSize);
    resizeObserver.observe(container);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && !hasTriggered) {
            hasTriggered = true;
            isBuilding = true;
          }
        }
      },
      { threshold: 0.1 },
    );
    intersectionObserver.observe(container);

    // Pointer click detection (ignores orbit drags > 6px)
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;

    function onPointerDown(event) {
      downX = event.clientX;
      downY = event.clientY;
    }

    function onPointerUp(event) {
      const dist = Math.hypot(event.clientX - downX, event.clientY - downY);
      if (dist > 6 || !building) return;

      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObject(building.group, true);

      if (hits.length > 0) {
        const hitY = hits[0].point.y;
        const picked =
          buildingRooms.find((r) => hitY >= r.triggerMinY) ||
          buildingRooms[buildingRooms.length - 1];
        if (picked && activeRoom?.id !== picked.id) {
          enterRoom(picked);
        } else if (activeRoom) {
          exitRoom();
        }
      } else if (activeRoom) {
        exitRoom();
      }
    }

    function onKeyDown(event) {
      if (event.key === "Escape" && activeRoom) {
        exitRoom();
      }
    }

    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointerup", onPointerUp);
    window.addEventListener("keydown", onKeyDown);

    actionsRef.current = {
      replay: () => {
        exitRoom();
        buildProgress = 0;
        isBuilding = true;
        notifiedDone = false;
        setIsDone(false);
      },
      selectRoom: (roomId) => {
        const match = buildingRooms.find((r) => r.id === roomId);
        if (match) enterRoom(match);
      },
      exit: exitRoom,
    };

    const clock = new THREE.Clock();
    let frameId = 0;

    function animate() {
      frameId = requestAnimationFrame(animate);
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      if (isBuilding) {
        buildProgress = clamp01(buildProgress + delta * 0.24);
        if (buildProgress >= 1) {
          isBuilding = false;
          if (!notifiedDone) {
            notifiedDone = true;
            setIsDone(true);
          }
        }
      }

      if (commercial) {
        for (const tier of commercial.tiers) {
          applyTierReveal(
            tier,
            stageProgress(buildProgress, tier.start, tier.end),
          );
        }
        const signGlow = stageProgress(buildProgress, 0.8, 1.0);
        commercial.signFaceMat.emissiveIntensity = 0.35 + signGlow * 1.25;
      }

      if (residential && crane) {
        for (const tier of residential.tiers) {
          applyTierReveal(
            tier,
            stageProgress(buildProgress, tier.start, tier.end),
          );
        }

        const craneRise = stageProgress(buildProgress, 0.06, 0.36);
        crane.group.visible = craneRise > 0.001;
        crane.group.scale.y = Math.max(0.02, craneRise);

        crane.jibPivot.rotation.y = Math.sin(elapsed * 0.35) * 0.42;
        crane.trolleyGroup.position.x = -2.25 + Math.sin(elapsed * 0.48) * 0.8;
        const hoistLength = 0.95 + Math.sin(elapsed * 0.8) * 0.2;
        crane.cable.scale.y = hoistLength / 1.5;
        crane.cable.position.y = -hoistLength / 2;
        crane.hookLoad.position.y = -hoistLength;
        crane.hookLoad.rotation.y = Math.sin(elapsed * 0.7) * 0.14;
        crane.beaconMat.emissiveIntensity =
          1.1 + Math.max(0, Math.sin(elapsed * 4.0)) * 2.2;

        for (const item of residential.swayingClothes) {
          item.pivot.rotation.z = Math.sin(elapsed * 2.0 + item.phase) * 0.09;
          item.pivot.rotation.x = Math.cos(elapsed * 1.5 + item.phase) * 0.04;
        }
      }

      // Smoothly fade cutaway glass opacity for the active interior room
      const fadeAlpha = 1 - Math.exp(-7 * delta);
      for (const room of buildingRooms) {
        if (!room.glassMat) continue;
        const targetOpacity =
          activeRoom?.id === room.id ? room.openOpacity : room.baseOpacity;
        room.glassMat.opacity +=
          (targetOpacity - room.glassMat.opacity) * fadeAlpha;
      }

      if (isTransitioning) {
        const lerpAlpha = 1 - Math.exp(-5.5 * delta);
        camera.position.lerp(desiredCameraPos, lerpAlpha);
        controls.target.lerp(desiredTarget, lerpAlpha);
        if (
          camera.position.distanceTo(desiredCameraPos) < 0.025 &&
          controls.target.distanceTo(desiredTarget) < 0.025
        ) {
          camera.position.copy(desiredCameraPos);
          controls.target.copy(desiredTarget);
          isTransitioning = false;
        }
      }

      controls.update();
      renderer.render(scene, camera);
    }

    // Pre-compile shaders & mark this 3D model ready for the preloader gate
    renderer.compile(scene, camera);
    renderer.render(scene, camera);
    markModelReady();

    animate();

    return () => {
      markModelReady();
      cancelAnimationFrame(frameId);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("keydown", onKeyDown);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      controls.dispose();
      disposeSceneGraph(scene);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [config, variant]);

  if (webglUnsupported) {
    return (
      <div className="h-full w-full flex flex-col items-center justify-center text-white/50 p-6 text-center text-xs">
        <p className="text-white font-semibold mb-1">{config.caption}</p>
        <p>3D WebGL preview is unavailable in this browser context.</p>
      </div>
    );
  }

  return (
    <div className="relative h-full w-full flex flex-col select-none">
      {activeRoomId && (
        <div className="absolute top-2 left-2 right-2 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
          <button
            type="button"
            onClick={() => actionsRef.current?.exit()}
            className="pointer-events-auto text-[10px] font-semibold uppercase tracking-[0.18em] text-white/85 hover:text-primary transition-colors bg-black/55 backdrop-blur-md rounded-full px-3 py-1.5 cursor-pointer"
          >
            ← Exterior
          </button>
          <div className="flex gap-1.5 pointer-events-auto">
            {rooms.map((room) => (
              <button
                key={room.id}
                type="button"
                onClick={() => actionsRef.current?.selectRoom(room.id)}
                className={`rounded-full px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                  activeRoomId === room.id
                    ? "bg-primary text-black font-semibold"
                    : "bg-black/50 text-white/65 hover:text-white backdrop-blur-md"
                }`}
              >
                {room.label.split(" · ")[1]}
              </button>
            ))}
          </div>
        </div>
      )}

      <div
        ref={containerRef}
        className="flex-1 w-full min-h-0 cursor-pointer active:cursor-grabbing"
        aria-label={config.ariaLabel}
      />

      <div className="flex items-center justify-center gap-3 pt-2 text-[10px] uppercase tracking-[0.2em] text-white/40">
        <span>
          {activeRoomId
            ? rooms.find((r) => r.id === activeRoomId)?.label
            : `${config.caption} · Click to inspect`}
        </span>
        {isDone && !activeRoomId && (
          <button
            type="button"
            onClick={() => actionsRef.current?.replay()}
            className="text-primary/80 hover:text-primary transition-colors cursor-pointer"
          >
            · Replay
          </button>
        )}
      </div>
    </div>
  );
}
