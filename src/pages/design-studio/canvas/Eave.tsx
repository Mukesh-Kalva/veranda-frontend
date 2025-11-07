import * as THREE from 'three';
import { DesignConfig } from '../featurespanel/types';

export const createEave = (
    scene: THREE.Scene,
    designConfig: DesignConfig,
    getTexture: (textureType: string, objectSize?: { length?: number; width?: number }) => { map: THREE.Texture | null; normalMap: THREE.Texture | null }
) => {
    // ✅ Eave permanently disabled
    return;
};
