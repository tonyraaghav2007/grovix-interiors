import * as THREE from "three";

export function clamp01(value) {
  return Math.max(0, Math.min(1, value));
}

export function easeOutCubic(t) {
  const x = clamp01(t);
  return 1 - (1 - x) ** 3;
}

/**
 * Computes eased 0..1 progress within a sub-window [start, end] of overall build progress.
 */
export function stageProgress(progress, start, end) {
  if (end <= start) return progress >= end ? 1 : 0;
  return easeOutCubic((progress - start) / (end - start));
}

/**
 * Applies a vertical construction reveal (scale Y + subtle rise) to a floor or tier.
 */
export function applyTierReveal(tier, localProgress) {
  const { object, targetY, rise = 0.45 } = tier;
  if (localProgress <= 0.001) {
    object.visible = false;
    return;
  }
  object.visible = true;
  object.scale.y = Math.max(0.02, localProgress);
  object.position.y = targetY - (1 - localProgress) * rise;
}

/**
 * Generates a crisp high-DPI canvas texture for the rooftop GROVIX signage.
 */
export function createGrovixSignTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#0e131a";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle architectural border accent
  ctx.strokeStyle = "#c4a484";
  ctx.lineWidth = 5;
  ctx.strokeRect(14, 14, canvas.width - 28, canvas.height - 28);

  // Bold GROVIX wordmark
  ctx.fillStyle = "#f7f3ed";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "700 132px Inter, system-ui, sans-serif";
  ctx.fillText("G R O V I X", canvas.width / 2, canvas.height / 2 - 10);

  // Subtle bronze architectural underline
  ctx.fillStyle = "#c4a484";
  ctx.fillRect(canvas.width / 2 - 190, canvas.height - 54, 380, 4);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/**
 * Disposes all geometries, materials, and textures in a Three.js object subtree.
 */
export function disposeSceneGraph(root) {
  root.traverse((node) => {
    if (node.geometry) node.geometry.dispose();
    if (node.material) {
      const materials = Array.isArray(node.material)
        ? node.material
        : [node.material];
      for (const mat of materials) {
        for (const key of Object.keys(mat)) {
          const val = mat[key];
          if (val && typeof val === "object" && val.isTexture && !val.userData?.cached) {
            val.dispose();
          }
        }
        mat.dispose();
      }
    }
  });
}
