// Generadores de arte SVG vibrante para proveedores, juegos y banners
// Así todas las miniaturas y portadas cargan al instante sin depender de URLs externas

function esc(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function makeProviderLogoSvg(name, bg, fg, accent) {
  const short = name.length > 14 ? name.slice(0, 13) + '…' : name;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="44" viewBox="0 0 120 44">
    <rect width="120" height="44" rx="6" fill="${bg}"/>
    <circle cx="18" cy="22" r="9" fill="${accent}" opacity="0.9"/>
    <text x="18" y="26" font-family="Inter,Arial,sans-serif" font-weight="900" font-size="11" fill="#fff" text-anchor="middle">${esc(name[0])}</text>
    <text x="33" y="26" font-family="Inter,Arial,sans-serif" font-weight="800" font-size="11" fill="${fg}">${esc(short)}</text>
  </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export function makeProviderCoverSvg(name, c1, c2, emoji, tagline = 'TOP PROVIDER') {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="400" viewBox="0 0 300 400">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="0.4" y2="1">
        <stop offset="0%" stop-color="${c1}"/>
        <stop offset="58%" stop-color="${c2}"/>
        <stop offset="100%" stop-color="#0A0412"/>
      </linearGradient>
      <radialGradient id="glow" cx="50%" cy="32%" r="48%">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="0.32"/>
        <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="300" height="400" fill="url(#g)"/>
    <rect width="300" height="400" fill="url(#glow)"/>
    <circle cx="150" cy="135" r="78" fill="#ffffff" fill-opacity="0.10"/>
    <circle cx="150" cy="135" r="56" fill="#ffffff" fill-opacity="0.12"/>
    <text x="150" y="158" font-size="76" text-anchor="middle">${emoji}</text>
    <rect x="24" y="24" width="108" height="24" rx="12" fill="#000000" fill-opacity="0.42"/>
    <text x="78" y="40" font-family="Inter,Arial,sans-serif" font-weight="800" font-size="10" fill="#FFD447" text-anchor="middle" letter-spacing="1">${esc(tagline)}</text>
    <rect x="0" y="242" width="300" height="158" fill="url(#g)" opacity="0.25"/>
    <text x="150" y="294" font-family="Inter,Arial,sans-serif" font-weight="900" font-size="28" fill="#FFFFFF" text-anchor="middle">${esc(name)}</text>
    <text x="150" y="318" font-family="Inter,Arial,sans-serif" font-weight="600" font-size="12" fill="#E5D4F5" text-anchor="middle" letter-spacing="2">GAMING STUDIO</text>
  </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export function makeGameThumbSvg(title, provider, c1, c2, emoji) {
  const cleanTitle = title.length > 18 ? title.slice(0, 17) + '…' : title;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200" viewBox="0 0 320 200">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${c1}"/>
        <stop offset="100%" stop-color="${c2}"/>
      </linearGradient>
    </defs>
    <rect width="320" height="200" fill="url(#bg)"/>
    <circle cx="255" cy="48" r="68" fill="#ffffff" fill-opacity="0.12"/>
    <circle cx="65" cy="165" r="54" fill="#000000" fill-opacity="0.18"/>
    <text x="160" y="92" font-size="58" text-anchor="middle">${emoji}</text>
    <rect x="14" y="128" width="292" height="58" rx="10" fill="#0B0414" fill-opacity="0.62"/>
    <text x="160" y="154" font-family="Inter,Arial,sans-serif" font-weight="900" font-size="19" fill="#FFFFFF" text-anchor="middle">${esc(cleanTitle)}</text>
    <text x="160" y="174" font-family="Inter,Arial,sans-serif" font-weight="600" font-size="11" fill="#F9A8D4" text-anchor="middle">${esc(provider.toUpperCase())}</text>
  </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export function makeGamePortraitSvg(title, provider, c1, c2, emoji) {
  const cleanTitle = title.length > 16 ? title.slice(0, 15) + '…' : title;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="350" height="450" viewBox="0 0 350 450">
    <defs>
      <linearGradient id="pbg" x1="0" y1="0" x2="0.3" y2="1">
        <stop offset="0%" stop-color="${c1}"/>
        <stop offset="65%" stop-color="${c2}"/>
        <stop offset="100%" stop-color="#0D0417"/>
      </linearGradient>
    </defs>
    <rect width="350" height="450" fill="url(#pbg)"/>
    <circle cx="175" cy="155" r="92" fill="#ffffff" fill-opacity="0.14"/>
    <text x="175" y="185" font-size="94" text-anchor="middle">${emoji}</text>
    <text x="175" y="318" font-family="Inter,Arial,sans-serif" font-weight="900" font-size="30" fill="#FFFFFF" text-anchor="middle">${esc(cleanTitle)}</text>
    <text x="175" y="350" font-family="Inter,Arial,sans-serif" font-weight="700" font-size="14" fill="#F3E8FF" text-anchor="middle" letter-spacing="1.5">${esc(provider.toUpperCase())}</text>
  </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export function makeBannerSvg(headline, subline, c1, c2, accent, emoji, isMobile = false) {
  const w = isMobile ? 906 : 1922;
  const h = isMobile ? 350 : 400;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
    <defs>
      <linearGradient id="bbg" x1="0" y1="0" x2="1" y2="0.6">
        <stop offset="0%" stop-color="${c1}"/>
        <stop offset="55%" stop-color="${c2}"/>
        <stop offset="100%" stop-color="#0A0415"/>
      </linearGradient>
    </defs>
    <rect width="${w}" height="${h}" fill="url(#bbg)"/>
    <circle cx="${Math.round(w * 0.84)}" cy="${Math.round(h * 0.5)}" r="${Math.round(h * 0.65)}" fill="${accent}" fill-opacity="0.22"/>
    <circle cx="${Math.round(w * 0.14)}" cy="${Math.round(h * 0.2)}" r="${Math.round(h * 0.45)}" fill="#ffffff" fill-opacity="0.08"/>
    <rect x="${isMobile ? 42 : 96}" y="${isMobile ? 54 : 68}" width="${isMobile ? 220 : 280}" height="42" rx="21" fill="${accent}"/>
    <text x="${isMobile ? 152 : 236}" y="${isMobile ? 81 : 96}" font-family="Inter,Arial,sans-serif" font-weight="800" font-size="${isMobile ? 18 : 20}" fill="#FFFFFF" text-anchor="middle" letter-spacing="1.5">PROMO TEMPORADA</text>
    <text x="${isMobile ? 42 : 96}" y="${isMobile ? 190 : 216}" font-family="Inter,Arial,sans-serif" font-weight="900" font-size="${isMobile ? 56 : 86}" fill="#FFFFFF">${esc(headline)}</text>
    <text x="${isMobile ? 42 : 96}" y="${isMobile ? 248 : 282}" font-family="Inter,Arial,sans-serif" font-weight="600" font-size="${isMobile ? 24 : 32}" fill="#E9D5FF">${esc(subline)}</text>
    <rect x="${isMobile ? 42 : 96}" y="${isMobile ? 276 : 316}" width="${isMobile ? 200 : 240}" height="${isMobile ? 48 : 54}" rx="27" fill="#E11D8D"/>
    <text x="${isMobile ? 142 : 216}" y="${isMobile ? 307 : 351}" font-family="Inter,Arial,sans-serif" font-weight="800" font-size="${isMobile ? 19 : 22}" fill="#FFFFFF" text-anchor="middle">JUEGA AHORA ›</text>
    <text x="${Math.round(w * 0.85)}" y="${Math.round(h * 0.64)}" font-size="${isMobile ? 140 : 185}" text-anchor="middle">${emoji}</text>
  </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}
