import React, { useEffect, useRef, useCallback } from 'react';

/**
 * CHETREFYL© — AWARD-GRADE "FIRST CRACK" 3D CINEMA OPENING
 * --------------------------------------------------------
 * Unified directly with the LIVE 3D WebGL Giant Arabica Coffee Bean & Bouclé Cushion Drop:
 *  - 'hold'   (0.00s - 1.95s): Chiaroscuro golden spotlight beam + calligraphic 3D golden silk
 *                              loops + watchmaker hairline compass framing the LIVE rotating 3D bean,
 *                              flanked by monumental editorial typography (208.4°C / 00->100).
 *  - 'drop'   (1.95s - 2.51s): Golden knot snaps open in a 360° spiral burst -> editorial type parts
 *                              -> 3D Arabica bean plunges downward as the 3D camera crane-dives with it.
 *  - 'impact' (2.51s - 3.42s): Fired on the EXACT millisecond the bean lands in the bouclé cushion ->
 *                              dual 3D shockwave rings + cushion embers bloom as the cinema rails open
 *                              to unveil the live site with zero cut.
 */
export default function OpeningSplash({
  sceneReady,
  introPhase, // 'hold' | 'drop' | 'impact' | 'done'
  onDropStart,
  onFinished,
}) {
  const canvasRef = useRef(null);
  const pctRef = useRef(null);
  const tempRef = useRef(null);
  const stageRef = useRef(null);
  const barFillRef = useRef(null);

  const phaseRef = useRef(introPhase);
  const dropStartRef = useRef(-1);
  const impactStartRef = useRef(-1);
  const mountTimeRef = useRef(performance.now());
  const sceneReadyRef = useRef(sceneReady);
  const onDropStartRef = useRef(onDropStart);
  const onFinishedRef = useRef(onFinished);

  useEffect(() => {
    onDropStartRef.current = onDropStart;
  }, [onDropStart]);

  useEffect(() => {
    onFinishedRef.current = onFinished;
  }, [onFinished]);

  useEffect(() => {
    const prev = phaseRef.current;
    phaseRef.current = introPhase;
    if (introPhase === 'drop' && prev === 'hold') {
      dropStartRef.current = performance.now();
    }
    if (introPhase === 'impact' && impactStartRef.current < 0) {
      impactStartRef.current = performance.now();
    }
  }, [introPhase]);

  const requestDrop = useCallback(() => {
    if (phaseRef.current !== 'hold') return;
    onDropStartRef.current?.();
  }, []);

  // Stable cinema hold (~1.95s once WebGL is warm, 2.55s safety cap — never resets on re-render!)
  useEffect(() => {
    sceneReadyRef.current = sceneReady;
    const elapsed = performance.now() - mountTimeRef.current;
    if (sceneReady && elapsed >= 1950 && phaseRef.current === 'hold') {
      requestDrop();
    }
  }, [sceneReady, requestDrop]);

  useEffect(() => {
    const tMin = window.setTimeout(() => {
      if (sceneReadyRef.current) requestDrop();
    }, 1950);
    const tMax = window.setTimeout(() => {
      requestDrop();
    }, 2550);
    return () => {
      window.clearTimeout(tMin);
      window.clearTimeout(tMax);
    };
  }, [requestDrop]);

  // Clean unmount once impact shockwave & cinema rails finish opening,
  // plus a failsafe timeout during 'drop' in case WebGL is disabled or background-throttled.
  useEffect(() => {
    if (introPhase === 'impact') {
      const doneTimer = window.setTimeout(() => {
        onFinishedRef.current?.();
      }, 920);
      return () => window.clearTimeout(doneTimer);
    }
    if (introPhase === 'drop') {
      const dropFailsafe = window.setTimeout(() => {
        onFinishedRef.current?.();
      }, 1450);
      return () => window.clearTimeout(dropFailsafe);
    }
    return undefined;
  }, [introPhase]);

  // Instant keyboard drop (Space / Enter / Escape)
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' || e.key === ' ' || e.key === 'Enter') {
        requestDrop();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [requestDrop]);

  // 60FPS Transparent Canvas2D: Chiaroscuro Spotlight + Calligraphic Silk Halo + Cushion Impact Burst
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let isMobile = width < 768;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      isMobile = width < 768;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const onPointerMove = (e) => {
      pointer.tx = (e.clientX / Math.max(1, width) - 0.5) * 2;
      pointer.ty = (e.clientY / Math.max(1, height) - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    // 7 mathematically butter-smooth analytical 3D golden calligraphy arcs framing the OUTSIDE
    // halo of the live 3D coffee bean (zero jagged frame-history sticks across the bean's face!)
    const orbitCount = isMobile ? 5 : 7;
    const orbits = Array.from({ length: orbitCount }, (_, i) => ({
      phase: (i / orbitCount) * Math.PI * 2,
      speed: (i % 2 === 0 ? 1 : -1) * (0.48 + (i % 4) * 0.14),
      tiltZ: -0.68 + (i / Math.max(1, orbitCount - 1)) * 1.36,
      squashY: 0.34 + (i % 3) * 0.14,
      radMult: 1.06 + (i % 4) * 0.085,
      arcLen: 1.75 + (i % 3) * 0.65,
      width: i % 2 === 0 ? 1.45 : 0.9,
      isGold: i % 3 !== 2,
    }));

    // Microscopic roasted-gold dust motes floating inside the volumetric spotlight beam
    const moteCount = isMobile ? 22 : 42;
    const motes = Array.from({ length: moteCount }, (_, i) => ({
      x: ((i * 37) % 100) / 100 - 0.5,
      y: ((i * 61) % 100) / 100 - 0.5,
      vy: 0.018 + (i % 5) * 0.008,
      drift: 0.4 + (i % 4) * 0.25,
      phase: i * 1.13,
      size: 0.8 + (i % 3) * 0.65,
    }));

    // 52 warm champagne-gold embers bursting from the circular bouclé cushion on impact!
    const emberCount = isMobile ? 30 : 52;
    const impactEmbers = Array.from({ length: emberCount }, (_, i) => ({
      ang: (i / emberCount) * Math.PI * 2 + (i % 5) * 0.17,
      speed: 0.42 + (((i * 19) % 23) / 23) * 0.9,
      lift: 0.25 + (((i * 13) % 17) / 17) * 0.55,
      size: 1.2 + (i % 4) * 0.85,
      isGold: i % 3 !== 2,
    }));

    const startTime = performance.now();
    let lastStatus = '';
    let rafId = 0;

    const easeOutExpo = (x) => (x >= 1 ? 1 : 1 - Math.pow(2, -9 * x));
    const easeOutCubic = (x) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);

    const renderFrame = (now) => {
      const t = (now - startTime) * 0.001;
      pointer.x += (pointer.tx - pointer.x) * 0.055;
      pointer.y += (pointer.ty - pointer.y) * 0.055;

      const curPhase = phaseRef.current;
      const dropT =
        dropStartRef.current > 0
          ? Math.min(1, (now - dropStartRef.current) / 560)
          : 0;
      const dropEase = easeOutCubic(dropT);

      const impactT =
        impactStartRef.current > 0
          ? Math.min(1, (now - impactStartRef.current) / 900)
          : 0;
      const impactEase = easeOutCubic(impactT);

      // Update monumental editorial counters directly via DOM refs (0 React re-renders!)
      const holdNorm =
        curPhase === 'hold'
          ? Math.min(0.99, easeOutExpo(Math.min(1, t / 1.9)))
          : 1;

      if (pctRef.current) {
        pctRef.current.textContent = String(Math.round(holdNorm * 100)).padStart(2, '0');
      }
      if (tempRef.current) {
        const tempVal = 186.0 + holdNorm * 22.4;
        tempRef.current.textContent = `${tempVal.toFixed(1)}°C`;
      }
      if (barFillRef.current) {
        barFillRef.current.style.transform = `scaleX(${Math.max(0.02, holdNorm)})`;
      }
      if (stageRef.current) {
        const nextStatus =
          curPhase === 'impact'
            ? 'MİNDERE YERLEŞTİ'
            : curPhase === 'drop'
              ? 'SERBEST DÜŞÜŞ'
              : holdNorm < 0.45
                ? 'İLK KAVRUM'
                : 'İLK ÇATLAMA • 208.4°C';
        if (nextStatus !== lastStatus) {
          lastStatus = nextStatus;
          stageRef.current.textContent = nextStatus;
        }
      }

      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.5 + pointer.x * (isMobile ? 4 : 9) * (1 - dropEase);
      const cy = height * 0.5 + pointer.y * (isMobile ? 3 : 7) * (1 - dropEase);
      const minDim = Math.min(width, height);
      const maxDiag = Math.hypot(width, height) * 0.68;
      const reticleR = minDim * (isMobile ? 0.31 : 0.255);
      const introEase = easeOutExpo(Math.min(1, t / 1.05));

      // 1. CHIAROSCURO VELVET VIGNETTE + VOLUMETRIC TOP GOLDEN LIGHT SHAFT
      const envAlpha = 1 - impactEase;
      if (envAlpha > 0.01) {
        const vig = ctx.createRadialGradient(
          cx,
          cy,
          reticleR * 0.52,
          cx,
          cy,
          maxDiag * 1.12
        );
        vig.addColorStop(0, 'rgba(14, 5, 2, 0)');
        vig.addColorStop(0.52, `rgba(14, 5, 2, ${0.3 * envAlpha})`);
        vig.addColorStop(1, `rgba(8, 3, 1, ${0.88 * envAlpha})`);
        ctx.fillStyle = vig;
        ctx.fillRect(0, 0, width, height);

        // Feathered elliptical warm studio halo (zero hard polygon edges!)
        const beamAlpha = introEase * (1 - dropEase * 0.75) * envAlpha;
        if (beamAlpha > 0.01) {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.scale(1.0, 1.35);
          const haloR = reticleR * 1.95;
          const haloGrad = ctx.createRadialGradient(0, 0, reticleR * 0.15, 0, 0, haloR);
          haloGrad.addColorStop(0, `rgba(246, 206, 146, ${0.15 * beamAlpha})`);
          haloGrad.addColorStop(0.45, `rgba(218, 152, 82, ${0.065 * beamAlpha})`);
          haloGrad.addColorStop(1, 'rgba(218, 152, 82, 0)');
          ctx.fillStyle = haloGrad;
          ctx.beginPath();
          ctx.arc(0, 0, haloR, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      // 2. FLOATING MICROSCOPIC ROAST-GOLD DUST MOTES IN THE SPOTLIGHT BEAM
      const moteFade = introEase * (1 - impactEase);
      if (moteFade > 0.02) {
        for (let i = 0; i < motes.length; i++) {
          const m = motes[i];
          const myNorm = ((m.y - t * m.vy + 1.5) % 1) - 0.5;
          const mx =
            cx +
            m.x * width * 0.56 +
            Math.sin(t * m.drift + m.phase) * 18 +
            pointer.x * 10;
          const my = cy + myNorm * height * 0.82;
          const tw = 0.3 + 0.7 * Math.sin(t * 2.8 + m.phase);
          const ma = tw * 0.45 * moteFade * (1 - Math.abs(myNorm) * 1.8);
          if (ma > 0.01) {
            ctx.fillStyle = `rgba(248, 222, 174, ${ma})`;
            ctx.beginPath();
            ctx.arc(mx, my, m.size, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // 3. WATCHMAKER HAIRLINE OPTICAL COMPASS RING FRAMING THE LIVE 3D COFFEE BEAN
      const dialAlpha = introEase * (1 - dropEase * 1.18);
      if (dialAlpha > 0.01) {
        ctx.save();
        ctx.translate(cx, cy);
        // Subtle inward tension squeeze right as counter nears 100%, then expands on drop!
        const tension = holdNorm > 0.85 && curPhase === 'hold' ? (holdNorm - 0.85) * 0.12 : 0;
        const dialR = reticleR * (1.0 - tension + dropEase * 0.52);

        // Whisper-thin outer champagne hairline
        ctx.strokeStyle = `rgba(226, 188, 130, ${0.22 * dialAlpha})`;
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        ctx.arc(0, 0, dialR, 0, Math.PI * 2);
        ctx.stroke();

        // Active luminous gold roast arc
        ctx.strokeStyle = `rgba(250, 224, 176, ${0.88 * dialAlpha})`;
        ctx.lineWidth = 1.65;
        ctx.beginPath();
        ctx.arc(0, 0, dialR, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * holdNorm);
        ctx.stroke();

        // Glowing diamond lead dot riding the tip of the gold progress arc
        const tipA = -Math.PI / 2 + Math.PI * 2 * holdNorm;
        ctx.fillStyle = `rgba(255, 246, 226, ${0.95 * dialAlpha})`;
        ctx.beginPath();
        ctx.arc(Math.cos(tipA) * dialR, Math.sin(tipA) * dialR, 2.6, 0, Math.PI * 2);
        ctx.fill();

        // 4 razor-crisp watchmaker cardinal hairlines (luxury restraint, zero clutter!)
        ctx.save();
        ctx.rotate(t * 0.04 + pointer.x * 0.05);
        for (let c = 0; c < 4; c++) {
          const ca = (c * Math.PI) / 2;
          ctx.strokeStyle = `rgba(244, 212, 158, ${0.65 * dialAlpha})`;
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(Math.cos(ca) * (dialR - 9), Math.sin(ca) * (dialR - 9));
          ctx.lineTo(Math.cos(ca) * (dialR + 9), Math.sin(ca) * (dialR + 9));
          ctx.stroke();
        }
        ctx.restore();
        ctx.restore();
      }

      // 4. ANALYTICAL BUTTER-SMOOTH 3D GOLDEN CALLIGRAPHY ORBITS ENCIRCLING THE BEAN HALO
      //    (Zero jagged segments at any framerate — expands & unravels cleanly outward on drop!)
      const silkAlpha = 1 - Math.min(1, dropEase * 1.05);
      if (silkAlpha > 0.01) {
        const segs = 48;
        for (let i = 0; i < orbits.length; i++) {
          const ob = orbits[i];
          const headA = ob.phase + t * ob.speed * (1 + dropEase * 2.6);
          const rCur = reticleR * ob.radMult * introEase + Math.pow(dropEase, 1.3) * maxDiag * 0.95;
          const cosZ = Math.cos(ob.tiltZ + pointer.x * 0.08);
          const sinZ = Math.sin(ob.tiltZ + pointer.x * 0.08);
          const sqY = ob.squashY * (1 - dropEase * 0.25);

          // Draw smooth tapered calligraphy arc from tail (k=0) to luminous head (k=segs)
          let prevX = 0;
          let prevY = 0;
          for (let k = 0; k <= segs; k++) {
            const frac = k / segs;
            const a = headA - (1 - frac) * ob.arcLen;
            const ox = Math.cos(a) * rCur;
            const oy = Math.sin(a) * rCur * sqY;
            const px = cx + ox * cosZ - oy * sinZ;
            const py = cy + ox * sinZ + oy * cosZ;

            if (k > 0) {
              const segAlpha = Math.pow(frac, 1.8) * (0.26 + 0.56 * introEase) * silkAlpha;
              ctx.strokeStyle = ob.isGold
                ? `rgba(246, 208, 144, ${segAlpha})`
                : `rgba(255, 246, 232, ${segAlpha * 0.78})`;
              ctx.lineWidth = ob.width * (0.35 + 0.65 * frac);
              ctx.lineCap = 'round';
              ctx.beginPath();
              ctx.moveTo(prevX, prevY);
              ctx.lineTo(px, py);
              ctx.stroke();
            }
            prevX = px;
            prevY = py;
          }

          // Delicate incandescent champagne pinpoint gliding at the head of each golden arc
          ctx.fillStyle = `rgba(255, 248, 232, ${0.88 * silkAlpha * introEase})`;
          ctx.beginPath();
          ctx.arc(prevX, prevY, ob.width * 1.45, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Golden snap release shockwave ring when the 3D bean breaks free!
      if (dropStartRef.current > 0 && dropT < 1) {
        const snapR = reticleR * 0.92 + dropEase * maxDiag * 0.88;
        const snapA = Math.sin(dropT * Math.PI) * 0.85;
        ctx.strokeStyle = `rgba(250, 224, 174, ${snapA})`;
        ctx.lineWidth = 2.0 * (1 - dropT * 0.55);
        ctx.beginPath();
        ctx.arc(cx, cy, snapR, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 5. BOUCLÉ CUSHION IMPACT SHOCKWAVE & FLOATING ROAST EMBERS
      if (impactStartRef.current > 0 && impactT < 1) {
        const landX = isMobile ? width * 0.5 : width * 0.525;
        const landY = isMobile ? height * 0.54 : height * 0.67;

        // Soft warm champagne flash blooming right behind the landing bean
        const bloomA = Math.pow(1 - impactT, 2.2) * 0.24;
        if (bloomA > 0.005) {
          const bloomR = minDim * (0.18 + impactEase * 0.45);
          const bg = ctx.createRadialGradient(landX, landY, 2, landX, landY, bloomR);
          bg.addColorStop(0, `rgba(252, 224, 174, ${bloomA})`);
          bg.addColorStop(0.5, `rgba(218, 158, 92, ${bloomA * 0.45})`);
          bg.addColorStop(1, 'rgba(218, 158, 92, 0)');
          ctx.fillStyle = bg;
          ctx.beginPath();
          ctx.arc(landX, landY, bloomR, 0, Math.PI * 2);
          ctx.fill();
        }

        // Foreshortened golden ellipse skimming the circular cushion top
        const shockRx = minDim * (0.13 + impactEase * 0.64);
        const shockRy = shockRx * 0.27;
        const shockA = Math.sin(impactT * Math.PI) * 0.82 * (1 - impactT * 0.35);

        ctx.save();
        ctx.strokeStyle = `rgba(248, 218, 162, ${shockA})`;
        ctx.lineWidth = Math.max(1.0, 3.8 * (1 - impactT));
        ctx.beginPath();
        ctx.ellipse(landX, landY, shockRx, shockRy, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Warm champagne embers lifting softly off the cushion
        for (let i = 0; i < impactEmbers.length; i++) {
          const em = impactEmbers[i];
          const dist = impactEase * minDim * 0.5 * em.speed;
          const ex = landX + Math.cos(em.ang) * dist;
          const ey =
            landY +
            Math.sin(em.ang) * dist * 0.32 -
            impactEase * minDim * 0.32 * em.lift +
            impactT * impactT * minDim * 0.16;
          const ea = (1 - impactT) * 0.92;
          ctx.fillStyle = em.isGold
            ? `rgba(250, 222, 168, ${ea})`
            : `rgba(255, 248, 236, ${ea * 0.85})`;
          ctx.beginPath();
          ctx.arc(ex, ey, em.size * (1 - impactT * 0.45), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    };

    renderFrame(startTime);
    const loop = (now) => {
      renderFrame(now);
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  return (
    <div
      className={`cf-cinema-splash is-${introPhase}`}
      onClick={requestDrop}
      role="dialog"
      aria-modal="true"
      aria-label="chetrefyl 3D sinematik açılış"
    >
      {/* Transparent Canvas2D Volumetric Beam + Calligraphic Silk Halo + Cushion Impact */}
      <canvas
        ref={canvasRef}
        className="cf-cinema-splash__canvas"
        aria-hidden="true"
      />

      {/* SLEEK 2.39:1 EDITORIAL CINEMA TOP RAIL */}
      <div className="cf-aw-rail cf-aw-rail--top">
        <div className="cf-aw-rail__meta">
          <span className="cf-cinema-hud__dot" />
          <span>CHETREFYL ROASTERY • KAYSERİ</span>
        </div>
        <div className="cf-aw-rail__meta cf-aw-rail__meta--right">
          <span ref={stageRef}>İLK KAVRUM</span>
        </div>
      </div>

      {/* CENTER-TOP FLOATING OFFICIAL EMBLEM ABOVE THE LIVE 3D MACRO BEAN */}
      <div className="cf-aw-brand-stage">
        <div className="cf-aw-brand">
          <img
            src="/media/logo-cream.png"
            alt="chetrefyl© — işler çetrefilleşti?"
            className="cf-aw-brand__logo"
            draggable={false}
          />
          <div className="cf-aw-brand__sheen" aria-hidden="true" />
        </div>
      </div>

      {/* MONUMENTAL EDITORIAL FLANKING TELEMETRY (Left: Roast Temp | Right: 00->100) */}
      <div className="cf-aw-flank cf-aw-flank--left" aria-hidden="true">
        <span className="cf-aw-flank__eyebrow">KAVRUM ISISI</span>
        <strong ref={tempRef} className="cf-aw-flank__value">
          186.0°C
        </strong>
        <div className="cf-aw-flank__bar">
          <div ref={barFillRef} className="cf-aw-flank__bar-fill" />
        </div>
        <span className="cf-aw-flank__sub">ARABICA SINGLE ORIGIN</span>
      </div>

      <div className="cf-aw-flank cf-aw-flank--right" aria-hidden="true">
        <span className="cf-aw-flank__eyebrow">HAZIRLIK</span>
        <div className="cf-aw-counter">
          <strong ref={pctRef}>00</strong>
          <em>%</em>
        </div>
        <span className="cf-aw-flank__sub">9 BAR • TAZE KAVRUM</span>
      </div>

      {/* LOWER CENTER MONUMENTAL EDITORIAL MOTTO + INTERACTIVE RELEASE CUE */}
      <div className="cf-aw-lower-stage">
        <span className="cf-aw-eyebrow">işler çetrefilleşti?</span>
        <p className="cf-aw-motto">
          Bir çekirdek düşer, <strong>düğüm çözülür.</strong>
        </p>
        <span className="cf-aw-tap-cue">
          {introPhase === 'hold'
            ? 'Bırakmak için dokun'
            : introPhase === 'drop'
              ? 'Mindere düşüyor...'
              : 'Sahne açılıyor'}
        </span>
      </div>

      {/* SLEEK 2.39:1 EDITORIAL CINEMA BOTTOM RAIL */}
      <div className="cf-aw-rail cf-aw-rail--bottom">
        <span className="cf-aw-rail__meta">SPECIALTY COFFEE &amp; ARTISAN PATISSERIE</span>
        <span className="cf-aw-rail__meta cf-aw-rail__meta--right">
          {introPhase === 'hold' ? 'GEÇ / BIRAK →' : 'CHETREFYL©'}
        </span>
      </div>
    </div>
  );
}
