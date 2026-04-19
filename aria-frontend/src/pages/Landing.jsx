import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import '../styles/landing.css'

const SECTION_CARDS = [
  {
    id: 'prog',
    type: 'prog',
    emoji: '⟨/⟩',
    tag: 'Programming',
    title: 'Code & Logic',
    description: 'Master programming concepts with step-by-step code walkthroughs, dry runs, and real-world examples that stick.',
    topics: ['Variables & Types', 'Functions', 'Loops', 'OOP', 'Recursion', 'Data Structures', 'Algorithms'],
    cta: 'Start Coding',
    num: '01',
  },
  {
    id: 'theory',
    type: 'theory',
    emoji: '◎',
    tag: 'Theory',
    title: 'Concepts & Theory',
    description: 'Explore abstract ideas, scientific theories, and philosophical concepts through rich visual concept maps.',
    topics: ['Physics', 'Biology', 'Chemistry', 'History', 'Philosophy', 'Economics', 'Psychology'],
    cta: 'Explore Theory',
    num: '02',
  },
  {
    id: 'math',
    type: 'math',
    emoji: '∑',
    tag: 'Mathematics',
    title: 'Study Mathematics',
    description: 'Solve equations, understand proofs, and visualize mathematical relationships with LaTeX-rendered step-by-step solutions.',
    topics: ['Algebra', 'Calculus', 'Statistics', 'Linear Algebra', 'Geometry', 'Probability', 'Discrete Math'],
    cta: 'Solve Problems',
    num: '03',
  },
]

const FEATURES = [
  { icon: '🎯', title: 'Example-Focused', desc: 'Every concept taught with concrete, real-world examples' },
  { icon: '🗺️', title: 'Concept Maps', desc: 'Visual relationship diagrams connecting ideas' },
  { icon: '🏃', title: 'Code Dry Runs', desc: 'Step-by-step execution with memory state tracking' },
  { icon: '🔢', title: 'Math Viz', desc: 'LaTeX-rendered equations with animated solving' },
  { icon: '🎤', title: 'Voice Narration', desc: 'Text-to-speech explanations for every answer' },
  { icon: '📝', title: 'Study Notes', desc: 'Pinterest-style visual notes auto-generated' },
  { icon: '⚡', title: 'Multi-Provider', desc: 'NVIDIA, OpenAI, Groq, and Gemini support' },
  { icon: '🧠', title: 'Adaptive AI', desc: 'Learns your level and adjusts explanations' },
]

const STEPS = [
  { num: '1', title: 'Choose Your Mode', desc: 'Select Programming, Theory, or Math to get the right learning experience.' },
  { num: '2', title: 'Ask Your Question', desc: 'Type any question or concept you want explained in plain language.' },
  { num: '3', title: 'Learn Deeply', desc: 'ARIA responds with explanations, visuals, code walkthroughs, and study notes.' },
]

export default function Landing() {
  const [scrolled, setScrolled] = useState(false)
  const cardsRef = useRef([])

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Mouse-tracking shimmer for cards
  useEffect(() => {
    const cards = cardsRef.current
    const handlers = cards.map((card, i) => {
      if (!card) return null
      const handler = (e) => {
        const rect = card.getBoundingClientRect()
        const x = ((e.clientX - rect.left) / rect.width) * 100
        const y = ((e.clientY - rect.top) / rect.height) * 100
        card.style.setProperty('--mouse-x', `${x}%`)
        card.style.setProperty('--mouse-y', `${y}%`)
      }
      card.addEventListener('mousemove', handler)
      return handler
    })
    return () => {
      cards.forEach((card, i) => {
        if (card && handlers[i]) card.removeEventListener('mousemove', handlers[i])
      })
    }
  }, [])

  // Intersection observer for fade-in on scroll
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view')
          }
        })
      },
      { threshold: 0.1 }
    )
    document.querySelectorAll('[data-observe]').forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])

  return (
    <div className="landing">
      {/* ── NAV ── */}
      <nav className={`nav ${scrolled ? 'scrolled' : ''}`}>
        <div className="container nav-inner">
          <Link to="/" className="nav-logo">
            <div className="nav-logo-mark">A</div>
            <span className="nav-logo-text">ARIA</span>
          </Link>
          <ul className="nav-links">
            <li><a href="#sections">Sections</a></li>
            <li><a href="#how">How it Works</a></li>
            <li><a href="#features">Features</a></li>
          </ul>
          <div className="nav-cta">
            <Link to="/chat" className="btn-primary">
              Launch ARIA →
            </Link>
          </div>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section className="hero">
        <div className="orb hero-orb-1" />
        <div className="orb hero-orb-2" />
        <div className="orb hero-orb-3" />

        <div className="pill hero-badge animate-fade-up">
          <span className="dot" />
          AI-Powered Learning Platform
        </div>

        <h1 className="hero-title animate-fade-up-1">
          Learn anything with
          <span className="word-aria">ARIA</span>
        </h1>

        <span className="hero-subtitle-serif animate-fade-up-2">
          Advanced Reasoning & Interactive Assistant
        </span>

        <p className="hero-description animate-fade-up-3">
          A next-generation EdTech platform that transforms complex topics into
          beautiful, visual, voice-narrated learning experiences — powered by state-of-the-art AI.
        </p>

        <div className="hero-actions animate-fade-up-4">
          <Link to="/chat" className="btn-primary">
            <span>Start Learning</span>
            <span>→</span>
          </Link>
          <a href="#sections" className="btn-ghost">Explore Sections</a>
        </div>

        <div className="hero-stats animate-fade-up-5">
          <div className="stat-item">
            <span className="stat-num">5+</span>
            <span className="stat-label">Visualization Types</span>
          </div>
          <div className="stat-divider" />
          <div className="stat-item">
            <span className="stat-num">4</span>
            <span className="stat-label">AI Providers</span>
          </div>
          <div className="stat-divider" />
          <div className="stat-item">
            <span className="stat-num">∞</span>
            <span className="stat-label">Topics</span>
          </div>
        </div>

        <div className="hero-scroll-hint">
          <div className="scroll-line" />
          <span>Scroll to explore</span>
        </div>
      </section>

      {/* ── SECTION CARDS ── */}
      <section className="sections-panel" id="sections">
        <div className="container">
          <div className="section-label">
            <div className="section-label-line" />
            <span className="section-label-text">Learning Modes</span>
            <div className="section-label-line" />
          </div>

          <div className="sections-header">
            <h2 className="sections-title">
              Three pathways to <em>mastery</em>
            </h2>
            <p className="sections-desc">
              Each mode is fine-tuned with specialized visualizations and teaching strategies.
            </p>
          </div>

          <div className="section-cards">
            {SECTION_CARDS.map((card, i) => (
              <Link
                key={card.id}
                to={`/chat?mode=${card.id}`}
                className={`section-card ${card.type} animate-fade-up-${i + 1}`}
                ref={(el) => (cardsRef.current[i] = el)}
                data-observe
              >
                <div className={`card-icon-wrap ${card.type}`}>
                  <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: card.type === 'math' ? 22 : 20 }}>
                    {card.emoji}
                  </span>
                </div>

                <span className={`card-tag ${card.type}`}>{card.tag}</span>
                <h3 className="card-title">{card.title}</h3>
                <p className="card-description">{card.description}</p>

                <div className="card-topics">
                  {card.topics.map((t) => (
                    <span key={t} className={`topic-chip ${card.type}`}>{t}</span>
                  ))}
                </div>

                <div className={`card-cta ${card.type}`}>
                  <span>{card.cta}</span>
                  <span className="card-cta-arrow">→</span>
                </div>

                <span className="card-watermark">{card.num}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section className="how-section" id="how">
        <div className="container">
          <div className="section-label">
            <div className="section-label-line" />
            <span className="section-label-text">Process</span>
            <div className="section-label-line" />
          </div>
          <div className="sections-header">
            <h2 className="sections-title">How it <em>works</em></h2>
            <p className="sections-desc">
              Three simple steps from question to deep understanding.
            </p>
          </div>

          <div className="how-steps">
            {STEPS.map((step, i) => (
              <div className={`how-step animate-fade-up-${i + 1}`} key={step.num} data-observe>
                <div className="how-step-num">{step.num}</div>
                <h3 className="how-step-title">{step.title}</h3>
                <p className="how-step-desc">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section className="features-section" id="features">
        <div className="container">
          <div className="section-label">
            <div className="section-label-line" />
            <span className="section-label-text">Capabilities</span>
            <div className="section-label-line" />
          </div>
          <div className="sections-header">
            <h2 className="sections-title">Everything you <em>need</em></h2>
            <p className="sections-desc">
              Rich features designed to make every learning session effective.
            </p>
          </div>

          <div className="features-grid">
            {FEATURES.map((f) => (
              <div className="feature-item" key={f.title}>
                <span className="feature-icon">{f.icon}</span>
                <div className="feature-title">{f.title}</div>
                <div className="feature-desc">{f.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <div className="container">
        <div className="cta-band">
          <div className="cta-band-inner">
            <div className="orb cta-band-orb" />
            <h2 className="cta-band-title">Ready to learn differently?</h2>
            <p className="cta-band-desc">
              Start a conversation with ARIA and experience AI-powered education.
            </p>
            <Link to="/chat" className="btn-primary">
              Launch ARIA →
            </Link>
          </div>
        </div>
      </div>

      {/* ── FOOTER ── */}
      <footer className="footer">
        <div className="container footer-inner">
          <span className="footer-copy">© 2025 ARIA · Advanced Reasoning & Interactive Assistant</span>
          <div className="footer-links">
            <a href="#">GitHub</a>
            <a href="#">API Docs</a>
            <a href="#">Privacy</a>
          </div>
        </div>
      </footer>
    </div>
  )
}
