import { useRef, useState } from 'react';
import {
  Bell,
  Check,
  Eye,
  EyeOff,
  Heart,
  Image as ImageIcon,
  Images,
  Lock,
  MessageSquare,
  Minus,
  Moon,
  Palette,
  Plus,
  RotateCcw,
  Search,
  Share2,
  Sliders,
  Sparkles,
  Sun,
  Upload,
  User,
  X,
} from 'lucide-react';
import type {
  AppearanceSettings,
  CreatorProfile,
  UserPreferencesSignals,
} from '../types/afflatus';
import { ALL_AESTHETIC_TAGS } from '../data/seedData';
import {
  clampBorderWidth,
  computeAppearanceTokens,
  GALLERY_BACKGROUND_PRESETS,
  getRadiusPx,
  ICON_COLOR_SWATCHES,
  SOLID_BACKGROUND_SWATCHES,
} from '../utils/appearance';

interface SettingsPageProps {
  initialSection?: string;
  currentUser: CreatorProfile;
  appearance: AppearanceSettings;
  signals: UserPreferencesSignals;
  onUpdateAppearance: (patch: Partial<AppearanceSettings>) => void;
  onUpdateProfile: (patch: Partial<CreatorProfile>) => void;
  onToggleAesthetic: (tag: string) => void;
  onResetPersonalization: () => void;
}

export function SettingsPage({
  initialSection = 'appearance',
  currentUser,
  appearance,
  signals,
  onUpdateAppearance,
  onUpdateProfile,
  onToggleAesthetic,
  onResetPersonalization,
}: SettingsPageProps) {
  const [section, setSection] = useState(initialSection);
  const [bioDraft, setBioDraft] = useState(currentUser.bio);
  const [nameDraft, setNameDraft] = useState(currentUser.displayName);
  const [savedNotice, setSavedNotice] = useState(false);
  const [galleryModalOpen, setGalleryModalOpen] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const uploadInputRef = useRef<HTMLInputElement>(null);
  const bgColorPickerRef = useRef<HTMLInputElement>(null);
  const iconColorPickerRef = useRef<HTMLInputElement>(null);

  const navGroups = [
    {
      heading: 'Your account',
      items: [
        { id: 'edit-profile', label: 'Edit profile', icon: User },
        { id: 'notifications', label: 'Notifications', icon: Bell },
        { id: 'appearance', label: 'Appearance', icon: Palette },
        { id: 'aesthetics', label: 'Aesthetic preferences', icon: Sparkles },
      ],
    },
    {
      heading: 'Privacy & interaction',
      items: [
        { id: 'privacy', label: 'Account privacy', icon: Lock },
        { id: 'comments', label: 'Comments', icon: MessageSquare },
        { id: 'sharing', label: 'Sharing', icon: Share2 },
        { id: 'counts', label: 'Like and share counts', icon: EyeOff },
      ],
    },
  ];

  const handleSaveProfileInline = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      displayName: nameDraft.trim() || currentUser.displayName,
      bio: bioDraft,
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  const handleThemeSelect = (nextTheme: 'light' | 'dark') => {
    const patch: Partial<AppearanceSettings> = { theme: nextTheme };
    if (nextTheme === 'light' && appearance.backgroundColor.toUpperCase() === '#0D0E12') {
      patch.backgroundColor = '#FAFAFA';
    } else if (nextTheme === 'dark' && appearance.backgroundColor.toUpperCase() === '#FAFAFA') {
      patch.backgroundColor = '#0D0E12';
    }
    onUpdateAppearance(patch);
  };

  const handleUploadOwnImage = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setUploadError('Please select a valid image file (PNG, JPG, or WebP).');
      return;
    }
    setUploadError('');
    const reader = new FileReader();
    reader.onload = () => {
      const rawDataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!rawDataUrl) return;
      const img = new Image();
      img.onload = () => {
        try {
          const maxDim = 1440;
          const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(img.width * scale));
          canvas.height = Math.max(1, Math.round(img.height * scale));
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            const compressed = canvas.toDataURL('image/jpeg', 0.82);
            onUpdateAppearance({
              backgroundMode: 'gallery',
              backgroundImage: compressed,
            });
            return;
          }
        } catch {
          // Fall back to raw data URL
        }
        onUpdateAppearance({
          backgroundMode: 'gallery',
          backgroundImage: rawDataUrl,
        });
      };
      img.src = rawDataUrl;
    };
    reader.readAsDataURL(file);
  };

  const previewTokens = computeAppearanceTokens(appearance);
  const previewRadius = getRadiusPx(appearance.borderRadiusStyle).card;
  const previewBorderWidth = `${clampBorderWidth(appearance.borderWidthPx)}px`;
  const isCustomUploadedBg =
    appearance.backgroundMode === 'gallery' &&
    appearance.backgroundImage.startsWith('data:image/') &&
    !GALLERY_BACKGROUND_PRESETS.some((p) => p.dataUrl === appearance.backgroundImage);

  return (
    <div className="min-h-screen pb-24 md:pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Left Settings Navigation */}
          <aside className="md:col-span-4 lg:col-span-3 app-panel p-4 h-fit backdrop-blur-md">
            <h1 className="text-lg font-bold px-2 mb-4">Settings</h1>
            <div className="space-y-5">
              {navGroups.map((group) => (
                <div key={group.heading}>
                  <p className="px-2 mb-1.5 text-[11px] font-semibold opacity-60 uppercase tracking-wider">
                    {group.heading}
                  </p>
                  <div className="space-y-1">
                    {group.items.map((item) => {
                      const Icon = item.icon;
                      const active = section === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setSection(item.id)}
                          className={`w-full px-3 py-2 app-control text-left text-xs font-medium flex items-center gap-2.5 transition-colors cursor-pointer ${
                            active
                              ? 'bg-zinc-900 text-white dark:bg-white/[0.12] dark:text-white'
                              : 'opacity-75 hover:opacity-100 hover:bg-zinc-500/10'
                          }`}
                          style={!active ? { borderColor: 'transparent' } : undefined}
                        >
                          <Icon className="w-4 h-4 shrink-0 app-icon" />
                          <span className="truncate">{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </aside>

          {/* Right Panel */}
          <section className="md:col-span-8 lg:col-span-9 app-panel p-5 sm:p-6 backdrop-blur-md">
            {section === 'appearance' && (
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                {/* Left Appearance Controls */}
                <div className="xl:col-span-7 space-y-6">
                  <div>
                    <h2 className="text-lg font-bold">Appearance</h2>
                    <p className="text-xs opacity-70 mt-1">
                      Customize theme, website background, icon color, and border styling.
                    </p>
                  </div>

                  {/* Theme: Light / Dark */}
                  <div>
                    <p className="text-xs font-semibold mb-2.5">Theme</p>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => handleThemeSelect('light')}
                        className={`p-3.5 app-card text-left transition-all cursor-pointer ${
                          appearance.theme === 'light'
                            ? 'ring-2 ring-indigo-500'
                            : 'opacity-80 hover:opacity-100'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <Sun className="w-4 h-4 app-icon" />
                          {appearance.theme === 'light' ? (
                            <Check className="w-4 h-4 text-indigo-500" />
                          ) : (
                            <span className="w-3.5 h-3.5 rounded-full border border-current opacity-40" />
                          )}
                        </div>
                        <p className="text-sm font-semibold">Light</p>
                        <p className="text-[11px] opacity-65">A clean and bright look</p>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleThemeSelect('dark')}
                        className={`p-3.5 app-card text-left transition-all cursor-pointer ${
                          appearance.theme === 'dark'
                            ? 'ring-2 ring-indigo-500'
                            : 'opacity-80 hover:opacity-100'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <Moon className="w-4 h-4 app-icon" />
                          {appearance.theme === 'dark' ? (
                            <Check className="w-4 h-4 text-indigo-400" />
                          ) : (
                            <span className="w-3.5 h-3.5 rounded-full border border-current opacity-40" />
                          )}
                        </div>
                        <p className="text-sm font-semibold">Dark</p>
                        <p className="text-[11px] opacity-65">A sleek and modern look</p>
                      </button>
                    </div>
                  </div>

                  {/* Background Section (Solid Colour vs Gallery Picture) */}
                  <div className="space-y-4">
                    <p className="text-xs font-semibold">Background</p>

                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => onUpdateAppearance({ backgroundMode: 'solid' })}
                        className={`p-3.5 app-card text-left transition-all cursor-pointer ${
                          appearance.backgroundMode === 'solid'
                            ? 'ring-2 ring-indigo-500'
                            : 'opacity-80 hover:opacity-100'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <Palette className="w-4 h-4 app-icon" />
                          {appearance.backgroundMode === 'solid' ? (
                            <Check className="w-4 h-4 text-indigo-500" />
                          ) : (
                            <span className="w-3.5 h-3.5 rounded-full border border-current opacity-40" />
                          )}
                        </div>
                        <p className="text-xs sm:text-sm font-semibold">Solid Colour</p>
                        <p className="text-[11px] opacity-65">Pick a colour</p>
                      </button>

                      <button
                        type="button"
                        onClick={() => onUpdateAppearance({ backgroundMode: 'gallery' })}
                        className={`p-3.5 app-card text-left transition-all cursor-pointer ${
                          appearance.backgroundMode === 'gallery'
                            ? 'ring-2 ring-indigo-500'
                            : 'opacity-80 hover:opacity-100'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <ImageIcon className="w-4 h-4 app-icon" />
                          {appearance.backgroundMode === 'gallery' ? (
                            <Check className="w-4 h-4 text-indigo-500" />
                          ) : (
                            <span className="w-3.5 h-3.5 rounded-full border border-current opacity-40" />
                          )}
                        </div>
                        <p className="text-xs sm:text-sm font-semibold">Gallery Picture</p>
                        <p className="text-[11px] opacity-65">Use a picture from our gallery</p>
                      </button>
                    </div>

                    {/* Select Colour + Choose Image side-by-side (matching Page 7) */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                      {/* Select Colour Swatches */}
                      <div className="p-3.5 app-card space-y-3">
                        <p className="text-xs font-semibold">Select Colour</p>
                        <div className="flex flex-wrap items-center gap-2.5">
                          {SOLID_BACKGROUND_SWATCHES.map((sw) => {
                            const selected =
                              appearance.backgroundMode === 'solid' &&
                              appearance.backgroundColor.toLowerCase() === sw.hex.toLowerCase();
                            return (
                              <button
                                key={sw.hex}
                                type="button"
                                onClick={() =>
                                  onUpdateAppearance({
                                    backgroundMode: 'solid',
                                    backgroundColor: sw.hex,
                                  })
                                }
                                title={sw.name}
                                aria-label={`Select ${sw.name} background colour`}
                                className={`w-7 h-7 rounded-full border border-zinc-400/50 transition-transform cursor-pointer ${
                                  selected
                                    ? 'ring-2 ring-indigo-500 ring-offset-2 ring-offset-white dark:ring-offset-[#13151C] scale-110'
                                    : 'hover:scale-105'
                                }`}
                                style={{ backgroundColor: sw.hex }}
                              />
                            );
                          })}
                          <button
                            type="button"
                            onClick={() => bgColorPickerRef.current?.click()}
                            aria-label="Pick custom background colour"
                            title="Custom colour"
                            className="w-7 h-7 rounded-full border border-dashed border-zinc-400 flex items-center justify-center hover:border-indigo-500 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5 app-icon" />
                          </button>
                          <input
                            ref={bgColorPickerRef}
                            type="color"
                            aria-label="Custom background colour picker"
                            value={appearance.backgroundColor}
                            onChange={(e) =>
                              onUpdateAppearance({
                                backgroundMode: 'solid',
                                backgroundColor: e.target.value,
                              })
                            }
                            className="sr-only"
                          />
                        </div>
                      </div>

                      {/* Choose Image Thumbnails + Browse & Upload Own */}
                      <div className="p-3.5 app-card space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs font-semibold">Choose Image</p>
                          {isCustomUploadedBg && (
                            <span className="text-[10px] font-medium text-indigo-400">
                              Custom active
                            </span>
                          )}
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          {GALLERY_BACKGROUND_PRESETS.slice(0, 4).map((preset) => {
                            const selected =
                              appearance.backgroundMode === 'gallery' &&
                              appearance.backgroundImage === preset.id;
                            return (
                              <button
                                key={preset.id}
                                type="button"
                                onClick={() =>
                                  onUpdateAppearance({
                                    backgroundMode: 'gallery',
                                    backgroundImage: preset.id,
                                  })
                                }
                                aria-label={`Choose ${preset.label} background`}
                                className={`relative h-14 overflow-hidden app-control text-left transition-all cursor-pointer ${
                                  selected ? 'ring-2 ring-indigo-500' : 'hover:opacity-90'
                                }`}
                              >
                                <img
                                  src={preset.dataUrl}
                                  alt={preset.label}
                                  className="w-full h-full object-cover"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent flex items-end p-1.5">
                                  <span className="text-[10px] leading-tight text-white font-medium line-clamp-2">
                                    {preset.label}
                                  </span>
                                </div>
                              </button>
                            );
                          })}
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => setGalleryModalOpen(true)}
                            className="px-2 py-2 app-btn bg-zinc-500/10 hover:bg-zinc-500/20 text-[11px] leading-tight font-medium inline-flex items-center justify-center gap-1.5 text-center cursor-pointer"
                          >
                            <Images className="w-3.5 h-3.5 app-icon shrink-0" />
                            <span>Browse from Gallery</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => uploadInputRef.current?.click()}
                            className="px-2 py-2 app-btn bg-zinc-500/10 hover:bg-zinc-500/20 text-[11px] leading-tight font-medium inline-flex items-center justify-center gap-1.5 text-center cursor-pointer"
                          >
                            <Upload className="w-3.5 h-3.5 app-icon shrink-0" />
                            <span>Upload Own</span>
                          </button>

                          <input
                            ref={uploadInputRef}
                            type="file"
                            accept="image/*"
                            aria-label="Upload own background image"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) handleUploadOwnImage(file);
                            }}
                          />
                        </div>

                        {uploadError && (
                          <p className="text-[11px] text-rose-500">{uploadError}</p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Icons, Border Style, and Border Size (matching Page 7 bottom row) */}
                  <div className="pt-3 border-t border-zinc-400/20 space-y-4">
                    <p className="text-xs font-semibold">Icons &amp; Borders</p>

                    <div className="flex flex-wrap items-start justify-between gap-4">
                      {/* Icon Colour */}
                      <div className="flex-1 min-w-[175px] space-y-2">
                        <p className="text-xs font-medium opacity-75">Icon Colour</p>
                        <div className="flex flex-wrap items-center gap-2">
                          {ICON_COLOR_SWATCHES.map((sw) => {
                            const selected =
                              appearance.iconColor.toLowerCase() === sw.hex.toLowerCase();
                            return (
                              <button
                                key={sw.hex}
                                type="button"
                                onClick={() => onUpdateAppearance({ iconColor: sw.hex })}
                                title={sw.name}
                                aria-label={`Select ${sw.name} icon colour`}
                                className={`w-6 h-6 rounded-full border border-zinc-400/50 transition-transform cursor-pointer ${
                                  selected
                                    ? 'ring-2 ring-indigo-500 ring-offset-2 ring-offset-white dark:ring-offset-[#13151C] scale-110'
                                    : 'hover:scale-105'
                                }`}
                                style={{ backgroundColor: sw.hex }}
                              />
                            );
                          })}
                          <button
                            type="button"
                            onClick={() => iconColorPickerRef.current?.click()}
                            aria-label="Pick custom icon colour"
                            title="Custom icon colour"
                            className="w-6 h-6 rounded-full border border-dashed border-zinc-400 flex items-center justify-center hover:border-indigo-500 cursor-pointer"
                          >
                            <Plus className="w-3 h-3 app-icon" />
                          </button>
                          <input
                            ref={iconColorPickerRef}
                            type="color"
                            aria-label="Custom icon colour picker"
                            value={appearance.iconColor}
                            onChange={(e) => onUpdateAppearance({ iconColor: e.target.value })}
                            className="sr-only"
                          />
                        </div>
                      </div>

                      {/* Border Style */}
                      <div className="shrink-0 space-y-2">
                        <p className="text-xs font-medium opacity-75">Border Style</p>
                        <div className="flex items-center gap-1.5">
                          {(
                            [
                              { id: 'sharp', label: 'Sharp', radiusClass: 'rounded-none' },
                              { id: 'soft', label: 'Soft', radiusClass: 'rounded-md' },
                              { id: 'rounded', label: 'Rounded', radiusClass: 'rounded-xl' },
                            ] as const
                          ).map((opt) => {
                            const active = appearance.borderRadiusStyle === opt.id;
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() =>
                                  onUpdateAppearance({ borderRadiusStyle: opt.id })
                                }
                                aria-label={`${opt.label} border style`}
                                aria-pressed={active}
                                className={`min-w-[58px] py-2 px-2.5 app-btn flex flex-col items-center gap-1 text-[11px] font-medium transition-colors cursor-pointer ${
                                  active
                                    ? 'bg-indigo-600 text-white'
                                    : 'bg-zinc-500/10 hover:bg-zinc-500/20'
                                }`}
                              >
                                <span
                                  className={`w-4 h-4 border-2 border-current block ${opt.radiusClass}`}
                                />
                                <span>{opt.label}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Border Size (- Npx +) */}
                      <div className="shrink-0 min-w-[116px] space-y-2">
                        <p className="text-xs font-medium opacity-75">Border Size</p>
                        <div className="flex items-center justify-between gap-1 px-2 py-1.5 app-card">
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateAppearance({
                                borderWidthPx: clampBorderWidth(appearance.borderWidthPx - 1),
                              })
                            }
                            disabled={appearance.borderWidthPx <= 0}
                            aria-label="Decrease border size"
                            className="p-1 app-control disabled:opacity-35 hover:bg-zinc-500/15 cursor-pointer"
                            style={{ borderColor: 'transparent' }}
                          >
                            <Minus className="w-3.5 h-3.5 app-icon" />
                          </button>
                          <span
                            data-testid="border-size-value"
                            className="text-xs font-mono-tabular font-semibold"
                          >
                            {appearance.borderWidthPx}px
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateAppearance({
                                borderWidthPx: clampBorderWidth(appearance.borderWidthPx + 1),
                              })
                            }
                            disabled={appearance.borderWidthPx >= 4}
                            aria-label="Increase border size"
                            className="p-1 app-control disabled:opacity-35 hover:bg-zinc-500/15 cursor-pointer"
                            style={{ borderColor: 'transparent' }}
                          >
                            <Plus className="w-3.5 h-3.5 app-icon" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Live Preview Card (Right Column — Zero Logos, Syncs All Controls) */}
                <div className="xl:col-span-5">
                  <div className="flex items-center gap-1.5 mb-2.5">
                    <Eye className="w-3.5 h-3.5 app-icon" />
                    <p className="text-xs font-semibold opacity-75">Preview</p>
                  </div>

                  <div
                    data-testid="appearance-live-preview"
                    className="relative overflow-hidden transition-all"
                    style={{
                      backgroundColor: previewTokens.cssVars['--app-bg'],
                      backgroundImage: previewTokens.resolvedBgImageUrl
                        ? `url("${previewTokens.resolvedBgImageUrl}")`
                        : undefined,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      color: previewTokens.cssVars['--app-bg-fg'],
                      borderRadius: previewRadius,
                      borderWidth: previewBorderWidth,
                      borderStyle: 'solid',
                      borderColor: previewTokens.cssVars['--app-border-color'],
                    }}
                  >
                    {/* Readability scrim when using a Gallery Picture */}
                    {previewTokens.resolvedBgImageUrl && (
                      <div
                        className={`absolute inset-0 pointer-events-none ${
                          appearance.theme === 'dark' ? 'bg-black/30' : 'bg-white/25'
                        }`}
                      />
                    )}

                    <div className="relative p-5 space-y-5">
                      {/* Minimal logo-free navigation header inside preview */}
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <div className="flex items-center gap-3 font-medium opacity-85">
                          <span>Home</span>
                          <span>Search</span>
                          <span>Boards</span>
                          <span>Profile</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Search
                            className="w-3.5 h-3.5"
                            style={{ color: appearance.iconColor }}
                          />
                          <Sliders
                            className="w-3.5 h-3.5"
                            style={{ color: appearance.iconColor }}
                          />
                        </div>
                      </div>

                      <div>
                        <h3 className="text-xl font-bold leading-tight">
                          Your Website
                          <br />
                          Your Way
                        </h3>
                        <p className="text-xs opacity-75 mt-1.5">
                          Customize your appearance and make it truly yours.
                        </p>
                        <button
                          type="button"
                          className="mt-4 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 transition-all"
                          style={{
                            borderRadius: previewRadius,
                            borderWidth: previewBorderWidth,
                            borderStyle: 'solid',
                            borderColor: previewTokens.cssVars['--app-border-color'],
                          }}
                        >
                          Get Started →
                        </button>
                      </div>

                      {/* Mini surface cards showing radius, border size, and icon color */}
                      <div className="grid grid-cols-2 gap-2.5 pt-1">
                        {[
                          { title: 'Visual Card', tag: 'Style' },
                          { title: 'Saved Board', tag: 'Curated' },
                        ].map((card) => (
                          <div
                            key={card.title}
                            className="p-2.5 transition-all"
                            style={{
                              backgroundColor: previewTokens.cssVars['--app-surface'],
                              color: previewTokens.cssVars['--app-surface-fg'],
                              borderRadius: previewRadius,
                              borderWidth: previewBorderWidth,
                              borderStyle: 'solid',
                              borderColor: previewTokens.cssVars['--app-border-color'],
                            }}
                          >
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-[11px] font-semibold truncate">
                                {card.title}
                              </span>
                              <Heart
                                className="w-3 h-3 shrink-0"
                                style={{ color: appearance.iconColor }}
                              />
                            </div>
                            <p className="text-[10px] opacity-65">{card.tag}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {section === 'aesthetics' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-bold">Aesthetic preferences</h2>
                    <p className="text-xs opacity-70 mt-1">
                      Select styles to directly steer your personalized Home recommendations.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onResetPersonalization}
                    className="px-3.5 py-1.5 app-btn text-xs font-medium inline-flex items-center gap-1.5 hover:bg-zinc-500/10 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5 app-icon" />
                    <span>Reset taste signals</span>
                  </button>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  {ALL_AESTHETIC_TAGS.map((tag) => {
                    const selected = signals.preferredAesthetics.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => onToggleAesthetic(tag)}
                        className={`px-4 py-2 app-btn text-xs font-semibold transition-colors cursor-pointer ${
                          selected
                            ? 'bg-indigo-600 text-white'
                            : 'bg-zinc-500/10 hover:bg-zinc-500/20'
                        }`}
                      >
                        {selected ? `✓ ${tag}` : tag}
                      </button>
                    );
                  })}
                </div>

                <div className="pt-4 border-t border-zinc-400/20 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                  <div className="p-3 app-card">
                    <p className="opacity-65">Saved pins</p>
                    <p className="text-lg font-bold font-mono-tabular mt-0.5">
                      {signals.savedPostIds.length}
                    </p>
                  </div>
                  <div className="p-3 app-card">
                    <p className="opacity-65">Search signals</p>
                    <p className="text-lg font-bold font-mono-tabular mt-0.5">
                      {signals.searchHistory.length}
                    </p>
                  </div>
                  <div className="p-3 app-card">
                    <p className="opacity-65">Boosted tags</p>
                    <p className="text-lg font-bold font-mono-tabular mt-0.5">
                      {signals.boostedTags.length}
                    </p>
                  </div>
                  <div className="p-3 app-card">
                    <p className="opacity-65">Muted tags</p>
                    <p className="text-lg font-bold font-mono-tabular mt-0.5">
                      {signals.mutedTags.length}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {section === 'edit-profile' && (
              <form onSubmit={handleSaveProfileInline} className="space-y-4 max-w-lg">
                <h2 className="text-lg font-bold">Edit profile</h2>
                <div>
                  <label htmlFor="settings-name" className="block text-xs font-semibold mb-1">
                    Display name
                  </label>
                  <input
                    id="settings-name"
                    type="text"
                    value={nameDraft}
                    onChange={(e) => setNameDraft(e.target.value)}
                    className="w-full px-3.5 py-2.5 app-input text-sm outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="settings-bio" className="block text-xs font-semibold mb-1">
                    Bio
                  </label>
                  <textarea
                    id="settings-bio"
                    rows={3}
                    value={bioDraft}
                    onChange={(e) => setBioDraft(e.target.value)}
                    className="w-full px-3.5 py-2.5 app-input text-sm outline-none"
                  />
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="submit"
                    className="px-5 py-2 app-btn bg-indigo-600 text-xs font-semibold text-white cursor-pointer"
                  >
                    Save changes
                  </button>
                  {savedNotice && (
                    <span className="text-xs text-emerald-500 font-medium">Saved</span>
                  )}
                </div>
              </form>
            )}

            {section === 'privacy' && (
              <div className="space-y-4 max-w-xl">
                <h2 className="text-lg font-bold">Account privacy</h2>
                <div className="flex items-center justify-between gap-4 p-4 app-card">
                  <div>
                    <p className="text-sm font-semibold">Private account</p>
                    <p className="text-xs opacity-70 mt-0.5">
                      When your account is private, only approved followers can see your portfolio drops.
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={appearance.privateAccount}
                    onClick={() =>
                      onUpdateAppearance({ privateAccount: !appearance.privateAccount })
                    }
                    className={`w-11 h-6 rounded-full transition-colors p-0.5 shrink-0 cursor-pointer ${
                      appearance.privateAccount ? 'bg-indigo-600' : 'bg-zinc-400 dark:bg-zinc-700'
                    }`}
                  >
                    <span
                      className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                        appearance.privateAccount ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>
            )}

            {section === 'counts' && (
              <div className="space-y-4 max-w-xl">
                <h2 className="text-lg font-bold">Like and share counts</h2>
                <div className="flex items-center justify-between gap-4 p-4 app-card">
                  <div>
                    <p className="text-sm font-semibold">Hide like and share counts</p>
                    <p className="text-xs opacity-70 mt-0.5">
                      Number of likes on discovery cards and pin details will be hidden across your feed.
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={appearance.hideLikeAndShareCounts}
                    onClick={() =>
                      onUpdateAppearance({
                        hideLikeAndShareCounts: !appearance.hideLikeAndShareCounts,
                      })
                    }
                    className={`w-11 h-6 rounded-full transition-colors p-0.5 shrink-0 cursor-pointer ${
                      appearance.hideLikeAndShareCounts
                        ? 'bg-indigo-600'
                        : 'bg-zinc-400 dark:bg-zinc-700'
                    }`}
                  >
                    <span
                      className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                        appearance.hideLikeAndShareCounts ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>
            )}

            {section === 'comments' && (
              <div className="space-y-4 max-w-xl">
                <h2 className="text-lg font-bold">Comments</h2>
                <p className="text-xs opacity-70">Allow comments from</p>
                <div className="space-y-2">
                  {(
                    [
                      { id: 'everyone', label: 'Everyone' },
                      { id: 'following', label: 'People you follow' },
                      { id: 'off', label: 'Off' },
                    ] as const
                  ).map((opt) => (
                    <label
                      key={opt.id}
                      className="flex items-center justify-between p-3.5 app-card cursor-pointer"
                    >
                      <span className="text-sm font-medium">{opt.label}</span>
                      <input
                        type="radio"
                        name="allow-comments"
                        checked={appearance.allowCommentsFrom === opt.id}
                        onChange={() => onUpdateAppearance({ allowCommentsFrom: opt.id })}
                      />
                    </label>
                  ))}
                </div>
              </div>
            )}

            {section === 'sharing' && (
              <div className="space-y-4 max-w-xl">
                <h2 className="text-lg font-bold">Sharing</h2>
                <div className="flex items-center justify-between gap-4 p-4 app-card">
                  <div>
                    <p className="text-sm font-semibold">Allow board &amp; story shares</p>
                    <p className="text-xs opacity-70 mt-0.5">
                      Let followers share your public aesthetic drops in direct messages.
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={appearance.allowStoryShares}
                    onClick={() =>
                      onUpdateAppearance({ allowStoryShares: !appearance.allowStoryShares })
                    }
                    className={`w-11 h-6 rounded-full transition-colors p-0.5 shrink-0 cursor-pointer ${
                      appearance.allowStoryShares ? 'bg-indigo-600' : 'bg-zinc-400 dark:bg-zinc-700'
                    }`}
                  >
                    <span
                      className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                        appearance.allowStoryShares ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>
            )}

            {section === 'notifications' && (
              <div className="space-y-4 max-w-xl">
                <h2 className="text-lg font-bold">Notifications</h2>
                {[
                  {
                    key: 'pushNotifications' as const,
                    title: 'Push notifications',
                    desc: 'Likes, board saves, and follow requests',
                  },
                  {
                    key: 'emailNotifications' as const,
                    title: 'Email digests',
                    desc: 'Weekly aesthetic curation summary',
                  },
                ].map((item) => (
                  <div
                    key={item.key}
                    className="flex items-center justify-between gap-4 p-4 app-card"
                  >
                    <div>
                      <p className="text-sm font-semibold">{item.title}</p>
                      <p className="text-xs opacity-70">{item.desc}</p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={appearance[item.key]}
                      onClick={() =>
                        onUpdateAppearance({ [item.key]: !appearance[item.key] })
                      }
                      className={`w-11 h-6 rounded-full transition-colors p-0.5 shrink-0 cursor-pointer ${
                        appearance[item.key] ? 'bg-indigo-600' : 'bg-zinc-400 dark:bg-zinc-700'
                      }`}
                    >
                      <span
                        className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                          appearance[item.key] ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Browse from Gallery Modal */}
      {galleryModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Browse gallery backgrounds"
          onClick={() => setGalleryModalOpen(false)}
        >
          <div
            className="w-full max-w-2xl app-modal p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold">Background Gallery</h3>
                <p className="text-xs opacity-70">
                  Select any atmospheric background to apply across the website.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setGalleryModalOpen(false)}
                className="p-2 app-btn hover:bg-zinc-500/10 cursor-pointer"
                aria-label="Close gallery"
              >
                <X className="w-4 h-4 app-icon" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {GALLERY_BACKGROUND_PRESETS.map((preset) => {
                const selected =
                  appearance.backgroundMode === 'gallery' &&
                  appearance.backgroundImage === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      onUpdateAppearance({
                        backgroundMode: 'gallery',
                        backgroundImage: preset.id,
                      });
                      setGalleryModalOpen(false);
                    }}
                    className={`relative aspect-[4/3] overflow-hidden app-control text-left cursor-pointer ${
                      selected ? 'ring-2 ring-indigo-500' : 'hover:opacity-90'
                    }`}
                  >
                    <img
                      src={preset.dataUrl}
                      alt={preset.label}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent flex items-end p-2">
                      <span className="text-[11px] text-white font-medium leading-tight">
                        {preset.label}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
