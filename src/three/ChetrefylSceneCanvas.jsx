import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import {
  createCinematicCoffeeEnvironment,
  createStudioTextures,
} from './proceduralTextures';
import {
  createCoffeeBeanGeometry,
  createSplitBeanHalfGeometry,
  createChaffShardGeometry,
  createHeroPodium,
  createGrinderAssembly,
  createCupAndPodiumAssembly,
} from './coffeeGeometries';

const smoothstep = (min, max, value) => {
  const x = Math.max(0, Math.min(1, (value - min) / (max - min)));
  return x * x * (3 - 2 * x);
};

const lerp = (a, b, t) => a + (b - a) * t;

function enableStudioShadows(object3D) {
  object3D.traverse((child) => {
    if (child.isMesh || child.isInstancedMesh) {
      const mat = child.material;
      if (mat && !mat.transparent) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    }
  });
}

export default function ChetrefylSceneCanvas({
  scrollProgressRef,
  active = true,
  introPhase = 'hold',
  introRunId = 0,
  onSceneReady,
  onBeanImpact,
}) {
  const mountRef = useRef(null);
  const activeRef = useRef(active);
  const introPhaseRef = useRef(introPhase);
  const introRunIdRef = useRef(introRunId);
  const onSceneReadyRef = useRef(onSceneReady);
  const onBeanImpactRef = useRef(onBeanImpact);
  const forceResizeRef = useRef(null);

  useEffect(() => {
    activeRef.current = active;
    if (active) {
      requestAnimationFrame(() => {
        forceResizeRef.current?.(true);
      });
    }
  }, [active]);

  useEffect(() => {
    introPhaseRef.current = introPhase;
  }, [introPhase]);

  useEffect(() => {
    introRunIdRef.current = introRunId;
  }, [introRunId]);

  useEffect(() => {
    onSceneReadyRef.current = onSceneReady;
  }, [onSceneReady]);

  useEffect(() => {
    onBeanImpactRef.current = onBeanImpact;
  }, [onBeanImpact]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // --- UNIVERSAL RAZOR-SHARP 60FPS WEBGL RENDERER (Retina Phone / Tablet / Laptop / 4K) ---
    const isSmallScreen = window.innerWidth < 900;
    const isLowPowerDevice =
      typeof navigator !== 'undefined' && (navigator.hardwareConcurrency || 8) <= 4;
    // Phones have 2x-3x Retina screens: keep crisp 1.85-2.0 DPR + MSAA antialias!
    // We recover >60% GPU budget by skipping mobile shadow-map & transmission extra render passes!
    const maxDpr = isSmallScreen ? 2.0 : isLowPowerDevice ? 1.5 : 1.75;
    let currentDpr = Math.min(window.devicePixelRatio || 1, maxDpr);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
        stencil: false,
      });
    } catch {
      // Graceful fallback when WebGL is disabled or unavailable on the device
      onSceneReadyRef.current?.();
      onBeanImpactRef.current?.();
      return undefined;
    }

    const initW = Math.max(1, container.clientWidth || window.innerWidth);
    const initH = Math.max(1, container.clientHeight || window.innerHeight);
    renderer.setPixelRatio(currentDpr);
    renderer.setSize(initW, initH);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.14;
    // Desktop gets full PCFSoft shadows; mobile uses embedded GPU AO cushion shadow + cup contact shadow (0 extra depth pass!)
    renderer.shadowMap.enabled = !isSmallScreen;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const onContextLost = (e) => {
      e.preventDefault();
    };
    const onContextRestored = () => {
      forceResizeRef.current?.(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost, false);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored, false);

    // --- SCENE & BESPOKE HDR COFFEE-STUDIO SOFTBOX ENVIRONMENT ---
    const scene = new THREE.Scene();
    const envRT = createCinematicCoffeeEnvironment(renderer);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.88;

    // --- 50MM CINEMA PRIME CAMERA ---
    const camera = new THREE.PerspectiveCamera(
      36,
      Math.max(0.5, initW / Math.max(1, initH)),
      0.1,
      45
    );
    camera.position.set(0, 0, 6.35);

    // --- THREE-POINT + GOLDEN RIM + INTERNAL CRACK STUDIO LIGHTING RIG ---
    const hemiLight = new THREE.HemisphereLight('#fff2e2', '#4d2812', 0.55);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#fff6eb', 2.65);
    keyLight.position.set(-3.9, 5.4, 4.8);
    keyLight.castShadow = true;
    const shadowRes = isSmallScreen ? 768 : isLowPowerDevice ? 1024 : 1536;
    keyLight.shadow.mapSize.width = shadowRes;
    keyLight.shadow.mapSize.height = shadowRes;
    keyLight.shadow.camera.near = 1.0;
    keyLight.shadow.camera.far = 17.0;
    keyLight.shadow.camera.left = -3.8;
    keyLight.shadow.camera.right = 4.2;
    keyLight.shadow.camera.top = 4.0;
    keyLight.shadow.camera.bottom = -4.0;
    keyLight.shadow.bias = -0.00038;
    keyLight.shadow.normalBias = 0.02;
    keyLight.shadow.radius = 3.0;
    scene.add(keyLight);

    const warmRimLight = new THREE.DirectionalLight('#ff9e4a', 2.45);
    warmRimLight.position.set(4.6, 2.8, -3.6);
    scene.add(warmRimLight);

    const kickEdgeLight = new THREE.DirectionalLight('#ffd7b0', 1.05);
    kickEdgeLight.position.set(-4.4, 1.4, -3.2);
    scene.add(kickEdgeLight);

    const caramelFill = new THREE.PointLight('#d98845', 2.8, 12);
    caramelFill.position.set(0.6, -1.6, 3.0);
    scene.add(caramelFill);

    const crackGlowLight = new THREE.PointLight('#ff8a30', 0, 3.6);
    crackGlowLight.position.set(0.18, -0.1, 0.22);
    scene.add(crackGlowLight);

    // Warm studio backlight behind the thin espresso veil + crisp white window key catchlight!
    const splashBackLight = new THREE.PointLight('#ff9234', 0, 7.5);
    splashBackLight.position.set(-0.55, 0.72, -1.2);
    scene.add(splashBackLight);

    const splashSpecLight = new THREE.PointLight('#fff6eb', 0, 8.5);
    splashSpecLight.position.set(-1.65, 2.55, 2.65);
    scene.add(splashSpecLight);

    // --- HIGH-RES PBR TEXTURES & MACRO ARABICA BEAN MATERIAL ---
    const maxAniso = Math.min(renderer.capabilities.getMaxAnisotropy(), 4);
    const textures = createStudioTextures(maxAniso, isSmallScreen);

    const beanMaterial = new THREE.MeshPhysicalMaterial({
      map: textures.beanColorMap,
      normalMap: textures.beanNormalMap,
      normalScale: new THREE.Vector2(0.28, 0.28),
      roughnessMap: textures.beanRoughnessMap,
      roughness: 0.78,
      metalness: 0.0,
      clearcoat: 0.08,
      clearcoatRoughnessMap: textures.beanRoughnessMap,
      clearcoatRoughness: 0.62,
      vertexColors: true,
    });

    // =========================================================================
    // STAGE 1: HERO GIANT SPLITTABLE ARABICA BEAN + CIRCULAR BOUCLÉ CUSHION PLINTH
    // =========================================================================
    const heroStage = new THREE.Group();
    scene.add(heroStage);

    const {
      group: heroPodium,
      cushionGroup,
      cushionUniforms,
      impactRingMesh,
      impactRingMat,
      impactEchoMesh,
      impactEchoMat,
    } = createHeroPodium(textures);
    heroPodium.position.set(0.18, -1.24, 0.1);
    heroStage.add(heroPodium);

    const heroBeanGroup = new THREE.Group();
    heroBeanGroup.position.set(0.18, -0.34, 0.16);
    heroStage.add(heroBeanGroup);

    const leftHalfGeo = createSplitBeanHalfGeometry(
      -1,
      isSmallScreen ? 96 : 112,
      isSmallScreen ? 72 : 84
    );
    const rightHalfGeo = createSplitBeanHalfGeometry(
      1,
      isSmallScreen ? 96 : 112,
      isSmallScreen ? 72 : 84
    );
    const leftHalfMesh = new THREE.Mesh(leftHalfGeo, beanMaterial);
    const rightHalfMesh = new THREE.Mesh(rightHalfGeo, beanMaterial);
    leftHalfMesh.castShadow = true;
    leftHalfMesh.receiveShadow = true;
    rightHalfMesh.castShadow = true;
    rightHalfMesh.receiveShadow = true;
    heroBeanGroup.add(leftHalfMesh, rightHalfMesh);

    const roastWispSprites = [];
    for (let i = 0; i < 6; i++) {
      const wMat = new THREE.SpriteMaterial({
        map: textures.steamMap,
        color: new THREE.Color('#ffdfc0'),
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const sp = new THREE.Sprite(wMat);
      scene.add(sp);
      roastWispSprites.push({
        sprite: sp,
        mat: wMat,
        offsetAngle: (i / 6) * Math.PI * 2,
        speed: 0.65 + (i % 3) * 0.25,
      });
    }

    // =========================================================================
    // 80 INSTANCED MACRO ARABICA BEANS (Exact miniature twins of Hero Bean!)
    // =========================================================================
    const flyingBeanGeo = createCoffeeBeanGeometry(
      isSmallScreen ? 46 : 68,
      isSmallScreen ? 34 : 48
    );
    const BEAN_COUNT = isSmallScreen ? 48 : 80;
    const flyingBeans = new THREE.InstancedMesh(
      flyingBeanGeo,
      beanMaterial,
      BEAN_COUNT
    );
    flyingBeans.castShadow = !isSmallScreen;
    flyingBeans.receiveShadow = !isSmallScreen;
    flyingBeans.frustumCulled = false;
    scene.add(flyingBeans);

    const beanRoastTint = new THREE.Color();
    const beanSeeds = Array.from({ length: BEAN_COUNT }, (_, i) => {
      const angle = (i / BEAN_COUNT) * Math.PI * 2 + (i % 7) * 0.41;
      const elev = ((i % 11) / 10 - 0.5) * 2.1;
      const burstRadius = 0.65 + (((i * 19) % 23) / 23) * 1.95;

      const isAmbientHero = i < 16;
      const heroAngle = (i / 16) * Math.PI * 2 + 0.31;
      const heroRadX = 1.62 + (i % 3) * 0.64;
      const heroRadY = 1.02 + ((i + 1) % 3) * 0.36;
      const heroZ = ((i % 4) - 1.5) * 0.62;
      let hx = 0.22 + Math.cos(heroAngle) * heroRadX;
      let hy = 0.08 + Math.sin(heroAngle) * heroRadY;
      // Keep every ambient bean strictly clear of the circular bouclé cushion volume!
      if (Math.abs(hx - 0.22) < 1.98 && hy < -0.32) {
        hy = 0.88 + (i % 4) * 0.24;
        hx += hx >= 0.22 ? 0.55 : -0.55;
      }

      const climaxAngle = (i / BEAN_COUNT) * Math.PI * 2 * 2.0 + i * 0.37;
      const climaxRad = 0.98 + (((i * 13) % 19) / 19) * 1.95;
      let bxB = 0.18 + Math.cos(climaxAngle) * climaxRad;
      let byB = -0.35 + ((((i * 7) % 17) / 17) - 0.42) * 2.15;
      let bzB = ((((i * 11) % 13) / 13) - 0.5) * 1.9;
      // Carve a crystal-clear studio sightline corridor right around the sweeping upper-left espresso veil!
      if (bxB > -2.15 && bxB < 0.2 && byB > 0.0 && byB < 1.95 && bzB > -0.65) {
        if (i % 2 === 0) {
          byB -= 1.48;
        } else {
          bzB = -1.25 - (i % 3) * 0.28;
          bxB -= 0.45;
        }
      }

      const roastTone = 0.82 + ((i * 13) % 11) * 0.032;
      beanRoastTint.setRGB(roastTone, roastTone * 0.95, roastTone * 0.9);
      flyingBeans.setColorAt(i, beanRoastTint);

      return {
        isAmbientHero,
        heroPos: new THREE.Vector3(hx, hy, heroZ),
        burstDir: new THREE.Vector3(
          Math.cos(angle) * burstRadius,
          elev * 1.15 + 0.25,
          Math.sin(angle) * burstRadius * 0.75
        ),
        climaxPos: new THREE.Vector3(bxB, byB, bzB),
        rotSpeed: new THREE.Vector3(
          0.26 + (i % 5) * 0.14,
          0.32 + (i % 4) * 0.16,
          0.2 + (i % 6) * 0.12
        ),
        phase: i * 0.73,
        baseScale:
          i % 9 === 0
            ? 0.245
            : 0.152 + ((i * 17) % 10) * 0.0075,
        dropDelay: (((i * 29) % BEAN_COUNT) / BEAN_COUNT) * 0.32,
      };
    });
    if (flyingBeans.instanceColor) flyingBeans.instanceColor.needsUpdate = true;

    const crumbCount = 60;
    const crumbGeo = createChaffShardGeometry();
    const crumbMat = new THREE.MeshStandardMaterial({
      roughness: 0.78,
      metalness: 0.04,
      side: THREE.DoubleSide,
    });
    const crumbsInstanced = new THREE.InstancedMesh(
      crumbGeo,
      crumbMat,
      crumbCount
    );
    const chaffTint = new THREE.Color();
    for (let i = 0; i < crumbCount; i++) {
      if (i % 3 === 0) chaffTint.set('#d5ab79');
      else if (i % 2 === 0) chaffTint.set('#5a2b12');
      else chaffTint.set('#2e1306');
      crumbsInstanced.setColorAt(i, chaffTint);
    }
    if (crumbsInstanced.instanceColor) crumbsInstanced.instanceColor.needsUpdate = true;
    crumbsInstanced.frustumCulled = false;
    scene.add(crumbsInstanced);

    // =========================================================================
    // STAGE 2: BESPOKE GRINDER / BLEND MACHINE + PORTAFILTER
    // =========================================================================
    const grinder = createGrinderAssembly(textures, beanMaterial, isSmallScreen);
    enableStudioShadows(grinder.root);
    grinder.hopperInstanced.frustumCulled = false;
    grinder.grindParticles.frustumCulled = false;
    grinder.root.scale.setScalar(0.88);
    grinder.root.position.set(0.58, -4.5, 0);
    scene.add(grinder.root);

    // =========================================================================
    // STAGE 3: CARAMEL-OAK PODIUM + PORCELAIN CUP + HONEY POUR + 3D CROWN SPLASH
    // =========================================================================
    const cupStage = createCupAndPodiumAssembly(textures);
    enableStudioShadows(cupStage.stageGroup);
    cupStage.dropletsInstanced.frustumCulled = false;
    cupStage.stageGroup.scale.setScalar(0.92);
    cupStage.stageGroup.position.set(0.18, -4.5, 0.12);
    scene.add(cupStage.stageGroup);

    // =========================================================================
    // AMBIENT GOLDEN STUDIO LENS BOKEH
    // =========================================================================
    const BOKEH_COUNT = 32;
    const bokehGeo = new THREE.BufferGeometry();
    const bokehPositions = new Float32Array(BOKEH_COUNT * 3);
    const bokehSeeds = Array.from({ length: BOKEH_COUNT }, (_, i) => {
      const x = (((i * 37) % 100) / 100 - 0.5) * 7.2;
      const y = (((i * 53) % 100) / 100 - 0.5) * 4.6;
      const z = (((i * 71) % 100) / 100 - 0.5) * 3.6;
      bokehPositions[i * 3] = x;
      bokehPositions[i * 3 + 1] = y;
      bokehPositions[i * 3 + 2] = z;
      return { x, y, z, speed: 0.25 + (i % 5) * 0.1, phase: i * 1.13 };
    });
    bokehGeo.setAttribute(
      'position',
      new THREE.BufferAttribute(bokehPositions, 3)
    );
    const bokehMat = new THREE.PointsMaterial({
      map: textures.bokehMap,
      size: 0.11,
      transparent: true,
      opacity: 0.25,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const bokehPoints = new THREE.Points(bokehGeo, bokehMat);
    scene.add(bokehPoints);

    // --- PRE-COMPILE ALL SHADERS BEHIND SPLASH SCREEN FOR ZERO SCROLL HITCH ---
    grinder.root.visible = true;
    cupStage.stageGroup.visible = true;
    renderer.compile(scene, camera);
    grinder.root.visible = false;
    cupStage.stageGroup.visible = false;

    // --- INTERACTIVE MOUSE PARALLAX ---
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
    const onPointerMove = (e) => {
      if (!activeRef.current) return;
      pointer.targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.targetY = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    // --- RESPONSIVE RESIZE (Ignore mobile URL-bar height shifts to prevent mid-scroll WebGL stutter!) ---
    const heroCameraZRef = { current: 6.35 };
    let lastLayoutW = 0;
    let lastLayoutH = 0;
    const updateLayoutScale = (force = false) => {
      if (!container) return;
      const rawW = container.clientWidth;
      const rawH = container.clientHeight;
      // If Home stage is currently hidden (display: none while on a sub-page), wait until visible!
      if (rawW < 2 || rawH < 2) return;
      const w = rawW;
      const h = rawH;
      // On touch phones, collapsing browser address bar changes height by ~60-110px mid-scroll;
      // skipping unnecessary WebGL buffer reallocations eliminates mobile scroll hitches!
      if (
        !force &&
        lastLayoutW > 0 &&
        Math.abs(w - lastLayoutW) <= 2 &&
        Math.abs(h - lastLayoutH) < 140
      ) {
        return;
      }
      lastLayoutW = w;
      lastLayoutH = h;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      const aspectFactor =
        camera.aspect < 1.1 ? (1.1 - camera.aspect) * 2.25 : 0;
      heroCameraZRef.current = 6.35 + aspectFactor;
      camera.position.z = heroCameraZRef.current;
      camera.updateProjectionMatrix();
    };
    forceResizeRef.current = updateLayoutScale;
    updateLayoutScale(true);
    const onResize = () => updateLayoutScale(false);
    window.addEventListener('resize', onResize, { passive: true });
    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            if (lastLayoutW < 2 || lastLayoutH < 2) {
              updateLayoutScale(true);
            } else {
              updateLayoutScale(false);
            }
          })
        : null;
    if (resizeObserver) resizeObserver.observe(container);

    // --- ADAPTIVE 60FPS GOVERNOR & PAUSE-WHEN-HIDDEN RENDER LOOP ---
    let smoothP = scrollProgressRef.current || 0;
    const dummy = new THREE.Object3D();
    const worldUp = new THREE.Vector3(0, 1, 0);
    const localUp = new THREE.Vector3();
    const localGrav = new THREE.Vector3();
    const invCupQuat = new THREE.Quaternion();
    const velDir = new THREE.Vector3();
    const slosh = {
      tx: 0,
      tz: 0,
      vx: 0,
      vz: 0,
      wet: 0,
      dripGrow: 0,
      rimAcc: 0,
      pourAcc: 0,
      seeded: false,
      rng: 1337,
    };
    const nextRand = () => {
      slosh.rng = (slosh.rng * 16807) % 2147483647;
      return (slosh.rng - 1) / 2147483646;
    };
    let lastTime = performance.now();
    let elapsed = 0;
    let dropElapsed = -1; // starts at 0 the exact moment golden silk snaps to drop the 3D bean!
    let impactFired = false;
    let lastRunId = introRunIdRef.current;
    let slowFrames = 0;
    let notifiedReady = false;
    let rafId = 0;

    const animate = (now) => {
      rafId = requestAnimationFrame(animate);

      // Pause GPU completely when off-screen, on another sub-page, or browser tab hidden!
      if (!activeRef.current || document.hidden) {
        lastTime = now;
        return;
      }

      const dtMs = now - lastTime;
      lastTime = now;
      const dt = Math.min(0.05, Math.max(0.001, dtMs * 0.001));
      elapsed += dt;

      // Adaptive DPR safety governor: keeps Retina sharpness (>= 1.45 on phones) while guarding 60fps!
      const minDprFloor = isSmallScreen ? Math.min(window.devicePixelRatio || 1.5, 1.45) : 1.05;
      if (dtMs > 30 && currentDpr > minDprFloor) {
        slowFrames++;
        if (slowFrames > 28) {
          currentDpr = Math.max(minDprFloor, currentDpr - 0.15);
          renderer.setPixelRatio(currentDpr);
          slowFrames = 0;
        }
      } else {
        slowFrames = Math.max(0, slowFrames - 1);
      }

      const targetP = scrollProgressRef.current || 0;
      const lerpRate = 1 - Math.exp(-dt * (isSmallScreen ? 11.5 : 10.5));
      if (elapsed < 0.35 && Math.abs(targetP - smoothP) > 0.15) {
        smoothP = targetP;
      } else {
        smoothP += (targetP - smoothP) * lerpRate;
      }
      const p = smoothP;

      pointer.x += (pointer.targetX - pointer.x) * 0.06;
      pointer.y += (pointer.targetY - pointer.y) * 0.06;

      const isMobile = camera.aspect < 0.95;
      const isPortraitPhone = camera.aspect < 0.78;
      const rightOffset = isMobile ? 0.0 : 0.22;
      const grinderRightX = isMobile ? 0.0 : 0.56;
      const grinderScale = isPortraitPhone ? 0.7 : isMobile ? 0.8 : 0.88;
      const cupScale = isPortraitPhone ? 0.62 : isMobile ? 0.78 : 0.92;
      const heroStageScale = isPortraitPhone ? 0.8 : isMobile ? 0.88 : 1.0;
      const heroStageLiftY = isPortraitPhone ? 0.28 : isMobile ? 0.12 : 0.0;
      const beanSpreadX = isPortraitPhone ? 0.64 : isMobile ? 0.82 : 1.0;

      heroStage.scale.setScalar(heroStageScale);
      heroStage.position.y = heroStageLiftY;
      grinder.root.scale.setScalar(grinderScale);

      // Support seamless 0ms intro replay when user clicks "Açılışı Tekrar İzle"
      if (introRunIdRef.current !== lastRunId) {
        lastRunId = introRunIdRef.current;
        dropElapsed = -1;
        impactFired = false;
      }

      const curIntro = introPhaseRef.current;
      const DROP_DURATION = 0.56; // crisp weighty gravitational plunge onto the bouclé cushion!
      if (curIntro === 'hold') {
        dropElapsed = -1;
        impactFired = false;
      } else if (curIntro === 'done' && dropElapsed < DROP_DURATION) {
        // Direct entry or skip: settle cleanly onto the circular bouclé cushion immediately
        dropElapsed = 10;
        impactFired = true;
      } else {
        if (dropElapsed < 0) dropElapsed = 0;
        else dropElapsed += dt;
        if (dropElapsed >= DROP_DURATION && !impactFired) {
          impactFired = true;
          onBeanImpactRef.current?.();
        }
      }

      // Compute unified 3D Cinema Crane Dive & Weighted Cushion Impact Physics!
      let dropYOffset = 0;
      let dropPitchExtra = 0;
      let dropRollExtra = 0;
      let dropSpinYExtra = 0;
      let cushionIndent = 0.13;
      let cushionSquashY = 1.0;
      let cushionSpreadXZ = 1.0;
      let impactPuff = 0;
      let cameraImpactThud = 0;
      let craneMix = 1.0; // 0 = centered macro close-up on suspended bean, 1 = grand hero framing

      if (dropElapsed < 0) {
        // ACT 0 ('hold'): Giant 3D Arabica Bean levitates high & centered inside golden compass!
        dropYOffset = 2.42 + Math.sin(elapsed * 2.0) * 0.055;
        dropPitchExtra = 0.16 + Math.sin(elapsed * 1.3) * 0.07;
        dropRollExtra = -0.1 + Math.cos(elapsed * 1.1) * 0.05;
        dropSpinYExtra = elapsed * 0.52;
        cushionIndent = 0.0;
        craneMix = 0.0;
      } else if (dropElapsed < DROP_DURATION) {
        // ACT 1 ('drop'): True accelerating gravity plunge (½gt²) + Camera Crane Dive tracking the bean!
        const u = dropElapsed / DROP_DURATION;
        const fallEase = u * u;
        dropYOffset = (1.0 - fallEase) * 2.42;
        dropPitchExtra = (1.0 - u) * 0.16 + Math.sin(u * Math.PI) * 0.3;
        dropRollExtra = (1.0 - u) * -0.1 - Math.sin(u * Math.PI) * 0.14;
        dropSpinYExtra = (1.0 - u) * 0.72;
        cushionIndent = 0.0;
        craneMix = u * u * (3 - 2 * u);
      } else {
        // ACT 2 ('impact'): Heavy sink into circular cream bouclé cushion + damped memory-foam rebound!
        const tImp = dropElapsed - DROP_DURATION;
        const decay = Math.exp(-tImp * 3.4);
        const reboundWave = -Math.sin(tImp * 8.2) * decay;
        dropYOffset = reboundWave * 0.24;
        dropPitchExtra = reboundWave * 0.12;
        dropRollExtra = -reboundWave * 0.08;

        const extraCompression = Math.max(0, -reboundWave) * 0.28;
        cushionIndent = 0.2 + extraCompression;
        cushionSquashY = 1.0 - extraCompression * 0.65;
        cushionSpreadXZ = 1.0 + extraCompression * 0.28;

        impactPuff =
          tImp < 1.05
            ? Math.sin((tImp / 1.05) * Math.PI) * Math.exp(-tImp * 1.3)
            : 0;

        // Subtle tactile 1-beat cinema camera thud on exact cushion landing!
        cameraImpactThud =
          tImp < 0.65
            ? -Math.sin(tImp * 30.0) * Math.exp(-tImp * 8.8) * 0.085
            : 0;
        craneMix = 1.0;
      }

      // Apply Symmetrical Macro Shot -> Hero Camera framing (seamlessly adapts to phone, tablet & 4K!)
      const heroCamZ = heroCameraZRef.current;
      const macroCamZ = isPortraitPhone
        ? heroCamZ - 0.35
        : isMobile
        ? heroCamZ
        : 5.35;
      const macroFocusX = 0;
      const macroFocusY = heroStageLiftY + 2.16 * heroStageScale;
      const heroFocusY = isPortraitPhone ? -0.34 : isMobile ? -0.26 : -0.06;
      const heroCamY = isPortraitPhone ? -0.18 : isMobile ? -0.14 : 0.02;

      const breathX = Math.sin(elapsed * 0.45) * 0.018;
      const breathY = Math.cos(elapsed * 0.38) * 0.014;
      const introScrollRelease = 1.0 - smoothstep(0.0, 0.06, p);
      const activeCrane = lerp(1.0, craneMix, introScrollRelease);

      const act2Mix = smoothstep(0.24, 0.4, p) * (1 - smoothstep(0.6, 0.72, p));
      const act3Mix = smoothstep(0.6, 0.75, p);
      // Slight cinema overhead lift in Act 3 so viewer sees straight into the swirling tiger-stripe crema & brimming lip!
      const act3CamLift = act3Mix * (isMobile ? 0.24 : 0.34);

      camera.position.x =
        lerp(macroFocusX + pointer.x * 0.1, pointer.x * 0.17, activeCrane) +
        breathX;
      camera.position.y =
        lerp(
          macroFocusY - pointer.y * 0.07,
          heroCamY + act3CamLift - pointer.y * 0.12,
          activeCrane
        ) +
        breathY +
        cameraImpactThud;
      camera.position.z = lerp(macroCamZ, heroCamZ, activeCrane);
      camera.lookAt(
        lerp(macroFocusX, 0, activeCrane),
        lerp(macroFocusY, heroFocusY - act3Mix * 0.06, activeCrane) +
          cameraImpactThud * 0.4,
        0
      );

      const macroLightBoost = (1 - activeCrane) * 0.5;
      const mobileLightBoost = isSmallScreen ? 0.18 : 0;
      keyLight.intensity =
        2.65 +
        mobileLightBoost +
        act2Mix * 0.25 +
        act3Mix * 0.35 +
        macroLightBoost * 0.35;
      warmRimLight.intensity =
        2.45 + mobileLightBoost * 1.1 + act3Mix * 0.45 + macroLightBoost * 0.65;
      scene.environmentIntensity =
        0.88 + (isSmallScreen ? 0.08 : 0) + act2Mix * 0.14 + act3Mix * 0.12;

      const bPosArr = bokehGeo.attributes.position.array;
      for (let i = 0; i < BOKEH_COUNT; i++) {
        const s = bokehSeeds[i];
        bPosArr[i * 3] = s.x + Math.sin(elapsed * s.speed + s.phase) * 0.22;
        bPosArr[i * 3 + 1] =
          ((s.y + elapsed * s.speed * 0.45 + 2.3) % 4.6) - 2.3;
      }
      bokehGeo.attributes.position.needsUpdate = true;
      bokehMat.opacity = lerp(0.26, 0.15, act3Mix);

      const podiumExit = smoothstep(0.08, 0.25, p);
      const liftOffCushion = smoothstep(0.02, 0.14, p);
      const activeIndent = cushionIndent * (1 - liftOffCushion);

      heroPodium.visible = p < 0.3;
      heroPodium.position.x = rightOffset;
      heroPodium.position.y = lerp(-1.04, -3.65, podiumExit);
      heroPodium.rotation.y = pointer.x * 0.08;

      if (heroPodium.visible) {
        const curSquashY = lerp(cushionSquashY, 1.0, liftOffCushion);
        const curSpreadXZ = lerp(cushionSpreadXZ, 1.0, liftOffCushion);
        cushionGroup.scale.set(curSpreadXZ, curSquashY, curSpreadXZ);

        // Drive GPU GLSL bouclé fabric dimple & impact ripple (0ms CPU cost!)
        cushionUniforms.uIndent.value = activeIndent;
        const tImpSafe = Math.max(0, dropElapsed - DROP_DURATION);
        cushionUniforms.uRippleTime.value = tImpSafe;
        cushionUniforms.uRippleAmp.value =
          impactPuff * 0.068 * (1 - liftOffCushion);

        // Dual 3D Champagne-Gold Shockwave Rings blooming across the circular bouclé cushion!
        const ringT =
          dropElapsed >= DROP_DURATION && tImpSafe < 0.96 ? tImpSafe / 0.96 : -1;
        impactRingMesh.visible = ringT >= 0 && liftOffCushion < 0.5;
        if (impactRingMesh.visible) {
          const ringEase = 1 - Math.pow(1 - ringT, 3);
          const ringScale = 0.24 + ringEase * 2.38;
          impactRingMesh.scale.set(ringScale, ringScale, 1);
          impactRingMat.opacity = Math.sin(ringT * Math.PI) * 0.78 * (1 - ringT * 0.42);
        }

        const echoDelay = tImpSafe - 0.1;
        const echoT =
          dropElapsed >= DROP_DURATION && echoDelay >= 0 && echoDelay < 0.92
            ? echoDelay / 0.92
            : -1;
        impactEchoMesh.visible = echoT >= 0 && liftOffCushion < 0.5;
        if (impactEchoMesh.visible) {
          const echoEase = 1 - Math.pow(1 - echoT, 3);
          const echoScale = 0.2 + echoEase * 1.95;
          impactEchoMesh.scale.set(echoScale, echoScale, 1);
          impactEchoMat.opacity = Math.sin(echoT * Math.PI) * 0.62 * (1 - echoT * 0.5);
        }
      }

      const splitT = smoothstep(0.11, 0.29, p);
      const splitFlyOut = smoothstep(0.24, 0.36, p);
      heroBeanGroup.visible = p < 0.36;

      const crackPulse =
        smoothstep(0.085, 0.145, p) * (1 - smoothstep(0.21, 0.31, p));
      crackGlowLight.intensity = crackPulse * 4.4;
      crackGlowLight.position.set(rightOffset, lerp(-0.14, 0.18, splitT), 0.22);

      if (heroBeanGroup.visible) {
        // Rests physically nestled INTO the circular bouclé cushion pocket at p=0 (y = -0.14)
        const settledBreath =
          dropElapsed > DROP_DURATION + 0.9
            ? Math.sin(elapsed * 1.5) * 0.008 * (1 - liftOffCushion)
            : 0;
        const crackTremor =
          Math.sin(elapsed * 44) *
          0.019 *
          Math.sin(smoothstep(0.085, 0.155, p) * Math.PI);

        const baseRestingY = lerp(-0.26, 0.24, smoothstep(0.04, 0.24, p));
        const beanCenterX = lerp(0, rightOffset, activeCrane);
        heroBeanGroup.position.set(
          beanCenterX + crackTremor,
          baseRestingY + dropYOffset * (1 - liftOffCushion) + settledBreath,
          0.16
        );

        heroBeanGroup.rotation.set(
          0.14 + dropPitchExtra * (1 - liftOffCushion) + pointer.y * 0.09,
          0.32 +
            dropSpinYExtra * (1 - liftOffCushion) +
            pointer.x * 0.22 +
            Math.sin(elapsed * 0.85) * 0.05,
          -0.22 + dropRollExtra * (1 - liftOffCushion)
        );

        const introBeanScale = lerp(0.74, 0.88, activeCrane);
        const beanScale = lerp(introBeanScale, 0.72, splitFlyOut);
        heroBeanGroup.scale.setScalar(beanScale);

        const halfSpread = splitT * 1.46 + splitFlyOut * 2.5;
        leftHalfMesh.position.set(-halfSpread, splitT * 0.12, 0);
        leftHalfMesh.rotation.set(
          splitT * 0.36,
          -splitT * 0.88,
          splitT * 0.68
        );

        rightHalfMesh.position.set(halfSpread, -splitT * 0.08, 0);
        rightHalfMesh.rotation.set(
          -splitT * 0.29,
          splitT * 0.88,
          -splitT * 0.68
        );

        // Embedded fabric AO shadow tightens & darkens seamlessly in the bouclé shader!
        const heightAboveCushion = Math.max(
          0,
          dropYOffset * (1 - liftOffCushion)
        );
        const contactCloseness = 1.0 / (1.0 + heightAboveCushion * 1.35);
        cushionUniforms.uShadowRadius.value = lerp(1.55, 0.9, contactCloseness);
        cushionUniforms.uShadowStrength.value =
          0.88 * contactCloseness * (1 - smoothstep(0.06, 0.18, p));
      }

      // Roast-aroma wisps: gentle landing dust puff on cushion impact + crack steam during split!
      const wispStrength = Math.max(crackPulse, impactPuff * 0.72);
      for (let i = 0; i < roastWispSprites.length; i++) {
        const w = roastWispSprites[i];
        w.sprite.visible = wispStrength > 0.01;
        if (w.sprite.visible) {
          const cycle = (elapsed * w.speed + i * 0.27) % 1;
          const isImpactMode = impactPuff > crackPulse;
          const spread = isImpactMode
            ? 0.45 + cycle * 1.05
            : 0.18 + cycle * 0.65 + splitT * 0.45;
          const wy = isImpactMode
            ? -1.05 + cycle * 0.42
            : -0.15 + cycle * 1.15;
          w.sprite.position.set(
            rightOffset + Math.cos(w.offsetAngle + elapsed * 0.5) * spread * 0.75,
            wy,
            0.2 + Math.sin(w.offsetAngle) * 0.28
          );
          w.sprite.scale.setScalar(0.55 + cycle * 0.9);
          w.mat.opacity = wispStrength * Math.sin(cycle * Math.PI) * 0.38;
        }
      }

      // 2. GRINDER / BLEND MACHINE & PORTAFILTER (p: 0.22 -> 0.90)
      grinder.root.visible = p > 0.22 && p < 0.9;
      if (grinder.root.visible) {
        const enterT = smoothstep(0.23, 0.37, p);
        const panToPortaT = smoothstep(0.45, 0.59, p);
        const alignForPourT = smoothstep(0.6, 0.69, p);
        const retractAfterPourT = smoothstep(0.81, 0.89, p);

        let gy = lerp(-4.2, isPortraitPhone ? -0.44 : -0.94, enterT);
        gy = lerp(gy, isPortraitPhone ? 0.62 : 0.42, panToPortaT);
        gy = lerp(gy, isPortraitPhone ? 1.72 : 1.92, alignForPourT);
        gy = lerp(gy, 4.1, retractAfterPourT);

        let gx = lerp(grinderRightX, isMobile ? 0.0 : 0.36, panToPortaT);
        gx = lerp(gx, rightOffset, alignForPourT);

        const dosingWindow =
          smoothstep(0.42, 0.48, p) * (1 - smoothstep(0.57, 0.63, p));
        const motorVibX = Math.sin(elapsed * 62) * 0.0028 * dosingWindow;
        const motorVibY = Math.cos(elapsed * 74) * 0.0022 * dosingWindow;

        grinder.root.position.set(gx + motorVibX, gy + motorVibY, 0);
        grinder.root.rotation.y =
          lerp(-0.22, -0.08, panToPortaT) + pointer.x * 0.08;
        grinder.root.rotation.x = pointer.y * 0.04;

        const lidOpen =
          smoothstep(0.26, 0.32, p) * (1 - smoothstep(0.37, 0.43, p));
        grinder.lidGroup.position.y = 1.58 + lidOpen * 0.48;
        grinder.lidGroup.rotation.z = -lidOpen * 0.4;

        const grindActive =
          smoothstep(0.32, 0.39, p) * (1 - smoothstep(0.6, 0.66, p));
        grinder.burrRotorGroup.rotation.y =
          elapsed * (1.8 + grindActive * 24.0);

        const dialCalibrateT = smoothstep(0.29, 0.46, p);
        grinder.dialCollarGroup.rotation.y = -0.42 + dialCalibrateT * 0.86;

        const needleActive =
          smoothstep(0.33, 0.44, p) * (1 - smoothstep(0.79, 0.85, p));
        const needleFlutter =
          Math.sin(elapsed * 34) * 0.055 * needleActive +
          Math.cos(elapsed * 51) * 0.03 * dosingWindow;
        grinder.gaugeNeedle.rotation.z =
          lerp(2.15, -0.62, needleActive) + needleFlutter;

        // Warm amber power status LED halo glows & manual brew paddle lever sweeps across!
        grinder.statusHaloMat.emissiveIntensity = 0.35 + needleActive * 1.85;
        const brewPaddleT =
          smoothstep(0.61, 0.67, p) * (1 - smoothstep(0.79, 0.84, p));
        grinder.brewPaddlePivot.rotation.y = lerp(-0.38, 0.38, brewPaddleT);

        const hopperSwirlBoost = smoothstep(0.34, 0.62, p);
        const hopperLevelDrop = smoothstep(0.42, 0.64, p);
        for (let i = 0; i < grinder.hopperBeanSeeds.length; i++) {
          const s = grinder.hopperBeanSeeds[i];
          const swirlAngle =
            s.angle +
            elapsed * (1.2 + hopperSwirlBoost * 5.8) +
            hopperSwirlBoost * 8.0;
          const curY = Math.max(0.05, s.y * (1 - hopperLevelDrop * 0.5));
          const appearScale = smoothstep(0.3, 0.37, p);
          dummy.position.set(
            Math.cos(swirlAngle) * s.radius * (1 - hopperLevelDrop * 0.14),
            curY + Math.sin(elapsed * 9.5 + i) * 0.016 * grindActive,
            Math.sin(swirlAngle) * s.radius * (1 - hopperLevelDrop * 0.14)
          );
          dummy.rotation.set(
            s.rot.x + elapsed * 2.4,
            s.rot.y + swirlAngle,
            s.rot.z
          );
          dummy.scale.setScalar(s.s * appearScale);
          dummy.updateMatrix();
          grinder.hopperInstanced.setMatrixAt(i, dummy.matrix);
        }
        grinder.hopperInstanced.instanceMatrix.needsUpdate = true;

        const moundFill = smoothstep(0.45, 0.59, p);
        grinder.groundsMound.scale.set(
          0.32 + moundFill * 0.7,
          0.1 + moundFill * 0.45,
          0.32 + moundFill * 0.7
        );
        grinder.groundsMound.rotation.y = moundFill * 0.45;

        for (let i = 0; i < grinder.grindParticlesCount; i++) {
          if (dosingWindow <= 0.001) {
            dummy.scale.setScalar(0);
          } else {
            const speedVar = 2.3 + (i % 5) * 0.28;
            const fallT =
              (elapsed * speedVar + i / grinder.grindParticlesCount) % 1;
            const spread = 0.065 + fallT * 0.23;
            const a = i * 2.39996 + elapsed * 1.4;
            const radialFactor = ((i % 4) + 0.5) * 0.24;
            dummy.position.set(
              Math.cos(a) * spread * radialFactor,
              0.11 - fallT * 0.45,
              Math.sin(a) * spread * radialFactor
            );
            dummy.rotation.set(elapsed * 5 + i, i * 1.7, elapsed * 3.5);
            const particleScale =
              i % 5 === 0 ? 0.45 : 0.68 + (i % 4) * 0.26;
            dummy.scale.setScalar(dosingWindow * particleScale);
          }
          dummy.updateMatrix();
          grinder.grindParticles.setMatrixAt(i, dummy.matrix);
        }
        grinder.grindParticles.instanceMatrix.needsUpdate = true;
      }

      // 3. PORCELAIN CUP, GRAVITY-TRUE SLOSH, LIVING POUR & BALLISTIC DROPLETS (p: 0.57 -> 1.00)
      cupStage.stageGroup.visible = p > 0.57;
      if (!cupStage.stageGroup.visible) {
        splashBackLight.intensity = 0;
        splashSpecLight.intensity = 0;
        slosh.wet = 0;
        slosh.dripGrow = 0;
        slosh.seeded = false;
      }
      if (cupStage.stageGroup.visible) {
        const stageEnterT = smoothstep(0.58, 0.69, p);
        const climaxT = smoothstep(0.82, 0.93, p);

        const stageY = lerp(
          -4.2,
          isPortraitPhone ? -0.68 : isMobile ? -0.98 : -1.26,
          stageEnterT
        );
        // Keep the porcelain cup, handle & entire sweeping espresso veil 100% uncropped inside narrow 390px phone screens!
        const cupStageX =
          rightOffset +
          (isPortraitPhone
            ? climaxT * 0.28
            : isMobile
            ? climaxT * 0.22
            : climaxT * 0.16);
        cupStage.stageGroup.scale.setScalar(cupScale);
        cupStage.stageGroup.position.set(cupStageX, stageY, 0.12);
        cupStage.stageGroup.rotation.y = pointer.x * 0.1;

        cupStage.podiumGroup.position.y = lerp(0, -0.24, climaxT);

        const anticipationDip =
          Math.sin(smoothstep(0.79, 0.83, p) * Math.PI) * -0.075;
        const floatWave = Math.sin(elapsed * 2.6) * 0.055 * climaxT;
        const cupLocalY =
          0.06 +
          anticipationDip +
          climaxT * (isPortraitPhone ? 1.08 : 1.24) +
          floatWave;

        cupStage.cupGroup.position.set(0, cupLocalY, 0);
        // Gentle tilt forward-left (away from +X handle) with subtle living sway
        const swayX = Math.sin(elapsed * 1.9) * 0.032 * climaxT;
        const swayZ = Math.cos(elapsed * 1.65) * 0.036 * climaxT;
        cupStage.cupGroup.rotation.set(
          climaxT * 0.31 + swayX + pointer.y * 0.05,
          lerp(-0.18, -0.24, climaxT) + Math.sin(elapsed * 1.35) * 0.035 * climaxT,
          climaxT * 0.3 + swayZ
        );

        const shadowScale = lerp(1.0, 0.5, climaxT);
        cupStage.cupShadow.scale.setScalar(shadowScale);
        cupStage.cupShadowMat.opacity = lerp(0.78, 0.22, climaxT);

        const fillT = smoothstep(0.66, 0.82, p);
        const pourOn =
          smoothstep(0.65, 0.69, p) * (1 - smoothstep(0.79, 0.835, p));

        // --- TRUE WORLD-GRAVITY LIQUID EQUILIBRIUM + DAMPED SLOSH SPRING ---
        invCupQuat.copy(cupStage.cupGroup.quaternion).invert();
        localUp.copy(worldUp).applyQuaternion(invCupQuat);
        const invUy = 1.0 / Math.max(0.28, localUp.y);
        const eqTx = -localUp.x * invUy;
        const eqTz = -localUp.z * invUy;

        // 2nd-order spring gives the espresso real inertial slosh overshoot!
        const springK = 28.0;
        const springD = 4.4;
        slosh.vx += ((eqTx - slosh.tx) * springK - slosh.vx * springD) * dt;
        slosh.vz += ((eqTz - slosh.tz) * springK - slosh.vz * springD) * dt;
        slosh.tx += slosh.vx * dt;
        slosh.tz += slosh.vz * dt;
        const sloshEnergy = Math.min(
          1.2,
          Math.hypot(slosh.vx, slosh.vz) * 0.45 + climaxT * 0.32
        );

        const liquidLevel = lerp(0.4, 0.945, fillT) + climaxT * 0.045;
        const maxLipH = liquidLevel + Math.hypot(slosh.tx, slosh.tz) * 0.795;
        const overRim = Math.max(0, maxLipH - 1.112);

        // Wet lip & crawling porcelain drips grow organically whenever liquid brims over!
        if (overRim > 0.002 || climaxT > 0.45) {
          const targetWet = Math.min(1, Math.max(climaxT * 1.1, overRim * 16));
          slosh.wet += (targetWet - slosh.wet) * Math.min(1, dt * 6.5);
          slosh.dripGrow = Math.min(1, slosh.dripGrow + dt * 0.62);
        } else {
          slosh.wet = Math.max(0, slosh.wet - dt * 2.4);
          slosh.dripGrow = Math.max(0, slosh.dripGrow - dt * 1.8);
        }

        // Bind all GPU fluid uniforms (0ms CPU vertex loops!)
        const splashGrow = smoothstep(0.815, 0.935, p);
        cupStage.liquidUniforms.uTime.value = elapsed;
        cupStage.liquidUniforms.uPourActive.value = pourOn;
        cupStage.liquidUniforms.uSlosh.value = sloshEnergy;
        cupStage.liquidUniforms.uLevel.value = liquidLevel;
        cupStage.liquidUniforms.uTilt.value.set(slosh.tx, slosh.tz);
        cupStage.liquidUniforms.uSwirl.value = elapsed * 0.32 + fillT * 1.8;
        cupStage.liquidUniforms.uWet.value = slosh.wet;
        cupStage.liquidUniforms.uDripGrow.value = slosh.dripGrow;
        cupStage.liquidUniforms.uSplashGrow.value = splashGrow;

        // Restrained backlit cognac glow behind thin liquid + crisp pure-white studio window catchlight!
        const glowMix = Math.max(pourOn * 0.55, climaxT);
        splashBackLight.intensity = glowMix * 1.45;
        splashBackLight.position.set(rightOffset - 0.85, 0.92, -1.25);
        splashSpecLight.color.set('#ffffff');
        splashSpecLight.intensity = climaxT * 2.15;
        splashSpecLight.position.set(rightOffset - 1.65, 2.65, 2.75);

        cupStage.rimOverflowMesh.visible = slosh.wet > 0.01;
        cupStage.splashVeilMesh.visible = splashGrow > 0.015;
        cupStage.ligamentsGroup.visible = splashGrow > 0.24;

        // Living viscous honey-tail espresso pour plunging cleanly into exact rising crema height!
        cupStage.pourStream.visible = pourOn > 0.01;
        if (cupStage.pourStream.visible) {
          const spoutWorldY = grinder.root.visible
            ? grinder.root.position.y - 0.955 * grinderScale
            : 1.08;
          const localTopY = (spoutWorldY - stageY) / cupScale;
          const localBottomY = cupLocalY + liquidLevel - 0.025;
          const streamLen = Math.max(0.2, localTopY - localBottomY);

          cupStage.pourStream.position.set(
            0,
            localBottomY + streamLen * 0.5,
            0
          );
          cupStage.pourStream.scale.set(pourOn, streamLen / 2.35, pourOn);
        }

        const steamStrength = smoothstep(0.67, 0.76, p);
        for (let i = 0; i < cupStage.steamSprites.length; i++) {
          const st = cupStage.steamSprites[i];
          st.sprite.visible = steamStrength > 0.01;
          if (st.sprite.visible) {
            const life = (elapsed * 0.34 + st.phase) % 1;
            const curlX =
              st.driftX * life * 2.2 +
              Math.sin(elapsed * 1.6 + i * 1.3) * 0.11 * life;
            const curlZ =
              st.driftZ * life * 2.0 +
              Math.cos(elapsed * 1.4 + i) * 0.09 * life;
            st.sprite.position.set(curlX, 0.08 + life * 1.35, curlZ);
            st.sprite.scale.setScalar(0.42 + life * 0.95);
            st.mat.rotation = elapsed * st.spin;
            const crownClearFactor = 1.0 - climaxT * 0.3;
            st.mat.opacity =
              steamStrength *
              Math.sin(life * Math.PI) *
              0.42 *
              crownClearFactor;
          }
        }

        // --- 3-TIER HIGH-SPEED PHANTOM-CAMERA BALLISTIC DROPLETS (Upward-Left Arc Off Crests!) ---
        localGrav.copy(localUp).multiplyScalar(-3.3);
        const pool = cupStage.dropletPool;
        const tips = cupStage.ligamentTipAnchors;

        const spawnDroplet = (mode) => {
          const slot = pool.find((d) => !d.alive);
          if (!slot) return null;
          slot.alive = true;
          slot.age = 0;

          if (mode === 'pour') {
            const a = nextRand() * Math.PI * 2;
            const r0 = 0.045 + nextRand() * 0.055;
            slot.p.set(Math.cos(a) * r0, liquidLevel + 0.03, Math.sin(a) * r0);
            const spdOut = 0.32 + nextRand() * 0.42;
            slot.v.set(
              Math.cos(a) * spdOut,
              0.85 + nextRand() * 0.75,
              Math.sin(a) * spdOut
            );
            slot.life = 0.38 + nextRand() * 0.2;
            slot.size = 0.14 + nextRand() * 0.11;
          } else if (mode === 'hero' && tips && tips.length) {
            // Tier 1: Plump mirror-gloss obsidian-espresso hero beads pinching cleanly off the 4 sweeping ligament tips!
            const tip = tips[Math.floor(nextRand() * tips.length)];
            slot.p.copy(tip.pos);
            slot.p.x += (nextRand() - 0.5) * 0.04;
            slot.p.y += (nextRand() - 0.5) * 0.04;
            slot.p.z += (nextRand() - 0.5) * 0.04;
            const spd = 0.72 + nextRand() * 0.62;
            slot.v.set(
              tip.dir.x * spd + (nextRand() - 0.5) * 0.24,
              tip.dir.y * spd + 0.28 + nextRand() * 0.42,
              tip.dir.z * spd + (nextRand() - 0.5) * 0.22
            );
            slot.life = 0.46 + nextRand() * 0.26;
            slot.size = 0.34 + nextRand() * 0.28;
          } else if (mode === 'mist') {
            // Tier 3: Fine sparkling backlit espresso micro-pearls orbiting tightly around the sweeping upper-left crest!
            const u = 0.14 + nextRand() * 0.74;
            const ang = 1.98 + u * 2.1;
            const env = Math.pow(Math.sin(u * Math.PI), 0.65);
            const r = 1.18 + env * 0.46 + (nextRand() - 0.5) * 0.16;
            const y0 = 1.44 + env * 0.42 + (nextRand() - 0.5) * 0.14;
            slot.p.set(Math.cos(ang) * r, y0, Math.sin(ang) * r);
            const spdOut = 0.55 + nextRand() * 0.68;
            slot.v.set(
              Math.cos(ang) * spdOut + (nextRand() - 0.5) * 0.25,
              0.45 + nextRand() * 0.65,
              Math.sin(ang) * spdOut + (nextRand() - 0.5) * 0.25
            );
            slot.life = 0.42 + nextRand() * 0.26;
            slot.size = 0.1 + nextRand() * 0.12;
          } else {
            // Tier 2: Rounded glossy espresso mid-beads peeling off the surging wave crests!
            const u = 0.18 + nextRand() * 0.66;
            const ang = 1.98 + u * 2.1;
            const env = Math.pow(Math.sin(u * Math.PI), 0.65);
            const r = 1.12 + env * 0.44;
            const y0 = 1.42 + env * 0.36;
            slot.p.set(Math.cos(ang) * r, y0, Math.sin(ang) * r);
            const spdOut = 0.62 + nextRand() * 0.6;
            slot.v.set(
              Math.cos(ang) * spdOut,
              0.38 + nextRand() * 0.62,
              Math.sin(ang) * spdOut
            );
            slot.life = 0.44 + nextRand() * 0.24;
            slot.size = 0.2 + nextRand() * 0.18;
          }
          return slot;
        };

        if (pourOn > 0.18) {
          slosh.pourAcc += dt * (18.0 * pourOn);
          while (slosh.pourAcc >= 1) {
            slosh.pourAcc -= 1;
            spawnDroplet('pour');
          }
        }
        if (splashGrow > 0.35) {
          // Pre-seed cohesive high-speed constellation right around the crest & ligament tips!
          if (!slosh.seeded) {
            slosh.seeded = true;
            for (let k = 0; k < 34; k++) {
              const mode = k < 12 ? 'hero' : k < 22 ? 'mid' : 'mist';
              const seeded = spawnDroplet(mode);
              if (seeded) {
                const preT = (k / 34) * 0.36;
                seeded.age = preT;
                seeded.p.addScaledVector(seeded.v, preT);
                seeded.p.addScaledVector(localGrav, 0.5 * preT * preT);
                seeded.v.addScaledVector(localGrav, preT);
              }
            }
          }
          const rate = 42.0 * splashGrow;
          slosh.rimAcc += dt * rate;
          while (slosh.rimAcc >= 1) {
            slosh.rimAcc -= 1;
            const rPick = nextRand();
            spawnDroplet(rPick < 0.3 ? 'hero' : rPick < 0.62 ? 'mid' : 'mist');
          }
        } else {
          slosh.seeded = false;
        }

        let anyDrop = false;
        for (let i = 0; i < pool.length; i++) {
          const d = pool[i];
          if (d.alive) {
            d.age += dt;
            d.v.addScaledVector(localGrav, dt);
            d.p.addScaledVector(d.v, dt);

            if (d.age >= d.life || d.p.y < 0.35) {
              d.alive = false;
              dummy.scale.setScalar(0);
            } else {
              anyDrop = true;
              const uLife = d.age / d.life;
              const fade = uLife > 0.72 ? 1 - (uLife - 0.72) / 0.28 : Math.min(1, uLife * 7);
              const spd = d.v.length();
              dummy.position.copy(d.p);
              if (spd > 0.05) {
                velDir.copy(d.v).divideScalar(spd);
                dummy.quaternion.setFromUnitVectors(worldUp, velDir);
              }
              const s = d.size * fade;
              // Gentle organic liquid roundness (never elongated wheat seeds!)
              const stretch = 1.0 + Math.min(0.24, spd * 0.09);
              dummy.scale.set(s * 0.94, s * stretch, s * 0.94);
            }
          } else {
            dummy.scale.setScalar(0);
          }
          dummy.updateMatrix();
          cupStage.dropletsInstanced.setMatrixAt(i, dummy.matrix);
        }
        cupStage.splashGroup.visible =
          anyDrop || pourOn > 0.1 || splashGrow > 0.015;
        cupStage.dropletsInstanced.instanceMatrix.needsUpdate = true;
      }

      // 4. MASTER 80 INSTANCED BEANS CHOREOGRAPHY
      const burstOutT = smoothstep(0.12, 0.24, p);
      const climaxCloudT = smoothstep(0.82, 0.93, p);
      const hopperTargetX = grinder.root.position.x;
      const hopperTargetY = grinder.root.position.y + 2.52 * grinderScale;

      for (let i = 0; i < BEAN_COUNT; i++) {
        const b = beanSeeds[i];

        if (p < 0.52) {
          const delayedFunnel = smoothstep(
            0.22 + b.dropDelay * 0.35,
            0.39 + b.dropDelay * 0.22,
            p
          );

          const startX = b.isAmbientHero
            ? rightOffset + (b.heroPos.x - 0.22) * beanSpreadX
            : rightOffset;
          const startY = b.isAmbientHero
            ? b.heroPos.y + heroStageLiftY + Math.sin(elapsed * 1.5 + b.phase) * 0.08
            : -0.15 + heroStageLiftY;
          const startZ = b.isAmbientHero ? b.heroPos.z : 0.16;

          const peakX = rightOffset + b.burstDir.x * 1.25 * beanSpreadX;
          const peakY = 0.05 + heroStageLiftY + b.burstDir.y * 0.92;
          const peakZ = b.burstDir.z;

          let bx = lerp(startX, peakX, burstOutT);
          let by = lerp(startY, peakY, burstOutT);
          let bz = lerp(startZ, peakZ, burstOutT);

          bx = lerp(
            bx,
            hopperTargetX + Math.cos(b.phase) * 0.34 * (grinderScale / 0.88),
            delayedFunnel
          );
          by = lerp(by, hopperTargetY - 0.32, delayedFunnel * delayedFunnel);
          bz = lerp(bz, Math.sin(b.phase) * 0.34 * (grinderScale / 0.88), delayedFunnel);

          let s = b.isAmbientHero
            ? b.baseScale * (isPortraitPhone ? 0.82 : 1.0)
            : b.baseScale * (isPortraitPhone ? 0.82 : 1.0) * smoothstep(0.115, 0.16, p);
          s *=
            1 -
            smoothstep(
              0.36 + b.dropDelay * 0.15,
              0.43 + b.dropDelay * 0.15,
              p
            );

          dummy.position.set(bx, by, bz);
          // Keep ambient floating hero beans charismatically angled around the suspended 3D bean & jump on cushion impact!
          if (b.isAmbientHero && p < 0.12) {
            const macroLiftY = (1 - activeCrane) * 2.02 * heroStageScale;
            const macroSpread = 1 + (1 - activeCrane) * 0.22;
            const sympRebound = impactPuff * 0.26 * (1 + (i % 3) * 0.28);
            dummy.position.x = (dummy.position.x - rightOffset) * macroSpread + lerp(0, rightOffset, activeCrane);
            dummy.position.y += macroLiftY + sympRebound;
            dummy.rotation.set(
              0.22 + Math.sin(elapsed * 0.7 + b.phase) * 0.24,
              0.38 * (i % 2 === 0 ? 1 : -1) + Math.cos(elapsed * 0.6 + b.phase) * 0.35,
              -0.3 + Math.sin(elapsed * 0.5 + b.phase) * 0.28
            );
          } else {
            dummy.rotation.set(
              elapsed * b.rotSpeed.x + b.phase + p * 6,
              elapsed * b.rotSpeed.y + b.phase,
              elapsed * b.rotSpeed.z + p * 5
            );
          }
          dummy.scale.setScalar(Math.max(0, s));
        } else {
          if (climaxCloudT <= 0.005) {
            dummy.scale.setScalar(0);
          } else {
            const floatX = Math.cos(elapsed * 1.2 + b.phase) * 0.06;
            const floatY = Math.sin(elapsed * 1.6 + b.phase) * 0.08;
            const targetCloudX =
              rightOffset + (b.climaxPos.x - 0.18) * beanSpreadX;
            const targetCloudY =
              b.climaxPos.y * (isPortraitPhone ? 0.85 : 1.0) +
              (isPortraitPhone ? 0.22 : 0.0);
            dummy.position.set(
              lerp(rightOffset, targetCloudX, climaxCloudT) + floatX,
              lerp(-0.2, targetCloudY, climaxCloudT) + floatY,
              lerp(0.1, b.climaxPos.z, climaxCloudT)
            );
            dummy.rotation.set(
              elapsed * b.rotSpeed.x * 0.6 + b.phase,
              elapsed * b.rotSpeed.y * 0.6 + b.phase,
              elapsed * b.rotSpeed.z * 0.6
            );
            const activeInClimax = i < (isPortraitPhone ? 32 : 48) ? 1 : 0;
            dummy.scale.setScalar(
              b.baseScale * (isPortraitPhone ? 0.8 : 1.0) * climaxCloudT * activeInClimax
            );
          }
        }

        dummy.updateMatrix();
        flyingBeans.setMatrixAt(i, dummy.matrix);
      }
      flyingBeans.instanceMatrix.needsUpdate = true;

      const crumbLife =
        smoothstep(0.11, 0.155, p) * (1 - smoothstep(0.24, 0.325, p));
      crumbsInstanced.visible = crumbLife > 0.01;
      if (crumbsInstanced.visible) {
        const expand = smoothstep(0.11, 0.31, p);
        for (let i = 0; i < crumbCount; i++) {
          const a = i * 2.39996;
          const r = (0.18 + (i % 9) * 0.21) * (0.28 + expand * 2.15);
          const flutter = Math.sin(elapsed * 7 + i * 1.4) * 0.05 * expand;
          const cy =
            ((i % 7) - 3) * 0.26 * expand - expand * expand * 1.05 + flutter;
          dummy.position.set(
            rightOffset + Math.cos(a) * r,
            cy,
            0.16 + Math.sin(a) * r * 0.72
          );
          dummy.rotation.set(
            elapsed * 6.5 + i,
            elapsed * 5.2 + i * 0.5,
            elapsed * 4.0 + i
          );
          dummy.scale.setScalar(crumbLife * (0.65 + (i % 4) * 0.32));
          dummy.updateMatrix();
          crumbsInstanced.setMatrixAt(i, dummy.matrix);
        }
        crumbsInstanced.instanceMatrix.needsUpdate = true;
      }

      renderer.render(scene, camera);

      if (!notifiedReady) {
        notifiedReady = true;
        onSceneReadyRef.current?.();
      }
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      forceResizeRef.current = null;
      if (resizeObserver) resizeObserver.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      envRT.dispose();
      Object.values(textures).forEach((t) => {
        if (t && typeof t.dispose === 'function') t.dispose();
      });
      renderer.dispose();
      if (
        renderer.domElement &&
        renderer.domElement.parentNode === container
      ) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [scrollProgressRef]);

  return <div ref={mountRef} className="webgl-stage" aria-hidden="true" />;
}
