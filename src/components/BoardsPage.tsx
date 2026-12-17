import { useState } from 'react';
import {
  ArrowLeft,
  Check,
  Image as ImageIcon,
  Lock,
  Plus,
  Search,
  Share2,
  Trash2,
} from 'lucide-react';
import type { Board, CreatorProfile, VisualPost } from '../types/afflatus';
import { EditorialArtwork } from './EditorialArtwork';

interface BoardsPageProps {
  boards: Board[];
  allPosts: VisualPost[];
  currentUser: CreatorProfile;
  accentColor: string;
  onCreateBoard: (title: string, kind: Board['kind'], isPrivate: boolean) => void;
  onRemoveFromBoard: (postId: string, boardId: string) => void;
  onOpenPost: (post: VisualPost) => void;
}

export function BoardsPage({
  boards,
  allPosts,
  currentUser,
  accentColor,
  onCreateBoard,
  onRemoveFromBoard,
  onOpenPost,
}: BoardsPageProps) {
  const [tab, setTab] = useState<'all' | 'board' | 'album' | 'moodboard'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBoardId, setSelectedBoardId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newKind, setNewKind] = useState<Board['kind']>('board');
  const [newPrivate, setNewPrivate] = useState(false);
  const [copiedProfile, setCopiedProfile] = useState(false);

  const selectedBoard = boards.find((b) => b.id === selectedBoardId) ?? null;

  const filteredBoards = boards.filter((b) => {
    if (tab !== 'all' && b.kind !== tab) return false;
    if (searchTerm.trim() && !b.title.toLowerCase().includes(searchTerm.toLowerCase())) {
      return false;
    }
    return true;
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onCreateBoard(newTitle.trim(), newKind, newPrivate);
    setNewTitle('');
    setNewPrivate(false);
    setCreateOpen(false);
  };

  const handleShareProfile = async () => {
    try {
      await navigator.clipboard?.writeText(window.location.href);
    } catch {
      // ignore
    }
    setCopiedProfile(true);
    setTimeout(() => setCopiedProfile(false), 2000);
  };

  if (selectedBoard) {
    const boardPosts = allPosts.filter((p) => selectedBoard.postIds.includes(p.id));
    return (
      <div className="min-h-screen pb-24 md:pb-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
          <button
            type="button"
            onClick={() => setSelectedBoardId(null)}
            className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-500 hover:text-zinc-900 dark:hover:text-white mb-5 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to saved boards</span>
          </button>

          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-zinc-200 dark:border-white/[0.08]">
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold tracking-tight">{selectedBoard.title}</h1>
                {selectedBoard.isPrivate && (
                  <Lock className="w-4 h-4 text-zinc-400" aria-label="Private board" />
                )}
              </div>
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400 font-mono-tabular">
                {boardPosts.length} {boardPosts.length === 1 ? 'Pin' : 'Pins'} · Updated{' '}
                {selectedBoard.updatedAt}
              </p>
            </div>
          </div>

          {boardPosts.length === 0 ? (
            <div className="py-20 text-center">
              <p className="text-sm text-zinc-500">
                No pins saved to this board yet. Open any post and use “Add to board...” to curate it here.
              </p>
            </div>
          ) : (
            <div className="pt-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
              {boardPosts.map((post) => (
                <div
                  key={post.id}
                  className="group relative app-image-card overflow-hidden bg-zinc-100 dark:bg-[#16181F]"
                >
                  <button
                    type="button"
                    onClick={() => onOpenPost(post)}
                    className="block w-full aspect-[3/4] cursor-pointer"
                  >
                    {post.imageUrl ? (
                      <img
                        src={post.imageUrl}
                        alt={post.title}
                        className="w-full h-full object-cover"
                      />
                    ) : post.artworkKind ? (
                      <EditorialArtwork kind={post.artworkKind} title={post.title} />
                    ) : null}
                  </button>
                  <div className="p-3 flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold truncate">{post.title}</p>
                    <button
                      type="button"
                      onClick={() => onRemoveFromBoard(post.id, selectedBoard.id)}
                      aria-label={`Remove ${post.title} from ${selectedBoard.title}`}
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-24 md:pb-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {/* Top Search your Pins bar */}
        <div className="relative max-w-2xl mb-7">
          <Search className="w-4 h-4 app-icon absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search your Pins and boards..."
            aria-label="Search your Pins and boards"
            className="w-full pl-11 pr-4 py-2.5 app-input focus:border-indigo-500 text-sm outline-none"
          />
        </div>

        {/* Header Row */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <h1 className="text-2xl font-bold tracking-tight" style={{ color: 'var(--app-bg-fg)' }}>
            Your saved ideas
          </h1>

          <div className="flex items-center gap-3">
            {currentUser.avatarUrl ? (
              <img
                src={currentUser.avatarUrl}
                alt={currentUser.displayName}
                className="w-9 h-9 rounded-full object-cover"
              />
            ) : null}
            <div className="text-xs mr-2">
              <p className="font-semibold" style={{ color: 'var(--app-bg-fg)' }}>
                {currentUser.handle}
              </p>
              <p style={{ color: 'var(--app-bg-fg-muted)' }}>
                {currentUser.followers} followers · {currentUser.following} following
              </p>
            </div>
            <button
              type="button"
              onClick={handleShareProfile}
              className="px-4 py-2 app-btn app-card text-xs font-semibold inline-flex items-center gap-1.5 hover:opacity-90 cursor-pointer"
            >
              {copiedProfile ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Share2 className="w-3.5 h-3.5 app-icon" />}
              <span>{copiedProfile ? 'Copied link' : 'Share profile'}</span>
            </button>
          </div>
        </div>

        {/* Tabs + Create Button */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-zinc-200 dark:border-white/[0.08]">
          <div className="flex items-center gap-6 text-sm font-medium">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'board', label: 'Boards' },
                { id: 'album', label: 'Albums' },
                { id: 'moodboard', label: 'Mood boards' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`pb-1.5 border-b-2 transition-colors cursor-pointer ${
                  tab === item.id
                    ? 'border-zinc-900 dark:border-white text-zinc-900 dark:text-white font-semibold'
                    : 'border-transparent text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            style={{ backgroundColor: accentColor }}
            className="px-4 py-2 app-btn text-xs font-semibold text-white inline-flex items-center gap-1.5 hover:brightness-110 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create</span>
          </button>
        </div>

        {/* Create Board Inline Panel */}
        {createOpen && (
          <form
            onSubmit={handleCreate}
            className="mt-5 p-5 app-panel shadow-lg space-y-4 max-w-lg"
          >
            <h2 className="text-sm font-bold">Create new collection</h2>
            <div>
              <label
                htmlFor="board-title-input"
                className="block text-xs font-medium opacity-70 mb-1"
              >
                Collection name
              </label>
              <input
                id="board-title-input"
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g., Tokyo Monochrome Capsule"
                className="w-full px-3.5 py-2 app-input text-sm outline-none"
                autoFocus
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-1.5">
                {(['board', 'album', 'moodboard'] as const).map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setNewKind(k)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize cursor-pointer ${
                      newKind === k
                        ? 'bg-indigo-600 text-white'
                        : 'bg-zinc-100 dark:bg-[#1B1E28] text-zinc-600 dark:text-zinc-300'
                    }`}
                  >
                    {k === 'moodboard' ? 'Mood board' : k}
                  </button>
                ))}
              </div>

              <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={newPrivate}
                  onChange={(e) => setNewPrivate(e.target.checked)}
                  className="rounded"
                />
                <span>Keep private</span>
              </label>
            </div>

            <div className="flex items-center gap-2 justify-end">
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="px-4 py-2 rounded-lg text-xs font-medium text-zinc-500 hover:bg-zinc-100 dark:hover:bg-white/5 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!newTitle.trim()}
                style={{ backgroundColor: accentColor }}
                className="px-4 py-2 rounded-lg text-xs font-semibold text-white disabled:opacity-40 cursor-pointer"
              >
                Create board
              </button>
            </div>
          </form>
        )}

        {/* Boards Grid */}
        <div className="pt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredBoards.map((board) => {
            const coverPosts = board.postIds
              .map((id) => allPosts.find((p) => p.id === id))
              .filter((p): p is VisualPost => Boolean(p));

            return (
              <button
                key={board.id}
                type="button"
                onClick={() => setSelectedBoardId(board.id)}
                className="group text-left cursor-pointer"
              >
                <div className="h-44 app-image-card overflow-hidden bg-zinc-100 dark:bg-[#16181F] grid grid-cols-3 gap-0.5 group-hover:border-indigo-500/60 transition-colors">
                  {coverPosts.length === 0 ? (
                    <div className="col-span-3 flex items-center justify-center text-zinc-400">
                      <ImageIcon className="w-7 h-7" />
                    </div>
                  ) : (
                    [0, 1, 2].map((idx) => {
                      const p = coverPosts[idx];
                      return (
                        <div
                          key={idx}
                          className="bg-zinc-200 dark:bg-zinc-900 overflow-hidden h-full"
                        >
                          {p?.imageUrl ? (
                            <img
                              src={p.imageUrl}
                              alt={p.title}
                              className="w-full h-full object-cover"
                            />
                          ) : p?.artworkKind ? (
                            <EditorialArtwork kind={p.artworkKind} title={p.title} />
                          ) : null}
                        </div>
                      );
                    })
                  )}
                </div>

                <div className="mt-2.5 px-1 flex items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold flex items-center gap-1.5">
                      <span>{board.title}</span>
                      {board.isPrivate && <Lock className="w-3.5 h-3.5 text-zinc-400" />}
                    </h3>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 font-mono-tabular">
                      {board.postIds.length} Pins · {board.updatedAt}
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
