import * as THREE from 'three';
// Conversion factor: mm to meters
const MM_TO_M = 0.001;

// Texture repeat sizes in meters
const REPEAT_SIZES = {
    Concrete: 240 * MM_TO_M,
    Timber: 685.8 * MM_TO_M,
    FloorWood: 400 * MM_TO_M,
    Paving: 160 * MM_TO_M,
    Sandstone: 380 * MM_TO_M,
    Stone: 480 * MM_TO_M,
    Rendered: 180 * MM_TO_M,
    RedBrick: { length: 200 * MM_TO_M, width: 150 * MM_TO_M },
    RoofSheet: 375 * MM_TO_M,
    RoofTile: { length: 762 * MM_TO_M, width: 541.73 * MM_TO_M },
    Blank: 1000 * MM_TO_M,
    RibbedInsulated: 375 * MM_TO_M,
    CorrugatedInsulated: 375 * MM_TO_M,
    VLine: 375 * MM_TO_M,
    Trimdek: 375 * MM_TO_M,
};

// Texture base URL - load from frontend public folder
const TEXTURE_BASE_URL = '/textures';

const TEXTURE_PATHS = {
    Concrete: `${TEXTURE_BASE_URL}/Concrete.jpg`,
    Timber: `${TEXTURE_BASE_URL}/wood.png`,
    FloorWood: `${TEXTURE_BASE_URL}/FloorWood.png`,
    Paving: `${TEXTURE_BASE_URL}/Paving.png`,
    Sandstone: `${TEXTURE_BASE_URL}/sandstone.jpg`,
    Stone: `${TEXTURE_BASE_URL}/sandstone.jpg`,
    Rendered: `${TEXTURE_BASE_URL}/renderedbump.png`,
    RedBrick: `${TEXTURE_BASE_URL}/redbrick.jpg`,
    RoofSheet: `${TEXTURE_BASE_URL}/roofsheet.jpg`,
    RoofTile: `${TEXTURE_BASE_URL}/rooftile.png`,
    RibbedInsulated: `${TEXTURE_BASE_URL}/Ribbed.png`,
    CorrugatedInsulated: `${TEXTURE_BASE_URL}/corrugated.png`,
    VLine: `${TEXTURE_BASE_URL}/VLine.png`,
    Trimdek: `${TEXTURE_BASE_URL}/trimdek.png`,
};

export const createImageTexture = (textureType: string, objectSize: { length?: number; width?: number } = { length: 1, width: 1 }) => {
    const textureLoader = new THREE.TextureLoader();
    
    const texturePath = TEXTURE_PATHS[textureType as keyof typeof TEXTURE_PATHS];
    if (!texturePath) {
        console.warn(`Texture type ${textureType} not found, using procedural texture`);
        return createProceduralTextureForType(textureType);
    }
    
    // Create procedural fallback texture based on type
    const fallbackTextures = createProceduralTextureForType(textureType);
    
    // Try to load actual texture, but use fallback if it fails
    let useLoadedTexture = true;
    let loadedTexture: THREE.Texture | null = null;
    let loadedNormalTexture: THREE.Texture | null = null;
    
    try {
        loadedTexture = textureLoader.load(
            texturePath,
            undefined,
            undefined,
            (error) => {
                console.warn(`Texture file not found: ${texturePath}. Using procedural fallback.`);
                useLoadedTexture = false;
            }
        );
        
        const normalPath = texturePath.replace('.jpg', '_normal.jpg').replace('.png', '_normal.png');
        loadedNormalTexture = textureLoader.load(
            normalPath,
            undefined,
            undefined,
            (error) => {
                // Normal maps are optional, just use the fallback silently
            }
        );
    } catch (error) {
        console.warn(`Failed to load texture for ${textureType}, using procedural fallback:`, error);
        useLoadedTexture = false;
    }

    // Use loaded texture if available, otherwise use procedural fallback
    const texture = loadedTexture || fallbackTextures.map;
    const normalTexture = loadedNormalTexture || fallbackTextures.normalMap;

    let repeatX = 1, repeatY = 1;
    const scaleFactor = 2;
    if (textureType === 'RedBrick' || textureType === 'RoofTile' || textureType === 'RibbedInsulated' || textureType === 'CorrugatedInsulated' || textureType === 'VLine' || textureType === 'Trimdek') {
        const repeatSize = REPEAT_SIZES[textureType as keyof typeof REPEAT_SIZES];
        repeatX = objectSize.length ? (objectSize.length / (repeatSize as any).length) / scaleFactor : 1;
        repeatY = objectSize.width ? (objectSize.width / (repeatSize as any).width) / scaleFactor : 1;
    } else {
        const repeatSize = REPEAT_SIZES[textureType as keyof typeof REPEAT_SIZES];
        repeatX = objectSize.length ? (objectSize.length / (repeatSize as number)) / scaleFactor : 1;
        repeatY = objectSize.width ? (objectSize.width / (repeatSize as number)) / scaleFactor : 1;
    }

    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(repeatX, repeatY);
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.anisotropy = 4;
    texture.needsUpdate = true;

    normalTexture.wrapS = normalTexture.wrapT = THREE.RepeatWrapping;
    normalTexture.repeat.set(repeatX, repeatY);
    normalTexture.minFilter = THREE.LinearMipmapLinearFilter;
    normalTexture.magFilter = THREE.LinearFilter;
    normalTexture.anisotropy = 4;
    normalTexture.needsUpdate = true;

    return { map: texture, normalMap: normalTexture };
};

// Helper function to create procedural textures based on material type
const createProceduralTextureForType = (textureType: string) => {
    switch (textureType) {
        case 'RibbedInsulated':
        case 'CorrugatedInsulated':
        case 'VLine':
        case 'Trimdek':
        case 'RoofSheet':
            return createMetalTexture();
        case 'RedBrick':
            return createBlocksTexture();
        case 'Concrete':
        case 'Paving':
        case 'Stone':
        case 'Sandstone':
            return createBlocksTexture();
        case 'RoofTile':
            return createRedTilesTexture();
        case 'Timber':
        case 'FloorWood':
            return createSteelTexture(); // Reuse for wood-like pattern
        default:
            return createBlankTexture();
    }
};

export const createBlankTexture = () => {
    const width = 1;
    const height = 1;
    const data = new Uint8Array(width * height * 4);
    for (let i = 0; i < width * height * 4; i += 4) {
        data[i] = 0;
        data[i + 1] = 0;
        data[i + 2] = 0;
        data[i + 3] = 0;
    }

    const texture = new THREE.DataTexture(data, width, height, THREE.RGBAFormat);
    const normalTexture = new THREE.DataTexture(data, width, height, THREE.RGBAFormat);
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    normalTexture.wrapS = normalTexture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(1, 1);
    normalTexture.repeat.set(1, 1);
    texture.needsUpdate = normalTexture.needsUpdate = true;
    return { map: texture, normalMap: normalTexture };
};

export const createBlocksTexture = () => {
    const width = 2048;
    const height = 2048;
    const data = new Uint8Array(width * height * 4);
    const normalData = new Uint8Array(width * height * 4);

    for (let i = 0; i < width; i++) {
        for (let j = 0; j < height; j++) {
            const index = (i + j * width) * 4;

            const blockX = (i % 120) < 10 ? 0.8 : 1.0;
            const blockY = (j % 80) < 10 ? 0.8 : 1.0;
            const wear = Math.random() < 0.06 ? 0.9 : 1.0;
            const baseColor = Math.min(blockX, blockY) * wear;

            data[index] = Math.floor(145 * baseColor);
            data[index + 1] = Math.floor(135 * baseColor);
            data[index + 2] = Math.floor(125 * baseColor);
            data[index + 3] = 255;

            const normalX = (i % 120) < 10 ? 0.4 : 0.5;
            const normalY = (j % 80) < 10 ? 0.4 : 0.5;
            normalData[index] = Math.floor(normalX * 255);
            normalData[index + 1] = Math.floor(normalY * 255);
            normalData[index + 2] = 255;
            normalData[index + 3] = 255;
        }
    }

    const texture = new THREE.DataTexture(data, width, height, THREE.RGBAFormat);
    const normalTexture = new THREE.DataTexture(normalData, width, height, THREE.RGBAFormat);
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    normalTexture.wrapS = normalTexture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(4, 4);
    normalTexture.repeat.set(4, 4);
    texture.needsUpdate = normalTexture.needsUpdate = true;
    return { map: texture, normalMap: normalTexture };
};

export const createSteelTexture = () => {
    const width = 1024;
    const height = 1024;
    const data = new Uint8Array(width * height * 4);
    const normalData = new Uint8Array(width * height * 4);

    for (let i = 0; i < width; i++) {
        for (let j = 0; j < height; j++) {
            const index = (i + j * width) * 4;

            const noise = Math.random() * 0.05 + 0.95;
            const baseColor = noise;

            data[index] = Math.floor(180 * baseColor);
            data[index + 1] = Math.floor(180 * baseColor);
            data[index + 2] = Math.floor(190 * baseColor);
            data[index + 3] = 255;

            const normalX = 0.5;
            const normalY = 0.5;
            normalData[index] = Math.floor(normalX * 255);
            normalData[index + 1] = Math.floor(normalY * 255);
            normalData[index + 2] = 255;
            normalData[index + 3] = 255;
        }
    }

    const texture = new THREE.DataTexture(data, width, height, THREE.RGBAFormat);
    const normalTexture = new THREE.DataTexture(normalData, width, height, THREE.RGBAFormat);
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    normalTexture.wrapS = normalTexture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(6, 6);
    normalTexture.repeat.set(6, 6);
    texture.needsUpdate = normalTexture.needsUpdate = true;
    return { map: texture, normalMap: normalTexture };
};

export const createMetalTexture = () => {
    const width = 512;
    const height = 512;
    const data = new Uint8Array(width * height * 4);
    const normalData = new Uint8Array(width * height * 4);
    for (let i = 0; i < width; i++) {
        for (let j = 0; j < height; j++) {
            const index = (i + j * width) * 4;
            const rib = Math.sin(j * 0.15) * 0.4 + 0.6;
            data[index] = Math.floor(140 * rib);
            data[index + 1] = Math.floor(140 * rib);
            data[index + 2] = Math.floor(150 * rib);
            data[index + 3] = 255;

            const normalX = 0.5;
            const normalY = Math.cos(j * 0.15) * 0.4 + 0.5;
            normalData[index] = Math.floor(normalX * 255);
            normalData[index + 1] = Math.floor(normalY * 255);
            normalData[index + 2] = 255;
            normalData[index + 3] = 255;
        }
    }
    const texture = new THREE.DataTexture(data, width, height, THREE.RGBAFormat);
    const normalTexture = new THREE.DataTexture(normalData, width, height, THREE.RGBAFormat);
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    normalTexture.wrapS = normalTexture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(6, 1);
    normalTexture.repeat.set(6, 1);
    texture.needsUpdate = normalTexture.needsUpdate = true;
    return { map: texture, normalMap: normalTexture };
};

export const createRedTilesTexture = () => {
    const width = 1024;
    const height = 1024;
    const data = new Uint8Array(width * height * 4);
    const normalData = new Uint8Array(width * height * 4);

    for (let i = 0; i < width; i++) {
        for (let j = 0; j < height; j++) {
            const index = (i + j * width) * 4;

            const tileX = (i % 105) < 5 ? 0.7 : 1.0;
            const tileY = (j % 55) < 5 ? 0.7 : 1.0;
            const wear = Math.random() < 0.05 ? 0.9 : 1.0;
            const baseColor = Math.min(tileX, tileY) * wear;

            data[index] = Math.floor(200 * baseColor);
            data[index + 1] = Math.floor(50 * baseColor);
            data[index + 2] = Math.floor(50 * baseColor);
            data[index + 3] = 255;

            const normalX = (i % 105) < 5 ? 0.4 : 0.5;
            const normalY = (j % 55) < 5 ? 0.4 : 0.5;
            normalData[index] = Math.floor(normalX * 255);
            normalData[index + 1] = Math.floor(normalY * 255);
            normalData[index + 2] = 255;
            normalData[index + 3] = 255;
        }
    }

    const texture = new THREE.DataTexture(data, width, height, THREE.RGBAFormat);
    const normalTexture = new THREE.DataTexture(normalData, width, height, THREE.RGBAFormat);
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    normalTexture.wrapS = normalTexture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(4, 4);
    normalTexture.repeat.set(4, 4);
    texture.needsUpdate = normalTexture.needsUpdate = true;
    return { map: texture, normalMap: normalTexture };
};

export const getTexture = (textureType: string, objectSize: { length?: number; width?: number } = { length: 1, width: 1 }) => {
    switch (textureType) {
        case 'Timber':
        case 'FloorWood':
        case 'Concrete':
        case 'Paving':
        case 'Sandstone':
        case 'Stone':
        case 'Rendered':
        case 'RedBrick':
        case 'RoofSheet':
        case 'RoofTile':
        case 'RibbedInsulated':
        case 'CorrugatedInsulated':
        case 'VLine':
        case 'Trimdek':
            return createImageTexture(textureType, objectSize);
        case 'Blank':
            return createBlankTexture();
        case 'Blocks':
            return createBlocksTexture();
        case 'Steel':
            return createSteelTexture();
        case 'Metal':
            return createMetalTexture();
        case 'RedTiles':
            return createRedTilesTexture();
        default:
            return { map: null, normalMap: null };
    }
};
