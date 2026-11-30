window.SUPABASE_URL = 'https://aqaynvnchanxpqfwuehk.supabase.co';
window.SUPABASE_ANON_KEY = 'sb_publishable_1AhrzWmbgncKuIJTMqcs2A_ZuRXFQsK';

const F1_TEAM_THEMES = {
  f1_default: {
    id: 'f1_default',
    name: 'Formula 1 공식 테마',
    nameKo: 'Formula 1 기본 테마',
    nameEn: 'Official F1 Default Theme',
    primary: '#E10600',
    secondary: '#15151E',
    headerBg: '#15151E',
    color: '#E10600'
  },
  ferrari: {
    id: 'ferrari',
    name: '스쿠데리아 페라리',
    nameKo: '스쿠데리아 페라리',
    nameEn: 'Scuderia Ferrari',
    primary: '#E8002D',
    secondary: '#FFEB00',
    headerBg: '#1C0A0D',
    color: '#E8002D'
  },
  mercedes: {
    id: 'mercedes',
    name: '메르세데스-AMG',
    nameKo: '메르세데스-AMG',
    nameEn: 'Mercedes-AMG Petronas',
    primary: '#00A19B',
    secondary: '#C8CCCE',
    headerBg: '#0B1616',
    color: '#00A19B'
  },
  red_bull: {
    id: 'red_bull',
    name: '오라클 레드불 레이싱',
    nameKo: '오라클 레드불 레이싱',
    nameEn: 'Oracle Red Bull Racing',
    primary: '#3671C6',
    secondary: '#FF1E00',
    headerBg: '#0C1222',
    color: '#3671C6'
  },
  mclaren: {
    id: 'mclaren',
    name: '맥라렌 F1 팀',
    nameKo: '맥라렌 F1 팀',
    nameEn: 'McLaren Formula 1 Team',
    primary: '#FF8000',
    secondary: '#111111',
    headerBg: '#1F1206',
    color: '#FF8000'
  },
  aston_martin: {
    id: 'aston_martin',
    name: '애스턴 마틴 아람코',
    nameKo: '애스턴 마틴 아람코',
    nameEn: 'Aston Martin Aramco',
    primary: '#229971',
    secondary: '#CEDC00',
    headerBg: '#091A14',
    color: '#229971'
  },
  rb: {
    id: 'rb',
    name: '레이싱 불스',
    nameKo: '레이싱 불스',
    nameEn: 'Visa Cash App Racing Bulls',
    primary: '#6692FF',
    secondary: '#FFFFFF',
    headerBg: '#0E1529',
    color: '#6692FF'
  },
  audi: {
    id: 'audi',
    name: '아우디 F1 팀',
    nameKo: '아우디 F1 팀',
    nameEn: 'Audi F1 Team',
    primary: '#F50537',
    secondary: '#B5B5B5',
    headerBg: '#171717',
    color: '#F50537'
  },
  haas: {
    id: 'haas',
    name: '머니그램 하스 F1 팀',
    nameKo: '머니그램 하스 F1 팀',
    nameEn: 'MoneyGram Haas F1 Team',
    primary: '#B6BABD',
    secondary: '#E6002B',
    headerBg: '#1A1A1A',
    color: '#B6BABD'
  },
  williams: {
    id: 'williams',
    name: '윌리엄스 레이싱',
    nameKo: '윌리엄스 레이싱',
    nameEn: 'Williams Racing',
    primary: '#00A0DE',
    secondary: '#041E42',
    headerBg: '#071526',
    color: '#00A0DE'
  },
  alpine: {
    id: 'alpine',
    name: 'BWT 알핀 F1 팀',
    nameKo: 'BWT 알핀 F1 팀',
    nameEn: 'BWT Alpine F1 Team',
    primary: '#FF87BC',
    secondary: '#0093CC',
    headerBg: '#0C1824',
    color: '#FF87BC'
  },
  cadillac: {
    id: 'cadillac',
    name: '캐딜락 F1 팀',
    nameKo: '캐딜락 F1 팀',
    nameEn: 'Cadillac Formula 1 Team',
    primary: '#C5A059',
    secondary: '#111111',
    headerBg: '#181510',
    color: '#C5A059'
  }
};

const F1_TEAMS = Object.values(F1_TEAM_THEMES).filter(t => t.id !== 'f1_default');

let _supabaseClient = null;
function getSupabaseClient() {
  if (_supabaseClient) return _supabaseClient;
  if (window.supabase && typeof window.supabase.createClient === 'function') {
    _supabaseClient = window.supabase.createClient(
      window.SUPABASE_URL,
      window.SUPABASE_ANON_KEY
    );
  }
  return _supabaseClient;
}

function getUserProfile() {
  try {
    const raw = localStorage.getItem('pitstop_user_profile');
    const parsed = raw ? JSON.parse(raw) : {};
    return {
      nickname: parsed.nickname || localStorage.getItem('pitstop_user_nickname') || 'GUEST',
      favoriteTeam: parsed.favoriteTeam || localStorage.getItem('pitstop_team_theme') || 'f1_default',
      favoriteDriver: parsed.favoriteDriver || ''
    };
  } catch (e) {
    return {
      nickname: localStorage.getItem('pitstop_user_nickname') || 'GUEST',
      favoriteTeam: localStorage.getItem('pitstop_team_theme') || 'f1_default',
      favoriteDriver: ''
    };
  }
}

function saveUserProfile(profile) {
  const current = getUserProfile();
  const updated = Object.assign({}, current, profile);
  localStorage.setItem('pitstop_user_profile', JSON.stringify(updated));
  if (updated.nickname) {
    localStorage.setItem('pitstop_user_nickname', updated.nickname);
  }
  if (updated.favoriteTeam) {
    localStorage.setItem('pitstop_team_theme', updated.favoriteTeam);
    applyTeamTheme(updated.favoriteTeam);
  }
  return updated;
}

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

function renderGlobalHeader(activePage) {
  const headerEl = document.querySelector('header');
  if (!headerEl) return;

  const navItems = [
    { id: 'home', label: 'HOME', href: './index.html' },
    { id: 'calendar', label: 'CALENDAR', href: './calendar.html' },
    { id: 'driver', label: 'DRIVER', href: './driver.html' },
    { id: 'garage', label: 'GARAGE', href: './garage.html' },
    { id: 'circuit', label: 'CIRCUIT', href: './circuit.html' },
    { id: 'history', label: 'HISTORY', href: './history.html' },
    { id: 'predict', label: 'PREDICT', href: './predict.html' },
    { id: 'settings', label: 'SETTINGS', href: './settings.html' }
  ];

  const profile = getUserProfile();
  const userNickname = profile.nickname || 'GUEST';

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
    </div>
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