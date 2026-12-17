import { useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  Bookmark,
  Check,
  Download,
  Heart,
  MessageCircle,
  MoreHorizontal,
  Search,
  Share2,
  ShoppingBag,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  X,
} from 'lucide-react';
import type { Board, CreatorProfile, VisualPost } from '../types/afflatus';
import { findVisuallySimilarPosts } from '../utils/recommendation';
import { EditorialArtwork } from './EditorialArtwork';

interface PinDetailModalProps {
  post: VisualPost;
  allPosts: VisualPost[];
  creators: Record<string, CreatorProfile>;
  boards: Board[];
  isLiked: boolean;
  isSaved: boolean;
  isFollowingCreator: boolean;
  hideCounts: boolean;
  allowComments: boolean;
  accentColor: string;
  onClose: () => void;
  onSelectPost: (post: VisualPost) => void;
  onToggleLike: (postId: string) => void;
  onToggleSave: (postId: string) => void;
  onAddToBoard: (postId: string, boardId: string) => void;
  onToggleFollow: (creatorId: string) => void;
  onAddComment: (postId: string, text: string) => void;
  onTagClick: (tag: string) => void;
  onFindSimilar: (post: VisualPost) => void;
  onSeeMoreLikeThis: (post: VisualPost) => void;
  onSeeLessLikeThis: (post: VisualPost) => void;
  onOpenCreator: (creatorId: string) => void;
}

export function PinDetailModal({
  post,
  allPosts,
  creators,
  boards,
  isLiked,
  isSaved,
  isFollowingCreator,
  hideCounts,
  allowComments,
  accentColor,
  onClose,
  onSelectPost,
  onToggleLike,
  onToggleSave,
  onAddToBoard,
  onToggleFollow,
  onAddComment,
  onTagClick,
  onFindSimilar,
  onSeeMoreLikeThis,
  onSeeLessLikeThis,
  onOpenCreator,
}: PinDetailModalProps) {
  const [commentText, setCommentText] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [boardPickerOpen, setBoardPickerOpen] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const [reported, setReported] = useState(false);

  const creator = creators[post.creatorId];
  const similarPosts = findVisuallySimilarPosts(post, allPosts, 6);
  const displayLikes = post.likes + (isLiked ? 1 : 0);

  const handleCommentSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = commentText.trim();
    if (!trimmed) return;
    onAddComment(post.id, trimmed);
    setCommentText('');
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard?.writeText(window.location.href);
    } catch {
      // Clipboard may be blocked in sandboxed iframes; still confirm share action
    }
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 2000);
  };

  const handleDownload = () => {
    if (!post.imageUrl) return;
    const a = document.createElement('a');
    a.href = post.imageUrl;
    a.download = `${post.title.toLowerCase().replace(/\s+/g, '-')}.jpg`;
    a.click();
    setMenuOpen(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm overflow-y-auto p-3 sm:p-6 md:p-10 flex items-start justify-center"
      role="dialog"
      aria-modal="true"
      aria-label={post.title}
      onClick={onClose}
    >
      <div
        className="w-full max-w-6xl app-modal shadow-2xl overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Split Card matching Page 4 reference */}
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left Visual Showcase */}
          <div className="lg:col-span-6 bg-zinc-100 dark:bg-[#0D0E12] relative flex items-center justify-center p-4 sm:p-6 min-h-[360px] lg:min-h-[560px]">
            <button
              type="button"
              onClick={onClose}
              className="absolute top-4 left-4 z-10 w-10 h-10 app-btn bg-white/90 dark:bg-zinc-900/90 flex items-center justify-center shadow-sm hover:scale-105 transition-transform cursor-pointer"
              aria-label="Back to feed"
            >
              <ArrowLeft className="w-4 h-4 app-icon" />
            </button>

            <div className="w-full max-w-md app-image-card overflow-hidden shadow-lg aspect-[3/4] bg-zinc-900 relative">
              {post.imageUrl ? (
                <img
                  src={post.imageUrl}
                  alt={post.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : post.artworkKind ? (
                <EditorialArtwork kind={post.artworkKind} title={post.title} />
              ) : null}

              <button
                type="button"
                onClick={() => {
                  onFindSimilar(post);
                  onClose();
                }}
                className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3.5 py-2 app-btn bg-white/90 dark:bg-zinc-900/90 text-zinc-900 dark:text-white text-xs font-semibold shadow-md hover:scale-105 transition-transform cursor-pointer"
                aria-label="Visual similarity search"
              >
                <Search className="w-3.5 h-3.5 app-icon" />
                <span>Find similar</span>
              </button>
            </div>
          </div>

          {/* Right Info, Tags, Actions, Comments */}
          <div className="lg:col-span-6 p-5 sm:p-7 flex flex-col justify-between max-h-[82vh] overflow-y-auto">
            <div>
              {/* Action Toolbar (Like, Comment, Share, More Menu, Save) */}
              <div className="flex items-center justify-between gap-3 relative">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onToggleLike(post.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 app-btn text-xs font-semibold transition-colors cursor-pointer ${
                      isLiked
                        ? 'bg-rose-500/10 text-rose-500'
                        : 'hover:bg-zinc-500/10'
                    }`}
                    aria-label="Like pin"
                  >
                    <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : 'app-icon'}`} />
                    {!hideCounts && (
                      <span className="font-mono-tabular">{displayLikes}</span>
                    )}
                  </button>

                  <a
                    href="#pin-comments"
                    className="inline-flex items-center gap-1.5 px-3 py-2 app-btn text-xs font-semibold hover:bg-zinc-500/10"
                    aria-label="Jump to comments"
                  >
                    <MessageCircle className="w-4 h-4 app-icon" />
                    <span className="font-mono-tabular">{post.comments.length}</span>
                  </a>

                  <button
                    type="button"
                    onClick={handleShare}
                    className="inline-flex items-center gap-1.5 px-3 py-2 app-btn text-xs font-semibold hover:bg-zinc-500/10 cursor-pointer"
                    aria-label="Share pin"
                  >
                    {copiedShare ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-500" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <Share2 className="w-4 h-4 app-icon" />
                    )}
                  </button>

                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setMenuOpen((v) => !v)}
                      className="p-2 app-btn hover:bg-zinc-500/10 cursor-pointer"
                      aria-label="More pin options"
                      aria-expanded={menuOpen}
                    >
                      <MoreHorizontal className="w-4 h-4 app-icon" />
                    </button>

                    {menuOpen && (
                      <div className="absolute left-0 top-11 z-30 w-52 app-modal shadow-xl py-1.5 text-sm">
                        {post.imageUrl && (
                          <button
                            type="button"
                            onClick={handleDownload}
                            className="w-full px-4 py-2 text-left flex items-center gap-2.5 hover:bg-zinc-500/10 cursor-pointer"
                          >
                            <Download className="w-4 h-4 app-icon" />
                            <span>Download image</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setBoardPickerOpen((v) => !v);
                            setMenuOpen(false);
                          }}
                          className="w-full px-4 py-2 text-left flex items-center gap-2.5 hover:bg-zinc-500/10 cursor-pointer"
                        >
                          <Bookmark className="w-4 h-4 app-icon" />
                          <span>Add to board...</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onSeeMoreLikeThis(post);
                            setMenuOpen(false);
                          }}
                          className="w-full px-4 py-2 text-left flex items-center gap-2.5 hover:bg-zinc-500/10 cursor-pointer"
                        >
                          <ThumbsUp className="w-4 h-4 text-emerald-500" />
                          <span>See more like this</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onSeeLessLikeThis(post);
                            setMenuOpen(false);
                          }}
                          className="w-full px-4 py-2 text-left flex items-center gap-2.5 hover:bg-zinc-500/10 cursor-pointer"
                        >
                          <ThumbsDown className="w-4 h-4 text-amber-500" />
                          <span>See less like this</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setReported(true);
                            setMenuOpen(false);
                          }}
                          className="w-full px-4 py-2 text-left text-rose-500 hover:bg-zinc-500/10 cursor-pointer"
                        >
                          {reported ? 'Reported' : 'Report Pin'}
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onToggleSave(post.id)}
                    style={isSaved ? undefined : { backgroundColor: accentColor }}
                    className={`px-5 py-2 app-btn text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isSaved
                        ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-900'
                        : 'text-white hover:brightness-110'
                    }`}
                  >
                    {isSaved ? 'Saved' : 'Save'}
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="hidden lg:flex p-2 app-btn hover:bg-zinc-500/10 cursor-pointer"
                    aria-label="Close detail"
                  >
                    <X className="w-4 h-4 app-icon" />
                  </button>
                </div>
              </div>

              {/* Add to Board inline drawer */}
              {boardPickerOpen && (
                <div className="mt-4 p-4 rounded-2xl bg-zinc-50 dark:bg-[#191C25] border border-zinc-200 dark:border-white/10">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-200">
                      Save to board
                    </span>
                    <button
                      type="button"
                      onClick={() => setBoardPickerOpen(false)}
                      className="text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
                    >
                      Done
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {boards.map((board) => {
                      const inBoard = board.postIds.includes(post.id);
                      return (
                        <button
                          key={board.id}
                          type="button"
                          onClick={() => onAddToBoard(post.id, board.id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                            inBoard
                              ? 'bg-indigo-600 text-white'
                              : 'bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-white/10 hover:border-indigo-500'
                          }`}
                        >
                          {inBoard ? `✓ ${board.title}` : board.title}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Creator Row */}
              {creator && (
                <div className="mt-6 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      onOpenCreator(creator.id);
                      onClose();
                    }}
                    className="flex items-center gap-3 text-left group/creator cursor-pointer"
                  >
                    {creator.avatarUrl ? (
                      <img
                        src={creator.avatarUrl}
                        alt={creator.displayName}
                        referrerPolicy="no-referrer"
                        className="w-10 h-10 rounded-full object-cover"
                      />
                    ) : (
                      <div
                        className={`w-10 h-10 rounded-full bg-gradient-to-br ${creator.avatarGradient} text-white text-xs font-bold flex items-center justify-center`}
                      >
                        {creator.avatarInitials}
                      </div>
                    )}
                    <div>
                      <p className="text-sm font-semibold group-hover/creator:underline">
                        {creator.displayName}
                      </p>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400">
                        @{creator.handle} · {creator.followers.toLocaleString()} followers
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleFollow(creator.id)}
                    className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                      isFollowingCreator
                        ? 'bg-zinc-200 dark:bg-white/10 text-zinc-900 dark:text-white'
                        : 'bg-indigo-600 text-white hover:bg-indigo-500'
                    }`}
                  >
                    {isFollowingCreator ? 'Following' : 'Follow'}
                  </button>
                </div>
              )}

              {/* Title & Description */}
              <div className="mt-5">
                <h2 className="text-xl font-bold tracking-tight">{post.title}</h2>
                <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                  {post.description}
                </p>
              </div>

              {/* Color Swatches & Auto-Generated Visual Keywords */}
              <div className="mt-5 pt-4 border-t border-zinc-200 dark:border-white/10">
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                    <span>
                      {post.tagSource === 'local-visual-analysis'
                        ? 'Visual tags (client palette analysis + keywords)'
                        : 'Visual keywords & aesthetic tags'}
                    </span>
                  </span>
                  <div className="flex items-center gap-1.5">
                    {post.dominantColors.map((hex) => (
                      <span
                        key={hex}
                        title={hex}
                        className="w-4 h-4 rounded-full border border-black/15 dark:border-white/20"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {post.tags.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => {
                        onTagClick(tag);
                        onClose();
                      }}
                      className="px-3 py-1 rounded-lg bg-zinc-100 dark:bg-white/[0.06] hover:bg-indigo-500/15 hover:text-indigo-600 dark:hover:text-indigo-300 text-xs font-medium transition-colors cursor-pointer"
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>

              {/* Shoppable Suggestion */}
              {post.shoppable && (
                <div className="mt-5 p-3.5 rounded-2xl bg-zinc-50 dark:bg-[#191C25] border border-zinc-200 dark:border-white/10 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                      <ShoppingBag className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold truncate">
                        {post.shoppable.itemName}
                      </p>
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                        {post.shoppable.brand} · Matched via visual keywords
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-bold font-mono-tabular shrink-0">
                    {post.shoppable.price}
                  </span>
                </div>
              )}

              {/* Comments Section */}
              <div id="pin-comments" className="mt-6 pt-4 border-t border-zinc-200 dark:border-white/10">
                <h3 className="text-sm font-semibold mb-3">
                  {post.comments.length} {post.comments.length === 1 ? 'Comment' : 'Comments'}
                </h3>

                {post.comments.length === 0 ? (
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-3">
                    No comments yet. Share your thoughts on this look.
                  </p>
                ) : (
                  <div className="space-y-3 mb-4">
                    {post.comments.map((comment) => (
                      <div key={comment.id} className="flex items-start gap-2.5 text-xs">
                        <div className="w-7 h-7 rounded-full bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 font-bold flex items-center justify-center shrink-0">
                          {comment.authorName.slice(0, 1).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <span className="font-semibold mr-1.5">{comment.authorName}</span>
                          <span className="text-zinc-600 dark:text-zinc-300">{comment.text}</span>
                          <div className="mt-0.5 text-[11px] text-zinc-400">{comment.createdAt}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {allowComments ? (
                  <form onSubmit={handleCommentSubmit} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      placeholder="Add a comment..."
                      aria-label="Add a comment"
                      className="flex-1 px-4 py-2.5 app-input focus:border-indigo-500 text-xs outline-none"
                    />
                    <button
                      type="submit"
                      disabled={!commentText.trim()}
                      className="px-4 py-2.5 app-btn bg-indigo-600 text-white text-xs font-semibold disabled:opacity-40 hover:bg-indigo-500 transition-colors cursor-pointer"
                    >
                      Post
                    </button>
                  </form>
                ) : (
                  <p className="text-xs opacity-65">Comments are turned off in your Settings.</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Visually Similar Strip */}
        <div className="p-5 sm:p-7 border-t border-zinc-400/20 bg-zinc-50/60 dark:bg-[#0F1117]">
          <h3 className="text-sm font-semibold mb-4">More visually similar inspiration</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
            {similarPosts.map((sim) => (
              <button
                key={sim.id}
                type="button"
                onClick={() => onSelectPost(sim)}
                className="group text-left app-image-card overflow-hidden bg-zinc-200 dark:bg-zinc-900 aspect-[3/4] relative cursor-pointer"
              >
                {sim.imageUrl ? (
                  <img
                    src={sim.imageUrl}
                    alt={sim.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                  />
                ) : sim.artworkKind ? (
                  <EditorialArtwork kind={sim.artworkKind} title={sim.title} />
                ) : null}
                <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-black/80 to-transparent">
                  <p className="text-[11px] font-medium text-white truncate">{sim.title}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
