import * as THREE from 'three';
import { DesignConfig } from '../featurespanel/types';
import { getTexture } from './Textures';

export const createFloor = (
    scene: THREE.Scene,
    designConfig: DesignConfig,
    getTexture: (textureType: string) => { map: THREE.Texture | null; normalMap: THREE.Texture | null }
) => {

    if (designConfig?.floor?.texture === 'Blank') {
        return;
    }

    const baseLength = designConfig?.shape?.dimensions?.length / 1000 || 2;
    const baseWidth = designConfig?.shape?.dimensions?.width / 1000 || 1.5;
    const eaveWidth = (designConfig?.roof?.eaveWidth || 0) / 1000;
    const wallThickness = 0.1;
    const offset = 0.1;

    // Calculate floor length to reach the wall's outer edge
    const length = baseLength + wallThickness + eaveWidth + offset * 2;
    const width = baseWidth + offset * 5;

    const floorTexture = getTexture(designConfig?.floor?.texture);
    const floorGeometry = new THREE.BoxGeometry(length + 0.09, 0.01, width + 0.09 );
    const floorMaterial = new THREE.MeshStandardMaterial({
        map: floorTexture.map,
        normalMap: floorTexture.normalMap,
        color: new THREE.Color(designConfig?.floor?.color || 0xffffff),
        roughness: 0.7,
        metalness: 0.1,
        transparent: true,
        opacity: 1,
    });
    const floor = new THREE.Mesh(floorGeometry, floorMaterial);

    // Position floor to align with wall's outer edge
    floor.position.set((wallThickness +0.09  - eaveWidth) / 2, 0,0 );
    scene.add(floor);
};
