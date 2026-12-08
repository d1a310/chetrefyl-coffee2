import React, { useEffect, useRef, useState, useCallback } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { Volume2, VolumeX } from 'lucide-react';
import PuffySvgFilters from './components/PuffySvgFilters';
import OpeningSplash from './components/OpeningSplash';
import BrandLogo from './components/BrandLogo';
import Navbar from './components/Navbar';
import ScrollStoryStage from './components/ScrollStoryStage';
import HomeShowcase from './components/HomeShowcase';
import ShopSection from './components/ShopSection';
import PastriesPage from './components/PastriesPage';
import AboutPage from './components/AboutPage';
import BaristaTrainingPage from './components/BaristaTrainingPage';
import FaqPage from './components/FaqPage';
import CartDrawer from './components/CartDrawer';
import SampleBoxModal from './components/SampleBoxModal';
import { COFFEE_PRODUCTS } from './data/products';
import { BRAND_CONFIG, buildWhatsAppUrl } from './data/brandConfig';
import { baristaSoundEngine } from './utils/baristaSoundEngine';

const PATH_TO_PAGE = {
  '/': 'home',
  '/kahve': 'kahve',
  '/pastalar': 'pastalar',
  '/barista-egitimi': 'egitim',
  '/hakkimizda': 'hakkimizda',
  '/sss': 'sss',
};

const PAGE_TO_PATH = {
  home: '/',
  kahve: '/kahve',
  pastalar: '/pastalar',
  egitim: '/barista-egitimi',
  hakkimizda: '/hakkimizda',
  sss: '/sss',
};

function resolveInitialPage() {
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  return PATH_TO_PAGE[path] || 'home';
}

export default function App() {
  const stageRef = useRef(null);
  const lenisRef = useRef(null);
  const autoTweenRef = useRef(null);
  const scrollProgressRef = useRef(0);
  const activePageRef = useRef(resolveInitialPage());

  const [activePage, setActivePage] = useState(resolveInitialPage);
  const [sceneReady, setSceneReady] = useState(false);
  const [introPhase, setIntroPhase] = useState(() =>
    resolveInitialPage() === 'home' ? 'hold' : 'done'
  ); // 'hold' -> 'drop' -> 'impact' -> 'done'
  const [introRunId, setIntroRunId] = useState(0);

  const [pastStory, setPastStory] = useState(false);
  const [heroLightNav, setHeroLightNav] = useState(false);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);

  const [cartItems, setCartItems] = useState([
    {
      cartKey: 'cappadocia-espresso-Çekirdek (Öğütülmemiş)',
      id: 'cappadocia-espresso',
      name: 'Cappadocia Blend Espresso',
      weight: '1000 GR',
      grind: 'Çekirdek (Öğütülmemiş)',
      price: 1800,
      accent: '#5C3018',
      qty: 1,
    },
  ]);
  const [cartOpen, setCartOpen] = useState(false);
  const [sampleModalOpen, setSampleModalOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [toastText, setToastText] = useState('');

  useEffect(() => {
    activePageRef.current = activePage;
    if (activePage !== 'home' && soundEnabled) {
      baristaSoundEngine.stop();
      setSoundEnabled(false);
    }
  }, [activePage, soundEnabled]);

  // Sync Web Audio Barista ASMR soundscape ONLY when user explicitly enables sound!
  useEffect(() => {
    if (!soundEnabled || activePage !== 'home') return undefined;
    const timer = window.setInterval(() => {
      baristaSoundEngine.setProgress(scrollProgressRef.current);
    }, 75);
    return () => {
      window.clearInterval(timer);
    };
  }, [soundEnabled, activePage]);

  useEffect(() => {
    return () => {
      baristaSoundEngine.stop();
    };
  }, []);

  // Browser back/forward support
  useEffect(() => {
    const onPopState = () => {
      const next = resolveInitialPage();
      activePageRef.current = next;
      setActivePage(next);
      window.scrollTo(0, 0);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const qaLockedPRef = useRef(null);

  // Zero-Jank Scroll Engine: Native hardware scroll on touch phones/tablets, silky Lenis on desktop!
  useEffect(() => {
    const isFinePointer =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(pointer: fine)').matches &&
      window.innerWidth >= 1024;

    const lenis = isFinePointer
      ? new Lenis({
          duration: 0.95,
          smoothWheel: true,
          wheelMultiplier: 1.0,
        })
      : null;
    lenisRef.current = lenis;

    let lastPast = false;
    let lastLight = false;

    const computeStageProgress = () => {
      if (activePageRef.current !== 'home') return;
      if (qaLockedPRef.current !== null) {
        const clamped = qaLockedPRef.current;
        scrollProgressRef.current = clamped;
        const isLight = clamped > 0.64;
        if (isLight !== lastLight) {
          lastLight = isLight;
          setHeroLightNav(isLight);
        }
        return;
      }
      const el = stageRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const raw = -rect.top / scrollable;
      const clamped = Math.max(0, Math.min(1, raw));
      scrollProgressRef.current = clamped;

      const isEnded = raw >= 1;
      const isLight = isEnded || clamped > 0.64;

      if (isEnded !== lastPast) {
        lastPast = isEnded;
        setPastStory(isEnded);
      }
      if (isLight !== lastLight) {
        lastLight = isLight;
        setHeroLightNav(isLight);
      }
    };

    let rafId = 0;
    let scrollTickPending = false;
    const onNativeScroll = () => {
      if (lenis) {
        computeStageProgress();
        return;
      }
      if (!scrollTickPending) {
        scrollTickPending = true;
        rafId = requestAnimationFrame(() => {
          scrollTickPending = false;
          computeStageProgress();
        });
      }
    };

    window.addEventListener('scroll', onNativeScroll, { passive: true });
    window.addEventListener('resize', computeStageProgress, { passive: true });
    computeStageProgress();

    if (lenis) {
      const raf = (time) => {
        lenis.raf(time);
        computeStageProgress();
        rafId = requestAnimationFrame(raf);
      };
      rafId = requestAnimationFrame(raf);
    }

    const stopAuto = () => {
      if (autoTweenRef.current) {
        autoTweenRef.current.kill();
        autoTweenRef.current = null;
        setIsAutoPlaying(false);
      }
    };
    window.addEventListener('wheel', stopAuto, { passive: true });
    window.addEventListener('touchstart', stopAuto, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onNativeScroll);
      window.removeEventListener('resize', computeStageProgress);
      window.removeEventListener('wheel', stopAuto);
      window.removeEventListener('touchstart', stopAuto);
      if (lenis) lenis.destroy();
    };
  }, []);

  const showToast = useCallback((msg) => {
    setToastText(msg);
    setTimeout(() => {
      setToastText((cur) => (cur === msg ? '' : cur));
    }, 2400);
  }, []);

  const handleNavigate = useCallback((targetPage) => {
    if (autoTweenRef.current) {
      autoTweenRef.current.kill();
      autoTweenRef.current = null;
      setIsAutoPlaying(false);
    }

    const nextPath = PAGE_TO_PATH[targetPage] || '/';
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }

    activePageRef.current = targetPage;
    setActivePage(targetPage);

    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    }
    window.scrollTo(0, 0);

    if (targetPage === 'home') {
      scrollProgressRef.current = 0;
      setPastStory(false);
      setHeroLightNav(false);
    }
  }, []);

  const handleJumpToStage = useCallback((targetRatio) => {
    if (autoTweenRef.current) {
      autoTweenRef.current.kill();
      autoTweenRef.current = null;
      setIsAutoPlaying(false);
    }
    if (!stageRef.current) return;
    const stageTop = stageRef.current.offsetTop;
    const scrollable = Math.max(
      1,
      stageRef.current.offsetHeight - window.innerHeight
    );
    const y = stageTop + scrollable * targetRatio;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(y, { duration: 1.3 });
    } else {
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  }, []);

  // DEV-ONLY visual QA hook: /?qa_p=0.9 sets scroll stage directly without disturbing fixed viewport
  useEffect(() => {
    if (!import.meta.env.DEV) return undefined;
    const params = new URLSearchParams(window.location.search);
    const qaP = parseFloat(params.get('qa_p'));
    if (!Number.isNaN(qaP)) {
      const clamped = Math.max(0, Math.min(1, qaP));
      qaLockedPRef.current = clamped;
      scrollProgressRef.current = clamped;
      setHeroLightNav(clamped > 0.64);
      setIntroPhase('done');
    }
    const qaView = params.get('qa_view');
    if (qaView === 'cart') {
      setIntroPhase('done');
      setCartOpen(true);
    } else if (qaView === 'sample') {
      setIntroPhase('done');
      setSampleModalOpen(true);
    }
    return undefined;
  }, []);

  const handleAutoPlayTour = useCallback(() => {
    if (!stageRef.current) return;
    if (autoTweenRef.current) {
      autoTweenRef.current.kill();
      autoTweenRef.current = null;
      setIsAutoPlaying(false);
      return;
    }

    const scrollable = Math.max(
      1,
      stageRef.current.offsetHeight - window.innerHeight
    );
    const proxy = { y: window.scrollY };
    setIsAutoPlaying(true);

    autoTweenRef.current = gsap.to(proxy, {
      y: scrollable * 0.96,
      duration: 8.5,
      ease: 'power1.inOut',
      onUpdate: () => {
        if (lenisRef.current) {
          lenisRef.current.scrollTo(proxy.y, { immediate: true });
        } else {
          window.scrollTo(0, proxy.y);
        }
      },
      onComplete: () => {
        autoTweenRef.current = null;
        setIsAutoPlaying(false);
      },
    });
  }, []);

  const handleAddToCart = useCallback(
    (newItem) => {
      setCartItems((prev) => {
        const idx = prev.findIndex((x) => x.cartKey === newItem.cartKey);
        if (idx >= 0) {
          const copy = [...prev];
          copy[idx] = { ...copy[idx], qty: copy[idx].qty + 1 };
          return copy;
        }
        return [...prev, { ...newItem, qty: 1 }];
      });
      showToast(`${newItem.name} sepete eklendi`);
    },
    [showToast]
  );

  const handleAddBundle = useCallback(
    (bundleItems) => {
      setCartItems((prev) => {
        const copy = [...prev];
        bundleItems.forEach((newItem) => {
          const idx = copy.findIndex((x) => x.cartKey === newItem.cartKey);
          if (idx >= 0) {
            copy[idx] = { ...copy[idx], qty: copy[idx].qty + 1 };
          } else {
            copy.push({ ...newItem, qty: 1 });
          }
        });
        return copy;
      });
      showToast('Önerilen kahve & pasta ikilisi sepete eklendi');
      setCartOpen(true);
    },
    [showToast]
  );

  const handleToggleSound = useCallback(async () => {
    if (soundEnabled) {
      baristaSoundEngine.stop();
      setSoundEnabled(false);
      showToast('Barista ASMR sesi kapatıldı');
    } else {
      const started = await baristaSoundEngine.start(scrollProgressRef.current);
      if (started) {
        setSoundEnabled(true);
        showToast('Barista ASMR sesi açık — kaydırarak sesleri dinleyin');
      }
    }
  }, [soundEnabled, showToast]);

  const handleQuickAddHeroBlend = useCallback(() => {
    const heroProd = COFFEE_PRODUCTS[0];
    handleAddToCart({
      cartKey: `${heroProd.id}-Espresso İnce`,
      id: heroProd.id,
      name: heroProd.name,
      weight: heroProd.weightLabel,
      grind: 'Espresso İnce',
      price: heroProd.price,
      accent: heroProd.accent,
    });
    setCartOpen(true);
  }, [handleAddToCart]);

  const handleUpdateQty = useCallback((cartKey, nextQty) => {
    if (nextQty <= 0) {
      setCartItems((prev) => prev.filter((x) => x.cartKey !== cartKey));
    } else {
      setCartItems((prev) =>
        prev.map((x) => (x.cartKey === cartKey ? { ...x, qty: nextQty } : x))
      );
    }
  }, []);

  const handleRemoveItem = useCallback((cartKey) => {
    setCartItems((prev) => prev.filter((x) => x.cartKey !== cartKey));
  }, []);

  const handleClearCart = useCallback(() => {
    setCartItems([]);
  }, []);

  const handleSceneReady = useCallback(() => {
    setSceneReady(true);
  }, []);

  const handleDropStart = useCallback(() => {
    setIntroPhase((prev) => (prev === 'hold' ? 'drop' : prev));
  }, []);

  const handleBeanImpact = useCallback(() => {
    setIntroPhase((prev) => (prev === 'drop' ? 'impact' : prev));
  }, []);

  const handleIntroFinished = useCallback(() => {
    setIntroPhase('done');
  }, []);

  const handleReplayIntro = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    scrollProgressRef.current = 0;
    setIntroRunId((n) => n + 1);
    setIntroPhase('hold');
  }, []);

  const totalCartCount = cartItems.reduce((sum, item) => sum + item.qty, 0);
  // Sub-pages use warm cream backgrounds, so navbar uses crisp espresso ink automatically!
  const navbarLightMode = activePage !== 'home' ? true : heroLightNav;
  const isIntroLocked = introPhase === 'hold' || introPhase === 'drop';

  return (
    <div className={`bt-app ${isIntroLocked ? 'is-intro-active' : ''}`}>
      <PuffySvgFilters />

      {introPhase !== 'done' && (
        <OpeningSplash
          key={introRunId}
          sceneReady={sceneReady}
          introPhase={introPhase}
          onDropStart={handleDropStart}
          onFinished={handleIntroFinished}
        />
      )}

      <Navbar
        activePage={activePage}
        onNavigate={handleNavigate}
        cartCount={totalCartCount}
        onOpenCart={() => setCartOpen(true)}
        lightMode={navbarLightMode}
      />

      <main>
        {/* HOME PAGE: Persistent wrapper so 3D WebGL pauses at 0% GPU on sub-pages & resumes in 0ms! */}
        <div
          style={{ display: activePage === 'home' ? 'block' : 'none' }}
          aria-hidden={activePage !== 'home'}
        >
          <ScrollStoryStage
            stageRef={stageRef}
            scrollProgressRef={scrollProgressRef}
            isStoryEnded={pastStory}
            isActivePage={activePage === 'home'}
            introPhase={introPhase}
            introRunId={introRunId}
            onSceneReady={handleSceneReady}
            onBeanImpact={handleBeanImpact}
            onReplayIntro={handleReplayIntro}
            onJumpToStage={handleJumpToStage}
            onNavigate={handleNavigate}
            onQuickAddHeroBlend={handleQuickAddHeroBlend}
            onAutoPlayTour={handleAutoPlayTour}
            isAutoPlaying={isAutoPlaying}
          />

          <HomeShowcase
            onNavigate={handleNavigate}
            onAddToCart={handleAddToCart}
            onAddBundle={handleAddBundle}
            onOpenSampleModal={() => setSampleModalOpen(true)}
          />
        </div>

        {/* SUB-PAGES */}
        {activePage === 'kahve' && (
          <ShopSection
            onAddToCart={handleAddToCart}
            onOpenSampleModal={() => setSampleModalOpen(true)}
            isStandalonePage
          />
        )}

        {activePage === 'pastalar' && (
          <PastriesPage onAddToCart={handleAddToCart} />
        )}

        {activePage === 'egitim' && (
          <BaristaTrainingPage
            onNavigate={handleNavigate}
            onShowToast={showToast}
            onOpenSampleModal={() => setSampleModalOpen(true)}
          />
        )}

        {activePage === 'hakkimizda' && (
          <AboutPage onNavigate={handleNavigate} />
        )}

        {activePage === 'sss' && <FaqPage />}
      </main>

      <footer className="bt-footer">
        <div className="bt-container bt-footer__grid">
          <div className="bt-footer__brand">
            <BrandLogo
              variant="cream"
              size="footer"
              onClick={() => handleNavigate('home')}
            />
            <p>
              <strong>chetrefyl© — işler çetrefilleşti?</strong> Kendi kavurma
              evimizden taze Larante Coffee harmanları, 90+ barista sos/şurup ve
              36 çeşit Gastro Cake artisan donuk pasta ile eksiksiz lezzet
              tedarikçiniz.
            </p>
          </div>

          <div>
            <h5>Sayfalar</h5>
            <ul>
              <li>
                <button type="button" onClick={() => handleNavigate('home')}>
                  Ana Sayfa &amp; 3B Kahve Akışı
                </button>
              </li>
              <li>
                <button type="button" onClick={() => handleNavigate('kahve')}>
                  Kahve &amp; Barista Kataloğu
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNavigate('pastalar')}
                >
                  Artisan Pasta &amp; Cheesecake
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNavigate('egitim')}
                >
                  Barista Eğitimi &amp; Akademi
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNavigate('hakkimizda')}
                >
                  Hakkımızda &amp; Kavurma Atölyesi
                </button>
              </li>
              <li>
                <button type="button" onClick={() => handleNavigate('sss')}>
                  Sıkça Sorulan Sorular (S.S.S.)
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h5>Üretim &amp; Tedarik</h5>
            <ul>
              <li>GOLDEN Tambur Haftalık Taze Kavrum</li>
              <li>-18°C Soğuk Zincir Patisserie Sevkiyatı</li>
              <li>Bireysel &amp; HoReCa Toptan Satış</li>
              <li>
                <a
                  href={buildWhatsAppUrl('Merhaba chetrefyl© ekibi, bilgi ve sipariş için yazıyorum.')}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: '#e8c68e', fontWeight: 700, textDecoration: 'none' }}
                >
                  WhatsApp Sipariş: {BRAND_CONFIG.displayPhone}
                </a>
              </li>
              <li>{BRAND_CONFIG.email}</li>
            </ul>
          </div>
        </div>

        <div className="bt-container bt-footer__bottom">
          <span>© 2026 chetrefyl©. Tüm hakları saklıdır.</span>
          <span>Larante Coffee &amp; Gastro Cake Resmi Üretim ve Satış Platformu</span>
        </div>
      </footer>

      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cartItems}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
        onShowToast={showToast}
      />

      <SampleBoxModal
        isOpen={sampleModalOpen}
        onClose={() => setSampleModalOpen(false)}
        onShowToast={showToast}
      />

      {activePage === 'home' && introPhase === 'done' && (!pastStory || soundEnabled) && (
        <button
          type="button"
          className={`bt-asmr-pill ${soundEnabled ? 'is-on' : ''} ${
            heroLightNav ? 'is-light' : ''
          } ${pastStory ? 'is-below-stage' : ''}`}
          onClick={handleToggleSound}
          aria-pressed={soundEnabled}
          aria-label={soundEnabled ? 'Barista ASMR sesini kapat' : 'Barista ASMR sesini aç'}
        >
          {soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
          <span>{soundEnabled ? 'ASMR Ses Açık' : 'Barista ASMR'}</span>
          {soundEnabled && (
            <span className="bt-asmr-bars" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
          )}
        </button>
      )}

      {toastText && (
        <div className="bt-toast" role="status">
          <span>{toastText}</span>
        </div>
      )}
    </div>
  );
}
