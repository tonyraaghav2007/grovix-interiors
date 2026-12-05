import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { INTERIOR_SHOWCASE_SPECS } from "./three/buildShowcaseBoxes.js";
import { disposeSceneGraph } from "./three/sceneHelpers.js";
import useVerticalScreen from "../hooks/useVerticalScreen.js";
import { registerPendingModel } from "../utils/preloadAssets.js";

/**
 * Renders 6 rotating 3D cutaway interior boxes inside one shared transparent
 * WebGL canvas using scissor viewports aligned to responsive grid slots.
 */
export default function InteriorShowcaseGrid() {
  const isVertical = useVerticalScreen();
  const wrapperRef = useRef(null);
  const slotRefs = useRef([]);
  const interactionRef = useRef(
    INTERIOR_SHOWCASE_SPECS.map(() => ({
      dragging: false,
      hovered: false,
      lastX: 0,
      lastY: 0,
      dragYaw: 0,
      dragPitch: 0,
    })),
  );
  const [webglUnsupported, setWebglUnsupported] = useState(false);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return undefined;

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
    renderer.toneMappingExposure = 1.08;
    renderer.domElement.style.position = "absolute";
    renderer.domElement.style.inset = "0";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.pointerEvents = "none";
    wrapper.appendChild(renderer.domElement);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envScene = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(envScene, 0.04);
    envScene.dispose();
    pmremGenerator.dispose();

    const boxes = INTERIOR_SHOWCASE_SPECS.map((spec) => {
      const built = spec.build();
      built.scene.environment = envTarget.texture;
      built.scene.environmentIntensity = 0.55;
      return { spec, ...built };
    });

    function syncRendererSize() {
      const width = wrapper.clientWidth || 1;
      const height = wrapper.clientHeight || 1;
      const baseDpr = Math.min(window.devicePixelRatio || 1, 2);
      const maxDim = Math.max(width, height);
      const safeDpr = maxDim * baseDpr > 3200 ? 3200 / maxDim : baseDpr;
      renderer.setPixelRatio(Math.max(1, safeDpr));
      renderer.setSize(width, height, false);
    }

    syncRendererSize();
    const resizeObserver = new ResizeObserver(syncRendererSize);
    resizeObserver.observe(wrapper);

    const clock = new THREE.Clock();
    let frameId = 0;

    function animate() {
      frameId = requestAnimationFrame(animate);
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      const wrapperW = wrapper.clientWidth || 1;
      const wrapperH = wrapper.clientHeight || 1;
      const wrapperRect = wrapper.getBoundingClientRect();
      const scaleX = wrapperRect.width / wrapperW || 1;
      const scaleY = wrapperRect.height / wrapperH || 1;

      renderer.setScissorTest(false);
      renderer.clear();
      renderer.setScissorTest(true);

      for (let i = 0; i < boxes.length; i += 1) {
        const slotEl = slotRefs.current[i];
        if (!slotEl) continue;

        const rect = slotEl.getBoundingClientRect();
        const left = (rect.left - wrapperRect.left) / scaleX;
        const top = (rect.top - wrapperRect.top) / scaleY;
        const width = rect.width / scaleX;
        const height = rect.height / scaleY;

        if (width < 2 || height < 2) continue;
        const bottom = wrapperH - (top + height);
        if (bottom + height <= 0 || bottom >= wrapperH) continue;

        const item = boxes[i];
        const state = interactionRef.current[i];

        // Smoothly return manual drag offset toward zero when released
        if (!state.dragging) {
          const decay = Math.exp(-3.5 * delta);
          state.dragYaw *= decay;
          state.dragPitch *= decay;
        }

        // Continuous back-and-forth rotation revealing all interior angles
        const swingSpeed = state.hovered && !state.dragging ? 0.35 : 0.72;
        const autoYaw = Math.sin(elapsed * swingSpeed + item.spec.phase) * 0.56;
        item.pivot.rotation.y = autoYaw + state.dragYaw;
        item.pivot.rotation.x = 0.08 + state.dragPitch;

        renderer.setViewport(
          Math.round(left),
          Math.round(bottom),
          Math.round(width),
          Math.round(height),
        );
        renderer.setScissor(
          Math.round(left),
          Math.round(bottom),
          Math.round(width),
          Math.round(height),
        );

        item.camera.aspect = width / height;
        item.camera.position.z = item.camera.aspect < 1.1 ? 4.95 : 4.4;
        item.camera.updateProjectionMatrix();

        renderer.render(item.scene, item.camera);
      }
    }

    for (const item of boxes) {
      renderer.compile(item.scene, item.camera);
    }

    animate();
    markModelReady();

    return () => {
      markModelReady();
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      for (const item of boxes) {
        disposeSceneGraph(item.scene);
      }
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === wrapper) {
        wrapper.removeChild(renderer.domElement);
      }
    };
  }, []);

  function onSlotPointerDown(index, event) {
    const state = interactionRef.current[index];
    state.dragging = true;
    state.lastX = event.clientX;
    state.lastY = event.clientY;
    event.currentTarget.setPointerCapture?.(event.pointerId);
  }

  function onSlotPointerMove(index, event) {
    const state = interactionRef.current[index];
    if (!state.dragging) return;
    const dx = event.clientX - state.lastX;
    const dy = event.clientY - state.lastY;
    state.lastX = event.clientX;
    state.lastY = event.clientY;
    state.dragYaw = Math.max(-1.1, Math.min(1.1, state.dragYaw + dx * 0.01));
    state.dragPitch = Math.max(-0.3, Math.min(0.4, state.dragPitch + dy * 0.008));
  }

  function endSlotDrag(index) {
    interactionRef.current[index].dragging = false;
  }

  if (webglUnsupported) {
    return (
      <div className="glass rounded-2xl p-[2rem] text-center text-white/60 text-sm">
        3D interior previews require WebGL in this browser.
      </div>
    );
  }

  return (
    <div ref={wrapperRef} className="relative w-full">
      <div
        className={`relative z-10 grid gap-[1.5rem] md:gap-[2rem] ${
          isVertical ? "grid-cols-1" : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
        }`}
      >
        {INTERIOR_SHOWCASE_SPECS.map((spec, index) => (
          <div
            key={spec.id}
            className="flex flex-col items-center text-center group"
          >
            <div
              ref={(el) => {
                slotRefs.current[index] = el;
              }}
              onPointerDown={(e) => onSlotPointerDown(index, e)}
              onPointerMove={(e) => onSlotPointerMove(index, e)}
              onPointerUp={() => endSlotDrag(index)}
              onPointerCancel={() => endSlotDrag(index)}
              onPointerEnter={() => {
                interactionRef.current[index].hovered = true;
              }}
              onPointerLeave={() => {
                interactionRef.current[index].hovered = false;
                endSlotDrag(index);
              }}
              className="h-[16.5rem] md:h-[18.5rem] w-full cursor-grab active:cursor-grabbing touch-pan-y"
              aria-label={`Interactive rotating 3D ${spec.title} interior box`}
            />
            <div className="mt-[0.25rem] space-y-[0.25rem] px-[0.5rem]">
              <p className="text-[0.6875rem] font-mono tracking-[0.22em] text-primary uppercase">
                {spec.number}
              </p>
              <h3 className="text-[1.0625rem] font-semibold tracking-tight text-white">
                {spec.title}
              </h3>
              <p className="text-[0.8125rem] text-white/50 leading-relaxed max-w-[18rem]">
                {spec.subtitle}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
