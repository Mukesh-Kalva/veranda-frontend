import * as THREE from 'three';
import { Element } from './Types';
import { createRectElement } from './Utils';
import { create2DGutterProfile } from '../canvas/GuttersAndDownpipes';

export const drawGuttersAndDownpipes = (
    scene: THREE.Scene,
    designConfig: any,
    modelCenterX: number,
    modelCenterY: number,
    designWidth: number,
    designHeight: number,
    scale: number,
    elements: Element[],
    hoveredElement?: string
) => {
    if (!designConfig.layers.guttersAndDownpipes || designConfig.layers.guttersAndDownpipes === false) return;

    const gutterColor = designConfig.gutters.color || '#D9D9D9';
    const gutterType = designConfig.gutters.type || 'Ezifit Gutter Slotted';  // Updated default
    
    // Create 2D profile shape
    const gutterShape = create2DGutterProfile(gutterType, scale);
    if (!gutterShape) return;

    // Create material for 2D view
    const material = new THREE.MeshBasicMaterial({
        color: new THREE.Color(gutterColor),
        side: THREE.DoubleSide
    });

    // Create left gutter
    const leftGutterGeometry = new THREE.ShapeGeometry(gutterShape);
    const leftGutter = new THREE.Mesh(leftGutterGeometry, material);
    leftGutter.position.set(
        modelCenterX - scale * 0.125, // Width of the gutter
        modelCenterY,
        0
    );
    scene.add(leftGutter);
    elements.push({
        id: 'gutter-left',
        type: 'gutter',
        mesh: leftGutter,
        isHovered: hoveredElement === 'gutter-left'
    });

    // Create right gutter (mirrored)
    const rightGutterGeometry = new THREE.ShapeGeometry(gutterShape);
    const rightGutter = new THREE.Mesh(rightGutterGeometry, material);
    rightGutter.position.set(
        modelCenterX + designWidth * scale,
        modelCenterY,
        0
    );
    rightGutter.scale.x = -1; // Mirror the shape
    scene.add(rightGutter);
    elements.push({
        id: 'gutter-right',
        type: 'gutter',
        mesh: rightGutter,
        isHovered: hoveredElement === 'gutter-right'
    });
}; 