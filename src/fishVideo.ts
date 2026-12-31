import * as THREE from 'three';

// plays a looping video, and returns it as a texture to put on the mask
export const createFishVideo = (file: string): THREE.VideoTexture => {
    const video = document.createElement('video');
    video.src = `/video/${file}`;
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.play();

    const texture = new THREE.VideoTexture(video);
    texture.colorSpace = THREE.SRGBColorSpace;

    // center video, do not stretch
    texture.center.set(0.5, 0.5);
    video.addEventListener('loadedmetadata', () => {
        texture.repeat.y = video.videoWidth / video.videoHeight;
    });
    return texture;
};