import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown, Plus, Play, CakeSlice, RotateCcw } from 'lucide-react';
import ChetrefylSceneCanvas from '../three/ChetrefylSceneCanvas';

class SceneErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    this.props.onFallback?.();
  }

  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const bandOpacity = (p, inStart, inEnd, outStart, outEnd) => {
  if (p < inStart || p > outEnd) return 0;
  if (p < inEnd) return clamp01((p - inStart) / (inEnd - inStart));
  if (p > outStart) return clamp01(1 - (p - outStart) / (outEnd - outStart));
  return 1;
};

/**
 * Zero-Lag Direct-DOM-Driven 3D Scroll Theater for Chetrefyl.
 * Drives all scroll transforms/opacities via refs in rAF (0 React re-renders per scroll frame!)
 * so the 3D coffee bean -> grinder -> porcelain cup journey stays locked at 60fps.
 */
export default function ScrollStoryStage({
  stageRef,
  scrollProgressRef,
  isStoryEnded,
  isActivePage = true,
  introPhase = 'done',
  introRunId = 0,
  onSceneReady,
  onBeanImpact,
  onReplayIntro,
  onJumpToStage,
  onNavigate,
  onQuickAddHeroBlend,
  onAutoPlayTour,
  isAutoPlaying,
}) {
  const [activeStep, setActiveStep] = useState(0);
  const [darkHudInk, setDarkHudInk] = useState(false);

  // Direct GPU-composited DOM refs (updated without triggering React re-renders!)
  const puffyHeroRef = useRef(null);
  const act2BgRef = useRef(null);
  const num01Ref = useRef(null);
  const num02Ref = useRef(null);
  const act3BgRef = useRef(null);
  const puffyClimaxRef = useRef(null);
  const act1FgRef = useRef(null);
  const act2FgRef = useRef(null);
  const act3FgRef = useRef(null);
  const quickCardRef = useRef(null);

  useEffect(() => {
    if (!isActivePage) return;

    let rafId = 0;
    let lastP = -1;
    let prevStep = -1;
    let prevDark = false;

    const syncStageDom = () => {
      rafId = requestAnimationFrame(syncStageDom);
      const p = scrollProgressRef.current || 0;
      if (Math.abs(p - lastP) < 0.0002) return;
      lastP = p;

      const isCompactViewport = window.innerWidth <= 960;
      const act1FgOpacity = p <= 0.16 ? 1 : clamp01(1 - (p - 0.16) / 0.1);
      const act1WordmarkY = -p * (isCompactViewport ? 220 : 420);
      const act1WordmarkOp = clamp01(1 - (p - 0.18) / 0.12);

      const act2BgOpacity = clamp01((p - 0.24) / 0.09);
      const act2FgOpacity = bandOpacity(p, 0.26, 0.34, 0.55, 0.62);

      const act3BgOpacity = clamp01((p - 0.6) / 0.08);
      const act3FgOpacity = p >= 0.62 ? clamp01((p - 0.62) / 0.08) : 0;
      const act3ClimaxWordOpacity = p >= 0.81 ? clamp01((p - 0.81) / 0.1) : 0;

      if (puffyHeroRef.current) {
        // Pure translate3d (no dynamic scale) so GPU caches the 3D balloon filter texture with 0 lag!
        puffyHeroRef.current.style.transform = `translate3d(0, ${act1WordmarkY}px, 0)`;
        puffyHeroRef.current.style.opacity = String(act1WordmarkOp);
      }
      if (act2BgRef.current) {
        act2BgRef.current.style.opacity = String(act2BgOpacity);
      }
      if (num01Ref.current) {
        num01Ref.current.style.transform = `translate3d(0, ${(0.45 - p) * (isCompactViewport ? 65 : 140)}px, 0)`;
      }
      if (num02Ref.current) {
        num02Ref.current.style.transform = `translate3d(0, ${(0.45 - p) * (isCompactViewport ? 45 : 90)}px, 0)`;
      }
      if (act3BgRef.current) {
        act3BgRef.current.style.opacity = String(act3BgOpacity);
      }
      if (puffyClimaxRef.current) {
        puffyClimaxRef.current.style.opacity = String(act3ClimaxWordOpacity);
        puffyClimaxRef.current.style.transform = `translate3d(0, ${(1 - act3ClimaxWordOpacity) * (isCompactViewport ? 36 : 65)}px, 0)`;
      }
      if (act1FgRef.current) {
        act1FgRef.current.style.opacity = String(act1FgOpacity);
        // On portrait mobile, keep bottom editorial copy gently grounded so it NEVER rides up over the splitting 3D bean!
        act1FgRef.current.style.transform = `translate3d(0, ${-p * (isCompactViewport ? 34 : 180)}px, 0)`;
        act1FgRef.current.style.pointerEvents =
          act1FgOpacity > 0.25 ? 'auto' : 'none';
      }
      if (act2FgRef.current) {
        act2FgRef.current.style.opacity = String(act2FgOpacity);
        act2FgRef.current.style.transform = `translate3d(0, ${(0.43 - p) * (isCompactViewport ? 22 : 70)}px, 0)`;
        act2FgRef.current.style.pointerEvents =
          act2FgOpacity > 0.35 ? 'auto' : 'none';
      }
      if (act3FgRef.current) {
        act3FgRef.current.style.opacity = String(act3FgOpacity);
        act3FgRef.current.style.pointerEvents =
          act3FgOpacity > 0.35 ? 'auto' : 'none';
      }
      if (quickCardRef.current) {
        quickCardRef.current.style.opacity = String(act3ClimaxWordOpacity);
        quickCardRef.current.style.transform = `translate3d(0, ${(1 - act3ClimaxWordOpacity) * 24}px, 0)`;
        quickCardRef.current.style.pointerEvents =
          act3ClimaxWordOpacity > 0.5 ? 'auto' : 'none';
      }

      const nextStep = p < 0.27 ? 0 : p < 0.62 ? 1 : p < 0.83 ? 2 : 3;
      if (nextStep !== prevStep) {
        prevStep = nextStep;
        setActiveStep(nextStep);
      }
      const nextDark = p > 0.62;
      if (nextDark !== prevDark) {
        prevDark = nextDark;
        setDarkHudInk(nextDark);
      }
    };

    rafId = requestAnimationFrame(syncStageDom);
    return () => cancelAnimationFrame(rafId);
  }, [isActivePage, scrollProgressRef]);

  return (
    <section
      ref={stageRef}
      className="cf-story-container"
      aria-label="Chetrefyl 3B Kahve Yolculuğu"
    >
      <div className={`cf-sticky-viewport ${isStoryEnded ? 'is-ended' : ''}`}>
        {/* ACT 1 BACKDROP */}
        <div className="cf-backdrop cf-backdrop--act1">
          <div ref={puffyHeroRef} className="cf-puffy-hero-wrap">
            <div className="cf-puffy-text cf-puffy-text--cream">
              <span>CHETREFYL</span>
              <span>ROASTERY</span>
            </div>
          </div>
        </div>

        {/* ACT 2 BACKDROP */}
        <div
          ref={act2BgRef}
          className="cf-backdrop cf-backdrop--act2"
          style={{ opacity: 0 }}
        >
          <svg
            className="cf-editorial-wave-svg cf-editorial-wave-svg--desktop"
            viewBox="0 0 1440 900"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <rect width="1440" height="900" fill="#cdb59d" />
            <path
              d="M0,0 L760,0 C700,260 660,510 470,635 C290,750 130,695 0,655 Z"
              fill="#3d2110"
            />
            <path
              d="M0,625 C175,650 365,725 690,825 L890,900 L0,900 Z"
              fill="#f1e7dc"
            />
          </svg>
          <svg
            className="cf-editorial-wave-svg cf-editorial-wave-svg--mobile"
            viewBox="0 0 430 932"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <rect width="430" height="932" fill="#d9c4ad" />
            <path
              d="M0,0 L430,0 L430,175 C325,212 135,148 0,192 Z"
              fill="#ece1d3"
            />
            <path
              d="M0,628 C115,592 315,664 430,618 L430,932 L0,932 Z"
              fill="#3b1f0f"
            />
          </svg>

          <div ref={num01Ref} className="cf-giant-num cf-giant-num--01">
            01
          </div>
          <div ref={num02Ref} className="cf-giant-num cf-giant-num--02">
            02
          </div>
        </div>

        {/* ACT 3 BACKDROP */}
        <div
          ref={act3BgRef}
          className="cf-backdrop cf-backdrop--act3"
          style={{ opacity: 0 }}
        >
          <svg
            className="cf-editorial-wave-svg cf-editorial-wave-svg--desktop"
            viewBox="0 0 1440 900"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <rect width="1440" height="900" fill="#e6d9ca" />
            <path
              d="M0,0 L650,0 C610,235 510,430 330,495 C175,550 65,525 0,490 Z"
              fill="#422412"
            />
          </svg>
          <svg
            className="cf-editorial-wave-svg cf-editorial-wave-svg--mobile"
            viewBox="0 0 430 932"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <rect width="430" height="932" fill="#e9ddd0" />
            <path
              d="M0,636 C128,596 308,672 430,622 L430,932 L0,932 Z"
              fill="#3c2010"
            />
          </svg>

          <div className="cf-giant-num cf-giant-num--03">03</div>

          <div
            ref={puffyClimaxRef}
            className="cf-puffy-climax"
            style={{ opacity: 0 }}
          >
            <div className="cf-puffy-text cf-puffy-text--mocha">
              <span>CHETREFYL</span>
            </div>
          </div>
        </div>

        {/* REAL-TIME 3D WEBGL COFFEE SCENE (Pauses GPU automatically when off-screen!) */}
        <SceneErrorBoundary
          onFallback={() => {
            onSceneReady?.();
            onBeanImpact?.();
          }}
        >
          <ChetrefylSceneCanvas
            scrollProgressRef={scrollProgressRef}
            active={isActivePage && !isStoryEnded}
            introPhase={introPhase}
            introRunId={introRunId}
            onSceneReady={onSceneReady}
            onBeanImpact={onBeanImpact}
          />
        </SceneErrorBoundary>

        {/* FOREGROUND ACT 1: HERO */}
        <div ref={act1FgRef} className="cf-fg-panel cf-fg-panel--act1">
          <div className="cf-editorial-left">
            <span className="cf-eyebrow">
              CHETREFYL KAVRUM EVİ & ARTISAN PATISSERIE
            </span>
            <h1 className="cf-display-title">
              İŞLER
              <br />
              ÇETREFİLLEŞTİ Mİ?
            </h1>
            <p className="cf-lead">
              Kendi atölyemizde taze kavurduğumuz %100 nitelikli kahve
              harmanları, şef işi donuk pastalar ve barista soslarıyla günün
              düğümünü tek yudumda çöz. Aşağı kaydır ve yolculuğu izle.
            </p>
            <div className="cf-cta-row">
              <button
                type="button"
                className="cf-btn cf-btn--dark"
                onClick={() => onNavigate('kahve')}
              >
                Kahve & Barista
              </button>
              <button
                type="button"
                className="cf-btn cf-btn--cream"
                onClick={() => onNavigate('pastalar')}
              >
                <CakeSlice size={15} />
                <span>Artisan Pastalar</span>
              </button>
              <button
                type="button"
                className="cf-btn cf-btn--ghost-light"
                onClick={onAutoPlayTour}
              >
                <Play size={14} />
                <span>{isAutoPlaying ? 'Akış Oynatılıyor...' : 'Akışı İzle'}</span>
              </button>
              <button
                type="button"
                className="cf-btn cf-btn--ghost-light cf-btn--icon-only"
                onClick={onReplayIntro}
                title="3D Açılışı Tekrar İzle"
                aria-label="3D Açılışı Tekrar İzle"
              >
                <RotateCcw size={14} />
              </button>
            </div>
          </div>

          <button
            type="button"
            className="cf-podium-story-tag"
            onClick={() => onNavigate('hakkimizda')}
          >
            <span>Kavurma Atölyemiz</span>
            <ArrowDown size={14} />
          </button>
        </div>

        {/* FOREGROUND ACT 2: GRINDER */}
        <div
          ref={act2FgRef}
          className="cf-fg-panel cf-fg-panel--act2"
          style={{ opacity: 0, pointerEvents: 'none' }}
        >
          <div className="cf-editorial-left cf-editorial-left--compact">
            <span className="cf-eyebrow cf-eyebrow--sand">
              ADIM 01 — 02 • HASSAS KAVRUM & ÖĞÜTME
            </span>
            <h2 className="cf-display-title cf-display-title--md">
              BİRAZ KAOS.
              <br />
              KUSURSUZ DENGE.
            </h2>
            <div className="cf-cta-row">
              <button
                type="button"
                className="cf-btn cf-btn--cream"
                onClick={() => onNavigate('kahve')}
              >
                Harmanları İncele
              </button>
            </div>
          </div>

          <div className="cf-spec-note cf-spec-note--dark">
            <span className="cf-spec-note__idx">02</span>
            <h4>PLC Kontrollü Taze Kavrum</h4>
            <p>
              Cappadocia, Kanesh ve Lusso imza harmanlarımızla 12 farklı yöresel
              çekirdek; sıfır acılık prensibiyle kavrulup aroması portafiltreye
              kilitlenir.
            </p>
          </div>
        </div>

        {/* FOREGROUND ACT 3: POUR & CLIMAX */}
        <div
          ref={act3FgRef}
          className="cf-fg-panel cf-fg-panel--act3"
          style={{ opacity: 0, pointerEvents: 'none' }}
        >
          <div className="cf-editorial-left cf-editorial-left--compact">
            <span className="cf-eyebrow cf-eyebrow--sand">
              ADIM 03 • KUSURSUZ FİNCAN & TATLI EŞLİĞİ
            </span>
            <h2 className="cf-display-title cf-display-title--md">
              DÜĞÜM ÇÖZÜLDÜ.
              <br />
              KEYFİN YERİNDE.
            </h2>
            <div className="cf-cta-row">
              <button
                type="button"
                className="cf-btn cf-btn--cream"
                onClick={() => onNavigate('pastalar')}
              >
                Kahve Yanı Pastaları Gör
              </button>
            </div>
          </div>

          <div className="cf-spec-note cf-spec-note--dark">
            <span className="cf-spec-note__idx">03</span>
            <h4>Kaplan Desenli Altın Krema</h4>
            <p>
              Yoğun gövdeli Cappadocia Blend espresso ve yanında +4°C&apos;de 72
              saat ilk günkü tazeliğini koruyan artisan pastalarımızla eksiksiz
              kafe deneyimi.
            </p>
          </div>

          {/* Quick-Add Floating Product Pill during Climax */}
          <div
            ref={quickCardRef}
            className="cf-climax-quickcard"
            style={{ opacity: 0, pointerEvents: 'none' }}
          >
            <div>
              <span className="cf-climax-quickcard__tag">
                İMZA ESPRESSO HARMANI
              </span>
              <strong>Cappadocia Blend Espresso</strong>
              <small>1000g Taze Kavrum • 1.800 ₺</small>
            </div>
            <button
              type="button"
              className="cf-quick-plus-btn"
              onClick={onQuickAddHeroBlend}
              title="Sepete Hızlı Ekle"
            >
              <Plus size={18} />
              <span>Sepete Ekle</span>
            </button>
          </div>
        </div>

        {/* RIGHT-SIDE INTERACTIVE STAGE TIMELINE HUD */}
        <aside className="cf-stage-hud" aria-label="Sahne Geçişleri">
          {[
            { label: '01 Çekirdek', target: 0 },
            { label: '02 Öğütme', target: 0.42 },
            { label: '03 Espresso', target: 0.73 },
            { label: '04 Chetrefyl!', target: 0.95 },
          ].map((item, idx) => (
            <button
              key={item.label}
              type="button"
              className={`cf-hud-dot ${activeStep === idx ? 'is-active' : ''} ${
                darkHudInk ? 'is-dark-ink' : ''
              }`}
              onClick={() => onJumpToStage(item.target)}
            >
              <span className="cf-hud-dot__label">{item.label}</span>
              <span className="cf-hud-dot__pip" />
            </button>
          ))}
        </aside>
      </div>
    </section>
  );
}
