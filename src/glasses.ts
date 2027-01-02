import * as THREE from 'three';

// flat picture of glasses floating just in front of the mask
export const createGlasses = (): THREE.Mesh => {
    const picture = new THREE.TextureLoader().load('/assets/glasses.svg');
    picture.colorSpace = THREE.SRGBColorSpace;

    const glasses = new THREE.Mesh(
        new THREE.PlaneGeometry(14, 4.57),
        new THREE.MeshBasicMaterial({ map: picture, transparent: true }),
    );
    glasses.position.set(0, 2.3, 5.7); // centred, at eye level, 3 mm in front of the mask
    glasses.rotation.x = -0.12; // tilt back to match the mask
    return glasses;
};
