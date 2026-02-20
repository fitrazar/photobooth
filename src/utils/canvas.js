/** Draw a rounded rectangle path */
export function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, y + h - r);
  ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h);
  ctx.arcTo(x, y + h, x, y + h - r, r);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
}

/** Load an image from a data URL */
export function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

/**
 * Build a photo strip canvas and return a PNG data URL.
 * @param {string[]} photoUrls
 * @param {{ count:number, cols:number, name:string }} layout
 * @param {object} frame  - from FRAMES constant
 * @param {boolean} dark
 * @param {string|null} bgOverride - custom background color or null
 */
export async function buildStripCanvas(
  photoUrls,
  layout,
  frame,
  dark,
  bgOverride = null,
) {
  const PAD = 20;
  const GAP = 10;
  const PHOTO_W = 400;
  const PHOTO_H = 300;
  const cols = layout.cols;
  const rows = Math.ceil(layout.count / cols);
  const W = cols * PHOTO_W + (cols + 1) * GAP + PAD * 2;
  const H = rows * PHOTO_H + (rows + 1) * GAP + PAD * 2 + 50;

  const offscreen = document.createElement("canvas");
  offscreen.width = W;
  offscreen.height = H;
  const ctx = offscreen.getContext("2d");

  // Background
  const bg = bgOverride
    ? bgOverride
    : frame.bg !== "transparent"
      ? frame.bg
      : dark
        ? "#1a1a2e"
        : "#fdf2f8";
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Load images
  const imgs = await Promise.all(photoUrls.map(loadImage));

  imgs.forEach((img, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = PAD + col * (PHOTO_W + GAP) + GAP;
    const y = PAD + row * (PHOTO_H + GAP) + GAP;

    ctx.save();
    drawRoundedRect(ctx, x, y, PHOTO_W, PHOTO_H, 12);
    ctx.clip();
    ctx.drawImage(img, x, y, PHOTO_W, PHOTO_H);
    ctx.restore();

    if (frame.border !== "none") {
      const parts = frame.border.split(" ");
      const t = parseInt(parts[0]);
      ctx.strokeStyle = parts[2];
      ctx.lineWidth = t;
      drawRoundedRect(ctx, x + t / 2, y + t / 2, PHOTO_W - t, PHOTO_H - t, 12);
      ctx.stroke();
    }
  });

  // Footer branding
  ctx.fillStyle = "#ec4899";
  ctx.font = "bold 18px cursive";
  ctx.textAlign = "center";
  ctx.fillText(
    "✨ Kawaii Booth ✨  " + new Date().toLocaleDateString("id-ID"),
    W / 2,
    H - 15,
  );

  return offscreen.toDataURL("image/png");
}

/** Trigger a file download */
export function downloadFile(url, name = "kawaii-booth") {
  const a = document.createElement("a");
  a.href = url;
  a.download = `${name}-${Date.now()}.png`;
  a.click();
}

/**
 * Very simple GIF-like export: creates an animated WebP / PNG sequence
 * packaged as a data URL. Since native GIF encoding in-browser is heavy,
 * we use the gif.js library loaded from CDN via a script tag if available,
 * otherwise we create a canvas with all frames side-by-side and download as PNG.
 */
export async function buildGifDataUrl(photoUrls) {
  // Attempt to use gif.js if loaded
  if (typeof window !== "undefined" && window.GIF) {
    return new Promise(async (resolve) => {
      const gif = new window.GIF({
        workers: 2,
        quality: 10,
        width: 400,
        height: 300,
      });
      const imgs = await Promise.all(photoUrls.map(loadImage));
      const tmpCanvas = document.createElement("canvas");
      tmpCanvas.width = 400;
      tmpCanvas.height = 300;
      const ctx = tmpCanvas.getContext("2d");
      imgs.forEach((img) => {
        ctx.clearRect(0, 0, 400, 300);
        ctx.drawImage(img, 0, 0, 400, 300);
        gif.addFrame(ctx, { copy: true, delay: 600 });
      });
      gif.on("finished", (blob) => {
        const reader = new FileReader();
        reader.onload = (e) => resolve(e.target.result);
        reader.readAsDataURL(blob);
      });
      gif.render();
    });
  }

  // Fallback: side-by-side contact sheet exported as PNG
  const imgs = await Promise.all(photoUrls.map(loadImage));
  const W = 400 * imgs.length;
  const H = 300;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d");
  imgs.forEach((img, i) => ctx.drawImage(img, i * 400, 0, 400, 300));
  return c.toDataURL("image/png");
}
