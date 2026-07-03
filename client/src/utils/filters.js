/**
 * Utility to apply image filters onto an HTML5 Canvas.
 * Modifies the canvas in-place.
 */

/**
 * 1. Vintage Filter: Warm colors, slight fade, lower contrast, brown/yellow tint.
 */
function applyVintage(ctx, width, height, bufferCanvas) {
  // Apply sepia, lower contrast, and boost brightness slightly via CSS filter
  ctx.filter = 'sepia(35%) contrast(85%) saturate(115%) brightness(105%)';
  ctx.drawImage(bufferCanvas, 0, 0);
  ctx.filter = 'none'; // reset filter
  
  // Blend a warm light orange/yellow overlay for the vintage glow
  ctx.fillStyle = 'rgba(230, 160, 80, 0.06)';
  ctx.globalCompositeOperation = 'multiply';
  ctx.fillRect(0, 0, width, height);
  ctx.globalCompositeOperation = 'source-over'; // reset blend mode
}

/**
 * 2. Black & White Filter: Classic grayscale with a slight contrast boost.
 */
function applyGrayscale(ctx, width, height, bufferCanvas) {
  ctx.filter = 'grayscale(100%) contrast(125%)';
  ctx.drawImage(bufferCanvas, 0, 0);
  ctx.filter = 'none';
}

/**
 * 3. Sepia Filter: Classic sepia tone for an old photograph style.
 */
function applySepia(ctx, width, height, bufferCanvas) {
  ctx.filter = 'sepia(100%) contrast(90%) brightness(95%)';
  ctx.drawImage(bufferCanvas, 0, 0);
  ctx.filter = 'none';
}

/**
 * 4. Grainy Film Filter: Slight desaturation, contrast reduction, and added noise.
 */
function applyGrainyFilm(ctx, width, height, bufferCanvas) {
  // Apply slight desaturation
  ctx.filter = 'saturate(75%) contrast(95%)';
  ctx.drawImage(bufferCanvas, 0, 0);
  ctx.filter = 'none';
  
  // Direct pixel manipulation to inject monochrome film grain noise
  const imgData = ctx.getImageData(0, 0, width, height);
  const data = imgData.data;
  
  for (let i = 0; i < data.length; i += 4) {
    // Generate random noise between -14 and +14
    const noise = (Math.random() - 0.5) * 28;
    data[i] = Math.max(0, Math.min(255, data[i] + noise));     // Red
    data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + noise)); // Green
    data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + noise)); // Blue
  }
  ctx.putImageData(imgData, 0, 0);
}

/**
 * 5. Cool Blue Filter: Cool color tone, blue tint, and slight brightness.
 */
function applyCoolBlue(ctx, width, height, bufferCanvas) {
  // Boost brightness and saturation slightly
  ctx.filter = 'brightness(110%) saturate(110%)';
  ctx.drawImage(bufferCanvas, 0, 0);
  ctx.filter = 'none';
  
  // Blend a blue tint overlay
  ctx.fillStyle = 'rgba(0, 100, 255, 0.08)';
  ctx.globalCompositeOperation = 'color';
  ctx.fillRect(0, 0, width, height);
  ctx.globalCompositeOperation = 'source-over';
}

/**
 * Main dispatcher to apply the selected filter onto a canvas.
 * @param {HTMLCanvasElement} canvas - The target canvas to filter.
 * @param {string} filterName - Name of the filter ('normal', 'vintage', 'sepia', 'grayscale', 'grainy-film', 'cool-blue').
 */
export function applyFilter(canvas, filterName) {
  if (!canvas || !filterName || filterName === 'normal') return;

  const ctx = canvas.getContext('2d');
  const { width, height } = canvas;

  // Create a temporary buffer canvas to hold the original image before clearing
  const bufferCanvas = document.createElement('canvas');
  bufferCanvas.width = width;
  bufferCanvas.height = height;
  const bufferCtx = bufferCanvas.getContext('2d');
  bufferCtx.drawImage(canvas, 0, 0);

  // Clear original canvas to apply filters cleanly
  ctx.clearRect(0, 0, width, height);

  // Dispatch to the correct filter function
  switch (filterName) {
    case 'vintage':
      applyVintage(ctx, width, height, bufferCanvas);
      break;
    case 'grayscale':
      applyGrayscale(ctx, width, height, bufferCanvas);
      break;
    case 'sepia':
      applySepia(ctx, width, height, bufferCanvas);
      break;
    case 'grainy-film':
      applyGrainyFilm(ctx, width, height, bufferCanvas);
      break;
    case 'cool-blue':
      applyCoolBlue(ctx, width, height, bufferCanvas);
      break;
    default:
      // Fallback draws unmodified image back
      ctx.drawImage(bufferCanvas, 0, 0);
      break;
  }
}
