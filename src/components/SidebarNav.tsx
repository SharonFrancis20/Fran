import { useState } from 'react';
import {
  Bell,
  Bookmark,
  Home,
  LayoutGrid,
  LogOut,
  Menu,
  MessageCircle,
  Moon,
  PlusSquare,
  Search,
  Settings,
  Sparkles,
  Sun,
  User,
  Users,
} from 'lucide-react';
import type { CreatorProfile, PageId } from '../types/afflatus';

interface SidebarNavProps {
  activePage: PageId;
  theme: 'dark' | 'light';
  unreadNotifications: number;
  unreadMessages: number;
  currentUser: CreatorProfile;
  onNavigate: (page: PageId) => void;
  onToggleNotifications: () => void;
  onToggleMessages: () => void;
  onToggleTheme: () => void;
  onOpenSettingsSection: (section: string) => void;
}

export function SidebarNav({
  activePage,
  theme,
  unreadNotifications,
  unreadMessages,
  currentUser,
  onNavigate,
  onToggleNotifications,
  onToggleMessages,
  onToggleTheme,
  onOpenSettingsSection,
}: SidebarNavProps) {
  const [moreOpen, setMoreOpen] = useState(false);

  const navItems: {
    id: PageId;
    label: string;
    icon: typeof Home;
  }[] = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'search', label: 'Search', icon: Search },
    { id: 'boards', label: 'Boards', icon: LayoutGrid },
    { id: 'drop', label: 'Drop', icon: PlusSquare },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  return (
    <>
      {/* Desktop Left Vertical Icon Rail (clean & logo-free) */}
      <aside
        aria-label="Primary navigation"
        className="hidden md:flex fixed left-0 top-0 bottom-0 z-40 w-[68px] flex-col items-center justify-between py-5 app-rail backdrop-blur-md"
      >
        <div className="flex flex-col items-center gap-2 w-full">
          {navItems.slice(0, 4).map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                title={item.label}
                aria-label={item.label}
                aria-current={active ? 'page' : undefined}
                className={`w-11 h-11 flex items-center justify-center transition-colors cursor-pointer app-control ${
                  active
                    ? 'bg-zinc-900/15 dark:bg-white/15'
                    : 'border-transparent hover:bg-zinc-500/10'
                }`}
                style={!active ? { borderColor: 'transparent' } : undefined}
              >
                <Icon className="w-5 h-5 app-icon" />
              </button>
            );
          })}

          <button
            type="button"
            onClick={onToggleNotifications}
            title="Notifications"
            aria-label="Notifications"
            className="relative w-11 h-11 flex items-center justify-center hover:bg-zinc-500/10 transition-colors cursor-pointer app-control"
            style={{ borderColor: 'transparent' }}
          >
            <Bell className="w-5 h-5 app-icon" />
            {unreadNotifications > 0 && (
              <span className="absolute top-2 right-2.5 w-2 h-2 rounded-full bg-rose-500" />
            )}
          </button>

          <button
            type="button"
            onClick={onToggleMessages}
            title="Messages"
            aria-label="Messages"
            className="relative w-11 h-11 flex items-center justify-center hover:bg-zinc-500/10 transition-colors cursor-pointer app-control"
            style={{ borderColor: 'transparent' }}
          >
            <MessageCircle className="w-5 h-5 app-icon" />
            {unreadMessages > 0 && (
              <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center font-mono-tabular">
                {unreadMessages}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => onNavigate('profile')}
            title="Profile"
            aria-label="Profile"
            aria-current={activePage === 'profile' ? 'page' : undefined}
            className={`w-11 h-11 flex items-center justify-center transition-colors cursor-pointer app-control ${
              activePage === 'profile'
                ? 'bg-zinc-900/15 dark:bg-white/15'
                : 'hover:bg-zinc-500/10'
            }`}
            style={activePage !== 'profile' ? { borderColor: 'transparent' } : undefined}
          >
            {currentUser.avatarUrl ? (
              <img
                src={currentUser.avatarUrl}
                alt={currentUser.displayName}
                className="w-7 h-7 rounded-full object-cover"
              />
            ) : (
              <User className="w-5 h-5 app-icon" />
            )}
          </button>
        </div>

        {/* Bottom rail: More Popover + Settings Gear */}
        <div className="flex flex-col items-center gap-2 relative">
          <button
            type="button"
            onClick={() => setMoreOpen((v) => !v)}
            title="More options"
            aria-label="More options"
            aria-expanded={moreOpen}
            className="w-11 h-11 flex items-center justify-center hover:bg-zinc-500/10 transition-colors cursor-pointer app-control"
            style={{ borderColor: 'transparent' }}
          >
            <Menu className="w-5 h-5 app-icon" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('settings')}
            title="Settings"
            aria-label="Settings"
            aria-current={activePage === 'settings' ? 'page' : undefined}
            className={`w-11 h-11 flex items-center justify-center transition-colors cursor-pointer app-control ${
              activePage === 'settings'
                ? 'bg-zinc-900/15 dark:bg-white/15'
                : 'hover:bg-zinc-500/10'
            }`}
            style={activePage !== 'settings' ? { borderColor: 'transparent' } : undefined}
          >
            <Settings className="w-5 h-5 app-icon" />
          </button>

          {moreOpen && (
            <div className="absolute left-16 bottom-12 z-50 w-56 app-modal shadow-2xl py-2 text-sm">
              <button
                type="button"
                onClick={() => {
                  onNavigate('settings');
                  setMoreOpen(false);
                }}
                className="w-full px-4 py-2.5 text-left flex items-center gap-3 hover:bg-zinc-500/10 cursor-pointer"
              >
                <Settings className="w-4 h-4 app-icon" />
                <span>Settings</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onOpenSettingsSection('aesthetics');
                  setMoreOpen(false);
                }}
                className="w-full px-4 py-2.5 text-left flex items-center gap-3 hover:bg-zinc-500/10 cursor-pointer"
              >
                <Sparkles className="w-4 h-4 app-icon" />
                <span>Aesthetic preferences</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onNavigate('boards');
                  setMoreOpen(false);
                }}
                className="w-full px-4 py-2.5 text-left flex items-center gap-3 hover:bg-zinc-500/10 cursor-pointer"
              >
                <Bookmark className="w-4 h-4 app-icon" />
                <span>Saved boards</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onToggleTheme();
                  setMoreOpen(false);
                }}
                className="w-full px-4 py-2.5 text-left flex items-center gap-3 hover:bg-zinc-500/10 cursor-pointer"
              >
                {theme === 'dark' ? (
                  <Sun className="w-4 h-4 app-icon" />
                ) : (
                  <Moon className="w-4 h-4 app-icon" />
                )}
                <span>Switch to {theme === 'dark' ? 'Light' : 'Dark'}</span>
              </button>
              <div className="my-1.5 border-t border-zinc-200 dark:border-white/10" />
              <button
                type="button"
                onClick={() => {
                  onNavigate('profile');
                  setMoreOpen(false);
                }}
                className="w-full px-4 py-2.5 text-left flex items-center gap-3 hover:bg-zinc-500/10 cursor-pointer"
              >
                <Users className="w-4 h-4 app-icon" />
                <span>Creator profile</span>
              </button>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                className="w-full px-4 py-2.5 text-left flex items-center gap-3 opacity-75 hover:bg-zinc-500/10 cursor-pointer"
              >
                <LogOut className="w-4 h-4 app-icon" />
                <span>Close menu</span>
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 h-14 app-mobile-nav backdrop-blur-md flex items-center justify-around px-2"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              aria-label={item.label}
              aria-current={active ? 'page' : undefined}
              className={`flex flex-col items-center justify-center min-w-[48px] min-h-[44px] app-control transition-colors cursor-pointer ${
                active ? 'bg-zinc-500/15 font-semibold' : ''
              }`}
              style={{ borderColor: 'transparent', color: 'var(--app-surface-fg)' }}
            >
              <Icon className="w-5 h-5 app-icon" />
              <span className="text-[10px] font-medium mt-0.5">{item.label}</span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => onNavigate('settings')}
          aria-label="Settings"
          aria-current={activePage === 'settings' ? 'page' : undefined}
          className={`flex flex-col items-center justify-center min-w-[48px] min-h-[44px] app-control transition-colors cursor-pointer ${
            activePage === 'settings' ? 'bg-zinc-500/15 font-semibold' : ''
          }`}
          style={{ borderColor: 'transparent', color: 'var(--app-surface-fg)' }}
        >
          <Settings className="w-5 h-5 app-icon" />
          <span className="text-[10px] font-medium mt-0.5">Settings</span>
        </button>
      </nav>
    </>
  );
}
