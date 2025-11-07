import * as THREE from 'three';

export const drawGrid = (scene: THREE.Scene, canvasWidth: number, canvasHeight: number, scale: number) => {
    // Professional grid system with major and minor lines
    const majorGridSize = 1.0 * scale; // 1 meter major grid
    const minorGridSize = 0.2 * scale; // 0.2 meter minor grid
    
    // Professional grid colors
    const majorGridColor = new THREE.Color('#d0d0d0');
    const minorGridColor = new THREE.Color('#f0f0f0');
    
    const majorGridMaterial = new THREE.LineBasicMaterial({ 
        color: majorGridColor,
        linewidth: 1,
        transparent: true,
        opacity: 0.8
    });
    const minorGridMaterial = new THREE.LineBasicMaterial({ 
        color: minorGridColor,
        linewidth: 1,
        transparent: true,
        opacity: 0.5
    });
    
    const gridExtentX = canvasWidth * 2;
    const gridExtentY = canvasHeight * 2;
    
    // Draw minor grid lines (lighter, more frequent)
    for (let x = -gridExtentX / 2; x <= gridExtentX / 2; x += minorGridSize) {
        const points = [
            new THREE.Vector3(x + canvasWidth / 2, -gridExtentY / 2 + canvasHeight / 2, -2),
            new THREE.Vector3(x + canvasWidth / 2, gridExtentY / 2 + canvasHeight / 2, -2),
        ];
        const geometry = new THREE.BufferGeometry().setFromPoints(points);
        const line = new THREE.Line(geometry, minorGridMaterial);
        scene.add(line);
    }
    
    for (let y = -gridExtentY / 2; y <= gridExtentY / 2; y += minorGridSize) {
        const points = [
            new THREE.Vector3(-gridExtentX / 2 + canvasWidth / 2, y + canvasHeight / 2, -2),
            new THREE.Vector3(gridExtentX / 2 + canvasWidth / 2, y + canvasHeight / 2, -2),
        ];
        const geometry = new THREE.BufferGeometry().setFromPoints(points);
        const line = new THREE.Line(geometry, minorGridMaterial);
        scene.add(line);
    }
    
    // Draw major grid lines (darker, less frequent)
    for (let x = -gridExtentX / 2; x <= gridExtentX / 2; x += majorGridSize) {
        const points = [
            new THREE.Vector3(x + canvasWidth / 2, -gridExtentY / 2 + canvasHeight / 2, -1),
            new THREE.Vector3(x + canvasWidth / 2, gridExtentY / 2 + canvasHeight / 2, -1),
        ];
        const geometry = new THREE.BufferGeometry().setFromPoints(points);
        const line = new THREE.Line(geometry, majorGridMaterial);
        scene.add(line);
    }
    
    for (let y = -gridExtentY / 2; y <= gridExtentY / 2; y += majorGridSize) {
        const points = [
            new THREE.Vector3(-gridExtentX / 2 + canvasWidth / 2, y + canvasHeight / 2, -1),
            new THREE.Vector3(gridExtentX / 2 + canvasWidth / 2, y + canvasHeight / 2, -1),
        ];
        const geometry = new THREE.BufferGeometry().setFromPoints(points);
        const line = new THREE.Line(geometry, majorGridMaterial);
        scene.add(line);
    }
}; 