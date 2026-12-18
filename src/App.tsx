import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Plus } from 'lucide-react';
import type {
  ActivityNotification,
  AppearanceSettings,
  Board,
  CreatorProfile,
  DirectMessageThread,
  FollowRequest,
  PageId,
  UserPreferencesSignals,
  VisualPost,
} from './types/afflatus';
import {
  CURRENT_USER_ID,
  DEFAULT_APPEARANCE,
  DEFAULT_PREFERENCES,
  SEED_BOARDS,
  SEED_CREATORS,
  SEED_FOLLOW_REQUESTS,
  SEED_NOTIFICATIONS,
  SEED_POSTS,
  SEED_THREADS,
} from './data/seedData';
import { computeAppearanceTokens } from './utils/appearance';
import { normalizeTag } from './utils/recommendation';
import { SidebarNav } from './components/SidebarNav';
import { HomePage } from './components/HomePage';
import { SearchPage } from './components/SearchPage';
import { DropPage } from './components/DropPage';
import { ProfilePage } from './components/ProfilePage';
import { BoardsPage } from './components/BoardsPage';
import { SettingsPage } from './components/SettingsPage';
import { PinDetailModal } from './components/PinDetailModal';
import { DataModeNotice } from './components/DataModeNotice';
import {
  EditProfileModal,
  MessagesDrawer,
  NotificationsPanel,
} from './components/DrawersAndModals';

const STORAGE_KEY = 'afflatus_app_state_v1';

interface PersistedState {
  posts: VisualPost[];
  creators: Record<string, CreatorProfile>;
  boards: Board[];
  signals: UserPreferencesSignals;
  appearance: AppearanceSettings;
  followRequests: FollowRequest[];
  notifications: ActivityNotification[];
  threads: DirectMessageThread[];
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (parsed.posts && parsed.creators && parsed.signals && parsed.appearance) {
        return {
          posts: parsed.posts,
          creators: parsed.creators,
          boards: parsed.boards ?? SEED_BOARDS,
          signals: parsed.signals,
          appearance: { ...DEFAULT_APPEARANCE, ...parsed.appearance },
          followRequests: parsed.followRequests ?? SEED_FOLLOW_REQUESTS,
          notifications: parsed.notifications ?? SEED_NOTIFICATIONS,
          threads: parsed.threads ?? SEED_THREADS,
        };
      }
    }
  } catch {
    // Ignore malformed local storage
  }
  return {
    posts: SEED_POSTS,
    creators: SEED_CREATORS,
    boards: SEED_BOARDS,
    signals: DEFAULT_PREFERENCES,
    appearance: DEFAULT_APPEARANCE,
    followRequests: SEED_FOLLOW_REQUESTS,
    notifications: SEED_NOTIFICATIONS,
    threads: SEED_THREADS,
  };
}

export default function App() {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [activePage, setActivePage] = useState<PageId>('home');
  const [viewingCreatorId, setViewingCreatorId] = useState<string>(CURRENT_USER_ID);
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [visualRefPost, setVisualRefPost] = useState<VisualPost | null>(null);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [messagesOpen, setMessagesOpen] = useState(false);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [settingsSection, setSettingsSection] = useState('appearance');
  const [feedbackToast, setFeedbackToast] = useState<{
    message: string;
    undoAction?: () => void;
  } | null>(null);

  const appearanceTokens = useMemo(
    () => computeAppearanceTokens(state.appearance),
    [state.appearance]
  );

  // Sync theme class and global CSS appearance variables on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (state.appearance.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    for (const [key, value] of Object.entries(appearanceTokens.cssVars)) {
      root.style.setProperty(key, value);
    }
  }, [state.appearance.theme, appearanceTokens]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors on large uploaded images
    }
  }, [state]);

  const showToast = (message: string, undoAction?: () => void) => {
    setFeedbackToast({ message, undoAction });
    setTimeout(() => {
      setFeedbackToast((curr) => (curr?.message === message ? null : curr));
    }, 4500);
  };

  const currentUser = state.creators[CURRENT_USER_ID];
  const selectedPost = state.posts.find((p) => p.id === selectedPostId) ?? null;

  const unreadNotifications =
    state.notifications.filter((n) => n.unread).length + state.followRequests.length;
  const unreadMessages = state.threads.reduce((sum, t) => sum + t.unreadCount, 0);

  const recordTagClicks = (tags: string[], weight = 1) => {
    setState((prev) => {
      const nextAffinity = { ...prev.signals.tagAffinity };
      tags.forEach((t) => {
        const norm = normalizeTag(t);
        if (norm) nextAffinity[norm] = (nextAffinity[norm] ?? 0) + weight;
      });
      return {
        ...prev,
        signals: {
          ...prev.signals,
          tagAffinity: nextAffinity,
        },
      };
    });
  };

  const handleOpenPost = (post: VisualPost) => {
    setSelectedPostId(post.id);
    setState((prev) => {
      const viewed = prev.signals.viewedPostIds.includes(post.id)
        ? prev.signals.viewedPostIds
        : [post.id, ...prev.signals.viewedPostIds].slice(0, 40);
      const nextAffinity = { ...prev.signals.tagAffinity };
      post.tags.forEach((t) => {
        const norm = normalizeTag(t);
        if (norm) nextAffinity[norm] = (nextAffinity[norm] ?? 0) + 1;
      });
      return {
        ...prev,
        signals: {
          ...prev.signals,
          viewedPostIds: viewed,
          tagAffinity: nextAffinity,
        },
      };
    });
  };

  const handleToggleLike = (postId: string) => {
    const post = state.posts.find((p) => p.id === postId);
    setState((prev) => {
      const exists = prev.signals.likedPostIds.includes(postId);
      const likedPostIds = exists
        ? prev.signals.likedPostIds.filter((id) => id !== postId)
        : [postId, ...prev.signals.likedPostIds];
      return {
        ...prev,
        signals: { ...prev.signals, likedPostIds },
      };
    });
    if (post) recordTagClicks(post.tags, 1);
  };

  const handleToggleSave = (postId: string) => {
    const post = state.posts.find((p) => p.id === postId);
    const wasSaved = state.signals.savedPostIds.includes(postId);
    setState((prev) => {
      const savedPostIds = wasSaved
        ? prev.signals.savedPostIds.filter((id) => id !== postId)
        : [postId, ...prev.signals.savedPostIds];
      return {
        ...prev,
        signals: { ...prev.signals, savedPostIds },
      };
    });
    if (!wasSaved && post) {
      recordTagClicks(post.tags, 2);
      showToast(`Saved "${post.title}" to your ideas.`);
    }
  };

  const handleAddToBoard = (postId: string, boardId: string) => {
    setState((prev) => {
      const savedPostIds = prev.signals.savedPostIds.includes(postId)
        ? prev.signals.savedPostIds
        : [postId, ...prev.signals.savedPostIds];
      const boards = prev.boards.map((b) => {
        if (b.id !== boardId) return b;
        const exists = b.postIds.includes(postId);
        return {
          ...b,
          updatedAt: 'Just now',
          postIds: exists ? b.postIds.filter((id) => id !== postId) : [postId, ...b.postIds],
        };
      });
      return {
        ...prev,
        boards,
        signals: { ...prev.signals, savedPostIds },
      };
    });
  };

  const handleToggleFollow = (creatorId: string) => {
    if (creatorId === CURRENT_USER_ID) return;
    setState((prev) => {
      const exists = prev.signals.followingIds.includes(creatorId);
      const followingIds = exists
        ? prev.signals.followingIds.filter((id) => id !== creatorId)
        : [...prev.signals.followingIds, creatorId];
      return {
        ...prev,
        signals: { ...prev.signals, followingIds },
      };
    });
  };

  const handleAddComment = (postId: string, text: string) => {
    setState((prev) => ({
      ...prev,
      posts: prev.posts.map((p) =>
        p.id === postId
          ? {
              ...p,
              comments: [
                ...p.comments,
                {
                  id: `c_${Date.now()}`,
                  authorHandle: prev.creators[CURRENT_USER_ID].handle,
                  authorName: prev.creators[CURRENT_USER_ID].displayName,
                  text,
                  createdAt: 'Just now',
                },
              ],
            }
          : p
      ),
    }));
  };

  const handleSeeMoreLikeThis = (post: VisualPost) => {
    const prevBoosted = state.signals.boostedTags;
    const normTags = post.tags.slice(0, 3).map(normalizeTag);
    setState((prev) => ({
      ...prev,
      signals: {
        ...prev.signals,
        boostedTags: Array.from(new Set([...prev.signals.boostedTags, ...normTags])),
      },
    }));
    showToast("Got it! We'll show you more Pins like this.", () => {
      setState((prev) => ({
        ...prev,
        signals: { ...prev.signals, boostedTags: prevBoosted },
      }));
    });
  };

  const handleSeeLessLikeThis = (post: VisualPost) => {
    const prevMuted = state.signals.mutedTags;
    const prevHidden = state.signals.hiddenPostIds;
    const normTags = post.tags.slice(0, 2).map(normalizeTag);
    setState((prev) => ({
      ...prev,
      signals: {
        ...prev.signals,
        mutedTags: Array.from(new Set([...prev.signals.mutedTags, ...normTags])),
        hiddenPostIds: [...prev.signals.hiddenPostIds, post.id],
      },
    }));
    setSelectedPostId(null);
    showToast("Got it! We'll tune down Pins like this.", () => {
      setState((prev) => ({
        ...prev,
        signals: {
          ...prev.signals,
          mutedTags: prevMuted,
          hiddenPostIds: prevHidden,
        },
      }));
    });
  };

  const handleQueryCommit = (query: string) => {
    setSearchQuery(query);
    setState((prev) => ({
      ...prev,
      signals: {
        ...prev.signals,
        searchHistory: [
          query,
          ...prev.signals.searchHistory.filter(
            (q) => q.toLowerCase() !== query.toLowerCase()
          ),
        ].slice(0, 10),
      },
    }));
  };

  const handlePublishDrop = (
    draft: Omit<VisualPost, 'id' | 'creatorId' | 'likes' | 'comments' | 'createdAt'>,
    boardId: string
  ) => {
    const newId = `post_drop_${Date.now()}`;
    const newPost: VisualPost = {
      ...draft,
      id: newId,
      creatorId: CURRENT_USER_ID,
      likes: 1,
      comments: [],
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({
      ...prev,
      posts: [newPost, ...prev.posts],
      boards: prev.boards.map((b) =>
        b.id === boardId
          ? { ...b, updatedAt: 'Just now', postIds: [newId, ...b.postIds] }
          : b
      ),
    }));
    setViewingCreatorId(CURRENT_USER_ID);
    setActivePage('profile');
    showToast(`Published "${newPost.title}" with ${newPost.tags.length} visual keywords.`);
  };

  const handleMessageCreator = (creatorId: string) => {
    const creator = state.creators[creatorId];
    if (!creator) return;
    const existing = state.threads.find((t) => t.creatorId === creatorId);
    if (existing) {
      setActiveThreadId(existing.id);
    } else {
      const newThreadId = `thread_${creatorId}`;
      const newThread: DirectMessageThread = {
        id: newThreadId,
        creatorId,
        handle: creator.handle,
        displayName: creator.displayName,
        avatarInitials: creator.avatarInitials,
        avatarGradient: creator.avatarGradient,
        avatarUrl: creator.avatarUrl,
        unreadCount: 0,
        messages: [],
      };
      setState((prev) => ({
        ...prev,
        threads: [newThread, ...prev.threads],
      }));
      setActiveThreadId(newThreadId);
    }
    setMessagesOpen(true);
  };

  const handleSendMessage = (threadId: string, text: string) => {
    setState((prev) => ({
      ...prev,
      threads: prev.threads.map((t) =>
        t.id === threadId
          ? {
              ...t,
              unreadCount: 0,
              messages: [
                ...t.messages,
                {
                  id: `msg_${Date.now()}`,
                  sender: 'me',
                  text,
                  timestamp: 'Just now',
                },
              ],
            }
          : t
      ),
    }));
  };

  return (
    <div
      data-testid="app-root"
      className="relative min-h-screen app-canvas md:pl-[68px] transition-colors duration-200"
      style={
        appearanceTokens.resolvedBgImageUrl
          ? {
              backgroundImage: `url("${appearanceTokens.resolvedBgImageUrl}")`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              backgroundAttachment: 'fixed',
            }
          : undefined
      }
    >
      {/* Subtle backdrop scrim over gallery images for consistent readability */}
      {appearanceTokens.resolvedBgImageUrl && (
        <div
          aria-hidden="true"
          className={`fixed inset-0 pointer-events-none z-0 ${
            state.appearance.theme === 'dark' ? 'bg-black/30' : 'bg-white/25'
          }`}
        />
      )}

      <div className="relative z-10">
        <SidebarNav
          activePage={activePage}
          theme={state.appearance.theme}
          unreadNotifications={unreadNotifications}
          unreadMessages={unreadMessages}
          currentUser={currentUser}
          onNavigate={(page) => {
            if (page === 'profile') setViewingCreatorId(CURRENT_USER_ID);
            setActivePage(page);
          }}
          onToggleNotifications={() => {
            setNotificationsOpen((v) => !v);
            setState((prev) => ({
              ...prev,
              notifications: prev.notifications.map((n) => ({ ...n, unread: false })),
            }));
          }}
          onToggleMessages={() => setMessagesOpen((v) => !v)}
          onToggleTheme={() =>
            setState((prev) => {
              const nextTheme = prev.appearance.theme === 'dark' ? 'light' : 'dark';
              const nextBg =
                nextTheme === 'light' &&
                prev.appearance.backgroundColor.toUpperCase() === '#0D0E12'
                  ? '#FAFAFA'
                  : nextTheme === 'dark' &&
                    prev.appearance.backgroundColor.toUpperCase() === '#FAFAFA'
                  ? '#0D0E12'
                  : prev.appearance.backgroundColor;
              return {
                ...prev,
                appearance: {
                  ...prev.appearance,
                  theme: nextTheme,
                  backgroundColor: nextBg,
                },
              };
            })
          }
          onOpenSettingsSection={(sec) => {
            setSettingsSection(sec);
            setActivePage('settings');
          }}
        />

        {activePage === 'home' && (
          <HomePage
            posts={state.posts}
            creators={state.creators}
            boards={state.boards}
            signals={state.signals}
            hideCounts={state.appearance.hideLikeAndShareCounts}
            accentColor={state.appearance.accentColor}
            onNavigate={setActivePage}
            onOpenPost={handleOpenPost}
            onToggleLike={handleToggleLike}
            onToggleSave={handleToggleSave}
            onAddToBoard={handleAddToBoard}
            onSeeMoreLikeThis={handleSeeMoreLikeThis}
            onSeeLessLikeThis={handleSeeLessLikeThis}
            onOpenCreator={(cid) => {
              setViewingCreatorId(cid);
              setActivePage('profile');
            }}
            onFindSimilar={(post) => {
              setVisualRefPost(post);
              setActivePage('search');
            }}
            onOpenNotifications={() => setNotificationsOpen(true)}
            onOpenMessages={() => setMessagesOpen(true)}
            onQuickSearch={(q) => {
              handleQueryCommit(q);
              setActivePage('search');
            }}
          />
        )}

        {activePage === 'search' && (
          <SearchPage
            posts={state.posts}
            creators={state.creators}
            boards={state.boards}
            signals={state.signals}
            initialQuery={searchQuery}
            visualRefPost={visualRefPost}
            hideCounts={state.appearance.hideLikeAndShareCounts}
            accentColor={state.appearance.accentColor}
            onQueryCommit={handleQueryCommit}
            onRemoveHistoryItem={(term) =>
              setState((prev) => ({
                ...prev,
                signals: {
                  ...prev.signals,
                  searchHistory: prev.signals.searchHistory.filter((q) => q !== term),
                },
              }))
            }
            onClearHistory={() =>
              setState((prev) => ({
                ...prev,
                signals: { ...prev.signals, searchHistory: [] },
              }))
            }
            onClearVisualRef={() => setVisualRefPost(null)}
            onOpenPost={handleOpenPost}
            onToggleLike={handleToggleLike}
            onToggleSave={handleToggleSave}
            onAddToBoard={handleAddToBoard}
            onSeeMoreLikeThis={handleSeeMoreLikeThis}
            onSeeLessLikeThis={handleSeeLessLikeThis}
            onToggleFollow={handleToggleFollow}
            onOpenCreator={(cid) => {
              setViewingCreatorId(cid);
              setActivePage('profile');
            }}
          />
        )}

        {activePage === 'drop' && (
          <DropPage
            boards={state.boards}
            accentColor={state.appearance.accentColor}
            onPublishDrop={handlePublishDrop}
            onCancel={() => setActivePage('home')}
          />
        )}

        {activePage === 'profile' && (
          <ProfilePage
            profile={state.creators[viewingCreatorId] ?? currentUser}
            isCurrentUser={viewingCreatorId === CURRENT_USER_ID}
            allPosts={state.posts}
            signals={state.signals}
            accentColor={state.appearance.accentColor}
            onNavigate={setActivePage}
            onOpenPost={handleOpenPost}
            onEditProfile={() => setEditProfileOpen(true)}
            onUpdateNote={(note) =>
              setState((prev) => ({
                ...prev,
                creators: {
                  ...prev.creators,
                  [CURRENT_USER_ID]: {
                    ...prev.creators[CURRENT_USER_ID],
                    note,
                  },
                },
              }))
            }
            onToggleFollow={handleToggleFollow}
            onMessageCreator={handleMessageCreator}
            onReturnToMyProfile={() => setViewingCreatorId(CURRENT_USER_ID)}
          />
        )}

        {activePage === 'boards' && (
          <BoardsPage
            boards={state.boards}
            allPosts={state.posts}
            currentUser={currentUser}
            accentColor={state.appearance.accentColor}
            onCreateBoard={(title, kind, isPrivate) => {
              const newBoard: Board = {
                id: `board_${Date.now()}`,
                title,
                kind,
                isPrivate,
                postIds: [],
                updatedAt: 'Just now',
              };
              setState((prev) => ({ ...prev, boards: [newBoard, ...prev.boards] }));
            }}
            onRemoveFromBoard={(postId, boardId) =>
              setState((prev) => ({
                ...prev,
                boards: prev.boards.map((b) =>
                  b.id === boardId
                    ? { ...b, postIds: b.postIds.filter((id) => id !== postId) }
                    : b
                ),
              }))
            }
            onOpenPost={handleOpenPost}
          />
        )}

        {activePage === 'settings' && (
          <SettingsPage
            initialSection={settingsSection}
            currentUser={currentUser}
            appearance={state.appearance}
            signals={state.signals}
            onUpdateAppearance={(patch) =>
              setState((prev) => ({
                ...prev,
                appearance: { ...prev.appearance, ...patch },
              }))
            }
            onUpdateProfile={(patch) =>
              setState((prev) => ({
                ...prev,
                creators: {
                  ...prev.creators,
                  [CURRENT_USER_ID]: { ...prev.creators[CURRENT_USER_ID], ...patch },
                },
              }))
            }
            onToggleAesthetic={(tag) =>
              setState((prev) => {
                const exists = prev.signals.preferredAesthetics.includes(tag);
                const preferredAesthetics = exists
                  ? prev.signals.preferredAesthetics.filter((t) => t !== tag)
                  : [...prev.signals.preferredAesthetics, tag];
                return {
                  ...prev,
                  signals: { ...prev.signals, preferredAesthetics },
                };
              })
            }
            onResetPersonalization={() => {
              setState((prev) => ({
                ...prev,
                signals: DEFAULT_PREFERENCES,
              }));
              showToast('Personalization signals reset to default aesthetic profile.');
            }}
          />
        )}

        {/* Bottom-left circular '+' Drop button positioned cleanly outside left sidebar rail */}
        {activePage !== 'drop' && (
          <button
            type="button"
            onClick={() => setActivePage('drop')}
            aria-label="Create new drop"
            title="Create new drop"
            data-testid="floating-drop-button"
            style={{
              borderRadius: '50%',
              backgroundColor: 'var(--app-surface-solid)',
              borderWidth: '1px',
              borderStyle: 'solid',
              borderColor: 'var(--app-border-color)',
            }}
            className="fixed left-4 bottom-18 md:left-[88px] md:bottom-6 z-30 w-12 h-12 rounded-full shadow-lg flex items-center justify-center hover:scale-105 hover:shadow-xl transition-all duration-200 cursor-pointer backdrop-blur-md"
          >
            <Plus className="w-6 h-6 app-icon" strokeWidth={2.25} />
          </button>
        )}

        {selectedPost && (
          <PinDetailModal
            post={selectedPost}
            allPosts={state.posts}
            creators={state.creators}
            boards={state.boards}
            isLiked={state.signals.likedPostIds.includes(selectedPost.id)}
            isSaved={state.signals.savedPostIds.includes(selectedPost.id)}
            isFollowingCreator={state.signals.followingIds.includes(selectedPost.creatorId)}
            hideCounts={state.appearance.hideLikeAndShareCounts}
            allowComments={state.appearance.allowCommentsFrom !== 'off'}
            accentColor={state.appearance.accentColor}
            onClose={() => setSelectedPostId(null)}
            onSelectPost={handleOpenPost}
            onToggleLike={handleToggleLike}
            onToggleSave={handleToggleSave}
            onAddToBoard={handleAddToBoard}
            onToggleFollow={handleToggleFollow}
            onAddComment={handleAddComment}
            onTagClick={(tag) => {
              recordTagClicks([tag], 2);
              handleQueryCommit(tag);
              setActivePage('search');
            }}
            onFindSimilar={(post) => {
              setVisualRefPost(post);
              setActivePage('search');
            }}
            onSeeMoreLikeThis={handleSeeMoreLikeThis}
            onSeeLessLikeThis={handleSeeLessLikeThis}
            onOpenCreator={(cid) => {
              setViewingCreatorId(cid);
              setActivePage('profile');
            }}
          />
        )}

        <NotificationsPanel
          open={notificationsOpen}
          followRequests={state.followRequests}
          notifications={state.notifications}
          allPosts={state.posts}
          onClose={() => setNotificationsOpen(false)}
          onConfirmRequest={(id) =>
            setState((prev) => ({
              ...prev,
              followRequests: prev.followRequests.filter((r) => r.id !== id),
              creators: {
                ...prev.creators,
                [CURRENT_USER_ID]: {
                  ...prev.creators[CURRENT_USER_ID],
                  followers: prev.creators[CURRENT_USER_ID].followers + 1,
                },
              },
            }))
          }
          onDeleteRequest={(id) =>
            setState((prev) => ({
              ...prev,
              followRequests: prev.followRequests.filter((r) => r.id !== id),
            }))
          }
          onOpenPost={handleOpenPost}
        />

        <MessagesDrawer
          open={messagesOpen}
          threads={state.threads}
          activeThreadId={activeThreadId}
          onSelectThread={(id) => {
            setActiveThreadId(id);
            if (id) {
              setState((prev) => ({
                ...prev,
                threads: prev.threads.map((t) =>
                  t.id === id ? { ...t, unreadCount: 0 } : t
                ),
              }));
            }
          }}
          onSendMessage={handleSendMessage}
          onClose={() => setMessagesOpen(false)}
        />

        <EditProfileModal
          open={editProfileOpen}
          profile={currentUser}
          onClose={() => setEditProfileOpen(false)}
          onSave={(patch) =>
            setState((prev) => ({
              ...prev,
              creators: {
                ...prev.creators,
                [CURRENT_USER_ID]: { ...prev.creators[CURRENT_USER_ID], ...patch },
              },
            }))
          }
        />

        {/* Feedback Toast */}
        <DataModeNotice />

        {feedbackToast && (
          <div
            role="status"
            className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-[60] px-4 py-2.5 app-control bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 shadow-2xl flex items-center gap-3 text-xs font-medium max-w-[92vw]"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400 dark:text-emerald-600 shrink-0" />
            <span className="truncate">{feedbackToast.message}</span>
            {feedbackToast.undoAction && (
              <button
                type="button"
                onClick={() => {
                  feedbackToast.undoAction?.();
                  setFeedbackToast(null);
                }}
                className="px-2.5 py-1 app-btn bg-white/15 dark:bg-zinc-900/10 font-semibold hover:underline shrink-0 cursor-pointer"
              >
                Undo
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
