import * as THREE from 'three';
import { Element } from './Types';

export function darkenColor(hex: string, amount = 0.2): string {
    // Simple darken: reduce each RGB channel
    if (!hex) return '#888888';
    let c = hex.replace('#', '');
    if (c.length === 3) c = c[0]+c[0]+c[1]+c[1]+c[2]+c[2];
    let num = parseInt(c, 16);
    let r = Math.max(0, ((num >> 16) & 0xff) * (1 - amount));
    let g = Math.max(0, ((num >> 8) & 0xff) * (1 - amount));
    let b = Math.max(0, (num & 0xff) * (1 - amount));
    return (1 << 24 | (r << 16) | (g << 8) | b).toString(16).slice(1);
}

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
    'UNDECIDED': '#FFFFFF',
};

export const ROOF_SHEET_WIDTHS = {
    'Ribbed Insulated Roofing 50MM': 1000,
    'Ribbed Insulated Roofing 75MM': 1000,
    'Ribbed Insulated Roofing 100MM': 1000,
    'Ribbed Insulated Roofing 125MM': 1000,
    'Ribbed Insulated Roofing 150MM': 1000,
    'Corrugated Insulated Roofing 50MM': 1000,
    'Corrugated Insulated Roofing 75MM': 1000,
    'Corrugated Insulated Roofing 100MM': 1000,
    'Corrugated Insulated Roofing 125MM': 1000,
    'Corrugated Insulated Roofing 150MM': 1000,
    'V-Line 0.42': 331,
    'V-Line 0.48': 331,
    'Corrugated Colorbond 0.42': 762,
    'Corrugated Colorbond 0.48': 762,
    'Corrugated Polycarbonate': 762,
    'Trimdek Polycarbonate': 762,
    'Trimdek 0.42': 762,
    'Trimdek 0.48': 762,
};

export const createRectElement = (
    scene: THREE.Scene,
    id: string,
    type: string,
    x: number,
    y: number,
    width: number,
    height: number,
    color: string,
    highlightedColor: string,
    hoveredElement?: string
): Element => {
    const geometry = new THREE.PlaneGeometry(width, height);
    
    // Enhanced highlighting for beams, rafters, and battens
    const isHovered = hoveredElement === id;
    const isStructural = ['post', 'fascia', 'rafter', 'batten', 'gable-rafter', 'gable-batten'].includes(type);
    
    // Different opacity and highlighting for structural elements
    const baseOpacity = isStructural ? 0.9 : 0.8;
    const hoverOpacity = isStructural ? 1.0 : 0.9;
    
    const material = new THREE.MeshBasicMaterial({
        color: isHovered ? highlightedColor : color,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: isHovered ? hoverOpacity : baseOpacity
    });
    
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x + width / 2, y + height / 2, isStructural ? 1 : 0); // Structural elements on top
    scene.add(mesh);
    
    // Enhanced edge styling for structural elements
    const edgeGeometry = new THREE.EdgesGeometry(geometry);
    const edgeColor = isStructural ? (isHovered ? '#ff6b35' : '#2c3e50') : '#1a1a1a';
    const edgeWidth = isStructural ? 2 : 1;
    const edgeOpacity = isStructural ? 1.0 : 0.9;
    
    const edgeMaterial = new THREE.LineBasicMaterial({ 
        color: edgeColor,
        linewidth: edgeWidth,
        transparent: true,
        opacity: edgeOpacity
    });
    const edges = new THREE.LineSegments(edgeGeometry, edgeMaterial);
    mesh.add(edges);
    
    return { id, type, x, y, width, height, mesh };
};

export const createCircleElement = (
    scene: THREE.Scene,
    id: string,
    type: string,
    x: number,
    y: number,
    radius: number,
    color: string,
    highlightedColor: string,
    hoveredElement?: string
): Element => {
    const geometry = new THREE.CircleGeometry(radius, 32);
    
    // Enhanced highlighting for structural elements
    const isHovered = hoveredElement === id;
    const isStructural = ['post', 'fascia', 'rafter', 'batten', 'gable-rafter', 'gable-batten'].includes(type);
    
    // Different opacity and highlighting for structural elements
    const baseOpacity = isStructural ? 0.9 : 0.8;
    const hoverOpacity = isStructural ? 1.0 : 0.9;
    
    const material = new THREE.MeshBasicMaterial({
        color: isHovered ? highlightedColor : color,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: isHovered ? hoverOpacity : baseOpacity
    });
    
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, isStructural ? 1 : 0); // Structural elements on top
    scene.add(mesh);
    
    // Enhanced edge styling for structural elements
    const edgeGeometry = new THREE.EdgesGeometry(geometry);
    const edgeColor = isStructural ? (isHovered ? '#ff6b35' : '#2c3e50') : '#1a1a1a';
    const edgeWidth = isStructural ? 2 : 1;
    const edgeOpacity = isStructural ? 1.0 : 0.9;
    
    const edgeMaterial = new THREE.LineBasicMaterial({ 
        color: edgeColor,
        linewidth: edgeWidth,
        transparent: true,
        opacity: edgeOpacity
    });
    const edges = new THREE.LineSegments(edgeGeometry, edgeMaterial);
    mesh.add(edges);
    
    return { id, type, x, y, width: radius * 2, height: radius * 2, mesh };
}; 