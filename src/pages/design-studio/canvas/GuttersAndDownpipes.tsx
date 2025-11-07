import * as THREE from 'three';
import { DesignConfig } from '../featurespanel/types';

// Constants for dimensions and materials
const WALL_THICKNESS = 0.1;
const ROOF_THICKNESS = 0.05;
const BRACKET_WIDTH = 0.020;
const BRACKET_HEIGHT = 0.030;
const BRACKET_DEPTH = 0.010;

// Gutter specifications with dimensions
export const GUTTER_SPECIFICATIONS = {
  'Ezifit Gutter Slotted': {
    width: 122,
    height: 140,
    depth: 122,
    description: 'High capacity gutter with slotted design and C-shaped rolled edge',
    dimensions: '122mm x 140mm (inner wall: 65mm)'
  },
  'Front Gutter Standard': {
    width: 125,
    height: 100,
    depth: 125,
    description: 'Standard front gutter for roof front edge',
    dimensions: '125mm x 100mm'
  },
  '125 Quad Gutter High Front Slotted': {
    width: 127,
    height: 90,
    depth: 125,
    description: 'High front quad gutter with slotted design and C-shaped rolled edge',
    dimensions: '127mm x 90mm (front wall: 61mm)'
  },
  '150 Quad Gutter Low Front Unslotted': {
    width: 138,
    height: 79,
    depth: 150,
    description: 'Low front quad gutter with C-shaped rolled edge, unslotted',
    dimensions: '138mm x 79mm (front wall: 76mm)'
  },
  '124mm Gutter Slotted/Unslotted': {
    width: 125,
    height: 124,
    depth: 124,
    description: 'Standard gutter with C-shaped rolled edge, available in slotted or unslotted',
    dimensions: '125mm x 124mm (front wall: 74mm)'
  },
  '155mm Folded Gutter Unslotted': {
    width: 125,
    height: 155,
    depth: 125,
    description: 'High capacity folded gutter with C-shaped folded edge, unslotted',
    dimensions: '125mm x 155mm (front wall: 75mm)'
  }
};

// Gutter guard/overflow protection options
export const GUTTER_GUARD_OPTIONS = {
  'None': {
    description: 'No gutter protection',
    hasGuard: false,
    material: 'None'
  },
  'Mesh Screen': {
    description: 'Standard mesh screen to prevent leaves and debris',
    hasGuard: true,
    material: 'Mesh'
  },
  'Solid Cover': {
    description: 'Solid cover with small drainage holes',
    hasGuard: true,
    material: 'Solid'
  },
  'Brush Guard': {
    description: 'Brush-style guard for heavy debris areas',
    hasGuard: true,
    material: 'Brush'
  }
};

// Detailed gutter shapes with proper profiles
const GUTTER_TYPES = {
  'Ezifit Gutter Slotted': {
    width: 0.122,
    height: 0.140,
    shape: (isLeftGutter = false) => {
      const s = new THREE.Shape();
      s.moveTo(0, 0);
      // Minimal thickness U-shaped bottom
      s.lineTo(0.122, 0);

      if (isLeftGutter) {
        // Left gutter: back wall (left side) is taller, front wall (right side) is shorter
        // Right side wall (shorter side - cut in half at 70mm)
        s.lineTo(0.122, 0.070); // Cut at half height (70mm)
        s.lineTo(0.122 - 0.001, 0.070); // Wall thickness 1mm
        s.lineTo(0.122 - 0.001, 0.001);
        // Left side wall (taller side) - straight line to full height
        s.lineTo(0.001, 0.001);
        s.lineTo(0.001, 0.140); // Total height: 140mm - straight line
        s.lineTo(0, 0.140);
        s.lineTo(0, 0);
      } else {
        // Right gutter: front wall (right side) is taller, back wall (left side) is shorter
        // Right side wall (taller side) - straight line to full height
        s.lineTo(0.122, 0.140); // Total height: 140mm - straight line
        s.lineTo(0.122 - 0.001, 0.140); // Wall thickness 1mm
        s.lineTo(0.122 - 0.001, 0.001);
        // Left side wall (shorter side - cut in half at 70mm)
        s.lineTo(0.001, 0.001);
        s.lineTo(0.001, 0.070); // Cut at half height (70mm)
        s.lineTo(0, 0.070); // End the shorter side at half height
        s.lineTo(0, 0);
      }
      return s;
    }
  },
  'Front Gutter Standard': {
    width: 0.125,
    height: 0.100,
    shape: () => {
      const s = new THREE.Shape();
      s.moveTo(0, 0);
      // Curved bottom
      s.quadraticCurveTo(0.0625, -0.050, 0.125, 0);
      s.lineTo(0.125, 0.085);
      s.lineTo(0.125 + 0.001, 0.085);
      s.lineTo(0.125 + 0.001, 0.100);
      s.lineTo(0.125, 0.100);
      s.lineTo(0.125 - 0.001, 0.100);
      s.lineTo(0.125 - 0.001, 0.001);
      s.lineTo(0.001, 0.001);
      s.lineTo(0.001, 0.100);
      s.lineTo(0, 0.100);
      s.lineTo(-0.001, 0.100);
      s.lineTo(-0.001, 0.085);
      s.lineTo(0, 0.085);
      s.lineTo(0, 0);
      return s;
    }
  },
  '125 Quad Gutter High Front Slotted': {
    width: 0.127,
    height: 0.090,
    shape: (isLeftGutter = false, isBackGutter = false) => {
      const s = new THREE.Shape();
      s.moveTo(0, 0);
      // Flat bottom
      s.lineTo(0.127, 0);
      
      if (isLeftGutter) {
        // Left gutter: C-shaped rolled edge on the left side (back wall)
        // Right side wall (taller side - straight line)
        s.lineTo(0.127, 0.090); // Total height: 90mm
        s.lineTo(0.127 - 0.001, 0.090);
        s.lineTo(0.127 - 0.001, 0.001);
        // Left side wall (shorter side with C-shaped rolled edge - 61mm height)
        s.lineTo(0.001, 0.001);
        s.lineTo(0.001, 0.061); // Shorter side height
        // C-shaped rolled edge on the left wall (shorter side)
        s.quadraticCurveTo(0.001 - 0.012, 0.061 + 0.012, 0.001 - 0.012, 0.061 + 0.024);
        s.quadraticCurveTo(0.001 - 0.012, 0.061 + 0.036, 0.001, 0.061 + 0.036);
        s.lineTo(0.001, 0.090); // Total height: 90mm
        s.lineTo(0, 0.090);
        s.lineTo(0, 0);
      } else {
        // Right/Front/Back gutter: C-shaped rolled edge on the right side (front wall)
        // Right side wall (shorter side with C-shaped rolled edge - 61mm height)
        s.lineTo(0.127, 0.061);
        // C-shaped rolled edge on the right wall (shorter side)
        s.quadraticCurveTo(0.127 + 0.012, 0.061 + 0.012, 0.127 + 0.012, 0.061 + 0.024);
        s.quadraticCurveTo(0.127 + 0.012, 0.061 + 0.036, 0.127, 0.061 + 0.036);
        s.lineTo(0.127, 0.090); // Total height: 90mm
        s.lineTo(0.127 - 0.001, 0.090);
        s.lineTo(0.127 - 0.001, 0.001);
        // Left side wall (taller side - straight line)
        s.lineTo(0.001, 0.001);
        s.lineTo(0.001, 0.090); // Total height: 90mm
        s.lineTo(0, 0.090);
        s.lineTo(0, 0);
      }
      return s;
    }
  },
  '150 Quad Gutter Low Front Unslotted': {
    width: 0.138,
    height: 0.079,
    shape: (isLeftGutter = false, isBackGutter = false) => {
      const s = new THREE.Shape();
      s.moveTo(0, 0);
      // Flat bottom
      s.lineTo(0.138, 0);
      
      if (isLeftGutter) {
        // Left gutter: C-shaped rolled edge on the left side (back wall)
        // Right side wall (taller side - straight line)
        s.lineTo(0.138, 0.079); // Total height: 79mm
        s.lineTo(0.138 - 0.001, 0.079);
        s.lineTo(0.138 - 0.001, 0.001);
        // Left side wall (shorter side with C-shaped rolled edge - 76mm height)
        s.lineTo(0.001, 0.001);
        s.lineTo(0.001, 0.076); // Shorter side height
        // C-shaped rolled edge on the left wall (shorter side)
        s.quadraticCurveTo(0.001 - 0.010, 0.076 + 0.010, 0.001 - 0.010, 0.076 + 0.020);
        s.quadraticCurveTo(0.001 - 0.010, 0.076 + 0.030, 0.001, 0.076 + 0.030);
        s.lineTo(0.001, 0.079); // Total height: 79mm
        s.lineTo(0, 0.079);
        s.lineTo(0, 0);
      } else {
        // Right/Front/Back gutter: C-shaped rolled edge on the right side (front wall)
        // Right side wall (shorter side with C-shaped rolled edge - 76mm height)
        s.lineTo(0.138, 0.076);
        // C-shaped rolled edge on the right wall (shorter side)
        s.quadraticCurveTo(0.138 + 0.010, 0.076 + 0.010, 0.138 + 0.010, 0.076 + 0.020);
        s.quadraticCurveTo(0.138 + 0.010, 0.076 + 0.030, 0.138, 0.076 + 0.030);
        s.lineTo(0.138, 0.079); // Total height: 79mm
        s.lineTo(0.138 - 0.001, 0.079);
        s.lineTo(0.138 - 0.001, 0.001);
        // Left side wall (taller side - straight line)
        s.lineTo(0.001, 0.001);
        s.lineTo(0.001, 0.079); // Total height: 79mm
        s.lineTo(0, 0.079);
        s.lineTo(0, 0);
      }
      return s;
    }
  },
  '124mm Gutter Slotted/Unslotted': {
    width: 0.125,
    height: 0.124,
    shape: (isLeftGutter = false) => {
      const s = new THREE.Shape();
      s.moveTo(0, 0);
      // Flat bottom
      s.lineTo(0.125, 0);

      if (isLeftGutter) {
        // Left gutter: back wall (left side) is taller, front wall (right side) is shorter
        // Right side wall (shorter side - cut at 74mm)
        s.lineTo(0.125, 0.074); // Cut at 74mm height
        s.lineTo(0.125 - 0.001, 0.074); // Wall thickness 1mm
        s.lineTo(0.125 - 0.001, 0.001);
        // Left side wall (taller side) - straight line to full height
        s.lineTo(0.001, 0.001);
        s.lineTo(0.001, 0.124); // Total height: 124mm - straight line
        s.lineTo(0, 0.124);
        s.lineTo(0, 0);
      } else {
        // Right gutter: front wall (right side) is taller, back wall (left side) is shorter
        // Right side wall (taller side) - straight line to full height
        s.lineTo(0.125, 0.124); // Total height: 124mm - straight line
        s.lineTo(0.125 - 0.001, 0.124); // Wall thickness 1mm
        s.lineTo(0.125 - 0.001, 0.001);
        // Left side wall (shorter side - cut at 74mm)
        s.lineTo(0.001, 0.001);
        s.lineTo(0.001, 0.074); // Cut at 74mm height
        s.lineTo(0, 0.074); // End the shorter side at 74mm
        s.lineTo(0, 0);
      }
      return s;
    }
  },
  '155mm Folded Gutter Unslotted': {
    width: 0.125,
    height: 0.155,
    shape: (isLeftGutter = false) => {
      const s = new THREE.Shape();
      s.moveTo(0, 0);
      // Flat bottom
      s.lineTo(0.125, 0);

      if (isLeftGutter) {
        // Left gutter: back wall (left side) is taller, front wall (right side) is shorter
        // Right side wall (shorter side - cut at 75mm)
        s.lineTo(0.125, 0.075); // Cut at 75mm height
        s.lineTo(0.125 - 0.001, 0.075); // Wall thickness 1mm
        s.lineTo(0.125 - 0.001, 0.001);
        // Left side wall (taller side) - straight line to full height
        s.lineTo(0.001, 0.001);
        s.lineTo(0.001, 0.155); // Total height: 155mm - straight line
        s.lineTo(0, 0.155);
        s.lineTo(0, 0);
      } else {
        // Right gutter: front wall (right side) is taller, back wall (left side) is shorter
        // Right side wall (taller side) - straight line to full height
        s.lineTo(0.125, 0.155); // Total height: 155mm - straight line
        s.lineTo(0.125 - 0.001, 0.155); // Wall thickness 1mm
        s.lineTo(0.125 - 0.001, 0.001);
        // Left side wall (shorter side - cut at 75mm)
        s.lineTo(0.001, 0.001);
        s.lineTo(0.001, 0.075); // Cut at 75mm height
        s.lineTo(0, 0.075); // End the shorter side at 75mm
        s.lineTo(0, 0);
      }
      return s;
    }
  }
};

// Define types for downpipe specifications
interface RoundDownpipeSpec {
  radius: number;
  isRound: true;
  material: string;
}

interface SquareDownpipeSpec {
  width: number;
  height: number;
  isRound: false;
  material: string;
}

type DownpipeSpec = RoundDownpipeSpec | SquareDownpipeSpec;

// Downpipe specifications
const DOWNPIPE_TYPES: Record<string, DownpipeSpec> = {
  '65mm Round Downpipe (PVC)': {
    radius: 0.0325,
    isRound: true,
    material: 'PVC'
  },
  '80mm Round Downpipe (PVC)': {
    radius: 0.040,
    isRound: true,
    material: 'PVC'
  },
  '90mm Round Downpipe (PVC)': {
    radius: 0.045,
    isRound: true,
    material: 'PVC'
  },
  '100mm Round Downpipe': {
    radius: 0.050,
    isRound: true,
    material: 'Metal'
  },
  '100mm x 75mm Square Downpipe (steel)': {
    width: 0.100,
    height: 0.075,
    isRound: false,
    material: 'Steel'
  }
};

// Helper function to get downpipe height adjustment based on gutter type
const getDownpipeHeightAdjustment = (gutterType: string): number => {
  const gutterDef = GUTTER_TYPES[gutterType as keyof typeof GUTTER_TYPES];
  if (!gutterDef) return 0;

  // For smaller quad gutters, adjust the downpipe height to align better
  if (gutterType === '150 Quad Gutter Low Front Unslotted') {
    // This gutter is now taller (79mm height), so minimal adjustment needed
    return 0.02; // Small adjustment for the taller gutter
  }

  // For the 125 Quad Gutter High Front Slotted, it's now taller (90mm), so minimal adjustment needed
  if (gutterType === '125 Quad Gutter High Front Slotted') {
    return 0.02; // Small adjustment for the taller gutter
  }

  // For the taller folded gutter, reduce the downpipe length to align better
  if (gutterType === '155mm Folded Gutter Unslotted') {
    // This gutter is taller (155mm height), so we need to reduce the downpipe length
    return -0.05; // Reduce by 50mm to better align with the taller gutter
  }

  return 0; // No adjustment for other gutter types
};

// Create procedural texture for round downpipes to hide segment lines
const createDownpipeTexture = (color: string, isRound: boolean): THREE.Texture | null => {
  if (!isRound) return null;

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Create a more complex pattern with vertical stripes and noise
  const imageData = ctx.createImageData(512, 512);
  const data = imageData.data;

  for (let y = 0; y < 512; y++) {
    for (let x = 0; x < 512; x++) {
      const index = (y * 512 + x) * 4;

      // Create vertical stripes with varying intensity
      const stripeWidth = 8;
      const stripeIndex = Math.floor(x / stripeWidth);
      const stripePosition = (x % stripeWidth) / stripeWidth;

      // Add noise to break up the pattern
      const noise = (Math.random() - 0.5) * 0.15;

      // Create alternating bright/dark stripes with smooth transitions
      let intensity = 0.85 + Math.sin(stripePosition * Math.PI) * 0.1 + noise;
      intensity = Math.max(0.7, Math.min(1.0, intensity));

      data[index] = 255 * intensity;     // Red
      data[index + 1] = 255 * intensity; // Green
      data[index + 2] = 255 * intensity; // Blue
      data[index + 3] = 255;             // Alpha
    }
  }

  ctx.putImageData(imageData, 0, 0);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1, 8); // More vertical repetition
  texture.needsUpdate = true;

  return texture;
};

// Create downpipe geometry based on type
const createDownpipeGeometry = (type: string, height: number): THREE.BufferGeometry | undefined => {
  const spec = DOWNPIPE_TYPES[type];
  if (!spec) return undefined;

  if (spec.isRound) {
    return new THREE.CylinderGeometry(spec.radius, spec.radius * 0.98, height, 12008);
  } else {
    return new THREE.BoxGeometry(spec.width, height, spec.height);
  }
};

// Create simple visual slots for slotted gutters
const createGutterSlots = (gutterType: string, length: number): THREE.Group => {
  const slotsGroup = new THREE.Group();

  if (!gutterType.includes('Slotted')) {
    return slotsGroup;
  }

  const gutterDef = GUTTER_TYPES[gutterType as keyof typeof GUTTER_TYPES];
  if (!gutterDef) return slotsGroup;

  const slotMaterial = new THREE.MeshBasicMaterial({
    color: 0x000000,
    transparent: true,
    opacity: 0.3
  });

  // Create simple horizontal slots
  const slotCount = Math.floor(length * 10); // 10 slots per meter
  const slotWidth = 0.002;
  const slotHeight = 0.006;
  const slotDepth = 0.001;

  for (let i = 0; i < slotCount; i++) {
    const slotGeometry = new THREE.BoxGeometry(slotWidth, slotHeight, slotDepth);
    const slot = new THREE.Mesh(slotGeometry, slotMaterial);

    // Position slots on the front face of the gutter
    const x = (i / slotCount) * length - length / 2;
    const y = gutterDef.height * 0.7; // Position on front wall
    const z = gutterDef.width * 0.5; // On the front face

    slot.position.set(x, y, z);
    // slotsGroup.add(slot);
  }

  return slotsGroup;
};

// Create gutter guard geometry
const createGutterGuardGeometry = (gutterType: string, length: number, guardType: string): THREE.BufferGeometry | undefined => {
  const gutterDef = GUTTER_TYPES[gutterType as keyof typeof GUTTER_TYPES];
  if (!gutterDef) return undefined;

  const guardOption = GUTTER_GUARD_OPTIONS[guardType as keyof typeof GUTTER_GUARD_OPTIONS];
  if (!guardOption || !guardOption.hasGuard) return undefined;

  const width = gutterDef.width;
  const height = gutterDef.height;

  if (guardOption.material === 'Mesh') {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.lineTo(width, 0);
    shape.lineTo(width, height * 0.8);
    shape.lineTo(0, height * 0.8);
    shape.lineTo(0, 0);

    const extrudeSettings = {
      depth: length,
      bevelEnabled: false
    };
    return new THREE.ExtrudeGeometry(shape, extrudeSettings);
  } else if (guardOption.material === 'Solid') {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.lineTo(width, 0);
    shape.lineTo(width, height * 0.3);
    shape.lineTo(0, height * 0.3);
    shape.lineTo(0, 0);

    const extrudeSettings = {
      depth: length,
      bevelEnabled: false
    };
    return new THREE.ExtrudeGeometry(shape, extrudeSettings);
  } else if (guardOption.material === 'Brush') {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.lineTo(width, 0);
    shape.lineTo(width, height * 0.6);
    shape.lineTo(0, height * 0.6);
    shape.lineTo(0, 0);

    const extrudeSettings = {
      depth: length,
      bevelEnabled: false
    };
    return new THREE.ExtrudeGeometry(shape, extrudeSettings);
  }

  return undefined;
};

// Create elbow geometry based on downpipe type
const createElbowGeometry = (type: string): THREE.BufferGeometry | undefined => {
  const spec = DOWNPIPE_TYPES[type];
  if (!spec) return undefined;

  if (spec.isRound) {
    return new THREE.TorusGeometry(spec.radius * 2, spec.radius, 128, 128, Math.PI / 2);
  } else {
    const shape = new THREE.Shape();
    shape.moveTo(-spec.width/2, -spec.height/2);
    shape.lineTo(spec.width/2, -spec.height/2);
    shape.lineTo(spec.width/2, spec.height/2);
    shape.lineTo(-spec.width/2, spec.height/2);
    shape.lineTo(-spec.width/2, -spec.height/2);

    const extrudeSettings = {
      steps: 20,
      depth: spec.width,
      bevelEnabled: false,
      curveSegments: 32
    };

    return new THREE.ExtrudeGeometry(shape, extrudeSettings);
  }
};

// Create 2D profile for plan view
export const create2DGutterProfile = (type: string, scale: number = 1) => {
  const gutterDef = GUTTER_TYPES[type as keyof typeof GUTTER_TYPES];
  if (!gutterDef) return null;

  const width = gutterDef.width * scale;
  const height = gutterDef.height * scale;

  const shape = new THREE.Shape();

  if (type === 'Ezifit Gutter Slotted') {
    // Create U-shaped profile with straight lines and cut side
    shape.moveTo(0, 0);
    // Bottom
    shape.lineTo(width, 0);
    // Right side wall (taller side) - straight line to full height
    shape.lineTo(width, height); // Total height: 140mm - straight line
    shape.lineTo(width * 0.992, height); // Wall thickness 1mm
    shape.lineTo(width * 0.992, height * 0.007);
    // Left side wall (shorter side - cut in half at 50% height)
    shape.lineTo(width * 0.008, height * 0.007);
    shape.lineTo(width * 0.008, height * 0.5); // Cut at half height (70mm out of 140mm)
    shape.lineTo(0, height * 0.5);
    shape.lineTo(0, 0);
  } else if (type === '155mm Folded Gutter Unslotted') {
    // Create folded gutter profile with conditional side cuts like Ezifit Gutter
    shape.moveTo(0, 0);
    // Flat bottom
    shape.lineTo(width, 0);
    // Right side wall (taller side) - straight line to full height
    shape.lineTo(width, height); // Total height: 155mm - straight line
    shape.lineTo(width * 0.992, height);
    shape.lineTo(width * 0.992, height * 0.006);
    // Left side wall (shorter side - cut at 75mm out of 155mm total)
    shape.lineTo(width * 0.008, height * 0.006);
    shape.lineTo(width * 0.008, height * 0.484); // 75mm out of 155mm = 0.484
    shape.lineTo(0, height * 0.484);
    shape.lineTo(0, 0);
  } else if (type === '124mm Gutter Slotted/Unslotted') {
    // Create profile with conditional side cuts like Ezifit Gutter
    shape.moveTo(0, 0);
    // Flat bottom
    shape.lineTo(width, 0);
    // Right side wall (taller side) - straight line to full height
    shape.lineTo(width, height); // Total height: 124mm - straight line
    shape.lineTo(width * 0.992, height);
    shape.lineTo(width * 0.992, height * 0.008);
    // Left side wall (shorter side - cut at 74mm out of 124mm total)
    shape.lineTo(width * 0.008, height * 0.008);
    shape.lineTo(width * 0.008, height * 0.597); // 74mm out of 124mm = 0.597
    shape.lineTo(0, height * 0.597);
    shape.lineTo(0, 0);
  } else if (type === '125 Quad Gutter High Front Slotted') {
    // Create quad-style profile with high front wall and lower back wall
    shape.moveTo(0, 0);
    // Flat bottom
    shape.lineTo(width, 0);
    // Back wall (shorter side with C-shaped rolled edge - 61mm out of 90mm total)
    shape.lineTo(width, height * 0.678); // 61mm out of 90mm = 0.678
    // C-shaped rolled edge on the back wall (shorter side)
    shape.quadraticCurveTo(width + width * 0.094, height * 0.678 + height * 0.133, width + width * 0.094, height * 0.678 + height * 0.267);
    shape.quadraticCurveTo(width + width * 0.094, height * 0.678 + height * 0.400, width, height * 0.678 + height * 0.400);
    shape.lineTo(width, height); // Total height: 90mm
    shape.lineTo(width * 0.992, height);
    shape.lineTo(width * 0.992, height * 0.011);
    // Front wall (taller side - straight line)
    shape.lineTo(width * 0.008, height * 0.011);
    shape.lineTo(width * 0.008, height); // Total height: 90mm
    shape.lineTo(0, height);
    shape.lineTo(0, 0);
  } else if (type === '150 Quad Gutter Low Front Unslotted') {
    // Create quad-style profile with high back wall and lower front wall
    shape.moveTo(0, 0);
    // Flat bottom
    shape.lineTo(width, 0);
    // Front wall (shorter side with C-shaped rolled edge - 76mm out of 79mm total)
    shape.lineTo(width, height * 0.962); // 76mm out of 79mm = 0.962
    // C-shaped rolled edge on the front wall (shorter side)
    shape.quadraticCurveTo(width + width * 0.072, height * 0.962 + height * 0.127, width + width * 0.072, height * 0.962 + height * 0.253);
    shape.quadraticCurveTo(width + width * 0.072, height * 0.962 + height * 0.380, width, height * 0.962 + height * 0.380);
    shape.lineTo(width, height); // Total height: 79mm
    shape.lineTo(width * 0.993, height);
    shape.lineTo(width * 0.993, height * 0.013);
    // Back wall (taller side - straight line)
    shape.lineTo(width * 0.007, height * 0.013);
    shape.lineTo(width * 0.007, height); // Total height: 79mm
    shape.lineTo(0, height);
    shape.lineTo(0, 0);
  } else if (type === 'Front Gutter Standard') {
    shape.moveTo(0, 0);
    shape.lineTo(0, height);
    shape.lineTo(width, height);
    shape.lineTo(width, 0);
    shape.lineTo(0, 0);
  }

  return shape;
};

export const createGuttersAndDownpipes = (scene: THREE.Scene, designConfig: DesignConfig) => {
  const length = designConfig?.shape?.dimensions?.length / 1000 || 2;
  const width = designConfig?.shape?.dimensions?.width / 1000 || 1.5;
  const height = designConfig?.shape?.dimensions?.height / 1000 || 0.8;
  const roofType = designConfig?.shape?.roofType || 'Flat Roof';
  const pitchAngle = designConfig?.shape?.dimensions?.pitchAngle || 0;

  const guttersAndDownpipesGroup = new THREE.Group();

  const guttersAndDownpipesLayer = designConfig.layers?.guttersAndDownpipes;
  if (!guttersAndDownpipesLayer || guttersAndDownpipesLayer === (false as any)) {
    return;
  }

  const isWireframe = guttersAndDownpipesLayer === 'line';

  // Handle different roof types
  if (roofType === 'Gable Roof') {
    createGableRoofGutters(scene, designConfig, guttersAndDownpipesGroup);
    return;
  }

  // Flat roof gutters (existing logic)
  const gutterType = designConfig?.gutters?.type || 'Ezifit Gutter Slotted';
  const gutterDef = GUTTER_TYPES[gutterType as keyof typeof GUTTER_TYPES];
  if (!gutterDef) return;

  const downpipeEnabled = designConfig?.gutters?.downpipe?.autoAdd !== false;
  const gutterGuardType = designConfig?.gutters?.guardType || 'None';

  const gutterShape = gutterDef.shape();
  const extrudeSettings = {
    depth: length,
    bevelEnabled: false, // No beveling for sharp open box edges
    curveSegments: 4 // Reduced segments for minimal appearance
  };
  const gutterGeometry = new THREE.ExtrudeGeometry(gutterShape, extrudeSettings);

  const gutterColor = designConfig?.gutters?.color || '#D9D9D9';
  const gutterMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color(gutterColor),
    roughness: 0.1,
    metalness: 0.8,
    side: THREE.DoubleSide,
    flatShading: true, // Sharp edges for open box appearance
    wireframe: isWireframe,
    transparent: true,
    opacity: 0.9, // Slightly transparent to show open box design
  });

  const rotatedGutterGeometry = gutterGeometry.clone();
  rotatedGutterGeometry.rotateY(Math.PI / 2);

  const {
    leftHeight,
    rightHeight,
    frontLeftHeight,
    frontRightHeight,
    backLeftHeight,
    backRightHeight,
    rotationX,
    rotationZ,
    overallHeightAdjustment
  } = calculateGutterParams(designConfig, length, width, height);

  const gutterOffset = 0.05;
  const roofOrientation = designConfig?.shape?.orientation || 'Projection';
  const gutterOrientation = designConfig?.gutters?.orientation || 'Auto';

  // Calculate Z adjustments for parallel orientations to match roof movement
  let leftGutterZAdjustment = 0;
  let rightGutterZAdjustment = 0;

  if (roofOrientation === 'Parallel Left') {
    // Move left gutters right as pitch increases
    leftGutterZAdjustment = pitchAngle * 0.0025;
  } else if (roofOrientation === 'Parallel Right') {
    // Move right gutters left as pitch increases
    rightGutterZAdjustment = -(pitchAngle * 0.0025);
  }

  if (!designConfig?.gutters?.orientation) {
    console.log('No gutter orientation set, defaulting to Auto');
  }

  const shouldPlaceFront = gutterOrientation === 'Auto' ?
    (roofOrientation === 'Projection') :
    gutterOrientation === 'Projection' || gutterOrientation === 'All Sides';
  const shouldPlaceLeft = gutterOrientation === 'Auto' ?
    (roofOrientation === 'Parallel Left') :
    gutterOrientation === 'Parallel Left' || gutterOrientation === 'All Sides';
  const shouldPlaceRight = gutterOrientation === 'Auto' ?
    (roofOrientation === 'Parallel Right') :
    gutterOrientation === 'Parallel Right' || gutterOrientation === 'All Sides';
  const shouldPlaceBack = gutterOrientation === 'Auto' ?
    (roofOrientation === 'Projection') :
    gutterOrientation === 'Projection' || gutterOrientation === 'All Sides' || gutterOrientation === 'Back Only';
  const shouldPlaceFrontGutter = gutterOrientation === 'Auto' ?
    (roofOrientation === 'Projection') :
    gutterOrientation === 'Projection' || gutterOrientation === 'All Sides' || gutterOrientation === 'Front Only';

  const hasAnyGutter = shouldPlaceFront || shouldPlaceLeft || shouldPlaceRight || shouldPlaceBack;
  const shouldPlaceDefaultFront = !hasAnyGutter && roofOrientation === 'Projection';

  console.log('Gutter Placement Debug:', {
    roofOrientation,
    gutterOrientation,
    shouldPlaceFront,
    shouldPlaceLeft,
    shouldPlaceRight,
    shouldPlaceBack,
    shouldPlaceFrontGutter,
    shouldPlaceDefaultFront,
    hasAnyGutter,
    modelDimensions: { length, width, height },
    calculatedHeights: { leftHeight, rightHeight, frontLeftHeight, frontRightHeight }
  });

  let frontGutterX = -length / 2 - WALL_THICKNESS / 2;
  let leftGutterX = -length / 2 - WALL_THICKNESS + gutterOffset;
  let rightGutterX = -length / 2 - WALL_THICKNESS + gutterOffset;

  if (shouldPlaceFront || shouldPlaceDefaultFront) {
    const gutterFront = new THREE.Mesh(rotatedGutterGeometry, gutterMaterial);
    gutterFront.position.set(
      frontGutterX,
      rightHeight + ROOF_THICKNESS - gutterDef.height,
      -width / 2 - gutterDef.width / 2
    );
    gutterFront.rotation.set(rotationX, 0, rotationZ);
    // guttersAndDownpipesGroup.add(gutterFront);
  }

  if (shouldPlaceFrontGutter) {
    const frontGutterExtrudeSettings = {
      depth: width,
    bevelEnabled: false, // No beveling for sharp open box edges
    curveSegments: 4 // Reduced segments for minimal appearance
    };
    const frontGutterGeometry = new THREE.ExtrudeGeometry(gutterShape, frontGutterExtrudeSettings);
    const frontGutter = new THREE.Mesh(frontGutterGeometry, gutterMaterial);
    const frontGutterHeight = (frontLeftHeight + frontRightHeight) / 2;

    // Calculate X adjustment to match front posts movement
    const xAdjustment = -(pitchAngle * 0.002);

    frontGutter.position.set(
      length/2 + xAdjustment ,
      frontGutterHeight + ROOF_THICKNESS - gutterDef.height -0.027,
      -width/2
    );
    guttersAndDownpipesGroup.add(frontGutter);

    // Add slots for slotted gutters
    const frontGutterSlots = createGutterSlots(gutterType, width);
    frontGutterSlots.position.set(
      length/2 + xAdjustment,
      frontGutterHeight + ROOF_THICKNESS - gutterDef.height,
      -width/2
    );
    guttersAndDownpipesGroup.add(frontGutterSlots);
  }

  if (shouldPlaceLeft) {
    // For hip and gable roofs, use opposite side cut for both gutters
    const isLeftGutter = (roofType === 'Flat Roof') ? true : false;
    const leftGutterShape = gutterDef.shape(isLeftGutter, false);
    const leftGutterExtrudeSettings = {
      depth: length,
      bevelEnabled: false,
      curveSegments: 4
    };
    const leftGutterGeometry = new THREE.ExtrudeGeometry(leftGutterShape, leftGutterExtrudeSettings);
    const rotatedLeftGutterGeometry = leftGutterGeometry.clone();
    rotatedLeftGutterGeometry.rotateY(Math.PI / 2);

    const gutterLeft = new THREE.Mesh(rotatedLeftGutterGeometry, gutterMaterial);
    gutterLeft.position.set(
      leftGutterX,
      leftHeight + ROOF_THICKNESS - gutterDef.height,
      width / 2 + gutterDef.width - leftGutterZAdjustment
    );
    gutterLeft.rotation.set(rotationX, 0, rotationZ);
    guttersAndDownpipesGroup.add(gutterLeft);

    // Add slots for slotted gutters
    const leftGutterSlots = createGutterSlots(gutterType, length);
    leftGutterSlots.position.set(
      leftGutterX,
      leftHeight + ROOF_THICKNESS - gutterDef.height,
      width / 2 + gutterDef.width - leftGutterZAdjustment
    );
    leftGutterSlots.rotation.set(rotationX, 0, rotationZ);
    guttersAndDownpipesGroup.add(leftGutterSlots);
  }

  if (shouldPlaceRight) {
    // For hip and gable roofs, use opposite side cut for both gutters
    const isRightGutter = (roofType === 'Flat Roof') ? false : true;
    const rightGutterShape = gutterDef.shape(isRightGutter, false);
    const rightGutterExtrudeSettings = {
      depth: length,
      bevelEnabled: false,
      curveSegments: 4
    };
    const rightGutterGeometry = new THREE.ExtrudeGeometry(rightGutterShape, rightGutterExtrudeSettings);
    const rotatedRightGutterGeometry = rightGutterGeometry.clone();
    rotatedRightGutterGeometry.rotateY(Math.PI / 2);

    const gutterRight = new THREE.Mesh(rotatedRightGutterGeometry, gutterMaterial);
    gutterRight.position.set(
      rightGutterX,
      rightHeight + ROOF_THICKNESS - gutterDef.height,
      -width / 2 - rightGutterZAdjustment
    );
    gutterRight.rotation.set(rotationX, 0, rotationZ);
    guttersAndDownpipesGroup.add(gutterRight);

    // Add slots for slotted gutters
    const rightGutterSlots = createGutterSlots(gutterType, length);
    rightGutterSlots.position.set(
      rightGutterX,
      rightHeight + ROOF_THICKNESS - gutterDef.height,
      -width / 2 - rightGutterZAdjustment
    );
    rightGutterSlots.rotation.set(rotationX, 0, rotationZ);
    guttersAndDownpipesGroup.add(rightGutterSlots);
  }

  if (shouldPlaceBack) {
    const backGutterExtrudeSettings = {
      depth: width,
    bevelEnabled: false, // No beveling for sharp open box edges
    curveSegments: 4 // Reduced segments for minimal appearance
    };
    const backGutterGeometry = new THREE.ExtrudeGeometry(gutterShape, backGutterExtrudeSettings);
    const gutterBack = new THREE.Mesh(backGutterGeometry, gutterMaterial);
    gutterBack.position.set(
      -length/1.9,
      rightHeight + ROOF_THICKNESS - gutterDef.height,
      -width / 2
    );
    gutterBack.rotation.set(rotationX, 0, rotationZ);
    // guttersAndDownpipesGroup.add(gutterBack);
  }

  if (gutterGuardType !== 'None') {
    const guardGeometry = createGutterGuardGeometry(gutterType, length, gutterGuardType);
    if (guardGeometry) {
      const guardMaterial = new THREE.MeshStandardMaterial({
        color: new THREE.Color('#8B8B8B'),
        roughness: 0.6,
        metalness: 0.3,
        transparent: true,
        opacity: 0.7,
        side: THREE.DoubleSide
      });

      if (shouldPlaceFront || shouldPlaceDefaultFront) {
        const guardFront = new THREE.Mesh(guardGeometry, guardMaterial);
        guardFront.position.set(
          frontGutterX,
          rightHeight + ROOF_THICKNESS - gutterDef.height * 0.1,
          -width / 2 - gutterDef.width / 2
        );
        guardFront.rotation.set(rotationX, 0, rotationZ);
        guttersAndDownpipesGroup.add(guardFront);
      }

      if (shouldPlaceFrontGutter) {
        const frontGuardGeometry = createGutterGuardGeometry(gutterType, width, gutterGuardType);
        if (frontGuardGeometry) {
          const guardFrontNew = new THREE.Mesh(frontGuardGeometry, guardMaterial);
          const frontGutterHeight = (frontLeftHeight + frontRightHeight) / 2;
          // Calculate X adjustment to match front posts movement
          const xAdjustment = -(pitchAngle * 0.002);
          guardFrontNew.position.set(
            xAdjustment,
            frontGutterHeight + ROOF_THICKNESS - gutterDef.height * 0.1,
            -width/2
          );
          guardFrontNew.rotation.y = Math.PI / 2;
          guttersAndDownpipesGroup.add(guardFrontNew);
        }
      }

      if (shouldPlaceLeft) {
        const guardLeft = new THREE.Mesh(guardGeometry, guardMaterial);
        guardLeft.position.set(
          leftGutterX,
          leftHeight + ROOF_THICKNESS - gutterDef.height * 0.1,
          -width / 2 + gutterDef.width - leftGutterZAdjustment
        );
        guardLeft.rotation.set(rotationX, 0, rotationZ);
        guttersAndDownpipesGroup.add(guardLeft);
      }

      if (shouldPlaceRight) {
        const guardRight = new THREE.Mesh(guardGeometry, guardMaterial);
        guardRight.position.set(
          rightGutterX,
          rightHeight + ROOF_THICKNESS - gutterDef.height * 0.1,
          width / 2 + gutterDef.width * 1.5 - rightGutterZAdjustment
        );
        guardRight.rotation.set(rotationX, 0, rotationZ);
        guttersAndDownpipesGroup.add(guardRight);
      }

      if (shouldPlaceBack) {
        const backGuardGeometry = createGutterGuardGeometry(gutterType, width, gutterGuardType);
        if (backGuardGeometry) {
          const guardBack = new THREE.Mesh(backGuardGeometry, guardMaterial);
          guardBack.position.set(
            -length/1.9,
            rightHeight + ROOF_THICKNESS - gutterDef.height * 0.1,
            -width / 2 - gutterDef.width / 2
          );
          guardBack.rotation.set(rotationX, 0, rotationZ);
          guttersAndDownpipesGroup.add(guardBack);
        }
      }
    }
  }

  if (downpipeEnabled) {
    const downpipeType = designConfig?.gutters?.downpipe?.type || '100mm x 75mm Square Downpipe (steel)';
    const downpipeColor = designConfig?.gutters?.downpipe?.color || '#D9D9D9';
    const spec = DOWNPIPE_TYPES[downpipeType as keyof typeof DOWNPIPE_TYPES];
    const isRound = spec?.isRound || false;

    // Create texture for round downpipes to hide segment lines
    const downpipeTexture = createDownpipeTexture(downpipeColor, isRound);

    const downpipeMaterial = new THREE.MeshStandardMaterial({
      color: new THREE.Color(downpipeColor),
      map: downpipeTexture,
      roughness: 0.4,
      metalness: 0.6,
      side: THREE.DoubleSide,
      wireframe: isWireframe,
    });

    const heightAdjustment = getDownpipeHeightAdjustment(gutterType);
    const rightDownpipeGeometry = createDownpipeGeometry(downpipeType, rightHeight - 0.1 + heightAdjustment);
    const leftDownpipeGeometry = createDownpipeGeometry(downpipeType, leftHeight - 0.15 + heightAdjustment);
    const frontDownpipeGeometry = createDownpipeGeometry(downpipeType, (frontLeftHeight + frontRightHeight) / 2 - 0.19 + heightAdjustment);
    const elbowGeometry = createElbowGeometry(downpipeType);

    if (rightDownpipeGeometry && elbowGeometry) {
      const spec = DOWNPIPE_TYPES[downpipeType as keyof typeof DOWNPIPE_TYPES];
      const offset = spec.isRound ? spec.radius : spec.width / 2;

      if (shouldPlaceFrontGutter) {
        const frontGutterHeight = (frontLeftHeight + frontRightHeight) / 2;
        // Calculate X adjustment to match front posts movement
        const xAdjustment = -(pitchAngle * 0.002);

        if (frontDownpipeGeometry) {
          const downpipeFrontLeft = new THREE.Mesh(frontDownpipeGeometry, downpipeMaterial);
          downpipeFrontLeft.position.set(
            length/2 + xAdjustment + 0.05,
            frontGutterHeight / 2 + heightAdjustment / 2,
            -width/2.05
          );
          guttersAndDownpipesGroup.add(downpipeFrontLeft);

          const elbowFrontLeft = new THREE.Mesh(elbowGeometry, downpipeMaterial);
          elbowFrontLeft.position.set(
            length/2 + xAdjustment,
            frontGutterHeight - gutterDef.height,
            -width/2 - gutterDef.width - offset
          );
          elbowFrontLeft.rotation.set(Math.PI / 2, 0, 0);
          // guttersAndDownpipesGroup.add(elbowFrontLeft);

          const downpipeFrontRight = new THREE.Mesh(frontDownpipeGeometry, downpipeMaterial);
          downpipeFrontRight.position.set(
            length/2 + xAdjustment + 0.05,
            frontGutterHeight / 2 + heightAdjustment / 2,
            width/2.05
          );
          guttersAndDownpipesGroup.add(downpipeFrontRight);

          const elbowFrontRight = new THREE.Mesh(elbowGeometry, downpipeMaterial);
          elbowFrontRight.position.set(
            length/2 + xAdjustment,
            frontGutterHeight - gutterDef.height,
            width/2 + gutterDef.width + offset
          );
          elbowFrontRight.rotation.set(Math.PI / 2, 0, 0);
          // guttersAndDownpipesGroup.add(elbowFrontRight);
        }
      }

      if (shouldPlaceLeft) {
        const leftGutterHeight = leftHeight;
        const downpipeLeft1 = new THREE.Mesh(leftDownpipeGeometry, downpipeMaterial);
        downpipeLeft1.position.set(
          -length / 2 ,
          leftGutterHeight / 2 + heightAdjustment / 2,
          width / 2 +0.04 - leftGutterZAdjustment
        );
        guttersAndDownpipesGroup.add(downpipeLeft1);

        const elbowLeft1 = new THREE.Mesh(elbowGeometry, downpipeMaterial);
        elbowLeft1.position.set(
          -length / 2 - WALL_THICKNESS / 2 - offset,
          leftGutterHeight - gutterDef.height,
          -width / 2 + gutterDef.width - offset
        );
        elbowLeft1.rotation.set(Math.PI / 2 + rotationX, 0, Math.PI / 2);
        // guttersAndDownpipesGroup.add(elbowLeft1);

        const downpipeLeft2 = new THREE.Mesh(leftDownpipeGeometry, downpipeMaterial);
        downpipeLeft2.position.set(
          length / 2 -0.1,
          leftGutterHeight / 2 + heightAdjustment / 2,
          width / 2 + 0.04 - leftGutterZAdjustment
        );
        guttersAndDownpipesGroup.add(downpipeLeft2);

        const elbowLeft2 = new THREE.Mesh(elbowGeometry, downpipeMaterial);
        elbowLeft2.position.set(
          length / 2 + WALL_THICKNESS / 2 + offset,
          leftGutterHeight - gutterDef.height,
          -width / 2 + gutterDef.width - offset
        );
        elbowLeft2.rotation.set(Math.PI / 2 + rotationX, 0, Math.PI / 2);
        // guttersAndDownpipesGroup.add(elbowLeft2);
      }

      if (shouldPlaceRight) {
        const rightGutterHeight = rightHeight;
        const downpipeRight1 = new THREE.Mesh(rightDownpipeGeometry, downpipeMaterial);
        downpipeRight1.position.set(
          -length / 2 +0.09,
          rightGutterHeight / 2 + heightAdjustment / 2,
          -width / 2 - 0.05 - rightGutterZAdjustment
        );
        guttersAndDownpipesGroup.add(downpipeRight1);

        const elbowRight1 = new THREE.Mesh(elbowGeometry, downpipeMaterial);
        elbowRight1.position.set(
          -length / 2 - WALL_THICKNESS / 2 - offset,
          rightGutterHeight - gutterDef.height,
          width / 2 + gutterDef.width + offset
        );
        elbowRight1.rotation.set(Math.PI / 2 + rotationX, 0, Math.PI / 2);
        // guttersAndDownpipesGroup.add(elbowRight1);

        const downpipeRight2 = new THREE.Mesh(rightDownpipeGeometry, downpipeMaterial);
        downpipeRight2.position.set(
          length / 2 -0.12,
          rightGutterHeight / 2 + heightAdjustment / 2,
          -width / 2 - 0.05 - rightGutterZAdjustment
        );
        guttersAndDownpipesGroup.add(downpipeRight2);

        const elbowRight2 = new THREE.Mesh(elbowGeometry, downpipeMaterial);
        elbowRight2.position.set(
          length / 2 + WALL_THICKNESS / 2 + offset,
          rightGutterHeight - gutterDef.height,
          width / 2 + gutterDef.width + offset
        );
        elbowRight2.rotation.set(Math.PI / 2 + rotationX, 0, Math.PI / 2);
        // guttersAndDownpipesGroup.add(elbowRight2);
      }

      if (width > 3 && (shouldPlaceLeft && shouldPlaceRight)) {
        const centerHeight = Math.min(rightHeight, leftHeight);
        const centerDownpipeGeometry = createDownpipeGeometry(downpipeType, centerHeight - 0.1 + heightAdjustment);
        if (centerDownpipeGeometry) {
          const centerDownpipe = new THREE.Mesh(centerDownpipeGeometry, downpipeMaterial);
          centerDownpipe.position.set(
            -length / 2 - WALL_THICKNESS / 2 - offset,
            centerHeight / 2 + heightAdjustment / 2,
            0
          );
          guttersAndDownpipesGroup.add(centerDownpipe);

          const centerElbow = new THREE.Mesh(elbowGeometry, downpipeMaterial);
          centerElbow.position.set(
            -length / 2 - WALL_THICKNESS / 2 - offset,
            centerHeight - gutterDef.height,
            0
          );
          centerElbow.rotation.set(Math.PI / 2 + rotationX, 0, Math.PI / 2);
          guttersAndDownpipesGroup.add(centerElbow);
        }
      }
    }
  }

  addBackSideDrainage(scene, designConfig, length, width, height, guttersAndDownpipesGroup);

  scene.add(guttersAndDownpipesGroup);
};

// Helper function to calculate gutter parameters based on roof configuration
const calculateGutterParams = (
  config: DesignConfig,
  length: number,
  width: number,
  height: number
): {
  leftHeight: number;
  rightHeight: number;
  frontLeftHeight: number;
  frontRightHeight: number;
  backLeftHeight: number;
  backRightHeight: number;
  rotationX: number;
  rotationZ: number;
  overallHeightAdjustment: number;
} => {
  let pitchAngle = config?.shape?.dimensions?.pitchAngle || 0;
  const roofType = config?.shape?.roofType || 'Flat Roof';
  const orientation = config?.shape?.orientation || 'Projection';
  const reverseFall = config?.shape?.reverseFall || false;

  // Scale the pitch angle for flat roofs to make 25° slider value correspond to 8° visual tilt
  if (roofType === 'Flat Roof') {
    const MAX_SLIDER_PITCH = 25;
    const MAX_VISUAL_PITCH = 8;
    pitchAngle = pitchAngle * (MAX_VISUAL_PITCH / MAX_SLIDER_PITCH);
  }
  const pitchRadians = THREE.MathUtils.degToRad(pitchAngle);

  // Initialize all corner heights
  let leftHeight = height;
  let rightHeight = height;
  let frontLeftHeight = height;
  let frontRightHeight = height;
  let backLeftHeight = height;
  let backRightHeight = height;
  let rotationX = 0;
  let rotationZ = 0;
  let overallHeightAdjustment = 0;

  if (roofType === 'Flat Roof' && pitchAngle > 0) {
    if (orientation === 'Projection') {
      const rise = length * Math.tan(pitchRadians);
      if (reverseFall) {
        frontLeftHeight += rise;
        frontRightHeight += rise;
      } else {
        frontLeftHeight -= rise;
        frontRightHeight -= rise;
      }
      leftHeight = backLeftHeight;
      rightHeight = backRightHeight;
      rotationZ = reverseFall ? pitchRadians : -pitchRadians;

      console.log('Projection Height Calculation:', {
        originalHeight: height,
        pitchAngle,
        pitchRadians,
        length,
        rise,
        reverseFall,
        frontLeftHeight,
        frontRightHeight,
        backLeftHeight,
        backRightHeight,
        leftHeight,
        rightHeight
      });
    } else if (orientation === 'Parallel Left') {
      const rise = width * Math.tan(pitchRadians);
      backRightHeight = height;
      frontRightHeight = height;
      backLeftHeight = height - rise;
      frontLeftHeight = height - rise;
      leftHeight = backLeftHeight;
      rightHeight = backRightHeight;
      rotationX = pitchRadians;

      console.log('Parallel Left Height Calculation:', {
        originalHeight: height,
        pitchAngle,
        pitchRadians,
        width,
        rise,
        backLeftHeight,
        frontLeftHeight,
        backRightHeight,
        frontRightHeight,
        leftHeight,
        rightHeight
      });
    } else if (orientation === 'Parallel Right') {
      const rise = width * Math.tan(pitchRadians);
      backLeftHeight = height;
      frontLeftHeight = height;
      backRightHeight = height - rise;
      frontRightHeight = height - rise;
      leftHeight = backLeftHeight;
      rightHeight = backRightHeight;
      rotationX = -pitchRadians;

      console.log('Parallel Right Height Calculation:', {
        originalHeight: height,
        pitchAngle,
        pitchRadians,
        width,
        rise,
        backLeftHeight,
        frontLeftHeight,
        backRightHeight,
        frontRightHeight,
        leftHeight,
        rightHeight
      });
    }
  }

  return {
    leftHeight,
    rightHeight,
    frontLeftHeight,
    frontRightHeight,
    backLeftHeight,
    backRightHeight,
    rotationX,
    rotationZ,
    overallHeightAdjustment
  };
};

// Function to add back-side drainage considerations
const addBackSideDrainage = (
  scene: THREE.Scene,
  designConfig: DesignConfig,
  length: number,
  width: number,
  height: number,
  guttersAndDownpipesGroup: THREE.Group
) => {
  const roofType = designConfig?.shape?.roofType || 'Flat Roof';
  const orientation = designConfig?.shape?.orientation || 'Projection';

  if (roofType !== 'Flat Roof' && orientation === 'Projection') {
    const drainageGeometry = new THREE.CylinderGeometry(0.02, 0.02, 0.1, 8);
    const drainageMaterial = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#666666'),
      roughness: 0.8,
      metalness: 0.2
    });

    const drainageOutlet = new THREE.Mesh(drainageGeometry, drainageMaterial);
    drainageOutlet.position.set(
      0,
      height + ROOF_THICKNESS + 0.05,
      -width / 2 - 0.1
    );
    guttersAndDownpipesGroup.add(drainageOutlet);
  }
};

// Function to create gutters and downpipes for gable roofs
const createGableRoofGutters = (
  scene: THREE.Scene,
  designConfig: DesignConfig,
  guttersAndDownpipesGroup: THREE.Group
) => {
  const originalLength = designConfig?.shape?.dimensions?.length / 1000 || 2;
  const originalWidth = designConfig?.shape?.dimensions?.width / 1000 || 1.5;
  const baseHeight = designConfig?.shape?.dimensions?.height / 1000 || 0.8;
  const orientation = designConfig?.shape?.orientation || 'Projection';
  const isParallel = orientation === 'Parallel';

  // Swap dimensions for parallel orientation
  const length = isParallel ? originalWidth : originalLength;
  const width = isParallel ? originalLength : originalWidth;

  const beamHeight = 0.1;
  const heightFactor = 0.28672;
  const eaveHeight = baseHeight + beamHeight;
  const halfSpan = width / 2;
  const gableRise = eaveHeight * heightFactor;
  const gableAngle = Math.atan(gableRise / halfSpan);
  const slopedLength = Math.sqrt(halfSpan * halfSpan + gableRise * gableRise);

  const gutterType = designConfig?.gutters?.type || 'Ezifit Gutter Slotted';
  const gutterDef = GUTTER_TYPES[gutterType as keyof typeof GUTTER_TYPES];
  if (!gutterDef) return;

  const gutterColor = designConfig?.gutters?.color || '#D9D9D9';
  const downpipeEnabled = designConfig?.gutters?.downpipe?.autoAdd !== false;
  const downpipeType = designConfig?.gutters?.downpipe?.type || '100mm x 75mm Square Downpipe (steel)';
  const downpipeColor = designConfig?.gutters?.downpipe?.color || '#D9D9D9';
  const isWireframe = designConfig.layers?.guttersAndDownpipes === 'line';

  // Create gutter material
  const gutterMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color(gutterColor),
    roughness: 0.2,
    metalness: 0.9,
    side: THREE.DoubleSide,
    wireframe: isWireframe,
  });

  // Create downpipe material with texture for round downpipes
  const spec = DOWNPIPE_TYPES[downpipeType as keyof typeof DOWNPIPE_TYPES];
  const isRound = spec?.isRound || false;
  const downpipeTexture = createDownpipeTexture(downpipeColor, isRound);

  const downpipeMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color(downpipeColor),
    map: downpipeTexture,
    roughness: 0.4,
    metalness: 0.6,
    side: THREE.DoubleSide,
    wireframe: isWireframe,
  });

  // Create gutter shape extruded along X (length)
  const gutterShape = gutterDef.shape();
  const extrudeSettings = {
    depth: length,
    bevelEnabled: false, // No beveling for sharp open box edges
    curveSegments: 4 // Reduced segments for minimal appearance
  };
  const gutterGeometry = new THREE.ExtrudeGeometry(gutterShape, extrudeSettings);
  const rotatedGutterGeometry = gutterGeometry.clone();
  rotatedGutterGeometry.rotateY(Math.PI / 2);

  // Place gutters directly above downpipes
  const downpipeTopY = eaveHeight - 0.2;

  // Check if we have hip ends (left or right gable end is 'Hip')
  const hasHipEnds = designConfig?.shape?.gableStyles?.left === 'Hip' ||
                     designConfig?.shape?.gableStyles?.right === 'Hip';

  // Front gutter (along the front edge of the roof) - only for hip ends
  if (hasHipEnds) {
    const frontGutterExtrudeSettings = {
      depth: width,
    bevelEnabled: false, // No beveling for sharp open box edges
    curveSegments: 4 // Reduced segments for minimal appearance
    };
    const frontGutterGeometry = new THREE.ExtrudeGeometry(gutterShape, frontGutterExtrudeSettings);
    const frontGutter = new THREE.Mesh(frontGutterGeometry, gutterMaterial);
    frontGutter.position.set(
      length / 2,
      downpipeTopY,
      -halfSpan
    );
    guttersAndDownpipesGroup.add(frontGutter);
  }

  // Left panel gutter (aligned with left downpipes) - hide in parallel mode
  if (!isParallel) {
    // For gable roof, use opposite side cut (back wall cut, front wall taller)
    const leftGutterShape = gutterDef.shape(false, false); // Use opposite side cut for gable
    const leftGutterExtrudeSettings = {
      depth: length,
      bevelEnabled: false,
      curveSegments: 4
    };
    const leftGutterGeometry = new THREE.ExtrudeGeometry(leftGutterShape, leftGutterExtrudeSettings);
    const rotatedLeftGutterGeometry = leftGutterGeometry.clone();
    rotatedLeftGutterGeometry.rotateY(Math.PI / 2);

    const leftGutter = new THREE.Mesh(rotatedLeftGutterGeometry, gutterMaterial);
    leftGutter.position.set(
      -length / 2,
      downpipeTopY,
      -halfSpan
    );
    guttersAndDownpipesGroup.add(leftGutter);
  }

  // Right panel gutter (aligned with right downpipes)
  // For gable roof, use opposite side cut (front wall cut, back wall taller)
  const rightGutterShape = gutterDef.shape(true, false); // Use opposite side cut for gable
  const rightGutterExtrudeSettings = {
    depth: length,
    bevelEnabled: false,
    curveSegments: 4
  };
  const rightGutterGeometry = new THREE.ExtrudeGeometry(rightGutterShape, rightGutterExtrudeSettings);
  const rotatedRightGutterGeometry = rightGutterGeometry.clone();
  rotatedRightGutterGeometry.rotateY(Math.PI / 2);

  const rightGutter = new THREE.Mesh(rotatedRightGutterGeometry, gutterMaterial);
  rightGutter.position.set(
    -length / 2,
    downpipeTopY,
    halfSpan + gutterDef.width
  );
  guttersAndDownpipesGroup.add(rightGutter);

  // Back gutter (along the back edge of the roof) - only for hip roofs in parallel mode
  if (isParallel && hasHipEnds) {
    // For hip roof back gutter, use opposite side cut
    const backGutterShape = gutterDef.shape(false, true); // Use opposite side cut for hip back gutter
    const backGutterExtrudeSettings = {
      depth: width,
    bevelEnabled: false, // No beveling for sharp open box edges
    curveSegments: 4 // Reduced segments for minimal appearance
    };
    const backGutterGeometry = new THREE.ExtrudeGeometry(backGutterShape, backGutterExtrudeSettings);
    const backGutter = new THREE.Mesh(backGutterGeometry, gutterMaterial);
    backGutter.position.set(
      -length / 2 - 0.12,
      downpipeTopY ,
      -halfSpan
    );
    guttersAndDownpipesGroup.add(backGutter);
  }

  // Add downpipes if enabled
  if (downpipeEnabled) {
    const heightAdjustment = getDownpipeHeightAdjustment(gutterType);
    const downpipeHeight = downpipeTopY + heightAdjustment;
    const downpipeGeometry = createDownpipeGeometry(downpipeType, downpipeHeight);

    if (downpipeGeometry) {
      // Front gutter downpipes (one at each end) - only for hip ends in projection mode
      if (hasHipEnds && !isParallel) {
        const frontDownpipe1 = new THREE.Mesh(downpipeGeometry, downpipeMaterial);
        frontDownpipe1.position.set(
          length / 2 + 0.05,
          downpipeHeight / 2,
          -width / 2 + 0.05
        );
        guttersAndDownpipesGroup.add(frontDownpipe1);

        const frontDownpipe2 = new THREE.Mesh(downpipeGeometry, downpipeMaterial);
        frontDownpipe2.position.set(
          length / 2 + 0.05,
          downpipeHeight / 2,
          width / 2 - 0.05
        );
        guttersAndDownpipesGroup.add(frontDownpipe2);
      }

      // Left gutter downpipes (one at each end) - hide in parallel mode and hip roofs
      if (!isParallel && !hasHipEnds) {
        const leftDownpipe1 = new THREE.Mesh(downpipeGeometry, downpipeMaterial);
        leftDownpipe1.position.set(
          -length / 2 + 0.05,
          downpipeHeight / 2,
          -halfSpan - 0.05
        );
        guttersAndDownpipesGroup.add(leftDownpipe1);

        const leftDownpipe2 = new THREE.Mesh(downpipeGeometry, downpipeMaterial);
        leftDownpipe2.position.set(
          length / 2.05,
          downpipeHeight / 2,
          -halfSpan - 0.05
        );
        guttersAndDownpipesGroup.add(leftDownpipe2);
      }

      // Right gutter downpipes (one at each end) - hide for hip roofs in projection mode
      if (!hasHipEnds || isParallel) {
        const rightDownpipe1 = new THREE.Mesh(downpipeGeometry, downpipeMaterial);
        rightDownpipe1.position.set(
          -length / 2.05,
          downpipeHeight / 2,
          halfSpan + 0.05
        );
        guttersAndDownpipesGroup.add(rightDownpipe1);

        const rightDownpipe2 = new THREE.Mesh(downpipeGeometry, downpipeMaterial);
        rightDownpipe2.position.set(
          length / 2.05,
          downpipeHeight / 2,
          halfSpan + 0.05
        );
        guttersAndDownpipesGroup.add(rightDownpipe2);
      }

      // Back gutter downpipes (one at each end) - only for hip roofs in parallel mode
      if (isParallel && hasHipEnds) {
        const backDownpipe1 = new THREE.Mesh(downpipeGeometry, downpipeMaterial);
        backDownpipe1.position.set(
          -length / 2 - 0.05,
          downpipeHeight / 2,
          -width / 2 + 0.05
        );
        // guttersAndDownpipesGroup.add(backDownpipe1);

        const backDownpipe2 = new THREE.Mesh(downpipeGeometry, downpipeMaterial);
        backDownpipe2.position.set(
          -length / 2 - 0.05,
          downpipeHeight / 2,
          width / 2 - 0.05
        );
        // guttersAndDownpipesGroup.add(backDownpipe2);
      }
    }
  }

  // Apply rotation for parallel orientation
  if (isParallel) {
    guttersAndDownpipesGroup.rotation.y = Math.PI / 2;
  }

  scene.add(guttersAndDownpipesGroup);
};
