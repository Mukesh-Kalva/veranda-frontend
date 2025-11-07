import * as THREE from 'three';
import { DesignConfig } from '../featurespanel/types';


export const createCutoutAdditions = (
    scene: THREE.Scene,
    designConfig: DesignConfig,
    getTexture: (textureType: string, objectSize?: { length?: number; width?: number }) => { map: THREE.Texture | null; normalMap: THREE.Texture | null }
) => {
    const length = designConfig?.shape?.dimensions?.length / 1000 || 2;
    const width = designConfig?.shape?.dimensions?.width / 1000 || 1.5;
    const height = designConfig?.shape?.dimensions?.height / 1000 || 0.8;
    const wallThickness = 0.1;
    const pitchAngle = designConfig?.shape?.dimensions?.pitchAngle || 0;

    const cutouts = designConfig?.shape?.cutouts || {};
    const cutoutKeys = ['backLeft', 'backMid', 'backRight', 'frontLeft', 'frontRight'];

    cutoutKeys.forEach((key) => {
        const cutout = cutouts[key];
        if (!cutout || cutout.type === 'None' || cutout.type === 'Custom') return;

        const cutoutLength = cutout.length / 1000;
        const cutoutDepth = cutout.depth / 1000;
        const cutoutCorner = (cutout.corner || 0) / 1000;
        const cutoutOffset = (cutout.offset || 0) / 1000;
        const halfLength = length / 2;
        const halfWidth = width / 2;

        // Wall for the cutout
        const wallGeometry = new THREE.BoxGeometry(wallThickness, height, cutout.type === 'Angle' ? Math.sqrt(cutoutLength ** 2 + cutoutDepth ** 2) : cutoutLength);
        const wallTexture = getTexture(designConfig?.wall?.texture);
        const wallMaterial = new THREE.MeshStandardMaterial({
            map: wallTexture.map,
            normalMap: wallTexture.normalMap,
            color: new THREE.Color(designConfig?.wall?.color || 0xffffff),
            roughness: 0.6,
            metalness: 0.2,
        });

        const wall = new THREE.Mesh(wallGeometry, wallMaterial);
        let wallPosX, wallPosZ, wallRotationY;

        // Fall for the cutout
        const fallTexture = getTexture(designConfig?.roof?.type === 'Tile' ? 'RoofTile' : 'RoofSheet', { length: cutoutLength });
        const fallGeometry = new THREE.BoxGeometry(cutout.type === 'Angle' ? Math.sqrt(cutoutLength ** 2 + cutoutDepth ** 2) : cutoutLength, 0.03, cutoutDepth);
        const fallMaterial = new THREE.MeshStandardMaterial({
            map: fallTexture.map,
            normalMap: fallTexture.normalMap,
            color: new THREE.Color(designConfig?.roof?.color || 0x808080),
            side: THREE.DoubleSide,
            roughness: 0.3,
            metalness: 0.2,
        });
        const fall = new THREE.Mesh(fallGeometry, fallMaterial);
        let fallPosX, fallPosZ, fallRotationY, fallRotationZ;

        // Eave for the cutout
        const eaveTexture = getTexture('Concrete', { length: cutoutDepth, width: cutoutLength });
        const eaveGeometry = new THREE.BoxGeometry(cutout.type === 'Angle' ? Math.sqrt(cutoutLength ** 2 + cutoutDepth ** 2) : cutoutLength, 0.09, cutoutDepth);
        const eaveMaterial = new THREE.MeshStandardMaterial({
            map: eaveTexture.map,
            normalMap: eaveTexture.normalMap,
            color: new THREE.Color(0x808080),
            roughness: 0.7,
            metalness: 0.1,
        });
        const eave = new THREE.Mesh(eaveGeometry, eaveMaterial);
        let eavePosX, eavePosZ, eaveRotationY;

        if (key === 'backLeft') {
            // Wall
            wallPosX = -halfLength + cutoutLength / 2;
            wallPosZ = -halfWidth + cutoutDepth / 2;
            wallRotationY = cutout.type === 'Angle' ? Math.atan2(cutoutDepth, cutoutLength) : 0;
            wall.position.set(wallPosX, height / 2, wallPosZ);
            wall.rotation.y = wallRotationY;

            // Fall
            fallPosX = -halfLength + cutoutLength / 2;
            fallPosZ = -halfWidth + cutoutDepth / 2;
            fallRotationY = cutout.type === 'Angle' ? Math.atan2(cutoutDepth, cutoutLength) : 0;
            fallRotationZ = Math.PI / 2;
            fall.position.set(fallPosX, height, fallPosZ);
            fall.rotation.set(Math.PI / 2, fallRotationY, fallRotationZ);

            // Eave
            eavePosX = -halfLength + cutoutLength / 2;
            eavePosZ = -halfWidth + cutoutDepth / 2;
            eaveRotationY = cutout.type === 'Angle' ? Math.atan2(cutoutDepth, cutoutLength) : 0;
            eave.position.set(eavePosX, height - 0.05, eavePosZ);
            eave.rotation.y = eaveRotationY;
        } else if (key === 'backRight') {
            // Wall
            wallPosX = -halfLength + cutoutLength / 2;
            wallPosZ = halfWidth - cutoutDepth / 2;
            wallRotationY = cutout.type === 'Angle' ? -Math.atan2(cutoutDepth, cutoutLength) : 0;
            wall.position.set(wallPosX, height / 2, wallPosZ);
            wall.rotation.y = wallRotationY;

            // Fall
            fallPosX = -halfLength + cutoutLength / 2;
            fallPosZ = halfWidth - cutoutDepth / 2;
            fallRotationY = cutout.type === 'Angle' ? -Math.atan2(cutoutDepth, cutoutLength) : 0;
            fallRotationZ = Math.PI / 2;
            fall.position.set(fallPosX, height, fallPosZ);
            fall.rotation.set(Math.PI / 2, fallRotationY, fallRotationZ);

            // Eave
            eavePosX = -halfLength + cutoutLength / 2;
            eavePosZ = halfWidth - cutoutDepth / 2;
            eaveRotationY = cutout.type === 'Angle' ? -Math.atan2(cutoutDepth, cutoutLength) : 0;
            eave.position.set(eavePosX, height - 0.05, eavePosZ);
            eave.rotation.y = eaveRotationY;
        } else if (key === 'frontLeft') {
            // Wall
            wallPosX = halfLength - cutoutLength / 2;
            wallPosZ = -halfWidth + cutoutDepth / 2;
            wallRotationY = cutout.type === 'Angle' ? -Math.atan2(cutoutDepth, cutoutLength) : 0;
            wall.position.set(wallPosX, height / 2, wallPosZ);
            wall.rotation.y = wallRotationY;

            // Fall
            fallPosX = halfLength - cutoutLength / 2;
            fallPosZ = -halfWidth + cutoutDepth / 2;
            fallRotationY = cutout.type === 'Angle' ? -Math.atan2(cutoutDepth, cutoutLength) : 0;
            fallRotationZ = Math.PI / 2;
            fall.position.set(fallPosX, height, fallPosZ);
            fall.rotation.set(Math.PI / 2, fallRotationY, fallRotationZ);

            // Eave
            eavePosX = halfLength - cutoutLength / 2;
            eavePosZ = -halfWidth + cutoutDepth / 2;
            eaveRotationY = cutout.type === 'Angle' ? -Math.atan2(cutoutDepth, cutoutLength) : 0;
            eave.position.set(eavePosX, height - 0.05, eavePosZ);
            eave.rotation.y = eaveRotationY;
        } else if (key === 'frontRight') {
            // Wall
            wallPosX = halfLength - cutoutLength / 2;
            wallPosZ = halfWidth - cutoutDepth / 2;
            wallRotationY = cutout.type === 'Angle' ? Math.atan2(cutoutDepth, cutoutLength) : 0;
            wall.position.set(wallPosX, height / 2, wallPosZ);
            wall.rotation.y = wallRotationY;

            // Fall
            fallPosX = halfLength - cutoutLength / 2;
            fallPosZ = halfWidth - cutoutDepth / 2;
            fallRotationY = cutout.type === 'Angle' ? Math.atan2(cutoutDepth, cutoutLength) : 0;
            fallRotationZ = Math.PI / 2;
            fall.position.set(fallPosX, height, fallPosZ);
            fall.rotation.set(Math.PI / 2, fallRotationY, fallRotationZ);

            // Eave
            eavePosX = halfLength - cutoutLength / 2;
            eavePosZ = halfWidth - cutoutDepth / 2;
            eaveRotationY = cutout.type === 'Angle' ? Math.atan2(cutoutDepth, cutoutLength) : 0;
            eave.position.set(eavePosX, height - 0.05, eavePosZ);
            eave.rotation.y = eaveRotationY;
        } else if (key === 'backMid') {
            // Wall
            wallPosX = -halfLength + cutoutDepth / 2;
            wallPosZ = cutoutOffset;
            wallRotationY = Math.PI / 2;
            wall.position.set(wallPosX, height / 2, wallPosZ);
            wall.rotation.y = wallRotationY;

            // Fall
            fallPosX = -halfLength + cutoutDepth / 2;
            fallPosZ = cutoutOffset;
            fallRotationY = Math.PI / 2;
            fallRotationZ = Math.PI / 2;
            fall.position.set(fallPosX, height, fallPosZ);
            fall.rotation.set(Math.PI / 2, fallRotationY, fallRotationZ);

            // Eave
            eavePosX = -halfLength + cutoutDepth / 2;
            eavePosZ = cutoutOffset;
            eaveRotationY = Math.PI / 2;
            eave.position.set(eavePosX, height - 0.05, eavePosZ);
            eave.rotation.y = eaveRotationY;
        }

        scene.add(wall);
        scene.add(fall);
        scene.add(eave);
    });
};
