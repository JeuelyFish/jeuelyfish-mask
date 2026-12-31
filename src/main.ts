import * as THREE from 'three';
import { openCamera } from './camera';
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

// test square to make sure the scene and camera are working correctly
const box = new THREE.Mesh(new THREE.BoxGeometry(10, 10, 10), new THREE.MeshNormalMaterial());
box.position.z = -40;
scene.add(box);

renderer.setAnimationLoop((time) => {
    box.rotation.y = time / 1000;
    renderer.render(scene, camera);
});