// puts MediaPipes files in public/mediapipe, so the page can load them.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';

const OUT = 'public/mediapipe';
const MODEL = `${OUT}/face_landmarker.task`;
const MODEL_URL =
    'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';

mkdirSync(OUT, { recursive: true });
cpSync('node_modules/@mediapipe/tasks-vision/wasm', `${OUT}/wasm`, { recursive: true });

if (!existsSync(MODEL)) {
    const response = await fetch(MODEL_URL);
    if (!response.ok) throw new Error(`Model download failed: ${response.status}`);
    writeFileSync(MODEL, Buffer.from(await response.arrayBuffer()));
}
