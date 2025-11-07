import * as THREE from 'three';

// Slide the roof back so its back edge kisses the wall face.
// Works regardless of whether your "back" is along X or Z.
export function alignRoofBackToWall(scene: THREE.Scene, roofGroup: THREE.Object3D, wall: THREE.Object3D) {
  roofGroup.updateMatrixWorld(true);
  wall.updateMatrixWorld(true);

  const roofBox = new THREE.Box3().setFromObject(roofGroup);
  const wallBox = new THREE.Box3().setFromObject(wall);
  const eps = 0.001; // 1 mm gap to avoid z-fighting

  const candidates = [
    { axis: 'x' as const, delta: wallBox.max.x - roofBox.min.x }, // roof -X to wall +X
    { axis: 'x' as const, delta: wallBox.min.x - roofBox.max.x }, // roof +X to wall -X
    { axis: 'z' as const, delta: wallBox.max.z - roofBox.min.z },
    { axis: 'z' as const, delta: wallBox.min.z - roofBox.max.z },
  ];
  let best = candidates[0];
  for (const c of candidates) if (Math.abs(c.delta) < Math.abs(best.delta)) best = c;

  if (best.axis === 'x') roofGroup.position.x += best.delta - Math.sign(best.delta) * eps;
  else roofGroup.position.z += best.delta - Math.sign(best.delta) * eps;

  roofGroup.updateMatrixWorld(true);
}

// Make the wall 500 mm taller and lift a little so it visually meets the roof.
// Keeps textures/materials unchanged.
export function raiseAndExtendWallToRoofBy(scene: THREE.Scene, wall: THREE.Object3D, mm: number, extraLift = 0.02) {
  wall.updateMatrixWorld(true);
  const wallBox = new THREE.Box3().setFromObject(wall);

  const currentHeight = wallBox.max.y - wallBox.min.y;
  const delta = (mm / 1000); // to meters
  if (currentHeight <= 0) return;

  // Lift slightly so the bottom doesn't sink into the floor after scaling
  wall.position.y += extraLift;

  // Increase height by 500mm, scaling about the base (approximately)
  const newHeight = currentHeight + delta;
  const scaleY = newHeight / currentHeight;

  // Shift by half the increase so the base mostly stays put
  wall.position.y += delta / 2;
  wall.scale.y *= scaleY;

  wall.updateMatrixWorld(true);
}
