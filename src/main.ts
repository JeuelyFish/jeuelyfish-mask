import * as THREE from 'three';
import { openCamera } from './camera';
import { createTracker } from './faceTracker';
import { createMaskShape } from './maskShape';
import { createFishVideo } from './fishVideo';
import { createGlasses } from './glasses';
import { createEars } from './ears';
import { createEyebrows } from './eyebrows';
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
const mask = new THREE.Mesh(
    createMaskShape(),
    new THREE.MeshBasicMaterial({ map: createFishVideo('silver-fish-school-teal-water.mp4') }),
);

scene.add(mask);
mask.add(createGlasses());
mask.add(createEars());
const { eyebrows, traceEyebrows } = createEyebrows();
mask.add(eyebrows);

const detectFace = await createTracker();
const SMOOTHING = 0.7;
const pose = new THREE.Matrix4();
const position = new THREE.Vector3();
const rotation = new THREE.Quaternion();
let lastFrame = -1;

// Find your face, and move the mask to it.
const updateMask = (time: number) => {
    // Only look when the webcam has a new picture.
    if (webcam.currentTime === lastFrame) return;
    lastFrame = webcam.currentTime;

    const face = detectFace(webcam, time);
    mask.visible = face !== null;
    canvas.classList.toggle('blurred', face === null);
    if (!face) return;

    pose.fromArray(face.pose).decompose(position, rotation, mask.scale);
    mask.position.lerp(position, SMOOTHING);
    mask.quaternion.slerp(rotation, SMOOTHING);
    traceEyebrows(face.landmarks, camera);
};

renderer.setAnimationLoop((time) => {
    updateMask(time);
    renderer.render(scene, camera);
});