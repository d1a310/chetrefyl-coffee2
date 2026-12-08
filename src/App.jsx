import React, { useEffect, useRef, useState, useCallback } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { Instagram, MessageCircle } from 'lucide-react';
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

const PAGE_TITLES = {
  home: 'chetrefyl© — işler çetrefilleşti? | Kayseri Kahve Kavurma Evi & Artisan Pasta',
  kahve: 'Kahve & Barista Kataloğu | chetrefyl©',
  pastalar: '38 Çeşit Artisan Pasta & Cheesecake | chetrefyl©',
  egitim: 'Barista Eğitimi & Akademi | chetrefyl©',
  hakkimizda: 'Hakkımızda & GOLDEN Kavurma Atölyesi | chetrefyl©',
  sss: 'Sıkça Sorulan Sorular & Kurumsal Tedarik | chetrefyl©',
};

const PAGE_DESCRIPTIONS = {
  home: "chetrefyl© — Kayseri'deki GOLDEN tamburumuzdan taze Larante Coffee harmanları, 12 ülke single origin çekirdek, barista akademisi ve 38 çeşit Gastro Cake artisan pasta.",
  kahve: 'Larante Coffee taze kavrum espresso harmanları, 12 ülke single origin çekirdekler, 54 çeşit şurup, 24 meyve püresi ve profesyonel bar sosları.',
  pastalar: 'Gastro Cake 38 çeşit -18°C soğuk zincir artisan pasta, cheesecake, cup ve brownie kataloğu. +4°C vitrinde 72 saat tazelik ve sıfır fire.',
  egitim: 'chetrefyl© Barista Akademisi: %85 makine başı uygulamalı temel barista, latte art, 3. nesil demleme ve kurumsal kafe ekip eğitimleri.',
  hakkimizda: 'Kayseri GOLDEN endüstriyel kahve kavurma atölyemiz, PLC ısı profili kalite kontrol laboratuvarımız ve Gastro Cake patisserie hikayemiz.',
  sss: 'Taze kavrum takvimi, ücretsiz öğütme, -18°C donuk pasta saklama rehberi ve kafe/otel kurumsal toptan tedarik teklif formu.',
};

const CART_STORAGE_KEY = 'chetrefyl_cart_v1';

function loadSavedCart() {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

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

  const [cartItems, setCartItems] = useState(loadSavedCart);
  const [cartOpen, setCartOpen] = useState(false);
  const [sampleModalOpen, setSampleModalOpen] = useState(false);
  const [toastText, setToastText] = useState('');

  useEffect(() => {
    activePageRef.current = activePage;
    document.title = PAGE_TITLES[activePage] || PAGE_TITLES.home;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        PAGE_DESCRIPTIONS[activePage] || PAGE_DESCRIPTIONS.home
      );
    }
  }, [activePage]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage quota / private mode restrictions gracefully
    }
  }, [cartItems]);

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

  const handleFooterLinkClick = useCallback(
    (e, targetPage) => {
      if (
        !e.metaKey &&
        !e.ctrlKey &&
        !e.shiftKey &&
        !e.altKey &&
        e.button === 0
      ) {
        e.preventDefault();
        handleNavigate(targetPage);
      }
    },
    [handleNavigate]
  );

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
    <div className={`cf-app ${isIntroLocked ? 'is-intro-active' : ''}`}>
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

        {activePage === 'sss' && <FaqPage onShowToast={showToast} />}
      </main>

      <footer className="cf-footer">
        <div className="cf-container cf-footer__grid">
          <div className="cf-footer__brand">
            <BrandLogo
              variant="cream"
              size="footer"
              href="/"
              onClick={() => handleNavigate('home')}
            />
            <p>
              <strong>chetrefyl© — işler çetrefilleşti?</strong> Kayseri&apos;deki
              kendi kavurma evimizden taze Larante Coffee harmanları, 90+ barista
              sos/şurup ve 38 çeşit Gastro Cake artisan donuk pasta ile eksiksiz
              lezzet tedarikçiniz.
            </p>
          </div>

          <div>
            <h5>Sayfalar</h5>
            <ul>
              <li>
                <a
                  href={PAGE_TO_PATH.home}
                  onClick={(e) => handleFooterLinkClick(e, 'home')}
                >
                  Ana Sayfa &amp; 3B Kahve Akışı
                </a>
              </li>
              <li>
                <a
                  href={PAGE_TO_PATH.kahve}
                  onClick={(e) => handleFooterLinkClick(e, 'kahve')}
                >
                  Kahve &amp; Barista Kataloğu
                </a>
              </li>
              <li>
                <a
                  href={PAGE_TO_PATH.pastalar}
                  onClick={(e) => handleFooterLinkClick(e, 'pastalar')}
                >
                  Artisan Pasta &amp; Cheesecake
                </a>
              </li>
              <li>
                <a
                  href={PAGE_TO_PATH.egitim}
                  onClick={(e) => handleFooterLinkClick(e, 'egitim')}
                >
                  Barista Eğitimi &amp; Akademi
                </a>
              </li>
              <li>
                <a
                  href={PAGE_TO_PATH.hakkimizda}
                  onClick={(e) => handleFooterLinkClick(e, 'hakkimizda')}
                >
                  Hakkımızda &amp; Kavurma Atölyesi
                </a>
              </li>
              <li>
                <a
                  href={PAGE_TO_PATH.sss}
                  onClick={(e) => handleFooterLinkClick(e, 'sss')}
                >
                  Sıkça Sorulan Sorular (S.S.S.)
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h5>Üretim &amp; Tedarik</h5>
            <ul>
              <li>{BRAND_CONFIG.city} • GOLDEN Tambur Haftalık Taze Kavrum</li>
              <li>-18°C Soğuk Zincir Patisserie Sevkiyatı</li>
              <li>Bireysel &amp; HoReCa Toptan Satış</li>
              <li>
                <a
                  href={buildWhatsAppUrl('Merhaba chetrefyl© ekibi, bilgi ve sipariş için yazıyorum.')}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    color: '#e8c68e',
                    fontWeight: 700,
                    textDecoration: 'none',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                  }}
                >
                  <MessageCircle size={14} />
                  <span>WhatsApp: {BRAND_CONFIG.displayPhone}</span>
                </a>
              </li>
              <li>
                <a
                  href={BRAND_CONFIG.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    color: '#f5e6d2',
                    fontWeight: 700,
                    textDecoration: 'none',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                  }}
                >
                  <Instagram size={14} />
                  <span>Instagram: {BRAND_CONFIG.instagramHandle}</span>
                </a>
              </li>
              {BRAND_CONFIG.email && (
                <li>
                  <a
                    href={`mailto:${BRAND_CONFIG.email}`}
                    style={{
                      color: 'inherit',
                      textDecoration: 'none',
                    }}
                  >
                    {BRAND_CONFIG.email}
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="cf-container cf-footer__bottom">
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

      {toastText && (
        <div className="cf-toast" role="status">
          <span>{toastText}</span>
        </div>
      )}
    </div>
  );
}
