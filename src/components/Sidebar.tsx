import React, { useEffect, useState } from 'react';
import {
  MessageSquare,
  Compass,
  Landmark,
  Users,
  Guitar,
  Music2,
  Disc3,
  Sliders,
  Album,
  Cpu,
  SearchCheck,
  Sparkles,
  HelpCircle,
  Search,
  History,
  Settings,
  Plus,
  Trash2,
  X,
  ChevronDown,
  ChevronRight,
  BookOpen,
} from 'lucide-react';
import { Conversation, PageId } from '../types';
import { TuneBeeLogo } from './TuneBeeLogo';

interface SidebarProps {
  activePage: PageId;
  onSelectPage: (page: PageId) => void;
  conversations: Conversation[];
  activeConversationId: string | null;
  onSelectConversation: (id: string) => void;
  onNewChat: () => void;
  onDeleteConversation: (id: string) => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
}

interface NavItem {
  id: PageId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const CORE_WORKSPACE_NAV: NavItem[] = [
  { id: 'chat', label: 'Home / Chat', icon: MessageSquare },
  { id: 'lyrics', label: 'Identify Song by Lyrics', icon: SearchCheck },
  { id: 'recommend', label: 'Song Recommendations', icon: Sparkles },
  { id: 'search', label: 'Catalog Search', icon: Search },
  { id: 'quiz', label: 'Music Quiz', icon: HelpCircle },
];

const LIBRARY_NAV: NavItem[] = [
  { id: 'explore', label: 'Explore Hub', icon: Compass },
  { id: 'history', label: 'Music History', icon: Landmark },
  { id: 'artists', label: 'Artists & Musicians', icon: Users },
  { id: 'instruments', label: 'Instruments', icon: Guitar },
  { id: 'theory', label: 'Music Theory', icon: Music2 },
  { id: 'genres', label: 'Genres', icon: Disc3 },
  { id: 'production', label: 'Music Production', icon: Sliders },
  { id: 'songs', label: 'Songs & Albums', icon: Album },
  { id: 'technology', label: 'Music Technology', icon: Cpu },
];

const UTILITY_NAV: NavItem[] = [
  { id: 'chat-history', label: 'Chat History', icon: History },
  { id: 'settings', label: 'Settings', icon: Settings },
];

const LIBRARY_PAGE_IDS = new Set<PageId>(LIBRARY_NAV.map((item) => item.id));

export const Sidebar: React.FC<SidebarProps> = ({
  activePage,
  onSelectPage,
  conversations,
  activeConversationId,
  onSelectConversation,
  onNewChat,
  onDeleteConversation,
  isOpenMobile,
  onCloseMobile,
}) => {
  const [recentQuery, setRecentQuery] = useState('');
  const isLibraryPageActive = LIBRARY_PAGE_IDS.has(activePage);
  const [libraryExpanded, setLibraryExpanded] = useState(isLibraryPageActive);

  useEffect(() => {
    if (isLibraryPageActive) {
      setLibraryExpanded(true);
    }
  }, [isLibraryPageActive]);

  const filteredConversations = conversations.filter((conv) => {
    if (!recentQuery.trim()) return true;
    const q = recentQuery.toLowerCase();
    return (
      conv.title.toLowerCase().includes(q) ||
      conv.messages.some((m) => m.content.toLowerCase().includes(q))
    );
  });

  const renderNavButton = (item: NavItem, compact = false) => {
    const Icon = item.icon;
    const isActive = activePage === item.id;
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => {
          onSelectPage(item.id);
          onCloseMobile();
        }}
        className={`w-full flex items-center gap-2.5 px-3 ${
          compact ? 'py-1.5 text-[13px]' : 'py-2 text-[13.5px]'
        } rounded-lg font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9B8AE8] ${
          isActive
            ? 'bg-[#343F50] text-[#F1F2F6] ring-1 ring-[#9B8AE8]/40'
            : 'text-[#B9C1CE] hover:bg-[#343F50]/60 hover:text-[#F1F2F6]'
        }`}
      >
        <Icon
          className={`w-4 h-4 shrink-0 ${
            isActive ? 'text-[#9B8AE8]' : 'text-[#B9C1CE]/80'
          }`}
        />
        <span className="truncate whitespace-nowrap">{item.label}</span>
      </button>
    );
  };

  const sidebarContent = (
    <aside className="flex flex-col h-full w-[264px] bg-[#303849] border-r border-[#B9C1CE]/12 text-[#F1F2F6] select-none">
      {/* Brand */}
      <div className="h-14 px-4 border-b border-[#B9C1CE]/10 flex items-center justify-between gap-2 shrink-0">
        <button
          type="button"
          onClick={() => {
            onSelectPage('chat');
            onCloseMobile();
          }}
          className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9B8AE8] rounded-lg p-0.5"
          aria-label="TuneBee Home"
        >
          <TuneBeeLogo size="md" />
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-2 rounded-lg text-[#B9C1CE] hover:text-[#F1F2F6] hover:bg-[#343F50] transition-colors"
          aria-label="Close menu"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* New Chat Button (Mobile convenience + quick rail access) */}
      <div className="px-3 pt-3 pb-2 lg:hidden">
        <button
          type="button"
          onClick={() => {
            onNewChat();
            onCloseMobile();
          }}
          className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-lg bg-[#9B8AE8] hover:bg-[#AA9BEE] text-[#1D222D] font-semibold text-sm transition-colors duration-150 cursor-pointer"
        >
          <Plus className="w-4 h-4 shrink-0" />
          <span className="whitespace-nowrap">New Chat</span>
        </button>
      </div>

      {/* Core Workspace + Collapsible Library + Recent Chats */}
      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-5">
        <div>
          <p className="px-3 mb-1.5 text-[11px] font-semibold tracking-wider text-[#B9C1CE]/70">
            Workspace
          </p>
          <nav aria-label="Primary workspace navigation" className="space-y-0.5">
            {CORE_WORKSPACE_NAV.map((item) => renderNavButton(item))}
          </nav>
        </div>

        {/* Collapsible Music Library Accordion */}
        <div>
          <button
            type="button"
            onClick={() => setLibraryExpanded((prev) => !prev)}
            aria-expanded={libraryExpanded}
            className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-[13.5px] font-medium transition-colors ${
              isLibraryPageActive && !libraryExpanded
                ? 'bg-[#343F50] text-[#F1F2F6] ring-1 ring-[#9B8AE8]/40'
                : 'text-[#B9C1CE] hover:bg-[#343F50]/60 hover:text-[#F1F2F6]'
            }`}
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <BookOpen
                className={`w-4 h-4 shrink-0 ${
                  isLibraryPageActive ? 'text-[#75C9C0]' : 'text-[#B9C1CE]/80'
                }`}
              />
              <span className="truncate whitespace-nowrap">Music Library</span>
            </span>
            <span className="flex items-center gap-1.5 shrink-0">
              <span className="font-mono text-[11px] text-[#B9C1CE]/65">9</span>
              {libraryExpanded ? (
                <ChevronDown className="w-3.5 h-3.5 text-[#B9C1CE]/75" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5 text-[#B9C1CE]/75" />
              )}
            </span>
          </button>

          {libraryExpanded && (
            <nav
              aria-label="Music library chapters"
              className="mt-1 ml-2 pl-2 border-l border-[#B9C1CE]/12 space-y-0.5"
            >
              {LIBRARY_NAV.map((item) => renderNavButton(item, true))}
            </nav>
          )}
        </div>

        {/* Recent Conversations */}
        <div>
          <div className="px-3 mb-2 flex items-center justify-between">
            <p className="text-[11px] font-semibold tracking-wider text-[#B9C1CE]/70">
              Recent Chats
            </p>
            <span className="text-[11px] font-mono text-[#B9C1CE]/65">
              {conversations.length}
            </span>
          </div>

          {conversations.length > 0 && (
            <div className="relative px-1 mb-2">
              <Search className="w-3.5 h-3.5 text-[#B9C1CE]/65 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={recentQuery}
                onChange={(e) => setRecentQuery(e.target.value)}
                placeholder="Filter chats..."
                aria-label="Filter recent chats"
                className="w-full pl-8 pr-3 py-1.5 rounded-md bg-[#252B38]/80 border border-[#B9C1CE]/12 text-xs text-[#F1F2F6] placeholder-[#B9C1CE]/55 focus:outline-none focus:border-[#9B8AE8]/70"
              />
            </div>
          )}

          {filteredConversations.length === 0 ? (
            <p className="px-3 py-2 text-xs text-[#B9C1CE]/65 leading-relaxed">
              {conversations.length === 0
                ? 'Your music conversations will appear here.'
                : 'No matching conversations.'}
            </p>
          ) : (
            <ul className="space-y-0.5">
              {filteredConversations.slice(0, 8).map((conv) => {
                const isSelected =
                  activePage === 'chat' && conv.id === activeConversationId;
                return (
                  <li key={conv.id} className="group relative flex items-center">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectConversation(conv.id);
                        onCloseMobile();
                      }}
                      className={`w-full text-left pl-3 pr-8 py-1.5 rounded-md text-xs transition-colors truncate ${
                        isSelected
                          ? 'bg-[#343F50] text-[#F1F2F6] font-medium'
                          : 'text-[#B9C1CE] hover:bg-[#343F50]/50 hover:text-[#F1F2F6]'
                      }`}
                      title={conv.title}
                    >
                      {conv.title}
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteConversation(conv.id);
                      }}
                      className="opacity-0 group-hover:opacity-100 focus:opacity-100 absolute right-1.5 p-1 rounded text-[#B9C1CE]/70 hover:text-[#E8C46A] transition-opacity"
                      aria-label={`Delete ${conv.title}`}
                      title="Delete conversation"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      {/* Bottom Utility Links */}
      <div className="p-3 border-t border-[#B9C1CE]/10 space-y-0.5 shrink-0">
        {UTILITY_NAV.map((item) => renderNavButton(item))}
      </div>
    </aside>
  );

  return (
    <>
      <div className="hidden lg:block h-full shrink-0">{sidebarContent}</div>

      {isOpenMobile && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#1B202B]/75 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
};
