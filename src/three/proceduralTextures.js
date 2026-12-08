import * as THREE from 'three';

function hash2(ix, iy) {
  const n = Math.sin(ix * 127.1 + iy * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function valueNoise2D(x, y) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);

  const a = hash2(ix, iy);
  const b = hash2(ix + 1, iy);
  const c = hash2(ix, iy + 1);
  const d = hash2(ix + 1, iy + 1);

  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function fbm2D(x, y, octaves = 4) {
  let val = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    val += amp * valueNoise2D(x * freq, y * freq);
    freq *= 2.03;
    amp *= 0.5;
  }
  return val;
}

function heightfieldToNormalTexture(heightData, width, height, strength = 2.4, repeat = true) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(width, height);
  const data = img.data;

  const sample = (x, y) => {
    const wx = ((x % width) + width) % width;
    const wy = ((y % height) + height) % height;
    return heightData[wy * width + wx];
  };

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const tl = sample(x - 1, y - 1);
      const t = sample(x, y - 1);
      const tr = sample(x + 1, y - 1);
      const l = sample(x - 1, y);
      const r = sample(x + 1, y);
      const bl = sample(x - 1, y + 1);
      const b = sample(x, y + 1);
      const br = sample(x + 1, y + 1);

      const dX = tr + 2 * r + br - (tl + 2 * l + bl);
      const dY = bl + 2 * b + br - (tl + 2 * t + tr);

      let nx = -dX * strength;
      let ny = -dY * strength;
      let nz = 1.0;
      const invLen = 1.0 / Math.sqrt(nx * nx + ny * ny + nz * nz);
      nx *= invLen;
      ny *= invLen;
      nz *= invLen;

      const idx = (y * width + x) * 4;
      data[idx] = Math.round((nx * 0.5 + 0.5) * 255);
      data[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      data[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  if (repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
  }
  return tex;
}

/**
 * Bespoke HDR Coffee-Commercial Softbox Studio Environment.
 * Sharp studio light strips + golden-amber rim reflectors against deep obsidian negative fill
 * so liquid espresso, porcelain, chrome, brass, and roasted coffee oil look photorealistic.
 */
export function createCinematicCoffeeEnvironment(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#070201');

  const disposables = [];
  const addLightPanel = (w, h, colorRGB, pos, lookTarget = new THREE.Vector3(0, 0, 0)) => {
    const geo = new THREE.PlaneGeometry(w, h);
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(colorRGB[0], colorRGB[1], colorRGB[2]),
      side: THREE.DoubleSide,
      toneMapped: false,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(pos[0], pos[1], pos[2]);
    mesh.lookAt(lookTarget);
    envScene.add(mesh);
    disposables.push(geo, mat);
  };

  // Large crisp upper-left studio key softbox
  addLightPanel(10.5, 12.5, [6.0, 5.2, 4.3], [-9.2, 8.6, 8.2]);
  // Narrow bright vertical specular strip (creates liquid & porcelain window reflections!)
  addLightPanel(2.6, 16.0, [5.4, 4.9, 4.3], [9.6, 2.8, 7.2]);
  // Strong golden-amber rim strip behind subject
  addLightPanel(9.5, 11.5, [7.8, 4.1, 1.35], [8.5, 6.2, -9.0]);
  // Back-left warm copper kicker
  addLightPanel(7.5, 9.5, [5.0, 2.4, 0.85], [-8.8, 3.8, -8.4]);
  // Soft overhead crown scrim
  addLightPanel(11.5, 7.5, [3.8, 3.3, 2.7], [0, 13.5, 1.2]);
  // Subtle warm tabletop indirect reflection
  addLightPanel(18, 18, [0.82, 0.46, 0.22], [0, -11.5, 0]);

  const envRT = pmrem.fromScene(envScene, 0.024);
  disposables.forEach((d) => d.dispose());
  pmrem.dispose();

  return envRT;
}

/**
 * Generates high-resolution studio PBR textures with mobile resolution scaling.
 */
export function createStudioTextures(maxAnisotropy = 4, isMobile = false) {
  const applyAniso = (tex) => {
    tex.anisotropy = Math.min(maxAnisotropy, isMobile ? 4 : 8);
    return tex;
  };

  // Keep crisp Retina textures on phones too (generated once at startup; 0ms extra GPU render cost with mipmaps!)
  const HI = 1024;
  const MID = 512;

  // ===========================================================================
  // 1. REAL ROASTED ARABICA BEAN MICRO-SKIN PBR SUITE
  // Neutral-white-centered high-contrast cellular skin modulation map so true
  // sRGB-to-linear vertex colors render authentic dark-roast mahogany (#351507)
  // AND papery chaff (#c49462) with rich organic cellular pores & roast wrinkles!
  // ===========================================================================
  const BW = MID;
  const BH = MID;
  const beanHeight = new Float32Array(BW * BH);

  const beanRoughCanvas = document.createElement('canvas');
  beanRoughCanvas.width = BW;
  beanRoughCanvas.height = BH;
  const rCtx = beanRoughCanvas.getContext('2d');
  const roughImg = rCtx.createImageData(BW, BH);

  for (let y = 0; y < BH; y++) {
    const ny = y / BH;
    for (let x = 0; x < BW; x++) {
      const nx = x / BW;
      const sx = Math.sin(nx * Math.PI * 2) * 3.0 + nx * 16.0;
      const sy = ny * 8.5;

      // Authentic roasted specialty Arabica skin: fine silky longitudinal grain + subtle matte micro-pores
      const cellGrain =
        Math.sin(nx * Math.PI * 42 + fbm2D(nx * 8, ny * 6, 3) * 3.4) * 0.5 + 0.5;
      const velvetSkin = fbm2D(sx * 1.15, sy * 0.95, 3);
      const microPores = fbm2D(nx * 46, ny * 40, 3);
      const pit = Math.max(0, 0.36 - microPores) * 1.1;

      const h = Math.max(
        0,
        Math.min(
          1,
          velvetSkin * 0.42 + cellGrain * 0.24 + microPores * 0.34 - pit * 0.22
        )
      );
      beanHeight[y * BW + x] = h;

      // Authentic medium-full city roast satin-matte roughness (0.58..0.91 — never wet metallic!)
      const oilPatch = fbm2D(nx * 5.2 + 11.3, ny * 4.4 + 4.7, 3);
      const roughVal = Math.max(
        0.56,
        Math.min(
          0.92,
          0.8 - h * 0.14 - Math.max(0, oilPatch - 0.56) * 0.16 + pit * 0.14
        )
      );
      const rg = Math.round(roughVal * 255);
      const idx = (y * BW + x) * 4;
      roughImg.data[idx] = rg;
      roughImg.data[idx + 1] = rg;
      roughImg.data[idx + 2] = rg;
      roughImg.data[idx + 3] = 255;
    }
  }
  rCtx.putImageData(roughImg, 0, 0);

  const beanNormalMap = applyAniso(
    heightfieldToNormalTexture(beanHeight, BW, BH, 0.72, true)
  );
  const beanRoughnessMap = applyAniso(new THREE.CanvasTexture(beanRoughCanvas));
  beanRoughnessMap.wrapS = THREE.RepeatWrapping;
  beanRoughnessMap.wrapT = THREE.RepeatWrapping;

  // Neutral-warm cellular modulation texture (values ~0.78..1.0 so vertexColors keep exact roast hue!)
  const beanColorCanvas = document.createElement('canvas');
  beanColorCanvas.width = HI;
  beanColorCanvas.height = HI;
  const bCtx = beanColorCanvas.getContext('2d');

  bCtx.fillStyle = '#ebdfd4';
  bCtx.fillRect(0, 0, HI, HI);

  const mottlingCount = isMobile ? 420 : 820;
  for (let i = 0; i < mottlingCount; i++) {
    const x = hash2(i, 1.7) * HI;
    const y = hash2(i, 9.3) * HI;
    const rx = (6 + hash2(i, 3.1) * 32) * (HI / 1024);
    const ry = (16 + hash2(i, 5.9) * 74) * (HI / 1024);
    bCtx.save();
    bCtx.translate(x, y);
    bCtx.rotate((hash2(i, 7.7) - 0.5) * 0.4);
    const bright = hash2(i, 2.4) > 0.5;
    bCtx.fillStyle = bright
      ? `rgba(255, 244, 232, ${0.12 + hash2(i, 4.2) * 0.14})`
      : `rgba(115, 72, 42, ${0.12 + hash2(i, 8.1) * 0.16})`;
    bCtx.beginPath();
    bCtx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    bCtx.fill();
    bCtx.restore();
  }

  const fiberCount = isMobile ? 1200 : 2500;
  for (let i = 0; i < fiberCount; i++) {
    const x = hash2(i, 13.1) * HI;
    const y = hash2(i, 17.7) * HI;
    const len = (18 + hash2(i, 23.3) * 76) * (HI / 1024);
    bCtx.strokeStyle =
      i % 3 === 0
        ? 'rgba(82, 46, 24, 0.34)'
        : i % 3 === 1
        ? 'rgba(255, 246, 236, 0.22)'
        : 'rgba(138, 92, 58, 0.2)';
    bCtx.lineWidth = (0.7 + hash2(i, 31.9) * 1.4) * (HI / 1024);
    bCtx.beginPath();
    bCtx.moveTo(x, y);
    bCtx.bezierCurveTo(
      x + (hash2(i, 41.1) - 0.5) * 10,
      y + len * 0.33,
      x + (hash2(i, 53.7) - 0.5) * 10,
      y + len * 0.66,
      x + (hash2(i, 67.3) - 0.5) * 5,
      y + len
    );
    bCtx.stroke();
  }

  // Subtle dark cellular micro-pores
  const poreCount = isMobile ? 550 : 1100;
  for (let i = 0; i < poreCount; i++) {
    const x = hash2(i, 71.1) * HI;
    const y = hash2(i, 83.7) * HI;
    const pr = (0.8 + hash2(i, 91.3) * 2.2) * (HI / 1024);
    bCtx.fillStyle = 'rgba(65, 34, 16, 0.28)';
    bCtx.beginPath();
    bCtx.arc(x, y, pr, 0, Math.PI * 2);
    bCtx.fill();
  }

  const beanColorMap = applyAniso(new THREE.CanvasTexture(beanColorCanvas));
  beanColorMap.colorSpace = THREE.SRGBColorSpace;
  beanColorMap.wrapS = THREE.RepeatWrapping;
  beanColorMap.wrapT = THREE.RepeatWrapping;

  // ===========================================================================
  // 2. ANISOTROPIC BRUSHED STAINLESS / CERAMIC WHEEL MICRO-NORMAL MAP
  // ===========================================================================
  const MW = 128;
  const MH = 128;
  const metalHeight = new Float32Array(MW * MH);
  for (let y = 0; y < MH; y++) {
    const ring = Math.sin((y / MH) * Math.PI * 44) * 0.35 + hash2(0, y) * 0.65;
    for (let x = 0; x < MW; x++) {
      metalHeight[y * MW + x] = ring * 0.8 + hash2(x, y) * 0.2;
    }
  }
  const brushedMetalNormalMap = applyAniso(
    heightfieldToNormalTexture(metalHeight, MW, MH, 0.9, true)
  );

  // ===========================================================================
  // 3. FIGURED AMERICAN WALNUT / CARAMEL OAK PBR SUITE
  // ===========================================================================
  const woodCanvas = document.createElement('canvas');
  woodCanvas.width = HI;
  woodCanvas.height = HI;
  const wCtx = woodCanvas.getContext('2d');

  const woodGrad = wCtx.createLinearGradient(0, 0, HI, 0);
  woodGrad.addColorStop(0, '#8f6039');
  woodGrad.addColorStop(0.22, '#ad7b50');
  woodGrad.addColorStop(0.48, '#7e512e');
  woodGrad.addColorStop(0.76, '#a8764c');
  woodGrad.addColorStop(1, '#8c5d37');
  wCtx.fillStyle = woodGrad;
  wCtx.fillRect(0, 0, HI, HI);

  const grainLines = isMobile ? 240 : 400;
  for (let i = 0; i < grainLines; i++) {
    const yBase = (i / grainLines) * HI;
    const isDarkLatewood = i % 4 === 0;
    wCtx.strokeStyle = isDarkLatewood
      ? `rgba(42, 20, 8, ${0.15 + hash2(i, 5.1) * 0.14})`
      : `rgba(228, 184, 138, ${0.07 + hash2(i, 8.7) * 0.08})`;
    wCtx.lineWidth = isDarkLatewood
      ? 1.2 + hash2(i, 2.9) * 2.2
      : 0.8 + hash2(i, 3.7) * 1.5;
    wCtx.beginPath();
    wCtx.moveTo(0, yBase);
    for (let x = 0; x <= HI; x += 24) {
      const cathedral =
        Math.sin(x * 0.0062 + i * 0.09) * 15 +
        Math.sin(x * 0.019 - i * 0.18) * 5 +
        (fbm2D(x * 0.01, i * 0.08, 2) - 0.5) * 8;
      wCtx.lineTo(x, yBase + cathedral);
    }
    wCtx.stroke();
  }

  const woodMap = applyAniso(new THREE.CanvasTexture(woodCanvas));
  woodMap.colorSpace = THREE.SRGBColorSpace;
  woodMap.wrapS = THREE.RepeatWrapping;
  woodMap.wrapT = THREE.RepeatWrapping;

  const WW = 256;
  const WH = 256;
  const woodHeight = new Float32Array(WW * WH);
  for (let y = 0; y < WH; y++) {
    for (let x = 0; x < WW; x++) {
      const grain =
        Math.sin((y / WH) * Math.PI * 52 + Math.sin((x / WW) * Math.PI * 2) * 3.0) *
          0.5 +
        0.5;
      const pore = fbm2D((x / WW) * 18, (y / WH) * 64, 3);
      woodHeight[y * WW + x] = grain * 0.55 + pore * 0.45;
    }
  }
  const woodNormalMap = applyAniso(
    heightfieldToNormalTexture(woodHeight, WW, WH, 1.15, true)
  );

  // ===========================================================================
  // 4. CNC KNURLED BRASS + MICROMETRIC COLLAR + BARISTA MANOMETER DIAL
  // ===========================================================================
  const KW = 256;
  const KH = 64;
  const knurlHeight = new Float32Array(KW * KH);
  for (let y = 0; y < KH; y++) {
    for (let x = 0; x < KW; x++) {
      const u = (x / KW) * Math.PI * 2 * 48;
      const v = (y / KH) * Math.PI * 2 * 8;
      const diamond =
        Math.abs(Math.sin(u + v)) * 0.5 + Math.abs(Math.sin(u - v)) * 0.5;
      knurlHeight[y * KW + x] = Math.pow(diamond, 0.75);
    }
  }
  const knurlNormalMap = applyAniso(
    heightfieldToNormalTexture(knurlHeight, KW, KH, 2.3, true)
  );

  const dialCanvas = document.createElement('canvas');
  dialCanvas.width = 1024;
  dialCanvas.height = 128;
  const dCtx = dialCanvas.getContext('2d');
  const brassGrad = dCtx.createLinearGradient(0, 0, 0, 128);
  brassGrad.addColorStop(0, '#e3c48e');
  brassGrad.addColorStop(0.5, '#cfa866');
  brassGrad.addColorStop(1, '#b08746');
  dCtx.fillStyle = brassGrad;
  dCtx.fillRect(0, 0, 1024, 128);

  dCtx.fillStyle = '#251408';
  dCtx.font = '700 22px Outfit, sans-serif';
  dCtx.textAlign = 'center';
  for (let i = 0; i < 60; i++) {
    const tx = (i / 60) * 1024;
    const isMajor = i % 5 === 0;
    const tickH = isMajor ? 34 : 18;
    dCtx.fillRect(tx - (isMajor ? 2 : 1), 128 - tickH - 8, isMajor ? 4 : 2, tickH);
    if (isMajor) {
      const num = (i / 5).toString().padStart(2, '0');
      dCtx.fillText(num, tx, 48);
    }
  }
  const dialScaleMap = applyAniso(new THREE.CanvasTexture(dialCanvas));
  dialScaleMap.colorSpace = THREE.SRGBColorSpace;
  dialScaleMap.wrapS = THREE.RepeatWrapping;

  const gaugeCanvas = document.createElement('canvas');
  gaugeCanvas.width = 256;
  gaugeCanvas.height = 256;
  const gCtx = gaugeCanvas.getContext('2d');
  const gRad = gCtx.createRadialGradient(128, 128, 10, 128, 128, 120);
  gRad.addColorStop(0, '#2c160b');
  gRad.addColorStop(0.85, '#190b05');
  gRad.addColorStop(1, '#0e0602');
  gCtx.fillStyle = gRad;
  gCtx.fillRect(0, 0, 256, 256);

  gCtx.strokeStyle = '#d4af72';
  gCtx.lineWidth = 5;
  gCtx.beginPath();
  gCtx.arc(128, 128, 92, Math.PI * 0.78, Math.PI * 2.22);
  gCtx.stroke();

  gCtx.strokeStyle = '#e87f35';
  gCtx.lineWidth = 7;
  gCtx.beginPath();
  gCtx.arc(128, 128, 92, Math.PI * 1.55, Math.PI * 2.02);
  gCtx.stroke();

  for (let i = 0; i <= 24; i++) {
    const a = Math.PI * 0.78 + (i / 24) * (Math.PI * 1.44);
    const r1 = i % 4 === 0 ? 74 : 81;
    const r2 = 90;
    gCtx.strokeStyle = i >= 13 && i <= 20 ? '#ffae66' : '#efe3d3';
    gCtx.lineWidth = i % 4 === 0 ? 3 : 1.5;
    gCtx.beginPath();
    gCtx.moveTo(128 + Math.cos(a) * r1, 128 + Math.sin(a) * r1);
    gCtx.lineTo(128 + Math.cos(a) * r2, 128 + Math.sin(a) * r2);
    gCtx.stroke();
  }

  gCtx.fillStyle = '#efe3d3';
  gCtx.font = '800 17px Outfit, sans-serif';
  gCtx.textAlign = 'center';
  gCtx.fillText('chetrefyl', 128, 102);
  gCtx.fillStyle = '#d4af72';
  gCtx.font = '700 13px Outfit, sans-serif';
  gCtx.fillText('9 BAR • PRO', 128, 178);

  const gaugeFaceMap = applyAniso(new THREE.CanvasTexture(gaugeCanvas));
  gaugeFaceMap.colorSpace = THREE.SRGBColorSpace;

  // ===========================================================================
  // 5. ARTISANAL TIGER-STRIPE CREMA + CINEMA MARBLED LIQUID ESPRESSO SPLASH MAP
  // ===========================================================================
  const cremaCanvas = document.createElement('canvas');
  cremaCanvas.width = HI;
  cremaCanvas.height = HI;
  const cCtx = cremaCanvas.getContext('2d');

  const cx = HI / 2;
  const cremaRad = cCtx.createRadialGradient(cx, cx, HI * 0.02, cx, cx, cx);
  cremaRad.addColorStop(0, '#e5a764');
  cremaRad.addColorStop(0.28, '#c9803d');
  cremaRad.addColorStop(0.62, '#9e5620');
  cremaRad.addColorStop(0.86, '#6b330f');
  cremaRad.addColorStop(0.96, '#ce8c4e');
  cremaRad.addColorStop(1, '#ecc08a');
  cCtx.fillStyle = cremaRad;
  cCtx.fillRect(0, 0, HI, HI);

  const swirlCount = isMobile ? 240 : 420;
  for (let i = 0; i < swirlCount; i++) {
    const t = i / swirlCount;
    const baseAngle = hash2(i, 11.4) * Math.PI * 2;
    const dist = (36 + Math.pow(hash2(i, 21.8), 0.75) * 430) * (HI / 1024);
    const swirlOffset = (dist / (HI * 0.45)) * 1.5;
    const angle = baseAngle + swirlOffset;
    const x = cx + Math.cos(angle) * dist;
    const y = cx + Math.sin(angle) * dist;

    cCtx.save();
    cCtx.translate(x, y);
    cCtx.rotate(angle + Math.PI * 0.44);
    const isTigerDark = i % 3 !== 0;
    cCtx.fillStyle = isTigerDark
      ? `rgba(44, 15, 4, ${0.16 + hash2(i, 31.2) * 0.26})`
      : `rgba(248, 200, 140, ${0.15 + hash2(i, 41.6) * 0.24})`;
    cCtx.beginPath();
    cCtx.ellipse(
      0,
      0,
      (20 + hash2(i, 51.9) * 56) * (HI / 1024),
      (3.5 + hash2(i, 61.3) * 11 * (1 - t * 0.3)) * (HI / 1024),
      0,
      0,
      Math.PI * 2
    );
    cCtx.fill();
    cCtx.restore();
  }

  const bubbleCount = isMobile ? 850 : 1700;
  for (let i = 0; i < bubbleCount; i++) {
    const a = hash2(i, 77.1) * Math.PI * 2;
    const r = Math.sqrt(hash2(i, 88.4)) * (HI * 0.475);
    const x = cx + Math.cos(a) * r;
    const y = cx + Math.sin(a) * r;
    const br = (0.8 + hash2(i, 99.2) * 2.4) * (HI / 1024);
    cCtx.fillStyle =
      i % 2 === 0 ? 'rgba(255, 228, 188, 0.25)' : 'rgba(50, 18, 5, 0.2)';
    cCtx.beginPath();
    cCtx.arc(x, y, br, 0, Math.PI * 2);
    cCtx.fill();
  }

  const cremaMap = applyAniso(new THREE.CanvasTexture(cremaCanvas));
  cremaMap.colorSpace = THREE.SRGBColorSpace;

  // High-contrast Cinematic Liquid Espresso + Marbled Golden Crema Swirl Map
  const splashCanvas = document.createElement('canvas');
  splashCanvas.width = MID;
  splashCanvas.height = MID;
  const spCtx = splashCanvas.getContext('2d');
  const spGrad = spCtx.createLinearGradient(0, MID, 0, 0);
  spGrad.addColorStop(0, '#c47b39');   // frothy golden-hazelnut crema root inside cup
  spGrad.addColorStop(0.22, '#6d2f0d'); // rich amber-espresso transition
  spGrad.addColorStop(0.54, '#240b02'); // obsidian mirror-gloss dark espresso core
  spGrad.addColorStop(0.84, '#3d1504'); // backlit translucent cognac edge
  spGrad.addColorStop(1, '#7a330e');    // golden backlit wave crest lip
  spCtx.fillStyle = spGrad;
  spCtx.fillRect(0, 0, MID, MID);

  // Sweeping flowing crema filaments & dark espresso streaks following the splash motion
  for (let i = 0; i < 280; i++) {
    const sx = hash2(i, 3.7) * MID;
    const sy = MID * (0.12 + hash2(i, 8.2) * 0.88);
    const hLen = MID * (0.18 + hash2(i, 5.4) * 0.56);
    spCtx.strokeStyle =
      i % 3 === 0
        ? `rgba(244, 188, 122, ${0.16 + hash2(i, 9.1) * 0.28})`
        : i % 3 === 1
        ? `rgba(180, 96, 38, ${0.18 + hash2(i, 7.2) * 0.24})`
        : `rgba(14, 4, 1, ${0.28 + hash2(i, 4.9) * 0.3})`;
    spCtx.lineWidth = 1.0 + hash2(i, 6.3) * 4.2;
    spCtx.beginPath();
    spCtx.moveTo(sx, sy);
    spCtx.bezierCurveTo(
      sx + (hash2(i, 12.1) - 0.5) * 36,
      sy - hLen * 0.38,
      sx + (hash2(i, 15.7) - 0.5) * 42,
      sy - hLen * 0.72,
      sx + (hash2(i, 19.3) - 0.5) * 24,
      sy - hLen
    );
    spCtx.stroke();
  }
  const liquidSplashMap = applyAniso(new THREE.CanvasTexture(splashCanvas));
  liquidSplashMap.colorSpace = THREE.SRGBColorSpace;
  liquidSplashMap.wrapS = THREE.RepeatWrapping;
  liquidSplashMap.wrapT = THREE.ClampToEdgeWrapping;

  // Vertically-tileable Flowing Espresso & Tiger-Crema Stream Map (scrolls downward in GPU shader!)
  const streamCanvas = document.createElement('canvas');
  streamCanvas.width = 256;
  streamCanvas.height = 512;
  const strCtx = streamCanvas.getContext('2d');
  const strBase = strCtx.createLinearGradient(0, 0, 256, 0);
  strBase.addColorStop(0, '#2a0d03');
  strBase.addColorStop(0.25, '#59230a');
  strBase.addColorStop(0.5, '#220902');
  strBase.addColorStop(0.78, '#7a3712');
  strBase.addColorStop(1, '#2a0d03');
  strCtx.fillStyle = strBase;
  strCtx.fillRect(0, 0, 256, 512);

  // Seamless vertically-wrapping viscous golden-crema & obsidian-espresso laminar ribbons
  for (let i = 0; i < 64; i++) {
    const x0 = hash2(i, 2.3) * 256;
    const amp = 6 + hash2(i, 4.7) * 14;
    const freq = i % 2 === 0 ? 1 : 2;
    const isCrema = i % 3 === 0;
    strCtx.strokeStyle = isCrema
      ? `rgba(226, 152, 76, ${0.22 + hash2(i, 7.1) * 0.34})`
      : `rgba(18, 5, 1, ${0.32 + hash2(i, 9.3) * 0.35})`;
    strCtx.lineWidth = isCrema ? 2 + hash2(i, 5.5) * 6 : 3 + hash2(i, 8.8) * 9;
    strCtx.beginPath();
    for (let y = 0; y <= 512; y += 8) {
      const ang = (y / 512) * Math.PI * 2 * freq + i * 0.6;
      const px = x0 + Math.sin(ang) * amp;
      if (y === 0) strCtx.moveTo(px, y);
      else strCtx.lineTo(px, y);
    }
    strCtx.stroke();
  }
  const pourStreamMap = applyAniso(new THREE.CanvasTexture(streamCanvas));
  pourStreamMap.colorSpace = THREE.SRGBColorSpace;
  pourStreamMap.wrapS = THREE.RepeatWrapping;
  pourStreamMap.wrapT = THREE.RepeatWrapping;

  const CW = 256;
  const CH = 256;
  const cremaHeight = new Float32Array(CW * CH);
  for (let y = 0; y < CH; y++) {
    for (let x = 0; x < CW; x++) {
      const dx = (x - 128) / 128;
      const dy = (y - 128) / 128;
      const r = Math.sqrt(dx * dx + dy * dy);
      const ang = Math.atan2(dy, dx);
      const swirl = Math.sin(ang * 7 + r * 10) * 0.25 + 0.5;
      const microFoam = fbm2D((x / CW) * 42, (y / CH) * 42, 3);
      cremaHeight[y * CW + x] = swirl * 0.35 + microFoam * 0.65;
    }
  }
  const cremaNormalMap = applyAniso(
    heightfieldToNormalTexture(cremaHeight, CW, CH, 0.85, true)
  );

  // ===========================================================================
  // 6. TRAVERTINE, CONTACT SHADOW, VOLUMETRIC STEAM & LENS BOKEH
  // ===========================================================================
  const stoneCanvas = document.createElement('canvas');
  stoneCanvas.width = MID;
  stoneCanvas.height = MID;
  const stCtx = stoneCanvas.getContext('2d');
  stCtx.fillStyle = '#efe5d8';
  stCtx.fillRect(0, 0, MID, MID);

  for (let i = 0; i < 140; i++) {
    const y = (i / 140) * MID;
    stCtx.strokeStyle =
      i % 2 === 0 ? 'rgba(196, 174, 148, 0.16)' : 'rgba(255, 250, 244, 0.22)';
    stCtx.lineWidth = 1 + hash2(i, 12.4) * 3;
    stCtx.beginPath();
    stCtx.moveTo(0, y);
    for (let x = 0; x <= MID; x += 32) {
      stCtx.lineTo(x, y + Math.sin(x * 0.014 + i * 0.4) * 4.5);
    }
    stCtx.stroke();
  }
  const travertineMap = applyAniso(new THREE.CanvasTexture(stoneCanvas));
  travertineMap.colorSpace = THREE.SRGBColorSpace;
  travertineMap.wrapS = THREE.RepeatWrapping;
  travertineMap.wrapT = THREE.RepeatWrapping;

  // Woven Cream Bouclé / Luxury Suede Cushion Fabric PBR Suite (Crisp 512px Albedo + Tangent Normal)
  const FW = 512;
  const FH = 512;
  const fabricHeight = new Float32Array(FW * FH);
  const fabricCanvas = document.createElement('canvas');
  fabricCanvas.width = FW;
  fabricCanvas.height = FH;
  const fCtx = fabricCanvas.getContext('2d');
  const fImg = fCtx.createImageData(FW, FH);

  for (let y = 0; y < FH; y++) {
    for (let x = 0; x < FW; x++) {
      // Interlaced basket-weave bouclé yarns + organic wool slubs
      const warp = Math.sin((x / FW) * Math.PI * 2 * 36) * 0.5 + 0.5;
      const weft = Math.sin((y / FH) * Math.PI * 2 * 36) * 0.5 + 0.5;
      const checker = ((Math.floor((x / FW) * 36) + Math.floor((y / FH) * 36)) & 1) === 0;
      const weave = checker ? warp * 0.72 + weft * 0.28 : weft * 0.72 + warp * 0.28;
      const slub = fbm2D((x / FW) * 28, (y / FH) * 28, 3);
      const h = Math.max(0, Math.min(1, weave * 0.58 + slub * 0.42));
      fabricHeight[y * FW + x] = h;

      // Warm cream-oat bouclé yarn shade (#ded0be -> #faf4ea)
      const idx = (y * FW + x) * 4;
      fImg.data[idx] = Math.round(218 + h * 34);
      fImg.data[idx + 1] = Math.round(205 + h * 37);
      fImg.data[idx + 2] = Math.round(188 + h * 40);
      fImg.data[idx + 3] = 255;
    }
  }
  fCtx.putImageData(fImg, 0, 0);
  const boucleMap = applyAniso(new THREE.CanvasTexture(fabricCanvas));
  boucleMap.colorSpace = THREE.SRGBColorSpace;
  boucleMap.wrapS = THREE.RepeatWrapping;
  boucleMap.wrapT = THREE.RepeatWrapping;
  boucleMap.repeat.set(3.5, 3.5);

  const boucleNormalMap = applyAniso(
    heightfieldToNormalTexture(fabricHeight, FW, FH, 1.85, true)
  );
  boucleNormalMap.repeat.set(3.5, 3.5);

  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 256;
  shadowCanvas.height = 256;
  const sCtx = shadowCanvas.getContext('2d');
  const sGrad = sCtx.createRadialGradient(128, 128, 6, 128, 128, 124);
  sGrad.addColorStop(0, 'rgba(18, 7, 2, 0.84)');
  sGrad.addColorStop(0.36, 'rgba(26, 11, 4, 0.46)');
  sGrad.addColorStop(0.72, 'rgba(32, 14, 5, 0.12)');
  sGrad.addColorStop(1, 'rgba(32, 14, 5, 0)');
  sCtx.fillStyle = sGrad;
  sCtx.fillRect(0, 0, 256, 256);
  const contactShadowMap = new THREE.CanvasTexture(shadowCanvas);

  const steamCanvas = document.createElement('canvas');
  steamCanvas.width = 256;
  steamCanvas.height = 256;
  const stmCtx = steamCanvas.getContext('2d');
  for (let i = 0; i < 9; i++) {
    const ox = 128 + (hash2(i, 4.1) - 0.5) * 58;
    const oy = 128 + (hash2(i, 7.9) - 0.5) * 64;
    const rad = 48 + hash2(i, 2.3) * 52;
    const g = stmCtx.createRadialGradient(ox, oy, 2, ox, oy, rad);
    g.addColorStop(0, 'rgba(255, 246, 236, 0.16)');
    g.addColorStop(0.5, 'rgba(245, 228, 210, 0.06)');
    g.addColorStop(1, 'rgba(245, 228, 210, 0)');
    stmCtx.fillStyle = g;
    stmCtx.beginPath();
    stmCtx.arc(ox, oy, rad, 0, Math.PI * 2);
    stmCtx.fill();
  }
  const steamMap = new THREE.CanvasTexture(steamCanvas);

  const bokehCanvas = document.createElement('canvas');
  bokehCanvas.width = 128;
  bokehCanvas.height = 128;
  const bkCtx = bokehCanvas.getContext('2d');
  const bkGrad = bkCtx.createRadialGradient(64, 64, 4, 64, 64, 60);
  bkGrad.addColorStop(0, 'rgba(255, 228, 188, 0.85)');
  bkGrad.addColorStop(0.58, 'rgba(255, 205, 145, 0.42)');
  bkGrad.addColorStop(0.82, 'rgba(255, 190, 120, 0.24)');
  bkGrad.addColorStop(1, 'rgba(255, 180, 100, 0)');
  bkCtx.fillStyle = bkGrad;
  bkCtx.fillRect(0, 0, 128, 128);
  const bokehMap = new THREE.CanvasTexture(bokehCanvas);

  return {
    beanColorMap,
    beanNormalMap,
    beanRoughnessMap,
    brushedMetalNormalMap,
    woodMap,
    woodNormalMap,
    knurlNormalMap,
    dialScaleMap,
    gaugeFaceMap,
    cremaMap,
    liquidSplashMap,
    pourStreamMap,
    cremaNormalMap,
    travertineMap,
    boucleMap,
    boucleNormalMap,
    contactShadowMap,
    steamMap,
    bokehMap,
  };
}
