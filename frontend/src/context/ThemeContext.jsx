import { createContext, useContext, useState, useEffect, useCallback } from 'react';

const themes = {
  dark: {
    name: 'Ultra Midnight Black',
    colors: {
      primary: '#FF8A4C',
      bg: '#050608',
      surface: 'rgba(9,11,16,0.55)',
      surfaceSolid: '#090B10',
      border: '#111827',
      text: '#F0F0F2',
      textSecondary: '#8A8D96',
      textTertiary: '#484B54',
      bgTertiary: '#0D1117',
      primaryRgb: '255, 138, 76',
      glassBg: 'rgba(9,11,16,0.55)',
      glassBorder: 'rgba(255,255,255,0.06)',
      glassShadow: '0 25px 80px rgba(0,0,0,0.55)',
      glowColor: '#FF8A4C',
      glowRgb: '255, 138, 76',
      particleColor: '255,255,255',
    },
  },
  midnight: {
    name: 'Midnight',
    colors: {
      primary: '#6EA8FE',
      bg: '#030712',
      surface: 'rgba(14,20,40,0.42)',
      surfaceSolid: '#0E1428',
      border: '#1A2744',
      text: '#E8EDF5',
      textSecondary: '#8899B0',
      textTertiary: '#556680',
      bgTertiary: '#0F1A2E',
      primaryRgb: '110, 168, 254',
      glassBg: 'rgba(14,20,40,0.42)',
      glassBorder: 'rgba(255,255,255,0.06)',
      glassShadow: '0 25px 80px rgba(0,0,0,0.5)',
      glowColor: '#6EA8FE',
      glowRgb: '110, 168, 254',
      particleColor: '110, 168, 254',
    },
  },
  ocean: {
    name: 'Ocean',
    colors: {
      primary: '#18BFFF',
      bg: '#02131B',
      surface: 'rgba(0,60,90,0.28)',
      surfaceSolid: '#04212E',
      border: '#0A3A50',
      text: '#E0F0FA',
      textSecondary: '#70B0D0',
      textTertiary: '#3A7A9A',
      bgTertiary: '#04212E',
      primaryRgb: '24, 191, 255',
      glassBg: 'rgba(0,60,90,0.28)',
      glassBorder: 'rgba(24,191,255,0.08)',
      glassShadow: '0 25px 80px rgba(0,60,90,0.35)',
      glowColor: '#18BFFF',
      glowRgb: '24, 191, 255',
      particleColor: '24, 191, 255',
    },
  },
  aurora: {
    name: 'Aurora',
    colors: {
      primary: '#22C55E',
      bg: '#02080A',
      surface: 'rgba(10,30,20,0.35)',
      surfaceSolid: '#06120E',
      border: '#0F281E',
      text: '#E0F5EC',
      textSecondary: '#60B890',
      textTertiary: '#2A7850',
      bgTertiary: '#06120E',
      primaryRgb: '34, 197, 94',
      glassBg: 'rgba(10,30,20,0.35)',
      glassBorder: 'rgba(34,197,94,0.07)',
      glassShadow: '0 25px 80px rgba(0,30,15,0.45)',
      glowColor: '#22C55E',
      glowRgb: '34, 197, 94',
      particleColor: '34, 197, 94',
    },
  },
  graphite: {
    name: 'Graphite',
    colors: {
      primary: '#BDBDBD',
      bg: '#090909',
      surface: 'rgba(255,255,255,0.04)',
      surfaceSolid: '#0C0C0C',
      border: '#1A1A1A',
      text: '#E8E8E8',
      textSecondary: '#888888',
      textTertiary: '#505050',
      bgTertiary: '#0C0C0C',
      primaryRgb: '189, 189, 189',
      glassBg: 'rgba(255,255,255,0.04)',
      glassBorder: 'rgba(255,255,255,0.05)',
      glassShadow: '0 25px 80px rgba(0,0,0,0.6)',
      glowColor: '#BDBDBD',
      glowRgb: '189, 189, 189',
      particleColor: '189, 189, 189',
    },
  },
  rose: {
    name: 'Rose',
    colors: {
      primary: '#E8436E',
      bg: '#FFF5F7',
      surface: 'rgba(255,240,245,0.72)',
      surfaceSolid: '#FFFFFF',
      border: '#FAD1DD',
      text: '#2D1B20',
      textSecondary: '#A06070',
      textTertiary: '#C8909E',
      bgTertiary: '#FFF0F4',
      primaryRgb: '232, 67, 110',
      glassBg: 'rgba(255,240,245,0.72)',
      glassBorder: 'rgba(0,0,0,0.06)',
      glassShadow: '0 25px 80px rgba(232,67,110,0.12)',
      glowColor: '#E8436E',
      glowRgb: '232, 67, 110',
      particleColor: '232, 67, 110',
    },
  },
  mint: {
    name: 'Mint',
    colors: {
      primary: '#0CA678',
      bg: '#F4FBF8',
      surface: 'rgba(230,250,240,0.70)',
      surfaceSolid: '#FFFFFF',
      border: '#C5F6D8',
      text: '#0B1B15',
      textSecondary: '#5C8A75',
      textTertiary: '#8AB5A0',
      bgTertiary: '#E8F8F0',
      primaryRgb: '12, 166, 120',
      glassBg: 'rgba(230,250,240,0.70)',
      glassBorder: 'rgba(0,0,0,0.06)',
      glassShadow: '0 25px 80px rgba(12,166,120,0.10)',
      glowColor: '#0CA678',
      glowRgb: '12, 166, 120',
      particleColor: '12, 166, 120',
    },
  },
};

const ThemeContext = createContext();

function hexToRgb(hex) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}`
    : '0, 0, 0';
}

function applyTheme(themeKey) {
  const theme = themes[themeKey];
  if (!theme) return;
  const c = theme.colors;
  const root = document.documentElement;
  const isDark = themeKey === 'dark' || themeKey === 'midnight' || themeKey === 'ocean' || themeKey === 'aurora' || themeKey === 'graphite';
  const isLight = !isDark;

  root.style.setProperty('--primary', c.primary);
  root.style.setProperty('--primary-rgb', c.primaryRgb);
  root.style.setProperty('--bg', c.bg);
  root.style.setProperty('--surface', c.surface);
  root.style.setProperty('--surface-solid', c.surfaceSolid);
  root.style.setProperty('--border', c.border);
  root.style.setProperty('--text', c.text);
  root.style.setProperty('--text-secondary', c.textSecondary);
  root.style.setProperty('--text-tertiary', c.textTertiary);
  root.style.setProperty('--bg-tertiary', c.bgTertiary);
  root.style.setProperty('--primary-bg', `${c.primary}18`);
  root.style.setProperty('--primary-glow', `${c.primary}22`);
  root.style.setProperty('--primary-glow-strong', `${c.primary}35`);
  root.style.setProperty('--glass-bg', c.glassBg);
  root.style.setProperty('--glass-border', c.glassBorder);
  root.style.setProperty('--glass-shadow', c.glassShadow);
  root.style.setProperty('--accent-glow', `${c.glowColor}`);

  root.style.setProperty('--success', '#2D9F6E');
  root.style.setProperty('--success-rgb', '45, 159, 110');
  root.style.setProperty('--warning', '#E09D3A');
  root.style.setProperty('--warning-rgb', '224, 157, 58');
  root.style.setProperty('--danger', '#E05858');
  root.style.setProperty('--danger-rgb', '224, 88, 88');
  root.style.setProperty('--info', '#5A8BE0');
  root.style.setProperty('--info-rgb', '90, 139, 224');
  root.style.setProperty('--success-bg', '#2D9F6E18');
  root.style.setProperty('--warning-bg', '#E09D3A18');
  root.style.setProperty('--danger-bg', '#E0585818');
  root.style.setProperty('--info-bg', '#5A8BE018');

  root.style.setProperty('--sidebar-bg', isDark ? c.bg : '#FFF0F4');
  root.style.setProperty('--shadow-sm', `0 1px 3px rgba(0,0,0,${isDark ? '0.30' : '0.06'})`);
  root.style.setProperty('--shadow-md', `0 4px 16px rgba(0,0,0,${isDark ? '0.35' : '0.08'})`);
  root.style.setProperty('--shadow-lg', `0 12px 48px rgba(0,0,0,${isDark ? '0.45' : '0.10'})`);
  root.style.setProperty('--shadow-xl', `0 24px 72px rgba(0,0,0,${isDark ? '0.55' : '0.14'})`);
  root.style.setProperty('--shadow-glow', isDark ? `${c.primary}15` : `${c.primary}10`);
  root.style.setProperty('--edge-light', isDark ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.60)');
  root.style.setProperty('--edge-light-strong', isDark ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.80)');
}

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(() => {
    return localStorage.getItem('sf-theme') || 'dark';
  });

  useEffect(() => {
    applyTheme(theme);
    localStorage.setItem('sf-theme', theme);
    localStorage.setItem('profileTheme', theme);
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const setTheme = useCallback((t) => {
    setThemeState(t);
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, themes }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
