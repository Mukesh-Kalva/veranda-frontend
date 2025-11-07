import React, { useState } from 'react';
import * as THREE from 'three';
import { DesignConfig } from './Types';

interface Annotation {
    id: string;
    x: number;
    y: number;
    text: string;
    type: 'note' | 'warning' | 'measurement' | 'material';
    color?: string;
}

interface AnnotationsProps {
    scene: THREE.Scene;
    designConfig: DesignConfig;
    canvasOffsetX: number;
    canvasOffsetY: number;
    scale: number;
    annotations: Annotation[];
    setAnnotations: React.Dispatch<React.SetStateAction<Annotation[]>>;
    isEditing: boolean;
}

export const createAnnotationMarker = (scene: THREE.Scene, x: number, y: number, type: string, color: string = '#ff0000') => {
    // Create a circular marker for the annotation point
    const geometry = new THREE.CircleGeometry(8, 32);
    const material = new THREE.MeshBasicMaterial({
        color: color,
        side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, 1); // Set z to 1 to be above other elements
    scene.add(mesh);

    // Add a pulsating animation effect
    const animate = () => {
        const scale = 1 + 0.2 * Math.sin(Date.now() * 0.005);
        mesh.scale.set(scale, scale, 1);
        requestAnimationFrame(animate);
    };
    animate();

    return mesh;
};

export const Annotations: React.FC<AnnotationsProps> = ({
    scene,
    designConfig,
    canvasOffsetX,
    canvasOffsetY,
    scale,
    annotations,
    setAnnotations,
    isEditing,
}) => {
    const [newAnnotation, setNewAnnotation] = useState<Partial<Annotation> | null>(null);

    // Add a new annotation at the specified position
    const addAnnotation = (x: number, y: number) => {
        if (!isEditing) return;

        setNewAnnotation({
            x,
            y,
            type: 'note',
        });
    };

    // Save the new annotation
    const saveAnnotation = (text: string, type: 'note' | 'warning' | 'measurement' | 'material', color?: string) => {
        if (!newAnnotation) return;

        const annotation: Annotation = {
            id: `annotation-${Date.now()}`,
            x: newAnnotation.x!,
            y: newAnnotation.y!,
            text,
            type,
            color: color || getColorForType(type),
        };

        setAnnotations([...annotations, annotation]);
        createAnnotationMarker(scene, annotation.x, annotation.y, annotation.type, annotation.color);
        setNewAnnotation(null);
    };

    // Delete an annotation
    const deleteAnnotation = (id: string) => {
        setAnnotations(annotations.filter((a) => a.id !== id));
        // Also remove the marker from the scene
        const marker = scene.children.find((child) => child.userData.annotationId === id);
        if (marker) {
            scene.remove(marker);
        }
    };

    // Get color based on annotation type
    const getColorForType = (type: string): string => {
        switch (type) {
            case 'note':
                return '#3498db'; // Blue
            case 'warning':
                return '#e74c3c'; // Red
            case 'measurement':
                return '#2ecc71'; // Green
            case 'material':
                return '#f39c12'; // Orange
            default:
                return '#3498db'; // Default blue
        }
    };

    // Render annotation form for adding new annotations
    const renderAnnotationForm = () => {
        if (!newAnnotation) return null;

        return (
            <div
                className="absolute rounded-md border border-gray-300 bg-white p-4 shadow-lg"
                style={{
                    left: newAnnotation.x,
                    top: newAnnotation.y,
                    transform: 'translate(-50%, -100%)',
                    zIndex: 1000,
                }}
            >
                <textarea className="mb-2 w-full rounded border border-gray-300 p-2" placeholder="Enter annotation text..." rows={3} autoFocus />
                <div className="flex items-center justify-between">
                    <select className="rounded border border-gray-300 p-1">
                        <option value="note">Note</option>
                        <option value="warning">Warning</option>
                        <option value="measurement">Measurement</option>
                        <option value="material">Material</option>
                    </select>
                    <div className="flex space-x-2">
                        <button className="rounded bg-gray-300 px-3 py-1 text-gray-700" onClick={() => setNewAnnotation(null)}>
                            Cancel
                        </button>
                        <button className="rounded bg-blue-500 px-3 py-1 text-white" onClick={() => saveAnnotation('Sample Text', 'note')}>
                            Save
                        </button>
                    </div>
                </div>
            </div>
        );
    };

    return (
        <>
            {/* Render annotation markers */}
            {annotations.map((annotation) => (
                <div
                    key={annotation.id}
                    className="absolute cursor-pointer"
                    style={{
                        left: annotation.x,
                        top: annotation.y,
                        transform: 'translate(-50%, -50%)',
                        zIndex: 100,
                    }}
                >
                    {/* Marker is rendered in the Three.js scene */}
                </div>
            ))}

            {/* Form for adding new annotations */}
            {renderAnnotationForm()}
        </>
    );
};

export default Annotations;
