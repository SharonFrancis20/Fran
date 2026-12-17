import type { AppearanceSettings } from '../types/afflatus';
import { hexToRgb } from './recommendation';

export interface GalleryBackgroundPreset {
  id: string;
  label: string;
  dataUrl: string;
  isDark: boolean;
}

function encodeSvg(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg.replace(/\s+/g, ' ').trim())}`;
}

export const GALLERY_BACKGROUND_PRESETS: GalleryBackgroundPreset[] = [
  {
    id: 'purple-twilight',
    label: 'Purple twilight mountain',
    isDark: true,
    dataUrl: encodeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0.8" y2="1">
            <stop offset="0%" stop-color="#191032"/>
            <stop offset="48%" stop-color="#4c1d95"/>
            <stop offset="100%" stop-color="#9d174d"/>
          </linearGradient>
        </defs>
        <rect width="1200" height="800" fill="url(#sky)"/>
        <circle cx="900" cy="180" r="140" fill="#f472b6" fill-opacity="0.14"/>
        <path d="M0 560 L220 380 L430 510 L690 300 L940 470 L1200 350 L1200 800 L0 800 Z" fill="#1e1038" fill-opacity="0.72"/>
        <path d="M0 640 L310 470 L580 610 L870 430 L1200 570 L1200 800 L0 800 Z" fill="#0f0720" fill-opacity="0.9"/>
      </svg>
    `),
  },
  {
    id: 'starry-night',
    label: 'Starry night sky over dark',
    isDark: true,
    dataUrl: encodeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="night" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#050714"/>
            <stop offset="65%" stop-color="#111838"/>
            <stop offset="100%" stop-color="#1e293b"/>
          </linearGradient>
        </defs>
        <rect width="1200" height="800" fill="url(#night)"/>
        <circle cx="180" cy="120" r="2" fill="#e2e8f0" fill-opacity="0.85"/>
        <circle cx="340" cy="210" r="1.5" fill="#cbd5e1" fill-opacity="0.7"/>
        <circle cx="520" cy="95" r="2.5" fill="#f8fafc" fill-opacity="0.9"/>
        <circle cx="710" cy="175" r="1.8" fill="#e2e8f0" fill-opacity="0.8"/>
        <circle cx="890" cy="110" r="2.2" fill="#93c5fd" fill-opacity="0.85"/>
        <circle cx="1050" cy="240" r="1.6" fill="#f8fafc" fill-opacity="0.75"/>
        <circle cx="260" cy="310" r="1.4" fill="#cbd5e1" fill-opacity="0.6"/>
        <circle cx="630" cy="290" r="2" fill="#93c5fd" fill-opacity="0.7"/>
        <circle cx="960" cy="340" r="1.5" fill="#e2e8f0" fill-opacity="0.65"/>
        <ellipse cx="620" cy="260" rx="460" ry="110" fill="#3b82f6" fill-opacity="0.08"/>
        <path d="M0 630 Q300 540 620 620 T1200 580 L1200 800 L0 800 Z" fill="#060812"/>
      </svg>
    `),
  },
  {
    id: 'misty-evergreen',
    label: 'Misty evergreen pine',
    isDark: true,
    dataUrl: encodeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="mist" x1="0" y1="0" x2="0.4" y2="1">
            <stop offset="0%" stop-color="#132a27"/>
            <stop offset="55%" stop-color="#1f4037"/>
            <stop offset="100%" stop-color="#0b1816"/>
          </linearGradient>
        </defs>
        <rect width="1200" height="800" fill="url(#mist)"/>
        <ellipse cx="600" cy="430" rx="680" ry="180" fill="#a7f3d0" fill-opacity="0.09"/>
        <path d="M0 620 L140 440 L260 580 L410 380 L570 570 L740 360 L900 560 L1080 410 L1200 550 L1200 800 L0 800 Z" fill="#0f2420" fill-opacity="0.85"/>
        <path d="M0 690 L200 550 L380 680 L610 520 L820 670 L1020 540 L1200 660 L1200 800 L0 800 Z" fill="#071210"/>
      </svg>
    `),
  },
  {
    id: 'calm-ocean',
    label: 'Calm ocean shoreline',
    isDark: true,
    dataUrl: encodeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="sea" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#0c4a6e"/>
            <stop offset="50%" stop-color="#155e75"/>
            <stop offset="100%" stop-color="#082f49"/>
          </linearGradient>
        </defs>
        <rect width="1200" height="800" fill="url(#sea)"/>
        <circle cx="880" cy="210" r="170" fill="#38bdf8" fill-opacity="0.14"/>
        <path d="M0 470 Q320 430 620 480 T1200 460 L1200 800 L0 800 Z" fill="#0e7490" fill-opacity="0.45"/>
        <path d="M0 570 Q350 540 700 590 T1200 565 L1200 800 L0 800 Z" fill="#082f49" fill-opacity="0.85"/>
      </svg>
    `),
  },
  {
    id: 'desert-dusk',
    label: 'Warm desert dusk',
    isDark: true,
    dataUrl: encodeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="dusk" x1="0" y1="0" x2="0.6" y2="1">
            <stop offset="0%" stop-color="#451a03"/>
            <stop offset="55%" stop-color="#9a3412"/>
            <stop offset="100%" stop-color="#27120b"/>
          </linearGradient>
        </defs>
        <rect width="1200" height="800" fill="url(#dusk)"/>
        <circle cx="320" cy="260" r="130" fill="#fbbf24" fill-opacity="0.18"/>
        <path d="M0 560 Q380 460 760 560 T1200 510 L1200 800 L0 800 Z" fill="#431407" fill-opacity="0.85"/>
        <path d="M0 660 Q450 590 900 670 T1200 630 L1200 800 L0 800 Z" fill="#1c0a04"/>
      </svg>
    `),
  },
  {
    id: 'aurora-midnight',
    label: 'Aurora midnight valley',
    isDark: true,
    dataUrl: encodeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="auroraBg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#090d1a"/>
            <stop offset="100%" stop-color="#111827"/>
          </linearGradient>
          <linearGradient id="ribbon" x1="0" y1="0" x2="1" y2="0.4">
            <stop offset="0%" stop-color="#10b981" stop-opacity="0.32"/>
            <stop offset="50%" stop-color="#06b6d4" stop-opacity="0.25"/>
            <stop offset="100%" stop-color="#8b5cf6" stop-opacity="0.28"/>
          </linearGradient>
        </defs>
        <rect width="1200" height="800" fill="url(#auroraBg)"/>
        <path d="M0 240 Q320 90 660 220 T1200 140 L1200 420 Q820 320 480 400 T0 360 Z" fill="url(#ribbon)"/>
        <path d="M0 610 L290 480 L560 600 L890 460 L1200 590 L1200 800 L0 800 Z" fill="#060913"/>
      </svg>
    `),
  },
  {
    id: 'monochrome-peaks',
    label: 'Monochrome misty peaks',
    isDark: false,
    dataUrl: encodeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="stone" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#f4f4f5"/>
            <stop offset="60%" stop-color="#e4e4e7"/>
            <stop offset="100%" stop-color="#d4d4d8"/>
          </linearGradient>
        </defs>
        <rect width="1200" height="800" fill="url(#stone)"/>
        <path d="M0 580 L280 390 L520 520 L840 340 L1200 520 L1200 800 L0 800 Z" fill="#a1a1aa" fill-opacity="0.32"/>
        <path d="M0 670 L380 510 L710 640 L1020 490 L1200 610 L1200 800 L0 800 Z" fill="#71717a" fill-opacity="0.3"/>
      </svg>
    `),
  },
  {
    id: 'rose-horizon',
    label: 'Soft rose horizon',
    isDark: false,
    dataUrl: encodeSvg(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="roseSky" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#fdf2f8"/>
            <stop offset="50%" stop-color="#fce7f3"/>
            <stop offset="100%" stop-color="#ede9fe"/>
          </linearGradient>
        </defs>
        <rect width="1200" height="800" fill="url(#roseSky)"/>
        <circle cx="840" cy="240" r="220" fill="#f9a8d4" fill-opacity="0.25"/>
        <path d="M0 610 Q380 530 760 610 T1200 580 L1200 800 L0 800 Z" fill="#ddd6fe" fill-opacity="0.45"/>
      </svg>
    `),
  },
];

export const SOLID_BACKGROUND_SWATCHES = [
  { hex: '#0D0E12', name: 'Obsidian' },
  { hex: '#141936', name: 'Midnight Cobalt' },
  { hex: '#162825', name: 'Deep Pine' },
  { hex: '#281633', name: 'Plum Dusk' },
  { hex: '#2b1816', name: 'Espresso' },
  { hex: '#FAFAFA', name: 'Studio Ivory' },
  { hex: '#EBF2FF', name: 'Soft Sky' },
  { hex: '#F3EFFF', name: 'Lavender Mist' },
];

export const ICON_COLOR_SWATCHES = [
  { hex: '#a1a1aa', name: 'Silver Slate' },
  { hex: '#ffffff', name: 'Crisp White' },
  { hex: '#18181b', name: 'Graphite' },
  { hex: '#6366f1', name: 'Indigo' },
  { hex: '#ec4899', name: 'Rose' },
  { hex: '#10b981', name: 'Emerald' },
  { hex: '#f59e0b', name: 'Amber' },
  { hex: '#38bdf8', name: 'Sky Cyan' },
];

export function getRelativeLuminance(hex: string): number {
  const rgb = hexToRgb(hex);
  if (!rgb) return 0.1;
  const toLinear = (channel: number) => {
    const s = channel / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * toLinear(rgb.r) + 0.7152 * toLinear(rgb.g) + 0.0722 * toLinear(rgb.b);
}

export function isLightColor(hex: string): boolean {
  return getRelativeLuminance(hex) > 0.36;
}

export function clampBorderWidth(px: number): number {
  if (!Number.isFinite(px)) return 1;
  return Math.max(0, Math.min(4, Math.round(px)));
}

export function getRadiusPx(style: AppearanceSettings['borderRadiusStyle']): {
  card: string;
  control: string;
  modal: string;
} {
  switch (style) {
    case 'sharp':
      return { card: '0px', control: '0px', modal: '0px' };
    case 'soft':
      return { card: '8px', control: '8px', modal: '8px' };
    case 'rounded':
    default:
      return { card: '16px', control: '16px', modal: '16px' };
  }
}

export function resolveGalleryPreset(imageOrId: string): GalleryBackgroundPreset | null {
  return (
    GALLERY_BACKGROUND_PRESETS.find(
      (item) => item.id === imageOrId || item.dataUrl === imageOrId
    ) ?? null
  );
}

export interface ComputedAppearanceTokens {
  cssVars: Record<string, string>;
  resolvedBgImageUrl: string | null;
  bgIsLight: boolean;
  surfaceIsDark: boolean;
}

export function computeAppearanceTokens(
  appearance: AppearanceSettings
): ComputedAppearanceTokens {
  const themeDark = appearance.theme === 'dark';
  const radius = getRadiusPx(appearance.borderRadiusStyle);
  const borderWidth = clampBorderWidth(appearance.borderWidthPx);

  let resolvedBgImageUrl: string | null = null;
  let bgIsLight = !themeDark;

  if (appearance.backgroundMode === 'gallery' && appearance.backgroundImage) {
    const preset = resolveGalleryPreset(appearance.backgroundImage);
    if (preset) {
      resolvedBgImageUrl = preset.dataUrl;
      bgIsLight = !preset.isDark;
    } else if (
      appearance.backgroundImage.startsWith('data:') ||
      appearance.backgroundImage.startsWith('/')
    ) {
      resolvedBgImageUrl = appearance.backgroundImage;
      bgIsLight = !themeDark;
    }
  } else {
    bgIsLight = isLightColor(appearance.backgroundColor);
  }

  const effectiveSolidBg =
    appearance.backgroundMode === 'solid'
      ? appearance.backgroundColor
      : themeDark
      ? '#0D0E12'
      : '#FAFAFA';

  const bgFg = bgIsLight ? '#111318' : '#F4F5F7';
  const bgFgMuted = bgIsLight ? '#52525b' : '#a1a1aa';

  const surfaceBg = themeDark
    ? appearance.backgroundMode === 'gallery'
      ? 'rgba(19, 21, 28, 0.84)'
      : '#13151C'
    : appearance.backgroundMode === 'gallery'
    ? 'rgba(255, 255, 255, 0.86)'
    : '#FFFFFF';

  const surfaceSolid = themeDark ? '#13151C' : '#FFFFFF';
  const surfaceSubtle = themeDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(17, 19, 24, 0.05)';
  const surfaceBorder = themeDark
    ? 'rgba(255, 255, 255, 0.16)'
    : 'rgba(17, 19, 24, 0.18)';

  const headerBg =
    appearance.backgroundMode === 'gallery'
      ? themeDark
        ? 'rgba(13, 14, 18, 0.78)'
        : 'rgba(255, 255, 255, 0.80)'
      : bgIsLight
      ? 'rgba(255, 255, 255, 0.86)'
      : 'rgba(13, 14, 18, 0.80)';

  return {
    resolvedBgImageUrl,
    bgIsLight,
    surfaceIsDark: themeDark,
    cssVars: {
      '--app-bg': effectiveSolidBg,
      '--app-bg-fg': bgFg,
      '--app-bg-fg-muted': bgFgMuted,
      '--app-header-bg': headerBg,
      '--app-surface': surfaceBg,
      '--app-surface-solid': surfaceSolid,
      '--app-surface-subtle': surfaceSubtle,
      '--app-surface-fg': themeDark ? '#F4F5F7' : '#111318',
      '--app-surface-muted': themeDark ? '#a1a1aa' : '#52525b',
      '--app-border-color': surfaceBorder,
      '--app-border-width': `${borderWidth}px`,
      '--app-radius': radius.card,
      '--app-radius-control': radius.control,
      '--app-radius-modal': radius.modal,
      '--app-icon-color': appearance.iconColor || '#a1a1aa',
      '--app-accent': appearance.accentColor || '#4f46e5',
    },
  };
}
