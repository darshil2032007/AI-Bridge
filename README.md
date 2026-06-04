# AI Bridge — Chrome Extension
![Chrome Extension](https://img.shields.io/badge/Chrome-Extension-blue)
![React](https://img.shields.io/badge/React-18-61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)
![License](https://img.shields.io/badge/License-MIT-green)
![Open Source](https://img.shields.io/badge/Open%20Source-Yes-success)

> Transfer conversations between ChatGPT, Claude, Gemini, Perplexity, and Grok without losing context. AI Bridge extracts conversation history, generates structured context using Groq AI, and helps you continue your work seamlessly across AI platforms.

---

## Features

- **5 Platform Support**: ChatGPT, Claude, Gemini, Perplexity, Grok
- **Smart Context Extraction**: Uses Groq AI (LLaMA 3.3 70B) to analyze your conversation
- **One-Click Transfer**: Opens the target AI platform and auto-pastes your context
- **Usage Tracking**: Monitors context window usage with visual progress bar
- **Dark Mode UI**: Beautiful glassmorphism design
- **100% Local**: Your API key is stored in Chrome's local storage. No backend, no database.

---
## Demo

### ChatGPT → Claude

1. Open your ChatGPT conversation
2. Click AI Bridge
3. Extract & Transfer Context
4. Select Claude
5. Continue instantly with full project context

### Claude → Gemini

Repeat the same workflow with any supported platform.

---
## Screenshots

### Home Screen

![Home](screenshots/home.png)

### Context Analysis

![Analysis](screenshots/analysis.png)

### Transfer Screen

![Transfer](screenshots/transfer.png)

### Settings

![Settings](screenshots/settings.png)

---
## 🚀 Quick Installation (Recommended for Users)

If you only want to use AI Bridge and not contribute to development:

1. Download the repository ZIP from GitHub
2. Extract the ZIP file
3. Open Chrome and navigate to:

```txt
chrome://extensions
```

4. Enable **Developer Mode**
5. Click **Load Unpacked**
6. Select the `dist/` folder
7. Click the AI Bridge extension icon
8. Add your Groq API Key
9. Start transferring conversations between AI platforms

---

## Prerequisites

- Node.js 18+ and npm
- Google Chrome 112+
- A free [Groq API key](https://console.groq.com/keys)

---

## Installation

### 1. Clone / Download the project

```bash
git clone <repository-url>
cd ai-bridge
```

### 2. Install dependencies

```bash
npm install
```

### 3. Build the extension

```bash
npm run build
```

This generates a `dist/` folder — the ready-to-load Chrome Extension.

---

## Loading in Chrome

1. Open Chrome and navigate to `chrome://extensions`
2. Enable **Developer mode** (toggle in top right)
3. Click **Load unpacked**
4. Select the `dist/` folder from this project
5. The AI Bridge extension will appear in your toolbar

---

## Configuration

1. Click the AI Bridge icon in Chrome's toolbar
2. Click the **Settings** (gear) icon
3. Enter your **Groq API key** (get one free at [console.groq.com/keys](https://console.groq.com/keys))
4. Click **Test Key** to verify it works
5. Click **Save**

---

## Usage

1. Navigate to ChatGPT, Claude, Gemini, Perplexity, or Grok
2. Have a conversation you want to transfer
3. Click the **AI Bridge** extension icon
4. Click **Extract & Transfer Context**
5. AI Bridge will:
   - Extract your conversation
   - Send it to Groq AI for structured analysis
   - Show you the extracted project, goal, tasks, decisions, and questions
6. Click **Continue in [Platform]** to transfer to your chosen AI
7. A new tab will open with the context pre-loaded — press **Enter** to start

---

## Project Structure

```text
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
│
├── public/
│   └── icons/                     # Source extension icons
│
├── dist/                          # Production build (load this into Chrome)
│   ├── assets/
│   │   ├── popup-dkPgeurC.js
│   │   └── popup-PayiPpjr.css
│   ├── content/
│   │   ├── icons/
│   │   │   ├── icon16.png
│   │   │   ├── icon32.png
│   │   │   ├── icon48.png
│   │   │   └── icon128.png
│   │   ├── chatgpt.js
│   │   ├── claude.js
│   │   ├── gemini.js
│   │   ├── grok.js
│   │   └── perplexity.js
│   ├── icons/
│   │   ├── icon16.png
│   │   ├── icon32.png
│   │   ├── icon48.png
│   │   └── icon128.png
│   ├── background.js
│   ├── manifest.json
│   └── popup.html
│
├── manifest.json                  # Chrome Extension Manifest V3
├── popup.html                     # Popup HTML entry
├── build.mjs                      # Build script
├── vite.config.ts                 # Vite build config
├── tailwind.config.ts             # Tailwind config
├── tsconfig.json                  # TypeScript config
├── tsconfig.node.json             # Node TypeScript config
├── postcss.config.js              # PostCSS config
├── package.json                   # Project dependencies & scripts
├── package-lock.json              # Dependency lock file
├── README.md                      # Project documentation
└── .gitignore                     # Git ignore rules
```

### Notes

* `src/` contains the complete source code for development and contributions.
* `dist/` contains the compiled Chrome Extension ready for installation.
* End users should load the `dist/` folder via `chrome://extensions`.
* Contributors should work inside the `src/` directory and run `npm run build` after making changes.

```
```

## Development

```bash
# Watch mode — auto-rebuilds on file changes
npm run dev

# Type check only
npm run type-check
```

After running `npm run dev`, reload the extension in `chrome://extensions` when files change.

---

## Tech Stack

| Technology | Purpose |
|-----------|---------|
| React 18 | Popup UI |
| TypeScript | Type safety |
| TailwindCSS | Styling |
| Vite | Build tool |
| Zustand | State management |
| Axios | HTTP requests |
| Groq API | LLM context analysis |
| Chrome Storage API | Secure key storage |

---

## How Context Extraction Works

1. **Content scripts** run on each supported AI platform and listen for messages
2. **Adapters** use resilient DOM selectors (multiple fallback strategies) to extract conversation messages
3. **ContextEngine** sends messages to Groq's LLaMA 3.3 70B with a structured extraction prompt
4. Groq returns a **ContextPackage** JSON with project name, goal, tasks, decisions, constraints, etc.
5. **PromptBuilder** formats this into an optimized continuation prompt
6. **Background service worker** opens the target platform, waits for page load, then injects the prompt

---

## Platform Selector Strategy

Rather than hardcoding brittle CSS class names (which change frequently), the adapters use:

1. **`data-*` attributes** — Most reliable (e.g., `data-message-author-role` on ChatGPT)
2. **Semantic HTML** — `article`, `section`, `main` elements
3. **Role attributes** — `role="main"`, `role="alert"`
4. **Pattern matching** — Multiple selector fallbacks tried in sequence
5. **Layout heuristics** — Element size and visibility checks

---

## Troubleshooting

**"Could not connect to page"**
- Reload the AI platform tab and try again
- The content script may not have loaded yet

**"No messages found"**
- Make sure you have an active conversation open (not the landing page)
- Some platforms require you to be in an active chat thread

**"Invalid Groq API key"**
- Visit [console.groq.com/keys](https://console.groq.com/keys) to get a valid key
- Keys start with `gsk_`

**Transfer doesn't paste**
- The target platform may have updated their DOM structure
- Use the **Copy continuation prompt** button and paste manually (Ctrl+V)

---

## Permissions Explained

| Permission | Reason |
|-----------|--------|
| `activeTab` | Read the current conversation |
| `tabs` | Open new tabs for transfer |
| `storage` | Save your API key locally |
| `scripting` | Inject prompts into AI platforms |
| Host permissions | Access each AI platform's DOM |

---

## Privacy

- Your Groq API key is stored **only** in Chrome's local storage on your device
- Conversation content is sent to Groq's API for analysis (subject to [Groq's privacy policy](https://groq.com/privacy-policy/))
- No data is sent to any AI Bridge server — there is none
- The extension has no analytics, no telemetry, and no backend

---

## 🤝 Contributing

Contributions are welcome and greatly appreciated.

### Development Setup

```bash
git clone https://github.com/YOUR_USERNAME/AI-Bridge.git

cd ai-bridge

npm install

npm run dev
```

### Build Extension

```bash
npm run build
```

### Contribution Workflow

1. Fork the repository
2. Create a new branch

```bash
git checkout -b feature/my-feature
```

3. Make your changes
4. Commit your changes

```bash
git commit -m "Add new feature"
```

5. Push your branch

```bash
git push origin feature/my-feature
```

6. Open a Pull Request

---

## 🗺️ Roadmap

### Current

* [x] ChatGPT Support
* [x] Claude Support
* [x] Gemini Support
* [x] Perplexity Support
* [x] Grok Support
* [x] Context Analysis via Groq
* [x] One-Click Context Transfer
* [x] Usage Tracking

### Planned

* [ ] Firefox Extension Support
* [ ] Microsoft Edge Support
* [ ] Context History
* [ ] Export Conversations
* [ ] One-Click Auto Transfer
* [ ] Chrome Web Store Release
* [ ] AI Usage Analytics Dashboard

---

## 👨‍💻 Author

### Darshil Savaliya

GitHub: https://github.com/YOUR_GITHUB_USERNAME

If you find this project useful, consider starring ⭐ the repository and sharing it with others.

---

## 🌟 Support The Project

If AI Bridge helps you maintain context across AI platforms:

⭐ Star the repository

🐛 Report bugs

💡 Suggest features

🤝 Contribute improvements

Every contribution helps make AI Bridge better.

---

## 📜 License

MIT License

Copyright (c) 2026 Darshil Savaliya

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files to deal in the Software without restriction.

See the LICENSE file for full details.
