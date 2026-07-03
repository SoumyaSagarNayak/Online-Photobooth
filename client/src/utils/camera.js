/**
 * Requests the user's camera access (video only).
 * Returns the MediaStream object.
 */
export async function getCameraStream() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: {
        width: { ideal: 640 },
        height: { ideal: 480 },
        facingMode: "user" // Default to front camera on mobile
      },
      audio: false // No microphone as per instructions
    });
    return stream;
  } catch (error) {
    console.error("Error accessing camera:", error);
    throw error;
  }
}

/**
 * Stops all tracks in a MediaStream to release the camera.
 */
export function stopCameraStream(stream) {
  if (stream) {
    stream.getTracks().forEach(track => {
      track.stop();
    });
  }
}
