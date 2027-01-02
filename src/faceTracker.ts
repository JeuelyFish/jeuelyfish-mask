import { FaceLandmarker, FilesetResolver, type NormalizedLandmark } from '@mediapipe/tasks-vision';

export type Face = {
    pose: number[]; // the head's position and rotation, as a 4x4 matrix
    landmarks: NormalizedLandmark[];
};
type Detect = (video: HTMLVideoElement, time: number) => Face | null;

// Loads the face tracker, and returns a function that finds the face in a video frame.
export const createTracker = async (): Promise<Detect> => {
    const files = await FilesetResolver.forVisionTasks('/mediapipe/wasm');
    const landmarker = await FaceLandmarker.createFromOptions(files, {
        baseOptions: { modelAssetPath: '/mediapipe/face_landmarker.task', delegate: 'GPU' },
        runningMode: 'VIDEO',
        numFaces: 1,
        outputFacialTransformationMatrixes: true,
    });

    return (video, time) => {
        const result = landmarker.detectForVideo(video, time);
        const matrix = result.facialTransformationMatrixes[0];
        return matrix ? { pose: matrix.data, landmarks: result.faceLandmarks[0] } : null;
    };
};