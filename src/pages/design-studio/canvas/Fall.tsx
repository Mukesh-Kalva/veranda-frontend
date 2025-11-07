import * as THREE from 'three';
import { DesignConfig } from '../featurespanel/types';
import { getTexture } from './Textures';

// Add this mapping (same as in Roof.tsx)
const ROOF_THICKNESS = {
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

export const createFall = (
    scene: THREE.Scene,
    designConfig: DesignConfig,
    getTexture: (textureType: string, objectSize?: { length?: number; width?: number }) => { map: THREE.Texture | null; normalMap: THREE.Texture | null }
) => {
    // Check if attachment layer is enabled
    const attachmentLayer = designConfig?.layers?.attachment;
    if (!attachmentLayer || attachmentLayer === (false as any)) {
        return;
    }

    const length = designConfig?.shape?.dimensions?.length / 1000 || 5;
    const width = designConfig?.shape?.dimensions?.width / 1000 || 3.5;
    const height = designConfig?.shape?.dimensions?.height / 1000 || 0.8;
    const wallThickness = 0.1;

    const textureType = designConfig?.roof?.type === 'Tile' ? 'RoofTile' : 'RoofSheet';
    const fallTexture = getTexture(textureType, { length: width });
    const defaultFallLength = 5 / 4;
    const fallGeometry = new THREE.BoxGeometry(width , 0.001, defaultFallLength);

    // Determine if wireframe mode is active
    const isWireframe = designConfig?.layers?.attachment === 'line';

    const fallMaterial = new THREE.MeshStandardMaterial({
        map: isWireframe ? null : fallTexture.map,
        normalMap: isWireframe ? null : fallTexture.normalMap,
        color: new THREE.Color(designConfig?.roof?.color || 0x808080),
        side: THREE.DoubleSide,
        roughness: 0.3,
        metalness: 0.2,
        wireframe: isWireframe,
    });
    const fall = new THREE.Mesh(fallGeometry, fallMaterial);

    const pitch = designConfig?.roof?.pitch || 22.5;
    const rotationY = (Math.PI / 3) - ((pitch - 15) / 15) * (Math.PI / 6);

    // Define pitch-based position offsets relative to base position
    const pitchPositions = [
        { pitch: 15,   xOffset: 0.44, yOffset: 0.375   },
        { pitch: 17.5, xOffset: 0.41, yOffset: 0.422  },
        { pitch: 20,   xOffset: 0.379, yOffset: 0.465   },
        { pitch: 22.5, xOffset: 0.34, yOffset: 0.505   },
        { pitch: 25,   xOffset: 0.301, yOffset: 0.541   },
        { pitch: 27.5, xOffset: 0.258, yOffset: 0.572  },
        { pitch: 30, xOffset: 0.212, yOffset: 0.603 },
    ];

    // Function to interpolate position offsets based on pitch
    const getInterpolatedOffset = (pitch: number) => {
        // Clamp pitch to valid range
        const clampedPitch = Math.max(15, Math.min(30, pitch));

        // Find the two closest pitch values
        let lower = pitchPositions[0];
        let upper = pitchPositions[pitchPositions.length - 1];

        for (let i = 0; i < pitchPositions.length - 1; i++) {
            if (pitch >= pitchPositions[i].pitch && pitch <= pitchPositions[i + 1].pitch) {
                lower = pitchPositions[i];
                upper = pitchPositions[i + 1];
                break;
            }
        }

        // If pitch matches exactly, return the offset
        if (clampedPitch === lower.pitch) {
            return { xOffset: lower.xOffset, yOffset: lower.yOffset };
        }

        // Linear interpolation
        const t = (clampedPitch - lower.pitch) / (upper.pitch - lower.pitch);
        const xOffset = lower.xOffset + t * (upper.xOffset - lower.xOffset);
        const yOffset = lower.yOffset + t * (upper.yOffset - lower.yOffset);

        return { xOffset, yOffset };
    };

    // Get interpolated offsets
    const { xOffset, yOffset } = getInterpolatedOffset(pitch);

    const roofsheetType = designConfig?.roofing?.roofsheetType || 'Ribbed Insulated Roofing 50MM';
    const roofThickness = (ROOF_THICKNESS[roofsheetType as keyof typeof ROOF_THICKNESS] || 60) / 1000; // convert mm to meters

    // Check roof type and set different positions for gable/hip roofs
    const roofType = designConfig?.shape?.roofType || 'Flat Roof';
    const isGableOrHip = roofType === 'Gable Roof' || roofType === 'Hip Roof';

    let fallX, fallY, fallZ;

    if (isGableOrHip) {
        // Different positioning for gable/hip roofs
        fallX = -length / 2 - wallThickness - xOffset - 0.129;  // Move further back on X
        fallY = height + roofThickness + yOffset - 0.02;       // Raise slightly on Y
        fallZ = 0;                             // Move to left side on Z
    } else {
        // Original positioning for flat roofs
        fallX = -length / 2 - wallThickness - xOffset;
        fallY = height + roofThickness/2 + yOffset;
        fallZ = 0;
    }

    // Set position using the roof-type specific positioning
    fall.position.set(fallX, fallY, fallZ);

    // Apply rotations
    fall.rotation.x = Math.PI / 2;
    fall.rotation.z = Math.PI / 2;
    fall.rotation.y = rotationY;

    scene.add(fall);

    // Add gutters to all edges of the fall
    const gutterMaterial = new THREE.MeshStandardMaterial({
        color: new THREE.Color('#D9D9D9'),
        roughness: 0.15,
        metalness: 0.95,
        wireframe: isWireframe,
    });
    const gutterWidth = 0.127;
    const gutterHeight = 0.080;
    const gutterDepth = 0.001;
    const lipHeight = 0.005;

    const gutterShape = new THREE.Shape();
    gutterShape.moveTo(0, 0);
    gutterShape.lineTo(gutterWidth, 0);
    gutterShape.lineTo(gutterWidth, gutterHeight - lipHeight);
    gutterShape.lineTo(gutterWidth + lipHeight, gutterHeight - lipHeight);
    gutterShape.lineTo(gutterWidth + lipHeight, gutterHeight);
    gutterShape.lineTo(gutterWidth, gutterHeight);
    gutterShape.lineTo(gutterWidth - gutterDepth, gutterHeight);
    gutterShape.lineTo(gutterWidth - gutterDepth, gutterDepth);
    gutterShape.lineTo(gutterDepth, gutterDepth);
    gutterShape.lineTo(gutterDepth, gutterHeight);
    gutterShape.lineTo(0, gutterHeight);
    gutterShape.lineTo(-lipHeight, gutterHeight);
    gutterShape.lineTo(-lipHeight, gutterHeight - lipHeight);
    gutterShape.lineTo(0, gutterHeight - lipHeight);
    gutterShape.lineTo(0, 0);

    // Gutters for all four edges of the fall
    const gutterGroup = new THREE.Group();

    // Front and back gutters (along width)
    const frontBackExtrudeSettings = { depth: width, bevelEnabled: false };
    // const frontGutter = new THREE.Mesh(new THREE.ExtrudeGeometry(gutterShape, frontBackExtrudeSettings), gutterMaterial);
    // frontGutter.position.set(
    //     -length / 2 - 0.5 - wallThickness + xOffset,
    //     height + 0.5 + yOffset - gutterHeight / 2,
    //     0
    // );
    // frontGutter.rotation.x = Math.PI / 2;
    // frontGutter.rotation.z = Math.PI / 2;
    // frontGutter.rotation.y = rotationY;
    // gutterGroup.add(frontGutter);

    const backGutter = new THREE.Mesh(new THREE.ExtrudeGeometry(gutterShape, frontBackExtrudeSettings), gutterMaterial);

    let gutterX, gutterY, gutterZ;

    if (isGableOrHip) {
        // Different positioning for gable/hip roofs
        gutterX = -length / 2 - 0.129;                    // Move further back on X
        gutterY = height + roofThickness/2 -0.02;       // Raise slightly on Y
        gutterZ = -width / 2 ;                     // Move to left side on Z
    } else {
        // Original positioning for flat roofs
        gutterX = -length / 2;
        gutterY = height + roofThickness/2 -0.018;
        gutterZ = -width / 2;
    }

    backGutter.position.set(gutterX, gutterY, gutterZ);
    gutterGroup.add(backGutter);

    // Add thin connecting panel from gutter to wall - only for flat roofs
    if (!isGableOrHip) {
        const connectingPanelThickness = 0.19; // 5mm thick panel
        const connectingPanelWidth = width ;
        const connectingPanelHeight = height - (gutterY - gutterHeight/2) + 0.009; // From gutter bottom to ground level

        const connectingPanelGeometry = new THREE.BoxGeometry(
            connectingPanelThickness,
            connectingPanelHeight,
            connectingPanelWidth
        );

        const connectingPanelMaterial = new THREE.MeshStandardMaterial({
            color: new THREE.Color('#D9D9D9'), // Same color as gutter
            roughness: 0.15,
            metalness: 0.95,
            wireframe: isWireframe,
        });

        const connectingPanel = new THREE.Mesh(connectingPanelGeometry, connectingPanelMaterial);

        // Position the connecting panel at the back of the gutter, extending down to ground level
        const connectingPanelX = gutterX - gutterWidth/2 - connectingPanelThickness/2 + 0.14;
        const connectingPanelY = (gutterY + gutterHeight/2 -0.07) ; // Center vertically between gutter and ground
        const connectingPanelZ = 0 ;

        connectingPanel.position.set(connectingPanelX, connectingPanelY, connectingPanelZ);
        connectingPanel.rotation.z = Math.PI/2;
        gutterGroup.add(connectingPanel);
    }

    scene.add(gutterGroup);
};





