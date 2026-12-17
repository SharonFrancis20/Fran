import { useMemo, useState } from 'react';
import { Bell, MessageCircle, Search, SlidersHorizontal } from 'lucide-react';
import type {
  Board,
  CreatorProfile,
  PageId,
  UserPreferencesSignals,
  VisualPost,
} from '../types/afflatus';
import { rankPostsPersonalized } from '../utils/recommendation';
import { PostCard } from './PostCard';

interface HomePageProps {
  posts: VisualPost[];
  creators: Record<string, CreatorProfile>;
  boards: Board[];
  signals: UserPreferencesSignals;
  hideCounts: boolean;
  accentColor: string;
  onNavigate: (page: PageId) => void;
  onOpenPost: (post: VisualPost) => void;
  onToggleLike: (postId: string) => void;
  onToggleSave: (postId: string) => void;
  onAddToBoard: (postId: string, boardId: string) => void;
  onSeeMoreLikeThis: (post: VisualPost) => void;
  onSeeLessLikeThis: (post: VisualPost) => void;
  onOpenCreator: (creatorId: string) => void;
  onFindSimilar: (post: VisualPost) => void;
  onOpenNotifications: () => void;
  onOpenMessages: () => void;
  onQuickSearch: (query: string) => void;
}

const FEED_CATEGORIES = [
  'All',
  'Fashion',
  'Clothing',
  'Makeup',
  'Nails',
  'Streetwear',
  'Editorial',
  'Graphic Art',
];

export function HomePage({
  posts,
  creators,
  boards,
  signals,
  hideCounts,
  accentColor,
  onNavigate,
  onOpenPost,
  onToggleLike,
  onToggleSave,
  onAddToBoard,
  onSeeMoreLikeThis,
  onSeeLessLikeThis,
  onOpenCreator,
  onFindSimilar,
  onOpenNotifications,
  onOpenMessages,
  onQuickSearch,
}: HomePageProps) {
  const [feedMode, setFeedMode] = useState<'for-you' | 'following' | 'shoppable'>('for-you');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [quickQuery, setQuickQuery] = useState('');

  const rankedPosts = useMemo(() => {
    const scored = rankPostsPersonalized(posts, signals);
    return scored.filter(({ post }) => {
      if (feedMode === 'following' && !signals.followingIds.includes(post.creatorId)) {
        return false;
      }
      if (feedMode === 'shoppable' && !post.shoppable) {
        return false;
      }
      if (selectedCategory !== 'All' && post.category !== selectedCategory) {
        return false;
      }
      return true;
    });
  }, [posts, signals, feedMode, selectedCategory]);

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickQuery.trim()) {
      onNavigate('search');
      return;
    }
    onQuickSearch(quickQuery.trim());
  };

  return (
    <div className="min-h-screen pb-24 md:pb-12">
      <h1 className="sr-only">Visual Discovery Feed</h1>

      {/* Clean Sticky Header */}
      <header className="sticky top-0 z-30 app-header backdrop-blur-md">
        <div className="max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-3 sm:gap-8">
          <nav
            aria-label="Feed mode"
            className="flex items-center gap-5 sm:gap-6 text-xs sm:text-sm font-medium"
          >
            {(
              [
                { id: 'for-you', label: 'For You' },
                { id: 'following', label: 'Following' },
                { id: 'shoppable', label: 'Shoppable' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFeedMode(tab.id)}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                  feedMode === tab.id
                    ? 'border-indigo-500 font-semibold'
                    : 'border-transparent opacity-70 hover:opacity-100'
                }`}
                style={{ color: 'var(--app-bg-fg)' }}
              >
                {tab.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 ml-auto">
            <form onSubmit={handleQuickSubmit} className="hidden sm:flex items-center relative">
              <Search className="w-4 h-4 app-icon absolute left-3.5 pointer-events-none" />
              <input
                type="text"
                enterKeyHint="search"
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
                placeholder="Search styles, nails, outfits..."
                aria-label="Quick search styles"
                className="w-56 lg:w-80 pl-9 pr-3.5 py-1.5 rounded-full app-input text-xs outline-none transition-colors focus:border-indigo-500"
                style={{ borderRadius: '9999px' }}
              />
            </form>

            {/* Mobile quick actions for Notifications & Messages */}
            <button
              type="button"
              onClick={onOpenNotifications}
              className="md:hidden p-2 app-btn hover:bg-zinc-500/10"
              aria-label="Open notifications"
            >
              <Bell className="w-5 h-5 app-icon" />
            </button>
            <button
              type="button"
              onClick={onOpenMessages}
              className="md:hidden p-2 app-btn hover:bg-zinc-500/10"
              aria-label="Open messages"
            >
              <MessageCircle className="w-5 h-5 app-icon" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-8 pt-4">
        {/* Compact Category Strip + Subtle Preferences Link */}
        <div className="flex items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {FEED_CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`px-3.5 py-1.5 app-btn text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900'
                      : 'app-card hover:opacity-90'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => onNavigate('settings')}
            className="hidden md:inline-flex items-center gap-1.5 text-xs transition-opacity hover:opacity-100 opacity-75 shrink-0 cursor-pointer"
            style={{ color: 'var(--app-bg-fg)' }}
            title="Tune your aesthetic preferences"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 app-icon shrink-0" />
            <span>Taste</span>
          </button>
        </div>

        {/* Image-First Waterfall Masonry Grid (5-6 columns on desktop, responsive to mobile) */}
        {rankedPosts.length === 0 ? (
          <div className="py-20 text-center app-panel border-dashed">
            <p className="text-sm font-semibold">No matching pins in this view yet</p>
            <p className="mt-1 text-xs opacity-70">
              Try switching to For You or clearing the category filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setFeedMode('for-you');
                setSelectedCategory('All');
              }}
              className="mt-4 px-4 py-2 app-btn bg-indigo-600 text-white text-xs font-semibold cursor-pointer"
            >
              Reset feed filters
            </button>
          </div>
        ) : (
          <div
            data-testid="home-masonry-grid"
            className="columns-2 sm:columns-3 md:columns-4 lg:columns-5 xl:columns-6 gap-4"
          >
            {rankedPosts.map(({ post }) => (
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
                onFindSimilar={onFindSimilar}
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
