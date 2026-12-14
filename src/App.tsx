import { useCallback, useEffect, useState } from 'react';
import {
  AppSettings,
  CatalogTrack,
  ChatMessage,
  Conversation,
  ConversationContextState,
  LyricIdentifyResponse,
  PageId,
} from './types';
import { Sidebar } from './components/Sidebar';
import { WorkspaceHeader } from './components/WorkspaceHeader';
import { ChatView } from './components/ChatView';
import { IdentifyLyricsView } from './components/IdentifyLyricsView';
import { RecommendationsView } from './components/RecommendationsView';
import { MusicQuizView } from './components/MusicQuizView';
import { CatalogSearchView } from './components/CatalogSearchView';
import { KnowledgePages } from './components/KnowledgePages';
import { ChatHistoryView, SettingsView } from './components/HistoryAndSettings';

const CONVERSATIONS_STORAGE_KEY = 'tunebee_conversations_v2';
const SETTINGS_STORAGE_KEY = 'tunebee_settings_v2';

const DEFAULT_SETTINGS: AppSettings = {
  useExternalApis: true,
};

function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function deriveTitle(text: string): string {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (cleaned.length <= 46) return cleaned;
  return `${cleaned.slice(0, 43)}...`;
}

function loadConversations(): Conversation[] {
  try {
    const raw = localStorage.getItem(CONVERSATIONS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return {
      useExternalApis:
        typeof parsed.useExternalApis === 'boolean'
          ? parsed.useExternalApis
          : true,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

interface ChatTurnApiResponse {
  intent: 'lyrics' | 'recommend' | 'search' | 'quiz' | 'knowledge';
  markdown: string;
  updatedContext: ConversationContextState;
  lyricsResult?: LyricIdentifyResponse;
  recommendations?: CatalogTrack[];
  searchResults?: CatalogTrack[];
  quizPrompt?: {
    suggestedCategory?: string;
    availableCategories: string[];
  };
  followUpSuggestions?: string[];
  externalWarnings?: string[];
  error?: string;
}

export default function App() {
  const [activePage, setActivePage] = useState<PageId>('chat');
  const [conversations, setConversations] =
    useState<Conversation[]>(loadConversations);
  const [activeConversationId, setActiveConversationId] = useState<
    string | null
  >(() => {
    const existing = loadConversations();
    return existing.length > 0 ? existing[0].id : null;
  });
  const [settings, setSettings] = useState<AppSettings>(loadSettings);
  const [isLoadingChat, setIsLoadingChat] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [quizCategoryLaunch, setQuizCategoryLaunch] = useState<
    string | undefined
  >(undefined);
  const [regenerateCounter, setRegenerateCounter] = useState(0);

  useEffect(() => {
    try {
      localStorage.setItem(
        CONVERSATIONS_STORAGE_KEY,
        JSON.stringify(conversations)
      );
    } catch {
      // Ignore quota errors
    }
  }, [conversations]);

  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage errors
    }
  }, [settings]);

  const activeConversation =
    conversations.find((c) => c.id === activeConversationId) || null;

  const requestAssistantTurn = useCallback(
    async (
      convId: string,
      userText: string,
      contextState: ConversationContextState,
      assistantMsgId: string,
      variationOffset = 0
    ) => {
      setIsLoadingChat(true);
      try {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: userText,
            context: contextState,
            disableExternal: !settings.useExternalApis,
            variationOffset,
          }),
        });

        const data = (await res.json()) as ChatTurnApiResponse;
        if (!res.ok || data.error) {
          throw new Error(data.error || 'Unable to reach TuneBee backend.');
        }

        setConversations((prev) =>
          prev.map((c) =>
            c.id === convId
              ? {
                  ...c,
                  contextState: data.updatedContext ?? c.contextState,
                  updatedAt: Date.now(),
                  messages: c.messages.map((m) =>
                    m.id === assistantMsgId
                      ? {
                          ...m,
                          content: data.markdown,
                          intent: data.intent,
                          lyricsResult: data.lyricsResult,
                          recommendations: data.recommendations,
                          searchResults: data.searchResults,
                          quizPrompt: data.quizPrompt,
                          followUpSuggestions: data.followUpSuggestions,
                          externalWarnings: data.externalWarnings,
                        }
                      : m
                  ),
                }
              : c
          )
        );
      } catch (err) {
        const errMsg =
          err instanceof Error
            ? err.message
            : 'Unable to process your music request right now.';
        setConversations((prev) =>
          prev.map((c) =>
            c.id === convId
              ? {
                  ...c,
                  updatedAt: Date.now(),
                  messages: c.messages.map((m) =>
                    m.id === assistantMsgId
                      ? { ...m, content: errMsg, error: true }
                      : m
                  ),
                }
              : c
          )
        );
      } finally {
        setIsLoadingChat(false);
      }
    },
    [settings.useExternalApis]
  );

  const handleSendMessage = useCallback(
    async (
      text: string,
      customTopicContext?: string,
      forceNewConversation = false
    ) => {
      const trimmed = text.trim();
      if (!trimmed || isLoadingChat) return;

      const userMsg: ChatMessage = {
        id: createId(),
        role: 'user',
        content: trimmed,
        createdAt: Date.now(),
      };

      const assistantMsg: ChatMessage = {
        id: createId(),
        role: 'assistant',
        content: '',
        createdAt: Date.now(),
      };

      let targetConvId = forceNewConversation ? null : activeConversationId;
      let contextToSend: ConversationContextState = { turnCount: 0 };

      const existing = targetConvId
        ? conversations.find((c) => c.id === targetConvId)
        : undefined;

      if (!existing) {
        targetConvId = createId();
        const newConv: Conversation = {
          id: targetConvId,
          title: deriveTitle(trimmed),
          topicContext: customTopicContext,
          contextState: { turnCount: 0 },
          createdAt: Date.now(),
          updatedAt: Date.now(),
          messages: [userMsg, assistantMsg],
        };
        setConversations((prev) => [newConv, ...prev]);
        setActiveConversationId(targetConvId);
      } else {
        targetConvId = existing.id;
        contextToSend = existing.contextState ?? { turnCount: 0 };
        setConversations((prev) =>
          prev.map((c) =>
            c.id === targetConvId
              ? {
                  ...c,
                  title:
                    c.messages.length === 0 ? deriveTitle(trimmed) : c.title,
                  topicContext: customTopicContext || c.topicContext,
                  updatedAt: Date.now(),
                  messages: [...c.messages, userMsg, assistantMsg],
                }
              : c
          )
        );
      }

      setActivePage('chat');
      await requestAssistantTurn(
        targetConvId,
        trimmed,
        contextToSend,
        assistantMsg.id,
        0
      );
    },
    [activeConversationId, conversations, isLoadingChat, requestAssistantTurn]
  );

  const handleRegenerateLast = useCallback(async () => {
    if (!activeConversation || isLoadingChat) return;
    const msgs = [...activeConversation.messages];
    while (msgs.length > 0 && msgs[msgs.length - 1].role === 'assistant') {
      msgs.pop();
    }
    const lastUser = msgs[msgs.length - 1];
    if (!lastUser || lastUser.role !== 'user') return;

    const nextOffset = regenerateCounter + 1;
    setRegenerateCounter(nextOffset);

    const assistantMsg: ChatMessage = {
      id: createId(),
      role: 'assistant',
      content: '',
      createdAt: Date.now(),
    };

    setConversations((prev) =>
      prev.map((c) =>
        c.id === activeConversation.id
          ? { ...c, updatedAt: Date.now(), messages: [...msgs, assistantMsg] }
          : c
      )
    );

    await requestAssistantTurn(
      activeConversation.id,
      lastUser.content,
      activeConversation.contextState ?? { turnCount: 0 },
      assistantMsg.id,
      nextOffset
    );
  }, [
    activeConversation,
    isLoadingChat,
    regenerateCounter,
    requestAssistantTurn,
  ]);

  const handleClearCurrentChat = () => {
    if (isLoadingChat || !activeConversationId) return;
    setConversations((prev) =>
      prev.filter((c) => c.id !== activeConversationId)
    );
    setActiveConversationId(null);
  };

  const handleNewChat = () => {
    if (isLoadingChat) return;
    setActiveConversationId(null);
    setActivePage('chat');
  };

  const handleSelectConversation = (id: string) => {
    if (isLoadingChat) return;
    setActiveConversationId(id);
    setActivePage('chat');
  };

  const handleDeleteConversation = (id: string) => {
    setConversations((prev) => prev.filter((c) => c.id !== id));
    if (activeConversationId === id) {
      setActiveConversationId(null);
    }
  };

  const handleRenameConversation = (id: string, title: string) => {
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, title } : c))
    );
  };

  const handleClearAllConversations = () => {
    if (isLoadingChat) return;
    setConversations([]);
    setActiveConversationId(null);
  };

  const handleExportHistory = () => {
    const blob = new Blob([JSON.stringify(conversations, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tunebee-chat-history-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleAskTuneBeeFromPage = (prompt: string, topicContext: string) => {
    void handleSendMessage(prompt, topicContext, true);
  };

  const handleLaunchQuizCategory = (category?: string) => {
    setQuizCategoryLaunch(category);
    setActivePage('quiz');
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#252B38] text-[#F1F2F6]">
      <Sidebar
        activePage={activePage}
        onSelectPage={setActivePage}
        conversations={conversations}
        activeConversationId={activeConversationId}
        onSelectConversation={handleSelectConversation}
        onNewChat={handleNewChat}
        onDeleteConversation={handleDeleteConversation}
        isOpenMobile={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        <WorkspaceHeader
          activePage={activePage}
          activeChatTitle={activeConversation?.title}
          onSelectPage={setActivePage}
          onNewChat={handleNewChat}
          onOpenMobileMenu={() => setIsMobileSidebarOpen(true)}
          isLoadingChat={isLoadingChat}
        />

        <main className="flex-1 min-h-0 overflow-hidden">
          {activePage === 'chat' && (
            <ChatView
              messages={activeConversation?.messages ?? []}
              isLoading={isLoadingChat}
              topicContext={activeConversation?.topicContext}
              onSendMessage={(txt) => void handleSendMessage(txt)}
              onRegenerateLast={() => void handleRegenerateLast()}
              onClearChat={handleClearCurrentChat}
              onNavigate={setActivePage}
              onLaunchQuizCategory={handleLaunchQuizCategory}
            />
          )}

          {activePage === 'lyrics' && (
            <IdentifyLyricsView
              useExternalApis={settings.useExternalApis}
              onAskFollowUp={handleAskTuneBeeFromPage}
            />
          )}

          {activePage === 'recommend' && (
            <RecommendationsView
              useExternalApis={settings.useExternalApis}
              onAskChat={(prompt) => void handleSendMessage(prompt, 'Recommendations', true)}
            />
          )}

          {activePage === 'quiz' && (
            <MusicQuizView initialCategory={quizCategoryLaunch} />
          )}

          {activePage === 'search' && (
            <CatalogSearchView useExternalApis={settings.useExternalApis} />
          )}

          {activePage === 'chat-history' && (
            <ChatHistoryView
              conversations={conversations}
              onOpenConversation={handleSelectConversation}
              onRenameConversation={handleRenameConversation}
              onDeleteConversation={handleDeleteConversation}
              onClearAllConversations={handleClearAllConversations}
              onStartNewChat={handleNewChat}
            />
          )}

          {activePage === 'settings' && (
            <SettingsView
              settings={settings}
              onUpdateSettings={setSettings}
              conversationsCount={conversations.length}
              onExportHistory={handleExportHistory}
              onClearAllConversations={handleClearAllConversations}
            />
          )}

          {activePage !== 'chat' &&
            activePage !== 'lyrics' &&
            activePage !== 'recommend' &&
            activePage !== 'quiz' &&
            activePage !== 'search' &&
            activePage !== 'chat-history' &&
            activePage !== 'settings' && (
              <KnowledgePages
                pageId={activePage}
                onNavigate={setActivePage}
                onAskTuneBee={handleAskTuneBeeFromPage}
              />
            )}
        </main>
      </div>
    </div>
  );
}
