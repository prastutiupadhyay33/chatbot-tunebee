import React from 'react';
import { Menu, Plus } from 'lucide-react';
import { PageId } from '../types';
import { TuneBeeLogo } from './TuneBeeLogo';

interface WorkspaceHeaderProps {
  activePage: PageId;
  activeChatTitle?: string;
  onSelectPage: (page: PageId) => void;
  onNewChat: () => void;
  onOpenMobileMenu: () => void;
  isLoadingChat: boolean;
}

const LIBRARY_PAGES: ReadonlySet<PageId> = new Set([
  'explore',
  'history',
  'artists',
  'instruments',
  'theory',
  'genres',
  'production',
  'songs',
  'technology',
]);

const PAGE_LABELS: Record<PageId, string> = {
  chat: 'Chat Studio',
  lyrics: 'Lyrics Finder',
  recommend: 'Song Recommendations',
  search: 'Catalog Search',
  quiz: 'Music Quiz',
  explore: 'Library · Explore Hub',
  history: 'Library · Music History',
  artists: 'Library · Artists & Musicians',
  instruments: 'Library · Instruments',
  theory: 'Library · Music Theory',
  genres: 'Library · Genres',
  production: 'Library · Production',
  songs: 'Library · Songs & Albums',
  technology: 'Library · Music Technology',
  'chat-history': 'Chat History',
  settings: 'Settings',
};

interface QuickTab {
  id: string;
  label: string;
  targetPage: PageId;
  isActive: (page: PageId) => boolean;
}

const WORKSPACE_TABS: QuickTab[] = [
  {
    id: 'tab-chat',
    label: 'Chat',
    targetPage: 'chat',
    isActive: (page) => page === 'chat',
  },
  {
    id: 'tab-lyrics',
    label: 'Lyrics',
    targetPage: 'lyrics',
    isActive: (page) => page === 'lyrics',
  },
  {
    id: 'tab-discover',
    label: 'Discover',
    targetPage: 'recommend',
    isActive: (page) => page === 'recommend' || page === 'search',
  },
  {
    id: 'tab-quiz',
    label: 'Quiz',
    targetPage: 'quiz',
    isActive: (page) => page === 'quiz',
  },
  {
    id: 'tab-library',
    label: 'Library',
    targetPage: 'explore',
    isActive: (page) => LIBRARY_PAGES.has(page),
  },
];

export const WorkspaceHeader: React.FC<WorkspaceHeaderProps> = ({
  activePage,
  activeChatTitle,
  onSelectPage,
  onNewChat,
  onOpenMobileMenu,
  isLoadingChat,
}) => {
  const breadcrumbLabel =
    activePage === 'chat' && activeChatTitle
      ? activeChatTitle
      : PAGE_LABELS[activePage];

  return (
    <header className="h-14 px-4 sm:px-6 bg-[#303849] border-b border-[#B9C1CE]/12 flex items-center justify-between gap-4 shrink-0">
      {/* Left: Mobile Drawer Toggle / Brand & Desktop Breadcrumb */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 -ml-1.5 rounded-lg text-[#F1F2F6] hover:bg-[#343F50] transition-colors shrink-0"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={() => onSelectPage('chat')}
          className="lg:hidden shrink-0"
          aria-label="TuneBee Home"
        >
          <TuneBeeLogo size="sm" />
        </button>

        <div className="hidden lg:flex items-center gap-2 text-sm min-w-0">
          <button
            type="button"
            onClick={() => onSelectPage('chat')}
            className="font-display font-semibold text-[#B9C1CE] hover:text-[#F1F2F6] transition-colors whitespace-nowrap shrink-0"
          >
            TuneBee
          </button>
          <span aria-hidden="true" className="text-[#B9C1CE]/40 shrink-0">
            /
          </span>
          <span className="font-medium text-[#F1F2F6] truncate max-w-[260px]">
            {breadcrumbLabel}
          </span>
        </div>
      </div>

      {/* Center: Primary Workspace Switcher (5 concise single-line tabs) */}
      <nav
        aria-label="Workspace switcher"
        className="hidden md:flex items-center gap-1 bg-[#252B38]/80 border border-[#B9C1CE]/12 rounded-lg p-1 shrink-0"
      >
        {WORKSPACE_TABS.map((tab) => {
          const active = tab.isActive(activePage);
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectPage(tab.targetPage)}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-[#343F50] text-[#F1F2F6] font-semibold'
                  : 'text-[#B9C1CE] hover:text-[#F1F2F6]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </nav>

      {/* Right: Single Primary Action */}
      <button
        type="button"
        onClick={onNewChat}
        disabled={isLoadingChat}
        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#9B8AE8] hover:bg-[#AA9BEE] disabled:opacity-55 text-[#1D222D] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Plus className="w-3.5 h-3.5 shrink-0" />
        <span>New Chat</span>
      </button>
    </header>
  );
};
