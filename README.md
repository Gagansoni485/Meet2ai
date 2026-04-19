# ARIA - Advanced Reasoning & Interactive Assistant

An AI-powered EdTech platform that provides comprehensive, interactive learning experiences with visualizations, voice narration, and multi-provider AI support.

## Features

### 🎨 Beautiful Landing Page
- Modern, elegant design with warm amber/gold accents
- Glass morphism effects and smooth animations
- Capabilities showcase with interactive cards
- Quick access to chat interface
- Responsive and accessible

### 🎯 Comprehensive Teaching System
- **Example-Focused Explanations**: Detailed, step-by-step explanations tied directly to code examples
- **Conversational Tone**: Friendly, approachable teaching style
- **Multiple Visualizations**: Every question gets multiple visual aids

### 📊 Rich Visualizations

1. **StudyNotes** (Pinterest-style)
   - Lined paper background with red margin
   - Numbered sections with colored circles
   - Three diagram types: labeled, cycle, comparison
   - Yellow "Key Points" box

2. **CodeDryRun** (Step-by-step code execution)
   - Line-by-line code walkthrough
   - Memory state tracking
   - Call stack visualization
   - Output display

3. **ConceptMap** (Relationship diagrams)
   - Shows how concepts connect
   - Animated node appearance
   - Curved edges with labels
   - Clean, non-overlapping layout

4. **MathViz** (Mathematical solutions)
   - Step-by-step equation solving
   - LaTeX rendering
   - Highlighted steps

5. **FlowViz** (Process workflows)
   - Decision trees
   - Process flows
   - Lifecycle diagrams

### 🎤 Voice Features
- Text-to-speech narration
- Voice input support
- Animated voice orb

### 🤖 Multi-Provider AI Support
- **NVIDIA AI** (default)
- **OpenAI**
- **Groq**
- **Google Gemini**

## Project Structure

```
aria-bedrock/
├── backend/
│   ├── routes/
│   │   ├── chat.js          # AI chat endpoint with JSON parsing
│   │   ├── tts.js           # Text-to-speech
│   │   └── health.js        # Health check
│   ├── utils/
│   │   ├── nvidiaClient.js  # NVIDIA API client
│   │   ├── openaiClient.js  # OpenAI client
│   │   ├── groqClient.js    # Groq client
│   │   ├── geminiClient.js  # Gemini client
│   │   └── systemPrompt.js  # Comprehensive teaching prompt
│   └── server.js            # Express server
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── MessageBubble.jsx
│   │   │   ├── VoiceOrb.jsx
│   │   │   └── viz/
│   │   │       ├── StudyNotes.jsx
│   │   │       ├── CodeDryRun.jsx
│   │   │       ├── ConceptMap.jsx
│   │   │       ├── MathViz.jsx
│   │   │       └── FlowViz.jsx
│   │   ├── pages/
│   │   │   ├── Landing.jsx  # Beautiful landing page
│   │   │   └── Chat.jsx     # Chat interface
│   │   ├── hooks/
│   │   │   └── useVoice.js
│   │   ├── styles/
│   │   │   ├── theme.css    # Design system
│   │   │   └── global.css
│   │   └── main.jsx         # Router setup
│   └── index.html
└── README.md
```

## Setup

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file:
```env
# Choose your AI provider
AI_PROVIDER=nvidia  # Options: nvidia, openai, groq, gemini

# NVIDIA API (default)
NVIDIA_API_KEY=your_nvidia_api_key_here
NVIDIA_MODEL_ID=meta/llama-3.1-8b-instruct

# OpenAI (optional)
OPENAI_API_KEY=your_openai_api_key_here
OPENAI_MODEL_ID=gpt-4

# Groq (optional)
GROQ_API_KEY=your_groq_api_key_here
GROQ_MODEL_ID=llama-3.1-70b-versatile

# Gemini (optional)
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL_ID=gemini-1.5-pro

PORT=3001
```

4. Start the server:
```bash
npm start
```

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open browser to `http://localhost:5173`

## Navigation

- **Landing Page**: `http://localhost:5173/` - Beautiful home page with feature showcase
- **Chat Interface**: `http://localhost:5173/chat` - Interactive learning chat

## Usage

### Ask Any Question

The AI will automatically provide:
1. **Spoken Explanation** (150-250 words)
2. **Detailed Text Explanation** (600-900 words)
3. **Primary Visualization** (code/studynotes/math/flow)
4. **Concept Map** (showing relationships)
5. **Summary Notes** (3-4 quick reference boxes)

### Question Types

**Programming Questions:**
- Variables, functions, loops, conditionals
- Gets: Code execution + Concept map + Notes

**Math Questions:**
- Equations, derivatives, integrals
- Gets: Math steps + Concept map + Notes

**Science/Theory Questions:**
- Biology, physics, chemistry, history
- Gets: StudyNotes + Concept map + Notes

## Key Features

### Mandatory Components for ALL Questions
- ✅ Primary visualization
- ✅ Secondary visualization (concept map)
- ✅ Summary notes (3-4 boxes)

### Teaching Approach
- Example-focused explanations
- Line-by-line code walkthroughs
- Real-world analogies
- Common mistakes highlighted
- Pro tips included

### JSON Response Structure
```json
{
  "speech": "Conversational explanation...",
  "display": "Detailed markdown explanation...",
  "language": "en",
  "visualization": {
    "type": "code|studynotes|math|flow",
    ...
  },
  "secondaryVisualization": {
    "type": "concept",
    "nodes": [...],
    "edges": [...]
  },
  "notes": [
    {
      "title": "Key Concepts",
      "emoji": "💡",
      "points": [...]
    }
  ]
}
```

## Technologies Used

### Backend
- Node.js + Express
- Axios for API calls
- Multiple AI provider support

### Frontend
- React + Vite
- Custom visualization components
- Web Speech API for voice

## API Endpoints

- `POST /api/chat` - Send message to AI
- `POST /api/tts` - Text-to-speech conversion
- `GET /api/health` - Health check

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| AI_PROVIDER | AI provider to use (nvidia/openai/groq/gemini) | Yes |
| NVIDIA_API_KEY | NVIDIA API key | If using NVIDIA |
| OPENAI_API_KEY | OpenAI API key | If using OpenAI |
| GROQ_API_KEY | Groq API key | If using Groq |
| GEMINI_API_KEY | Gemini API key | If using Gemini |
| PORT | Backend port (default: 3001) | No |

## Contributing

Feel free to submit issues and pull requests!

## License

MIT License
