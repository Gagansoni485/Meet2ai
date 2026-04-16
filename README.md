# 🎓 ARIA EdTech Agent — NVIDIA AI Edition

**ARIA** (Advanced Reasoning & Interactive Assistant) is an AI-powered educational platform that provides interactive learning experiences with voice support, visual explanations, and step-by-step code execution.

## ✨ Features

- 🗣 **Voice I/O**: Speak in Hindi or English, interrupt anytime
- 🧠 **Concept Maps**: Animated node diagrams for theories and systems
- 💻 **Code Dry Run**: Step-by-step execution with memory visualization
- ∑ **Math Steps**: LaTeX equation proofs with detailed explanations
- 🔀 **Process Flow**: Algorithm flowcharts and decision trees
- 🚀 **NVIDIA AI**: Powered by Llama 3.1 405B Instruct model

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- NVIDIA API key (get free at [build.nvidia.com](https://build.nvidia.com/))
- Optional: ElevenLabs API key for premium TTS

### Backend Setup

1. Navigate to backend directory:
```bash
cd aria-bedrock/backend
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
```bash
# Copy .env file and edit it
cp .env .env.local
```

Edit `.env` and add your NVIDIA API key:
```env
NVIDIA_API_KEY=nvapi-xxxxxxxxxxxxxxxxxxxxx
NVIDIA_MODEL_ID=meta/llama-3.1-405b-instruct
```

4. Start the backend server:
```bash
npm run dev
```

Server will start at `http://localhost:5000`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd aria-bedrock/frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

Frontend will start at `http://localhost:5173`

## 🔑 Getting Your NVIDIA API Key

1. Visit [build.nvidia.com](https://build.nvidia.com/)
2. Sign up or log in with your NVIDIA account
3. Navigate to your profile/API keys section
4. Generate a new API key
5. Copy the key and add it to your `.env` file

The NVIDIA API offers a generous free tier for development and testing.

## 📚 Available Models

You can change the model in your `.env` file:

- `meta/llama-3.1-405b-instruct` (default - most capable)
- `meta/llama-3.1-70b-instruct` (faster, good quality)
- `mistralai/mixtral-8x7b-instruct-v0.1`
- `google/gemma-2-27b-it`

## 🎤 Voice Features

### Text-to-Speech
- **ElevenLabs** (premium): Set `ELEVENLABS_API_KEY` in `.env`
- **Browser TTS** (fallback): Works automatically if ElevenLabs is not configured

### Speech Recognition
- Uses Web Speech API (Chrome/Edge recommended)
- Supports both Hindi and English
- Real-time transcription

## 🎨 Visualization Types

### 1. Concept Maps
For theories, systems, biology, history, CS topics
- Interactive node diagrams
- Color-coded relationships
- Emoji indicators

### 2. Code Dry Run
For algorithms, functions, data structures
- Line-by-line execution
- Memory state tracking
- Call stack visualization
- Input/output display

### 3. Math Steps
For equations, proofs, calculus, algebra
- LaTeX rendering
- Step-by-step derivations
- Key facts and notes

### 4. Process Flow
For workflows, lifecycles, decision trees
- Flowchart visualization
- Decision nodes
- Process steps

## 🌐 API Endpoints

### Backend Routes

- `GET /api/health` - Health check and service status
- `POST /api/chat` - Send messages to AI
- `POST /api/tts` - Text-to-speech conversion

## 🛠 Tech Stack

### Backend
- Express.js
- NVIDIA API (OpenAI-compatible endpoint)
- ElevenLabs TTS API
- Helmet (security)
- Rate limiting

### Frontend
- React 18
- Vite
- Axios
- KaTeX (math rendering)
- Web Speech API

## 📝 Example Prompts

Try these to see ARIA in action:

- "Explain recursion with a detailed concept map and an example"
- "Show me bubble sort in Python with a complete step-by-step dry run"
- "Derive and explain the quadratic formula step by step"
- "Explain React useState and useEffect with code examples"
- "How does an HTTP request work end to end?"
- "हिंदी में OOP समझाओ" (Explain OOP in Hindi)

## 🔒 Security

- API keys stored server-side only
- CORS configured for frontend origin
- Rate limiting on all endpoints
- Helmet security headers
- Input validation

## 🐛 Troubleshooting

### Backend won't start
- Check Node.js version (18+)
- Verify NVIDIA_API_KEY is set in `.env`
- Check port 5000 is not in use

### Frontend can't connect
- Ensure backend is running on port 5000
- Check CORS settings in `server.js`
- Verify frontend proxy in `vite.config.js`

### Voice not working
- Use Chrome or Edge browser
- Allow microphone permissions
- Check browser console for errors

### NVIDIA API errors
- Verify API key is valid
- Check rate limits (free tier)
- Ensure model ID is correct

## 📄 License

MIT License - feel free to use for educational purposes

## 🤝 Contributing

Contributions welcome! Please open an issue or PR.

## 📧 Support

For issues or questions, please open a GitHub issue.

---

Built with ❤️ for education
