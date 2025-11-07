import * as THREE from 'three';
import { DesignConfig } from '../featurespanel/types';
import { getTexture } from './Textures';

export const createWall = (
    scene: THREE.Scene,
    designConfig: DesignConfig,
    getTexture: (textureType: string) => { map: THREE.Texture | null; normalMap: THREE.Texture | null }
) => {
    // Check if wall texture is 'Blank' and skip creating the wall
    if (designConfig?.wall?.texture === 'Blank') {
        return;
    }

    // Check if attachment layer is enabled
    const attachmentLayer = designConfig?.layers?.attachment;
    if (!attachmentLayer || attachmentLayer === (false as any)) {
        return;
    }

    const length = designConfig?.shape?.dimensions?.length / 1000 || 2;
    const width = designConfig?.shape?.dimensions?.width / 1000 || 1.5;
    const height = designConfig?.shape?.dimensions?.height / 1000 || 0.8;
    const wallThickness = 0.1;
    const eaveWidth = (designConfig?.roof?.eaveWidth || 0) / 1000;

    const wallTexture = getTexture(designConfig?.wall?.texture);
    const wallGeometry = new THREE.BoxGeometry(wallThickness, height, width);

    // Determine if wireframe mode is active
    const isWireframe = designConfig?.layers?.attachment === 'line';

    const wallMaterial = new THREE.MeshStandardMaterial({
        map: isWireframe ? null : wallTexture.map,
        normalMap: isWireframe ? null : wallTexture.normalMap,
        color: new THREE.Color(designConfig?.wall?.color || 0xffffff),
        roughness: 0.6,
        metalness: 0.2,
        wireframe: isWireframe,
    });

    const wall = new THREE.Mesh(wallGeometry, wallMaterial);
    wall.name = 'BackWall'; // ← important: used by the alignment step

    wall.position.set(-length / 2 - wallThickness / 2 - eaveWidth, height / 2, 0);
    scene.add(wall);
};
