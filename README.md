# AI Bridge — Chrome Extension

[![Chrome Extension](https://img.shields.io/badge/Chrome-Extension-blue)](https://github.com/darshil2032007/AI-Bridge)
[![React](https://img.shields.io/badge/React-18-61DAFB)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)](https://www.typescriptlang.org)
[![License](https://img.shields.io/badge/License-MIT-green)](./LICENSE)
[![Open Source](https://img.shields.io/badge/Open%20Source-Yes-success)](https://github.com/darshil2032007/AI-Bridge)

> Transfer conversations between ChatGPT, Claude, Gemini, Perplexity, and Grok without losing context. AI Bridge extracts conversation history, generates structured context using Groq AI, and helps you continue your work seamlessly across AI platforms.

---

## Features

- **5 Platform Support** — ChatGPT, Claude, Gemini, Perplexity, Grok
- **Smart Context Extraction** — Uses Groq AI (LLaMA 3.3 70B) to analyze your conversation
- **One-Click Transfer** — Opens the target AI platform and auto-pastes your context
- **Usage Tracking** — Monitors context window usage with a visual progress bar
- **Dark Mode UI** — Beautiful glassmorphism design
- **100% Local** — Your API key is stored in Chrome's local storage. No backend, no database.

---

## Screenshots

| Home | Context Analysis |
|------|-----------------|
| ![Home](screenshots/home.png) | ![Analysis](screenshots/analysis.png) |

| Transfer | Settings |
|----------|----------|
| ![Transfer](screenshots/transfer.png) | ![Settings](screenshots/settings.png) |

---

## Quick Installation

> For users who just want to use AI Bridge — no development setup needed.

1. [Download the repository ZIP](https://github.com/darshil2032007/AI-Bridge/archive/refs/heads/main.zip) from GitHub and extract it
2. Open Chrome and go to [`chrome://extensions`](chrome://extensions)
3. Enable **Developer Mode** (toggle, top-right)
4. Click **Load Unpacked** and select the `dist/` folder
5. Click the AI Bridge icon in your toolbar
6. Add your [Groq API key](https://console.groq.com/keys) and start transferring

---

## Developer Setup

**Prerequisites:** Node.js 18+, npm, Google Chrome 112+, a free [Groq API key](https://console.groq.com/keys)

```bash
# Clone the repository
git clone https://github.com/darshil2032007/AI-Bridge.git
cd AI-Bridge

# Install dependencies
npm install

# Build the extension
npm run build
```

Then load the `dist/` folder in [`chrome://extensions`](chrome://extensions) via **Load unpacked**.

```bash
# Watch mode — auto-rebuilds on file changes
npm run dev

# Type check only
npm run type-check
```

---

## Configuration

1. Click the AI Bridge icon in Chrome's toolbar
2. Click the **Settings** (gear) icon
3. Enter your Groq API key from [console.groq.com/keys](https://console.groq.com/keys)
4. Click **Test Key** to verify, then **Save**

---

## Usage

1. Navigate to [ChatGPT](https://chatgpt.com), [Claude](https://claude.ai), [Gemini](https://gemini.google.com), [Perplexity](https://www.perplexity.ai), or [Grok](https://grok.com) and open a conversation
2. Click the **AI Bridge** extension icon
3. Click **Extract & Transfer Context** — AI Bridge will:
   - Extract your conversation
   - Send it to Groq AI for structured analysis
   - Show you the extracted project, goal, tasks, decisions, and questions
4. Click **Continue in [Platform]** to transfer
5. A new tab opens with context pre-loaded — press **Enter** to start

---

## How It Works

1. **Content scripts** run on each supported platform and listen for messages
2. **Adapters** use resilient DOM selectors (multiple fallback strategies) to extract conversation messages
3. **ContextEngine** sends messages to [Groq's LLaMA 3.3 70B](https://console.groq.com) with a structured extraction prompt
4. Groq returns a **ContextPackage** JSON — project name, goal, tasks, decisions, constraints, etc.
5. **PromptBuilder** formats this into an optimized continuation prompt
6. **Background service worker** opens the target platform, waits for page load, then injects the prompt

> **Selector strategy:** Adapters prefer `data-*` attributes → semantic HTML → role attributes → pattern matching → layout heuristics. Brittle positional CSS class names are avoided.

---

## Project Structure

```
ai-bridge/
├── src/
│   ├── background/
│   │   └── background.ts          # Service worker — tab management
│   ├── content/
│   │   ├── chatgpt.ts             # ChatGPT content script
│   │   ├── claude.ts              # Claude content script
│   │   ├── gemini.ts              # Gemini content script
│   │   ├── perplexity.ts          # Perplexity content script
│   │   └── grok.ts                # Grok content script
│   ├── adapters/
│   │   ├── ChatGPTAdapter.ts      # Conversation extraction for ChatGPT
│   │   ├── ClaudeAdapter.ts       # Conversation extraction for Claude
│   │   ├── GeminiAdapter.ts       # Conversation extraction for Gemini
│   │   ├── PerplexityAdapter.ts   # Conversation extraction for Perplexity
│   │   └── GrokAdapter.ts         # Conversation extraction for Grok
│   ├── context/
│   │   ├── ContextEngine.ts       # Orchestrates context generation
│   │   └── PromptBuilder.ts       # Builds continuation prompts
│   ├── popup/
│   │   ├── main.tsx               # React entry point
│   │   ├── Popup.tsx              # Main popup component
│   │   ├── Settings.tsx           # Settings page
│   │   ├── Transfer.tsx           # Transfer screen
│   │   └── index.css              # Global styles + Tailwind
│   ├── store/
│   │   └── useStore.ts            # Zustand global state
│   ├── types/
│   │   ├── conversation.ts        # Message/adapter interfaces
│   │   └── context.ts             # ContextPackage/settings types
│   └── utils/
│       ├── storage.ts             # Chrome Storage helpers
│       ├── groq.ts                # Groq API integration
│       └── selectors.ts           # Resilient DOM utilities
├── public/icons/                  # Source extension icons
├── dist/                          # Production build — load this into Chrome
├── manifest.json                  # Chrome Extension Manifest V3
├── vite.config.ts                 # Vite build config
├── tailwind.config.ts             # Tailwind config
├── tsconfig.json                  # TypeScript config
└── package.json                   # Dependencies & scripts
```

> `src/` is for development. `dist/` is the compiled extension for end users.

---

## Tech Stack

| Technology | Purpose |
|---|---|
| [React 18](https://react.dev) | Popup UI |
| [TypeScript](https://www.typescriptlang.org) | Type safety |
| [TailwindCSS](https://tailwindcss.com) | Styling |
| [Vite](https://vitejs.dev) | Build tool |
| [Zustand](https://zustand-demo.pmnd.rs) | State management |
| [Axios](https://axios-http.com) | HTTP requests |
| [Groq API](https://console.groq.com) | LLM context analysis |
| [Chrome Storage API](https://developer.chrome.com/docs/extensions/reference/api/storage) | Secure key storage |

---

## Permissions

| Permission | Reason |
|---|---|
| `activeTab` | Read the current conversation |
| `tabs` | Open new tabs for transfer |
| `storage` | Save your API key locally |
| `scripting` | Inject prompts into AI platforms |
| Host permissions | Access each AI platform's DOM |

---

## Privacy

- Your Groq API key is stored **only** in Chrome's local storage on your device
- Conversation content is sent to Groq's API for analysis — see [Groq's privacy policy](https://groq.com/privacy-policy/)
- No data is sent to any AI Bridge server — there is none
- No analytics, no telemetry, no backend

---

## Troubleshooting

**"Could not connect to page"** — Reload the AI platform tab and try again. The content script may not have loaded yet.

**"No messages found"** — Make sure you have an active conversation open, not the platform's landing page.

**"Invalid Groq API key"** — Get a valid key at [console.groq.com/keys](https://console.groq.com/keys). Keys start with `gsk_`.

**Transfer doesn't paste** — The target platform may have updated their DOM. Use **Copy continuation prompt** and paste manually (`Ctrl+V`).

---

## Roadmap

**Shipped**
- [x] ChatGPT, Claude, Gemini, Perplexity, Grok support
- [x] Context analysis via Groq
- [x] One-click context transfer
- [x] Usage tracking

**Planned**
- [ ] Firefox & Microsoft Edge support
- [ ] Context history
- [ ] Export conversations
- [ ] One-click auto transfer
- [ ] [Chrome Web Store](https://chrome.google.com/webstore) release
- [ ] AI usage analytics dashboard

---

## Contributing

Contributions are welcome! See [CONTRIBUTING.md](./CONTRIBUTING.md) for guidelines on setting up the project, adding new platform adapters, commit conventions, and the PR process.

---

## Author

**Darshil Savaliya** — [github.com/darshil2032007](https://github.com/darshil2032007)

If AI Bridge helps you, consider starring ⭐ the [repository](https://github.com/darshil2032007/AI-Bridge) and sharing it with others.

---

## License

MIT License © 2026 Darshil Savaliya — see [LICENSE](./LICENSE) for details.