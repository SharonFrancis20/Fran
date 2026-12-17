import { useRef, useState, type DragEvent, type FormEvent } from 'react';
import {
  CheckCircle2,
  ImagePlus,
  Plus,
  Sparkles,
  Tag,
  Upload,
  X,
} from 'lucide-react';
import type {
  AestheticCategory,
  Board,
  VisualPost,
} from '../types/afflatus';
import { SAMPLE_DROP_PRESETS } from '../data/seedData';
import {
  extractPaletteFromRgba,
  generateAutoTagsFromDraft,
  normalizeTag,
} from '../utils/recommendation';

interface DropPageProps {
  boards: Board[];
  accentColor: string;
  onPublishDrop: (
    draft: Omit<VisualPost, 'id' | 'creatorId' | 'likes' | 'comments' | 'createdAt'>,
    boardId: string
  ) => void;
  onCancel: () => void;
}

const CATEGORIES: AestheticCategory[] = [
  'Fashion',
  'Clothing',
  'Makeup',
  'Nails',
  'Streetwear',
  'Editorial',
  'Graphic Art',
  'Portfolio',
];

export function DropPage({
  boards,
  accentColor,
  onPublishDrop,
  onCancel,
}: DropPageProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<AestheticCategory>('Fashion');
  const [dominantColors, setDominantColors] = useState<string[]>([
    '#18181b',
    '#6366f1',
    '#e4e4e7',
  ]);
  const [tags, setTags] = useState<string[]>([]);
  const [customTagInput, setCustomTagInput] = useState('');
  const [selectedBoardId, setSelectedBoardId] = useState(boards[0]?.id ?? '');
  const [visibility, setVisibility] = useState<'public' | 'followers' | 'private'>('public');
  const [shopBrand, setShopBrand] = useState('');
  const [shopItem, setShopItem] = useState('');
  const [shopPrice, setShopPrice] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [analyzedOnce, setAnalyzedOnce] = useState(false);

  const analyzeImageSource = (
    src: string,
    nextTitle: string,
    nextCategory: AestheticCategory,
    fallbackColors?: string[]
  ) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = 48;
        canvas.height = 48;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, 48, 48);
          const pixels = ctx.getImageData(0, 0, 48, 48).data;
          const extracted = extractPaletteFromRgba(pixels, 4);
          setDominantColors(extracted);
          setTags(
            generateAutoTagsFromDraft({
              title: nextTitle,
              description,
              category: nextCategory,
              dominantColors: extracted,
            })
          );
          setAnalyzedOnce(true);
          return;
        }
      } catch {
        // Fallback below if canvas taint occurs
      }
      const colors = fallbackColors ?? dominantColors;
      setDominantColors(colors);
      setTags(
        generateAutoTagsFromDraft({
          title: nextTitle,
          description,
          category: nextCategory,
          dominantColors: colors,
        })
      );
      setAnalyzedOnce(true);
    };
    img.src = src;
  };

  const handleFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setErrorMsg('Please select an image file (PNG, JPG, or WebP).');
      return;
    }
    setErrorMsg('');
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) return;
      const baseTitle = file.name.replace(/\.[^.]+$/, '').replace(/[-_]/g, ' ');
      setPreviewUrl(dataUrl);
      if (!title.trim()) setTitle(baseTitle);
      analyzeImageSource(dataUrl, title || baseTitle, category);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  const applySamplePreset = (preset: (typeof SAMPLE_DROP_PRESETS)[number]) => {
    setErrorMsg('');
    setPreviewUrl(preset.imageUrl);
    setTitle(preset.title);
    setCategory(preset.category);
    setDescription(`Curated ${preset.category.toLowerCase()} inspiration uploaded via Drop studio.`);
    analyzeImageSource(preset.imageUrl, preset.title, preset.category, preset.colors);
  };

  const handleRegenerateTags = () => {
    setTags(
      generateAutoTagsFromDraft({
        title,
        description,
        category,
        dominantColors,
      })
    );
    setAnalyzedOnce(true);
  };

  const addCustomTag = () => {
    const norm = normalizeTag(customTagInput);
    if (!norm || tags.includes(norm)) {
      setCustomTagInput('');
      return;
    }
    setTags((prev) => [...prev, norm]);
    setCustomTagInput('');
  };

  const removeTag = (tagToRemove: string) => {
    setTags((prev) => prev.filter((t) => t !== tagToRemove));
  };

  const inferColorFamily = (
    hexes: string[]
  ): VisualPost['colorFamily'] => {
    const primary = hexes[0] ?? '#18181b';
    const r = parseInt(primary.slice(1, 3), 16) || 0;
    const g = parseInt(primary.slice(3, 5), 16) || 0;
    const b = parseInt(primary.slice(5, 7), 16) || 0;
    if (Math.abs(r - g) < 22 && Math.abs(g - b) < 22) return 'monochrome';
    if (r > g && g > 110 && b < 90) return 'amber';
    if (r > b && r > 150) return 'warm';
    if (b >= r) return 'cool';
    return 'pastel';
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!previewUrl) {
      setErrorMsg('Upload an image or choose a sample visual first.');
      return;
    }
    if (!title.trim()) {
      setErrorMsg('Please enter a title for your drop.');
      return;
    }

    const finalTags =
      tags.length > 0
        ? tags
        : generateAutoTagsFromDraft({ title, description, category, dominantColors });

    onPublishDrop(
      {
        title: title.trim(),
        description:
          description.trim() ||
          `${category} visual inspiration with automated color & keyword tagging.`,
        category,
        tags: finalTags,
        imageUrl: previewUrl,
        aspectRatio: '3/4',
        dominantColors,
        colorFamily: inferColorFamily(dominantColors),
        visibility,
        tagSource: 'local-visual-analysis',
        shoppable:
          shopBrand.trim() && shopItem.trim() && shopPrice.trim()
            ? {
                brand: shopBrand.trim(),
                itemName: shopItem.trim(),
                price: shopPrice.trim(),
              }
            : undefined,
      },
      selectedBoardId
    );
  };

  return (
    <div className="min-h-screen pb-24 md:pb-12">
      <header className="sticky top-0 z-30 app-header backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <h1 className="text-base sm:text-lg font-bold tracking-tight">
            Create new post
          </h1>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-1.5 app-btn text-xs font-medium hover:bg-zinc-500/10 cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-8">
        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left 6 Cols: Drop Zone (matching Page 2 screenshot) */}
          <div className="lg:col-span-6">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={handleDrop}
              className={`app-panel border-dashed transition-colors min-h-[420px] flex flex-col items-center justify-center p-6 text-center relative overflow-hidden ${
                dragActive ? 'ring-2 ring-indigo-500' : ''
              }`}
            >
              {previewUrl ? (
                <>
                  <img
                    src={previewUrl}
                    alt="Upload preview"
                    className="w-full max-h-[460px] object-contain app-image-card"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setPreviewUrl('');
                      setAnalyzedOnce(false);
                      setTags([]);
                    }}
                    className="absolute top-4 right-4 px-3 py-1.5 app-btn bg-black/75 text-white text-xs font-medium hover:bg-black cursor-pointer"
                  >
                    Replace image
                  </button>
                </>
              ) : (
                <>
                  <div className="w-16 h-16 app-control bg-zinc-500/10 flex items-center justify-center mb-4">
                    <ImagePlus className="w-8 h-8 app-icon" />
                  </div>
                  <p className="text-lg font-semibold">
                    Drag photos and videos here
                  </p>
                  <p className="mt-1.5 text-xs opacity-70 max-w-xs">
                    Upload fashion, clothing, makeup, or editorial imagery to extract dominant color swatches and searchable keywords.
                  </p>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    style={{ backgroundColor: accentColor }}
                    className="mt-6 px-5 py-2.5 app-btn text-sm font-semibold text-white hover:brightness-110 transition-all inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Upload className="w-4 h-4" />
                    <span>Select from computer</span>
                  </button>
                </>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFile(file);
                }}
              />
            </div>

            {/* Quick sample presets for immediate testing */}
            <div className="mt-4">
              <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-2">
                Or test visual tagging with a sample reference:
              </p>
              <div className="flex flex-wrap gap-2">
                {SAMPLE_DROP_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => applySamplePreset(preset)}
                    className="px-3 py-1.5 app-btn app-card text-xs font-medium hover:border-indigo-500 transition-colors cursor-pointer"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right 6 Cols: Metadata + Visual Tagging Studio */}
          <div className="lg:col-span-6 space-y-5">
            {errorMsg && (
              <div
                role="alert"
                className="p-3 app-control bg-rose-500/10 border-rose-500/30 text-rose-500 text-xs font-medium"
              >
                {errorMsg}
              </div>
            )}

            <div className="app-panel p-5 space-y-4">
              <div>
                <label
                  htmlFor="drop-title"
                  className="block text-xs font-semibold opacity-75 mb-1.5"
                >
                  Title
                </label>
                <input
                  id="drop-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Espresso Tortoise Nails & Wool Knit"
                  className="w-full px-3.5 py-2.5 app-input focus:border-indigo-500 text-sm outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="drop-description"
                  className="block text-xs font-semibold opacity-75 mb-1.5"
                >
                  Description &amp; styling notes
                </label>
                <textarea
                  id="drop-description"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the silhouette, mood, fabric, or lighting..."
                  className="w-full px-3.5 py-2.5 app-input focus:border-indigo-500 text-sm outline-none resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="drop-category"
                    className="block text-xs font-semibold opacity-75 mb-1.5"
                  >
                    Category
                  </label>
                  <select
                    id="drop-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as AestheticCategory)}
                    className="w-full px-3.5 py-2.5 app-input text-sm outline-none"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="drop-board"
                    className="block text-xs font-semibold opacity-75 mb-1.5"
                  >
                    Save to board
                  </label>
                  <select
                    id="drop-board"
                    value={selectedBoardId}
                    onChange={(e) => setSelectedBoardId(e.target.value)}
                    className="w-full px-3.5 py-2.5 app-input text-sm outline-none"
                  >
                    {boards.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Automated Visual Analysis & Tags */}
              <div className="pt-3 border-t border-zinc-200 dark:border-white/10">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div>
                    <p className="text-xs font-semibold flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                      <span>Automated visual keywords &amp; palette</span>
                    </p>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                      Extracted locally from pixel color sampling &amp; category rules (editable)
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleRegenerateTags}
                    className="px-3 py-1 rounded-lg bg-zinc-100 dark:bg-white/[0.07] text-xs font-medium hover:bg-indigo-500/15 hover:text-indigo-500 transition-colors shrink-0 cursor-pointer"
                  >
                    Generate tags
                  </button>
                </div>

                {/* Extracted Palette Swatches */}
                <div className="flex items-center gap-2 mb-3">
                  {dominantColors.map((hex) => (
                    <div
                      key={hex}
                      className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-zinc-100 dark:bg-[#1B1E28] text-[11px] font-mono-tabular"
                    >
                      <span
                        className="w-3 h-3 rounded-full border border-black/10 dark:border-white/20"
                        style={{ backgroundColor: hex }}
                      />
                      <span>{hex}</span>
                    </div>
                  ))}
                  {analyzedOnce && (
                    <span className="text-[11px] text-emerald-500 inline-flex items-center gap-1 ml-auto">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Ready
                    </span>
                  )}
                </div>

                {/* Tag List */}
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-500/12 text-indigo-600 dark:text-indigo-300 text-xs font-medium"
                    >
                      <Tag className="w-3 h-3" />
                      <span>{tag}</span>
                      <button
                        type="button"
                        onClick={() => removeTag(tag)}
                        aria-label={`Remove tag ${tag}`}
                        className="hover:text-rose-500 cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={customTagInput}
                    onChange={(e) => setCustomTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addCustomTag();
                      }
                    }}
                    placeholder="Add custom keyword..."
                    aria-label="Add custom keyword"
                    className="flex-1 px-3 py-1.5 app-input text-xs outline-none"
                  />
                  <button
                    type="button"
                    onClick={addCustomTag}
                    className="px-3 py-1.5 app-btn bg-zinc-500/15 text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 app-icon" />
                    <span>Add</span>
                  </button>
                </div>
              </div>

              {/* Optional Shoppable Tagging + Visibility */}
              <div className="pt-3 border-t border-zinc-400/20 space-y-3">
                <p className="text-xs font-semibold opacity-75">
                  Optional shoppable item details
                </p>
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={shopBrand}
                    onChange={(e) => setShopBrand(e.target.value)}
                    placeholder="Brand"
                    aria-label="Shoppable brand"
                    className="px-3 py-2 app-input text-xs outline-none"
                  />
                  <input
                    type="text"
                    value={shopItem}
                    onChange={(e) => setShopItem(e.target.value)}
                    placeholder="Item name"
                    aria-label="Shoppable item name"
                    className="px-3 py-2 app-input text-xs outline-none"
                  />
                  <input
                    type="text"
                    value={shopPrice}
                    onChange={(e) => setShopPrice(e.target.value)}
                    placeholder="$85"
                    aria-label="Shoppable price"
                    className="px-3 py-2 app-input text-xs outline-none"
                  />
                </div>

                <div className="flex items-center justify-between pt-2">
                  <span className="text-xs font-semibold opacity-75">
                    Visibility
                  </span>
                  <div className="flex items-center gap-1 p-1 app-control bg-zinc-500/10">
                    {(['public', 'followers', 'private'] as const).map((vis) => (
                      <button
                        key={vis}
                        type="button"
                        onClick={() => setVisibility(vis)}
                        className={`px-3 py-1 app-control text-xs font-medium capitalize transition-colors cursor-pointer ${
                          visibility === vis
                            ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white shadow-sm'
                            : 'opacity-65'
                        }`}
                        style={{ borderColor: 'transparent' }}
                      >
                        {vis}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <button
              type="submit"
              style={{ backgroundColor: accentColor }}
              className="w-full py-3 app-btn text-sm font-semibold text-white hover:brightness-110 transition-all cursor-pointer"
            >
              Publish Drop
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
