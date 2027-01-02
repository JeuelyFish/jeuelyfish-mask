import * as THREE from 'three';

// pair of fish ears, technically one picture mirrored for the other side.
export const createEars = (): THREE.Group => {
    const picture = new THREE.TextureLoader().load('/assets/ear.svg');
    picture.colorSpace = THREE.SRGBColorSpace;

    const shape = new THREE.PlaneGeometry(7.3, 7.5); // width and height, in cm
    shape.translate(3.65, 0, 0); // slide it over, so it turns from its inner edge like a door
    const material = new THREE.MeshBasicMaterial({
        map: picture,
        transparent: true,
        side: THREE.DoubleSide,
    });

    const createEar = () => {
        const ear = new THREE.Mesh(shape, material);
        ear.position.set(8.2, 2.9, 0.3); // the side of your head, at ear height
        ear.rotation.y = Math.PI / 4; // swing it back 45 degrees
        return ear;
    };

    const oneSide = new THREE.Group().add(createEar());
    const otherSide = new THREE.Group().add(createEar());
    otherSide.scale.x = -1; // mirror it
    return new THREE.Group().add(oneSide, otherSide);
};