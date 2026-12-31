import * as THREE from 'three';

type Corner = { x: number; z: number; bottom: number; top: number; around: number };

// half of the full mask, to only cover the nose round to behind the ear, in cm
// `around` is the distance from the nose, measured along the mask
// reminder: if you change an x or z, update `around` too
const CORNERS: Corner[] = [
    { x: 0, z: 5.4, bottom: 0.6, top: 6.8, around: 0 }, // middle of the nose
    { x: 1.1, z: 5.4, bottom: 0.6, top: 6.8, around: 1.1 }, // nose notch
    { x: 2.5, z: 5.4, bottom: -1.2, top: 6.8, around: 2.5 }, // cheek
    { x: 5, z: 5.4, bottom: -1.2, top: 6.8, around: 5 }, // fold: front to corner
    { x: 8.4, z: 1.5, bottom: 0.2, top: 6, around: 10.2 }, // fold: corner to side
    { x: 8.4, z: -7, bottom: 1.5, top: 3.9, around: 18.7 }, // behind the ear
];

// The mask tilts back a little so have lean follow the forehead
const lean = (y: number) => (y - 2.6) * 0.12;

export const createMaskShape = (): THREE.BufferGeometry => {
    // Mirror the half to get the whole mask, from ear to ear
    const mirrored = CORNERS.slice(1)
        .reverse()
        .map((corner) => ({ ...corner, x: -corner.x, around: -corner.around }));
    const columns = [...mirrored, ...CORNERS];

    // Two points per column: one at the bottom, one at the top.
    const positions = columns.flatMap(({ x, z, bottom, top }) => [
        x, bottom, z - lean(bottom),
        x, top, z - lean(top),
    ]);

    // turn cm on the mask into a spot on the video: 0 to 1, with 0.5 in the middle
    // the video is 38 cm wide, just enough to reach from ear to ear
    const toVideo = (cm: number) => cm / 38 + 0.5;

    // For each point on the mask, how far across and how far up the video to look.
    const videoSpots = columns.flatMap(({ around, bottom, top }) => [
        toVideo(around), toVideo(bottom), // the bottom point
        toVideo(around), toVideo(top), // the top point
    ]);

    // Join each column to the next with two triangles.
    const triangles = columns.slice(1).flatMap((_, i) => {
        const bottom = i * 2;
        const top = bottom + 1;
        const nextBottom = bottom + 2;
        const nextTop = bottom + 3;
        return [bottom, nextBottom, nextTop, bottom, nextTop, top];
    });

    const shape = new THREE.BufferGeometry();
    shape.setAttribute('uv', new THREE.Float32BufferAttribute(videoSpots, 2));
    shape.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    shape.setIndex(triangles);
    shape.computeVertexNormals();
    return shape;
};