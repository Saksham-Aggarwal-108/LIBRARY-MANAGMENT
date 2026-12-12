import { useState, useRef, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { chatbotService } from '../services/libraryService';
import { useAuth } from '../hooks/useAuth';
import { BRAND_ASSETS, resolveAssetUrl } from '../assets/assetConfig';
import { sanitizeRedirectPath } from '../utils/routing';
import { ConfirmationDialog } from './ConfirmationDialog';

const DEFAULT_SUGGESTIONS = [
  '📚 Recommend a Mystery Book',
  '💻 Explain JavaScript Promises',
  '🧮 What is 25 × 16?',
  '🐍 Python Example',
  '📖 Borrowing Rules',
  '⭐ Available Books'
];

function getTimeLabel() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function formatMessageToHtml(text) {
  if (!text) return '';

  const codeBlocks = [];
  const processed = text.replace(
    /```([a-zA-Z0-9_\-.+]*)\n?([\s\S]*?)```/g,
    (match, lang, code) => {
      const idx = codeBlocks.length;
      const cleanLang = (lang || 'code').toLowerCase().trim();
      const escapedCode = code
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');

      codeBlocks.push(`
        <div class="chatbot-code-block">
          <div class="chatbot-code-header">
            <span class="chatbot-code-lang">${cleanLang}</span>
            <button class="chatbot-copy-code-btn" type="button" data-raw-code="${encodeURIComponent(code)}">📋 Copy Code</button>
          </div>
          <pre><code>${escapedCode}</code></pre>
        </div>
      `);
      return `__CHATBOT_CODE_BLOCK_${idx}__`;
    }
  );

  let escaped = processed
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  escaped = escaped.replace(
    /&lt;a href="([^"]+)" class="([^"]+)"&gt;([^&]+)&lt;\/a&gt;/g,
    '<a href="$1" class="$2">$3</a>'
  );
  escaped = escaped.replace(/`([^`\n]+)`/g, '<code class="chatbot-inline-code">$1</code>');
  escaped = escaped.replace(
    /^### (.*$)/gim,
    '<h4 style="margin: 8px 0 4px; color: var(--accent-color);">$1</h4>'
  );
  escaped = escaped.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  escaped = escaped.replace(/\*(.*?)\*/g, '<em>$1</em>');

  const lines = escaped.split('\n');
  let inList = false;
  let listType = 'ul';
  const formattedLines = [];

  lines.forEach((line) => {
    const trimmed = line.trim();
    const isBullet = trimmed.startsWith('• ') || trimmed.startsWith('- ') || trimmed.startsWith('* ');
    const isNumbered = /^\d+\.\s+/.test(trimmed);

    if (isBullet) {
      if (!inList || listType !== 'ul') {
        if (inList) formattedLines.push(`</${listType}>`);
        inList = true;
        listType = 'ul';
        formattedLines.push('<ul>');
      }
      formattedLines.push(`<li>${trimmed.replace(/^[•\-*]\s+/, '')}</li>`);
    } else if (isNumbered) {
      if (!inList || listType !== 'ol') {
        if (inList) formattedLines.push(`</${listType}>`);
        inList = true;
        listType = 'ol';
        formattedLines.push('<ol>');
      }
      formattedLines.push(`<li>${trimmed.replace(/^\d+\.\s+/, '')}</li>`);
    } else {
      if (inList) {
        inList = false;
        formattedLines.push(`</${listType}>`);
      }
      if (trimmed.length > 0) {
        formattedLines.push(`<p>${line}</p>`);
      }
    }
  });

  if (inList) formattedLines.push(`</${listType}>`);

  let resultHtml = formattedLines.join('');
  codeBlocks.forEach((blockHtml, idx) => {
    resultHtml = resultHtml.replace(`<p>__CHATBOT_CODE_BLOCK_${idx}__</p>`, blockHtml);
    resultHtml = resultHtml.replace(`__CHATBOT_CODE_BLOCK_${idx}__`, blockHtml);
  });

  return resultHtml;
}

export function KiaraChatbot() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [isOpen, setIsOpen] = useState(false);
  const [hasUnreadBadge, setHasUnreadBadge] = useState(true);
  const [inputValue, setInputValue] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [messages, setMessages] = useState([]);
  const [conversationId, setConversationId] = useState(() =>
    typeof sessionStorage !== 'undefined' ? sessionStorage.getItem('bn_chatbot_conv_id') : null
  );
  const [copiedId, setCopiedId] = useState(null);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const messagesRef = useRef(null);
  const inputRef = useRef(null);

  const createWelcomeMessage = useCallback(() => {
    const firstName = user?.name ? ` ${user.name.split(' ')[0]}` : '';
    return {
      id: `welcome-${Date.now()}`,
      sender: 'bot',
      text: `Hey${firstName}! 🐱 Welcome to BookNest! I'm **Kiara** (Kaira), your intelligent AI assistant and library companion.\n\nAsk me about anything — programming, math problems, science, literature, general knowledge, or discovering your next great book!`,
      books: [],
      suggestions: DEFAULT_SUGGESTIONS,
      time: getTimeLabel()
    };
  }, [user]);

  useEffect(() => {
    if (isOpen && messages.length === 0) {
      setMessages([createWelcomeMessage()]);
    }
  }, [isOpen, messages.length, createWelcomeMessage]);

  useEffect(() => {
    if (messagesRef.current) {
      messagesRef.current.scrollTop = messagesRef.current.scrollHeight;
    }
  }, [messages, isSending]);

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 150);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleEsc = (e) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [isOpen]);

  const sendMessage = useCallback(
    async (rawText) => {
      const text = (rawText || '').trim();
      if (!text || isSending) return;

      setIsSending(true);
      setInputValue('');
      if (inputRef.current) inputRef.current.style.height = 'auto';

      const userMsg = {
        id: `usr-${Date.now()}`,
        sender: 'user',
        text,
        time: getTimeLabel()
      };
      setMessages((prev) => [...prev, userMsg]);

      try {
        const response = await chatbotService.sendMessage(text, conversationId);
        if (response && response.success) {
          if (response.conversationId) {
            setConversationId(response.conversationId);
            sessionStorage.setItem('bn_chatbot_conv_id', response.conversationId);
          }

          setMessages((prev) => [
            ...prev,
            {
              id: `bot-${Date.now()}`,
              sender: 'bot',
              text: response.reply || 'Here is what I found for you!',
              books: response.books || [],
              suggestions: response.suggestions || [],
              time: getTimeLabel()
            }
          ]);
        } else {
          throw new Error((response && response.message) || 'Failed to receive a response from Kaira.');
        }
      } catch (err) {
        setMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            sender: 'error',
            text: err.message || 'Something went wrong while chatting with Kaira.',
            failedText: text,
            time: getTimeLabel()
          }
        ]);
      } finally {
        setIsSending(false);
        inputRef.current?.focus();
      }
    },
    [conversationId, isSending]
  );

  const handleClearChat = async () => {
    setConfirmClearOpen(false);
    await chatbotService.clearConversation(conversationId);
    const nextId = `conv_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
    setConversationId(nextId);
    sessionStorage.setItem('bn_chatbot_conv_id', nextId);
    setMessages([createWelcomeMessage()]);
  };

  const handleMessagesDelegatedClick = (e) => {
    const link = e.target.closest('a.chatbot-link');
    if (link) {
      e.preventDefault();
      const href = link.getAttribute('href');
      if (href) {
        navigate(sanitizeRedirectPath(href, '/'));
      }
      return;
    }

    const codeBtn = e.target.closest('.chatbot-copy-code-btn');
    if (codeBtn) {
      const rawCode = decodeURIComponent(codeBtn.getAttribute('data-raw-code') || '');
      if (rawCode && navigator.clipboard) {
        navigator.clipboard.writeText(rawCode).then(() => {
          const orig = codeBtn.innerHTML;
          codeBtn.innerHTML = '✅ Copied!';
          setTimeout(() => {
            codeBtn.innerHTML = orig;
          }, 2000);
        }).catch(() => {});
      }
    }
  };

  const handleToggle = () => {
    setIsOpen((prev) => {
      const next = !prev;
      if (next) setHasUnreadBadge(false);
      return next;
    });
  };

  const handleInputChange = (e) => {
    setInputValue(e.target.value);
    e.target.style.height = 'auto';
    e.target.style.height = `${Math.min(e.target.scrollHeight, 84)}px`;
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(inputValue);
    }
  };

  const handleCopyBubble = (id, text) => {
    if (!navigator.clipboard) return;
    navigator.clipboard.writeText(text).then(() => {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    }).catch(() => {});
  };

  return (
    <div id="chatbot-root">
      <div className={`chatbot-fab-wrap ${isOpen ? 'is-chat-open' : ''}`}>
        <span
          id="chatbot-fab-tooltip"
          className={`chatbot-fab-tooltip ${isOpen ? 'is-hidden' : ''}`}
          style={isOpen ? { display: 'none' } : undefined}
        >
          Chat with Kiara
        </span>
        <button
          type="button"
          id="chatbot-fab"
          className={`chatbot-fab ${isOpen ? 'is-open' : ''}`}
          aria-label="Open BookNest AI Assistant"
          aria-expanded={isOpen}
          onClick={handleToggle}
        >
          {hasUnreadBadge && !isOpen && <span className="chatbot-fab-badge" id="chatbot-badge" />}
          <img
            src={BRAND_ASSETS.kairaAvatar}
            alt="Kiara Chatbot"
            className="chatbot-fab-avatar"
          />
          <svg
            className="chatbot-fab-icon icon-close"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      <div
        id="chatbot-window"
        className={`chatbot-window ${isOpen ? 'is-active' : ''}`}
        role="dialog"
        aria-labelledby="chatbot-title"
        aria-modal="true"
      >
        <div className="chatbot-header">
          <div className="chatbot-header-info">
            <div className="chatbot-avatar">
              <img
                src={BRAND_ASSETS.kairaAvatar}
                alt="Kiara Avatar"
                className="chatbot-avatar-img"
              />
              <span className="chatbot-status-indicator" title="Kiara is online" />
            </div>
            <div className="chatbot-titles">
              <span id="chatbot-title" className="chatbot-title">
                Kiara
              </span>
              <span className="chatbot-subtitle">Your Smart Library Companion</span>
            </div>
          </div>

          <div className="chatbot-header-actions">
            <button
              type="button"
              id="chatbot-clear-btn"
              className="chatbot-btn-icon"
              aria-label="Clear chat conversation"
              title="Clear chat"
              onClick={() => setConfirmClearOpen(true)}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <polyline points="3 6 5 6 21 6" />
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
              </svg>
            </button>
            <button
              type="button"
              id="chatbot-close-btn"
              className="chatbot-btn-icon"
              aria-label="Close chat window"
              title="Close"
              onClick={() => setIsOpen(false)}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        </div>

        <div
          id="chatbot-messages"
          ref={messagesRef}
          className="chatbot-messages"
          onClick={handleMessagesDelegatedClick}
        >
          {messages.map((msg) => {
            if (msg.sender === 'user') {
              return (
                <div key={msg.id} className="chat-row user-row">
                  <div className="chat-bubble">
                    <p>{msg.text}</p>
                    <span className="chat-time">{msg.time}</span>
                  </div>
                </div>
              );
            }

            if (msg.sender === 'error') {
              return (
                <div key={msg.id} className="chat-row bot-row">
                  <div className="chat-bubble" style={{ borderLeft: '3px solid #ef4444' }}>
                    <p style={{ color: '#ef4444', fontWeight: 600 }}>⚠️ Connection Alert</p>
                    <p>{msg.text}</p>
                    <button
                      type="button"
                      id="chatbot-retry-action"
                      className="chatbot-retry-btn"
                      onClick={() => sendMessage(msg.failedText)}
                    >
                      🔄 Retry Sending
                    </button>
                    <span className="chat-time">{msg.time}</span>
                  </div>
                </div>
              );
            }

            return (
              <div key={msg.id} className="chat-row bot-row">
                <img
                  src={BRAND_ASSETS.kairaAvatar}
                  alt="Kiara"
                  className="chat-msg-avatar"
                />
                <div className="chat-bubble">
                  <div dangerouslySetInnerHTML={{ __html: formatMessageToHtml(msg.text) }} />

                  {msg.books && msg.books.length > 0 && (
                    <div className="chatbot-books-grid">
                      {msg.books.map((b) => (
                        <div key={b.id} className="chatbot-book-card">
                          <img
                            src={resolveAssetUrl(b.cover)}
                            alt={b.title}
                            className="chatbot-book-cover"
                            loading="lazy"
                            onError={(e) => {
                              e.currentTarget.src = '/assets/images/books/book1.jpg';
                            }}
                          />
                          <div className="chatbot-book-info">
                            <Link
                              to={`/books/${b.id}`}
                              className="chatbot-book-title"
                              title={b.title}
                            >
                              {b.title}
                            </Link>
                            <span className="chatbot-book-author">by {b.author}</span>
                            <div className="chatbot-book-meta">
                              <span className="chatbot-book-rating">⭐ {b.rating}</span>
                              <span
                                className={`chatbot-badge-avail ${
                                  b.availability ? 'available' : 'unavailable'
                                }`}
                              >
                                {b.availability ? 'Available' : 'Checked Out'}
                              </span>
                            </div>
                          </div>
                          <Link to={`/books/${b.id}`} className="chatbot-book-action-btn">
                            View
                          </Link>
                        </div>
                      ))}
                    </div>
                  )}

                  {msg.suggestions && msg.suggestions.length > 0 && (
                    <div className="chatbot-suggestions-wrap">
                      {msg.suggestions.map((s) => (
                        <button
                          key={s}
                          type="button"
                          className="chatbot-suggestion-chip"
                          data-prompt={s}
                          onClick={() => sendMessage(s)}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="chatbot-bubble-footer">
                    <span className="chat-time">{msg.time}</span>
                    <button
                      type="button"
                      className="chatbot-copy-bubble-btn"
                      title="Copy response"
                      onClick={() => handleCopyBubble(msg.id, msg.text)}
                    >
                      {copiedId === msg.id ? '✅ Copied!' : '📋 Copy'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}

          {isSending && (
            <div className="chat-row bot-row chatbot-typing-row">
              <img src={BRAND_ASSETS.kairaAvatar} alt="Kaira" className="chat-msg-avatar" />
              <div className="chatbot-typing-bubble">
                <span className="chatbot-dot" />
                <span className="chatbot-dot" />
                <span className="chatbot-dot" />
              </div>
            </div>
          )}
        </div>

        <div className="chatbot-footer">
          <form
            id="chatbot-form"
            className="chatbot-form"
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(inputValue);
            }}
          >
            <textarea
              ref={inputRef}
              id="chatbot-input"
              className="chatbot-input"
              placeholder="Ask Kiara about code, math, study, or books..."
              rows={1}
              maxLength={2000}
              aria-label="Chat with Kiara"
              autoComplete="off"
              value={inputValue}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
            />
            <button
              type="submit"
              id="chatbot-send-btn"
              className="chatbot-send-btn"
              aria-label="Send message"
              disabled={!inputValue.trim() || isSending}
            >
              <svg className="chatbot-send-icon" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
              </svg>
            </button>
          </form>
          <div className="chatbot-form-hint">Enter to send, Shift + Enter for new line</div>
        </div>
      </div>

      <ConfirmationDialog
        isOpen={confirmClearOpen}
        title="Clear Conversation"
        message="Clear your conversation with Kaira?"
        confirmText="Clear Chat"
        cancelText="Keep Chat"
        onCancel={() => setConfirmClearOpen(false)}
        onConfirm={handleClearChat}
      />
    </div>
  );
}

export const KairaChatbot = KiaraChatbot;
