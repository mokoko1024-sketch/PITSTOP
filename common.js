window.SUPABASE_URL = 'https://aqaynvnchanxpqfwuehk.supabase.co';
window.SUPABASE_ANON_KEY = 'sb_publishable_1AhrzWmbgncKuIJTMqcs2A_ZuRXFQsK';

const F1_TEAM_THEMES = {
  f1_default: {
    id: 'f1_default',
    nameKo: 'Formula 1 기본 테마',
    nameEn: 'Official F1 Default Theme',
    primary: '#E10600',
    secondary: '#15151E',
    headerBg: '#15151E'
  },
  ferrari: {
    id: 'ferrari',
    nameKo: '스쿠데리아 페라리',
    nameEn: 'Scuderia Ferrari',
    primary: '#E8002D',
    secondary: '#FFEB00',
    headerBg: '#1C0A0D'
  },
  mercedes: {
    id: 'mercedes',
    nameKo: '메르세데스-AMG',
    nameEn: 'Mercedes-AMG Petronas',
    primary: '#00A19B',
    secondary: '#C8CCCE',
    headerBg: '#0B1616'
  },
  red_bull: {
    id: 'red_bull',
    nameKo: '오라클 레드불 레이싱',
    nameEn: 'Oracle Red Bull Racing',
    primary: '#3671C6',
    secondary: '#FF1E00',
    headerBg: '#0C1222'
  },
  mclaren: {
    id: 'mclaren',
    nameKo: '맥라렌 F1 팀',
    nameEn: 'McLaren Formula 1 Team',
    primary: '#FF8000',
    secondary: '#111111',
    headerBg: '#1F1206'
  },
  aston_martin: {
    id: 'aston_martin',
    nameKo: '애스턴 마틴 아람코',
    nameEn: 'Aston Martin Aramco',
    primary: '#229971',
    secondary: '#CEDC00',
    headerBg: '#091A14'
  },
  rb: {
    id: 'rb',
    nameKo: '레이싱 불스',
    nameEn: 'Visa Cash App Racing Bulls',
    primary: '#6692FF',
    secondary: '#FFFFFF',
    headerBg: '#0E1529'
  },
  audi: {
    id: 'audi',
    nameKo: '아우디 F1 팀',
    nameEn: 'Audi F1 Team',
    primary: '#F50537',
    secondary: '#B5B5B5',
    headerBg: '#171717'
  },
  haas: {
    id: 'haas',
    nameKo: '머니그램 하스 F1 팀',
    nameEn: 'MoneyGram Haas F1 Team',
    primary: '#B6BABD',
    secondary: '#E6002B',
    headerBg: '#1A1A1A'
  },
  williams: {
    id: 'williams',
    nameKo: '윌리엄스 레이싱',
    nameEn: 'Williams Racing',
    primary: '#00A0DE',
    secondary: '#041E42',
    headerBg: '#071526'
  },
  alpine: {
    id: 'alpine',
    nameKo: 'BWT 알핀 F1 팀',
    nameEn: 'BWT Alpine F1 Team',
    primary: '#FF87BC',
    secondary: '#0093CC',
    headerBg: '#0C1824'
  },
  cadillac: {
    id: 'cadillac',
    nameKo: '캐딜락 F1 팀',
    nameEn: 'Cadillac Formula 1 Team',
    primary: '#C5A059',
    secondary: '#111111',
    headerBg: '#181510'
  }
};

const F1_TEAMS = Object.values(F1_TEAM_THEMES).filter(t => t.id !== 'f1_default');

function getSavedTeamId() {
  const saved = localStorage.getItem('pitstop_team_theme');
  return F1_TEAM_THEMES[saved] ? saved : 'f1_default';
}

function getTeamTheme(teamId) {
  return F1_TEAM_THEMES[teamId] || F1_TEAM_THEMES.f1_default;
}

function applyTeamTheme(teamId) {
  const theme = getTeamTheme(teamId);
  const root = document.documentElement;
  root.style.setProperty('--team-primary', theme.primary);
  root.style.setProperty('--team-secondary', theme.secondary);
  root.style.setProperty('--team-header-bg', theme.headerBg);
}

applyTeamTheme(getSavedTeamId());

function toggleMobileMenu(forceState) {
  const btn = document.getElementById('mobile-hamburger-btn');
  const drawer = document.getElementById('mobile-nav-drawer');
  const backdrop = document.getElementById('mobile-nav-backdrop');
  if (!btn || !drawer || !backdrop) return;

  const willOpen = typeof forceState === 'boolean'
    ? forceState
    : !drawer.classList.contains('is-open');

  btn.classList.toggle('is-open', willOpen);
  btn.setAttribute('aria-expanded', String(willOpen));
  drawer.classList.toggle('is-open', willOpen);
  backdrop.classList.toggle('is-open', willOpen);
  document.body.classList.toggle('mobile-menu-open', willOpen);
}

function renderGlobalHeader(activePage) {
  const headerEl = document.querySelector('header');
  if (!headerEl) return;

  const navItems = [
    { id: 'home', label: 'HOME', href: './index.html' },
    { id: 'calendar', label: 'CALENDAR', href: './calendar.html' },
    { id: 'driver', label: 'DRIVER', href: './driver.html' },
    { id: 'garage', label: 'GARAGE', href: './garage.html' },
    { id: 'history', label: 'HISTORY', href: './history.html' },
    { id: 'predict', label: 'PREDICT', href: './predict.html' },
    { id: 'settings', label: 'SETTINGS', href: './settings.html' }
  ];

  const userNickname = localStorage.getItem('pitstop_user_nickname') || 'GUEST';
  const currentTheme = getTeamTheme(getSavedTeamId());

  headerEl.innerHTML = `
    <div class="header-inner">
      <a href="./index.html" class="brand-logo">
        <span class="logo-accent"></span>
        PITSTOP
      </a>

      <nav class="global-nav">
        ${navItems.map(item => `
          <a href="${item.href}" class="nav-link ${activePage === item.id ? 'active' : ''}">
            ${item.label}
          </a>
        `).join('')}
      </nav>

      <a href="./settings.html" class="header-user-pill" title="내 프로필 및 테마 설정">
        <span class="user-dot"></span>
        <span>${userNickname}</span>
      </a>

      <button
        type="button"
        id="mobile-hamburger-btn"
        class="mobile-hamburger-btn"
        aria-label="전체 메뉴 열기"
        aria-expanded="false"
        onclick="toggleMobileMenu()"
      >
        <span class="hamburger-line"></span>
        <span class="hamburger-line"></span>
        <span class="hamburger-line"></span>
      </button>
    </div>
  `;

  let backdropEl = document.getElementById('mobile-nav-backdrop');
  if (!backdropEl) {
    backdropEl = document.createElement('div');
    backdropEl.id = 'mobile-nav-backdrop';
    backdropEl.className = 'mobile-nav-backdrop';
    backdropEl.onclick = () => toggleMobileMenu(false);
    document.body.appendChild(backdropEl);
  }

  let drawerEl = document.getElementById('mobile-nav-drawer');
  if (!drawerEl) {
    drawerEl = document.createElement('nav');
    drawerEl.id = 'mobile-nav-drawer';
    drawerEl.className = 'mobile-nav-drawer';
    document.body.appendChild(drawerEl);
  }

  drawerEl.innerHTML = `
    <a href="./settings.html" class="mobile-drawer-user" onclick="toggleMobileMenu(false)">
      <span style="display:inline-flex; align-items:center; gap:8px;">
        <span class="user-dot"></span>
        <span>${userNickname} · ${currentTheme.nameKo}</span>
      </span>
      <span style="font-size:11px; opacity:0.75;">설정 →</span>
    </a>
    ${navItems.map(item => `
      <a href="${item.href}" class="mobile-drawer-link ${activePage === item.id ? 'active' : ''}" onclick="toggleMobileMenu(false)">
        <span>${item.label}</span>
        <span style="font-size:12px; opacity:0.75;">→</span>
      </a>
    `).join('')}
  `;

  (function lockMobileViewport() {
    let meta = document.querySelector('meta[name="viewport"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'viewport';
      document.head.appendChild(meta);
    }
    meta.content = 'width=device-width, initial-scale=1.0, minimum-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover';
  })();
}

window.addEventListener('resize', () => {
  if (window.innerWidth > 768) {
    toggleMobileMenu(false);
  }
});

(function setGlobalFavicon() {
  document.querySelectorAll("link[rel*='icon']").forEach(el => el.remove());

  const link = document.createElement('link');
  link.rel = 'icon';
  link.type = 'image/png';
  link.href = './images/favicon.png?v=3';
  document.head.appendChild(link);
})();

(function renderGlobalFooter() {
  function injectFooter() {
    if (document.querySelector('.global-footer')) return;

    const footer = document.createElement('footer');
    footer.className = 'global-footer';
    footer.innerHTML = `
      <img src="./images/rapi-logo.png" alt="RAPI Logo" class="footer-rapi-logo" />
      <p class="footer-copy">© 2026 PITSTOP · Designed & Powered by RAPI</p>
    `;
    document.body.appendChild(footer);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', injectFooter);
  } else {
    injectFooter();
  }
})();