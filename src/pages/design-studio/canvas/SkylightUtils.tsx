import * as THREE from 'three';

// Skylight width mapping in mm
export const SKYLIGHT_WIDTHS = {
    'Ribbed Insulated Roofing 50MM': 153,
    'Ribbed Insulated Roofing 75MM': 153,
    'Ribbed Insulated Roofing 100MM': 153,
    'Ribbed Insulated Roofing 125MM': 153,
    'Ribbed Insulated Roofing 150MM': 153,
    'Corrugated Insulated Roofing 50MM': 153,
    'Corrugated Insulated Roofing 75MM': 153,
    'Corrugated Insulated Roofing 100MM': 153,
    'Corrugated Insulated Roofing 125MM': 153,
    'Corrugated Insulated Roofing 150MM': 153,
    'V-Line 0.42': 100, // Using the smaller width option (100mm vs 300mm)
    'V-Line 0.48': 100, // Using the smaller width option (100mm vs 300mm)
    'Corrugated Colorbond 0.42': 762,
    'Corrugated Colorbond 0.48': 762,
    'Trimdek 0.42': 762,
    'Trimdek 0.48': 762,
    // Polycarbonate options have no skylight according to the table
    'Corrugated Polycarbonate': 0, // No skylight option
    'Trimdek Polycarbonate': 0, // No skylight option
};

// Conversion factor: mm to meters
const MM_TO_M = 0.001;

export interface SkylightConfig {
    width: number;
    position: number; // Position within the panel (0-1)
    panelIndex: number;
}

export const getSkylightWidth = (roofsheetType: string): number => {
    const width = SKYLIGHT_WIDTHS[roofsheetType as keyof typeof SKYLIGHT_WIDTHS];
    // Return 0 if no skylight option is available, otherwise return the width or default to 153
    return width !== undefined ? width : 153;
};

export const createSkylightMaterial = (baseMaterial: THREE.MeshStandardMaterial): THREE.MeshStandardMaterial => {
    // Create a transparent material for skylights that keeps the original texture
    const skylightColor = new THREE.Color(0.85, 0.9, 0.95); // Slight blue-white tint like polycarbonate
    
    const skylightMaterial = new THREE.MeshStandardMaterial({
        map: baseMaterial.map, // Keep the original texture
        normalMap: baseMaterial.normalMap, // Keep the original normal map
        color: skylightColor,
        roughness: baseMaterial.roughness, // Keep original roughness
        metalness: baseMaterial.metalness, // Keep original metalness
        transparent: true,
        opacity: 0.3, // 70% transparent (30% opacity) like polycarbonate
        side: THREE.DoubleSide, // Render both sides
        blending: THREE.NormalBlending,
        depthWrite: true, // Enable depth writing for proper rendering
        alphaTest: 0.01, // Very low alpha test threshold
        wireframe: false,
        // Add subtle emissive for polycarbonate glow effect
        emissive: new THREE.Color(0.1, 0.15, 0.2),
        emissiveIntensity: 0.1
    });
    
    skylightMaterial.needsUpdate = true;
    
    return skylightMaterial;
};

export const createSkylightGeometry = (
    panelLength: number,
    skylightWidth: number,
    roofThickness: number,
    position: number = 0.5 // Center by default
): THREE.BoxGeometry => {
    const skylightWidthM = skylightWidth * MM_TO_M;
    const geometry = new THREE.BoxGeometry(panelLength, roofThickness, skylightWidthM, 10, 10, 10);
    geometry.computeVertexNormals();
    return geometry;
};

export const shouldSplitPanel = (panelWidth: number, skylightWidth: number): boolean => {
    const panelWidthMm = panelWidth / MM_TO_M;
    return skylightWidth < panelWidthMm;
};

export const calculateSplitPanels = (
    panelWidth: number,
    skylightWidth: number,
    panelLength: number,
    roofThickness: number
): { leftPanel: THREE.BoxGeometry; rightPanel: THREE.BoxGeometry; skylight: THREE.BoxGeometry } => {
    const skylightWidthM = skylightWidth * MM_TO_M;
    const remainingWidth = panelWidth - skylightWidthM;
    const leftPanelWidth = remainingWidth / 2;
    const rightPanelWidth = remainingWidth / 2;

    const leftPanel = new THREE.BoxGeometry(panelLength, roofThickness, leftPanelWidth, 10, 10, 10);
    const rightPanel = new THREE.BoxGeometry(panelLength, roofThickness, rightPanelWidth, 10, 10, 10);
    const skylight = new THREE.BoxGeometry(panelLength, roofThickness, skylightWidthM, 10, 10, 10);

    leftPanel.computeVertexNormals();
    rightPanel.computeVertexNormals();
    skylight.computeVertexNormals();

    return { leftPanel, rightPanel, skylight };
}; 