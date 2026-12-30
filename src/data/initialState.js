import { PROVIDERS_CATALOG, GAMES_CATALOG } from './catalog.js';

function getProvider(id) {
  return PROVIDERS_CATALOG.find((p) => p.id === id);
}

function getGame(id) {
  return GAMES_CATALOG.find((g) => g.id === id);
}

export function createInitialBoState() {
  const todayStr = new Date().toISOString().slice(0, 10);
  const nextYear = new Date();
  nextYear.setFullYear(nextYear.getFullYear() + 1);
  const nextYearStr = nextYear.toISOString().slice(0, 10);

  return {
    // Orden dinámico de las secciones en el Home (arrastrable desde la barra Secciones)
    sectionOrder: ['top-providers', 'season', 'top10', 'casino', 'crash', 'live'],

    // Módulo 1: TOP PROVIDERS (5 iniciales con portadas reales 300×400 px del Figma)
    topProviders: [
      {
        providerId: 'elixir',
        coverUrl: getProvider('elixir').defaultCover,
        coverName: 'provider-elixir.png',
        coverDims: '300×400 px',
        periodType: 'none',
        startDate: '',
        endDate: '',
        redirectTo: 'Casino',
        configured: true,
      },
      {
        providerId: 'endorphina',
        coverUrl: getProvider('endorphina').defaultCover,
        coverName: 'provider-endorphina.png',
        coverDims: '300×400 px',
        periodType: 'dated',
        startDate: todayStr,
        endDate: nextYearStr,
        redirectTo: 'Casino',
        configured: true,
      },
      {
        providerId: 'spinomenal',
        coverUrl: getProvider('spinomenal').defaultCover,
        coverName: 'provider-spinomenal.png',
        coverDims: '300×400 px',
        periodType: 'none',
        startDate: '',
        endDate: '',
        redirectTo: 'Casino',
        configured: true,
      },
      {
        providerId: 'iconic21',
        coverUrl: getProvider('iconic21').defaultCover,
        coverName: 'provider-iconic21.png',
        coverDims: '300×400 px',
        periodType: 'none',
        startDate: '',
        endDate: '',
        redirectTo: 'Casino en vivo',
        configured: true,
      },
      {
        providerId: 'evolution',
        coverUrl: getProvider('evolution').defaultCover,
        coverName: 'provider-evolution.png',
        coverDims: '300×400 px',
        periodType: 'none',
        startDate: '',
        endDate: '',
        redirectTo: 'Casino en vivo',
        configured: true,
      },
    ],

    // Módulo 2: JUEGO DE TEMPORADA — Unificado Web (1922×400) + Mobile (1080×660), Intervalo global y Título editable/ocultable
    seasonConfig: {
      showTitle: true,
      sectionTitle: 'Juegos Nuevos',
      intervalSec: 8,
      banners: [
        {
          id: 'season-b1',
          title: 'Banner 1',
          startDate: todayStr,
          endDate: nextYearStr,
          redirectType: 'provider',
          redirectCategory: 'Casino',
          redirectProviderId: 'elixir',
          redirectGameId: '',
          redirectExternalUrl: '',
          imageWebUrl: 'https://cdn.jsdelivr.net/gh/disenografus-tech/herramienta-posicionamiento-bo@main/public/assets/banners/banner-elixir.jpg',
          imageWebName: 'banner-elixir-1922x400.png',
          imageMobileUrl: 'https://cdn.jsdelivr.net/gh/disenografus-tech/herramienta-posicionamiento-bo@main/public/assets/banners/banner-elixir.jpg',
          imageMobileName: 'banner-elixir-1080x660.png',
          description: '5 Nuevos Juegos Elixir Gaming',
          visible: true,
        },
        {
          id: 'season-b2',
          title: 'Banner 2',
          startDate: '',
          endDate: '',
          redirectType: 'category',
          redirectCategory: 'Deportivas',
          redirectProviderId: '',
          redirectGameId: '',
          redirectExternalUrl: '',
          imageWebUrl: 'https://cdn.jsdelivr.net/gh/disenografus-tech/herramienta-posicionamiento-bo@main/public/assets/banners/banner-mundial.jpg',
          imageWebName: 'banner-mundial-1922x400.png',
          imageMobileUrl: 'https://cdn.jsdelivr.net/gh/disenografus-tech/herramienta-posicionamiento-bo@main/public/assets/banners/banner-mundial.jpg',
          imageMobileName: 'banner-mundial-1080x660.png',
          description: 'Vive el Mundial',
          visible: true,
        },
        {
          id: 'season-b3',
          title: 'Banner 3',
          startDate: '',
          endDate: '',
          redirectType: 'none',
          redirectCategory: '',
          redirectProviderId: '',
          redirectGameId: '',
          redirectExternalUrl: '',
          imageWebUrl: 'https://cdn.jsdelivr.net/gh/disenografus-tech/herramienta-posicionamiento-bo@main/public/assets/banners/banner-easter.jpg',
          imageWebName: 'banner-easter-1922x400.png',
          imageMobileUrl: 'https://cdn.jsdelivr.net/gh/disenografus-tech/herramienta-posicionamiento-bo@main/public/assets/banners/banner-easter.jpg',
          imageMobileName: 'banner-easter-1080x660.png',
          description: 'Oculto en borrador',
          visible: false,
        },
      ],
    },

    // Módulo 3: TOP (7 portadas originales reales del Figma 308:20302)
    top10: [
      { gameId: 'aviator', coverUrl: getGame('aviator').defaultPortrait, coverName: 'aviator-top.png', configured: true },
      { gameId: 'plinko-party', coverUrl: getGame('plinko-party').defaultPortrait, coverName: 'plinko-top.png', configured: true },
      { gameId: 'european-roulette', coverUrl: getGame('european-roulette').defaultPortrait, coverName: 'roulette-top.png', configured: true },
      { gameId: 'lucky-spin', coverUrl: getGame('lucky-spin').defaultPortrait, coverName: 'lucky-spin-top.png', configured: true },
      { gameId: 'mines-mania', coverUrl: getGame('mines-mania').defaultPortrait, coverName: 'mines-top.png', configured: true },
      { gameId: 'lucky-clover', coverUrl: getGame('lucky-clover').defaultPortrait, coverName: 'clover-top.png', configured: true },
      { gameId: '3-fortune-souls', coverUrl: getGame('3-fortune-souls').defaultPortrait, coverName: 'fortune-souls-top.png', configured: true },
    ],

    // Módulo 4: Grillas de Verticales en Home
    casinoHome: [
      'babel-builder',
      'buffalo-riches',
      'cash-joker',
      'cheshires-luck',
      'chessmas',
      'clash-of-heroes',
      'cleopatras-diary',
      'dynamite-boost',
      'hell-hot-100',
      'piggy-cash',
      'silver-gold-mine',
      'pick-a-fruit',
    ],

    crashHome: [
      'wing-breaker',
      'crash-extreme',
      'tesoro-del-mono',
      'copinho-crash',
    ],

    liveHome: [
      'lightning-roulette',
      'infinite-blackjack',
      'super-speed-baccarat',
      'baccarat-live',
      'casino-holdem',
      'caribbean-stud',
      'craps-live',
      'power-blackjack',
    ],
  };
}
