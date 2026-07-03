/**
 * 10 Premium Photo Booth Templates.
 * Each template defines its width, height, background color, text color, and slots.
 */
export const TEMPLATES = [
  {
    id: "classic-duo-strip",
    name: "Classic Duo Strip (2 Photos)",
    width: 450,
    height: 950,
    bgColor: "#ffffff",
    textColor: "#15181e",
    slots: [
      { x: 30, y: 30, w: 390, h: 390 },
      { x: 30, y: 450, w: 390, h: 390 }
    ],
    hasWatermark: true,
    watermarkY: 890
  },
  {
    id: "classic-trio-strip",
    name: "Classic Trio Strip (3 Photos)",
    width: 450,
    height: 1370,
    bgColor: "#ffffff",
    textColor: "#15181e",
    slots: [
      { x: 30, y: 30, w: 390, h: 390 },
      { x: 30, y: 450, w: 390, h: 390 },
      { x: 30, y: 870, w: 390, h: 390 }
    ],
    hasWatermark: true,
    watermarkY: 1310
  },
  {
    id: "classic-quad-strip",
    name: "Classic Quad Strip (4 Photos)",
    width: 450,
    height: 1790,
    bgColor: "#ffffff",
    textColor: "#15181e",
    slots: [
      { x: 30, y: 30, w: 390, h: 390 },
      { x: 30, y: 450, w: 390, h: 390 },
      { x: 30, y: 870, w: 390, h: 390 },
      { x: 30, y: 1290, w: 390, h: 390 }
    ],
    hasWatermark: true,
    watermarkY: 1730
  },
  {
    id: "grid-2x2",
    name: "2×2 Classic Grid (4 Photos)",
    width: 900,
    height: 980,
    bgColor: "#ffffff",
    textColor: "#15181e",
    slots: [
      { x: 30, y: 30, w: 405, h: 405 },
      { x: 465, y: 30, w: 405, h: 405 },
      { x: 30, y: 465, w: 405, h: 405 },
      { x: 465, y: 465, w: 405, h: 405 }
    ],
    hasWatermark: true,
    watermarkY: 920
  },
  {
    id: "horizontal-duo",
    name: "Horizontal Duo (2 Photos)",
    width: 900,
    height: 520,
    bgColor: "#ffffff",
    textColor: "#15181e",
    slots: [
      { x: 30, y: 30, w: 405, h: 405 },
      { x: 465, y: 30, w: 405, h: 405 }
    ],
    hasWatermark: true,
    watermarkY: 480
  },
  {
    id: "horizontal-trio",
    name: "Horizontal Trio (3 Photos)",
    width: 1300,
    height: 520,
    bgColor: "#ffffff",
    textColor: "#15181e",
    slots: [
      { x: 30, y: 30, w: 390, h: 390 },
      { x: 450, y: 30, w: 390, h: 390 },
      { x: 870, y: 30, w: 390, h: 390 }
    ],
    hasWatermark: true,
    watermarkY: 480
  },
  {
    id: "horizontal-quad",
    name: "Horizontal Quad (4 Photos)",
    width: 1720,
    height: 520,
    bgColor: "#ffffff",
    textColor: "#15181e",
    slots: [
      { x: 30, y: 30, w: 390, h: 390 },
      { x: 450, y: 30, w: 390, h: 390 },
      { x: 870, y: 30, w: 390, h: 390 },
      { x: 1290, y: 30, w: 390, h: 390 }
    ],
    hasWatermark: true,
    watermarkY: 480
  },
  {
    id: "split-feature",
    name: "Split Feature (4 Photos)",
    width: 1000,
    height: 750,
    bgColor: "#15181e", // Dark style
    textColor: "#ffffff",
    slots: [
      { x: 30, y: 30, w: 580, h: 620 }, // Large left
      { x: 640, y: 30, w: 330, h: 180 }, // Top small right
      { x: 640, y: 250, w: 330, h: 180 }, // Mid small right
      { x: 640, y: 470, w: 330, h: 180 }  // Bottom small right
    ],
    hasWatermark: true,
    watermarkY: 700
  },
  {
    id: "spotlight-three",
    name: "Top Spotlight (3 Photos)",
    width: 800,
    height: 850,
    bgColor: "#1f232b", // Dark style 2
    textColor: "#ffffff",
    slots: [
      { x: 30, y: 30, w: 740, h: 370 }, // Top widescreen
      { x: 30, y: 430, w: 355, h: 330 }, // Left bottom
      { x: 415, y: 430, w: 355, h: 330 }  // Right bottom
    ],
    hasWatermark: true,
    watermarkY: 810
  },
  {
    id: "polaroid-duo",
    name: "Polaroid Duo (2 Photos)",
    width: 1000,
    height: 700,
    bgColor: "#15181e", // Backing board color
    textColor: "#ffffff",
    isPolaroid: true, // Special polaroid rendering flag
    slots: [
      // Left Polaroid
      {
        frameX: 60, frameY: 50, frameW: 410, frameH: 520,
        photoX: 85, photoY: 75, photoW: 360, photoH: 360,
        labelX: 265, labelY: 510
      },
      // Right Polaroid
      {
        frameX: 530, frameY: 50, frameW: 410, frameH: 520,
        photoX: 555, photoY: 75, photoW: 360, photoH: 360,
        labelX: 735, labelY: 510
      }
    ],
    hasWatermark: true,
    watermarkY: 640
  }
];

/**
 * Loads an image from a URL or base64 string.
 * Returns a Promise resolving to the HTMLImageElement.
 */
function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

/**
 * Draws an image cropped and centered to cover the target slot (object-fit: cover).
 */
function drawImageCover(ctx, img, x, y, w, h) {
  const imgRatio = img.width / img.height;
  const slotRatio = w / h;
  let sx, sy, sw, sh;

  if (imgRatio > slotRatio) {
    sh = img.height;
    sw = img.height * slotRatio;
    sx = (img.width - sw) / 2;
    sy = 0;
  } else {
    sw = img.width;
    sh = img.width / slotRatio;
    sx = 0;
    sy = (img.height - sh) / 2;
  }

  // Draw crop
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

/**
 * Combines multiple images into a single image using the specified template.
 * @param {Array} submissions - List of objects: { peerId, username, image }
 * @param {string} templateId - Selected template ID
 * @param {string} roomCode - Current room code for watermark
 * @returns {Promise<string>} - Resolves to the combined image data URL (PNG)
 */
export async function generateCombinedImage(submissions, templateId, roomCode) {
  const template = TEMPLATES.find(t => t.id === templateId) || TEMPLATES[0];
  
  // Create canvas
  const canvas = document.createElement("canvas");
  canvas.width = template.width;
  canvas.height = template.height;
  const ctx = canvas.getContext("2d");

  // Fill background
  ctx.fillStyle = template.bgColor;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Load all participant images
  const loadedImages = await Promise.all(
    submissions.map(async (sub) => {
      try {
        const img = await loadImage(sub.image);
        return { ...sub, imgElement: img };
      } catch (error) {
        console.error(`Failed to load image for user ${sub.username}:`, error);
        return null;
      }
    })
  );

  // Filter out any failed image loads
  const validSubmissions = loadedImages.filter(item => item !== null);
  if (validSubmissions.length === 0) {
    throw new Error("No valid images to compose.");
  }

  // Draw slots
  if (template.isPolaroid) {
    // Polaroid Special Rendering
    template.slots.forEach((slot, index) => {
      const sub = validSubmissions[index % validSubmissions.length];
      
      // Draw white polaroid backing frame
      ctx.fillStyle = "#ffffff";
      // Rounded corner for polaroid look
      ctx.beginPath();
      ctx.roundRect(slot.frameX, slot.frameY, slot.frameW, slot.frameH, 8);
      ctx.fill();

      // Shadow overlay
      ctx.strokeStyle = "rgba(0,0,0,0.06)";
      ctx.lineWidth = 2;
      ctx.stroke();

      // Draw photo
      drawImageCover(ctx, sub.imgElement, slot.photoX, slot.photoY, slot.photoW, slot.photoH);

      // Draw username under photo
      ctx.fillStyle = "#2b2b2b";
      ctx.font = "italic 600 24px 'Inter', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(sub.username, slot.labelX, slot.labelY);
    });
  } else {
    // Standard Grid/Strip templates
    template.slots.forEach((slot, index) => {
      const sub = validSubmissions[index % validSubmissions.length];
      
      // Optional subtle slot background / border
      ctx.fillStyle = "rgba(0,0,0,0.05)";
      ctx.fillRect(slot.x, slot.y, slot.w, slot.h);

      // Draw photo
      drawImageCover(ctx, sub.imgElement, slot.x, slot.y, slot.w, slot.h);

      // Draw a subtle border around the slot
      ctx.strokeStyle = "rgba(0,0,0,0.1)";
      ctx.lineWidth = 3;
      ctx.strokeRect(slot.x, slot.y, slot.w, slot.h);
    });
  }

  // Draw Watermark / Branding Footer
  if (template.hasWatermark) {
    const formattedDate = new Date().toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    ctx.fillStyle = template.textColor;
    ctx.textAlign = "center";

    // Draw main label
    ctx.font = "bold 20px 'Inter', sans-serif";
    ctx.fillText("✨ ONLINE PHOTO BOOTH ✨", canvas.width / 2, template.watermarkY);

    // Draw secondary room & date info
    ctx.font = "500 14px 'Inter', sans-serif";
    ctx.fillStyle = template.textColor === "#ffffff" ? "#b2b6bd" : "#656a76";
    ctx.fillText(`Room: ${roomCode}  •  ${formattedDate}`, canvas.width / 2, template.watermarkY + 28);
  }

  return canvas.toDataURL("image/png");
}
