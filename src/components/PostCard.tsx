import { useEffect, useRef, useState } from 'react';
import {
  Bookmark,
  Check,
  Heart,
  MoreHorizontal,
  Search,
  Share2,
  ShoppingBag,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  User,
} from 'lucide-react';
import type { Board, CreatorProfile, VisualPost } from '../types/afflatus';
import { EditorialArtwork } from './EditorialArtwork';

interface PostCardProps {
  post: VisualPost;
  creator?: CreatorProfile;
  boards?: Board[];
  isLiked: boolean;
  isSaved: boolean;
  hideCounts?: boolean;
  reasonLabel?: string;
  accentColor?: string;
  onOpen: (post: VisualPost) => void;
  onToggleLike: (postId: string) => void;
  onToggleSave: (postId: string) => void;
  onAddToBoard?: (postId: string, boardId: string) => void;
  onOpenCreator: (creatorId: string) => void;
  onFindSimilar?: (post: VisualPost) => void;
  onSeeMoreLikeThis?: (post: VisualPost) => void;
  onSeeLessLikeThis?: (post: VisualPost) => void;
}

export function PostCard({
  post,
  creator,
  boards = [],
  isLiked,
  isSaved,
  accentColor = '#4f46e5',
  onOpen,
  onToggleLike,
  onToggleSave,
  onAddToBoard,
  onOpenCreator,
  onFindSimilar,
  onSeeMoreLikeThis,
  onSeeLessLikeThis,
}: PostCardProps) {
  const [imgError, setImgError] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [boardPickerOpen, setBoardPickerOpen] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const cardRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (cardRef.current && !cardRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
        setBoardPickerOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [menuOpen]);

  const aspectClass: Record<VisualPost['aspectRatio'], string> = {
    '3/4': 'aspect-[3/4]',
    '4/5': 'aspect-[4/5]',
    '1/1': 'aspect-square',
    '4/3': 'aspect-[4/3]',
    '2/3': 'aspect-[2/3]',
  };

  const isUserUploadedPhoto = post.id.startsWith('post_drop_') && Boolean(post.imageUrl);

  const handleShare = async (e?: React.MouseEvent) => {
    e?.stopPropagation();
    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({
          title: post.title,
          url: window.location.href,
        });
      } else {
        await navigator.clipboard?.writeText(window.location.href);
      }
    } catch {
      // Clipboard/Web Share may be unavailable in embedded frames; still reflect confirmation
    }
    setCopiedShare(true);
    setMenuOpen(false);
    setTimeout(() => setCopiedShare(false), 1800);
  };

  return (
    <article
      ref={cardRef}
      data-testid={`post-card-${post.id}`}
      className="break-inside-avoid mb-4 group relative"
    >
      <div className="relative app-image-card overflow-hidden bg-zinc-100 dark:bg-[#16181F] transition-transform duration-200 ease-out group-hover:-translate-y-0.5">
        <button
          type="button"
          onClick={() => onOpen(post)}
          className={`block w-full text-left focus-visible:outline-2 focus-visible:outline-indigo-500 ${
            isUserUploadedPhoto ? '' : aspectClass[post.aspectRatio]
          } relative overflow-hidden cursor-pointer`}
          aria-label={`Open ${post.title}`}
        >
          {post.imageUrl && !imgError ? (
            <img
              src={post.imageUrl}
              alt={post.title}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className={`w-full ${
                isUserUploadedPhoto ? 'h-auto' : 'h-full object-cover'
              } transition-transform duration-300 ease-out group-hover:scale-[1.03]`}
              loading="lazy"
            />
          ) : post.artworkKind ? (
            <EditorialArtwork kind={post.artworkKind} title={post.title} />
          ) : (
            <div className="w-full h-full min-h-[220px] bg-gradient-to-br from-zinc-200 to-zinc-300 dark:from-zinc-800 dark:to-zinc-900 flex flex-col items-center justify-center p-6 text-center">
              <Sparkles className="w-6 h-6 app-icon mb-2" />
              <span className="text-sm font-medium text-zinc-700 dark:text-zinc-200">
                {post.title}
              </span>
            </div>
          )}

          {/* Subtle gradient scrim on hover for action legibility */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/25 opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
        </button>

        {/* Top-right Save button (hidden on desktop until hover unless already saved) */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleSave(post.id);
          }}
          style={isSaved ? undefined : { backgroundColor: accentColor }}
          className={`absolute top-2.5 right-2.5 z-10 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all duration-150 whitespace-nowrap shrink-0 shadow-sm cursor-pointer ${
            isSaved
              ? 'bg-zinc-950/90 text-white opacity-100 border border-white/15'
              : 'text-white opacity-0 group-hover:opacity-100 focus-visible:opacity-100 hover:brightness-110'
          }`}
          aria-label={isSaved ? `Unsave ${post.title}` : `Save ${post.title}`}
        >
          {isSaved ? 'Saved' : 'Save'}
        </button>

        {/* Compact shopping tag on hover only when post has shopping details (never showing price on hover) */}
        {post.shoppable && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpen(post);
            }}
            className="absolute bottom-2.5 left-2.5 z-10 max-w-[58%] inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/65 backdrop-blur-sm text-white text-[10px] font-medium opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity duration-150 cursor-pointer"
            aria-label={`View shopping details for ${post.shoppable.itemName}`}
          >
            <ShoppingBag className="w-3 h-3 shrink-0" />
            <span className="truncate">{post.shoppable.brand}</span>
          </button>
        )}

        {/* Bottom-right Share & Three-dot Options Menu (desktop hover only so mobile images stay unobstructed) */}
        <div
          className={`hidden md:flex absolute bottom-2.5 right-2.5 z-10 items-center gap-1.5 transition-opacity duration-150 ${
            menuOpen
              ? 'opacity-100'
              : 'opacity-0 group-hover:opacity-100 focus-within:opacity-100'
          }`}
        >
          <button
            type="button"
            onClick={handleShare}
            className="w-8 h-8 rounded-full bg-black/65 backdrop-blur-sm text-white hover:bg-black/85 flex items-center justify-center shadow-sm transition-colors cursor-pointer"
            aria-label={copiedShare ? `Copied share link for ${post.title}` : `Share ${post.title}`}
            title={copiedShare ? 'Link copied' : 'Share'}
          >
            {copiedShare ? (
              <Check className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <Share2 className="w-3.5 h-3.5" />
            )}
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setMenuOpen((prev) => !prev);
              setBoardPickerOpen(false);
            }}
            className="w-8 h-8 rounded-full bg-black/65 backdrop-blur-sm text-white hover:bg-black/85 flex items-center justify-center shadow-sm transition-colors cursor-pointer"
            aria-label={`More options for ${post.title}`}
            aria-expanded={menuOpen}
            title="More options"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Three-dot options popover */}
      {menuOpen && (
        <div
          role="menu"
          onClick={(e) => e.stopPropagation()}
          className="absolute right-2 bottom-10 z-30 w-52 app-modal shadow-2xl py-1.5 text-xs"
        >
          <button
            type="button"
            onClick={() => {
              onToggleSave(post.id);
              setMenuOpen(false);
            }}
            className="w-full px-3.5 py-2 text-left flex items-center gap-2.5 hover:bg-zinc-500/10 cursor-pointer"
          >
            <Bookmark className="w-3.5 h-3.5 app-icon" />
            <span>{isSaved ? 'Remove from saved' : 'Save idea'}</span>
          </button>

          {boards.length > 0 && onAddToBoard && (
            <div>
              <button
                type="button"
                onClick={() => setBoardPickerOpen((v) => !v)}
                className="w-full px-3.5 py-2 text-left flex items-center justify-between gap-2 hover:bg-zinc-500/10 cursor-pointer"
              >
                <span className="flex items-center gap-2.5">
                  <Sparkles className="w-3.5 h-3.5 app-icon" />
                  <span>Save to board</span>
                </span>
                <span className="opacity-60">{boardPickerOpen ? '−' : '+'}</span>
              </button>
              {boardPickerOpen && (
                <div className="px-2.5 pb-1.5 space-y-1">
                  {boards.map((b) => {
                    const inBoard = b.postIds.includes(post.id);
                    return (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => {
                          onAddToBoard(post.id, b.id);
                          setMenuOpen(false);
                          setBoardPickerOpen(false);
                        }}
                        className="w-full px-2.5 py-1.5 app-btn text-left text-[11px] flex items-center justify-between hover:bg-zinc-500/15 cursor-pointer"
                      >
                        <span className="truncate">{b.title}</span>
                        {inBoard && <Check className="w-3 h-3 text-emerald-500 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              onToggleLike(post.id);
              setMenuOpen(false);
            }}
            className="w-full px-3.5 py-2 text-left flex items-center gap-2.5 hover:bg-zinc-500/10 cursor-pointer"
          >
            <Heart className={`w-3.5 h-3.5 ${isLiked ? 'text-rose-500 fill-current' : 'app-icon'}`} />
            <span>{isLiked ? 'Unlike' : 'Like'}</span>
          </button>

          {onFindSimilar && (
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onFindSimilar(post);
              }}
              className="w-full px-3.5 py-2 text-left flex items-center gap-2.5 hover:bg-zinc-500/10 cursor-pointer"
            >
              <Search className="w-3.5 h-3.5 app-icon" />
              <span>Find visually similar</span>
            </button>
          )}

          {creator && (
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onOpenCreator(creator.id);
              }}
              className="w-full px-3.5 py-2 text-left flex items-center gap-2.5 hover:bg-zinc-500/10 cursor-pointer"
            >
              <User className="w-3.5 h-3.5 app-icon" />
              <span className="truncate">{creator.displayName}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => handleShare()}
            className="w-full px-3.5 py-2 text-left flex items-center gap-2.5 hover:bg-zinc-500/10 cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5 app-icon" />
            <span>Copy share link</span>
          </button>

          {onSeeMoreLikeThis && (
            <button
              type="button"
              onClick={() => {
                onSeeMoreLikeThis(post);
                setMenuOpen(false);
              }}
              className="w-full px-3.5 py-2 text-left flex items-center gap-2.5 hover:bg-zinc-500/10 cursor-pointer"
            >
              <ThumbsUp className="w-3.5 h-3.5 text-emerald-500" />
              <span>See more like this</span>
            </button>
          )}

          {onSeeLessLikeThis && (
            <button
              type="button"
              onClick={() => {
                onSeeLessLikeThis(post);
                setMenuOpen(false);
              }}
              className="w-full px-3.5 py-2 text-left flex items-center gap-2.5 hover:bg-zinc-500/10 cursor-pointer"
            >
              <ThumbsDown className="w-3.5 h-3.5 text-amber-500" />
              <span>See less like this</span>
            </button>
          )}
        </div>
      )}

      {/* Ultra-minimal, subtle 1-line attribution + touch-accessible options trigger */}
      <div className="mt-1.5 px-1 flex items-center justify-between gap-1.5">
        <button
          type="button"
          onClick={() => onOpen(post)}
          className="text-left text-[11px] font-medium truncate opacity-70 hover:opacity-100 transition-opacity cursor-pointer"
          style={{ color: 'var(--app-bg-fg)' }}
        >
          {post.title}
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setMenuOpen((prev) => !prev);
            setBoardPickerOpen(false);
          }}
          className="md:hidden p-1 rounded-full opacity-70 hover:opacity-100 shrink-0 cursor-pointer"
          aria-label={`Touch options for ${post.title}`}
          aria-expanded={menuOpen}
        >
          <MoreHorizontal className="w-4 h-4 app-icon" />
        </button>
      </div>
    </article>
  );
}
