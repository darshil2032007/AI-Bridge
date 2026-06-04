# Contributing to AI Bridge

Thanks for your interest in contributing! AI Bridge is a Chrome Extension that transfers conversations between AI platforms using Groq-powered context analysis. All contributions are welcome.

---

## Table of Contents

- [Ways to Contribute](#ways-to-contribute)
- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [Development Workflow](#development-workflow)
- [Coding Standards](#coding-standards)
- [Adding a New Platform](#adding-a-new-platform)
- [Commit Convention](#commit-convention)
- [Pull Request Process](#pull-request-process)
- [Reporting Bugs & Suggesting Features](#reporting-bugs--suggesting-features)
- [Security](#security)

---

## Ways to Contribute

- 🐛 Bug fixes
- 🔌 New platform adapters (Mistral, Poe, You.com, etc.)
- 🎨 UI / UX improvements
- ⚡ Performance & content script optimization
- 📝 Documentation
- 🧪 Tests

---

## Getting Started

**Prerequisites:** Node.js 18+, npm, Google Chrome, a [Groq API key](https://console.groq.com/keys)

```bash
# 1. Fork the repo, then clone your fork
git clone https://github.com/<your-username>/AI-Bridge.git
cd AI-Bridge

# 2. Add upstream remote
git remote add upstream https://github.com/darshil2032007/AI-Bridge.git

# 3. Install dependencies
npm install

# 4. Build the extension
npm run build
```

**Load in Chrome:** Go to `chrome://extensions` → enable Developer Mode → **Load unpacked** → select the `dist/` folder.

**Watch mode** (auto-rebuild on save):
```bash
npm run dev
```
After changes, click the refresh icon on the extension in `chrome://extensions`.

---

## Project Structure

```
src/
├── adapters/       # Per-platform conversation extraction (one file per AI)
├── content/        # Content scripts injected into AI platform pages
├── background/     # Service worker — tab management & message passing
├── context/        # ContextEngine + PromptBuilder (Groq integration)
├── popup/          # React + TailwindCSS extension UI
├── store/          # Zustand global state
├── types/          # Shared TypeScript interfaces
└── utils/          # DOM selectors, Chrome storage, Groq API helpers
```

---

## Development Workflow

```bash
# Sync with upstream before starting work
git fetch upstream
git checkout main && git merge upstream/main

# Create a feature branch
git checkout -b feature/your-feature-name

# Make changes, then build and test
npm run build

# Commit and push
git add .
git commit -m "feat: your change description"
git push origin feature/your-feature-name

# Open a Pull Request on GitHub
```

---

## Coding Standards

- **No hardcoded API keys or secrets** — use Chrome Storage API
- **Type-safe TypeScript** — avoid `any`; use proper interfaces
- **Defensive DOM access** — always null-check before querying elements (platform DOMs change)
- **Consistent formatting** — code must pass ESLint (`npm run lint`)
- **Backward compatible** — don't break existing adapter interfaces without discussion

---

## Adding a New Platform

1. **Create the adapter** in `src/adapters/<platform>.ts` — implement `extractConversation()` and `insertPrompt()`. Reference `ChatGPTAdapter.ts` as an example.

2. **Create the content script** in `src/content/<platform>.ts`.

3. **Update `manifest.json`** — add the platform URL to `host_permissions` and `content_scripts.matches`.

4. **Register the platform** in `src/utils/` platform config and `src/store/useStore.ts`.

5. **Test thoroughly** — extraction, injection, long conversations, special characters, and verify the adapter doesn't break normal platform usage.

6. **Update the README** supported platforms table.

> Use multiple DOM selector fallbacks (`data-*` attributes → semantic HTML → role attributes). Avoid positional CSS class names — they change frequently.

---

## Commit Convention

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>: <short description>
```

| Type | Use for |
|---|---|
| `feat` | New feature or platform |
| `fix` | Bug fix |
| `docs` | Documentation only |
| `refactor` | Code restructure, no feature change |
| `perf` | Performance improvement |
| `chore` | Deps, build, tooling |

**Examples:**
```bash
feat: add Gemini conversation parser
fix: resolve Grok prompt insertion issue
docs: update installation guide
refactor: improve adapter architecture
```

---

## Pull Request Process

- Fill out the PR template and link the related issue (`Closes #123`)
- Keep PRs focused — one feature or fix per PR
- Include screenshots for any UI changes
- Ensure `npm run build` and `npm run lint` pass
- A maintainer will review within a few days; address feedback and update your branch

---

## Reporting Bugs & Suggesting Features

Search [existing issues](https://github.com/darshil2032007/AI-Bridge/issues) first.

**Bug report should include:** steps to reproduce, expected vs. actual behavior, Chrome version, which AI platform(s) were involved, and any console errors.

**Feature request should include:** the problem it solves, proposed solution, and any alternatives considered.

---

## Security

**Do not report security vulnerabilities in public issues.** Contact the maintainer directly via [GitHub](https://github.com/darshil2032007). You'll receive a response within 48 hours.

---

> Made with care by **Darshil Savaliya** — Creator & Maintainer of AI Bridge.
> If AI Bridge helps you, consider starring ⭐ the repo and sharing it with others.