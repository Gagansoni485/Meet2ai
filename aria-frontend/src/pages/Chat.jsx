import { useState, useRef, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import '../styles/chat.css'

const MODES = [
  {
    id: 'prog',
    label: 'Programming',
    emoji: '⟨/⟩',
    placeholder: 'Ask about code, algorithms, data structures...',
    promptSuggestions: [
      { emoji: '🔄', text: 'Explain recursion with a visual example' },
      { emoji: '📦', text: 'What are closures in JavaScript?' },
      { emoji: '🌳', text: 'Walk me through binary search trees' },
      { emoji: '⚡', text: 'Difference between async/await and promises' },
    ],
  },
  {
    id: 'theory',
    label: 'Theory',
    emoji: '◎',
    placeholder: 'Ask about any concept, science, history, philosophy...',
    promptSuggestions: [
      { emoji: '⚛️', text: 'Explain quantum entanglement simply' },
      { emoji: '🧬', text: 'How does DNA replication work?' },
      { emoji: '🌍', text: 'What caused World War I?' },
      { emoji: '💭', text: 'Explain Plato\'s theory of Forms' },
    ],
  },
  {
    id: 'math',
    label: 'Mathematics',
    emoji: '∑',
    placeholder: 'Ask about equations, proofs, mathematical concepts...',
    promptSuggestions: [
      { emoji: '∫', text: 'Solve ∫x²eˣ dx step by step' },
      { emoji: '📊', text: 'Explain the Central Limit Theorem' },
      { emoji: '🔢', text: 'How does the Fourier Transform work?' },
      { emoji: '📐', text: 'Prove the Pythagorean theorem' },
    ],
  },
]

const HISTORY = [
  'What is a closure in JS?',
  'Explain Big O notation',
  'Recursive fibonacci',
  'Bayes theorem explained',
  'Integration by parts',
]

function TypingIndicator() {
  return (
    <div className="message ai" style={{ animation: 'none' }}>
      <div className="message-avatar">🤖</div>
      <div className="message-content">
        <div className="message-bubble">
          <div className="typing-indicator">
            <div className="typing-dot" />
            <div className="typing-dot" />
            <div className="typing-dot" />
          </div>
        </div>
      </div>
    </div>
  )
}

function formatTime(date) {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

function MessageBubble({ msg }) {
  return (
    <div className={`message ${msg.role}`}>
      <div className="message-avatar">
        {msg.role === 'user' ? '👤' : '🤖'}
      </div>
      <div className="message-content">
        <div className="message-bubble">
          {msg.text}
        </div>
        {msg.codeBlock && (
          <div className="message-viz-card">
            <pre><code>{msg.codeBlock}</code></pre>
          </div>
        )}
        <span className="message-time">{formatTime(msg.time)}</span>
      </div>
    </div>
  )
}

export default function Chat() {
  const [searchParams] = useSearchParams()
  const initialMode = searchParams.get('mode') || 'prog'
  const [activeMode, setActiveMode] = useState(initialMode)
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const bottomRef = useRef(null)
  const textareaRef = useRef(null)

  const mode = MODES.find((m) => m.id === activeMode) || MODES[0]

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isLoading])

  const autoResize = (el) => {
    el.style.height = 'auto'
    el.style.height = Math.min(el.scrollHeight, 140) + 'px'
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handlePromptClick = (text) => {
    setInput(text)
    textareaRef.current?.focus()
  }

  const handleSend = async () => {
    const text = input.trim()
    if (!text || isLoading) return

    const userMsg = { role: 'user', text, time: new Date() }
    setMessages((prev) => [...prev, userMsg])
    setInput('')
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
    }
    setIsLoading(true)

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, mode: activeMode }),
      })

      if (!response.ok) throw new Error('API error')

      const data = await response.json()
      const aiMsg = {
        role: 'ai',
        text: data.display || data.speech || 'Here is what I found...',
        codeBlock: data.visualization?.type === 'code' ? data.visualization.code : null,
        time: new Date(),
      }
      setMessages((prev) => [...prev, aiMsg])
    } catch {
      // Demo mode — generate a mock reply
      const demos = {
        prog: `Great question! Let me walk you through this step by step.\n\nIn programming, **${text.substring(0, 30)}...** is a fundamental concept that underpins much of modern software development. I've prepared a visual code walkthrough and concept map for you.`,
        theory: `Excellent topic! **${text.substring(0, 30)}...** is a fascinating area of study. Let me break this down into digestible concepts with a visual concept map and study notes.`,
        math: `Let's solve this systematically. For **${text.substring(0, 30)}...**, I'll show you the step-by-step mathematical reasoning with LaTeX-rendered equations.`,
      }
      const aiMsg = {
        role: 'ai',
        text: demos[activeMode] || 'I\'d be happy to help with that! Connect the backend to get full AI-powered explanations with visualizations.',
        time: new Date(),
      }
      setMessages((prev) => [...prev, aiMsg])
    }

    setIsLoading(false)
  }

  const handleClear = () => setMessages([])

  return (
    <div className="chat-layout">
      {/* ── SIDEBAR ── */}
      <aside className="chat-sidebar">
        <div className="sidebar-top">
          <Link to="/" className="sidebar-logo">
            <div className="sidebar-logo-mark">A</div>
            <span className="sidebar-logo-text">ARIA</span>
          </Link>
          <button className="new-chat-btn" onClick={handleClear}>
            <span>✦</span> New Conversation
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="mode-switcher">
          <span className="mode-label">Learning Mode</span>
          <div className="mode-options">
            {MODES.map((m) => (
              <button
                key={m.id}
                className={`mode-option ${m.id} ${activeMode === m.id ? 'active' : ''}`}
                onClick={() => setActiveMode(m.id)}
              >
                <span className={`mode-dot ${m.id}`} />
                <span className="mode-name">{m.emoji} {m.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* History */}
        <div className="sidebar-history">
          <span className="history-group-title">Recent</span>
          {HISTORY.map((item) => (
            <div
              key={item}
              className="history-item"
              onClick={() => handlePromptClick(item)}
            >
              <div className="history-item-text">{item}</div>
            </div>
          ))}
        </div>
      </aside>

      {/* ── MAIN ── */}
      <main className="chat-main">
        {/* Header */}
        <div className="chat-header">
          <div className="chat-mode-indicator">
            <div className={`mode-badge ${activeMode}`}>
              <span>{mode.emoji}</span>
              <span>{mode.label}</span>
            </div>
            <span className="chat-title">ARIA Assistant</span>
          </div>
          <div className="chat-header-actions">
            <button className="icon-btn" title="Voice input">🎤</button>
            <button className="icon-btn" title="Settings">⚙</button>
            <button className="icon-btn" onClick={handleClear} title="Clear chat">🗑</button>
          </div>
        </div>

        {/* Messages */}
        <div className="chat-messages">
          {messages.length === 0 ? (
            <div className="chat-welcome">
              <div className="welcome-orb">{mode.emoji}</div>
              <h2 className="welcome-title">Ask ARIA anything</h2>
              <p className="welcome-sub">
                I'm specialized in <strong>{mode.label}</strong>. Ask me to explain concepts,
                walk through code, solve equations, or explore ideas.
              </p>

              <div className="welcome-prompts">
                {mode.promptSuggestions.map((p) => (
                  <button
                    key={p.text}
                    className="welcome-prompt-btn"
                    onClick={() => handlePromptClick(p.text)}
                  >
                    <span className="prompt-emoji">{p.emoji}</span>
                    <span className="prompt-text">{p.text}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {messages.map((msg, i) => (
                <MessageBubble key={i} msg={msg} />
              ))}
              {isLoading && <TypingIndicator />}
            </>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="chat-input-area">
          <div className="input-wrapper">
            <textarea
              ref={textareaRef}
              className="chat-input"
              placeholder={mode.placeholder}
              value={input}
              rows={1}
              onChange={(e) => {
                setInput(e.target.value)
                autoResize(e.target)
              }}
              onKeyDown={handleKeyDown}
            />
            <div className="input-actions">
              <button className="icon-btn" title="Voice">🎤</button>
              <button
                className="send-btn"
                onClick={handleSend}
                disabled={!input.trim() || isLoading}
                title="Send"
              >
                ↑
              </button>
            </div>
          </div>
          <p className="input-hint">
            Press <kbd>Enter</kbd> to send · <kbd>Shift+Enter</kbd> for new line
          </p>
        </div>
      </main>
    </div>
  )
}
