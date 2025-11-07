import * as THREE from 'three';

// Conversion factor: mm to meters
export const MM_TO_M = 0.001;

// Roof thickness mapping based on material
export const ROOF_THICKNESS = {
    'Ribbed Insulated Roofing 50MM': 78,
    'Ribbed Insulated Roofing 75MM': 103,
    'Ribbed Insulated Roofing 100MM': 128,
    'Ribbed Insulated Roofing 125MM': 153,
    'Ribbed Insulated Roofing 150MM': 178,
    'Corrugated Insulated Roofing 50MM': 66,
    'Corrugated Insulated Roofing 75MM': 91,
    'Corrugated Insulated Roofing 100MM': 116,
    'Corrugated Insulated Roofing 125MM': 141,
    'Corrugated Insulated Roofing 150MM': 166,
    'V-Line 0.42': 60,
    'V-Line 0.48': 60,
    'Corrugated Colorbond 0.42': 16,
    'Corrugated Colorbond 0.48': 16,
    'Trimdek 0.42': 29,
    'Trimdek 0.48': 29,
    'Corrugated Polycarbonate': 16,
    'Trimdek Polycarbonate': 29,
};

// Color name to hex code mapping
export const COLOR_MAP = {
    'Bright White / Thredbo White': '#ffffff',
    'Off White / Surf Mist': '#e3e3d8',
    'Smooth Cream / Classic Cream': '#e8ddbc',
    'Merino / Paperbark': '#c9c0a7',
    'Birch / Dune': '#b0ada3',
    'Gull Grey / Shale Grey': '#4a4945',
    'Armour Grey / Windspray': '#989d8b',
    'Jasmin / Jasper': '#6a6255',
    'Wallaroo / Wallaby': '#7d7d78',
    'Basal / Basalt': '#6dd670',
    'Slate Grey / Woodland Grey': '#4d4e48',
    'Monolith / Monument': '#333334',
    'Ebony / Night Sky': '#030000',
    'Iron Grey / Ironstone': '#3e44b',
    'Mountain Blue / Deep Ocean': '#394052',
    'Caulfield Green / Cottage Green': '#364c3e',
    'Mist Green / Pale Eucalypt': '#7d856d',
    'Heritage Red / Manor Red': '#582115',
    'UNDECIDED': '#D9D9D9',
};

export const loadTexture = (path: string): Promise<THREE.Texture> => {
    return new Promise((resolve) => {
        new THREE.TextureLoader().load(
            path,
            (texture) => {
                texture.wrapS = THREE.RepeatWrapping;
                texture.wrapT = THREE.RepeatWrapping;
                texture.minFilter = THREE.LinearMipmapLinearFilter;
                texture.magFilter = THREE.LinearFilter;
                texture.anisotropy = 4;
                texture.needsUpdate = true;
                resolve(texture);
            },
            undefined,
            (error) => {
                console.warn(`Texture not found: ${path}. Using fallback.`);
                // Create a simple fallback texture instead of rejecting
                const canvas = document.createElement('canvas');
                canvas.width = 512;
                canvas.height = 512;
                const ctx = canvas.getContext('2d');
                if (ctx) {
                    ctx.fillStyle = '#cccccc';
                    ctx.fillRect(0, 0, 512, 512);
                }
                const fallbackTexture = new THREE.CanvasTexture(canvas);
                fallbackTexture.wrapS = THREE.RepeatWrapping;
                fallbackTexture.wrapT = THREE.RepeatWrapping;
                fallbackTexture.minFilter = THREE.LinearMipmapLinearFilter;
                fallbackTexture.magFilter = THREE.LinearFilter;
                fallbackTexture.anisotropy = 4;
                fallbackTexture.needsUpdate = true;
                resolve(fallbackTexture);
            }
        );
    });
};

export const getTextureType = (roofsheetType: string): string => {
    switch (roofsheetType) {
        case 'Ribbed Insulated Roofing 50MM':
        case 'Ribbed Insulated Roofing 75MM':
        case 'Ribbed Insulated Roofing 100MM':
        case 'Ribbed Insulated Roofing 125MM':
        case 'Ribbed Insulated Roofing 150MM':
            return 'Ribbed'; // Matches Ribbed.png
        case 'Corrugated Insulated Roofing 50MM':
        case 'Corrugated Insulated Roofing 75MM':
        case 'Corrugated Insulated Roofing 100MM':
        case 'Corrugated Insulated Roofing 125MM':
        case 'Corrugated Insulated Roofing 150MM':
            return 'corrugated'; // Matches corrugated.png (lowercase)
        case 'V-Line 0.42':
        case 'V-Line 0.48':
            return 'VLine'; // Matches VLine.png
        case 'Trimdek 0.42':
        case 'Trimdek 0.48':
            return 'trimdek'; // Matches trimdek.png (lowercase)
        case 'Corrugated Colorbond 0.42':
        case 'Corrugated Colorbond 0.48':
            return 'corrugated'; // Matches corrugated.png (lowercase)
        case 'Corrugated Polycarbonate':
        case 'Trimdek Polycarbonate':
            return 'trimdek'; // Matches trimdek.png (lowercase)
        default:
            return 'trimdek'; // Matches trimdek.png (lowercase)
    }
};

export const isPolycarbonate = (roofsheetType: string): boolean => {
    return roofsheetType === 'Corrugated Polycarbonate' || roofsheetType === 'Trimdek Polycarbonate';
}; 