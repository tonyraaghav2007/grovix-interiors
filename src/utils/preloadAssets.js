import { featuredWorks, heroProjects } from "../data/projects.js";

let registeredModels = 0;
let readyModels = 0;
const readinessListeners = new Set();

let practicePreloadPromise = null;
let loadedPracticeComponent = null;

function notifyReadiness() {
  for (const listener of readinessListeners) {
    listener({ ready: readyModels, total: registeredModels });
  }
}

/**
 * Registers a 3D scene instance that must finish compiling before the
 * preloader dismisses. Returns an idempotent markReady callback.
 */
export function registerPendingModel() {
  registeredModels += 1;
  let completed = false;
  notifyReadiness();

  return () => {
    if (completed) return;
    completed = true;
    readyModels += 1;
    notifyReadiness();
  };
}

/**
 * Dynamically preloads the Practice (/about) 3D showcase chunk and warms all
 * procedural PBR textures in the background once the home page is ready.
 */
export function preloadPracticeShowcase() {
  if (!practicePreloadPromise) {
    practicePreloadPromise = Promise.all([
      import("../components/InteriorShowcaseGrid.jsx"),
      import("../components/three/proceduralTextures.js"),
    ]).then(([gridMod, texMod]) => {
      texMod.warmShowcaseTextures();
      loadedPracticeComponent = gridMod.default;
      return gridMod.default;
    });
  }
  return practicePreloadPromise;
}

export function getLoadedPracticeShowcase() {
  return loadedPracticeComponent;
}

function waitForModelsReady(timeoutMs = 8000) {
  return new Promise((resolve) => {
    let resolved = false;
    const finish = () => {
      if (resolved) return;
      resolved = true;
      clearTimeout(timer);
      readinessListeners.delete(check);
      resolve();
    };

    const timer = setTimeout(finish, timeoutMs);

    function check() {
      if (registeredModels > 0 && readyModels >= registeredModels) {
        finish();
      }
    }

    if (registeredModels === 0 || readyModels >= registeredModels) {
      requestAnimationFrame(() => {
        if (registeredModels === 0 || readyModels >= registeredModels) {
          finish();
        }
      });
    }

    readinessListeners.add(check);
  });
}

function loadSingleImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      if (typeof img.decode === "function") {
        img.decode().catch(() => {}).finally(resolve);
      } else {
        resolve();
      }
    };
    img.onerror = resolve;
    img.src = src;
  });
}

function waitForDocumentLoad(timeoutMs = 5000) {
  if (document.readyState === "complete") return Promise.resolve();
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      window.removeEventListener("load", onLoad);
      resolve();
    }, timeoutMs);
    function onLoad() {
      clearTimeout(timer);
      window.removeEventListener("load", onLoad);
      resolve();
    }
    window.addEventListener("load", onLoad);
  });
}

/**
 * Preloads project images, document readiness, and the active page's 3D
 * WebGL models (only the 2 Home models initially on /; Practice 3D loads right
 * after Home opens).
 */
export async function preloadAllSiteAssets(onProgress) {
  const images = [...heroProjects, ...featuredWorks].map((p) => p.image);
  const totalSteps = images.length + 2; // images + doc + mounted 3D models
  let completed = 0;

  const tick = () => {
    completed += 1;
    onProgress(Math.min(99, Math.round((completed / totalSteps) * 100)));
  };

  // If user landed directly on /about, preload the Practice 3D chunk before dismissing Preloader
  const initialPracticeLoad =
    typeof window !== "undefined" && window.location.pathname === "/about"
      ? preloadPracticeShowcase()
      : Promise.resolve();

  const imagePromises = images.map((src) =>
    loadSingleImage(src).then(() => {
      tick();
    }),
  );

  const docPromise = waitForDocumentLoad().then(() => {
    tick();
  });

  const modelsPromise = initialPracticeLoad.then(
    () =>
      new Promise((resolve) => {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            waitForModelsReady().then(() => {
              tick();
              resolve();
            });
          });
        });
      }),
  );

  await Promise.all([...imagePromises, docPromise, modelsPromise]);
  onProgress(100);
}
