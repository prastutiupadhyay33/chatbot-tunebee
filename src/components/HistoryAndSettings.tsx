import React, { useState } from 'react';
import {
  Search,
  Trash2,
  MessageSquare,
  Pencil,
  Check,
  X,
  Download,
  Sliders,
  CheckCircle2,
  FileText,
} from 'lucide-react';
import { AppSettings, Conversation } from '../types';

interface ChatHistoryViewProps {
  conversations: Conversation[];
  onOpenConversation: (id: string) => void;
  onRenameConversation: (id: string, title: string) => void;
  onDeleteConversation: (id: string) => void;
  onClearAllConversations: () => void;
  onStartNewChat: () => void;
}

export const ChatHistoryView: React.FC<ChatHistoryViewProps> = ({
  conversations,
  onOpenConversation,
  onRenameConversation,
  onDeleteConversation,
  onClearAllConversations,
  onStartNewChat,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState('');
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  const q = searchQuery.trim().toLowerCase();
  const filtered = conversations.filter((conv) => {
    if (!q) return true;
    return (
      conv.title.toLowerCase().includes(q) ||
      conv.messages.some((m) => m.content.toLowerCase().includes(q))
    );
  });

  const startEditing = (conv: Conversation) => {
    setEditingId(conv.id);
    setDraftTitle(conv.title);
  };

  const commitRename = (id: string) => {
    const trimmed = draftTitle.trim();
    if (trimmed) {
      onRenameConversation(id, trimmed);
    }
    setEditingId(null);
  };

  return (
    <div className="h-full overflow-y-auto bg-[#252B38] px-4 sm:px-8 py-6 sm:py-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#B9C1CE]/12 pb-5">
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-[#75C9C0]">Saved Conversations</p>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#F1F2F6] tracking-tight">
              Chat History
            </h1>
            <p className="text-sm text-[#B9C1CE]">
              Search across previous questions, lyric lookups, recommendations, and TuneBee replies.
            </p>
          </div>

          {conversations.length > 0 && (
            <div className="shrink-0">
              {!confirmClearAll ? (
                <button
                  type="button"
                  onClick={() => setConfirmClearAll(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#303849] hover:bg-[#3B475A] border border-[#B9C1CE]/14 text-xs font-medium text-[#B9C1CE] hover:text-[#E8C46A] transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear All History</span>
                </button>
              ) : (
                <div className="inline-flex items-center gap-2 bg-[#303849] border border-[#E8C46A]/50 rounded-lg px-3 py-1.5">
                  <span className="text-xs text-[#F1F2F6]">Delete all chats?</span>
                  <button
                    type="button"
                    onClick={() => {
                      onClearAllConversations();
                      setConfirmClearAll(false);
                    }}
                    className="px-2.5 py-1 rounded bg-[#E8C46A] text-[#1D222D] text-xs font-semibold"
                  >
                    Confirm
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClearAll(false)}
                    className="px-2 py-1 text-xs text-[#B9C1CE] hover:text-[#F1F2F6]"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          )}
        </header>

        <div className="relative">
          <Search className="w-4 h-4 text-[#B9C1CE]/65 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search conversation titles or message text..."
            aria-label="Search chat history"
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#303849] border border-[#B9C1CE]/16 text-sm text-[#F1F2F6] placeholder-[#B9C1CE]/55 focus:outline-none focus:border-[#9B8AE8]"
          />
        </div>

        {conversations.length === 0 ? (
          <div className="bg-[#343F50] border border-[#B9C1CE]/14 rounded-2xl p-8 text-center space-y-3">
            <p className="font-display text-lg font-semibold text-[#F1F2F6]">
              No conversations saved yet
            </p>
            <p className="text-sm text-[#B9C1CE] max-w-md mx-auto">
              Start a conversation in Home / Chat about any music topic and it will be
              stored here for quick searching.
            </p>
            <button
              type="button"
              onClick={onStartNewChat}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#9B8AE8] hover:bg-[#AA9BEE] text-[#1D222D] text-sm font-semibold transition-colors"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Start a Conversation</span>
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-[#303849] border border-[#B9C1CE]/14 rounded-xl p-8 text-center space-y-2">
            <p className="text-sm text-[#F1F2F6]">
              No conversations matched &ldquo;{searchQuery}&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="text-xs font-medium text-[#9B8AE8] hover:underline"
            >
              Clear search filter
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((conv) => {
              const firstUserMsg =
                conv.messages.find((m) => m.role === 'user')?.content ?? '';
              const lastAssistantMsg =
                [...conv.messages].reverse().find((m) => m.role === 'assistant')
                  ?.content ?? '';

              return (
                <article
                  key={conv.id}
                  className="bg-[#343F50] border border-[#B9C1CE]/14 rounded-2xl p-4 sm:p-5 space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    {editingId === conv.id ? (
                      <div className="flex items-center gap-2 flex-1 min-w-[200px]">
                        <input
                          type="text"
                          value={draftTitle}
                          onChange={(e) => setDraftTitle(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') commitRename(conv.id);
                            if (e.key === 'Escape') setEditingId(null);
                          }}
                          autoFocus
                          className="flex-1 px-3 py-1 rounded-lg bg-[#252B38] border border-[#9B8AE8] text-sm text-[#F1F2F6] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => commitRename(conv.id)}
                          aria-label="Save title"
                          className="p-1.5 rounded bg-[#75C9C0] text-[#1D222D]"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          aria-label="Cancel rename"
                          className="p-1.5 rounded bg-[#252B38] text-[#B9C1CE]"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div className="min-w-0 flex-1">
                        <button
                          type="button"
                          onClick={() => onOpenConversation(conv.id)}
                          className="font-display text-base sm:text-lg font-semibold text-[#F1F2F6] hover:text-[#9B8AE8] transition-colors text-left truncate block max-w-full"
                        >
                          {conv.title}
                        </button>
                        <div className="flex items-center gap-2 text-xs text-[#B9C1CE] mt-0.5">
                          <span className="font-mono">
                            {new Date(conv.updatedAt).toLocaleDateString()}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono">
                            {conv.messages.length} messages
                          </span>
                          {conv.topicContext && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-[#75C9C0]">{conv.topicContext}</span>
                            </>
                          )}
                        </div>
                      </div>
                    )}

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onOpenConversation(conv.id)}
                        className="px-3 py-1.5 rounded-lg bg-[#9B8AE8]/18 hover:bg-[#9B8AE8] text-[#9B8AE8] hover:text-[#1D222D] text-xs font-semibold transition-colors"
                      >
                        Open
                      </button>
                      <button
                        type="button"
                        onClick={() => startEditing(conv)}
                        className="p-1.5 rounded-lg text-[#B9C1CE] hover:text-[#F1F2F6] hover:bg-[#252B38]/60 transition-colors"
                        aria-label={`Rename ${conv.title}`}
                        title="Rename"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteConversation(conv.id)}
                        className="p-1.5 rounded-lg text-[#B9C1CE] hover:text-[#E8C46A] hover:bg-[#252B38]/60 transition-colors"
                        aria-label={`Delete ${conv.title}`}
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {(firstUserMsg || lastAssistantMsg) && (
                    <p className="text-xs sm:text-sm text-[#B9C1CE] line-clamp-2 leading-relaxed">
                      {lastAssistantMsg || firstUserMsg}
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

interface SettingsViewProps {
  settings: AppSettings;
  onUpdateSettings: (next: AppSettings) => void;
  conversationsCount: number;
  onExportHistory: () => void;
  onClearAllConversations: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onUpdateSettings,
  conversationsCount,
  onExportHistory,
  onClearAllConversations,
}) => {
  const [confirmClear, setConfirmClear] = useState(false);

  return (
    <div className="h-full overflow-y-auto bg-[#252B38] px-4 sm:px-8 py-6 sm:py-8">
      <div className="max-w-3xl mx-auto space-y-6">
        <header className="space-y-1.5 border-b border-[#B9C1CE]/12 pb-5">
          <div className="flex items-center gap-2 text-xs font-medium text-[#75C9C0]">
            <Sliders className="w-3.5 h-3.5" />
            <span>Preferences & Data Sources</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#F1F2F6] tracking-tight">
            TuneBee Settings
          </h1>
          <p className="text-sm text-[#B9C1CE]">
            TuneBee runs completely free without paid AI API keys, using local engines
            and optional public music metadata APIs.
          </p>
        </header>

        {/* Architecture Info */}
        <section className="bg-[#343F50] border border-[#75C9C0]/30 rounded-2xl p-5 space-y-2.5">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#75C9C0]">
            <CheckCircle2 className="w-4 h-4" />
            <span>100% Free Operation (Zero Paid APIs Required)</span>
          </div>
          <p className="text-xs sm:text-sm text-[#B9C1CE] leading-relaxed">
            Lyrics matching, music knowledge Q&A, the 7-category Music Quiz, and local
            song curation all work completely offline. When enabled below, TuneBee also
            queries the free public <strong>iTunes Search API</strong> and{' '}
            <strong>MusicBrainz API</strong> for album artwork, release years, and
            preview links.
          </p>
        </section>

        {/* External Public Metadata Toggle */}
        <section className="bg-[#343F50] border border-[#B9C1CE]/14 rounded-2xl p-5 flex items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-base font-semibold text-[#F1F2F6]">
              Use Public Music Metadata APIs (iTunes & MusicBrainz)
            </h2>
            <p className="text-xs sm:text-sm text-[#B9C1CE]">
              Turn off to run strictly in offline/local-only mode and test graceful fallback behavior.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.useExternalApis}
            onClick={() =>
              onUpdateSettings({
                ...settings,
                useExternalApis: !settings.useExternalApis,
              })
            }
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
              settings.useExternalApis ? 'bg-[#9B8AE8]' : 'bg-[#252B38]'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-[#F1F2F6] transition-transform ${
                settings.useExternalApis ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </section>

        {/* Local Storage */}
        <section className="bg-[#343F50] border border-[#B9C1CE]/14 rounded-2xl p-5 space-y-4">
          <div className="space-y-1">
            <h2 className="font-display text-base font-semibold text-[#F1F2F6]">
              Local Chat Storage
            </h2>
            <p className="text-xs sm:text-sm text-[#B9C1CE]">
              You currently have{' '}
              <span className="font-mono text-[#E8C46A]">{conversationsCount}</span>{' '}
              saved conversation{conversationsCount === 1 ? '' : 's'} stored locally in
              your browser.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onExportHistory}
              disabled={conversationsCount === 0}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#252B38] hover:bg-[#303849] border border-[#B9C1CE]/18 text-xs font-semibold text-[#F1F2F6] disabled:opacity-45 transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-[#75C9C0]" />
              <span>Export History (JSON)</span>
            </button>

            {!confirmClear ? (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                disabled={conversationsCount === 0}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#252B38] hover:bg-[#303849] border border-[#B9C1CE]/18 text-xs font-semibold text-[#E8C46A] disabled:opacity-45 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear All Chats</span>
              </button>
            ) : (
              <div className="inline-flex items-center gap-2 bg-[#252B38] border border-[#E8C46A]/50 rounded-lg px-3 py-1.5">
                <span className="text-xs text-[#F1F2F6]">Confirm delete?</span>
                <button
                  type="button"
                  onClick={() => {
                    onClearAllConversations();
                    setConfirmClear(false);
                  }}
                  className="px-2.5 py-1 rounded bg-[#E8C46A] text-[#1D222D] text-xs font-semibold"
                >
                  Delete
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="px-2 py-1 text-xs text-[#B9C1CE] hover:text-[#F1F2F6]"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Project Documentation Download */}
        <section className="bg-[#343F50] border border-[#B9C1CE]/14 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-base font-semibold text-[#F1F2F6]">
              Project Documentation (Word .docx)
            </h2>
            <p className="text-xs sm:text-sm text-[#B9C1CE]">
              Download TuneBee&apos;s complete architecture, features, API reference, and setup guide as a Microsoft Word document.
            </p>
          </div>
          <a
            href="/TuneBee_Documentation.docx"
            download="TuneBee_Documentation.docx"
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#9B8AE8] hover:bg-[#AA9BEE] text-[#1D222D] text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Download .docx</span>
          </a>
        </section>
      </div>
    </div>
  );
};
