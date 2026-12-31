import * as THREE from 'three';
import { openCamera } from './camera';
import { createTracker } from './faceTracker';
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

// a wire box that follows your head
const box = new THREE.Mesh(new THREE.BoxGeometry(15, 20, 15), new THREE.MeshNormalMaterial({ wireframe: true }));
scene.add(box);

const detectFace = await createTracker();
const pose = new THREE.Matrix4();
let lastFrame = -1;

renderer.setAnimationLoop((time) => {
    // Only look for a face when the webcam has a new picture.
    if (webcam.currentTime !== lastFrame) {
        lastFrame = webcam.currentTime;
        const face = detectFace(webcam, time);
        box.visible = face !== null;
        if (face) pose.fromArray(face.pose).decompose(box.position, box.quaternion, box.scale);
    }
    renderer.render(scene, camera);
});