import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BadgeCheck,
  Camera,
  Clock,
  Flame,
  History,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import type {
  Board,
  CreatorProfile,
  UserPreferencesSignals,
  VisualPost,
} from '../types/afflatus';
import { TRENDING_KEYWORDS } from '../data/seedData';
import {
  describeHexColor,
  extractPaletteFromRgba,
  filterPostsBySearch,
  getContextualSearchSuggestions,
  getFrequentKeywords,
} from '../utils/recommendation';
import { EditorialArtwork } from './EditorialArtwork';
import { PostCard } from './PostCard';

interface SearchPageProps {
  posts: VisualPost[];
  creators: Record<string, CreatorProfile>;
  boards: Board[];
  signals: UserPreferencesSignals;
  initialQuery: string;
  visualRefPost: VisualPost | null;
  hideCounts: boolean;
  accentColor: string;
  onQueryCommit: (query: string) => void;
  onRemoveHistoryItem: (query: string) => void;
  onClearHistory: () => void;
  onClearVisualRef: () => void;
  onOpenPost: (post: VisualPost) => void;
  onToggleLike: (postId: string) => void;
  onToggleSave: (postId: string) => void;
  onAddToBoard: (postId: string, boardId: string) => void;
  onSeeMoreLikeThis: (post: VisualPost) => void;
  onSeeLessLikeThis: (post: VisualPost) => void;
  onToggleFollow: (creatorId: string) => void;
  onOpenCreator: (creatorId: string) => void;
}

const SEARCH_CATEGORIES = [
  'All',
  'Fashion',
  'Clothing',
  'Makeup',
  'Nails',
  'Streetwear',
  'Editorial',
  'Graphic Art',
  'Shoppable',
];

const COLOR_FILTERS: { id: string; label: string; dot: string }[] = [
  { id: 'All', label: 'All tones', dot: 'bg-gradient-to-tr from-zinc-400 to-indigo-500' },
  { id: 'monochrome', label: 'Monochrome', dot: 'bg-zinc-900 dark:bg-zinc-200' },
  { id: 'warm', label: 'Warm', dot: 'bg-orange-500' },
  { id: 'amber', label: 'Amber', dot: 'bg-amber-500' },
  { id: 'cool', label: 'Cool', dot: 'bg-indigo-500' },
  { id: 'pastel', label: 'Pastel', dot: 'bg-pink-300' },
];

export function SearchPage({
  posts,
  creators,
  boards,
  signals,
  initialQuery,
  visualRefPost,
  hideCounts,
  accentColor,
  onQueryCommit,
  onRemoveHistoryItem,
  onClearHistory,
  onClearVisualRef,
  onOpenPost,
  onToggleLike,
  onToggleSave,
  onAddToBoard,
  onSeeMoreLikeThis,
  onSeeLessLikeThis,
  onToggleFollow,
  onOpenCreator,
}: SearchPageProps) {
  const [inputValue, setInputValue] = useState(initialQuery);
  useEffect(() => {
    setInputValue(initialQuery);
  }, [initialQuery]);
  const [focused, setFocused] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [colorFilter, setColorFilter] = useState('All');
  const [uploadedRefPalette, setUploadedRefPalette] = useState<string[] | null>(null);
  const [uploadedRefLabel, setUploadedRefLabel] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const frequentKeywords = useMemo(
    () => getFrequentKeywords(signals.searchHistory, signals.tagAffinity, 6),
    [signals.searchHistory, signals.tagAffinity]
  );

  // Dynamically computed contextual pastel chips based on current query & user interactions
  const contextualSuggestions = useMemo(
    () => getContextualSearchSuggestions(inputValue, posts, creators, signals, 10),
    [inputValue, posts, creators, signals]
  );

  // Autocomplete dropdown candidates
  const allSuggestions = useMemo(() => {
    const pool = new Set<string>(TRENDING_KEYWORDS);
    posts.forEach((p) => p.tags.forEach((t) => pool.add(t)));
    return Array.from(pool);
  }, [posts]);

  const matchingSuggestions = useMemo(() => {
    const q = inputValue.trim().toLowerCase();
    if (!q) return [];
    return allSuggestions.filter((s) => s.toLowerCase().includes(q)).slice(0, 8);
  }, [allSuggestions, inputValue]);

  const matchingCreators = useMemo(() => {
    const list = Object.values(creators);
    const q = inputValue.trim().toLowerCase();
    if (!q) {
      return list.filter((c) => c.id === 'creator_lisa' || c.id === 'creator_jennie');
    }
    return list.filter(
      (c) =>
        c.displayName.toLowerCase().includes(q) ||
        c.handle.toLowerCase().includes(q) ||
        c.aesthetics.some((a) => a.toLowerCase().includes(q))
    );
  }, [creators, inputValue]);

  const filteredPosts = useMemo(() => {
    if (visualRefPost) {
      const refTags = new Set(visualRefPost.tags.map((t) => t.toLowerCase()));
      return posts.filter((p) => {
        if (p.id === visualRefPost.id) return false;
        return (
          p.category === visualRefPost.category ||
          p.colorFamily === visualRefPost.colorFamily ||
          p.tags.some((t) => refTags.has(t.toLowerCase()))
        );
      });
    }
    return filterPostsBySearch(posts, inputValue, categoryFilter, colorFilter, creators);
  }, [posts, inputValue, categoryFilter, colorFilter, creators, visualRefPost]);

  const spotlightCreator = matchingCreators[0];
  const spotlightPosts = useMemo(() => {
    if (!spotlightCreator) return [];
    return posts.filter((p) => p.creatorId === spotlightCreator.id).slice(0, 3);
  }, [posts, spotlightCreator]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFocused(false);
    if (inputValue.trim()) {
      onQueryCommit(inputValue.trim());
    }
  };

  const applyKeyword = (kw: string) => {
    onClearVisualRef();
    setUploadedRefPalette(null);
    setInputValue(kw);
    onQueryCommit(kw);
    setFocused(false);
  };

  const handleVisualSearchFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) return;
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = 48;
        canvas.height = 48;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, 48, 48);
        const data = ctx.getImageData(0, 0, 48, 48).data;
        const palette = extractPaletteFromRgba(data, 3);
        const descriptor = describeHexColor(palette[0]);
        setUploadedRefPalette(palette);
        setUploadedRefLabel(file.name);
        const mappedColor =
          descriptor.includes('obsidian') ||
          descriptor.includes('stone') ||
          descriptor.includes('ivory')
            ? 'monochrome'
            : descriptor.includes('amber')
            ? 'amber'
            : descriptor.includes('cobalt') || descriptor.includes('indigo')
            ? 'cool'
            : 'warm';
        setColorFilter(mappedColor);
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="min-h-screen pb-24 md:pb-12">
      {/* Large Rounded Search Bar Header + Contextual Suggested Keyword Chips */}
      <header className="sticky top-0 z-30 app-header backdrop-blur-md">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 pt-3.5 pb-3 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="relative flex-1 max-w-4xl">
              <form onSubmit={handleSubmit} className="relative flex items-center">
                <Search className="w-4 h-4 app-icon absolute left-4 pointer-events-none" />
                <input
                  type="text"
                  enterKeyHint="search"
                  value={inputValue}
                  onFocus={() => setFocused(true)}
                  onChange={(e) => {
                    onClearVisualRef();
                    setInputValue(e.target.value);
                  }}
                  placeholder="Search aesthetic styles, clothing, nail art, or creators..."
                  aria-label="Search styles and creators"
                  className="w-full pl-11 pr-20 py-2.5 rounded-full bg-zinc-100/90 dark:bg-[#191C25] border border-zinc-300/70 dark:border-white/12 text-zinc-900 dark:text-zinc-100 focus:border-indigo-500 text-sm outline-none transition-colors"
                />
                {inputValue && (
                  <button
                    type="button"
                    onClick={() => setInputValue('')}
                    className="absolute right-12 p-1.5 rounded-full hover:bg-zinc-500/15 cursor-pointer"
                    aria-label="Clear search query"
                  >
                    <X className="w-4 h-4 app-icon" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  title="Visual similarity search by image"
                  aria-label="Search by image"
                  className="absolute right-2.5 p-1.5 rounded-full hover:bg-zinc-500/15 cursor-pointer"
                >
                  <Camera className="w-4 h-4 app-icon" />
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleVisualSearchFile(file);
                  }}
                />
              </form>

              {/* Autocomplete Dropdown (Search creator rows exclude Message button) */}
              {focused &&
                (matchingSuggestions.length > 0 || matchingCreators.length > 0) &&
                inputValue.trim() && (
                  <div className="absolute left-0 right-0 top-13 z-40 app-modal shadow-2xl overflow-hidden">
                    <div className="p-2">
                      {matchingSuggestions.map((suggestion) => (
                        <button
                          key={suggestion}
                          type="button"
                          onClick={() => applyKeyword(suggestion)}
                          className="w-full px-3.5 py-2 rounded-xl text-left text-sm flex items-center gap-3 hover:bg-zinc-100 dark:hover:bg-white/[0.06] cursor-pointer"
                        >
                          <Search className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                          <span>{suggestion}</span>
                        </button>
                      ))}
                    </div>
                    {matchingCreators.length > 0 && (
                      <div className="border-t border-zinc-200 dark:border-white/10 p-2">
                        <p className="px-3 py-1 text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                          Creators
                        </p>
                        {matchingCreators.slice(0, 3).map((creator) => (
                          <button
                            key={creator.id}
                            type="button"
                            onClick={() => {
                              setFocused(false);
                              onOpenCreator(creator.id);
                            }}
                            className="w-full px-3 py-2 rounded-xl flex items-center justify-between hover:bg-zinc-100 dark:hover:bg-white/[0.06] cursor-pointer"
                          >
                            <div className="flex items-center gap-3">
                              {creator.avatarUrl ? (
                                <img
                                  src={creator.avatarUrl}
                                  alt={creator.displayName}
                                  className="w-8 h-8 rounded-full object-cover"
                                />
                              ) : (
                                <div
                                  className={`w-8 h-8 rounded-full bg-gradient-to-br ${creator.avatarGradient} text-white text-xs font-bold flex items-center justify-center`}
                                >
                                  {creator.avatarInitials}
                                </div>
                              )}
                              <div className="text-left">
                                <p className="text-xs font-semibold flex items-center gap-1">
                                  {creator.displayName}
                                  {creator.verified && (
                                    <BadgeCheck className="w-3.5 h-3.5 text-sky-500" />
                                  )}
                                </p>
                                <p className="text-[11px] text-zinc-500">
                                  @{creator.handle}
                                </p>
                              </div>
                            </div>
                            <span className="text-[11px] text-indigo-500 font-medium">
                              Profile
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setInputValue('');
                  setCategoryFilter('All');
                  setColorFilter('All');
                  setUploadedRefPalette(null);
                  onClearVisualRef();
                }}
                className="px-4 py-2 rounded-full app-card text-xs font-medium hover:opacity-90 transition-colors cursor-pointer"
                style={{ borderRadius: '9999px' }}
              >
                Reset
              </button>
            </div>
          </div>

          {/* Horizontally Scrollable Contextual Pastel Suggested Keyword Chips */}
          {contextualSuggestions.length > 0 && (
            <nav
              aria-label="Suggested keywords"
              data-testid="contextual-keyword-chips"
              className="flex items-center gap-2 overflow-x-auto pb-0.5"
            >
              {contextualSuggestions.map((chip) => (
                <button
                  key={chip.query}
                  type="button"
                  onClick={() => applyKeyword(chip.query)}
                  className={`inline-flex items-center gap-2 pl-1.5 pr-3.5 py-1 rounded-full border text-xs font-semibold whitespace-nowrap shrink-0 hover:brightness-95 dark:hover:brightness-110 transition-all cursor-pointer ${chip.pastelClass}`}
                >
                  {chip.thumbnailUrl && (
                    <img
                      src={chip.thumbnailUrl}
                      alt=""
                      aria-hidden="true"
                      className="w-6 h-6 rounded-full object-cover shrink-0 border border-black/10 dark:border-white/15"
                    />
                  )}
                  <span className={!chip.thumbnailUrl ? 'pl-1.5' : undefined}>
                    {chip.label}
                  </span>
                </button>
              ))}
            </nav>
          )}
        </div>
      </header>

      <main
        className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 pt-5"
        onClick={() => setFocused(false)}
      >
        {/* Active Visual Reference Banner */}
        {(visualRefPost || uploadedRefPalette) && (
          <div className="mb-5 p-3.5 app-panel flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Sparkles className="w-4 h-4 text-indigo-500 shrink-0" />
              <div className="text-xs">
                {visualRefPost ? (
                  <span>
                    Showing visually similar inspiration to{' '}
                    <strong>{visualRefPost.title}</strong> ({visualRefPost.category} ·{' '}
                    {visualRefPost.colorFamily})
                  </span>
                ) : (
                  <span className="flex items-center gap-2 flex-wrap">
                    <span>
                      Matched palette from <strong>{uploadedRefLabel}</strong>:
                    </span>
                    {uploadedRefPalette?.map((hex) => (
                      <span
                        key={hex}
                        className="inline-flex items-center gap-1 font-mono-tabular"
                      >
                        <span
                          className="w-3 h-3 rounded-full inline-block border border-white/20"
                          style={{ backgroundColor: hex }}
                        />
                        {hex}
                      </span>
                    ))}
                  </span>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                onClearVisualRef();
                setUploadedRefPalette(null);
                setColorFilter('All');
              }}
              className="text-xs font-semibold text-indigo-500 hover:underline shrink-0 cursor-pointer"
            >
              Clear match
            </button>
          </div>
        )}

        {/* Creator Match & Personalized Keyword Discovery Row (NO Message button on Search) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-6">
          {/* Left 7 cols: Creator Card (Profile + Following aligned right, NO Message button) & Recent Searches */}
          <div className="lg:col-span-7 space-y-4">
            {spotlightCreator && (
              <section
                data-testid="search-creator-card"
                className="app-panel p-4 backdrop-blur-md"
              >
                <div className="flex items-center justify-between gap-4">
                  <button
                    type="button"
                    onClick={() => onOpenCreator(spotlightCreator.id)}
                    className="flex items-center gap-3 text-left group min-w-0 cursor-pointer"
                  >
                    {spotlightCreator.avatarUrl ? (
                      <img
                        src={spotlightCreator.avatarUrl}
                        alt={spotlightCreator.displayName}
                        className="w-11 h-11 rounded-full object-cover shrink-0"
                      />
                    ) : (
                      <div
                        className={`w-11 h-11 rounded-full bg-gradient-to-br ${spotlightCreator.avatarGradient} text-white font-bold flex items-center justify-center shrink-0`}
                      >
                        {spotlightCreator.avatarInitials}
                      </div>
                    )}
                    <div className="min-w-0">
                      <h2 className="text-sm sm:text-base font-bold flex items-center gap-1.5 group-hover:underline truncate">
                        <span className="truncate">{spotlightCreator.displayName}</span>
                        {spotlightCreator.verified && (
                          <BadgeCheck className="w-4 h-4 text-sky-500 shrink-0" />
                        )}
                      </h2>
                      <p className="text-xs opacity-70 truncate">
                        @{spotlightCreator.handle} ·{' '}
                        {spotlightCreator.followers.toLocaleString()} followers
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleFollow(spotlightCreator.id)}
                    style={
                      signals.followingIds.includes(spotlightCreator.id)
                        ? undefined
                        : { backgroundColor: accentColor }
                    }
                    className={`ml-auto px-4 py-1.5 rounded-full text-xs font-semibold transition-colors shrink-0 cursor-pointer ${
                      signals.followingIds.includes(spotlightCreator.id)
                        ? 'bg-zinc-500/15'
                        : 'text-white'
                    }`}
                  >
                    {signals.followingIds.includes(spotlightCreator.id)
                      ? 'Following'
                      : 'Follow'}
                  </button>
                </div>

                {/* Clickable aesthetic hashtags */}
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {spotlightCreator.aesthetics.map((aes) => (
                    <button
                      key={aes}
                      type="button"
                      onClick={() => applyKeyword(aes)}
                      className="px-2.5 py-1 rounded-md bg-zinc-500/10 hover:bg-indigo-500/15 text-xs font-medium cursor-pointer"
                    >
                      #{aes.toLowerCase()}
                    </button>
                  ))}
                </div>

                {/* Compact 3-image creator preview strip */}
                {spotlightPosts.length > 0 && (
                  <div className="mt-3 grid grid-cols-3 gap-2.5">
                    {spotlightPosts.map((sp) => (
                      <button
                        key={sp.id}
                        type="button"
                        onClick={() => onOpenPost(sp)}
                        className="app-image-card overflow-hidden aspect-[4/3] bg-zinc-100 dark:bg-zinc-900 group cursor-pointer"
                      >
                        {sp.imageUrl ? (
                          <img
                            src={sp.imageUrl}
                            alt={sp.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                          />
                        ) : sp.artworkKind ? (
                          <EditorialArtwork kind={sp.artworkKind} title={sp.title} />
                        ) : null}
                      </button>
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* Recent Searches Panel */}
            <section className="app-panel p-4 backdrop-blur-md">
              <div className="flex items-center justify-between mb-2.5">
                <h2 className="text-xs font-semibold flex items-center gap-2">
                  <History className="w-3.5 h-3.5 app-icon" />
                  <span>Recent searches</span>
                </h2>
                {signals.searchHistory.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearHistory}
                    className="text-xs font-medium text-indigo-500 hover:underline cursor-pointer"
                  >
                    Clear all
                  </button>
                )}
              </div>

              {signals.searchHistory.length === 0 ? (
                <p className="text-xs opacity-65">
                  Your recent keyword searches will appear here and personalize your feed.
                </p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {signals.searchHistory.map((term) => (
                    <div
                      key={term}
                      className="inline-flex items-center rounded-full bg-zinc-500/10 border border-zinc-400/20 overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() => applyKeyword(term)}
                        className="px-3 py-1 text-xs font-medium hover:text-indigo-500 flex items-center gap-1.5 cursor-pointer"
                      >
                        <Clock className="w-3 h-3 opacity-60" />
                        <span>{term}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveHistoryItem(term)}
                        aria-label={`Remove ${term} from recent searches`}
                        className="pr-2.5 pl-0.5 py-1 opacity-60 hover:opacity-100 cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Right 5 cols: Personalized Frequent Keywords & Trending Keywords */}
          <aside className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4 content-start">
            <section className="app-panel p-4 backdrop-blur-md">
              <div className="flex items-center gap-2 mb-1">
                <Sparkles className="w-3.5 h-3.5 app-icon" />
                <h2 className="text-xs font-bold">Frequent Keywords</h2>
              </div>
              <p className="text-[11px] opacity-65 mb-2.5">
                Based on your search activity &amp; clicks
              </p>
              <div className="flex flex-wrap gap-1.5">
                {frequentKeywords.map((kw) => (
                  <button
                    key={kw}
                    type="button"
                    onClick={() => applyKeyword(kw)}
                    className="px-3 py-1 rounded-full bg-amber-200/80 dark:bg-amber-400/20 text-amber-950 dark:text-amber-200 text-xs font-semibold hover:brightness-95 transition-all cursor-pointer"
                  >
                    {kw}
                  </button>
                ))}
              </div>
            </section>

            <section className="app-panel p-4 backdrop-blur-md">
              <div className="flex items-center gap-2 mb-1">
                <Flame className="w-3.5 h-3.5 app-icon" />
                <h2 className="text-xs font-bold">Trending Keywords</h2>
              </div>
              <p className="text-[11px] opacity-65 mb-2.5">
                Popular aesthetics &amp; styles
              </p>
              <div className="flex flex-wrap gap-1.5">
                {TRENDING_KEYWORDS.map((kw) => (
                  <button
                    key={kw}
                    type="button"
                    onClick={() => applyKeyword(kw)}
                    className="px-3 py-1 rounded-full bg-orange-200/75 dark:bg-orange-400/20 text-orange-950 dark:text-orange-200 text-xs font-semibold hover:brightness-95 transition-all cursor-pointer"
                  >
                    {kw}
                  </button>
                ))}
              </div>
            </section>
          </aside>
        </div>

        {/* Category & Color Filters Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-5 pb-3 border-b border-zinc-400/20">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {SEARCH_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3.5 py-1.5 app-btn text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  categoryFilter === cat
                    ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900'
                    : 'app-card hover:opacity-90'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {COLOR_FILTERS.map((cf) => (
              <button
                key={cf.id}
                type="button"
                onClick={() => setColorFilter(cf.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 app-btn text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  colorFilter === cf.id
                    ? 'ring-2 ring-indigo-500 app-card'
                    : 'app-card opacity-80 hover:opacity-100'
                }`}
              >
                <span className={`w-2.5 h-2.5 rounded-full ${cf.dot}`} />
                <span>{cf.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Search Results Masonry Grid (~5 columns on desktop, responsive) */}
        <div className="flex items-center justify-between mb-4">
          <p className="text-xs font-mono-tabular" style={{ color: 'var(--app-bg-fg-muted)' }}>
            {filteredPosts.length} visual {filteredPosts.length === 1 ? 'result' : 'results'}
            {inputValue.trim() ? ` for "${inputValue.trim()}"` : ''}
          </p>
        </div>

        {filteredPosts.length === 0 ? (
          <div className="py-16 text-center app-panel border-dashed">
            <p className="text-sm font-semibold">No styles matched your current filters</p>
            <p className="mt-1 text-xs opacity-70">
              Try a broader aesthetic term like streetwear, nails, minimalist, or clear color filters.
            </p>
          </div>
        ) : (
          <div
            data-testid="search-masonry-grid"
            className="columns-2 sm:columns-3 md:columns-4 lg:columns-5 gap-4"
          >
            {filteredPosts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                creator={creators[post.creatorId]}
                boards={boards}
                isLiked={signals.likedPostIds.includes(post.id)}
                isSaved={signals.savedPostIds.includes(post.id)}
                hideCounts={hideCounts}
                accentColor={accentColor}
                onOpen={onOpenPost}
                onToggleLike={onToggleLike}
                onToggleSave={onToggleSave}
                onAddToBoard={onAddToBoard}
                onOpenCreator={onOpenCreator}
                onSeeMoreLikeThis={onSeeMoreLikeThis}
                onSeeLessLikeThis={onSeeLessLikeThis}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
