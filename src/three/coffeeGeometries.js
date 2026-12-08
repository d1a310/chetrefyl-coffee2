import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

// ============================================================================
// TRUE sRGB -> LINEAR ROASTED ARABICA COLOR PALETTE
// (Converted cleanly via THREE.Color so Three.js linear PBR never looks pale/muddy!)
// ============================================================================
const COL_ROAST_SHELL = new THREE.Color('#4c200c');    // Rich medium-full city roasted Arabica mahogany
const COL_ROAST_WARM = new THREE.Color('#6e3316');     // Warm caramelized cheek highlight
const COL_ROAST_DARK_RIM = new THREE.Color('#2a0f05'); // Deep roasted outer rim & underside
const COL_CLEFT_SHADOW = new THREE.Color('#090301');   // Deep dark narrow Arabica cleft walls
const COL_CHAFF_TAN = new THREE.Color('#cfa06e');      // Authentic papery golden-tan silverskin inside cleft
const COL_CORE_ROAST = new THREE.Color('#663417');     // Roasted porous cellular interior
const COL_CORE_CRUST = new THREE.Color('#290f05');     // Darker caramelized outer roast ring
const COL_CORE_SCROLL = new THREE.Color('#cfa172');    // Internal curled embryo parchment scroll
const _tmpCol = new THREE.Color();

/**
 * Evaluates anatomically accurate Arabica roasted coffee bean geometry!
 * Key botanical traits that make it unmistakably a REAL coffee bean (never an egg or peach):
 * 1) Planoconvex (half-ovoid) side profile: distinctly FLATTENED ventral face (z_front ~ 0.23)
 *    vs. full plump curved dorsal dome (z_back ~ -0.66) -> real 2.08 : 1.46 : 0.89 Arabica ratio!
 * 2) Adaptive vertex concentration near the front S-seam so we carve a RAZOR-SHARP, DEEP,
 *    NARROW S-CURVED CRACK running nearly pole-to-pole with crisp tucked lips!
 * 3) Subtle asymmetric kidney-oval outline + authentic dark-roast mahogany & tucked papery chaff.
 */
function evalBeanPoint(rawSx, sy, rawSz) {
  // Adaptive vertex warp on front face: pull dense geometry right onto the narrow S-cleft
  // so both the Hero Giant Bean AND all small flying/hopper beans render razor-sharp S-cracks!
  const isFront = rawSz > 0;
  let sx = rawSx;
  let sz = rawSz;
  if (isFront) {
    const absX = Math.abs(rawSx);
    const warpedAbsX = Math.pow(absX, 1.44);
    sx = Math.sign(rawSx) * warpedAbsX;
    const rem = Math.max(0, 1.0 - sy * sy - sx * sx);
    sz = Math.sqrt(rem);
  }

  // Natural plump specialty Arabica oval proportions (full gently-rounded ends, never pointy!)
  const poleAsym = 1.0 - 0.032 * sy;
  const y = sy * 0.94;
  // Slightly fuller shoulders near ends so silhouette reads unmistakably as a plump roasted Arabica bean
  const widthCurve = (1.0 + 0.055 * (1.0 - sy * sy)) * poleAsym;

  // Characteristic gentle S-shaped Arabica center crack running almost pole-to-pole
  const seamX =
    0.068 * Math.sin(sy * 2.55) + 0.012 * Math.sin(sy * 4.9 - 0.3);
  // Slight organic kidney curve along the bean's spine
  const spineCurveX = 0.022 * Math.sin(sy * 1.8);

  let px = sx * 0.76 * widthCurve + spineCurveX;

  // C1-SMOOTH PLANOCONVEX SIDE PROFILE (Zero equator crease!):
  // Smoothly transitions from plump dorsal dome (-0.64) to gently flattened ventral belly (+0.30)!
  const zBlendT = THREE.MathUtils.clamp((sz + 0.35) / 0.7, 0, 1);
  const zSmooth = zBlendT * zBlendT * (3 - 2 * zBlendT);
  const zDepthScale = THREE.MathUtils.lerp(0.64, 0.3, zSmooth);
  let pz = sz * zDepthScale * (1.0 - 0.06 * sy * sy);

  // --- RAZOR-SHARP, DEEP, NARROW S-CURVED ARABICA CLEFT ---
  const dx = px - seamX;
  const absDx = Math.abs(dx);
  const poleSpan = THREE.MathUtils.clamp((0.91 - Math.abs(sy)) / 0.22, 0, 1);
  const poleEnvelope = poleSpan * poleSpan * (3 - 2 * poleSpan);
  const frontMask = sz > 0.08 ? Math.pow(THREE.MathUtils.clamp((sz - 0.08) / 0.92, 0, 1), 0.55) : 0;

  // Narrow steep-walled canyon (half-width ~ 0.044 in center, pinching closed near poles)
  const cleftHalfW = 0.02 + 0.026 * poleEnvelope;
  const cleftCut = Math.exp(-Math.pow(absDx / cleftHalfW, 2.3)) * frontMask * poleEnvelope;

  // Tight crisp rolled lip right beside the crack
  const lipBand =
    Math.exp(-Math.pow((absDx - (cleftHalfW + 0.055)) / 0.072, 2.0)) *
    frontMask *
    poleEnvelope;

  const lobeAsym = dx >= 0 ? 1.0 : 0.965;

  px -= dx * cleftCut * 0.32;
  pz = pz * lobeAsym - cleftCut * 0.21 + lipBand * 0.028;

  // Whisper-subtle organic skin contour (smooth velvety roast, never bumpy!)
  const radialWrinkle =
    0.002 *
    Math.sin(sy * 28.0 + absDx * 22.0) *
    Math.exp(-Math.pow((absDx - 0.11) / 0.11, 2.0)) *
    frontMask *
    poleEnvelope;
  pz += radialWrinkle;

  const organic =
    0.003 * Math.sin(px * 6.5 + y * 5.0) * Math.cos(pz * 5.2 + sy * 2.1);
  px += organic * 0.4;
  const py = y + organic * 0.2;
  pz += organic * 0.4;

  // --- TRUE LINEAR ROASTED ARABICA VERTEX COLOR ---
  const roastVar = 0.5 + 0.5 * Math.sin(sy * 5.2 + px * 4.4);
  _tmpCol.copy(COL_ROAST_SHELL).lerp(COL_ROAST_WARM, roastVar * 0.45 + lipBand * 0.35);

  // Slightly deeper caramelized tone around outer perimeter and dorsal underside
  const rimDarken = THREE.MathUtils.clamp((1.0 - Math.abs(sz)) * 0.55, 0, 0.55);
  _tmpCol.lerp(COL_ROAST_DARK_RIM, rimDarken * 0.6);

  // Deep AO shadow inside the steep narrow S-cleft walls
  const shadowMask = THREE.MathUtils.clamp(cleftCut * 1.25, 0, 1);
  _tmpCol.lerp(COL_CLEFT_SHADOW, shadowMask * 0.94);

  // Subtle irregular flaky golden-tan silverskin chaff tucked DEEP inside the center line only!
  const chaffLine =
    Math.exp(-Math.pow(absDx / (cleftHalfW * 0.36), 2.2)) *
    frontMask *
    poleEnvelope *
    THREE.MathUtils.clamp(0.55 + 0.45 * Math.sin(sy * 29.0 + 0.7), 0, 1);
  _tmpCol.lerp(COL_CHAFF_TAN, chaffLine * 0.78);

  return { px, py, pz, r: _tmpCol.r, g: _tmpCol.g, b: _tmpCol.b };
}

/**
 * Full macro-sculpted Arabica coffee bean geometry (high-density 68x48 so every small bean
 * is an exact miniature twin of the Hero Giant Bean with the same sharp S-cleft & golden chaff!).
 */
export function createCoffeeBeanGeometry(segW = 68, segH = 48) {
  const geo = new THREE.SphereGeometry(1, segW, segH);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);

  for (let i = 0; i < pos.count; i++) {
    const pt = evalBeanPoint(pos.getX(i), pos.getY(i), pos.getZ(i));
    pos.setXYZ(i, pt.px, pt.py, pt.pz);
    colors[i * 3] = pt.r;
    colors[i * 3 + 1] = pt.g;
    colors[i * 3 + 2] = pt.b;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

/**
 * Ultra-crisp Left (-1) or Right (+1) half of the Giant Hero Split Coffee Bean.
 * Locks seamlessly along the sharp S-curved Arabica crack at p=0, and opens to reveal
 * a real porous roasted cross-section with outer caramelized ring & curled embryo scroll.
 */
export function createSplitBeanHalfGeometry(side = 1, segW = 112, segH = 84) {
  const geo = new THREE.SphereGeometry(1, segW, segH);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  const colors = new Float32Array(pos.count * 3);

  for (let i = 0; i < pos.count; i++) {
    const sx = pos.getX(i);
    const sy = pos.getY(i);
    const sz = pos.getZ(i);

    const isOuter = side > 0 ? sx >= -0.0001 : sx <= 0.0001;

    if (isOuter) {
      const pt = evalBeanPoint(sx, sy, sz);
      pos.setXYZ(i, pt.px, pt.py, pt.pz);
      colors[i * 3] = pt.r;
      colors[i * 3 + 1] = pt.g;
      colors[i * 3 + 2] = pt.b;
    } else {
      // Fold opposite hemisphere onto a watertight S-curved interior fracture cross-section
      // anchored directly to evalBeanPoint(0, sy, sz) -> ZERO pole beaks & ZERO closed-seam bleed!
      const depthFactor = Math.abs(sx); // 0 at outer seam rim, 1 at center of cross-section
      const rimPt = evalBeanPoint(0, sy, sz);
      const y = rimPt.py;
      const coreCenterZ = -0.18 * (1.0 - 0.08 * sy * sy);
      const pz = THREE.MathUtils.lerp(rimPt.pz, coreCenterZ, depthFactor * 0.76);

      // Internal curled cotyledon parchment channel + crisp brittle cellular fracture relief
      const radialDist = Math.sqrt(sy * sy * 0.78 + (pz + 0.18) * (pz + 0.18) * 2.4);
      const innerBlend = Math.pow(depthFactor, 1.35);
      const scrollChannel =
        Math.exp(-Math.pow(radialDist - 0.42, 2) / 0.012) *
        innerBlend *
        0.036 *
        side;

      const fractureRelief =
        innerBlend *
          (0.018 * Math.sin(sy * 16.0 + sz * 13.0) +
            0.01 * Math.cos(sy * 28.0 - sz * 23.0) +
            0.006 * Math.sin(sy * 44.0 + sz * 36.0)) -
        scrollChannel;

      // Tuck interior cap 0.004 units inside its own half so it never bleeds through closed cleft!
      const px = rimPt.px + side * (0.004 + innerBlend * 0.014) + fractureRelief;
      pos.setXYZ(i, px, y, pz);
      uv.setXY(i, 0.5 + sz * 0.48, 0.5 + sy * 0.48);

      // True sRGB-to-Linear roasted interior cross-section colors
      const crustRing = Math.pow(1.0 - depthFactor, 2.2);
      const scrollMask =
        Math.exp(-Math.pow(radialDist - 0.42, 2) / 0.0085) * depthFactor;

      _tmpCol.copy(COL_CORE_ROAST).lerp(COL_CORE_CRUST, crustRing);
      _tmpCol.lerp(COL_CORE_SCROLL, scrollMask * 0.72);

      colors[i * 3] = _tmpCol.r;
      colors[i * 3 + 1] = _tmpCol.g;
      colors[i * 3 + 2] = _tmpCol.b;
    }
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

export function createChaffShardGeometry() {
  const geo = new THREE.PlaneGeometry(0.065, 0.042, 4, 3);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const taper = 1.0 - Math.abs(y / 0.021) * 0.45;
    const curlZ = (x * x * 14.0 + y * y * 8.0) * 0.35;
    pos.setXYZ(i, x * taper, y, curlZ);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a luxury Circular Woven Cream-Bouclé Cushion seated in a Brushed-Brass Bezel
 * & Fluted Warm-Travertine Architectural Plinth ("beyaz minder").
 * Features GPU GLSL real-time cushion dimple indentation, analytical normal tilting,
 * and embedded fabric ambient-occlusion shadow (0 CPU loops, 0 shadow-plane clipping!).
 */
function createCircularBoucleCushionGeometry(radius = 1.72, height = 0.56) {
  const geo = new THREE.SphereGeometry(1, 76, 44);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;

  for (let i = 0; i < pos.count; i++) {
    const sx = pos.getX(i);
    const sy = pos.getY(i);
    const sz = pos.getZ(i);

    const ang = Math.atan2(sz, sx);
    const horizR = Math.sqrt(sx * sx + sz * sz);

    // Subtle 14-pleat tailored circular ottoman bolster seam around outer side
    const sideMask = Math.pow(Math.max(0, 1.0 - Math.abs(sy) * 1.45), 1.6);
    const pleat = Math.sin(ang * 14.0) * 0.008 * sideMask;

    // Plump pillowy circular top & softly rounded bolster edge, flat-seated bottom into brass bezel
    const rFactor = Math.pow(horizR, 0.86) * radius * (1.0 + pleat);
    let y;
    if (sy >= 0) {
      // Gently crowned pillow top (y goes 0 -> +height*0.62)
      y = Math.pow(sy, 0.72) * height * 0.62;
    } else {
      // Lower bolster tucks smoothly into the brushed-brass plinth cup
      y = -Math.pow(-sy, 0.78) * height * 0.42;
    }

    const px = horizR > 0.0001 ? (sx / horizR) * rFactor : 0;
    const pz = horizR > 0.0001 ? (sz / horizR) * rFactor : 0;
    pos.setXYZ(i, px, y, pz);

    // Clean planar top UV mapping so woven bouclé fabric never pinches at the top pole!
    uv.setXY(i, 0.5 + px * 0.34, 0.5 + pz * 0.34);
  }

  geo.computeVertexNormals();
  return geo;
}

export function createHeroPodium(textures) {
  const group = new THREE.Group();

  // Uniforms updated from ChetrefylSceneCanvas for 0ms-CPU GPU dimple + embedded AO shadow!
  const cushionUniforms = {
    uIndent: { value: 0.0 },
    uRippleTime: { value: 0.0 },
    uRippleAmp: { value: 0.0 },
    uShadowStrength: { value: 0.0 },
    uShadowRadius: { value: 1.0 },
  };

  // Tactile Woven Cream-Bouclé Cushion Material with GPU Dimple & Fabric AO Shadow
  const cushionMat = new THREE.MeshPhysicalMaterial({
    map: textures.boucleMap,
    normalMap: textures.boucleNormalMap,
    normalScale: new THREE.Vector2(0.85, 0.85),
    color: new THREE.Color('#f4eadb'),
    roughness: 0.88,
    metalness: 0.0,
    sheen: 0.58,
    sheenRoughness: 0.62,
    sheenColor: new THREE.Color('#fff9f0'),
  });

  cushionMat.onBeforeCompile = (shader) => {
    shader.uniforms.uIndent = cushionUniforms.uIndent;
    shader.uniforms.uRippleTime = cushionUniforms.uRippleTime;
    shader.uniforms.uRippleAmp = cushionUniforms.uRippleAmp;
    shader.uniforms.uShadowStrength = cushionUniforms.uShadowStrength;
    shader.uniforms.uShadowRadius = cushionUniforms.uShadowRadius;

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `
        #include <common>
        uniform float uIndent;
        uniform float uRippleTime;
        uniform float uRippleAmp;
        varying vec3 vCushionPos;
        `
      )
      .replace(
        '#include <beginnormal_vertex>',
        `
        #include <beginnormal_vertex>
        if (position.y > -0.02 && uIndent > 0.0005) {
          float rx = position.x * 0.88;
          float rz = position.z * 1.15;
          float r2 = rx * rx + rz * rz;
          float topMask = smoothstep(-0.02, 0.16, position.y);
          float gVal = exp(-r2 * 1.48) * uIndent * topMask;
          // Analytical slope of Gaussian pocket so studio light sculpts the sunken dimple rim!
          objectNormal.x += -2.0 * 1.48 * rx * 0.88 * gVal * 1.35;
          objectNormal.z += -2.0 * 1.48 * rz * 1.15 * gVal * 1.35;
          objectNormal = normalize(objectNormal);
        }
        `
      )
      .replace(
        '#include <begin_vertex>',
        `
        #include <begin_vertex>
        vCushionPos = position;
        if (position.y > -0.02) {
          float rx = position.x * 0.88;
          float rz = position.z * 1.15;
          float r2 = rx * rx + rz * rz;
          float r = sqrt(r2);
          float topMask = smoothstep(-0.02, 0.16, position.y);
          float dimple = exp(-r2 * 1.48) * uIndent * topMask;
          float pillowRidge = exp(-pow(r - 0.96, 2.0) * 3.2) * uIndent * 0.18 * topMask;
          float impactWave = sin(r * 9.5 - uRippleTime * 14.0) * exp(-r2 * 0.95) * uRippleAmp * topMask;
          transformed.y += -dimple + pillowRidge + impactWave;
        }
        `
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `
        #include <common>
        uniform float uShadowStrength;
        uniform float uShadowRadius;
        varying vec3 vCushionPos;
        `
      )
      .replace(
        '#include <map_fragment>',
        `
        #include <map_fragment>
        // Embedded physically-grounded fabric AO contact shadow directly in the bouclé fibers!
        float topAO = smoothstep(-0.04, 0.18, vCushionPos.y);
        float sr2 = (vCushionPos.x * vCushionPos.x * 0.82 + vCushionPos.z * vCushionPos.z * 1.22) / max(0.25, uShadowRadius * uShadowRadius);
        float tightCore = exp(-sr2 * 2.8) * 0.62;
        float softPenumbra = exp(-sr2 * 0.72) * 0.38;
        float contactAO = clamp((tightCore + softPenumbra) * uShadowStrength * topAO, 0.0, 0.86);
        diffuseColor.rgb *= mix(vec3(1.0), vec3(0.18, 0.09, 0.04), contactAO);
        `
      );
  };
  cushionMat.customProgramCacheKey = () => 'boucle-cushion-deform-v1';

  const champagneBrassMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#dbb678'),
    normalMap: textures.brushedMetalNormalMap,
    normalScale: new THREE.Vector2(0.14, 0.14),
    roughness: 0.22,
    metalness: 0.92,
    clearcoat: 0.25,
  });

  const travertinePlinthMat = new THREE.MeshPhysicalMaterial({
    map: textures.travertineMap,
    color: new THREE.Color('#e6d9c8'),
    roughness: 0.42,
    metalness: 0.02,
    clearcoat: 0.12,
  });

  // 1. Plush Circular Bouclé Cushion Group
  const cushionGroup = new THREE.Group();
  cushionGroup.position.y = -0.18;
  group.add(cushionGroup);

  const cushionMesh = new THREE.Mesh(
    createCircularBoucleCushionGeometry(1.74, 0.56),
    cushionMat
  );
  cushionMesh.castShadow = true;
  cushionMesh.receiveShadow = true;
  cushionGroup.add(cushionMesh);

  // Subtle tailored fabric piping welt around cushion equator
  const pipingWelt = new THREE.Mesh(
    new THREE.TorusGeometry(1.715, 0.022, 14, 72),
    new THREE.MeshStandardMaterial({
      color: '#e5d6c2',
      roughness: 0.75,
    })
  );
  pipingWelt.rotation.x = Math.PI / 2;
  pipingWelt.position.y = -0.06;
  cushionGroup.add(pipingWelt);

  // 2. Machined Satin-Brass Collar Cup cradling the bouclé cushion
  const brassCradlePts = [
    new THREE.Vector2(1.58, -0.44),
    new THREE.Vector2(1.73, -0.41),
    new THREE.Vector2(1.78, -0.3),
    new THREE.Vector2(1.75, -0.27),
    new THREE.Vector2(1.66, -0.35),
  ];
  const brassCradle = new THREE.Mesh(
    new THREE.LatheGeometry(brassCradlePts, 72),
    champagneBrassMat
  );
  brassCradle.castShadow = true;
  brassCradle.receiveShadow = true;
  group.add(brassCradle);

  // 3. Fluted Architectural Cream-Travertine Cylindrical Pedestal Column
  const plinthGeo = new THREE.CylinderGeometry(1.64, 1.72, 1.05, 84, 1);
  const pPos = plinthGeo.attributes.position;
  for (let i = 0; i < pPos.count; i++) {
    const vx = pPos.getX(i);
    const vy = pPos.getY(i);
    const vz = pPos.getZ(i);
    const r = Math.sqrt(vx * vx + vz * vz);
    if (r > 1.2) {
      const ang = Math.atan2(vz, vx);
      // 28 architectural Greco-Italian vertical flutes
      const flute = Math.sin(ang * 28.0) * 0.022;
      const scaleR = (r + flute) / r;
      pPos.setXYZ(i, vx * scaleR, vy, vz * scaleR);
    }
  }
  plinthGeo.computeVertexNormals();
  const plinthMesh = new THREE.Mesh(plinthGeo, travertinePlinthMat);
  plinthMesh.position.y = -0.94;
  plinthMesh.castShadow = true;
  plinthMesh.receiveShadow = true;
  group.add(plinthMesh);

  // 4. Dual 3D Champagne-Gold Cushion Impact Shockwave Rings (fire on exact bean landing!)
  const impactRingMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#f7d59e'),
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const impactRingMesh = new THREE.Mesh(
    new THREE.RingGeometry(0.64, 0.77, 72),
    impactRingMat
  );
  impactRingMesh.rotation.x = -Math.PI / 2;
  impactRingMesh.position.y = 0.2;
  impactRingMesh.visible = false;
  group.add(impactRingMesh);

  const impactEchoMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#fff1d6'),
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const impactEchoMesh = new THREE.Mesh(
    new THREE.RingGeometry(0.69, 0.74, 72),
    impactEchoMat
  );
  impactEchoMesh.rotation.x = -Math.PI / 2;
  impactEchoMesh.position.y = 0.21;
  impactEchoMesh.visible = false;
  group.add(impactEchoMesh);

  return {
    group,
    cushionGroup,
    cushionUniforms,
    impactRingMesh,
    impactRingMat,
    impactEchoMesh,
    impactEchoMat,
  };
}

function createFlutedConicalBurrGeometry() {
  const geo = new THREE.ConeGeometry(0.45, 0.46, 56, 18);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);
    const r = Math.sqrt(vx * vx + vz * vz);
    if (r > 0.02) {
      const t = (vy + 0.23) / 0.46;
      const ang = Math.atan2(vz, vx);
      const flute = Math.pow(0.5 + 0.5 * Math.sin(ang * 8.0 + t * 4.2), 1.7);
      const scaleR = 1.0 - (1.0 - t * 0.5) * 0.13 * (1.0 - flute);
      pos.setXYZ(i, vx * scaleR, vy, vz * scaleR);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Boutique Barista Grinder & E61 Espresso Grouphead Machine + Competition Portafilter.
 */
export function createGrinderAssembly(textures, beanMaterial, isMobile = false) {
  const root = new THREE.Group();

  const walnutBodyMat = new THREE.MeshPhysicalMaterial({
    map: textures.woodMap,
    normalMap: textures.woodNormalMap,
    normalScale: new THREE.Vector2(0.45, 0.45),
    color: new THREE.Color('#c28e60'),
    roughness: 0.3,
    metalness: 0.03,
    clearcoat: 0.52,
    clearcoatRoughness: 0.18,
  });

  const burlWalnutMat = new THREE.MeshPhysicalMaterial({
    map: textures.woodMap,
    normalMap: textures.woodNormalMap,
    normalScale: new THREE.Vector2(0.38, 0.38),
    color: new THREE.Color('#4a230f'),
    roughness: 0.22,
    metalness: 0.05,
    clearcoat: 0.78,
    clearcoatRoughness: 0.12,
  });

  const brassMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#ddb87a'),
    normalMap: textures.brushedMetalNormalMap,
    normalScale: new THREE.Vector2(0.12, 0.12),
    roughness: 0.19,
    metalness: 0.93,
    clearcoat: 0.28,
    clearcoatRoughness: 0.16,
  });

  const knurledBrassMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#d6ae6c'),
    normalMap: textures.knurlNormalMap,
    normalScale: new THREE.Vector2(0.9, 0.9),
    roughness: 0.25,
    metalness: 0.91,
  });

  const calibratedDialMat = new THREE.MeshStandardMaterial({
    map: textures.dialScaleMap,
    roughness: 0.23,
    metalness: 0.88,
  });

  const chromeMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#f6f3ee'),
    normalMap: textures.brushedMetalNormalMap,
    normalScale: new THREE.Vector2(0.08, 0.08),
    roughness: 0.08,
    metalness: 0.98,
    clearcoat: 0.45,
    clearcoatRoughness: 0.06,
  });

  const brushedSteelMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#ded9d2'),
    normalMap: textures.brushedMetalNormalMap,
    normalScale: new THREE.Vector2(0.22, 0.22),
    roughness: 0.22,
    metalness: 0.94,
  });

  const anodizedBronzeMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#211209'),
    normalMap: textures.brushedMetalNormalMap,
    normalScale: new THREE.Vector2(0.14, 0.14),
    roughness: 0.27,
    metalness: 0.78,
    clearcoat: 0.24,
    clearcoatRoughness: 0.26,
  });

  const rubberGasketMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#120c09'),
    roughness: 0.85,
    metalness: 0.05,
  });

  // On mobile phones, avoid Three.js `transmission` (which runs a full extra scene render pass + mipmap blur every frame!).
  // Physical clearcoat Fresnel crystal glass looks razor-sharp & cuts mobile Act 2 GPU cost in HALF!
  const crystalGlassMat = isMobile
    ? new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#fcf6ef'),
        transparent: true,
        opacity: 0.24,
        roughness: 0.04,
        metalness: 0.04,
        ior: 1.52,
        reflectivity: 1.0,
        clearcoat: 1.0,
        clearcoatRoughness: 0.03,
        envMapIntensity: 1.75,
        depthWrite: false,
      })
    : new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#fcf6ef'),
        transparent: true,
        opacity: 0.44,
        roughness: 0.035,
        metalness: 0.02,
        transmission: 0.86,
        ior: 1.52,
        thickness: 0.44,
        attenuationColor: new THREE.Color('#ead2ba'),
        attenuationDistance: 2.4,
        clearcoat: 1.0,
        clearcoatRoughness: 0.025,
        depthWrite: false,
      });

  // 1. SMOKED CRYSTAL HOPPER + EXTERNAL STAINLESS TIE-RODS + SPINNING BURRS
  const hopperGroup = new THREE.Group();
  hopperGroup.position.set(0, 1.35, 0);
  root.add(hopperGroup);

  const hopperProfile = [
    new THREE.Vector2(0.8, 0.02),
    new THREE.Vector2(0.845, 0.05),
    new THREE.Vector2(0.91, 0.48),
    new THREE.Vector2(0.955, 1.05),
    new THREE.Vector2(0.968, 1.5),
    new THREE.Vector2(0.952, 1.545),
    new THREE.Vector2(0.93, 1.552),
    new THREE.Vector2(0.91, 1.535),
    new THREE.Vector2(0.895, 1.05),
    new THREE.Vector2(0.85, 0.48),
    new THREE.Vector2(0.785, 0.06),
    new THREE.Vector2(0.8, 0.02),
  ];
  const hopperGlass = new THREE.Mesh(
    new THREE.LatheGeometry(hopperProfile, 64),
    crystalGlassMat
  );
  hopperGlass.renderOrder = 5;
  hopperGroup.add(hopperGlass);

  for (let rIdx = 0; rIdx < 3; rIdx++) {
    const rodAng = rIdx * ((Math.PI * 2) / 3) + 0.52;
    const rx = Math.cos(rodAng) * 0.985;
    const rz = Math.sin(rodAng) * 0.985;
    const tieRod = new THREE.Mesh(
      new THREE.CylinderGeometry(0.016, 0.016, 1.52, 14),
      chromeMat
    );
    tieRod.position.set(rx, 0.79, rz);
    tieRod.rotation.z = -Math.cos(rodAng) * 0.065;
    tieRod.rotation.x = Math.sin(rodAng) * 0.065;
    hopperGroup.add(tieRod);
  }

  const lowerHopperBezel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.875, 0.9, 0.1, 56),
    anodizedBronzeMat
  );
  lowerHopperBezel.position.y = 0.048;
  hopperGroup.add(lowerHopperBezel);

  const upperRimRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.95, 0.024, 16, 64),
    brushedSteelMat
  );
  upperRimRing.rotation.x = Math.PI / 2;
  upperRimRing.position.y = 1.545;
  hopperGroup.add(upperRimRing);

  const upperBrassHairline = new THREE.Mesh(
    new THREE.TorusGeometry(0.964, 0.01, 12, 64),
    brassMat
  );
  upperBrassHairline.rotation.x = Math.PI / 2;
  upperBrassHairline.position.y = 1.522;
  hopperGroup.add(upperBrassHairline);

  const lidGroup = new THREE.Group();
  lidGroup.position.set(0, 1.58, 0);
  const lidPts = [
    new THREE.Vector2(0.0, -0.04),
    new THREE.Vector2(0.89, -0.04),
    new THREE.Vector2(0.905, 0.0),
    new THREE.Vector2(0.995, 0.0),
    new THREE.Vector2(1.0, 0.055),
    new THREE.Vector2(0.965, 0.115),
    new THREE.Vector2(0.24, 0.13),
    new THREE.Vector2(0.0, 0.13),
  ];
  const lidDisk = new THREE.Mesh(
    new THREE.LatheGeometry(lidPts, 56),
    burlWalnutMat
  );
  const lidBrassInlay = new THREE.Mesh(
    new THREE.TorusGeometry(0.985, 0.012, 12, 56),
    brassMat
  );
  lidBrassInlay.rotation.x = Math.PI / 2;
  lidBrassInlay.position.y = 0.055;

  const lidFinialBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.27, 0.04, 36),
    brassMat
  );
  lidFinialBase.position.y = 0.135;

  const lidKnob = new THREE.Mesh(
    new THREE.CylinderGeometry(0.19, 0.17, 0.14, 40),
    knurledBrassMat
  );
  lidKnob.position.y = 0.21;

  const lidKnobCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.19, 0.03, 40),
    chromeMat
  );
  lidKnobCap.position.y = 0.29;

  lidGroup.add(lidDisk, lidBrassInlay, lidFinialBase, lidKnob, lidKnobCap);
  hopperGroup.add(lidGroup);

  const outerRingBurr = new THREE.Mesh(
    new THREE.CylinderGeometry(0.7, 0.56, 0.24, 40, 1, true),
    brushedSteelMat
  );
  outerRingBurr.position.y = 0.18;
  hopperGroup.add(outerRingBurr);

  for (let s = 0; s < 3; s++) {
    const spoke = new THREE.Mesh(
      new THREE.BoxGeometry(0.82, 0.035, 0.045),
      chromeMat
    );
    spoke.position.y = 0.36;
    spoke.rotation.y = (s * Math.PI) / 3;
    hopperGroup.add(spoke);
  }

  const burrRotorGroup = new THREE.Group();
  burrRotorGroup.position.y = 0.23;
  const burrCone = new THREE.Mesh(
    createFlutedConicalBurrGeometry(),
    brushedSteelMat
  );
  const burrLockNut = new THREE.Mesh(
    new THREE.CylinderGeometry(0.1, 0.13, 0.14, 6),
    brassMat
  );
  burrLockNut.position.y = 0.23;
  burrRotorGroup.add(burrCone, burrLockNut);
  hopperGroup.add(burrRotorGroup);

  const hopperBeansGroup = new THREE.Group();
  hopperBeansGroup.position.y = 0.42;
  hopperGroup.add(hopperBeansGroup);

  const smallBeanGeo = createCoffeeBeanGeometry(48, 34);
  const hopperBeanCount = 48;
  const hopperInstanced = new THREE.InstancedMesh(
    smallBeanGeo,
    beanMaterial,
    hopperBeanCount
  );
  const dummy = new THREE.Object3D();
  const roastTint = new THREE.Color();
  const hopperBeanSeeds = [];

  for (let i = 0; i < hopperBeanCount; i++) {
    const layer = Math.floor(i / 12);
    const angle = (i % 12) * ((Math.PI * 2) / 12) + layer * 0.37;
    const radius = 0.2 + (i % 4) * 0.145 + ((i * 7) % 10) * 0.007;
    const y = layer * 0.195 + ((i * 13) % 10) * 0.013;
    const rot = new THREE.Euler(
      ((i * 19) % 10) * 0.31,
      ((i * 23) % 10) * 0.31,
      ((i * 29) % 10) * 0.31
    );
    const s = 0.135 + ((i * 11) % 8) * 0.0045;
    hopperBeanSeeds.push({ angle, radius, y, rot, s });

    dummy.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
    dummy.rotation.copy(rot);
    dummy.scale.setScalar(s);
    dummy.updateMatrix();
    hopperInstanced.setMatrixAt(i, dummy.matrix);

    const shade = 0.85 + ((i * 17) % 9) * 0.036;
    roastTint.setRGB(shade, shade * 0.96, shade * 0.92);
    hopperInstanced.setColorAt(i, roastTint);
  }
  if (hopperInstanced.instanceColor) hopperInstanced.instanceColor.needsUpdate = true;
  hopperBeansGroup.add(hopperInstanced);

  // 2. STEPPED CNC KNURLED & LASER-CALIBRATED BRASS GRIND COLLAR
  const dialCollarGroup = new THREE.Group();
  dialCollarGroup.position.y = 1.24;
  root.add(dialCollarGroup);

  const knurledGripRing = new THREE.Mesh(
    new THREE.CylinderGeometry(0.908, 0.918, 0.11, 64),
    knurledBrassMat
  );
  knurledGripRing.position.y = 0.075;
  dialCollarGroup.add(knurledGripRing);

  const dialScaleRing = new THREE.Mesh(
    new THREE.CylinderGeometry(0.92, 0.938, 0.14, 64, 1, true),
    calibratedDialMat
  );
  dialScaleRing.position.y = -0.045;
  dialCollarGroup.add(dialScaleRing);

  const dialCore = new THREE.Mesh(
    new THREE.CylinderGeometry(0.914, 0.932, 0.14, 48),
    brassMat
  );
  dialCore.position.y = -0.045;
  dialCollarGroup.add(dialCore);

  const pointerHousing = new THREE.Mesh(
    new THREE.CylinderGeometry(0.068, 0.082, 0.2, 24),
    chromeMat
  );
  pointerHousing.rotation.z = Math.PI / 2;
  pointerHousing.position.set(-0.95, 1.24, 0.14);
  root.add(pointerHousing);

  const pointerTip = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.11, 0.085, 32),
    knurledBrassMat
  );
  pointerTip.rotation.z = Math.PI / 2;
  pointerTip.position.set(-1.06, 1.24, 0.14);
  root.add(pointerTip);

  // 3. WALNUT, BRUSHED STEEL & BRONZE CHASSIS + MANOMETER + BREW PADDLE
  const upperTowerPlate = new THREE.Mesh(
    new THREE.CylinderGeometry(0.94, 0.945, 0.09, 64),
    anodizedBronzeMat
  );
  upperTowerPlate.position.y = 1.095;
  root.add(upperTowerPlate);

  const drumPts = [
    new THREE.Vector2(0.88, 0.14),
    new THREE.Vector2(0.92, 0.19),
    new THREE.Vector2(0.938, 0.62),
    new THREE.Vector2(0.928, 1.01),
    new THREE.Vector2(0.898, 1.055),
  ];
  const bodyDrum = new THREE.Mesh(
    new THREE.LatheGeometry(drumPts, 64),
    walnutBodyMat
  );
  root.add(bodyDrum);

  for (const ry of [1.05, 0.175]) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.918, 0.014, 14, 64),
      brassMat
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = ry;
    root.add(ring);
  }

  const lowerTowerPlate = new THREE.Mesh(
    new THREE.CylinderGeometry(0.915, 0.84, 0.12, 64),
    anodizedBronzeMat
  );
  lowerTowerPlate.position.y = 0.115;
  root.add(lowerTowerPlate);

  const gaugeGroup = new THREE.Group();
  gaugeGroup.position.set(0, 0.71, 0.924);
  root.add(gaugeGroup);

  const gaugeOuterStainless = new THREE.Mesh(
    new THREE.TorusGeometry(0.232, 0.016, 16, 48),
    chromeMat
  );
  gaugeGroup.add(gaugeOuterStainless);

  const gaugeBezel = new THREE.Mesh(
    new THREE.TorusGeometry(0.212, 0.024, 20, 48),
    brassMat
  );
  gaugeBezel.position.z = 0.008;
  gaugeGroup.add(gaugeBezel);

  const gaugeBackCup = new THREE.Mesh(
    new THREE.CylinderGeometry(0.215, 0.215, 0.05, 40),
    anodizedBronzeMat
  );
  gaugeBackCup.rotation.x = Math.PI / 2;
  gaugeBackCup.position.z = -0.02;
  gaugeGroup.add(gaugeBackCup);

  const gaugeDialMesh = new THREE.Mesh(
    new THREE.CircleGeometry(0.205, 40),
    new THREE.MeshStandardMaterial({
      map: textures.gaugeFaceMap,
      roughness: 0.38,
      metalness: 0.12,
    })
  );
  gaugeDialMesh.position.z = 0.01;
  gaugeGroup.add(gaugeDialMesh);

  const gaugeNeedle = new THREE.Group();
  gaugeNeedle.position.z = 0.018;
  gaugeNeedle.rotation.z = 2.15;
  const needleBlade = new THREE.Mesh(
    new THREE.BoxGeometry(0.016, 0.155, 0.006),
    new THREE.MeshStandardMaterial({
      color: '#ff9848',
      emissive: '#7a2e05',
      roughness: 0.25,
      metalness: 0.6,
    })
  );
  needleBlade.position.y = 0.048;
  const needleCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.026, 0.026, 0.014, 20),
    brassMat
  );
  needleCap.rotation.x = Math.PI / 2;
  gaugeNeedle.add(needleBlade, needleCap);
  gaugeGroup.add(gaugeNeedle);

  const gaugeGlass = new THREE.Mesh(
    new THREE.SphereGeometry(0.21, 32, 16, 0, Math.PI * 2, 0, 0.36),
    crystalGlassMat
  );
  gaugeGlass.rotation.x = Math.PI / 2;
  gaugeGlass.position.z = -0.168;
  gaugeGlass.renderOrder = 6;
  gaugeGroup.add(gaugeGlass);

  const statusHaloMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#ffad5c'),
    emissive: new THREE.Color('#ff7b1c'),
    emissiveIntensity: 0.4,
    roughness: 0.2,
  });
  const statusHalo = new THREE.Mesh(
    new THREE.TorusGeometry(0.056, 0.009, 12, 28),
    statusHaloMat
  );
  statusHalo.position.set(-0.46, 0.69, 0.815);
  statusHalo.rotation.y = -0.48;
  root.add(statusHalo);

  const toggleSwitch = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 0.026, 0.11, 16),
    chromeMat
  );
  toggleSwitch.position.set(-0.48, 0.69, 0.855);
  toggleSwitch.rotation.x = Math.PI / 2.5;
  toggleSwitch.rotation.z = 0.35;
  root.add(toggleSwitch);

  const buttonPanel = new THREE.Mesh(
    new RoundedBoxGeometry(0.52, 0.13, 0.035, 4, 0.02),
    anodizedBronzeMat
  );
  buttonPanel.position.set(0, 0.34, 0.915);
  root.add(buttonPanel);

  for (let bIdx = -1; bIdx <= 1; bIdx++) {
    const shotBtn = new THREE.Mesh(
      new THREE.CylinderGeometry(0.038, 0.042, 0.028, 24),
      bIdx === 0 ? brassMat : chromeMat
    );
    shotBtn.rotation.x = Math.PI / 2;
    shotBtn.position.set(bIdx * 0.15, 0.34, 0.935);
    root.add(shotBtn);
  }

  const armWalnutCore = new THREE.Mesh(
    new RoundedBoxGeometry(3.34, 0.64, 1.32, 8, 0.14),
    walnutBodyMat
  );
  armWalnutCore.position.set(1.55, 0.64, -0.04);
  root.add(armWalnutCore);

  const armTopBronze = new THREE.Mesh(
    new RoundedBoxGeometry(3.28, 0.095, 1.28, 6, 0.04),
    anodizedBronzeMat
  );
  armTopBronze.position.set(1.56, 0.99, -0.04);
  root.add(armTopBronze);

  const armBotSteel = new THREE.Mesh(
    new RoundedBoxGeometry(3.26, 0.095, 1.28, 6, 0.04),
    brushedSteelMat
  );
  armBotSteel.position.set(1.56, 0.29, -0.04);
  root.add(armBotSteel);

  const armBrassStrip = new THREE.Mesh(
    new RoundedBoxGeometry(3.38, 0.032, 1.355, 4, 0.015),
    brassMat
  );
  armBrassStrip.position.set(1.55, 0.82, -0.04);
  root.add(armBrassStrip);

  const pillarWalnut = new THREE.Mesh(
    new RoundedBoxGeometry(1.16, 2.92, 1.44, 8, 0.14),
    walnutBodyMat
  );
  pillarWalnut.position.set(2.95, -0.32, -0.06);
  root.add(pillarWalnut);

  const pillarBrassTrim = new THREE.Mesh(
    new RoundedBoxGeometry(1.185, 0.038, 1.465, 4, 0.015),
    brassMat
  );
  pillarBrassTrim.position.set(2.95, 0.82, -0.06);
  root.add(pillarBrassTrim);

  for (let lv = 0; lv < 4; lv++) {
    const louver = new THREE.Mesh(
      new RoundedBoxGeometry(0.055, 1.28, 0.04, 2, 0.015),
      anodizedBronzeMat
    );
    louver.position.set(2.68 + lv * 0.17, -0.25, 0.66);
    root.add(louver);
  }

  const groupBellPts = [
    new THREE.Vector2(0.62, -0.14),
    new THREE.Vector2(0.66, -0.12),
    new THREE.Vector2(0.68, -0.04),
    new THREE.Vector2(0.76, 0.01),
    new THREE.Vector2(0.8, 0.08),
  ];
  const groupHead = new THREE.Mesh(
    new THREE.LatheGeometry(groupBellPts, 64),
    chromeMat
  );
  root.add(groupHead);

  const gasketRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.635, 0.024, 14, 56),
    rubberGasketMat
  );
  gasketRing.rotation.x = Math.PI / 2;
  gasketRing.position.y = -0.135;
  root.add(gasketRing);

  const brassIonizerRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.675, 0.028, 18, 56),
    knurledBrassMat
  );
  brassIonizerRing.rotation.x = Math.PI / 2;
  brassIonizerRing.position.y = -0.055;
  root.add(brassIonizerRing);

  const brewPaddlePivot = new THREE.Group();
  brewPaddlePivot.position.set(0, 0.03, 0);
  brewPaddlePivot.rotation.y = -0.35;
  const paddleStem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.026, 0.032, 0.34, 20),
    chromeMat
  );
  paddleStem.rotation.x = Math.PI / 2;
  paddleStem.position.z = 0.86;
  const paddleBall = new THREE.Mesh(
    new THREE.SphereGeometry(0.072, 24, 20),
    burlWalnutMat
  );
  paddleBall.position.z = 1.05;
  const paddleBrassCollar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.04, 0.04, 20),
    brassMat
  );
  paddleBrassCollar.rotation.x = Math.PI / 2;
  paddleBrassCollar.position.z = 0.98;
  brewPaddlePivot.add(paddleStem, paddleBrassCollar, paddleBall);
  root.add(brewPaddlePivot);

  for (const sideSign of [-1, 1]) {
    const forkArm = new THREE.Mesh(
      new RoundedBoxGeometry(0.75, 0.065, 0.09, 3, 0.025),
      brushedSteelMat
    );
    forkArm.position.set(0.32, -0.34, sideSign * 0.61);
    root.add(forkArm);
  }

  // 4. COMPETITION CHROMED-BRASS PORTAFILTER & BURL WALNUT LATHE HANDLE
  const portafilterGroup = new THREE.Group();
  portafilterGroup.position.set(0, -0.44, 0);
  root.add(portafilterGroup);

  const basketProfile = [
    new THREE.Vector2(0.0, -0.22),
    new THREE.Vector2(0.46, -0.22),
    new THREE.Vector2(0.56, -0.18),
    new THREE.Vector2(0.615, -0.04),
    new THREE.Vector2(0.655, 0.15),
    new THREE.Vector2(0.695, 0.2),
    new THREE.Vector2(0.675, 0.235),
    new THREE.Vector2(0.625, 0.22),
    new THREE.Vector2(0.59, 0.02),
    new THREE.Vector2(0.0, 0.02),
  ];
  const basketMesh = new THREE.Mesh(
    new THREE.LatheGeometry(basketProfile, 64),
    chromeMat
  );
  portafilterGroup.add(basketMesh);

  const earMesh = new THREE.Mesh(
    new RoundedBoxGeometry(1.54, 0.085, 0.21, 4, 0.028),
    chromeMat
  );
  earMesh.position.y = 0.155;
  portafilterGroup.add(earMesh);

  const pfBrassWaist = new THREE.Mesh(
    new THREE.TorusGeometry(0.57, 0.016, 14, 56),
    brassMat
  );
  pfBrassWaist.rotation.x = Math.PI / 2;
  pfBrassWaist.position.y = -0.15;
  portafilterGroup.add(pfBrassWaist);

  const groundsMat = new THREE.MeshStandardMaterial({
    map: textures.beanColorMap,
    normalMap: textures.beanNormalMap,
    normalScale: new THREE.Vector2(1.6, 1.6),
    color: new THREE.Color('#2d1306'),
    roughness: 0.94,
    metalness: 0.01,
  });

  const moundGeo = new THREE.SphereGeometry(
    0.605,
    48,
    28,
    0,
    Math.PI * 2,
    0,
    Math.PI * 0.52
  );
  const mPos = moundGeo.attributes.position;
  for (let i = 0; i < mPos.count; i++) {
    const vx = mPos.getX(i);
    const vy = mPos.getY(i);
    const vz = mPos.getZ(i);
    const clump =
      0.028 * Math.sin(vx * 19 + vz * 17) * Math.cos(vx * 13 - vz * 23) +
      0.014 * Math.sin(vx * 37 + vy * 29);
    const centerPeak = Math.exp(-(vx * vx + vz * vz) / 0.14) * 0.08;
    mPos.setXYZ(
      i,
      vx + clump * 0.35,
      vy + clump + centerPeak,
      vz + clump * 0.35
    );
  }
  moundGeo.computeVertexNormals();

  const groundsMound = new THREE.Mesh(moundGeo, groundsMat);
  groundsMound.scale.set(1, 0.45, 1);
  groundsMound.position.y = 0.13;
  portafilterGroup.add(groundsMound);

  const spoutCollector = new THREE.Mesh(
    new THREE.CylinderGeometry(0.35, 0.14, 0.2, 40),
    chromeMat
  );
  spoutCollector.position.y = -0.31;
  portafilterGroup.add(spoutCollector);

  const spoutNozzlePts = [
    new THREE.Vector2(0.042, -0.52),
    new THREE.Vector2(0.068, -0.52),
    new THREE.Vector2(0.095, -0.43),
    new THREE.Vector2(0.145, -0.39),
    new THREE.Vector2(0.145, -0.36),
  ];
  const spoutNozzle = new THREE.Mesh(
    new THREE.LatheGeometry(spoutNozzlePts, 36),
    brassMat
  );
  portafilterGroup.add(spoutNozzle);

  const handlePivot = new THREE.Group();
  handlePivot.position.set(0.62, 0.04, 0.08);
  handlePivot.rotation.z = -0.085;
  handlePivot.rotation.y = -0.14;
  portafilterGroup.add(handlePivot);

  const neckPts = [
    new THREE.Vector2(0.125, 0.0),
    new THREE.Vector2(0.092, 0.18),
    new THREE.Vector2(0.095, 0.36),
    new THREE.Vector2(0.118, 0.45),
  ];
  const handleNeck = new THREE.Mesh(
    new THREE.LatheGeometry(neckPts, 32),
    chromeMat
  );
  handleNeck.rotation.z = -Math.PI / 2;
  handlePivot.add(handleNeck);

  const handleFerrule = new THREE.Mesh(
    new THREE.CylinderGeometry(0.142, 0.118, 0.13, 36),
    brassMat
  );
  handleFerrule.rotation.z = -Math.PI / 2;
  handleFerrule.position.x = 0.51;
  handlePivot.add(handleFerrule);

  const gripPts = [
    new THREE.Vector2(0.14, 0.0),
    new THREE.Vector2(0.132, 0.16),
    new THREE.Vector2(0.162, 0.55),
    new THREE.Vector2(0.198, 1.05),
    new THREE.Vector2(0.192, 1.36),
    new THREE.Vector2(0.158, 1.48),
  ];
  const gripMesh = new THREE.Mesh(
    new THREE.LatheGeometry(gripPts, 44),
    burlWalnutMat
  );
  gripMesh.rotation.z = -Math.PI / 2;
  gripMesh.position.x = 0.57;
  handlePivot.add(gripMesh);

  const pommelPts = [
    new THREE.Vector2(0.158, 0.0),
    new THREE.Vector2(0.145, 0.06),
    new THREE.Vector2(0.09, 0.095),
    new THREE.Vector2(0.0, 0.105),
  ];
  const pommelCap = new THREE.Mesh(
    new THREE.LatheGeometry(pommelPts, 36),
    brassMat
  );
  pommelCap.rotation.z = -Math.PI / 2;
  pommelCap.position.x = 2.05;
  handlePivot.add(pommelCap);

  const grindParticlesCount = 80;
  const grindParticleGeo = new THREE.DodecahedronGeometry(0.022, 1);
  const grindParticles = new THREE.InstancedMesh(
    grindParticleGeo,
    groundsMat,
    grindParticlesCount
  );
  grindParticles.position.set(0, -0.17, 0);
  root.add(grindParticles);

  return {
    root,
    hopperGroup,
    lidGroup,
    burrRotorGroup,
    dialCollarGroup,
    gaugeNeedle,
    statusHaloMat,
    brewPaddlePivot,
    hopperBeansGroup,
    hopperInstanced,
    hopperBeanSeeds,
    portafilterGroup,
    groundsMound,
    grindParticles,
    grindParticlesCount,
  };
}

function createSculptedCupHandleGeometry() {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.78, 0.93, 0),
    new THREE.Vector3(0.95, 0.96, 0),
    new THREE.Vector3(1.19, 0.92, 0),
    new THREE.Vector3(1.27, 0.69, 0),
    new THREE.Vector3(1.11, 0.43, 0),
    new THREE.Vector3(0.86, 0.36, 0),
    new THREE.Vector3(0.67, 0.37, 0),
  ]);

  const tubularSegments = 52;
  const radialSegments = 24;
  const frames = curve.computeFrenetFrames(tubularSegments, false);

  const positions = [];
  const uvs = [];
  const indices = [];

  for (let i = 0; i <= tubularSegments; i++) {
    const u = i / tubularSegments;
    const pt = curve.getPointAt(u);
    const N = frames.normals[i];
    const B = frames.binormals[i];

    const rootFlareTop = Math.exp(-u * 13.0) * 0.72;
    const rootFlareBot = Math.exp(-(1 - u) * 12.0) * 0.68;
    const flare = 1.0 + rootFlareTop + rootFlareBot;
    const thumbArch = 1.0 + Math.exp(-Math.pow(u - 0.24, 2) / 0.03) * 0.16;

    const rInPlane = 0.064 * flare;
    const rRibbonZ = 0.082 * flare * thumbArch;

    for (let j = 0; j <= radialSegments; j++) {
      const v = (j / radialSegments) * Math.PI * 2;
      const cosV = -Math.cos(v);
      const sinV = Math.sin(v);

      const sx = Math.sign(cosV) * Math.pow(Math.abs(cosV), 0.88) * rInPlane;
      const sy = Math.sign(sinV) * Math.pow(Math.abs(sinV), 0.88) * rRibbonZ;

      positions.push(
        pt.x + N.x * sx + B.x * sy,
        pt.y + N.y * sx + B.y * sy,
        pt.z + N.z * sx + B.z * sy
      );
      uvs.push(u, j / radialSegments);
    }
  }

  const stride = radialSegments + 1;
  for (let i = 0; i < tubularSegments; i++) {
    for (let j = 0; j < radialSegments; j++) {
      const a = i * stride + j;
      const b = (i + 1) * stride + j;
      const c = (i + 1) * stride + (j + 1);
      const d = i * stride + (j + 1);
      indices.push(a, b, d, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setIndex(indices);
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  return geo;
}

function createMeniscusCremaGeometry(radius = 0.78, radialSegs = 56, ringSegs = 16) {
  const positions = [0, 0, 0];
  const uvs = [0.5, 0.5];
  const indices = [];

  for (let rIdx = 1; rIdx <= ringSegs; rIdx++) {
    const rt = rIdx / ringSegs;
    const r = rt * radius;
    const meniscusY = Math.pow(rt, 5.0) * 0.044 - Math.exp(-rt * rt * 18.0) * 0.008;

    for (let aIdx = 0; aIdx <= radialSegs; aIdx++) {
      const ang = (aIdx / radialSegs) * Math.PI * 2;
      const cosA = Math.cos(ang);
      const sinA = Math.sin(ang);
      positions.push(cosA * r, meniscusY, sinA * r);
      uvs.push(0.5 + cosA * rt * 0.5, 0.5 + sinA * rt * 0.5);
    }
  }

  const stride = radialSegs + 1;
  for (let a = 0; a < radialSegs; a++) {
    indices.push(0, 1 + a + 1, 1 + a);
  }
  for (let rIdx = 0; rIdx < ringSegs - 1; rIdx++) {
    const row1 = 1 + rIdx * stride;
    const row2 = 1 + (rIdx + 1) * stride;
    for (let a = 0; a < radialSegs; a++) {
      indices.push(
        row1 + a,
        row1 + a + 1,
        row2 + a,
        row1 + a + 1,
        row2 + a + 1,
        row2 + a
      );
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setIndex(indices);
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  return geo;
}

// ============================================================================
// GPU-ANIMATED REALISTIC ESPRESSO POUR FLOW & CONTINUOUS ORGANIC SURGE
// (Zero stiff plastic ribbons/tentacles, 0ms CPU vertex loops!)
// ============================================================================

/**
 * GPU-animated Living Espresso Pour Stream material!
 * Scrolls marbled golden-crema & dark-espresso ribbons downward at high speed while
 * sculpting smooth laminar vena-contracta tapering and honey-tail micro-waves in the vertex shader.
 */
function createLivingEspressoPourMaterial(textures, pourUniforms) {
  const mat = new THREE.MeshPhysicalMaterial({
    map: textures.pourStreamMap,
    normalMap: textures.cremaNormalMap,
    normalScale: new THREE.Vector2(0.18, 0.18),
    color: new THREE.Color('#c8864e'),
    roughness: 0.025,
    metalness: 0.02,
    clearcoat: 1.0,
    clearcoatRoughness: 0.015,
    ior: 1.38,
  });

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = pourUniforms.uTime;

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `
        #include <common>
        uniform float uTime;
        `
      )
      .replace(
        '#include <begin_vertex>',
        `
        #include <begin_vertex>
        // tDown = 0 at brass spout nozzle (+1.175), 1 at crema impact (-1.175)
        float tDown = clamp(1.0 - (position.y + 1.175) / 2.35, 0.0, 1.0);
        float env = sin(tDown * 3.14159265);
        // Authentic viscous honey-tail: clings wide at nozzle, tapers smoothly, flares subtly into crema!
        float nozzleCling = exp(-tDown * 11.0) * 0.42;
        float entryFlare = exp(-(1.0 - tDown) * 14.0) * 0.36;
        float venaNarrow = 1.0 - 0.28 * sin(tDown * 2.55) + nozzleCling + entryFlare;
        // Travelling viscous laminar surface-tension micro-waves
        float ripple = 1.0 + 0.075 * sin(tDown * 18.0 - uTime * 19.0) * env;
        float swayX = sin(tDown * 5.2 - uTime * 10.5) * 0.008 * env;
        float swayZ = cos(tDown * 4.6 - uTime * 9.2) * 0.006 * env;
        transformed.x = transformed.x * venaNarrow * ripple + swayX;
        transformed.z = transformed.z * venaNarrow * ripple + swayZ;
        `
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `
        #include <common>
        uniform float uTime;
        `
      )
      .replace(
        '#include <map_fragment>',
        `
        #ifdef USE_MAP
          vec2 flowUv = vMapUv;
          // Rapid downward viscous flow of marbled espresso & golden crema ribbons!
          flowUv.y += uTime * 2.15;
          flowUv.x += sin(vMapUv.y * 8.0 - uTime * 5.0) * 0.04;
          vec4 sampledDiffuseColor = texture2D( map, flowUv );
          diffuseColor *= sampledDiffuseColor;
        #endif
        `
      )
      .replace(
        '#include <opaque_fragment>',
        `
        // Subtle backlit warm amber liquid sheen along edges of the honey-tail pour
        float fPour = pow(1.0 - clamp(abs(dot(geometryNormal, geometryViewDir)), 0.0, 1.0), 2.5);
        outgoingLight += vec3(0.55, 0.21, 0.03) * fPour;
        #include <opaque_fragment>
        `
      );
  };
  mat.customProgramCacheKey = () => 'living-espresso-pour-v1';
  return mat;
}

/**
 * PHYSICALLY-LEVEL LIVING CREMA SURFACE (gravity-true liquid!)
 * The liquid plane is solved every frame from real gravity in cup-local space with a damped
 * spring (ChetrefylSceneCanvas), so when the cup tilts the coffee stays LEVEL in the world, rises on
 * the low side, brims against the lip and only then spills. Radius hugs the inner porcelain wall
 * at every height, so the surface never pokes through the cup.
 */
const CUP_INNER_RADIUS_GLSL = `
  float cupInnerR(float y) {
    if (y >= 1.075) return mix(0.792, 0.806, clamp((y - 1.075) / 0.045, 0.0, 1.0));
    if (y >= 0.84) return mix(0.752, 0.792, (y - 0.84) / 0.235);
    if (y >= 0.56) return mix(0.655, 0.752, (y - 0.56) / 0.28);
    if (y >= 0.32) return mix(0.5, 0.655, (y - 0.32) / 0.24);
    return mix(0.3, 0.5, clamp((y - 0.18) / 0.14, 0.0, 1.0));
  }
`;

function createLivingCremaSurfaceMaterial(textures, liquidUniforms) {
  const mat = new THREE.MeshPhysicalMaterial({
    map: textures.cremaMap,
    normalMap: textures.cremaNormalMap,
    normalScale: new THREE.Vector2(0.55, 0.55),
    color: new THREE.Color('#e6a664'),
    roughness: 0.13,
    metalness: 0.02,
    clearcoat: 0.98,
    clearcoatRoughness: 0.06,
    ior: 1.38,
  });

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = liquidUniforms.uTime;
    shader.uniforms.uPourActive = liquidUniforms.uPourActive;
    shader.uniforms.uSlosh = liquidUniforms.uSlosh;
    shader.uniforms.uLevel = liquidUniforms.uLevel;
    shader.uniforms.uTilt = liquidUniforms.uTilt;
    shader.uniforms.uRimY = liquidUniforms.uRimY;
    shader.uniforms.uSwirl = liquidUniforms.uSwirl;

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `
        #include <common>
        uniform float uTime;
        uniform float uPourActive;
        uniform float uSlosh;
        uniform float uLevel;
        uniform vec2 uTilt;
        uniform float uRimY;
        varying float vCremaR;
        ${CUP_INNER_RADIUS_GLSL}
        `
      )
      .replace(
        '#include <beginnormal_vertex>',
        `
        #include <beginnormal_vertex>
        float nRLen = length(position.xz);
        float nRt = clamp(nRLen / 0.785, 0.0, 1.0);
        vec2 nDir = nRLen > 0.00001 ? position.xz / nRLen : vec2(0.0);
        // Analytical slope of concentric capillary ripples so studio softbox specular glints across crema!
        float dPourDr = cos(nRt * 0.785 * 24.0 - uTime * 11.5) * exp(-nRt * 1.65) * 0.24 * uPourActive;
        float dSlosh = cos(nDir.x * nRt * 6.0 + nDir.y * nRt * 4.4 - uTime * 6.2) * 0.14 * uSlosh;
        objectNormal = normalize(vec3(
          -uTilt.x - nDir.x * dPourDr - dSlosh * 0.7,
          1.0,
          -uTilt.y - nDir.y * dPourDr - dSlosh * 0.5
        ));
        `
      )
      .replace(
        '#include <begin_vertex>',
        `
        #include <begin_vertex>
        float rLen = length(position.xz);
        float rt = clamp(rLen / 0.785, 0.0, 1.0);
        vec2 dirXZ = rLen > 0.00001 ? position.xz / rLen : vec2(0.0);
        vCremaR = rt;

        // Gravity-level plane through the current liquid volume height
        float rAtLevel = rt * cupInnerR(uLevel);
        float h = uLevel + dot(dirXZ * rAtLevel, uTilt);

        // Surface tension: liquid brims a hair above the lip before it breaks over
        float overRim = max(0.0, h - uRimY);
        h = min(h, uRimY) + 0.015 * smoothstep(0.0, 0.06, overRim);
        h = max(h, 0.2);

        // Hug the inner porcelain wall at whatever height this point sits
        float r = rt * (cupInnerR(min(h, uRimY)) - 0.007);

        // Concentric capillary ripples from the falling stream + central foam mound
        float pourWave = sin(rt * 0.785 * 24.0 - uTime * 11.5) * exp(-rt * 1.65) * 0.015 * uPourActive;
        float impactMound = exp(-rt * rt * 16.0) * 0.022 * uPourActive;
        // Residual slosh energy: travelling cross-waves that fade as the spring settles
        float sloshWave = sin(dirXZ.x * rt * 6.0 + dirXZ.y * rt * 4.4 - uTime * 6.2) * 0.022 * uSlosh * rt;

        transformed = vec3(
          dirXZ.x * r,
          h + position.y * (1.0 - smoothstep(0.0, 0.04, overRim)) + pourWave + impactMound + sloshWave,
          dirXZ.y * r
        );
        `
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `
        #include <common>
        uniform float uPourActive;
        uniform float uSwirl;
        varying float vCremaR;
        `
      )
      .replace(
        '#include <map_fragment>',
        `
        #ifdef USE_MAP
          // Swirl tiger-stripe crema gently in UV space without rotating the gravity-level plane!
          vec2 cUv = vMapUv - vec2(0.5);
          float swAng = uSwirl + (1.0 - vCremaR) * 0.35 * uPourActive;
          float cs = cos(swAng);
          float sn = sin(swAng);
          vec2 rotUv = vec2(cUv.x * cs - cUv.y * sn, cUv.x * sn + cUv.y * cs) + vec2(0.5);
          vec4 sampledDiffuseColor = texture2D( map, rotUv );
          diffuseColor *= sampledDiffuseColor;
        #endif
        // Where the espresso stream punches in, the crema breaks open to dark body + bright golden foam ring
        float pourCore = exp(-vCremaR * vCremaR * 44.0) * uPourActive;
        float pourHalo = exp(-pow(vCremaR - 0.16, 2.0) * 48.0) * uPourActive;
        diffuseColor.rgb *= mix(vec3(1.0), vec3(0.32, 0.16, 0.08), pourCore * 0.92);
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.24, 1.08, 0.88), pourHalo * 0.55);
        // Crema thickens and lightens where it climbs the porcelain wall (meniscus foam ring)
        float wallFoam = smoothstep(0.85, 1.0, vCremaR);
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.2, 1.12, 0.98), wallFoam * 0.62);
        `
      );
  };
  mat.customProgramCacheKey = () => 'living-crema-surface-gravity-v3';
  return mat;
}

/**
 * Glossy Backlit Espresso Overflow Film Material.
 * - Wet film only exists on the side the cup tips toward (uSpillAngle); elsewhere it retracts
 *   inside the porcelain body so the dry rim stays clean.
 * - Drips crawl down the OUTER wall over time (uDripGrow) and always hug the wall profile.
 */
function createOrganicOverflowMaterial(textures, liquidUniforms, isCremaTone = false) {
  const mat = new THREE.MeshPhysicalMaterial({
    map: textures.liquidSplashMap,
    normalMap: textures.cremaNormalMap,
    normalScale: new THREE.Vector2(0.24, 0.24),
    color: new THREE.Color(isCremaTone ? '#d49456' : '#a86736'),
    roughness: 0.022,
    metalness: 0.02,
    clearcoat: 1.0,
    clearcoatRoughness: 0.012,
    ior: 1.38,
    reflectivity: 0.96,
  });

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = liquidUniforms.uTime;
    shader.uniforms.uDripGrow = liquidUniforms.uDripGrow;
    shader.uniforms.uWet = liquidUniforms.uWet;
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `
        #include <common>
        uniform float uTime;
        uniform float uDripGrow;
        uniform float uWet;
        float cupOuterR(float y) {
          if (y >= 1.085) return mix(0.872, 0.862, clamp((y - 1.085) / 0.037, 0.0, 1.0));
          if (y >= 0.92) return mix(0.848, 0.872, (y - 0.92) / 0.165);
          if (y >= 0.68) return mix(0.785, 0.848, (y - 0.68) / 0.24);
          return mix(0.675, 0.785, clamp((y - 0.42) / 0.26, 0.0, 1.0));
        }
        `
      )
      .replace(
        '#include <begin_vertex>',
        `
        #include <begin_vertex>
        vec3 p = transformed;
        float pr = length(p.xz);
        vec2 pdir = pr > 0.00001 ? p.xz / pr : vec2(1.0, 0.0);

        // Drips crawl down the outer wall: re-project onto the wall profile at the grown height
        if (pr > 0.862 && p.y < 1.112) {
          float wallOff = pr - cupOuterR(p.y);
          float ny = 1.112 - (1.112 - p.y) * (0.12 + 0.88 * uDripGrow);
          float nr = cupOuterR(ny) + wallOff;
          p = vec3(pdir.x * nr, ny, pdir.y * nr);
          // gentle gravity-driven wobble at the running drip fronts
          p.xz += pdir * sin(uTime * 3.1 + ny * 22.0) * 0.0025 * uDripGrow;
        }

        // Wet film only on the tipped side; dry side retracts inside the porcelain lip
        float ang = atan(position.z, position.x);
        float c = cos(ang - 2.35);
        float th = mix(0.92, -0.1, uWet);
        float w = smoothstep(th, th + 0.32, c) * smoothstep(0.0, 0.08, uWet);
        vec3 hidden = vec3(pdir.x * 0.836, 1.1, pdir.y * 0.836);
        transformed = mix(hidden, p, w);
        `
      );

    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
      float fEdge = pow(1.0 - clamp(abs(dot(geometryNormal, geometryViewDir)), 0.0, 1.0), 2.75);
      outgoingLight += vec3(${isCremaTone ? '0.52, 0.22, 0.04' : '0.42, 0.14, 0.02'}) * fEdge;
      #include <opaque_fragment>
      `
    );
  };
  mat.customProgramCacheKey = () =>
    isCremaTone ? 'organic-overflow-crema-v2' : 'organic-overflow-dark-v2';
  return mat;
}

/**
 * Delicate glossy espresso lip meniscus & 2 subtle organic rounded teardrop drips kissing the white porcelain rim.
 */
function createRimOverflowDripGeometry() {
  const segsAround = 84;
  const segsAlong = 20;

  const positions = [];
  const uvs = [];
  const indices = [];

  // Exact piecewise-linear outer porcelain profile matching cupPts -> ZERO drip clipping or floating crescents!
  const evalCupOuterR = (y) => {
    if (y >= 1.085) return THREE.MathUtils.lerp(0.872, 0.862, THREE.MathUtils.clamp((y - 1.085) / 0.037, 0, 1));
    if (y >= 0.92) return THREE.MathUtils.lerp(0.848, 0.872, (y - 0.92) / 0.165);
    if (y >= 0.68) return THREE.MathUtils.lerp(0.785, 0.848, (y - 0.68) / 0.24);
    return THREE.MathUtils.lerp(0.675, 0.785, THREE.MathUtils.clamp((y - 0.42) / 0.26, 0, 1));
  };

  // 3 organic glossy dark-espresso runs kissing the tilted front-left white porcelain glaze
  const evalDripLength = (ang) => {
    const mainDrip = Math.exp(-Math.pow(ang - 2.02, 2) / 0.13) * 0.27;
    const midDrip = Math.exp(-Math.pow(ang - 2.42, 2) / 0.1) * 0.19;
    const thirdDrip = Math.exp(-Math.pow(ang - 2.78, 2) / 0.09) * 0.13;
    const wetLip = Math.pow(0.5 + 0.5 * Math.cos(ang - 2.34), 2.2) * 0.058;
    return 0.015 + wetLip + mainDrip + midDrip + thirdDrip;
  };

  for (let s = 0; s <= segsAlong; s++) {
    const st = s / segsAlong;

    for (let a = 0; a <= segsAround; a++) {
      const ang = (a / segsAround) * Math.PI * 2;
      const dripLen = evalDripLength(ang);

      let r;
      let y;

      if (st <= 0.34) {
        const lt = st / 0.34;
        r = THREE.MathUtils.lerp(0.76, 0.878, lt);
        y = 1.05 + Math.sin(lt * Math.PI * 0.66) * 0.098;
      } else {
        const dt = (st - 0.34) / 0.66;
        y = 1.116 - dt * dripLen;
        const wallR = evalCupOuterR(y);
        const bead =
          Math.exp(-Math.pow(dt - 0.84, 2) / 0.02) * 0.018 * Math.min(1.0, dripLen / 0.18);
        const taperEnd = 1.0 - Math.pow(dt, 5.0);
        r = wallR + (0.012 + bead) * taperEnd;
      }

      positions.push(Math.cos(ang) * r, y, Math.sin(ang) * r);
      uvs.push((a / segsAround) * 2.0, st);
    }
  }

  const stride = segsAround + 1;
  for (let s = 0; s < segsAlong; s++) {
    for (let a = 0; a < segsAround; a++) {
      const i0 = s * stride + a;
      const i1 = (s + 1) * stride + a;
      const i2 = (s + 1) * stride + (a + 1);
      const i3 = s * stride + (a + 1);
      indices.push(i0, i3, i1, i3, i2, i1);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setIndex(indices);
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  return geo;
}

function createTeardropDropletGeometry() {
  // Plump, surface-tension rounded liquid bead (never pointy spears or corn kernels!)
  const geo = new THREE.SphereGeometry(0.052, 20, 16);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);
    const ny = vy / 0.052;
    const taper = ny > 0 ? 1.0 - ny * 0.18 : 1.0 + ny * 0.04;
    const stretchY = ny > 0 ? vy * 1.16 : vy * 0.96;
    pos.setXYZ(i, vx * taper, stretchY, vz * taper);
  }
  geo.computeVertexNormals();
  return geo;
}

// ============================================================================
// AWARD-GRADE PHANTOM-CAMERA OPEN-FACED SWEEPING ESPRESSO SPLASH RIBBON
// Concave fluid wave rising gracefully UP & LEFT out of the brimming cup with
// 3 organic turbulent crest surges, 4 upward-whipping Rayleigh-Plateau ligaments,
// and deep obsidian-espresso Beer-Lambert optical translucency!
// ============================================================================
function evalSplashVeilCenter(u, s, out = new THREE.Vector3()) {
  // Sweeps from front-left (1.98 rad) around pure left (3.10 rad) to upper back-left (4.08 rad)
  // so the camera views straight into the dramatic glossy CONCAVE scoop of the rising espresso wave!
  const startAng = 1.98;
  const arcSpan = 2.1;
  const edge = Math.sin(u * Math.PI);
  const env = Math.pow(Math.max(0, edge), 0.65);

  // 3 smooth asymmetric organic fluid crest surges (true high-speed splash silhouette, zero mushroom dome!)
  const surgeMain = Math.exp(-Math.pow((u - 0.44) / 0.22, 2.0)) * 1.0;
  const surgeBack = Math.exp(-Math.pow((u - 0.75) / 0.17, 2.0)) * 0.72;
  const surgeFront = Math.exp(-Math.pow((u - 0.18) / 0.14, 2.0)) * 0.46;
  const waveProfile = 0.24 + 0.78 * Math.min(1.18, surgeMain + surgeBack + surgeFront);
  const crestScale = env * waveProfile;

  // Dynamic upward & outward-left launch trajectory with compact, magazine-framed reach (never collides with left headline!)
  const rFlare = (0.1 + 0.45 * crestScale) * Math.pow(s, 1.18);
  // Subtle top lip curl outward right at s > 0.72 for sculpted studio specular catchlight!
  const lipCurlR = Math.pow(Math.max(0, s - 0.68) / 0.32, 2.0) * 0.12 * crestScale;
  const r = 0.74 + s * 0.11 + rFlare + lipCurlR;

  // Rises steeply & gracefully UP out of the cup (y: 1.03 -> 1.84 at primary crest!), curling slightly over at peak
  const yClimb = (0.18 + 0.74 * crestScale) * Math.pow(s, 0.88);
  const topTurn = Math.pow(Math.max(0, s - 0.72) / 0.28, 2.1) * 0.13 * crestScale;
  // Subtle organic fluid turbulence wave across the thin membrane
  const fluidFold = Math.sin(u * Math.PI * 5.0 + s * 2.4) * 0.022 * s * env;
  const y = 1.03 + yClimb - topTurn;

  // Graceful spiral sweep carrying the wave dynamically toward the upper-left canvas
  const ang = startAng + u * arcSpan + 0.14 * Math.pow(s, 1.2) * (0.48 - u);

  const rx = r + fluidFold;
  out.set(Math.cos(ang) * rx, y, Math.sin(ang) * rx);
  return { point: out, bell: crestScale, surge: waveProfile, ang, r: rx };
}

/**
 * Watertight double-walled open sweeping obsidian-espresso liquid veil with a sculpted
 * Rayleigh-Plateau beaded leading crest.
 */
function createFluidSplashVeilGeometry() {
  const segsU = 104;
  const segsW = 34; // 0..14 outer convex face, 14..20 rounded rim bead, 20..34 inner concave scoop

  const positions = [];
  const uvs = [];
  const flows = [];
  const opticals = [];
  const indices = [];

  const pC = new THREE.Vector3();
  const pU = new THREE.Vector3();
  const pS = new THREE.Vector3();
  const tU = new THREE.Vector3();
  const tS = new THREE.Vector3();
  const nSheet = new THREE.Vector3();
  const radVec = new THREE.Vector3();

  for (let iw = 0; iw <= segsW; iw++) {
    const wt = iw / segsW;

    for (let iu = 0; iu <= segsU; iu++) {
      const u = iu / segsU;
      let s;
      let beadAngle = 0;
      let sideSign = 1;
      let isBead = false;

      if (wt <= 0.41) {
        s = (wt / 0.41) * 0.96;
        sideSign = 1;
      } else if (wt <= 0.59) {
        isBead = true;
        const bt = (wt - 0.41) / 0.18;
        beadAngle = bt * Math.PI;
        s = 0.96;
      } else {
        s = (1.0 - (wt - 0.59) / 0.41) * 0.96;
        sideSign = -1;
      }

      const info = evalSplashVeilCenter(u, s, pC);
      const epsU = 0.004;
      const epsS = 0.005;
      evalSplashVeilCenter(Math.min(1, u + epsU), s, pU);
      evalSplashVeilCenter(u, Math.min(1, s + epsS), pS);

      tU.subVectors(pU, pC).normalize();
      tS.subVectors(pS, pC).normalize();
      nSheet.crossVectors(tS, tU).normalize();
      // Point nSheet consistently outward radially from the cup center
      radVec.set(Math.cos(info.ang), 0.18, Math.sin(info.ang)).normalize();
      if (nSheet.dot(radVec) < 0) nSheet.negate();

      // Delicate razor-thin liquid curtain (0.006) expanding into a glossy beaded Rayleigh-Plateau lip!
      const env = 0.35 + 0.65 * Math.min(1, info.bell);
      const rootThick = Math.exp(-s * 6.5) * 0.032;
      const rimSwell = Math.exp(-Math.pow((s - 0.96) / 0.095, 2.0)) * 0.018;
      const halfThick = (0.0062 + rootThick + rimSwell) * env;

      let vx;
      let vy;
      let vz;
      let flowS = s;
      let thickNorm;

      if (isBead) {
        const beadR = (0.017 + 0.013 * Math.min(1, info.bell)) * (0.55 + 0.45 * info.surge);
        const offN = Math.cos(beadAngle) * beadR;
        const offT = Math.sin(beadAngle) * beadR * 1.1;
        vx = pC.x + nSheet.x * offN + tS.x * offT;
        vy = pC.y + nSheet.y * offN + tS.y * offT;
        vz = pC.z + nSheet.z * offN + tS.z * offT;
        flowS = 0.96 + Math.sin(beadAngle) * 0.04;
        thickNorm = 0.78 + 0.18 * Math.min(1, info.bell);
      } else {
        vx = pC.x + nSheet.x * halfThick * sideSign;
        vy = pC.y + nSheet.y * halfThick * sideSign;
        vz = pC.z + nSheet.z * halfThick * sideSign;
        // Thin stretched middle curtain (~0.14) reveals subtle rich backlit ruby-cognac!
        thickNorm = THREE.MathUtils.clamp(
          0.14 + Math.exp(-s * 5.0) * 0.82 + Math.exp(-Math.pow((s - 0.96) / 0.09, 2.0)) * 0.65,
          0.1,
          1.0
        );
      }

      // Delicate golden hazelnut crema ONLY right near the cup bowl root (fades cleanly into obsidian espresso!)
      const cremaRibbon =
        (0.5 + 0.5 * Math.sin(u * 18.0 + s * 7.0)) *
        Math.exp(-s * 4.2) *
        (sideSign < 0 ? 0.9 : 0.45);

      positions.push(vx, vy, vz);
      uvs.push(u * 2.2, flowS);
      flows.push(u, flowS);
      opticals.push(thickNorm, THREE.MathUtils.clamp(cremaRibbon, 0, 1));
    }
  }

  const stride = segsU + 1;
  // Auto-verify outward normal winding against cup radial direction on the outer face
  const midU = Math.floor(segsU * 0.45);
  const testI0 = 4 * stride + midU;
  const testI1 = 5 * stride + midU;
  const testI3 = 4 * stride + midU + 1;
  const v0 = new THREE.Vector3(positions[testI0 * 3], positions[testI0 * 3 + 1], positions[testI0 * 3 + 2]);
  const v1 = new THREE.Vector3(positions[testI1 * 3], positions[testI1 * 3 + 1], positions[testI1 * 3 + 2]);
  const v3 = new THREE.Vector3(positions[testI3 * 3], positions[testI3 * 3 + 1], positions[testI3 * 3 + 2]);
  const testN = new THREE.Vector3().subVectors(v1, v0).cross(new THREE.Vector3().subVectors(v3, v0));
  const testRadial = new THREE.Vector3(v0.x, 0, v0.z).normalize();
  const flipWinding = testN.dot(testRadial) < 0;

  for (let iw = 0; iw < segsW; iw++) {
    for (let iu = 0; iu < segsU; iu++) {
      const i0 = iw * stride + iu;
      const i1 = (iw + 1) * stride + iu;
      const i2 = (iw + 1) * stride + (iu + 1);
      const i3 = iw * stride + (iu + 1);
      if (flipWinding) {
        indices.push(i0, i3, i1, i1, i3, i2);
      } else {
        indices.push(i0, i1, i3, i1, i2, i3);
      }
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setIndex(indices);
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute('aFlow', new THREE.Float32BufferAttribute(flows, 2));
  geo.setAttribute('aOptical', new THREE.Float32BufferAttribute(opticals, 2));
  geo.computeVertexNormals();
  return geo;
}

/**
 * 4 Slender Dynamic Rayleigh-Plateau Breakup Ligaments whipping gracefully UPWARD & OUTWARD-LEFT
 * off the surging wave crests, pinching down to translucent ruby-cognac necks & glossy teardrop tips!
 */
function createSplashLigamentsAssembly(material) {
  const group = new THREE.Group();
  const ligamentSpecs = [
    { u: 0.21, len: 0.25, rBase: 0.021, liftBoost: 0.12, arcOut: 0.1, twist: -0.05 },
    { u: 0.42, len: 0.37, rBase: 0.025, liftBoost: 0.18, arcOut: 0.14, twist: 0.04 },
    { u: 0.54, len: 0.28, rBase: 0.02, liftBoost: 0.14, arcOut: 0.11, twist: -0.04 },
    { u: 0.74, len: 0.33, rBase: 0.022, liftBoost: 0.17, arcOut: 0.12, twist: 0.06 },
  ];
  const tipAnchors = [];

  for (const spec of ligamentSpecs) {
    const pRoot = new THREE.Vector3();
    const pPrev = new THREE.Vector3();
    const infoRoot = evalSplashVeilCenter(spec.u, 0.94, pRoot);
    evalSplashVeilCenter(spec.u, 0.84, pPrev);
    const tangent = new THREE.Vector3().subVectors(pRoot, pPrev).normalize();
    const radOut = new THREE.Vector3(Math.cos(infoRoot.ang), 0, Math.sin(infoRoot.ang));

    // Dynamic upward-outward whipping fluid arc (never drooping straight down like melting wax!)
    const ctrlPts = [];
    for (let k = 0; k <= 5; k++) {
      const f = k / 5;
      const px =
        pRoot.x +
        tangent.x * spec.len * f +
        radOut.x * spec.arcOut * f * f +
        Math.sin(f * Math.PI) * spec.twist * 0.14;
      const py =
        pRoot.y +
        tangent.y * spec.len * f +
        spec.liftBoost * Math.sin(f * Math.PI * 0.62) -
        f * f * 0.09;
      const pz =
        pRoot.z +
        tangent.z * spec.len * f +
        radOut.z * spec.arcOut * f * f;
      ctrlPts.push(new THREE.Vector3(px, py, pz));
    }
    const curve = new THREE.CatmullRomCurve3(ctrlPts);
    const tipPt = curve.getPointAt(1.0);
    const tipDir = curve.getTangentAt(1.0).normalize();
    tipAnchors.push({ pos: tipPt, dir: tipDir, u: spec.u });

    const tubSegs = 28;
    const radSegs = 14;
    const frames = curve.computeFrenetFrames(tubSegs, false);
    const positions = [];
    const uvs = [];
    const flows = [];
    const opticals = [];
    const indices = [];

    for (let i = 0; i <= tubSegs; i++) {
      const t = i / tubSegs;
      const pt = curve.getPointAt(t);
      const N = frames.normals[i];
      const B = frames.binormals[i];

      // Flared root welded into rim bead -> ultra-slender stretched neck -> glossy rounded droplet bulb!
      const rootFlare = Math.exp(-t * 9.5) * 0.55;
      const neckPinch = 1.0 - 0.72 * Math.sin(Math.min(1, t / 0.85) * Math.PI);
      const tipBulb = Math.exp(-Math.pow(t - 0.91, 2) / 0.0052) * 0.92;
      const tipCap = t > 0.95 ? Math.max(0.001, 1.0 - Math.pow((t - 0.95) / 0.05, 1.6)) : 1.0;
      const rad = spec.rBase * (neckPinch + rootFlare + tipBulb) * tipCap;

      const thickNorm = THREE.MathUtils.clamp(
        0.12 + rootFlare * 1.05 + tipBulb * 0.78,
        0.08,
        0.96
      );

      for (let j = 0; j <= radSegs; j++) {
        const v = (j / radSegs) * Math.PI * 2;
        const cosV = -Math.cos(v);
        const sinV = Math.sin(v);
        positions.push(
          pt.x + (cosV * N.x + sinV * B.x) * rad,
          pt.y + (cosV * N.y + sinV * B.y) * rad,
          pt.z + (cosV * N.z + sinV * B.z) * rad
        );
        uvs.push(j / radSegs, t);
        flows.push(spec.u, 0.94 + t * 0.24);
        opticals.push(thickNorm, Math.exp(-t * 5.0) * 0.22);
      }
    }

    const stride = radSegs + 1;
    for (let i = 0; i < tubSegs; i++) {
      for (let j = 0; j < radSegs; j++) {
        const a = i * stride + j;
        const b = (i + 1) * stride + j;
        const c = (i + 1) * stride + (j + 1);
        const d = i * stride + (j + 1);
        indices.push(a, b, d, b, c, d);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setIndex(indices);
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setAttribute('aFlow', new THREE.Float32BufferAttribute(flows, 2));
    geo.setAttribute('aOptical', new THREE.Float32BufferAttribute(opticals, 2));
    geo.computeVertexNormals();

    const mesh = new THREE.Mesh(geo, material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    group.add(mesh);
  }

  return { group, tipAnchors };
}

/**
 * Photorealistic Deep Obsidian-Espresso & Restrained Backlit Ruby-Cognac Fluid Shader!
 * - Deep obsidian-mahogany mirror-gloss body (#0c0301) with razor-sharp white studio highlights!
 * - Restrained Beer-Lambert ruby-cognac translucency ONLY in stretched thin fluid sheets & necks!
 * - Zero honey-yellow clipping under ACESFilmic tone mapping!
 */
function createBeerLambertEspressoMaterial(textures, liquidUniforms) {
  const mat = new THREE.MeshPhysicalMaterial({
    map: textures.liquidSplashMap,
    normalMap: textures.cremaNormalMap,
    normalScale: new THREE.Vector2(0.11, 0.11),
    color: new THREE.Color('#280b02'),
    roughness: 0.012,
    metalness: 0.02,
    clearcoat: 1.0,
    clearcoatRoughness: 0.008,
    ior: 1.36,
    reflectivity: 1.0,
  });

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = liquidUniforms.uTime;
    shader.uniforms.uSplashGrow = liquidUniforms.uSplashGrow;

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `
        #include <common>
        attribute vec2 aFlow;
        attribute vec2 aOptical;
        uniform float uTime;
        uniform float uSplashGrow;
        varying vec2 vFlow;
        varying vec2 vOptical;
        `
      )
      .replace(
        '#include <begin_vertex>',
        `
        #include <begin_vertex>
        vFlow = aFlow;
        vOptical = aOptical;

        // Progressive GPU streamline unfurling directly out of the tilted cup rim!
        float grow = clamp(uSplashGrow, 0.0, 1.0);
        float angRoot = 1.98 + aFlow.x * 2.1;
        vec3 rimAnchor = vec3(cos(angRoot) * 0.77, 1.05, sin(angRoot) * 0.77);
        float launchT = smoothstep(0.0, 1.0, grow);
        vec3 rel = transformed - rimAnchor;
        float capWave = sin(aFlow.x * 16.0 + aFlow.y * 12.0 - uTime * 5.0) * 0.008 * smoothstep(0.18, 0.92, aFlow.y);
        float rimPulse = sin(aFlow.x * 8.0 - uTime * 3.2) * 0.01 * smoothstep(0.65, 1.0, aFlow.y);
        transformed = rimAnchor + rel * (0.08 + 0.92 * launchT) + normal * (capWave + rimPulse) * launchT;
        `
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `
        #include <common>
        uniform float uTime;
        varying vec2 vFlow;
        varying vec2 vOptical;
        `
      )
      .replace(
        '#include <map_fragment>',
        `
        #ifdef USE_MAP
          vec2 fUv = vec2(
            vFlow.x * 2.1 + sin(vFlow.y * 5.0 - uTime * 1.4) * 0.035,
            fract(vFlow.y * 0.95 - uTime * 0.42)
          );
          vec4 sampledDiffuseColor = texture2D( map, fUv );
          diffuseColor *= sampledDiffuseColor;
        #endif

        // Authentic roasted espresso Beer-Lambert absorption:
        // thick regions -> deep obsidian espresso; thin stretched veil -> rich backlit mahogany-cognac!
        float thickness = clamp(vOptical.x, 0.0, 1.0);
        float cremaAmt = clamp(vOptical.y, 0.0, 1.0);
        vec3 deepObsidian = vec3(0.008, 0.0018, 0.0003);
        vec3 rubyCognac = vec3(0.068, 0.014, 0.0018);
        vec3 warmCrema = vec3(0.28, 0.115, 0.025);
        float thinMask = pow(1.0 - thickness, 1.9);
        vec3 fluidTint = mix(deepObsidian, rubyCognac, thinMask * 0.72);
        fluidTint = mix(fluidTint, warmCrema, cremaAmt * 0.42);
        diffuseColor.rgb = mix(diffuseColor.rgb * 0.18, fluidTint, 0.88);
        `
      )
      .replace(
        '#include <opaque_fragment>',
        `
        // Gallery-realistic backlit ruby-cognac translucency in stretched thin sheets & razor rims!
        float ndv = clamp(abs(dot(geometryNormal, geometryViewDir)), 0.0, 1.0);
        float fresnel = pow(1.0 - ndv, 3.25);
        float thinVeil = pow(1.0 - clamp(vOptical.x, 0.0, 1.0), 2.05);
        vec3 sssCognac = vec3(0.13, 0.028, 0.0025) * thinVeil * (0.38 + 0.62 * (1.0 - ndv));
        vec3 amberRim = vec3(0.24, 0.072, 0.009) * fresnel * (0.3 + 0.7 * thinVeil);
        outgoingLight += sssCognac + amberRim;
        #include <opaque_fragment>
        `
      );
  };
  mat.customProgramCacheKey = () => 'beer-lambert-espresso-veil-v3';
  return mat;
}

/**
 * Builds Act 3 Turned Caramel-Oak & Brass Inlay Podium + Hand-Glazed Bone-China Porcelain Cup +
 * Meniscus Crema + Helical Pour + CINEMATIC 5-LAYER OVERFLOWING ESPRESSO SPECTACLE!
 */
export function createCupAndPodiumAssembly(textures) {
  const stageGroup = new THREE.Group();

  // 1. TURNED CARAMEL-OAK & BRASS INLAY PODIUM
  const podiumGroup = new THREE.Group();
  stageGroup.add(podiumGroup);

  const caramelWoodMat = new THREE.MeshPhysicalMaterial({
    map: textures.woodMap,
    normalMap: textures.woodNormalMap,
    normalScale: new THREE.Vector2(0.4, 0.4),
    color: new THREE.Color('#c88d55'),
    roughness: 0.22,
    metalness: 0.04,
    clearcoat: 0.78,
    clearcoatRoughness: 0.12,
  });

  const brassInlayMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#dbb678'),
    roughness: 0.22,
    metalness: 0.9,
  });

  const podiumProfile = [
    new THREE.Vector2(0.0, -1.85),
    new THREE.Vector2(1.345, -1.85),
    new THREE.Vector2(1.295, -0.19),
    new THREE.Vector2(1.272, -0.17),
    new THREE.Vector2(1.272, -0.13),
    new THREE.Vector2(1.292, -0.11),
    new THREE.Vector2(1.28, 0.015),
    new THREE.Vector2(1.245, 0.05),
    new THREE.Vector2(1.19, 0.06),
    new THREE.Vector2(0.0, 0.06),
  ];
  const podiumMesh = new THREE.Mesh(
    new THREE.LatheGeometry(podiumProfile, 72),
    caramelWoodMat
  );
  podiumMesh.receiveShadow = true;
  podiumMesh.castShadow = true;
  podiumGroup.add(podiumMesh);

  const podiumBrassBand = new THREE.Mesh(
    new THREE.CylinderGeometry(1.294, 1.294, 0.042, 72, 1, true),
    brassInlayMat
  );
  podiumBrassBand.position.y = -0.15;
  podiumGroup.add(podiumBrassBand);

  const cupShadowMat = new THREE.MeshBasicMaterial({
    map: textures.contactShadowMap,
    transparent: true,
    opacity: 0.78,
    depthWrite: false,
  });
  const cupShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.72, 1.72),
    cupShadowMat
  );
  cupShadow.rotation.x = -Math.PI / 2;
  cupShadow.position.y = 0.063;
  podiumGroup.add(cupShadow);

  // 2. HAND-THROWN SPECIALTY BONE-CHINA PORCELAIN CUP
  const cupGroup = new THREE.Group();
  stageGroup.add(cupGroup);

  const porcelainMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#fdf9f3'),
    normalMap: textures.brushedMetalNormalMap,
    normalScale: new THREE.Vector2(0.032, 0.032),
    roughness: 0.075,
    metalness: 0.01,
    clearcoat: 1.0,
    clearcoatRoughness: 0.035,
    ior: 1.54,
  });

  const bisqueFootMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#e2d3c1'),
    roughness: 0.82,
    metalness: 0.0,
  });

  const footRingMesh = new THREE.Mesh(
    new THREE.TorusGeometry(0.455, 0.026, 16, 64),
    bisqueFootMat
  );
  footRingMesh.rotation.x = Math.PI / 2;
  footRingMesh.position.y = 0.022;
  cupGroup.add(footRingMesh);

  const cupPts = [
    new THREE.Vector2(0.0, 0.025),
    new THREE.Vector2(0.44, 0.025),
    new THREE.Vector2(0.475, 0.03),
    new THREE.Vector2(0.49, 0.085),
    new THREE.Vector2(0.555, 0.2),
    new THREE.Vector2(0.675, 0.42),
    new THREE.Vector2(0.785, 0.68),
    new THREE.Vector2(0.848, 0.92),
    new THREE.Vector2(0.872, 1.085),
    new THREE.Vector2(0.862, 1.122),
    new THREE.Vector2(0.836, 1.136),
    new THREE.Vector2(0.806, 1.12),
    new THREE.Vector2(0.792, 1.075),
    new THREE.Vector2(0.752, 0.84),
    new THREE.Vector2(0.655, 0.56),
    new THREE.Vector2(0.5, 0.32),
    new THREE.Vector2(0.3, 0.18),
    new THREE.Vector2(0.0, 0.145),
  ];
  const cupMesh = new THREE.Mesh(
    new THREE.LatheGeometry(cupPts, 96),
    porcelainMat
  );
  cupMesh.castShadow = true;
  cupMesh.receiveShadow = true;
  cupGroup.add(cupMesh);

  const kilnGoldLine = new THREE.Mesh(
    new THREE.CylinderGeometry(0.869, 0.862, 0.016, 84, 1, true),
    brassInlayMat
  );
  kilnGoldLine.position.y = 1.035;
  cupGroup.add(kilnGoldLine);

  const handleMesh = new THREE.Mesh(
    createSculptedCupHandleGeometry(),
    porcelainMat
  );
  handleMesh.castShadow = true;
  handleMesh.receiveShadow = true;
  cupGroup.add(handleMesh);

  // 3. GPU-ANIMATED MENISCUS TIGER-STRIPE CREMA & LIVING HONEY-TAIL POUR STREAM
  const liquidUniforms = {
    uTime: { value: 0 },
    uPourActive: { value: 0 },
    uSlosh: { value: 0 },
    uLevel: { value: 0.42 },
    uTilt: { value: new THREE.Vector2(0, 0) },
    uRimY: { value: 1.118 },
    uDripGrow: { value: 0 },
    uWet: { value: 0 },
    uSwirl: { value: 0 },
    uSplashGrow: { value: 0 },
  };

  const cremaMat = createLivingCremaSurfaceMaterial(textures, liquidUniforms);
  const cremaDisc = new THREE.Mesh(
    createMeniscusCremaGeometry(0.785, 72, 26),
    cremaMat
  );
  // Height & tilt are solved on the GPU from real gravity (uLevel / uTilt) — keep mesh at cup origin
  cremaDisc.position.y = 0;
  cremaDisc.frustumCulled = false;
  cremaDisc.receiveShadow = true;
  cupGroup.add(cremaDisc);

  const livingPourMat = createLivingEspressoPourMaterial(textures, liquidUniforms);
  const organicOverflowDarkMat = createOrganicOverflowMaterial(
    textures,
    liquidUniforms,
    false
  );

  // High-resolution GPU-animated flowing viscous espresso column
  const pourGeo = new THREE.CylinderGeometry(0.054, 0.036, 2.35, 32, 40);
  const pourStream = new THREE.Mesh(pourGeo, livingPourMat);
  pourStream.castShadow = true;
  stageGroup.add(pourStream);

  // 4. GRAVITY-TRUE OVERFLOW: wet lip film + wall drips + Beer-Lambert Parabolic Veil & Ligaments!
  const rimOverflowMesh = new THREE.Mesh(
    createRimOverflowDripGeometry(),
    organicOverflowDarkMat
  );
  rimOverflowMesh.castShadow = true;
  rimOverflowMesh.receiveShadow = true;
  rimOverflowMesh.frustumCulled = false;
  rimOverflowMesh.visible = false;
  cupGroup.add(rimOverflowMesh);

  // Award-grade sweeping parabolic espresso veil + 3 Rayleigh-Plateau breakup ligaments
  const splashGroup = new THREE.Group();
  cupGroup.add(splashGroup);

  const beerLambertMat = createBeerLambertEspressoMaterial(textures, liquidUniforms);
  const splashVeilMesh = new THREE.Mesh(
    createFluidSplashVeilGeometry(),
    beerLambertMat
  );
  splashVeilMesh.castShadow = true;
  splashVeilMesh.receiveShadow = true;
  splashVeilMesh.frustumCulled = false;
  splashVeilMesh.visible = false;
  splashGroup.add(splashVeilMesh);

  const { group: ligamentsGroup, tipAnchors: ligamentTipAnchors } =
    createSplashLigamentsAssembly(beerLambertMat);
  ligamentsGroup.visible = false;
  splashGroup.add(ligamentsGroup);

  const dropletGeo = createTeardropDropletGeometry();
  const dropletMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#ffffff'),
    roughness: 0.015,
    metalness: 0.02,
    clearcoat: 1.0,
    clearcoatRoughness: 0.008,
    ior: 1.37,
    reflectivity: 1.0,
  });
  dropletMat.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
      float ndvD = clamp(abs(dot(geometryNormal, geometryViewDir)), 0.0, 1.0);
      float fDrop = pow(1.0 - ndvD, 2.9);
      // Restrained backlit ruby-cognac edge refraction on glossy obsidian-espresso beads!
      outgoingLight += vec3(0.32, 0.09, 0.01) * fDrop;
      #include <opaque_fragment>
      `
    );
  };
  dropletMat.customProgramCacheKey = () => 'espresso-droplet-amber-v4';

  const dropletCount = 68;
  const dropletsInstanced = new THREE.InstancedMesh(
    dropletGeo,
    dropletMat,
    dropletCount
  );
  dropletsInstanced.frustumCulled = false;
  const dropTint = new THREE.Color();
  const zeroMatrix = new THREE.Matrix4().makeScale(0, 0, 0);
  const dropletPool = [];

  for (let i = 0; i < dropletCount; i++) {
    // Rich photorealistic obsidian-espresso & deep backlit mahogany palette (zero yellow corn-seed tint!)
    if (i % 7 === 0) dropTint.set('#632407');      // deep translucent backlit cognac bead
    else if (i % 3 === 0) dropTint.set('#280a02'); // dark mahogany espresso bead
    else dropTint.set('#0e0301');                  // mirror-gloss obsidian espresso bead
    dropletsInstanced.setColorAt(i, dropTint);
    dropletsInstanced.setMatrixAt(i, zeroMatrix);
    dropletPool.push({
      alive: false,
      age: 0,
      life: 1,
      size: 0.3,
      p: new THREE.Vector3(),
      v: new THREE.Vector3(),
    });
  }
  if (dropletsInstanced.instanceColor) dropletsInstanced.instanceColor.needsUpdate = true;
  splashGroup.add(dropletsInstanced);

  // Rising Hot Espresso Volumetric Steam Plumes
  const steamGroup = new THREE.Group();
  steamGroup.position.y = 0.98;
  cupGroup.add(steamGroup);

  const steamSprites = [];
  const steamCount = 9;
  for (let i = 0; i < steamCount; i++) {
    const sMat = new THREE.SpriteMaterial({
      map: textures.steamMap,
      color: new THREE.Color('#fff6ec'),
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const sprite = new THREE.Sprite(sMat);
    steamGroup.add(sprite);
    steamSprites.push({
      sprite,
      mat: sMat,
      phase: i / steamCount,
      driftX: ((i % 5) - 2) * 0.14,
      driftZ: (((i * 3) % 5) - 2) * 0.12,
      spin: (i % 2 === 0 ? 1 : -1) * (0.25 + (i % 3) * 0.12),
    });
  }

  return {
    stageGroup,
    podiumGroup,
    cupShadow,
    cupShadowMat,
    cupGroup,
    cremaDisc,
    liquidUniforms,
    rimOverflowMesh,
    splashVeilMesh,
    ligamentsGroup,
    ligamentTipAnchors,
    pourStream,
    splashGroup,
    dropletsInstanced,
    dropletPool,
    steamSprites,
  };
}
