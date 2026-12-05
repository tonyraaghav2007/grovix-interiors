import { featuredWorks, heroProjects } from "../data/projects.js";
import { warmShowcaseTextures } from "../components/three/proceduralTextures.js";

let registeredModels = 0;
let readyModels = 0;
const readinessListeners = new Set();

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
 * Preloads all project images, warms procedural PBR textures, and waits for
 * document load + all mounted 3D WebGL models to compile before unlocking UI.
 */
export async function preloadAllSiteAssets(onProgress) {
  const images = [...heroProjects, ...featuredWorks].map((p) => p.image);
  const totalSteps = images.length + 3; // images + textures + doc + 3D models
  let completed = 0;

  const tick = () => {
    completed += 1;
    onProgress(Math.min(99, Math.round((completed / totalSteps) * 100)));
  };

  // Generate & cache all 256x256 procedural PBR textures immediately
  warmShowcaseTextures();
  tick();

  const imagePromises = images.map((src) =>
    loadSingleImage(src).then(() => {
      tick();
    }),
  );

  const docPromise = waitForDocumentLoad().then(() => {
    tick();
  });

  // Give React a frame to mount hidden 3D components so they register before awaiting
  const modelsPromise = new Promise((resolve) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        waitForModelsReady().then(() => {
          tick();
          resolve();
        });
      });
    });
  });

  await Promise.all([...imagePromises, docPromise, modelsPromise]);
  onProgress(100);
}
