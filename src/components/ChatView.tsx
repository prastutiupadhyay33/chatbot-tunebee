import React, { useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  Send,
  Copy,
  Check,
  RotateCcw,
  Trash2,
  Music,
  Loader2,
  AlertCircle,
  HelpCircle,
  Info,
} from 'lucide-react';
import { ChatMessage, PageId } from '../types';
import { TuneBeeLogo } from './TuneBeeLogo';
import { TrackCard } from './TrackCard';

interface ChatViewProps {
  messages: ChatMessage[];
  isLoading: boolean;
  topicContext?: string;
  onSendMessage: (text: string) => void;
  onRegenerateLast: () => void;
  onClearChat: () => void;
  onNavigate: (page: PageId) => void;
  onLaunchQuizCategory: (category?: string) => void;
}

const STARTER_PROMPTS = [
  {
    category: 'Hindi & Urdu',
    language: 'Ghazal & Sufi',
    prompt: 'Recommend Hindi & Urdu songs',
  },
  {
    category: 'Urdu & English',
    language: 'Fusion & Indie',
    prompt: 'Recommend Urdu & English fusion songs',
  },
  {
    category: 'Mashup Songs',
    language: 'Mixtapes & Remixes',
    prompt: 'Recommend Bollywood & Punjabi mashup songs',
  },
  {
    category: 'Lyrics Paragraph',
    language: 'Haryanvi / Urdu / Hindi',
    prompt: 'tajdar e haram ho nigaah e karam',
  },
  {
    category: 'Regional & Global',
    language: 'Haryanvi, Gujarati & All',
    prompt: 'Recommend Haryanvi and Gujarati songs',
  },
  {
    category: 'Music Theory',
    language: 'Knowledge',
    prompt: 'What is the difference between a scale, a mode, and a raga?',
  },
];

export const ChatView: React.FC<ChatViewProps> = ({
  messages,
  isLoading,
  topicContext,
  onSendMessage,
  onRegenerateLast,
  onClearChat,
  onNavigate,
  onLaunchQuizCategory,
}) => {
  const [inputValue, setInputValue] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = inputValue.trim();
    if (!trimmed || isLoading) return;
    onSendMessage(trimmed);
    setInputValue('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputValue(e.target.value);
    const el = e.target;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const lastAssistantIndex = (() => {
    for (let i = messages.length - 1; i >= 0; i -= 1) {
      if (messages[i].role === 'assistant') return i;
    }
    return -1;
  })();

  return (
    <div className="flex flex-col h-full bg-[#343F50]">
      {/* Top Toolbar */}
      <div className="px-4 sm:px-6 py-3 border-b border-[#B9C1CE]/12 bg-[#252B38]/40 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <h1 className="font-display text-base sm:text-lg font-semibold text-[#F1F2F6] truncate">
            Music Knowledge Assistant
          </h1>
          {topicContext && (
            <span className="hidden sm:inline text-xs text-[#75C9C0] truncate">
              · {topicContext}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('lyrics')}
            className="px-3 py-1.5 rounded-lg text-xs font-medium text-[#B9C1CE] hover:text-[#F1F2F6] bg-[#303849] hover:bg-[#3B475A] border border-[#B9C1CE]/14 transition-colors whitespace-nowrap"
          >
            Identify Lyrics
          </button>
          <button
            type="button"
            onClick={() => onNavigate('quiz')}
            className="hidden sm:inline-flex px-3 py-1.5 rounded-lg text-xs font-medium text-[#B9C1CE] hover:text-[#F1F2F6] bg-[#303849] hover:bg-[#3B475A] border border-[#B9C1CE]/14 transition-colors whitespace-nowrap"
          >
            Music Quiz
          </button>
          {messages.length > 0 && (
            <button
              type="button"
              onClick={onClearChat}
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#B9C1CE] hover:text-[#E8C46A] bg-[#303849] hover:bg-[#3B475A] border border-[#B9C1CE]/14 transition-colors disabled:opacity-50 whitespace-nowrap"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear Chat</span>
            </button>
          )}
        </div>
      </div>

      {/* Message Thread */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6">
        <div className="max-w-3xl mx-auto">
          {messages.length === 0 ? (
            <div className="py-5 sm:py-8 space-y-7">
              <div className="space-y-3.5">
                <TuneBeeLogo size="lg" />
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#F1F2F6] tracking-tight text-balance">
                  Your free music knowledge assistant—no API key required.
                </h2>
                <p className="text-[15px] text-[#B9C1CE] leading-relaxed max-w-2xl">
                  Identify songs from any line or multi-line paragraph in Hindi,
                  Urdu, Hindi &amp; Urdu, Urdu &amp; English, Punjabi, Haryanvi,
                  Gujarati, Tamil, Korean, Arabic, or any world language—plus
                  mashup recommendations, iTunes &amp; MusicBrainz lookup, music
                  theory, and quizzes.
                </p>
              </div>

              <div className="space-y-3">
                <p className="text-xs font-semibold tracking-wide text-[#B9C1CE]/80">
                  Try Asking TuneBee
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {STARTER_PROMPTS.map((item) => (
                    <button
                      key={item.prompt}
                      type="button"
                      onClick={() => onSendMessage(item.prompt)}
                      className="text-left p-4 rounded-xl bg-[#252B38]/75 hover:bg-[#252B38] border border-[#B9C1CE]/14 hover:border-[#9B8AE8]/55 transition-colors duration-150 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9B8AE8]"
                    >
                      <div className="flex items-center gap-2 text-xs text-[#75C9C0] mb-1.5">
                        <span className="font-medium">{item.category}</span>
                        <span aria-hidden="true" className="text-[#B9C1CE]/50">
                          ·
                        </span>
                        <span className="text-[#B9C1CE]">{item.language}</span>
                      </div>
                      <p className="text-sm text-[#F1F2F6] group-hover:text-white leading-snug">
                        {item.prompt}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {messages.map((msg, idx) => {
                const isUser = msg.role === 'user';
                const isLastAssistant = idx === lastAssistantIndex;

                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`w-full max-w-[95%] sm:max-w-[88%] rounded-2xl px-4 sm:px-5 py-3.5 ${
                        isUser
                          ? 'bg-[#9B8AE8] text-[#1D222D] rounded-br-sm sm:w-auto'
                          : msg.error
                            ? 'bg-[#252B38] border border-[#E8C46A]/50 text-[#F1F2F6] rounded-bl-sm'
                            : 'bg-[#252B38]/92 border border-[#B9C1CE]/14 text-[#F1F2F6] rounded-bl-sm'
                      }`}
                    >
                      {!isUser && (
                        <div className="flex items-center gap-2 mb-2 text-xs text-[#B9C1CE]">
                          {msg.error ? (
                            <AlertCircle className="w-3.5 h-3.5 text-[#E8C46A]" />
                          ) : (
                            <Music className="w-3.5 h-3.5 text-[#9B8AE8]" />
                          )}
                          <span className="font-semibold text-[#F1F2F6]">TuneBee</span>
                          {msg.intent && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-[#75C9C0] capitalize">
                                {msg.intent}
                              </span>
                            </>
                          )}
                          <span aria-hidden="true">·</span>
                          <span className="font-mono text-[11px] text-[#B9C1CE]/75">
                            {new Date(msg.createdAt).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>
                      )}

                      {isUser ? (
                        <p className="text-[15px] font-medium leading-relaxed whitespace-pre-wrap">
                          {msg.content}
                        </p>
                      ) : msg.content ? (
                        <div className="tunebee-prose">
                          <ReactMarkdown remarkPlugins={[remarkGfm]}>
                            {msg.content}
                          </ReactMarkdown>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 text-sm text-[#B9C1CE] py-1">
                          <Loader2 className="w-4 h-4 animate-spin text-[#9B8AE8]" />
                          <span>Searching music knowledge & catalogs...</span>
                        </div>
                      )}

                      {/* Lyrics Match Candidates inside Chat */}
                      {!isUser && msg.lyricsResult && (
                        <div className="mt-4 space-y-3">
                          {msg.lyricsResult.matches.map((match) => (
                            <div
                              key={match.id}
                              className="p-3.5 rounded-xl bg-[#303849] border border-[#9B8AE8]/35 space-y-2"
                            >
                              <div className="flex items-start gap-3">
                                {match.artworkUrl ? (
                                  <img
                                    src={match.artworkUrl}
                                    alt={`${match.title} artwork`}
                                    referrerPolicy="no-referrer"
                                    className="w-12 h-12 rounded-lg object-cover shrink-0"
                                  />
                                ) : (
                                  <div className="w-12 h-12 rounded-lg bg-[#252B38] flex items-center justify-center shrink-0">
                                    <Music className="w-5 h-5 text-[#9B8AE8]" />
                                  </div>
                                )}
                                <div className="min-w-0 flex-1">
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <h4 className="font-display text-base font-semibold text-[#F1F2F6]">
                                      {match.title}
                                    </h4>
                                    <span className="font-mono text-xs font-semibold text-[#75C9C0]">
                                      {match.confidence}% ({match.matchType})
                                    </span>
                                  </div>
                                  <p className="text-xs text-[#B9C1CE]">
                                    {match.artist} · {match.album} ({match.year}) ·{' '}
                                    {match.language}
                                  </p>
                                  <p className="text-xs text-[#E8C46A] mt-1">
                                    {match.explanation}
                                  </p>
                                </div>
                              </div>
                              {match.previewUrl && (
                                <audio
                                  controls
                                  preload="none"
                                  src={match.previewUrl}
                                  className="w-full h-8"
                                />
                              )}
                            </div>
                          ))}

                          <p className="text-[11px] text-[#B9C1CE]/75 flex items-start gap-1.5">
                            <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#75C9C0]" />
                            <span>{msg.lyricsResult.limitationNote}</span>
                          </p>
                        </div>
                      )}

                      {/* Recommendation Cards */}
                      {!isUser &&
                        msg.recommendations &&
                        msg.recommendations.length > 0 && (
                          <div className="mt-4 grid grid-cols-1 gap-2.5">
                            {msg.recommendations.map((track) => (
                              <TrackCard key={track.id} track={track} surface="inset" />
                            ))}
                          </div>
                        )}

                      {/* Search Results Cards */}
                      {!isUser &&
                        msg.searchResults &&
                        msg.searchResults.length > 0 && (
                          <div className="mt-4 grid grid-cols-1 gap-2.5">
                            {msg.searchResults.map((track) => (
                              <TrackCard key={track.id} track={track} surface="inset" />
                            ))}
                          </div>
                        )}

                      {/* Quiz Launch Card */}
                      {!isUser && msg.quizPrompt && (
                        <div className="mt-4 p-3.5 rounded-xl bg-[#303849] border border-[#75C9C0]/35 flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-2 text-xs text-[#F1F2F6]">
                            <HelpCircle className="w-4 h-4 text-[#75C9C0]" />
                            <span>
                              {msg.quizPrompt.suggestedCategory
                                ? `Category ready: ${msg.quizPrompt.suggestedCategory}`
                                : '7 categories available · 4-option randomized questions'}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              onLaunchQuizCategory(msg.quizPrompt?.suggestedCategory)
                            }
                            className="px-3.5 py-1.5 rounded-lg bg-[#75C9C0] hover:bg-[#86D5CC] text-[#1D222D] text-xs font-semibold transition-colors"
                          >
                            Start Music Quiz
                          </button>
                        </div>
                      )}

                      {/* Graceful External API Warning */}
                      {!isUser &&
                        msg.externalWarnings &&
                        msg.externalWarnings.length > 0 && (
                          <div className="mt-3 p-2.5 rounded-lg bg-[#303849]/90 border border-[#E8C46A]/35 text-xs text-[#E8C46A] flex items-start gap-2">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                            <span>{msg.externalWarnings.join(' ')}</span>
                          </div>
                        )}

                      {/* Follow-up Suggestions */}
                      {!isUser &&
                        msg.followUpSuggestions &&
                        msg.followUpSuggestions.length > 0 && (
                          <div className="mt-3.5 pt-2.5 border-t border-[#B9C1CE]/12 flex flex-wrap gap-2">
                            {msg.followUpSuggestions.map((sug) => (
                              <button
                                key={sug}
                                type="button"
                                disabled={isLoading}
                                onClick={() => onSendMessage(sug)}
                                className="text-left px-2.5 py-1 rounded-md bg-[#303849] hover:bg-[#3B475A] border border-[#B9C1CE]/14 text-xs text-[#B9C1CE] hover:text-[#F1F2F6] transition-colors"
                              >
                                {sug}
                              </button>
                            ))}
                          </div>
                        )}
                    </div>

                    {/* Message Actions */}
                    {!isUser && msg.content && (
                      <div className="flex items-center gap-3 mt-1.5 px-1">
                        <button
                          type="button"
                          onClick={() => handleCopy(msg.id, msg.content)}
                          className="inline-flex items-center gap-1.5 text-xs text-[#B9C1CE] hover:text-[#F1F2F6] py-1 transition-colors"
                        >
                          {copiedId === msg.id ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-[#75C9C0]" />
                              <span className="text-[#75C9C0]">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Copy response</span>
                            </>
                          )}
                        </button>

                        {isLastAssistant && !isLoading && (
                          <button
                            type="button"
                            onClick={onRegenerateLast}
                            className="inline-flex items-center gap-1.5 text-xs text-[#B9C1CE] hover:text-[#9B8AE8] py-1 transition-colors"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>Regenerate</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}

              <div ref={messagesEndRef} />
            </div>
          )}
        </div>
      </div>

      {/* Input Composer */}
      <div className="px-4 sm:px-6 py-4 border-t border-[#B9C1CE]/12 bg-[#252B38]/65 shrink-0">
        <form onSubmit={handleSubmit} className="max-w-3xl mx-auto">
          <div className="flex items-end gap-2.5 bg-[#303849] border border-[#B9C1CE]/20 focus-within:border-[#9B8AE8] rounded-xl px-3.5 py-2.5 transition-colors">
            <textarea
              ref={textareaRef}
              rows={1}
              value={inputValue}
              onChange={handleTextareaChange}
              onKeyDown={handleKeyDown}
              placeholder="Ask about music theory, recommend songs in any language (Hindi, Punjabi, Haryanvi, Gujarati, Tamil, K-Pop...), or paste single/multi-line lyrics..."
              aria-label="Ask TuneBee a music question"
              className="flex-1 bg-transparent text-sm sm:text-[15px] text-[#F1F2F6] placeholder-[#B9C1CE]/60 resize-none focus:outline-none max-h-40 py-1 leading-relaxed"
            />
            <button
              type="submit"
              disabled={isLoading || !inputValue.trim()}
              aria-label="Send message"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#9B8AE8] hover:bg-[#AA9BEE] disabled:bg-[#343F50] disabled:text-[#B9C1CE]/50 text-[#1D222D] font-semibold text-sm transition-colors shrink-0 cursor-pointer disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
              <span className="hidden sm:inline">
                {isLoading ? 'Working' : 'Send'}
              </span>
            </button>
          </div>
          <p className="mt-2 text-[11px] text-[#B9C1CE]/65 text-center">
            Powered by TuneBee’s local music engine + free iTunes, MusicBrainz &amp; LRCLIB APIs. Press Enter to send.
          </p>
        </form>
      </div>
    </div>
  );
};
