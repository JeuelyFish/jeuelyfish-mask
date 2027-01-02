import * as THREE from 'three';
import { openCamera } from './camera';
import { createTracker } from './faceTracker';
import { createMaskShape } from './maskShape';
import { createFishVideo } from './fishVideo';
import { createGlasses } from './glasses';
import { createEars } from './ears';
import './style.css';

const canvas = document.querySelector<HTMLCanvasElement>('#view')!;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(63, 16 / 9, 1, 1000);

const webcam = await openCamera();
renderer.setSize(webcam.videoWidth, webcam.videoHeight, false);
camera.aspect = webcam.videoWidth / webcam.videoHeight;
camera.updateProjectionMatrix();

const background = new THREE.VideoTexture(webcam);
background.colorSpace = THREE.SRGBColorSpace;
scene.background = background;

// the mask, which follows your head
// video by Fernando Maidana, free to use under the Pexels licence:
// https://www.pexels.com/video/a-large-group-of-fish-swimming-in-the-ocean-26559203/
const mask = new THREE.Mesh(
    createMaskShape(),
    new THREE.MeshBasicMaterial({ map: createFishVideo('silver-fish-school-teal-water.mp4') }),
);
scene.add(mask);
mask.add(createGlasses());
mask.add(createEars());

const detectFace = await createTracker();
const pose = new THREE.Matrix4();
let lastFrame = -1;

renderer.setAnimationLoop((time) => {
    // Only look for a face when the webcam has a new picture.
    if (webcam.currentTime !== lastFrame) {
        lastFrame = webcam.currentTime;
        const face = detectFace(webcam, time);
        mask.visible = face !== null;
        canvas.classList.toggle('blurred', face === null);
        if (face) pose.fromArray(face.pose).decompose(mask.position, mask.quaternion, mask.scale);
    }
    renderer.render(scene, camera);
});