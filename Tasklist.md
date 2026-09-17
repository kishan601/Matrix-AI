# Matrix AI — Phased Implementation Tasklist

## Phase 0: Frontend Project Bootstrap
- [x] 0.1 Initialize Vite + React + TypeScript in project root (`npm create vite@latest . -- --template react-ts`).
- [x] 0.2 Install core client dependencies: `react-router-dom`, `zustand`, `lucide-react`, `marked`, `highlight.js`.
- [x] 0.3 Configure `vite.config.ts` (`host: '0.0.0.0'`, `port: 3000`, reverse proxy `/api` → `http://localhost:4000`).
- [x] 0.4 Set up typography in `index.html` via Google Fonts: `Inter` (300–700), `Instrument Serif` (400, italic), and `JetBrains Mono`.
- [x] 0.5 Configure PWA manifest (`manifest.json`) for full-screen standalone mobile installation with AMOLED theme colors.

---

## Phase 0.5: Dedicated Matrix Server Bootstrap & Neon DB
- [x] 0.5.1 Initialize Node.js TypeScript server in `server/` with `package.json` and `tsconfig.json`.
- [x] 0.5.2 Install server dependencies: `express`, `cors`, `dotenv`, `tsx`, `@neondatabase/serverless`, `eventsource-parser`.
- [x] 0.5.3 Create `server/.env` template (`DATABASE_URL`, `LM_STUDIO_URL`, `LM_STUDIO_API_KEY`, `PORT=4000`).
- [x] 0.5.4 Write `server/src/storage/db.ts` with Neon connection pool and auto-migration for `users`, `conversations`, `messages`, `memory_blocks`, `conversation_state`, `projects`, and `artifacts`.
- [x] 0.5.5 Build Express server entry (`server/src/index.ts`) with CORS, JSON parser, API routers, and production static build serving.
- [x] 0.5.6 Implement database query modules (`conversations.ts`, `memory.ts`, `projects.ts`, `artifacts.ts`).
- [x] 0.5.7 Configure root `package.json` concurrent runner scripts (`dev`, `server`, `build`, `start`).

---

## Phase 1: AMOLED Design System & Global CSS Tokens
- [x] 1.1 Implement AMOLED token library in `src/styles/global.css` (pure black `#000000`, surfaces `#0A0907`–`#231B14`, amber glows `#C44C1E`, `#E06738`, `#F0894A`).
- [x] 1.2 Construct triple-layered AMOLED background with radial glowing ambient orbs and 3% grain SVG overlay.
- [x] 1.3 Build responsive typography hierarchy using fluid CSS `clamp()` scaling for desktop and mobile viewports.
- [x] 1.4 Write reusable animation keyframes in `src/styles/animations.css` (`glowPulse`, `slideInLeft`, `fadeUp`, `shimmer`, `thinkingDots`).
- [x] 1.5 Implement base glassmorphism and frosted surface utilities in `src/styles/components.css`.

---

## Phase 2: Zustand State Management Stores
- [x] 2.1 Implement `useChatStore.ts` for active session, message feed, SSE streaming state, and server sync.
- [x] 2.2 Implement `useSettingsStore.ts` with `localStorage` persistence (profile name, theme, font size, active model ID, UI preferences).
- [x] 2.3 Implement `useProjectStore.ts` with Neon DB synchronization for project CRUD operations.
- [x] 2.4 Implement `useArtifactStore.ts` with Neon DB synchronization for artifact repository and preview state.

---

## Phase 3: API Layer, LM Studio Adapter & Context Engine
- [x] 3.1 Build frontend client `src/api/matrixServer.ts` (`streamChat`, `getModels`, `testConnection`, conversation & memory CRUD).
- [x] 3.2 Build server LM Studio adapter `server/src/ai/lmstudio.ts` (SSE streaming proxy, model discovery, ping health check, message compaction).
- [x] 3.3 Implement `server/src/context/contextBuilder.ts` (combines system prompt + relevant memory blocks + sliding raw message window).
- [x] 3.4 Implement `server/src/context/retrieval.ts` to query relevant memory blocks for current conversation turns.
- [x] 3.5 Implement `server/src/context/compaction.ts` background trigger when message turn count exceeds threshold (40 turns).
- [x] 3.6 Mount Express route handlers for `/api/chat/stream`, `/api/models`, `/api/connection/test`, and `/api/conversations`.

---

## Phase 4: Claude-Accurate Sidebar & User Profile
- [x] 4.1 Build responsive sidebar layout (fixed 260px on desktop, slide-over drawer on mobile).
- [x] 4.2 Render Claude sidebar top header: `matrix` logotype in `Instrument Serif`, collapse toggle icon, and search trigger.
- [x] 4.3 Build full-width `+ New` pill button with frosted dark surface and subtle amber hover border.
- [x] 4.4 Build primary navigation items: `Projects`, `Artifacts`, `Code` (with notification badge), and `Customize`.
- [x] 4.5 Implement `Chats and tasks` divider with filter toggle and scrollable history items with bullet dots and truncated titles.
- [x] 4.6 Implement bottom `UserProfileBar` with user avatar, name (`Name · Local`), chevron, and popover menu (Settings with `Ctrl+Shift+,`, Language, Help, Upgrade, Logout).

---

## Phase 5: Mobile Navigation & Sticky TopBar
- [x] 5.1 Build sticky mobile top bar (`src/components/layout/TopBar.tsx`) hidden on desktop viewports.
- [x] 5.2 Implement left hamburger button to toggle sidebar drawer with smooth gesture handling.
- [x] 5.3 Implement center active model indicator pill opening bottom-sheet picker on mobile tap.
- [x] 5.4 Implement right `+` action button to quickly reset active session and start a new chat.

---

## Phase 6: Home & Landing Screen
- [x] 6.1 Build dynamic time-aware greeting header: *"Good morning/afternoon/evening, [Name]"* (`userName` from settings, defaults to *"there"*).
- [x] 6.2 Render editorial headline: *"What's on your mind today?"* (`Instrument Serif`, 2.4rem, warm ivory `#F5EDE4`).
- [x] 6.3 Implement horizontal scrolling quick-starter brainstorm chips (💡 Brainstorm, 🗺️ Plan, ✍️ Write, 🔍 Think through, 💬 Deep chat, 📝 Summarize).
- [x] 6.4 Implement floating glassmorphic input card with `@` attachment button, auto-expanding textarea, and glowing amber send button (`#E06738`).
- [x] 6.5 Connect starter chips to immediately initialize chat session and populate prompt text.

---

## Phase 7: Chat Interface, Streaming & Claude Thinking Verbs
- [x] 7.1 Build `MessageList.tsx` with smooth auto-scroll and bottom anchor pinning during generation.
- [x] 7.2 Style user messages with right-aligned rounded capsules and terracotta/amber gradient (`#E06738` → `#C44C1E`).
- [x] 7.3 Style assistant messages on raw AMOLED canvas with glowing amber orb avatar.
- [x] 7.4 Integrate `marked.js` and `highlight.js` for syntax highlighting, fenced code blocks, and 1-click copy buttons.
- [x] 7.5 Build message action bar with Copy, Regenerate, Like/Dislike, and **"Save as Artifact"** modal trigger.
- [x] 7.6 Implement `ThinkingIndicator.tsx` with glowing amber orb and 49 Claude-exact thinking verbs rotating every 1800ms across 6 categories (Whimsical, Science, Kitchen, Cerebral, Dance, Magic, Tech).
- [x] 7.7 Implement bottom floating input pill with live LM Studio model status pill and dynamic Send/Stop generation toggle.

---

## Phase 8: Projects Dashboard & Workspace
- [x] 8.1 Build `ProjectsPage.tsx` with header, search bar, sort options, and "New project" action.
- [x] 8.2 Replicate Claude-exact empty state with custom minimal SVG and project creation callout.
- [x] 8.3 Build responsive project card grid with frosted glass surfaces, last modified timestamps, and 3-dot action menu.
- [x] 8.4 Build `NewProjectModal.tsx` for creating/editing project title, description, and custom system instructions.
- [x] 8.5 Bind project custom system instructions into active chat context builder.

---

## Phase 9: Artifacts Dashboard & Interactive Viewer
- [x] 9.1 Build `ArtifactsPage.tsx` with filter tabs (`All` | `Yours` | `Shared with you`) and type selector.
- [x] 9.2 Replicate Claude-exact empty state for Artifacts dashboard.
- [x] 9.3 Build artifact cards displaying type badges (`Code`, `Document`, `Component`), creation date, and code preview snippets.
- [x] 9.4 Build full-screen `ArtifactViewer.tsx` supporting syntax-highlighted code inspection and markdown preview.
- [x] 9.5 Connect chat message "Save as Artifact" action directly to Neon DB artifact store.

---

## Phase 10: Customize Hub (Skills & Plugins)
- [x] 10.1 Build `CustomizePage.tsx` with tabs: `Skills`, `Connectors`, `Plugins`, `Yours`, and `Discover`.
- [x] 10.2 Replicate Claude Featured Banner card with amber accent border, description, and "Add" action.
- [x] 10.3 Build 2-column card grid for available skills with icon, description, badge, and `+ Add` / `✓ Added` toggle.
- [x] 10.4 Implement "Yours" tab showing installed skills with active enable/disable toggles.

---

## Phase 11: Settings Modal & LM Studio Diagnostics
- [x] 11.1 Build Claude-style Settings Modal overlay with sidebar navigation (`General`, `AI Configuration`, `Appearance`, `Privacy`).
- [x] 11.2 Implement `AISettingsPanel.tsx` with input fields: Server Base URL, API Key (password toggle), Model dropdown, Temperature slider, System Prompt.
- [x] 11.3 Implement live Model Auto-Discovery populating model select from LM Studio `/v1/models`.
- [x] 11.4 Implement **"Test Connection"** button executing timed health ping to LM Studio.
- [x] 11.5 Render connection status badges with latency metrics (✅ `200 OK · 142ms` / ❌ `Connection failed: ECONNREFUSED`).
- [x] 11.6 Implement `AppearancePanel.tsx` with theme presets (`AMOLED Black`, `Dark Charcoal`, `Light Paper`) and font sizing.

---

## Phase 12: 3-Tier Infinite Memory Engine (Neon PostgreSQL)
- [x] 12.1 Verify Neon DB tables: `messages` (raw history), `memory_blocks` (compacted summaries), `conversation_state` (meta summary).
- [x] 12.2 Implement sliding window logic: keep last 40 raw messages in immediate context window.
- [x] 12.3 Build compaction trigger in `server/src/context/compaction.ts`: batch oldest 20 turns, generate dense third-person summary via LLM, write to `memory_blocks`.
- [x] 12.4 Build memory context injector: inject compacted memory block summaries into system context prior to raw messages.
- [x] 12.5 Build UI **"🧠 Memory active"** indicator badge in chat header.
- [x] 12.6 Build slide-over Memory Drawer showing turn-by-turn memory block summaries with "Clear Memory" option.

---

## Phase 13: Micro-Animations & Tactile Interactions
- [x] 13.1 Implement smooth spring drawer slide animation for mobile sidebar (`translateX(-260px → 0)`).
- [x] 13.2 Implement ambient orb breathing animation (`@keyframes glowPulse`) on AMOLED background.
- [x] 13.3 Add message entry animation (`translateY(12px) opacity: 0 → translateY(0) opacity: 1`).
- [x] 13.4 Add button press tactile bounce (`scale(1 → 0.94 → 1)`) on send and chip clicks.
- [x] 13.5 Implement slide-in auto-dismiss toast system for diagnostic notifications and copy confirmations.

---

## Phase 14: Mobile Optimization & PWA Setup
- [x] 14.1 Set `viewport-fit=cover` and apply `env(safe-area-inset-bottom)` to floating input bar.
- [x] 14.2 Ensure all interactive buttons meet minimum 44×44px touch target guidelines.
- [x] 14.3 Configure `overscroll-behavior: none` to eliminate rubber-band browser pull-to-refresh conflicts.
- [x] 14.4 Implement mobile bottom-sheet modal for model selection.
- [x] 14.5 Verify PWA install prompt ("Add to Home screen") on mobile browsers.

---

## Phase 15: LAN Deployment & Verification
- [x] 15.1 Configure LAN host binding (`0.0.0.0`) for both frontend and backend.
- [x] 15.2 Display local network IP address in Settings panel (`http://192.168.x.x:4000`).
- [x] 15.3 Test end-to-end chat generation from mobile phone connected to same Wi-Fi.
- [x] 15.4 Verify single-process production build (`npm run build` + `npm start`) on port `4000`.
- [x] 15.5 Conduct stress test: multi-turn conversation triggering automatic compaction and memory recall.

---

## Phase 16: UI Polish, Sidebar Controls, Alignment & Profile Dashboard
- [x] 16.1 Add inline chat title editing in sidebar and chat header with pencil triggers.
- [x] 16.2 Expand desktop sidebar width to 300px and refine matrix top logo spacing.
- [x] 16.3 Implement instant 0ms optimistic chat deletion in `useChatStore.ts`.
- [x] 16.4 Build desktop sidebar collapse/expand toggle with floating reopen pill and ensure reliable mobile drawer auto-close.
- [x] 16.5 Expand General Profile settings with Name, Handle, Bio, explicit Save Changes button, and toast notification.
- [x] 16.6 Build dedicated Profile Page matching reference (Avatar, 4 KPI stat cards, 52-week activity heatmap, backdating, insights).
- [x] 16.7 Fix InputBar, MessageList, and HomePage centering and alignment relative to active main viewport.

---

## Phase 17: Theme Engine, Typography Scaling, Sidebar Expansion & Global Search
- [x] 17.1 Connect theme switching to DOM `data-theme` attribute with custom Dark Charcoal palette (`#161412`) vs pure AMOLED Black (`#000000`).
- [x] 17.2 Connect font size slider (13px–19px) to root `document.documentElement.style.fontSize` and `--chat-font-size` with real-time text scaling.
- [x] 17.3 Expand desktop sidebar width to 360px matching user wide-screen bracket specifications.
- [x] 17.4 Build SearchModal dialog (`src/components/layout/SearchModal.tsx`) with auto-focus, real-time query filtering over conversations, keyboard navigation (`↑`/`↓`/`Enter`/`Esc`), and `Ctrl+K` shortcut.
- [x] 17.5 Connect top sidebar search icon button to open SearchModal.

---

## Phase 18: Desktop Sidebar Overlay & Interactive Resizing
- [x] 18.1 Convert desktop sidebar to a fixed overlay (`position: fixed; z-index: 40;`) with show/collapse animated via `transform: translateX(...)`.
- [x] 18.2 Decouple main application viewport (`.app-main-viewport`) to remain stationary and centered (`margin-left: 0 !important; width: 100%`) without reflow or shift when sidebar opens, closes, or resizes.
- [x] 18.3 Permanently center floating `InputBar` on the screen viewport (`left: 0; right: 0; zIndex: 35;`) independent of sidebar state.
- [x] 18.4 Implement draggable `.sidebar-resize-handle` on desktop sidebar right edge with 10px invisible hit zone and glowing amber indicator.
- [x] 18.5 Enforce smooth continuous resizing within strict constraints: `min-width: 240px; default: 280px; max-width: min(33.33vw, 520px)`.
- [x] 18.6 Implement double-click reset on resize handle to restore default `280px` width.
- [x] 18.7 Persist preferred sidebar width in `localStorage` (`matrix_sidebarWidth`) and sync with CSS variable `--sidebar-width`.
- [x] 18.8 Preserve mobile drawer overlay behavior with auto-closing on chat item selection.

