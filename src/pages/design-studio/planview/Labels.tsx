import * as THREE from 'three';
import { MeasurementLine } from './Types';

export const drawLabels = (
    scene: THREE.Scene,
    designConfig: any,
    canvasOffsetX: number,
    canvasOffsetY: number,
    designWidth: number,
    designHeight: number,
    eaveWidth: number,
    scale: number,
    measurementLines: MeasurementLine[],
    showLabels: boolean
) => {
    if (!showLabels) return [];

    const labels: any[] = [];
    const labelMaterial = new THREE.LineBasicMaterial({ 
        color: '#2c3e50',
        linewidth: 1,
        transparent: true,
        opacity: 0.9
    });
    const wallThickness = 0.1; // in meters


    // Additional Labels
    const fasciaType = designConfig.beams.fascia.type || 'Standard';
    const pitch = designConfig.roof.pitch || 2;
    const roofMaterial = designConfig.roofing.material || 'FLATDEK 310';
    const roofSpan = designConfig.roofing.span || 'Non Trafficable';
    const roofThickness = '3142mm'; // Hardcoded as per reference


    // Slope label (e.g., "2°")
    const slopeLabelX = canvasOffsetX + (designWidth * scale) / 2;
    const slopeLabelY = canvasOffsetY + (designHeight * scale) / 2 - 20;
    labels.push({ id: 'slope', x: slopeLabelX, y: slopeLabelY, text: `${pitch}°` });

    // Roof material label (e.g., "FLATDEK 310 (Non Trafficable) (3142mm)")
    const roofLabelX = canvasOffsetX + (designWidth * scale) / 2;
    const roofLabelY = canvasOffsetY + (designHeight * scale) / 2 + 40;
    labels.push({ id: 'roof-material', x: roofLabelX, y: roofLabelY, text: `${roofMaterial} (${roofSpan}) (${roofThickness})` });

    // Fascia label (e.g., "TIMBER FASCIA* (R/C/W/ CONT110 @ 600MM cts)")
    const fasciaLabelX = canvasOffsetX + (designWidth * scale) / 2;
    const fasciaLabelY = canvasOffsetY + designHeight * scale + 40;
    labels.push({ id: 'fascia', x: fasciaLabelX, y: fasciaLabelY, text: `${fasciaType.toUpperCase()} FASCIA* (R/C/W/ CONT110 @ 600MM cts)` });

    // Existing Gutter label (for wall)
    const gutterLabelX = canvasOffsetX - (eaveWidth + wallThickness) * scale - 40;
    const gutterLabelY = canvasOffsetY + designHeight * scale + 20;
    labels.push({ id: 'existing-gutter', x: gutterLabelX, y: gutterLabelY, text: 'EXISTING GUTTER' });

    // Structural elements labels (only show if beams layer is enabled)
    if (designConfig.layers?.beamsAndPosts && designConfig.layers?.beamsAndPosts !== false) {
        const roofType = designConfig?.shape?.roofType || 'Flat Roof';
        
        if (roofType === 'Flat Roof') {
            // Rafters label
            const raftersLabelX = canvasOffsetX + designWidth * scale / 2;
            const raftersLabelY = canvasOffsetY - 30;
            labels.push({ id: 'rafters-label', x: raftersLabelX, y: raftersLabelY, text: 'RAFTERS' });
            
            // Battens label
            const battensLabelX = canvasOffsetX - 30;
            const battensLabelY = canvasOffsetY + designHeight * scale / 2;
            labels.push({ id: 'battens-label', x: battensLabelX, y: battensLabelY, text: 'BATTENS', vertical: true });
        } else if (roofType === 'Gable Roof') {
            // Gable Rafters label
            const gableRaftersLabelX = canvasOffsetX + designWidth * scale / 2;
            const gableRaftersLabelY = canvasOffsetY - 30;
            labels.push({ id: 'gable-rafters-label', x: gableRaftersLabelX, y: gableRaftersLabelY, text: 'GABLE RAFTERS' });
            
            // Gable Batten label
            const gableBattenLabelX = canvasOffsetX + designWidth * scale / 2;
            const gableBattenLabelY = canvasOffsetY + designHeight * scale / 2;
            labels.push({ id: 'gable-batten-label', x: gableBattenLabelX, y: gableBattenLabelY, text: 'GABLE BATTEN' });
        }
        
        // Posts label
        const postsLabelX = canvasOffsetX + designWidth * scale / 2;
        const postsLabelY = canvasOffsetY + designHeight * scale + 30;
        labels.push({ id: 'posts-label', x: postsLabelX, y: postsLabelY, text: 'POSTS' });
        
        // Fascia label
        const fasciaLabelX = canvasOffsetX - 30;
        const fasciaLabelY = canvasOffsetY - 30;
        labels.push({ id: 'fascia-label', x: fasciaLabelX, y: fasciaLabelY, text: 'FASCIA BEAMS' });
    }

    // Downpipe (DP) labels
    const downpipes = [
        { x: canvasOffsetX + designWidth * scale + (0.127 * scale) / 2, y: canvasOffsetY + designHeight * scale, offsetY: 20 },
        { x: canvasOffsetX - (0.127 * scale) / 2, y: canvasOffsetY, offsetY: -20 },
    ];
    downpipes.forEach((dp, index) => {
        const dpLabelX = dp.x;
        const dpLabelY = dp.y + dp.offsetY;
        labels.push({ id: `downpipe-${index}`, x: dpLabelX, y: dpLabelY, text: 'DP' });
    });

    // Footer note
    const footerNoteX = canvasOffsetX + (designWidth * scale) / 2;
    const footerNoteY = canvasOffsetY + designHeight * scale + 80;
    labels.push({ id: 'footer-note', x: footerNoteX, y: footerNoteY });

    return labels;
}; 