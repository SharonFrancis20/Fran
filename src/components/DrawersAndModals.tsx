import { useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  Edit3,
  Send,
  X,
} from 'lucide-react';
import type {
  ActivityNotification,
  CreatorProfile,
  DirectMessageThread,
  FollowRequest,
  VisualPost,
} from '../types/afflatus';

interface NotificationsPanelProps {
  open: boolean;
  followRequests: FollowRequest[];
  notifications: ActivityNotification[];
  allPosts: VisualPost[];
  onClose: () => void;
  onConfirmRequest: (id: string) => void;
  onDeleteRequest: (id: string) => void;
  onOpenPost: (post: VisualPost) => void;
}

export function NotificationsPanel({
  open,
  followRequests,
  notifications,
  allPosts,
  onClose,
  onConfirmRequest,
  onDeleteRequest,
  onOpenPost,
}: NotificationsPanelProps) {
  const [showRequests, setShowRequests] = useState(false);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex justify-start"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Notifications"
    >
      <div
        className="w-full max-w-md md:ml-[68px] h-full app-modal p-5 overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {showRequests ? (
          <div>
            <div className="flex items-center justify-between mb-5">
              <button
                type="button"
                onClick={() => setShowRequests(false)}
                className="inline-flex items-center gap-2 text-sm font-bold cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Follow requests</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-full hover:bg-zinc-100 dark:hover:bg-white/10 cursor-pointer"
                aria-label="Close notifications"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {followRequests.length === 0 ? (
              <p className="text-xs text-zinc-500 py-8 text-center">
                All follow requests have been reviewed.
              </p>
            ) : (
              <div className="space-y-4">
                {followRequests.map((req) => (
                  <div key={req.id} className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-full bg-gradient-to-br ${req.avatarGradient} text-white text-xs font-bold flex items-center justify-center shrink-0`}
                      >
                        {req.avatarInitials}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold truncate">{req.handle}</p>
                        <p className="text-[11px] text-zinc-500 truncate">{req.displayName}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onConfirmRequest(req.id)}
                        className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold cursor-pointer"
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteRequest(req.id)}
                        className="px-3 py-1.5 rounded-lg bg-zinc-200 dark:bg-white/10 hover:bg-zinc-300 dark:hover:bg-white/15 text-xs font-semibold cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div>
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold">Notifications</h2>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-full hover:bg-zinc-100 dark:hover:bg-white/10 cursor-pointer"
                aria-label="Close notifications"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {followRequests.length > 0 && (
              <button
                type="button"
                onClick={() => setShowRequests(true)}
                className="w-full p-3 rounded-2xl bg-zinc-50 dark:bg-[#191C25] border border-zinc-200 dark:border-white/10 flex items-center justify-between mb-5 hover:border-indigo-500 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3 text-left">
                  <div className="w-10 h-10 rounded-full bg-indigo-600 text-white text-xs font-bold flex items-center justify-center">
                    {followRequests[0].avatarInitials}
                  </div>
                  <div>
                    <p className="text-xs font-semibold">Follow requests</p>
                    <p className="text-[11px] text-zinc-500">
                      {followRequests[0].handle} + {followRequests.length - 1} others
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-zinc-400" />
              </button>
            )}

            {(['Today', 'This week'] as const).map((sec) => {
              const items = notifications.filter((n) => n.section === sec);
              if (items.length === 0) return null;
              return (
                <div key={sec} className="mb-6">
                  <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-3">
                    {sec}
                  </h3>
                  <div className="space-y-3">
                    {items.map((n) => {
                      const post = allPosts.find((p) => p.id === n.postId);
                      return (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            if (post) {
                              onOpenPost(post);
                              onClose();
                            }
                          }}
                          className="w-full text-left flex items-center justify-between gap-3 p-2 rounded-xl hover:bg-zinc-100 dark:hover:bg-white/5 cursor-pointer"
                        >
                          <div className="text-xs leading-relaxed">
                            <span className="font-semibold">{n.actorHandle}</span>{' '}
                            <span className="text-zinc-600 dark:text-zinc-300">{n.text}</span>{' '}
                            <span className="text-zinc-400">{n.timeAgo}</span>
                          </div>
                          {post?.imageUrl && (
                            <img
                              src={post.imageUrl}
                              alt={post.title}
                              className="w-10 h-10 rounded-lg object-cover shrink-0"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

interface MessagesDrawerProps {
  open: boolean;
  threads: DirectMessageThread[];
  activeThreadId: string | null;
  onSelectThread: (id: string | null) => void;
  onSendMessage: (threadId: string, text: string) => void;
  onClose: () => void;
}

export function MessagesDrawer({
  open,
  threads,
  activeThreadId,
  onSelectThread,
  onSendMessage,
  onClose,
}: MessagesDrawerProps) {
  const [draft, setDraft] = useState('');
  const activeThread = threads.find((t) => t.id === activeThreadId) ?? null;

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!activeThread || !draft.trim()) return;
    onSendMessage(activeThread.id, draft.trim());
    setDraft('');
  };

  return (
    <div
      className="fixed bottom-16 md:bottom-5 right-3 sm:right-6 z-50 w-[calc(100vw-24px)] sm:w-88 app-modal shadow-2xl overflow-hidden flex flex-col max-h-[460px]"
      role="dialog"
      aria-label="Messages"
    >
      {/* Header matching Page 3 floating Messages panel */}
      <div className="px-4 py-3 border-b border-zinc-200 dark:border-white/10 flex items-center justify-between">
        {activeThread ? (
          <button
            type="button"
            onClick={() => onSelectThread(null)}
            className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{activeThread.displayName}</span>
          </button>
        ) : (
          <span className="text-sm font-bold">Messages</span>
        )}
        <div className="flex items-center gap-1">
          {!activeThread && (
            <button
              type="button"
              onClick={() => threads[0] && onSelectThread(threads[0].id)}
              className="p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-white/10 cursor-pointer"
              aria-label="Open latest thread"
            >
              <Edit3 className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-white/10 cursor-pointer"
            aria-label="Close messages"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {activeThread ? (
        <>
          <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-[240px]">
            {activeThread.messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.sender === 'me' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[82%] px-3.5 py-2 rounded-2xl text-xs leading-relaxed ${
                    msg.sender === 'me'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-zinc-100 dark:bg-[#222531] text-zinc-900 dark:text-zinc-100'
                  }`}
                >
                  {msg.attachmentTitle && (
                    <div className="mb-1.5 p-2 rounded-xl bg-black/20 text-[11px] font-medium">
                      {msg.attachmentTitle}
                    </div>
                  )}
                  <p>{msg.text}</p>
                </div>
                <span className="text-[10px] text-zinc-400 mt-1">{msg.timestamp}</span>
              </div>
            ))}
          </div>
          <form
            onSubmit={handleSubmit}
            className="p-3 border-t border-zinc-200 dark:border-white/10 flex items-center gap-2"
          >
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Message..."
              aria-label="Write a message"
              className="flex-1 px-3.5 py-2 app-input text-xs outline-none"
            />
            <button
              type="submit"
              disabled={!draft.trim()}
              className="p-2 app-btn bg-indigo-600 text-white disabled:opacity-40 cursor-pointer"
              aria-label="Send message"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </>
      ) : (
        <div className="overflow-y-auto divide-y divide-zinc-100 dark:divide-white/[0.06]">
          {threads.map((thread) => {
            const last = thread.messages[thread.messages.length - 1];
            return (
              <button
                key={thread.id}
                type="button"
                onClick={() => onSelectThread(thread.id)}
                className="w-full px-4 py-3 text-left flex items-center gap-3 hover:bg-zinc-50 dark:hover:bg-white/[0.04] cursor-pointer"
              >
                {thread.avatarUrl ? (
                  <img
                    src={thread.avatarUrl}
                    alt={thread.displayName}
                    className="w-10 h-10 rounded-full object-cover shrink-0"
                  />
                ) : (
                  <div
                    className={`w-10 h-10 rounded-full bg-gradient-to-br ${thread.avatarGradient} text-white text-xs font-bold flex items-center justify-center shrink-0`}
                  >
                    {thread.avatarInitials}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold truncate">{thread.displayName}</p>
                    {thread.unreadCount > 0 && (
                      <span className="w-2 h-2 rounded-full bg-indigo-500 shrink-0" />
                    )}
                  </div>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate mt-0.5">
                    {last?.text ?? 'Start a conversation'}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

interface EditProfileModalProps {
  open: boolean;
  profile: CreatorProfile;
  onClose: () => void;
  onSave: (patch: Partial<CreatorProfile>) => void;
}

export function EditProfileModal({
  open,
  profile,
  onClose,
  onSave,
}: EditProfileModalProps) {
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [handle, setHandle] = useState(profile.handle);
  const [bio, setBio] = useState(profile.bio);

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSave({
      displayName: displayName.trim() || profile.displayName,
      handle: handle.trim() || profile.handle,
      bio,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Edit profile"
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md app-modal p-6 space-y-4 shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold">Edit profile</h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1 app-btn hover:bg-zinc-500/10 cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-4 h-4 app-icon" />
          </button>
        </div>

        <div>
          <label htmlFor="modal-name" className="block text-xs font-semibold mb-1">
            Display name
          </label>
          <input
            id="modal-name"
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className="w-full px-3.5 py-2 app-input text-sm outline-none"
          />
        </div>

        <div>
          <label htmlFor="modal-handle" className="block text-xs font-semibold mb-1">
            Username
          </label>
          <input
            id="modal-handle"
            type="text"
            value={handle}
            onChange={(e) => setHandle(e.target.value)}
            className="w-full px-3.5 py-2 app-input text-sm outline-none"
          />
        </div>

        <div>
          <label htmlFor="modal-bio" className="block text-xs font-semibold mb-1">
            Bio
          </label>
          <textarea
            id="modal-bio"
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="w-full px-3.5 py-2 app-input text-sm outline-none resize-none"
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 app-btn text-xs font-medium opacity-75 hover:bg-zinc-500/10 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2 app-btn bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-500 cursor-pointer"
          >
            Save
          </button>
        </div>
      </form>
    </div>
  );
}
