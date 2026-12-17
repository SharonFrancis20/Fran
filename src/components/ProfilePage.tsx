import { useState } from 'react';
import {
  Archive,
  BadgeCheck,
  Bookmark,
  FolderKanban,
  Grid3X3,
  MessageCircle,
  Plus,
  Sparkles,
} from 'lucide-react';
import type {
  CreatorProfile,
  PageId,
  UserPreferencesSignals,
  VisualPost,
} from '../types/afflatus';
import { EditorialArtwork } from './EditorialArtwork';

interface ProfilePageProps {
  profile: CreatorProfile;
  isCurrentUser: boolean;
  allPosts: VisualPost[];
  signals: UserPreferencesSignals;
  accentColor: string;
  onNavigate: (page: PageId) => void;
  onOpenPost: (post: VisualPost) => void;
  onEditProfile: () => void;
  onUpdateNote: (note: string) => void;
  onToggleFollow: (creatorId: string) => void;
  onMessageCreator: (creatorId: string) => void;
  onReturnToMyProfile: () => void;
}

export function ProfilePage({
  profile,
  isCurrentUser,
  allPosts,
  signals,
  accentColor,
  onNavigate,
  onOpenPost,
  onEditProfile,
  onUpdateNote,
  onToggleFollow,
  onMessageCreator,
  onReturnToMyProfile,
}: ProfilePageProps) {
  const [activeTab, setActiveTab] = useState<'posts' | 'saved' | 'portfolio'>('posts');
  const [archiveMode, setArchiveMode] = useState(false);
  const [editingNote, setEditingNote] = useState(false);
  const [noteDraft, setNoteDraft] = useState(profile.note ?? '');

  const userPosts = allPosts.filter((p) => {
    if (p.creatorId !== profile.id) return false;
    if (archiveMode) return p.visibility === 'private';
    return p.visibility !== 'private' || isCurrentUser;
  });

  const savedPosts = allPosts.filter((p) => signals.savedPostIds.includes(p.id));
  const isFollowing = signals.followingIds.includes(profile.id);

  const visibleGridPosts = activeTab === 'posts' ? userPosts : savedPosts;

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateNote(noteDraft.trim());
    setEditingNote(false);
  };

  return (
    <div className="min-h-screen pb-24 md:pb-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10">
        {!isCurrentUser && (
          <div className="mb-5">
            <button
              type="button"
              onClick={onReturnToMyProfile}
              className="text-xs font-medium text-indigo-500 hover:underline cursor-pointer"
            >
              ← Back to my profile
            </button>
          </div>
        )}

        {/* Profile Header (matching Page 3 & Page 1 Creator Profile) */}
        <section className="flex flex-col sm:flex-row items-center sm:items-start gap-6 sm:gap-10 pb-8">
          {/* Avatar + Floating Note Bubble */}
          <div className="relative shrink-0 pt-5">
            {isCurrentUser && (
              <div className="absolute -top-2 left-1/2 -translate-x-1/2 z-10">
                {editingNote ? (
                  <form
                    onSubmit={handleSaveNote}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-zinc-800 text-white border border-white/15 shadow-lg"
                  >
                    <input
                      type="text"
                      value={noteDraft}
                      onChange={(e) => setNoteDraft(e.target.value)}
                      placeholder="Note..."
                      maxLength={40}
                      className="w-32 bg-transparent text-[11px] outline-none"
                      autoFocus
                    />
                    <button type="submit" className="text-[10px] font-semibold text-indigo-400 cursor-pointer">
                      Save
                    </button>
                  </form>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setNoteDraft(profile.note ?? '');
                      setEditingNote(true);
                    }}
                    className="px-3 py-1 rounded-full bg-zinc-100 dark:bg-[#232632] text-zinc-700 dark:text-zinc-200 border border-black/10 dark:border-white/10 text-[11px] shadow-md whitespace-nowrap max-w-[175px] truncate hover:border-indigo-500 cursor-pointer"
                    title="Update profile note"
                  >
                    {profile.note || 'Note...'}
                  </button>
                )}
              </div>
            )}

            {profile.avatarUrl ? (
              <img
                src={profile.avatarUrl}
                alt={profile.displayName}
                className="w-28 h-28 sm:w-32 sm:h-32 rounded-full object-cover border-2 border-zinc-200 dark:border-white/15 shadow-md"
              />
            ) : (
              <div
                className={`w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-gradient-to-br ${profile.avatarGradient} text-white text-3xl font-bold flex items-center justify-center border-2 border-white/15 shadow-md`}
              >
                {profile.avatarInitials}
              </div>
            )}
          </div>

          {/* Handle, Stats, Bio */}
          <div className="flex-1 text-center sm:text-left min-w-0">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
              <h1 className="text-xl font-bold tracking-tight flex items-center gap-1.5">
                <span>{profile.handle}</span>
                {profile.verified && <BadgeCheck className="w-4 h-4 text-sky-500" />}
              </h1>
              <span className="text-xs text-zinc-500 dark:text-zinc-400">
                {profile.role}
              </span>
            </div>

            <p className="text-sm font-medium mt-1" style={{ color: 'var(--app-bg-fg)' }}>
              {profile.displayName}
            </p>

            {/* Tabular stats */}
            <div className="mt-3 flex items-center justify-center sm:justify-start gap-6 text-sm">
              <span>
                <strong className="font-mono-tabular">{userPosts.length}</strong>{' '}
                <span style={{ color: 'var(--app-bg-fg-muted)' }}>posts</span>
              </span>
              <span>
                <strong className="font-mono-tabular">
                  {(profile.followers + (!isCurrentUser && isFollowing ? 1 : 0)).toLocaleString()}
                </strong>{' '}
                <span style={{ color: 'var(--app-bg-fg-muted)' }}>followers</span>
              </span>
              <span>
                <strong className="font-mono-tabular">
                  {isCurrentUser ? signals.followingIds.length + 121 : profile.following}
                </strong>{' '}
                <span style={{ color: 'var(--app-bg-fg-muted)' }}>following</span>
              </span>
            </div>

            <p
              className="mt-3 text-sm whitespace-pre-line leading-relaxed max-w-lg mx-auto sm:mx-0"
              style={{ color: 'var(--app-bg-fg)' }}
            >
              {profile.bio}
            </p>

            {/* Aesthetic DNA strip */}
            <div
              className="mt-3 flex items-center justify-center sm:justify-start gap-2 text-xs flex-wrap"
              style={{ color: 'var(--app-bg-fg-muted)' }}
            >
              <Sparkles className="w-3.5 h-3.5 app-icon" />
              <span>Aesthetic DNA:</span>
              {(isCurrentUser ? signals.preferredAesthetics : profile.aesthetics).map(
                (item, idx, arr) => (
                  <span key={item}>
                    <strong className="font-medium" style={{ color: 'var(--app-bg-fg)' }}>
                      {item}
                    </strong>
                    {idx < arr.length - 1 && <span className="ml-2">·</span>}
                  </span>
                )
              )}
            </div>

            {/* Action Buttons */}
            <div className="mt-5 flex flex-wrap items-center justify-center sm:justify-start gap-3">
              {isCurrentUser ? (
                <>
                  <button
                    type="button"
                    onClick={onEditProfile}
                    className="px-6 py-2 app-btn app-card text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
                  >
                    Edit profile
                  </button>
                  <button
                    type="button"
                    onClick={() => setArchiveMode((v) => !v)}
                    className={`px-6 py-2 app-btn text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                      archiveMode
                        ? 'bg-indigo-600 text-white'
                        : 'app-card hover:opacity-90'
                    }`}
                  >
                    <Archive className="w-3.5 h-3.5 app-icon" />
                    <span>{archiveMode ? 'Viewing archive' : 'View archive'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('boards')}
                    className="px-5 py-2 app-btn app-card text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
                  >
                    Manage boards
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => onMessageCreator(profile.id)}
                    className="px-6 py-2 app-btn app-card text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <MessageCircle className="w-3.5 h-3.5 app-icon" />
                    <span>Message</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleFollow(profile.id)}
                    style={isFollowing ? undefined : { backgroundColor: accentColor }}
                    className={`px-6 py-2 app-btn text-xs font-semibold transition-colors cursor-pointer ${
                      isFollowing
                        ? 'app-card'
                        : 'text-white hover:brightness-110'
                    }`}
                  >
                    {isFollowing ? 'Following' : 'Follow'}
                  </button>
                </>
              )}
            </div>
          </div>
        </section>

        {/* Profile Tabs */}
        <div
          role="tablist"
          aria-label="Profile sections"
          className="border-t border-zinc-400/20 flex items-center justify-center gap-10"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'posts'}
            onClick={() => setActiveTab('posts')}
            className={`py-3.5 inline-flex items-center gap-2 text-xs font-semibold border-t-2 -mt-px transition-colors cursor-pointer ${
              activeTab === 'posts'
                ? 'border-zinc-900 dark:border-white text-zinc-900 dark:text-white'
                : 'border-transparent text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
            }`}
          >
            <Grid3X3 className="w-4 h-4" />
            <span>{archiveMode ? 'Archive' : 'Posts'}</span>
          </button>

          {isCurrentUser && (
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'saved'}
              onClick={() => setActiveTab('saved')}
              className={`py-3.5 inline-flex items-center gap-2 text-xs font-semibold border-t-2 -mt-px transition-colors cursor-pointer ${
                activeTab === 'saved'
                  ? 'border-zinc-900 dark:border-white text-zinc-900 dark:text-white'
                  : 'border-transparent text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
              }`}
            >
              <Bookmark className="w-4 h-4" />
              <span>Saved</span>
            </button>
          )}

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'portfolio'}
            onClick={() => setActiveTab('portfolio')}
            className={`py-3.5 inline-flex items-center gap-2 text-xs font-semibold border-t-2 -mt-px transition-colors cursor-pointer ${
              activeTab === 'portfolio'
                ? 'border-zinc-900 dark:border-white text-zinc-900 dark:text-white'
                : 'border-transparent text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
            }`}
          >
            <FolderKanban className="w-4 h-4" />
            <span>Portfolio</span>
          </button>
        </div>

        {/* Tab Panels */}
        {activeTab === 'portfolio' ? (
          <div className="pt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {profile.portfolioCollections.map((col) => {
              const coverPost = allPosts.find((p) => p.id === col.postIds[0]);
              return (
                <button
                  key={col.id}
                  type="button"
                  onClick={() => coverPost && onOpenPost(coverPost)}
                  className="group text-left app-image-card overflow-hidden bg-white dark:bg-[#14161D] hover:border-indigo-500/60 transition-colors cursor-pointer"
                >
                  <div className="aspect-[3/4] bg-zinc-900 relative overflow-hidden">
                    {coverPost?.imageUrl ? (
                      <img
                        src={coverPost.imageUrl}
                        alt={col.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : coverPost?.artworkKind ? (
                      <EditorialArtwork kind={coverPost.artworkKind} title={col.title} />
                    ) : (
                      <div className="w-full h-full bg-zinc-800" />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                    <div className="absolute bottom-3 left-3 right-3 text-white">
                      <p className="text-xs font-semibold leading-snug">{col.title}</p>
                      <p className="text-[11px] text-zinc-300 mt-0.5 truncate">
                        {col.subtitle}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        ) : visibleGridPosts.length === 0 ? (
          <div className="py-20 text-center">
            <p className="text-sm" style={{ color: 'var(--app-bg-fg-muted)' }}>
              {activeTab === 'posts'
                ? 'You have not uploaded any images yet.'
                : 'No saved inspiration pins yet.'}
            </p>
            <button
              type="button"
              onClick={() => onNavigate(activeTab === 'posts' ? 'drop' : 'home')}
              className="mt-4 px-5 py-2 app-btn bg-indigo-600 text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-indigo-500 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{activeTab === 'posts' ? 'Upload an image' : 'Explore feed'}</span>
            </button>
          </div>
        ) : (
          <div className="pt-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {visibleGridPosts.map((post) => (
              <button
                key={post.id}
                type="button"
                onClick={() => onOpenPost(post)}
                className="group relative aspect-[3/4] app-image-card overflow-hidden bg-zinc-100 dark:bg-[#16181F] cursor-pointer text-left"
              >
                {post.imageUrl ? (
                  <img
                    src={post.imageUrl}
                    alt={post.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : post.artworkKind ? (
                  <EditorialArtwork kind={post.artworkKind} title={post.title} />
                ) : null}
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3">
                  <div>
                    <p className="text-xs font-semibold text-white line-clamp-1">
                      {post.title}
                    </p>
                    <p className="text-[11px] text-zinc-300">{post.category}</p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
