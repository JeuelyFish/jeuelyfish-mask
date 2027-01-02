import * as THREE from 'three';
import type { NormalizedLandmark } from '@mediapipe/tasks-vision';

// the tracker's landmark numbers for the points around each eyebrow, in order
const OUTLINES = [
    [70, 63, 105, 66, 107, 55, 65, 52, 53, 46],
    [300, 293, 334, 296, 336, 285, 295, 282, 283, 276],
];
const THICKNESS = 1.2; // 1 = as thick as your real ones
const LIFT = 0.25; // how far to raise the eyebrows, in cm

export const createEyebrows = () => {
    const material = new THREE.MeshBasicMaterial({ color: '#1a1210' });
    const brows = OUTLINES.map(() => new THREE.Mesh(new THREE.BufferGeometry(), material));

    // flat sheet in front of the mask where the eyebrows are drawn
    const eyebrows = new THREE.Group().add(...brows);
    eyebrows.position.set(0, 5.6, 5.5);
    eyebrows.rotation.x = -0.12; // tilt back to match the mask

    const sheet = new THREE.Plane(new THREE.Vector3(0, 0, 1));
    const raycaster = new THREE.Raycaster();
    const toSheet = new THREE.Matrix4();

    // redraw the eyebrows where your real ones are.
    const traceEyebrows = (landmarks: NormalizedLandmark[], camera: THREE.Camera) => {
        eyebrows.updateWorldMatrix(true, false);
        toSheet.copy(eyebrows.matrixWorld).invert();

        OUTLINES.forEach((outline, i) => {

            const traced = outline.map((id) => {
                // shine a ray from the camera through this point, and see where it hits the sheet
                const { x, y } = landmarks[id];
                raycaster.setFromCamera(new THREE.Vector2(x * 2 - 1, 1 - y * 2), camera);
                const hit = new THREE.Vector3();
                raycaster.ray.applyMatrix4(toSheet).intersectPlane(sheet, hit);
                return new THREE.Vector2(hit.x, hit.y + LIFT);
            });

            // push each point away from the one across from it
            const points = traced.map((point, j) => {
                const middle = point.clone().lerp(traced[9 - j], 0.5);
                return middle.lerp(point, THICKNESS);
            });

            // join the points with a smooth line, and fill it in
            const shape = new THREE.Shape();
            shape.moveTo(points[0].x, points[0].y);
            shape.splineThru([...points.slice(1), points[0]]);
            brows[i].geometry.dispose();
            brows[i].geometry = new THREE.ShapeGeometry(shape, 4);
        });
    };

    return { eyebrows, traceEyebrows };
};