function clampByte(v) {
  return Math.max(0, Math.min(255, Math.round(v)));
}

function rgbToHex(r, g, b) {
  return `#${[r, g, b]
    .map((x) => clampByte(x).toString(16).padStart(2, '0'))
    .join('')}`;
}

function sampleRegionAverage(imgData, width, x0, y0, w, h) {
  let rSum = 0;
  let gSum = 0;
  let bSum = 0;
  let count = 0;
  const xEnd = Math.min(width, Math.round(x0 + w));
  const yEnd = Math.round(y0 + h);

  for (let y = Math.max(0, Math.round(y0)); y < yEnd; y += 2) {
    for (let x = Math.max(0, Math.round(x0)); x < xEnd; x += 2) {
      const idx = (y * width + x) * 4;
      const a = imgData[idx + 3];
      if (a < 128) continue;
      rSum += imgData[idx];
      gSum += imgData[idx + 1];
      bSum += imgData[idx + 2];
      count += 1;
    }
  }
  if (!count) return { r: 201, g: 136, b: 92, lum: 145 };
  const r = rSum / count;
  const g = gSum / count;
  const b = bSum / count;
  const lum = 0.299 * r + 0.587 * g + 0.114 * b;
  return { r, g, b, lum };
}

/**
 * Applies a FightKaro-style stylized 3D caricature color grade (warm cel-shaded
 * posterization + crisp contrast boost) to an ImageData buffer in place.
 */
function stylizeCaricaturePixels(data) {
  const levels = 14; // subtle cel-shading quantization without harsh banding
  const step = 255 / levels;

  for (let i = 0; i < data.length; i += 4) {
    let r = data[i];
    let g = data[i + 1];
    let b = data[i + 2];

    // Contrast & warm saturation boost
    const avg = (r + g + b) / 3;
    r = avg + (r - avg) * 1.28;
    g = avg + (g - avg) * 1.22;
    b = avg + (b - avg) * 1.15;

    r = (r - 128) * 1.14 + 132;
    g = (g - 128) * 1.12 + 129;
    b = (b - 128) * 1.1 + 125;

    // Gentle stylized quantization blended 45% with smooth shading
    const qr = Math.round(r / step) * step;
    const qg = Math.round(g / step) * step;
    const qb = Math.round(b / step) * step;

    data[i] = clampByte(r * 0.55 + qr * 0.45);
    data[i + 1] = clampByte(g * 0.55 + qg * 0.45);
    data[i + 2] = clampByte(b * 0.55 + qb * 0.45);
  }
}

/**
 * Analyzes an uploaded reference photo and generates:
 * 1) Auto-matched 3D avatar parameters (skinColor, hairColor, facialHair, accessory, faceShape)
 * 2) A compact (~22 KB) equirectangular 3D spherical UV caricature head texture
 *    that wraps seamlessly around the 3D sculpted head mesh!
 */
export function buildPhoto3DCaricature(sourceDataUrl, opts = {}) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onerror = () => reject(new Error('Could not decode reference photo.'));
    img.onload = () => {
      const zoom = Number(opts.zoom) || 1.08;
      const offsetX = Number(opts.offsetX) || 0;
      const offsetY = Number(opts.offsetY) || 0;
      const gender = opts.gender || 'male';

      // 1. Crop square face portrait onto 256x256 analyzer canvas
      const S = 256;
      const faceCanvas = document.createElement('canvas');
      faceCanvas.width = S;
      faceCanvas.height = S;
      const fctx = faceCanvas.getContext('2d');

      const minDim = Math.min(img.width, img.height) / zoom;
      const sx = (img.width - minDim) * 0.5 + offsetX * img.width * 0.25;
      const sy = Math.max(0, (img.height - minDim) * 0.28 + offsetY * img.height * 0.25);

      fctx.drawImage(img, sx, sy, minDim, minDim, 0, 0, S, S);
      const rawPixels = fctx.getImageData(0, 0, S, S);

      // 2. Sample key facial zones
      const forehead = sampleRegionAverage(rawPixels.data, S, S * 0.36, S * 0.22, S * 0.28, S * 0.12);
      const cheekL = sampleRegionAverage(rawPixels.data, S, S * 0.26, S * 0.48, S * 0.16, S * 0.15);
      const cheekR = sampleRegionAverage(rawPixels.data, S, S * 0.58, S * 0.48, S * 0.16, S * 0.15);
      const hairTop = sampleRegionAverage(rawPixels.data, S, S * 0.32, S * 0.04, S * 0.36, S * 0.11);
      const upperLip = sampleRegionAverage(rawPixels.data, S, S * 0.38, S * 0.63, S * 0.24, S * 0.08);
      const chinJaw = sampleRegionAverage(rawPixels.data, S, S * 0.34, S * 0.74, S * 0.32, S * 0.16);
      const eyeBand = sampleRegionAverage(rawPixels.data, S, S * 0.28, S * 0.36, S * 0.44, S * 0.1);

      // Compute rich balanced skin RGB
      const skinR = clampByte((forehead.r * 0.34 + cheekL.r * 0.33 + cheekR.r * 0.33) * 1.03);
      const skinG = clampByte((forehead.g * 0.34 + cheekL.g * 0.33 + cheekR.g * 0.33) * 1.01);
      const skinB = clampByte((forehead.b * 0.34 + cheekL.b * 0.33 + cheekR.b * 0.33) * 0.98);
      const skinLum = 0.299 * skinR + 0.587 * skinG + 0.114 * skinB;

      const skinColor = rgbToHex(skinR, skinG, skinB);
      const hairColor = hairTop.lum < skinLum - 18
        ? rgbToHex(hairTop.r * 0.85, hairTop.g * 0.85, hairTop.b * 0.85)
        : '#181316';

      // Auto-infer facial hair (for male rig)
      let facialHair = 'none';
      if (gender !== 'female') {
        const jawDrop = skinLum - chinJaw.lum;
        const lipDrop = skinLum - upperLip.lum;
        if (jawDrop > 42 && lipDrop > 32) facialHair = 'full_beard';
        else if (lipDrop > 38 && jawDrop < 26) facialHair = 'mustache';
        else if (jawDrop > 24 || lipDrop > 24) facialHair = 'stubble';
      }

      // Auto-infer eyewear if very dark sunglasses band across eyes
      let suggestedAccessory = null;
      if (skinLum - eyeBand.lum > 62) {
        suggestedAccessory = 'shades';
      }

      // Stylize the cropped face pixels into a FightKaro caricature look
      stylizeCaricaturePixels(rawPixels.data);
      fctx.putImageData(rawPixels, 0, 0);

      // 3. Build 512x256 Equirectangular Spherical UV Map for 3D Head Mesh
      // Note: On Three.js SphereGeometry, +Z (front face) is at U = 0.75 or U = 0.5 depending on Y rotation;
      // We orient our UV sphere in avatar3d.js with rotation.y = -Math.PI / 2 so U = 0.5 sits dead-center on +Z!
      const W = 512;
      const H = 256;
      const uvCanvas = document.createElement('canvas');
      uvCanvas.width = W;
      uvCanvas.height = H;
      const uctx = uvCanvas.getContext('2d');

      // Base 3D skin wrap fill with subtle warm cheek & neck shading
      uctx.fillStyle = skinColor;
      uctx.fillRect(0, 0, W, H);

      const shadeGrad = uctx.createLinearGradient(0, 0, 0, H);
      shadeGrad.addColorStop(0, `rgba(${ clampByte(skinR * 1.06) }, ${ clampByte(skinG * 1.04) }, ${ clampByte(skinB) }, 1)`);
      shadeGrad.addColorStop(0.55, skinColor);
      shadeGrad.addColorStop(1, `rgba(${ clampByte(skinR * 0.78) }, ${ clampByte(skinG * 0.74) }, ${ clampByte(skinB * 0.72) }, 1)`);
      uctx.fillStyle = shadeGrad;
      uctx.fillRect(0, 0, W, H);

      // Feathered elliptical stamp of stylized caricature face onto front hemisphere (center U=0.5, V=0.52)
      const maskCanvas = document.createElement('canvas');
      maskCanvas.width = S;
      maskCanvas.height = S;
      const mctx = maskCanvas.getContext('2d');
      mctx.drawImage(faceCanvas, 0, 0);

      // Soft radial alpha feathering so face blends invisibly into the 3D jawline, ears & scalp!
      mctx.globalCompositeOperation = 'destination-in';
      const radGrad = mctx.createRadialGradient(S * 0.5, S * 0.52, S * 0.18, S * 0.5, S * 0.52, S * 0.46);
      radGrad.addColorStop(0, 'rgba(0,0,0,1)');
      radGrad.addColorStop(0.62, 'rgba(0,0,0,0.94)');
      radGrad.addColorStop(0.86, 'rgba(0,0,0,0.38)');
      radGrad.addColorStop(1, 'rgba(0,0,0,0)');
      mctx.fillStyle = radGrad;
      mctx.fillRect(0, 0, S, S);

      // Stamp onto front UV center (width ~196px around X=256, height ~206px around Y=134)
      const targetW = 198;
      const targetH = 208;
      uctx.save();
      uctx.globalAlpha = Math.max(0.25, Math.min(1, Number(opts.blend) || 0.88));
      uctx.drawImage(maskCanvas, W * 0.5 - targetW * 0.5, H * 0.53 - targetH * 0.5, targetW, targetH);
      uctx.restore();

      const caricatureTexUrl = uvCanvas.toDataURL('image/jpeg', 0.8);

      resolve({
        caricatureTexUrl,
        detected: {
          skinColor,
          hairColor,
          facialHair,
          suggestedAccessory,
        },
      });
    };
    img.src = sourceDataUrl;
  });
}

export function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = () => resolve(reader.result);
    reader.readAsDataURL(file);
  });
}
