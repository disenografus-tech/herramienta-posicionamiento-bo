import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Monitor,
  Smartphone,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Search,
  X,
  ExternalLink,
  Menu,
  Heart,
  ArrowUp,
  ArrowLeft,
  FileText,
  Sparkles,
  Eye,
  EyeOff,
  CheckCircle2,
  Globe,
  User,
  LogOut,
  RotateCw,
  Maximize2,
  Minimize2,
} from 'lucide-react';
import {
  PROVIDERS_CATALOG,
  GAMES_CATALOG,
  CASINO_SUBCATEGORIES,
  LIVE_SUBCATEGORIES,
  getLobbyGames,
} from '../data/catalog.js';
import { computeProviderStatus } from './TopProvidersModule.jsx';
import { isBannerExpired } from './SeasonBannersModule.jsx';
import { computeTop10Status } from './Top10Module.jsx';

const ROUTE_META = {
  home: { path: '/home', label: 'Inicio', vertical: null },
  slot: { path: '/slot', label: 'Casino', vertical: 'Casino' },
  slotlive: { path: '/slotlive', label: 'Casino en vivo', vertical: 'Casino en vivo' },
  crash: { path: '/crash', label: 'Crash games', vertical: 'Crash Games' },
  virtual: { path: '/virtual', label: 'Juegos virtuales', vertical: 'Virtuales' },
  scratch: { path: '/raspa-y-gana', label: 'Raspa y gana', vertical: 'Raspa y Gana' },
  sportbook: { path: '/sportbook', label: 'Deportes', vertical: 'Deportivas' },
  hipicas: { path: '/horses', label: 'Hípicas', vertical: 'Hípicas' },
};

function verticalToRoute(verticalName) {
  switch (verticalName) {
    case 'Casino':
      return 'slot';
    case 'Casino en vivo':
      return 'slotlive';
    case 'Crash Games':
      return 'crash';
    case 'Virtuales':
      return 'virtual';
    case 'Raspa y Gana':
      return 'scratch';
    case 'Deportivas':
      return 'sportbook';
    case 'Hípicas':
      return 'hipicas';
    default:
      return 'slot';
  }
}

const HERO_SLIDES = [
  'https://cdn.jsdelivr.net/gh/disenografus-tech/herramienta-posicionamiento-bo@main/public/assets/ur/hero/hero-1.jpg',
  'https://cdn.jsdelivr.net/gh/disenografus-tech/herramienta-posicionamiento-bo@main/public/assets/ur/hero/hero-2.jpg',
  'https://cdn.jsdelivr.net/gh/disenografus-tech/herramienta-posicionamiento-bo@main/public/assets/ur/hero/hero-3.jpg',
  'https://cdn.jsdelivr.net/gh/disenografus-tech/herramienta-posicionamiento-bo@main/public/assets/ur/hero/hero-4.jpg',
  'https://cdn.jsdelivr.net/gh/disenografus-tech/herramienta-posicionamiento-bo@main/public/assets/ur/hero/hero-5.jpg',
];

const CIRCULAR_CATEGORIES = [
  { id: 'home', label: 'INICIO', iconSrc: 'https://cdn.jsdelivr.net/gh/disenografus-tech/herramienta-posicionamiento-bo@main/public/assets/ur/ui/cat-home.svg' },
  { id: 'hipicas', label: 'HÍPICAS', iconSrc: 'https://cdn.jsdelivr.net/gh/disenografus-tech/herramienta-posicionamiento-bo@main/public/assets/ur/ui/cat-horse.svg' },
  { id: 'sportbook', label: 'DEPORTES', iconSrc: 'https://cdn.jsdelivr.net/gh/disenografus-tech/herramienta-posicionamiento-bo@main/public/assets/ur/ui/cat-sports.svg' },
  { id: 'slot', label: 'CASINO', iconSrc: 'https://cdn.jsdelivr.net/gh/disenografus-tech/herramienta-posicionamiento-bo@main/public/assets/ur/ui/cat-slot.svg' },
  { id: 'slotlive', label: 'CASINO EN VIVO', iconSrc: 'https://cdn.jsdelivr.net/gh/disenografus-tech/herramienta-posicionamiento-bo@main/public/assets/ur/ui/cat-slotlive.svg' },
  { id: 'crash', label: 'CRASH GAMES', iconSrc: 'https://cdn.jsdelivr.net/gh/disenografus-tech/herramienta-posicionamiento-bo@main/public/assets/ur/ui/cat-crash.svg' },
  { id: 'virtual', label: 'JUEGOS VIRTUALES', iconSrc: 'https://cdn.jsdelivr.net/gh/disenografus-tech/herramienta-posicionamiento-bo@main/public/assets/ur/ui/cat-virtual.svg' },
  { id: 'providers', label: 'PROVEEDORES', iconSrc: 'https://cdn.jsdelivr.net/gh/disenografus-tech/herramienta-posicionamiento-bo@main/public/assets/ur/ui/cat-providers.svg' },
];

const PAYMENT_LOGOS = [
  { name: 'Nequi', src: 'https://cdn.jsdelivr.net/gh/disenografus-tech/herramienta-posicionamiento-bo@main/public/assets/ur/payments/nequi.png' },
  { name: 'Bancolombia', src: 'https://cdn.jsdelivr.net/gh/disenografus-tech/herramienta-posicionamiento-bo@main/public/assets/ur/payments/bancolombia.png' },
  { name: 'Banco AV Villas', src: 'https://cdn.jsdelivr.net/gh/disenografus-tech/herramienta-posicionamiento-bo@main/public/assets/ur/payments/avvillas.png' },
  { name: 'Banco de Bogotá', src: 'https://cdn.jsdelivr.net/gh/disenografus-tech/herramienta-posicionamiento-bo@main/public/assets/ur/payments/bogota.png' },
  { name: 'Banco Popular', src: 'https://cdn.jsdelivr.net/gh/disenografus-tech/herramienta-posicionamiento-bo@main/public/assets/ur/payments/popular.png' },
  { name: 'BBVA', src: 'https://cdn.jsdelivr.net/gh/disenografus-tech/herramienta-posicionamiento-bo@main/public/assets/ur/payments/bbva.png' },
  { name: 'Daviplata', src: 'https://cdn.jsdelivr.net/gh/disenografus-tech/herramienta-posicionamiento-bo@main/public/assets/ur/payments/daviplata.png' },
  { name: 'PSE', src: 'https://cdn.jsdelivr.net/gh/disenografus-tech/herramienta-posicionamiento-bo@main/public/assets/ur/payments/pse.png' },
];

const SPORTS_MATCHES = [
  { league: 'Liga BetPlay · Colombia', home: 'Millonarios FC', away: 'Atlético Nacional', score: '1 - 1', min: "62'", odds: ['2.15', '3.10', '3.40'] },
  { league: 'Liga BetPlay · Colombia', home: 'América de Cali', away: 'Junior Barranquilla', score: '2 - 0', min: "41'", odds: ['1.42', '4.20', '7.50'] },
  { league: 'UEFA Champions League', home: 'Real Madrid', away: 'Bayern Múnich', score: '0 - 0', min: "18'", odds: ['1.95', '3.55', '3.75'] },
  { league: 'NBA · Baloncesto', home: 'LA Lakers', away: 'Boston Celtics', score: '88 - 84', min: 'Q3 04:12', odds: ['1.78', '—', '2.05'] },
];

const HIPICAS_TRACKS = [
  { track: 'Deauville', country: 'Francia', time: '19 Min', race: 'Carrera #5', live: true },
  { track: 'SAF Greyville', country: 'Sudáfrica', time: '19 Min', race: 'Carrera #8', live: true },
  { track: 'UK Newcastle', country: 'Inglaterra', time: '24 Min', race: 'Carrera #1', live: true },
  { track: 'Gulfstream Park', country: 'Estados Unidos', time: '32 Min', race: 'Carrera #6', live: false },
];

const HIPICAS_RUNNERS = [
  { num: 1, color: '#dc2626', horse: 'DIVO TWO TIMES', kg: 'LB:131' },
  { num: 2, color: '#e5e7eb', horse: 'LOVELY WARRIOR', kg: 'LB:127', darkText: true },
  { num: 3, color: '#2563eb', horse: 'PINS AND NEEDLE (GB)', kg: 'LB:127' },
  { num: 4, color: '#eab308', horse: 'MANUIA', kg: 'LB:127', darkText: true },
  { num: 5, color: '#16a34a', horse: 'PASSIONE', kg: 'LB:127' },
  { num: 6, color: '#111827', horse: 'ZAKRON (GB)', kg: 'LB:124' },
];

export default function UniversalRacePreview({
  draftState,
  savedState,
  inactiveProviderIds,
  inactiveGameIds,
  simulatedDate,
  device,
  onChangeDevice,
}) {
  const [sourceMode, setSourceMode] = useState('live');
  // Sesión iniciada por defecto para ver inmediatamente el lanzamiento real de juegos (y con toggle a Invitado vía Cerrar sesión / ACCESO)
  const [isLoggedIn, setIsLoggedIn] = useState(true);

  const [heroIdx, setHeroIdx] = useState(0);
  const [bannerIdx, setBannerIdx] = useState(0);
  const [navNotice, setNavNotice] = useState('');

  // Navegación completa simulada de universalrace.net
  const [route, setRoute] = useState('home');
  const [providerFilter, setProviderFilter] = useState('');
  const [subCategory, setSubCategory] = useState('TODOS');
  const [lobbySearch, setLobbySearch] = useState('');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [favoriteIds, setFavoriteIds] = useState(['ekeko-fest', 'wing-breaker', 'lightning-roulette']);
  const [visibleCount, setVisibleCount] = useState(16);
  const [redirectTrace, setRedirectTrace] = useState(null);

  // Dropdowns y modales del front real
  const [openMenuDropdown, setOpenMenuDropdown] = useState(false);
  const [openProvDropdown, setOpenProvDropdown] = useState(false);
  const [provDropdownSearch, setProvDropdownSearch] = useState('');
  const [showProvidersModal, setShowProvidersModal] = useState(false);
  const [provModalTab, setProvModalTab] = useState('Casino');
  const [provModalSearch, setProvModalSearch] = useState('');
  const [showHamburger, setShowHamburger] = useState(false);

  // Pantalla real full-viewport de juego abierto (.modal.screenGames)
  const [launchedGame, setLaunchedGame] = useState(null); // { game, origin }
  const [gameLoading, setGameLoading] = useState(false);
  const [gameFullscreen, setGameFullscreen] = useState(false);

  // Modal ACCESO (cuando está en modo invitado)
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginPromptReason, setLoginPromptReason] = useState('');
  const [pendingGameAfterLogin, setPendingGameAfterLogin] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [externalModal, setExternalModal] = useState(null);

  const viewportRef = useRef(null);
  const providersScrollRef = useRef(null);
  const topScrollRef = useRef(null);

  const state = sourceMode === 'live' ? draftState : savedState;

  useEffect(() => {
    const timer = setInterval(() => {
      setHeroIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 7000);
    return () => clearInterval(timer);
  }, []);

  const scrollToTop = () => {
    if (viewportRef.current) {
      viewportRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const navigateTo = (nextRoute, options = {}) => {
    const { providerId = '', subCat = 'TODOS', trace = null } = options;
    if (nextRoute === 'hipicas' && !isLoggedIn) {
      setLoginPromptReason('Inicia sesión para ingresar a Hípicas (/horses).');
      setPendingGameAfterLogin({ type: 'route', route: 'hipicas' });
      setShowLoginModal(true);
      return;
    }
    setRoute(nextRoute);
    setProviderFilter(providerId);
    setSubCategory(subCat);
    setLobbySearch('');
    setOnlyFavorites(false);
    setVisibleCount(16);
    setOpenMenuDropdown(false);
    setOpenProvDropdown(false);
    setShowProvidersModal(false);
    setShowHamburger(false);
    setRedirectTrace(trace);
    setNavNotice('');
    scrollToTop();
  };

  // Lanzamiento real de juego (.modal.screenGames — igual a universalrace.net, cubre 100% del visor sin mostrar página debajo)
  const openGame = (game, originLabel, customArtwork = null) => {
    if (!game) return;
    const artwork = customArtwork || game.thumb;
    if (!isLoggedIn) {
      setLoginPromptReason(
        `Inicia sesión para abrir «${game.name}» (${originLabel}).`
      );
      setPendingGameAfterLogin({ type: 'game', game, origin: originLabel, artwork });
      setShowLoginModal(true);
      return;
    }
    setLaunchedGame({ game, origin: originLabel, artwork });
    setGameFullscreen(false);
    setGameLoading(true);
    setTimeout(() => setGameLoading(false), 450);
  };

  const reloadLaunchedGame = () => {
    setGameLoading(true);
    setTimeout(() => setGameLoading(false), 550);
  };

  // 1. Top Providers activos y vigentes
  const activeProviders = state.topProviders
    .filter(
      (item) =>
        computeProviderStatus(item, inactiveProviderIds, simulatedDate) === 'configurado'
    )
    .map((item) => ({
      ...item,
      provider: PROVIDERS_CATALOG.find((p) => p.id === item.providerId),
    }));

  const isProvidersCarousel = activeProviders.length > 5;

  // 2. Banners de Juego de Temporada (unificados Web 1922×400 + Mobile 1080×660, intervalo global y título editable/ocultable)
  const seasonCfg = state.seasonConfig || {
    showTitle: true,
    sectionTitle: 'Juegos Nuevos',
    intervalSec: 8,
    banners: [],
  };
  const activeBanners = (seasonCfg.banners || []).filter(
    (b) => b.visible && !isBannerExpired(b, simulatedDate)
  );

  useEffect(() => {
    setBannerIdx(0);
  }, [device, activeBanners.length]);

  useEffect(() => {
    if (activeBanners.length <= 1) return undefined;
    const ms = Math.max(2, Number(seasonCfg.intervalSec) || 8) * 1000;
    const timer = setTimeout(() => {
      setBannerIdx((prev) => (prev + 1) % activeBanners.length);
    }, ms);
    return () => clearTimeout(timer);
  }, [activeBanners.length, bannerIdx, seasonCfg.intervalSec]);

  const currentBanner =
    activeBanners.length > 0 ? activeBanners[bannerIdx % activeBanners.length] : null;
  const currentBannerSrc = currentBanner
    ? device === 'mobile'
      ? currentBanner.imageMobileUrl || currentBanner.imageWebUrl
      : currentBanner.imageWebUrl
    : '';

  // 3. Top N activos
  const activeTop10 = state.top10
    .filter((item) => computeTop10Status(item, inactiveGameIds) === 'configurado')
    .map((item) => ({
      ...item,
      game: GAMES_CATALOG.find((g) => g.id === item.gameId),
    }));

  // 4. Grillas verticales en Home
  const resolveGridGames = (ids) =>
    ids
      .filter((id) => !inactiveGameIds.includes(id))
      .map((id) => GAMES_CATALOG.find((g) => g.id === id))
      .filter(Boolean);

  const casinoGames = resolveGridGames(state.casinoHome);
  const crashGames = resolveGridGames(state.crashHome);
  const liveGames = resolveGridGames(state.liveHome);

  // Redirección real desde Top Providers
  const handleTopProviderRedirect = (item) => {
    const destVertical = item.redirectTo || 'Casino';
    const destRoute = verticalToRoute(destVertical);
    const provName = item.provider?.name || item.providerId;
    navigateTo(destRoute, {
      providerId: item.providerId,
      trace: {
        source: 'Top Providers',
        detail: `${provName} → ${destVertical} (filtrado por proveedor)`,
      },
    });
  };

  // Redirección real desde Banner de Juego de Temporada
  const handleBannerClick = (b) => {
    if (!b) return;
    if (b.redirectType === 'none') {
      setNavNotice(`Banner «${b.title}» configurado sin vínculo (no redirige al hacer clic).`);
      return;
    }
    if (b.redirectType === 'category') {
      const destRoute = verticalToRoute(b.redirectCategory || 'Casino');
      navigateTo(destRoute, {
        trace: {
          source: `Banner «${b.title}»`,
          detail: `Categoría → ${b.redirectCategory || 'Casino'}`,
        },
      });
      return;
    }
    if (b.redirectType === 'provider') {
      const destVertical = b.redirectCategory || 'Casino';
      const destRoute = verticalToRoute(destVertical);
      const p = PROVIDERS_CATALOG.find((x) => x.id === b.redirectProviderId);
      navigateTo(destRoute, {
        providerId: b.redirectProviderId || '',
        trace: {
          source: `Banner «${b.title}»`,
          detail: `${destVertical} → filtrado por ${p?.name || b.redirectProviderId}`,
        },
      });
      return;
    }
    if (b.redirectType === 'game') {
      const g =
        GAMES_CATALOG.find((x) => x.id === b.redirectGameId) || GAMES_CATALOG[0];
      openGame(g, `Redirección directa · Banner «${b.title}»`);
      return;
    }
    if (b.redirectType === 'external') {
      setExternalModal({
        title: b.title,
        url: b.redirectExternalUrl || 'https://universalrace.net/promociones',
        origin: `Banner «${b.title}» · URL Externa`,
      });
    }
  };

  const toggleFavorite = (e, gameId) => {
    e.stopPropagation();
    setFavoriteIds((prev) =>
      prev.includes(gameId) ? prev.filter((id) => id !== gameId) : [...prev, gameId]
    );
  };

  const scrollProviders = (dir) => {
    if (!providersScrollRef.current) return;
    providersScrollRef.current.scrollBy({ left: dir * 240, behavior: 'smooth' });
  };

  const scrollTopGames = (dir) => {
    if (!topScrollRef.current) return;
    topScrollRef.current.scrollBy({ left: dir * 320, behavior: 'smooth' });
  };

  const isTopCentered = device === 'desktop' && activeTop10.length >= 3 && activeTop10.length <= 5;
  const isTopCarousel = activeTop10.length > 5;

  const activeRouteMeta = ROUTE_META[route] || ROUTE_META.home;
  const activeVertical = activeRouteMeta.vertical;
  const isGameLobby = ['slot', 'slotlive', 'crash', 'virtual', 'scratch'].includes(route);
  const usesSkewRowNav = route === 'sportbook' || route === 'hipicas';

  const activeProviderObj = useMemo(
    () => PROVIDERS_CATALOG.find((p) => p.id === providerFilter) || null,
    [providerFilter]
  );

  const lobbyProvidersList = useMemo(() => {
    if (!activeVertical) return [];
    const q = provDropdownSearch.trim().toLowerCase();
    return PROVIDERS_CATALOG.filter((p) => {
      if (inactiveProviderIds.includes(p.id)) return false;
      if (!p.activeVerticals.includes(activeVertical)) return false;
      if (q && !p.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [activeVertical, provDropdownSearch, inactiveProviderIds]);

  const lobbyGames = useMemo(() => {
    if (!isGameLobby || !activeVertical) return [];
    return getLobbyGames({
      vertical: activeVertical,
      providerId: providerFilter,
      subCategory,
      searchQuery: lobbySearch,
      favoriteIds,
      onlyFavorites,
      inactiveGameIds,
    });
  }, [
    isGameLobby,
    activeVertical,
    providerFilter,
    subCategory,
    lobbySearch,
    favoriteIds,
    onlyFavorites,
    inactiveGameIds,
  ]);

  const liveGroupedSections = useMemo(() => {
    if (
      route !== 'slotlive' ||
      subCategory !== 'TODOS' ||
      lobbySearch.trim() ||
      onlyFavorites ||
      providerFilter
    ) {
      return null;
    }
    const order = ['BACCARAT', 'ROULETTE', 'BLACKJACK', 'SICBO', 'GAME SHOWS'];
    return order
      .map((cat) => ({
        title: cat,
        games: lobbyGames.filter((g) => (g.subCategories || []).includes(cat)),
      }))
      .filter((sec) => sec.games.length > 0);
  }, [route, subCategory, lobbySearch, onlyFavorites, providerFilter, lobbyGames]);

  const modalProviders = useMemo(() => {
    const q = provModalSearch.trim().toLowerCase();
    return PROVIDERS_CATALOG.filter((p) => {
      if (inactiveProviderIds.includes(p.id)) return false;
      if (!p.activeVerticals.includes(provModalTab)) return false;
      if (q && !p.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [provModalTab, provModalSearch, inactiveProviderIds]);

  const filterBlueText = useMemo(() => {
    if (lobbySearch.trim()) return lobbySearch.trim();
    if (activeProviderObj) return activeProviderObj.name.toUpperCase();
    if (subCategory && subCategory !== 'TODOS') return subCategory;
    return '';
  }, [lobbySearch, activeProviderObj, subCategory]);

  const handleCompleteLogin = () => {
    setIsLoggedIn(true);
    setShowLoginModal(false);
    const pending = pendingGameAfterLogin;
    setPendingGameAfterLogin(null);
    if (pending?.type === 'game') {
      setLaunchedGame({
        game: pending.game,
        origin: pending.origin,
        artwork: pending.artwork || pending.game.thumb,
      });
      setGameLoading(true);
      setTimeout(() => setGameLoading(false), 450);
    } else if (pending?.type === 'route') {
      setRoute(pending.route);
      scrollToTop();
    }
  };

  return (
    <div className="ur-preview-shell">
      {/* Barra superior del simulador con URL en vivo */}
      <div className="ur-preview-toolbar">
        <div className="ur-url-bar">
          {route !== 'home' && (
            <button
              type="button"
              className="ur-back-home-btn"
              onClick={() => navigateTo('home')}
              title="Volver al Home"
            >
              <ArrowLeft size={13} />
              Home
            </button>
          )}
          <span className="ur-live-dot" />
          <Globe size={12} color="#c4b5fd" />
          <span className="ur-url-text">
            www.universalrace.net<strong>{activeRouteMeta.path}</strong>
            {activeProviderObj ? ` · ${activeProviderObj.name}` : ''}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
          <div className="ur-device-toggle" title="Cambiar entre jugador con sesión iniciada o visitante invitado">
            <button
              type="button"
              className={`ur-device-btn ${isLoggedIn ? 'active' : ''}`}
              onClick={() => setIsLoggedIn(true)}
            >
              Logueado
            </button>
            <button
              type="button"
              className={`ur-device-btn ${!isLoggedIn ? 'active' : ''}`}
              onClick={() => {
                setIsLoggedIn(false);
                setLaunchedGame(null);
              }}
            >
              Invitado
            </button>
          </div>

          <div className="ur-device-toggle" title="Elegir si ver cambios al instante o solo lo guardado">
            <button
              type="button"
              className={`ur-device-btn ${sourceMode === 'live' ? 'active' : ''}`}
              onClick={() => setSourceMode('live')}
            >
              En vivo
            </button>
            <button
              type="button"
              className={`ur-device-btn ${sourceMode === 'saved' ? 'active' : ''}`}
              onClick={() => setSourceMode('saved')}
            >
              Publicado
            </button>
          </div>

          <div className="ur-device-toggle">
            <button
              type="button"
              className={`ur-device-btn ${device === 'desktop' ? 'active' : ''}`}
              onClick={() => onChangeDevice('desktop')}
            >
              <Monitor size={13} />
              Desktop
            </button>
            <button
              type="button"
              className={`ur-device-btn ${device === 'mobile' ? 'active' : ''}`}
              onClick={() => onChangeDevice('mobile')}
            >
              <Smartphone size={13} />
              Mobile
            </button>
          </div>
        </div>
      </div>

      {/* Lienzo completo 1:1 de universalrace.net (oculto al abrir juego para que nunca se vea página debajo) */}
      <div
        className={`ur-viewport-scroll ${launchedGame ? 'locked' : ''}`}
        ref={viewportRef}
      >
        <div className={`ur-canvas ${device}`}>
          <div className="ur-floating-cubes" aria-hidden="true">
            <span className="ur-cube c1" />
            <span className="ur-cube c2" />
            <span className="ur-cube c3" />
            <span className="ur-cube c4" />
          </div>

          {/* HEADER REAL DE UNIVERSAL RACE (Logueado 1:1 o Invitado 1:1) */}
          <header className="ur-header">
            <div className="ur-header-left">
              <button
                type="button"
                className="ur-hamburger-btn"
                title="Abrir menú"
                onClick={() => setShowHamburger(true)}
              >
                <Menu size={18} />
              </button>

              <button
                type="button"
                className="ur-brand-btn"
                onClick={() => navigateTo('home')}
                title="Ir al Inicio de Universal Race"
              >
                <img
                  src="https://cdn.jsdelivr.net/gh/disenografus-tech/herramienta-posicionamiento-bo@main/public/assets/ur/ui/logo.png"
                  alt="Universal Race"
                  className="ur-logo-img"
                />
              </button>

              {device === 'desktop' && (
                <>
                  <button
                    type="button"
                    className="ur-promos-pill"
                    title="Promos y Términos"
                    onClick={() =>
                      setExternalModal({
                        title: 'Promociones y Términos',
                        url: 'https://sites.google.com/view/uniersalterminosycondiciones/inicio',
                        origin: 'Botón Promos (Header Universal Race)',
                      })
                    }
                  >
                    <FileText size={14} />
                  </button>

                  <button
                    type="button"
                    className="ur-shortcut-pill wing"
                    onClick={() =>
                      openGame(
                        GAMES_CATALOG.find((g) => g.id === 'wing-breaker'),
                        'Acceso directo Header · Wing Breaker'
                      )
                    }
                  >
                    <img src="https://cdn.jsdelivr.net/gh/disenografus-tech/herramienta-posicionamiento-bo@main/public/assets/ur/ui/wingbreakergif.png" alt="Wing Breaker" />
                  </button>

                  <button
                    type="button"
                    className="ur-shortcut-pill studio"
                    onClick={() =>
                      openGame(
                        GAMES_CATALOG.find((g) => g.id === 'football-studio'),
                        'Acceso directo Header · Football Studio'
                      )
                    }
                  >
                    <img src="https://cdn.jsdelivr.net/gh/disenografus-tech/herramienta-posicionamiento-bo@main/public/assets/ur/ui/footballstudio.gif" alt="Football Studio" />
                  </button>
                </>
              )}
            </div>

            {/* Lado derecho del Header: Logueado 1:1 (avatar rosa, usuario, saldo, saldo bono, Recargar pulsante, Cerrar sesión) o Invitado */}
            <div className="ur-header-right">
              {isLoggedIn ? (
                <div className="ur-logged-bar">
                  <div className="ur-user-avatar-sq" title="Perfil de usuario">
                    <User size={19} />
                  </div>

                  {device === 'desktop' && (
                    <>
                      <div className="ur-user-meta">
                        <span className="ur-user-code">URtestCO #4174335</span>
                        <button
                          type="button"
                          className="ur-user-account-btn"
                          onClick={() =>
                            setNavNotice('Menú «Mi cuenta»: Perfil, Historial de apuestas y Movimientos.')
                          }
                        >
                          Mi cuenta <ChevronDown size={12} />
                        </button>
                      </div>

                      <div className="ur-balance-cols">
                        <div className="ur-bal-col">
                          <span>Saldo</span>
                          <strong>30.00 COP</strong>
                        </div>
                        <div className="ur-bal-col">
                          <span>Saldo Bono</span>
                          <strong>0.00 COP</strong>
                        </div>
                      </div>
                    </>
                  )}

                  <button
                    type="button"
                    className="ur-deposit-btn"
                    onClick={() =>
                      setNavNotice('Simulación: ventana de Recarga (Nequi, PSE, Bancolombia, Daviplata).')
                    }
                  >
                    Recargar
                  </button>

                  <button
                    type="button"
                    className="ur-logout-btn"
                    title="Cerrar sesión (cambiar a vista visitante invitado)"
                    onClick={() => {
                      setIsLoggedIn(false);
                      setLaunchedGame(null);
                      if (route === 'hipicas') setRoute('home');
                    }}
                  >
                    <LogOut size={16} />
                    <span>Cerrar sesión</span>
                  </button>
                </div>
              ) : (
                <>
                  <button
                    type="button"
                    className="ur-auth-login-btn"
                    onClick={() => {
                      setLoginPromptReason('');
                      setPendingGameAfterLogin(null);
                      setShowLoginModal(true);
                    }}
                  >
                    ACCESO
                  </button>
                  <button
                    type="button"
                    className="ur-auth-signup-btn"
                    onClick={() => {
                      setLoginPromptReason('Registro de nuevo usuario en Universal Race.');
                      setPendingGameAfterLogin(null);
                      setShowLoginModal(true);
                    }}
                  >
                    Registro
                  </button>
                </>
              )}
            </div>
          </header>

          {/* Franja de trazabilidad de redirección simulada */}
          {redirectTrace && (
            <div className="ur-redirect-trace">
              <div className="ur-redirect-trace-left">
                <CheckCircle2 size={14} color="#4ade80" />
                <span>
                  <strong>Redirección simulada ({redirectTrace.source}):</strong>{' '}
                  {redirectTrace.detail}
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <button
                  type="button"
                  className="ur-trace-back-btn"
                  onClick={() => navigateTo('home')}
                >
                  <ArrowLeft size={12} />
                  Volver al Home
                </button>
                <button
                  type="button"
                  className="ur-trace-close-btn"
                  onClick={() => setRedirectTrace(null)}
                >
                  <X size={14} />
                </button>
              </div>
            </div>
          )}

          {/* HERO REAL + 8 CATEGORÍAS CIRCULARES (o píldoras inclinadas en /sportbook y /horses) */}
          {usesSkewRowNav ? (
            <div className="ur-skew-cat-strip">
              {CIRCULAR_CATEGORIES.map((cat) => {
                const isActive = route === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    className={`ur-cat-skew-pill ${isActive ? 'active' : ''}`}
                    onClick={() => {
                      if (cat.id === 'providers') {
                        setShowProvidersModal(true);
                      } else {
                        navigateTo(cat.id);
                      }
                    }}
                  >
                    <span className="ur-cat-skew-inner">
                      <img src={cat.iconSrc} alt={cat.label} className="ur-cat-capsule-ico" />
                      <span>{cat.label}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <section className="ur-hero-stage">
              <div className="ur-hero-banner-wrap">
                <img
                  src={HERO_SLIDES[heroIdx]}
                  alt="Universal Race Banner"
                  className="ur-hero-real-img"
                />
                <div className="ur-hero-bottom-fade" />
                <button
                  type="button"
                  className="ur-hero-arrow left"
                  onClick={() =>
                    setHeroIdx((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
                  }
                  aria-label="Banner anterior"
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  type="button"
                  className="ur-hero-arrow right"
                  onClick={() => setHeroIdx((prev) => (prev + 1) % HERO_SLIDES.length)}
                  aria-label="Banner siguiente"
                >
                  <ChevronRight size={18} />
                </button>
              </div>

              <div className="ur-cat-bar">
                {CIRCULAR_CATEGORIES.map((cat) => {
                  const isActive = route === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      className={`ur-cat-circle ${isActive ? 'active' : ''}`}
                      onClick={() => {
                        if (cat.id === 'providers') {
                          setProvModalTab(
                            activeVertical &&
                              [
                                'Casino',
                                'Casino en vivo',
                                'Crash Games',
                                'Hípicas',
                                'Virtuales',
                              ].includes(activeVertical)
                              ? activeVertical
                              : 'Casino'
                          );
                          setShowProvidersModal(true);
                        } else {
                          navigateTo(cat.id);
                        }
                      }}
                    >
                      <img src={cat.iconSrc} alt={cat.label} className="ur-cat-svg-ico" />
                      <span>{cat.label}</span>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {/* ==================== RUTA 1: HOME (CONTROLADO EN VIVO POR EL BACK OFFICE) ==================== */}
          {route === 'home' && (
            <main className="ur-home-main">
              {(
                state.sectionOrder || [
                  'top-providers',
                  'season',
                  'top10',
                  'casino',
                  'crash',
                  'live',
                ]
              ).map((secId) => {
                if (secId === 'top-providers' && activeProviders.length > 0) {
                  return (
                    <section key="top-providers" className="ur-section-band">
                      <div className="ur-section-inner">
                        <div className="ur-providers-wrap">
                          {isProvidersCarousel && (
                            <button
                              type="button"
                              className="ur-carousel-arrow left"
                              onClick={() => scrollProviders(-1)}
                              aria-label="Anterior proveedor"
                            >
                              <ChevronLeft size={18} />
                            </button>
                          )}

                          <div
                            ref={providersScrollRef}
                            className={`ur-providers-row ${
                              isProvidersCarousel ? 'carousel-mode' : ''
                            }`}
                          >
                            {activeProviders.map((item) => (
                              <div
                                key={item.providerId}
                                className="ur-provider-card"
                                onClick={() => handleTopProviderRedirect(item)}
                              >
                                <img
                                  src={item.coverUrl || item.provider?.defaultCover}
                                  alt={item.provider?.name}
                                  className="ur-provider-art"
                                />
                                <div className="ur-provider-cta-wrap">
                                  <button
                                    type="button"
                                    className="ur-provider-playnow"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleTopProviderRedirect(item);
                                    }}
                                  >
                                    JUEGA AHORA
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>

                          {isProvidersCarousel && (
                            <button
                              type="button"
                              className="ur-carousel-arrow right"
                              onClick={() => scrollProviders(1)}
                              aria-label="Siguiente proveedor"
                            >
                              <ChevronRight size={18} />
                            </button>
                          )}
                        </div>
                      </div>
                    </section>
                  );
                }

                if (secId === 'season' && currentBanner) {
                  const hasHeading =
                    seasonCfg.showTitle && Boolean((seasonCfg.sectionTitle || '').trim());
                  return (
                    <section key="season" className="ur-section-band">
                      <div className="ur-section-inner">
                        {hasHeading && (
                          <div className="ur-section-head">
                            <h3 className="ur-section-title">{seasonCfg.sectionTitle}</h3>
                          </div>
                        )}

                        <div
                          className="ur-season-banner-box"
                          onClick={() => handleBannerClick(currentBanner)}
                        >
                          <img
                            src={currentBannerSrc}
                            alt={currentBanner.title}
                            className="ur-season-banner-img"
                          />

                          {activeBanners.length > 1 && (
                            <>
                              <button
                                type="button"
                                className="ur-carousel-arrow left"
                                style={{ left: 10 }}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setBannerIdx(
                                    (prev) =>
                                      (prev - 1 + activeBanners.length) % activeBanners.length
                                  );
                                }}
                              >
                                <ChevronLeft size={18} />
                              </button>
                              <button
                                type="button"
                                className="ur-carousel-arrow right"
                                style={{ right: 10 }}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setBannerIdx((prev) => (prev + 1) % activeBanners.length);
                                }}
                              >
                                <ChevronRight size={18} />
                              </button>
                              <div className="ur-banner-dots">
                                {activeBanners.map((b, i) => (
                                  <button
                                    key={b.id}
                                    type="button"
                                    className={`ur-banner-dot ${
                                      i === bannerIdx % activeBanners.length ? 'active' : ''
                                    }`}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setBannerIdx(i);
                                    }}
                                  />
                                ))}
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                    </section>
                  );
                }

                if (secId === 'top10' && activeTop10.length >= 3) {
                  return (
                    <section key="top10" className="ur-section-band">
                      <div className="ur-section-inner">
                        <div className="ur-section-head">
                          <h3 className="ur-section-title">Top {activeTop10.length}</h3>
                        </div>

                        <div className="ur-providers-wrap">
                          {isTopCarousel && (
                            <button
                              type="button"
                              className="ur-carousel-arrow left"
                              onClick={() => scrollTopGames(-1)}
                              aria-label="Anterior juego Top"
                            >
                              <ChevronLeft size={18} />
                            </button>
                          )}

                          <div
                            ref={topScrollRef}
                            className={`ur-top10-row ${isTopCentered ? 'centered-mode' : ''}`}
                          >
                            {activeTop10.map((item, idx) => {
                              const rank = idx + 1;
                              const isTwoDigits = rank >= 10;
                              const hasRealSvg = rank <= 10;
                              return (
                                <div
                                  key={item.gameId}
                                  className={`ur-top10-item ${isTwoDigits ? 'two-digits' : ''}`}
                                >
                                  {hasRealSvg ? (
                                    <img
                                      src={`https://cdn.jsdelivr.net/gh/disenografus-tech/herramienta-posicionamiento-bo@main/public/assets/ur/top10/num${rank}.svg`}
                                      alt={`#${rank}`}
                                      className="ur-top10-num-svg"
                                    />
                                  ) : (
                                    <span className="ur-top10-num">{rank}</span>
                                  )}
                                  <div
                                    className="ur-top10-card"
                                    onClick={() =>
                                      openGame(
                                        item.game,
                                        `Top ${activeTop10.length} · Posición #${rank}`,
                                        item.coverUrl || item.game?.defaultPortrait
                                      )
                                    }
                                  >
                                    <img
                                      src={item.coverUrl || item.game?.defaultPortrait}
                                      alt={item.game?.name}
                                      className="ur-top10-art"
                                    />
                                    <div className="ur-top10-overlay">
                                      <button
                                        type="button"
                                        className="ur-top10-play"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          openGame(
                                            item.game,
                                            `Top ${activeTop10.length} · Posición #${rank}`,
                                            item.coverUrl || item.game?.defaultPortrait
                                          );
                                        }}
                                      >
                                        JUEGA AHORA
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>

                          {isTopCarousel && (
                            <button
                              type="button"
                              className="ur-carousel-arrow right"
                              onClick={() => scrollTopGames(1)}
                              aria-label="Siguiente juego Top"
                            >
                              <ChevronRight size={18} />
                            </button>
                          )}
                        </div>
                      </div>
                    </section>
                  );
                }

                if (secId === 'casino' && casinoGames.length > 0) {
                  return (
                    <HomeVerticalGridSection
                      key="casino"
                      title="Casino"
                      games={casinoGames}
                      device={device}
                      parallaxClass="ur-parallax-casino"
                      onSelectGame={(g) => openGame(g, 'Home · Grilla Casino')}
                    />
                  );
                }

                if (secId === 'crash' && crashGames.length > 0) {
                  return (
                    <HomeVerticalGridSection
                      key="crash"
                      title="Crash games"
                      games={crashGames}
                      device={device}
                      onSelectGame={(g) => openGame(g, 'Home · Grilla Crash Games')}
                    />
                  );
                }

                if (secId === 'live' && liveGames.length > 0) {
                  return (
                    <HomeVerticalGridSection
                      key="live"
                      title="Casino en vivo"
                      games={liveGames}
                      device={device}
                      parallaxClass="ur-parallax-live"
                      onSelectGame={(g) => openGame(g, 'Home · Grilla Casino en vivo')}
                    />
                  );
                }

                return null;
              })}
            </main>
          )}

          {/* ==================== RUTA 2: LOBBIES DE JUEGOS ==================== */}
          {isGameLobby && (
            <main className="ur-sections ur-lobby-main">
              {route === 'slotlive' && (
                <div className="ur-live-subtabs">
                  {LIVE_SUBCATEGORIES.map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      className={`ur-live-subtab ${subCategory === tab.id ? 'active' : ''}`}
                      onClick={() => setSubCategory(tab.id)}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              )}

              <div className={`ur-lobby-filter-bar ${route === 'slot' ? 'cols-4' : 'cols-3'}`}>
                <div className="ur-lobby-search">
                  <Search size={15} color="#a452ff" />
                  <input
                    type="text"
                    placeholder="Buscar"
                    value={lobbySearch}
                    onChange={(e) => setLobbySearch(e.target.value)}
                  />
                  {lobbySearch && (
                    <button
                      type="button"
                      className="ur-lobby-clear"
                      onClick={() => setLobbySearch('')}
                    >
                      <X size={13} />
                    </button>
                  )}
                </div>

                {route === 'slot' && (
                  <div className="ur-lobby-dd-wrap">
                    <button
                      type="button"
                      className="ur-lobby-dd-trigger purple"
                      onClick={() => {
                        setOpenMenuDropdown((v) => !v);
                        setOpenProvDropdown(false);
                      }}
                    >
                      <span>
                        {subCategory === 'TODOS'
                          ? 'Menú de juegos (11)'
                          : `Menú: ${subCategory}`}
                      </span>
                      <ChevronDown size={14} />
                    </button>

                    {openMenuDropdown && (
                      <div className="ur-lobby-dd-menu">
                        {CASINO_SUBCATEGORIES.map((cat) => (
                          <button
                            key={cat.id}
                            type="button"
                            className={`ur-lobby-dd-opt ${
                              subCategory === cat.id ? 'active' : ''
                            }`}
                            onClick={() => {
                              setSubCategory(cat.id);
                              setOpenMenuDropdown(false);
                            }}
                          >
                            {cat.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                <div className="ur-lobby-dd-wrap">
                  <button
                    type="button"
                    className="ur-lobby-dd-trigger"
                    onClick={() => {
                      setOpenProvDropdown((v) => !v);
                      setOpenMenuDropdown(false);
                    }}
                  >
                    <span>
                      {activeProviderObj ? activeProviderObj.name : 'Seleccionar proveedor'}
                    </span>
                    <ChevronDown size={14} />
                  </button>

                  {openProvDropdown && (
                    <div className="ur-lobby-dd-menu">
                      <div className="ur-lobby-dd-search">
                        <Search size={12} color="#a452ff" />
                        <input
                          type="text"
                          placeholder="Buscar proveedor"
                          value={provDropdownSearch}
                          onChange={(e) => setProvDropdownSearch(e.target.value)}
                        />
                      </div>
                      <button
                        type="button"
                        className={`ur-lobby-dd-opt ${!providerFilter ? 'active' : ''}`}
                        onClick={() => {
                          setProviderFilter('');
                          setOpenProvDropdown(false);
                        }}
                      >
                        Todos los proveedores
                      </button>
                      {lobbyProvidersList.map((prov) => (
                        <button
                          key={prov.id}
                          type="button"
                          className={`ur-lobby-dd-opt ${
                            providerFilter === prov.id ? 'active' : ''
                          }`}
                          onClick={() => {
                            setProviderFilter(prov.id);
                            setOpenProvDropdown(false);
                          }}
                        >
                          {prov.name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  className={`ur-lobby-fav-toggle ${onlyFavorites ? 'active' : ''}`}
                  onClick={() => setOnlyFavorites((v) => !v)}
                >
                  <span>Mostrar sólo favoritos</span>
                  <Heart
                    size={16}
                    color={onlyFavorites ? '#C41E7F' : '#a452ff'}
                    fill={onlyFavorites ? '#C41E7F' : 'none'}
                  />
                </button>
              </div>

              <div className="ur-lobby-heading-row">
                <h2 className="ur-lobby-heading">
                  <img src="https://cdn.jsdelivr.net/gh/disenografus-tech/herramienta-posicionamiento-bo@main/public/assets/ur/ui/fuego.svg" alt="" className="ur-flame-ico" />
                  <span>
                    Juegos{' '}
                    {filterBlueText && (
                      <span className="ur-filter-blue">{filterBlueText}</span>
                    )}
                  </span>
                </h2>

                {(providerFilter || subCategory !== 'TODOS' || lobbySearch || onlyFavorites) && (
                  <button
                    type="button"
                    className="ur-clear-filters-btn"
                    onClick={() => {
                      setProviderFilter('');
                      setSubCategory('TODOS');
                      setLobbySearch('');
                      setOnlyFavorites(false);
                      setRedirectTrace(null);
                    }}
                  >
                    <X size={13} />
                    Limpiar filtros
                  </button>
                )}
              </div>

              {liveGroupedSections ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
                  {liveGroupedSections.map((sec) => (
                    <div key={sec.title}>
                      <h3 className="ur-live-group-title">
                        <img src="https://cdn.jsdelivr.net/gh/disenografus-tech/herramienta-posicionamiento-bo@main/public/assets/ur/ui/fuego.svg" alt="" className="ur-flame-ico sm" />
                        <span>{sec.title}</span>
                      </h3>
                      <div className="ur-lobby-grid">
                        {sec.games.map((game) => (
                          <LobbyGameCard
                            key={game.id}
                            game={game}
                            isFav={favoriteIds.includes(game.id)}
                            onToggleFav={toggleFavorite}
                            onPlay={() =>
                              openGame(game, `Lobby Casino en vivo · ${sec.title}`)
                            }
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : lobbyGames.length === 0 ? (
                <div className="ur-lobby-empty">
                  <Sparkles size={26} color="#c084fc" />
                  <h4>No se encontraron juegos con este filtro</h4>
                  <p>Prueba quitando el filtro de proveedor, subcategoría o favoritos.</p>
                </div>
              ) : (
                <>
                  <div className="ur-lobby-grid">
                    {lobbyGames.slice(0, visibleCount).map((game) => (
                      <LobbyGameCard
                        key={game.id}
                        game={game}
                        isFav={favoriteIds.includes(game.id)}
                        onToggleFav={toggleFavorite}
                        onPlay={() =>
                          openGame(
                            game,
                            `Lobby ${activeRouteMeta.label}${
                              activeProviderObj ? ` · ${activeProviderObj.name}` : ''
                            }`
                          )
                        }
                      />
                    ))}
                  </div>

                  {lobbyGames.length > visibleCount && (
                    <div style={{ display: 'flex', justifyContent: 'center', marginTop: 10 }}>
                      <button
                        type="button"
                        className="ur-ver-mas-btn"
                        onClick={() => setVisibleCount((n) => n + 16)}
                      >
                        Ver más
                      </button>
                    </div>
                  )}
                </>
              )}
            </main>
          )}

          {/* ==================== RUTA 3: DEPORTES (/sportbook) ==================== */}
          {route === 'sportbook' && (
            <main className="ur-sections">
              <div className="ur-sportbook-shell">
                <div className="ur-sportbook-head">
                  <div>
                    <span className="ur-apk-badge">EN VIVO · SPORTBOOK</span>
                    <h3>Deportes — Apuestas en directo</h3>
                  </div>
                  <span className="ur-section-meta">Cuotas decimales · Colombia (COP)</span>
                </div>
                <div className="ur-sport-list">
                  {SPORTS_MATCHES.map((m, idx) => (
                    <div key={idx} className="ur-sport-row">
                      <div>
                        <div className="ur-sport-league">
                          {m.league} · <span style={{ color: '#4ade80' }}>{m.min}</span>
                        </div>
                        <div className="ur-sport-teams">
                          {m.home} <strong>{m.score}</strong> {m.away}
                        </div>
                      </div>
                      <div className="ur-sport-odds">
                        {m.odds.map((odd, oi) => (
                          <button
                            key={oi}
                            type="button"
                            className="ur-odd-btn"
                            onClick={() =>
                              setNavNotice(
                                `Cuota seleccionada: ${m.home} vs ${m.away} (${odd})`
                              )
                            }
                          >
                            <span>{oi === 0 ? '1' : oi === 1 ? 'X' : '2'}</span>
                            <strong>{odd}</strong>
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </main>
          )}

          {/* ==================== RUTA 4: HÍPICAS (/horses — 3 columnas 1:1) ==================== */}
          {route === 'hipicas' && (
            <main className="ur-horses-layout">
              <aside className="ur-horses-left">
                <div className="ur-horses-live-head">
                  <span>Eventos en vivo</span>
                  <span className="ur-horses-badge">4</span>
                </div>
                {HIPICAS_TRACKS.map((t, i) => (
                  <div key={i} className={`ur-horses-track ${i === 0 ? 'active' : ''}`}>
                    <div>
                      <strong>{t.track}</strong>
                      <div className="ur-horses-sub">
                        {t.country} · {t.time}
                      </div>
                    </div>
                    <span className="ur-horses-race-tag">{t.race}</span>
                  </div>
                ))}
              </aside>

              <section className="ur-horses-center">
                <div className="ur-horses-toolbar">
                  <span>Reglamento</span>
                  <span>Programas</span>
                  <span>Resultados</span>
                  <span>Retirados</span>
                  <span className="ur-horses-bal">Saldo: 30.00 COP</span>
                </div>
                <div className="ur-horses-race-head">
                  <strong>Deauville · Carrera #5</strong>
                  <span>W/P/S · Exacta · Trifectas · Superfecta</span>
                </div>
                <div className="ur-horses-table">
                  <div className="ur-horses-tr head">
                    <span>#</span>
                    <span>Horse</span>
                    <span>KG</span>
                    <span>Win</span>
                    <span>Show</span>
                  </div>
                  {HIPICAS_RUNNERS.map((r) => (
                    <div key={r.num} className="ur-horses-tr">
                      <span
                        className="ur-saddle-num"
                        style={{
                          background: r.color,
                          color: r.darkText ? '#111827' : '#ffffff',
                        }}
                      >
                        {r.num}
                      </span>
                      <strong>{r.horse}</strong>
                      <span>{r.kg}</span>
                      <button
                        type="button"
                        className="ur-horses-bet-btn"
                        onClick={() =>
                          setNavNotice(`Selección simulada: #${r.num} ${r.horse} (Win)`)
                        }
                      >
                        Win
                      </button>
                      <button
                        type="button"
                        className="ur-horses-bet-btn"
                        onClick={() =>
                          setNavNotice(`Selección simulada: #${r.num} ${r.horse} (Show)`)
                        }
                      >
                        Show
                      </button>
                    </div>
                  ))}
                </div>
              </section>

              <aside className="ur-horses-right">
                <div className="ur-horses-slip-head">TALÓN DE APUESTAS</div>
                <div className="ur-horses-slip-body">
                  Selecciona un ejemplar para simular tu ticket de carrera.
                </div>
                <div className="ur-horses-slip-foot">
                  <span>Total: 0 · Jugadas: 0</span>
                </div>
              </aside>
            </main>
          )}

          {/* ==================== FOOTER REAL DE UNIVERSAL RACE (#04022e) ==================== */}
          <footer className="ur-footer">
            <div className="ur-footer-payments-title">Métodos de recarga</div>
            <div className="ur-footer-payments">
              {PAYMENT_LOGOS.map((pm) => (
                <div key={pm.name} className="ur-payment-pill-img">
                  <img src={pm.src} alt={pm.name} />
                </div>
              ))}
            </div>

            <div className="ur-footer-country">
              <img src="https://cdn.jsdelivr.net/gh/disenografus-tech/herramienta-posicionamiento-bo@main/public/assets/ur/ui/col.png" alt="Colombia" className="ur-flag-img" />
              <span>Colombia</span>
            </div>

            <div className="ur-footer-cols">
              <div>
                <h4>Casino</h4>
                <button type="button" onClick={() => navigateTo('slot')}>
                  Casino
                </button>
                <button type="button" onClick={() => navigateTo('slotlive')}>
                  Casino en vivo
                </button>
                <button type="button" onClick={() => navigateTo('crash')}>
                  Crash games
                </button>
              </div>
              <div>
                <h4>Deportes</h4>
                <button type="button" onClick={() => navigateTo('sportbook')}>
                  Deportes
                </button>
                <button type="button" onClick={() => navigateTo('hipicas')}>
                  Hípicas
                </button>
                <button type="button" onClick={() => navigateTo('virtual')}>
                  Juegos virtuales
                </button>
              </div>
              <div>
                <h4>Seguridad y privacidad</h4>
                <button
                  type="button"
                  onClick={() =>
                    setExternalModal({
                      title: 'Términos y condiciones',
                      url: 'https://assets-87s0-urace.universalsoft.net/Universalrace/co/pdf/terminos.pdf',
                      origin: 'Footer · Seguridad y privacidad',
                    })
                  }
                >
                  Términos y condiciones
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setExternalModal({
                      title: 'Políticas de privacidad',
                      url: 'https://assets-87s0-urace.universalsoft.net/Universalrace/co/pdf/privacidad.pdf',
                      origin: 'Footer · Seguridad y privacidad',
                    })
                  }
                >
                  Políticas de privacidad
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setExternalModal({
                      title: 'Juego responsable',
                      url: 'https://assets-87s0-urace.universalsoft.net/Universalrace/co/pdf/juego-responsable.pdf',
                      origin: 'Footer · Seguridad y privacidad',
                    })
                  }
                >
                  Juego responsable
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setExternalModal({
                      title: 'Depósitos y Retiros',
                      url: 'https://assets-87s0-urace.universalsoft.net/Universalrace/co/pdf/depositos-retiros.pdf',
                      origin: 'Footer · Seguridad y privacidad',
                    })
                  }
                >
                  Depósitos y Retiros
                </button>
              </div>
            </div>

            <div className="ur-footer-bottom">
              <div>
                <img
                  src="https://cdn.jsdelivr.net/gh/disenografus-tech/herramienta-posicionamiento-bo@main/public/assets/ur/ui/more18.png"
                  alt="18+ Juego seguro"
                  className="ur-more18-img"
                />
                <p>
                  Universalrace está sujeto a los términos y condiciones de este sitio web. Todos los derechos reservados.
                </p>
                <strong>© 2024 - 2026 Universalrace</strong>
              </div>
              <div className="ur-footer-legal">
                universalrace.net es operado por Games &amp; More B.V., registrado bajo el número 149948 en Hanchi Snoa 19, Edificio Trias, Curazao. Este sitio web tiene licencia y está regulado por GCB (Junta de Control de Juegos de Curazao) bajo la licencia No. OGL/2023/121/0086.
              </div>
              <div className="ur-footer-contact">
                <span>Síguenos en:</span>
                <div className="ur-social-row">
                  <span className="ur-social-dot">f</span>
                  <span className="ur-social-dot">ig</span>
                  <span className="ur-social-dot">tg</span>
                </div>
                <span>Contáctanos:</span>
                <strong>atchipicas@gmail.com</strong>
              </div>
            </div>
          </footer>

          <button
            type="button"
            className="ur-scroll-top-btn"
            onClick={scrollToTop}
            title="Subir al inicio"
          >
            <ArrowUp size={16} />
          </button>

          {navNotice && (
            <div className="ur-nav-feedback">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                <ExternalLink size={14} />
                {navNotice}
              </span>
              <button
                type="button"
                style={{ border: 'none', background: 'transparent', color: '#fff' }}
                onClick={() => setNavNotice('')}
              >
                <X size={15} />
              </button>
            </div>
          )}

          {/* ==================== DRAWER HAMBURGUESA REAL ==================== */}
          {showHamburger && (
            <div className="ur-overlay" onClick={() => setShowHamburger(false)}>
              <nav className="ur-drawer" onClick={(e) => e.stopPropagation()}>
                <div className="ur-drawer-head">
                  <img
                    src="https://cdn.jsdelivr.net/gh/disenografus-tech/herramienta-posicionamiento-bo@main/public/assets/ur/ui/logo.png"
                    alt="Universal Race"
                    style={{ height: 32, width: 'auto' }}
                  />
                  <button
                    type="button"
                    className="ur-modal-x"
                    onClick={() => setShowHamburger(false)}
                  >
                    <X size={16} />
                  </button>
                </div>

                <div className="ur-drawer-shortcuts">
                  <button
                    type="button"
                    className="ur-shortcut-pill wing"
                    onClick={() => {
                      setShowHamburger(false);
                      openGame(
                        GAMES_CATALOG.find((g) => g.id === 'wing-breaker'),
                        'Menú hamburguesa · Wing Breaker'
                      );
                    }}
                  >
                    <span>Wing Breaker</span>
                    <img src="https://cdn.jsdelivr.net/gh/disenografus-tech/herramienta-posicionamiento-bo@main/public/assets/ur/ui/wingbreakergif.png" alt="Wing Breaker" />
                  </button>
                  <button
                    type="button"
                    className="ur-shortcut-pill studio"
                    onClick={() => {
                      setShowHamburger(false);
                      openGame(
                        GAMES_CATALOG.find((g) => g.id === 'football-studio'),
                        'Menú hamburguesa · Football Studio'
                      );
                    }}
                  >
                    <span>Football Studio</span>
                    <img src="https://cdn.jsdelivr.net/gh/disenografus-tech/herramienta-posicionamiento-bo@main/public/assets/ur/ui/footballstudio.gif" alt="Football Studio" />
                  </button>
                </div>

                <div className="ur-drawer-links">
                  {[
                    { id: 'home', label: 'Inicio' },
                    { id: 'hipicas', label: 'Hípicas' },
                    { id: 'sportbook', label: 'Deportes' },
                    { id: 'slot', label: 'Casino' },
                    { id: 'slotlive', label: 'Casino en vivo' },
                    { id: 'crash', label: 'Crash games' },
                    { id: 'virtual', label: 'Juegos virtuales' },
                    { id: 'scratch', label: 'Raspa y gana', badge: 'Nuevo' },
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className={`ur-drawer-link ${route === item.id ? 'active' : ''}`}
                      onClick={() => navigateTo(item.id)}
                    >
                      <span>{item.label}</span>
                      {item.badge && <span className="ur-new-pill">{item.badge}</span>}
                    </button>
                  ))}
                  <button
                    type="button"
                    className="ur-drawer-link"
                    onClick={() => {
                      setShowHamburger(false);
                      setShowProvidersModal(true);
                    }}
                  >
                    <span>Proveedores</span>
                  </button>
                </div>
              </nav>
            </div>
          )}

          {/* ==================== MODAL PROVEEDORES REAL ==================== */}
          {showProvidersModal && (
            <div className="ur-overlay" onClick={() => setShowProvidersModal(false)}>
              <div className="ur-providers-modal" onClick={(e) => e.stopPropagation()}>
                <div className="ur-pm-head">
                  <h3>PROVEEDORES</h3>
                  <button
                    type="button"
                    className="ur-modal-x pink"
                    onClick={() => setShowProvidersModal(false)}
                  >
                    <X size={16} />
                  </button>
                </div>

                <div className="ur-pm-tabs">
                  {['Casino', 'Casino en vivo', 'Crash Games', 'Hípicas', 'Virtuales'].map(
                    (tab) => (
                      <button
                        key={tab}
                        type="button"
                        className={`ur-pm-tab ${provModalTab === tab ? 'active' : ''}`}
                        onClick={() => setProvModalTab(tab)}
                      >
                        {tab === 'Virtuales'
                          ? 'Juegos virtuales'
                          : tab === 'Crash Games'
                          ? 'Crash games'
                          : tab}
                      </button>
                    )
                  )}
                </div>

                <div className="ur-pm-search">
                  <Search size={14} color="#a452ff" />
                  <input
                    type="text"
                    placeholder="Buscar proveedor"
                    value={provModalSearch}
                    onChange={(e) => setProvModalSearch(e.target.value)}
                  />
                </div>

                <div className="ur-pm-grid">
                  {modalProviders.map((prov) => (
                    <button
                      key={prov.id}
                      type="button"
                      className="ur-pm-tile"
                      title={`Ver juegos de ${prov.name} en ${provModalTab}`}
                      onClick={() => {
                        const destRoute = verticalToRoute(provModalTab);
                        navigateTo(destRoute, {
                          providerId: prov.id,
                          trace: {
                            source: 'Modal PROVEEDORES',
                            detail: `${prov.name} → ${provModalTab}`,
                          },
                        });
                      }}
                    >
                      <img src={prov.logo} alt={prov.name} />
                      <span>{prov.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ==================== MODAL ACCESO (INVITADO REAL) ==================== */}
          {showLoginModal && (
            <div className="ur-overlay" onClick={() => setShowLoginModal(false)}>
              <div className="ur-login-modal" onClick={(e) => e.stopPropagation()}>
                <button
                  type="button"
                  className="ur-modal-x pink ur-login-x"
                  onClick={() => setShowLoginModal(false)}
                >
                  <X size={16} />
                </button>
                <UniversalRaceLoginBody
                  reason={loginPromptReason}
                  showPassword={showPassword}
                  onTogglePassword={() => setShowPassword((v) => !v)}
                  onDemoLogin={handleCompleteLogin}
                />
              </div>
            </div>
          )}

          {/* ==================== MODAL URL EXTERNA SIMULADA ==================== */}
          {externalModal && (
            <div className="ur-overlay" onClick={() => setExternalModal(null)}>
              <div className="ur-external-modal" onClick={(e) => e.stopPropagation()}>
                <div className="ur-pm-head">
                  <h3>Redirección a URL Externa</h3>
                  <button
                    type="button"
                    className="ur-modal-x pink"
                    onClick={() => setExternalModal(null)}
                  >
                    <X size={16} />
                  </button>
                </div>
                <p className="ur-ext-origin">{externalModal.origin}</p>
                <div className="ur-ext-url-box">
                  <ExternalLink size={14} color="#f5c20a" />
                  <span>{externalModal.url}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 14 }}>
                  <button
                    type="button"
                    className="ur-clear-filters-btn"
                    onClick={() => setExternalModal(null)}
                  >
                    Cerrar
                  </button>
                  <a
                    href={externalModal.url}
                    target="_blank"
                    rel="noreferrer"
                    className="ur-provider-playnow inline"
                    style={{ textDecoration: 'none' }}
                  >
                    Abrir en pestaña nueva
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ==================== PANTALLA REAL DE JUEGO ABIERTO (.modal.screenGames — CUBRE 100% DEL VISOR) ==================== */}
      {launchedGame && (
        <div
          className={`ur-screen-games ${gameFullscreen ? 'fullscreen' : ''} ${
            device === 'mobile' && !gameFullscreen ? 'mobile-stage' : ''
          }`}
        >
          <div className="ur-sg-frame-shell">
            <div className="ur-sg-header">
              <button
                type="button"
                className="ur-sg-back-btn"
                title="Volver a Universal Race"
                onClick={() => {
                  setLaunchedGame(null);
                  setGameFullscreen(false);
                }}
              >
                <ChevronLeft size={20} />
              </button>

              <div className="ur-sg-logo-wrap">
                <img src="https://cdn.jsdelivr.net/gh/disenografus-tech/herramienta-posicionamiento-bo@main/public/assets/ur/ui/logo.png" alt="Universal Race" />
              </div>

              <div className="ur-sg-right-btns">
                <button
                  type="button"
                  className="ur-sg-icon-btn"
                  title="Recargar juego"
                  onClick={reloadLaunchedGame}
                >
                  <RotateCw size={17} />
                </button>
                <button
                  type="button"
                  className="ur-sg-icon-btn"
                  title={gameFullscreen ? 'Salir de pantalla completa' : 'Pantalla completa'}
                  onClick={() => setGameFullscreen((v) => !v)}
                >
                  {gameFullscreen ? <Minimize2 size={17} /> : <Maximize2 size={17} />}
                </button>
              </div>
            </div>

            <div className="ur-sg-body">
              {gameLoading ? (
                <div className="ur-sg-loader-wrap">
                  <div className="ur-sg-spinner" />
                  <span>Cargando {launchedGame.game.name}...</span>
                </div>
              ) : (
                <div className="ur-sg-canvas">
                  <img
                    src={launchedGame.artwork || launchedGame.game.thumb}
                    alt={launchedGame.game.name}
                    className="ur-sg-bg-blur"
                  />
                  <div className="ur-sg-game-frame">
                    <div className="ur-sg-origin-pill">
                      <CheckCircle2 size={13} color="#4ade80" />
                      <span>{launchedGame.origin}</span>
                    </div>

                    <div className="ur-sg-art-box">
                      <img
                        src={launchedGame.artwork || launchedGame.game.thumb}
                        alt={launchedGame.game.name}
                      />
                    </div>

                    <div className="ur-sg-meta">
                      <h2>{launchedGame.game.name}</h2>
                      <p>
                        {launchedGame.game.provider} · {launchedGame.game.vertical}
                      </p>
                    </div>

                    <div className="ur-sg-sim-hud">
                      <div className="ur-sg-hud-stat">
                        <span>SALDO</span>
                        <strong>30.00 COP</strong>
                      </div>
                      <button
                        type="button"
                        className="ur-sg-play-demo-btn"
                        onClick={reloadLaunchedGame}
                      >
                        JUEGO EN EJECUCIÓN
                      </button>
                      <div className="ur-sg-hud-stat">
                        <span>APUESTA</span>
                        <strong>1.00 COP</strong>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function UniversalRaceLoginBody({ reason, showPassword, onTogglePassword, onDemoLogin }) {
  return (
    <div className="ur-login-body">
      <div className="ur-login-welcome">Bienvenido a</div>
      <div className="ur-login-logo">
        <img src="https://cdn.jsdelivr.net/gh/disenografus-tech/herramienta-posicionamiento-bo@main/public/assets/ur/ui/logo.png" alt="Universal Race" style={{ height: 42 }} />
      </div>
      {reason && <p className="ur-login-note">{reason}</p>}
      <div className="ur-login-field">
        <label>Usuario o correo electrónico</label>
        <input type="text" placeholder="Ej. URtestCO" defaultValue="URtestCO" />
      </div>
      <div className="ur-login-field">
        <label>Contraseña</label>
        <div className="ur-login-pass-wrap">
          <input type={showPassword ? 'text' : 'password'} defaultValue="••••••••••" />
          <button type="button" onClick={onTogglePassword}>
            {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
          </button>
        </div>
      </div>
      <button type="button" className="ur-login-submit" onClick={onDemoLogin}>
        INGRESAR
      </button>
      <div className="ur-login-links">
        <span>
          ¿Eres nuevo? <strong>Regístrate aquí</strong>
        </span>
        <span>¿Olvidaste tu contraseña?</span>
      </div>
    </div>
  );
}

function LobbyGameCard({ game, isFav, onToggleFav, onPlay }) {
  return (
    <div className="ur-lobby-card" onClick={onPlay}>
      <div className="ur-lobby-card-media">
        <img src={game.thumb} alt={game.name} />
        <div className="ur-lobby-card-hover">
          <span className="ur-empieza-btn">¡Empieza ahora!</span>
        </div>
      </div>
      <div className="ur-lobby-card-foot">
        <div className="ur-lobby-card-info">
          <div className="ur-lobby-card-name">{game.name}</div>
          <div className="ur-lobby-card-prov">{game.provider}</div>
        </div>
        <button
          type="button"
          className="ur-lobby-heart"
          title={isFav ? 'Quitar de favoritos' : 'Agregar a favoritos'}
          onClick={(e) => onToggleFav(e, game.id)}
        >
          <Heart size={16} color="#C41E7F" fill={isFav ? '#C41E7F' : 'none'} />
        </button>
      </div>
    </div>
  );
}

function HomeVerticalGridSection({ title, games, device, parallaxClass = '', onSelectGame }) {
  const cols = device === 'desktop' ? 4 : 2;
  const remainder = games.length % cols;
  const emptySlots = remainder === 0 ? 0 : cols - remainder;

  return (
    <section className={`ur-section-band ${parallaxClass}`}>
      <div className="ur-section-inner">
        <div className="ur-section-head">
          <h3 className="ur-section-title">
            <img src="https://cdn.jsdelivr.net/gh/disenografus-tech/herramienta-posicionamiento-bo@main/public/assets/ur/ui/fuego.svg" alt="" className="ur-flame-ico" />
            <span>{title}</span>
          </h3>
          {emptySlots > 0 && (
            <span className="ur-section-meta warn">
              ⚠ {emptySlots} hueco(s) en última fila
            </span>
          )}
        </div>

        <div className="ur-games-grid">
          {games.map((game) => (
            <div
              key={game.id}
              className="ur-game-card"
              onClick={() => onSelectGame(game)}
            >
              <img src={game.thumb} alt={game.name} className="ur-game-img" />
              <div className="ur-game-bar">JUEGA AHORA</div>
            </div>
          ))}
          {emptySlots > 0 &&
            Array.from({ length: emptySlots }).map((_, i) => (
              <div key={`empty-${i}`} className="ur-empty-slot-hint">
                Hueco vacío en fila
                <br />
                (no es múltiplo de {cols})
              </div>
            ))}
        </div>
      </div>
    </section>
  );
}
