import * as THREE from 'three';
import { DesignConfig } from '../featurespanel/types';

export const createFootings = (scene: THREE.Scene, designConfig: DesignConfig) => {
    const length = designConfig?.shape?.dimensions?.length / 1000 || 2;
    const width = designConfig?.shape?.dimensions?.width / 1000 || 1.5;
    const wallThickness = 0.1;

    // Check if footings layer is visible
    const footingLayer = designConfig.layers?.footing;
    if (!footingLayer || footingLayer === (false as any)) {
        return null;
    }

    const is3DView = footingLayer === '3d';
    const isWireframe = footingLayer === 'line';

    const footingsGroup = new THREE.Group();

    // Create footings at each corner - positioned underground
    const footingPositions = [
        { x: -length / 2 - wallThickness / 2, z: -width / 2 }, // Back left
        { x: -length / 2 - wallThickness / 2, z: width / 2 }, // Back right
        { x: length / 2 - wallThickness / 2, z: -width / 2 }, // Front left
        { x: length / 2 - wallThickness / 2, z: width / 2 }, // Front right
    ];

    if (is3DView || isWireframe) {
        // Create material for footings only
        const footingMaterial = new THREE.MeshStandardMaterial({
            color: new THREE.Color('#8B4513'), // Brown color for concrete
            roughness: 0.8,
            metalness: 0.1,
            wireframe: isWireframe,
        });

        footingPositions.forEach((pos) => {
            // Create truncated pyramid base (footing)
            const baseWidth = 0.4; // Bottom width
            const baseDepth = 0.4; // Bottom depth
            const footingHeight = 0.3; // Height of the footing base

            // Create the footing geometry (simple box for now, can be enhanced to true truncated pyramid)
            const footingGeometry = new THREE.BoxGeometry(baseWidth, footingHeight, baseDepth);
            const footing = new THREE.Mesh(footingGeometry, footingMaterial);
            
            // Position footing underground
            footing.position.set(pos.x, -footingHeight / 2, pos.z);
            footingsGroup.add(footing);
        });
    } else {
        // Line View - Create wireframe structure for footings only
        const lineMaterial = new THREE.LineBasicMaterial({ color: 0x000000 });

        footingPositions.forEach((pos) => {
            // Footing dimensions
            const baseWidth = 0.4;
            const baseDepth = 0.4;
            const footingHeight = 0.3;

            // Create wireframe for footing (truncated pyramid base)
            const footingLines = [
                // Bottom face
                [new THREE.Vector3(pos.x - baseWidth/2, -footingHeight, pos.z - baseDepth/2), new THREE.Vector3(pos.x + baseWidth/2, -footingHeight, pos.z - baseDepth/2)],
                [new THREE.Vector3(pos.x + baseWidth/2, -footingHeight, pos.z - baseDepth/2), new THREE.Vector3(pos.x + baseWidth/2, -footingHeight, pos.z + baseDepth/2)],
                [new THREE.Vector3(pos.x + baseWidth/2, -footingHeight, pos.z + baseDepth/2), new THREE.Vector3(pos.x - baseWidth/2, -footingHeight, pos.z + baseDepth/2)],
                [new THREE.Vector3(pos.x - baseWidth/2, -footingHeight, pos.z + baseDepth/2), new THREE.Vector3(pos.x - baseWidth/2, -footingHeight, pos.z - baseDepth/2)],
                
                // Top face
                [new THREE.Vector3(pos.x - baseWidth/2, 0, pos.z - baseDepth/2), new THREE.Vector3(pos.x + baseWidth/2, 0, pos.z - baseDepth/2)],
                [new THREE.Vector3(pos.x + baseWidth/2, 0, pos.z - baseDepth/2), new THREE.Vector3(pos.x + baseWidth/2, 0, pos.z + baseDepth/2)],
                [new THREE.Vector3(pos.x + baseWidth/2, 0, pos.z + baseDepth/2), new THREE.Vector3(pos.x - baseWidth/2, 0, pos.z + baseDepth/2)],
                [new THREE.Vector3(pos.x - baseWidth/2, 0, pos.z + baseDepth/2), new THREE.Vector3(pos.x - baseWidth/2, 0, pos.z - baseDepth/2)],
                
                // Vertical edges connecting bottom to top
                [new THREE.Vector3(pos.x - baseWidth/2, -footingHeight, pos.z - baseDepth/2), new THREE.Vector3(pos.x - baseWidth/2, 0, pos.z - baseDepth/2)],
                [new THREE.Vector3(pos.x + baseWidth/2, -footingHeight, pos.z - baseDepth/2), new THREE.Vector3(pos.x + baseWidth/2, 0, pos.z - baseDepth/2)],
                [new THREE.Vector3(pos.x + baseWidth/2, -footingHeight, pos.z + baseDepth/2), new THREE.Vector3(pos.x + baseWidth/2, 0, pos.z + baseDepth/2)],
                [new THREE.Vector3(pos.x - baseWidth/2, -footingHeight, pos.z + baseDepth/2), new THREE.Vector3(pos.x - baseWidth/2, 0, pos.z + baseDepth/2)],
            ];

            // Create lines for footing
            footingLines.forEach(([start, end]) => {
                const points = [start, end];
                const geometry = new THREE.BufferGeometry().setFromPoints(points);
                const line = new THREE.Line(geometry, lineMaterial);
                footingsGroup.add(line);
            });
        });
    }

    scene.add(footingsGroup);
};
