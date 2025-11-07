import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { DesignConfig } from './Types';

interface AlternateViewProps {
    designConfig: DesignConfig;
    splitDirection: 'horizontal' | 'vertical';
}

export default function AlternateView({ designConfig, splitDirection }: AlternateViewProps) {
    const mountRef = useRef<HTMLDivElement>(null);
    const sceneRef = useRef<THREE.Scene | null>(null);
    const cameraRef = useRef<THREE.OrthographicCamera | null>(null);
    const rendererRef = useRef<THREE.WebGLRenderer | null>(null);

    // Set dimensions based on split direction
    const baseWidth = 900;
    const baseHeight = 700;
    const width = splitDirection === 'horizontal' ? baseWidth / 2 : baseWidth;
    const height = splitDirection === 'vertical' ? baseHeight / 2 : baseHeight;

    useEffect(() => {
        if (!mountRef.current) return;

        // Initialize Three.js scene
        const scene = new THREE.Scene();
        sceneRef.current = scene;
        scene.background = new THREE.Color('#f8f8f8');

        // Set up orthographic camera - use a different angle for the alternate view
        const aspect = width / height;
        const frustumSize = 1000;
        const camera = new THREE.OrthographicCamera(
            (frustumSize * aspect) / -2,
            (frustumSize * aspect) / 2,
            frustumSize / 2,
            frustumSize / -2,
            0.1,
            1000,
        );

        // Position camera differently for the alternate view
        camera.position.set(0, 100, 0); // Top-down view from above
        camera.lookAt(0, 0, 0);
        cameraRef.current = camera;

        // Initialize renderer
        const renderer = new THREE.WebGLRenderer({ antialias: true });
        rendererRef.current = renderer;
        renderer.setSize(width, height);
        renderer.setPixelRatio(window.devicePixelRatio);
        mountRef.current.appendChild(renderer.domElement);

        // Draw a simple grid that matches the main view
        const gridHelper = new THREE.GridHelper(500, 10, 0x888888, 0xcccccc);
        scene.add(gridHelper);

        // Create a simple representation of the design
        const designWidth = designConfig.shape.dimensions.width / 1000;
        const designLength = designConfig.shape.dimensions.length / 1000;

        // Create a pink structure to represent the design (like in the main view)
        const geometry = new THREE.BoxGeometry(designWidth * 100, 10, designLength * 100);
        const material = new THREE.MeshBasicMaterial({
            color: 0xff99cc, // Pink color to match main view
            transparent: true,
            opacity: 0.7,
            wireframe: false,
        });
        const mesh = new THREE.Mesh(geometry, material);
        scene.add(mesh);

        // Add wireframe
        const wireframe = new THREE.LineSegments(new THREE.EdgesGeometry(geometry), new THREE.LineBasicMaterial({ color: 0x000000 }));
        mesh.add(wireframe);

        // Add beams as green lines
        const beamMaterial = new THREE.LineBasicMaterial({ color: 0x228b22 }); // Green color

        // Perimeter beams
        const perimeterGeometry = new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(-designWidth * 50, 10, -designLength * 50),
            new THREE.Vector3(designWidth * 50, 10, -designLength * 50),
            new THREE.Vector3(designWidth * 50, 10, designLength * 50),
            new THREE.Vector3(-designWidth * 50, 10, designLength * 50),
            new THREE.Vector3(-designWidth * 50, 10, -designLength * 50),
        ]);
        const perimeterLines = new THREE.Line(perimeterGeometry, beamMaterial);
        scene.add(perimeterLines);

        // Center beam (orange color)
        const centerBeamGeometry = new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(0, 10, -designLength * 50),
            new THREE.Vector3(0, 10, designLength * 50),
        ]);
        const centerBeamMaterial = new THREE.LineBasicMaterial({ color: 0xffa500 }); // Orange
        const centerBeam = new THREE.Line(centerBeamGeometry, centerBeamMaterial);
        scene.add(centerBeam);

        // Add text to indicate measurements
        // This is a simple representation - in a real app you'd use HTML overlays or texture-based text
        const addTextIndicator = (position: THREE.Vector3, color: number = 0x000000) => {
            const indicatorGeometry = new THREE.SphereGeometry(5, 8, 8);
            const indicatorMaterial = new THREE.MeshBasicMaterial({ color: color });
            const indicator = new THREE.Mesh(indicatorGeometry, indicatorMaterial);
            indicator.position.copy(position);
            scene.add(indicator);
        };

        // Add indicators at key points
        addTextIndicator(new THREE.Vector3(0, 15, 0), 0xff0000); // Center
        addTextIndicator(new THREE.Vector3(-designWidth * 50, 15, -designLength * 50), 0x0000ff); // Corner
        addTextIndicator(new THREE.Vector3(designWidth * 50, 15, -designLength * 50), 0x0000ff); // Corner
        addTextIndicator(new THREE.Vector3(-designWidth * 50, 15, designLength * 50), 0x0000ff); // Corner
        addTextIndicator(new THREE.Vector3(designWidth * 50, 15, designLength * 50), 0x0000ff); // Corner

        // Render the scene
        const render = () => {
            if (rendererRef.current && sceneRef.current && cameraRef.current) {
                rendererRef.current.render(sceneRef.current, cameraRef.current);
            }
        };

        render();

        // Handle resize
        const handleResize = () => {
            if (mountRef.current && rendererRef.current && cameraRef.current) {
                rendererRef.current.setSize(width, height);
                const aspect = width / height;
                cameraRef.current.left = (frustumSize * aspect) / -2;
                cameraRef.current.right = (frustumSize * aspect) / 2;
                cameraRef.current.top = frustumSize / 2;
                cameraRef.current.bottom = frustumSize / -2;
                cameraRef.current.updateProjectionMatrix();
                render();
            }
        };

        window.addEventListener('resize', handleResize);

        // Cleanup
        return () => {
            window.removeEventListener('resize', handleResize);
            if (mountRef.current && rendererRef.current) {
                mountRef.current.removeChild(rendererRef.current.domElement);
            }
            rendererRef.current?.dispose();
        };
    }, [designConfig, width, height]);

    return (
        <div ref={mountRef} className="h-full w-full bg-gray-50" style={{ width, height }}>
            <div className="absolute top-0 left-0 p-2 text-xs font-medium text-gray-500">Alternate View</div>
        </div>
    );
}
