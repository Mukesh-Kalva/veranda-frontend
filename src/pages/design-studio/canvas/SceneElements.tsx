// SceneElements.tsx
import * as THREE from 'three';
import { DesignConfig } from '../featurespanel/types';
import { getTexture } from './Textures';
import { createFloor } from './Floor';
import { createWall } from './Wall';
import { createRoof } from './Roof';
import { createFall } from './Fall';
import { createBeamsAndPosts } from './BeamsAndPosts';
import { createGuttersAndDownpipes } from './GuttersAndDownpipes';
// import { createEave } from './Eave';
import { createCutoutAdditions } from './CutoutAdditions';
import { createFootings } from './Footings';
import { ROOF_THICKNESS } from './RoofUtils';
import { alignRoofBackToWall, raiseAndExtendWallToRoofBy } from './Aligners'; // ← added

// Conversion factor: mm to meters
const MM_TO_M = 0.001;

export const createSceneElements = async (
  scene: THREE.Scene,
  designConfig: DesignConfig,
  getTexture: (
    textureType: string,
    objectSize?: { length?: number; width?: number }
  ) => { map: THREE.Texture | null; normalMap: THREE.Texture | null }
) => {
  createFloor(scene, designConfig, getTexture);
  createWall(scene, designConfig, getTexture);

  // Create the roof (handles both gable and hip roofs)
  const roofGroup = await createRoof(scene, designConfig); // ← changed: capture roof group

  // Now make the scene match your desired look:
  // 1) push the roof back onto the wall
  // 2) make the wall higher by 500mm (0.5m) and lift slightly
  const wall = scene.getObjectByName('BackWall');
  if (roofGroup && wall) {
    alignRoofBackToWall(scene, roofGroup, wall);
    raiseAndExtendWallToRoofBy(scene, wall, 500 /* mm */, 0.02 /* 20mm lift */);
  }

  // Calculate actual roof thickness for structural element positioning
  const roofsheetType = designConfig.roofing?.roofsheetType;
  const actualRoofThickness = roofsheetType
    ? (ROOF_THICKNESS[roofsheetType as keyof typeof ROOF_THICKNESS] * MM_TO_M || 0.05)
    : 0.05;

  // createCutoutAdditions(scene, designConfig, getTexture);
  createFall(scene, designConfig, getTexture);
  createBeamsAndPosts(scene, designConfig, getTexture, actualRoofThickness);
  createGuttersAndDownpipes(scene, designConfig);
  // createEave(scene, designConfig, getTexture); // ← keep removed
  createFootings(scene, designConfig);
};
